// Etapa 18 en pantalla: los héroes en marcha y las señales de los dioses.
(function () {
  const D = DATA, X = EPIC;
  const { screens, actions, esc, flashBox, dayLine, apply } = UI;
  const off = (cond) => (cond ? '' : 'disabled');
  const STATE = { activa: 'en marcha', cumplida: 'cumplida sin ti', adelantada: 'resuelta por ti', fallida: 'abandonada' };

  const omenPanel = (save) => {
    const o = save.epic.omen;
    if (!o) return '';
    const [name, line] = D.omens[o.god];
    return `<h2>Una señal</h2><div class="panel"><div style="display:flex;gap:.6rem;align-items:flex-start">${ART.figure('dios_' + o.god, 64)}<div><b>${name}</b><p>${esc(line)}</p></div></div>
      <button class="primary wide" data-act="epo_honrar" ${off(save.hero.gold >= 10)}>Honrarla <span class="small dim">(10 dracmas)</span></button>
      <button class="wide" data-act="epo_ignorar">Dejarla pasar</button></div>`;
  };

  const heroPanel = (save, e) => {
    const G = D.gestas[e.id], g = save.epic.gestas[e.id], cur = G.steps[g.step], c = (k) => D.cities[k].name;
    const blocks = save.actionBlocksLeft;
    const b = [];
    if (e.aqui) {
      b.push(`<p class="small">${esc(cur[1])}</p><button class="wide" data-act="epo_hablar" data-v="${e.id}">Hablar con él</button>`);
      if (!g.joined) b.push(`<button class="wide" data-act="epo_unirse" data-v="${e.id}" ${off(blocks)}>${e.lado ? 'Pelear a su lado' : 'Unirte a su gesta'} <span class="small dim">(1 bloque)</span></button>`);
    }
    if (e.viene) {
      const days = Math.max(1, g.day + G.pace + g.delay - save.worldDay);
      b.push(`<p class="small">Viene hacia aquí. Llegará en unos ${days} días, desde ${c(cur[0])}.</p>`);
      if (!g.helped) b.push(`<button class="wide" data-act="epo_camino" data-v="${e.id}" ${off(blocks && save.hero.gold >= 15)}>Prepararle el camino <span class="small dim">(1 bloque · 15 dracmas)</span></button>`);
      b.push(`<button class="wide" data-act="epo_estorbar" data-v="${e.id}" ${off(blocks)}>Estorbarle el paso <span class="small dim">(1 bloque · cobras 40, pierdes 2 kleos)</span></button>`);
    }
    if (e.adelantar) b.push(`<p class="small">La hazaña es aquí, y él aún no ha llegado.</p><button class="wide" data-act="epo_adelantar" data-v="${e.id}" ${off(blocks && save.hero.level >= G.min)}>Adelantarte a la hazaña <span class="small dim">(1 bloque · nivel ${G.min} · ≈${X.odds(save, e.id)} % de ganar)</span></button>`);
    return `<div class="panel"><b>${G.name}</b> <span class="small dim">· ${G.steps.length} pasos, va por el ${g.step + 1}</span>${b.join('')}</div>`;
  };

  screens.epopeyas = () => {
    const save = UI.save, list = X.here(save);
    const all = Object.entries(D.gestas).map(([id, G]) => {
      const g = save.epic.gestas[id];
      if (!g) return `<p class="small dim">${G.name}: aún no ha salido.</p>`;
      const where = g.state === 'activa' ? ` · ahora en ${D.cities[G.steps[g.step][0]].name}` : '';
      return `<p class="small ${g.state === 'activa' ? '' : 'dim'}"><b>${G.name}</b> ${STATE[g.state]}${where}</p>`;
    }).join('');
    return `<button data-act="ir" data-v="ciudad">Volver a la ciudad</button><h1>Héroes y dioses</h1>${dayLine()}${flashBox()}
      ${omenPanel(save)}
      ${list.length ? `<h2>Aquí y ahora</h2>${list.map((e) => heroPanel(save, e)).join('')}` : '<p class="dim">Ningún héroe anda por aquí hoy. Se oye hablar de ellos en otras ciudades.</p>'}
      <h2>Quién anda en marcha</h2><div class="panel">${all}</div>`;
  };

  const baseCity = screens.ciudad;
  screens.ciudad = () => {
    const save = UI.save, n = X.here(save).length + (save.epic.omen ? 1 : 0);
    const btn = `<button class="choice" data-act="ir" data-v="epopeyas"><b>Héroes y dioses${n ? ` (${n})` : ''}</b><span>${save.epic.omen ? 'Hay una señal. ' : ''}${n && !save.epic.omen ? 'Alguien anda cerca. ' : ''}Gestas en marcha.</span></button>`;
    return baseCity().replace('<h2>Lugares</h2>', `${btn}<h2>Lugares</h2>`);
  };

  Object.assign(actions, {
    epo_hablar: (v) => apply(X.talk(UI.save, v)),
    epo_unirse: (v) => apply(X.join(UI.save, v)),
    epo_camino: (v) => apply(X.prepare(UI.save, v)),
    epo_estorbar: (v) => apply(X.hinder(UI.save, v)),
    epo_adelantar: (v) => apply(X.outrun(UI.save, v)),
    epo_honrar: () => apply(X.honor(UI.save)),
    epo_ignorar: () => apply(X.ignore(UI.save)),
  });
})();
