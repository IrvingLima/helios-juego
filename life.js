// Etapa 15: cocina y debate. Sin DOM.
(function (root) {
  const node = typeof module !== 'undefined';
  if (node) require('./regions.js');
  const DATA = node ? require('./data.js') : root.DATA;
  const E = node ? require('./engine.js') : root.ENGINE;
  const lazy = (file, name) => () => (node ? require(file) : root[name]);
  const people = lazy('./people.js', 'PEOPLE');
  const sea = lazy('./sea.js', 'SEA');

  const no = (text) => ({ ok: false, text });
  const yes = (text, extra) => ({ ok: true, text, ...extra });
  const NO_BLOCKS = no('No te quedan bloques hoy. Duerme para seguir.');

  // ---- cocina ----

  const taught = (save, from) => !from || (from.person ? people().has(save, from.person, 2) : !!save.far.done[from.exp]);
  // Lo aprendido no se olvida, ni lo pierde quien hereda.
  function learn(save) {
    for (const [id, d] of Object.entries(DATA.dishes)) if (!save.kitchen.known.includes(id) && taught(save, d[4])) save.kitchen.known.push(id);
    return save.kitchen.known;
  }

  const meal = (save) => (save.kitchen.meal?.day === save.worldDay ? DATA.dishes[save.kitchen.meal.id] : null);
  const effect = (save) => meal(save)?.[3] || {};

  function cook(save, id) {
    const d = DATA.dishes[id];
    if (!d || !learn(save).includes(id)) return no('Esa receta no la sabes.');
    if (meal(save)) return no('Ya has comido hoy.');
    if (d[3].sea && !save.realm.ship) return no('Sin barco no hay bodega que llenar.');
    if (!Object.entries(d[1]).every(([k, n]) => save.materials[k] >= n)) return no('Te faltan ingredientes.');
    for (const [k, n] of Object.entries(d[1])) save.materials[k] -= n;
    save.kitchen.meal = { id, day: save.worldDay };
    if (d[3].sea) {
      save.sea.food = Math.min(sea().maxFood(save), save.sea.food + 6);
      sea().morale(save, 10);
    }
    return yes(`${d[0]}. ${d[2]}`);
  }

  // ---- debate ----

  const stanceIds = () => Object.keys(DATA.stances);
  const courtIn = (save) => (save.kitchen.court ? Math.max(0, save.kitchen.court + DATA.court.every - save.worldDay) : 0);
  // El punto flaco y el fuerte no cambian si recargas.
  function sides(save, id) {
    const r = E.rng(`${save.seed}|debate|${id}|${id === 'juicio' ? save.worldDay : save.myth.era}`);
    const list = stanceIds();
    const weak = list.splice(Math.floor(r() * 3), 1)[0];
    return { weak, strong: list[Math.floor(r() * 2)] };
  }

  function can(save, id) {
    if (save.kitchen.talk) return no('Ya estás debatiendo.');
    if (id === 'juicio') {
      if (courtIn(save)) return no(`No hay causas hasta dentro de ${courtIn(save)} ${courtIn(save) === 1 ? 'día' : 'días'}.`);
    } else {
      const d = DATA.debates[id];
      if (!d) return no('Ese debate no existe.');
      if (save.currentCityId !== d.city) return no(`Eso se discute en ${DATA.cities[d.city].name}.`);
      const past = save.kitchen.debates[id];
      if (past?.won && past.era === save.myth.era) return no('Ya lo ganaste.');
      if (past && !past.won && save.worldDay - past.day < 3) return no('Deja que se enfríen unos días.');
    }
    return null;
  }

  function open(save, id) {
    const bad = can(save, id);
    if (bad) return bad;
    if (save.actionBlocksLeft < 1) return NO_BLOCKS;
    save.actionBlocksLeft--;
    save.kitchen.talk = { id, round: 0, score: 0, last: null, day: save.worldDay };
    return yes('Te dan la palabra.');
  }

  // Tres turnos. Acertar el punto flaco vale 3, lo demás 1 o 0, y repetirse resta 1. Con 5 convences.
  function say(save, stance) {
    const t = save.kitchen.talk;
    if (!t || !DATA.stances[stance]) return no('No hay nada que decir.');
    const { weak, strong } = sides(save, t.id);
    const hit = stance === weak ? 0 : stance === strong ? 2 : 1;
    t.score += [3, 1, 0][hit] - (t.last === stance ? 1 : 0);
    t.last = stance;
    t.round++;
    let text = DATA.replies[hit] + (stance === weak && t.round > 1 ? '' : '');
    if (t.score >= 5 || t.round >= 3) text += ` ${close(save, t.score >= 5)}`;
    return yes(text);
  }

  function close(save, won) {
    const { id } = save.kitchen.talk;
    save.kitchen.talk = null;
    if (id === 'juicio') {
      save.kitchen.court = save.worldDay;
      if (!won) return 'El jurado mira a otro lado. Pierdes la causa.';
      save.hero.gold += DATA.court.gold;
      save.hero.kleos += DATA.court.kleos;
      save.chronicle.push(`Día ${save.worldDay}. Gana una causa en el ágora.`);
      return `Absuelto. +${DATA.court.gold} dracmas y +${DATA.court.kleos} kleos.`;
    }
    const d = DATA.debates[id];
    save.kitchen.debates[id] = { won, day: save.worldDay, era: save.myth.era };
    save.chronicle.push(`Día ${save.worldDay}. ${won ? 'Gana' : 'Pierde'} el debate «${d.name}».`);
    if (!won) return `${d.foe.split(',')[0]} se lleva a la asamblea.`;
    save.kitchen.laws[d.city] = { id, era: save.myth.era };
    save.hero.kleos += 5;
    return `${d.won} +5 kleos.`;
  }

  const LIFE = { learn, meal, effect, cook, can, open, say, sides, courtIn };
  if (node) module.exports = LIFE;
  else root.LIFE = LIFE;
})(this);
