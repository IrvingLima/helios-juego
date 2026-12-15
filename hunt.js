// Etapa 1: combate, botín, draft, mercado y comisiones. Sin DOM.
(function (root) {
  const node = typeof module !== 'undefined';
  const DATA = node ? require('./data7.js') : root.DATA;
  const E = node ? require('./engine.js') : root.ENGINE;

  const RANK = Object.keys(DATA.rarities);
  const has = (save, t) => t === DATA.pathSkill[save.hero.paths[0]] || save.hero.traits.includes(t);
  const traits = (save) => [DATA.pathSkill[save.hero.paths[0]], ...save.hero.traits];
  const synergies = (save) => Object.entries(DATA.synergies).filter(([, s]) => has(save, s[1]) && has(save, s[2])).map(([id]) => id);
  const itemByUid = (save, uid) => save.inventory.find((i) => i.uid === uid);
  const equipped = (save) => Object.values(save.hero.equipment).map((uid) => uid && itemByUid(save, uid)).filter(Boolean);
  const hasSet = (save, id) => DATA.sets[id].items.every((i) => equipped(save).some((x) => x.id === i));

  // Cada mejora del taller suma a la cifra principal del objeto.
  function itemStats(inst) {
    const [, slot, , base] = DATA.items[inst.id];
    const s = { atk: 0, def: 0, hp: 0, crit: 0, dodge: 0, ...base };
    if (slot === 'arma') s.atk += 2 * inst.plus;
    else if (slot === 'amuleto') s.hp += 5 * inst.plus;
    else s.def += inst.plus;
    return s;
  }

  function stats(save) {
    const h = save.hero;
    const a = h.attributes;
    const s = {
      maxHp: 42 + 8 * (h.level - 1) + 3 * a.fuerza, atk: 5 + h.level + Math.max(a.fuerza, a.destreza), def: Math.floor(a.voluntad / 2),
      crit: 0.04 + a.destreza * 0.01, dodge: a.destreza * 0.01,
    };
    for (const i of equipped(save)) {
      const x = itemStats(i);
      s.maxHp += x.hp; s.atk += x.atk; s.def += x.def; s.crit += x.crit; s.dodge += x.dodge;
    }
    if (has(save, 'filo')) s.atk += 2;
    if (has(save, 'ligero')) s.dodge += 0.1;
    if (has(save, 'sangre')) s.crit += 0.15;
    if (has(save, 'bronce')) s.def += 3;
    if (has(save, 'aguante')) s.maxHp += 20;
    if (synergies(save).includes('obra')) s.atk += Math.floor(s.def / 2);
    if (people().has(save, 'peirene', 4)) s.maxHp += 15;
    if (save.curse) s.atk -= DATA.curse.atk;
    if (save.scar > save.worldDay) s.maxHp = Math.round(s.maxHp * 0.9);
    if (reign().perk(save, 'def')) s.def += 2;
    if (myth().has(save, 'zeus')) s.maxHp = Math.round(s.maxHp * 1.05);
    if (myth().has(save, 'ares')) s.atk += 2;
    if (boon(save, 'p_tridente')) s.atk += 3;
    if (boon(save, 'p_sal')) s.maxHp += 20;
    if (boon(save, 'r_piel')) s.def += 2;
    if (boon(save, 'r_tiro')) s.crit += 0.1;
    if (boon(save, 'r_paso')) s.dodge += 0.08;
    if (boon(save, 'a_encanto')) s.dodge += 0.1;
    if (boon(save, 'duo_presa')) { s.dodge += 0.1; s.crit += 0.1; }
    if (save.pet?.kind === 'mastin') s.atk += 3;
    for (const [k, v] of Object.entries(life().effect(save).stats || {})) s[k] += v;
    const numen = typeof module !== 'undefined' ? require('./minor.js') : root.MINOR;
    for (const [k, v] of Object.entries(numen.stats(save))) s[k] += v;
    const shape = far().shapeNow(save);
    if (shape) for (const [k, v] of Object.entries(shape.stats)) s[k] += v;
    for (const [id, bonus] of Object.entries(DATA.boonStats)) {
      if (boon(save, id)) for (const [k, v] of Object.entries(bonus)) s[k] += v;
    }
    for (const [id, set] of Object.entries(DATA.sets)) {
      if (set.bonus && hasSet(save, id)) for (const [k, v] of Object.entries(set.bonus)) s[k] += v;
    }
    s.hp = Math.max(1, s.maxHp - h.wounds);
    return s;
  }

  const world = () => (node ? require('./world.js') : root.WORLD);
  const people = () => (node ? require('./people.js') : root.PEOPLE);
  const gods = () => (node ? require('./divine.js') : root.DIVINE);
  const myth = () => (node ? require('./myth.js') : root.MYTH);
  const crew = () => (node ? require('./crew.js') : root.CREW);
  const life = () => (node ? require('./life.js') : root.LIFE);
  const far = () => (node ? require('./far.js') : root.FAR);
  const reign = () => (node ? require('./realm.js') : root.REALM);
  const boon = (save, id) => gods().has(save, id);

  // Pelea pura: mismas entradas y azar, mismo resultado. No toca la partida.
  // Cada enemigo es un id de DATA.enemies o una ficha suelta (rivales).
  function simulate(save, foes, r, mods = {}) {
    const me = stats(save);
    const st = DATA.posturas[mods.stance] || DATA.posturas.normal;
    if (mods.fresh) me.hp = me.maxHp;
    me.dodge += mods.dodge || 0;
    const syn = synergies(save);
    const hermes = hasSet(save, 'hermes');
    // La compañía no entra en la arena.
    const band = mods.fresh ? { dmg: 0, guard: 1, dodge: 0 } : crew().combat(save);
    me.dodge += band.dodge;
    let hp = me.hp;
    let prayed = false;
    let cheated = false;
    const fights = [];
    for (const id of foes) {
      const spec = typeof id === 'string' ? DATA.enemies[id] : id;
      const [name, maxFoe, fAtk, baseDef] = spec;
      // En zona segura también cede la armadura de las bestias.
      const fDef = baseDef * Math.min(1, mods.threat || 1);
      const boss = typeof id !== 'string' || id === DATA.ruin.boss || Object.values(DATA.zones).some((z) => z.boss === id);
      const known = typeof id === 'string' && (save.bestiary[id]?.kills || 0) >= (boon(save, 'r_ojo') ? 1 : 3);
      // Poder invocado: media vida. Ira divina: las bestias pegan más. Ninguno entra en la arena.
      const heat = (mods.fresh ? 1 : 1 + 0.1 * save.heat) * (mods.threat || 1);
      // Cada bestia sale más floja o más brava: por eso el riesgo tiene grados.
      const nerve = boss || mods.fresh ? 1 : 0.7 + r() * 0.65;
      let foe = save.divine.invoked && !mods.fresh ? Math.ceil(maxFoe * heat * nerve / 2) : Math.round(maxFoe * heat * nerve);
      const rage = (save.divine.wrath && !mods.fresh ? 1.15 : 1) * heat * nerve;
      if (boon(save, 'duo_espuma') && fights.length) hp = Math.min(me.maxHp, hp + Math.round(me.maxHp / 5));
      const top = foe;
      let blocked = false;
      let charmed = false;
      let opened = false;
      const events = [];
      const log = (who, type, dmg, text) => events.push({ who, type, dmg, text, hp: Math.max(0, hp), foe: Math.max(0, foe) });

      const strike = (mult, label, sure) => {
        if (foe <= 0) return;
        if (!sure && r() < 0.05) return log('h', 'miss', 0, 'Fallas el golpe.');
        const crit = sure || r() < me.crit;
        let dmg = me.atk * (0.85 + r() * 0.3) * mult * st.hit * (known ? 1.15 : 1) * (crit ? 1.8 : 1);
        if (has(save, 'remate') && foe < top * 0.3) dmg *= 1.5;
        dmg = Math.max(1, Math.round(dmg - fDef));
        foe -= dmg;
        if (has(save, 'robo')) hp = Math.min(me.maxHp, hp + Math.ceil(dmg * 0.12));
        log('h', crit ? 'crit' : 'hit', dmg, label || (crit ? 'Golpe crítico.' : 'Golpeas.'));
      };
      const counter = (mult) => {
        strike(mult, 'Contraatacas.');
        if (syn.includes('danza')) strike(mult, 'Sigues la danza.');
      };

      if (has(save, 'primer')) {
        strike(0.8, 'Tu primer disparo.', syn.includes('tiro'));
      }
      if (boon(save, 'p_temblor')) {
        const dmg = 4 + save.hero.level;
        foe -= dmg;
        log('h', 'hit', dmg, 'La tierra tiembla bajo el enemigo.');
      }
      // El jefe de la ruina golpea primero, y fuerte.
      if (mods.ambush) {
        const dmg = Math.max(1, Math.round(fAtk * 1.6 - me.def));
        hp -= dmg;
        log('e', 'hit', dmg, `${name} golpea antes de que te coloques.`);
      }
      if (st.open) strike(st.open, 'Sales de tu escondite.', true);
      // La compañera no entra en la arena.
      const ally = band.dmg;
      for (let round = 1; round <= 30 && foe > 0 && hp > 0; round++) {
        if (ally) {
          const dmg = Math.max(1, Math.round(ally - fDef));
          foe -= dmg;
          log('h', 'hit', dmg, band.who);
          if (foe <= 0) break;
        }
        strike(1, null, has(save, 'certero') && !opened);
        opened = true;
        if (has(save, 'doble') && r() < 0.25) strike(0.8, 'Doble golpe.');
        if (has(save, 'ola') && round % 3 === 0) strike(0.9, 'La ola de Poseidón rompe.');
        if (syn.includes('rendicion') && !boss && foe > 0 && foe < top * 0.25) { foe = 0; log('h', 'hit', 0, 'El enemigo se rinde.'); }
        if (foe <= 0) break;

        if (has(save, 'encanto') && !charmed) { charmed = true; log('e', 'miss', 0, 'El encanto lo detiene.'); continue; }
        if (r() < me.dodge) {
          log('e', 'miss', 0, 'Esquivas.');
          if (has(save, 'contra') || hermes) counter(0.8);
          continue;
        }
        if (has(save, 'escudo') && !blocked) {
          blocked = true;
          log('e', 'block', 0, 'Bloqueas con el escudo.');
          if (has(save, 'contra')) counter(syn.includes('muro') ? 1.6 : 0.8);
          continue;
        }
        const dmg = Math.max(1, Math.round(fAtk * rage * (0.85 + r() * 0.3) * (has(save, 'provocar') ? 0.85 : 1) * band.guard * st.take - me.def));
        hp -= dmg;
        if (hp <= 0 && has(save, 'terco') && !cheated) { cheated = true; hp = 1; }
        log('e', 'hit', dmg, `${name} te alcanza.`);
        if (has(save, 'plegaria') && !prayed && hp > 0 && hp < me.maxHp / 2) {
          prayed = true;
          hp += Math.round(me.maxHp / 4);
          log('h', 'heal', Math.round(me.maxHp / 4), 'Tu plegaria recibe respuesta.');
          if (syn.includes('sacrificio')) strike(1, 'La plegaria quema al enemigo.');
        }
      }
      const win = foe <= 0 && hp > 0;
      fights.push({ id: typeof id === 'string' ? id : 'rival', name, art: spec[6], maxFoe: top, events, win });
      if (!win) break;
    }
    return { fights, win: fights.length === foes.length && fights.every((f) => f.win), hp: Math.max(0, hp), start: me.hp, maxHp: me.maxHp };
  }

  const party = (zone, r) => [0, 1, 2].map(() => DATA.zones[zone].enemies[Math.floor(r() * 3)]);

  // Probabilidad honesta: se ensaya la misma pelea 60 veces.
  // Cuanto más por debajo del nivel de la zona, más fuertes pegan y aguantan sus bestias.
  // En la zona segura, en cambio, las bestias se miden contigo (y pagan en proporción).
  const threat = (save, zone) => {
    const z = DATA.zones[zone];
    if (!z) return 1;
    if (z.safe) return Math.max(0.2, 0.72 * Math.min(1, (save.hero.level + 2) / (z.min + 2)));
    return 1 + Math.min(0.75, Math.max(0, z.min - save.hero.level) * 0.11);
  };

  function risk(save, zone, boss, stance) {
    let wins = 0;
    for (let i = 0; i < 60; i++) {
      const r = E.rng(`${save.seed}|riesgo|${zone}|${i}`);
      if (simulate(save, boss ? [DATA.zones[zone].boss] : party(zone, r), r, { threat: threat(save, zone), stance }).win) wins++;
    }
    const chance = wins / 60;
    return { chance, label: chance >= 0.9 ? 'seguro' : chance >= 0.55 ? 'arriesgado' : 'desesperado' };
  }

  function rollRarity(table, r) {
    let x = r() * Object.values(table).reduce((a, b) => a + b, 0);
    for (const [k, w] of Object.entries(table)) if ((x -= w) < 0) return k;
    return Object.keys(table)[0];
  }

  function giveItem(save, rarity, r) {
    const pool = Object.keys(DATA.items).filter((id) => DATA.items[id][2] === rarity);
    const id = pool[Math.floor(r() * pool.length)];
    const fresh = !save.found.includes(id);
    if (fresh) save.found.push(id);
    const inst = { uid: save.nextUid++, id, plus: 0 };
    save.inventory.push(inst);
    return { kind: 'item', id, uid: inst.uid, rarity, fresh };
  }

  function giveMat(save, id, n) {
    save.materials[id] += n;
    return { kind: 'mat', id, n };
  }

  function title(save, name) {
    if (save.hero.titles.includes(name)) return null;
    save.hero.titles.push(name);
    save.chronicle.push(`Día ${save.worldDay}. Gana el título «${name}».`);
    return name;
  }

  const spend = (save) => {
    if (save.actionBlocksLeft < 1) return false;
    save.actionBlocksLeft--;
    return true;
  };
  const NO_BLOCKS = { ok: false, text: 'No te quedan bloques hoy. Duerme para seguir.' };

  // mode: 'caza', 'barrido' o 'jefe'. Aplica todo y devuelve el relato para el visor.
  function descend(save, zone, mode, stance) {
    const z = DATA.zones[zone];
    const state = save.zones[zone];
    if (!z || !state) return { ok: false, text: 'Zona desconocida.' };
    if (z.ship ? !save.realm.ship : z.city !== save.currentCityId) return { ok: false, text: z.ship ? 'Solo se llega en barco propio.' : 'Esa zona está en otra ciudad.' };
    if (mode === 'jefe') return { ok: false, text: 'Los jefes se pelean en duelo.' };
    if (mode === 'barrido' && state.wins < 5) return { ok: false, text: 'Todavía no dominas esta zona.' };
    if (!spend(save)) return NO_BLOCKS;

    const r = E.rng(`${save.seed}|pelea|${save.fights++}`);
    const eased = z.safe ? Math.min(1, threat(save, zone) / 0.72) : 1;
    const st = DATA.posturas[stance] || DATA.posturas.normal;
    const sim = simulate(save, party(zone, r), r, { threat: threat(save, zone), stance });
    const mult = DATA.reward[save.config.dificultad] * (mode === 'barrido' ? 0.7 : 1) * eased * st.reward;
    if (save.divine.invoked) { save.divine.invoked = false; save.divine.power = null; }
    const out = { ok: true, zone, mode, ...sim, loot: [], gold: 0, xp: 0, titles: [], levelUp: 0, lost: 0 };

    for (const f of sim.fights) {
      const [, , , , xp, gold, , mat] = DATA.enemies[f.id];
      const b = (save.bestiary[f.id] = save.bestiary[f.id] || { seen: 0, kills: 0 });
      b.seen++;
      if (!f.win) continue;
      b.kills++;
      out.xp += Math.round(xp * mult * (reign().perk(save, 'xp') ? 1.1 : 1));
      out.gold += Math.round(gold * mult * (has(save, 'filo') ? 1.15 : 1) * (boon(save, 'a_oro') ? 1.15 : 1) * (boon(save, 'h_bolsa') ? 1.15 : 1) * (reign().perk(save, 'gold') ? 1.1 : 1));
      if (r() < 0.45) out.loot.push(giveMat(save, mat, 1));
      if (r() < (has(save, 'rastreador') ? 0.2 : 0.14) * (mode === 'barrido' ? 0.7 : 1) * st.drop) out.loot.push(giveItem(save, rollRarity(z.rarity, r), r));
    }

    state.hunts++;
    if (sim.win) {
      state.wins++;
      if (z.boss) state.trail = Math.min(5, state.trail + (has(save, 'rastreador') ? 2 : 1) + (boon(save, 'r_rastro') ? 1 : 0) + (save.lessons.includes('huellas') ? 1 : 0));
      gods().deed(save, zone);
      // Garantía: tras 8 cacerías sin botín de la rareza prometida, cae seguro.
      const good = out.loot.some((l) => l.kind === 'item' && RANK.indexOf(l.rarity) >= RANK.indexOf(z.pity));
      state.dry = good ? 0 : state.dry + 1;
      if (state.dry >= 8) { out.loot.push(giveItem(save, z.pity, r)); state.dry = 0; }
      event(save, 'caza');
    }
    save.lastZone = zone;
    if (z.enemies.every((id) => save.bestiary[id]?.kills > 0)) out.titles.push(title(save, `Conocedor de ${z.name}`));
    out.titles = out.titles.filter(Boolean);

    save.hero.wounds = sim.maxHp - Math.max(1, sim.hp);
    if (mode === 'barrido') world().notify(save, 'barrido');
    world().notify(save, sim.win ? 'victoria' : 'derrota', zone);
    if (!sim.win) {
      out.lost = gods().hiddenFound(save) ? 0 : Math.round(save.hero.gold * 0.15);
      save.hero.gold -= out.lost;
      save.chronicle.push(`Día ${save.worldDay}. Vuelve malherido de ${z.name}.`);
    }
    save.hero.gold += out.gold;
    out.levelUp = E.addXp(save, out.xp) ? save.hero.level : 0;
    return out;
  }

  function hunt(save, zone, mode, stance) {
    const fee = DATA.zones[zone] ? myth().toll(save, zone) : 0;
    if (save.hero.gold < fee) return { ok: false, text: `El barquero pide ${fee} dracmas.` };
    const res = descend(save, zone, mode, stance);
    if (!res.ok) return res;
    save.hero.gold -= fee;
    if (zone === 'inframundo' && res.win) myth().clue(save, 'hecate', 'sombra');
    return res;
  }

  // Premio de un jefe vencido en duelo.
  function bossReward(save, zone) {
    const z = DATA.zones[zone];
    const [name, , , , xp, gold, , mat] = DATA.enemies[z.boss];
    const r = E.rng(`${save.seed}|premio|${save.fights++}`);
    const mult = DATA.reward[save.config.dificultad];
    const prize = z.reward;
    const out = { gold: Math.round(gold * mult), xp: Math.round(xp * mult), loot: [giveMat(save, mat, 2), giveItem(save, prize.rarity, r)], titles: [] };
    const b = (save.bestiary[z.boss] = save.bestiary[z.boss] || { seen: 0, kills: 0 });
    b.seen++;
    b.kills++;
    save.zones[zone].trail = 0;
    save.lastZone = zone;
    out.titles = [title(save, prize.title)].filter(Boolean);
    save.hero.gold += out.gold;
    save.hero.kleos += prize.kleos;
    save.merit += 5;
    save.chronicle.push(`Día ${save.worldDay}. Vence a ${name}.`);
    world().notify(save, 'victoria', zone);
    gods().feat(save, prize.god);
    E.addXp(save, out.xp);
    out.gains = [`+${out.gold} dracmas`, `+${out.xp} XP`];
    return out;
  }

  function gather(save, zone) {
    const z = DATA.zones[zone];
    if (!z) return { ok: false, text: 'Zona desconocida.' };
    const fee = myth().toll(save, zone);
    if (save.hero.gold < fee) return { ok: false, text: `El barquero pide ${fee} dracmas.` };
    if (!spend(save)) return NO_BLOCKS;
    save.hero.gold -= fee;
    if (zone === 'bosque') myth().clue(save, 'asopo', 'bosque');
    if (save.pet) {
      save.pet.gathers++;
      crew().grow(save);
    }
    const extra = (life().effect(save).gather || 0) + people().gatherBonus(save) + (boon(save, 'r_bosque') ? 2 : 0) + (myth().has(save, 'demeter') ? 1 : 0) + (save.myth.mount === 'mula' ? 1 : 0);
    if (zone === 'costa') gods().deed(save, 'costa-recolecta');
    const gains = Object.entries(z.gather).map(([id, n], i) => [id, n + (i ? 0 : extra)]).map(([id, n]) => { giveMat(save, id, n); return `+${n} ${DATA.materials[id][0].toLowerCase()}`; });
    const up = E.addXp(save, 6);
    event(save, 'recolecta');
    return { ok: true, gains: [...gains, '+6 XP'], text: 'Vuelves con las manos llenas.', levelUp: up ? save.hero.level : 0 };
  }

  function useHerb(save) {
    if (save.materials.hierba < 1) return { ok: false, text: 'No te quedan hierbas.' };
    if (save.hero.wounds <= 0) return { ok: false, text: 'No tienes heridas.' };
    save.materials.hierba--;
    world().notify(save, 'hierba');
    save.hero.wounds = Math.max(0, save.hero.wounds - Math.ceil(stats(save).maxHp * 0.5 * (1 - 0.1 * save.heat) * (myth().has(save, 'apolo') ? 1.2 : 1) * (save.lessons.includes('hierbas') ? 1.2 : 1)));
    return { ok: true, text: 'Las hierbas cierran la herida.' };
  }

  // ---- equipo, taller y mercado ----

  function equip(save, uid) {
    const inst = itemByUid(save, uid);
    if (!inst) return { ok: false, text: 'Ese objeto ya no está.' };
    const slot = DATA.items[inst.id][1];
    save.hero.equipment[slot] = save.hero.equipment[slot] === uid ? null : uid;
    return { ok: true, text: 'Equipo cambiado.' };
  }

  const isWorn = (save, uid) => Object.values(save.hero.equipment).includes(uid);
  const price = (save, inst) => Math.round(DATA.rarities[DATA.items[inst.id][2]][1] * (1 + inst.plus) * (has(save, 'regateo') ? 1.25 : 1));

  // what: uid de objeto, id de material o 'comunes'.
  function sell(save, what) {
    let gold = 0;
    if (Object.hasOwn(DATA.materials, what)) {
      const n = save.materials[what];
      gold = Math.round(n * matPrice(save, what));
      save.materials[what] = 0;
    } else {
      const sold = save.inventory.filter((i) => !isWorn(save, i.uid) && (what === 'comunes' ? DATA.items[i.id][2] === 'comun' && !i.plus : i.uid === what));
      gold = sold.reduce((sum, i) => sum + price(save, i), 0);
      save.inventory = save.inventory.filter((i) => !sold.includes(i));
    }
    if (!gold) return { ok: false, text: 'No hay nada que vender ahí.' };
    save.hero.gold += gold;
    event(save, 'vender');
    return { ok: true, text: `Vendido por ${gold} dracmas.` };
  }

  const matPrice = (save, id) => DATA.materials[id][1] * DATA.cities[save.currentCityId].sell[id] * reign().sellFactor(save, id) * (has(save, 'regateo') ? 1.25 : 1);
  // Comprar material siempre cuesta el doble de lo que pagan en la misma ciudad.
  // ponytail: los dos descuentos juntos (19 %) siguen por encima de la reventa; la prueba lo vigila.
  const discount = (save) => (people().has(save, { corinto: 'nikandra', argos: 'dexios' }[save.currentCityId], 2) ? 0.9 : 1) * (boon(save, 'a_trato') ? 0.9 : 1) * reign().buyFactor(save);
  const buyPrice = (save, what) => Math.ceil(discount(save) * (Object.hasOwn(DATA.materials, what)
    ? (what === 'hierba' ? 8 : DATA.materials[what][1] * DATA.cities[save.currentCityId].sell[what] * reign().sellFactor(save, what) * 2)
    : DATA.items[what][4]) * DATA.price[save.config.dificultad]);

  function buy(save, what) {
    const city = DATA.cities[save.currentCityId];
    const isMat = city.buys.includes(what);
    if (!isMat && !city.wares.includes(what)) return { ok: false, text: 'Eso no se vende aquí.' };
    const cost = buyPrice(save, what);
    if (save.hero.gold < cost) return { ok: false, text: `Necesitas ${cost} dracmas.` };
    save.hero.gold -= cost;
    if (isMat) save.materials[what]++;
    else {
      save.inventory.push({ uid: save.nextUid++, id: what, plus: 0 });
      if (!save.found.includes(what)) save.found.push(what);
    }
    return { ok: true, text: 'Trato hecho.' };
  }

  const upgradeCost = (inst, save) => ({ gold: (save && myth().has(save, 'hefesto') ? 10 : 20) * (inst.plus + 1), bronce: inst.plus + 1, piel: inst.plus + 1 });

  function upgrade(save, uid) {
    const inst = itemByUid(save, uid);
    if (!inst || inst.plus >= 3) return { ok: false, text: 'Ese objeto no admite más mejoras.' };
    const c = upgradeCost(inst, save);
    if (save.hero.gold < c.gold || save.materials.bronce < c.bronce || save.materials.piel < c.piel) return { ok: false, text: 'Te faltan dracmas o materiales.' };
    save.hero.gold -= c.gold;
    save.materials.bronce -= c.bronce;
    save.materials.piel -= c.piel;
    inst.plus++;
    return { ok: true, text: `${DATA.items[inst.id][0]} mejora a +${inst.plus}.` };
  }

  // ---- draft 1-de-3 ----

  function draftOptions(save) {
    if (save.draft) return save.draft;
    if (!save.hero.pendingDrafts) return null;
    const r = E.rng(`${save.seed}|draft|${save.hero.level}|${save.hero.pendingDrafts}`);
    const open = Object.entries(DATA.traits).filter(([id, t]) => !has(save, id) && (t[2] === 'comun' || (save.gods[t[2]] && save.gods[t[2]].favour >= 100)));
    const verbs = open.map(([id]) => id);
    const take = () => verbs.splice(Math.floor(r() * verbs.length), 1)[0];
    const attrs = Object.keys(DATA.attrs);
    const picks = [take(), take(), `attr:${attrs[Math.floor(r() * attrs.length)]}`].filter(Boolean);
    while (picks.length < 3 && verbs.length) picks.push(take());
    save.draft = picks;
    return picks;
  }

  // Qué sinergia completaría esta opción con lo que ya tienes.
  const synergyWith = (save, id) => Object.values(DATA.synergies).filter((s) => (s[1] === id && has(save, s[2])) || (s[2] === id && has(save, s[1])));

  function chooseDraft(save, id) {
    if (!save.hero.pendingDrafts || !save.draft) return { ok: false, text: 'No hay mejora pendiente.' };
    if (id === 'ofrenda') save.hero.gold += DATA.offeringGold;
    else if (!save.draft.includes(id)) return { ok: false, text: 'Esa mejora no está en la mesa.' };
    else if (id.startsWith('attr:')) save.hero.attributes[id.slice(5)]++;
    else save.hero.traits.push(id);
    save.hero.pendingDrafts--;
    save.draft = null;
    return { ok: true, text: 'Hecho.' };
  }

  // ---- comisiones ----

  function commissions(save) {
    if (save.commissions?.day !== save.worldDay) {
      const r = E.rng(`${save.seed}|comisiones|${save.worldDay}`);
      const pool = Object.keys(DATA.commissions);
      const list = [0, 1, 2, 3].map(() => ({ type: pool.splice(Math.floor(r() * pool.length), 1)[0], done: false }));
      save.commissions = { day: save.worldDay, list };
    }
    return save.commissions.list;
  }

  // Cada comisión cumplida da un punto; los puntos no caducan.
  function event(save, type) {
    const c = commissions(save).find((x) => x.type === type && !x.done);
    if (c) { c.done = true; save.points++; }
  }

  function claimChest(save) {
    if (save.points < 3) return { ok: false, text: 'Te faltan puntos para el cofre.' };
    save.points -= 3;
    const r = E.rng(`${save.seed}|cofre|${save.fights++}`);
    save.hero.gold += 40;
    giveMat(save, 'bronce', 2);
    const loot = giveItem(save, rollRarity(save.hero.level >= 3 ? { poco: 75, raro: 25 } : { comun: 60, poco: 40 }, r), r);
    return { ok: true, text: `El cofre trae 40 dracmas, 2 de bronce y ${DATA.items[loot.id][0]}.` };
  }

  const HUNT = { threat, bossReward, giveItem, matPrice, stats, simulate, risk, hunt, gather, useHerb, equip, sell, buy, buyPrice, price, upgrade, upgradeCost, draftOptions, chooseDraft, synergyWith, synergies, traits, itemStats, isWorn, hasSet, commissions, event, claimChest };
  if (node) module.exports = HUNT;
  else root.HUNT = HUNT;
})(this);
