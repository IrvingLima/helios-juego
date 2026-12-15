// Etapa 20: ambiente según hora y estación, y el diario del viajero. Sin DOM.
(function (root) {
  const node = typeof module !== 'undefined';
  if (node) require('./regions.js');
  const DATA = node ? require('./data.js') : root.DATA;
  const E = node ? require('./engine.js') : root.ENGINE;

  const state = () => ({ pages: [] });
  const pick = (list, seed) => list[Math.floor(E.rng(seed)() * list.length)];
  const part = (save) => (save.actionBlocksLeft >= 4 ? 0 : save.actionBlocksLeft === 3 ? 1 : save.actionBlocksLeft === 2 ? 2 : 3);

  // La frase de ambiente de ahora: hora + estación (+ mar si es isla). Estable durante el mismo bloque.
  function ambient(save) {
    const p = part(save), s = E.season(save.worldDay), c = save.currentCityId, key = `${save.seed}|amb|${c}|${save.worldDay}|${p}`;
    const bits = [DATA.dayParts[p], pick(DATA.partLine[p], key + 'a'), pick(DATA.seasonLine[s], key + 'b')];
    if (DATA.cities[c].isle) bits.push(pick(DATA.isleLine, key + 'c'));
    return bits.join(' ');
  }

  // Apunta la primera vez que pisas una ciudad. Repetirlo no hace nada.
  function visit(save) {
    const d = save.diary, c = save.currentCityId;
    if (d.pages.some((p) => p.city === c) || d.pages.length >= DATA.diary.max) return false;
    const s = E.season(save.worldDay), lines = DATA.diaryLines[s];
    d.pages.push({ city: c, day: save.worldDay, line: Math.floor(E.rng(`${save.seed}|diario|${c}`)() * lines.length), level: save.hero.level, gold: save.hero.gold });
    return true;
  }

  const text = (page) => {
    const s = DATA.seasons[Math.floor((page.day - 1) / 30) % 4];
    return DATA.diaryLines[s][page.line];
  };

  const DIARY = { state, ambient, visit, text };
  if (node) module.exports = DIARY;
  else root.DIARY = DIARY;
})(this);
