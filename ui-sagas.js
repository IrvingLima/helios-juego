// Sagas, trabajos, oráculo de Delfos y lecciones en pantalla. Se carga la última y arranca.
(function () {
  const D = DATA, S = SAGAS;
  const { screens, actions, ui, flashBox, dayLine, apply, persist, go, tone } = UI;
  const off = (cond) => (cond ? '' : 'disabled');
  const needs = (mat) => Object.entries(mat).map(([k, n]) => `${D.materials[k][0].toLowerCase()} ${UI.save.materials[k]}/${n}`).join(', ');

  const extra = (save, effect) => [
    effect.cost && `${S.price(save, effect.cost)} dracmas`,
    effect.mat && needs(effect.mat),
    effect.side && `solo ${{ aqueos: 'con los aqueos', troyanos: 'con los troyanos', fuera: 'fuera de la guerra' }[effect.side]}`,
    effect.fight && 'duelo, 1 bloque',
    effect.maze && UI.save.sea.maze < D.maze.rooms && 'recorre antes el laberinto',
  ].filter(Boolean).join(' · ');

  // Lo decidido, con lo que preguntaba cada acto: para recordar qué y por qué.
  const log = (save, id) => S.picks(save, id).map((pick, n) => {
    const act = D.sagas[id].acts[n];
    const [label, result] = act.options[pick];
    return `<div class="panel"><h3>${act.title}</h3><p class="small dim">${act.text}</p><p class="small">Decidiste: <b>${label}</b></p><p class="small">${result}</p></div>`;
  }).join('');

  function saga(save, id) {
    const act = S.current(save, id);
    const open = !act ? '<p class="small">Terminada.</p>' : `<div class="panel"><h3>${act.title}</h3><p>${act.text}</p>
      ${act.echo ? `<p>${act.echo}</p>` : ''}${act.hint ? `<p class="small dim">${act.hint}</p>` : ''}${S.ready(save, act) ? '' : '<p class="small dim">Aún no ha llegado este momento de la guerra.</p>'}
      ${act.options.map(([label, , effect], i) => {
        const fight = !!effect.fight;
        const cost = extra(save, effect);
        return `<button class="wide" data-act="${fight ? 'reto' : 'decidir'}" data-v="${fight ? `saga:${id}:${i}` : `${id}:${i}`}" ${off(S.ready(save, act) && S.can(save, effect) && (!fight || save.actionBlocksLeft))}>${label}${cost ? ` <span class="small dim">(${cost})</span>` : ''}</button>`;
      }).join('')}</div>`;
    return `<h2>${D.sagas[id].name}</h2>${open}${log(save, id)}`;
  }

  screens.gestas = () => {
    const save = UI.save;
    const h = S.here(save);
    const elsewhere = Object.keys(D.sagas).filter((id) => !h.sagas.includes(id) && S.picks(save, id).length);
    let body = h.sagas.map((id) => saga(save, id)).join('');
    if (h.oracle) {
      body += `<h2>La Pitia</h2><div class="panel">${save.prophecy
        ? `<p>${D.prophecies[save.prophecy.i].text}</p><p class="small dim">Dicha el día ${save.prophecy.day}. Aún no se ha cumplido.</p>`
        : `<p class="small">Una respuesta. Se cumplirá, aunque no como crees.</p><button class="wide" data-act="pitia" ${off(save.actionBlocksLeft && save.hero.gold >= S.price(save, D.prophecyCost))}>Preguntar <span class="small dim">(${S.price(save, D.prophecyCost)} dracmas, 1 bloque)</span></button>`}</div>`;
    }
    if (h.labors.length) {
      body += `<h2>Trabajos</h2>${h.labors.map((id) => {
        const l = D.labors[id];
        const taken = save.labors.includes(id);
        return `<div class="panel"><h3>${l.name}</h3><p class="small">${l.rule}</p><p class="small dim">${l.judge} · nivel ${l.min}</p>${taken ? '<p class="small">Aceptado.</p>'
          : `<button class="wide" data-act="reto" data-v="labor:${id}" ${off(save.hero.level >= l.min && save.actionBlocksLeft)}>Emprenderlo <span class="small dim">(duelo, 1 bloque)</span></button>`}</div>`;
      }).join('')}`;
    }
    if (h.lessons) {
      body += `<h2>Lecciones de Quirón</h2>${Object.entries(D.lessons).map(([id, l]) => `<div class="panel"><h3>${l.name}</h3><p class="small">${l.text}</p>${save.lessons.includes(id) ? '<p class="small">Aprendido.</p>'
        : `<button class="wide" data-act="aprender" data-v="${id}" ${off(save.hero.level >= l.min && save.actionBlocksLeft && S.can(save, l))}>Aprender <span class="small dim">(nivel ${l.min} · ${needs(l.mat)} · 1 bloque)</span></button>`}</div>`).join('')}`;
    }
    if (elsewhere.length) body += elsewhere.map((id) => `<h2>${D.sagas[id].name}</h2><p class="small dim">Sigue en ${D.cities[D.sagas[id].city].name}.</p>${log(save, id)}`).join('');
    return `<button data-act="ir" data-v="ciudad">Volver a la ciudad</button><h1>Gestas</h1>${dayLine()}<p class="small">${save.hero.gold} dracmas</p>${flashBox()}${window.islePanel?.() || ''}${body || '<p class="dim">Todavía no has empezado ninguna. Calidón, Tebas, Delfos, Tegea y el Pelión esperan.</p>'}`;
  };

  // Un botón en la ciudad solo si aquí hay algo de esto.
  const baseCity = screens.ciudad;
  screens.ciudad = () => {
    const save = UI.save;
    const h = S.here(save);
    const names = [...h.sagas.filter((id) => !S.done(save, id)).map((id) => D.sagas[id].name), h.oracle && 'la Pitia', h.labors.some((id) => !save.labors.includes(id)) && 'trabajos', h.lessons && 'Quirón'].filter(Boolean);
    const button = names.length ? `<button class="wide" data-act="ir" data-v="gestas">Gestas: ${names.join(' · ')}</button>` : '';
    return baseCity().replace('<h2>Lugares</h2>', `${button}<h2>Lugares</h2>`);
  };
  const baseDiary = screens.diario;
  screens.diario = () => `${baseDiary()}<button class="wide" data-act="ir" data-v="gestas">Tus gestas y lo que decidiste</button>`;

  Object.assign(actions, {
    decidir: (v) => { const [id, i] = v.split(':'); apply(S.choose(UI.save, id, Number(i))); },
    reto: (v) => {
      const [kind, id, i] = v.split(':');
      const foe = kind === 'labor' ? D.labors[id].foe : D.sagas[id].acts[S.picks(UI.save, id).length].options[i][2].fight;
      const chance = Math.round(DUEL.odds(UI.save, foe, 'reto') * 100);
      const risk = UI.save.config.muerte === 'legado' ? 'Si caes, MUERES y te sucede un heredero.' : 'Si caes, lo pagas caro.';
      if (!confirm(`Duelo contra ${D.enemies[foe][0]}: ganas el ${chance} % de las veces. ${risk} ¿Empezar?`)) return;
      const res = S.challenge(UI.save, v);
      if (!res.ok) return apply(res);
      persist();
      tone([196, 262, 330]);
      go('duelo');
    },
    pitia: () => apply(S.consult(UI.save)),
    aprender: (v) => apply(S.learn(UI.save, v)),
  });

})();
