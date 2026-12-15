// Compañía, historias y forja en pantalla. Se carga la última y arranca.
(function () {
  const D = DATA, C = CREW, P = PEOPLE;
  const { screens, actions, ui, esc, flashBox, dayLine, hpBar, apply } = UI;
  const off = (cond) => (cond ? '' : 'disabled');

  // Historia pendiente de un compañero, con sus botones.
  function story(save, id) {
    const m = save.party[id];
    if (!m) return '';
    const scene = D.companions[id].story[m.story];
    if (!C.storyReady(save, id)) {
      if (!scene) return m.choice ? `<p class="small dim">Su historia está cerrada. Le dijiste: «${m.choice}»</p>` : '';
      return `<p class="small dim">Historia: ${m.wins} de ${D.storyWins[m.story]} peleas juntos para la siguiente escena.</p>`;
    }
    const [text, ...options] = scene;
    return `<div class="panel"><h3>Quiere contarte algo</h3>${options.length
      ? `<p>${text}</p>${options.map(([label], i) => `<button class="wide" data-act="escena" data-v="${id}:${i}">${label}</button>`).join('')}`
      : `<button class="primary wide" data-act="escena" data-v="${id}:0">Escuchar a ${D.people[id].name}</button>`}</div>`;
  }

  const member = (save, id) => {
    const m = save.party[id];
    const where = m.errand ? 'fuera con un encargo' : m.active ? 'va contigo' : 'espera en casa';
    return `<div class="panel"><p><b>${D.people[id].name}</b> <span class="dim small">· ${where} · lealtad ${m.loyalty}${C.strong(save, id) ? ' (entregada: pega la mitad más)' : ''}</span></p>
      <p class="small">${D.companions[id].style}</p>
      <button class="wide" data-act="turnar" data-v="${id}" ${off(m.active || C.slots(save) < C.MAX)}>${m.active ? 'Que se quede' : 'Que venga contigo'}</button>
      ${m.errand ? '' : Object.entries(D.errands).map(([k, [label]]) => `<button class="wide" data-act="encargar" data-v="${id}:${k}">${label}${D.companions[id].good === k ? ' <span class="small dim">(se le da bien)</span>' : ''}</button>`).join('')}
      ${story(save, id)}</div>`;
  };

  const petLine = (save) => {
    const p = save.pet;
    if (p.kind === 'mastin') return 'Mastín: pelea a tu lado (+3 de ataque).';
    if (p.kind === 'sabueso') return 'Sabueso: rastrea por ti (+2 al recolectar).';
    return `Cachorro: +1 al recolectar. A las 10 peleas se hará mastín o sabueso según lo que hagáis (${p.bond} peleas, ${p.gathers} recolecciones).`;
  };

  const baseCasa = screens.casa;
  screens.casa = () => {
    const save = UI.save;
    const ids = Object.keys(save.party);
    const party = `<h2>Compañía (${C.slots(save)} de ${C.MAX})</h2>${ids.length ? ids.map((id) => member(save, id)).join('') : `<p class="dim">${save.pet ? 'Ninguna persona va contigo todavía; tu perro no ocupa lugar.' : 'Nadie va contigo todavía.'} Con vínculo 2 algunos se ofrecen.</p>`}
      ${save.pet ? `<div class="panel"><b>${esc(save.pet.name)}</b><br><span class="small">${petLine(save)}</span></div>` : ''}`;
    // La pantalla base pone la puerta, el perro nuevo, el simposio y la repisa.
    return baseCasa().replace('<!--compania-->', party);
  };

  const basePersona = screens.persona;
  screens.persona = () => {
    const save = UI.save;
    const id = ui.person;
    let extra = '';
    if (D.companions[id]) {
      if (save.party[id]) extra = story(save, id) + '<button class="wide" data-act="ir" data-v="casa">Ver compañía</button>';
      else if (P.has(save, id, 2)) extra = `<button class="primary wide" data-act="reclutar" data-v="${id}" ${off(P.present(save, id))}>Pedirle que te acompañe</button>`;
    }
    return basePersona() + extra;
  };

  const baseLugar = screens.lugar;
  screens.lugar = () => {
    const save = UI.save;
    let forge = '';
    if (ui.place === 'taller') {
      forge = C.canForge(save)
        ? `<h2>Forjar</h2>${Object.entries(D.recipes).map(([id, r]) => {
          const mats = Object.entries(r).filter(([k]) => k !== 'level');
          const can = save.hero.level >= r.level && save.actionBlocksLeft && mats.every(([k, n]) => save.materials[k] >= n);
          return `<button class="choice" data-act="forjar" data-v="${id}" ${off(can)}><b>${D.items[id][0]} +1</b><span>${save.hero.level < r.level ? `Nivel ${r.level}. ` : ''}${mats.map(([k, n]) => `${D.materials[k][0]} ${save.materials[k]}/${n}`).join(' · ')}</span></button>`;
        }).join('')}`
        : '<p class="small dim">Un artesano podría forjar aquí.</p>';
    }
    return baseLugar() + forge;
  };

  const act = (fn) => (v) => apply(fn(UI.save, v));
  Object.assign(actions, {
    reclutar: act(C.recruit),
    turnar: act(C.toggle),
    encargar: (v) => { const [id, what] = v.split(':'); apply(C.errand(UI.save, what, id)); },
    escena: (v) => { const [id, i] = v.split(':'); apply(C.listen(UI.save, id, Number(i))); },
    forjar: act(C.forge),
  });

})();
