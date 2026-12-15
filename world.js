// Etapa 2: viaje, rivales, arena, contratos, trabajos, festivales y ruina. Sin DOM.
(function (root) {
  const node = typeof module !== 'undefined';
  if (node) require('./data7.js');
  const DATA = node ? require('./data.js') : root.DATA;
  const E = node ? require('./engine.js') : root.ENGINE;
  const H = node ? require('./hunt.js') : root.HUNT;

  const people = () => (node ? require('./people.js') : root.PEOPLE);
  const gods = () => (node ? require('./divine.js') : root.DIVINE);
  const reign = () => (node ? require('./realm.js') : root.REALM);
  const myth = () => (node ? require('./myth.js') : root.MYTH);
  // Ventajas de vínculo en el viaje.
  const days = (save, id) => myth().travelDays(save, id === 'llano' && (people().has(save, 'dexios', 1) || gods().has(save, 'p_caballo')) ? 1 : DATA.routes[id].days);
  const fare = (save, id) => {
    if (DATA.routes[id].sea && save.realm.ship) return 0;
    const boat = id === 'mar' && (people().has(save, 'nauplios', 2) || gods().has(save, 'p_barco') ? 0 : people().has(save, 'nauplios', 1) ? 0.5 : 1);
    return Math.round(DATA.routes[id].cost * DATA.price[save.config.dificultad] * (id === 'mar' ? boat : 1) * (gods().has(save, 'h_ruta') ? 0.5 : 1));
  };
  const bonus = (save, c) => {
    if (c.type === 'entrega' && people().has(save, 'nauplios', 4)) return 1.3;
    if (c.type === 'escolta' && c.to === 'argos' && people().has(save, 'dexios', 4)) return 1.2;
    return 1;
  };
  const NO_BLOCKS = { ok: false, text: 'No te quedan bloques hoy. Duerme para seguir.' };
  const no = (text) => ({ ok: false, text });
  const yes = (text) => ({ ok: true, text });
  // Ciudades unidas por alguna ruta.
  const neighbors = (id) => [...new Set(Object.values(DATA.routes).filter((r) => r.ends.includes(id)).map((r) => r.ends.find((c) => c !== id)))];
  // Los rivales no tienen barco: no se mueven a islas.
  const otherCity = (id, r = () => 0) => {
    const land = neighbors(id).filter((c) => !DATA.cities[c].isle);
    return land[Math.floor(r() * land.length)] || id;
  };
  const tier = (merit) => DATA.tiers.filter(([min]) => merit >= min).at(-1)[1];

  // Noticia con retraso: lo de otra ciudad tarda dos días en llegar.
  function tell(save, city, text) {
    save.events = [{ day: save.worldDay, city, text }, ...save.events].slice(0, 40);
  }
  const visibleNews = (save) => {
    const lag = people().has(save, 'nikandra', 1) ? 0 : 2;
    return save.events.filter((e) => save.worldDay >= e.day + (e.city === save.currentCityId ? 0 : lag));
  };

  // Lo que hace un juez cuando pasa algo.
  function notify(save, what, zone) {
    if (what === 'victoria' && zone !== 'arena') {
      people().victory(save);
      reign().victory(save);
    }
    for (const [id, w] of Object.entries(DATA.works)) {
      const st = save.works[id];
      if (!st || st.status !== 'activo') continue;
      if (what === w.forbid) {
        st.status = 'anulado';
        save.chronicle.push(`Día ${save.worldDay}. ${w.judge} anula «${w.name}».`);
      } else if (what === 'victoria' && zone === w.zone) {
        st.progress++;
        if (st.progress >= w.need) {
          st.status = 'cumplido';
          save.hero.gold += w.gold;
          save.hero.kleos += w.kleos;
          save.merit += 5;
          save.chronicle.push(`Día ${save.worldDay}. ${w.judge} da por bueno «${w.name}».`);
        }
      }
    }
  }

  function takeWork(save, id) {
    const w = DATA.works[id];
    if (!w || w.city !== save.currentCityId) return no('Ese juez no está aquí.');
    const st = save.works[id];
    if (st && st.status !== 'anulado') return no('Ya tienes ese trabajo.');
    save.works[id] = { progress: 0, status: 'activo' };
    return { ok: true, text: `${w.judge} acepta tu palabra.` };
  }

  // ---- el mundo se mueve ----

  function tick(save) {
    const r = E.rng(`${save.seed}|mundo|${save.worldDay}`);
    for (const [id, data] of Object.entries(DATA.rivals)) {
      const rv = save.rivals[id];
      const where = DATA.cities[rv.city].name;
      const news = ['theron', 'myrto', 'kallias', 'damaris', 'agenor'].includes(id) || rv.city === save.currentCityId;
      const say = (city, text) => news && tell(save, city, text);
      if (r() < 0.45) rv.merit += 1 + Math.floor(r() * 4);
      if (r() < 0.16) { rv.level++; say(rv.city, `${data[0]} alcanza el nivel ${rv.level} entrenando en ${where}.`); }
      if (r() < 0.1) { rv.city = otherCity(rv.city, r); say(rv.city, `${data[0]} ha llegado a ${DATA.cities[rv.city].name}.`); }
      else if (r() < 0.06) say(rv.city, `${data[0]} volvió malherido de una cacería cerca de ${where}.`);
    }
    // Lo que dejaste en el tablón puede llevárselo otro. No pierdes nada tuyo.
    const left = board(save).filter((c) => !c.taken);
    if (left.length && r() < 0.5) {
      const c = left[Math.floor(r() * left.length)];
      const here = Object.keys(DATA.rivals).filter((id) => save.rivals[id].city === save.currentCityId);
      if (here.length) {
        const id = here[Math.floor(r() * here.length)];
        save.rivals[id].merit += c.merit;
        tell(save, save.currentCityId, `${DATA.rivals[id][0]} se llevó el encargo «${c.title}».`);
      }
    }
    save.worldDay++;
    people().tick(save);
    gods().tick(save);
    reign().tick(save);
    (node ? require('./troy.js') : root.TROY).tick(save);
    (node ? require('./deep.js') : root.DEEP).tick(save);
    myth().tick(save);
    (node ? require('./living.js') : root.LIVING).tick(save);
    (node ? require('./epic.js') : root.EPIC).tick(save);
    (node ? require('./diary.js') : root.DIARY).visit(save);
    save.taken = [];
    save.arenaFights = 0;
    for (const c of save.contracts) if (save.worldDay > c.deadline) tell(save, save.currentCityId, `El encargo «${c.title}» caducó sin más consecuencias.`);
    save.contracts = save.contracts.filter((c) => save.worldDay <= c.deadline);
    for (const f of Object.values(DATA.festivals)) {
      const n = festivalIn(f, save.worldDay);
      if (n === 3) tell(save, f.city, `Los heraldos anuncian: ${f.name} en 3 días en ${DATA.cities[f.city].name}.`);
    }
  }

  // ---- viaje ----

  // Encuentro con decisión: más probable cuanto más peligrosa la ruta, y nunca dos viajes seguidos sin él en ruta alta.
  const MEET = ['peaje', 'bestia', 'viajero', 'santuario', 'caravana', 'peregrinos', 'cantor', 'hoguera'];
  function encounter(save, route) {
    if (!save.atlas || typeof save.atlas !== 'object') save.atlas = {};
    const a = save.atlas;
    const r = E.rng(`${save.seed}|encuentro|${save.fights++}`);
    const chance = Math.min(0.85, 0.2 + route.ambush * 1.6);
    const due = route.ambush >= 0.3 && a.quiet >= 1;
    if (r() >= chance && !due) { a.quiet = (a.quiet || 0) + 1; a.meet = null; return; }
    a.quiet = 0;
    const kind = MEET[Math.floor(r() * MEET.length)];
    const foe = kind === 'bestia' ? (route.sea ? 'cangrejo' : save.hero.level < 3 ? 'perro' : 'lobo') : 'bandido';
    a.meet = { kind, sea: !!route.sea, ambush: route.ambush, foe };
  }

  // Cada opción: [etiqueta, ayuda, se puede].
  function meetOptions(save) {
    const m = save.atlas?.meet;
    if (!m) return null;
    const toll = 8 + Math.round(m.ambush * 40);
    const foe = DATA.enemies[m.foe]?.[0] || 'algo';
    const g = save.hero.gold, mat = save.materials;
    const T = {
      peaje: [m.sea ? 'Una nave os corta el paso' : 'Un peaje en el camino', m.sea ? '«Estas aguas tienen dueño. El dueño soy yo.»' : 'Tres hombres y una soga atravesada.',
        [[`Pagar ${toll} dracmas`, 'Pasas sin más', g >= toll], ['Plantarles cara', 'Combate: su bolsa o la tuya', true], ['Discutir el precio', 'Carisma', true]]],
      bestia: [m.sea ? 'Algo sigue la estela' : 'Huellas frescas', `${foe}, muy cerca.`,
        [['Cazarlo', 'Combate', true], ['Echarle de comer', 'Gastas 1 de piel', mat.piel >= 1], ['Rodear en silencio', 'Destreza', true]]],
      viajero: [m.sea ? 'Un náufrago en una tabla' : 'Un viajero herido', 'Pide ayuda sin mucha esperanza.',
        [['Darle hierbas', 'Gastas 1 de hierbas curativas', mat.hierba >= 1], ['Compartir el viaje', 'Te cuenta lo que sabe', true], ['Seguir de largo', '', true]]],
      santuario: [m.sea ? 'Un islote con altar' : 'Un altar en el cruce', 'Piedra vieja, ceniza reciente.',
        [['Ofrendar 6 dracmas', 'Los caminos te miran bien', g >= 6], ['Descansar a su sombra', 'Curas parte de las heridas', true], ['Registrar las ofrendas', 'Dracmas fáciles; a alguien no le gustará', true]]],
      caravana: [m.sea ? 'Un mercante a la capa' : 'Una caravana parada', 'Un eje roto, tres mulas y un jefe que cuenta el tiempo en dracmas.',
        [['Escoltarlos hasta el vado', 'Cobras bien: +30 dracmas y XP', true], ['Comprarles un fardo de pieles', 'Gastas 20 dracmas: +2 de piel', g >= 20], ['Preguntar por noticias', 'Te cuentan un rumor', true]]],
      peregrinos: ['Peregrinos en fila', 'Van descalzos a un santuario y no hablan mucho.',
        [['Caminar un rato con ellos', 'Te cuentan a qué dios van: XP', true], ['Dejarles un trozo de piel', 'Gastas 1 de piel: +1 kleos', mat.piel >= 1], ['Seguir tu camino', '', true]]],
      cantor: ['Un cantor sin audiencia', 'Afina una lira medio rota y finge que no le importa.',
        [['Escuchar el poema entero', 'Sin prisa: XP', true], ['Pagarle una canción nueva', 'Gastas 8 dracmas: te nombra en el verso, +1 kleos', g >= 8], ['Pedirle que cante otra cosa', 'Carisma: más XP, o nada', true]]],
      hoguera: [m.sea ? 'Pescadores con un fuego en la playa' : 'Cazadores en torno a una hoguera', 'Asan algo que huele bien y te hacen sitio sin preguntar.',
        [['Sentarte con ellos', 'Comes y duermes: curas heridas', true], ['Aprender un truco de caza', 'Destreza: XP, o nada', true], ['Dar las gracias y seguir', '', true]]],
    };
    if (!T[m.kind]) return null;
    const [title, text, options] = T[m.kind];
    return { title, text, options, toll };
  }

  function meetChoose(save, i) {
    const data = meetOptions(save);
    if (!data || !data.options[i]?.[2]) return no('No puedes hacer eso.');
    const m = save.atlas.meet;
    const r = E.rng(`${save.seed}|decision|${save.fights++}`);
    const h = save.hero;
    const gold = (n) => { h.gold = Math.max(0, h.gold + n); };
    const xp = (n) => E.addXp(save, n);
    const check = (attr) => r() < Math.min(0.9, Math.max(0.2, 0.5 + (h.attributes[attr] - 4) * 0.12));
    const favour = (n) => { const g = save.gods.hermes || save.gods.poseidon; if (g) g.favour = Math.max(0, g.favour + n); };
    const fight = (prize, win) => {
      const sim = H.simulate(save, [m.foe], r, { threat: 0.85 });
      h.wounds = sim.maxHp - Math.max(1, sim.hp);
      if (sim.win) { gold(prize); xp(14); return `${win} +${prize} dracmas, +14 XP.`; }
      const lost = Math.round(h.gold * 0.1);
      gold(-lost);
      return `Sales perdiendo: llegas herido y sin ${lost} dracmas. No hay botín.`;
    };
    let text;
    if (m.kind === 'peaje') {
      if (i === 0) { gold(-data.toll); text = 'Cuentan las monedas y apartan la soga.'; }
      else if (i === 1) text = fight(data.toll, 'Se quedan sin peaje y sin bolsa.');
      else if (check('carisma')) { xp(10); text = 'Acabáis riendo y pasas gratis. +10 XP.'; }
      else { const paid = Math.min(h.gold, data.toll + 5); gold(-paid); text = `No les hace gracia. Pagas ${paid} dracmas.`; }
    } else if (m.kind === 'bestia') {
      if (i === 0) { const t = fight(6, 'Cae la bestia.'); if (/Cae la bestia/.test(t)) { save.materials.colmillo++; text = `${t} +1 colmillo.`; } else text = t; }
      else if (i === 1) { save.materials.piel--; xp(8); text = 'Come y se olvida de ti. +8 XP.'; }
      else if (check('destreza')) { xp(10); text = 'Pasas a sotavento sin que levante la cabeza. +10 XP.'; }
      else text = fight(0, 'Te descubre, pero sales de esta.');
    } else if (m.kind === 'viajero') {
      if (i === 0) { save.materials.hierba--; h.kleos++; gold(12); text = 'Se recupera y paga lo que puede. +1 kleos, +12 dracmas.'; }
      else if (i === 1) { xp(16); text = 'Te habla de rutas y precios hasta llegar. +16 XP.'; }
      else text = 'Su voz se queda atrás.';
    } else if (m.kind === 'caravana') {
      if (i === 0) { gold(30); xp(18); text = 'Empujas la rueda hasta el vado y cobras sin regatear. +30 dracmas, +18 XP.'; }
      else if (i === 1) { gold(-20); save.materials.piel += 2; text = 'Pieles buenas a precio de camino. +2 de piel.'; }
      else text = `El jefe suelta, entre quejas: «${(node ? require('./living.js') : root.LIVING).onTheRoad(save)}»`;
    } else if (m.kind === 'peregrinos') {
      if (i === 0) { xp(14); favour(6); text = 'Caminas con ellos hasta que se acaba la sombra. Te hablan de un dios que no esperabas. +14 XP.'; }
      else if (i === 1) { save.materials.piel--; h.kleos++; text = 'Alguien te toca la mano al aceptarlo. +1 kleos.'; }
      else text = 'Su fila se cierra detrás de ti sin ruido.';
    } else if (m.kind === 'cantor') {
      if (i === 0) { xp(16); text = 'Es peor poeta que lira, pero el final se te queda. +16 XP.'; }
      else if (i === 1) { gold(-8); h.kleos++; text = 'Te nombra en el último verso, mal medido. Alguien lo repetirá. +1 kleos.'; }
      else if (check('carisma')) { xp(22); text = 'Canta otra, mejor, y te sabes la letra al irte. +22 XP.'; }
      else text = 'Se ofende, canta la misma y vuelve a su lira.';
    } else if (m.kind === 'hoguera') {
      if (i === 0) { h.wounds = Math.max(0, h.wounds - 15); text = 'Comes caliente y duermes sin guardia. Te curas en parte.'; }
      else if (check('destreza')) { xp(18); text = 'Te enseñan a leer una huella vieja. +18 XP.'; }
      else text = 'Lo intentas, se ríen con cariño y no aprendes nada.';
    } else if (i === 0) { gold(-6); favour(12); xp(6); text = 'El humo sube recto. Los caminos te miran bien.'; }
    else if (i === 1) { h.wounds = Math.max(0, h.wounds - 20); text = 'Un rato de sombra y agua: te curas en parte.'; }
    else { gold(18); favour(-10); text = 'Guardas 18 dracmas. El altar se queda mirando.'; }
    save.atlas.meet = null;
    return yes(text);
  }


  const life = () => (typeof module !== 'undefined' ? require('./life.js') : root.LIFE);
  function travel(save, routeId) {
    const route = DATA.routes[routeId];
    if (!route) return no('Ruta desconocida.');
    const cost = fare(save, routeId);
    const length = days(save, routeId);
    if (save.hero.gold < cost) return no(`El pasaje cuesta ${cost} dracmas.`);
    if (save.dive) leaveRuin(save);
    const from = save.currentCityId;
    if (!route.ends.includes(from)) return no('Esa ruta no sale de aquí.');
    const to = route.ends.find((c) => c !== from);
    const r = E.rng(`${save.seed}|viaje|${save.fights++}`);
    const report = { ok: true, to, route: routeId, lines: [], gold: 0 };
    save.hero.gold -= cost;

    let beaten = false;
    if (!route.sea && r() < 0.3) myth().clue(save, 'hecate', 'camino');
    const guarded = life().effect(save).calm || [from, to].some((c) => DATA.lawOf(c, save).road);
    if (r() < route.ambush && !guarded && !myth().has(save, 'hermes') && !(routeId === 'mar' && gods().has(save, 'p_barco'))) {
      const before = H.stats(save).hp;
      const sim = H.simulate(save, route.foes, r);
      save.hero.wounds = sim.maxHp - Math.max(1, sim.hp);
      beaten = !sim.win;
      const who = route.foes.map((id) => DATA.enemies[id][0]).join(' y ');
      report.attack = { who, before, after: Math.max(1, sim.hp), win: sim.win };
      report.lines.push(`En el camino os cruzáis: ${who}. Se lucha. Tu vida pasa de ${before} a ${Math.max(1, sim.hp)}.`);
      if (sim.win) {
        const xp = sim.fights.reduce((n, f) => n + DATA.enemies[f.id][4], 0);
        const up = E.addXp(save, xp);
        report.lines.push(`Te salen al paso y los vences: +${xp} XP.${up ? ` Subes al nivel ${save.hero.level}.` : ''}`);
        notify(save, 'victoria', 'camino');
      } else {
        const lost = gods().hiddenFound(save) ? 0 : Math.round(save.hero.gold * 0.15);
        save.hero.gold -= lost;
        report.lines.push(`Te asaltan y llegas malherido. Pierdes ${lost} dracmas.`);
        notify(save, 'derrota');
      }
    } else report.lines.push('El viaje pasa sin sobresaltos.');
    if (route.shrine) {
      for (const [id, g] of Object.entries(save.gods)) if (g.favour > 0) gods().favour(save, id, 4, false);
      report.lines.push('Dejas algo en el altar de Nemea: los dioses que ya te miran lo notan.');
    }
    if (report.attack) { if (save.atlas) save.atlas.meet = null; } else encounter(save, route);
    for (let i = 0; i < length; i++) tick(save);
    if (routeId === 'mar') gods().deed(save, 'mar');
    arrive(save, to, report, beaten);
    save.chronicle.push(`Día ${save.worldDay}. Llega a ${DATA.cities[to].name} por ${route.name}.`);
    report.news = visibleNews(save).slice(0, 3).map((e) => e.text);
    return report;
  }

  // Lo que pasa al poner pie en un sitio, se llegue por tierra o por mar.
  function arrive(save, to, report = { lines: [] }, beaten = false) {
    save.currentCityId = to;
    (typeof module !== 'undefined' ? require('./diary.js') : root.DIARY).visit(save);
    if (!save.atlas || typeof save.atlas !== 'object') save.atlas = {};
    save.atlas.seen = { ...save.atlas.seen, [to]: 1 };
    gods().deed(save, 'viaje');
    (node ? require('./sagas.js') : root.SAGAS).tick(save);
    save.actionBlocksLeft = E.BLOCKS;
    for (const g of Object.values(save.gods)) g.offeredToday = 0;

    for (const c of save.contracts.filter((x) => x.to === to)) {
      if (c.type === 'escolta' && beaten) { report.lines.push(`La escolta «${c.title}» llega sin paga: os asaltaron.`); continue; }
      const paid = Math.round(c.gold * bonus(save, c));
      save.hero.gold += paid;
      save.merit += c.merit;
      save.hero.doxaByCity[to] = (save.hero.doxaByCity[to] || 0) + 1;
      report.lines.push(`Cumples «${c.title}»: +${paid} dracmas.`);
    }
    save.contracts = save.contracts.filter((x) => x.to !== to);
    return report;
  }

  // Camino más corto en días entre dos ciudades, por las rutas que existen.
  function path(save, to) {
    const from = save.currentCityId;
    const best = { [from]: { days: 0, cost: 0, legs: [] } };
    const open = new Set([from]);
    while (open.size) {
      const at = [...open].sort((a, b) => best[a].days - best[b].days || best[a].cost - best[b].cost)[0];
      open.delete(at);
      for (const [id, r] of Object.entries(DATA.routes)) {
        if (!r.ends.includes(at)) continue;
        const next = r.ends.find((c) => c !== at);
        const way = { days: best[at].days + days(save, id), cost: best[at].cost + fare(save, id), legs: [...best[at].legs, id] };
        const old = best[next];
        if (!old || way.days < old.days || (way.days === old.days && way.cost < old.cost)) { best[next] = way; open.add(next); }
      }
    }
    return best[to] || null;
  }

  // Encadena etapas y se detiene si el camino pide una decisión o sale mal.
  function travelTo(save, to) {
    const way = path(save, to);
    if (!way || !way.legs.length) return no('No hay camino por tierra ni por líneas de barco.');
    if (save.hero.gold < way.cost) return no(`El camino entero cuesta ${way.cost} dracmas.`);
    let report;
    const lines = [];
    for (const id of way.legs) {
      const res = travel(save, id);
      if (!res.ok) return report ? { ...report, lines } : res;
      report = res;
      lines.push(`${DATA.routes[id].name}: ${res.lines.join(' ')}`);
      if (save.atlas?.meet || (res.attack && !res.attack.win)) break;
    }
    if (report.to !== to) lines.push(`Te detienes en ${DATA.cities[report.to].name}. Desde aquí puedes seguir.`);
    return { ...report, lines };
  }

  // ---- tablón de encargos ----

  function board(save) {
    const city = save.currentCityId;
    // En las islas no hay tablón: no salen caminos.
    if (DATA.cities[city].isle) return [];
    const r = E.rng(`${save.seed}|tablon|${save.worldDay}|${city}`);
    const to = otherCity(city, E.rng(`${save.seed}|destino|${save.worldDay}|${city}`));
    const toName = DATA.cities[to].name;
    const zones = Object.keys(DATA.zones).filter((z) => DATA.zones[z].city === city && !DATA.zones[z].toll);
    const zone = (i) => zones[Math.min(i, zones.length - 1)];
    const hard = save.hero.level >= 6 ? 2 : save.hero.level >= 3 ? 1 : 0;
    const cargo = ['aceite', 'vasijas', 'tablillas', 'semillas'][Math.floor(r() * 4)];
    const list = [
      { tone: 'seguro', type: 'entrega', to, title: `Llevar ${cargo} a ${toName}`, gold: 30, merit: 2 },
      r() < 0.5
        ? { tone: 'equilibrado', type: 'ofrenda', god: Object.keys(DATA.gods)[Math.floor(r() * 3)], title: 'Ofrecer dos colmillos en el templo', gold: 18, merit: 3 }
        : { tone: 'equilibrado', type: 'caza', zone: zone(hard), title: `Limpiar un paso en ${DATA.zones[zone(hard)].name}`, gold: 22 + 10 * hard, merit: 3 },
      r() < 0.5
        ? { tone: 'arriesgado', type: 'escolta', to, title: `Escoltar a un mercader hasta ${toName}`, gold: 60, merit: 5 }
        : { tone: 'arriesgado', type: 'caza', zone: zone(hard + 1), title: `Traer pruebas desde ${DATA.zones[zone(hard + 1)].name}`, gold: 40 + 15 * hard, merit: 5 },
    ];
    return list.map((c, i) => ({ ...c, id: `${save.worldDay}-${city}-${i}`, taken: save.taken.includes(`${save.worldDay}-${city}-${i}`) }));
  }

  function takeContract(save, id) {
    const c = board(save).find((x) => x.id === id);
    if (!c || c.taken) return no('Ese encargo ya no está.');
    if (c.type === 'entrega' || c.type === 'escolta') {
      if (save.contracts.length >= 3) return no('Ya llevas tres encargos de viaje.');
      save.contracts.push({ id, type: c.type, to: c.to, title: c.title, gold: c.gold, merit: c.merit, deadline: save.worldDay + 9 });
      save.taken.push(id);
      return { ok: true, text: `Aceptado. Se cobra al llegar, antes del día ${save.worldDay + 5}.` };
    }
    if (save.actionBlocksLeft < 1) return NO_BLOCKS;
    if (c.type === 'ofrenda') {
      if (save.materials.colmillo < 2) return no('Necesitas 2 colmillos.');
      save.materials.colmillo -= 2;
      gods().favour(save, c.god, 25);
      save.actionBlocksLeft--;
    } else {
      const res = H.hunt(save, c.zone, 'encargo');
      if (!res.ok) return res;
      if (!res.win) return { ...res, contract: c };
      save.taken.push(id);
      pay(save, c);
      return { ...res, contract: c };
    }
    save.taken.push(id);
    pay(save, c);
    return { ok: true, text: `Cumplido: +${c.gold} dracmas y +25 de favor de ${DATA.gods[c.god][0]}.` };
  }

  function pay(save, c) {
    if (save.currentCityId === 'corinto' && people().has(save, 'nikandra', 4)) c.gold = Math.round(c.gold * 1.1);
    save.hero.gold += c.gold;
    save.merit += c.merit;
    save.hero.doxaByCity[save.currentCityId] = (save.hero.doxaByCity[save.currentCityId] || 0) + 1;
  }

  // ---- arena y escalera ----

  // Instantánea del rival: sus números salen de su nivel.
  const rivalSpec = (save, id) => {
    const l = save.rivals[id].level;
    return [DATA.rivals[id][0], 46 + 8 * (l - 1), Math.round((9 + l * 1.5) * (gods().has(save, 'a_celos') ? 0.85 : 1)), Math.floor(2 + l / 2), 14 + 4 * l, 0, DATA.rivals[id][5]];
  };

  function arenaOdds(save, id) {
    let wins = 0;
    for (let i = 0; i < 60; i++) if (H.simulate(save, [rivalSpec(save, id)], E.rng(`${save.seed}|duelo|${id}|${i}`), { fresh: true }).win) wins++;
    return wins / 60;
  }

  function arena(save, id) {
    const rv = save.rivals[id];
    if (!rv || rv.city !== save.currentCityId) return no('Ese rival no está en la ciudad.');
    if (save.arenaFights >= 3) return no('La arena cierra por hoy: tres combates.');
    if (save.actionBlocksLeft < 1) return NO_BLOCKS;
    save.actionBlocksLeft--;
    save.arenaFights++;
    const spec = rivalSpec(save, id);
    // Combate a primera sangre: no deja heridas.
    const sim = H.simulate(save, [spec], E.rng(`${save.seed}|pelea|${save.fights++}`), { fresh: true });
    const out = { ok: true, mode: 'arena', ...sim, hp: sim.hp, loot: [], gold: 0, xp: 0, titles: [], levelUp: 0, lost: 0, rival: id };
    if (sim.win) {
      out.gold = 8 + 2 * rv.level;
      out.xp = spec[4];
      save.hero.gold += out.gold;
      save.merit += 2;
      rv.losses++;
      out.levelUp = E.addXp(save, out.xp) ? save.hero.level : 0;
      notify(save, 'victoria', 'arena');
    } else {
      rv.merit += 2;
      rv.wins++;
      notify(save, 'derrota');
    }
    return out;
  }

  const ladder = (save) =>
    [{ id: 'yo', name: save.hero.name, merit: save.merit }, ...Object.entries(DATA.rivals).map(([id, d]) => ({ id, name: d[0], merit: save.rivals[id].merit }))]
      .sort((a, b) => b.merit - a.merit);

  // ---- festivales ----

  const festivalIn = (f, day) => (((f.day - day) % DATA.festivalPeriod) + DATA.festivalPeriod) % DATA.festivalPeriod;
  // Abierto el día señalado y el siguiente.
  const festivalOpen = (f, day) => festivalIn(f, day) === 0 || festivalIn(f, day - 1) === 0;
  const nextFestival = (day) => Object.entries(DATA.festivals)
    .map(([id, f]) => ({ id, ...f, in: festivalOpen(f, day) ? 0 : festivalIn(f, day) }))
    .sort((a, b) => a.in - b.in)[0];

  const festivalKey = (save, id) => `${id}:${Math.floor((save.worldDay - DATA.festivals[id].day + 1) / DATA.festivalPeriod)}`;
  const entered = (save, id, contest) => save.contested.includes(`${festivalKey(save, id)}:${contest}`);

  function compete(save, id, contest) {
    const f = DATA.festivals[id];
    const c = DATA.contests[contest];
    if (!f || !c || f.city !== save.currentCityId || !festivalOpen(f, save.worldDay)) return no('El festival no está abierto aquí.');
    if (entered(save, id, contest)) return no('Ya competiste en esta prueba.');
    if (save.actionBlocksLeft < 1) return NO_BLOCKS;
    save.actionBlocksLeft--;
    save.contested = [...save.contested, `${festivalKey(save, id)}:${contest}`].slice(-12);
    const r = E.rng(`${save.seed}|fiesta|${festivalKey(save, id)}|${contest}`);
    const h = save.hero;
    const skill = c[1].reduce((n, k) => n + h.attributes[k], 0) / c[1].length;
    const mine = skill * 2 + h.level + r() * 10;
    // Compiten cinco: primero los que están en la ciudad.
    const field = Object.keys(DATA.rivals).map((rid) => [rid, (save.rivals[rid].city === save.currentCityId ? 0 : 1) + r()]).sort((a, b) => a[1] - b[1]).slice(0, 5);
    const others = field.map(([rid]) => ({ name: DATA.rivals[rid][0], score: 6 + save.rivals[rid].level * 1.6 + r() * 10 }));
    const place = 1 + others.filter((o) => o.score > mine).length;
    let text = `Quedas en el puesto ${place} de 6 en ${c[0].toLowerCase()}.`;
    if (place === 1) {
      h.gold += 40; h.kleos += 2; save.merit += 5;
      if (f.god) gods().favour(save, f.god, 20);
      if (!h.titles.includes(f.title)) h.titles.push(f.title);
      save.chronicle.push(`Día ${save.worldDay}. Vence en ${c[0].toLowerCase()} en las fiestas de ${DATA.cities[f.city].name}.`);
      text += ' Te coronan: +40 dracmas y +2 kleos.';
    } else if (place === 2) {
      h.gold += 15; save.merit += 2;
      text += ' Recibes 15 dracmas.';
    } else text += ` Ganó ${others.sort((a, b) => b.score - a.score)[0].name}.`;
    return { ok: true, text };
  }

  // ---- ruina de tres pisos ----

  function enterRuin(save) {
    if (save.currentCityId !== DATA.ruin.city) return no('La ruina está en otra ciudad.');
    if (save.dive) return no('Ya estás dentro.');
    if (save.actionBlocksLeft < 1) return NO_BLOCKS;
    save.actionBlocksLeft--;
    save.dive = { floor: 0, gold: 0, items: [] };
    return { ok: true, text: 'Bajas los primeros escalones.' };
  }

  // Modificadores del piso que viene: el agua resta esquiva; el jefe golpea primero.
  const floorMods = (floor) => ({ dodge: -0.05 * floor, ambush: DATA.ruin.floors[floor][0] === DATA.ruin.boss });

  function ruinOdds(save) {
    const floor = save.dive ? save.dive.floor : 0;
    let wins = 0;
    for (let i = 0; i < 60; i++) if (H.simulate(save, DATA.ruin.floors[floor], E.rng(`${save.seed}|ruina|${floor}|${i}`), floorMods(floor)).win) wins++;
    return wins / 60;
  }

  function descend(save) {
    const d = save.dive;
    if (!d) return no('No estás en la ruina.');
    if (d.floor >= 2) return no('Al guardián se le vence en duelo.');
    const floor = d.floor;
    const sim = H.simulate(save, DATA.ruin.floors[floor], E.rng(`${save.seed}|pelea|${save.fights++}`), floorMods(floor));
    const out = { ok: true, mode: 'ruina', ...sim, loot: [], gold: 0, xp: 0, titles: [], levelUp: 0, lost: 0, floor: floor + 1 };
    for (const f of sim.fights) {
      const b = (save.bestiary[f.id] = save.bestiary[f.id] || { seen: 0, kills: 0 });
      b.seen++;
      if (!f.win) continue;
      b.kills++;
      out.xp += DATA.enemies[f.id][4];
      out.gold += DATA.enemies[f.id][5];
    }
    save.hero.wounds = sim.maxHp - Math.max(1, sim.hp);
    out.levelUp = E.addXp(save, out.xp) ? save.hero.level : 0;
    if (!sim.win) {
      // Caer cuesta lo que no habías sacado: la mitad del oro y los objetos.
      save.hero.gold += Math.floor(d.gold / 2);
      out.lost = Math.ceil(d.gold / 2);
      out.gold = 0;
      save.dive = null;
      notify(save, 'derrota');
      return out;
    }
    d.gold += out.gold;
    d.items.push(DATA.ruin.loot[floor]);
    d.floor++;
    notify(save, 'victoria', 'ruina');
    return out;
  }

  // El guardián cae en duelo: se suma su parte y sales con todo.
  function finishRuin(save) {
    const d = save.dive;
    const id = DATA.ruin.boss;
    const [, , , , xp, gold] = DATA.enemies[id];
    const b = (save.bestiary[id] = save.bestiary[id] || { seen: 0, kills: 0 });
    b.seen++;
    b.kills++;
    d.gold += gold;
    d.items.push(DATA.ruin.loot[2]);
    const total = d.gold;
    notify(save, 'victoria', 'ruina');
    const got = leaveRuin(save);
    const titles = [];
    if (!save.hero.titles.includes(DATA.ruin.title)) { save.hero.titles.push(DATA.ruin.title); titles.push(DATA.ruin.title); }
    save.hero.kleos += 3;
    save.merit += 5;
    gods().feat(save, 'poseidon');
    save.chronicle.push(`Día ${save.worldDay}. Llega al fondo de las ${DATA.ruin.name}.`);
    E.addXp(save, xp);
    return { loot: got.loot, titles, gains: [`+${total} dracmas`, `+${xp} XP`] };
  }

  function leaveRuin(save) {
    const d = save.dive;
    if (!d) return no('No estás en la ruina.');
    const r = E.rng(`${save.seed}|botin|${save.fights++}`);
    const loot = d.items.map((rarity) => H.giveItem(save, rarity, r));
    save.hero.gold += d.gold;
    save.dive = null;
    return { ok: true, loot, text: `Sales con ${d.gold} dracmas y ${loot.length} ${loot.length === 1 ? 'objeto' : 'objetos'}: ${loot.map((l) => DATA.items[l.id][0]).join(', ') || 'nada más'}.` };
  }

  const WORLD = { path, travelTo, meetOptions, meetChoose, arrive, neighbors, finishRuin, days, fare, tier, tell, visibleNews, notify, takeWork, tick, travel, board, takeContract, rivalSpec, arena, arenaOdds, ladder, festivalIn, festivalOpen, nextFestival, entered, compete, enterRuin, descend, leaveRuin, ruinOdds, otherCity };
  if (node) module.exports = WORLD;
  else root.WORLD = WORLD;
})(this);
