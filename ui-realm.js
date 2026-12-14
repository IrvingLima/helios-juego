// Pantalla «El mundo»: barco, hetairia, guerra, bestia, subasta y ley. Se carga la última y arranca.
(function () {
  const D = DATA, R = REALM, W = WORLD;
  const { screens, actions, ui, esc, flashBox, dayLine, hpBar, apply, persist } = UI;

  const off = (cond) => (cond ? '' : 'disabled');
  const cityName = (id) => D.cities[id].name;

  window.realmBanner = () => {
    const save = UI.save;
    const x = save.realm;
    const out = [];
    if (x.beast && D.beasts[x.beast.id][5] === save.currentCityId) out.push(`<p class="small risk-arriesgado">${D.beasts[x.beast.id][0]} anda cerca.</p>`);
    if (R.atWar(save, save.currentCityId)) out.push('<p class="small risk-arriesgado">La ciudad está en guerra.</p>');
    if (R.occupied(save, save.currentCityId)) out.push('<p class="small risk-desesperado">Ciudad ocupada: todo cuesta más.</p>');
    if (R.bountyHere(save)) out.push(`<p class="small risk-desesperado">Hay recompensa por ti: ${R.bountyHere(save)} dracmas.</p>`);
    return out.join('');
  };

  screens.reino = () => {
    const save = UI.save;
    const x = save.realm;
    const city = save.currentCityId;
    const price = (n) => Math.round(n * D.price[save.config.dificultad]);
    const free = save.actionBlocksLeft > 0;

    let beast = '<p class="dim">Ninguna suelta. Aparecen cada veinte días.</p>';
    if (x.beast) {
      const [name, max, , , , where] = D.beasts[x.beast.id];
      beast = `<p><b>${name}</b>, cerca de ${cityName(where)}. Hasta el día ${x.beast.until}.</p><div class="bar hp"><i style="width:${(100 * x.beast.hp) / max}%"></i></div>
        <p class="small">Vida ${x.beast.hp} de ${max}. Tu daño: ${x.beast.mine}. Desde el 10 % hay premio; con el 25 % y su muerte, el mayor.</p>
        <button class="wide" data-act="bestia" ${off(where === city && free)}>Atacar <span class="small">(1 bloque, no se puede morir)</span></button>`;
    }

    let war = '<p class="dim">Paz, por ahora.</p>';
    if (x.war) {
      const w = x.war;
      war = `<p><b>${cityName(w.a)}</b> contra <b>${cityName(w.b)}</b>, hasta el día ${w.until}.</p><div class="bar"><i style="width:${w.front}%"></i></div>
        <p class="small">A la derecha gana ${cityName(w.a)}; a la izquierda, ${cityName(w.b)}.</p>
        ${R.atWar(save, city) ? `<button class="wide" data-act="guerra" data-v="luchar" ${off(free)}>Luchar por ${cityName(city)} <span class="small">(35 dracmas si vences)</span></button>
          <button class="wide" data-act="guerra" data-v="abastecer" ${off(free)}>Abastecer (2 de bronce o hierbas)</button>
          <button class="wide" data-act="guerra" data-v="sabotear" ${off(free)}>Sabotear a ${cityName(city)} (45 dracmas, puede costar caro)</button>
          <button class="wide" data-act="guerra" data-v="paz" ${off(free && save.hero.attributes.carisma >= 6)}>Negociar la paz (carisma 6)</button>` : '<p class="small dim">Viaja a una de las dos ciudades para intervenir.</p>'}`;
    }

    let auction = `<p class="dim">La próxima es el día ${save.worldDay + 6 - (save.worldDay % 6)}.</p>`;
    if (x.auction) {
      const a = x.auction;
      auction = `<p><b>${D.items[a.item][0]}</b> (${D.rarities[D.items[a.item][2]][0].toLowerCase()})</p>
        <button class="wide" data-act="pujar" ${off(save.hero.gold >= R.nextBid(a))}>Pujar ${R.nextBid(a)} dracmas</button><p class="small dim">Puedes retirarte cuando quieras.</p>`;
    }

    const g = x.guild;
    const guild = g
      ? `<p><b>${D.guilds[g.id][0]}</b>. ${D.guilds[g.id][2]}</p>
        <p class="small">Encargo de la mesa: gana ${D.guildJob.wins} combates antes del día ${g.until} (${Math.min(g.wins, D.guildJob.wins)} de ${D.guildJob.wins}). Temporada hasta el día ${g.season}.</p>
        ${R.standings(save).map((s, i) => `<p class="small ${s.mine ? 'synergy' : ''}">${i + 1}. ${s.name} · ${s.points}</p>`).join('')}
        <button class="wide" data-act="dejar">Dejar la hetairia</button>`
      : Object.entries(D.guilds).map(([id, [name, , text]]) => `<button class="choice" data-act="unirse" data-v="${id}"><b>${name}</b><span>${text}</span></button>`).join('');

    const ship = x.ship
      ? `<p><b>${esc(x.ship.name)}</b>. Viajas por mar sin pagar y llegas a las islas.</p>
        ${x.ship.cargo ? `<p class="small">En la mar rumbo a ${cityName(x.ship.cargo.to)}. Vuelve el día ${x.ship.cargo.day}.</p>`
          : Object.keys(D.materials).filter((m) => save.materials[m]).map((m) => {
            const n = Math.min(D.ship.max, save.materials[m]);
            return Object.keys(D.cities).filter((c) => c !== city && !D.cities[c].isle).map((c) => `<button class="wide" data-act="carga" data-v="${m}:${c}">${n} de ${D.materials[m][0].toLowerCase()} a ${cityName(c)} <span class="small">(unos ${R.cargoValue(m, n, c)})</span></button>`).join('');
          }).join('') || '<p class="dim small">Sin mercancía que enviar.</p>'}
        <p class="small dim">${Math.round(D.ship.pirates * 100)} % de riesgo de piratas.</p>`
      : `<p class="small">Un barco propio: mar gratis, islas y rutas comerciales. ${price(D.ship.cost)} dracmas.</p>
        <label class="field" for="nave">Nombre</label><input type="text" id="nave" data-bind="ui.ship" maxlength="20" placeholder="La Gaviota" value="${esc(ui.ship || '')}">
        <button class="wide" data-act="barco" ${off(save.hero.gold >= price(D.ship.cost))}>Comprar el barco</button>`;

    const owed = R.bountyHere(save);
    return `<button data-act="ir" data-v="ciudad">Volver a la ciudad</button><h1>El mundo</h1>${dayLine()}<p class="small">${save.hero.gold} dracmas</p>${hpBar()}${flashBox()}
      ${owed ? `<h2>Juicio</h2><div class="panel"><p>En ${cityName(city)} ofrecen ${owed} dracmas por ti. Mientras tanto pueden asaltarte cada amanecer.</p>
        <button class="wide" data-act="juicio" data-v="pagar" ${off(save.hero.gold >= owed)}>Pagar ${owed}</button>
        <button class="wide" data-act="juicio" data-v="defender" ${off(free)}>Defenderte ante el jurado</button>
        <button class="wide" data-act="juicio" data-v="asilo" ${off(free)}>Pedir asilo en un templo</button></div>` : ''}
      <h2>Bestia del mundo</h2><div class="panel">${beast}</div>
      <h2>Guerra</h2><div class="panel">${war}</div>
      <h2>Subasta</h2><div class="panel">${auction}</div>
      <h2>Hetairia</h2><div class="panel">${guild}</div>
      <h2>Barco</h2><div class="panel">${ship}</div>
      <h2>Por las malas</h2><div class="panel"><button class="wide" data-act="robar" ${off(free && x.robbed !== save.worldDay)}>Robar en el ágora (1 bloque)</button><p class="small dim">Da dracmas; si te ven, hay recompensa, hibris y juicio.</p></div>`;
  };

  const act = (fn) => (v) => apply(fn(UI.save, v));
  const fightThen = (res) => {
    if (!res.ok) return apply(res);
    persist();
    UI.fight({ ...res, title: res.mode === 'bestia' ? 'La bestia' : 'La batalla', after: () => '<button class="primary wide" data-act="ir" data-v="reino">Volver</button>' });
  };
  Object.assign(actions, {
    bestia: () => fightThen(R.attackBeast(UI.save)),
    guerra: (v) => {
      if (v === 'luchar') return fightThen(R.warAct(UI.save, v));
      if (v === 'sabotear' && !confirm('Sabotear puede ponerte precio. ¿Seguro?')) return;
      apply(R.warAct(UI.save, v));
    },
    pujar: act(R.bid),
    unirse: act(R.joinGuild),
    dejar: () => { if (confirm('Se pierden los puntos de la temporada. ¿Dejar la hetairia?')) apply(R.leaveGuild(UI.save)); },
    barco: () => apply(R.buyShip(UI.save, ui.ship)),
    carga: (v) => { const [m, c] = v.split(':'); apply(R.sendCargo(UI.save, m, c)); },
    robar: () => { if (confirm('Robar tiene consecuencias. ¿Seguro?')) apply(R.rob(UI.save)); },
    juicio: act(R.trial),
  });

})();
