// Panteón, casa, familia, minijuegos, eras y metas. Se carga la última y arranca.
(function () {
  const D = DATA, M = MYTH;
  const { screens, actions, ui, flashBox, dayLine, apply } = UI;
  const off = (cond) => (cond ? '' : 'disabled');
  const price = (n) => Math.round(n * D.price[UI.save.config.dificultad]);

  window.pantheonPanel = () => {
    const save = UI.save;
    const can = save.actionBlocksLeft > 0 && save.hero.gold >= price(D.verbCost.gold);
    return (Object.keys(D.pantheon).length ? `<p class="small dim">Ofrenda: ${price(D.verbCost.gold)} dracmas y 1 bloque. Con ${D.verbCost.times}, su don.</p>` : '') +
      Object.entries(D.pantheon).map(([id, [name, text]]) => {
        const got = M.has(save, id);
        return `<button class="choice" data-act="honrar" data-v="${id}" ${off(!got && can)} aria-pressed="${got}"><b>${name}${got ? ' · don recibido' : ` · ${save.myth.bless[id] || 0} de ${D.verbCost.times}`}</b><span>${text} ${D.verbs[id]}</span></button>`;
      }).join('') +
      Object.entries(D.secrets).map(([id, s]) => `<p class="small"><b>${M.found(save, id) ? s.name : 'Otro nombre olvidado'}.</b> ${M.found(save, id) ? s.boon : `Pistas: ${save.myth.secrets[id].length} de 3.`}</p>
        ${save.myth.secrets[id].map((k) => `<p class="small dim">${s.hints[k]}</p>`).join('')}`).join('');
  };

  screens.vida = () => {
    const save = UI.save;
    const m = save.myth;
    const gold = save.hero.gold;
    const next = D.house[m.house + 1];
    const suitors = M.suitors(save);
    const apo = M.ready(save);
    const family = m.spouse
      ? `<p>Casado con <b>${D.people[m.spouse.id].name}</b>.</p>${m.children.length ? `<p class="small">Descendencia: ${m.children.map((c) => c.name).join(', ')}.</p>` : '<p class="small dim">Aún sin descendencia.</p>'}`
      : suitors.length
        ? suitors.map((id) => `<button class="wide" data-act="boda" data-v="${id}" ${off(m.house && gold >= price(D.wedding))}>Bodas con ${D.people[id].name} (${price(D.wedding)} dracmas)</button>`).join('') + (m.house ? '' : '<p class="small dim">Primero levanta un altar familiar.</p>')
        : '<p class="small dim">Un vínculo al máximo puede acabar en bodas.</p>';

    const closed = save.myth.tabas.day === save.worldDay && save.myth.tabas.n >= 3;
    return `<button data-act="ir" data-v="ciudad">Volver a la ciudad</button><h1>Casa y vida</h1>${dayLine()}<p class="small">${gold} dracmas · era ${m.era}</p>${flashBox()}
      <h2>Casa</h2><div class="panel"><p><b>${D.house[m.house][0]}</b>. Rinde ${D.house[m.house][2]} dracmas al amanecer.</p>
        ${next ? `<button class="wide" data-act="casa" ${off(gold >= price(next[1]))}>${next[0]}: ${price(next[1])} dracmas <span class="small">(rinde ${next[2]})</span></button>` : ''}</div>
      <h2>Familia</h2><div class="panel">${family}</div>
      <h2>Monturas</h2><div class="panel">${Object.entries(D.mounts).map(([id, [name, cost, text]]) => `<button class="choice" data-act="montura" data-v="${id}" data-why="${m.mount === id ? 'Ya es tu montura.' : id === 'pegaso' && m.era <= 1 ? 'Solo en una vida posterior.' : gold < price(cost) ? `Te ${price(cost) - gold === 1 ? 'falta 1 dracma' : `faltan ${price(cost) - gold} dracmas`}.` : ''}" aria-pressed="${m.mount === id}" ${off(m.mount !== id && gold >= price(cost) && (id !== 'pegaso' || m.era > 1))}><b>${name}${m.mount === id ? ' · tuya' : ` · ${price(cost)}`}</b><span>${text}</span></button>`).join('')}</div>
      <h2>Ratos</h2><div class="panel">
        <button class="wide" data-act="pescar" ${off(save.actionBlocksLeft)}>Pescar en el puerto (1 bloque)</button>
        <button class="wide" data-act="tabas" data-v="10" data-why="${closed ? 'La mesa se levantó por hoy.' : 'Necesitas 10 dracmas.'}" ${off(!closed && gold >= 10)}>Tabas: apostar 10</button>
        <button class="wide" data-act="tabas" data-v="25" data-why="${closed ? 'La mesa se levantó por hoy.' : 'Necesitas 25 dracmas.'}" ${off(!closed && gold >= 25)}>Tabas: apostar 25</button>
        <p class="small dim">Cuatro caras distintas pagan 4 veces; sumar 17 o más, el doble. Tres partidas al día, solo dracmas del juego.</p></div>
      ${save.currentCityId === 'atenas' ? `<h2>Misterios</h2><div class="panel">${m.mysteries ? '<p>Eres iniciado.</p>'
        : `<button class="wide" data-act="iniciar" ${off(M.mysteriesOpen(save))}>Iniciarte (${price(D.mysteries.gold)} dracmas, 2 bloques)</button><p class="small dim">${M.mysteriesOpen(save) ? 'Las antorchas están encendidas.' : `Vuelven el día ${save.worldDay + D.mysteries.every - (save.worldDay % D.mysteries.every)}.`}</p>`}</div>` : ''}
      <h2>Apoteosis</h2><div class="panel">${apo.need.map(([t, ok]) => `<p class="small ${ok ? 'synergy' : 'dim'}">${ok ? 'Cumplido' : 'Falta'}: ${t}</p>`).join('')}
        <button class="wide" data-act="ascender" ${off(apo.ok)}>Ascender y dejar el relevo</button></div>
      <h2>Horizontes</h2><div class="panel">${M.horizons(save).map((h) => `<p class="small">${h.goal} — <b>${h.title}</b>${h.claimed ? ' (tuyo)' : ''}</p>
        ${h.done && !h.claimed ? `<button class="wide" data-act="meta" data-v="${h.id}">Reclamar ${h.title}</button>` : ''}`).join('')}<p class="small dim">No caducan.</p></div>`;
  };

  const act = (fn) => (v) => apply(fn(UI.save, v));
  Object.assign(actions, {
    honrar: act(M.honor),
    iniciar: act(M.initiate),
    casa: act(M.upgradeHouse),
    boda: act(M.wed),
    montura: act(M.buyMount),
    pescar: act(M.fish),
    tabas: (v) => apply(M.tabas(UI.save, Number(v))),
    meta: act(M.claimHorizon),
    ascender: () => {
      if (!confirm('Esta vida termina aquí y eliges quién sigue. ¿Ascender?')) return;
      const res = M.ascend(UI.save);
      if (!res.ok) return apply(res);
      UI.persist();
      ui.heir = null;
      UI.go('muerte');
    },
  });

})();
