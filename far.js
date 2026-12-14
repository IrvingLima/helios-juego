// Etapas 11 y 12: lo que se hace lejos. Ritos de cada lugar, formas (metamorfosis) y expediciones a los márgenes. Sin DOM.
(function (root) {
  const node = typeof module !== 'undefined';
  if (node) require('./regions.js');
  const DATA = node ? require('./data.js') : root.DATA;
  const E = node ? require('./engine.js') : root.ENGINE;
  const lazy = (file, name) => () => (node ? require(file) : root[name]);
  const world = lazy('./world.js', 'WORLD');
  const gods = lazy('./divine.js', 'DIVINE');
  const sea = lazy('./sea.js', 'SEA');

  const no = (text) => ({ ok: false, text });
  const yes = (text, extra) => ({ ok: true, text, ...extra });
  const NO_BLOCKS = no('No te quedan bloques hoy. Duerme para seguir.');
  const price = (save, n) => Math.round(n * DATA.price[save.config.dificultad]);
  const needs = (save, mat) => Object.entries(mat || {}).every(([k, n]) => save.materials[k] >= n);
  const spend = (save, mat) => { for (const [k, n] of Object.entries(mat || {})) save.materials[k] -= n; };

  const state = () => ({ rites: [], shape: null, exp: null, event: null, welcomed: {}, prep: {}, done: {}, runs: 0 });

  // ---- formas: un cambio temporal en tu cuerpo ----

  const shapeNow = (save) => (save.far.shape && save.far.shape.until > save.worldDay ? DATA.shapes[save.far.shape.id] : null);
  const setShape = (save, id) => { save.far.shape = { id, until: save.worldDay + DATA.shapes[id].days }; };

  // ---- ritos: lo propio de cada sitio ----

  const ritesHere = (save) => Object.entries(DATA.rites).filter(([, r]) => r.city === save.currentCityId).map(([id, r]) => ({ id, ...r }));
  const armour = (save) => save.inventory.find((i) => i.uid === save.hero.equipment.armadura);

  function rite(save, id) {
    const r = DATA.rites[id];
    if (!r) return no('Ese rito no existe.');
    if (save.currentCityId !== r.city) return no('Ese rito es de otro lugar.');
    if (r.once && save.far.rites.includes(id)) return no('Eso solo se ofrece una vez.');
    if (r.needs === 'welcome' && !save.far.welcomed[r.city]) return no('Aquí aún no te han acogido como huésped.');
    const c = r.cost || {};
    if (c.blocks && save.actionBlocksLeft < c.blocks) return NO_BLOCKS;
    if (c.gold && save.hero.gold < price(save, c.gold)) return no(`Cuesta ${price(save, c.gold)} dracmas.`);
    if (!needs(save, c.mat)) return no('Te falta material.');
    const g = r.give || {};
    const worn = g.upgrade ? armour(save) : null;
    if (g.upgrade && (!worn || worn.plus >= 3)) return no('Necesitas una armadura puesta que aún admita mejora (hasta +3).');
    save.actionBlocksLeft -= c.blocks || 0;
    save.hero.gold -= c.gold ? price(save, c.gold) : 0;
    spend(save, c.mat);
    const gains = [];
    for (const [k, n] of Object.entries(g.attr || {})) { save.hero.attributes[k] += n; gains.push(`+${n} ${DATA.attrs[k][0].toLowerCase()}`); }
    if (g.kleos) { save.hero.kleos += g.kleos; gains.push(`+${g.kleos} kleos`); }
    if (g.gold) { save.hero.gold += g.gold; gains.push(`+${g.gold} dracmas`); }
    if (g.heal) save.hero.wounds = 0;
    if (g.shape) { setShape(save, g.shape); gains.push(DATA.shapes[g.shape].name); }
    if (worn) { worn.plus++; gains.push(`${DATA.items[worn.id][0]} +${worn.plus}`); }
    if (g.item) {
      save.inventory.push({ uid: save.nextUid++, id: g.item, plus: 0 });
      if (!save.found.includes(g.item)) save.found.push(g.item);
      gains.push(DATA.items[g.item][0]);
    }
    if (g.god) gods().favour(save, g.god[0], g.god[1], false);
    if (r.once) save.far.rites.push(id);
    save.chronicle.push(`Día ${save.worldDay}. ${r.name}.`);
    return yes(`${r.name}. ${gains.join(', ')}.`, { gains });
  }

  // ---- expediciones ----

  const preps = (save, exp) => save.far.prep[exp] || [];

  function prepare(save, exp, id) {
    const x = DATA.expeditions[exp];
    const p = x?.prep[id];
    if (!p) return no('No hay nada que preparar.');
    if (save.far.exp) return no('Ya estás de viaje.');
    if (preps(save, exp).includes(id)) return no('Eso ya está preparado.');
    const cost = p[1] || {};
    if (cost.gold && save.hero.gold < price(save, cost.gold)) return no(`Cuesta ${price(save, cost.gold)} dracmas.`);
    if (!needs(save, cost.mat)) return no('Te falta material.');
    save.hero.gold -= cost.gold ? price(save, cost.gold) : 0;
    spend(save, cost.mat);
    (save.far.prep[exp] ||= []).push(id);
    return yes(`${p[0]}: hecho.`);
  }

  const can = (save, exp) => {
    const x = DATA.expeditions[exp];
    if (!x) return no('No conoces ese camino.');
    if (save.far.exp) return no('Ya estás de viaje.');
    if (!save.realm.ship) return no('Sin barco no se llega.');
    if (!sea().inPort(save)) return no('Se sale desde un puerto.');
    if (save.sea.voyage) return no('Primero termina la travesía.');
    if (save.hero.level < x.min) return no(`Pide nivel ${x.min}.`);
    if (save.sea.food < x.food) return no(`Hacen falta ${x.food} raciones a bordo.`);
    return null;
  };

  function depart(save, exp) {
    const bad = can(save, exp);
    if (bad) return bad;
    const x = DATA.expeditions[exp];
    save.sea.food -= x.food;
    save.dive = null;
    save.far.exp = { id: exp, from: save.currentCityId, day: save.worldDay, fed: (node ? require('./life.js') : root.LIFE).effect(save).trip || 0 };
    save.far.event = { id: exp };
    save.chronicle.push(`Día ${save.worldDay}. Zarpa hacia ${x.name}.`);
    for (let i = 0; i < x.days; i++) world().tick(save);
    world().arrive(save, x.city);
    return yes(`${x.days} días de mar. ${x.text}`);
  }

  // La ley de hospitalidad del lugar: lo que hagas al llegar decide cómo te reciben.
  function law(save, i) {
    const ev = save.far.event;
    if (!ev) return no('No hay nada que decidir.');
    const x = DATA.expeditions[ev.id];
    const opt = x.law.options[i];
    if (!opt) return no('Esa opción no existe.');
    const [, text, fx] = opt;
    const met = !fx.prep || preps(save, ev.id).includes(fx.prep);
    const welcome = !!fx.good && met;
    const r = E.rng(`${save.seed}|ley|${ev.id}|${save.far.runs}`);
    let out = fx.good && !met ? DATA.margin.lack : text;
    if (welcome && fx.kleos) save.hero.kleos += fx.kleos;
    if (!fx.good && fx.hubris) save.divine.hubris += fx.hubris;
    if (fx.shape && (welcome || !fx.good) && r() < (fx.chance ?? 0.15)) {
      setShape(save, fx.shape);
      out += ` ${DATA.shapes[fx.shape].text}`;
    }
    save.far.welcomed[x.city] = welcome;
    save.far.event = null;
    save.chronicle.push(`Día ${save.worldDay}. ${welcome ? 'Lo acogen' : 'No lo acogen'} en ${x.name}.`);
    return yes(out, { welcome });
  }

  function homeward(save) {
    const e = save.far.exp;
    if (!e) return no('No estás de expedición.');
    if (save.far.event) return no('Primero decide cómo saludas.');
    if (save.currentCityId !== DATA.expeditions[e.id].city) return no('Ya no estás allí.');
    const x = DATA.expeditions[e.id];
    const kept = preps(save, e.id).length;
    const chance = Math.min(0.95, DATA.margin.base + DATA.margin.perPrep * kept + (save.far.welcomed[x.city] ? DATA.margin.welcome : 0) + (e.fed === 0.2 ? e.fed : 0));
    const prized = E.rng(`${save.seed}|margen|${e.id}|${save.far.runs}`)() < chance;
    for (let i = 0; i < x.days; i++) world().tick(save);
    save.far.runs++;
    save.far.done[e.id] = (save.far.done[e.id] || 0) + 1;
    delete save.far.prep[e.id];
    delete save.far.welcomed[x.city];
    save.far.exp = null;
    world().arrive(save, e.from);
    let text;
    if (prized && !save.found.includes(x.prize)) {
      save.inventory.push({ uid: save.nextUid++, id: x.prize, plus: 0 });
      save.found.push(x.prize);
      text = `Vuelves con ${DATA.items[x.prize][0]}. Tiene historia.`;
    } else {
      const { gold, kleos } = x.consolation;
      const extra = prized ? 2 : 1;
      save.hero.gold += gold * extra;
      save.hero.kleos += kleos;
      text = prized ? `Ya tenías lo que ibas a buscar; el resto de la bodega vale ${gold * extra} dracmas y +${kleos} kleos.` : `Vuelves con las manos casi vacías: ${gold} dracmas y +${kleos} kleos por contarlo.`;
    }
    save.chronicle.push(`Día ${save.worldDay}. Vuelve de ${x.name}.`);
    gods().deed(save, 'hogar');
    if (prized && e.id === 'etiopia') gods().feat(save, 'demeter');
    if (save.far.runs >= 3) gods().feat(save, 'hestia');
    return yes(text, { prized });
  }

  const FAR = { price, state, shapeNow, setShape, ritesHere, rite, preps, prepare, can, depart, law, homeward };
  if (node) module.exports = FAR;
  else root.FAR = FAR;
})(this);
