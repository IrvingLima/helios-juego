// Mythos: historia, códice, gestas, guía, tutorial interactivo, portada y ambiente.
(function () {
  const D = DATA, E = ENGINE, A = ART, S = STORY, W = WORLD;
  const { screens, actions, ui, go, apply, flashBox } = UI;
  const save = () => UI.save;
  const back = '<button data-act="ir" data-v="ciudad">Volver a la ciudad</button>';
  const bar = (have, n) => `<div class="bar"><i style="width:${(100 * have) / n}%"></i></div>`;

  // Quirón tiene cuerpo de caballo.
  const figure = A.figure;
  A.figure = (name, size) => (name === 'centauro'
    ? `<svg viewBox="0 0 64 80" width="${size}" height="${size * 1.25}" fill="#15100c" aria-hidden="true"><circle cx="27" cy="11" r="7"/><path d="M22 14l-3 10 10 0 3-9ZM20 20h13l4 20-4 4H20l-3-12ZM33 23l15 8-2 4-15-6ZM18 40c14-4 30-4 36 4 4 6 2 12-2 14l3 18h-5l-6-16-10 1-2 15h-5l-1-16-4 1-7 16h-5l6-19c-3-7-3-13 2-18ZM54 43c8 2 9 12 5 20-1-8-3-12-7-13Z"/><path d="M50 14l-6 40h3l6-40Z"/></svg>`
    : figure(name, size));
  if (D.people.quiron) D.people.quiron.figure = 'centauro';

  // ---- historia y gestas ----

  screens.historia = () => {
    const s = save(), at = S.chapter(s);
    const c = S.CHAPTERS[at];
    const list = S.CHAPTERS.map((x, i) => `<li class="${i < at ? 'done' : i === at ? 'now' : ''}">${i <= at ? x.title : '· · ·'}</li>`).join('');
    const main = c ? `<div class="pottery story"><div class="inner"><p class="small">Capítulo ${at + 1} de ${S.CHAPTERS.length}</p><h2>${c.title}</h2></div></div>
      <div class="panel rise"><p>${c.text}</p>${S.goals(s, c).map((g) => `<p class="goal ${g.done ? 'ok' : ''}">${g.done ? '✓' : '○'} ${g.text} <span class="dim small">${g.have} de ${g.n}</span></p>${bar(g.have, g.n)}`).join('')}
      <p class="small dim">Al cerrarlo: ${S.rewardText(c.reward).join(' · ')}</p>
      <button class="primary wide" data-act="capitulo" ${S.ready(s) ? '' : 'disabled data-why="Completa las metas de arriba."'}>Cerrar el capítulo</button></div>`
      : `<div class="pottery story"><div class="inner center"><h2>El hilo sigue</h2></div></div><div class="panel"><p>${S.CHAPTERS.at(-1).end}</p></div>`;
    return `${back}<h1>El hilo cortado</h1>${flashBox()}${main}<h2>El camino</h2><ol class="chapters">${list}</ol>
      <button class="wide" data-act="ir" data-v="gestas_lista">Gestas</button><button class="wide" data-act="ir" data-v="codice">Códice del mundo</button>`;
  };

  screens.gestas_lista = () => {
    const all = S.feats(save());
    const got = all.filter((f) => f.have >= f.n).length;
    return `<button data-act="ir" data-v="historia">Volver a la historia</button><h1>Gestas</h1><p>${got} de ${all.length} cumplidas.</p>${bar(got, all.length)}
      ${[...all].sort((a, b) => b.have / b.n - a.have / a.n).map((f) => `<div class="panel feat ${f.have >= f.n ? 'won' : ''}"><b>${f.have >= f.n ? '★ ' : ''}${f.title}</b><br><span class="small dim">${f.text} · ${f.have} de ${f.n}</span>${bar(f.have, f.n)}</div>`).join('')}`;
  };

  screens.codice = () => {
    const s = save(), seen = S.seen(s);
    const regions = {};
    for (const [id, c] of Object.entries(D.cities)) (regions[c.region || (c.isle ? 'Islas y confines' : 'Grecia central')] ||= []).push([id, c]);
    return `<button data-act="ir" data-v="historia">Volver a la historia</button><h1>Códice</h1>
      <p>Has pisado ${seen.size} de ${Object.keys(D.cities).length} ciudades.</p>${bar(seen.size, Object.keys(D.cities).length)}
      ${Object.entries(regions).map(([name, list]) => `<details class="panel"><summary>${name} <span class="dim small">${list.filter(([id]) => seen.has(id)).length}/${list.length}</span></summary>
        ${list.map(([id, c]) => (seen.has(id)
          ? `<div class="codex">${A.scene(id)}<b>${c.name}</b><p class="small">${c.note || ''}</p><p class="small dim">${Object.values(D.people).filter((p) => p.city === id).map((p) => `${p.name} (${p.role.toLowerCase()})`).join(' · ') || 'Nadie que recuerdes.'}</p></div>`
          : `<p class="small dim">${c.name}: aún no has llegado.</p>`)).join('')}</details>`).join('')}`;
  };

  actions.capitulo = () => apply(S.claim(save(), E.addXp));

  // ---- guía ----

  const GUIDE = [
    ['El día', 'Tienes 4 bloques por día. Cazar, trabajar y hablar gastan uno. Dormir los repone y el mundo avanza.', 'ciudad'],
    ['Cazar', 'Cada cacería son tres peleas seguidas. Mira el riesgo antes: seguro, arriesgado o desesperado. La primera zona de cada ciudad se ajusta a tu nivel.', 'zonas'],
    ['Viajar', 'En el mapa toca una ciudad. Si no hay ruta directa, puedes viajar con escalas. En el camino hay encuentros y emboscadas.', 'mapa'],
    ['Gente y compañeros', 'Cada ciudad tiene personas que cambian de lugar durante el día. Hablar, compartir y regalar sube el vínculo; con 30 algunos te acompañan.', 'relaciones'],
    ['Historia', '«El hilo cortado» te da un rumbo: diez capítulos con metas y recompensas.', 'historia'],
    ['Dioses', 'Las ofrendas suben favor. Con favor llegan dones, visitas y pruebas.', 'dioses'],
    ['Acción propia', 'El botón dorado de cada ciudad es algo que solo se hace allí, una vez al día. Explorar descubre lugares ocultos.', 'polis'],
    ['Fiestas', 'Cada ciudad celebra la suya cada 40 días. Dura dos días y tiene tres pruebas.', 'diario'],
    ['Barco e islas', 'Con 600 dracmas (según dificultad) compras un barco en «Mundo»: viajas gratis por mar y alcanzas las islas lejanas.', 'reino'],
    ['Equipo', 'Mejora armas en el taller y compra en el ágora. El botín trae rarezas.', 'personaje'],
    ['Tu partida', 'Se guarda sola. Exporta un código desde Personaje para no perderla.', 'personaje'],
  ];
  screens.guia = () => `${back}<h1>Guía</h1><button class="primary wide" data-act="tutorial">Recorrido guiado</button>
    ${GUIDE.map(([t, x, to]) => `<details class="panel"><summary>${t}</summary><p>${x}</p><button class="wide" data-act="ir" data-v="${to}">Llévame</button></details>`).join('')}`;

  // ---- tutorial interactivo: resalta lo real y avanza cuando lo tocas ----

  const STEPS = [
    { on: 'ciudad', q: '.city-head', title: 'Tu ciudad', text: 'Arriba ves dónde estás. Cada ciudad tiene su gente, su dios, su fiesta y algo que solo se hace ahí.' },
    { on: 'ciudad', q: '.blocks', title: 'El día', text: 'Estos puntos son tus bloques. Casi todo lo importante gasta uno. Sin bloques, duerme.' },
    { on: 'ciudad', q: '[data-act="ir"][data-v="zonas"]', title: 'Cazar', text: 'Toca «Salir a cazar».', tap: true },
    { on: 'zonas', q: '[data-act="zona"]', title: 'Elige con la cabeza', text: 'Cada zona dice su riesgo para ti hoy. La primera se ajusta a tu nivel. Tócala.', tap: true },
    { on: 'zona', q: '[data-act="cazar"]', title: 'Tres peleas', text: 'Aquí ves la probabilidad de ganar, el botín y el botón de cazar. Puedes probarlo después.' },
    { on: 'zona', q: '#nav [data-v="mapa"]', title: 'El mundo', text: 'Toca «Mapa».', tap: true },
    { on: 'mapa', q: '.mapbox', title: 'Arrastra y toca', text: 'Arrastra para moverte. Toca cualquier ciudad para ver su ficha y cómo llegar, incluso con escalas.' },
    { on: 'mapa', q: '.zooms', title: 'Cerca o lejos', text: 'Región, Grecia, Mundo, acercar y alejar. «◎» te devuelve donde estás.' },
    { on: 'mapa', q: '#nav [data-v="relaciones"]', title: 'La gente', text: 'Toca «Relaciones».', tap: true },
    { on: 'relaciones', q: 'h1', title: 'Vínculos', text: 'Aquí ves a quién conoces y quién está por conocer en esta ciudad, con el lugar donde anda ahora.' },
    { on: 'relaciones', q: '#nav [data-v="ciudad"]', title: 'De vuelta', text: 'Toca «Ciudad».', tap: true },
    { on: 'ciudad', q: '[data-v="historia"]', title: 'Tu rumbo', text: 'La historia principal te dice qué hacer después. Tócala.', tap: true },
    { on: 'historia', q: '.goal', title: 'Metas', text: 'Cumple las metas y cierra el capítulo para cobrar. Debajo están las gestas y el códice.' },
    { on: 'historia', q: '#nav [data-v="ciudad"]', title: 'Listo', text: 'El botón «Guía» de la ciudad explica todo lo demás y repite este recorrido.' },
  ];
  const read = () => { try { return localStorage.getItem('mito.tutorial'); } catch { return 'hecho'; } };
  const remember = () => { try { localStorage.setItem('mito.tutorial', 'hecho'); } catch { /* solo esta sesión */ } };
  let step = -1;

  const clear = () => { document.querySelectorAll('.coach').forEach((e) => e.remove()); document.querySelectorAll('.coach-target').forEach((e) => e.classList.remove('coach-target')); };
  function coach() {
    clear();
    if (step < 0) return;
    const s = STEPS[step];
    if (!s) return end();
    // Si el jugador se fue a otra pantalla, el recorrido espera sin estorbar.
    if (ui.screen !== s.on) return;
    const target = document.querySelector(s.q);
    if (target) {
      target.classList.add('coach-target');
      if (!target.closest('#nav')) target.scrollIntoView({ block: 'center' });
    }
    const card = document.createElement('div');
    const low = target && target.getBoundingClientRect().top > window.innerHeight * 0.5;
    card.className = `coach ${low ? 'up' : ''}`;
    card.setAttribute('role', 'dialog');
    card.innerHTML = `<p class="small dim">Paso ${step + 1} de ${STEPS.length}</p><h3>${s.title}</h3><p>${s.text}</p><div class="row">
      <button data-coach="salir">Saltar recorrido</button>${s.tap && target ? '' : `<button class="primary" data-coach="seguir">${step === STEPS.length - 1 ? 'Terminar' : 'Siguiente'}</button>`}</div>`;
    document.body.append(card);
  }
  function end() { step = -1; remember(); clear(); }
  document.addEventListener('click', (e) => {
    const own = e.target.closest('[data-coach]');
    if (own) {
      if (own.dataset.coach === 'salir') return end();
      step++;
      return coach();
    }
    if (step >= 0 && STEPS[step]?.tap && e.target.closest('.coach-target')) step++;
    if (step >= 0) setTimeout(coach, 30);
  }, true);

  actions.tutorial = () => { step = 0; ui.picked = null; go('ciudad'); setTimeout(coach, 260); };
  actions.tutorial_no = () => { remember(); UI.render(true); };

  // ---- ciudad: accesos y bienvenida ----

  const baseCity = screens.ciudad;
  screens.ciudad = () => {
    const s = save(), at = S.chapter(s), c = S.CHAPTERS[at];
    const goal = c && S.goals(s, c).find((g) => !g.done);
    const welcome = read() ? '' : `<div class="panel welcome"><h3>Bienvenido a Mythos</h3><p>¿Te enseño cómo se juega? Dura un minuto y tocas la pantalla real.</p>
      <div class="row"><button class="primary" data-act="tutorial">Enséñame</button><button data-act="tutorial_no">Ya sé</button></div></div>`;
    const quest = `<button class="choice quest ${S.ready(s) ? 'ready' : ''}" data-act="ir" data-v="historia"><b>${c ? `Historia: ${c.title}` : 'El hilo sigue'}</b><span>${!c ? 'Gestas y códice' : S.ready(s) ? '¡Capítulo completo! Toca para cobrarlo.' : `${goal.text} (${goal.have} de ${goal.n})`}</span></button>`;
    return baseCity()
      .replace('<div class="row"><button class="primary" data-act="ir" data-v="zonas">', `${welcome}${quest}<div class="row"><button class="primary" data-act="ir" data-v="zonas">`)
      .replace('<h2>Lugares</h2>', '<button class="wide" data-act="ir" data-v="guia">Guía y recorrido</button><h2>Lugares</h2>');
  };

  // La zona segura dice que se ajusta a ti.
  for (const name of ['zonas', 'zona']) {
    const base = screens[name];
    screens[name] = () => {
      let html = base();
      for (const [, z] of Object.entries(D.zones)) {
        if (!z.safe || z.city !== save().currentCityId) continue;
        const at = html.indexOf(`>${z.name}<`);
        if (at < 0) continue;
        html = html.slice(0, at) + html.slice(at).replace(`Nivel ${z.level}`, 'Se ajusta a tu nivel').replace(`Nivel recomendado ${z.level}.`, 'Zona segura: se ajusta a tu nivel.');
      }
      return html;
    };
  }

  // ---- portada ----

  const stars = Array.from({ length: 36 }, (_, i) => `<circle class="star" style="animation-delay:${(i % 9) * 0.35}s" cx="${(i * 97) % 360}" cy="${(i * 41) % 96}" r="${i % 5 ? 0.8 : 1.5}"/>`).join('');
  const waves = (y, cls) => `<path class="wave ${cls}" d="M-60 ${y}q15-8 30 0${' t30 0'.repeat(15)}V200H-60Z"/>`;
  const cover = () => `<div class="cover"><svg viewBox="0 0 360 200" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Un barco bajo las estrellas">
    <g fill="#eadfc6">${stars}</g><circle class="moon" cx="304" cy="96" r="13" fill="#d6a84e"/>
    <path d="M0 150l60-34 30 12 50-52 44 40 40-20 60 44 76-30v90H0Z" fill="#3a241a"/>
    <path d="M120 78h40l-20-12ZM123 80h3v18h-3ZM132 80h3v18h-3ZM141 80h3v18h-3ZM150 80h3v18h-3ZM120 98h40v4h-40Z" fill="#c0633c"/>
    ${waves(152, 'w1')}<g class="boat" fill="#15100c" stroke="#d6a84e" stroke-width="1"><path d="M196 154h72l-10 13h-46c-9-2-16-9-16-13ZM262 154c10-4 11-14 7-21 11 5 11 20 0 26Z"/><path d="M229 154v-44h3v44Z"/><path d="M233 114c22 3 27 11 27 25h-27Z"/></g>${waves(166, 'w2')}${waves(182, 'w3')}</svg>
    <h1>MYTHOS</h1><p>El hilo cortado</p></div>`;
  const baseStart = screens.inicio;
  screens.inicio = () => baseStart().replace(/<div class="pottery"><div class="inner center">[\s\S]*?<\/p><\/div><\/div>/, cover());

  // ---- ambiente: la luz sigue al día y la estación deja caer cosas ----

  const sky = document.createElement('div');
  sky.id = 'cielo';
  sky.setAttribute('aria-hidden', 'true');
  sky.innerHTML = Array.from({ length: 12 }, (_, i) => `<i style="left:${(i * 83) % 100}%;animation-delay:${-(i * 1.7)}s;animation-duration:${11 + (i % 5) * 2}s"></i>`).join('');
  document.body.prepend(sky);
  const after = FX.after;
  FX.after = (app, bars, screen, s) => {
    after(app, bars, screen, s);
    const playing = s && screen !== 'inicio';
    document.body.dataset.hora = playing ? String(s.actionBlocksLeft) : '';
    sky.className = playing ? `est-${E.season(s.worldDay).toLowerCase()}` : '';
    // El recorrido se repinta con la pantalla.
    if (step >= 0) setTimeout(coach, 40);
  };
  window.TUTORIAL = { steps: STEPS, at: () => step };
})();
