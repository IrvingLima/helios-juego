// Etapa 13: sombras, titanes, audiencias y el amparo de quien ascendió. Sin DOM.
(function (root) {
  const node = typeof module !== 'undefined';
  if (node) require('./regions.js');
  const DATA = node ? require('./data.js') : root.DATA;
  const E = node ? require('./engine.js') : root.ENGINE;
  const lazy = (file, name) => () => (node ? require(file) : root[name]);
  const hunting = lazy('./hunt.js', 'HUNT');
  const gods = lazy('./divine.js', 'DIVINE');
  const duel = lazy('./duel.js', 'DUEL');
  const people = lazy('./people.js', 'PEOPLE');

  const no = (text) => ({ ok: false, text });
  const yes = (text, extra) => ({ ok: true, text, ...extra });
  const NO_BLOCKS = no('No te quedan bloques hoy. Duerme para seguir.');
  const price = (save, n) => Math.round(n * DATA.price[save.config.dificultad]);

  const linageKleos = (save) => save.hero.kleos + save.dynasty.reduce((n, a) => n + a.kleos, 0);
  const champion = (save) => save.divine.champions.length > 0;

  function canEnter(save, layer) {
    const [name, city, level] = DATA.layers[layer] || [];
    if (!name) return no('Ahí no se baja.');
    if (save.currentCityId !== city) return no(`La bajada está en el Ténaro, junto a ${DATA.cities[city].name}.`);
    if (save.hero.level < level) return no(`Pide nivel ${level}.`);
    if (layer === 'eliseo' && linageKleos(save) < 30) return no('Tu linaje aún no es recordado (30 de kleos).');
    return null;
  }

  // Tus antepasados más las sombras de otra edad que moran en esa capa.
  function shadesIn(save, layer) {
    const kin = save.dynasty.map((a, i) => ({ a, i }))
      .filter(({ a }) => a.cause !== 'entre los dioses' && (a.cult ? 'eliseo' : 'asfodelos') === layer)
      .map(({ a, i }) => ({ id: `d${i}`, name: `${a.name}, ${a.epithet}`, attr: Object.keys(DATA.attrs)[i % 6], says: DATA.ancestorSays[i % DATA.ancestorSays.length] }));
    const old = Object.entries(DATA.shades).filter(([, s]) => s[1] === layer).map(([id, [name, , attr, says]]) => ({ id, name, attr, says }));
    return [...kin, ...old];
  }

  const learn = (save) => {
    // Aunque aún duerma, lo que se cuenta vale para cuando despierte.
    const id = save.under.titan?.id || nextTitan(save);
    if (!save.under.knows.includes(id)) save.under.knows.push(id);
    return `${DATA.enemies[id][0]}: ${DATA.titans[id].weak}`;
  };

  // Hablar y decidir: recuperar (se queda algo contigo) o soltar.
  function shade(save, layer, id, what) {
    const bad = canEnter(save, layer);
    if (bad) return bad;
    const s = shadesIn(save, layer).find((x) => x.id === id);
    if (!s || !['recuperar', 'soltar'].includes(what)) return no('Esa sombra no está aquí.');
    if (save.under.shades[id]) return no('Ya decidiste sobre esa sombra.');
    if (save.actionBlocksLeft < 1) return NO_BLOCKS;
    const drink = layer === 'asfodelos' ? 2 : 0;
    if (save.materials.hierba < drink) return no('Necesitas 2 hierbas para la libación.');
    save.materials.hierba -= drink;
    save.actionBlocksLeft--;
    let text = s.says;
    if (id === 'tiresias') text += ` ${learn(save)}`;
    if (what === 'recuperar') {
      save.under.shades[id] = 'recuperado';
      save.hero.attributes[s.attr] += 1;
      save.divine.hubris += 2;
      text += ` Te llevas algo suyo: +1 ${DATA.attrs[s.attr][0].toLowerCase()}. No debería salir de aquí.`;
    } else {
      save.under.shades[id] = 'soltado';
      save.hero.kleos += 5;
      save.divine.hubris = Math.max(0, save.divine.hubris - 2);
      gods().favour(save, 'hades', 80, false);
      gods().feat(save, 'hades');
      text += ' La dejas ir. +5 de kleos.';
    }
    return yes(text.trim());
  }

  // ---- titanes ----

  const nextTitan = (save) => DATA.titanOrder[(save.myth.era - 1) % DATA.titanOrder.length];

  function descend(save) {
    const bad = canEnter(save, 'tartaro');
    if (bad) return bad;
    const id = nextTitan(save);
    if (save.under.sealed.includes(id)) return no('En esta era el fondo está en calma.');
    if (save.under.titan) return no('Ya está despierto.');
    if (save.actionBlocksLeft < 1) return NO_BLOCKS;
    save.actionBlocksLeft--;
    const max = hunting().stats(save).maxHp;
    save.hero.wounds = Math.min(max - 1, save.hero.wounds + Math.round(max / 4));
    save.under.titan = { id, stir: 10 };
    save.chronicle.push(`Día ${save.worldDay}. Baja al Tártaro y ${DATA.enemies[id][0]} despierta.`);
    return yes(DATA.titans[id].rises);
  }

  // Una salida por era; cada una deja algo distinto.
  function seal(save, how) {
    const { id } = save.under.titan;
    save.under.titan = null;
    save.under.sealed.push(id);
    save.chronicle.push(`Día ${save.worldDay}. ${DATA.enemies[id][0]} queda contenido ${how}.`);
  }

  function chains(save) {
    if (!save.under.titan) return no('No hay nada que encadenar.');
    const c = DATA.seals.chains;
    if (save.actionBlocksLeft < 1) return NO_BLOCKS;
    if (save.hero.gold < price(save, c.gold) || save.materials.bronce < c.bronce) return no(`Las cadenas piden ${price(save, c.gold)} dracmas y ${c.bronce} de bronce.`);
    save.hero.gold -= price(save, c.gold);
    save.materials.bronce -= c.bronce;
    save.actionBlocksLeft--;
    seal(save, 'con cadenas nuevas');
    save.hero.kleos += 5;
    gods().favour(save, 'hefesto', 100, false);
    return yes('Las cadenas aguantan. +5 de kleos y el respeto del herrero.');
  }

  function plea(save) {
    if (!save.under.titan) return no('No hay nada que rogar.');
    if (!champion(save)) return no('Solo escuchan a un campeón.');
    if (save.hero.kleos < DATA.seals.plea.kleos) return no(`Cuesta ${DATA.seals.plea.kleos} de kleos.`);
    save.hero.kleos -= DATA.seals.plea.kleos;
    seal(save, 'por ruego en el Olimpo');
    for (const id of Object.keys(save.gods)) gods().favour(save, id, 30, false);
    return yes('Bajan ellos y lo atan. Te deben una foto en el relato: +30 de favor con todos.');
  }

  function fight(save) {
    const t = save.under.titan;
    if (!t) return no('No hay contra qué pelear.');
    const bad = canEnter(save, 'tartaro');
    if (bad) return bad;
    const res = duel().start(save, t.id, 'reto', `titan:${t.id}`);
    if (res.ok && save.under.knows.includes(t.id)) save.duel.foe = Math.ceil(save.duel.foe * 0.7);
    return res;
  }

  // Lo llama el duelo al vencer.
  function won(save, d) {
    const id = d.ref.split(':')[1];
    if (save.under.titan?.id === id) seal(save, 'a golpes');
    save.hero.kleos += 15;
    save.hero.attributes.fuerza += 2;
    E.addXp(save, DATA.enemies[id][4]);
    return { lines: [...d.log, `${DATA.enemies[id][0]} vuelve a la oscuridad.`], gains: ['+15 de kleos', '+2 fuerza', `+${DATA.enemies[id][4]} XP`] };
  }

  // ---- Olimpo ----

  const audienceIn = (save) => (save.under.audience ? Math.max(0, save.under.audience + DATA.audienceEvery - save.worldDay) : 0);
  const weapon = (save) => save.inventory.find((i) => i.uid === save.hero.equipment.arma);

  function ask(save, id) {
    const p = DATA.petitions[id];
    if (!p) return no('Eso no se pide.');
    if (!champion(save)) return no('Al Olimpo solo sube un campeón.');
    if (audienceIn(save)) return no(`La próxima audiencia es en ${audienceIn(save)} ${audienceIn(save) === 1 ? 'día' : 'días'}.`);
    const [, label, cost] = p;
    if (cost.kleos && save.hero.kleos < cost.kleos) return no(`Cuesta ${cost.kleos} de kleos.`);
    if (cost.gold && save.hero.gold < price(save, cost.gold)) return no(`Cuesta ${price(save, cost.gold)} dracmas.`);
    if (cost.mat && save.materials.bronce < cost.mat.bronce) return no(`Cuesta ${cost.mat.bronce} de bronce.`);
    if (id === 'temple' && !(weapon(save)?.plus < 4)) return no('Tu arma ya no admite más.');
    save.hero.kleos -= cost.kleos || 0;
    save.hero.gold -= cost.gold ? price(save, cost.gold) : 0;
    if (cost.mat) save.materials.bronce -= cost.mat.bronce;
    if (id === 'clemencia') { save.divine.hubris = 0; save.divine.wrath = null; save.curse = null; }
    if (id === 'perdon') save.realm.bounty = {};
    if (id === 'cicatriz') { save.scar = 0; save.hero.wounds = 0; }
    if (id === 'temple') weapon(save).plus++;
    if (id === 'consejo') { save.hero.attributes.mente++; save.hero.attributes.voluntad++; }
    if (id === 'tiempo') save.actionBlocksLeft = E.BLOCKS;
    save.under.audience = save.worldDay;
    save.chronicle.push(`Día ${save.worldDay}. Audiencia en el Olimpo: ${label.toLowerCase()}.`);
    return yes(`Concedido. ${p[3]}`);
  }

  // ---- quien ascendió ----

  const protector = (save) => (save.myth.ascended ? [...save.dynasty].reverse().find((a) => a.cause === 'entre los dioses') || null : null);
  const aidIn = (save) => (save.under.aid ? Math.max(0, save.under.aid + DATA.aid.every - save.worldDay) : 0);

  function aid(save, id) {
    const who = protector(save);
    if (!who) return no('Nadie de tu sangre vela desde arriba.');
    if (!DATA.aid.powers[id]) return no('Eso no puede darlo.');
    if (aidIn(save)) return no(`Volverá a oírte en ${aidIn(save)} ${aidIn(save) === 1 ? 'día' : 'días'}.`);
    let text;
    if (id === 'amparo') {
      save.hero.wounds = 0;
      text = 'Las heridas se cierran solas.';
    } else if (id === 'aviso') {
      if (!save.under.titan) return no('No hay nada despierto de lo que avisar.');
      text = learn(save);
    } else {
      if (save.patron === 'ninguno') return no('No tienes dios patrón.');
      gods().favour(save, save.patron, 40, false);
      text = `Habla por ti ante ${DATA.gods[save.patron][0]}.`;
    }
    save.under.aid = save.worldDay;
    return yes(`${who.name}: ${text}`);
  }

  // El titán solo avanza en días jugados.
  function tick(save) {
    const t = save.under.titan;
    if (!t) return;
    t.stir += 2;
    if (t.stir === 60) people().letter(save, 'Heraldo', `${DATA.titans[t.id].rises} Cada día se oye más.`);
    if (t.stir >= 100) {
      t.stir = 50;
      save.hero.kleos = Math.max(0, save.hero.kleos - 10);
      people().letter(save, 'Heraldo', 'El fondo se abre una noche. Dicen que pudiste evitarlo: −10 de kleos.');
    }
  }

  const DEEP = { linageKleos, champion, canEnter, shadesIn, shade, nextTitan, descend, chains, plea, fight, won, audienceIn, ask, protector, aidIn, aid, tick, price };
  if (node) module.exports = DEEP;
  else root.DEEP = DEEP;
})(this);
