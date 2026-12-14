// Etapa 11: la guerra de Troya. Corre sola cada amanecer; puedes entrar (soldado, espía, proveedor) o quedarte fuera. Sin DOM.
(function (root) {
  const node = typeof module !== 'undefined';
  if (node) require('./regions.js');
  const DATA = node ? require('./data.js') : root.DATA;
  const E = node ? require('./engine.js') : root.ENGINE;
  const lazy = (file, name) => () => (node ? require(file) : root[name]);
  const hunting = lazy('./hunt.js', 'HUNT');
  const world = lazy('./world.js', 'WORLD');
  const people = lazy('./people.js', 'PEOPLE');
  const gods = lazy('./divine.js', 'DIVINE');
  const crew = lazy('./crew.js', 'CREW');

  const no = (text) => ({ ok: false, text });
  const yes = (text, extra) => ({ ok: true, text, ...extra });
  const NO_BLOCKS = no('No te quedan bloques hoy. Duerme para seguir.');
  const clamp = (n, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, n));
  const W = () => DATA.war;
  // Quien sirve al bando que pierde le debe a su ciudad.
  const OWED = { aqueos: 'argos', troyanos: 'atenas' };

  const state = () => ({
    side: null, role: null, over: null, balance: 0, seen: 0, intel: 0,
    aq: { ...DATA.war.start0 }, tr: { ...DATA.war.start0 },
    fame: { aqueos: 0, troyanos: 0 }, deeds: { fights: 0, spied: 0, supplied: 0 },
    legacy: null,
  });

  const phase = (save) => (save.troy.over ? 5 : W().acts.filter((d) => save.worldDay >= d).length);
  const active = (save) => save.worldDay >= W().start && !save.troy.over;
  const side = (save) => save.troy.side || 'fuera';
  const power = (s) => Math.round((s.morale + s.supplies + s.fleet) / 3);
  const mine = (save) => (save.troy.side === 'aqueos' ? save.troy.aq : save.troy.tr);
  const theirs = (save) => (save.troy.side === 'aqueos' ? save.troy.tr : save.troy.aq);
  const here = (save) => save.currentCityId === 'troya';

  // Empuja el frente a favor de tu bando (n negativo: en su contra).
  function push(save, n) {
    const w = save.troy;
    if (!w.side || w.over) return;
    w.balance = clamp(w.balance + (w.side === 'aqueos' ? n : -n), -100, 100);
  }

  function join(save, who) {
    const w = save.troy;
    if (w.over) return no('La guerra ya terminó.');
    if (who && !DATA.war.sides[who]) return no('Ese bando no existe.');
    if (who === w.side) return no('Ya estás con ellos.');
    if (w.side && who) {
      // Cambiar de bando a mitad de guerra se paga.
      save.divine.hubris += 2;
      w.fame[w.side] = Math.max(0, w.fame[w.side] - 3);
      save.chronicle.push(`Día ${save.worldDay}. Cambia de bando en Troya.`);
    }
    w.side = who || null;
    w.role = who ? 'soldado' : 'fuera';
    return yes(who ? `Te pones al lado de los ${DATA.war.sides[who].toLowerCase()}.` : 'Te quedas fuera: vendes a quien pague.');
  }

  function setRole(save, role) {
    const w = save.troy;
    if (!DATA.war.roles[role]) return no('Ese oficio no existe.');
    if (w.over) return no('La guerra ya terminó.');
    if (role !== 'fuera' && !w.side) return no('Primero elige bando.');
    if (role === 'fuera') { w.side = null; w.role = 'fuera'; return yes('Te quedas fuera.'); }
    w.role = role;
    return yes(`Ahora eres ${DATA.war.roles[role][0].toLowerCase()}.`);
  }

  function check(save, role) {
    if (!here(save)) return no('Eso se hace en Troya.');
    if (!active(save)) return no(save.troy.over ? 'La guerra ya terminó.' : 'La guerra aún no ha llegado.');
    if (save.hero.level < DATA.war.min) return no(`Pide nivel ${DATA.war.min}.`);
    if (save.troy.role !== role) return no(role === 'soldado' ? 'Eso es de soldados.' : role === 'espia' ? 'Eso es de espías.' : 'Eso es de proveedores.');
    if (save.actionBlocksLeft < 1) return NO_BLOCKS;
    return null;
  }

  // Pelea de línea: dos de los suyos. El botín de Ares paga más.
  function fight(save) {
    const bad = check(save, 'soldado');
    if (bad) return bad;
    save.actionBlocksLeft--;
    const foe = save.troy.side === 'aqueos' ? 'guerrero_troyano' : 'hoplita_aqueo';
    const sim = hunting().simulate(save, [foe, foe], E.rng(`${save.seed}|pelea|${save.fights++}`));
    save.hero.wounds = sim.maxHp - Math.max(1, sim.hp);
    const mult = gods().has(save, 'ar_botin') ? 1.25 : 1;
    const gold = sim.win ? Math.round(60 * mult) : 0;
    const out = { ok: true, mode: 'guerra', ...sim, loot: [], gold, xp: sim.win ? 90 : 0, titles: [], levelUp: 0, lost: 0 };
    if (sim.win) {
      push(save, 8);
      theirs(save).morale = clamp(theirs(save).morale - 3);
      save.hero.gold += gold;
      save.troy.deeds.fights++;
      save.troy.fame[save.troy.side]++;
      gods().deed(save, 'guerra');
      out.note = 'La línea aguanta un día más.';
    } else {
      push(save, -3);
      out.note = 'Vuelves arrastrando el escudo.';
    }
    out.levelUp = E.addXp(save, out.xp) ? save.hero.level : 0;
    crew().opinion(save, 'luchar');
    return out;
  }

  // Cruzar de noche: sabes cómo está el otro bando y le estropeas las provisiones.
  function spy(save) {
    const bad = check(save, 'espia');
    if (bad) return bad;
    save.actionBlocksLeft--;
    const r = E.rng(`${save.seed}|espia|${save.fights++}`);
    const odds = clamp(0.4 + save.hero.attributes.mente * 0.03 + save.hero.attributes.destreza * 0.02, 0, 0.9);
    if (r() >= odds) {
      const lost = Math.min(save.hero.gold, 40);
      save.hero.gold -= lost;
      push(save, -2);
      return yes(`Te ven en la tierra de nadie. Sales corriendo y dejas ${lost} dracmas.`);
    }
    save.troy.intel = save.worldDay;
    const foe = theirs(save);
    foe.supplies = clamp(foe.supplies - 12);
    foe.morale = clamp(foe.morale - 4);
    push(save, 5);
    save.hero.gold += 45;
    save.troy.deeds.spied++;
    save.troy.fame[save.troy.side]++;
    return yes(`Vuelves con noticias, 45 dracmas y media bodega enemiga menos: sus provisiones bajan a ${foe.supplies}.`);
  }

  // Llevar bronce o hierbas al bando: aguanta más sin ceder.
  function supply(save) {
    const bad = check(save, 'proveedor');
    if (bad) return bad;
    const mat = save.materials.bronce >= 2 ? 'bronce' : 'hierba';
    if (save.materials[mat] < 2) return no('Necesitas 2 de bronce o 2 hierbas.');
    save.actionBlocksLeft--;
    save.materials[mat] -= 2;
    const s = mine(save);
    s.supplies = clamp(s.supplies + 12);
    s.morale = clamp(s.morale + 2);
    push(save, 3);
    save.hero.gold += 30;
    save.troy.deeds.supplied++;
    save.troy.fame[save.troy.side]++;
    return yes(`Entregas suministros: sus provisiones suben a ${s.supplies}. +30 dracmas.`);
  }

  // Lo llama la saga (efecto war: { side }) y el efecto push.
  function apply(save, fx) {
    if ('side' in fx) join(save, fx.side);
  }

  function news(save, text) {
    world().tell(save, 'troya', text);
    people().letter(save, 'Heraldo', text);
  }

  function resolve(save) {
    const w = save.troy;
    w.over = w.balance >= 0 ? 'caida' : 'tregua';
    const lose = w.over === 'caida' ? 'troyanos' : 'aqueos';
    const legacy = { outcome: w.over, side: w.side, orphans: 0, debt: 0 };
    if (w.side) {
      legacy.orphans = Math.min(3, Math.ceil(w.deeds.fights / 4));
      if (w.side === lose) {
        legacy.debt = DATA.war.debt[w.over];
        const city = OWED[w.side];
        save.realm.bounty[city] = (save.realm.bounty[city] || 0) + legacy.debt;
      }
      if (w.deeds.fights >= 5) gods().feat(save, 'ares');
    }
    if (w.over === 'caida') save.realm.occupied.troya = 99999;
    w.legacy = legacy;
    news(save, DATA.war.outcome[w.over]);
    save.chronicle.push(`Día ${save.worldDay}. ${DATA.war.outcome[w.over]}`);
    return legacy;
  }

  // Cada amanecer.
  function tick(save) {
    const w = save.troy;
    if (w.over) return;
    const ph = phase(save);
    while (w.seen < ph) news(save, DATA.war.news[w.seen++]);
    if (!active(save)) return;
    const r = E.rng(`${save.seed}|troya|${save.worldDay}`);
    for (const s of [w.aq, w.tr]) {
      s.supplies = clamp(s.supplies + Math.floor(r() * 3) - 1 - (s.fleet < 30 ? 1 : 0));
      s.morale = clamp(s.morale + (s.supplies < 25 ? -2 : s.supplies > 60 ? 1 : 0) + Math.floor(r() * 3) - 1);
      s.fleet = clamp(s.fleet + (r() < 0.1 ? -3 : r() < 0.2 ? 2 : 0));
    }
    w.balance = clamp(w.balance + Math.round((power(w.aq) - power(w.tr)) / 15) + Math.floor(r() * 7) - 3, -100, 100);
    if (save.worldDay >= W().end || Math.abs(w.balance) >= 100) resolve(save);
  }

  // Al heredar: lo que la guerra dejó en la era siguiente (ciudad caída, huérfanos, deudas).
  function inherit(save, next) {
    const w = save.troy;
    next.troy = { ...state(), ...JSON.parse(JSON.stringify(w)), side: w.over ? null : w.side, role: w.over ? null : w.role, deeds: w.over ? { fights: 0, spied: 0, supplied: 0 } : w.deeds };
    const l = next.troy.legacy;
    if (!w.over || !l) return;
    if (l.outcome === 'caida') next.realm.occupied.troya = 99999;
    if (l.applied) return;
    l.applied = true;
    if (l.debt) {
      const city = OWED[l.side];
      next.realm.bounty[city] = Math.max(next.realm.bounty[city] || 0, Math.round(l.debt / 2));
    }
    // Quien tú dejaste huérfano crece en tu casa.
    const taken = next.myth.children.map((c) => c.name);
    for (const name of DATA.orphanNames.slice(0, l.orphans)) if (next.myth.children.length < 3 && !taken.includes(name)) next.myth.children.push({ name, born: save.worldDay });
  }

  const TROY = { state, phase, active, side, power, push, join, setRole, fight, spy, supply, apply, tick, resolve, inherit, here };
  if (node) module.exports = TROY;
  else root.TROY = TROY;
})(this);
