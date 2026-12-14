// Pantallas de la etapa 5: duelo, muerte, heredero y linaje. Se carga la última y arranca.
(function () {
  const D = DATA, A = ART, H = HUNT, X = DUEL;
  const { screens, actions, ui, esc, flashBox, apply, persist, go, tone } = UI;

  const off = (cond) => (cond ? '' : 'disabled');
  const label = (p) => (p >= 0.9 ? 'seguro' : p >= 0.55 ? 'arriesgado' : 'desesperado');
  const bar = (v, max, id) => `<div class="bar hp"><i id="${id}" style="width:${(100 * v) / max}%"></i></div>`;

  // Con un duelo abierto o el héroe muerto no hay otra pantalla de juego.
  window.forcedScreen = () => (UI.save.dead ? 'muerte' : UI.save.duel ? 'duelo' : null);

  const price = { legado: 'Si caes, MUERES y te sucede un heredero.', suave: 'Si caes, te rescatan: pierdes dracmas y arrastras una herida.', sin: 'Si caes, despiertas en casa con menos dracmas.' };

  function begin(id, kind) {
    const save = UI.save;
    const chance = X.odds(save, id, kind);
    const name = X.spec(save, id).name;
    const cost = kind === 'rival' ? 'A primera sangre: no hay riesgo para tu vida.' : price[save.config.muerte];
    if (!confirm(`Duelo contra ${name}: ${label(chance)}. ${cost} ¿Empezar?`)) return;
    const res = X.start(save, id, kind);
    if (!res.ok) return apply(res);
    persist();
    tone([196, 262, 330]);
    go('duelo');
  }

  screens.duelo = () => {
    const save = UI.save;
    const d = save.duel;
    const s = X.spec(save, d.foeId);
    const me = H.stats(save);
    const can = X.moves(save, d);
    const [name, note] = D.techniques[save.hero.paths[0]];
    const button = (move, title, desc) => `<button class="choice" data-act="mover" data-v="${move}" ${off(can.includes(move))}><b>${title}</b><span>${desc}</span></button>`;
    return `<h1>Duelo: ${s.name}</h1>
      ${D.bossRules[d.foeId] ? `<p class="small risk-arriesgado">${D.bossRules[d.foeId][0]}</p>` : ''}
      <div class="pottery"><div class="fighters">
        <div>${A.figure(save.hero.figure, 72)}${bar(d.hp, me.maxHp, 'duel-me')}</div>
        <div>${A.foe(s.art, 72)}${bar(d.foe, d.foeMax, 'duel-foe')}</div>
      </div></div>
      <p class="small">Tú ${d.hp} de ${me.maxHp} · enemigo ${d.foe} de ${d.foeMax}</p>
      <div role="status">${d.log.map((l) => `<p class="small center rise">${esc(l)}</p>`).join('')}</div>
      <div class="panel"><p><b>${D.intents[d.intent][0]}</b></p><p class="small dim">${D.intents[d.intent][1]}</p></div>
      <p class="small">Ánimo ${d.mood} de 3 · Favor ${d.faith} de 3</p>
      ${d.ready ? `<h3>Relevo</h3>${X.switches(save).map(([k, t]) => `<button class="primary wide" data-act="mover" data-v="${k}">${t}</button>`).join('')}` : ''}
      <div class="moves">
      ${button('golpe', 'Golpear', 'Daño normal.')}
      ${button('carga', 'Cargar', 'Mucho daño; recibes más.')}
      ${button('finta', 'Fintar', 'Abre una guardia; si no, casi nada.')}
      ${button('guardia', 'Cubrirte', 'Recibes poco y ganas ánimo.')}
      ${button('tecnica', name, `${note} Cuesta 2 de ánimo.`)}
      ${button('don', 'Don divino', 'Golpe enorme. Pide favor lleno y ser devoto.')}
      ${button('hierbas', `Hierbas (${save.materials.hierba})`, 'Recuperas un 40 % de vida.')}
      ${button('hablar', 'Hablar', 'Puede desconcertarlo. Una vez.')}
      </div>
      <button class="wide" data-act="huir">Retirarte (−1 kleos)</button>`;
  };

  screens.duelofin = () => {
    const f = ui.result;
    return `<h1>${f.text}</h1>
      <div class="panel rise">${f.lines.map((l) => `<p>${l}</p>`).join('')}${f.note ? `<p><b>${f.note}</b></p>` : ''}
        ${f.gains ? `<p><b>${f.gains.join(' · ')}</b></p>` : ''}
        ${(f.loot || []).map((l) => `<p>${l.kind === 'item' ? `${D.items[l.id][0]} (${D.rarities[l.rarity][0].toLowerCase()})` : `${D.materials[l.id][0]} ×${l.n}`}</p>`).join('')}
        ${(f.titles || []).map((t) => `<p class="synergy">Título: ${t}</p>`).join('')}</div>
      <button class="primary wide" data-act="ir" data-v="ciudad">${f.died ? 'Ver su final' : 'Volver a la ciudad'}</button>`;
  };

  screens.muerte = () => {
    const save = UI.save;
    const h = save.hero;
    const kinds = X.heirs(save);
    const f = (ui.heir = ui.heir || { kind: 'hijo', name: '', figure: h.figure, path: h.paths[0], sparks: [], heat: 0 });
    const rule = D.heirs[f.kind][2];
    const chip = (act, v, on, text) => `<button class="choice" data-act="${act}" data-v="${v}" aria-pressed="${on}"><b>${text}</b></button>`;
    return `<div class="pottery"><div class="inner center">${A.figure(h.figure, 90)}<h1>${esc(h.name)}</h1><p>${save.dead.epithet}</p></div></div>
      <p class="center">Día ${save.dead.day}. ${save.dead.apotheosis ? 'Asciende' : 'Cae'} ${save.dead.cause}. Nivel ${h.level}, ${h.kleos} de kleos.</p>
      <div class="panel">${save.chronicle.slice(-5).map((c) => `<p class="small">${esc(c)}</p>`).join('')}</div>
      <p>${h.kleos >= D.cult.kleos ? 'Su fama basta: tendrá tumba y culto, que rinde cada día.' : `Sin culto: hacían falta ${D.cult.kleos} de kleos.`}</p>
      <h2>Quién sigue</h2>${flashBox()}
      ${kinds.map((k) => `<button class="choice" data-act="heredero" data-v="${k}" aria-pressed="${f.kind === k}"><b>${D.heirs[k][0]}</b><span>${D.heirs[k][1]}</span></button>`).join('')}
      <label class="field" for="heir">Nombre</label><input type="text" id="heir" data-bind="ui.heirName" maxlength="24" autocomplete="off" value="${esc(ui.heirName || X.defaultName(save, f.kind))}">
      <fieldset><legend>Figura</legend><div class="chips">${Object.entries(D.figures).map(([v, n]) => chip('heredar', `figure:${v}`, f.figure === v, n)).join('')}</div></fieldset>
      <fieldset><legend>Camino</legend><div class="chips">${Object.entries(D.paths).map(([v, [n]]) => chip('heredar', `path:${v}`, f.path === v, n)).join('')}</div></fieldset>
      ${rule.sparks && h.traits.length ? `<fieldset><legend>Chispas de legado: ${f.sparks.length} de ${Math.min(X.sparkLimit(save, f.kind), h.traits.length)}</legend><div class="chips">${h.traits.map((t) => chip('chispa', t, f.sparks.includes(t), D.traits[t][0])).join('')}</div></fieldset>` : ''}
      <fieldset><legend>Calor de la nueva vida</legend><div class="chips">${D.heat.map((n, i) => chip('heredar', `heat:${i}`, f.heat === i, n)).join('')}</div>
        <p class="small dim">Cada punto: enemigos un 10 % más duros, hierbas un 10 % peores y +1 kleos por hazaña.</p></fieldset>
      <p class="small dim">Pasan treinta días. Álbum, bestiario y crónica se quedan.</p>
      <button class="primary wide" data-act="suceder">Continuar el linaje</button>
      <button class="wide" data-act="exportar" data-v="${ui.slot()}">Exportar partida</button>
      <button class="wide" data-act="ir" data-v="inicio">Cambiar de partida</button>`;
  };

  screens.linaje = () => {
    const save = UI.save;
    const total = X.lineageKleos(save);
    const next = D.track[save.claimed];
    return `<button data-act="ir" data-v="personaje">Volver</button><h1>Linaje</h1>${flashBox()}
      <h2>Pista de kleos</h2><div class="panel"><p>Kleos de tu estirpe: <b>${total}</b></p>
        ${next ? `${bar(Math.min(total, next[0]), next[0], 'track')}<p class="small">Siguiente hito a ${next[0]}: ${next[1] === 'titulo' ? `título «${next[2]}»` : `objeto ${D.rarities[next[2]][0].toLowerCase()}`}. No caduca.</p>
          <button class="wide" data-act="reclamar" ${off(total >= next[0])}>Reclamar</button>` : '<p>Has completado la pista.</p>'}</div>
      <h2>Antepasados</h2>${save.dynasty.map((a, i) => `<div class="panel"><b>${esc(a.name)}</b>, ${esc(a.epithet)}<br><span class="small dim">Nivel ${a.level} · ${a.kleos} de kleos · murió el día ${a.day}, ${esc(a.cause)}</span>
        ${a.cult ? (a.profaned ? `<p class="small risk-desesperado">Tumba profanada.</p><button class="wide" data-act="cuidar" data-v="${i}">Cuidarla (1 bloque, ${D.cult.care} dracmas)</button>` : `<p class="small">Tiene culto: +${D.cult.income} dracmas cada amanecer.</p>`) : ''}</div>`).join('') || '<p class="dim">Eres la primera persona de tu linaje.</p>'}`;
  };

  const basePersonaje = screens.personaje;
  screens.personaje = () => basePersonaje().replace('<h2>Partida</h2>', `<button class="wide" data-act="ir" data-v="linaje">Linaje y pista de kleos</button>
    ${UI.save.scar > UI.save.worldDay ? `<p class="small risk-desesperado">Herida grave hasta el día ${UI.save.scar}: −10 % de vida.</p>` : ''}<h2>Partida</h2>`);

  Object.assign(actions, {
    jefe: (v) => begin(D.zones[v].boss, 'jefe'),
    guardian: () => begin(D.ruin.boss, 'ruina'),
    duelorival: (v) => begin(v, 'rival'),
    mover: (v) => {
      const res = X.move(UI.save, v);
      if (!res.ok) return apply(res);
      persist();
      if (!res.over) {
        tone([220]);
        return UI.render(true);
      }
      tone(res.died ? [220, 175, 131] : [392, 494, 587, 784]);
      ui.result = res;
      go('duelofin');
    },
    huir: () => { if (confirm('¿Retirarte? Pierdes 1 de kleos.')) actions.mover('huir'); },
    heredero: (v) => { ui.heir.kind = v; ui.heir.sparks = []; UI.render(true); },
    heredar: (v) => { const [k, o] = v.split(':'); ui.heir[k] = k === 'heat' ? +o : o; UI.render(true); },
    chispa: (v) => {
      const f = ui.heir;
      f.sparks = f.sparks.includes(v) ? f.sparks.filter((t) => t !== v) : [...f.sparks, v].slice(-X.sparkLimit(UI.save, f.kind) || f.sparks.length);
      UI.render(true);
    },
    suceder: () => {
      const res = X.succeed(UI.save, ui.heir.kind, { ...ui.heir, name: ui.heirName }, Date.now());
      if (!res.ok) return apply(res);
      ui.heir = null;
      ui.heirName = '';
      UI.replace(res.save);
      persist();
      go('ciudad');
    },
    reclamar: () => apply(X.claim(UI.save)),
    cuidar: (v) => apply(X.careTomb(UI.save, +v)),
  });

})();
