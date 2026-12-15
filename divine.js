// Etapa 4: favor, bendiciones, celos, hibris, visitas y oráculo. Sin DOM.
(function (root) {
  const node = typeof module !== 'undefined';
  if (node) require('./data4.js');
  const DATA = node ? require('./data.js') : root.DATA;
  const E = node ? require('./engine.js') : root.ENGINE;
  const lazy = (file, name) => () => (node ? require(file) : root[name]);
  const people = lazy('./people.js', 'PEOPLE');
  const hunting = lazy('./hunt.js', 'HUNT');
  const world = lazy('./world.js', 'WORLD');

  const no = (text) => ({ ok: false, text });
  const yes = (text, extra) => ({ ok: true, text, ...extra });
  const NO_BLOCKS = no('No te quedan bloques hoy. Duerme para seguir.');
  const price = (save, n) => Math.round(n * DATA.price[save.config.dificultad]);
  const name = (god) => (DATA.gods[god] || DATA.pantheon[god])[0];

  const state = () => ({
    boons: [], offer: null, hubris: 0, wrath: null, event: null, reveal: null, ceremony: null, champions: [], feats: [],
    power: null, invoked: false, clues: [], visitDay: 0, lastVisit: null,
  });

  const rankIndex = (save, god) => {
    const f = save.gods[god].favour;
    const i = DATA.ranks.filter(([, , need]) => f >= need).length - 1;
    return i === 3 && !save.divine.feats.includes(god) ? 2 : i;
  };

  const letter = (save, from, text) => people().letter(save, from, text);

  // Sube el rango y dispara sus consecuencias una sola vez.
  function refresh(save, god) {
    const d = save.divine;
    const before = DATA.ranks.findIndex((r) => r[0] === save.gods[god].rank);
    const now = rankIndex(save, god);
    save.gods[god].rank = DATA.ranks[now][0];
    if (now > before) {
      if (d.wrath === god) d.wrath = null;
      letter(save, name(god), `Ahora eres ${DATA.ranks[now][1].toLowerCase()}. Te espera un don.`);
      const rival = DATA.rivalGod[god];
      // Los celos pesan más que un forastero en la puerta.
      if (!d.event || d.event.type === 'disfraz') d.event = { type: 'celos', god: rival, cause: god };
      if (now === 3 && !d.champions.includes(god)) {
        d.champions.push(god);
        d.ceremony = { god, kind: 'campeon' };
        d.power = god;
        save.hero.kleos += 5;
        save.hero.titles.push(DATA.champion[god][0]);
        save.chronicle.push(`Día ${save.worldDay}. ${name(god)} le nombra campeón.`);
      }
    }
    for (const [id, [a, b, label]] of Object.entries(DATA.duos)) {
      const key = `duo_${id}`;
      if (!d.boons.includes(key) && rankIndex(save, a) >= 2 && rankIndex(save, b) >= 2) {
        d.boons.push(key);
        letter(save, `${name(a)} y ${name(b)}`, `Don dúo: ${label}. ${DATA.duos[id][3]}`);
      }
    }
  }

  // Único camino para mover el favor. act: cuenta para la garantía de atención.
  function favour(save, god, n, act = true) {
    const g = save.gods[god];
    const before = g.rank;
    g.favour = Math.max(0, g.favour + n);
    refresh(save, god);
    if (!act || n <= 0) return;
    if (g.rank !== before) g.attention = 0;
    else if (++g.attention >= DATA.attention) {
      g.attention = 0;
      g.favour += 50;
      letter(save, name(god), `Señal clara: ${DATA.signs[god][0]} (+50 de favor)`);
      refresh(save, god);
    }
  }

  const DOMAIN = { mar: ['poseidon', 25], costa: ['poseidon', 4], bosque: ['artemisa', 6], ruinas: ['artemisa', 6], compartir: ['afrodita', 6], palabra: ['afrodita', 15], duelo: ['atenea', 10], viaje: ['hermes', 6], guerra: ['ares', 8], juicio: ['zeus', 12], casa: ['hera', 10], cosecha: ['demeter', 4], forja: ['hefesto', 8], hogar: ['hestia', 15] };
  function deed(save, kind) {
    if (DOMAIN[kind]) favour(save, ...DOMAIN[kind]);
    if (kind === 'mar' || kind === 'costa-recolecta') clue(save, kind === 'mar' ? 'mar' : 'costa');
  }

  function feat(save, god) {
    if (save.divine.feats.includes(god)) return;
    save.divine.feats.push(god);
    refresh(save, god);
  }

  // Una bendición activa necesita que el dios siga mirándote.
  const has = (save, id) => {
    const d = save.divine;
    if (!d.boons.includes(id)) return false;
    const gods = id.startsWith('duo_') ? DATA.duos[id.slice(4)].slice(0, 2) : [DATA.boons[id][0]];
    return gods.every((g) => save.gods[g].favour >= 100);
  };
  const owned = (save, god) => save.divine.boons.filter((id) => DATA.boons[id]?.[0] === god).length;
  const owed = (save) => Object.keys(DATA.gods).find((g) => rankIndex(save, g) > owned(save, g)) || null;

  // Sorteo 1 de 3, guardado para que recargar no lo cambie.
  function boonOffer(save) {
    const d = save.divine;
    if (d.offer) return d.offer;
    const god = owed(save);
    if (!god) return null;
    const pool = Object.keys(DATA.boons).filter((id) => DATA.boons[id][0] === god && !d.boons.includes(id));
    const r = E.rng(`${save.seed}|don|${god}|${owned(save, god)}`);
    const options = [];
    while (options.length < 3 && pool.length) options.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
    d.offer = { god, options };
    return d.offer;
  }

  function takeBoon(save, id) {
    const o = save.divine.offer;
    if (!o || !o.options.includes(id)) return no('Ese don ya no está.');
    save.divine.boons.push(id);
    save.divine.offer = null;
    return yes(`${name(o.god)} te concede: ${DATA.boons[id][1]}.`);
  }

  // ---- ofrendas y patrón ----

  const bigCost = (save) => Math.max(price(save, 30), Math.round(save.hero.gold * 0.2));
  // Gran ofrenda: cuesta según tu riqueza, una al día por dios.
  function bigOffering(save, god) {
    if (save.curse) return no('Llevas miasma: purifícate antes de ofrecer.');
    if (save.gods[god].offeredToday >= 1) return no('Hoy ya le has ofrecido. Mañana valdrá más.');
    if (save.actionBlocksLeft < 1) return NO_BLOCKS;
    const cost = bigCost(save);
    if (save.hero.gold < cost) return no(`Necesitas ${cost} dracmas.`);
    save.actionBlocksLeft--;
    save.hero.gold -= cost;
    save.gods[god].offeredToday++;
    favour(save, god, 40);
    lazy('./crew.js', 'CREW')().opinion(save, 'ofrenda');
    return yes(`Ofreces ${cost} dracmas. +40 de favor.`);
  }

  function consecrate(save, god) {
    if (save.patron === god) return no('Ya es tu patrón.');
    if (save.gods[god].favour < 100) return no('Primero tienes que ser devoto.');
    const old = save.patron;
    save.patron = god;
    if (old !== 'ninguno') {
      favour(save, old, -Math.ceil(save.gods[old].favour / 2), false);
      save.chronicle.push(`Día ${save.worldDay}. Deja a ${name(old)} por ${name(god)}.`);
    }
    return yes(old === 'ninguno' ? `Te consagras a ${name(god)}.` : `Cambias de patrón. ${name(old)} te retira la mitad de su favor.`);
  }

  // ---- celos y forasteros ----

  function resolve(save, choice) {
    const d = save.divine;
    const ev = d.event;
    if (!ev) return no('No hay nada pendiente.');
    if (ev.type === 'celos') {
      if (choice === 'aplacar') {
        const cost = price(save, 30);
        if (save.hero.gold < cost) return no(`Necesitas ${cost} dracmas.`);
        save.hero.gold -= cost;
        d.event = null;
        return yes(`${name(ev.god)} acepta la ofrenda, por ahora.`);
      }
      if (choice === 'desafiar') {
        d.event = null;
        d.hubris += 2;
        d.wrath = ev.god;
        save.hero.kleos += 2;
        return yes(`Se comenta en toda la ciudad: +2 kleos. ${name(ev.god)} te echa las bestias encima.`);
      }
      if (choice === 'cambiar' && DATA.gods[ev.god]) {
        d.event = null;
        save.patron = ev.god;
        favour(save, ev.cause, -60, false);
        favour(save, ev.god, 120, false);
        d.event = null;
        return yes(`Te pasas a ${name(ev.god)}: +120 de favor. ${name(ev.cause)} pierde 60.`);
      }
    } else {
      const cost = price(save, 10);
      if (choice === 'acoger') {
        if (save.hero.gold < cost) return no(`Necesitas ${cost} dracmas.`);
        save.hero.gold -= cost;
      }
      if (!['acoger', 'ignorar', 'rechazar'].includes(choice)) return no('No puedes hacer eso.');
      d.reveal = { god: ev.god, how: choice };
      d.event = null;
      return yes(choice === 'acoger' ? 'Comparte tu pan sin dar su nombre. Al irse, las brasas arden blancas: no era de aquí. Duerme y sabrás quién fue.' : 'Se aleja sin decir nada. Quizá mañana sepas a quién dejaste en la puerta.');
    }
    return no('No puedes hacer eso.');
  }

  // ---- visita y ceremonia ----

  function endCeremony(save, choice) {
    const d = save.divine;
    const c = d.ceremony;
    if (!c) return no('No hay ninguna visita.');
    if (c.kind === 'campeon') {
      d.ceremony = null;
      return yes(`Recibes ${DATA.powers[c.god].toLowerCase()}: un poder de un solo uso.`);
    }
    if (choice === 'trato') {
      d.ceremony = null;
      d.hubris += 2;
      favour(save, c.god, 150, false);
      return yes(`Pides más y se te da: +150 de favor. Los demás toman nota de tu ambición.`);
    }
    if (choice === 'don') {
      const pool = Object.keys(DATA.boons).filter((id) => DATA.boons[id][0] === c.god && !d.boons.includes(id));
      d.ceremony = null;
      if (!pool.length) {
        favour(save, c.god, 80, false);
        return yes('Ya tienes todos sus dones: +80 de favor.');
      }
      const id = pool[Math.floor(E.rng(`${save.seed}|visita|${save.worldDay}`)() * pool.length)];
      d.boons.push(id);
      return yes(`Te deja un don: ${DATA.boons[id][1]}. ${DATA.boons[id][2]}`);
    }
    if (choice === 'prueba') {
      d.ceremony = null;
      const sim = hunting().simulate(save, [DATA.trials[c.god]], E.rng(`${save.seed}|prueba|${save.fights++}`), { fresh: true });
      const out = { ok: true, mode: 'visita', ...sim, loot: [], gold: 0, xp: 0, titles: [], levelUp: 0, lost: 0 };
      if (sim.win) {
        out.xp = DATA.trials[c.god][4];
        save.hero.kleos += 5;
        favour(save, c.god, 100, false);
        out.levelUp = E.addXp(save, out.xp) ? save.hero.level : 0;
        out.note = `Superas la prueba de ${name(c.god)}: +5 kleos y +100 de favor.`;
      } else out.note = 'No superas la prueba. Volverá otro día.';
      return out;
    }
    return no('No puedes hacer eso.');
  }

  function invoke(save) {
    if (!save.divine.power) return no('No guardas ningún poder.');
    save.divine.invoked = true;
    save.hero.wounds = 0;
    return yes(`Invocas ${DATA.powers[save.divine.power].toLowerCase()}: tu próxima cacería empieza con los enemigos a media vida.`);
  }

  // ---- oráculo y dios oculto ----

  function clue(save, from) {
    const d = save.divine;
    if (d.clues.includes(from) || d.clues.length >= DATA.hidden.clues) return;
    d.clues.push(from);
    letter(save, 'Pista', `${DATA.hidden.hints[from]} (${d.clues.length} de ${DATA.hidden.clues})`);
    if (d.clues.length === DATA.hidden.clues) {
      letter(save, DATA.hidden.name, DATA.hidden.boon);
      save.chronicle.push(`Día ${save.worldDay}. Descubre el altar de ${DATA.hidden.name}.`);
    }
  }
  const hiddenFound = (save) => save.divine.clues.length >= DATA.hidden.clues;

  const oracleOpen = (save) => save.currentCityId === 'corinto' && save.worldDay % 3 === 0;
  // Respuestas verdaderas sacadas del estado del mundo.
  function oracle(save) {
    if (!oracleOpen(save)) return no('El oráculo menor habla en Corinto uno de cada tres días.');
    if (save.actionBlocksLeft < 1) return NO_BLOCKS;
    const cost = price(save, 25);
    if (save.hero.gold < cost) return no(`La consulta cuesta ${cost} dracmas.`);
    save.actionBlocksLeft--;
    save.hero.gold -= cost;
    const fest = world().nextFestival(save.worldDay);
    const rivals = Object.keys(DATA.rivals);
    const r = E.rng(`${save.seed}|oraculo|${save.worldDay}`);
    const rv = rivals[Math.floor(r() * rivals.length)];
    const missing = Object.keys(DATA.gods).find((g) => save.gods[g].favour >= 300 && !save.divine.feats.includes(g));
    const answers = [
      missing ? `«Quien quiera ser campeón, que antes ${DATA.champion[missing][1]}.»` : null,
      `«${fest.name} llegará cuando el sol salga ${fest.in} veces.»`,
      `«Mira hacia ${DATA.cities[save.rivals[rv].city].name}: allí afila ${DATA.rivals[rv][0]}.»`,
      `«La cerda deja ${save.zones.bosque.trail} de cinco huellas; la lamia, ${save.zones.ruinas.trail}.»`,
    ].filter(Boolean);
    clue(save, 'oraculo');
    return yes(answers[Math.floor(r() * answers.length)]);
  }

  // ---- cada amanecer ----

  function tick(save) {
    const d = save.divine;
    const r = E.rng(`${save.seed}|dioses|${save.worldDay}`);
    const gods = Object.keys(DATA.gods);
    if (d.reveal) {
      const { god, how } = d.reveal;
      const text = DATA.disguises[god][1];
      if (how === 'acoger') {
        save.hero.kleos += 1;
        favour(save, god, 60);
        letter(save, name(god), `${text} Lo acogiste: +60 de favor y +1 kleos.`);
      } else if (how === 'rechazar') {
        favour(save, god, -40, false);
        letter(save, name(god), `${text} Lo echaste: −40 de favor.`);
      } else letter(save, name(god), `${text} Ni lo miraste.`);
      d.reveal = null;
    }
    const top = gods.reduce((a, b) => (save.gods[b].favour > save.gods[a].favour ? b : a));
    if (save.gods[top].favour > 0 && r() < 0.35) letter(save, 'Presagio', DATA.signs[top][Math.floor(r() * 3)]);
    if (!d.event && save.worldDay % 5 === 0) d.event = { type: 'disfraz', god: gods[Math.floor(r() * gods.length)] };
    if (d.hubris >= 5 && !save.curse) {
      save.curse = 'nemesis';
      for (const g of gods) favour(save, g, -50, false);
      letter(save, 'Némesis', 'Has ido demasiado lejos. Los dioses apartan la mirada hasta que te purifiques.');
    }
    // Visita: favor, fama y diez días desde la última. Nunca el mismo dios dos veces seguidas.
    const guest = gods.filter((g) => save.gods[g].favour >= 300 && g !== d.lastVisit);
    if (!d.ceremony && !save.curse && save.hero.kleos >= 5 && guest.length && save.worldDay - d.visitDay >= 10) {
      const god = guest[Math.floor(r() * guest.length)];
      d.ceremony = { god, kind: 'visita' };
      d.visitDay = save.worldDay;
      d.lastVisit = god;
    }
  }

  const DIVINE = { state, rankIndex, refresh, favour, deed, feat, has, owed, boonOffer, takeBoon, bigCost, bigOffering, consecrate, resolve, endCeremony, invoke, oracle, oracleOpen, clue, hiddenFound, tick, price };
  if (node) module.exports = DIVINE;
  else root.DIVINE = DIVINE;
})(this);
