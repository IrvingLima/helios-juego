// Etapas 13 y 14 en pantalla: abajo y arriba, y la ciudad recogida. Se carga la última y arranca.
(function () {
  const D = DATA, X = DEEP;
  const { screens, actions, ui, esc, flashBox, dayLine, hpBar, apply, persist, go, tone } = UI;
  const off = (cond) => (cond ? '' : 'disabled');
  const matName = (k) => D.materials[k][0].toLowerCase();

  function below(save) {
    if (save.currentCityId !== 'esparta') return '';
    return `<h2>La bajada del Ténaro</h2>${Object.entries(D.layers).map(([id, [name, , , rule]]) => {
      const bad = X.canEnter(save, id);
      let body = '';
      if (!bad && id === 'tartaro') body = titan(save);
      else if (!bad) {
        body = X.shadesIn(save, id).map((s) => {
          const done = save.under.shades[s.id];
          return `<div class="panel"><b>${esc(s.name)}</b>${done ? `<p class="small dim">${done === 'soltado' ? 'La dejaste ir.' : 'Te llevaste algo suyo.'}</p>`
            : `<button class="wide" data-act="sombra" data-v="${id}:${s.id}:soltar">Escuchar y soltar <span class="small dim">(+5 kleos, −2 hibris)</span></button>
               <button class="wide" data-act="sombra" data-v="${id}:${s.id}:recuperar">Escuchar y quedarte algo <span class="small dim">(+1 ${D.attrs[s.attr][0].toLowerCase()}, +2 hibris)</span></button>`}</div>`;
        }).join('');
      }
      return `<div class="panel"><h3>${name}</h3><p class="small">${rule}</p>${bad ? `<p class="small dim">${bad.text}</p>` : ''}</div>${body}`;
    }).join('')}`;
  }

  function titan(save) {
    const t = save.under.titan;
    if (!t) {
      const next = X.nextTitan(save);
      return save.under.sealed.includes(next) ? '<p class="small">En esta era el fondo está en calma.</p>'
        : '<div class="panel"><p class="small">Algo duerme abajo. Si bajas, despierta, y ya no se duerme solo. Puedes contenerlo cuando quieras; si tardas 45 días jugados, se cobra kleos.</p><button class="wide" data-act="tartaro">Bajar al fondo</button></div>';
    }
    const c = D.seals.chains;
    const known = save.under.knows.includes(t.id);
    return `<div class="panel"><p><b>${D.enemies[t.id][0]}</b> se revuelve: ${t.stir} de 100.</p><p class="small">${known ? `Sabes su punto blando: ${D.titans[t.id].weak}` : 'No sabes dónde es débil. Alguien abajo quizá lo vea.'}</p>
      <button class="primary wide" data-act="titan_pelea">Contenerlo a golpes <span class="small dim">(ganas el ${Math.round(DUEL.odds(save, t.id, 'reto') * 100)} %${known ? ', sin contar su punto blando' : ''})</span></button>
      <button class="wide" data-act="cadenas" ${off(save.actionBlocksLeft && save.hero.gold >= X.price(save, c.gold) && save.materials.bronce >= c.bronce)}>Forjar cadenas <span class="small dim">(${X.price(save, c.gold)} dracmas, ${c.bronce} de bronce)</span></button>
      <button class="wide" data-act="ruego" ${off(X.champion(save) && save.hero.kleos >= D.seals.plea.kleos)}>Rogar al Olimpo <span class="small dim">(campeón, ${D.seals.plea.kleos} kleos)</span></button></div>`;
  }

  function above(save) {
    if (!X.champion(save)) return '<h2>El Olimpo</h2><p class="small dim">Solo sube quien es campeón de un dios.</p>';
    const wait = X.audienceIn(save);
    return `<h2>El Olimpo</h2>${wait ? `<p class="small">Próxima audiencia en ${wait} ${wait === 1 ? 'día' : 'días'}.</p>` : '<p class="small">Una petición. Luego, silencio durante un mes.</p>'}
      ${Object.entries(D.petitions).map(([id, [god, label, cost, text]]) => {
        const price = [cost.gold && `${X.price(save, cost.gold)} dracmas`, cost.kleos && `${cost.kleos} kleos`, cost.mat && Object.entries(cost.mat).map(([k, n]) => `${n} de ${matName(k)}`).join(', ')].filter(Boolean).join(' · ');
        return `<button class="wide" data-act="pedir" data-v="${id}" ${off(!wait)}>${D.gods[god][0]}: ${label} <span class="small dim">(${price}) ${text}</span></button>`;
      }).join('')}`;
  }

  function guardian(save) {
    const who = X.protector(save);
    if (!who) return '';
    const wait = X.aidIn(save);
    return `<h2>Quien vela por ti</h2><div class="panel"><p class="small">${esc(who.name)} está entre los dioses.${wait ? ` Volverá a oírte en ${wait} ${wait === 1 ? 'día' : 'días'}.` : ''}</p>
      ${Object.entries(D.aid.powers).map(([id, [name, text]]) => `<button class="wide" data-act="amparo" data-v="${id}" ${off(!wait)}>${name} <span class="small dim">${text}</span></button>`).join('')}</div>`;
  }

  screens.alla = () => {
    const save = UI.save;
    return `<button data-act="ir" data-v="ciudad">Volver a la ciudad</button><h1>Más allá</h1>${dayLine()}<p class="small">${save.hero.gold} dracmas · ${save.hero.kleos} kleos · ${save.materials.hierba} hierbas</p>${hpBar()}${flashBox()}
      ${guardian(save)}${below(save)}${above(save)}`;
  };

  // La ciudad enseña dos avisos; el resto se recoge.
  const baseCity = screens.ciudad;
  screens.ciudad = () => {
    const save = UI.save;
    let html = baseCity();
    const show = (save.currentCityId === 'esparta' && save.hero.level >= D.layers.asfodelos[2]) || X.champion(save) || X.protector(save);
    if (show) html = html.replace('<h2>Lugares</h2>', `<button class="wide" data-act="ir" data-v="alla">Más allá: ${save.currentCityId === 'esparta' ? 'la bajada del Ténaro' : 'el Olimpo y los tuyos'}</button><h2>Lugares</h2>`);
    const cut = html.indexOf('<div class="row">');
    let seen = 0;
    const extra = [];
    const head = html.slice(0, cut).replace(/<button class="(?:primary )?wide"[^]*?<\/button>/g, (b) => (++seen <= 2 ? b : (extra.push(b), '')));
    return head + (extra.length ? `<details class="more"><summary>Más avisos (${extra.length})</summary>${extra.join('')}</details>` : '') + html.slice(cut);
  };

  Object.assign(actions, {
    sombra: (v) => { const [layer, id, what] = v.split(':'); apply(X.shade(UI.save, layer, id, what)); },
    tartaro: () => apply(X.descend(UI.save)),
    cadenas: () => apply(X.chains(UI.save)),
    ruego: () => apply(X.plea(UI.save)),
    pedir: (v) => apply(X.ask(UI.save, v)),
    amparo: (v) => apply(X.aid(UI.save, v)),
    titan_pelea: () => {
      const risk = UI.save.config.muerte === 'legado' ? 'Si caes, MUERES y te sucede un heredero.' : 'Si caes, lo pagas caro.';
      if (!confirm(`Vas a pelear contra un titán. ${risk} ¿Empezar?`)) return;
      const res = X.fight(UI.save);
      if (!res.ok) return apply(res);
      persist();
      tone([131, 165, 196]);
      go('duelo');
    },
  });

})();
