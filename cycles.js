// Etapa 19: historias largas. Tus decisiones dejan marcas que cambian cómo te tratan en las ciudades y lo que cuentan después. Sin DOM.
(function (root) {
  const node = typeof module !== 'undefined';
  if (node) require('./regions.js');
  const DATA = node ? require('./data.js') : root.DATA;
  const E = node ? require('./engine.js') : root.ENGINE;

  const no = (text) => ({ ok: false, text });
  const yes = (text) => ({ ok: true, text });
  const NO_BLOCKS = no('No te quedan bloques hoy. Duerme para seguir.');
  const state = () => ({ cycles: {}, trato: {} });
  const CAP = 5;

  const marks = (save) => Object.values(save.tales.cycles).flatMap((c) => c.marks);
  const trato = (save, city) => Math.max(-CAP, Math.min(CAP, save.tales.trato[city] || 0));
  const prog = (save, id) => save.tales.cycles[id] || { ch: 0, done: false, marks: [], day: -99 };
  const chapter = (save, id) => DATA.cycles[id].chapters[prog(save, id).ch];

  // Qué historias puedes vivir hoy aquí.
  function available(save) {
    return Object.entries(DATA.cycles).filter(([id, C]) => {
      const p = prog(save, id);
      return !p.done && save.hero.level >= C.min && chapter(save, id).city === save.currentCityId && save.worldDay >= p.day + C.gap;
    }).map(([id]) => id);
  }

  // Cuándo y dónde sigue, para quien no sepa por dónde va.
  const next = (save, id) => {
    const C = DATA.cycles[id], p = prog(save, id);
    if (p.done) return null;
    return { city: chapter(save, id).city, days: Math.max(0, p.day + C.gap - save.worldDay), level: C.min };
  };

  const echoes = (save, id) => {
    const ch = chapter(save, id), m = marks(save);
    return Object.entries(ch.echo || {}).filter(([k]) => m.includes(k)).map(([, t]) => t);
  };

  const optionOk = (save, o) => (!o.needs || marks(save).includes(o.needs)) && (!(o.gold < 0) || save.hero.gold >= -o.gold);

  function choose(save, id, i) {
    const C = DATA.cycles[id];
    if (!C || !available(save).includes(id)) return no('Esa historia no sigue aquí ahora.');
    const o = chapter(save, id).options[i];
    if (!o) return no('No puedes hacer eso.');
    if (!optionOk(save, o)) return no(o.needs && !marks(save).includes(o.needs) ? o.hint : 'No te alcanza.');
    if (save.actionBlocksLeft < 1) return NO_BLOCKS;
    save.actionBlocksLeft--;
    const p = save.tales.cycles[id] ||= { ch: 0, done: false, marks: [], day: -99 };
    const h = save.hero, gains = [];
    if (o.gold) { h.gold = Math.max(0, h.gold + o.gold); gains.push(`${o.gold > 0 ? '+' : ''}${o.gold} dracmas`); }
    if (o.kleos) { h.kleos += o.kleos; gains.push(`+${o.kleos} kleos`); }
    if (o.xp) { E.addXp(save, o.xp); gains.push(`+${o.xp} XP`); }
    for (const [city, n] of Object.entries(o.trato || {})) {
      save.tales.trato[city] = Math.max(-CAP, Math.min(CAP, (save.tales.trato[city] || 0) + n));
      gains.push(`${n > 0 ? 'te miran mejor' : 'te miran peor'} en ${DATA.cities[city].name}`);
    }
    if (o.mark && !p.marks.includes(o.mark)) p.marks.push(o.mark);
    p.ch++; p.day = save.worldDay;
    let end = '';
    if (p.ch >= C.chapters.length) {
      p.done = true;
      if (!h.titles.includes(C.title)) h.titles.push(C.title);
      save.chronicle.push(`Día ${save.worldDay}. Termina de vivir «${C.name}».`);
      end = ` Fin de «${C.name}»: título «${C.title}».`;
    }
    return yes(`${o.r}${gains.length ? ` (${gains.join(', ')})` : ''}${end}`);
  }

  const CYCLES = { state, marks, trato, available, next, echoes, optionOk, choose, chapter, prog };
  if (node) module.exports = CYCLES;
  else root.CYCLES = CYCLES;
})(this);
