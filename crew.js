// Etapa 8: compañeros, lealtad, encargos, historias, mascota y forja. Sin DOM.
(function (root) {
  const node = typeof module !== 'undefined';
  if (node) require('./data8.js');
  const DATA = node ? require('./data.js') : root.DATA;
  const E = node ? require('./engine.js') : root.ENGINE;
  const lazy = (file, name) => () => (node ? require(file) : root[name]);
  const people = lazy('./people.js', 'PEOPLE');

  const MAX = 2;
  const no = (text) => ({ ok: false, text });
  const yes = (text, extra) => ({ ok: true, text, ...extra });
  const name = (id) => DATA.people[id].name;
  const note = (save, from, text) => people().letter(save, from, text);

  const ids = (save) => Object.keys(save.party);
  const active = (save) => ids(save).filter((id) => save.party[id].active && !save.party[id].errand);
  const fights = (save) => active(save).length > 0;
  const slots = (save) => ids(save).filter((id) => save.party[id].active).length;
  const strong = (save, id) => save.party[id].loyalty >= 80 || people().has(save, id, 4);

  // Lo que aporta la compañía en una pelea normal.
  function combat(save) {
    const out = { dmg: 0, guard: 1, dodge: 0, who: '' };
    for (const id of active(save)) {
      const mult = strong(save, id) ? 1.5 : 1;
      if (id === 'alke') {
        out.dmg += (3 + save.hero.level) * mult;
        out.who = out.who || 'Alke dispara.';
      } else if (id === 'brasidas') {
        out.dmg += (1 + save.hero.level / 2) * mult;
        out.guard *= 0.85;
        out.who = out.who || 'Brásidas empuja con el escudo.';
      } else if (DATA.companions[id].kind === 'dmg') {
        out.dmg += (2 + save.hero.level * 0.8) * mult;
        out.who = out.who || DATA.companions[id].who;
      } else if (DATA.companions[id].kind === 'guard') {
        out.dmg += 2 * mult;
        out.guard *= 0.87;
        out.who = out.who || DATA.companions[id].who;
      } else out.dodge += 0.08 * mult;
    }
    return out;
  }

  function recruit(save, id = 'alke') {
    if (!DATA.companions[id]) return no('No va contigo.');
    if (save.party[id]) return no('Ya te acompaña.');
    if (!people().has(save, id, 2) || !people().present(save, id)) return no('Todavía no quiere seguirte.');
    save.party[id] = { active: slots(save) < MAX, errand: null, loyalty: 60, wins: 0, story: 0, choice: null, felt: 0 };
    save.chronicle.push(`Día ${save.worldDay}. ${name(id)} decide acompañarle.`);
    return yes(save.party[id].active ? '«Alguien tiene que cubrirte.»' : `${name(id)} se une, y espera en casa hasta que haya sitio.`);
  }

  function toggle(save, id) {
    const m = save.party[id];
    if (!m) return no('No va contigo.');
    if (!m.active && slots(save) >= MAX) return no(`Solo caben ${MAX} a tu lado.`);
    m.active = !m.active;
    return yes(m.active ? `${name(id)} va contigo.` : `${name(id)} se queda en casa.`);
  }

  function errand(save, what, id = 'alke') {
    const m = save.party[id];
    if (!DATA.errands[what] || !m || m.errand) return no('No está disponible.');
    m.errand = what;
    return yes('Parte ahora. Volverá al amanecer.');
  }

  // Cada tipo de acto pesa una vez por día.
  function opinion(save, act) {
    for (const id of ids(save)) {
      const m = save.party[id];
      const n = DATA.companions[id].felt[act];
      const bit = 1 << Object.keys(DATA.companions[id].felt).indexOf(act);
      if (!n || !m.active) continue;
      if (m.felt & bit) continue;
      m.felt |= bit;
      m.loyalty = Math.max(0, Math.min(100, m.loyalty + n));
      if (n < 0) note(save, name(id), '«Eso no. Lo he visto.»');
      if (m.loyalty < 20) {
        delete save.party[id];
        note(save, name(id), 'No te sigo más.');
        save.chronicle.push(`Día ${save.worldDay}. ${name(id)} le abandona.`);
      }
    }
  }

  const comment = (save, about) => {
    const id = active(save).find((x) => x !== about);
    if (!id) return '';
    const says = DATA.companions[id].says;
    return `${name(id)}: «${says[about] || says.default}»`;
  };

  // ---- historias ----

  const storyReady = (save, id) => {
    const m = save.party[id];
    return !!m && !m.errand && m.story < DATA.storyWins.length && m.wins >= DATA.storyWins[m.story];
  };

  function listen(save, id, choice) {
    if (!storyReady(save, id)) return no('Todavía no quiere hablar de eso.');
    const m = save.party[id];
    const [text, ...options] = DATA.companions[id].story[m.story];
    if (!options.length) {
      m.story++;
      m.loyalty = Math.min(100, m.loyalty + 5);
      return yes(text);
    }
    const option = options[choice];
    if (!option) return no('Elige qué le dices.');
    const [label, result, effect] = option;
    m.story++;
    m.choice = label;
    m.loyalty = Math.max(0, Math.min(100, m.loyalty + effect.loyalty));
    if (effect.gold) save.hero.gold += effect.gold;
    if (effect.kleos) save.hero.kleos += effect.kleos;
    if (effect.item) {
      save.inventory.push({ uid: save.nextUid++, id: effect.item, plus: 0 });
      if (!save.found.includes(effect.item)) save.found.push(effect.item);
    }
    save.chronicle.push(`Día ${save.worldDay}. A ${name(id)} le responde: «${label}»`);
    return yes(result);
  }

  // ---- mascota y forja ----

  // A los diez de vínculo el perro toma la forma de lo que más habéis hecho.
  function grow(save) {
    const p = save.pet;
    if (p && !p.kind && p.bond >= 10) {
      p.kind = p.bond >= p.gathers ? 'mastin' : 'sabueso';
      note(save, 'Casa', p.kind === 'mastin' ? `${p.name} ya es un mastín: pelea a tu lado (+3 de ataque).` : `${p.name} ya es un sabueso: rastrea por ti (+2 al recolectar).`);
    }
  }

  const canForge = (save) => save.hero.paths[0] === 'artesano';

  function forge(save, item) {
    const recipe = DATA.recipes[item];
    if (!canForge(save)) return no('Solo un artesano sabe forjar.');
    if (!recipe) return no('No conoces esa pieza.');
    if (save.hero.level < recipe.level) return no(`Necesitas nivel ${recipe.level}.`);
    if (save.actionBlocksLeft < 1) return no('No te quedan bloques hoy. Duerme para seguir.');
    const mats = Object.entries(recipe).filter(([k]) => k !== 'level');
    if (mats.some(([k, n]) => save.materials[k] < n)) return no('Te faltan materiales.');
    for (const [k, n] of mats) save.materials[k] -= n;
    save.actionBlocksLeft--;
    save.inventory.push({ uid: save.nextUid++, id: item, plus: 1 });
    if (!save.found.includes(item)) save.found.push(item);
    E.addXp(save, 8 + 4 * recipe.level);
    return yes(`Sale del horno: ${DATA.items[item][0]} +1.`);
  }

  // ---- el paso de los días ----

  function tick(save) {
    const r = E.rng(`${save.seed}|compania|${save.worldDay}`);
    for (const id of ids(save)) {
      const m = save.party[id];
      m.felt = 0;
      const what = m.errand;
      if (!what) continue;
      m.errand = null;
      const fail = DATA.errands[what][1] * (DATA.companions[id].good === what ? 0.5 : 1);
      if (r() < fail) note(save, name(id), '«Volví con un rasguño y las manos vacías. No preguntes.»');
      else if (what === 'cazar') {
        const mat = r() < 0.5 ? 'piel' : 'colmillo';
        save.materials[mat] += 2;
        save.hero.gold += 10;
        note(save, name(id), `«Dos de ${DATA.materials[mat][0].toLowerCase()} y 10 dracmas. Tu parte.»`);
      } else if (what === 'comerciar') {
        save.hero.gold += 25;
        note(save, name(id), '«Aquí tienes: 25 dracmas.»');
      } else {
        const rivals = Object.keys(DATA.rivals);
        const rv = rivals[Math.floor(r() * rivals.length)];
        note(save, name(id), `«${DATA.rivals[rv][0]} es de nivel ${save.rivals[rv].level} y anda por ${DATA.cities[save.rivals[rv].city].name}.»`);
      }
    }
  }

  function victory(save) {
    for (const id of active(save)) {
      save.party[id].wins++;
      people().gain(save, id, 2, 'Peleasteis codo con codo.');
    }
    if (save.pet) {
      save.pet.bond++;
      grow(save);
    }
  }

  const CREW = { MAX, active, fights, slots, strong, combat, recruit, toggle, errand, opinion, comment, storyReady, listen, grow, canForge, forge, tick, victory };
  if (node) module.exports = CREW;
  else root.CREW = CREW;
})(this);
