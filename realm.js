// Etapa 6, tanda A: barco, hetairia, bestia, subasta, guerra y ley. Sin DOM.
(function (root) {
  const node = typeof module !== 'undefined';
  if (node) require('./data7.js');
  const DATA = node ? require('./data.js') : root.DATA;
  const E = node ? require('./engine.js') : root.ENGINE;
  const lazy = (file, name) => () => (node ? require(file) : root[name]);
  const hunting = lazy('./hunt.js', 'HUNT');
  const crew = lazy('./crew.js', 'CREW');
  const world = lazy('./world.js', 'WORLD');
  const people = lazy('./people.js', 'PEOPLE');

  const no = (text) => ({ ok: false, text });
  const yes = (text, extra) => ({ ok: true, text, ...extra });
  const NO_BLOCKS = no('No te quedan bloques hoy. Duerme para seguir.');
  const price = (save, n) => Math.round(n * DATA.price[save.config.dificultad]);
  const cityName = (id) => DATA.cities[id].name;

  const state = () => ({
    ship: null, guild: null, beast: null, slain: 0, auction: null, war: null, occupied: {}, bounty: {}, robbed: 0,
  });
  const news = (save, city, text) => world().tell(save, city, text);
  const note = (save, from, text) => people().letter(save, from, text);
  const gods = lazy('./divine.js', 'DIVINE');
  const hurt = (save, part) => { const max = hunting().stats(save).maxHp; save.hero.wounds = Math.min(max - 1, save.hero.wounds + Math.round(max * part)); };

  // ---- barco ----

  function buyShip(save, name) {
    if (save.realm.ship) return no('Ya tienes barco.');
    const cost = price(save, DATA.ship.cost);
    if (save.hero.gold < cost) return no(`Un barco cuesta ${cost} dracmas.`);
    save.hero.gold -= cost;
    const clean = String(name || '').trim().slice(0, 20) || 'La Gaviota';
    save.realm.ship = { name: clean, cargo: null };
    save.chronicle.push(`Día ${save.worldDay}. Bota su barco, ${clean}.`);
    return yes(`${clean} ya flota, con tu emblema en la vela.`);
  }

  const cargoValue = (mat, n, to) => Math.round(n * DATA.materials[mat][1] * DATA.cities[to].sell[mat] * 1.3);

  function sendCargo(save, mat, to) {
    const ship = save.realm.ship;
    if (!ship) return no('Necesitas un barco.');
    if (ship.cargo) return no('El barco está en la mar.');
    if (!DATA.materials[mat] || !DATA.cities[to] || to === save.currentCityId) return no('Elige carga y destino.');
    const n = Math.min(DATA.ship.max, save.materials[mat]);
    if (!n) return no('No tienes esa mercancía.');
    save.materials[mat] -= n;
    ship.cargo = { mat, n, to, day: save.worldDay + DATA.ship.days };
    return yes(`Zarpa con ${n} de ${DATA.materials[mat][0].toLowerCase()} hacia ${cityName(to)}.`);
  }

  // ---- hetairia ----

  function joinGuild(save, id) {
    if (!DATA.guilds[id]) return no('Esa hetairia no existe.');
    if (save.realm.guild) return no('Ya perteneces a una hetairia.');
    const others = Object.fromEntries(Object.keys(DATA.guilds).filter((g) => g !== id).map((g) => [g, 20]));
    save.realm.guild = { id, points: 0, others, wins: 0, until: save.worldDay + DATA.guildJob.days, season: save.worldDay + 30 };
    return yes(`Te sientas a la mesa de ${DATA.guilds[id][0]}.`);
  }

  function leaveGuild(save) {
    if (!save.realm.guild) return no('No tienes hetairia.');
    save.realm.guild = null;
    return yes('Dejas tu sitio en la mesa.');
  }

  const perk = (save, kind) => !!save.realm.guild && DATA.guilds[save.realm.guild.id][1] === kind;

  // Lo llama el mundo tras cada combate ganado fuera de la arena.
  function victory(save) {
    const g = save.realm.guild;
    if (!g) return;
    g.points++;
    if (++g.wins === DATA.guildJob.wins) {
      save.hero.gold += DATA.guildJob.gold;
      g.points += DATA.guildJob.points;
      note(save, DATA.guilds[g.id][0], `Encargo de la mesa cumplido: +${DATA.guildJob.gold} dracmas.`);
    }
  }

  const standings = (save) => {
    const g = save.realm.guild;
    if (!g) return [];
    return [[g.id, g.points], ...Object.entries(g.others)].sort((a, b) => b[1] - a[1]).map(([id, points]) => ({ id, name: DATA.guilds[id][0], points, mine: id === g.id }));
  };

  // ---- bestia del mundo ----

  function attackBeast(save) {
    const b = save.realm.beast;
    if (!b) return no('No hay ninguna bestia suelta.');
    const [name, , atk, def, art, city] = DATA.beasts[b.id];
    if (city !== save.currentCityId) return no(`La bestia está cerca de ${cityName(city)}.`);
    if (save.actionBlocksLeft < 1) return NO_BLOCKS;
    save.actionBlocksLeft--;
    const sim = hunting().simulate(save, [[name, b.hp, atk, def, 0, 0, art]], E.rng(`${save.seed}|pelea|${save.fights++}`));
    const last = sim.fights[0].events.at(-1);
    const left = sim.win ? 0 : Math.max(0, last ? last.foe : b.hp);
    const dealt = b.hp - left;
    b.hp = left;
    b.mine += dealt;
    save.hero.wounds = sim.maxHp - Math.max(1, sim.hp);
    const out = { ok: true, mode: 'bestia', ...sim, loot: [], gold: 0, xp: Math.round(dealt / 4), titles: [], levelUp: 0, lost: 0, note: `Le quitas ${dealt} de vida. Le quedan ${left}.` };
    out.win = true; // Retirarse herido no es una derrota: el daño cuenta.
    out.levelUp = E.addXp(save, out.xp) ? save.hero.level : 0;
    if (!left) out.note += ' ' + settleBeast(save);
    return out;
  }

  // Reparto según lo que hiciste. Si no participaste, el mundo lo resuelve.
  function settleBeast(save) {
    const b = save.realm.beast;
    const [name, max, , , , city] = DATA.beasts[b.id];
    save.realm.beast = null;
    const share = b.mine / max;
    const dead = b.hp <= 0;
    news(save, city, dead ? `${name} ha caído cerca de ${cityName(city)}.` : `${name} se ha marchado de ${cityName(city)}.`);
    if (!share) return '';
    const r = E.rng(`${save.seed}|bestia|${save.worldDay}`);
    let text;
    if (share >= 0.25 && dead) {
      const item = hunting().giveItem(save, 'epico', r);
      save.hero.gold += 100;
      save.hero.kleos += 6;
      save.realm.slain++;
      if (!save.hero.titles.includes('Cazador de bestias')) save.hero.titles.push('Cazador de bestias');
      text = `Parte mayor: 100 dracmas, +6 kleos y ${DATA.items[item.id][0]}.`;
    } else if (share >= 0.1) {
      const item = hunting().giveItem(save, 'raro', r);
      save.hero.gold += 50;
      save.hero.kleos += 2;
      if (dead) save.realm.slain++;
      text = `Tu parte: 50 dracmas, +2 kleos y ${DATA.items[item.id][0]}.`;
    } else {
      save.hero.gold += 20;
      text = 'Tu parte: 20 dracmas.';
    }
    if (save.realm.guild) save.realm.guild.points += Math.round(share * 50);
    note(save, 'Heraldo', `${name}: ${text}`);
    return text;
  }

  // ---- subasta ----

  const auctionCap = (save, a) => Math.round(DATA.rarities[DATA.items[a.item][2]][1] * (2 + E.rng(`${save.seed}|puja|${a.day}`)() * 2));
  const nextBid = (a) => Math.ceil(a.price * 1.2);

  function bid(save) {
    const a = save.realm.auction;
    if (!a || a.day !== save.worldDay) return no('Hoy no hay subasta.');
    const mine = nextBid(a);
    if (save.hero.gold < mine) return no(`La puja siguiente es de ${mine} dracmas.`);
    if (mine >= auctionCap(save, a)) {
      save.hero.gold -= mine;
      save.inventory.push({ uid: save.nextUid++, id: a.item, plus: 0 });
      if (!save.found.includes(a.item)) save.found.push(a.item);
      save.realm.auction = null;
      return yes(`Nadie sube. ${DATA.items[a.item][0]} es tuyo por ${mine} dracmas.`);
    }
    a.price = Math.ceil(mine * 1.1);
    return yes(`Otro pujador levanta la mano: va por ${a.price}.`);
  }

  // ---- guerra ----

  const atWar = (save, city) => !!save.realm.war && (save.realm.war.a === city || save.realm.war.b === city);
  const occupied = (save, city) => (save.realm.occupied[city] || 0) > save.worldDay;

  // Precio relativo: la guerra encarece el bronce y la ocupación lo encarece todo.
  const warTrade = (save) => save.currentCityId === 'troya' && save.worldDay >= DATA.war.start && !save.troy.over;
  const sellFactor = (save, mat) => ((atWar(save, save.currentCityId) || warTrade(save)) && mat === 'bronce' ? 1.5 : 1) * (occupied(save, save.currentCityId) ? 1.3 : 1) * (1 + 0.03 * tales().trato(save, save.currentCityId));
  const tales = () => (typeof module !== 'undefined' ? require('./cycles.js') : root.CYCLES);
  // El trato de la ciudad: cada punto de respeto abarata 4 % lo que compras y mejora 3 % lo que vendes.
  const buyFactor = (save) => (occupied(save, save.currentCityId) ? 1.3 : 1) * (1 - 0.04 * tales().trato(save, save.currentCityId));

  function warAct(save, what) {
    const w = save.realm.war;
    const city = save.currentCityId;
    if (!atWar(save, city)) return no('Esta ciudad no está en guerra.');
    if (save.actionBlocksLeft < 1) return NO_BLOCKS;
    const side = city === w.a ? 1 : -1;
    const push = (n) => { w.front = Math.max(0, Math.min(100, w.front + n * side)); };
    let out;
    if (what === 'luchar') {
      save.actionBlocksLeft--;
      const sim = hunting().simulate(save, ['bandido', 'bandido', 'bandido'], E.rng(`${save.seed}|pelea|${save.fights++}`));
      save.hero.wounds = sim.maxHp - Math.max(1, sim.hp);
      if (sim.win) {
        push(12);
        save.hero.gold += 35;
        save.merit += 3;
      } else push(-4);
      out = { ok: true, mode: 'guerra', ...sim, loot: [], gold: sim.win ? 35 : 0, xp: sim.win ? 40 : 0, titles: [], levelUp: 0, lost: 0, note: sim.win ? 'La línea avanza.' : 'Vuelves arrastrando el escudo.' };
      out.levelUp = E.addXp(save, out.xp) ? save.hero.level : 0;
    } else if (what === 'abastecer') {
      const mat = save.materials.bronce >= 2 ? 'bronce' : 'hierba';
      if (save.materials[mat] < 2) return no('Necesitas 2 de bronce o 2 hierbas.');
      save.actionBlocksLeft--;
      save.materials[mat] -= 2;
      push(8);
      save.hero.gold += 20;
      save.hero.doxaByCity[city] = (save.hero.doxaByCity[city] || 0) + 1;
      out = yes('Entregas suministros: +20 dracmas.');
    } else if (what === 'sabotear') {
      save.actionBlocksLeft--;
      // Sabotear a la ciudad en la que estás favorece a la otra.
      push(-15);
      const caught = E.rng(`${save.seed}|sabotaje|${save.fights++}`)() < 0.4;
      save.hero.gold += 45;
      if (caught) commit(save, city, DATA.bounty.rob);
      out = yes(caught ? 'Cobras 45 dracmas, pero te han visto: hay recompensa por ti.' : 'Cobras 45 dracmas. Nadie vio nada.');
    } else if (what === 'paz') {
      // ponytail: la paz entre ciudades también cuenta como palabra de Zeus.
      gods().feat(save, 'zeus');
      if (save.hero.attributes.carisma < 6) return no('Hace falta más carisma para que te escuchen (6).');
      save.actionBlocksLeft--;
      crew().opinion(save, 'paz');
      w.front = 50;
      save.realm.war = null;
      save.hero.kleos += 3;
      news(save, city, `Hay paz entre ${cityName(w.a)} y ${cityName(w.b)}.`);
      return yes('Las dos partes aceptan. +3 kleos.');
    } else return no('No puedes hacer eso.');
    crew().opinion(save, what);
    if (save.realm.war && (w.front >= 75 || w.front <= 25)) endWar(save);
    return out;
  }

  function endWar(save) {
    const w = save.realm.war;
    const [winner, loser] = w.front >= 50 ? [w.a, w.b] : [w.b, w.a];
    save.realm.occupied[loser] = save.worldDay + 20;
    save.realm.war = null;
    news(save, winner, `${cityName(winner)} vence a ${cityName(loser)}. ${cityName(loser)} queda ocupada veinte días.`);
    save.chronicle.push(`Día ${save.worldDay}. ${cityName(winner)} toma ${cityName(loser)}.`);
  }

  // ---- crimen y juicio ----

  const bountyHere = (save) => save.realm.bounty[save.currentCityId] || 0;
  // Lo que cuesta limpiar tu nombre: la ley local y el pacto de Hera lo rebajan.
  const payDue = (save, owed) => Math.max(1, Math.round(owed * DATA.lawOf(save.currentCityId, save).pay * (gods().has(save, 'hr_pacto') ? 0.75 : 1)));
  function commit(save, city, amount) {
    const law = DATA.lawOf(city, save);
    save.realm.bounty[city] = (save.realm.bounty[city] || 0) + Math.round(amount * law.fine);
    if (law.flog) hurt(save, 0.15);
    save.divine.hubris++;
  }

  function rob(save) {
    if (save.actionBlocksLeft < 1) return NO_BLOCKS;
    if (save.realm.robbed === save.worldDay) return no('Hoy ya están alerta.');
    save.actionBlocksLeft--;
    save.realm.robbed = save.worldDay;
    crew().opinion(save, 'robar');
    const r = E.rng(`${save.seed}|robo|${save.fights++}`);
    const [min, max] = DATA.bounty.gold;
    const gold = min + Math.floor(r() * (max - min + 1));
    save.hero.gold += gold;
    const caught = r() < Math.max(0.1, 0.45 - save.hero.attributes.destreza * 0.03);
    if (!caught) return yes(`Te llevas ${gold} dracmas sin que nadie mire.`);
    commit(save, save.currentCityId, DATA.bounty.rob);
    return yes(`Te llevas ${gold} dracmas, pero gritan tu nombre: recompensa de ${DATA.bounty.rob}.`);
  }

  function trial(save, how) {
    const owed = bountyHere(save);
    const city = save.currentCityId;
    const law = DATA.lawOf(city, save);
    if (!owed) return no('Aquí no te busca nadie.');
    if (how === 'pagar') {
      const due = payDue(save, owed);
      if (save.hero.gold < due) return no(`Necesitas ${due} dracmas.`);
      save.hero.gold -= due;
      delete save.realm.bounty[city];
      return yes('Pagas y el arconte borra tu nombre.');
    }
    if (save.actionBlocksLeft < 1) return NO_BLOCKS;
    if (how === 'defender') {
      save.actionBlocksLeft--;
      const odds = Math.max(0.05, Math.min(0.85, 0.15 + save.hero.attributes.carisma * 0.07 + (save.hero.paths[0] === 'orador' ? 0.2 : 0) + law.odds + (gods().has(save, 'zs_juramento') ? 0.15 : 0)));
      if (E.rng(`${save.seed}|juicio|${save.fights++}`)() < odds) {
        delete save.realm.bounty[city];
        gods().deed(save, 'juicio');
        return yes('Tu alegato convence: quedas libre.');
      }
      save.realm.bounty[city] = Math.ceil(owed * 1.5);
      return yes(`El jurado no te cree. La deuda sube a ${save.realm.bounty[city]}.`);
    }
    if (how === 'asilo') {
      if (law.asylum === 'niega') return no(`${law.name}: aquí el templo no ampara a nadie.`);
      save.actionBlocksLeft--;
      if (save.hero.paths[0] === 'sacerdote' || law.asylum === 'perdona' || gods().has(save, 'ht_asilo')) delete save.realm.bounty[city];
      else save.realm.bounty[city] = Math.floor(owed / 2);
      return yes(bountyHere(save) ? `El templo media: la deuda baja a ${bountyHere(save)}.` : 'El templo te ampara: deuda perdonada.');
    }
    return no('No puedes hacer eso.');
  }

  // ---- cada amanecer ----

  function tick(save) {
    const R = save.realm;
    const day = save.worldDay;
    const r = E.rng(`${save.seed}|reino|${day}`);
    const cargo = R.ship?.cargo;
    if (cargo && day >= cargo.day) {
      R.ship.cargo = null;
      if (r() < DATA.ship.pirates && !(node ? require('./myth.js') : root.MYTH).found(save, 'asopo')) note(save, R.ship.name, 'Piratas. Volvimos sin carga, pero volvimos.');
      else {
        const gold = cargoValue(cargo.mat, cargo.n, cargo.to);
        save.hero.gold += gold;
        note(save, R.ship.name, `Vendido en ${cityName(cargo.to)}: ${gold} dracmas.`);
      }
    }
    const g = R.guild;
    if (g) {
      g.points += Math.floor(r() * 4);
      for (const id of Object.keys(g.others)) g.others[id] += Math.floor(r() * 6);
      if (day >= g.until) Object.assign(g, { wins: 0, until: day + DATA.guildJob.days });
      if (day >= g.season) {
        if (standings(save)[0].mine) {
          hunting().giveItem(save, 'raro', r);
          if (!save.hero.titles.includes('Primera hetairia')) save.hero.titles.push('Primera hetairia');
          note(save, DATA.guilds[g.id][0], 'Terminamos la temporada primeros. Toma tu parte.');
        }
        g.points = 0;
        for (const id of Object.keys(g.others)) g.others[id] = 20;
        g.season = day + 30;
      }
    }
    if (R.beast) {
      R.beast.hp = Math.max(0, R.beast.hp - (60 + Math.floor(r() * 80)));
      if (!R.beast.hp || day >= R.beast.until) settleBeast(save);
    } else if (day % 20 === 0) {
      const ids = Object.keys(DATA.beasts);
      const id = ids[Math.floor(r() * ids.length)];
      const [name, hp, , , , city] = DATA.beasts[id];
      R.beast = { id, hp, mine: 0, until: day + 5 };
      news(save, city, `${name} asola los campos de ${cityName(city)}. Quedan cinco días.`);
      note(save, 'Heraldo', `${name} asola ${cityName(city)}.`);
    }
    if (day % 6 === 0) {
      const pool = Object.keys(DATA.items).filter((id) => ['raro', 'epico'].includes(DATA.items[id][2]));
      const item = pool[Math.floor(r() * pool.length)];
      R.auction = { day, item, price: DATA.rarities[DATA.items[item][2]][1] };
    } else R.auction = null;
    if (R.war) {
      R.war.front = Math.max(0, Math.min(100, R.war.front + Math.floor(r() * 17) - 8));
      if (day >= R.war.until || R.war.front >= 75 || R.war.front <= 25) endWar(save);
    } else if (day % 25 === 5) {
      const ids = Object.keys(DATA.routes).map((k) => DATA.routes[k].ends);
      const [a, b] = ids[Math.floor(r() * ids.length)];
      R.war = { a, b, front: 50, until: day + 10 };
      news(save, a, `${cityName(a)} declara la guerra a ${cityName(b)}.`);
      note(save, 'Heraldo', `Guerra entre ${cityName(a)} y ${cityName(b)}.`);
    }
    const owed = bountyHere(save);
    if (owed && r() < 0.2) {
      const lost = Math.min(save.hero.gold, Math.ceil(owed / 3));
      save.hero.gold -= lost;
      note(save, 'Heraldo', `Los cazarrecompensas te sacan ${lost} dracmas. La deuda sigue.`);
    }
  }

  const REALM = { state, buyShip, sendCargo, cargoValue, joinGuild, leaveGuild, perk, victory, standings, attackBeast, settleBeast, bid, nextBid, auctionCap, atWar, occupied, sellFactor, buyFactor, warAct, endWar, bountyHere, payDue, commit, rob, trial, tick };
  if (node) module.exports = REALM;
  else root.REALM = REALM;
})(this);
