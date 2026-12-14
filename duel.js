// Etapa 5: duelos paso a paso, muerte, sucesión y pista de kleos. Sin DOM.
(function (root) {
  const node = typeof module !== 'undefined';
  if (node) require('./data7.js');
  const DATA = node ? require('./data.js') : root.DATA;
  const crew = () => (node ? require('./crew.js') : root.CREW);
  const sagas = () => (node ? require('./sagas.js') : root.SAGAS);
  const myth = () => (node ? require('./myth.js') : root.MYTH);
  const war = () => (node ? require('./troy.js') : root.TROY);
  const E = node ? require('./engine.js') : root.ENGINE;
  const lazy = (file, name) => () => (node ? require(file) : root[name]);
  const hunting = lazy('./hunt.js', 'HUNT');
  const world = lazy('./world.js', 'WORLD');
  const people = lazy('./people.js', 'PEOPLE');
  const gods = lazy('./divine.js', 'DIVINE');

  const no = (text) => ({ ok: false, text });
  const NO_BLOCKS = no('No te quedan bloques hoy. Duerme para seguir.');
  const isRival = (id) => Object.hasOwn(DATA.rivals, id);

  // ---- duelo ----

  function spec(save, id) {
    const s = isRival(id) ? world().rivalSpec(save, id) : DATA.enemies[id];
    const heat = 1 + 0.1 * save.heat;
    const [hp, atk] = DATA.duelScale[id] || [1, 1];
    return { name: s[0], hp: Math.round(s[1] * hp * heat), atk: s[2] * atk * heat * (save.divine.wrath && !isRival(id) ? 1.15 : 1), def: s[3], xp: s[4], art: s[6] || DATA.rivals[id][5] };
  }

  function intent(save, d, r) {
    if (d.foeId === 'guardian' && d.turn === 0) return 'carga';
    const table = { golpe: 40, carga: 25, guardia: 20, respiro: d.foe < d.foeMax ? 15 : 0, ...(DATA.bossRules[d.foeId]?.[1] || {}) };
    let x = r() * Object.values(table).reduce((a, b) => a + b, 0);
    for (const [k, w] of Object.entries(table)) if ((x -= w) < 0) return k;
    return 'golpe';
  }

  const faithful = (save) => Object.values(save.gods).some((g) => g.favour >= 100);

  function setup(save, id, kind, zone, key) {
    const s = spec(save, id);
    const me = hunting().stats(save);
    let foe = s.hp;
    if (save.divine.invoked && kind !== 'rival') foe = Math.ceil(foe / 2);
    const d = {
      foeId: id, kind, zone, key, turn: 0, hp: kind === 'rival' ? me.maxHp : me.hp, foe, foeMax: s.hp,
      mood: (myth().has(save, 'atenea') ? 1 : 0) + (save.lessons.includes('calma') ? 1 : 0), used: [], faith: 0, cover: false, talked: false, ready: false, intent: 'golpe', log: [],
    };
    d.intent = intent(save, d, E.rng(`${save.seed}|postura|${key}|0`));
    return d;
  }

  // Qué se puede hacer ahora. Vale para la pantalla y para el ensayo de riesgo.
  function moves(save, d) {
    return ['golpe', 'carga', 'finta', 'guardia',
      d.mood >= 2 && 'tecnica', d.faith >= 3 && faithful(save) && 'don',
      save.materials.hierba > 0 && d.foeId !== 'lamia' && 'hierbas', !d.talked && 'hablar',
    ].filter(Boolean);
  }

  // Un intercambio. Solo cambia d (y devuelve si gastó una hierba).
  function step(save, d, move) {
    const me = hunting().stats(save);
    const s = spec(save, d.foeId);
    const r = E.rng(`${save.seed}|duelo|${d.key}|${d.turn}|${move}`);
    const path = save.hero.paths[0];
    const say = (text) => d.log.push(text);
    d.log = [];
    let taken = { golpe: 1, carga: 1.8, guardia: 0, respiro: 0 }[d.intent];
    let herb = false;
    const band = d.kind === 'rival' ? { guard: 1, dodge: 0 } : crew().combat(save);
    me.dodge += band.dodge;
    taken *= band.guard;
    const hit = (mult, pierce, label) => {
      const crit = r() < me.crit;
      const dmg = Math.max(1, Math.round(me.atk * (0.85 + r() * 0.3) * mult * (crit ? 1.8 : 1) - (pierce ? 0 : s.def)));
      d.foe -= dmg;
      say(`${label}${crit ? ' Crítico.' : ''} −${dmg}`);
    };
    const shut = d.intent === 'guardia';
    if (move === 'golpe') hit(shut ? 0.4 : 1, false, shut ? 'Tu golpe rebota en su guardia.' : 'Golpeas.');
    else if (move === 'carga') {
      hit(shut ? 0.5 : 1.7, false, 'Cargas.');
      taken *= 1.3;
    } else if (move === 'finta') {
      if (shut) hit(2, true, 'La finta abre su guardia.');
      else hit(0.5, false, 'Fintas al aire y apenas rozas.');
    } else if (move === 'guardia') {
      taken *= 0.25;
      d.mood++;
      say('Te cubres.');
      if (d.intent === 'carga') hit(1.2, false, 'Pasa de largo y contraatacas.');
    } else if (move === 'tecnica') {
      d.mood -= 2;
      hit(path === 'cazador' ? 2.6 : 2, path === 'explorador', `${DATA.techniques[path][0]}.`);
      if (['guerrero', 'explorador', 'artesano'].includes(path)) taken *= 0.5;
      if (path === 'sacerdote') d.hp = Math.min(me.maxHp, d.hp + Math.round(me.maxHp * 0.2));
      if (path === 'orador') taken = 0;
      if (people().fights(save)) d.ready = true;
    } else if (move === 'don') {
      d.faith = 0;
      hit(3, true, 'El favor divino te mueve el brazo.');
    } else if (move === 'hierbas') {
      herb = true;
      d.hp = Math.min(me.maxHp, d.hp + Math.round(me.maxHp * 0.4 * (1 - 0.1 * save.heat) * (save.lessons.includes('hierbas') ? 1.2 : 1)));
      say('Masticas las hierbas.');
    } else if (move === 'hablar') {
      d.talked = true;
      if (r() < Math.min(0.8, 0.25 + save.hero.attributes.carisma * 0.06)) {
        taken = 0;
        d.mood++;
        say('Tus palabras lo desconciertan.');
      } else say('No te escucha.');
    }
    if (d.intent === 'respiro' && d.foe > 0 && !['carga', 'tecnica', 'don'].includes(move)) {
      d.foe = Math.min(d.foeMax, d.foe + Math.round(d.foeMax * 0.08));
      say('Recupera aliento.');
    }
    if (d.foe > 0 && taken > 0) {
      if (d.cover) {
        d.cover = false;
        say('Tu gente desvía el golpe.');
      } else if (r() < me.dodge) say('Esquivas.');
      else {
        const dmg = Math.max(1, Math.round(s.atk * (0.85 + r() * 0.3) * taken - me.def));
        d.hp -= dmg;
        d.mood++;
        say(`Te alcanza. −${dmg}`);
      }
    }
    d.foe = Math.max(0, d.foe);
    d.hp = Math.max(0, d.hp);
    d.mood = Math.min(3, d.mood);
    d.faith = Math.min(3, d.faith + 1);
    d.turn++;
    if (d.turn >= 40 && d.foe > 0) d.hp = 0;
    d.intent = intent(save, d, E.rng(`${save.seed}|postura|${d.key}|${d.turn}`));
    return herb;
  }

  // Estimación honesta: cómo le iría a alguien que lee bien las posturas.
  function policy(save, d, herbs) {
    const me = hunting().stats(save);
    const can = moves(save, d);
    if (d.hp < me.maxHp * 0.35 && herbs > 0 && can.includes('hierbas')) return 'hierbas';
    if (d.intent === 'carga') return 'guardia';
    if (can.includes('don')) return 'don';
    if (can.includes('tecnica')) return 'tecnica';
    if (d.intent === 'guardia') return 'finta';
    if (d.intent === 'respiro') return 'carga';
    return 'golpe';
  }

  function odds(save, id, kind) {
    let wins = 0;
    for (let i = 0; i < 60; i++) {
      const d = setup(save, id, kind, null, `ensayo|${id}|${i}`);
      let herbs = save.materials.hierba;
      while (d.hp > 0 && d.foe > 0) if (step(save, d, policy(save, d, herbs))) herbs--;
      if (d.foe <= 0) wins++;
    }
    return wins / 60;
  }

  function start(save, id, kind, ref) {
    if (save.duel) return no('Ya estás en un duelo.');
    let zone = null;
    if (kind === 'jefe') {
      zone = Object.keys(DATA.zones).find((z) => DATA.zones[z].boss === id);
      if (!zone || (DATA.zones[zone].ship ? !save.realm.ship : DATA.zones[zone].city !== save.currentCityId)) return no('Ese monstruo está en otra parte.');
      if (save.zones[zone].trail < 5) return no('Aún no tienes rastro suficiente.');
      if (save.actionBlocksLeft < 1) return NO_BLOCKS;
      save.actionBlocksLeft--;
    } else if (kind === 'ruina') {
      if (id !== DATA.ruin.boss || save.dive?.floor !== 2) return no('El guardián está en el último piso.');
    } else if (kind === 'reto') {
      if (!ref) return no('No hay ningún reto.');
      if (save.actionBlocksLeft < 1) return NO_BLOCKS;
      save.actionBlocksLeft--;
    } else {
      if (kind !== 'rival' || !isRival(id) || save.rivals[id].city !== save.currentCityId) return no('Ese rival no está aquí.');
      if (save.arenaFights >= 3) return no('La arena cierra por hoy: tres combates.');
      if (save.actionBlocksLeft < 1) return NO_BLOCKS;
      save.actionBlocksLeft--;
      save.arenaFights++;
    }
    save.duel = setup(save, id, kind, zone, String(save.fights++));
    if (kind === 'reto') save.duel.ref = ref;
    // El poder invocado se gasta al empezar; la media vida ya está aplicada.
    if (save.divine.invoked && kind !== 'rival') { save.divine.invoked = false; save.divine.power = null; }
    return { ok: true, text: 'En guardia.' };
  }

  function move(save, what) {
    const d = save.duel;
    if (!d) return no('No hay duelo.');
    if (what === 'huir') return flee(save);
    if (DATA.switches[what]) return swap(save, what);
    if (!moves(save, d).includes(what)) return no('Ahora no puedes hacer eso.');
    d.used.push(what);
    if (step(save, d, what)) {
      save.materials.hierba--;
      world().notify(save, 'hierba');
    }
    if (d.foe <= 0) return win(save);
    if (d.hp <= 0) return lose(save);
    return { ok: true };
  }

  // Relevos que ofrece quien va contigo.
  const switches = (save) => crew().active(save).flatMap((id) => DATA.companions[id].switches.map((k) => [k, `${DATA.people[id].name}: ${DATA.switches[k]}`, id]));

  // Relevo tras la técnica: no gasta turno.
  function swap(save, what) {
    const d = save.duel;
    if (!d.ready) return no('Aún no es el momento del relevo.');
    const found = switches(save).find(([k]) => k === what);
    if (!found) return no('Nadie a tu lado sabe hacer eso.');
    const who = DATA.people[found[2]].name;
    d.ready = false;
    const me = hunting().stats(save);
    const hurt = (dmg, text) => {
      d.foe = Math.max(0, d.foe - dmg);
      d.log = [`${text} −${dmg}`];
    };
    if (what === 'ataque') hurt(Math.max(1, Math.round((3 + save.hero.level) * 2)), `${who} dispara.`);
    else if (what === 'cura') {
      d.hp = Math.min(me.maxHp, d.hp + Math.round(me.maxHp * 0.15));
      d.log = [`${who} te venda.`];
    } else if (what === 'cubrir') {
      d.cover = true;
      hurt(Math.max(1, Math.round(3 + save.hero.level)), `${who} se coloca delante y golpea con el escudo.`);
    } else {
      d.cover = true;
      d.mood = Math.min(3, d.mood + 2);
      d.log = [`${who} lo enreda con la voz. Recobras ánimo.`];
    }
    return d.foe <= 0 ? win(save) : { ok: true };
  }

  const wound = (save, hp) => { save.hero.wounds = Math.max(0, hunting().stats(save).maxHp - hp); };

  function end(save, text, lines) {
    const d = save.duel;
    save.duel = null;
    return { ok: true, over: true, foeId: d.foeId, kind: d.kind, text, lines: lines || d.log };
  }

  function win(save) {
    const d = save.duel;
    if (d.kind === 'rival') {
      const rv = save.rivals[d.foeId];
      const gold = 8 + 2 * rv.level;
      const xp = spec(save, d.foeId).xp;
      save.hero.gold += gold;
      save.merit += 3;
      rv.losses++;
      E.addXp(save, xp);
      world().notify(save, 'victoria', 'arena');
      return { ...end(save, 'Victoria'), gains: [`+${gold} dracmas`, `+${xp} XP`, '+3 de mérito'] };
    }
    wound(save, Math.max(1, d.hp));
    let reward;
    gods().deed(save, 'duelo');
    if (d.kind === 'reto') reward = sagas().won(save, d);
    else if (d.kind === 'jefe') reward = hunting().bossReward(save, d.zone);
    else reward = world().finishRuin(save);
    if (save.heat) save.hero.kleos += save.heat;
    return { ...end(save, 'Hazaña cumplida'), ...reward };
  }

  function lose(save) {
    const d = save.duel;
    if (d.kind === 'rival') {
      save.rivals[d.foeId].wins++;
      save.rivals[d.foeId].merit += 2;
      world().notify(save, 'derrota');
      return end(save, 'Pierdes a primera sangre, sin heridas.');
    }
    return { ...end(save, 'Caes'), ...fall(save, d) };
  }

  function flee(save) {
    const d = save.duel;
    save.hero.kleos = Math.max(0, save.hero.kleos - 1);
    if (d.kind === 'rival') {
      save.rivals[d.foeId].wins++;
      world().notify(save, 'derrota');
    } else {
      wound(save, Math.max(1, d.hp));
      if (d.kind === 'jefe') save.zones[d.zone].trail = 3;
    }
    return end(save, 'Te retiras. Se comentará: −1 kleos.', []);
  }

  // ---- caída y muerte ----

  function epithet(save) {
    const champion = save.divine.champions[0];
    if (champion) return `Campeón de ${DATA.gods[champion][0]}`;
    if (save.hero.kleos >= 40) return 'de fama grande';
    if (save.hero.kleos >= DATA.cult.kleos) return 'azote de bestias';
    return save.hero.level >= 8 ? 'de brazo firme' : 'de vida breve';
  }

  function fall(save, d) {
    const fate = save.config.muerte;
    const name = spec(save, d.foeId).name;
    if (d.kind === 'jefe') save.zones[d.zone].trail = 3;
    save.dive = null;
    world().notify(save, 'derrota');
    if (fate === 'legado' && myth().cheatDeath(save)) {
      wound(save, 1);
      return { died: false, note: 'Hades no te quiere todavía. Despiertas con un hilo de vida.' };
    }
    if (fate !== 'legado') {
      wound(save, 1);
      const lost = Math.round(save.hero.gold * (fate === 'suave' ? 0.3 : 0.15));
      save.hero.gold -= lost;
      if (fate === 'suave') save.scar = save.worldDay + 10;
      save.chronicle.push(`Día ${save.worldDay}. Cae ante ${name} y lo sacan con vida.`);
      return { died: false, note: fate === 'suave' ? `Te rescatan a un precio: ${lost} dracmas y una herida grave durante diez días.` : `Despiertas en casa. Pierdes ${lost} dracmas.` };
    }
    save.dead = { day: save.worldDay, cause: `a manos de ${name}`, epithet: epithet(save) };
    save.chronicle.push(`Día ${save.worldDay}. Muere ${save.hero.name}, ${save.dead.epithet}, ${save.dead.cause}.`);
    return { died: true, note: 'Aquí termina esta vida.' };
  }

  const heirs = (save) => Object.keys(DATA.heirs).filter((k) => k !== 'companero' || Object.keys(save.party).length);

  const defaultName = (save, kind) => (kind === 'companero' ? DATA.people[Object.keys(save.party)[0]]?.name || '' : (kind === 'hijo' && save.myth.children[0]?.name) || '');
  // Los iniciados dejan una chispa más.
  const sparkLimit = (save, kind) => DATA.heirs[kind][2].sparks + (save.myth.mysteries && DATA.heirs[kind][2].sparks ? 1 : 0);

  // Levanta al heredero sobre el mismo mundo. La partida anterior queda como copia al guardar.
  function succeed(save, kind, form, now) {
    if (!save.dead) return no('Nadie ha muerto.');
    if (!heirs(save).includes(kind)) return no('Ese heredero no es posible.');
    const rule = DATA.heirs[kind][2];
    const name = String(form.name || defaultName(save, kind)).trim();
    if (!name) return no('Escribe el nombre de quien te sucede.');
    if (!Object.hasOwn(DATA.paths, form.path) || !Object.hasOwn(DATA.figures, form.figure)) return no('Elige camino y figura.');
    const old = save.hero;
    const sparks = [...new Set(form.sparks || [])].filter((t) => old.traits.includes(t)).slice(0, sparkLimit(save, kind));
    const heat = [0, 1, 2, 3].includes(form.heat) ? form.heat : 0;
    const draft = {
      name, origin: old.origin, lineage: kind === 'nuevo' ? 'ciudadano' : old.lineage, path: form.path, patron: 'ninguno', figure: form.figure,
      field: old.emblem.field, charge: old.emblem.charge, motto: kind === 'nuevo' ? '' : old.emblem.motto, history: '',
      attrs: Object.fromEntries(Object.keys(DATA.attrs).map((k) => [k, 4])),
    };
    const next = E.newSave(save.config, draft, now);
    const h = next.hero;
    h.traits = sparks;
    h.gold += Math.round(old.gold * rule.gold);
    next.createdAt = save.createdAt;
    next.worldDay = save.worldDay + 30;
    next.heat = heat;
    next.claimed = save.claimed;
    next.dynasty = [...save.dynasty, {
      name: old.name, level: old.level, kleos: old.kleos, epithet: save.dead.epithet, day: save.dead.day, cause: save.dead.cause,
      cult: old.kleos >= DATA.cult.kleos, profaned: false, titles: old.titles,
    }];
    // El mundo sigue: lo visto y lo contado permanece.
    for (const k of ['bestiary', 'found', 'events', 'news', 'fights', 'sagas', 'labors']) next[k] = save[k];
    next.myth = myth().inherit(save, rule);
    next.realm = { ...save.realm, war: null, beast: null, auction: null, occupied: {}, bounty: rule.debts ? save.realm.bounty : {}, ship: rule.items === 'nada' ? null : save.realm.ship, guild: null };
    next.found = [...new Set([...save.found, ...next.found])];
    next.rivals = Object.fromEntries(Object.entries(save.rivals).map(([id, r]) => [id, { ...r, level: r.level + 2 }]));
    next.chronicle = [...save.chronicle, `Día ${next.worldDay}. ${name} recoge el relevo.`];
    if (rule.items !== 'nada') {
      const keep = save.inventory.filter((i) => rule.items === 'todo' || Object.values(old.equipment).includes(i.uid));
      const weapon = { ...next.inventory[0], uid: save.nextUid };
      next.inventory = [...keep, weapon];
      next.nextUid = save.nextUid + 1;
      h.equipment = { arma: weapon.uid, armadura: null, escudo: null, amuleto: null };
      next.materials = { ...save.materials };
      next.keepsakes = [...save.keepsakes];
      next.pet = save.pet;
    }
    next.sea = { ...save.sea, voyage: null, thread: false, maze: 0, stayed: [], log: [] };
    // La guerra y los viajes lejanos siguen; lo que la guerra dejó cae sobre quien hereda.
    next.far = { ...save.far, rites: [], shape: null, exp: null, event: null, welcomed: {}, prep: {} };
    war().inherit(save, next);
    // Lo de abajo sigue como lo dejaste, titán incluido.
    next.under = { ...save.under, audience: 0, aid: 0 };
    // Las recetas y lo debatido se heredan; la ley ganada acaba con quien la ganó.
    next.kitchen = { ...save.kitchen, meal: null, talk: null, court: 0 };
    // Quien hereda como compañero deja de ser compañía; el resto sigue a su lado.
    if (kind === 'companero') {
      next.party = Object.fromEntries(Object.entries(save.party).slice(1));
    
    }
    if (rule.bond) {
      for (const [id, b] of Object.entries(save.relationships)) {
        if (kind === 'companero' && id === Object.keys(save.party)[0]) continue;
        const score = Math.floor(b.score * rule.bond);
        next.relationships[id] = { ...b, score, seen: b.seen, talked: 0, shared: 0, gifts: 0, promise: null, reasons: [`Trato heredado de ${old.name}.`] };
      }
    }
    for (const [id, g] of Object.entries(save.gods)) {
      // Quien te tuvo por campeón protege a tu descendencia.
      const favour = Math.round(g.favour * rule.favour) + (kind === 'hijo' && save.divine.champions.includes(id) ? 150 : 0);
      const rank = DATA.ranks.filter(([, , need]) => favour >= need).slice(0, 3).at(-1)[0];
      next.gods[id] = { favour, rank, offeredToday: 0, attention: 0 };
    }
    next.divine.clues = [...save.divine.clues];
    if (rule.debts) {
      next.curse = save.curse;
      next.divine.wrath = save.divine.wrath;
      next.divine.hubris = Math.floor(save.divine.hubris / 2);
    }
    people().letter(next, 'Heraldo', `Los de ${old.name} te miran ahora a ti.`);
    return { ok: true, save: next };
  }

  // ---- linaje: cultos y pista de kleos ----

  function tick(save) {
    const cults = save.dynasty.filter((a) => a.cult);
    if (!cults.length) return;
    save.hero.gold += DATA.cult.income * cults.filter((a) => !a.profaned).length;
    const r = E.rng(`${save.seed}|tumba|${save.worldDay}`);
    const safe = cults.filter((a) => !a.profaned);
    if (safe.length && r() < 0.08) {
      const a = safe[Math.floor(r() * safe.length)];
      a.profaned = true;
      people().letter(save, 'Heraldo', `Han removido la tumba de ${a.name}. Su culto no rinde hasta que la cuides.`);
    }
  }

  function careTomb(save, i) {
    const a = save.dynasty[i];
    if (!a?.profaned) return no('Esa tumba no pide nada.');
    if (save.actionBlocksLeft < 1) return NO_BLOCKS;
    if (save.hero.gold < DATA.cult.care) return no(`Necesitas ${DATA.cult.care} dracmas.`);
    save.actionBlocksLeft--;
    save.hero.gold -= DATA.cult.care;
    a.profaned = false;
    return { ok: true, text: `Cuidas la tumba de ${a.name}.` };
  }

  const lineageKleos = (save) => save.hero.kleos + save.dynasty.reduce((n, a) => n + a.kleos, 0);

  function claim(save) {
    const step = DATA.track[save.claimed];
    if (!step || lineageKleos(save) < step[0]) return no('Aún no llegas al siguiente hito.');
    save.claimed++;
    const [, kind, what] = step;
    if (kind === 'titulo') {
      if (!save.hero.titles.includes(what)) save.hero.titles.push(what);
      return { ok: true, text: `Ganas el título «${what}».` };
    }
    const got = hunting().giveItem(save, what, E.rng(`${save.seed}|pista|${save.claimed}`));
    return { ok: true, text: `Recibes: ${DATA.items[got.id][0]}.` };
  }

  const DUEL = { switches, defaultName, sparkLimit, spec, moves, start, move, odds, fall, heirs, succeed, tick, careTomb, claim, lineageKleos };
  if (node) module.exports = DUEL;
  else root.DUEL = DUEL;
})(this);
