// Reglas y guardado. Sin DOM: se prueba con `node test.js`.
(function (root) {
  const DATA = typeof module !== 'undefined' ? require('./regions.js') : root.DATA;
  const VERSION = 23;
  const BLOCKS = 4;
  const SLOTS = 3;
  // MIGRATIONS[n] convierte una partida de versión n a n+1.
  const MIGRATIONS = {
    1: (old) => (old.hero ? { ...old, version: 2, ...stage1(old.hero) } : old),
    2: (old) => (old.hero && old.zones ? { ...old, version: 3, ...stage2(), zones: { ...stage2().zones, ...old.zones } } : old),
    3: (old) => (old.hero && isObj(old.relationships) ? { ...old, version: 4, ...stage3(), relationships: Object.fromEntries(
      Object.entries(old.relationships).filter(([id]) => Object.hasOwn(DATA.people, id)).map(([id, r]) => [id, { ...people().fresh(id), ...r }])) } : old),
    4: (old) => (old.hero && old.bestiary && isObj(old.gods) && Array.isArray(old.hero.titles) ? stage4(old) : old),
    5: (old) => (old.hero ? { ...old, version: 6, ...stage5() } : old),
    6: (old) => (old.hero && isObj(old.zones) ? { ...old, version: 7, realm: reign().state(), zones: { ...stage2().zones, ...old.zones } } : old),
    7: (old) => (old.hero && isObj(old.zones) ? { ...old, version: 8, myth: saga().state(), zones: { ...stage2().zones, ...old.zones } } : old),
  };

  // Las regiones nuevas no cambian la forma de la partida; se sube versión para que quede copia.
  MIGRATIONS[8] = (old) => ({ ...old, version: 9 });

  // La compañera pasa a ser un grupo.
  MIGRATIONS[9] = (old) => {
    const { companion, ...rest } = old;
    const alke = companion && { alke: { active: true, errand: companion.errand ?? null, loyalty: 60, wins: 0, story: 0, choice: null, felt: 0 } };
    const pet = old.pet && { gathers: 0, kind: old.pet.bond >= 10 ? 'sabueso' : null, ...old.pet };
    return { ...rest, version: 10, party: alke || old.party || {}, pet: pet || null };
  };
  const crew = () => (typeof module !== 'undefined' ? require('./crew.js') : root.CREW);

  const stage9 = () => ({ sagas: {}, prophecy: null, labors: [], lessons: [] });
  // Atenea y Hermes pasan a tener escalera; lo ofrecido antes cuenta como favor.
  MIGRATIONS[10] = (old) => {
    const god = (id) => old.gods[id] || { favour: 30 * Math.min(2, old.myth.bless[id] || 0), rank: 'desconocido', offeredToday: 0, attention: 0 };
    const duel = old.duel && { used: [], ...old.duel };
    return { ...stage9(), ...old, version: 11, duel: duel || null, gods: { ...old.gods, atenea: god('atenea'), hermes: god('hermes') } };
  };

  const stage10 = () => ({ sea: { officers: [], ups: [], morale: 70, food: 0, voyage: null, seen: [], thread: false, maze: 0, stayed: [], log: [] } });
  MIGRATIONS[11] = (old) => {
    const god = (id) => old.gods[id] || { favour: 30 * Math.min(2, old.myth.bless[id] || 0), rank: 'desconocido', offeredToday: 0, attention: 0 };
    return { ...stage10(), ...old, version: 12, gods: { ...old.gods, dioniso: god('dioniso'), apolo: god('apolo') } };
  };

  const war = () => (typeof module !== 'undefined' ? require('./troy.js') : root.TROY);
  const far = () => (typeof module !== 'undefined' ? require('./far.js') : root.FAR);
  const godsFrom = (old, ids) => Object.fromEntries(ids.map((id) => [id, old.gods[id] || { favour: 30 * Math.min(2, old.myth.bless[id] || 0), rank: 'desconocido', offeredToday: 0, attention: 0 }]));

  // Etapa 11: la guerra de Troya, los ritos de lejos y Hera, Ares y Zeus con escalera.
  MIGRATIONS[12] = (old) => ({ ...old, version: 13, troy: war().state(), far: { rites: [], shape: null }, gods: { ...old.gods, ...godsFrom(old, ['zeus', 'hera', 'ares']) } });
  // Etapa 12: expediciones a los márgenes y Deméter, Hefesto y Hestia con escalera.
  MIGRATIONS[13] = (old) => ({ ...old, version: 14, far: { ...far().state(), ...old.far }, gods: { ...old.gods, ...godsFrom(old, ['demeter', 'hefesto', 'hestia']) } });

  const stage13 = () => ({ under: { shades: {}, knows: [], titan: null, sealed: [], audience: 0, aid: 0 } });
  // Etapa 13: abajo y arriba, y Hades con escalera.
  MIGRATIONS[14] = (old) => ({ ...stage13(), ...old, version: 15, gods: { ...old.gods, ...godsFrom(old, ['hades']) } });
  // Etapa 14: solo historias nuevas; se sube versión para que quede copia.
  MIGRATIONS[15] = (old) => ({ ...old, version: 16 });

  const stage15 = () => ({ kitchen: { known: [], meal: null, debates: {}, laws: {}, talk: null, court: 0 } });
  // Etapa 15: cocina y debate.
  MIGRATIONS[16] = (old) => ({ ...stage15(), ...old, version: 17 });
  // Etapa 16: sonido y tarjeta no cambian la partida; se sube versión para que quede copia.
  MIGRATIONS[17] = (old) => ({ ...old, version: 18 });

  const stage17 = () => ({ living: { visitors: [], rumors: [], n: 0 } });
  // Etapa 17: rumores y viajeros.
  MIGRATIONS[18] = (old) => ({ ...stage17(), ...old, version: 19 });

  const stage18 = () => ({ epic: { gestas: {}, omen: null, n: 0 } });
  // Etapa 18: héroes con gesta propia y señales.
  MIGRATIONS[19] = (old) => ({ ...stage18(), ...old, version: 20 });

  const stage19 = () => ({ tales: { cycles: {}, trato: {} } });
  // Etapa 19: historias largas.
  MIGRATIONS[20] = (old) => ({ ...stage19(), ...old, version: 21 });

  const stage20 = () => ({ diary: { pages: [] } });
  // Etapa 20: diario del viajero. Las ciudades ya pisadas no se apuntan hacia atrás: solo la actual.
  MIGRATIONS[21] = (old) => ({ ...stage20(), ...old, version: 22 });
  // Aspecto del héroe (rasgos de figura combinables).
  const normalizeLook = (l) => Object.fromEntries(Object.entries(DATA.looks).map(([k, [, o]]) => [k, l && Object.hasOwn(o, l[k]) ? l[k] : Object.keys(o)[0]]));
  MIGRATIONS[22] = (old) => ({ ...old, version: 23, hero: { ...old.hero, look: normalizeLook() } });

  const deity = () => (typeof module !== 'undefined' ? require('./divine.js') : root.DIVINE);

  // Las hazañas ya hechas cuentan para el rango de campeón.
  function stage4(old) {
    const feats = [['artemisa', old.bestiary.faya?.kills], ['afrodita', old.bestiary.lamia?.kills], ['poseidon', old.hero.titles.includes(DATA.ruin.title)]]
      .filter(([, done]) => done).map(([g]) => g);
    const rank = (f) => DATA.ranks.filter(([, , need]) => f >= need).slice(0, 3).at(-1)[0];
    return {
      ...old, version: 5, divine: { ...deity().state(), feats },
      gods: Object.fromEntries(Object.entries(old.gods).map(([id, g]) => [id, { ...g, rank: rank(g.favour), attention: 0 }])),
    };
  }

  const stage5 = () => ({ duel: null, dead: null, dynasty: [], heat: 0, claimed: 0, scar: 0 });
  const legacy = () => (typeof module !== 'undefined' ? require('./duel.js') : root.DUEL);

  const saga = () => (typeof module !== 'undefined' ? require('./myth.js') : root.MYTH);
  const reign = () => (typeof module !== 'undefined' ? require('./realm.js') : root.REALM);

  const world = () => (typeof module !== 'undefined' ? require('./world.js') : root.WORLD);

  const people = () => (typeof module !== 'undefined' ? require('./people.js') : root.PEOPLE);
  const stage3 = () => ({ mail: [], keepsakes: [], party: {}, pet: null, curse: null, drank: 0 });

  function stage2() {
    return {
      zones: Object.fromEntries(Object.keys(DATA.zones).map((z) => [z, { wins: 0, hunts: 0, dry: 0, trail: 0 }])),
      rivals: Object.fromEntries(Object.entries(DATA.rivals).map(([id, d]) => [id, { level: d[6], merit: d[6] * 3, city: d[2], wins: 0, losses: 0 }])),
      merit: 0, events: [], taken: [], contracts: [], works: {}, contested: [], arenaFights: 0, dive: null,
    };
  }

  // Campos de la etapa 1, para partidas nuevas y para las de la etapa 0.
  function stage1(hero) {
    const weapon = Array.isArray(hero.paths) && hero.paths[0] === 'cazador' ? 'arco' : 'fresno';
    return {
      hero: { ...hero, wounds: 0, traits: [], titles: [], equipment: { arma: 1, armadura: null, escudo: null, amuleto: null } },
      inventory: [{ uid: 1, id: weapon, plus: 0 }],
      nextUid: 2,
      found: [weapon],
      materials: { piel: 0, colmillo: 0, bronce: 0, hierba: 2 },
      zones: Object.fromEntries(Object.keys(DATA.zones).map((z) => [z, { wins: 0, hunts: 0, dry: 0, trail: 0 }])),
      bestiary: {},
      commissions: null,
      points: 0,
      draft: null,
      fights: 0,
      lastZone: null,
    };
  }

  function hash(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
    return h >>> 0;
  }
  // Azar reproducible: misma semilla y clave, mismo resultado.
  function rng(key) {
    let a = hash(key);
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function pick(list, n, r) {
    const pool = list.slice();
    const out = [];
    while (out.length < n && pool.length) out.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
    return out;
  }

  const xpNext = (level) => Math.round(80 + Math.pow(level, 1.65) * 35);

  function attributes(base, lineage, path) {
    const out = {};
    for (const k of Object.keys(DATA.attrs)) {
      out[k] = Math.max(1, base[k] + (DATA.lineages[lineage][2][k] || 0) + (DATA.paths[path][1][k] || 0));
    }
    return out;
  }

  function newSave(config, draft, now) {
    const lin = DATA.lineages[draft.lineage];
    const gods = {};
    for (const id of Object.keys(DATA.gods)) {
      gods[id] = { favour: draft.patron === id ? 100 : 0, rank: draft.patron === id ? 'devoto' : 'desconocido', offeredToday: 0, attention: 0 };
    }
    const r = rng(config.semilla + '|destino');
    const save = {
      version: VERSION,
      seed: config.semilla,
      config: { ...config },
      createdAt: now,
      updatedAt: now,
      worldDay: 1,
      currentCityId: 'corinto',
      actionBlocksLeft: BLOCKS,
      hero: {
        name: draft.name.trim().slice(0, 24),
        origin: draft.origin,
        lineage: draft.lineage,
        paths: [draft.path],
        level: 1,
        xp: 0,
        pendingDrafts: 0,
        attributes: attributes(draft.attrs, draft.lineage, draft.path),
        gold: lin[1],
        kleos: 0,
        doxaByCity: { corinto: draft.origin === 'corinto' ? 2 : 0 },
        emblem: { field: draft.field, charge: draft.charge, motto: draft.motto.trim().slice(0, 40) },
        figure: draft.figure,
        look: normalizeLook(draft.look),
        historyText: draft.history.trim().slice(0, 240),
      },
      patron: draft.patron,
      gods,
      relationships: {},
      done: [],
      news: [],
      chronicle: ['Día 1. Llega a Corinto.'],
      fateThreads: pick(['mar', 'sangre', 'corona', 'olvido', 'regreso'], 1 + Math.floor(r() * 3), r),
      report: null,
    };
    const made = { ...save, ...stage1(save.hero) };
    return { ...made, ...stage2(), ...stage3(), divine: deity().state(), ...stage5(), realm: reign().state(), myth: saga().state(), ...stage9(), ...stage10(), troy: war().state(), far: far().state(), ...stage13(), ...stage15(), ...stage17(), ...stage18(), ...stage19(), ...stage20() };
  }

  function addXp(save, amount) {
    const h = save.hero;
    h.xp += amount;
    let ups = 0;
    while (h.xp >= xpNext(h.level)) {
      h.xp -= xpNext(h.level);
      h.level++;
      h.pendingDrafts++;
      ups++;
    }
    if (ups) save.chronicle.push(`Día ${save.worldDay}. Alcanza el nivel ${h.level}.`);
    return ups;
  }

  const offerCost = (save) => Math.round(DATA.offerCost * DATA.price[save.config.dificultad]);

  function result(save, gains, text, more, levelUps) {
    return { ok: true, gains, text, more, levelUp: levelUps ? save.hero.level : 0 };
  }

  // hunt.js se carga después y depende de este módulo.
  const hunting = () => (typeof module !== 'undefined' ? require('./hunt.js') : root.HUNT);

  function offer(save, godId) {
    const god = save.gods[godId];
    if (!god) return { ok: false, text: 'Ese dios no recibe ofrendas aquí.' };
    if (save.curse) return { ok: false, text: 'Llevas miasma: purifícate antes de ofrecer.' };
    if (save.actionBlocksLeft < 1) return { ok: false, text: 'No te quedan bloques hoy. Duerme para seguir.' };
    const cost = offerCost(save);
    if (save.hero.gold < cost) return { ok: false, text: `Necesitas ${cost} dracmas para la ofrenda.` };
    // Rendimientos decrecientes dentro del mismo día.
    const base = 10 + Math.max(0, save.hero.attributes.gracia - 3);
    const favour = Math.max(1, Math.round(base / Math.pow(2, god.offeredToday)));
    save.actionBlocksLeft--;
    save.hero.gold -= cost;
    god.offeredToday++;
    deity().favour(save, godId, favour);
    crew().opinion(save, 'ofrenda');
    const ups = addXp(save, 6);
    hunting()?.event(save, 'ofrenda');
    return result(save, [`-${cost} dracmas`, `+${favour} favor de ${DATA.gods[godId][0]}`, '+6 XP'],
      'El humo sube recto. Nadie responde, pero la ofrenda queda hecha.', 'El sacerdote recoge las cenizas sin mirarte.', ups);
  }

  function doAction(save, id) {
    const a = DATA.actions[id];
    if (!a) return { ok: false, text: 'Acción desconocida.' };
    if (a.once && save.done.includes(id)) return { ok: false, text: 'Eso ya está hecho.' };
    if (a.city && a.city !== save.currentCityId) return { ok: false, text: 'Eso está en otra ciudad.' };
    if (save.actionBlocksLeft < 1) return { ok: false, text: 'No te quedan bloques hoy. Duerme para seguir.' };
    save.actionBlocksLeft--;
    const h = save.hero;
    const mult = DATA.reward[save.config.dificultad];
    const extra = a.attr ? Math.max(0, h.attributes[a.attr] - 3) * 2 : 0;
    const gains = [];
    const gold = a.gold ? Math.round((a.gold + (a.bonus === 'gold' ? extra : 0)) * mult) : 0;
    const xp = Math.round((a.xp + (a.bonus === 'xp' ? extra : 0)) * mult);
    if (gold) { h.gold += gold; gains.push(`+${gold} dracmas`); }
    gains.push(`+${xp} XP`);
    if (a.kleos) { h.kleos += a.kleos; gains.push(`+${a.kleos} kleos`); }
    if (a.favour) {
      deity().favour(save, a.favour[0], a.favour[1]);
      gains.push(`+${a.favour[1]} favor de ${DATA.gods[a.favour[0]][0]}`);
    }
    hunting()?.event(save, id);
    let text = a.text;
    if (a.meet) {
      people().gain(save, a.meet, 10, a.text);
      gains.push('Nuevo vínculo');
    }
    if (a.news) {
      const news = pick(DATA.news, 1, rng(`${save.seed}|${save.worldDay}|${id}|${save.actionBlocksLeft}`))[0];
      save.news = [news, ...save.news].slice(0, 12);
      text += ' ' + news;
    }
    if (a.once) {
      save.done.push(id);
      save.chronicle.push(`Día ${save.worldDay}. ${a.label}.`);
    }
    return result(save, gains, text, a.more, addXp(save, xp));
  }

  const available = (save, id) => {
    const a = DATA.actions[id];
    return (!a.city || a.city === save.currentCityId) && !(a.once && save.done.includes(id));
  };

  // Tres ganchos: primero los iniciales pendientes, luego sugerencias del día.
  function hooks(save) {
    const first = Object.keys(DATA.actions).filter((id) => DATA.actions[id].once && available(save, id));
    const rest = Object.keys(DATA.actions).filter((id) => !DATA.actions[id].once && available(save, id));
    return [...first, ...pick(rest, 3, rng(`${save.seed}|ganchos|${save.worldDay}`))].slice(0, 3);
  }

  const season = (day) => DATA.seasons[Math.floor((day - 1) / 30) % 4];

  function sleep(save) {
    const income = Math.round(5 * DATA.reward[save.config.dificultad]);
    const unused = save.actionBlocksLeft;
    if (save.dive) world().leaveRuin(save);
    world().tick(save);
    save.actionBlocksLeft = BLOCKS;
    save.hero.gold += income;
    for (const g of Object.values(save.gods)) g.offeredToday = 0;
    save.hero.wounds = 0;
    legacy().tick(save);
    const heard = world().visibleNews(save).filter((e) => e.day >= save.worldDay - 3).slice(0, 2).map((e) => e.text);
    const news = [...heard, ...pick(DATA.news, 3 - heard.length, rng(`${save.seed}|amanecer|${save.worldDay}`))].slice(0, 3);
    save.news = [...news, ...save.news].slice(0, 12);
    let message = 'Heraldo: el tablón del ágora tiene tablillas nuevas.';
    if (save.relationships.nikandra) message = 'Nikandra: «Pásate por la taberna, hoy hay marineros habladores».';
    if (save.patron !== 'ninguno' && save.worldDay % 2 === 0) {
      message = `Un sueño breve te deja pensando en ${DATA.gods[save.patron][0]}. No hay palabras, solo su signo.`;
    }
    const fest = world().nextFestival(save.worldDay);
    const n = fest.in;
    const mail = people().unread(save);
    if (mail) message = `Heraldo: tienes ${mail} ${mail === 1 ? 'mensaje' : 'mensajes'} en el buzón.`;
    save.report = {
      day: save.worldDay,
      income,
      unused,
      news,
      message,
      due: n === 0 ? `${fest.name}: abierto en ${DATA.cities[fest.city].name}.` : `${fest.name}, en ${DATA.cities[fest.city].name}, en ${n} ${n === 1 ? 'día' : 'días'}.`,
    };
    return save.report;
  }

  // Cofre de casa al volver tras una ausencia real: tope de 72 horas, nunca castiga.
  function welcome(save, now) {
    const hours = Math.min(72, (now - save.updatedAt) / 3600000);
    if (!(hours >= 8)) return 0;
    const gold = Math.floor(hours / 8) * 5;
    save.hero.gold += gold;
    return gold;
  }

  // ---- Guardado ----

  const isNum = (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0;
  const isStr = (v) => typeof v === 'string';
  const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
  const isStrList = (v) => Array.isArray(v) && v.every(isStr);

  // Frontera de confianza: un archivo importado puede traer cualquier cosa.
  function validate(s) {
    const h = s && s.hero;
    const ok =
      isObj(s) && s.version === VERSION && isStr(s.seed) && isNum(s.createdAt) && isNum(s.updatedAt) &&
      isNum(s.worldDay) && s.worldDay >= 1 && isNum(s.actionBlocksLeft) && s.actionBlocksLeft <= BLOCKS &&
      isObj(s.config) && Object.entries(DATA.config).every(([k, c]) => Object.hasOwn(c.opts, s.config[k])) &&
      isObj(h) && isStr(h.name) && Object.hasOwn(DATA.origins, h.origin) && Object.hasOwn(DATA.lineages, h.lineage) &&
      Array.isArray(h.paths) && h.paths.length > 0 && h.paths.every((p) => Object.hasOwn(DATA.paths, p)) &&
      [h.level, h.xp, h.pendingDrafts, h.gold, h.kleos].every(isNum) && h.level >= 1 &&
      isObj(h.attributes) && Object.keys(DATA.attrs).every((k) => isNum(h.attributes[k])) &&
      isObj(h.doxaByCity) && isObj(h.emblem) && Object.hasOwn(DATA.fields, h.emblem.field) &&
      Object.hasOwn(DATA.charges, h.emblem.charge) && isStr(h.emblem.motto) &&
      Object.hasOwn(DATA.figures, h.figure) && isStr(h.historyText) &&
      isObj(h.look) && Object.entries(DATA.looks).every(([k, [, o]]) => Object.hasOwn(o, h.look[k])) &&
      (s.patron === 'ninguno' || Object.hasOwn(DATA.gods, s.patron)) &&
      isObj(s.gods) && Object.keys(DATA.gods).every((id) => isObj(s.gods[id]) && isNum(s.gods[id].favour) && isNum(s.gods[id].offeredToday) && DATA.ranks.some((r) => r[0] === s.gods[id].rank) && isNum(s.gods[id].attention)) &&
      isObj(s.relationships) && Object.values(s.relationships).every((r) => isObj(r) && isStr(r.name) && isNum(r.score) && isStrList(r.reasons)) &&
      isStrList(s.done) && isStrList(s.news) && isStrList(s.chronicle) && isStrList(s.fateThreads) &&
      (s.report === null || (isObj(s.report) && isNum(s.report.day) && isNum(s.report.income) && isNum(s.report.unused) && isStrList(s.report.news) && isStr(s.report.message) && isStr(s.report.due)));
    if (!ok || !validStage20(s) || !validStage19(s) || !validStage18(s) || !validStage17(s) || !validStage15(s) || !validStage13(s) || !validStage11(s) || !validStage7(s) || !validStage6(s) || !validStage5(s) || !validStage10(s) || !validStage9(s) || !validStage4(s) || !validStage3(s) || !validStage2(s) || !validStage1(s)) throw new Error('El archivo no es una partida válida o está incompleto.');
    return s;
  }

  function validStage7(s) {
    const m = s.myth;
    if (!isObj(m) || !isObj(m.bless) || !isObj(m.secrets) || !isObj(m.tabas)) return false;
    return (
      Object.entries(m.bless).every(([k, v]) => Object.hasOwn(DATA.verbs, k) && isNum(v)) &&
      Object.entries(DATA.secrets).every(([id, x]) => Array.isArray(m.secrets[id]) && m.secrets[id].every((c) => Object.hasOwn(x.hints, c))) &&
      typeof m.mysteries === 'boolean' && Number.isInteger(m.house) && Object.hasOwn(DATA.house, m.house) &&
      (m.spouse === null || (isObj(m.spouse) && Object.hasOwn(DATA.people, m.spouse.id) && isNum(m.spouse.day))) &&
      Array.isArray(m.children) && m.children.every((c) => isObj(c) && (DATA.childNames.includes(c.name) || DATA.orphanNames.includes(c.name)) && isNum(c.born)) &&
      (m.mount === null || Object.hasOwn(DATA.mounts, m.mount)) &&
      Array.isArray(m.claimed) && m.claimed.every((id) => Object.hasOwn(DATA.horizons, id)) &&
      [m.era, m.hadesUsed, m.ascended, m.tabas.day, m.tabas.n].every(isNum)
    );
  }

  function validStage6(s) {
    const x = s.realm;
    if (!isObj(x)) return false;
    const city = (k) => Object.hasOwn(DATA.cities, k);
    const numbers = (o) => isObj(o) && Object.entries(o).every(([k, v]) => city(k) && isNum(v));
    const { ship, guild: g, beast: b, auction: a, war: w } = x;
    return (
      numbers(x.occupied) && numbers(x.bounty) && isNum(x.slain) && isNum(x.robbed) &&
      (ship === null || (isObj(ship) && isStr(ship.name) && (ship.cargo === null || (isObj(ship.cargo) && Object.hasOwn(DATA.materials, ship.cargo.mat) && isNum(ship.cargo.n) && city(ship.cargo.to) && isNum(ship.cargo.day))))) &&
      (g === null || (isObj(g) && Object.hasOwn(DATA.guilds, g.id) && [g.points, g.wins, g.until, g.season].every(isNum) && isObj(g.others) && Object.entries(g.others).every(([k, v]) => Object.hasOwn(DATA.guilds, k) && isNum(v)))) &&
      (b === null || (isObj(b) && Object.hasOwn(DATA.beasts, b.id) && [b.hp, b.mine, b.until].every(isNum))) &&
      (a === null || (isObj(a) && Object.hasOwn(DATA.items, a.item) && isNum(a.day) && isNum(a.price))) &&
      (w === null || (isObj(w) && city(w.a) && city(w.b) && isNum(w.front) && isNum(w.until)))
    );
  }

  function validStage5(s) {
    const d = s.duel;
    const foe = (k) => Object.hasOwn(DATA.enemies, k) || Object.hasOwn(DATA.rivals, k);
    return (
      (d === null || (isObj(d) && foe(d.foeId) && ['jefe', 'ruina', 'rival', 'reto'].includes(d.kind) && (d.kind !== 'reto' || validRef(d.ref)) && isStrList(d.used) && (d.zone === null || Object.hasOwn(DATA.zones, d.zone)) && isStr(d.key) &&
        [d.turn, d.hp, d.foe, d.foeMax, d.mood, d.faith].every(isNum) && [d.cover, d.talked, d.ready].every((v) => typeof v === 'boolean') &&
        Object.hasOwn(DATA.intents, d.intent) && isStrList(d.log))) &&
      (s.dead === null || (isObj(s.dead) && isNum(s.dead.day) && isStr(s.dead.cause) && isStr(s.dead.epithet))) &&
      Array.isArray(s.dynasty) && s.dynasty.every((a) => isObj(a) && [a.level, a.kleos, a.day].every(isNum) && [a.name, a.epithet, a.cause].every(isStr) &&
        typeof a.cult === 'boolean' && typeof a.profaned === 'boolean' && isStrList(a.titles)) &&
      [0, 1, 2, 3].includes(s.heat) && isNum(s.claimed) && isNum(s.scar)
    );
  }

  // El reto de un duelo tiene que apuntar a una pelea que exista.
  function validRef(ref) {
    if (!isStr(ref)) return false;
    const [kind, id, i] = ref.split(':');
    if (kind === 'labor') return Object.hasOwn(DATA.labors, id);
    if (kind === 'titan') return Object.hasOwn(DATA.titans, id);
    return kind === 'saga' && Object.hasOwn(DATA.sagas, id) && DATA.sagas[id].acts.some((a) => a.options[i]?.[2].fight);
  }

  function validStage9(s) {
    const p = s.prophecy;
    const ids = (list, table) => isStrList(list) && list.every((k) => Object.hasOwn(table, k));
    return isObj(s.sagas) && Object.entries(s.sagas).every(([id, picks]) => Object.hasOwn(DATA.sagas, id) && Array.isArray(picks) &&
      picks.every((n, i) => Number.isInteger(n) && Boolean(DATA.sagas[id].acts[i]?.options[n]))) &&
      (p === null || (isObj(p) && Number.isInteger(p.i) && Boolean(DATA.prophecies[p.i]) && isNum(p.day) && (isNum(p.base) || isStr(p.base)))) &&
      ids(s.labors, DATA.labors) && ids(s.lessons, DATA.lessons);
  }

  function validStage20(s) {
    const d = s.diary;
    if (!isObj(d) || !Array.isArray(d.pages) || d.pages.length > DATA.diary.max) return false;
    const seen = new Set();
    return d.pages.every((p) => isObj(p) && Object.hasOwn(DATA.cities, p.city) && !seen.has(p.city) && seen.add(p.city) && [p.day, p.level, p.gold].every(isNum) &&
      Number.isInteger(p.line) && p.line >= 0 && p.line < DATA.diaryLines[DATA.seasons[Math.floor((p.day - 1) / 30) % 4]].length);
  }

  function validStage19(s) {
    const t = s.tales;
    if (!isObj(t) || !isObj(t.cycles) || !isObj(t.trato)) return false;
    const has = (table, id) => Object.hasOwn(table, id);
    return Object.entries(t.trato).every(([city, n]) => has(DATA.cities, city) && Number.isInteger(n) && Math.abs(n) <= 5) &&
      Object.entries(t.cycles).every(([id, c]) => has(DATA.cycles, id) && isObj(c) && Number.isInteger(c.ch) && c.ch >= 0 && c.ch <= DATA.cycles[id].chapters.length && typeof c.done === 'boolean' &&
        isNum(c.day) && Array.isArray(c.marks) && c.marks.length <= 30 && c.marks.every((m) => DATA.cycleMarks.includes(m)));
  }

  function validStage18(s) {
    const e = s.epic;
    if (!isObj(e) || !isNum(e.n) || !isObj(e.gestas)) return false;
    const has = (table, id) => Object.hasOwn(table, id);
    return Object.entries(e.gestas).every(([id, g]) => has(DATA.gestas, id) && isObj(g) && isNum(g.step) && g.step >= 0 && g.step <= DATA.gestas[id].steps.length && isNum(g.day) && isNum(g.delay) && isNum(g.hindered) &&
        ['activa', 'cumplida', 'adelantada', 'fallida'].includes(g.state) && typeof g.joined === 'boolean' && typeof g.helped === 'boolean') &&
      (e.omen === null || (isObj(e.omen) && has(DATA.omens, e.omen.god) && isNum(e.omen.day)));
  }

  function validStage17(s) {
    const l = s.living;
    if (!isObj(l) || !isNum(l.n) || !Array.isArray(l.visitors) || !Array.isArray(l.rumors) || l.visitors.length > 12 || l.rumors.length > 24) return false;
    const has = (table, id) => Object.hasOwn(table, id);
    return l.visitors.every((v) => isObj(v) && has(DATA.people, v.id) && has(DATA.cities, v.city) && isNum(v.until)) &&
      l.rumors.every((x) => isObj(x) && isStr(x.id) && has(DATA.rumorKinds, x.kind) && has(DATA.cities, x.city) && has(DATA.cities, x.from) && isNum(x.day) &&
        isNum(x.said) && typeof x.truth === 'boolean' && typeof x.heard === 'boolean' && typeof x.done === 'boolean');
  }

  function validStage15(s) {
    const k = s.kitchen;
    if (!isObj(k) || !isObj(k.debates) || !isObj(k.laws)) return false;
    const has = (table, id) => Object.hasOwn(table, id);
    return isStrList(k.known) && k.known.every((id) => has(DATA.dishes, id)) && isNum(k.court) &&
      (k.meal === null || (isObj(k.meal) && has(DATA.dishes, k.meal.id) && isNum(k.meal.day))) &&
      Object.entries(k.debates).every(([id, d]) => has(DATA.debates, id) && isObj(d) && typeof d.won === 'boolean' && isNum(d.day) && isNum(d.era)) &&
      Object.entries(k.laws).every(([city, l]) => has(DATA.cities, city) && isObj(l) && has(DATA.debates, l.id) && isNum(l.era)) &&
      (k.talk === null || (isObj(k.talk) && (k.talk.id === 'juicio' || has(DATA.debates, k.talk.id)) && isNum(k.talk.round) && isNum(k.talk.score) && isNum(k.talk.day) &&
        (k.talk.last === null || has(DATA.stances, k.talk.last))));
  }

  function validStage13(s) {
    const u = s.under;
    if (!isObj(u) || !isObj(u.shades)) return false;
    const titans = (list) => isStrList(list) && list.every((k) => Object.hasOwn(DATA.titans, k));
    return Object.entries(u.shades).every(([k, v]) => (/^d\d+$/.test(k) || Object.hasOwn(DATA.shades, k)) && (v === 'recuperado' || v === 'soltado')) &&
      titans(u.knows) && titans(u.sealed) && isNum(u.audience) && isNum(u.aid) &&
      (u.titan === null || (isObj(u.titan) && Object.hasOwn(DATA.titans, u.titan.id) && isNum(u.titan.stir)));
  }

  function validStage11(s) {
    const w = s.troy;
    const f = s.far;
    if (!isObj(w) || !isObj(f)) return false;
    const power = (p) => isObj(p) && ['morale', 'supplies', 'fleet'].every((k) => isNum(p[k]) && p[k] <= 100);
    const l = w.legacy;
    const x = f.exp;
    const ev = f.event;
    const ids = (list, table) => isStrList(list) && list.every((k) => Object.hasOwn(table, k));
    return (
      (w.side === null || Object.hasOwn(DATA.war.sides, w.side)) && (w.role === null || Object.hasOwn(DATA.war.roles, w.role)) &&
      (w.over === null || w.over === 'caida' || w.over === 'tregua') && Number.isInteger(w.balance) && w.balance >= -100 && w.balance <= 100 &&
      isNum(w.seen) && isNum(w.intel) && power(w.aq) && power(w.tr) && isObj(w.fame) && isNum(w.fame.aqueos) && isNum(w.fame.troyanos) &&
      isObj(w.deeds) && ['fights', 'spied', 'supplied'].every((k) => isNum(w.deeds[k])) &&
      (l === null || (isObj(l) && (l.outcome === 'caida' || l.outcome === 'tregua') && (l.side === null || Object.hasOwn(DATA.war.sides, l.side)) && Number.isInteger(l.orphans) && l.orphans >= 0 && l.orphans <= 3 && isNum(l.debt))) &&
      ids(f.rites, DATA.rites) &&
      (f.shape === null || (isObj(f.shape) && Object.hasOwn(DATA.shapes, f.shape.id) && isNum(f.shape.until))) &&
      (x === null || (isObj(x) && Object.hasOwn(DATA.expeditions, x.id) && Object.hasOwn(DATA.cities, x.from) && isNum(x.day))) &&
      (ev === null || (isObj(ev) && Object.hasOwn(DATA.expeditions, ev.id))) &&
      isObj(f.welcomed) && Object.entries(f.welcomed).every(([k, v]) => Object.hasOwn(DATA.cities, k) && typeof v === 'boolean') &&
      isObj(f.prep) && Object.entries(f.prep).every(([k, list]) => Object.hasOwn(DATA.expeditions, k) && ids(list, DATA.expeditions[k].prep)) &&
      isObj(f.done) && Object.entries(f.done).every(([k, v]) => Object.hasOwn(DATA.expeditions, k) && isNum(v)) && isNum(f.runs)
    );
  }

  function validStage10(s) {
    const x = s.sea;
    if (!isObj(x)) return false;
    const ids = (list, table) => isStrList(list) && list.every((k) => Object.hasOwn(table, k));
    const v = x.voyage;
    return ids(x.officers, DATA.officers) && x.officers.length <= 3 && ids(x.ups, DATA.shipUps) && ids(x.stayed, DATA.stays) &&
      isNum(x.morale) && isNum(x.food) && isStrList(x.seen) && isStrList(x.log) && typeof x.thread === 'boolean' && Number.isInteger(x.maze) && x.maze >= 0 && x.maze <= DATA.maze.rooms &&
      (v === null || (isObj(v) && Number.isInteger(v.x) && Number.isInteger(v.y) && !['#', undefined].includes(DATA.chart.grid[v.y]?.[v.x]) && isNum(v.moves) && isStrList(v.log) &&
        Object.values(DATA.chart.places).some(([id, kind]) => id === v.from && kind !== 'hazard') && (v.event === null || (isObj(v.event) && Object.hasOwn(DATA.seaEvents, v.event.id)))));
  }

  function validStage4(s) {
    const d = s.divine;
    if (!isObj(d)) return false;
    const god = (k) => Object.hasOwn(DATA.gods, k);
    const anyGod = (k) => god(k) || Object.hasOwn(DATA.pantheon, k);
    const boon = (k) => isStr(k) && (Object.hasOwn(DATA.boons, k) || (k.startsWith('duo_') && Object.hasOwn(DATA.duos, k.slice(4))));
    const list = (v, fn) => Array.isArray(v) && v.every(fn);
    return (
      list(d.boons, boon) && list(d.champions, god) && list(d.feats, god) &&
      list(d.clues, (c) => Object.hasOwn(DATA.hidden.hints, c)) && isNum(d.hubris) && isNum(d.visitDay) && typeof d.invoked === 'boolean' &&
      (d.wrath === null || anyGod(d.wrath)) && (d.power === null || god(d.power)) && (d.lastVisit === null || god(d.lastVisit)) &&
      (d.offer === null || (isObj(d.offer) && god(d.offer.god) && list(d.offer.options, (k) => Object.hasOwn(DATA.boons, k)))) &&
      (d.event === null || (isObj(d.event) && ((d.event.type === 'disfraz' && god(d.event.god)) || (d.event.type === 'celos' && anyGod(d.event.god) && god(d.event.cause))))) &&
      (d.reveal === null || (isObj(d.reveal) && god(d.reveal.god) && ['acoger', 'ignorar', 'rechazar'].includes(d.reveal.how))) &&
      (d.ceremony === null || (isObj(d.ceremony) && god(d.ceremony.god) && ['visita', 'campeon'].includes(d.ceremony.kind)))
    );
  }

  function validStage3(s) {
    const person = (k) => Object.hasOwn(DATA.people, k);
    return (
      Object.entries(s.relationships).every(([k, b]) => person(k) && [b.seen, b.talked, b.shared, b.gifts].every(isNum) && b.seen <= 4 &&
        [null, 'guardado', 'revelado'].includes(b.secret) &&
        (b.promise === null || (isObj(b.promise) && ['activa', 'cumplida', 'rota'].includes(b.promise.status) && isNum(b.promise.progress) && isNum(b.promise.deadline) && typeof b.promise.sworn === 'boolean'))) &&
      Array.isArray(s.mail) && s.mail.every((m) => isObj(m) && isNum(m.day) && isStr(m.from) && isStr(m.text) && typeof m.read === 'boolean') &&
      Array.isArray(s.keepsakes) && s.keepsakes.every(person) && isNum(s.drank) && (s.curse === null || s.curse === 'nemesis' || person(s.curse)) &&
      isObj(s.party) && Object.keys(s.party).filter((k) => s.party[k]?.active).length <= 2 && Object.entries(s.party).every(([k, m]) => Object.hasOwn(DATA.companions, k) && isObj(m) && typeof m.active === 'boolean' &&
        (m.errand === null || Object.hasOwn(DATA.errands, m.errand)) && [m.loyalty, m.wins, m.story, m.felt].every(isNum) &&
        (m.choice === null || DATA.companions[k].story.some(([, ...o]) => o.some(([label]) => label === m.choice)))) &&
      (s.pet === null || (isObj(s.pet) && isStr(s.pet.name) && isNum(s.pet.bond) && isNum(s.pet.gathers) && [null, 'mastin', 'sabueso'].includes(s.pet.kind)))
    );
  }

  function validStage2(s) {
    const known = (table) => (k) => Object.hasOwn(table, k);
    return (
      known(DATA.cities)(s.currentCityId) && isNum(s.merit) && isNum(s.arenaFights) && isStrList(s.taken) && isStrList(s.contested) &&
      isObj(s.rivals) && Object.keys(DATA.rivals).every((id) => isObj(s.rivals[id]) && ['level', 'merit', 'wins', 'losses'].every((f) => isNum(s.rivals[id][f])) && known(DATA.cities)(s.rivals[id].city)) &&
      Array.isArray(s.events) && s.events.every((e) => isObj(e) && isNum(e.day) && known(DATA.cities)(e.city) && isStr(e.text)) &&
      Array.isArray(s.contracts) && s.contracts.every((c) => isObj(c) && isStr(c.id) && isStr(c.title) && ['entrega', 'escolta'].includes(c.type) && known(DATA.cities)(c.to) && [c.gold, c.merit, c.deadline].every(isNum)) &&
      isObj(s.works) && Object.entries(s.works).every(([k, w]) => known(DATA.works)(k) && isObj(w) && isNum(w.progress) && ['activo', 'anulado', 'cumplido'].includes(w.status)) &&
      (s.dive === null || (isObj(s.dive) && [0, 1, 2].includes(s.dive.floor) && isNum(s.dive.gold) && Array.isArray(s.dive.items) && s.dive.items.every(known(DATA.rarities))))
    );
  }

  function validStage1(s) {
    const h = s.hero;
    const known = (table) => (k) => Object.hasOwn(table, k);
    const uids = Array.isArray(s.inventory) && s.inventory.every((i) => isObj(i) && isNum(i.uid) && known(DATA.items)(i.id) && [0, 1, 2, 3, 4].includes(i.plus))
      ? new Set(s.inventory.map((i) => i.uid)) : null;
    return (
      !!uids && isNum(h.wounds) && isStrList(h.titles) && Array.isArray(h.traits) && h.traits.every(known(DATA.traits)) &&
      isObj(h.equipment) && Object.keys(DATA.slots).every((k) => h.equipment[k] === null || uids.has(h.equipment[k])) &&
      isNum(s.nextUid) && Array.isArray(s.found) && s.found.every(known(DATA.items)) &&
      isObj(s.materials) && Object.keys(DATA.materials).every((k) => isNum(s.materials[k])) &&
      isObj(s.zones) && Object.keys(DATA.zones).every((k) => isObj(s.zones[k]) && ['wins', 'hunts', 'dry', 'trail'].every((f) => isNum(s.zones[k][f]))) &&
      isObj(s.bestiary) && Object.entries(s.bestiary).every(([k, b]) => known(DATA.enemies)(k) && isObj(b) && isNum(b.seen) && isNum(b.kills)) &&
      (s.commissions === null || (isObj(s.commissions) && isNum(s.commissions.day) && Array.isArray(s.commissions.list) &&
        s.commissions.list.every((c) => isObj(c) && known(DATA.commissions)(c.type) && typeof c.done === 'boolean'))) &&
      isNum(s.points) && isNum(s.fights) && (s.lastZone === null || known(DATA.zones)(s.lastZone)) &&
      (s.draft === null || (Array.isArray(s.draft) && s.draft.every((d) => isStr(d) &&
        (d.startsWith('attr:') ? known(DATA.attrs)(d.slice(5)) : known(DATA.traits)(d)))))
    );
  }

  function parse(text) {
    let s;
    try { s = JSON.parse(text); } catch { throw new Error('El texto no es una partida: está cortado o dañado.'); }
    if (!isObj(s) || !Number.isInteger(s.version)) throw new Error('El archivo no es una partida de este juego.');
    if (s.version > VERSION) throw new Error('La partida es de una versión más nueva del juego.');
    while (s.version < VERSION) {
      const step = MIGRATIONS[s.version];
      if (!step) throw new Error(`No sé convertir la versión ${s.version}.`);
      s = step(s);
    }
    // Una zona que la partida no conocía empieza de cero.
    if (s.hero && isObj(s.zones)) s.zones = { ...stage2().zones, ...s.zones };
    // Lo mismo con los rivales nuevos.
    if (s.hero && isObj(s.rivals)) s.rivals = { ...stage2().rivals, ...s.rivals };
    return validate(s);
  }

  // storage: localStorage o cualquier objeto con getItem/setItem/removeItem.
  function store(storage) {
    const key = (slot) => `mito.slot${slot}`;
    const prev = (slot) => `mito.slot${slot}.prev`;
    const tryParse = (text) => { try { return text ? parse(text) : null; } catch { return null; } };
    return {
      // Nunca escribe al cargar: una migración fallida no toca lo guardado.
      load(slot) {
        const raw = storage.getItem(key(slot));
        const save = tryParse(raw);
        if (save) return { save, fromBackup: false };
        const back = tryParse(storage.getItem(prev(slot)));
        if (back) return { save: back, fromBackup: true };
        return { save: null, damaged: !!raw };
      },
      write(slot, save, now) {
        save.updatedAt = now;
        const old = storage.getItem(key(slot));
        // Solo una copia legible reemplaza a la anterior.
        if (tryParse(old)) {
          storage.setItem(prev(slot), old);
          // Antes de convertir de versión se guarda el original aparte.
          if (JSON.parse(old).version < VERSION) storage.setItem(`${key(slot)}.v${JSON.parse(old).version}`, old);
        }
        storage.setItem(key(slot), JSON.stringify(save));
      },
      previous(slot) { return tryParse(storage.getItem(prev(slot))); },
      remove(slot) { [key(slot), prev(slot), ...Array.from({ length: VERSION }, (_, i) => `${key(slot)}.v${i + 1}`)].forEach((k) => storage.removeItem(k)); },
    };
  }

  const ENGINE = { VERSION, BLOCKS, SLOTS, MIGRATIONS, rng, xpNext, attributes, newSave, doAction, offer, offerCost, hooks, season, sleep, welcome, addXp, available, parse, store, normalizeLook };
  if (typeof module !== 'undefined') module.exports = ENGINE;
  else root.ENGINE = ENGINE;
})(this);
