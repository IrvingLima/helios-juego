// Vínculos explicados: personas, dioses y entrenamientos, con su escalera a la vista.
(function () {
  const D = DATA, A = ART, P = PEOPLE, G = DIVINE, T = TRAINING;
  const { screens, actions, ui, esc, flashBox, dayLine, apply, persist } = UI;
  const save = () => UI.save;
  const off = (c) => (c ? '' : 'disabled');
  const atlas = () => (save().atlas ||= {});
  const back = '<button data-act="ir" data-v="ciudad">Volver a la ciudad</button>';

  // Escalera dibujada: marcas en los umbrales y relleno hasta donde vas.
  const ladder = (value, marks, labels) => {
    const max = marks.at(-1);
    return `<div class="ladder"><div class="track"><i style="width:${Math.min(100, (100 * value) / max)}%"></i>${marks.map((m, i) => `<b class="${value >= m ? 'on' : ''}" style="left:${(100 * m) / max}%">${i + 1}</b>`).join('')}</div>
      <div class="legend">${labels.map((l, i) => `<span class="${value >= marks[i] ? 'on' : ''}">${l}<small>${marks[i]}</small></span>`).join('')}</div></div>`;
  };
  const flow = (...steps) => `<div class="flow">${steps.map((t) => `<span>${t}</span>`).join('<em>→</em>')}</div>`;
  const BOND = ['Conocidos', 'Amigos', 'Confidentes', 'Inseparables'];
  const bondName = (lv) => (lv ? BOND[lv - 1] : 'Recién conocidos');

  // ---- favores: lo que un vínculo alto da de verdad ----

  const FAVOR_WAIT = 5;
  const favorText = (lv) => (lv >= 4 ? 'te cura, te da dracmas y habla bien de ti (+1 kleos)' : lv >= 3 ? 'te cura y te da dracmas' : 'te presta unos dracmas');
  const favorIn = (id) => Math.max(0, FAVOR_WAIT - (save().worldDay - (atlas().favor?.[id] ?? -FAVOR_WAIT)));
  actions.ayuda = (id) => {
    const s = save(), lv = P.level(s, id);
    if (lv < 2 || !P.present(s, id) || favorIn(id)) return apply({ ok: false, text: 'Ahora no puede ser.' });
    (atlas().favor ||= {})[id] = s.worldDay;
    const gold = 12 * lv, gains = [`+${gold} dracmas`];
    s.hero.gold += gold;
    if (lv >= 3) { s.hero.wounds = 0; gains.push('heridas curadas'); }
    if (lv >= 4) { s.hero.kleos += 1; gains.push('+1 kleos'); }
    apply({ ok: true, text: `${D.people[id].name} no te deja ni terminar la frase.`, gains });
  };

  const today = (id) => {
    const s = save(), b = s.relationships[id], p = D.people[id];
    if (!P.present(s, id)) return `<span class="chip no">Hoy no está en ${D.cities[p.city].name === D.cities[s.currentCityId].name ? 'la ciudad' : D.cities[p.city].name}</span>`;
    const out = [];
    if (b.talked !== s.worldDay) out.push('Hablar +3');
    if (b.shared !== s.worldDay) out.push('Compartir +10');
    if (b.gifts < 3 && s.materials[p.gift]) out.push('Regalar +5');
    if (P.level(s, id) >= 2 && !favorIn(id)) out.push('Pedir ayuda');
    return out.length ? out.map((t) => `<span class="chip">${t}</span>`).join('') : '<span class="chip no">Hecho por hoy</span>';
  };

  const card = (id) => {
    const s = save(), p = D.people[id], b = s.relationships[id], lv = P.level(s, id);
    const next = D.bondSteps[lv];
    return `<button class="bond" data-act="persona" data-v="${id}"><span class="face">${A.figure(A.person(p), 36)}</span><span class="who"><b>${p.name}</b> <span class="small dim">${p.role}</span>
      <span class="bar"><i style="width:${b.score}%"></i></span>
      <span class="small">${bondName(lv)} · ${next ? `faltan ${next - b.score} para ${BOND[lv].toLowerCase()}` : 'vínculo completo'}</span>
      <span class="chips">${today(id)}</span></span></button>`;
  };

  screens.relaciones = () => {
    const s = save();
    const known = Object.keys(s.relationships).sort((a, b) => Number(P.present(s, b)) - Number(P.present(s, a)) || s.relationships[b].score - s.relationships[a].score);
    const here = known.filter((id) => P.cityOf(s, id) === s.currentCityId);
    const far = known.filter((id) => D.people[id].city !== s.currentCityId);
    const unmet = Object.keys(D.people).filter((id) => P.cityOf(s, id) === s.currentCityId && !s.relationships[id]);
    return `<h1>Relaciones</h1>${flashBox()}
      <details class="panel how" ${known.length < 2 ? 'open' : ''}><summary>Cómo funcionan los vínculos</summary>
        ${flow('Hablar<small>+3 · gratis</small>', 'Compartir<small>+10 · 1 bloque</small>', 'Regalar<small>+5 · 3 veces</small>', 'Cumplir promesa<small>+20</small>')}
        <ol class="steps"><li><b>10 · Conocidos:</b> su primer beneficio y puedes prometerle algo.</li><li><b>30 · Amigos:</b> recuerdo, ayuda cada ${FAVOR_WAIT} días y, si sabe pelear, te acompaña.</li><li><b>60 · Confidentes:</b> te confía un secreto. La ayuda también cura.</li><li><b>100 · Inseparables:</b> +2 kleos y su mejor beneficio.</li></ol>
        <p class="small dim">Bajan si cuentas un secreto o faltas a tu palabra.</p></details>
      <h2>En ${D.cities[s.currentCityId].name}</h2>${here.map(card).join('') || '<p class="dim">Aún no conoces a nadie aquí.</p>'}
      ${unmet.map((id) => {
        const p = D.people[id];
        return P.present(s, id) ? `<button class="choice conocer" data-act="conocer" data-v="${id}"><span class="face silhouette">${A.figure(A.person(p), 40)}</span><span class="who"><b>Conocer a ${p.name}</b><span>${p.role} · ahora en: ${D.places[P.placeNow(s, id)][0]}</span></span></button>`
          : `<div class="panel small dim">${p.name} (${p.role.toLowerCase()}) hoy no está.</div>`;
      }).join('')}
      <button class="wide" data-act="ir" data-v="entreno">Entrenar con gente de aquí</button>
      ${far.length ? `<details class="panel"><summary>Lejos de aquí (${far.length})</summary>${far.map(card).join('')}</details>` : ''}
      ${s.pet ? `<h2>Tu perro</h2><div class="panel"><b>${esc(s.pet.name)}</b> <span class="small dim">· está en casa y te acompaña</span></div>` : ''}
      <div class="row"><button data-act="ir" data-v="casa">Casa</button><button data-act="ir" data-v="dioses">Dioses</button></div>
      <div class="row"><button data-act="ir" data-v="arena">Arena</button><button data-act="ir" data-v="linaje">Linaje</button></div>`;
  };

  const basePersona = screens.persona;
  screens.persona = () => {
    const s = save(), id = ui.person, b = s.relationships[id], lv = P.level(s, id), p = D.people[id];
    const wait = favorIn(id);
    const help = lv >= 2
      ? `<button class="wide" data-act="ayuda" data-v="${id}" ${off(P.present(s, id) && !wait)}>Pedir ayuda <span class="small">(${wait ? `en ${wait} ${wait === 1 ? 'día' : 'días'}` : favorText(lv)})</span></button>`
      : `<p class="small dim">Desde 30 puedes pedirle ayuda: ${favorText(2)}.</p>`;
    return basePersona()
      .replace(/<div class="hp"><i style="width:\d+%"><\/i><\/div>/, `${ladder(b.score, D.bondSteps, BOND)}<div class="chips">${today(id)}</div>`)
      .replace('>Hablar</button>', `>Hablar <span class="small">(${b.talked === s.worldDay ? 'ya sumó hoy' : '+3'})</span></button>`)
      .replace('<h2>Por qué</h2>', `${help}<h2>Historial de ${p.name}</h2>`);
  };

  // ---- dioses ----

  const EARN = {
    poseidon: ['Tomar la travesía del Egeo', 'Cazar o recolectar en los campos y costa de Corinto'], afrodita: ['Compartir un rato con alguien', 'Cumplir una promesa'],
    artemisa: ['Cazar en el bosque de Cromión o en las ruinas'], atenea: ['Ganar duelos paso a paso'], hermes: ['Viajar entre ciudades'],
    ares: ['Pelear en el sitio de Troya'], zeus: ['Aceptar juicios'], hera: ['Hacer crecer tu casa'], hefesto: ['Templar piezas en la fragua'], hestia: ['Volver de expediciones'],
  };
  const RANK_NEED = D.ranks.slice(1).map((r) => r[2]);
  const RANK_NAME = D.ranks.slice(1).map((r) => r[1]);

  const godCard = (id) => {
    const s = save(), d = s.divine, [name, domain, , sym] = D.gods[id];
    const g = s.gods[id], i = G.rankIndex(s, id), next = D.ranks[i + 1];
    const boons = Object.entries(D.boons).filter(([, b]) => b[0] === id);
    const mine = boons.filter(([k]) => d.boons.includes(k));
    const cost = G.bigCost(s);
    const needsFeat = next?.[0] === 'campeon' && !d.feats.includes(id);
    const goal = !next ? 'Rango máximo.' : needsFeat && g.favour >= next[2] ? `Solo falta la hazaña: ${D.champion[id][1]}.` : `Faltan ${next[2] - g.favour} de favor para ser ${next[1].toLowerCase()}${needsFeat ? `, y la hazaña: ${D.champion[id][1]}` : ''}.`;
    const why = s.curse ? 'Cargas una mancha: purifícate antes.' : g.offeredToday ? 'Hoy ya le ofreciste. Vuelve mañana.' : !s.actionBlocksLeft ? 'Sin bloques: duerme.' : `Necesitas ${cost} dracmas.`;
    return `<details class="panel godcard" data-god="${id}" ${ui.god === id ? 'open' : ''}><summary><span class="icon pot-mini">${A.figure('dios_' + id, 52)}</span><span class="who"><b>${name}</b><span class="small dim">${D.ranks[i][1]} · ${g.favour} de favor${s.patron === id ? ' · tu patrón' : ''}</span><span class="bar"><i style="width:${Math.min(100, (100 * g.favour) / 700)}%"></i></span></span></summary>
      <div class="godbig">${A.figure('dios_' + id, 150)}<div>${A.icon(sym, 28)}<p class="small dim">${domain}.</p></div></div>
      ${ladder(g.favour, RANK_NEED, RANK_NAME)}
      <p><b>${goal}</b></p>
      <h3>Cómo ganar su favor</h3><ul class="small">
        <li>Gran ofrenda aquí: +40 (una al día)</li><li>Ofrenda en los Templos: unos +10</li>
        ${(EARN[id] || []).map((t) => `<li>${t}</li>`).join('')}<li>Algunas acciones propias de ciudad y sus fiestas</li></ul>
      <h3>Qué te da</h3><p class="small dim">Un don por cada rango. Con menos de 100 de favor se duermen.</p>
      ${boons.map(([k, b]) => `<p class="small ${d.boons.includes(k) ? 'ok' : 'dim'}">${d.boons.includes(k) ? (G.has(s, k) ? '★' : '☾') : '○'} <b>${b[1]}.</b> ${b[2]}</p>`).join('')}
      <p class="small">Tienes ${mine.length} de ${boons.length}. Atención: ${g.attention} de ${D.attention} (al llenarse, +50 de favor).</p>
      ${D.rivalGod[id] ? `<p class="small warn-text">Al subir de rango, ${D.gods[D.rivalGod[id]][0]} se pone celoso.</p>` : ''}
      <button class="wide" data-act="granofrenda" data-v="${id}" data-why="${why}" ${off(s.actionBlocksLeft && !g.offeredToday && !s.curse && s.hero.gold >= cost)}>Gran ofrenda: ${cost} dracmas <span class="small">(+40, 1 bloque)</span></button>
      ${s.patron !== id && g.favour >= 100 ? `<button class="wide" data-act="consagrar" data-v="${id}">Consagrarte a ${name}</button>` : ''}</details>`;
  };

  const baseGods = screens.dioses;
  screens.dioses = () => {
    const s = save(), d = s.divine;
    const ids = Object.keys(D.gods).sort((a, b) => Number(s.patron === b) - Number(s.patron === a) || s.gods[b].favour - s.gods[a].favour);
    // Del original se conserva todo lo que va después de la lista de dioses.
    const html = baseGods();
    const rest = html.slice(Math.max(0, html.indexOf('<p class="small dim">Favor también por tus actos')));
    const tail = rest.replace(/<p class="small dim">Favor también por tus actos:[^<]*<\/p>/, '');
    return `${back}<h1>Dioses</h1>${dayLine()}<p class="small">${s.hero.gold} dracmas</p>${flashBox()}
      ${d.offer || G.owed(s) ? '<button class="primary wide" data-act="don">Elegir un don divino</button>' : ''}
      <details class="panel how" ${ids.every((id) => s.gods[id].favour < 100) ? 'open' : ''}><summary>Cómo funciona tu vínculo con un dios</summary>
        ${flow('Ofrendas y actos', 'Favor', 'Rango', 'Don')}
        <ol class="steps"><li><b>100 · Devoto:</b> eliges tu primer don y puedes consagrarte.</li><li><b>300 · Favorecido:</b> segundo don. Puede visitarte.</li><li><b>700 · Campeón:</b> pide además una hazaña. Título y poder.</li></ol>
        <p class="small dim">★ don activo · ☾ dormido · ○ por ganar. Demasiada soberbia (hibris ${d.hubris} de 5) atrae a Némesis.</p></details>
      ${ids.map(godCard).join('')}${tail}`;
  };
  const offering = actions.granofrenda;
  actions.granofrenda = (v) => { ui.god = v; offering(v); };
  document.addEventListener('toggle', (e) => {
    const god = e.target.dataset?.god;
    if (god && e.target.open) ui.god = god;
  }, true);

  // ---- entrenamientos ----

  const trainCard = ([id, p]) => {
    const s = save(), r = T.record(s, id), done = r.day === s.worldDay, pct = Math.round(T.odds(s, id) * 100);
    const reward = r.w >= 3 ? 'ya te enseñó su lección' : p.master && T.lessons(s) < T.LESSONS ? `a la 3ª victoria: +1 ${D.attrs[p.attr][0].toLowerCase()}` : 'a la 3ª victoria: +2 kleos';
    return `<div class="panel spar"><div class="row top"><span class="face">${A.figure(p.master ? 'lanza' : 'arco', 40)}</span><span class="who"><b>${p.name}</b><br><span class="small dim">${p.master ? 'Maestro' : 'Compañero'} · ${p.title} · nivel ${T.level(s, id)}</span></span></div>
      <p class="small">Prueba tu ${D.attrs[p.attr][0].toLowerCase()} · ganas ${pct}% · ${reward}</p>
      <p class="pips">${[0, 1, 2].map((n) => `<i class="${r.w > n ? 'on' : ''}"></i>`).join('')} <span class="small dim">${r.w} ganadas, ${r.d} perdidas</span></p>
      <button class="wide ${p.master ? '' : 'primary'}" data-act="entreno" data-v="${id}" ${off(!done && s.actionBlocksLeft)}>${done ? 'Ya entrenasteis hoy' : 'Entrenar'} <span class="small">${done ? '' : '(1 bloque)'}</span></button></div>`;
  };
  screens.entreno = () => {
    const s = save();
    return `${back}<h1>Palestra de ${D.cities[s.currentCityId].name}</h1>${dayLine()}${flashBox()}
      <p class="small">Sin heridas. Ganes o pierdas, sumas XP. Lecciones de maestro: ${T.lessons(s)} de ${T.LESSONS}.</p>
      ${T.here(s).map(trainCard).join('')}
      <button class="wide" data-act="ir" data-v="arena">Arena: rivales y escalera</button>`;
  };
  actions.entreno = (id) => apply(T.train(save(), id));

  const baseArena = screens.arena;
  screens.arena = () => {
    const names = T.here(save()).map(([, p]) => p.name).join(' y ');
    return baseArena().replace(/(<p class="small">A primera sangre[\s\S]*?<\/p>)/, `$1<button class="choice" data-act="ir" data-v="entreno"><b>Palestra: entrenar</b><span>${names} te esperan hoy.</span></button>`);
  };
})();
