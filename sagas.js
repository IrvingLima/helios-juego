// Etapa 9: sagas, trabajos con juez, profecías y lecciones. Sin DOM.
(function (root) {
  const node = typeof module !== 'undefined';
  if (node) require('./regions.js');
  const DATA = node ? require('./data.js') : root.DATA;
  const E = node ? require('./engine.js') : root.ENGINE;
  const lazy = (file, name) => () => (node ? require(file) : root[name]);
  const people = lazy('./people.js', 'PEOPLE');
  const gods = lazy('./divine.js', 'DIVINE');
  const crew = lazy('./crew.js', 'CREW');
  const duel = lazy('./duel.js', 'DUEL');

  const no = (text) => ({ ok: false, text });
  const yes = (text, extra) => ({ ok: true, text, ...extra });
  const NO_BLOCKS = no('No te quedan bloques hoy. Duerme para seguir.');
  const price = (save, n) => Math.round(n * DATA.price[save.config.dificultad]);
  const note = (save, from, text) => people().letter(save, from, text);

  const picks = (save, id) => save.sagas[id] || [];
  const done = (save, id) => picks(save, id).length >= DATA.sagas[id].acts.length;

  // El acto en curso, con la frase que depende de lo que ya decidiste.
  function current(save, id) {
    if (done(save, id)) return null;
    const n = picks(save, id).length;
    const act = DATA.sagas[id].acts[n];
    const echo = act.echo?.[picks(save, id)[n - 1]];
    return { ...act, n, echo: echo || null };
  }

  const troy = lazy('./troy.js', 'TROY');
  // Un acto de la guerra solo se abre cuando la guerra llega a ese momento.
  const ready = (save, act) => !act.phase || troy().phase(save) >= act.phase;
  const can = (save, effect) => (!effect.side || troy().side(save) === effect.side) && (!effect.cost || save.hero.gold >= price(save, effect.cost)) &&
    Object.entries(effect.mat || {}).every(([k, n]) => save.materials[k] >= n) && (!effect.maze || save.sea.maze >= DATA.maze.rooms);

  function give(save, effect) {
    const gains = [];
    if (effect.cost) save.hero.gold -= price(save, effect.cost);
    if (effect.thread) save.sea.thread = true;
    if (effect.war) troy().apply(save, effect.war);
    if (effect.push) troy().push(save, effect.push);
    for (const [k, n] of Object.entries(effect.mat || {})) save.materials[k] -= n;
    if (effect.gold) { save.hero.gold += effect.gold; gains.push(`+${effect.gold} dracmas`); }
    if (effect.kleos) { save.hero.kleos += effect.kleos; gains.push(`+${effect.kleos} kleos`); }
    if (effect.hubris) { save.divine.hubris += effect.hubris; gains.push(`+${effect.hubris} de hibris`); }
    if (effect.item) {
      save.inventory.push({ uid: save.nextUid++, id: effect.item, plus: 0 });
      if (!save.found.includes(effect.item)) save.found.push(effect.item);
      gains.push(DATA.items[effect.item][0]);
    }
    if (effect.god) { gods().favour(save, effect.god[0], effect.god[1], false); gains.push(`+${effect.god[1]} favor de ${DATA.gods[effect.god[0]][0]}`); }
    return gains;
  }

  function advance(save, id, choice) {
    const saga = DATA.sagas[id];
    const act = current(save, id);
    const [label, text, effect] = act.options[choice];
    const gains = give(save, effect);
    (save.sagas[id] ||= []).push(choice);
    save.chronicle.push(`Día ${save.worldDay}. ${saga.name}, ${act.title.toLowerCase()}: «${label}».`);
    if (done(save, id)) {
      save.chronicle.push(`Día ${save.worldDay}. Termina la saga: ${saga.name}.`);
      gods().feat(save, 'atenea');
      E.addXp(save, 250);
      gains.push('+250 XP', 'Saga terminada');
    }
    return { text, gains };
  }

  function choose(save, id, choice) {
    const saga = DATA.sagas[id];
    if (!saga) return no('No existe esa saga.');
    if (save.currentCityId !== saga.city) return no('Eso se decide en otra ciudad.');
    const act = current(save, id);
    const option = act?.options[choice];
    if (!option) return no('Esa decisión ya está tomada.');
    if (!ready(save, act)) return no('Aún no ha llegado ese momento de la guerra.');
    const [, text, effect] = option;
    if (effect.fight) return no('Eso se decide peleando.');
    if (!can(save, effect)) return no('No tienes lo que hace falta.');
    if (effect.wounds) {
      const max = lazy('./hunt.js', 'HUNT')().stats(save).maxHp;
      save.hero.wounds = Math.min(max - 1, save.hero.wounds + Math.round(max * effect.wounds));
    }
    if (effect.retry) return yes(text);
    const out = advance(save, id, choice);
    return yes(out.text, { gains: out.gains });
  }

  // ---- duelos de reto: el combate de una saga o un trabajo ----

  function challenge(save, ref) {
    const [kind, id, choice] = String(ref).split(':');
    let foe;
    let soften = 1;
    if (kind === 'saga') {
      const saga = DATA.sagas[id];
      const effect = saga && current(save, id)?.options[choice]?.[2];
      if (!effect?.fight || !can(save, effect) || !ready(save, current(save, id)) || save.currentCityId !== saga.city) return no('Ahora no hay nada contra lo que pelear.');
      foe = effect.fight;
      const [act, pick, mult] = effect.soften || [];
      if (mult && picks(save, id)[act] === pick) soften = mult;
    } else {
      const labor = DATA.labors[id];
      if (!labor || save.currentCityId !== labor.city) return no('Ese trabajo se juzga en otra ciudad.');
      if (save.labors.includes(id)) return no('Ese trabajo ya está aceptado.');
      if (save.hero.level < labor.min) return no(`Pide nivel ${labor.min}.`);
      foe = labor.foe;
    }
    const res = duel().start(save, foe, 'reto', ref);
    if (res.ok && soften < 1) save.duel.foe = Math.ceil(save.duel.foe * soften);
    return res;
  }

  // Lo llama el duelo al vencer.
  function won(save, d) {
    const [kind, id, choice] = d.ref.split(':');
    if (kind === 'saga') {
      const out = advance(save, id, Number(choice));
      return { lines: [...d.log, out.text], gains: out.gains };
    }
    if (kind === 'titan') return (node ? require('./deep.js') : root.DEEP).won(save, d);
    const labor = DATA.labors[id];
    if (!labor.ok(d, { company: crew().fights(save) })) {
      return { lines: [...d.log, `${labor.judge}: «Muerta está. Pero no como se mandó. Vuelve cuando quieras.»`], gains: [] };
    }
    save.labors.push(id);
    const gains = give(save, labor.prize);
    gods().feat(save, 'hermes');
    E.addXp(save, DATA.enemies[labor.foe][4]);
    save.chronicle.push(`Día ${save.worldDay}. ${labor.judge} aceptan el trabajo: ${labor.name}.`);
    return { lines: [...d.log, `${labor.judge}: «Aceptado. Se hizo como se mandó.»`], gains: [...gains, `+${DATA.enemies[labor.foe][4]} XP`] };
  }

  // ---- Delfos ----

  const watch = {
    piel: (s) => s.materials.piel,
    ciudad: (s) => s.currentCityId,
    herida: (s) => s.hero.wounds,
    fama: (s) => s.hero.kleos,
    oro: (s) => s.hero.gold,
    nivel: (s) => s.hero.level,
  };
  const fulfilled = (kind, now, base) => (kind === 'ciudad' ? now !== base : now >= base + (kind === 'fama' ? 3 : kind === 'oro' ? 60 : 1));

  function consult(save) {
    if (save.currentCityId !== 'delfos') return no('La Pitia habla en Delfos.');
    if (save.prophecy) return no('Aún no se ha cumplido la anterior.');
    if (save.actionBlocksLeft < 1) return NO_BLOCKS;
    const cost = price(save, DATA.prophecyCost);
    if (save.hero.gold < cost) return no(`La consulta cuesta ${cost} dracmas.`);
    save.actionBlocksLeft--;
    save.hero.gold -= cost;
    const r = E.rng(`${save.seed}|pitia|${save.fights++}`);
    const i = Math.floor(r() * DATA.prophecies.length);
    const kind = DATA.prophecies[i].kind;
    save.prophecy = { i, day: save.worldDay, base: watch[kind](save) };
    return yes(DATA.prophecies[i].text);
  }

  // Cada amanecer y cada viaje.
  function tick(save) {
    const p = save.prophecy;
    if (!p) return;
    const { kind, text, reading } = DATA.prophecies[p.i];
    if (!fulfilled(kind, watch[kind](save), p.base)) return;
    save.prophecy = null;
    save.hero.kleos += 2;
    gods().feat(save, 'apolo');
    E.addXp(save, 60);
    note(save, 'La Pitia', `${text} Se ha cumplido. ${reading} +2 kleos y +60 XP.`);
    save.chronicle.push(`Día ${save.worldDay}. Se cumple la palabra de Delfos.`);
  }

  // ---- Quirón ----

  function learn(save, id) {
    const lesson = DATA.lessons[id];
    if (!lesson) return no('Eso no se enseña.');
    if (save.currentCityId !== 'yolco') return no('Quirón enseña en el Pelión.');
    if (save.lessons.includes(id)) return no('Ya lo aprendiste.');
    if (save.hero.level < lesson.min) return no(`Quirón pide nivel ${lesson.min}.`);
    if (save.actionBlocksLeft < 1) return NO_BLOCKS;
    if (!can(save, lesson)) return no('Te faltan materiales.');
    for (const [k, n] of Object.entries(lesson.mat)) save.materials[k] -= n;
    save.actionBlocksLeft--;
    save.lessons.push(id);
    save.chronicle.push(`Día ${save.worldDay}. Aprende de Quirón: ${lesson.name.toLowerCase()}.`);
    return yes(`${lesson.name}: ${lesson.text}`);
  }

  const here = (save) => ({
    sagas: Object.keys(DATA.sagas).filter((id) => DATA.sagas[id].city === save.currentCityId),
    labors: Object.keys(DATA.labors).filter((id) => DATA.labors[id].city === save.currentCityId),
    oracle: save.currentCityId === 'delfos',
    lessons: save.currentCityId === 'yolco',
  });

  const SAGAS = { picks, done, current, ready, can, choose, challenge, won, consult, tick, learn, here, price };
  if (node) module.exports = SAGAS;
  else root.SAGAS = SAGAS;
})(this);
