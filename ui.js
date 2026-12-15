// Pantallas. Todo texto escrito por el jugador o importado pasa por esc().
(function () {
  const D = DATA, E = ENGINE, A = ART, H = HUNT, W = WORLD;
  const app = document.getElementById('app');
  const nav = document.getElementById('nav');
  const hud = document.getElementById('hud');
  // Confirmar sin diálogo del navegador (que algunos navegadores bloquean y deja el botón «muerto»):
  // el primer toque avisa y el segundo, igual y en 7 s, confirma. Un confirm() sustituido (pruebas) se respeta.
  let armed = null, armedTimer;
  const ask = (text) => {
    if (!/\[native code\]/.test(Function.prototype.toString.call(window.confirm))) return window.confirm(text);
    if (armed === text) { armed = null; document.getElementById('aviso')?.remove(); return true; }
    armed = text;
    clearTimeout(armedTimer);
    armedTimer = setTimeout(() => { armed = null; document.getElementById('aviso')?.remove(); }, 7000);
    let box = document.getElementById('aviso');
    if (!box) { box = document.createElement('div'); box.id = 'aviso'; box.setAttribute('role', 'alert'); document.body.append(box); }
    box.textContent = `${text} Toca otra vez para confirmar.`;
    return false;
  };
  const BUILD = { n: 44, notes: ['41: los avisos de confirmar se hacen en el juego (tocar dos veces), no con diálogo del navegador; el duelo paso a paso y borrar partida responden.', '41: al avanzar en la creación avisa si te quedan puntos de atributo sin repartir.', '41: la partida muestra su polis de origen y dónde estás; versión y notas visibles.', '44: ciudad con lo recomendado y la meta arriba y los avisos agrupados debajo; postura al cazar (Normal, Segura, Agresiva, Emboscada) con % y recompensa; el encuentro de camino sobrevive a recargar; motivo de los precios; dios patrón en la tarjeta; sello de victoria o derrota; «Listo» de Ajustes siempre visible.', '43: aspecto: peinado o casco, barba, ropa, tono y color secundario combinables, en la creación y después (Personaje, Cambiar aspecto).', '42: el álbum es una rejilla (2 columnas en móvil, 4 en escritorio) con buscador y «?» en lo sin descubrir; la creación tiene «Crear al azar», resumen con «Cambiar» y vista previa en los 3 pasos.'] };
  const status = document.getElementById('status');

  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

  // Safari en modo privado puede negar localStorage: se juega, pero se avisa.
  let storage;
  try {
    localStorage.setItem('mito.probe', '1');
    localStorage.removeItem('mito.probe');
    storage = localStorage;
  } catch {
    const m = new Map();
    storage = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k), volatile: true };
  }
  const store = E.store(storage);

  const DEFAULT_SETTINGS = { size: 'normal', length: 'normal', motion: false, sound: true, speed: 1, skip: false };
  let settings = { ...DEFAULT_SETTINGS };
  try { Object.assign(settings, JSON.parse(storage.getItem('mito.settings'))); } catch { /* ajustes dañados: valen los de fábrica */ }

  let save = null;
  let slot = null;
  const ui = { slot: () => slot, screen: 'inicio', back: 'inicio', place: null, flash: null, step: 0, draft: null, config: null, code: '', error: '', viewSlot: null, zone: null, fight: null, chest: 0 };

  // ---- utilidades ----

  let statusTimer;
  function showStatus(text, isError) {
    clearTimeout(statusTimer);
    status.textContent = text;
    status.className = isError ? 'error' : '';
    if (!isError) statusTimer = setTimeout(() => { status.textContent = ''; }, 1600);
  }

  function persist() {
    if (!save) return;
    try {
      store.write(slot, save, Date.now());
      if (storage.volatile) showStatus('Este navegador no deja guardar. Exporta tu partida antes de cerrar.', true);
      else showStatus('Guardado');
    } catch {
      showStatus('No se pudo guardar. Exporta tu partida desde Personaje.', true);
    }
  }

  let audio;
  function tone(freqs) {
    if (!settings.sound) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      audio.resume();
      freqs.forEach((f, i) => {
        const o = audio.createOscillator();
        const g = audio.createGain();
        const t = audio.currentTime + i * 0.09;
        o.type = 'triangle';
        o.frequency.value = f;
        g.gain.setValueAtTime(0.08, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
        o.connect(g).connect(audio.destination);
        o.start(t);
        o.stop(t + 0.36);
      });
    } catch { /* sin audio se juega igual */ }
  }

  function applySettings() {
    const root = document.documentElement;
    root.className = [settings.size !== 'normal' ? settings.size : '', settings.motion ? 'quieto' : ''].join(' ').trim();
  }

  // breve oculta el color, inmersiva añade una línea más.
  const flavor = (text, extra) =>
    settings.length === 'breve' ? '' : `<p class="dim">${text}${settings.length === 'inmersiva' && extra ? ' ' + extra : ''}</p>`;

  const choice = (act, value, selected, title, desc = '') =>
    `<button class="choice" data-act="${act}" data-v="${value}" aria-pressed="${selected}"><b>${title}</b>${desc ? `<span>${desc}</span>` : ''}</button>`;

  const newSeed = () => ['ola', 'cipres', 'bronce', 'olivo', 'delfin', 'ceniza'][Math.floor(Math.random() * 6)] + '-' + Math.floor(Math.random() * 10000);

  const daysSince = (day) => save.worldDay - day;

  // ---- pantallas ----

  const screens = {};

  screens.inicio = () => {
    const slots = [];
    for (let i = 1; i <= E.SLOTS; i++) {
      const { save: s, fromBackup, damaged } = store.load(i);
      if (s) {
        slots.push(`<div class="panel"><div class="herocard" style="padding:0">${A.emblem(s.hero.emblem, 56)}<div>
          <b>${esc(s.hero.name)}</b><br><span class="dim small">Ranura ${i} · nivel ${s.hero.level} · día ${s.worldDay}</span><br><span class="dim small">de ${D.origins[s.hero.origin][0]}, en ${D.cities[s.currentCityId]?.name || s.currentCityId}</span></div></div>
          ${fromBackup ? '<p class="small">La última copia estaba dañada. Se usará la copia anterior.</p>' : ''}
          <div class="row"><button class="primary" data-act="continuar" data-v="${i}">Continuar</button>
          <button data-act="ranura" data-v="${i}">Opciones</button></div>
          ${ui.viewSlot === i ? `<button class="wide" data-act="exportar" data-v="${i}">Exportar</button>
            ${store.previous(i) ? `<button class="wide" data-act="restaurar" data-v="${i}">Volver a la copia anterior</button>` : ''}
            <button class="wide" data-act="borrar" data-v="${i}">Borrar esta partida</button>` : ''}</div>`);
      } else if (damaged) {
        slots.push(`<div class="panel"><p>Ranura ${i}: la partida está dañada y no hay copia que sirva.</p>
          <button class="wide" data-act="rescatar" data-v="${i}">Ver el contenido dañado</button>
          <button class="wide" data-act="borrar" data-v="${i}">Borrar esta ranura</button></div>`);
      } else {
        slots.push(`<button class="wide" data-act="nueva" data-v="${i}">Personaje nuevo en la ranura ${i}</button>`);
      }
    }
    return `<div class="pottery"><div class="inner center">${A.figure('lanza', 80)} ${A.figure('arco', 80)} ${A.figure('manto', 80)}
      <h1>Mythos</h1><p class="small">El hilo cortado</p><p class="small dim">Versión ${BUILD.n}</p></div></div>
      ${slots.join('')}
      <div class="row"><button data-act="ir" data-v="importar">Importar partida</button><button data-act="ir" data-v="ajustes">Ajustes</button></div>`;
  };

  screens.config = () => {
    const c = ui.config;
    const groups = Object.entries(D.config).map(([key, g]) => `<fieldset><legend>${g.label}</legend>
      ${Object.entries(g.opts).map(([v, [title, desc]]) => choice('cfg', `${key}:${v}`, c[key] === v, title, desc)).join('')}</fieldset>`).join('');
    return `<h1>Partida nueva</h1>${groups}
      <label class="field" for="semilla">Semilla del mundo</label>
      <input type="text" id="semilla" data-bind="config.semilla" maxlength="40" value="${esc(c.semilla)}">
      <p class="dim small">La misma semilla repite noticias y hilos de destino. La voz con IA está apagada y llegará, si la quieres, más adelante.</p>
      <div class="panel"><h3>Tu mundo</h3><p>${Object.entries(D.config).map(([k, g]) => `${g.label}: <b>${g.opts[c[k]][0]}</b>`).join('<br>')}</p></div>
      <button class="primary wide" data-act="ir" data-v="crear">Crear personaje</button>
      <button class="wide" data-act="ir" data-v="inicio">Volver</button>`;
  };

  const spent = () => Object.values(ui.draft.attrs).reduce((a, b) => a + b, 0) - 18;
  const POINTS = 6;

  const lookFig = (name, look, h) => (window.FIG ? FIG.svg(FIG.look({ ...FIG.SPECS[name] }, look), h) : A.figure(name, h));
  // Grupos de rasgos con la elección marcada; sirve en la creación y al editar después.
  const lookFields = (look) => Object.entries(D.looks).map(([k, [title, opts]]) => `<fieldset><legend>${title}</legend><div class="chips">${Object.entries(opts).map(([o, n]) => choice('aspecto', `${k}:${o}`, look[k] === o, n)).join('')}</div></fieldset>`).join('');
  const portrait = (d) => `<div class="pottery"><div class="herocard">${lookFig(d.path === 'cazador' ? 'arco' : d.path === 'guerrero' ? 'lanza' : 'manto', d.look, 110)}<div class="center">${A.emblem(d, 84)}<p><b>${D.lineages[d.lineage][0]}</b><br>${D.paths[d.path][0]}</p></div></div></div>`;
  const NAMES = ['Ione', 'Kallias', 'Melina', 'Theron', 'Alke', 'Nikandra', 'Lykos', 'Pirene', 'Damon', 'Eirene'];
  const pick = (o) => { const k = Object.keys(o); return k[Math.floor(Math.random() * k.length)]; };
  const peek = (d) => `<div class="pottery"><div class="herocard">${lookFig(d.figure, d.look, 70)}<div>${A.emblem(d, 56)}<p class="small">${d.name ? esc(d.name) + ', ' : ''}${D.lineages[d.lineage][0]} de ${D.origins[d.origin][0]}<br>${D.paths[d.path][0]}</p></div></div></div>`;
  const resumen = (d) => {
    const fin = E.attributes(d.attrs, d.lineage, d.path);
    const row = (label, text, step) => `<div class="sumrow"><span><b>${label}</b> ${text}</span><button data-act="irpaso" data-v="${step}">Cambiar</button></div>`;
    return `<div class="panel"><h3>Resumen</h3>${row('Polis', D.origins[d.origin][0], 0)}${row('Linaje', D.lineages[d.lineage][0], 0)}${row('Camino', D.paths[d.path][0], 0)}
      ${row('Atributos', Object.entries(D.attrs).map(([k, [n]]) => `${n} ${fin[k]}`).join(', ') + (spent() < POINTS ? `. Sin repartir: ${POINTS - spent()}` : ''), 1)}</div>`;
  };
  screens.crear = () => {
    const d = ui.draft;
    let body;
    if (ui.step === 0) {
      body = `<fieldset><legend>Polis de origen</legend>${Object.entries(D.origins).map(([v, [n, god, note]]) => choice('set', `origin:${v}`, d.origin === v, n, `${god}. ${note}`)).join('')}</fieldset>
        ${portrait(d)}<fieldset><legend>Linaje</legend>${Object.entries(D.lineages).map(([v, [n, gold, mods, note]]) => choice('set', `lineage:${v}`, d.lineage === v, n,
          `${note} ${gold} dracmas. ${Object.entries(mods).map(([k, m]) => `${D.attrs[k][0]} ${m > 0 ? '+' : ''}${m}`).join(', ')}.`)).join('')}</fieldset>
        <fieldset><legend>Camino inicial</legend>${Object.entries(D.paths).map(([v, [n, mods, note]]) => choice('set', `path:${v}`, d.path === v, n,
          `${note} ${Object.keys(mods).map((k) => `${D.attrs[k][0]} +1`).join('')}.`)).join('')}</fieldset>`;
    } else if (ui.step === 1) {
      const final = E.attributes(d.attrs, d.lineage, d.path);
      body = `<h2>Atributos</h2><p>Puntos por repartir: <b>${POINTS - spent()}</b></p>
        ${Object.entries(D.attrs).map(([k, [n, note]]) => `<div class="panel"><div style="display:flex;align-items:center;gap:0.5rem">
          <div style="flex:1"><b>${n}: ${final[k]}</b><br><span class="dim small">${note}</span></div>
          <button data-act="attr" data-v="${k}:-1" aria-label="Bajar ${n}" ${d.attrs[k] <= 1 ? 'disabled' : ''}>−</button>
          <button data-act="attr" data-v="${k}:1" aria-label="Subir ${n}" ${d.attrs[k] >= 7 || spent() >= POINTS ? 'disabled' : ''}>+</button></div></div>`).join('')}
        <p class="dim small">Cada número ya incluye tu linaje y tu camino. Bajar un atributo libera puntos para otro, pero te irá peor en lo que dependa de él.</p>`;
    } else {
      body = `<label class="field" for="nombre">Nombre</label><input type="text" id="nombre" data-bind="draft.name" maxlength="24" value="${esc(d.name)}" autocomplete="off">
        ${ui.error ? `<p role="alert"><b>${ui.error}</b></p>` : ''}
        <fieldset><legend>Figura</legend><div class="chips">${Object.entries(D.figures).map(([v, n]) => choice('set', `figure:${v}`, d.figure === v, n)).join('')}</div></fieldset>
        <div class="pottery"><div class="herocard">${lookFig(d.figure, d.look, 130)}<div class="center">${A.emblem(d, 140)}</div></div></div>
        ${lookFields(d.look)}
        <fieldset><legend>Color del escudo</legend><div class="chips">${Object.entries(D.fields).map(([v, [n]]) => choice('set', `field:${v}`, d.field === v, n)).join('')}</div></fieldset>
        <fieldset><legend>Emblema</legend><div class="chips">${Object.entries(D.charges).map(([v, n]) => choice('set', `charge:${v}`, d.charge === v, n)).join('')}</div></fieldset>
        <label class="field" for="lema">Lema</label><input type="text" id="lema" data-bind="draft.motto" maxlength="40" value="${esc(d.motto)}">
        <label class="field" for="historia">Tu historia, en dos o tres líneas (opcional)</label><textarea id="historia" data-bind="draft.history" maxlength="240">${esc(d.history)}</textarea>
        <fieldset><legend>Dios patrón</legend>${choice('set', 'patron:ninguno', d.patron === 'ninguno', 'Ninguno', 'La devoción puede nacer jugando. Los dioses lo notan.')}
          ${Object.entries(D.gods).map(([v, [n, domain, note]]) => choice('set', `patron:${v}`, d.patron === v, n, `${domain}. ${note} Empiezas como devoto.`)).join('')}</fieldset>`;
    }
    return `<h1>Creación</h1><p class="dim">Paso ${ui.step + 1} de 3</p>${ui.step === 0 ? '<button class="wide" data-act="azar">Crear al azar</button>' : ui.step === 1 ? peek(d) : resumen(d)}${body}
      <button class="primary wide" data-act="paso" data-v="1">${ui.step === 2 ? 'Empezar en Corinto' : 'Siguiente'}</button>
      <button class="wide" data-act="paso" data-v="-1">Volver</button>`;
  };

  function heroBlock(s) {
    const h = s.hero;
    return `<div class="pottery"><div class="herocard">${A.hero(s, 130)}<div>
      <h2>${esc(h.name)}</h2><p>${D.lineages[h.lineage][0]} de ${D.origins[h.origin][0]}, en ${D.cities[s.currentCityId]?.name || ''}<br>${h.paths.map((p) => D.paths[p][0]).join(' y ')}</p>
      ${h.emblem.motto ? `<p><i>«${esc(h.emblem.motto)}»</i></p>` : ''}${s.patron !== 'ninguno' && D.gods[s.patron] ? `<p class="small">Dios patrón: <span class="patron">${A.icon(D.gods[s.patron][3], 20)}</span> ${D.gods[s.patron][0]}</p>` : ''}</div>${A.emblem(h.emblem, 64)}</div></div>`;
  }

  function stats() {
    const h = save.hero;
    const patron = save.patron === 'ninguno' ? null : save.gods[save.patron];
    return `<div class="stats"><div><b>${h.level}</b><span>nivel</span></div><div><b>${h.gold}</b><span>dracmas</span></div>
      <div><b>${h.kleos}</b><span>kleos (fama)</span></div></div>
      <p class="small">Experiencia ${h.xp} de ${E.xpNext(h.level)}</p><div class="bar"><i style="width:${Math.round((100 * h.xp) / E.xpNext(h.level))}%"></i></div>
      ${hpBar()}
      <p class="small">${patron ? `Favor de ${D.gods[save.patron][0]}: ${patron.favour} (${patron.rank})` : 'Sin dios patrón'}</p>
      ${h.pendingDrafts ? `<button class="primary wide" data-act="ir" data-v="draft">Elegir mejora de nivel (${h.pendingDrafts})</button>` : ''}`;
  }

  // Barra fija de arriba: día y estación, bloques como soles, vida con números, dracmas, kleos, nivel y experiencia.
  function hudHtml() {
    const s = H.stats(save), h = save.hero, n = save.actionBlocksLeft;
    const suns = Array.from({ length: E.BLOCKS }, (_, i) => `<span class="sun ${i < n ? 'on' : ''}">${A.icon('rosa', 17)}</span>`).join('');
    return `<div class="h-row"><span class="h-day">Día ${save.worldDay} · ${E.season(save.worldDay)}</span><span class="h-suns" role="img" aria-label="${n} de ${E.BLOCKS} bloques de acción">${suns}</span>
      <span class="h-num" title="Dracmas">${A.icon('dracma', 16)} ${h.gold}</span><span class="h-num" title="Kleos">${A.icon('laurel', 16)} ${h.kleos}</span></div>
      <div class="h-row"><span class="h-bar hp" role="img" aria-label="Vida ${s.hp} de ${s.maxHp}"><i style="width:${Math.round((100 * s.hp) / s.maxHp)}%"></i><b>Vida ${s.hp} / ${s.maxHp}</b></span>
      <span class="h-bar xp" role="img" aria-label="Nivel ${h.level}, experiencia ${h.xp} de ${E.xpNext(h.level)}"><i style="width:${Math.round((100 * h.xp) / E.xpNext(h.level))}%"></i><b>Nv ${h.level} · ${h.xp} XP</b></span></div>`;
  }

  function hpBar() {
    const s = H.stats(save);
    return `<p class="small">Vida ${s.hp} de ${s.maxHp}</p><div class="bar hp"><i style="width:${(100 * s.hp) / s.maxHp}%"></i></div>
      ${s.hp < s.maxHp && save.materials.hierba ? `<button class="wide" data-act="hierba">Curarte con hierbas (${save.materials.hierba})</button>` : ''}`;
  }

  function commissionBox() {
    return `<h2>Comisiones</h2><div class="panel">${H.commissions(save).map((c) => `<p class="${c.done ? 'dim' : ''}">${c.done ? 'Hecha: ' : ''}${D.commissions[c.type]}</p>`).join('')}
      <p class="small">Puntos: ${save.points}. Cada 3 abren un cofre y no caducan.</p>
      <button class="wide ${save.points >= 3 ? 'primary' : ''}" data-act="cofre" ${save.points >= 3 ? '' : 'disabled data-why="Necesitas 3 puntos de comisión."'}>Abrir cofre</button></div>`;
  }

  function dayLine() {
    const n = save.actionBlocksLeft;
    return `<p>Día ${save.worldDay}, ${E.season(save.worldDay).toLowerCase()} ·
      <span class="blocks" role="img" aria-label="${n} de ${E.BLOCKS} bloques de acción">${Array.from({ length: E.BLOCKS }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span></p>`;
  }

  function actionButton(id) {
    const a = D.actions[id];
    return `<button class="wide" data-act="accion" data-v="${id}" ${save.actionBlocksLeft ? '' : 'disabled'}>${a.label} <span class="dim small">(1 bloque)</span></button>`;
  }

  const flashBox = () => {
    const f = ui.flash;
    if (!f) return '';
    return `<div class="panel rise" role="status"><p>${f.text}</p>${f.ok ? flavor('', f.more) : ''}
      ${f.gains ? `<p><b>${f.gains.join(' · ')}</b></p>` : ''}${f.levelUp ? `<h3>Subes al nivel ${f.levelUp}</h3>` : ''}</div>`;
  };

  screens.tarjeta = () => `<h1>Tu héroe</h1>${heroBlock(save)}
    ${save.hero.historyText ? `<div class="panel">${esc(save.hero.historyText)}</div>` : ''}
    <h2>Por dónde empezar</h2>${E.hooks(save).map((id) => `<div class="panel">${D.actions[id].label}<br><span class="dim small">En: ${D.places[D.actions[id].place][0]}</span></div>`).join('')}
    <button class="primary wide" data-act="ir" data-v="ciudad">Entrar en Corinto</button>`;

  const city = () => D.cities[save.currentCityId];

  // Lo que espera respuesta va primero; el resto rellena hasta tres.
  function suggestions() {
    const d = save.divine;
    const urgent = [];
    const fest = festivalBanner();
    if (fest.startsWith('<button')) urgent.push(fest);
    if (d.ceremony) urgent.push(`<button class="primary wide" data-act="ceremonia">${d.ceremony.kind === 'visita' ? 'Esta noche no estás solo' : 'Un dios te llama'}</button>`);
    if (d.event) urgent.push(`<button class="wide" data-act="ir" data-v="evento">${d.event.type === 'celos' ? 'Un dios te manda un mensaje' : 'Alguien pide hablar contigo'}</button>`);
    if (R_owed()) urgent.push('<button class="wide" data-act="ir" data-v="reino">Te buscan: resolver el juicio</button>');
    const other = [];
    if (d.offer || DIVINE.owed(save)) other.push('<button class="wide" data-act="don">Elegir un don divino</button>');
    if (PEOPLE.unread(save)) other.push(`<button class="wide" data-act="buzon">Leer ${PEOPLE.unread(save)} ${PEOPLE.unread(save) === 1 ? 'mensaje' : 'mensajes'}</button>`);
    const z = save.lastZone && D.zones[save.lastZone];
    if (z && z.city === save.currentCityId && save.actionBlocksLeft) { const risk = H.risk(save, save.lastZone).label; other.push(`<button class="wide ${risk === 'desesperado' ? 'warn' : ''}" data-act="cazar" data-v="${save.lastZone}:caza">${risk === 'desesperado' ? '⚠ ' : ''}Repetir: ${z.name} <span class="small">(${risk}${risk === 'desesperado' ? ': toca dos veces' : ''}, 1 bloque)</span></button>`); }
    other.push(...E.hooks(save).map(actionButton));
    return [...urgent, ...other].slice(0, Math.max(3, urgent.length)).join('');
  }
  const R_owed = () => REALM.bountyHere(save);

  const shortcuts = () => {
    const n = PEOPLE.unread(save);
    const link = (attrs, ico, text) => `<button ${attrs}>${A.icon(ico, 22)}<span>${text}</span></button>`;
    return `<div class="shortcuts">${[
      link('data-act="buzon"', 'vinculo', n ? `Buzón (${n})` : 'Buzón'),
      link('data-act="ir" data-v="dioses"', 'templo', 'Dioses'),
      link('data-act="ir" data-v="reino"', 'barco', save.realm.auction ? 'Mundo · subasta' : 'Mundo'),
      link('data-act="ir" data-v="vida"', 'casa', 'Casa'),
      link('data-act="ir" data-v="diario"', 'album', 'Diario'),
      link('data-act="ir" data-v="arena"', 'laurel', 'Arena'),
    ].join('')}</div>`;
  };

  screens.ciudad = () => {
    const h = save.hero;
    const fest = festivalBanner();
    return `<div class="pottery city-head"><div class="inner center"><h1>${city().name}</h1>${A.scene(save.currentCityId)}</div></div>
    ${dayLine()}<p class="small">Nivel ${h.level} · ${h.gold} dracmas · ${h.kleos} de kleos</p>${hpBar()}${flashBox()}
    ${save.actionBlocksLeft ? '' : '<p><b>Cae la noche. Duerme para empezar otro día.</b></p>'}
    ${fest.startsWith('<button') ? '' : fest}${homeBanner()}${divineBanner()}${realmBanner()}
    ${suggestions()}
    <div class="row"><button class="primary" data-act="ir" data-v="zonas">Salir a cazar</button>
    <button class="${save.actionBlocksLeft ? '' : 'primary'}" data-act="dormir">Dormir</button></div>
    ${shortcuts()}
    <h2>Lugares</h2><div class="places">${Object.entries(D.places).map(([id, [name, ico]]) => {
      const n = (id === 'templos' ? Object.keys(D.gods).length : 0) + Object.keys(D.actions).filter((k) => D.actions[k].place === id && E.available(save, k)).length;
      return `<button data-act="lugar" data-v="${id}">${A.icon(ico, 28)}<span>${name}<small>${id === 'casa' ? 'Descansar' : `${n} ${n === 1 ? 'acción' : 'acciones'}`}</small></span></button>`;
    }).join('')}</div>
    ${commissionBox()}`;
  };

  screens.lugar = () => {
    const [name, ico, base, later] = D.places[ui.place];
    const desc = city().places[ui.place] || base;
    let body = Object.keys(D.actions).filter((k) => D.actions[k].place === ui.place && E.available(save, k)).map(actionButton).join('');
    if (ui.place === 'templos') {
      const cost = E.offerCost(save);
      body += Object.entries(D.gods).map(([id, [n, domain, note, sym]]) => `<div class="panel"><div class="god">${A.altar(id, 84)}<div><b>${n}</b><br>
        <span class="dim small">${domain}. ${save.currentCityId === 'corinto' || !/Istmo|Acrocorinto|Corinto/.test(note) ? note : `Tiene altar en ${city().name}.`}</span><br><span class="small">Favor ${save.gods[id].favour} · ${save.gods[id].rank}</span></div></div>
        <button class="wide" data-act="ofrenda" data-v="${id}" ${save.actionBlocksLeft && save.hero.gold >= cost ? '' : 'disabled'}>Ofrenda a ${n} <span class="dim small">(${cost} dracmas, 1 bloque)</span></button></div>`).join('');
    }
    if (ui.place === 'casa') body = `${hpBar()}<button class="primary wide" data-act="dormir">Dormir hasta el amanecer</button>`;
    if (ui.place === 'puerta') body = '<button class="primary wide" data-act="ir" data-v="zonas">Salir a cazar</button><button class="wide" data-act="ir" data-v="mapa">Viajar</button>' + body;
    if (ui.place === 'puerto') body = '<button class="primary wide" data-act="ir" data-v="mapa">Viajar</button>' + body;
    if (ui.place === 'gimnasio') body = '<button class="primary wide" data-act="ir" data-v="arena">Arena y escalera</button>' + body;
    if (ui.place === 'agora') body = '<button class="primary wide" data-act="ir" data-v="mercado">Abrir el mercado</button>' + body;
    if (ui.place === 'taller') body += `<h2>Mejorar equipo</h2><p class="small">Tienes ${save.materials.bronce} de bronce y ${save.materials.piel} de piel.</p>
      ${save.inventory.filter((i) => i.plus < 3).map((i) => { const c = H.upgradeCost(i, save); const lack = [['dracmas', c.gold - save.hero.gold], ['bronce', c.bronce - save.materials.bronce], ['piel', c.piel - save.materials.piel]]
        .filter(([, n]) => n > 0).map(([k, n]) => (k === 'dracmas' ? `${n} ${n === 1 ? 'dracma' : 'dracmas'}` : `${n} de ${k}`));
        return `<div class="panel">${itemLine(i)}
        <button class="wide" data-act="mejorar" data-v="${i.uid}" ${lack.length ? `disabled data-why="Te ${lack.length === 1 && /^1 /.test(lack[0]) ? 'falta' : 'faltan'} ${lack.join(', ')}."` : ''}>Mejorar (${c.gold} dracmas, ${c.bronce} bronce, ${c.piel} piel)</button></div>`; }).join('')}`;
    return `<button data-act="ir" data-v="ciudad">Volver a la ciudad</button>
      <h1>${A.icon(ico, 28)} ${name}</h1><div class="pottery place">${A.band(ui.place)}</div>${flavor(desc)}${dayLine()}<p class="small">${save.hero.gold} dracmas</p>${flashBox()}${body}
      <p class="dim small">${later || ''}</p>`;
  };

  screens.amanecer = () => {
    const r = save.report;
    return `<div class="alba" aria-hidden="true"></div><h1>Amanecer del día ${r.day}</h1>
      <div class="panel rise"><h3>Ingresos</h3><p>Tu casa rinde <b>${r.income} dracmas</b>.</p>${r.unused ? flavor(r.unused === 1 ? 'Quedó 1 bloque sin usar. No pasa nada.' : `Quedaron ${r.unused} bloques sin usar. No pasa nada.`) : ''}</div>
      <div class="panel rise"><h3>Noticias</h3>${r.news.map((n) => `<p>${esc(n)}</p>`).join('')}</div>
      <div class="panel rise"><h3>Mensaje</h3><p>${esc(r.message)}</p></div>
      <div class="panel rise"><h3>En el calendario</h3><p>${esc(r.due)}</p></div>
      <h2>Para hoy</h2>${E.hooks(save).map((id) => `<p>${D.actions[id].label} <span class="dim small">· ${D.places[D.actions[id].place][0]}</span></p>`).join('')}
      <button class="primary wide" data-act="ir" data-v="ciudad">Salir a la ciudad</button>`;
  };

  screens.regreso = () => `<h1>Al volver</h1><div class="panel rise"><h3>Cofre de casa</h3><p>Mientras no estabas, tu casa juntó <b>${ui.chest} dracmas</b>.</p>
    <p class="dim">El día del juego no ha avanzado.</p></div><button class="primary wide" data-act="ir" data-v="ciudad">Salir a la ciudad</button>`;

  // ---- etapa 1: zonas, combate, botín, mejoras, equipo y mercado ----

  const signed = (n, pct) => `${n > 0 ? '+' : ''}${pct ? Math.round(n * 100) + ' %' : n}`;
  const STAT = { atk: 'ataque', def: 'defensa', hp: 'vida', crit: 'crítico', dodge: 'esquiva' };
  const weaponIcon = (id, name) => (/arco/i.test(name) ? 'arco' : /lanza/i.test(name) ? 'lanza' : /xifos|kopis|espada/i.test(name) ? 'espada' : /tridente/i.test(name) ? 'tridente' : 'martillo');
  // Frente a lo que llevas puesto en el mismo hueco: flecha, signo y cifra, en palabras además de color.
  function compare(inst) {
    const [, slot] = D.items[inst.id];
    const worn = save.inventory.find((i) => i.uid !== inst.uid && H.isWorn(save, i.uid) && D.items[i.id][1] === slot);
    if (!worn) return '';
    const a = H.itemStats(inst), b = H.itemStats(worn);
    const parts = Object.keys(STAT).map((k) => {
      const d = (a[k] || 0) - (b[k] || 0);
      if (!d) return '';
      const n = k === 'crit' || k === 'dodge' ? `${Math.round(Math.abs(d) * 100)} %` : Math.abs(d);
      return `<span class="${d > 0 ? 'up' : 'down'}">${A.icon(d > 0 ? 'sube' : 'baja', 12)} ${d > 0 ? '+' : '−'}${n} ${STAT[k]}</span>`;
    }).filter(Boolean);
    return `<div class="cmp small">Frente a ${D.items[worn.id][0]}: ${parts.join(' ') || '<span class="dim">igual</span>'}</div>`;
  }
  function itemLine(inst) {
    const [name, slot, rarity] = D.items[inst.id];
    const s = H.itemStats(inst);
    const text = Object.entries(s).filter(([, v]) => v).map(([k, v]) => `${STAT[k]} ${signed(v, k === 'crit' || k === 'dodge')}`).join(', ');
    const set = Object.values(D.sets).find((x) => x.items.includes(inst.id));
    return `<div class="item r-${rarity}"><span class="itile">${A.icon(A.itemIcon(inst.id, slot), 34)}</span><div>
      <b>${name}${inst.plus ? ' +' + inst.plus : ''}</b><br><span class="small"><b class="rar">${D.rarities[rarity][0]}</b> · ${D.slots[slot]} · ${text}</span>${compare(inst)}
      ${set ? `<br><span class="small dim">${set.name}: ${set.text}</span>` : ''}${D.history?.[inst.id] ? `<br><span class="small dim">${D.history[inst.id].map(esc).join(' ')}</span>` : ''}</div></div>`;
  }

  screens.zonas = () => `<button data-act="ir" data-v="ciudad">Volver a la ciudad</button><h1>Caza</h1>${dayLine()}${hpBar()}
    ${save.currentCityId === D.ruin.city ? `<button class="choice" data-act="ir" data-v="ruina"><b>${D.ruin.name}</b><span>Ruina de 3 pisos · nivel ${D.ruin.level}${save.dive ? ' · estás dentro' : ''}</span></button>` : ''}
    ${Object.entries(D.zones).filter(([, z]) => (z.ship ? save.realm.ship : z.city === save.currentCityId)).map(([id, z]) => {
      const risk = H.risk(save, id);
      return `<button class="choice" data-act="zona" data-v="${id}"><b>${z.name}</b><span>Nivel ${z.level} · ${risk.label} · ${save.zones[id].wins >= 5 ? 'dominada' : `dominio ${save.zones[id].wins} de 5`}</span></button>`;
    }).join('')}`;

  screens.zona = () => {
    const id = ui.zone;
    const z = D.zones[id];
    const state = save.zones[id];
    const risk = H.risk(save, id, false, ui.stance);
    const off = save.actionBlocksLeft ? '' : 'disabled';
    const boss = z.boss && D.enemies[z.boss][0];
    return `<button data-act="ir" data-v="zonas">Volver a las zonas</button><h1>${z.name}</h1>${flavor(z.text)}${dayLine()}${hpBar()}${flashBox()}
      <div class="panel"><p>Nivel recomendado ${z.level}. Hoy, para ti, con tu vida de ahora (${H.stats(save).hp} de ${H.stats(save).maxHp}): <b class="risk-${risk.label}">${risk.label}</b> (${Math.round(risk.chance * 100)} % de victoria).</p>
        <p class="small">Cada cacería son tres peleas seguidas sin curarte.</p>
        <p class="small">Enemigos: ${[...z.enemies.filter((e) => save.bestiary[e]).map((e) => D.enemies[e][0]), ...(z.enemies.some((e) => !save.bestiary[e]) ? [`${z.enemies.filter((e) => !save.bestiary[e]).length} sin descubrir`] : [])].join(', ')}.</p>
        <p class="small">Botín posible: ${Object.keys(z.rarity).map((k) => D.rarities[k][0].toLowerCase()).join(', ')}. Garantía de ${D.rarities[z.pity][0].toLowerCase()} en ${8 - state.dry} cacerías ganadas como mucho.</p></div>
      <fieldset><legend>Postura</legend><div class="chips">${Object.entries(D.posturas).map(([k, s]) => choice('postura', k, (ui.stance || 'normal') === k, `${s.name}: ${Math.round(H.risk(save, id, false, k).chance * 100)} % de victoria`, `${s.text} Recompensa ×${s.reward}.`)).join('')}</div></fieldset>
      <button class="primary wide" data-act="cazar" data-v="${id}:caza" ${off}>Cazar <span class="small">(1 bloque)</span></button>
      ${state.wins >= 5 ? `<button class="wide" data-act="cazar" data-v="${id}:barrido" ${off}>Barrer sin mirar <span class="dim small">(70 % de recompensa, 1 bloque)</span></button>` : ''}
      <button class="wide" data-act="recolectar" data-v="${id}" ${off}>Recolectar <span class="dim small">(1 bloque)</span></button>
      ${boss ? `<div class="panel"><h3>${boss}</h3><p class="small">Rastro: ${state.trail} de 5. Cada cacería ganada lo acerca.</p><div class="bar"><i style="width:${state.trail * 20}%"></i></div>
        <button class="wide" data-act="jefe" data-v="${id}" ${state.trail >= 5 && save.actionBlocksLeft ? '' : `disabled data-why="${state.trail < 5 ? 'Aún no tienes el rastro completo.' : 'Sin bloques: duerme para seguir.'}"`}>Seguir el rastro${state.trail >= 5 ? ' <span class="dim small">(duelo, 1 bloque)</span>' : ''}</button></div>` : ''}`;
  };

  let playTimer;
  screens.combate = () => {
    const f = ui.fight;
    return `<h1>${f.title || D.zones[f.zone].name}</h1>
      <div class="pottery arena"><div class="fighters">
        <div id="me">${A.hero(save, 110)}<div class="bar hp"><i id="hp-me" style="width:${(100 * f.start) / f.maxHp}%"></i></div><span id="pop-me" class="pop"></span><b id="n-me" class="hpn">${f.start} / ${f.maxHp}</b></div>
        <div id="foe"><span id="foe-art"></span><div class="bar hp"><i id="hp-foe" style="width:100%"></i></div><span id="pop-foe" class="pop"></span><b id="n-foe" class="hpn"></b></div>
      </div>
      <div id="controls"><div class="row speeds">${[1, 2, 3].map((n) => `<button data-act="velocidad" data-v="${n}" aria-pressed="${settings.speed === n}">×${n}</button>`).join('')}<button data-act="saltar">Saltar</button></div></div></div>
      <p id="foe-name" class="center"></p><p id="fight-log" class="center" role="status"></p>
      <div id="fight-end"></div>`;
  };

  const $ = (id) => document.getElementById(id);
  const animate = (id, name) => { const el = $(id); el.classList.remove(name); void el.offsetWidth; el.classList.add(name); };

  function showFoe(fight) {
    $('foe-art').innerHTML = A.foe(fight.art, 110);
    $('foe-name').textContent = fight.name;
    $('hp-foe').style.width = '100%';
    $('n-foe').textContent = `${fight.maxFoe} / ${fight.maxFoe}`;
    $('foe').querySelector('#foe-art').classList.remove('down');
  }

  function play(i = 0, j = -1) {
    const f = ui.fight;
    const fight = f.fights[i];
    if (!fight) return finishFight();
    let wait = 500;
    if (j < 0) showFoe(fight);
    else {
      const ev = fight.events[j];
      const target = ev.who === 'h' && ev.type !== 'heal' ? 'foe' : 'me';
      $('fight-log').textContent = ev.text;
      $('hp-me').style.width = `${(100 * ev.hp) / f.maxHp}%`;
      $('hp-foe').style.width = `${(100 * ev.foe) / fight.maxFoe}%`;
      $('n-me').textContent = `${Math.max(0, ev.hp)} / ${f.maxHp}`;
      $('n-foe').textContent = `${Math.max(0, ev.foe)} / ${fight.maxFoe}`;
      const pop = $(`pop-${target}`);
      pop.textContent = ev.type === 'miss' ? 'fallo' : ev.type === 'block' ? 'bloqueo' : ev.type === 'heal' ? `+${ev.dmg}` : ev.dmg ? `-${ev.dmg}` : '';
      pop.className = `pop ${ev.type}`;
      animate(`pop-${target}`, 'go');
      animate(ev.who === 'h' ? 'me' : 'foe', ev.who === 'h' ? 'lunge-r' : 'lunge-l');
      if (ev.type === 'hit' || ev.type === 'crit') animate(target, 'flash');
      if (ev.type === 'block') { animate(target, 'guard'); tone([330, 262]); }
      if (ev.who !== 'h' && (ev.type === 'hit' || ev.type === 'crit')) animate('me', 'shake');
      if (ev.type === 'crit') { animate(target, 'shake'); wait = 750; tone([180, 120]); }
      else if (ev.type === 'hit') tone([ev.who === 'h' ? 220 : 160]);
      else if (ev.type === 'heal') tone([523, 659]);
      // Golpe final a cámara lenta.
      if (j === fight.events.length - 1) {
        wait = 1100;
        animate(target === 'me' ? 'me' : 'foe', 'remate');
      }
    }
    const [ni, nj] = j + 1 < fight.events.length ? [i, j + 1] : [i + 1, -1];
    playTimer = setTimeout(() => play(ni, nj), wait / settings.speed);
  }

  // Junta los materiales repetidos en una sola fila.
  function groupLoot(loot) {
    const out = [];
    for (const l of loot) {
      const same = l.kind === 'mat' && out.find((o) => o.kind === 'mat' && o.id === l.id);
      if (same) same.n += l.n;
      else out.push({ ...l });
    }
    return out;
  }

  function lootCard(l, n) {
    if (l.kind === 'mat') return `<div class="panel loot" style="animation-delay:${n * 0.08}s"><span class="item"><span class="itile">${A.icon(l.id, 28)}</span><b>${D.materials[l.id][0]} ×${l.n}</b></span></div>`;
    const inst = save.inventory.find((x) => x.uid === l.uid);
    return `<div class="panel loot r-${l.rarity}" style="animation-delay:${n * 0.08}s">${l.fresh ? '<b class="seal">Nuevo</b>' : ''}${itemLine(inst || { id: l.id, plus: 0 })}
      ${inst && !H.isWorn(save, l.uid) ? `<button class="wide" data-act="equipar" data-v="${l.uid}">Equipar</button>` : ''}</div>`;
  }

  function summary() {
    const f = ui.fight;
    const head = f.win ? (f.mode === 'jefe' ? 'Hazaña cumplida' : 'Victoria') : 'Caes herido';
    return `<div class="rise"><h2>${head}</h2>
      ${f.levelUp ? `<div class="levelup">${A.icon('laurel', 48)}<h3>Subes al nivel ${f.levelUp}</h3></div>` : ''}
      <p><b>+${f.gold} dracmas · +${f.xp} XP</b>${f.lost ? ` · pierdes ${f.lost} dracmas en la huida` : ''}</p>
      ${f.note ? `<p><b>${f.note}</b></p>` : ''}
      ${f.win || f.mode === 'arena' ? '' : `<p class="dim">Vuelves con 1 de vida. Cúrate con hierbas o duerme.</p>${f.gold || f.xp || f.loot.length ? '<p class="small">Conservas lo que ganaste a los que venciste antes de caer.</p>' : ''}`}
      ${f.titles.map((t) => `<p><b>Título nuevo: ${esc(t)}</b></p>`).join('')}
      ${groupLoot(f.loot).map(lootCard).join('') || '<p class="dim">Sin botín esta vez.</p>'}
      ${save.hero.pendingDrafts ? '<button class="primary wide" data-act="ir" data-v="draft">Elegir mejora de nivel</button>' : ''}
      ${f.after ? f.after() : `${f.mode === 'caza' || f.mode === 'barrido' ? `<button class="wide" data-act="cazar" data-v="${f.zone}:${f.mode}" ${save.actionBlocksLeft ? '' : 'disabled'}>Repetir <span class="dim small">(${H.risk(save, f.zone).label}, 1 bloque)</span></button>` : ''}
      <button class="wide" data-act="zona" data-v="${f.zone}">Volver a la zona</button>`}
      <button class="wide" data-act="ir" data-v="ciudad">Volver a la ciudad</button></div>`;
  }

  function finishFight() {
    clearTimeout(playTimer);
    if ($('controls')) $('controls').remove();
    const last = ui.fight.fights.at(-1);
    showFoe(last);
    $('hp-me').style.width = `${(100 * ui.fight.hp) / ui.fight.maxHp}%`;
    $('hp-foe').style.width = `${(100 * last.events.at(-1).foe) / last.maxFoe}%`;
    $('n-me').textContent = `${Math.max(0, ui.fight.hp)} / ${ui.fight.maxHp}`;
    $('n-foe').textContent = `${Math.max(0, last.events.at(-1).foe)} / ${last.maxFoe}`;
    $(last.win ? 'foe-art' : 'me').classList.add('down');
    $('fight-log').textContent = '';
    $('fight-end').innerHTML = `<div class="sello ${ui.fight.win ? 'gana' : 'pierde'}" role="status">${ui.fight.win ? 'Victoria' : 'Derrota'}</div>${summary()}`;
    ui.fight.over = true;
    tone(ui.fight.levelUp ? [392, 494, 587, 784] : ui.fight.win ? [440, 587, 740] : [220, 165]);
    if (ui.fight.loot?.some((l) => l.rarity === 'epico' || l.rarity === 'legendario')) setTimeout(() => tone([330, 415, 523, 659, 831]), 450);
  }

  screens.draft = () => {
    const options = H.draftOptions(save);
    if (!options) return `<h1>Mejoras</h1><p>No tienes mejoras pendientes.</p><button class="primary wide" data-act="ir" data-v="ciudad">Volver a la ciudad</button>`;
    return `<h1>Nivel ${save.hero.level}</h1><p>Elige una de tres.</p>
      ${options.map((id) => {
        if (id.startsWith('attr:')) {
          const k = id.slice(5);
          return `<button class="choice rise" data-act="elegir" data-v="${id}"><b>${D.attrs[k][0]} +1</b><span>${D.attrs[k][1]}</span></button>`;
        }
        const [name, desc] = D.traits[id];
        return `<button class="choice rise" data-act="elegir" data-v="${id}"><b>${name}</b><span>${desc}</span>
          ${H.synergyWith(save, id).map((s) => `<span class="synergy">Sinergia: ${s[0]}. ${s[3]}</span>`).join('')}</button>`;
      }).join('')}
      <button class="wide" data-act="elegir" data-v="ofrenda">Ofrecerlo a los dioses <span class="dim small">(+${D.offeringGold} dracmas)</span></button><p class="small dim">Renuncias a la mejora de este nivel a cambio de dracmas.</p>
      <button class="wide" data-act="ir" data-v="ciudad">Decidir luego</button>`;
  };

  function gearBlock() {
    const s = H.stats(save);
    const bag = save.inventory.filter((i) => !H.isWorn(save, i.uid));
    const card = (i, label) => `<div class="panel">${itemLine(i)}<button class="wide" data-act="equipar" data-v="${i.uid}">${label}</button></div>`;
    return `<h2>Combate</h2><div class="stats"><div><b>${s.atk}</b><span>ataque</span></div><div><b>${s.def}</b><span>defensa</span></div><div><b>${s.maxHp}</b><span>vida</span></div>
        <div><b>${Math.round(s.crit * 100)} %</b><span>crítico</span></div><div><b>${Math.round(s.dodge * 100)} %</b><span>esquiva</span></div></div>
      <h2>Huecos</h2><div class="slotrow">${Object.entries(D.slots).map(([slot, name]) => {
        const it = save.inventory.find((i) => H.isWorn(save, i.uid) && D.items[i.id][1] === slot);
        const r = it ? D.items[it.id][2] : '';
        return `<div class="slot ${it ? 'r-' + r : 'empty'}"><span class="itile">${A.icon(it ? A.itemIcon(it.id, slot) : A.itemIcon('', slot), 30)}</span><small>${it ? D.items[it.id][0] : name + ': vacío'}</small></div>`;
      }).join('')}</div>
      <h2>Build</h2><div class="panel">${H.traits(save).map((t) => `<p><b>${D.traits[t][0]}.</b> <span class="small">${D.traits[t][1]}</span></p>`).join('')}
        ${H.synergies(save).map((id) => `<p class="synergy"><b>${D.synergies[id][0]}.</b> ${D.synergies[id][3]}</p>`).join('')}
        ${Object.entries(D.sets).filter(([id]) => H.hasSet(save, id)).map(([, x]) => `<p class="synergy"><b>${x.name}.</b> ${x.text}</p>`).join('')}</div>
      ${save.hero.titles.length ? `<h2>Títulos</h2><div class="panel">${save.hero.titles.map((t) => `<p>${esc(t)}</p>`).join('')}</div>` : ''}
      <h2>Equipado</h2>${save.inventory.filter((i) => H.isWorn(save, i.uid)).map((i) => card(i, 'Quitar')).join('') || '<p class="dim">Nada puesto.</p>'}
      <h2>Bolsa</h2><p class="mats">${Object.entries(D.materials).map(([k, [n]]) => `<span>${A.icon(k, 18)} ${n} ${save.materials[k]}</span>`).join('')}</p>
      ${Object.entries(D.slots).map(([slot, name]) => { const mine = bag.filter((i) => D.items[i.id][1] === slot); return mine.length ? `<h3>${name} (${mine.length})</h3>${mine.map((i) => card(i, 'Equipar')).join('')}` : ''; }).join('') || '<p class="dim">La bolsa no tiene equipo.</p>'}`;
  }

  screens.mercado = () => {
    const wares = [...city().wares, ...city().buys];
    const bag = save.inventory.filter((i) => !H.isWorn(save, i.uid));
    return `<button data-act="ir" data-v="ciudad">Volver a la ciudad</button><h1>Mercado de ${city().name}</h1><p class="dim">${city().note}</p><p><b>${save.hero.gold} dracmas</b></p>${flashBox()}
      <h2>Vender</h2>
      ${bag.some((i) => D.items[i.id][2] === 'comun' && !i.plus) ? '<button class="wide" data-act="vender" data-v="comunes">Vender todos los comunes sin equipar</button>' : ''}
      ${Object.entries(D.materials).filter(([k]) => save.materials[k]).map(([k, [n]]) => `<button class="wide" data-act="vender" data-v="${k}">${A.icon(k, 18)} Vender ${n.toLowerCase()} (${save.materials[k]}) por ${Math.round(save.materials[k] * H.matPrice(save, k))}</button>`).join('')}
      ${bag.map((i) => `<div class="panel">${itemLine(i)}<button class="wide" data-act="vender" data-v="${i.uid}">Vender por ${H.price(save, i)}</button></div>`).join('')}
      <h2>Comprar</h2>
      ${wares.map((id) => `<div class="panel">${D.materials[id] ? `<span class="item"><span class="itile">${A.icon(id, 28)}</span><b>${D.materials[id][0]}</b></span>${id === 'hierba' ? '<br><span class="small">Devuelven media vida.</span>' : ''}` : itemLine({ id, plus: 0 })}
        <button class="wide" data-act="comprar" data-v="${id}" ${save.hero.gold >= H.buyPrice(save, id) ? '' : 'disabled'}>Comprar por ${H.buyPrice(save, id)}</button></div>`).join('')}`;
  };

  screens.personaje = () => {
    const h = save.hero;
    const last = save.lastExportDay;
    return `<h1>Personaje</h1>${heroBlock(save)}${stats()}
      <button class="wide" data-act="ir" data-v="aspecto">Cambiar aspecto</button><h2>Atributos</h2><div class="stats">${Object.entries(D.attrs).map(([k, [n]]) => `<div><b>${h.attributes[k]}</b><span>${n}</span><i class="attrbar"><i style="width:${Math.min(100, h.attributes[k] * 10)}%"></i></i></div>`).join('')}</div>
      ${h.historyText ? `<div class="panel">${esc(h.historyText)}</div>` : ''}
      ${gearBlock()}
      <h2>Crónica</h2><div class="panel">${save.chronicle.slice(-8).reverse().map((c) => `<p>${esc(c)}</p>`).join('')}</div>
      <h2>Partida</h2><p class="small dim">Última exportación: ${last === undefined ? 'nunca' : daysSince(last) === 0 ? 'hoy, en tiempo del juego' : `hace ${daysSince(last)} días del juego`}.
      El navegador puede borrar lo guardado: exporta de vez en cuando.</p>
      <button class="wide" data-act="exportar" data-v="${slot}">Exportar partida</button>
      <button class="wide" data-act="ir" data-v="ajustes">Ajustes</button>
      <button class="wide" data-act="ir" data-v="inicio">Cambiar de partida</button>`;
  };

  screens.aspecto = () => `<button data-act="ir" data-v="personaje">Volver</button><h1>Aspecto</h1><div class="pottery lookprev"><div class="herocard">${A.hero(save, 110)}<div class="center">${A.emblem(save.hero.emblem, 84)}</div></div></div>
    <p class="small dim">El casco o la armadura que lleves puestos mandan sobre el peinado.</p>${lookFields(save.hero.look)}`;

  screens.album = () => {
    const glyph = (known, ico) => (/^dios_/.test(ico) ? `<span class="${known ? 'portrait' : 'portrait silhouette'}">${A.figure(ico, 48)}${known ? '' : '<em class="q">?</em>'}</span>` : `<span class="${known ? 'itile mini' : 'itile mini silhouette'}">${A.icon(ico, 28)}${known ? '' : '<em class="q">?</em>'}</span>`);
    const entry = (known, ico, name, hint) => `<div class="panel god" data-n="${known ? esc(name.toLowerCase()) : ''}">${glyph(known, ico)}
      <div><b>${known ? name : '???'}</b><br><span class="dim small">${hint}</span></div></div>`;
    const gods = Object.entries(D.gods).map(([id, g]) => [save.gods[id].favour > 0, 'dios_' + id, g[0], save.gods[id].favour > 0 ? g[1] : 'Haz una ofrenda en los templos.']);
    const went = (n) => city().name === n || Object.keys(save.atlas?.seen || {}).some((id) => D.cities[id]?.name === n) || save.chronicle.some((c) => c.includes(`Llega a ${n} `));
    const seen = went('Argos');
    const places = [[true, 'muralla', 'Corinto', 'Ciudad de dos puertos.'], [save.done.includes('peirene'), 'anfora', 'Fuente Pirene', 'Algo se cuenta junto a la puerta.'], [seen, 'barco', 'Argos', seen ? 'Ciudad de Hera y de caballos.' : 'Al final de un camino.'],
      [went('Atenas'), 'templo', 'Atenas', 'Aceite, plata y pleitos.'], [went('Esparta'), 'escudo', 'Esparta', 'Poca plata y mucho hierro.']];
    for (const c of D.regions.flatMap((r) => Object.values(r.cities || {}))) places.push([went(c.name), 'muralla', c.name, went(c.name) ? c.note : 'Al final de un camino.']);
    const beasts = Object.entries(D.enemies).map(([id, e]) => {
      const b = save.bestiary[id];
      return [!!b?.kills, e[6], e[0], !b ? 'Se esconde en alguna zona.' : !b.kills ? 'Visto, sin vencer.' : `Vencidos: ${b.kills}. ${b.kills >= 3 ? `Debilidad: ${e[8]} Le haces un 15 % más.` : `Su debilidad se revela al vencer ${3 - b.kills} más.`}`];
    });
    const gear = Object.entries(D.items).map(([id, i]) => [save.found.includes(id), A.itemIcon(id, i[1]), i[0], D.rarities[i[2]][0]]);
    for (const [id, [name, text]] of Object.entries(D.pantheon)) gods.push([MYTH.has(save, id), 'templo', name, MYTH.has(save, id) ? D.verbs[id] : text]);
    for (const [id, s] of Object.entries(D.secrets)) gods.push([MYTH.found(save, id), 'luna', s.name, MYTH.found(save, id) ? s.boon : 'Alguien lo recuerda todavía.']);
    const all = [...gods, ...places, ...beasts, ...gear];
    return `<h1>Álbum</h1><p>${all.filter((x) => x[0]).length} de ${all.length} descubiertos</p>
      <label class="field" for="buscar">Buscar en lo descubierto</label><input type="search" id="buscar" autocomplete="off" placeholder="Nombre"><p id="sinbusca" class="dim small" hidden>Nada descubierto con ese nombre.</p>
      ${(() => { const n = (l) => `${l.filter((x) => x[0]).length}/${l.length}`; album.n = n; return ''; })()}<h2>Dioses (${album.n(gods)})</h2><div class="agrid">${gods.map((x) => entry(...x)).join('')}</div><h2>Lugares (${album.n(places)})</h2><div class="agrid">${places.map((x) => entry(...x)).join('')}</div>
      <h2>Bestiario (${album.n(beasts)})</h2><div class="agrid">${beasts.map((b) => `<div class="panel god" data-n="${b[0] ? esc(b[2].toLowerCase()) : ''}"><span class="${b[0] ? 'portrait' : 'portrait silhouette'}">${A.foe(b[1], 48)}${b[0] ? '' : '<em class="q">?</em>'}</span>
        <div><b>${b[0] ? b[2] : '???'}</b><br><span class="dim small">${b[3]}</span></div></div>`).join('')}</div>
      <h2>Equipo (${album.n(gear)})</h2><div class="agrid">${gear.map((x) => entry(...x)).join('')}</div>`;
  };
  const album = {};

  screens.ajustes = () => {
    const group = (label, key, opts) => `<fieldset><legend>${label}</legend><div class="chips">${opts.map(([v, n]) => choice('ajuste', `${key}:${v}`, String(settings[key]) === String(v), n)).join('')}</div></fieldset>`;
    const world = save && ['muerte', 'dificultad', 'director'].map((k) => `<fieldset><legend>${D.config[k].label}</legend><div class="chips">
      ${Object.entries(D.config[k].opts).map(([v, [n]]) => choice('mundo', `${k}:${v}`, save.config[k] === v, n)).join('')}</div></fieldset>`).join('');
    return `<h1>Ajustes</h1>
      ${group('Tamaño de letra', 'size', [['normal', 'Normal'], ['grande', 'Grande'], ['enorme', 'Muy grande']])}
      ${group('Longitud de texto', 'length', [['breve', 'Breve'], ['normal', 'Normal'], ['inmersiva', 'Inmersiva']])}
      ${group('Reducir movimiento', 'motion', [[false, 'No'], [true, 'Sí']])}
      ${group('Sonido', 'sound', [[true, 'Encendido'], [false, 'Apagado']])}
      ${group('Velocidad de combate', 'speed', [[1, '×1'], [2, '×2'], [3, '×3']])}
      ${group('Saltar peleas seguras', 'skip', [[false, 'No'], [true, 'Sí']])}${world || ''}
      <h2>Versión ${BUILD.n}</h2><details open><summary>Qué cambió</summary>${BUILD.notes.map((n) => `<p class="small">${n}</p>`).join('')}</details>
      <button class="primary wide listo" data-act="ir" data-v="${save ? 'personaje' : 'inicio'}">Listo</button>`;
  };

  screens.exportar = () => `<h1>Exportar</h1><p>Guarda este archivo en la app Archivos o copia el código en una nota.</p>
    <button class="primary wide" data-act="descargar">Descargar archivo</button>
    <button class="wide" data-act="copiar">Copiar código</button>
    <label class="field" for="codigo">Código de la partida</label><textarea id="codigo" readonly>${esc(ui.code)}</textarea>
    <button class="wide" data-act="ir" data-v="${ui.back}">Volver</button>`;

  screens.importar = () => `<h1>Importar</h1><p>Elige el archivo exportado o pega el código.</p>
    <label class="field" for="archivo">Archivo de partida</label><input type="file" id="archivo" accept=".json,application/json">
    <label class="field" for="pegar">Código</label><textarea id="pegar" data-bind="ui.code">${esc(ui.code)}</textarea>
    ${ui.error ? `<p role="alert"><b>${esc(ui.error)}</b></p>` : ''}
    <p>Guardar en:</p><div class="row">${Array.from({ length: E.SLOTS }, (_, i) => `<button data-act="importar" data-v="${i + 1}">Ranura ${i + 1}</button>`).join('')}</div>
    <button class="wide" data-act="ir" data-v="inicio">Volver</button>`;

  // ---- render y acciones ----

  const NAV = [['ciudad', 'Ciudad', 'muralla'], ['mapa', 'Mapa', 'mapa'], ['personaje', 'Personaje', 'persona'], ['relaciones', 'Relaciones', 'vinculo'], ['album', 'Álbum', 'album']];
  const CITY = ['polis', 'ciudad', 'lugar', 'zonas', 'zona', 'mercado', 'draft', 'regreso', 'diario', 'arena', 'ruina', 'viaje', 'festival', 'casa', 'buzon', 'dioses', 'bendicion', 'evento', 'ceremonia', 'llegada'];
  const IN_GAME = [...CITY, 'menores', 'entreno', 'historia', 'gestas_lista', 'codice', 'guia', 'mapa', 'personaje', 'relaciones', 'album', 'aspecto', 'persona', 'linaje', 'duelo', 'muerte', 'reino', 'vida', 'gestas', 'travesia', 'alla', 'cocina', 'debate', 'tarjeta', 'rumores', 'epopeyas', 'relatos', 'viajero'];

  function render(keepScroll) {
    const y = window.scrollY;
    const before = window.FX?.before(app);
    const forced = save && IN_GAME.includes(ui.screen) && window.forcedScreen?.();
    if (forced) ui.screen = forced;
    app.innerHTML = screens[ui.screen]();
    nav.hidden = !!forced || !IN_GAME.includes(ui.screen);
    hud.hidden = nav.hidden || !save;
    if (!hud.hidden) hud.innerHTML = hudHtml();
    document.body.classList.toggle('con-hud', !hud.hidden);
    nav.innerHTML = NAV.map(([v, n, i]) => `<button data-act="ir" data-v="${v}" ${ui.screen === v || (v === 'ciudad' && CITY.includes(ui.screen)) || (v === 'relaciones' && ui.screen === 'persona') ? 'aria-current="page"' : ''}>${A.icon(i)}${n}</button>`).join('');
    explain();
    window.FX?.after(app, before, ui.screen, save);
    window.scrollTo(0, keepScroll ? y : 0);
  }

  // Todo botón apagado dice por qué.
  function explain() {
    if (!save) return;
    app.querySelectorAll('button:disabled:not([data-act="attr"])').forEach((b) => {
      let why = b.dataset.why;
      if (!why) {
        const cost = b.textContent.match(/(\d+) dracmas/) || b.textContent.match(/Comprar por (\d+)/);
        if (/bloque/.test(b.textContent) && !save.actionBlocksLeft) why = 'Sin bloques: duerme para seguir.';
        else if (cost && save.hero.gold < +cost[1]) why = cost[1] - save.hero.gold === 1 ? 'Te falta 1 dracma.' : `Te faltan ${cost[1] - save.hero.gold} dracmas.`;
      }
      if (why) b.insertAdjacentHTML('beforeend', `<span class="why">${why}</span>`);
    });
  }

  function go(screen) {
    clearTimeout(playTimer);
    if (screen === 'inicio') { save = null; slot = null; ui.viewSlot = null; }
    if (screen === 'importar') ui.code = '';
    ui.screen = screen;
    ui.risky = null;
    ui.flash = null;
    ui.error = '';
    render();
  }

  function act(res) {
    ui.flash = res;
    if (res.ok) { persist(); tone(res.levelUp ? [392, 494, 587, 784] : [440, 587]); }
    render(true);
    document.querySelector('[role="status"].panel')?.scrollIntoView({ block: 'nearest' });
  }

  // Acción de etapa 1: aplica, guarda y vuelve a pintar la pantalla.
  function apply(res) {
    ui.flash = res;
    if (res.ok) { persist(); tone(res.levelUp ? [392, 494, 587, 784] : [440, 587]); }
    else showStatus(res.text);
    render(true);
    document.querySelector('[role="status"].panel')?.scrollIntoView({ block: 'nearest' });
  }

  const actions = {
    zona: (v) => { ui.zone = v; go('zona'); },
    cazar: (v) => {
      const [zone, mode] = v.split(':');
      const stance = mode === 'jefe' ? undefined : ui.stance;
      const risk = H.risk(save, zone, mode === 'jefe', stance);
      if (risk.label === 'desesperado' && ui.risky !== v) {
        const text = 'Esta pelea es desesperada: lo más probable es que caigas. Toca otra vez para entrar.';
        if (ui.screen === 'combate') showStatus(text);
        else apply({ ok: false, text });
        ui.risky = v;
        return;
      }
      ui.risky = null;
      const res = H.hunt(save, zone, mode, stance);
      if (!res.ok) return apply(res);
      // La recompensa se guarda antes del relato: cerrar a media pelea no pierde nada.
      persist();
      ui.fight = res;
      ui.zone = zone;
      go('combate');
      if (mode === 'barrido' || (settings.skip && risk.label === 'seguro')) finishFight();
      else play();
    },
    saltar: () => finishFight(),
    velocidad: (v) => {
      settings.speed = +v;
      try { storage.setItem('mito.settings', JSON.stringify(settings)); } catch { /* solo afecta a esta sesión */ }
      document.querySelectorAll('[data-act="velocidad"]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === v));
    },
    recolectar: (v) => apply(H.gather(save, v)),
    hierba: () => apply(H.useHerb(save)),
    cofre: () => { const res = H.claimChest(save); apply(res); if (res.ok) showStatus(res.text); },
    elegir: (v) => {
      const res = H.chooseDraft(save, v);
      if (!res.ok) return apply(res);
      persist();
      tone([523, 659, 784]);
      go(save.hero.pendingDrafts ? 'draft' : 'ciudad');
    },
    equipar: (v) => {
      const res = H.equip(save, +v);
      persist();
      // En la pantalla de combate no se repinta: reiniciaría el relato.
      if (ui.screen !== 'combate') return render(true);
      showStatus(res.text);
      $('fight-end').innerHTML = summary();
    },
    vender: (v) => apply(H.sell(save, /^\d+$/.test(v) ? +v : v)),
    comprar: (v) => apply(H.buy(save, v)),
    mejorar: (v) => apply(H.upgrade(save, +v)),
    ir: (v) => go(v),
    continuar: (v) => {
      slot = +v;
      save = store.load(slot).save;
      ui.chest = E.welcome(save, Date.now());
      if (ui.chest) persist();
      go(ui.chest ? 'regreso' : 'ciudad');
    },
    ranura: (v) => { ui.viewSlot = ui.viewSlot === +v ? null : +v; render(true); },
    nueva: (v) => {
      slot = +v;
      ui.config = Object.fromEntries(Object.entries(D.config).map(([k, g]) => [k, g.def]));
      ui.config.semilla = newSeed();
      ui.draft = { name: '', origin: 'corinto', lineage: 'ciudadano', path: 'cazador', patron: 'ninguno', figure: 'lanza', field: 'egeo', charge: 'lechuza', motto: '', history: '', look: E.normalizeLook(),
        attrs: { fuerza: 3, destreza: 3, mente: 3, carisma: 3, voluntad: 3, gracia: 3 } };
      ui.step = 0;
      go('config');
    },
    cfg: (v) => { const [k, o] = v.split(':'); ui.config[k] = o; render(true); },
    aspecto: (v) => {
      const [k, o] = v.split(':');
      if (ui.screen === 'crear') ui.draft.look[k] = o;
      else { save.hero.look = { ...save.hero.look, [k]: o }; persist(); }
      render(true);
    },
    postura: (v) => { ui.stance = v; render(true); },
    irpaso: (v) => { ui.step = +v; render(); },
    azar: () => {
      const d = ui.draft;
      Object.assign(d, { origin: pick(D.origins), lineage: pick(D.lineages), path: pick(D.paths), patron: pick(D.gods), figure: pick(D.figures), field: pick(D.fields), charge: pick(D.charges), name: d.name.trim() || NAMES[Math.floor(Math.random() * NAMES.length)] });
      d.look = Object.fromEntries(Object.entries(D.looks).map(([k, [, o]]) => [k, pick(o)]));
      d.attrs = Object.fromEntries(Object.keys(D.attrs).map((k) => [k, 3]));
      for (let i = 0; i < POINTS; i++) { const k = pick(D.attrs); if (d.attrs[k] < 7) d.attrs[k]++; else i--; }
      ui.step = 2;
      render();
    },
    set: (v) => { const [k, o] = v.split(':'); ui.draft[k] = o; render(true); },
    attr: (v) => {
      const [k, n] = v.split(':');
      const next = ui.draft.attrs[k] + +n;
      if (next >= 1 && next <= 7 && spent() + +n <= POINTS) ui.draft.attrs[k] = next;
      render(true);
    },
    paso: (v) => {
      const step = ui.step + +v;
      ui.error = '';
      if (step < 0) return go('config');
      if (ui.step === 1 && step === 2 && spent() < POINTS && !ask(`Te quedan ${POINTS - spent()} puntos de atributo sin repartir y no se pueden recuperar después.`)) return;
      if (step < 3) { ui.step = step; return render(); }
      if (!ui.draft.name.trim()) {
        ui.error = 'Escribe un nombre para tu héroe.';
        render();
        return document.getElementById('nombre').focus();
      }
      ui.config.semilla = ui.config.semilla.trim() || newSeed();
      save = E.newSave(ui.config, ui.draft, Date.now());
      persist();
      ui.nace = true;
      go('tarjeta');
    },
    lugar: (v) => { ui.place = v; go('lugar'); },
    accion: (v) => act(E.doAction(save, v)),
    ofrenda: (v) => act(E.offer(save, v)),
    dormir: () => { E.sleep(save); H.commissions(save); persist(); tone([294, 392, 494]); go('amanecer'); },
    ajuste: (v) => {
      const [k, o] = v.split(':');
      settings[k] = o === 'true' ? true : o === 'false' ? false : k === 'speed' ? +o : o;
      try { storage.setItem('mito.settings', JSON.stringify(settings)); } catch { showStatus('No se pudieron guardar los ajustes.', true); }
      applySettings();
      tone([523]);
      render(true);
    },
    mundo: (v) => { const [k, o] = v.split(':'); save.config[k] = o; persist(); render(true); },
    exportar: (v) => {
      const s = save && slot === +v ? save : store.load(+v).save;
      if (save) { save.lastExportDay = save.worldDay; persist(); }
      ui.code = JSON.stringify(s);
      ui.back = ui.screen;
      ui.screen = 'exportar';
      render();
    },
    descargar: () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([ui.code], { type: 'application/json' }));
      a.download = `mythos-partida-dia${JSON.parse(ui.code).worldDay}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    },
    copiar: () => {
      const box = document.getElementById('codigo');
      box.focus();
      box.select();
      box.setSelectionRange(0, box.value.length);
      showStatus(document.execCommand('copy') ? 'Código copiado' : 'Mantén pulsado el código para copiarlo.');
    },
    rescatar: (v) => { ui.code = storage.getItem(`mito.slot${v}`) || ''; ui.back = 'inicio'; ui.screen = 'exportar'; render(); },
    importar: (v) => {
      let loaded;
      try { loaded = E.parse(ui.code.trim()); } catch (e) { ui.error = e.message; return render(true); }
      if (storage.getItem(`mito.slot${v}`) && !ask(`La ranura ${v} ya tiene una partida. ¿Reemplazarla? La actual quedará como copia anterior.`)) return;
      slot = +v;
      save = loaded;
      persist();
      go('ciudad');
    },
    restaurar: (v) => {
      if (!ask('¿Volver a la copia anterior? Lo último que hiciste en esta ranura se pierde.')) return;
      store.write(+v, store.previous(+v), Date.now());
      render(true);
    },
    borrar: (v) => {
      if (!ask(`¿Borrar la ranura ${v} y su copia anterior? No se puede deshacer.`)) return;
      store.remove(+v);
      ui.viewSlot = null;
      render(true);
    },
  };

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (b && !b.disabled) actions[b.dataset.act](b.dataset.v);
  });
  document.addEventListener('input', (e) => {
    if (e.target.id === 'buscar') {
      const q = e.target.value.trim().toLowerCase();
      let any = false;
      app.querySelectorAll('.agrid > [data-n]').forEach((el) => { const show = !q || (el.dataset.n && el.dataset.n.includes(q)); el.hidden = !show; any = any || (show && !!el.dataset.n); });
      app.querySelectorAll('.agrid').forEach((g) => { g.previousElementSibling.hidden = !!q && ![...g.children].some((c) => !c.hidden); });
      document.getElementById('sinbusca').hidden = !q || any;
      return;
    }
    const bind = e.target.dataset.bind;
    if (!bind) return;
    const [obj, key] = bind.split('.');
    ({ ui, config: ui.config, draft: ui.draft })[obj][key] = e.target.value;
    if (bind === 'draft.name' && ui.error && e.target.value.trim()) {
      ui.error = '';
      app.querySelector('[role="alert"]')?.remove();
    }
  });
  document.addEventListener('change', async (e) => {
    if (e.target.id !== 'archivo' || !e.target.files[0]) return;
    const file = e.target.files[0];
    if (file.size > 1e6) ui.error = 'Ese archivo es demasiado grande para ser una partida.';
    else { ui.code = await file.text(); ui.error = ''; }
    render(true);
  });

  // Gancho de solo lectura para pruebas automáticas.
  window.render_game_to_text = () => JSON.stringify({
    screen: ui.screen, slot,
    ...(save && { hp: H.stats(save).hp, drafts: save.hero.pendingDrafts, points: save.points, fighting: ui.screen === 'combate' && !ui.fight.over, day: save.worldDay, blocks: save.actionBlocksLeft, level: save.hero.level, xp: save.hero.xp, gold: save.hero.gold, kleos: save.hero.kleos, hooks: E.hooks(save) }),
  });

  // ui-world.js añade las pantallas de la etapa 2 y arranca.
  window.UI = { ask, build: BUILD,
    screens, actions, ui, esc, flashBox, dayLine, hpBar, apply, persist, tone, go, render, city,
    get save() { return save; },
    get settings() { return settings; },
    replace(next) { save = next; },
    fight(res) {
      ui.fight = res;
      go('combate');
      if (settings.skip && res.win) finishFight();
      else play();
    },
    start() {
      applySettings();
      render();
      history.pushState(null, '');
      window.addEventListener('popstate', () => {
        if (ui.screen === 'inicio') return history.back();
        history.pushState(null, '');
        if (ui.screen === 'crear') actions.paso(-1);
        else go(save && ui.screen !== 'ciudad' ? 'ciudad' : 'inicio');
      });
    },
  };
})();
