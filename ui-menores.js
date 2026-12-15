// Altares menores, panteón y biografías de rivales.
(function () {
  const D = DATA, A = ART, M = MINOR;
  const { screens, actions, flashBox, apply } = UI;
  const save = () => UI.save;
  const off = (c) => (c ? '' : 'disabled');
  const dots = (n) => [0, 1, 2].map((i) => `<i class="${n > i ? 'on' : ''}"></i>`).join('');

  const shrine = (id, local) => {
    const s = save(), n = M.NUMINA[id], dev = M.devotion(s, id), full = dev >= M.NEED, active = s.atlas?.numina?.active === id;
    let btn = '';
    if (!full && local) {
      const today = s.atlas?.numina?.day?.[id] === s.worldDay, c = M.cost(s, id);
      btn = `<button class="wide" data-act="numen" data-v="${id}" ${off(!today && s.hero.gold >= c)}>${today ? 'Ofrenda hecha, vuelve mañana' : `Ofrendar ${c} dracmas`}</button>`;
    } else if (full && M.PASSIVE[n.kind]) btn = active ? '<p class="small synergy">★ Te protege ahora</p>' : `<button class="wide" data-act="protector" data-v="${id}">Elegir como protector</button>`;
    else if (full) btn = `<button class="wide" data-act="invocar_numen" data-v="${id}" ${off(!M.wait(s, id))}>${M.wait(s, id) ? `Vuelve en ${M.wait(s, id)} d` : 'Invocar'}</button>`;
    return `<div class="panel numen ${full ? 'won' : ''}"><b>${n.name}</b> <span class="small dim">${D.cities[n.city].name}</span><p class="small">${n.domain}.</p>
      <p class="small">${M.effectText(id)}</p><p class="pips">${dots(dev)}</p>${btn}</div>`;
  };

  screens.menores = () => {
    const s = save(), local = M.here(s), mine = M.known(s).filter((id) => !local.includes(id)), all = Object.keys(M.NUMINA);
    const rest = all.filter((id) => !local.includes(id) && !mine.includes(id));
    return `<button data-act="ir" data-v="dioses">Volver a los dioses</button><h1>Dioses menores</h1>${flashBox()}
      <details class="panel how" ${M.known(s).length ? '' : 'open'}><summary>Cómo funcionan</summary><div class="flow"><span>Busca su altar<small>en su ciudad</small></span><em>→</em><span>3 ofrendas<small>una al día</small></span><em>→</em><span>Te reconoce<small>para siempre</small></span></div>
      <p class="small">No tienen celos ni rangos. Unos te protegen (solo uno a la vez) y otros se invocan cada 3 días, estés donde estés.</p></details>
      <p class="small">Te reconocen ${M.known(s).length} de ${all.length}.</p><div class="bar"><i style="width:${(100 * M.known(s).length) / all.length}%"></i></div>
      <h2>Altares en ${D.cities[s.currentCityId].name}</h2>${local.map((id) => shrine(id, true)).join('') || '<p class="dim">Aquí no hay altares menores.</p>'}
      ${mine.length ? `<h2>Te acompañan</h2>${mine.map((id) => shrine(id, false)).join('')}` : ''}
      <details class="panel"><summary>Dónde están los demás (${rest.length})</summary>${rest.map((id) => `<p class="small"><b>${M.NUMINA[id].name}</b> · ${D.cities[M.NUMINA[id].city].name}<br><span class="dim">${M.NUMINA[id].domain}. ${M.effectText(id)}</span></p>`).join('')}</details>`;
  };
  actions.numen = (id) => apply(M.offer(save(), id));
  actions.protector = (id) => apply(M.choose(save(), id));
  actions.invocar_numen = (id) => apply(M.invoke(save(), id, ENGINE.addXp));

  const baseGods = screens.dioses;
  screens.dioses = () => baseGods().replace('<details class="panel how"', `<button class="choice" data-act="ir" data-v="menores"><b>Dioses menores</b><span>${Object.keys(M.NUMINA).length} altares: ríos, vientos, musas y más. Te reconocen ${M.known(save()).length}.</span></button><details class="panel how"`);

  const baseCity = screens.ciudad;
  screens.ciudad = () => {
    const local = M.here(save()).map((id) => M.NUMINA[id].name);
    const html = baseCity();
    return local.length ? html.replace('<h2>Lugares</h2>', `<button class="choice" data-act="ir" data-v="menores"><b>Altares menores</b><span>${local.join(' · ')}</span></button><h2>Lugares</h2>`) : html;
  };

  // En la arena, cada rival trae su historia.
  const baseArena = screens.arena;
  screens.arena = () => {
    let html = baseArena();
    for (const [id, bio] of Object.entries(M.BIOS)) html = html.replace(new RegExp(`(data-act="duelo" data-v="${id}")`), `data-bio $1`).replace(`<button class="wide" data-bio data-act="duelo" data-v="${id}"`, `<p class="small dim">${bio}</p><button class="wide" data-act="duelo" data-v="${id}"`);
    return html;
  };
})();
