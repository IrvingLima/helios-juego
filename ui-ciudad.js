// Ciudad con lo recomendado y la meta arriba, avisos agrupados, encuentro de camino persistente y motivo de los precios.
(function () {
  const { screens } = UI;
  const D = DATA;
  const esc = UI.esc;

  const meta = (save, root) => {
    const q = root.querySelector('.quest');
    if (q) return `${q.querySelector('b')?.textContent || ''}${q.querySelector('span') ? ': ' + q.querySelector('span').textContent : ''}`;
    const zone = Object.entries(D.zones).map(([id, z]) => ({ ...z, id })).find((z) => z.city === save.currentCityId && !z.ship && save.zones[z.id] && save.zones[z.id].wins < 5);
    if (zone && save.zones[zone.id]) return `dominar ${zone.name}: ${save.zones[zone.id].wins} de 5 victorias.`;
    const seen = save.atlas?.seen || {};
    const next = Object.values(D.routes).filter((r) => r.ends.includes(save.currentCityId)).map((r) => r.ends.find((c) => c !== save.currentCityId)).find((c) => !seen[c] && D.cities[c]);
    return next ? `conocer ${D.cities[next].name}.` : 'seguir cazando y subir de nivel.';
  };

  const base = screens.ciudad;
  screens.ciudad = () => {
    const save = UI.save;
    const box = document.createElement('div');
    box.innerHTML = base();
    const mx = window.HUNT?.stats(save);
    const low = mx && mx.hp < mx.maxHp * 0.4;
    const now = !save.actionBlocksLeft ? 'Dormir: no te quedan bloques de hoy.' : low ? 'Curarte o dormir: tu vida está baja.' : 'Salir a cazar: tienes bloques sin gastar.';
    const goal = meta(save, box);
    const hp = box.querySelector('.bar.hp');
    const row = [...box.querySelectorAll('.row')].find((r) => r.querySelector('[data-act="zonas"], [data-act="ir"][data-v="zonas"]'));
    // Avisos y encargos: lo que cuelga entre la vida y los botones principales pasa a un grupo debajo de ellos.
    if (hp && row) {
      const moved = [];
      for (let n = hp.nextElementSibling; n && n !== row; n = n.nextElementSibling) {
        if (n.matches('button, details, .panel, .quest') && !n.matches('[data-act="hierba"], [role="status"]')) moved.push(n);
      }
      if (moved.length) {
        const g = document.createElement('div');
        g.className = 'avisos';
        g.innerHTML = `<h2>Avisos y encargos (${moved.length})</h2>`;
        moved.forEach((n) => g.append(n));
        row.after(g);
      }
      const tip = document.createElement('div');
      tip.className = 'panel meta';
      tip.innerHTML = `<p><b>Ahora</b> ${now}</p><p class="small"><b>Meta</b> ${esc(goal)}</p>`;
      if (save.atlas?.meet) tip.insertAdjacentHTML('afterbegin', '<button class="choice" data-act="ir" data-v="viaje"><b>Encuentro sin resolver</b><span>Alguien te espera en el camino: responde antes de que se pierda.</span></button>');
      (hp.nextElementSibling?.matches('[data-act="hierba"]') ? hp.nextElementSibling : hp).after(tip);
    }
    return box.innerHTML;
  };

  // Un encuentro de camino sin responder se guarda en la partida: tras recargar se retoma desde la ciudad (aviso «Encuentro sin resolver»), no se tira otra vez.
  const baseTrip = screens.viaje;
  screens.viaje = () => {
    if (!UI.ui.trip) UI.ui.trip = { to: UI.save.currentCityId, route: null, lines: [], news: [], attack: null };
    return baseTrip();
  };

  // Motivo de los precios.
  const baseMarket = screens.mercado;
  screens.mercado = () => {
    const save = UI.save, id = save.currentCityId, why = [];
    const t = window.CYCLES?.trato(save, id) || 0;
    if (t) why.push(`Tu trato con la ciudad (${t > 0 ? '+' : ''}${t}): compras un ${Math.abs(4 * t)} % ${t > 0 ? 'más baratas' : 'más caras'} y ventas ${t > 0 ? '+' : ''}${3 * t} %.`);
    if (window.REALM?.occupied(save, id)) why.push('Ciudad ocupada: todo cuesta un 30 % más y se vende un 30 % mejor.');
    if (window.REALM?.atWar(save, id)) why.push('En guerra: el bronce se paga un 50 % más.');
    const who = { corinto: 'nikandra', argos: 'dexios' }[id];
    if (who && window.PEOPLE?.has(save, who, 2)) why.push('Tu vínculo con el tabernero te rebaja un 10 % lo que compras.');
    return baseMarket().replace('<h2>Vender</h2>', `<div class="panel"><h3>Por qué estos precios</h3>${(why.length ? why : ['Precios de plaza, sin recargos ni rebajas.']).map((w) => `<p class="small">${w}</p>`).join('')}</div><h2>Vender</h2>`);
  };
})();
