// La travesía, el astillero y las islas en pantalla. Se carga la última y arranca.
(function () {
  const D = DATA, S = SEA;
  const { screens, actions, ui, esc, flashBox, dayLine, hpBar, apply, persist, go } = UI;
  const off = (cond) => (cond ? '' : 'disabled');
  const cityName = (id) => D.cities[id].name;

  // Solo se ve lo que la tripulación ha visto.
  function chart(save) {
    const v = save.sea.voyage;
    const cells = D.chart.grid.flatMap((row, y) => [...row].map((c, x) => {
      const here = v.x === x && v.y === y;
      const p = S.place(x, y);
      const known = p && (save.sea.seen.includes(`${x},${y}`) || D.cities[p[0]] && !D.cities[p[0]].isle);
      const name = known ? (D.cities[p[0]]?.name || D.hazards[p[0]]) : '';
      return `<div class="sq ${c === '#' ? 'land' : known && p[1] === 'hazard' ? 'bad' : ''}${here ? ' here' : ''}">${here ? '<b>⛵</b>' : ''}<span>${name}</span></div>`;
    }));
    return `<div class="chart" style="grid-template-columns:repeat(${D.chart.grid[0].length},minmax(0,1fr))" role="img" aria-label="Carta del mar. Estás en la columna ${v.x + 1}, fila ${v.y + 1}.">${cells.join('')}</div>`;
  }

  // Lo que pasará si plantas cara, antes de decidirlo.
  const odds = (save) => [...Array(40).keys()].filter((i) => HUNT.simulate(save, ['pirata'], ENGINE.rng(`ensayo|piratas|${i}`)).win).length * 2.5;

  screens.travesia = () => {
    const save = UI.save;
    const v = save.sea.voyage;
    if (!v) return '<button data-act="ir" data-v="ciudad">Volver a la ciudad</button>';
    const ev = v.event && D.seaEvents[v.event.id];
    const here = S.canLand(save);
    const w = S.wind(save);
    const dir = (id, label) => {
      const [dx, dy] = { N: [0, -1], S: [0, 1], E: [1, 0], O: [-1, 0] }[id];
      const cost = S.stepCost(save, id);
      return `<button class="d${id}" data-act="bogar" data-v="${id}" ${off(!ev && S.passable(v.x + dx, v.y + dy))}>${label}<span class="small dim"> ${cost || 'gratis'}</span></button>`;
    };
    return `<h1>En el mar</h1>${dayLine()}
      <p class="small">Víveres ${save.sea.food} de ${S.maxFood(save)} · moral ${save.sea.morale} · viento ${D.winds[w]}</p>
      ${chart(save)}${flashBox()}
      ${ev ? `<div class="panel rise" role="status"><p>${ev[0]}</p>${ev[1].map(([label], i) => `<button class="wide" data-act="suceso" data-v="${i}">${label}${v.event.id === 'piratas' && i === 0 && !S.up(save, 'espolon') ? ` <span class="small dim">(ganas el ${Math.round(odds(save))} %)</span>` : ''}</button>`).join('')}</div>`
        : `<div class="compass">${dir('N', 'Norte')}${dir('O', 'Oeste')}${dir('E', 'Este')}${dir('S', 'Sur')}</div>`}
      ${here ? `<button class="primary wide" data-act="varar">Desembarcar en ${cityName(here)}</button>` : ''}
      ${hpBar()}${save.hero.wounds && save.materials.hierba ? `<button class="wide" data-act="hierba">Usar hierbas (${save.materials.hierba})</button>` : ''}
      <h2>Cuaderno</h2><div class="panel">${v.log.slice(-6).reverse().map((l) => `<p class="small">${esc(l)}</p>`).join('')}</div>`;
  };

  // En puerto: víveres, tenientes, mejoras y la salida.
  function harbour(save) {
    if (!save.realm.ship) return '<h2>Mar abierto</h2><p class="small dim">Con un barco propio (en Mundo) podrás zarpar a las islas.</p>';
    const x = save.sea;
    const local = Object.entries(D.officers).filter(([id, o]) => o[2] === save.currentCityId && !S.has(save, id));
    return `<h2>Zarpar: ${esc(save.realm.ship.name)}</h2><div class="panel">
      <p class="small">Víveres ${x.food} de ${S.maxFood(save)} · moral ${x.morale}</p>
      <button class="primary wide" data-act="zarpar" ${off(x.food > 0)}>Zarpar</button>
      <button class="wide" data-act="viveres" ${off(x.food < S.maxFood(save) && save.hero.gold >= D.food.price)}>Llenar la bodega <span class="small dim">(${D.food.price} por ración)</span></button>
      <button class="wide" data-act="ronda" ${off(x.morale < 100 && save.hero.gold >= S.price(save, 25))}>Pagar una ronda <span class="small dim">(${S.price(save, 25)} dracmas)</span></button></div>
      <h3>Tenientes (${x.officers.length} de 3)</h3>
      ${x.officers.map((id) => `<div class="panel"><b>${D.officers[id][0]}</b> <span class="small dim">· ${D.officers[id][1]}</span><p class="small">${D.officers[id][4]}</p><button class="wide" data-act="despedir" data-v="${id}">Dejar en tierra</button></div>`).join('')}
      ${local.map(([id, o]) => `<div class="panel"><b>${o[0]}</b> <span class="small dim">· ${o[1]}</span><p class="small">${o[4]}</p><button class="wide" data-act="enrolar" data-v="${id}" ${off(x.officers.length < 3 && save.hero.gold >= S.price(save, o[3]))}>Enrolar <span class="small dim">(${S.price(save, o[3])} dracmas)</span></button></div>`).join('')}
      <p class="small dim">Hay tenientes en otros puertos.</p>
      <h3>Astillero</h3>${Object.entries(D.shipUps).map(([id, u]) => `<div class="panel"><b>${u[0]}</b><p class="small">${u[2]}</p>${S.up(save, id) ? '<p class="small">Hecho.</p>'
        : `<button class="wide" data-act="astillero" data-v="${id}" ${off(save.hero.gold >= S.price(save, u[1]))}>Mejorar <span class="small dim">(${S.price(save, u[1])} dracmas)</span></button>`}</div>`).join('')}`;
  }

  const baseMap = screens.mapa;
  screens.mapa = () => {
    const save = UI.save;
    const notes = save.sea.log.length ? `<h2>Última travesía</h2><div class="panel">${save.sea.log.slice(-10).map((l) => `<p class="small">${esc(l)}</p>`).join('')}</div>` : '';
    return baseMap() + (S.inPort(save) ? harbour(save) : '') + notes;
  };

  // Lo propio de cada isla.
  function isle(save) {
    const id = save.currentCityId;
    let out = '';
    if (id === 'delos') out += `<h2>Paz sagrada</h2><div class="panel"><p class="small">Aquí no se pelea. Una noche en el recinto cura y limpia.</p><button class="wide" data-act="recinto" ${off(save.actionBlocksLeft && save.hero.gold >= S.price(save, 30))}>Dormir en el recinto <span class="small dim">(${S.price(save, 30)} dracmas, 1 bloque)</span></button></div>`;
    if (id === 'lemnos') {
      const cost = S.forgeCost(save);
      const ready = save.inventory.filter((i) => i.plus === 3);
      out += `<h2>El fuego de Lemnos</h2><div class="panel"><p class="small">Templa a +4 una pieza que ya esté en +3. ${cost.gold} dracmas, ${cost.bronce} de bronce (tienes ${save.materials.bronce}), 1 bloque.</p>
        ${ready.map((i) => `<button class="wide" data-act="templar" data-v="${i.uid}" ${off(save.actionBlocksLeft && save.hero.gold >= cost.gold && save.materials.bronce >= cost.bronce)}>Templar ${D.items[i.id][0]}</button>`).join('') || '<p class="small dim">No llevas ninguna pieza en +3.</p>'}</div>`;
    }
    if (D.stays[id]) {
      const [years] = D.stays[id];
      out += `<h2>Quedarse</h2><div class="panel">${save.sea.stayed.includes(id) ? '<p class="small">Ya te quedaste una vez.</p>'
        : `<p class="small">Cuesta ${years === 1 ? 'un año' : `${years} años`}. El mundo sigue sin ti y no hay vuelta atrás.</p><button class="wide" data-act="quedarse">Quedarte ${years === 1 ? 'un año' : `${years} años`}</button>`}</div>`;
    }
    if (id === 'cnoso') {
      const x = save.sea;
      out += `<h2>El laberinto</h2><div class="panel">${!x.thread ? '<p class="small">Sin hilo no se entra. Ariadna tiene uno.</p>'
        : x.maze >= D.maze.rooms ? '<p class="small">Conoces el camino hasta la sala del fondo.</p>'
          : `<p>Bifurcación ${x.maze + 1} de ${D.maze.rooms}.</p><p class="small">${S.fork(save).text}</p>${D.maze.doors.map((d, i) => `<button class="wide" data-act="puerta" data-v="${i}">Ir por ${d}</button>`).join('')}`}</div>`;
    }
    return out;
  }

  // Gestas lo pinta debajo del mensaje y antes de las historias.
  window.islePanel = () => {
    const extra = isle(UI.save) + (window.farPanel?.() || '');
    return extra ? hpBar() + extra : '';
  };

  const baseCity = screens.ciudad;
  screens.ciudad = () => {
    const save = UI.save;
    const id = save.currentCityId;
    let html = baseCity();
    if (!D.cities[id].isle) return html;
    const own = { delos: 'recinto', lemnos: 'fragua', cnoso: 'laberinto', eea: 'Circe', ogigia: 'Calipso', troya: 'la guerra' }[id];
    if (own && !html.includes('data-v="gestas"')) html = html.replace('<h2>Lugares</h2>', `<button class="wide" data-act="ir" data-v="gestas">En la isla: ${own}</button><h2>Lugares</h2>`);
    // Sin zonas de caza no hay nada a lo que salir.
    if (!Object.values(D.zones).some((z) => z.city === id)) html = html.replace('data-act="ir" data-v="zonas">Salir a cazar', 'data-act="ir" data-v="mapa">Zarpar');
    return html;
  };

  const baseForced = window.forcedScreen;
  window.forcedScreen = () => baseForced() || (UI.save.sea.voyage ? 'travesia' : null);

  const act = (fn) => (v) => apply(fn(UI.save, v));
  Object.assign(actions, {
    viveres: act(S.buyFood),
    enrolar: act(S.hire),
    despedir: act(S.dismiss),
    astillero: act(S.refit),
    ronda: act(S.toast),
    recinto: act(S.sanctuary),
    templar: (v) => apply(S.temper(UI.save, Number(v))),
    puerta: (v) => apply(S.door(UI.save, Number(v))),
    quedarse: () => { if (confirm('Pasarán años y no se puede deshacer. ¿Te quedas?')) apply(S.stay(UI.save)); },
    zarpar: () => {
      const res = S.sail(UI.save);
      if (!res.ok) return apply(res);
      persist();
      go('travesia');
    },
    bogar: (v) => {
      const res = S.move(UI.save, v);
      if (!res.ok) return apply(res);
      persist();
      // Un motín devuelve a puerto.
      if (res.city) { go('ciudad'); apply(res); } else UI.render(true);
    },
    suceso: (v) => {
      const res = S.choose(UI.save, Number(v));
      if (!res.ok) return apply(res);
      persist();
      if (res.city) go('ciudad');
      apply(res);
    },
    varar: () => {
      const res = S.land(UI.save);
      if (!res.ok) return apply(res);
      persist();
      go('ciudad');
      apply(res);
    },
  });

})();
