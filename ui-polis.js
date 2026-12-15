// Lo propio de cada polis, y lo que solo aparece explorando sus alrededores.
(function () {
  const D = DATA, E = ENGINE, H = HUNT;
  const { screens, actions, ui, flashBox, dayLine, hpBar, apply, go } = UI;
  const save = () => UI.save;
  const lacks = (n) => (n === 1 ? 'Te falta 1 dracma.' : `Te faltan ${n} dracmas.`);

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
    if (s.hero.gold < cost) return lacks(cost - s.hero.gold);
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
        if (s.hero.gold < c) return no(lacks(c - s.hero.gold));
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

  // Ciudades con una acción propia: cada opción es [texto, ayuda, qué pasa].
  // test: se intenta con un atributo · swap: se cambian cosas · guess: se adivina.
  const MAT = (id) => D.materials[id][0].toLowerCase();
  const test = (label, attr, hard, win, lose = 'Hoy no sale.') => ({ label, help: (s) => `${D.attrs[attr][0]} · ${Math.round(odds(s, attr, hard) * 100)} %`,
    run: (s) => {
      if (roll(s, label) >= odds(s, attr, hard)) return yes(lose, reward(s, { xp: 5 }));
      const { mat, ...rest } = win.get;
      const gains = reward(s, rest);
      if (mat) { s.materials[mat[0]] += mat[1]; gains.push(`+${mat[1]} ${MAT(mat[0])}`); }
      return yes(win.text, gains);
    } });
  const swap = (label, give, get, text) => ({ label,
    help: () => `Das ${Object.entries(give).map(([k, n]) => `${n} ${k === 'gold' ? 'dracmas' : MAT(k)}`).join(' y ')}`,
    ok: (s) => Object.entries(give).every(([k, n]) => (k === 'gold' ? s.hero.gold : s.materials[k]) >= n),
    run: (s) => {
      for (const [k, n] of Object.entries(give)) if (k === 'gold') s.hero.gold -= n; else s.materials[k] -= n;
      const { heal, mat, ...rest } = get;
      const gains = reward(s, rest);
      if (mat) { s.materials[mat[0]] += mat[1]; gains.push(`+${mat[1]} ${MAT(mat[0])}`); }
      if (heal) { s.hero.wounds = 0; gains.push('Heridas curadas'); }
      return yes(text, gains);
    } });
  const own = (name, text, list) => ({ name, text,
    options: (s) => list.map((o) => [o.label, o.help(s), o.ok ? o.ok(s) : true]),
    play: (s, i) => (list[i].ok && !list[i].ok(s) ? no('No te llega para eso.') : list[i].run(s)) });

  Object.assign(POLIS, {
    calidon: own('La batida del jabalí', 'Aquí todo se mide contra una bestia que ya murió. Sus nietos siguen en las viñas.', [
      test('Seguir el rastro', 'destreza', 4, { text: 'Los encuentras antes del mediodía.', get: { xp: 30, mat: ['colmillo', 2] } }),
      test('Esperar de frente', 'fuerza', 5, { text: 'Aguantas la carga y los viñadores pagan.', get: { gold: 35, kleos: 1 } }, 'Te pasan por encima de las viñas.')]),
    tegea: own('El asilo de Atenea Alea', 'El templo protege a quien entra: nadie te toca dentro.', [
      swap('Acogerte al asilo', { gold: 12 }, { heal: true, god: ['atenea', 8] }, 'Duermes entre columnas y amaneces entero.'),
      swap('Ofrendar una piel', { piel: 1 }, { xp: 20, god: ['artemisa', 15] }, 'La sacerdotisa la cuelga junto a la del gran jabalí.')]),
    yolco: own('El astillero del Argo', 'De aquí salieron los argonautas y todavía se construye con prisa.', [
      test('Cargar maderos', 'fuerza', 4, { text: 'Cobras la jornada completa.', get: { gold: 22, xp: 12 } }),
      test('Ajustar las cuadernas', 'destreza', 5, { text: 'El maestro te regala el bronce sobrante.', get: { xp: 20, mat: ['bronce', 2] } })]),
    larisa: own('La doma', 'Llanura de caballos: aquí se te juzga por cómo caes.', [
      test('Domar un potro', 'voluntad', 4, { text: 'Deja de tirarte. El dueño paga.', get: { gold: 30, xp: 10 } }, 'Comes polvo tres veces.'),
      test('Carrera a pelo', 'destreza', 5, { text: 'Llegas primero por un cuello.', get: { kleos: 2, gold: 20 } })]),
    egas: own('El banquete del rey', 'En la vieja capital se decide todo con una copa en la mano.', [
      test('Beber y callar', 'voluntad', 4, { text: 'Escuchas lo que no debías.', get: { xp: 30, mat: ['hierba', 2] } }, 'Te acuestas antes que las noticias.'),
      test('Brindar con ingenio', 'carisma', 5, { text: 'El rey ríe y te lanza una bolsa.', get: { gold: 45, kleos: 1 } }, 'El brindis cae en silencio.')]),
    maronea: own('El trueque tracio', 'Puerta del norte: la moneda sirve menos que lo que traes.', [
      swap('Hierbas por plata', { hierba: 2 }, { gold: 24 }, 'El jinete huele el atado y paga.'),
      swap('Pieles por colmillos', { piel: 2 }, { mat: ['colmillo', 2] }, 'Cambio hecho sin una palabra.')]),
    calcis: own('Las corrientes del Euripo', 'El agua cambia de sentido varias veces al día y la ciudad apuesta sobre ello.', [0, 1].map((i) => ({
      label: ['Apostar: va al norte', 'Apostar: va al sur'][i], help: () => '15 dracmas · doblas si aciertas', ok: (s) => s.hero.gold >= 15,
      run: (s) => { s.hero.gold -= 15; if (roll(s, 'euripo') < 0.5) return yes('La corriente gira al revés.'); s.hero.gold += 32; return yes('Aciertas con la marea.', ['+17 dracmas']); } }))),
    delos: own('Los peregrinos', 'Isla santuario: aquí no se nace ni se muere, se peregrina.', [
      test('Guiar a los peregrinos', 'carisma', 4, { text: 'Te dejan una ofrenda por el camino andado.', get: { gold: 18, god: ['apolo', 10] } }),
      swap('Coronar el altar de cuernos', { gold: 15 }, { kleos: 1, god: ['apolo', 20] }, 'El humo sube recto.')]),
    cnoso: own('Los ecos del laberinto', 'Todo en esta ciudad tiene un corredor de más.', [
      test('Trazar el mapa de un corredor', 'mente', 4, { text: 'Vuelves por donde entraste, con algo en la mano.', get: { xp: 30, mat: ['bronce', 2] } }, 'Sales por otra puerta, sin nada.'),
      test('Saltar al toro', 'destreza', 6, { text: 'La plaza entera grita tu nombre.', get: { kleos: 3, gold: 30 } }, 'Ruedas por la arena.')]),
    rodas: own('A la sombra del Coloso', 'Puerto que mira al sur y un gigante de bronce en boca de todos.', [
      test('Subir al andamio del coloso', 'voluntad', 4, { text: 'Remachas una placa y te pagan en metal.', get: { xp: 15, mat: ['bronce', 3] } }),
      swap('Meter mercancía en un barco', { bronce: 2 }, { gold: 30 }, 'El armador paga al contado.')]),
    mitilene: own('El certamen de versos', 'En Lesbos un buen verso paga la cena y uno malo se recuerda.', [
      test('Componer algo nuevo', 'mente', 5, { text: 'La taberna lo repite al día siguiente.', get: { kleos: 2, xp: 20 } }, 'Se oye toser.'),
      test('Cantar uno antiguo', 'carisma', 3, { text: 'Corean contigo y pasan el cuenco.', get: { gold: 18 } })]),
    quios: own('Mástique y vino', 'La isla vive de una resina que no sale en otro sitio y de un vino negro.', [
      test('Sangrar lentiscos', 'destreza', 4, { text: 'Las lágrimas salen limpias.', get: { gold: 25, mat: ['hierba', 1] } }),
      swap('Comprar un ánfora de vino negro', { gold: 20 }, { heal: true, god: ['dioniso', 12] }, 'Bebes con los de la isla y se te va el dolor.')]),
    lemnos: own('La fragua de Hefesto', 'El suelo humea y los herreros dicen que el cojo trabaja debajo.', [
      swap('Fundir bronce con los herreros', { gold: 20 }, { mat: ['bronce', 3] }, 'El crisol no se queja.'),
      test('Aguantar el calor del fuelle', 'voluntad', 5, { text: 'El maestro inclina la cabeza.', get: { xp: 35, god: ['hefesto', 12] } }, 'Sales a respirar antes de tiempo.')]),
    itaca: own('El hogar y el arco', 'Isla pequeña a la que todo el mundo quiere volver.', [
      swap('Sentarte junto al fuego', { hierba: 1 }, { heal: true, xp: 10 }, 'Nadie te pregunta nada hasta que has comido.'),
      test('Tensar el arco viejo', 'fuerza', 6, { text: 'La cuerda canta. La sala enmudece.', get: { kleos: 3, xp: 30 } }, 'No cede ni un dedo.')]),
    troya: own('Guardia en las murallas', 'La guerra no se ha ido: se turna.', [
      test('Vigilar la puerta Escea', 'voluntad', 4, { text: 'Turno sin sorpresas y paga de soldado.', get: { gold: 28, xp: 15 } }),
      test('Salir en escaramuza', 'fuerza', 5, { text: 'Vuelves con bronce ajeno.', get: { kleos: 2, mat: ['bronce', 3] } }, 'Vuelves corriendo.')]),
    xanto: own('El fuego que no se apaga', 'La piedra arde sola desde que cayó la Quimera.', [
      swap('Ofrecer un colmillo a las llamas', { colmillo: 1 }, { xp: 30, god: ['apolo', 12] }, 'El fuego se pone azul un instante.'),
      test('Templar la punta en la llama', 'destreza', 5, { text: 'El metal queda como nuevo y sobra.', get: { xp: 15, mat: ['bronce', 2] } })]),
    mileto: own('La disputa de los sabios', 'Aquí se discute de qué está hecho el mundo, con apuestas.', [
      test('Defender que todo es agua', 'mente', 4, { text: 'El corro te aplaude y paga la ronda.', get: { xp: 40, gold: 15 } }, 'Te contestan con una pregunta mejor.'),
      test('Medir la sombra', 'destreza', 5, { text: 'Calculas la altura del templo.', get: { kleos: 2, xp: 30 } })]),
    efeso: own('La casa de la diosa', 'El gran templo sigue creciendo y todos ponen una piedra.', [
      swap('Ofrecer pieles a Ártemis', { piel: 2 }, { xp: 30, god: ['artemisa', 20] }, 'La sacerdotisa las extiende ante la estatua.'),
      test('Izar un tambor de columna', 'fuerza', 5, { text: 'La cuadrilla te vitorea.', get: { gold: 40, kleos: 1 } }, 'La cuerda te quema las manos.')]),
    halicarnaso: own('El taller del sepulcro', 'Todo un pueblo tallando para un solo muerto.', [
      test('Tallar un friso', 'destreza', 4, { text: 'El maestro lo deja como está.', get: { gold: 35, xp: 20 } }),
      swap('Entregar bronce para las grapas', { bronce: 2 }, { gold: 34, kleos: 1 }, 'El capataz anota tu nombre.')]),
    tarento: own('El baile contra el veneno', 'Cuando pica la tejedora, la ciudad entera toca y baila.', [
      swap('Pagar a los músicos', { gold: 15 }, { heal: true, god: ['dioniso', 10] }, 'Bailas hasta caer y te levantas sin dolores.'),
      test('Bailar hasta el alba', 'voluntad', 4, { text: 'Aguantas más que el tambor.', get: { xp: 35, kleos: 1 } }, 'Caes a medianoche.')]),
    crotona: own('La escuela del silencio', 'Atletas y sabios: el cuerpo y el número.', [
      test('Pasar el día sin hablar', 'voluntad', 5, { text: 'Entiendes algo que no sabrías decir.', get: { xp: 55 } }, 'Se te escapa una palabra.'),
      test('Luchar con un campeón', 'fuerza', 5, { text: 'Lo levantas del suelo. Crotona no lo olvidará.', get: { kleos: 3, gold: 20 } }, 'Te deja en la arena.')]),
    siracusa: own('La oreja del tirano', 'Una cantera donde todo susurro llega arriba.', [
      test('Escuchar en la Latomía', 'mente', 5, { text: 'Lo que oyes vale plata.', get: { gold: 55 } }, 'Solo oyes tu eco.'),
      swap('Lanzar una moneda a Aretusa', { gold: 10 }, { xp: 20, god: ['demeter', 15] }, 'El agua se la lleva hacia Grecia.')]),
    agrigento: own('El valle de los templos', 'Una fila de templos y cada uno pide lo suyo.', [
      swap('Recorrer los altares', { gold: 20 }, { xp: 30, god: ['zeus', 25] }, 'En el último, un trueno sin nubes.'),
      test('Bajar a las minas de azufre', 'voluntad', 4, { text: 'Subes con el saco lleno.', get: { gold: 30, mat: ['bronce', 2] } }, 'El aire te echa fuera.')]),
    cumas: own('Las hojas de la Sibila', 'Sus respuestas vuelan si tardas en leerlas.', [
      test('Juntar las hojas', 'mente', 4, { text: 'La frase tiene sentido y es para ti.', get: { xp: 50, god: ['apolo', 15] } }, 'El viento llega antes.'),
      swap('Llevar un panal al lago', { hierba: 2 }, { heal: true, kleos: 1 }, 'Algo bajo el agua lo acepta.')]),
  });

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
  const godOf = (s) => D.cities[s.currentCityId].god || { corinto: 'poseidon', atenas: 'atenea', argos: 'hera', esparta: 'ares', megara: 'poseidon', delfos: 'apolo', tebas: 'dioniso', calidon: 'artemisa', tegea: 'atenea', yolco: 'hefesto', delos: 'apolo', cnoso: 'zeus', itaca: 'atenea', troya: 'atenea', xanto: 'apolo', lemnos: 'hefesto', mileto: 'apolo', efeso: 'artemisa', halicarnaso: 'apolo', tarento: 'poseidon', crotona: 'hera', siracusa: 'demeter', agrigento: 'zeus', cumas: 'apolo' }[s.currentCityId] || 'zeus';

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
    const block = (key, cost = 0) => (doneToday(s, key) ? 'Ya lo hiciste hoy.' : !s.actionBlocksLeft ? 'Sin bloques: duerme para seguir.' : s.hero.gold < cost ? lacks(cost - s.hero.gold) : '');
    const btn = (act, v, label, help, why) => `<button class="choice" data-act="${act}" data-v="${v}" ${why ? `disabled data-why="${why}"` : ''}><b>${label}</b><span>${help || ''}</span></button>`;
    if (a.dive && a.dive.city === city) {
      return `<h1>Bajo tierra</h1>${hpBar()}${flashBox()}<div class="panel"><p>Cámara ${a.dive.floor + 1} de 3. Llevas <b>${a.dive.pot} dracmas</b>.</p></div>
        ${btn('tumba_bajar', '', 'Bajar a la siguiente', `${Math.round(CHANCE[a.dive.floor] * 100)} % · +${LOOT[a.dive.floor]} dracmas`)}${btn('tumba_salir', '', 'Salir con lo que llevas', '')}`;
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
    tumba_bajar: () => apply(tombStep(save())),
    tumba_salir: () => apply(tombOut(save())),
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

  const IDENTITY = Object.fromEntries(Object.entries(POLIS).filter(([, p]) => !p.tomb && !p.ask).map(([id, p]) => [id, p.text]));
  const base = screens.ciudad;
  screens.ciudad = () => base().replace('<h2>Lugares</h2>',
    `<button class="choice polis" data-act="ir" data-v="polis"><b>${POLIS[save().currentCityId]?.name || 'Alrededores'}</b><span>${POLIS[save().currentCityId] ? (IDENTITY[save().currentCityId] || 'Solo aquí · y los alrededores por explorar') : 'Explora y descubre lugares ocultos'}</span></button><h2>Lugares</h2>`);

  // Los trazos largos de «no probado»: se ven desde el primer día en Relaciones.
  const rel = screens.relaciones;
  screens.relaciones = () => `${rel()}<h2>Lo que puede pasar</h2>
    <div class="panel small"><p><b>Vínculos y celos.</b> Con confianza hay romances; un dios puede ponerse celoso o visitarte.</p>
    <p><b>Arena y rivales.</b> Suben de nivel a la vez que tú.</p><p><b>Muerte y legado.</b> Tu linaje y tus gestas pasan a quien herede.</p>
    <div class="row"><button data-act="ir" data-v="arena">Ver la arena</button><button data-act="ir" data-v="linaje">Ver linaje</button></div></div>`;

  window.POLIS = { data: POLIS, explore, tombEnter, tombStep, tombOut, atlas };
})();
