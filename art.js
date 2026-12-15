// Iconos, emblema y figuras negras dibujados en SVG.
(function (root) {
  const ICONS = {
    escudo: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z',
    columnas: 'M7 4h10l2 6v10H5V10ZM9 4c0 4 6 4 6 0M5 14h14',
    puesto: 'M3 9l2-5h14l2 5M3 9c0 3 4.5 3 4.5 0 0 3 4.5 3 4.5 0 0 3 4.5 3 4.5 0 0 3 4.5 3 4.5 0M5 12v9M19 12v9M5 17h14',
    templo: 'M4 9l8-5 8 5ZM6 11v7M12 11v7M18 11v7M3 20h18M12 6.5v.5',
    laurel: 'M8 20C3 16 3 8 7 4M16 20c5-4 5-12 1-16M7 8l-3-1M7 12H3M9 16l-4 1M17 8l3-1M17 12h4M15 16l4 1',
    barco: 'M3 15h18l-3 5H7ZM12 15V3M12 4c5 1 7 5 6 8h-6M21 15l1-4',
    anfora: 'M9 3h6M10 3v4C6 9 6 15 10 21h4c4-6 4-12 0-14V3M9 7C5 6 5 11 8 11M15 7c4-1 4 4 1 4',
    martillo: 'M13 4l7 7-3 3-7-7ZM11.5 8.5 3 18l3 3 9.5-8.5',
    casa: 'M3 11 12 4l9 7M6 10v10h12V10M10 20v-6h4v6',
    muralla: 'M3 21V6h3v3h3V6h3v3h3V6h3v3h3V6M3 21h18M10 21v-5a2 2 0 0 1 4 0v5',
    mapa: 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2ZM9 4v14M15 6v14',
    persona: 'M12 4a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7ZM5 21c0-10 14-10 14 0',
    vinculo: 'M9 12a5 5 0 1 0 .1 0M15 12a5 5 0 1 0 .1 0',
    album: 'M4 4h7v16H4ZM13 4h7v16h-7ZM6 8h3M15 8h3',
    arco: 'M7 3c12 4 12 14 0 18M7 3v18M3 12h16M16 9l3 3-3 3',
    espada: 'M12 2l2 3v10h-4V5ZM7 15h10M12 15v7',
    tridente: 'M12 3v18M6 4v5c0 5 12 5 12 0V4M10 5l2-3 2 3M4.500 6 6 3l1.500 3M16.500 6 18 3l1.500 3M9 19h6',
    rosa: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 8V3M16 12h5M12 16v5M8 12H3M15 9l3-3M9 9 6 6M9 15l-3 3M15 15l3 3',
    luna: 'M16 3a9 9 0 1 0 0 18C9 17 9 7 16 3Z',
    lechuza: 'M6 4l3 2h6l3-2v10c0 9-12 9-12 0ZM9.500 9a1.500 1.500 0 1 0 .1 0M14.500 9a1.500 1.500 0 1 0 .1 0M11 13l1 2 1-2',
    lira: 'M7 3c-4 6-3 14 2 16h6c5-2 6-10 2-16M6 7h12M10 7v12M14 7v12M8 21h8',
    rayo: 'M14 2 5 13h6l-2 9 10-13h-6Z',
    corona: 'M3 18l2-10 5 5 2-8 2 8 5-5 2 10ZM3 21h18',
    yelmo: 'M5 16c0-7 3-11 7-11s7 4 7 11M5 16h14M5 16v4M19 16v4M12 5V3M12 9v7',
    espiga: 'M12 21V8M12 8c-3-1-4-4-4-6 3 1 4 3 4 6ZM12 8c3-1 4-4 4-6-3 1-4 3-4 6ZM12 13c-3-1-5-3-5-5 3 0 5 2 5 5ZM12 13c3-1 5-3 5-5-3 0-5 2-5 5Z',
    hogar: 'M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 3-7 1 1 2 2 3-4ZM9.500 17a2.500 2.500 0 0 0 5 0',
    kopis: 'M5 20l4-4M7 22l-3-3M9 16c0-6 6-11 12-12-1 6-6 12-12 12Z',
    hacha: 'M12 3v18M12 6C6 4 3 7 4 11c3 1 6 0 8-2M12 6c6-2 9 1 8 5-3 1-6 0-8-2',
    aspis: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7l3 5-3 5-3-5ZM3 12h18',
    pelta: 'M3 10c0-4 4-6 9-4 5-2 9 0 9 4-2-1-4-1-5 1-1 3-1 6-4 9-3-3-3-6-4-9-1-2-3-2-5-1Z',
    mimbre: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM5.500 7l13 10M5.500 17l13-10M12 3v18',
    egida: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM8 10.500a1.500 1.500 0 1 0 .1 0M16 10.500a1.500 1.500 0 1 0 .1 0M8 16c2 2 6 2 8 0',
    coraza: 'M7 4l5 2 5-2 4 4-3 3v9H6v-9L3 8ZM9 11c1 3 5 3 6 0M12 6v14',
    linotorax: 'M7 4l5 2 5-2 4 4-3 3v9H6v-9L3 8ZM6 14h12M6 17h12M9 11v3M15 11v3',
    tunica: 'M8 4c1 2 7 2 8 0l5 4-3 3-2-1v11H8V10l-2 1-3-3ZM8 15h8',
    clamide: 'M6 4h12l3 16-9-3-9 3ZM9 4c0 3 6 3 6 0',
    vellocino: 'M5 8c-2 2-2 5 0 7l-1 4 4-2c3 2 5 2 8 0l4 2-1-4c2-2 2-5 0-7-1-3-5-4-7-2-3-2-6-1-7 2ZM9 11v3M13 11v3M16 10v3',
    diente: 'M12 3c4 0 6 3 5 7-1 5-3 11-5 11s-4-6-5-11c-1-4 1-7 5-7ZM9 8c2 1 4 1 6 0',
    nudo: 'M12 12c-3-5-9-5-9 0s6 5 9 0c3-5 9-5 9 0s-6 5-9 0Z',
    ojo: 'M2 12c4-6 16-6 20 0-4 6-16 6-20 0ZM12 8.500a3.500 3.500 0 1 0 .1 0M12 11a1 1 0 1 0 .1 0',
    petaso: 'M3 14c0-2 4-3 9-3s9 1 9 3c0 2-4 3-9 3s-9-1-9-3ZM8 11c0-5 8-5 8 0M3 8l4 2M21 8l-4 2',
    cinto: 'M2 9h20v6H2ZM10 9v6h4V9M5 12h2M17 12h2',
    velo: 'M5 4c4-2 10-2 14 0-1 6 1 11 3 16-5-2-9-2-10 0-1-2-5-2-10 0 2-5 4-10 3-16ZM9 8c1 3 5 3 6 0',
    frasco: 'M9 3h6M10 3v6L5 19c-1 2 0 3 2 3h10c2 0 3-1 2-3l-5-10V3M8 15h8',
    pluma: 'M20 3C10 3 5 9 5 15l-2 6M5 15c4 0 10-2 12-8M8 18c3 0 9-2 12-10',
    manzana: 'M12 8c-6-3-9 2-8 7 1 4 4 6 8 6s7-2 8-6c1-5-2-10-8-7ZM12 8c0-3 1-5 3-6M13 5c2 0 3 1 4 1',
    bronce: 'M3 17l3-8h12l3 8ZM8 9l-2 8M16 9l2 8',
    piel: 'M4 6l4 2 4-3 4 3 4-2-1 6 1 6-4 2-4-2-4 2-4-2 1-6ZM9 12h6',
    colmillo: 'M7 4c-2 8 2 15 11 17-5-3-6-10-4-17ZM7 4h7',
    hierba: 'M12 21V9M12 12c-5 0-7-4-7-8 5 0 7 3 7 8ZM12 15c5 0 7-3 7-7-5 0-7 3-7 7Z',
    dracma: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM8 9h8M8 15h8M12 9v6',
    llave: 'M8 2.500a4.500 4.500 0 1 0 .1 0ZM11 10.500 20 19M16 15l3-2.500M18 17l2.500-2',
    caballo: 'M8 21c0-5 1-8 4-11-1-2-1-4 0-6l3 3c3 0 5 2 6 5l-4 2-2-1-1 8ZM12 4l1-2M16 8l1 1',
    lanza: 'M12 22V10M12 2l4 7-4 2-4-2ZM9 22h6',
    sube: 'M12 20V5M6 11l6-6 6 6',
    sol: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2',
    baja: 'M12 4v15M6 13l6 6 6-6',
  };
  // Un icono propio por objeto; si no hay, el del hueco.
  const ITEM_ICON = {"fresno": "lanza", "arco": "arco", "xifos": "espada", "corintia": "lanza", "kopis": "kopis", "istmo": "lanza", "cuero": "tunica", "linotorax": "linotorax", "coraza": "coraza", "clamide": "clamide", "armadura_glauco": "coraza", "vellocino": "vellocino", "mimbre": "mimbre", "pelta": "pelta", "aspis": "aspis", "egida": "egida", "escudo_memnon": "egida", "diente": "diente", "nudo": "nudo", "ojo": "ojo", "petaso": "petaso", "cinto_hector": "cinto", "velo_casandra": "velo", "nepente": "frasco", "cinto_hipolita": "hacha", "pluma_apolo": "pluma", "manzana_hesperides": "manzana"};
  const itemIcon = (id, slot) => ITEM_ICON[id] || { arma: 'espada', armadura: 'coraza', escudo: 'aspis', amuleto: 'ojo' }[slot];
  const icon = (name, size = 24) =>
    `<svg class="ico" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICONS[name]}"/></svg>`;

  // Escudo redondo (aspis) con campo y figura elegidos.
  function emblem(e, size = 96) {
    const color = DATA.fields[e.field][1];
    return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" role="img" aria-label="Emblema: ${DATA.charges[e.charge]} sobre ${DATA.fields[e.field][0].toLowerCase()}">
      <circle cx="24" cy="24" r="23" fill="#d6a84e"/><circle cx="24" cy="24" r="20" fill="${color}"/>
      <circle cx="24" cy="24" r="21.500" fill="none" stroke="#15100c" stroke-width="1" stroke-dasharray="1.500 2"/>
      <g transform="translate(12 12)" fill="none" stroke="#eadfc6" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${ICONS[e.charge]}"/></g></svg>`;
  }

  // Siluetas de figura negra: cuerpo en negro y detalles «incisos» en barro, como en la cerámica.
  const cut = (d, w = 0.9) => `<path d="${d}" fill="none" stroke="#c0633c" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const eye = (x, y) => `<circle cx="${x}" cy="${y}" r="1.3" fill="#c0633c"/>`;
  // Piernas en zancada, faldellín y torso de perfil, mirando a la derecha.
  const BODY = '<path d="M24 39 17 52l-2 14-5 3v2h11l1-4 3-12 7-9 3 10 4 8 1 5h10v-2l-6-3-3-9-4-17Z"/>'
    + '<path d="M22 22c4-3 12-3 15 0l-3 11 3 9-7-2-3 4-5-4 2-8Z"/>'
    + '<path d="M26 8c5-3 11 0 10 6l2 3-3 1-1 3-4 1v2h-4v-3c-4-2-4-9 0-12Z"/>';
  const BODY_CUTS = eye(33, 13) + cut('M23 33h11M25 36l-2 6M30 36v5M33 35l3 6M18 52l5 3M34 49l6-2');
  const FIGURES = {
    // Hoplita: casco con penacho, lanza, escudo redondo y grebas.
    lanza: BODY + '<path d="M22 14c-3-12 12-16 19-7-5-2-9-1-10 2 6 0 8 4 7 7l-4-3-2 8h-3v-5l-4-1Z"/><path d="M50 8h2v63h-2ZM51 0l3 10h-6Z"/>'
      + BODY_CUTS + cut('M23 7c4-4 11-4 15 0M26 3l3 3M32 2l1 4') + '<circle cx="21" cy="33" r="12.5"/>' + cut('M21 23.5a9.5 9.5 0 1 0 .1 0M21 28l-4 8h8Z'),
    // Arquera: moño, arco tenso, flecha y aljaba.
    arco: BODY + '<circle cx="24" cy="9" r="4"/><path d="M14 18l5-2 8 22-5 2ZM13 12l3 6-3 1-2-5ZM17 10l2 6-3 1Z"/>'
      + '<path d="M45 6c13 12 13 36 0 48l-1-2c9-12 9-32 0-44ZM35 23l11 6v2l-13-5ZM22 29h34v2H22ZM54 27l6 3-6 3Z"/>'
      + BODY_CUTS + cut('M45 7 24 30 45 53', 0.6) + cut('M25 8l-3 3M17 22l6 3'),
    // Caminante: manto largo plegado, sombrero de ala y bastón.
    manto: BODY + '<path d="M22 22c-9 9-12 28-12 45l8-3 6 4 5-6 1-22 4-17-6-2Z"/><path d="M19 9c6-6 18-6 24 0l-7 1c-3-3-8-3-10 0Z"/><path d="M46 14h2v57h-2ZM44 14c0-5 8-5 8 0h-2c0-2-4-2-4 0Z"/>'
      + BODY_CUTS + cut('M22 26c-5 10-8 24-8 36M26 30c-2 10-5 20-5 32M23 23l10 6M13 62l5-2 6 3 4-4'),
  };
  // Las figuras de persona, dios y héroe las dibuja figuras.js (cuerpo de perfil + atributos).
  const FIG = () => root.FIG;
  if (FIG()) for (const k of ['lanza', 'arco', 'manto']) FIGURES[k] = FIG().human(FIG().SPECS[k]);
  const figure = (name, height = 96) => (FIG() && FIG().SPECS[name] ? FIG().svg(FIG().SPECS[name], height)
    : `<svg height="${height}" width="${height * 0.833}" viewBox="0 0 60 72" fill="#15100c" aria-hidden="true">${FIGURES[name]}</svg>`);
  const person = (p) => (FIG() ? FIG().forPerson(p) : p.figure);
  const hero = (save, height = 110) => (FIG() ? FIG().svg(FIG().forHero(save.hero, save.inventory), height) : figure(save.hero.figure, height));
  const chargePath = (charge) => ICONS[charge];

  // Enemigos, mirando hacia la izquierda (hacia tu héroe).
  const FOES = {
    hombre: '<path d="M36 39l7 13 2 14 5 3v2H39l-1-4-3-12-7-9-3 10-4 8-1 5H10v-2l6-3 3-9 4-17Z"/><path d="M38 22c-4-3-12-3-15 0l3 11-3 9 7-2 3 4 5-4-2-8Z"/><path d="M34 8c-5-3-11 0-10 6l-4 6 5-1c1 4 3 6 8 5v-2c5-3 5-11 1-14Z"/>'
      + '<path d="M3 20l3-3 18 16-3 4ZM2 14c5-4 10 0 9 6l-5 3c-4-1-6-5-4-9Z"/>' + eye(27, 13) + cut('M26 33h11M35 36l2 6M22 22c3 3 6 3 8 2M5 17l4 4M24 19l6 2M17 52l-5 3'),
    lobo: '<path d="M2 36l10-4 4-6 2-14 6 10 4-8 2 12c8 2 16 0 24 4 4-4 3-12 6-16 3 8 1 18-3 22l1 8-2 8 4 14h-6l-6-14-3-6c-6 2-12 2-18 0l-4 8-8 12H9l9-16 1-8-7-4-8 2Z"/>'
      + eye(19, 28) + cut('M4 37l10 1M10 39l2 3 2-3M24 34c3 4 3 10 0 14M46 30c-5 4-5 12 0 16M30 40h10M30 43h8M27 30l3-4M32 31l3-4M37 32l3-4'),
    jabali: '<path d="M3 46c0-6 6-10 10-12 3-12 16-18 30-14 10 3 16 12 15 24l-5 8 3 14h-6l-6-13c-6 2-13 2-19 0l-5 13h-6l4-15c-5-1-9 1-15-5Z"/><path d="M12 33l-2-14 10 9ZM22 22l2-7 4 6 4-7 3 7 5-5 1 7 6-3-1 8Z"/><path d="M57 34c5-1 5-6 2-8 1 3-1 4-4 4Z"/>'
      + '<path d="M9 50c-8 1-9-8-4-12-1 4 2 7 7 7Z" fill="#eadfc6"/>' + eye(16, 37) + cut('M4 45h3M22 30c-5 6-5 16 1 22M44 28c7 5 7 16 1 22M28 36l4 4M34 34l4 4M40 36l3 4'),
    cangrejo: '<path d="M12 48c0-24 36-24 36 0l-7 8H19ZM13 45 4 36c-6-8-2-18 8-18l-5 8 7 4 4-10c6 6 5 15-1 18l4 5ZM47 45l9-9c6-8 2-18-8-18l5 8-7 4-4-10c-6 6-5 15 1 18l-4 5ZM18 52 4 62v8l4-6 14-6ZM42 52l14 10v8l-4-6-14-6ZM24 55l-8 13 2 4 12-15ZM36 55l8 13-2 4-12-15ZM23 32l-2-8h4l2 8ZM33 32l2-8h4l-2 8Z"/>'
      + eye(23, 23) + eye(37, 23) + cut('M18 44c6-9 18-9 24 0M22 48c4-5 12-5 16 0M26 52h8M8 24l4 4M52 24l-4 4'),
    satiro: '<path d="M24 24c4-3 10-3 13 0l-1 12 6 10-6 10 5 13v3H30l2-4-5-11 6-9-7-4-7 9 6 7-8 14h-7l1-3 6-11-6-7 9-14-1-6-10 8-3-3 14-13Z"/>'
      + '<path d="M28 7c6-2 11 3 9 9l-2 3 1 6-6-4-5 3 1-6-4-1 3-4ZM28 8c-8-2-8-7-4-8-1 4 2 5 6 5ZM35 8c6-5 10-3 9 0-3-2-5-1-7 2ZM40 44c10 2 12-6 16-10 0 10-6 18-15 16Z"/><path d="M4 26l16-4v3L5 30ZM6 30l-1 8h2l2-9Z"/>'
      + eye(28, 12) + cut('M24 17l6 2M29 30c2 3 5 3 6 0M32 42l4 4M16 58l4 3M34 58l4-2'),
    sombra: '<path d="M30 3c12 0 17 10 14 19l7 26 8 18-10-6-4 10-7-10-7 14-6-13-8 9 1-12-13 8 9-20 3-24C13 12 20 3 30 3Z"/>'
      + '<path d="M17 28 2 38l3 2-5 6 9-4 2-3 10-5Z"/>' + '<ellipse cx="25" cy="16" rx="3" ry="2" fill="#eadfc6"/><ellipse cx="36" cy="16" rx="3" ry="2" fill="#eadfc6"/>' + cut('M26 26c3 3 7 3 10 0M22 32c-1 10-4 18-8 24M32 34c0 12-2 18-4 24M40 30c2 10 5 18 9 24'),
    centauro: '<path d="M16 22c3-3 10-3 12 0l1 14c10 0 20-2 24 5 5-1 7 4 6 16l-4-9-3 4 3 8-3 11h-5l3-12-6-7c-5 3-11 3-17 1l-2 10 3 8h-5l-5-9 2-11-6-10Z"/>'
      + '<circle cx="21" cy="12" r="7"/><path d="M17 16l-3 9 7-4 5 3-1-8ZM26 8l5 6-4 1Z"/><path d="M4 2l3-1 12 34-3 1ZM3 0l7 4-5 5Z"/><path d="M17 26 7 22l-2 4 12 7Z"/>'
      + eye(18, 11) + cut('M17 26l8 3M19 31h9M29 37c-3 5-2 11 2 13M45 40c-4 4-4 10 1 12M36 42h6M15 17l8 1'),
    serpiente: '<path d="M27 16c10 4 12 12 8 20s1 12 10 14c14 4 16 18 2 20-12 3-34 2-38-6 4-4 9-3 12-1 8 2 22 2 24-2s-7-6-15-7c-9-2-13-9-9-18 2-5 4-8 2-12Z"/>'
      + '<path d="M29 6C20 2 10 6 6 14l9 1-8 6c6 5 16 4 22-2 6-5 6-11 0-13ZM22 6l-2-6 7 5ZM30 7l5-7v10Z"/><path d="M7 18l-7 1 3 2-3 3 8-4Z"/>'
      + eye(18, 10) + cut('M11 15l8 1M31 20l-4 3M36 30l-6 2M32 40l-4 4M36 48l-4 5M46 53l-3 6M55 58l-6 5M30 62l-1 7M42 63v7M18 62l3 7'),
  };
  // Los rivales usan las figuras de héroe, mirando hacia ti.
  const foe = (name, height = 96) =>
    `<svg height="${height}" width="${height * 0.77}" viewBox="0 -6 60 78" fill="#15100c" aria-hidden="true">${FOES[name] || `<g transform="translate(60 0) scale(-1 1)">${FIGURES[name]}</g>`}</svg>`;

  // Banda ilustrada de cada lugar de la ciudad (360 x 74).
  const col = (x) => `<path d="M${x} 12h22v4h-4l-1 50h4v4h-20v-4h4l-1-50h-4Z"/>` + cut(`M${x + 9} 20v42M${x + 13} 20v42`);
  const jar = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M8 0h12v4h-3v5c10 6 9 22-1 33h-4C2 31 1 15 11 9V4H8ZM11 10C2 7 1 18 7 19M17 10c9-3 10 8 4 9"/>${cut('M5 20h18M7 26h14')}</g>`;
  const at = (name, x, y, k = 0.85, flip) => `<g transform="translate(${x} ${y}) scale(${flip ? -k : k} ${k})">${FIGURES[name]}</g>`;
  const sea = (y) => `<path d="M0 ${y}q15-7 30 0${' t30 0'.repeat(11)}" fill="none" stroke="#15100c" stroke-width="2.5"/>`;
  const BANDS = {
    agora: () => '<path d="M30 26l10-16h70l10 16q-11 9-22 0-11 9-23 0-11 9-22 0-12 9-23 0ZM38 26h3v44h-3ZM110 26h3v44h-3ZM36 50h80v5H36Z"/>' + jar(52, 12, 0.9) + jar(82, 12, 0.9) + at('manto', 150, 8) + at('lanza', 270, 8, 0.85, true) + jar(300, 30),
    templos: () => col(40) + col(84) + col(254) + col(298) + '<path d="M28 10 71 0l43 10ZM242 10l43-10 43 10ZM160 70V52h40v18ZM168 52c-8-12 6-14 6-26 10 8 14 14 8 26Z"/>' + at('manto', 108, 8),
    gimnasio: () => at('lanza', 60, 8) + at('arco', 130, 8) + at('lanza', 290, 8, 0.85, true) + '<circle cx="232" cy="36" r="22" fill="none" stroke="#15100c" stroke-width="3"/><circle cx="232" cy="36" r="11" fill="none" stroke="#15100c" stroke-width="3"/><circle cx="232" cy="36" r="3"/><path d="M218 56l-8 14h4l8-12ZM246 56l8 14h-4l-8-12Z"/>',
    puerto: () => '<path d="M110 46h140l-14 18h-108c-10-2-18-14-18-18ZM246 46c12-6 14-20 8-28 16 6 12 26 0 34ZM178 6h4v40h-4ZM182 8c30 4 40 18 40 32h-40ZM178 8c-24 8-34 20-36 32h36Z"/>' + cut('M124 54h104') + '<g>' + [140, 158, 176, 194, 212].map((x) => `<path d="M${x} 60l-10 14h3l10-13Z"/>`).join('') + '</g>' + sea(68) + at('manto', 40, 6),
    taberna: () => '<path d="M120 46h120v6H120ZM128 52h5v18h-5ZM227 52h5v18h-5ZM142 34h14l-3 12h-8ZM202 34h14l-3 12h-8Z"/>' + jar(168, 4) + at('manto', 62, 10) + at('manto', 300, 10, 0.85, true) + jar(20, 26) + jar(322, 30, 0.9),
    taller: () => '<path d="M230 70V30c0-24 60-24 60 0v40ZM246 70V48c0-14 28-14 28 0v22Z" fill-rule="evenodd"/><path d="M254 68c-6-10 6-12 4-22 10 8 12 14 8 22ZM140 46h46l-6 8h-8v10h10v6h-36v-6h10V54h-6ZM160 22l22 10-4 8-22-10ZM170 34l-18 12-3-3 16-14Z"/>' + at('manto', 76, 9) + jar(316, 26),
    casa: () => '<path d="M86 34 180 4l94 30ZM100 34h8v36h-8ZM252 34h8v36h-8ZM160 70V42h34v28ZM126 44h18v12h-18ZM216 44h18v12h-18Z"/>' + cut('M177 46v22M135 44v12M225 44v12M126 26h108') + jar(56, 26) + '<path d="M300 70h30v-8h-30ZM306 62c-6-10 8-12 8-26 10 10 14 18 8 26Z"/>',
    puerta: () => '<path d="M70 70V16h14v8h14v-8h14v8h14v-8h14v54ZM230 70V16h14v8h14v-8h14v8h14v-8h14v54ZM140 70V26h80v44h-14V52c0-24-52-24-52 0v18Z"/>' + cut('M70 40h70M70 54h70M220 40h70M220 54h70M98 24v16M112 40v14M262 24v16') + at('lanza', 26, 8) + at('lanza', 334, 8, 0.85, true),
  };
  const band = (place) => BANDS[place] ? `<svg class="band" viewBox="0 0 360 74" preserveAspectRatio="xMidYMid meet" fill="#15100c" aria-hidden="true">${BANDS[place]()}</svg>` : '';

  // La Acrocorinto, el templo en la cima y el mar.
  const skyline = `<svg class="skyline" viewBox="0 0 360 90" preserveAspectRatio="xMidYMax slice" fill="#15100c" aria-hidden="true">
    <circle cx="296" cy="26" r="13" fill="none" stroke="#15100c" stroke-width="3"/>
    <path d="M0 90V70l40-8 46-30 16-8h44l18 12 38 30 30 6 40-4 46 10 42-6v18Z"/>
    <path d="M104 24h40l-20-11ZM108 12h0M107 24h4v-1h-4ZM109 23h3v-9h-3ZM118 23h3v-12h-3ZM127 23h3v-12h-3ZM136 23h3v-9h-3Z"/>
    <path d="M0 84q15-6 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0" fill="none" stroke="#c0633c" stroke-width="2"/></svg>`;

  root.ART = { itemIcon, icon, emblem, figure, person, hero, chargePath, foe, skyline, band };
})(this);
