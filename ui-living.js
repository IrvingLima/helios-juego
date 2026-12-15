// Etapa 17 en pantalla: lo que se dice y quién anda de visita.
(function () {
  const D = DATA, V = LIVING, P = PEOPLE;
  const { screens, actions, esc, flashBox, dayLine, apply } = UI;
  const off = (cond) => (cond ? '' : 'disabled');

  screens.rumores = () => {
    const save = UI.save, here = save.currentCityId;
    const fresh = V.heardHere(save).filter((x) => !x.heard);
    const todo = V.checkable(save);
    const known = save.living.rumors.filter((x) => !x.done && x.heard && x.city !== here);
    const guests = save.living.visitors.filter((v) => v.city === here && v.until >= save.worldDay);
    return `<button data-act="ir" data-v="ciudad">Volver a la ciudad</button><h1>Lo que se dice</h1>${dayLine()}${flashBox()}
      <button class="primary wide" data-act="rumor_oir" ${off(fresh.length)}>Prestar oído${fresh.length ? ` (${fresh.length} nuevos)` : ''}</button>
      ${todo.length ? `<h2>Para comprobar aquí</h2>${todo.map((x) => `<div class="panel"><b>${D.rumorTitles[x.kind]}</b><p class="small">${esc(V.saidOf(x))}</p>
        <button class="wide" data-act="rumor_ver" data-v="${x.id}" ${off(save.actionBlocksLeft)}>Ir a comprobarlo <span class="small dim">(1 bloque · se olvida en ${Math.max(0, x.day + D.living.ttl - save.worldDay)} días)</span></button></div>`).join('')}` : ''}
      ${known.length ? `<h2>Anotado, en otra parte</h2>${known.map((x) => `<p class="small">${esc(V.saidOf(x))} <span class="dim">(${D.cities[x.city].name})</span></p>`).join('')}` : ''}
      ${guests.length ? `<h2>De visita</h2>${guests.map((v) => { const p = D.people[v.id]; return `<button class="choice" data-act="lugar" data-v="${P.placeNow(save, v.id)}"><b>${esc(p.name)}</b><span>${esc(p.role)} · viene de ${D.cities[p.city].name} · se queda ${v.until - save.worldDay + 1} días</span></button>`; }).join('')}` : ''}
      ${!todo.length && !known.length && !guests.length && !fresh.length ? '<p class="dim">Nada nuevo en el corrillo. Duerme y el mundo se moverá.</p>' : ''}`;
  };

  const baseCity = screens.ciudad;
  screens.ciudad = () => {
    const save = UI.save;
    const n = V.heardHere(save).filter((x) => !x.heard).length + V.checkable(save).length;
    const g = save.living.visitors.filter((v) => v.city === save.currentCityId && v.until >= save.worldDay).length;
    const btn = `<button class="choice" data-act="ir" data-v="rumores"><b>Lo que se dice${n ? ` (${n})` : ''}</b><span>${g ? `${g} de visita. ` : ''}Rumores y viajeros.</span></button>`;
    return baseCity().replace('<h2>Lugares</h2>', `${btn}<h2>Lugares</h2>`);
  };

  Object.assign(actions, {
    rumor_oir: () => apply(V.listen(UI.save)),
    rumor_ver: (v) => apply(V.check(UI.save, v)),
  });
})();
