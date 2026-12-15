// Pantallas de la etapa 3: personas, casa y buzón. Se carga la última y arranca el juego.
(function () {
  const D = DATA, A = ART, P = PEOPLE;
  const { screens, actions, ui, esc, flashBox, dayLine, hpBar, apply, persist, go } = UI;

  const back = '<button data-act="ir" data-v="ciudad">Volver a la ciudad</button>';
  const off = (cond) => (cond ? '' : 'disabled');
  const portrait = (id) => `<span class="portrait">${A.figure(A.person(D.people[id]), 56)}</span>`;

  const personButton = (save, id) => {
    const p = D.people[id];
    const b = save.relationships[id];
    if (!b) return `<button class="choice" data-act="conocer" data-v="${id}"><b>Conocer a ${p.name}</b><span>${p.role}</span></button>`;
    return `<button class="choice" data-act="persona" data-v="${id}"><b>${p.name}</b><span>${p.role} · vínculo ${P.level(save, id)} de 4</span></button>`;
  };

  // Dónde encontrar hoy a quien aún no conoces.
  const whereabouts = (save) => {
    const ids = Object.keys(D.people).filter((id) => P.cityOf(save, id) === save.currentCityId && !save.relationships[id]);
    if (!ids.length) return '';
    return `<h2>Por conocer aquí</h2>${ids.map((id) => {
      const p = D.people[id];
      return P.present(save, id)
        ? `<button class="choice" data-act="lugar" data-v="${P.placeNow(save, id)}"><b>${p.name}</b><span>${p.role} · ahora en: ${D.places[P.placeNow(save, id)][0]}</span></button>`
        : `<div class="panel"><b>${p.name}</b><br><span class="small dim">${p.role}. Suele estar en: ${D.places[p.place][0]}. Hoy no.</span></div>`;
    }).join('')}`;
  };

  // Quién está hoy en cada lugar de la ciudad.
  const baseLugar = screens.lugar;
  screens.lugar = () => {
    const save = UI.save;
    const here = Object.keys(D.people).filter((id) => P.cityOf(save, id) === save.currentCityId && P.placeNow(save, id) === ui.place && P.present(save, id));
    let extra = here.length ? `<h2>Aquí está</h2>${here.map((id) => personButton(save, id)).join('')}` : '';
    if (ui.place === 'casa') extra = '<button class="primary wide" data-act="ir" data-v="casa">Entrar en casa</button>' + extra;
    if (ui.place === 'templos') extra = '<button class="wide" data-act="ir" data-v="dioses">Los dioses y el oráculo</button>' + extra;
    if (ui.place === 'templos' && (save.curse || save.divine.wrath || save.divine.hubris)) extra = `<button class="primary wide" data-act="purificar">Purificarte (1 bloque, ${Math.round(D.curse.cost * D.price[save.config.dificultad])} dracmas)</button>` + extra;
    return baseLugar() + extra;
  };

  window.homeBanner = () => {
    const save = UI.save;
    return `${save.curse ? '<p class="small risk-desesperado">Cargas una mancha: −2 de ataque hasta purificarte en un templo.</p>' : ''}`;
  };

  screens.persona = () => {
    const save = UI.save;
    const id = ui.person;
    const p = D.people[id];
    const b = save.relationships[id];
    const lv = P.level(save, id);
    const here = P.present(save, id);
    const pr = p.promise;
    const mine = b.promise;
    let word = '';
    if (mine?.status === 'activa') {
      word = `<p>${pr.text}</p><p class="small">${mine.sworn ? 'Jurado por la Estigia' : 'Prometido'}. Hasta el día ${mine.deadline}${pr.kind === 'victorias' ? ` · ${mine.progress} de ${pr.n} victorias` : ''}.</p>
        ${pr.kind === 'mat' ? `<button class="wide" data-act="entregar" data-v="${id}" ${off(here && save.materials[pr.mat] >= pr.n)}>Entregar ${pr.n} de ${D.materials[pr.mat][0].toLowerCase()} (tienes ${save.materials[pr.mat]})</button>` : ''}`;
    } else if (mine?.status === 'cumplida') word = '<p class="small">Cumpliste tu palabra.</p>';
    else if (lv >= 1) {
      word = `<p>${pr.text}</p><p class="small dim">Tienes ${pr.days} días. Jurarlo da kleos; romper un juramento te mancha.</p>
        <button class="wide" data-act="prometer" data-v="${id}" ${off(here)}>Prometer</button>
        <button class="wide" data-act="jurar" data-v="${id}" ${off(here)}>Jurar por la Estigia</button>`;
    }
    let secret = '';
    if (lv >= 3) {
      secret = `<div class="panel"><h3>Secreto</h3><p>${p.secret[0]}</p>${b.secret ? `<p class="small">Lo has ${b.secret}.</p>`
        : `<button class="wide" data-act="guardar" data-v="${id}" ${off(here)}>Guardarlo</button><button class="wide" data-act="revelar" data-v="${id}" ${off(here)}>Contarlo (${p.secret[1]} dracmas)</button>`}</div>`;
    }
    let extra = '';
    if (id === 'peirene' && lv >= 2) extra = `<button class="wide" data-act="beber" ${off(here && save.drank !== save.worldDay)}>Beber de la fuente</button>`;
    return `<button data-act="ir" data-v="relaciones">Volver a relaciones</button>
      <div class="herocard panel">${portrait(id)}<div><h1>${p.name}</h1><span class="dim small">${p.role} · ${D.cities[p.city].name}</span></div></div>
      ${dayLine()}${flashBox()}
      <p><b>Vínculo ${lv} de 4</b> · ${b.score} de 100</p>${D.companions[id] && !save.party[id] && lv < 2 ? `<p class="small dim">Con ${D.bondSteps[1]} de vínculo podrías pedirle que te acompañe.</p>` : ''}<div class="hp"><i style="width:${b.score}%"></i></div>
      ${lv ? `<p class="dim">${p.scenes[lv - 1]}</p>` : ''}
      <div class="panel">${p.perks.map((t, i) => `<p class="small ${i < lv ? '' : 'dim'}">${i + 1}. ${i < lv ? t : `Se abre con ${D.bondSteps[i]} de vínculo.`}</p>`).join('')}</div>
      ${here ? '' : '<p>Hoy no está aquí.</p>'}
      <button class="primary wide" data-act="hablar" data-v="${id}" ${off(here)}>Hablar</button>
      <button class="wide" data-act="compartir" data-v="${id}" ${off(here && save.actionBlocksLeft && b.shared !== save.worldDay)}>${p.with} <span class="small">(1 bloque)</span></button>
      <button class="wide" data-act="regalar" data-v="${id}" ${off(here && b.gifts < 3 && save.materials[p.gift])}>Regalar ${D.materials[p.gift][0].toLowerCase()} (${b.gifts} de 3)</button>
      ${extra}
      ${word ? `<div class="panel"><h3>Palabra dada</h3>${word}</div>` : ''}${secret}
      <h2>Por qué</h2><div class="panel">${b.reasons.map((r) => `<p class="small">${esc(r)}</p>`).join('')}</div>`;
  };

  screens.casa = () => {
    const save = UI.save;
    const pet = save.pet;
    const guests = Object.keys(save.relationships).filter((id) => P.present(save, id) && id !== 'peirene' && save.relationships[id].shared !== save.worldDay);
    return `${back}<h1>Casa</h1>${dayLine()}${hpBar()}${flashBox()}
      <!--compania-->
      ${pet ? '' : `<div class="panel"><p>Un cachorro ronda la puerta.</p><label class="field" for="perro">Nombre</label><input type="text" id="perro" data-bind="ui.pet" maxlength="16" placeholder="Lykas" value="${esc(ui.pet || '')}"><button class="wide" data-act="adoptar">Quedártelo</button></div>`}
      <h2>Simposio</h2>
      ${guests.length ? guests.map((id) => `<button class="wide" data-act="compartir" data-v="${id}" ${off(save.actionBlocksLeft)}>Invitar a ${D.people[id].name} <span class="small">(1 bloque)</span></button>`).join('')
        : '<p class="dim">Hoy no hay a quién invitar.</p>'}
      <h2>Recuerdos</h2><div class="panel">${save.keepsakes.map((id) => `<p><b>${D.people[id].keepsake}</b> <span class="dim small">· ${D.people[id].name}</span></p>`).join('') || '<p class="dim">La repisa está vacía.</p>'}</div>`;
  };

  screens.buzon = () => {
    const save = UI.save;
    return `${back}<h1>Buzón del heraldo</h1>
      ${ui.mail.map((m) => `<div class="panel rise">${m.read ? '' : '<b class="risk-arriesgado">Nuevo · </b>'}<b>${esc(m.from)}</b> <span class="dim small">· día ${m.day}</span><p>${esc(m.text)}</p></div>`).join('')
        || '<p class="dim">No hay mensajes. Conoce a alguien y escribirá.</p>'}`;
  };

  screens.relaciones = () => {
    const save = UI.save;
    const ids = Object.keys(save.relationships);
    return `<h1>Relaciones</h1>${flashBox()}<h2>Gente</h2>
      ${ids.length ? ids.map((id) => personButton(save, id)).join('') : '<p class="dim">Aún no conoces a nadie.</p>'}
      ${whereabouts(save)}
      ${save.pet ? `<h2>Tu perro</h2><div class="panel"><b>${esc(save.pet.name)}</b> <span class="small dim">· está en casa y te acompaña</span></div>` : ''}
      <h2>Tu casa y tus dioses</h2><button class="wide" data-act="ir" data-v="casa">Casa</button>
      <button class="wide" data-act="ir" data-v="dioses">Dioses</button>`;
  };

  const act = (fn) => (v) => apply(fn(UI.save, v));
  Object.assign(actions, {
    persona: (v) => { ui.person = v; go('persona'); },
    conocer: (v) => {
      const res = P.meet(UI.save, v);
      if (!res.ok) return apply(res);
      persist();
      ui.person = v;
      go('persona');
      apply(res);
    },
    // Se marca como leído al abrir; la copia mostrada conserva la etiqueta «Nuevo».
    buzon: () => {
      ui.mail = UI.save.mail.map((m) => ({ ...m }));
      for (const m of UI.save.mail) m.read = true;
      persist();
      go('buzon');
    },
    hablar: act(P.talk),
    compartir: act(P.share),
    regalar: act(P.gift),
    prometer: act(P.promise),
    jurar: (v) => { if (confirm('Romper un juramento por la Estigia te mancha. ¿Jurar?')) apply(P.promise(UI.save, v, true)); },
    entregar: act(P.deliver),
    guardar: act(P.secret),
    revelar: (v) => { if (confirm('Contar un secreto rompe la confianza. ¿Seguro?')) apply(P.secret(UI.save, v, true)); },
    purificar: act(P.purify),
    beber: act(P.drink),
    adoptar: () => apply(P.adopt(UI.save, ui.pet)),
  });

})();
