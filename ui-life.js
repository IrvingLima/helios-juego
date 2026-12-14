// Etapa 15 en pantalla: la cocina y el ágora.
(function () {
  const D = DATA, L = LIFE;
  const { screens, actions, ui, esc, flashBox, dayLine, apply, go } = UI;
  const off = (cond) => (cond ? '' : 'disabled');
  const needs = (mat) => Object.entries(mat).map(([k, n]) => `${n} de ${D.materials[k][0].toLowerCase()}`).join(', ');
  const teacher = (from) => (from.person ? D.people[from.person].name : `quien vuelve de ${D.expeditions[from.exp].name}`);

  screens.cocina = () => {
    const save = UI.save;
    const known = L.learn(save);
    const today = L.meal(save);
    const rest = Object.entries(D.dishes).filter(([id]) => !known.includes(id));
    return `<button data-act="ir" data-v="ciudad">Volver a la ciudad</button><h1>Cocina</h1>${dayLine()}
      <p class="small">${Object.keys(D.materials).map((k) => `${D.materials[k][0]} ${save.materials[k]}`).join(' · ')}</p>${flashBox()}
      <p class="small">${today ? `Hoy has comido: <b>${today[0]}</b>. ${today[2]}` : 'Un plato al día. Dura hasta que duermas o cambie el día.'}</p>
      ${known.map((id) => { const d = D.dishes[id]; const ready = !today && Object.entries(d[1]).every(([k, n]) => save.materials[k] >= n);
        return `<div class="panel"><b>${d[0]}</b><p class="small">${d[2]}</p><button class="wide" data-act="cocinar" data-v="${id}" ${off(ready)}>Cocinar <span class="small dim">(${needs(d[1])})</span></button></div>`; }).join('')}
      ${rest.length ? `<h2>Recetas que no sabes</h2>${rest.map(([, d]) => `<p class="small dim">${d[0]}: la enseña ${teacher(d[4])}.</p>`).join('')}` : ''}`;
  };

  screens.debate = () => {
    const save = UI.save;
    const t = save.kitchen.talk;
    const head = `<button data-act="ir" data-v="ciudad">Volver a la ciudad</button><h1>El ágora</h1>${dayLine()}${flashBox()}`;
    if (t) {
      const d = D.debates[t.id];
      const what = d ? d.text : `Defiendes a ${D.court.cases[t.day % D.court.cases.length]}.`;
      return `${head}<h2>${d ? d.name : 'Una causa'}</h2><div class="panel"><p>${what}</p></div>
        <p class="small">Turno ${t.round + 1} de 3 · convencidos ${Math.max(0, t.score)} de 5. Repetirte resta.</p>
        ${Object.entries(D.stances).map(([id, [name, text]]) => `<button class="choice" data-act="hablar_postura" data-v="${id}"><b>${name}${t.last === id ? ' (la última)' : ''}</b><span>${text}</span></button>`).join('')}`;
    }
    const item = (id, name, text) => {
      const bad = L.can(save, id);
      return `<div class="panel"><b>${name}</b><p class="small">${text}</p><button class="wide" data-act="debatir" data-v="${id}" ${off(!bad && save.actionBlocksLeft)}>Tomar la palabra <span class="small dim">(${bad ? bad.text : '1 bloque'})</span></button></div>`;
    };
    const here = Object.entries(D.debates).filter(([, d]) => d.city === save.currentCityId);
    const law = D.lawOf(save.currentCityId, save);
    return `${head}<p class="small">${esc(law.name)}. ${law.text}</p>
      ${here.map(([id, d]) => item(id, d.name, `${d.text} Contra ${d.foe}.`)).join('')}
      ${item('juicio', 'Defender a alguien', `${D.court.gold} dracmas y ${D.court.kleos} de kleos si le absuelven.`)}
      <p class="small dim">Tres turnos. Cada oponente tiene un punto flaco: se le nota en la cara.</p>`;
  };

  const basePlace = screens.lugar;
  screens.lugar = () => {
    let html = basePlace();
    const button = ui.place === 'casa' ? '<button class="primary wide" data-act="ir" data-v="cocina">Cocinar</button>'
      : ui.place === 'agora' ? '<button class="wide" data-act="ir" data-v="debate">Tomar la palabra en el ágora</button>' : '';
    const at = html.lastIndexOf('<p class="dim small">');
    return button ? html.slice(0, at) + button + html.slice(at) : html;
  };
  // Una hoguera antes de salir.
  const baseZones = screens.zonas;
  screens.zonas = () => `${baseZones()}<button class="wide" data-act="ir" data-v="cocina">Encender una hoguera y cocinar</button>`;

  const baseCity = screens.ciudad;
  screens.ciudad = () => {
    const save = UI.save;
    const today = L.meal(save);
    const talk = save.kitchen.talk ? '<button class="primary wide" data-act="ir" data-v="debate">Te esperan en el ágora</button>' : '';
    return baseCity().replace('<h2>Lugares</h2>', `${today ? `<p class="small">Has comido: ${today[0]}.</p>` : ''}${talk}<h2>Lugares</h2>`);
  };

  Object.assign(actions, {
    cocinar: (v) => apply(L.cook(UI.save, v)),
    debatir: (v) => apply(L.open(UI.save, v)),
    hablar_postura: (v) => apply(L.say(UI.save, v)),
  });
})();
