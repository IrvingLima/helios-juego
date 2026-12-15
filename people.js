// Etapa 3: vínculos, promesas, secretos, compañera, mascota y buzón. Sin DOM.
(function (root) {
  const node = typeof module !== 'undefined';
  if (node) require('./data4.js');
  const DATA = node ? require('./data.js') : root.DATA;
  const E = node ? require('./engine.js') : root.ENGINE;

  const crew = () => (node ? require('./crew.js') : root.CREW);
  const gods = () => (node ? require('./divine.js') : root.DIVINE);
  const no = (text) => ({ ok: false, text });
  const yes = (text) => ({ ok: true, text });
  const NO_BLOCKS = no('No te quedan bloques hoy. Duerme para seguir.');

  const fresh = (id) => ({ name: DATA.people[id].name, score: 0, reasons: [], seen: 0, talked: 0, shared: 0, gifts: 0, secret: null, promise: null });
  const levelOf = (score) => DATA.bondSteps.filter((n) => score >= n).length;
  const level = (save, id) => levelOf(save.relationships[id]?.score || 0);
  const has = (save, id, n) => level(save, id) >= n;

  function letter(save, from, text) {
    save.mail = [{ day: save.worldDay, from, text, read: false }, ...save.mail].slice(0, 30);
  }

  // Todo cambio de afinidad deja una razón a la vista.
  function gain(save, id, points, reason) {
    const b = (save.relationships[id] = save.relationships[id] || fresh(id));
    b.score = Math.max(0, Math.min(100, b.score + points));
    b.reasons = [`${points >= 0 ? '+' : ''}${points}. ${reason}`, ...b.reasons].slice(0, 12);
    unlock(save, id);
  }

  // Cada nivel se celebra una sola vez, aunque el vínculo baje y vuelva a subir.
  function unlock(save, id) {
    const b = save.relationships[id];
    const p = DATA.people[id];
    while (b.seen < levelOf(b.score)) {
      b.seen++;
      letter(save, p.name, `${p.scenes[b.seen - 1]} (${p.perks[b.seen - 1]})`);
      if (id === 'peirene' && b.seen === 1) save.materials.hierba += 2;
      if (b.seen === 2 && !save.keepsakes.includes(id)) save.keepsakes.push(id);
      if (b.seen === 4) {
        gods().feat(save, 'afrodita');
        save.hero.kleos += 2;
        save.chronicle.push(`Día ${save.worldDay}. Sella su vínculo con ${p.name}.`);
      }
    }
  }

  function present(save, id) {
    const p = DATA.people[id];
    if (id === 'alke' && save.companion) return !save.companion.errand;
    const v = save.living.visitors.find((q) => q.id === id && q.until >= save.worldDay);
    if (v) return v.city === save.currentCityId;
    return p.city === save.currentCityId && save.worldDay % p.when[0] !== p.when[1];
  }

  // Dónde está hoy: su ciudad, o la que visita.
  const cityOf = (save, id) => save.living.visitors.find((q) => q.id === id && q.until >= save.worldDay)?.city || DATA.people[id].city;

  const placeNow = (save, id) => {
    const p = DATA.people[id];
    if (cityOf(save, id) !== p.city) return ['agora', 'agora', 'taberna', 'taberna'][Math.max(0, Math.min(3, 4 - save.actionBlocksLeft))];
    return p.spots ? p.spots[Math.max(0, Math.min(3, 4 - save.actionBlocksLeft))] : p.place;
  };

  function meet(save, id) {
    if (!DATA.people[id] || save.relationships[id]) return no('Ya os conocéis.');
    if (!present(save, id)) return no('No está aquí.');
    gain(save, id, 10, 'Os presentasteis.');
    return yes(DATA.people[id].talk[0]);
  }

  const known = (save, id) => (save.relationships[id] && present(save, id) ? save.relationships[id] : null);

  function talk(save, id) {
    const b = known(save, id);
    if (!b) return no('No está aquí.');
    const lines = DATA.people[id].talk;
    const line = lines[save.worldDay % lines.length];
    if (b.talked !== save.worldDay) {
      b.talked = save.worldDay;
      gain(save, id, 3, 'Charlasteis.');
      if (DATA.people[id].herb && level(save, id) >= 1) save.materials.hierba++;
    }
    const aside = crew().comment(save, id);
    return yes(aside ? `${line} ${aside}` : line);
  }

  // Actividad compartida (también el simposio en casa): es lo que más une.
  function share(save, id) {
    const b = known(save, id);
    if (!b) return no('No está aquí.');
    if (b.shared === save.worldDay) return no('Por hoy ya basta. Vuelve mañana.');
    if (save.actionBlocksLeft < 1) return NO_BLOCKS;
    save.actionBlocksLeft--;
    b.shared = save.worldDay;
    const points = gods().has(save, 'a_puertas') ? 15 : 10;
    gain(save, id, points, `${DATA.people[id].with}.`);
    gods().deed(save, 'compartir');
    E.addXp(save, 10);
    return yes(`+${points} de vínculo y +10 XP.`);
  }

  function gift(save, id) {
    const b = known(save, id);
    if (!b) return no('No está aquí.');
    const mat = DATA.people[id].gift;
    if (b.gifts >= 3) return no('Más regalos ya no cambian nada.');
    if (save.materials[mat] < 1) return no(`Necesitas 1 de: ${DATA.materials[mat][0].toLowerCase()}.`);
    save.materials[mat]--;
    b.gifts++;
    gain(save, id, 5, `Le regalaste ${DATA.materials[mat][0].toLowerCase()}.`);
    return yes('Lo agradece.');
  }

  function promise(save, id, sworn) {
    const b = known(save, id);
    if (!b) return no('No está aquí.');
    if (b.promise && b.promise.status !== 'rota') return no('Ya hay una palabra dada.');
    b.promise = { status: 'activa', sworn: !!sworn, progress: 0, deadline: save.worldDay + DATA.people[id].promise.days };
    return yes(sworn ? 'Juras por la Estigia. No hay vuelta atrás.' : 'Das tu palabra.');
  }

  function keep(save, id) {
    const b = save.relationships[id];
    b.promise.status = 'cumplida';
    gain(save, id, 20, b.promise.sworn ? 'Cumpliste tu juramento.' : 'Cumpliste tu promesa.');
    if (b.promise.sworn) {
      save.hero.kleos += 3;
      if (save.patron !== 'ninguno') gods().favour(save, save.patron, 10);
    }
    gods().deed(save, 'palabra');
  }

  function deliver(save, id) {
    const b = known(save, id);
    const p = DATA.people[id]?.promise;
    if (!b || b.promise?.status !== 'activa' || p.kind !== 'mat') return no('No hay nada que entregar.');
    if (save.materials[p.mat] < p.n) return no(`Te faltan: necesitas ${p.n} de ${DATA.materials[p.mat][0].toLowerCase()}.`);
    save.materials[p.mat] -= p.n;
    keep(save, id);
    return yes('Palabra cumplida.');
  }

  // Lo llama el mundo tras cada combate ganado fuera de la arena.
  function victory(save) {
    for (const [id, b] of Object.entries(save.relationships)) {
      const p = DATA.people[id].promise;
      if (b.promise?.status === 'activa' && p.kind === 'victorias' && ++b.promise.progress >= p.n) {
        keep(save, id);
        letter(save, DATA.people[id].name, '«Lo has cumplido. Me he enterado.»');
      }
    }
    crew().victory(save);
  }

  function secret(save, id, reveal) {
    const b = known(save, id);
    if (!b || !has(save, id, 3) || b.secret) return no('No hay secreto que decidir.');
    const [, reward, how] = DATA.people[id].secret;
    b.secret = reveal ? 'revelado' : 'guardado';
    if (!reveal) {
      gain(save, id, 10, 'Guardaste su secreto.');
      return yes('Se queda entre vosotros.');
    }
    save.hero.gold += reward;
    gain(save, id, -40, 'Contaste su secreto.');
    save.divine.hubris++;
    if (id === 'dexios') save.curse = id;
    crew().opinion(save, 'secreto');
    return yes(`${how} +${reward} dracmas.${id === 'dexios' ? ' Zeus Xenios no olvida a quien traiciona a su huésped.' : ''}`);
  }

  function purify(save) {
    if (!save.curse && !save.divine.wrath && !save.divine.hubris) return no('No cargas ninguna mancha.');
    const cost = Math.round(DATA.curse.cost * DATA.price[save.config.dificultad]);
    if (save.hero.gold < cost) return no(`La purificación cuesta ${cost} dracmas.`);
    if (save.actionBlocksLeft < 1) return NO_BLOCKS;
    save.actionBlocksLeft--;
    save.hero.gold -= cost;
    save.curse = null;
    save.divine.wrath = null;
    save.divine.hubris = 0;
    return yes('El agua lustral se lleva la mancha.');
  }

  function drink(save) {
    if (!has(save, 'peirene', 2) || !present(save, 'peirene')) return no('La fuente no te responde.');
    if (save.drank === save.worldDay) return no('Ya bebiste hoy.');
    save.drank = save.worldDay;
    save.hero.wounds = 0;
    return yes('El agua está helada. Las heridas se cierran.');
  }

  // ---- compañera y mascota ----

  const fights = (save) => crew().fights(save);
  const recruit = (save, id) => crew().recruit(save, id);
  const errand = (save, what, id) => crew().errand(save, what, id);

  function adopt(save, name) {
    if (save.pet) return no('Ya tienes perro.');
    const clean = String(name || '').trim().slice(0, 16) || 'Lykas';
    save.pet = { name: clean, bond: 0, gathers: 0, kind: null };
    save.chronicle.push(`Día ${save.worldDay}. Recoge un cachorro y lo llama ${clean}.`);
    return yes(`${clean} te huele los tobillos y decide quedarse.`);
  }

  // Piezas extra al recolectar.
  const gatherBonus = (save) => (has(save, 'alke', 1) ? 1 : 0) + (save.pet ? (save.pet.kind === 'sabueso' ? 2 : 1) : 0) + (gods().has(save, 'h_mano') ? 1 : 0);

  // ---- el paso de los días ----

  function tick(save) {
    const r = E.rng(`${save.seed}|gente|${save.worldDay}`);
    crew().tick(save);
    (node ? require('./sagas.js') : root.SAGAS).tick(save);
    for (const [id, b] of Object.entries(save.relationships)) {
      unlock(save, id);
      if (b.promise?.status !== 'activa' || save.worldDay <= b.promise.deadline) continue;
      b.promise.status = 'rota';
      gain(save, id, Math.round((b.promise.sworn ? -25 : -10) * (gods().has(save, 'a_perdon') ? 0.5 : 1)), b.promise.sworn ? 'Rompiste tu juramento.' : 'No cumpliste tu promesa.');
      if (b.promise.sworn) {
        save.curse = id;
        save.divine.hubris += 2;
        letter(save, 'La Estigia', 'Juraste en vano. Algo pesa en tu brazo hasta que te purifiques en un templo.');
      }
    }
    const ids = Object.keys(save.relationships).filter((id) => has(save, id, 1));
    if (save.worldDay % 4 === 0 && ids.length) {
      const id = ids[Math.floor(r() * ids.length)];
      letter(save, DATA.people[id].name, DATA.people[id].letters[Math.floor(r() * 2)]);
    }
  }

  const unread = (save) => save.mail.filter((m) => !m.read).length;

  const PEOPLE = { cityOf, placeNow, fresh, level, has, present, letter, gain, meet, talk, share, gift, promise, deliver, victory, secret, purify, drink, fights, recruit, errand, adopt, gatherBonus, tick, unread };
  if (node) module.exports = PEOPLE;
  else root.PEOPLE = PEOPLE;
})(this);
