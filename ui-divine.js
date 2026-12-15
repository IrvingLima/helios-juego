// Pantallas de la etapa 4: dioses, dones, celos, visita y oráculo. Se carga la última y arranca.
(function () {
  const D = DATA, A = ART, G = DIVINE;
  const { screens, actions, ui, esc, flashBox, dayLine, apply, persist, go, tone } = UI;

  const back = '<button data-act="ir" data-v="ciudad">Volver a la ciudad</button>';
  const off = (cond) => (cond ? '' : 'disabled');
  const godName = (id) => (D.gods[id] || D.pantheon[id])[0];

  // Lo divino que espera respuesta, en la ciudad.
  window.divineBanner = () => {
    const d = UI.save.divine;
    return d.wrath ? `<p class="small risk-desesperado">${godName(d.wrath)} te echa las bestias encima: pegan un 15 % más hasta que te purifiques.</p>` : '';
  };

  screens.dioses = () => {
    const save = UI.save;
    const d = save.divine;
    return `${back}<h1>Dioses</h1>${dayLine()}<p class="small">${save.hero.gold} dracmas</p>${flashBox()}
      ${d.offer || G.owed(save) ? '<button class="primary wide" data-act="don">Elegir un don divino</button>' : ''}
      ${Object.entries(D.gods).map(([id, [name, domain, , sym]]) => {
        const g = save.gods[id];
        const i = G.rankIndex(save, id);
        const next = D.ranks[i + 1];
        const boons = d.boons.filter((b) => D.boons[b]?.[0] === id);
        return `<div class="panel"><div class="god" style="display:flex;gap:0.6rem">${A.figure('dios_' + id, 84)}<div><h2 style="margin:0">${name}</h2><span class="small dim">${domain}${save.patron === id ? ' · tu patrón' : ''}</span></div></div>
          <p><b>${D.ranks[i][1]}</b> · ${g.favour} de favor</p>
          <div class="bar"><i style="width:${next ? Math.min(100, (100 * g.favour) / next[2]) : 100}%"></i></div>
          <p class="small">${next ? `${next[1]}: ${next[2]} de favor${next[0] === 'campeon' && !d.feats.includes(id) ? ` y una hazaña: ${D.champion[id][1]}` : ''}.` : 'No hay rango más alto por ahora.'}</p>
          <p class="small dim">Atención: ${g.attention} de ${D.attention}. Al llenarse, señal clara y +50 de favor.</p>
          ${boons.map((b) => `<p class="small"><b>${D.boons[b][1]}.</b> ${D.boons[b][2]}${G.has(save, b) ? '' : ' (dormido)'}</p>`).join('')}
          <button class="wide" data-act="granofrenda" data-v="${id}" data-why="${save.curse ? 'Cargas una mancha: purifícate antes.' : g.offeredToday ? 'Hoy ya le ofreciste. Vuelve mañana.' : ''}" ${off(save.actionBlocksLeft && !g.offeredToday && !save.curse && save.hero.gold >= G.bigCost(save))}>Gran ofrenda: ${G.bigCost(save)} dracmas <span class="small">(+40, 1 bloque)</span></button>
          ${save.patron !== id && g.favour >= 100 ? `<button class="wide" data-act="consagrar" data-v="${id}">Consagrarte a ${name}</button>` : ''}</div>`;
      }).join('')}
      <p class="small dim">Favor también por tus actos: el mar y la costa para Poseidón, el monte para Artemisa, la compañía y la palabra dada para Afrodita, los duelos ganados para Atenea, los viajes para Hermes.</p>
      ${d.boons.filter((b) => b.startsWith('duo_')).map((b) => `<div class="panel"><b class="synergy">Don dúo: ${D.duos[b.slice(4)][2]}</b><p class="small">${D.duos[b.slice(4)][3]}</p></div>`).join('')}
      ${d.power ? `<div class="panel"><b>Poder guardado: ${D.powers[d.power]}</b><p class="small">Un solo uso. Tu próxima cacería empieza con los enemigos a media vida.</p><button class="wide" data-act="invocar" ${off(!d.invoked)}>${d.invoked ? 'Invocado' : 'Invocar'}</button></div>` : ''}
      <h2>Oráculo menor</h2><div class="panel"><p class="small">${G.oracleOpen(save) ? 'Hoy habla.' : 'Habla en Corinto los días múltiplos de tres.'} ${G.price(save, 25)} dracmas, 1 bloque.</p>
        <button class="wide" data-act="oraculo" data-why="${!G.oracleOpen(save) ? 'Hoy no habla.' : !save.actionBlocksLeft ? 'Sin bloques: duerme para seguir.' : `Necesitas ${G.price(save, 25)} dracmas.`}" ${off(G.oracleOpen(save) && save.actionBlocksLeft && save.hero.gold >= G.price(save, 25))}>Consultar</button></div>
      <h2>Un nombre olvidado</h2><div class="panel">${G.hiddenFound(save) ? `<b>${D.hidden.name}</b><p class="small">${D.hidden.boon}</p>`
        : `<p class="small">Pistas: ${d.clues.length} de ${D.hidden.clues}. El oráculo, la costa y el mar saben algo.</p>`}
        ${d.clues.map((c) => `<p class="small dim">${D.hidden.hints[c]}</p>`).join('')}</div>
      <h2>Nombres olvidados</h2><div class="panel">${pantheonPanel()}</div>
      <p class="small dim">Hibris: ${d.hubris} de 5. Al llegar, responde Némesis; purificarte en un templo la borra.</p>`;
  };

  screens.bendicion = () => {
    const o = UI.save.divine.offer;
    if (!o) return `${back}<p>No hay dones pendientes.</p>`;
    return `<h1>${godName(o.god)} te ofrece un don</h1><p class="dim">Elige uno. Los otros pueden volver.</p>
      ${o.options.map((id) => `<button class="choice rise" data-act="tomardon" data-v="${id}"><b>${D.boons[id][1]}</b><span>${D.boons[id][2]}</span></button>`).join('')}
      <button class="wide" data-act="ir" data-v="ciudad">Más tarde</button>`;
  };

  screens.evento = () => {
    const save = UI.save;
    const ev = save.divine.event;
    if (!ev) return `${back}<h1>Hecho</h1>${flashBox()}`;
    if (ev.type === 'celos') {
      return `${back}<h1>${godName(ev.god)} lo ha visto</h1>${flashBox()}
        <div class="panel"><p>Has crecido ante ${godName(ev.cause)}, y ${godName(ev.god)} no lo olvida. Un mensajero espera tu respuesta.</p></div>
        <button class="choice" data-act="evresp" data-v="aplacar"><b>Aplacar</b><span>${G.price(save, 30)} dracmas. Nada cambia.</span></button>
        <button class="choice" data-act="evresp" data-v="desafiar"><b>Desafiar</b><span>+2 kleos y +2 de hibris. Las bestias pegarán un 15 % más.</span></button>
        ${D.gods[ev.god] ? `<button class="choice" data-act="evresp" data-v="cambiar"><b>Cambiar de bando</b><span>${godName(ev.god)} +120 de favor, ${godName(ev.cause)} −60.</span></button>` : ''}`;
    }
    return `${back}<h1>En la puerta</h1>${flashBox()}<div class="panel"><p>${D.disguises[ev.god][0]}</p></div>
      <button class="choice" data-act="evresp" data-v="acoger"><b>Acogerlo</b><span>${G.price(save, 10)} dracmas de pan y vino.</span></button>
      <button class="choice" data-act="evresp" data-v="ignorar"><b>Pasar de largo</b><span>Sin coste.</span></button>
      <button class="choice" data-act="evresp" data-v="rechazar"><b>Echarlo</b><span>Sin coste.</span></button>`;
  };

  screens.ceremonia = () => {
    const c = UI.save.divine.ceremony;
    if (!c) return `${back}${flashBox()}`;
    const lines = c.kind === 'visita' ? D.visits[c.god] : [...D.visits[c.god].slice(0, 2), `${godName(c.god)} pronuncia tu nombre ante los suyos.`, `Desde hoy eres ${D.champion[c.god][0].replace('Campeón', 'campeón')}.`];
    const beat = Math.min(ui.beat, lines.length - 1);
    const done = ui.beat >= lines.length - 1;
    const sym = D.gods[c.god][3];
    return `<div class="pottery aparece"><div class="inner center">${A.figure('dios_' + c.god, 150)}<h1>${godName(c.god)}</h1></div></div>
      ${lines.slice(0, beat + 1).map((l, i) => `<p class="center ${i === beat ? 'rise' : 'dim'}">${l}</p>`).join('')}
      ${!done ? '<button class="primary wide" data-act="latido">Seguir</button><button class="wide" data-act="saltarceremonia">Saltar la ceremonia</button>'
        : c.kind === 'campeon' ? '<button class="primary wide" data-act="visita" data-v="ok">Aceptar el honor</button>'
          : `<button class="choice" data-act="visita" data-v="don"><b>Pedir un don</b><span>Una bendición suya, sin coste.</span></button>
             <button class="choice" data-act="visita" data-v="prueba"><b>Aceptar su prueba</b><span>${D.trials[c.god][0]}. Si vences: +5 kleos y +100 de favor.</span></button>
             <button class="choice" data-act="visita" data-v="trato"><b>Pedir más favor</b><span>+150 de favor y +2 de hibris.</span></button>`}`;
  };

  Object.assign(actions, {
    ceremonia: () => { ui.beat = 0; tone([196, 247, 294, 392]); go('ceremonia'); },
    latido: () => { ui.beat++; tone([294, 370]); UI.render(true); window.scrollTo(0, document.body.scrollHeight); },
    saltarceremonia: () => { ui.beat = 99; UI.render(true); },
    visita: (v) => {
      const res = G.endCeremony(UI.save, v);
      if (!res.ok) return apply(res);
      persist();
      if (res.fights) return UI.fight({ ...res, title: 'La prueba', after: () => '<button class="primary wide" data-act="ir" data-v="dioses">Volver</button>' });
      go('dioses');
      apply(res);
    },
    don: () => {
      if (!G.boonOffer(UI.save)) return;
      persist();
      go('bendicion');
    },
    tomardon: (v) => {
      const res = G.takeBoon(UI.save, v);
      if (!res.ok) return apply(res);
      persist();
      go('dioses');
      apply(res);
    },
    evresp: (v) => apply(G.resolve(UI.save, v)),
    granofrenda: (v) => apply(G.bigOffering(UI.save, v)),
    consagrar: (v) => { if (confirm('Cambiar de patrón te cuesta la mitad del favor del anterior. ¿Seguro?')) apply(G.consecrate(UI.save, v)); },
    invocar: () => apply(G.invoke(UI.save)),
    oraculo: () => apply(G.oracle(UI.save)),
  });

})();
