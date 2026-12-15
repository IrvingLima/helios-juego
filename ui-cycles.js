// Etapa 19 en pantalla: las historias largas.
(function () {
  const D = DATA, Y = CYCLES;
  const { screens, actions, esc, flashBox, dayLine, apply } = UI;
  const off = (cond) => (cond ? '' : 'disabled');
  const mood = (n) => (n >= 4 ? 'te aprecian de verdad' : n >= 2 ? 'te miran con respeto' : n <= -4 ? 'no te quieren ver' : n <= -2 ? 'te miran con recelo' : '');

  screens.relatos = () => {
    const save = UI.save, here = Y.available(save), blocks = save.actionBlocksLeft;
    const live = here.map((id) => {
      const C = D.cycles[id], ch = Y.chapter(save, id), n = Y.prog(save, id).ch;
      return `<div class="panel"><b>${C.name}</b> <span class="small dim">· capítulo ${n + 1} de ${C.chapters.length}: ${ch.title}</span><p>${esc(ch.text)}</p>
        ${Y.echoes(save, id).map((t) => `<p class="small dim"><i>${esc(t)}</i></p>`).join('')}
        ${ch.options.map((o, i) => `<button class="choice" data-act="relato_elegir" data-v="${id}:${i}" ${off(blocks && Y.optionOk(save, o))}><b>${esc(o.t)}</b>${!Y.optionOk(save, o) && o.hint ? `<span>${esc(o.hint)}</span>` : o.gold < 0 ? `<span>${-o.gold} dracmas</span>` : ''}</button>`).join('')}
        <p class="small dim">Decidir cuesta 1 bloque.</p></div>`;
    }).join('');
    const rest = Object.entries(D.cycles).filter(([id]) => !here.includes(id)).map(([id, C]) => {
      const p = Y.prog(save, id), nx = Y.next(save, id);
      const st = p.done ? 'vivida' : save.hero.level < C.min ? `a partir del nivel ${C.min}` : `sigue en ${D.cities[nx.city].name}${nx.days ? `, en ${nx.days} días` : ''}`;
      return `<p class="small ${p.done ? 'dim' : ''}"><b>${C.name}</b> · ${p.ch} de ${C.chapters.length} · ${st}</p>`;
    }).join('');
    const marks = Object.entries(save.tales.trato).filter(([, n]) => mood(n)).map(([c, n]) => `<p class="small">En ${D.cities[c].name} ${mood(n)}.</p>`).join('');
    return `<button data-act="ir" data-v="ciudad">Volver a la ciudad</button><h1>Historias</h1>${dayLine()}${flashBox()}
      ${live || '<p class="dim">Ninguna historia sigue aquí hoy.</p>'}
      <h2>Todas</h2><div class="panel">${rest}</div>
      ${marks ? `<h2>Cómo te tratan</h2><div class="panel">${marks}</div>` : ''}`;
  };

  const baseCity = screens.ciudad;
  screens.ciudad = () => {
    const save = UI.save, n = Y.available(save).length, m = mood(Y.trato(save, save.currentCityId));
    const btn = `<button class="${n ? 'primary ' : ''}choice" data-act="ir" data-v="relatos"><b>Historias${n ? ` (${n} aquí)` : ''}</b><span>${m ? `Aquí ${m}. ` : ''}${n ? 'Algo te espera.' : 'Lo que te cuentan y lo que decides.'}</span></button>`;
    return baseCity().replace('<h2>Lugares</h2>', `${btn}<h2>Lugares</h2>`);
  };

  actions.relato_elegir = (v) => { const [id, i] = v.split(':'); apply(Y.choose(UI.save, id, Number(i))); };
})();
