// Etapa 20 en pantalla: la línea de ambiente en la ciudad y el diario del viajero.
(function () {
  const D = DATA, Y = DIARY;
  const { screens, esc, flashBox, dayLine } = UI;

  screens.viajero = () => {
    const save = UI.save, pages = save.diary.pages.slice().reverse();
    const body = pages.map((p) => `<div class="panel"><b>${D.cities[p.city].name}</b> <span class="small dim">· día ${p.day} · ${ENGINE.season(p.day)} · nivel ${p.level}, ${p.gold} dracmas</span>
      <p><i>${esc(Y.text(p))}</i></p></div>`).join('');
    return `<button data-act="ir" data-v="ciudad">Volver a la ciudad</button><h1>Diario del viajero</h1>${dayLine()}${flashBox()}
      <p class="small dim">${pages.length} de ${Object.keys(D.cities).length} ciudades. Se escribe sola la primera vez que llegas.</p>${body || '<p class="dim">Aún no hay páginas.</p>'}`;
  };

  const baseCity = screens.ciudad;
  screens.ciudad = () => {
    const save = UI.save;
    const btn = `<button class="choice" data-act="ir" data-v="viajero"><b>Diario del viajero</b><span>${save.diary.pages.length} ciudades recordadas.</span></button>`;
    return baseCity().replace('<h2>Lugares</h2>', `<p class="small dim"><i>${esc(Y.ambient(save))}</i></p>${btn}<h2>Lugares</h2>`);
  };
})();
