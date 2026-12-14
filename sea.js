// Etapa 10: travesías, tripulación, barco, islas. Sin DOM.
(function (root) {
  const node = typeof module !== 'undefined';
  if (node) require('./regions.js');
  const DATA = node ? require('./data.js') : root.DATA;
  const E = node ? require('./engine.js') : root.ENGINE;
  const lazy = (file, name) => () => (node ? require(file) : root[name]);
  const hunting = lazy('./hunt.js', 'HUNT');
  const world = lazy('./world.js', 'WORLD');
  const gods = lazy('./divine.js', 'DIVINE');

  const no = (text) => ({ ok: false, text });
  const yes = (text, extra) => ({ ok: true, text, ...extra });
  const NO_BLOCKS = no('No te quedan bloques hoy. Duerme para seguir.');
  const price = (save, n) => Math.round(n * DATA.price[save.config.dificultad]);
  const rng = (save, tag) => E.rng(`${save.seed}|${tag}|${save.fights++}`);

  const has = (save, id) => save.sea.officers.includes(id);
  const up = (save, id) => save.sea.ups.includes(id);
  const cell = (x, y) => DATA.chart.grid[y]?.[x];
  const place = (x, y) => DATA.chart.places[cell(x, y)] || null;
  function portCell(city) {
    const letter = Object.keys(DATA.chart.places).find((k) => DATA.chart.places[k][0] === city);
    const y = letter ? DATA.chart.grid.findIndex((row) => row.includes(letter)) : -1;
    return y < 0 ? null : [DATA.chart.grid[y].indexOf(letter), y];
  }
  const sight = (save) => 1 + (has(save, 'linceo') ? 1 : 0) + (gods().has(save, 'l_vista') ? 1 : 0);
  const maxFood = (save) => DATA.food.base + (up(save, 'bodega') ? DATA.food.hold : 0) + (has(save, 'eufemo') ? DATA.food.officer : 0);

  function morale(save, n) {
    if (n < 0 && (has(save, 'orfeo') || gods().has(save, 'd_coro'))) n = Math.ceil(n / 2);
    save.sea.morale = Math.max(0, Math.min(100, save.sea.morale + n));
    if (save.sea.morale === 100) gods().feat(save, 'dioniso');
  }

  // El viento cambia cada día y es el mismo si recargas.
  const wind = (save) => Object.keys(DATA.winds)[Math.floor(E.rng(`${save.seed}|viento|${save.worldDay}`)() * 5)];
  const AGAINST = { N: 'S', S: 'N', E: 'O', O: 'E' };
  function stepCost(save, dir) {
    const w = wind(save);
    if (w === dir) return 0;
    return w === AGAINST[dir] && !has(save, 'tifis') ? 2 : 1;
  }

  // ---- en puerto ----

  const inPort = (save) => !!portCell(save.currentCityId);

  function buyFood(save) {
    if (!inPort(save)) return no('Aquí no hay muelle.');
    const n = maxFood(save) - save.sea.food;
    if (n <= 0) return no('La bodega está llena.');
    const can = Math.min(n, Math.floor(save.hero.gold / (gods().has(save, 'dm_pan') ? DATA.food.price / 2 : DATA.food.price)));
    if (!can) return no(`Cada ración cuesta ${DATA.food.price} dracmas.`);
    const each = gods().has(save, 'dm_pan') ? DATA.food.price / 2 : DATA.food.price;
    const paid = Math.ceil(can * each);
    save.hero.gold -= paid;
    save.sea.food += can;
    return yes(`Cargas ${can} raciones por ${paid} dracmas.`);
  }

  function hire(save, id) {
    const o = DATA.officers[id];
    if (!o || o[2] !== save.currentCityId) return no('Ese marinero está en otro puerto.');
    if (has(save, id)) return no('Ya rema contigo.');
    if (!save.realm.ship) return no('Primero necesitas un barco.');
    if (save.sea.officers.length >= 3) return no('Tres tenientes como mucho.');
    const cost = price(save, o[3]);
    if (save.hero.gold < cost) return no(`Pide ${cost} dracmas.`);
    save.hero.gold -= cost;
    save.sea.officers.push(id);
    return yes(`${o[0]} sube a bordo. ${o[5]}`);
  }

  function dismiss(save, id) {
    if (!has(save, id)) return no('No va contigo.');
    save.sea.officers = save.sea.officers.filter((x) => x !== id);
    save.sea.food = Math.min(save.sea.food, maxFood(save));
    return yes(`${DATA.officers[id][0]} se queda en tierra.`);
  }

  function refit(save, id) {
    const u = DATA.shipUps[id];
    if (!u || !save.realm.ship) return no('No hay nada que mejorar.');
    if (!inPort(save)) return no('Eso se hace en un puerto.');
    if (up(save, id)) return no('Ya la tiene.');
    const cost = price(save, u[1]);
    if (save.hero.gold < cost) return no(`Necesitas ${cost} dracmas.`);
    save.hero.gold -= cost;
    save.sea.ups.push(id);
    return yes(`${u[0]}. ${u[2]}`);
  }

  function toast(save) {
    if (!inPort(save)) return no('Aquí no hay dónde.');
    if (save.sea.morale >= 100) return no('Más contentos no pueden estar.');
    const cost = price(save, 25);
    if (save.hero.gold < cost) return no(`La ronda cuesta ${cost} dracmas.`);
    save.hero.gold -= cost;
    morale(save, 25);
    return yes(`Ronda para todos. Moral ${save.sea.morale}.`);
  }

  // ---- travesía ----

  function look(save) {
    const { x, y } = save.sea.voyage;
    const r = sight(save);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const key = `${x + dx},${y + dy}`;
        if (Math.abs(dx) + Math.abs(dy) <= r && place(x + dx, y + dy) && !save.sea.seen.includes(key)) save.sea.seen.push(key);
      }
    }
  }

  const tell = (save, text) => save.sea.voyage.log.push(text);

  function sail(save) {
    if (!save.realm.ship) return no('Sin barco no se zarpa.');
    const at = portCell(save.currentCityId);
    if (!at) return no('Desde aquí no se sale al mar.');
    if (save.sea.food < 1) return no('Sin víveres no se zarpa.');
    save.sea.voyage = { x: at[0], y: at[1], from: save.currentCityId, moves: 0, log: [`Día ${save.worldDay}. Zarpas de ${DATA.cities[save.currentCityId].name}.`], event: null };
    save.dive = null;
    look(save);
    return yes('Las amarras, sueltas.');
  }

  const DIRS = { N: [0, -1], S: [0, 1], E: [1, 0], O: [-1, 0] };
  const passable = (x, y) => !!cell(x, y) && cell(x, y) !== '#';

  function mutiny(save) {
    const v = save.sea.voyage;
    const lost = Math.round(save.hero.gold * 0.2);
    save.hero.gold -= lost;
    save.sea.morale = 40;
    const at = portCell(v.from);
    Object.assign(v, { x: at[0], y: at[1], event: null });
    tell(save, `La tripulación se planta y da la vuelta. Cobran ${lost} dracmas por las molestias.`);
    return land(save);
  }

  function move(save, dir) {
    const v = save.sea.voyage;
    if (!v) return no('Estás en tierra.');
    if (v.event) return no('Primero decide qué hacéis.');
    const [dx, dy] = DIRS[dir] || [];
    if (dx === undefined || !passable(v.x + dx, v.y + dy)) return no('Por ahí no hay mar.');
    const cost = stepCost(save, dir);
    const fair = wind(save) === dir;
    if (save.sea.food >= cost) save.sea.food -= cost;
    else {
      save.sea.food = 0;
      morale(save, -20);
      tell(save, 'No queda qué comer. Se miran los unos a los otros.');
    }
    v.x += dx;
    v.y += dy;
    v.moves++;
    // Dos casillas por día; con buena vela y viento a favor, el día no corre.
    if (v.moves % 2 === 0 && !(fair && up(save, 'velas'))) {
      world().tick(save);
    }
    look(save);
    const here = place(v.x, v.y);
    if (here?.[1] === 'hazard') v.event = { id: here[0] };
    else if (!here) happen(save);
    if (save.sea.morale <= 0) return mutiny(save);
    return yes('');
  }

  function happen(save) {
    const r = rng(save, 'mar');
    const roll = r();
    if (roll < 0.25) {
      const choices = ['pecio', 'mercante', 'piratas', 'naufrago'];
      save.sea.voyage.event = { id: choices[Math.floor(r() * choices.length)] };
      return;
    }
    if (roll < 0.75) {
      const [text, fx] = DATA.sights[Math.floor(r() * DATA.sights.length)];
      if (fx.morale) morale(save, fx.morale);
      if (fx.food) save.sea.food = Math.max(0, save.sea.food + fx.food);
      if (fx.gold) save.hero.gold += fx.gold;
      if (fx.herb) save.materials.hierba += fx.herb;
      tell(save, text);
      const who = save.sea.officers[Math.floor(r() * save.sea.officers.length)];
      if (who && r() < 0.35) tell(save, `${DATA.officers[who][0]}: ${DATA.officers[who][5]}`);
    }
  }

  const hurt = (save, part) => {
    const max = hunting().stats(save).maxHp;
    save.hero.wounds = Math.min(max - 1, save.hero.wounds + Math.round(max * part));
  };

  function choose(save, i) {
    const v = save.sea.voyage;
    const id = v?.event?.id;
    const option = id && DATA.seaEvents[id][1][i];
    if (!option) return no('No hay nada que decidir.');
    const r = rng(save, `suceso|${id}`);
    const luck = 0.5 + (has(save, 'polites') ? 0.25 : 0);
    let text = option[1];
    if (id === 'pecio' && i === 0) {
      if (r() < 0.6) {
        const gold = 20 + Math.floor(r() * 40);
        save.hero.gold += gold;
        save.materials.bronce += 2;
        text = `Subes con ${gold} dracmas y bronce verde.`;
      } else {
        hurt(save, 0.3);
        text = 'La madera cede y te corta. Subes sin nada.';
      }
    } else if (id === 'mercante' && i === 0) {
      if (save.hero.gold < 16) return no('No te llega.');
      save.hero.gold -= 16;
      save.sea.food = Math.min(maxFood(save), save.sea.food + 4);
      text = 'Cuatro raciones de pescado seco.';
    } else if (id === 'piratas') {
      if (i === 1) {
        if (save.hero.gold < 40) return no('No tienes con qué pagar.');
        save.hero.gold -= 40;
      } else if (i === 0 && up(save, 'espolon')) {
        save.hero.gold += 60;
        morale(save, 10);
        text = 'El espolón les abre el costado. Recogéis 60 dracmas del agua.';
      } else if (i === 2 && r() < luck) text = 'La vela negra se queda atrás.';
      else {
        const sim = hunting().simulate(save, ['pirata'], r);
        save.hero.wounds = sim.maxHp - Math.max(1, sim.hp);
        if (sim.win) {
          save.hero.gold += 45;
          morale(save, 8);
          E.addXp(save, DATA.enemies.pirata[4]);
          text = `Saltan a bordo y los echas al agua: +45 dracmas y +${DATA.enemies.pirata[4]} XP.`;
        } else {
          const lost = Math.round(save.hero.gold * 0.25);
          save.hero.gold -= lost;
          morale(save, -15);
          text = `Os desvalijan: −${lost} dracmas. Te dejan vivo por pereza.`;
        }
      }
    } else if (id === 'naufrago' && i === 0) {
      save.sea.food = Math.max(0, save.sea.food - 2);
      save.hero.kleos += 1;
      morale(save, 8);
      text = 'Come como cuatro y cuenta mentiras buenísimas. +1 kleos.';
    } else if (id === 'naufrago') morale(save, -8);
    else if (id === 'lestrigones') {
      if (i === 0) {
        if (save.hero.gold < 60) return no('No tienes tributo que dejar.');
        save.hero.gold -= 60;
        text = 'Dejas la plata en la playa. La recogen con dos dedos.';
      } else if (r() < luck) text = 'Remáis sin respirar. Ninguna roca os alcanza.';
      else {
        hurt(save, 0.4);
        morale(save, -30);
        text = 'Llueven rocas. Un banco de remos queda vacío.';
      }
    } else if (id === 'caribdis') {
      if (i === 0) {
        save.sea.food = Math.floor(save.sea.food / 2);
        for (const m of Object.keys(save.materials)) save.materials[m] = Math.ceil(save.materials[m] / 2);
        text = 'Media bodega al agua. Pasáis ligeros.';
      } else if (r() < luck) text = 'El borde os escupe al otro lado.';
      else {
        save.sea.food = 0;
        hurt(save, 0.4);
        morale(save, -25);
        text = 'Traga los odres enteros. Salís agarrados a la quilla.';
      }
    }
    v.event = null;
    if (text) tell(save, text);
    if (save.sea.morale <= 0) return mutiny(save);
    return yes(text);
  }

  const canLand = (save) => {
    const v = save.sea.voyage;
    const here = v && !v.event && place(v.x, v.y);
    return here && here[1] !== 'hazard' ? here[0] : null;
  };

  function land(save) {
    const id = canLand(save);
    if (!id) return no('Aquí no hay dónde varar.');
    const v = save.sea.voyage;
    tell(save, `Día ${save.worldDay}. Varas en ${DATA.cities[id].name}.`);
    save.sea.log = v.log.slice(-30);
    save.sea.voyage = null;
    const report = world().arrive(save, id);
    save.chronicle.push(`Día ${save.worldDay}. Llega por mar a ${DATA.cities[id].name}.`);
    return yes(`Varas en ${DATA.cities[id].name}. ${report.lines.join(' ')}`, { city: id });
  }

  // ---- islas ----

  function stay(save) {
    const rule = DATA.stays[save.currentCityId];
    if (!rule) return no('Aquí nadie te pide que te quedes.');
    if (save.sea.stayed.includes(save.currentCityId)) return no('Eso solo se ofrece una vez.');
    const [years, text, attrs, kleos] = rule;
    // shortcut: el mundo vive solo los últimos 30 días del plazo; simular año a año si las noticias lo piden.
    save.worldDay += years * 120 - 30;
    for (let i = 0; i < 30; i++) world().tick(save);
    for (const rv of Object.values(save.rivals)) rv.level += years;
    for (const m of Object.values(save.party)) m.loyalty = Math.max(20, m.loyalty - 5 * years);
    for (const [k, n] of Object.entries(attrs)) save.hero.attributes[k] += n;
    save.hero.kleos = Math.max(0, save.hero.kleos + kleos);
    save.hero.wounds = 0;
    save.sea.stayed.push(save.currentCityId);
    save.actionBlocksLeft = E.BLOCKS;
    for (const g of Object.values(save.gods)) g.offeredToday = 0;
    save.chronicle.push(`Día ${save.worldDay}. Sale de ${DATA.cities[save.currentCityId].name} tras ${years === 1 ? 'un año' : `${years} años`}.`);
    const gains = Object.entries(attrs).map(([k, n]) => `+${n} ${DATA.attrs[k][0].toLowerCase()}`);
    if (kleos) gains.push(`${kleos} kleos`);
    return yes(text, { gains });
  }

  function sanctuary(save) {
    if (save.currentCityId !== 'delos') return no('La paz sagrada es de Delos.');
    if (save.actionBlocksLeft < 1) return NO_BLOCKS;
    const cost = price(save, 30);
    if (save.hero.gold < cost) return no(`La ofrenda son ${cost} dracmas.`);
    save.actionBlocksLeft--;
    save.hero.gold -= cost;
    save.hero.wounds = 0;
    save.far.shape = null;
    save.scar = 0;
    save.divine.hubris = 0;
    if (save.curse === 'nemesis') save.curse = null;
    return yes('Duermes en el recinto. Heridas, hibris y Némesis se quedan en la puerta.');
  }

  const forgeCost = (save) => (gods().has(save, 'hf_manos') ? { gold: price(save, 60), bronce: 6 } : { gold: price(save, 120), bronce: 12 });
  function temper(save, uid) {
    if (save.currentCityId !== 'lemnos') return no('Ese fuego solo arde en Lemnos.');
    const item = save.inventory.find((i) => i.uid === uid);
    if (!item || item.plus !== 3) return no('Solo templa piezas que ya estén en +3.');
    if (save.actionBlocksLeft < 1) return NO_BLOCKS;
    const cost = forgeCost(save);
    if (save.hero.gold < cost.gold || save.materials.bronce < cost.bronce) return no(`Necesitas ${cost.gold} dracmas y ${cost.bronce} de bronce.`);
    save.hero.gold -= cost.gold;
    save.materials.bronce -= cost.bronce;
    save.actionBlocksLeft--;
    item.plus = 4;
    gods().deed(save, 'forja');
    gods().feat(save, 'hefesto');
    return yes(`${DATA.items[item.id][0]} sale del fuego en +4.`);
  }

  // Laberinto: las pistas dicen qué puertas descartar.
  function fork(save) {
    const r = E.rng(`${save.seed}|laberinto|${save.sea.maze}`);
    const good = Math.floor(r() * 3);
    const clues = [...DATA.maze.clues];
    const text = DATA.maze.doors.map((door, i) => (i === good ? null : `Por ${door} ${clues.splice(Math.floor(r() * clues.length), 1)[0]}.`)).filter(Boolean);
    return { good, text: text.join(' ') };
  }

  function door(save, i) {
    if (save.currentCityId !== 'cnoso' || !save.sea.thread) return no('Sin hilo no se entra.');
    if (save.sea.maze >= DATA.maze.rooms) return no('Ya conoces el camino hasta el fondo.');
    if (i === fork(save).good) {
      save.sea.maze++;
      return yes(save.sea.maze === DATA.maze.rooms ? 'El pasillo se abre. Al fondo, algo respira.' : 'El hilo corre limpio. Otra bifurcación.');
    }
    hurt(save, 0.2);
    return yes('Pared, hueso, oscuridad. Vuelves siguiendo el hilo, con la frente abierta.');
  }

  const SEA = { has, up, cell, place, portCell, passable, sight, maxFood, morale, wind, stepCost, inPort, buyFood, hire, dismiss, refit, toast, sail, move, choose, canLand, land, stay, sanctuary, forgeCost, temper, fork, door, price };
  if (node) module.exports = SEA;
  else root.SEA = SEA;
})(this);
