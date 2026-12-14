// Etapa 6, tanda B: panteón, secretos, misterios, casa, familia, monturas, minijuegos y eras. Sin DOM.
(function (root) {
  const node = typeof module !== 'undefined';
  if (node) require('./data7.js');
  const DATA = node ? require('./data.js') : root.DATA;
  const E = node ? require('./engine.js') : root.ENGINE;
  const lazy = (file, name) => () => (node ? require(file) : root[name]);
  const hunting = lazy('./hunt.js', 'HUNT');
  const deity = lazy('./divine.js', 'DIVINE');
  const people = lazy('./people.js', 'PEOPLE');

  const no = (text) => ({ ok: false, text });
  const yes = (text, extra) => ({ ok: true, text, ...extra });
  const NO_BLOCKS = no('No te quedan bloques hoy. Duerme para seguir.');
  const price = (save, n) => Math.round(n * DATA.price[save.config.dificultad]);
  const note = (save, from, text) => people().letter(save, from, text);
  const rng = (save, tag) => E.rng(`${save.seed}|${tag}|${save.fights++}`);

  const state = () => ({
    bless: {}, secrets: { hecate: [], asopo: [] }, mysteries: false, house: 0, spouse: null, children: [],
    mount: null, era: 1, claimed: [], tabas: { day: 0, n: 0 }, hadesUsed: 0, ascended: 0,
  });

  const has = (save, god) => (save.myth.bless[god] || 0) >= DATA.verbCost.times || Boolean(DATA.verbBoon[god] && deity().has(save, DATA.verbBoon[god]));
  const found = (save, id) => save.myth.secrets[id].length >= 3;

  function clue(save, id, from) {
    const list = save.myth.secrets[id];
    const secret = DATA.secrets[id];
    if (list.includes(from) || !secret.hints[from]) return;
    list.push(from);
    note(save, 'Pista', `${secret.hints[from]} (${list.length} de 3)`);
    if (list.length === 3) {
      note(save, secret.name, secret.boon);
      save.chronicle.push(`Día ${save.worldDay}. Descubre a ${secret.name}.`);
    }
  }

  function honor(save, god) {
    if (!DATA.verbs[god] || !DATA.pantheon[god]) return no('Ese dios no recibe ofrendas aquí.');
    if (has(save, god)) return no('Ya tienes su don.');
    const cost = price(save, DATA.verbCost.gold);
    if (save.actionBlocksLeft < 1) return NO_BLOCKS;
    if (save.hero.gold < cost) return no(`Necesitas ${cost} dracmas.`);
    save.actionBlocksLeft--;
    save.hero.gold -= cost;
    save.myth.bless[god] = (save.myth.bless[god] || 0) + 1;
    lazy('./crew.js', 'CREW')().opinion(save, 'ofrenda');
    const name = DATA.pantheon[god][0];
    return yes(has(save, god) ? `${name} te concede su don. ${DATA.verbs[god]}` : `${name} recibe la ofrenda (${save.myth.bless[god]} de ${DATA.verbCost.times}).`);
  }

  // Hades: una vez por era la muerte se echa atrás.
  function cheatDeath(save) {
    if (!has(save, 'hades') || save.myth.hadesUsed === save.myth.era) return false;
    save.myth.hadesUsed = save.myth.era;
    note(save, 'Hades', 'Todavía no. Me debes una.');
    return true;
  }

  // ---- misterios ----

  const mysteriesOpen = (save) => save.currentCityId === 'atenas' && save.worldDay % DATA.mysteries.every < DATA.mysteries.open;

  function initiate(save) {
    if (!mysteriesOpen(save)) return no('Los misterios se celebran en Atenas, tres días de cada quince.');
    if (save.myth.mysteries) return no('Ya eres iniciado.');
    if (save.realm.bounty.atenas) return no('No se inicia a quien tiene cuentas con la ciudad.');
    if (save.actionBlocksLeft < 2) return NO_BLOCKS;
    const cost = price(save, DATA.mysteries.gold);
    if (save.hero.gold < cost) return no(`Necesitas ${cost} dracmas.`);
    save.actionBlocksLeft -= 2;
    save.hero.gold -= cost;
    save.myth.mysteries = true;
    clue(save, 'hecate', 'misterios');
    save.chronicle.push(`Día ${save.worldDay}. Se inicia en los misterios.`);
    return yes('Lo que ves no se cuenta. Quien te suceda recibirá una chispa más, y bajar al Inframundo te cuesta la mitad.');
  }

  const toll = (save, zone) => {
    const base = DATA.zones[zone].toll || 0;
    if (!base || found(save, 'hecate')) return 0;
    return price(save, save.myth.mysteries ? base / 2 : base);
  };

  // ---- casa, familia y monturas ----

  function upgradeHouse(save) {
    const next = DATA.house[save.myth.house + 1];
    if (!next) return no('Tu casa ya está completa.');
    const cost = price(save, next[1]);
    if (save.hero.gold < cost) return no(`Necesitas ${cost} dracmas.`);
    save.hero.gold -= cost;
    save.myth.house++;
    deity().deed(save, 'casa');
    if (!DATA.house[save.myth.house + 1]) deity().feat(save, 'hera');
    save.chronicle.push(`Día ${save.worldDay}. Levanta: ${next[0]}.`);
    return yes(`${next[0]}: rinde ${next[2]} dracmas cada amanecer.`);
  }

  // Quienes ya te quieren del todo y pueden casarse.
  const suitors = (save) => Object.keys(DATA.people).filter((id) => (save.relationships[id]?.score || 0) >= DATA.bondSteps.at(-1));

  function wed(save, id) {
    if (save.myth.spouse) return no('Ya has celebrado tus bodas.');
    if (!suitors(save).includes(id)) return no('Ese vínculo aún no llega tan lejos.');
    if (!save.myth.house) return no('Primero levanta un altar familiar.');
    const cost = price(save, DATA.wedding);
    if (save.hero.gold < cost) return no(`La boda cuesta ${cost} dracmas.`);
    save.hero.gold -= cost;
    save.myth.spouse = { id, day: save.worldDay };
    save.chronicle.push(`Día ${save.worldDay}. Se casa con ${DATA.people[id].name}.`);
    return yes(`Las antorchas van hasta tu puerta. ${DATA.people[id].name} es de tu casa.`);
  }

  function buyMount(save, id) {
    const m = DATA.mounts[id];
    if (!m) return no('No existe esa montura.');
    if (save.myth.mount === id) return no('Ya la tienes.');
    if (id === 'pegaso' && save.myth.era < 2) return no('Pegaso no se deja montar hasta la segunda era.');
    const cost = price(save, m[1]);
    if (save.hero.gold < cost) return no(`Necesitas ${cost} dracmas.`);
    save.hero.gold -= cost;
    save.myth.mount = id;
    return yes(`${m[0]} te sigue a casa.`);
  }

  const travelDays = (save, days) => (save.myth.mount === 'pegaso' ? 1 : save.myth.mount === 'caballo' ? Math.max(1, days - 1) : days);

  // ---- minijuegos ----

  const FACES = [1, 3, 4, 6];
  // Cuatro tabas: cuatro caras distintas es la jugada de Afrodita; desde 17 cobras el doble.
  function score(dice) {
    if (new Set(dice).size === 4) return 4;
    return dice.reduce((n, x) => n + x, 0) >= 17 ? 2 : 0;
  }

  function tabas(save, bet) {
    if (![10, 25].includes(bet)) return no('Apuesta 10 o 25.');
    const t = save.myth.tabas;
    if (t.day === save.worldDay && t.n >= 3) return no('La mesa ya se levanta por hoy.');
    if (save.hero.gold < bet) return no('No te llega.');
    Object.assign(t, { day: save.worldDay, n: (t.day === save.worldDay ? t.n : 0) + 1 });
    const r = rng(save, 'tabas');
    const dice = [0, 1, 2, 3].map(() => FACES[Math.floor(r() * 4)]);
    const mult = score(dice);
    const win = Math.round(bet * mult * (mult && has(save, 'dioniso') ? 1.25 : 1));
    save.hero.gold += win - bet;
    if (mult === 4) clue(save, 'asopo', 'tabas');
    return yes(`Tiras ${dice.join(', ')}. ${mult === 4 ? '¡Afrodita!' : mult ? 'Buena tirada.' : 'Mala.'} ${win ? `Cobras ${win}.` : `Pierdes ${bet}.`}`);
  }

  function fish(save) {
    if (save.actionBlocksLeft < 1) return NO_BLOCKS;
    save.actionBlocksLeft--;
    const r = rng(save, 'pesca');
    const roll = r();
    if (roll < 0.25) clue(save, 'asopo', 'pesca');
    if (roll < 0.5) {
      save.materials.hierba += 2;
      return yes('Sacas algas buenas: +2 hierbas.');
    }
    if (roll < 0.8) {
      const gold = 8 + Math.floor(r() * 12);
      save.hero.gold += gold;
      return yes(`Vendes la pesca: +${gold} dracmas.`);
    }
    if (roll < 0.95) {
      save.materials.colmillo += 1;
      return yes('En la red viene un diente de algo grande: +1 colmillo.');
    }
    return yes('La red vuelve vacía. La mar no debe nada.');
  }

  // ---- eras y apoteosis ----

  function ready(save) {
    const need = [
      [`Nivel ${DATA.apotheosis.level}`, save.hero.level >= DATA.apotheosis.level],
      ['Campeón de un dios', save.divine.champions.length > 0],
      ['Escila o Cerbero vencidos', ['escila', 'cerbero'].some((id) => save.bestiary[id]?.kills > 0)],
      [`${DATA.apotheosis.kleos} de kleos en tu linaje`, save.hero.kleos + save.dynasty.reduce((n, a) => n + a.kleos, 0) >= DATA.apotheosis.kleos],
    ];
    return { need, ok: need.every(([, v]) => v) };
  }

  // La apoteosis cierra la vida como una muerte, pero sin caída: se elige heredero igual.
  function ascend(save) {
    if (save.dead || save.duel) return no('Ahora no.');
    if (!ready(save).ok) return no('Aún no.');
    save.dive = null;
    save.myth.ascended++;
    save.dead = { day: save.worldDay, cause: 'entre los dioses', epithet: 'quien no murió', apotheosis: true };
    save.chronicle.push(`Día ${save.worldDay}. ${save.hero.name} asciende entre los dioses.`);
    return yes('El cielo se abre.');
  }

  // Lo que pasa a la vida siguiente.
  function inherit(save, rule) {
    const old = save.myth;
    const next = state();
    Object.assign(next, { era: old.era + 1, claimed: [...old.claimed], secrets: old.secrets, ascended: old.ascended });
    if (rule.items !== 'nada') {
      next.house = old.house;
      next.mount = old.mount;
      // Los dioses recuerdan el linaje: lo empezado queda a una ofrenda.
      for (const [god, n] of Object.entries(old.bless)) next.bless[god] = Math.min(n, DATA.verbCost.times - 1);
    }
    return next;
  }

  const DONE = {
    campeon: (s) => s.divine.champions.length > 0,
    dones: (s) => Object.keys(DATA.verbs).filter((g) => has(s, g)).length >= 3,
    ocultos: (s) => found(s, 'hecate') && found(s, 'asopo') && s.divine.clues.length >= DATA.hidden.clues,
    jefes: (s) => ['escila', 'cerbero'].every((id) => s.bestiary[id]?.kills > 0),
    casa: (s) => s.myth.house === DATA.house.length - 1,
    familia: (s) => s.myth.children.length > 0,
    bestia: (s) => s.realm.slain > 0,
    era: (s) => s.myth.era >= 2,
    apoteosis: (s) => s.myth.ascended > 0,
    sombras: (s) => Object.values(s.under.shades).filter((v) => v === 'soltado').length >= 3,
    titan: (s) => s.under.sealed.length > 0,
    olimpo: (s) => s.under.audience > 0,
  };
  const horizons = (save) => Object.entries(DATA.horizons).map(([id, [goal, title]]) => ({ id, goal, title, claimed: save.myth.claimed.includes(id), done: DONE[id](save) }));

  function claimHorizon(save, id) {
    const h = horizons(save).find((x) => x.id === id);
    if (!h || h.claimed || !h.done) return no('Esa meta aún no está cumplida.');
    save.myth.claimed.push(id);
    save.hero.kleos += 5;
    if (!save.hero.titles.includes(h.title)) save.hero.titles.push(h.title);
    return yes(`Título «${h.title}» y +5 de kleos.`);
  }

  // ---- cada amanecer ----

  function tick(save) {
    const m = save.myth;
    save.hero.gold += DATA.house[m.house][2] * (has(save, 'hera') ? 2 : 1) + (has(save, 'hestia') ? 10 : 0);
    if (m.spouse && m.children.length < 3 && save.worldDay - m.spouse.day >= 20 * (m.children.length + 1)) {
      const taken = m.children.map((c) => c.name);
      const pool = DATA.childNames.filter((n) => !taken.includes(n));
      const name = pool[Math.floor(E.rng(`${save.seed}|cuna|${save.worldDay}`)() * pool.length)];
      m.children.push({ name, born: save.worldDay });
      note(save, DATA.people[m.spouse.id].name, `Ha nacido ${name}.`);
      save.chronicle.push(`Día ${save.worldDay}. Nace ${name}.`);
    }
  }

  const MYTH = { state, has, found, clue, honor, cheatDeath, mysteriesOpen, initiate, toll, upgradeHouse, suitors, wed, buyMount, travelDays, score, tabas, fish, ready, ascend, inherit, horizons, claimHorizon, tick };
  if (node) module.exports = MYTH;
  else root.MYTH = MYTH;
})(this);
