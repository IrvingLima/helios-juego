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
    lanza: 'M12 9v13M12 2l3 4-3 4-3-4Z',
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
  };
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

  // Siluetas de figura negra, pensadas para ir sobre barro cocido.
  const BODY = '<circle cx="30" cy="14" r="6"/><path d="M30 7c7-4 12 1 9 9l-3-5ZM26 21h9l4 20-5 3 7 24h-6l-9-22-8 22h-6l8-26-4-4Z"/>';
  const FIGURES = {
    lanza: BODY + '<path d="M48 4h2v66h-2ZM49 0l4 9h-8Z"/><circle cx="21" cy="33" r="11"/>',
    arco: BODY + '<path d="M46 10c14 14 14 34 0 48l-1-2c11-13 11-31 0-44ZM45 10h1v48h-1ZM22 33h32v2H22Z"/>',
    manto: BODY + '<path d="M25 22c-10 8-12 26-13 40h16l6-32ZM46 16h2v54h-2Z"/>',
  };
  const figure = (name, height = 96) =>
    `<svg height="${height}" width="${height * 0.833}" viewBox="0 0 60 72" fill="#15100c" aria-hidden="true">${FIGURES[name]}</svg>`;

  // Enemigos, mirando hacia la izquierda (hacia tu héroe).
  const FOES = {
    hombre: '<circle cx="30" cy="14" r="6"/><path d="M25 21h10l5 22-5 2 6 25h-6l-7-22-7 22h-6l8-28-9 8-3-3 10-12ZM4 24l3-2 14 18-3 2Z"/>',
    lobo: '<path d="M3 34l12-6 3-10 5 8 20 3c6 0 10-4 14-12 2 10-2 16-7 19l3 8-4 20h-5l1-18-16-1-5 8 1 11h-5l-2-13-6-12-9-1Z"/>',
    jabali: '<path d="M4 44c0-12 10-22 24-22l5-7 3 7c14 1 22 10 22 22l-6 8 2 16h-6l-4-13-18 1-3 12h-6l1-14-8-5-7 1Z"/><path d="M7 45c-6 2-6-6-2-9 0 4 2 5 5 5Z"/>',
    cangrejo: '<path d="M14 48c0-20 32-20 32 0l-6 6H20ZM14 44 4 34c-4-6 0-12 6-12l-3 7 6 3 4-7c4 5 3 11-2 13l5 6ZM46 44l10-10c4-6 0-12-6-12l3 7-6 3-4-7c-4 5-3 11 2 13l-5 6ZM18 52 6 64l4 2 12-11ZM42 52l12 12-4 2-12-11ZM26 54l-4 14h4l5-13ZM34 54l4 14h-4l-5-13Z"/>',
    satiro: '<circle cx="30" cy="18" r="6"/><path d="M26 14c-6-1-7-7-4-10 0 5 3 6 6 7ZM34 14c6-1 7-7 4-10 0 5-3 6-6 7ZM25 25h10l4 20 6 9-7 8 4 8h-7l-3-9 5-7-7-6-7 8 6 6-6 8h-6l5-9-6-7 8-12-10 4-2-4 11-8Z"/>',
    sombra: '<path d="M30 6c10 0 14 8 12 16l8 30 6 16-9-5-5 8-6-9-7 9-5-9-10 6 6-20 3-26c-3-9 0-16 7-16Z"/><circle cx="25" cy="16" r="2" fill="#c0633c"/><circle cx="34" cy="16" r="2" fill="#c0633c"/>',
    centauro: '<circle cx="20" cy="10" r="6"/><path d="M16 17h9l5 17 16 1c8 0 9 8 11 20l-4 1-3-10-3 6 5 18h-5l-7-16-12 1-3 15h-5l1-19-7-11-1-12-9 5-2-4 11-9ZM2 12l3-1 9 26-3 1Z"/>',
    serpiente: '<circle cx="26" cy="12" r="6"/><path d="M29 6c12-2 14 10 8 20l-4-8ZM22 19h10l2 20c14 4 22 14 16 22-7 10-30 10-40 4l4-4c10 4 26 3 28-3 1-4-4-8-14-9l-8-10 1-10-12 4-1-4 12-8Z"/>',
  };
  // Los rivales usan las figuras de héroe, mirando hacia ti.
  const foe = (name, height = 96) =>
    `<svg height="${height}" width="${height * 0.833}" viewBox="0 0 60 72" fill="#15100c" aria-hidden="true">${FOES[name] || `<g transform="translate(60 0) scale(-1 1)">${FIGURES[name]}</g>`}</svg>`;

  // La Acrocorinto, el templo en la cima y el mar.
  const skyline = `<svg class="skyline" viewBox="0 0 360 90" preserveAspectRatio="xMidYMax slice" fill="#15100c" aria-hidden="true">
    <circle cx="296" cy="26" r="13" fill="none" stroke="#15100c" stroke-width="3"/>
    <path d="M0 90V70l40-8 46-30 16-8h44l18 12 38 30 30 6 40-4 46 10 42-6v18Z"/>
    <path d="M104 24h40l-20-11ZM108 12h0M107 24h4v-1h-4ZM109 23h3v-9h-3ZM118 23h3v-12h-3ZM127 23h3v-12h-3ZM136 23h3v-9h-3Z"/>
    <path d="M0 84q15-6 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0" fill="none" stroke="#c0633c" stroke-width="2"/></svg>`;

  root.ART = { icon, emblem, figure, foe, skyline };
})(this);
