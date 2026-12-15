// Generador de siluetas humanas de figura negra: un cuerpo base de perfil (mira a la derecha) y atributos.
(function (root) {
  const cut = (d, w = 0.8) => `<path d="${d}" fill="none" stroke="#c0633c" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const p = (d) => `<path d="${d}"/>`;
  const dot = (x, y, r = 1.1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#c0633c"/>`;

  // ---- cabeza (centro 30,9) ----
  const FACE = 'M23.500 9C23.500 4.500 26.500 2.500 30.500 2.500C34.500 2.500 37 5 37 8.500L38.800 11L37 11.800L37.400 13.200L36.600 14.200L36.800 16L34.800 17.200C33 18.400 29 18.200 27.500 16.600C25 14.800 23.500 12.500 23.500 9Z';
  const HEAD = {
    bare: p(FACE) + p('M23.500 8C23 3 28 1 32 1.500C36 2 37.500 5 37 7C35 4 28 4 26 8Z') + cut('M25 8c2-4 8-5 11-2'),
    bun: p(FACE) + p('M23.500 8C23 3 28 1 32 1.500C36 2 37.500 5 37 7C35 4 28 4 26 8Z') + `<circle cx="22.500" cy="10" r="3.600"/>` + cut('M20.500 10h4M22.500 7.500v5'),
    helm: p(FACE) + p('M22.500 10C21.500 2 27 0 32 0.500C36.500 1 38 5 37.500 8l-2 1-1 5-2 .5-.5-4.500c-4-2-7-3-9.500-1Z') + p('M24 2.500C22 -3 30 -6 38 -2c-4 0-8 .5-9.500 3.500Z') + cut('M25 2.800c4-2 9-1 11 2M28 1.500l1 3M32 1.200l1 3.500'),
    hat: p(FACE) + p('M22 5.500c4-6 14-7 19-1l5 3.500-8-.5c-4-2-9-2-13 0Z') + cut('M26 5c3-2 8-2 11 0'),
    crown: p(FACE) + p('M23.500 8C23 3 28 1 32 1.500C36 2 37.500 5 37 7C35 4 28 4 26 8Z') + p('M24 3.500l1.500-5 3 3 3-4 3 4 3-3 1.500 5Z') + cut('M25 3h11'),
    laurel: p(FACE) + p('M23.500 8C23 3 28 1 32 1.500C36 2 37.500 5 37 7C35 4 28 4 26 8Z') + p('M23 6l-3-1.500 2 3.500ZM25 3l-3-2.500 1.500 4ZM29 1.500l-1-3 3 2ZM34 1.500l1.500-2.800 1 3.500Z') + cut('M24 5.500c4-4 10-4 14 0'),
    veil: p(FACE) + p('M22 9C21 2 29 0 33 2.500c4 2 5 5 4 7l-3 3 2 10c-2 12-6 22-6 28l-11-8 2-20c-1-3-1-9 0-13Z') + cut('M24 12c2 10 1 22 5 30'),
    ivy: p(FACE) + p('M23.500 8C23 3 28 1 32 1.500C36 2 37.500 5 37 7C35 4 28 4 26 8Z') + `<circle cx="25" cy="3.500" r="2"/><circle cx="29" cy="1.500" r="2"/><circle cx="34" cy="2" r="2"/><circle cx="23.500" cy="7" r="1.800"/><circle cx="36.500" cy="5" r="1.800"/>`,
    cap: p(FACE) + p('M22.500 9C21.500 3 27 0 31.500 0.500c5 .5 7 4 6.500 8l-2 .5c-3-4-8-5-13.500-.5Z') + cut('M25 4c4-2 8-2 11 1'),
  };
  const BEARD = p('M34 13c3 0 5 1 5 3l-1 6-3 1-3-4Z') + cut('M35.500 15l1 5M33.500 14.500l1 4');
  const EYE = dot(33.700, 9.100, 0.9);

  // ---- cuerpo ----
  const LEGS = p('M30 44h11l-.5 10 1.500 3-1 8 5.500 3v3h-10l-1.500-5-4-12ZM21 44h10l-2 11-3 7 2 6H18l-.500-4 5-3 .5-9Z')
    + cut('M32 48c2 3 4 4 7 3M32 58c2-1 4 0 5 1M24 50c-1 4-3 8-3 11M30 49l-1 7') + cut('M20 69h9M38.500 68.500h8');
  const TORSO = {
    busto: p('M24 17.500C27 16.500 33 16.500 36 17.500L38.500 30 37 40H23.500L22 30Z') + cut('M26 21c2 2.500 6 2.500 8 0M30 24v8M26 28c2 1 6 1 8 0'),
    corto: p('M24 17.500C27 16.500 33 16.500 36 17.500L38.500 30 36.500 36 41 47H21L23.500 36 22 30Z')
      + cut('M26 21c2 2.500 6 2.500 8 0M30 24v8M26 28c2 1 6 1 8 0M23.500 36h13M24 41c4 1 9 1 14 0M22 45l-.5 2M25 45l-.5 2M28 45v2M31 45l.5 2M34 45l.5 2M37 45l.5 2'),
    largo: p('M24 17.500C27 16.500 33 16.500 36 17.500L39 33 44 68H18L22 33Z')
      + cut('M26 22c2 2 6 2 8 0M24 36l-3 30M28 36l-1 32M32 36l1 32M36 36l4 30M23 33h14M22 62h22'),
    manto: p('M24 17.500C27 16.500 33 16.500 36 17.500L39 33 44 68H18L22 33Z') + p('M22 18c-6 8-9 26-8 48l8-2 4 3 4-6c-3-14-4-30-2-44Z')
      + cut('M23 22c-4 12-6 28-6 42M27 30c-2 12-3 24-3 34M24 20l12 12M36 32l3 4M18 62l5-2 4 3 3-4'),
  };
  // brazos: el delantero sale hacia el objeto (mano en 46,24); el trasero cuelga o sujeta el escudo.
  const ARM_FRONT = p('M33 19l8 3.500 6-.5v3.500l-6.500 1-7.500-2.500Z') + cut('M35 21.500l5 2');
  const ARM_FRONT_DOWN = p('M33 19l5 7-1 10 3.500 1-.5 3.500-6-1 1-10-4-5Z') + cut('M36 26l1 8');
  const ARM_FRONT_UP = p('M33 19l6 1 5-9 3 1.500-5 11-8 1Z') + cut('M37 20l5-5');
  const ARM_BACK = p('M26 19l-5 6-1 9 3.500 1 1-8 4-3Z') + cut('M22 26l-.5 6');

  // ---- objetos ----
  const spearUp = (x = 47) => p(`M${x - 0.8} 5h1.600v66h-1.600Z`) + p(`M${x} 0l3 6.500-3 1.500-3-1.500Z`) + cut(`M${x} 1.500v5`);
  const shield = (emblem, x = 20, y = 31, r = 12.500) => `<circle cx="${x}" cy="${y}" r="${r}"/>` + cut(`M${x} ${y - r + 3}a${r - 3} ${r - 3} 0 1 0 .1 0`, 0.9)
    + (emblem ? `<g transform="translate(${x - 7} ${y - 7}) scale(.58)" fill="none" stroke="#c0633c" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><path d="${emblem}"/></g>` : cut(`M${x - 4} ${y + 2}l4-7 4 7Z`, 0.9));
  const bow = p('M45 4c13 12 13 36 0 48l-1.200-1.500c9-12 9-32 0-45Z') + cut('M45 5 43 28 45 51', 0.5) + p('M36 24l11 3.500-.5 1.200-11-2.500Z');
  const quiver = p('M17 18l5 2-5 17-4-2Z') + cut('M15 22l-2-4M17 21l-1-4M19 21l1-4', 0.7);
  const sword = p('M45 14l1.800 0 .5 22h-3Z') + p('M41 36h10v2.200H41ZM45.500 38h1.600v6h-1.600Z') + cut('M46 16v18', 0.5);
  const staff = (x = 47) => p(`M${x - 0.9} 6h1.800v65h-1.800Z`) + cut(`M${x} 10v4M${x} 30v3`, 0.6);
  const sceptre = p('M46.100 8h1.800v63h-1.800Z') + p('M43 8c0-7 8-7 8 0 0 3-3 4-4 4s-4-1-4-4Z') + dot(47, 6, 1.200);
  const thunder = p('M48 -2 40 12h5l-3 10 9-14h-5l4-10Z') + cut('M46 0l-4 10');
  const trident = p('M46 6h1.800v65h-1.800ZM41 -1h1.500v8c0 3 2 4.500 4.300 4.500s4.300-1.500 4.300-4.500v-8h1.500v8c0 4-3 6.500-5.800 6.500s-5.800-2.500-5.800-6.500ZM46.100 -3.500l.8-2 .8 2v10h-1.600Z');
  const caduceus = p('M46.100 4h1.800v67h-1.800Z') + p('M40 4c2-4 6-5 7-2 1-3 5-2 7 2-3-1-5 0-7 2-2-2-4-3-7-2Z') + cut('M47 10c-5 2 5 5 0 8s5 5 0 8', 0.8);
  const thyrsus = p('M46.100 8h1.800v63h-1.800Z') + p('M47 -3c5 3 5 9 0 12-5-3-5-9 0-12Z') + cut('M47 -1v8M45 2l2 2 2-2', 0.6);
  const hammer = p('M46 8h1.800v30h-1.800Z') + p('M39 4h16v7H39Z') + cut('M41 7h12', 0.6);
  const wheat = p('M46.500 0v40h1.200V0Z') + p('M47 3c-4-1-5-4-5-6 4 0 5 3 5 6ZM47 3c4-1 5-4 5-6-4 0-5 3-5 6ZM47 11c-4-1-5-4-5-6 4 0 5 3 5 6ZM47 11c4-1 5-4 5-6-4 0-5 3-5 6ZM47 19c-4-1-5-4-5-6 4 0 5 3 5 6ZM47 19c4-1 5-4 5-6-4 0-5 3-5 6Z');
  const lyre = p('M42 16c-2 8 0 16 5 16s7-8 5-16l-1.500 0c1.500 7 0 13-3.500 13s-4.500-6-3-13Z') + p('M40 14h14v2.500H40Z') + cut('M44 17v11M47 17v12M50 17v11', 0.5);
  const flame = p('M38 28c0 4 4 5 9 5s9-1 9-5Z') + p('M47 27c-6-5 0-8-1-14 6 4 8 9 3 14Z') + cut('M47 25c-2-3 0-5 0-7', 0.6);
  const key = p('M46.100 14h1.800v26h-1.800Z') + `<circle cx="47" cy="11" r="4.500" fill="none" stroke="#15100c" stroke-width="2.200"/>` + p('M47 32h6v1.800h-6ZM47 37h4v1.800h-4Z');
  const torch = p('M46 16h2v24h-2Z') + p('M47 15c-6-6 0-9-1-15 6 4 8 10 3 15Z') + cut('M47 12c-2-3 0-5 0-7', 0.6);
  const fan = p('M46.500 20h1v20h-1Z') + p('M47 18c-9-2-11-12-8-17 3 4 6 5 8 3 2-2 5-1 8-6 3 5 1 15-8 20Z') + dot(44, 8, 1.600) + dot(50, 8, 1.600) + dot(47, 3, 1.400);
  const tablet = p('M42 17h10v14H42Z') + cut('M44 21h6M44 24h6M44 27h4', 0.7);
  const amphora = p('M42 -3h9v3h-2v4c8 4 7 16-1 22h-4c-8-6-9-18-1-22v-4h-1Z') + cut('M41 8h11M42 14h9', 0.7);
  const dove = p('M42 18c0-6 8-8 12-4l4-3-1 6c0 6-6 9-12 7l-3 4v-5c-1-1-1-3 0-5Z') + p('M53 12l5-6-1 8Z') + cut('M45 20c3 0 6-1 8-3', 0.6) + dot(55, 12.200, 0.7);
  const owl = p('M43 17c0-5 3-8 6-8s6 3 6 8v8h-12Z') + cut('M45 15l1 2 1-2M50 15l1 2 1-2M48 18l1 2 1-2M45 23h8', 0.6) + dot(46, 13, 1) + dot(52, 13, 1);
  const cerberus = p('M8 62c0-4 4-6 9-6h14c5 0 8 3 8 7l3-4 1 3-3 6-2 2v8h-3v-7H20v7h-3v-7h-3v7h-3v-8c-3-1-3-3-3-8Z') + p('M3 55l5-3 3 3-2 4-4 1ZM9 52l5-3 3 3-2 4-4 .5ZM15 54l5-2 2 3-3 4-4-.5Z') + p('M7 52 4 48l5 1ZM13 49l-3-4 5 1ZM19 51l-2-4 5 2Z') + cut('M20 60h12M10 64l2 5', 0.6);

  const OBJ = { spear: spearUp(), bow, sword, staff: staff(), sceptre, thunder, trident, caduceus, thyrsus, hammer, wheat, lyre, flame, key, torch, fan, tablet, amphora, dove, owl };
  // Qué mano lleva el objeto: 'arriba' se levanta, el resto se sostiene al frente.
  const RAISED = { thunder: 1, dove: 1, owl: 1, lyre: 1, flame: 1, tablet: 1, amphora: 1 };
  const SANDALS = cut('M38 70l5-1M38 72l5 0', 0.7) + p('M36 70l-4-3 1-3 4 3Z') + p('M43 69l5-4 2 1-3 5Z');

  // spec: {robe: corto|largo|manto, head, beard, hand, off, extra, wings}
  function human(s = {}) {
    const robe = s.robe || 'corto', hand = s.hand, off = s.off;
    let out = '';
    if (s.at) out += s.at;
    if (off === 'shield') out += shield(s.emblem);
    if (off === 'quiver') out += quiver;
    if (robe === 'corto') out += LEGS;
    out += ARM_BACK + TORSO[robe];
    out += (RAISED[hand] ? ARM_FRONT_UP : ARM_FRONT) + (hand ? OBJ[hand] : '');
    out += HEAD[s.head || 'bare'] + EYE + (s.beard ? BEARD : '');
    if (s.wings) out += SANDALS;
    if (off === 'amphora') out += `<g transform="translate(-22 26) scale(.85)">${amphora}</g>`;
    if (s.dog) out += cerberus;
    return out;
  }
  // Cuerpo de caballo con el busto humano saliendo del pecho.
  const HORSE = p('M8 44c0-8 8-10 18-10h12c4 0 6 3 6 6l1 8-3 3-1 9 3 6v3h-5l-3-8-3-6H22l-2 14 3 6v3h-5l-3-8-1-14-5 6-3 4-2-2 4-9Z')
    + p('M42 40l6-4 4 6-6 4Z') + p('M5 40c-6 2-7 12-3 20l2-1c-2-7-1-13 4-15Z') + cut('M14 40c4 4 10 6 18 4M30 46v10M22 44v8M38 52l2 8M16 56l4 8');
  const centaur = (s) => HORSE + `<g transform="translate(14 14) scale(.78)">${TORSO.busto + ARM_BACK + ARM_FRONT + (s.hand ? OBJ[s.hand] : '') + HEAD[s.head || 'bare'] + EYE + (s.beard ? BEARD : '')}</g>`;
  const svg = (spec, h = 96) => `<svg height="${h}" width="${h * 0.77}" viewBox="0 -6 60 78" fill="${spec.fill || '#15100c'}" aria-hidden="true">${spec.line ? (spec.centaur ? centaur(spec) : human(spec)).replaceAll('#c0633c', spec.line) : spec.centaur ? centaur(spec) : human(spec)}</svg>`;

  const SPECS = {
    lanza: { robe: 'corto', head: 'helm', hand: 'spear', off: 'shield' }, arco: { robe: 'corto', head: 'bun', hand: 'bow', off: 'quiver' }, manto: { robe: 'manto', head: 'hat', hand: 'staff' },
    espada: { robe: 'corto', head: 'helm', hand: 'sword', off: 'shield' }, rey: { robe: 'largo', head: 'crown', beard: true, hand: 'sceptre' },
    sacerdotisa: { robe: 'largo', head: 'veil', hand: 'flame' }, adivino: { robe: 'manto', head: 'bare', beard: true, hand: 'staff' }, poeta: { robe: 'manto', head: 'laurel', hand: 'lyre' },
    vinadora: { robe: 'largo', head: 'bun', off: 'amphora' }, herrero: { robe: 'corto', head: 'cap', hand: 'hammer' }, maestre: { robe: 'manto', head: 'hat', hand: 'tablet' },
    centauro: { centaur: true, head: 'bare', beard: true, hand: 'staff' },
    dios_zeus: { robe: 'manto', head: 'bare', beard: true, hand: 'thunder' }, dios_poseidon: { robe: 'corto', head: 'bare', beard: true, hand: 'trident' },
    dios_atenea: { robe: 'largo', head: 'helm', hand: 'spear', off: 'shield' }, dios_artemisa: { robe: 'corto', head: 'bun', hand: 'bow', off: 'quiver' },
    dios_ares: { robe: 'corto', head: 'helm', hand: 'spear', off: 'shield', beard: true }, dios_afrodita: { robe: 'largo', head: 'bun', hand: 'dove' },
    dios_hermes: { robe: 'corto', head: 'hat', hand: 'caduceus', wings: true }, dios_hades: { robe: 'manto', head: 'bare', beard: true, hand: 'key', dog: true },
    dios_dioniso: { robe: 'manto', head: 'ivy', hand: 'thyrsus' }, dios_hefesto: { robe: 'corto', head: 'cap', beard: true, hand: 'hammer' },
    dios_demeter: { robe: 'largo', head: 'veil', hand: 'wheat' }, dios_hera: { robe: 'largo', head: 'crown', hand: 'fan' },
    dios_apolo: { robe: 'corto', head: 'laurel', hand: 'lyre' }, dios_hestia: { robe: 'largo', head: 'veil', hand: 'flame' },
  };
  // La silueta de una persona sale de su oficio; si no se reconoce, queda la figura que ya tenía.
  const ROLES = [
    [/centauro/, 'centauro'], [/rey|reina|señora de la isla|señor de/, 'rey'], [/adivino/, 'adivino'], [/rapsoda|aedo|citarista|poeta|cantora|comedi|tañedora|coro|voz de la sibila/, 'poeta'],
    [/sacerdot|pitia|sibila|profetisa|abeja|curandera|sanadora|cuidadora|doncella|ninfa|hespéride/, 'sacerdotisa'],
    [/tabern|aguadora|tintorera|nodriza|bodegas|tejedora|pintora|maestra|bailarina|hija|domadora de yeguas/, 'vinadora'],
    [/carpintero|fragua|fundidor|alfarero|escultor|arquitecto|inventor|cordelero|armador|maderero|resinero|azufre/, 'herrero'],
    [/barquero|piloto|escriba|heraldo|juez|mercader|dibujante|pintor|guía|cirujano|médico|trompetero/, 'maestre'],
  ];
  const forPerson = (p) => { const r = (p.role || '').toLowerCase(); const hit = ROLES.find(([re]) => re.test(r)); return hit && p.figure !== 'arco' ? hit[1] : p.figure; };
  // El héroe se dibuja con lo que lleva puesto: arma, escudo con su emblema y yelmo si lleva armadura.
  // Rasgos elegidos: sustituyen lo que trae la figura; «auto» deja lo de su camino.
  const TONES = { negro: '#15100c', tierra: '#3b2417', egeo: '#14283a', vino: '#3a1418' };
  const LINES = { terracota: '#c0633c', oro: '#d6a84e', azul: '#6fa3c9', hueso: '#eadfc6' };
  const look = (base, l = {}) => {
    const s = { ...base };
    if (l.head && l.head !== 'auto') s.head = l.head;
    if (l.beard === 'si') s.beard = true; else if (l.beard === 'no') delete s.beard;
    if (l.robe && l.robe !== 'auto') s.robe = l.robe;
    if (TONES[l.tone]) s.fill = TONES[l.tone];
    if (LINES[l.line]) s.line = LINES[l.line];
    return s;
  };
  function forHero(hero, inventory, path) {
    const worn = (slot) => (inventory || []).find((i) => i.uid === hero.equipment?.[slot]);
    const nameOf = (it) => (it && root.DATA && root.DATA.items[it.id] ? root.DATA.items[it.id][0] : '').toLowerCase();
    const base = look(SPECS[path || hero.figure], hero.look);
    const w = nameOf(worn('arma'));
    if (w) { base.hand = /arco/.test(w) ? 'bow' : /lanza|pica|jabalina/.test(w) ? 'spear' : 'sword'; if (base.hand === 'bow') base.off = 'quiver'; else if (base.off === 'quiver') delete base.off; }
    if (worn('escudo')) { base.off = 'shield'; if (hero.emblem && root.ART) base.emblem = root.ART.chargePath(hero.emblem.charge); } else if (base.off === 'shield') delete base.off;
    if (worn('armadura') && base.head !== 'helm') base.head = 'helm';
    return base;
  }
  const api = { human, svg, SPECS, forPerson, forHero, look };
  if (typeof module !== 'undefined') module.exports = api; else root.FIG = api;
})(this);
