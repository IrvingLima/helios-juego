// Pantallas de la etapa 2: mapa y viaje, diario, arena, festival y ruina.
(function () {
  const D = DATA, A = ART, H = HUNT, W = WORLD;
  const { screens, actions, ui, esc, flashBox, dayLine, hpBar, apply, persist, tone, go, city } = UI;

  const back = '<button data-act="ir" data-v="ciudad">Volver a la ciudad</button>';
  const odds = (p) => {
    const label = p >= 0.9 ? 'seguro' : p >= 0.55 ? 'arriesgado' : 'desesperado';
    return `<b class="risk-${label}">${label}</b> (${Math.round(p * 100)} %)`;
  };

  window.festivalBanner = () => {
    const day = UI.save.worldDay;
    const own = Object.values(D.festivals).filter((x) => x.city === UI.save.currentCityId)
      .map((x) => ({ ...x, in: W.festivalOpen(x, day) ? 0 : W.festivalIn(x, day) })).sort((a, b) => a.in - b.in)[0];
    const f = own && own.in <= 8 ? own : W.nextFestival(day);
    if (f.in === 0 && f.city === UI.save.currentCityId) return `<button class="primary wide" data-act="ir" data-v="festival">Hoy: ${f.name}</button>`;
    const god = f.god && D.gods[f.god] ? `, en honor de ${D.gods[f.god][0]}` : '';
    return f.in <= 5 ? `<p class="small">${f.name} en ${D.cities[f.city].name}${god}: ${f.in === 0 ? 'abierto ahora' : f.in === 1 ? 'falta 1 día' : `faltan ${f.in} días`}.</p>` : '';
  };

  const dangerWord = (a) => (a < 0.15 ? 'bajo' : a < 0.34 ? 'medio' : 'alto');
  const routeButton = (save, id, r) => {
    const cost = W.fare(save, id), length = W.days(save, id);
    const to = D.cities[r.ends.find((c) => c !== save.currentCityId)].name;
    return `<button class="choice" data-act="viajar" data-v="${id}" ${save.hero.gold >= cost ? '' : 'disabled'}><b>${to}: ${r.name}</b>
      <span>${r.sea ? 'Mar' : 'Tierra'} · ${length} ${length === 1 ? 'día' : 'días'} · ${cost ? cost + ' dracmas' : 'sin coste'} · peligro ${dangerWord(r.ambush)}. ${r.text}</span></button>`;
  };
  // Sin ruta directa: se ofrece el viaje con escalas, o cómo conseguir barco.
  const plan = (save, id) => {
    const way = W.path(save, id);
    if (!way) return `<div class="panel"><p class="small">A ${D.cities[id].name} no llega ningún camino ni línea de barco: hace falta <b>barco propio</b>. Se compra en «Mundo», cuesta unos ${D.ship.cost} dracmas y abre la carta del mar en este mapa.</p><button class="wide" data-act="ir" data-v="reino">Ver cómo conseguir barco</button></div>`;
    const stops = way.legs.map((r) => D.routes[r].name);
    const risky = way.legs.some((r) => D.routes[r].ambush >= 0.2);
    return `<div class="panel">${risky ? '<p class="small warn-text">⚠ Camino largo y con emboscadas. Ve con vida llena y hierbas: puedes llegar malherido y perder dracmas.</p>' : ''}<p><b>Con escalas:</b> ${way.days} días · ${way.cost ? `${way.cost} dracmas` : 'sin coste'}</p><ol class="plan small">${stops.map((n) => `<li>${n}</li>`).join('')}</ol>
      <button class="primary wide" data-act="escalas" data-v="${id}" ${save.hero.gold >= way.cost ? '' : 'disabled data-why="No te alcanza para todo el camino."'}>Viajar hasta ${D.cities[id].name}</button></div>`;
  };
  // Ficha de la ciudad tocada en el mapa.
  const card = (save) => {
    const id = ui.picked;
    const c = D.cities[id];
    if (!c) return '<p class="small dim">Toca una ciudad para ver su ficha.</p>';
    const ways = Object.entries(D.routes).filter(([, r]) => r.ends.includes(id) && r.ends.includes(save.currentCityId) && id !== save.currentCityId);
    const hunts = Object.values(D.zones).filter((z) => z.city === id);
    const own = window.POLIS?.data[id];
    const god = c.god && D.gods[c.god] ? D.gods[c.god][0] : '';
    const fest = Object.values(D.festivals).filter((f) => f.city === id).map((f) => ({ ...f, in: W.festivalOpen(f, save.worldDay) ? 0 : (((f.day - save.worldDay) % D.festivalPeriod) + D.festivalPeriod) % D.festivalPeriod })).sort((a, b) => a.in - b.in)[0];
    return `<div class="pottery ficha-banner">${ART.scene(id)}</div><div class="panel rise ficha"><h3>${c.name}${c.region ? ` <span class="small dim">· ${c.region}</span>` : ''}</h3><p class="small">${c.note || ''}</p>
      <p class="small">${god ? `Dios dominante: ${god}. ` : ''}Tu fama aquí: ${save.hero.doxaByCity[id] || 0}.${own ? ` Solo aquí: ${own.name.toLowerCase()}.` : ''}</p>
      ${fest ? `<p class="small">Fiesta: ${fest.name}${fest.god && D.gods[fest.god] ? ` (${D.gods[fest.god][0]})` : ''}, ${fest.in === 0 ? 'abierta ahora' : `en ${fest.in} ${fest.in === 1 ? 'día' : 'días'}`}.</p>` : ''}
      ${hunts.length ? `<p class="small">Peligro: ${hunts.map((z) => `${z.name} (nv. ${z.level})`).join(' · ')}.</p>` : '<p class="small">Sin zonas de caza.</p>'}
      ${id === save.currentCityId ? '<p class="small"><b>Estás aquí.</b></p>' : ''}</div>
      ${ways.map(([rid, r]) => routeButton(save, rid, r)).join('')}${ways.length || id === save.currentCityId ? '' : plan(save, id)}`;
  };
  actions.ciudadmapa = (v) => { ui.picked = v; UI.render(true); };
  actions.centrar = () => { ui.picked = null; UI.render(true); };
  const ZOOMS = [0.6, 1, 1.6, 2.6, 3.6];
  actions.zoom = (v) => { ui.zoom = +v; UI.render(true); };

  screens.mapa = () => {
    const save = UI.save;
    const ways = Object.entries(D.routes).filter(([, r]) => r.ends.includes(save.currentCityId));
    const zoom = ui.zoom || 2.6;
    return `<h1>Mapa</h1>
      <div class="row zooms"><button data-act="zoom" data-v="2.6" aria-pressed="${zoom > 1}">Región</button><button data-act="zoom" data-v="1" aria-pressed="${zoom === 1}">Grecia</button><button data-act="zoom" data-v="0.6" aria-pressed="${zoom < 1}">Mundo</button>
        <button class="pm" data-act="centrar" aria-label="Centrar en donde estás">◎</button>
        ${[[-1, '−', 'Alejar'], [1, '+', 'Acercar']].map(([d, t, name]) => { const next = ZOOMS[ZOOMS.indexOf(zoom) + d]; return `<button class="pm" data-act="zoom" data-v="${next || zoom}" aria-label="${name}" ${next ? '' : 'disabled'}>${t}</button>`; }).join('')}</div>
      <div class="pottery"><div class="mapbox">${MAPA.svg(save, zoom, ui.picked)}</div></div>
      <p>Estás en <b>${city().name}</b>. ${save.hero.gold} dracmas.</p>${card(save)}${flashBox()}${hpBar()}
      <h2>Rutas desde aquí</h2>
      ${ways.map(([id, r]) => routeButton(save, id, r)).join('') || '<p class="dim">No hay rutas: zarpa en tu barco.</p>'}
      ${save.contracts.length ? `<h2>Encargos que llevas</h2>${save.contracts.map((c) => `<div class="panel">${esc(c.title)}<br><span class="small dim">Antes del día ${c.deadline}: ${c.gold} dracmas</span></div>`).join('')}` : ''}
      <p class="dim small">Viajar gasta días del mundo. Al salir de una ruina te llevas lo ganado.</p>`;
  };

  screens.viaje = () => {
    const t = ui.trip;
    const meet = W.meetOptions(UI.save);
    const card = meet ? `<div class="panel meet"><h2>${meet.title}</h2><p>${meet.text}</p>
      ${meet.options.map(([label, help, ok], i) => `<button class="choice" data-act="encuentro" data-v="${i}" ${ok ? '' : 'disabled data-why="No te llega para eso."'}><b>${label}</b><span>${help}</span></button>`).join('')}</div>`
      : ui.met ? `<div class="panel"><p>${ui.met}</p></div>` : '';
    return `<h1>Llegas a ${D.cities[t.to].name}</h1>
      ${D.routes[t.route] ? `<div class="pottery">${MAPA.trip(D.routes[t.route].ends.find((c) => c !== t.to), t.to, D.routes[t.route].sea, t.lines.some((l) => /salen al paso|asaltan/.test(l)))}</div>` : ''}
      <div class="panel rise ${t.attack && !t.attack.win ? 'danger' : ''}">${t.attack ? `<h3>${t.attack.win ? '⚔ Emboscada superada' : '⚔ Emboscada: has caído'}</h3><p>Vida ${t.attack.before} → <b>${t.attack.after}</b></p>${!t.attack.win && UI.save.materials.hierba ? `<button class="wide" data-act="hierba">Curarte con hierbas (${UI.save.materials.hierba})</button>` : ''}` : ''}<h3>El camino</h3>${t.lines.map((l) => `<p>${esc(l)}</p>`).join('')}</div>
      ${t.news.length ? `<div class="panel rise"><h3>Noticias al llegar</h3>${t.news.map((n) => `<p>${esc(n)}</p>`).join('')}</div>` : ''}
      ${card}
      ${meet ? '' : `<button class="primary wide" data-act="ir" data-v="ciudad">Entrar en ${D.cities[t.to].name}</button>`}`;
  };

  screens.diario = () => {
    const save = UI.save;
    const news = W.visibleNews(save).slice(0, 8);
    const works = Object.entries(D.works).filter(([, w]) => w.city === save.currentCityId);
    return `${back}<h1>Diario de ${city().name}</h1>${dayLine()}${flashBox()}
      <h2>Tablón de encargos</h2>
      ${W.board(save).map((c) => `<div class="panel"><b>${c.title}</b><br>${c.type === 'caza' && !c.taken ? `<span class="small">Para ti: ${odds(H.risk(save, c.zone).chance)}</span><br>` : ''}<span class="small">${c.tone} · ${c.gold} dracmas · ${c.merit} de mérito${c.type === 'ofrenda' ? ` · 2 colmillos (tienes ${save.materials.colmillo}), favor de ${D.gods[c.god][0]}` : ''}</span>
        <button class="wide" data-act="encargo" data-v="${c.id}" ${c.taken ? 'disabled' : ''}>${c.taken ? 'Hecho o aceptado' : c.type === 'entrega' || c.type === 'escolta' ? 'Aceptar' : 'Cumplir (1 bloque)'}</button></div>`).join('')}
      <h2>Trabajos con juez</h2>
      ${works.map(([id, w]) => {
        const st = save.works[id];
        return `<div class="panel"><b>${w.name}</b><br><span class="small">${w.judge}. ${w.goal} ${w.rule} Paga ${w.gold} dracmas y ${w.kleos} kleos.</span>
          ${st?.status === 'activo' ? `<p>En curso: ${st.progress} de ${w.need}.</p>` : st?.status === 'cumplido' ? '<p>Cumplido.</p>'
            : `${st ? '<p>El juez lo anuló. Puedes empezar de nuevo.</p>' : ''}<button class="wide" data-act="trabajo" data-v="${id}">Aceptar el trabajo</button>`}</div>`;
      }).join('')}
      <h2>El heraldo</h2><div class="panel">${news.map((e) => `<p><span class="dim small">Día ${e.day}.</span> ${esc(e.text)}</p>`).join('') || '<p class="dim">Aún no hay noticias. Duerme y el mundo se moverá.</p>'}</div>
      <h2>Calendario</h2><div class="panel">${Object.values(D.festivals).map((f) => {
        const n = W.festivalIn(f, save.worldDay);
        return `<p>${f.name}, ${D.cities[f.city].name}${f.god && D.gods[f.god] ? ` (${D.gods[f.god][0]})` : ''}: ${W.festivalOpen(f, save.worldDay) ? 'abierto ahora' : n === 1 ? 'en 1 día' : `en ${n} días`}.</p>`;
      }).join('')}</div>`;
  };

  screens.arena = () => {
    const save = UI.save;
    const ladder = W.ladder(save);
    const here = Object.keys(D.rivals).filter((id) => save.rivals[id].city === save.currentCityId);
    return `${back}<h1>Arena de ${city().name}</h1>${dayLine()}<p class="small">A primera sangre: no deja heridas. Quedan ${3 - save.arenaFights} combates hoy.</p>
      ${here.length ? here.map((id) => {
        const d = D.rivals[id];
        const r = save.rivals[id];
        return `<div class="panel"><div class="herocard" style="padding:0">${A.emblem({ field: d[4], charge: d[3] }, 52)}<div><b>${d[0]}</b><br>
          <span class="small">${D.paths[d[1]][0]} · nivel ${r.level} · te ha ganado ${r.wins}, le has ganado ${r.losses}</span></div></div>
          <p class="small">Para ti: ${odds(W.arenaOdds(save, id))}</p>
          <button class="wide" data-act="duelo" data-v="${id}" ${save.actionBlocksLeft && save.arenaFights < 3 ? '' : 'disabled'}>Retar <span class="dim small">(1 bloque)</span></button>
          <button class="wide" data-act="duelorival" data-v="${id}" ${save.actionBlocksLeft && save.arenaFights < 3 ? '' : 'disabled'}>Duelo paso a paso <span class="dim small">(1 bloque, +3 de mérito)</span></button></div>`;
      }).join('') : '<p class="dim">No hay rivales en la ciudad hoy. Prueba mañana o viaja.</p>'}
      <h2>Escalera de mercenarios</h2><div class="panel">${ladder.map((x, i) => [x, i]).filter(([x, i]) => i < 10 || x.id === 'yo').map(([x, i]) => `<p class="${x.id === 'yo' ? 'synergy' : ''}">${i + 1}. ${esc(x.name)} · ${x.merit} de mérito · ${W.tier(x.merit)}</p>`).join('')}<p class="small dim">${ladder.length} en la escalera.</p></div>
      <p class="dim small">Sumas mérito con encargos, arena, festivales y jefes.</p>`;
  };

  screens.festival = () => {
    const save = UI.save;
    const found = Object.entries(D.festivals).find(([, f]) => f.city === save.currentCityId && W.festivalOpen(f, save.worldDay));
    if (!found) return `${back}<h1>Festival</h1><p>Las fiestas han terminado. Volverán.</p>`;
    const [id, f] = found;
    return `${back}<div class="pottery"><div class="inner center"><h1>${f.name}</h1><p>${D.cities[f.city].name}${f.god && D.gods[f.god] ? ` · en honor de ${D.gods[f.god][0]}` : ''}</p>${A.scene(f.city)}${A.festival(f.god)}</div></div>${dayLine()}${flashBox()}
      <p class="small">Compites contra cinco rivales. Cada prueba, una vez.</p>
      ${Object.entries(D.contests).map(([c, [name, attrs]]) => `<button class="choice" data-act="competir" data-v="${id}:${c}" ${W.entered(save, id, c) || !save.actionBlocksLeft ? 'disabled' : ''}>
        <b>${f.tests?.[Object.keys(D.contests).indexOf(c)] || name}${W.entered(save, id, c) ? ' (hecha)' : ''}</b><span>Cuenta tu ${attrs.map((a) => D.attrs[a][0].toLowerCase()).join(' y ')} y tu nivel · 1 bloque</span></button>`).join('')}`;
  };

  screens.ruina = () => {
    const save = UI.save;
    const d = save.dive;
    const floor = d ? d.floor : 0;
    return `<button data-act="ir" data-v="zonas">Volver a las zonas</button><h1>${D.ruin.name}</h1><p class="dim">${D.ruin.text}</p>${dayLine()}${hpBar()}${flashBox()}
      <div class="panel"><p>Piso ${floor + 1} de 3. Para ti: ${odds(floor === 2 ? DUEL.odds(save, D.ruin.boss, 'ruina') : W.ruinOdds(save))}</p>
        <p class="small">${floor === 2 ? 'El guardián se vence en duelo, paso a paso.' : floor ? 'El agua ya te frena.' : 'Nivel recomendado ' + D.ruin.level + '.'}</p>
        ${d ? `<p>Llevas encima: ${d.gold} dracmas y ${d.items.length} ${d.items.length === 1 ? 'objeto' : 'objetos'}. Si caes, pierdes los objetos y la mitad del oro.</p>` : ''}</div>
      ${d ? `<button class="primary wide" data-act="${floor === 2 ? 'guardian' : 'bajar'}">${floor === 2 ? 'Enfrentar al guardián' : `Pelear en el piso ${floor + 1}`}</button><button class="wide" data-act="salir">Salir con lo ganado</button>`
        : `<button class="primary wide" data-act="entrar" ${save.actionBlocksLeft ? '' : 'disabled'}>Entrar <span class="small">(1 bloque)</span></button>`}`;
  };

  Object.assign(actions, {
    viajar: (v) => {
      const res = W.travel(UI.save, v);
      if (!res.ok) return apply(res);
      persist();
      tone([294, 392, 494]);
      ui.trip = res;
      ui.met = '';
      ui.picked = null;
      go('viaje');
    },
    escalas: (v) => {
      const res = W.travelTo(UI.save, v);
      if (!res.ok) return apply(res);
      persist();
      tone([294, 392, 494]);
      ui.trip = res;
      ui.met = '';
      ui.picked = null;
      go('viaje');
    },
    encuentro: (v) => {
      const res = W.meetChoose(UI.save, +v);
      if (!res.ok) return apply(res);
      ui.met = res.text;
      persist();
      UI.render(true);
    },
    encargo: (v) => {
      const c0 = W.board(UI.save).find((x) => x.id === v);
      if (c0?.type === 'caza' && H.risk(UI.save, c0.zone).label === 'desesperado' && !confirm('Este encargo es desesperado para ti. ¿Ir igualmente?')) return;
      const res = W.takeContract(UI.save, v);
      if (!res.ok || !res.fights) return apply(res);
      persist();
      const { contract: c } = res;
      UI.fight({
        ...res, title: c.title, note: res.win ? `Encargo cumplido: +${c.gold} dracmas y ${c.merit} de mérito.` : 'El encargo queda sin cumplir.',
        after: () => '<button class="wide" data-act="ir" data-v="diario">Volver al tablón</button>',
      });
    },
    trabajo: (v) => apply(W.takeWork(UI.save, v)),
    duelo: (v) => {
      const res = W.arena(UI.save, v);
      if (!res.ok) return apply(res);
      persist();
      UI.fight({ ...res, title: 'Arena', note: res.win ? '+2 de mérito.' : 'Pierdes, sin heridas.', after: () => '<button class="wide" data-act="ir" data-v="arena">Volver a la arena</button>' });
    },
    competir: (v) => { const [id, c] = v.split(':'); apply(W.compete(UI.save, id, c)); },
    entrar: () => apply(W.enterRuin(UI.save)),
    salir: () => apply(W.leaveRuin(UI.save)),
    bajar: () => {
      if (W.ruinOdds(UI.save) < 0.55 && !confirm('Este piso es desesperado. ¿Bajar igualmente?')) return;
      const res = W.descend(UI.save);
      if (!res.ok) return apply(res);
      persist();
      const note = !res.win ? 'El agua se queda con tus objetos.' : res.floor === 3 ? 'Llegas al fondo y sacas todo.' : `Piso ${res.floor} superado.`;
      UI.fight({ ...res, title: `${D.ruin.name}, piso ${res.floor}`, note, after: () => '<button class="primary wide" data-act="ir" data-v="ruina">Volver a la ruina</button>' });
    },
  });

})();
