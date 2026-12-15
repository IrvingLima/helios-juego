// Etapa 18: los héroes hacen su gesta aunque no estés; puedes unirte, adelantarte o estorbar. Y los dioses se hacen notar. Sin DOM.
(function (root) {
  const node = typeof module !== 'undefined';
  if (node) require('./regions.js');
  const DATA = node ? require('./data.js') : root.DATA;
  const E = node ? require('./engine.js') : root.ENGINE;
  const H = node ? require('./hunt.js') : root.HUNT;
  const world = () => (node ? require('./world.js') : root.WORLD);

  const no = (text) => ({ ok: false, text });
  const yes = (text) => ({ ok: true, text });
  const cityName = (id) => DATA.cities[id].name;
  const state = () => ({ gestas: {}, omen: null, n: 0 });
  const NO_BLOCKS = no('No te quedan bloques hoy. Duerme para seguir.');

  function finish(save, id, g) {
    const G = DATA.gestas[id];
    g.state = 'cumplida';
    const here = G.steps[G.steps.length - 1][0];
    const lines = [G.done];
    if (g.joined) { save.hero.kleos += 5; lines.push('Te nombra entre los que estuvieron con él: +5 kleos.'); }
    if (g.helped) { save.hero.gold += 40; lines.push('Te manda 40 dracmas por el camino que le preparaste.'); }
    world().tell(save, here, lines[0]);
    if (lines.length > 1) world().tell(save, save.currentCityId, `${G.name}: ${lines.slice(1).join(' ')}`);
    save.chronicle.push(`Día ${save.worldDay}. ${G.name} cumple su gesta.`);
  }

  function tick(save) {
    const L = save.epic;
    const r = E.rng(`${save.seed}|epica|${save.worldDay}`);
    for (const [id, G] of Object.entries(DATA.gestas)) {
      let g = L.gestas[id];
      if (!g && save.worldDay >= G.start) g = L.gestas[id] = { step: 0, day: save.worldDay, state: 'activa', delay: 0, joined: false, helped: false, hindered: 0 };
      if (!g || g.state !== 'activa') continue;
      if (g.step === 0 && g.day === save.worldDay) { world().tell(save, G.steps[0][0], `${G.name} está en ${cityName(G.steps[0][0])}: ${G.steps[0][1]}`); continue; }
      if (save.worldDay - g.day < G.pace + g.delay) continue;
      g.day = save.worldDay; g.delay = 0;
      if (g.hindered >= 2) { g.state = 'fallida'; world().tell(save, G.steps[g.step][0], G.fail); continue; }
      g.step++;
      if (g.step >= G.steps.length) { finish(save, id, g); continue; }
      const [city, what] = G.steps[g.step];
      world().tell(save, city, `${G.name} llega a ${cityName(city)}: ${what}`);
    }
    if (!L.omen && r() < DATA.epic.omenChance) {
      const ids = Object.keys(DATA.omens);
      L.omen = { god: ids[Math.floor(r() * ids.length)], day: save.worldDay };
    }
  }

  // Qué puedes hacer con cada héroe en la ciudad donde estás.
  function here(save) {
    const C = save.currentCityId, out = [];
    for (const [id, g] of Object.entries(save.epic.gestas)) {
      if (g.state !== 'activa') continue;
      const G = DATA.gestas[id], cur = G.steps[g.step], next = G.steps[g.step + 1];
      const e = { id, aqui: cur[0] === C, viene: !!next && next[0] === C, adelantar: G.steps[G.deed][0] === C && g.step < G.deed, lado: G.deed === g.step && cur[0] === C };
      if (e.aqui || e.viene || e.adelantar) out.push(e);
    }
    return out;
  }

  const take = (save, id, pred, why) => {
    const g = save.epic.gestas[id], e = here(save).find((q) => q.id === id);
    if (!g || !e || !pred(e, g)) return [no(why)];
    if (save.actionBlocksLeft < 1) return [NO_BLOCKS];
    return [null, g, DATA.gestas[id]];
  };

  const talk = (save, id) => {
    const e = here(save).find((q) => q.id === id);
    return e && e.aqui ? yes(DATA.gestas[id].steps[save.epic.gestas[id].step][2]) : no('No está aquí.');
  };

  function join(save, id) {
    const [bad, g, G] = take(save, id, (e, q) => e.aqui && !q.joined, 'Ahora no puede ser.');
    if (bad) return bad;
    save.actionBlocksLeft--; g.joined = true;
    save.hero.gold += 25; E.addXp(save, 30);
    return yes(`Te unes a ${G.name} un rato. Aprendes más de lo que cabe en la bolsa. +25 dracmas, +30 XP.`);
  }

  function prepare(save, id) {
    const [bad, g, G] = take(save, id, (e, q) => e.viene && !q.helped, 'Ahora no puede ser.');
    if (bad) return bad;
    if (save.hero.gold < 15) return no('Preparar el camino cuesta 15 dracmas.');
    save.actionBlocksLeft--; g.helped = true; save.hero.gold -= 15; save.hero.kleos += 1;
    return yes(`Avisas de que viene ${G.name} y dejas el paso libre. +1 kleos.`);
  }

  function hinder(save, id) {
    const [bad, g, G] = take(save, id, (e) => e.viene, 'Ahora no puede ser.');
    if (bad) return bad;
    save.actionBlocksLeft--; g.hindered++; g.delay += 3;
    save.hero.gold += 40; save.hero.kleos = Math.max(0, save.hero.kleos - 2);
    return yes(`Le complicas el camino a ${G.name}. Se retrasa tres días y tú cobras 40 dracmas. −2 kleos.${g.hindered >= 2 ? ' No aguantará otra.' : ''}`);
  }

  function outrun(save, id) {
    const [bad, g, G] = take(save, id, (e) => e.adelantar, 'No es aquí ni ahora.');
    if (bad) return bad;
    if (save.hero.level < G.min) return no(`Hace falta nivel ${G.min}.`);
    save.actionBlocksLeft--;
    const r = E.rng(`${save.seed}|adelanto|${id}|${save.worldDay}`);
    const sim = H.simulate(save, [G.foe], r, { threat: 0.9 });
    save.hero.wounds = sim.maxHp - Math.max(1, sim.hp);
    if (!sim.win) {
      const lost = Math.round(save.hero.gold * 0.1);
      save.hero.gold -= lost;
      return yes(`No llegas a tiempo de nada: sales perdiendo y sin ${lost} dracmas. Puedes volver a intentarlo.`);
    }
    g.state = 'adelantada';
    save.hero.gold += G.prize.gold; save.hero.kleos += G.prize.kleos;
    if (!save.hero.titles.includes(G.title)) save.hero.titles.push(G.title);
    world().tell(save, save.currentCityId, G.late);
    save.chronicle.push(`Día ${save.worldDay}. Se adelanta a ${G.name} en ${cityName(save.currentCityId)}.`);
    return yes(`Llegas antes que ${G.name} y lo resuelves tú. +${G.prize.gold} dracmas, +${G.prize.kleos} kleos y un título: «${G.title}».`);
  }

  // Una estimación honesta antes de jugártela: 24 simulaciones.
  function odds(save, id) {
    const G = DATA.gestas[id];
    let wins = 0;
    for (let i = 0; i < 24; i++) if (H.simulate(save, [G.foe], E.rng(`${save.seed}|prob|${id}|${i}`), { threat: 0.9 }).win) wins++;
    return Math.round((wins / 24) * 100);
  }

  function honor(save) {
    const o = save.epic.omen;
    if (!o) return no('No hay señal.');
    if (save.hero.gold < 10) return no('Honrar una señal cuesta 10 dracmas.');
    save.hero.gold -= 10;
    const [name] = DATA.omens[o.god];
    let gain;
    if (save.gods[o.god]) { save.gods[o.god].favour = Math.max(0, save.gods[o.god].favour + 15); gain = '+15 de favor'; }
    else if (o.god === 'temis') { save.hero.kleos += 2; gain = DATA.omenGifts.temis; }
    else if (o.god === 'pan') { save.hero.wounds = 0; E.addXp(save, 10); gain = DATA.omenGifts.pan; }
    else if (o.god === 'rea') { save.hero.gold += 40; gain = DATA.omenGifts.rea; }
    else { E.addXp(save, 30); gain = DATA.omenGifts.dafne; }
    save.epic.omen = null; save.epic.n++;
    return yes(`Dejas la ofrenda. ${name} no dice nada, pero algo se acomoda. ${gain}`);
  }

  const ignore = (save) => { if (!save.epic.omen) return no('No hay señal.'); save.epic.omen = null; return yes('Dejas pasar la señal. El día sigue.'); };

  const EPIC = { state, tick, here, odds, talk, join, prepare, hinder, outrun, honor, ignore };
  if (node) module.exports = EPIC;
  else root.EPIC = EPIC;
})(this);
