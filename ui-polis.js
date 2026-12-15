// Lo propio de cada polis, y lo que solo aparece explorando sus alrededores.
(function () {
  const D = DATA, E = ENGINE, H = HUNT;
  const { screens, actions, ui, flashBox, dayLine, hpBar, apply, go } = UI;
  const save = () => UI.save;

  const atlas = (s) => {
    if (!s.atlas || typeof s.atlas !== 'object') s.atlas = {};
    s.atlas.explore = s.atlas.explore || {};
    s.atlas.used = s.atlas.used || {};
    s.atlas.won = s.atlas.won || {};
    return s.atlas;
  };
  const doneToday = (s, key) => atlas(s).used[key] === s.worldDay;
  const favour = (s, god, n) => { if (s.gods[god]) s.gods[god].favour += n; };
  const no = (text) => ({ ok: false, text });
  const yes = (text, gains) => ({ ok: true, text, ...(gains ? { gains } : {}) });
  // Gasta un bloque y marca la actividad como hecha hoy.
  const spend = (s, key, cost = 0) => {
    if (doneToday(s, key)) return 'Ya lo hiciste hoy. Vuelve mañana.';
    if (s.actionBlocksLeft < 1) return 'Sin bloques: duerme para seguir.';
    if (s.hero.gold < cost) return `Te faltan ${cost - s.hero.gold} dracmas.`;
    s.actionBlocksLeft--;
    s.hero.gold -= cost;
    atlas(s).used[key] = s.worldDay;
    return '';
  };
  const odds = (s, attr, hard) => Math.min(0.95, Math.max(0.15, 0.5 + (s.hero.attributes[attr] - hard) * 0.12));
  const roll = (s, key) => E.rng(`${s.seed}|polis|${key}|${s.fights++}`)();
  const reward = (s, { gold = 0, xp = 0, kleos = 0, god }) => {
    s.hero.gold += gold;
    s.hero.kleos += kleos;
    if (god) favour(s, god[0], god[1]);
    const up = xp ? E.addXp(s, xp) : 0;
    return [gold && `+${gold} dracmas`, xp && `+${xp} XP`, kleos && `+${kleos} kleos`, god && `+${god[1]} de favor de ${D.gods[god[0]]?.[0]}`, up && `Nivel ${s.hero.level}`].filter(Boolean);
  };

  // Preguntas del oráculo y del debate: [enunciado, respuestas, la buena, explicación]
  const ORACLE = [
    ['«Muros de madera te salvarán.»', ['Levantar una empalizada', 'Embarcar en las naves', 'Esconderse en el bosque'], 1, 'Los muros de madera eran los barcos.'],
    ['«Si cruzas el río, caerá un gran reino.»', ['Caerá el del enemigo', 'Puede caer el tuyo', 'No caerá ninguno'], 1, 'El dios no dijo cuál.'],
    ['«Busca los huesos donde dos vientos soplan a la fuerza.»', ['En una cumbre', 'En una fragua', 'En una playa'], 1, 'Los dos vientos eran los fuelles.'],
    ['«Funda tu ciudad donde se acueste la vaca.»', ['Comprar tierra barata', 'Seguir a la res y esperar', 'Sacrificarla en el acto'], 1, 'La señal se sigue, no se fuerza.'],
    ['«Nadie es más sabio que quien tú sabes.»', ['Quien más habla', 'El más viejo', 'Quien sabe que no sabe'], 2, 'La duda es el principio.'],
    ['«Guárdate del hombre de una sola sandalia.»', ['Del mendigo', 'Del que vuelve a reclamar lo suyo', 'Del zapatero'], 1, 'Así llegó quien pedía su trono.'],
  ];
  const DEBATE = [
    ['¿Debe mandar el más fuerte o la asamblea?', ['La asamblea: responde ante todos', 'El más fuerte: decide antes', 'Quien pague las naves'], 0, 'En Atenas rinde cuentas quien gobierna.'],
    ['¿Es justo devolver lo prestado a quien perdió el juicio?', ['Siempre, una deuda es una deuda', 'No si con ello se hará daño', 'Solo si hay testigos'], 1, 'La justicia mira lo que pasará después.'],
    ['Un juez es amigo del acusado. ¿Qué hace?', ['Vota a favor en silencio', 'Lo dice y se aparta', 'Vota en contra para disimular'], 1, 'Decirlo protege el juicio y al amigo.'],
    ['¿Se puede enseñar la virtud?', ['No, se nace con ella', 'Sí, como la lira: con maestro y práctica', 'Solo a los ricos'], 1, 'Así lo discuten en el pórtico.'],
  ];
  const quiz = (s, list, key) => list[Math.floor(E.rng(`${s.seed}|${key}|${s.worldDay}`)() * list.length)];

  // Cada polis: nombre, explicación, opciones [texto, ayuda] y resultado.
  const POLIS = {
    esparta: { name: 'La agogé', text: 'Tres entrenamientos superados suben un punto de atributo. Fallar duele.',
      options: (s) => [['fuerza', 'Lucha en la arena'], ['voluntad', 'Noche sin manto'], ['destreza', 'Robar queso sin que te vean']]
        .map(([a, label]) => [label, `${D.attrs[a][0]} · ${Math.round(odds(s, a, 4) * 100)} % · ${atlas(s).won[a] || 0} de 3`]),
      play: (s, i) => {
        const a = ['fuerza', 'voluntad', 'destreza'][i];
        if (roll(s, 'agoge') < odds(s, a, 4)) {
          const n = (atlas(s).won[a] || 0) + 1;
          atlas(s).won[a] = n % 3;
          if (n === 3) s.hero.attributes[a]++;
          return yes(n === 3 ? `El entrenador asiente: tu ${D.attrs[a][0].toLowerCase()} sube un punto.` : `Aguantas. Llevas ${n} de 3.`, reward(s, { xp: 18, god: ['ares', 5] }));
        }
        s.hero.wounds += Math.min(12, Math.max(0, H.stats(s).hp - 1));
        return yes('Te tumban delante de todos. Recoges el orgullo y los moretones.');
      } },
    delfos: { name: 'El oráculo', cost: 15, text: 'La Pitia habla en enigmas. Interpretar bien vale más que la ofrenda.',
      ask: (s) => quiz(s, ORACLE, 'oraculo')[0], options: (s) => quiz(s, ORACLE, 'oraculo')[1].map((t) => [t, '']),
      play: (s, i) => { const q = quiz(s, ORACLE, 'oraculo'); return i === q[2] ? yes(`Aciertas. ${q[3]}`, reward(s, { xp: 30, kleos: 1, god: ['apolo', 20] })) : yes(`Te equivocas. ${q[3]}`); } },
    atenas: { name: 'El pórtico', text: 'Te plantan una pregunta delante de la gente. Responde.',
      ask: (s) => quiz(s, DEBATE, 'debate')[0], options: (s) => quiz(s, DEBATE, 'debate')[1].map((t) => [t, '']),
      play: (s, i) => { const q = quiz(s, DEBATE, 'debate'); return i === q[2] ? yes(`Te aplauden. ${q[3]}`, reward(s, { xp: 28, gold: 12, god: ['atenea', 12] })) : yes(`Te rebaten sin esfuerzo. ${q[3]}`, reward(s, { xp: 5 })); } },
    olimpia: { name: 'Las competiciones', cost: 10, text: 'Elige prueba. La inscripción se paga; el olivo, se gana.',
      options: (s) => [['destreza', 'Carrera del estadio'], ['fuerza', 'Pancracio'], ['gracia', 'Canto del heraldo']].map(([a, label]) => [label, `${D.attrs[a][0]} · ${Math.round(odds(s, a, 5) * 100)} % de ganar`]),
      play: (s, i) => (roll(s, 'juegos') < odds(s, ['destreza', 'fuerza', 'gracia'][i], 5)
        ? yes('Corona de olivo. Alguien grita tu nombre y el de tu ciudad.', reward(s, { gold: 35, xp: 30, kleos: 2, god: ['zeus', 15] }))
        : yes('Quedas cerca. Aquí eso no se recuerda.', reward(s, { xp: 8 }))) },
    epidauro: { name: 'El sueño sagrado', cost: 12, text: 'Duermes en el recinto: cierra las heridas y la herida grave. El sueño deja una señal.',
      options: () => [['Soñar con una serpiente', 'Sanar'], ['Soñar con un gallo', 'Fuerzas para mañana']],
      play: (s, i) => {
        s.hero.wounds = 0;
        if (s.scar > s.worldDay) s.scar = s.worldDay;
        return yes('Despiertas sin dolor.', reward(s, i ? { xp: 25, god: ['apolo', 8] } : { god: ['apolo', 14] }));
      } },
    corinto: { name: 'Los barcos del Istmo', text: 'Pones dinero en una carga. A más riesgo, más ganancia… o nada.',
      options: (s) => [['Aceite a Céncreas', 20, 0.85, 1.3], ['Bronce a Sicilia', 30, 0.55, 2], ['Púrpura a Egipto', 40, 0.3, 3.5]]
        .map(([n, c, p, m]) => [n, `${c} dracmas · ${Math.round(p * 100)} % · devuelve ${Math.round(c * m)}`, s.hero.gold >= c]),
      play: (s, i) => {
        const [c, p, m] = [[20, 0.85, 1.3], [30, 0.55, 2], [40, 0.3, 3.5]][i];
        if (s.hero.gold < c) return no(`Te faltan ${c - s.hero.gold} dracmas.`);
        s.hero.gold -= c;
        if (roll(s, 'carga') >= p) return yes(`La nave no vuelve. Pierdes ${c} dracmas.`);
        s.hero.gold += Math.round(c * m);
        return yes('La nave vuelve cargada.', [`+${Math.round(c * m) - c} dracmas`]);
      } },
    tebas: { name: 'Los misterios de los Cabiros', cost: 10, text: 'Tres antorchas. Solo una arde sin humo; a los iniciados se les nota al olerlas.',
      options: () => [['La antorcha de la izquierda', ''], ['La del centro', ''], ['La de la derecha', '']],
      play: (s, i) => (i === Math.floor(E.rng(`${s.seed}|cabiros|${s.worldDay}`)() * 3)
        ? yes('La llama no humea. Te dejan pasar y callar.', reward(s, { xp: 35, kleos: 1, god: ['dioniso', 20] }))
        : yes('El humo te hace toser. Hoy no.', reward(s, { xp: 6 }))) },
    micenas: { name: 'Las tumbas', tomb: true, text: 'Tres cámaras. Cada una paga más; si algo cede, pierdes lo que llevas encima.' },
  };

  const CHANCE = [0.85, 0.65, 0.45];
  const LOOT = [18, 30, 55];

  function tombEnter(s, key) {
    const err = spend(s, key);
    if (err) return no(err);
    atlas(s).dive = { city: s.currentCityId, key, floor: 0, pot: 0 };
    return yes('Bajas con una lámpara.');
  }
  function tombStep(s) {
    const d = atlas(s).dive;
    if (!d) return no('No estás dentro.');
    if (roll(s, 'tumba') < CHANCE[d.floor]) {
      d.pot += LOOT[d.floor];
      d.floor++;
      if (d.floor === 3) return tombOut(s, 'Última cámara. Sales con todo.', 1);
      return yes(`Encuentras oro viejo. Llevas ${d.pot} dracmas.`);
    }
    atlas(s).dive = null;
    s.hero.wounds += Math.min(15, Math.max(0, H.stats(s).hp - 1));
    return yes('El suelo cede. Sales a gatas, sin nada.');
  }
  function tombOut(s, text = 'Sales a la luz con lo que llevas.', kleos = 0) {
    const d = atlas(s).dive;
    if (!d) return no('No estás dentro.');
    atlas(s).dive = null;
    return yes(text, reward(s, { gold: d.pot, xp: d.floor * 10, kleos }));
  }

  // Lugares ocultos: aparecen al explorar.
  const HIDDEN = [[1, 'santuario', 'Santuario del camino'], [3, 'cueva', 'Cueva de las ninfas'], [5, 'ruina', 'Ruina olvidada']];
  const godOf = (s) => D.cities[s.currentCityId].god || { corinto: 'poseidon', atenas: 'atenea', argos: 'hera', esparta: 'ares', megara: 'poseidon', delfos: 'apolo', tebas: 'dioniso', calidon: 'artemisa', tegea: 'atenea', yolco: 'hefesto' }[s.currentCityId] || 'zeus';

  function explore(s) {
    if (s.actionBlocksLeft < 1) return no('Sin bloques: duerme para seguir.');
    const a = atlas(s), city = s.currentCityId;
    s.actionBlocksLeft--;
    const n = (a.explore[city] = (a.explore[city] || 0) + 1);
    const found = HIDDEN.find(([at]) => at === n);
    s.materials.hierba++;
    return yes(found ? `Entre la maleza aparece algo: ${found[2].toLowerCase()}.` : 'Recorres sendas y preguntas a pastores.', ['+1 hierba', ...reward(s, { xp: 8 })]);
  }

  screens.polis = () => {
    const s = save(), city = s.currentCityId, a = atlas(s), p = POLIS[city];
    const n = a.explore[city] || 0;
    const block = (key, cost = 0) => (doneToday(s, key) ? 'Ya lo hiciste hoy.' : !s.actionBlocksLeft ? 'Sin bloques: duerme para seguir.' : s.hero.gold < cost ? `Te faltan ${cost - s.hero.gold} dracmas.` : '');
    const btn = (act, v, label, help, why) => `<button class="choice" data-act="${act}" data-v="${v}" ${why ? `disabled data-why="${why}"` : ''}><b>${label}</b><span>${help || ''}</span></button>`;
    if (a.dive && a.dive.city === city) {
      return `<h1>Bajo tierra</h1>${hpBar()}${flashBox()}<div class="panel"><p>Cámara ${a.dive.floor + 1} de 3. Llevas <b>${a.dive.pot} dracmas</b>.</p></div>
        ${btn('bajar', '', 'Bajar a la siguiente', `${Math.round(CHANCE[a.dive.floor] * 100)} % · +${LOOT[a.dive.floor]} dracmas`)}${btn('salir', '', 'Salir con lo que llevas', '')}`;
    }
    let main = '';
    if (p) {
      const key = `polis:${city}`, why = block(key, p.cost || 0);
      main = `<h2>${p.name}</h2><div class="panel"><p class="small">${p.text}</p>${p.ask ? `<p><b>${p.ask(s)}</b></p>` : ''}<p class="small dim">Una vez al día · 1 bloque${p.cost ? ` · ${p.cost} dracmas` : ''}</p></div>
        ${p.tomb ? btn('tumba', key, 'Entrar en las tumbas', '', why) : p.options(s).map(([label, help, ok], i) => btn('polis', i, label, help, why || (ok === false ? 'No te llega el dinero.' : ''))).join('')}`;
    }
    const places = HIDDEN.filter(([at]) => n >= at).map(([, id, name]) => {
      const key = `${id}:${city}`, why = block(key);
      if (id === 'santuario') return btn('santuario', key, name, `Orar a ${D.gods[godOf(s)][0]}: +15 de favor · 1 bloque`, why);
      if (id === 'cueva') return btn('cueva', key, name, 'Beber y descansar: cura las heridas · 1 bloque', why);
      return btn('tumba', key, name, 'Tres pisos, cada vez más riesgo · 1 bloque', why);
    }).join('');
    const next = HIDDEN.find(([at]) => at > n);
    return `<button data-act="ir" data-v="ciudad">Volver a la ciudad</button><h1>${D.cities[city].name}</h1>${dayLine()}<p class="small">${s.hero.gold} dracmas</p>${hpBar()}${flashBox()}${main}
      <h2>Alrededores</h2>${places}
      <button class="wide" data-act="explorar" ${s.actionBlocksLeft ? '' : 'disabled'}>Explorar <span class="small dim">(1 bloque)</span></button>
      <p class="small dim">${next ? `Quedan cosas por descubrir. Has explorado ${n} ${n === 1 ? 'vez' : 'veces'}.` : 'Ya conoces sus rincones.'}</p>`;
  };

  Object.assign(actions, {
    polis: (v) => {
      const s = save(), p = POLIS[s.currentCityId];
      if (!p || !p.play) return;
      const key = `polis:${s.currentCityId}`;
      const err = spend(s, key, p.cost || 0);
      if (err) return apply(no(err));
      apply(p.play(s, +v));
    },
    tumba: (v) => apply(tombEnter(save(), v)),
    bajar: () => apply(tombStep(save())),
    salir: () => apply(tombOut(save())),
    explorar: () => apply(explore(save())),
    santuario: (v) => {
      const s = save(), err = spend(s, v);
      apply(err ? no(err) : yes('Dejas pan y vino en la piedra.', reward(s, { god: [godOf(s), 15] })));
    },
    cueva: (v) => {
      const s = save(), err = spend(s, v);
      if (err) return apply(no(err));
      s.hero.wounds = 0;
      apply(yes('El agua está fría y las heridas se cierran.'));
    },
  });

  const base = screens.ciudad;
  screens.ciudad = () => base().replace('<h2>Lugares</h2>',
    `<button class="choice polis" data-act="ir" data-v="polis"><b>${POLIS[save().currentCityId]?.name || 'Alrededores'}</b><span>${POLIS[save().currentCityId] ? 'Solo aquí · y los alrededores por explorar' : 'Explora y descubre lugares ocultos'}</span></button><h2>Lugares</h2>`);

  // Los trazos largos de «no probado»: se ven desde el primer día en Relaciones.
  const rel = screens.relaciones;
  screens.relaciones = () => `${rel()}<h2>Lo que puede pasar</h2>
    <div class="panel small"><p><b>Vínculos y celos.</b> Con confianza hay romances; un dios puede ponerse celoso o visitarte.</p>
    <p><b>Arena y rivales.</b> Suben de nivel a la vez que tú.</p><p><b>Muerte y legado.</b> Tu linaje y tus gestas pasan a quien herede.</p>
    <div class="row"><button data-act="ir" data-v="arena">Ver la arena</button><button data-act="ir" data-v="linaje">Ver linaje</button></div></div>`;

  window.POLIS = { data: POLIS, explore, tombEnter, tombStep, tombOut, atlas };
})();
