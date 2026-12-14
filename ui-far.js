// Etapas 11 y 12 en pantalla: la guerra de Troya, los ritos de cada lugar y las expediciones. Se carga antes de ui-sea.js.
(function () {
  const D = DATA, T = TROY, F = FAR;
  const { screens, actions, esc, apply, persist, go } = UI;
  const off = (cond) => (cond ? '' : 'disabled');

  const bar = (label, n) => `<div class="small">${label} ${n}</div><div class="bar hp"><i style="width:${n}%"></i></div>`;
  const powerBlock = (name, p, known) => `<div class="panel"><h3>${name}</h3>${known
    ? `${bar('Moral', p.morale)}${bar('Provisiones', p.supplies)}${bar('Flota', p.fleet)}`
    : '<p class="small dim">No sabes cómo andan. Un espía lo sabría.</p>'}</div>`;

  // La guerra: tú, tu bando y el frente.
  function war(save) {
    if (!T.here(save)) return '';
    const w = save.troy;
    if (w.over) return `<h2>La guerra</h2><div class="panel"><p>${D.war.outcome[w.over]}</p><p class="small dim">${D.war.after[w.over]}</p></div>`;
    if (!T.active(save)) return `<h2>La guerra</h2><div class="panel"><p class="small">Aún hay paz. Se oye que a los puertos del este llegan velas. Empieza hacia el día ${D.war.start}.</p></div>`;
    const spied = save.worldDay - w.intel <= 5 && w.intel > 0;
    const mineKnown = (s) => w.side === s || spied;
    const front = w.balance === 0 ? 'igualado' : w.balance > 0 ? `a favor de los aqueos (${w.balance})` : `a favor de los troyanos (${-w.balance})`;
    const free = save.actionBlocksLeft > 0 && save.hero.level >= D.war.min;
    const roles = Object.entries(D.war.roles).map(([id, [name, text]]) => `<button class="wide" data-act="tr_oficio" data-v="${id}" ${off(w.role !== id && (id === 'fuera' || w.side))}>${name}${w.role === id ? ' ✓' : ''} <span class="small dim">${text}</span></button>`).join('');
    const sides = ['aqueos', 'troyanos'].map((s) => `<button class="wide" data-act="tr_bando" data-v="${s}" ${off(w.side !== s)}>Con los ${D.war.sides[s].toLowerCase()}${w.side && w.side !== s ? ' <span class="small dim">(cambiar cuesta 2 de hibris)</span>' : ''}</button>`).join('');
    const doing = { soldado: ['tr_luchar', 'Pelear en la línea', '60 dracmas si vences, 1 bloque'], espia: ['tr_espiar', 'Cruzar de noche', '1 bloque'], proveedor: ['tr_abastecer', 'Entregar suministros', '2 de bronce o hierbas, 1 bloque'] }[w.role];
    return `<h2>La guerra</h2><div class="panel"><p>Acto ${T.phase(save)} de 5. El frente está ${front}.</p>
      <p class="small dim">Hay nivel ${D.war.min} para entrar. Termina sola hacia el día ${D.war.end}: tú decides si pesas.</p></div>
      ${powerBlock('Aqueos', w.aq, mineKnown('aqueos'))}${powerBlock('Troyanos', w.tr, mineKnown('troyanos'))}
      <div class="panel"><h3>Tu sitio</h3>${sides}${roles}
      ${doing ? `<button class="primary wide" data-act="${doing[0]}" ${off(free)}>${doing[1]} <span class="small dim">(${doing[2]})</span></button>` : '<p class="small dim">Fuera de la guerra no hay obligaciones. Aquí el bronce se vende más caro.</p>'}</div>`;
  }

  // Lo propio de cada lugar.
  function rites(save) {
    return F.ritesHere(save).map((r) => {
      const done = r.once && save.far.rites.includes(r.id);
      const locked = r.needs === 'welcome' && !save.far.welcomed[r.city];
      const c = r.cost || {};
      const cost = [c.gold && `${F.price(save, c.gold)} dracmas`, c.blocks && `${c.blocks} bloque`, c.mat && Object.entries(c.mat).map(([k, n]) => `${n} de ${D.materials[k][0].toLowerCase()}`).join(', ')].filter(Boolean).join(' · ');
      return `<h2>${esc(r.name)}</h2><div class="panel"><p class="small">${r.text}</p>${done ? '<p class="small">Hecho.</p>' : locked ? '<p class="small dim">Aún no te han acogido como huésped.</p>'
        : `<button class="wide" data-act="rito" data-v="${r.id}">Hacerlo <span class="small dim">(${cost})</span></button>`}</div>`;
    }).join('');
  }

  const shapeBanner = (save) => {
    const s = F.shapeNow(save);
    return s ? `<p class="small risk-arriesgado">${esc(s.name)}: ${esc(s.text)} Hasta el día ${save.far.shape.until}.</p>` : '';
  };

  // La expedición en curso: llegada y vuelta.
  function trip(save) {
    const e = save.far.exp;
    if (!e || save.currentCityId !== D.expeditions[e.id].city) return '';
    const x = D.expeditions[e.id];
    if (save.far.event) {
      return `<h2>La llegada</h2><div class="panel"><p>${x.law.text}</p>${x.law.options.map(([label, , fx], i) => `<button class="wide" data-act="ley" data-v="${i}">${label}${fx.prep ? ` <span class="small dim">(pide: ${esc(x.prep[fx.prep][0].toLowerCase())})</span>` : ''}</button>`).join('')}</div>`;
    }
    const n = F.preps(save, e.id).length;
    return `<h2>De vuelta</h2><div class="panel"><p class="small">${save.far.welcomed[x.city] ? 'Te han acogido.' : 'No te han acogido.'} Preparaste ${n} de ${Object.keys(x.prep).length}. No siempre se vuelve con premio.</p>
      <button class="primary wide" data-act="regresar">Emprender el regreso <span class="small dim">(${x.days} días)</span></button></div>`;
  }

  function expeditions(save) {
    if (!save.realm.ship) return '';
    return `<h2>Los márgenes del mundo</h2>${Object.entries(D.expeditions).map(([id, x]) => {
      const bad = F.can(save, id);
      const have = F.preps(save, id);
      return `<div class="panel"><h3>${esc(x.name)}</h3><p class="small">${x.text}</p><p class="small dim">Nivel ${x.min} · ${x.days} días de ida y otros tantos de vuelta · ${x.food} raciones</p>
        ${Object.entries(x.prep).map(([pid, [label, cost, text]]) => `<button class="wide" data-act="preparar" data-v="${id}:${pid}" ${off(!have.includes(pid) && !save.far.exp)}>${have.includes(pid) ? '✓ ' : ''}${label} <span class="small dim">${have.includes(pid) ? 'listo' : `${cost.gold ? `${cost.gold} dracmas ` : ''}${cost.mat ? Object.entries(cost.mat).map(([k, n]) => `${n} de ${D.materials[k][0].toLowerCase()}`).join(', ') : ''}`} · ${text}</span></button>`).join('')}
        <button class="wide" data-act="partir" data-v="${id}" ${off(!bad)}>Partir a ${esc(x.name)}${bad ? ` <span class="small dim">(${bad.text})</span>` : ''}</button></div>`;
    }).join('')}`;
  }

  window.farPanel = () => shapeBanner(UI.save) + war(UI.save) + rites(UI.save);

  const baseCity = screens.ciudad;
  screens.ciudad = () => {
    const save = UI.save;
    let html = baseCity();
    const extra = trip(save);
    const own = (T.here(save) || F.ritesHere(save).length) && !html.includes('data-v="gestas"') ? '<button class="wide" data-act="ir" data-v="gestas">Aquí: lo propio del lugar</button>' : '';
    return html.replace('<h2>Lugares</h2>', `${shapeBanner(save)}${extra}${own}<h2>Lugares</h2>`);
  };

  // Al llegar a un margen hay que saludar antes que nada: la pantalla se impone hasta decidir.
  screens.llegada = () => `<h1>${esc(D.cities[UI.save.currentCityId].name)}</h1>${UI.dayLine()}${UI.flashBox()}${trip(UI.save) || '<button class="primary wide" data-act="ir" data-v="ciudad">Seguir</button>'}`;
  const baseForced = window.forcedScreen;
  window.forcedScreen = () => baseForced() || (UI.save.far.event ? 'llegada' : null);

  const baseMap = screens.mapa;
  screens.mapa = () => {
    const save = UI.save;
    return baseMap() + (window.SEA?.inPort(save) && !save.far.exp ? expeditions(save) : '');
  };

  // La ley de cada ciudad, junto al juicio.
  const baseRealm = screens.reino;
  screens.reino = () => {
    const law = D.lawOf(UI.save.currentCityId, UI.save);
    const asylum = { perdona: 'el templo perdona', media: 'el templo media', niega: 'el templo no ampara' }[law.asylum];
    return baseRealm().replace('<h2>Bestia del mundo</h2>', `<h2>Ley de ${esc(D.cities[UI.save.currentCityId].name)}</h2><div class="panel"><p><b>${law.name}.</b> ${law.text}</p><p class="small dim">Multas ×${law.fine} · alegato ${law.odds >= 0 ? '+' : ''}${Math.round(law.odds * 100)} % · ${asylum}${law.flog ? ' · azotan al ladrón' : ''}</p></div><h2>Bestia del mundo</h2>`);
  };

  const fightThen = (res) => {
    if (!res.ok) return apply(res);
    persist();
    UI.fight({ ...res, title: 'La guerra', after: () => '<button class="primary wide" data-act="ir" data-v="gestas">Volver</button>' });
  };
  const act = (fn) => (v) => apply(fn(UI.save, v));
  Object.assign(actions, {
    tr_bando: (v) => apply(T.join(UI.save, v)),
    tr_oficio: act(T.setRole),
    tr_luchar: () => fightThen(T.fight(UI.save)),
    tr_espiar: () => apply(T.spy(UI.save)),
    tr_abastecer: () => apply(T.supply(UI.save)),
    rito: act(F.rite),
    preparar: (v) => { const [id, p] = v.split(':'); apply(F.prepare(UI.save, id, p)); },
    partir: (v) => {
      const res = F.depart(UI.save, v);
      if (!res.ok) return apply(res);
      persist();
      go('ciudad');
      apply(res);
    },
    ley: (v) => { const res = F.law(UI.save, Number(v)); if (res.ok) { persist(); go('ciudad'); } apply(res); },
    regresar: () => {
      const res = F.homeward(UI.save);
      if (!res.ok) return apply(res);
      persist();
      go('ciudad');
      apply(res);
    },
  });
})();
