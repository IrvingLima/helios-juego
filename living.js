// Etapa 17: el mundo sigue sin ti. Rumores que se comprueban yendo al sitio y viajeros que cambian de ciudad. Sin DOM.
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
  const fill = (line, ...names) => names.reduce((s, n) => s.replace('%', n), line);
  const pick = (list, r) => list[Math.floor(r() * list.length)];
  const state = () => ({ visitors: [], rumors: [], n: 0 });

  const alive = (save, v) => v.until >= save.worldDay;
  const visitor = (save, id) => save.living.visitors.find((v) => v.id === id && alive(save, v));
  // La ciudad donde está hoy una persona: la suya, o la que visita.
  const cityOf = (save, id) => visitor(save, id)?.city || DATA.people[id].city;

  function addRumor(save, r, extra = {}) {
    const k = Object.keys(DATA.rumorKinds);
    const cities = Object.keys(DATA.cities);
    const from = extra.from || (r() < 0.5 ? save.currentCityId : pick(cities, r));
    const city = r() < 0.35 ? from : pick(cities, r);
    const kind = pick(k, r);
    const said = Math.floor(r() * DATA.rumorKinds[kind].said.length);
    save.living.rumors.push({ id: `${save.worldDay}-${save.living.n++}`, kind, city, from, day: save.worldDay, truth: r() < 0.7, heard: !!extra.heard, done: false, said });
    save.living.rumors = save.living.rumors.slice(-12);
    return save.living.rumors.at(-1);
  }

  const saidOf = (rumor) => fill(DATA.rumorKinds[rumor.kind].said[rumor.said] || DATA.rumorKinds[rumor.kind].said[0], cityName(rumor.city));

  function tick(save) {
    const L = save.living;
    const r = E.rng(`${save.seed}|vivo|${save.worldDay}`);
    L.visitors = L.visitors.filter((v) => alive(save, v));
    L.rumors = L.rumors.filter((x) => !x.done && save.worldDay <= x.day + DATA.living.ttl);
    if (L.rumors.length < DATA.living.maxRumors && r() < 0.6) addRumor(save, r);
    if (L.visitors.length < DATA.living.maxVisitors && r() < 0.45) {
      const ids = Object.keys(DATA.people).filter((id) => id !== 'alke' && !save.party?.[id] && !visitor(save, id));
      const id = pick(ids, r);
      const city = r() < 0.5 ? save.currentCityId : pick(Object.keys(DATA.cities), r);
      if (DATA.people[id].city !== city) {
        L.visitors.push({ id, city, until: save.worldDay + 3 + Math.floor(r() * 3) });
        world().tell(save, city, fill(pick(DATA.visitorLines, r), DATA.people[id].name, cityName(city)));
      }
    }
  }

  const heardHere = (save) => save.living.rumors.filter((x) => !x.done && x.from === save.currentCityId);
  const checkable = (save) => save.living.rumors.filter((x) => !x.done && x.heard && x.city === save.currentCityId);

  // Prestar oído es gratis: lo que dicen aquí queda anotado para ir a comprobarlo.
  function listen(save) {
    const fresh = heardHere(save).filter((x) => !x.heard);
    if (!fresh.length) return no('Hoy no cuentan nada nuevo.');
    fresh.forEach((x) => { x.heard = true; });
    return yes(`Oyes ${fresh.length === 1 ? 'algo' : `${fresh.length} cosas`} en el corrillo.`);
  }

  function check(save, id) {
    const x = save.living.rumors.find((q) => q.id === id);
    if (!x || x.done || !x.heard) return no('No hay nada que comprobar.');
    if (x.city !== save.currentCityId) return no(`Eso es en ${cityName(x.city)}.`);
    if (save.actionBlocksLeft < 1) return no('No te quedan bloques hoy. Duerme para seguir.');
    save.actionBlocksLeft--;
    const r = E.rng(`${save.seed}|rumor|${x.id}`);
    const K = DATA.rumorKinds[x.kind];
    const h = save.hero;
    x.done = true;
    if (!x.truth) { E.addXp(save, 5); return yes(`${pick(K.no, r)} +5 XP.`); }
    const line = pick(K.yes, r);
    let gain;
    if (x.kind === 'tesoro') {
      const gold = 30 + Math.floor(r() * 40);
      const mat = pick(['bronce', 'piel', 'colmillo', 'hierba'], r);
      h.gold += gold; save.materials[mat]++;
      gain = `+${gold} dracmas y 1 de ${DATA.materials[mat][0].toLowerCase()}`;
    } else if (x.kind === 'maestro') {
      E.addXp(save, 35); gain = '+35 XP';
    } else if (x.kind === 'fuente') {
      h.wounds = 0; h.kleos += 1; gain = '+1 kleos';
    } else {
      const sim = H.simulate(save, [h.level < 3 ? 'perro' : 'lobo'], r, { threat: 0.85 });
      h.wounds = sim.maxHp - Math.max(1, sim.hp);
      if (!sim.win) {
        const lost = Math.round(h.gold * 0.1);
        h.gold -= lost;
        return yes(`${line} Sales perdiendo: llegas herido y sin ${lost} dracmas.`);
      }
      h.gold += 25; save.materials.colmillo++; E.addXp(save, 20); gain = '+25 dracmas, 1 colmillo y +20 XP';
    }
    save.chronicle.push(`Día ${save.worldDay}. Comprueba un rumor en ${cityName(x.city)}: era cierto.`);
    return yes(`${line} ${gain}.`);
  }

  // Un rumor oído por el camino: ya lo sabes y puedes ir a comprobarlo.
  function onTheRoad(save) {
    const r = E.rng(`${save.seed}|camino|${save.worldDay}|${save.fights}`);
    const x = addRumor(save, r, { from: save.currentCityId, heard: true });
    return saidOf(x);
  }

  const LIVING = { state, tick, cityOf, visitor, heardHere, checkable, listen, check, saidOf, addRumor, onTheRoad };
  if (node) module.exports = LIVING;
  else root.LIVING = LIVING;
})(this);
