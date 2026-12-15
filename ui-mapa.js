// El mapa: Grecia y el Egeo sobre pergamino, con costas, relieve, rutas y ciudades tocables.
(function () {
  const D = DATA;
  // Longitud y latitud a coordenadas del dibujo.
  const P = (lon, lat) => [Math.round((lon - 13) * 79 * 10) / 10, Math.round((41.6 - lat) * 100 * 10) / 10];
  const W = 1320, H = 720;
  // [lon, lat, dx de la etiqueta, dy, ancla]
  const GEO = {
    corinto: [22.93, 37.95, -9, -5, 'end'], argos: [22.66, 37.62, -9, 12, 'end'], micenas: [22.76, 37.76, -9, 3, 'end'], epidauro: [23.12, 37.58, 9, 9],
    atenas: [23.73, 37.98, 9, 8], megara: [23.34, 38.04, -2, -10, 'middle'], tebas: [23.3, 38.33, -9, 2, 'end'], delfos: [22.45, 38.5, -9, 0, 'end'],
    calidon: [21.55, 38.4, -9, -6, 'end'], olimpia: [21.66, 37.64, 9, -6], esparta: [22.43, 37.07, 9, 10], tegea: [22.38, 37.43, -9, 4, 'end'],
    yolco: [22.95, 39.36, 9, 6], larisa: [22.42, 39.64, -9, 2, 'end'], egas: [22.32, 40.48, -9, 4, 'end'], maronea: [25.52, 40.9, 9, -5],
    calcis: [23.62, 38.47, 9, -4], delos: [25.27, 37.4, 9, 4], cnoso: [25.16, 35.3, 0, 20, 'middle'], rodas: [28.0, 36.3, -9, 16, 'end'],
    mitilene: [26.55, 39.1, -9, 14, 'end'], quios: [26.1, 38.37, -9, 4, 'end'], lemnos: [25.25, 39.92, -9, -6, 'end'], itaca: [20.68, 38.37, -9, -6, 'end'],
    troya: [26.24, 39.96, 9, 2], xanto: [29.32, 36.36, -6, -10, 'end'],
    mileto: [27.28, 37.53, 9, 6], efeso: [27.34, 37.94, 9, -2], halicarnaso: [27.42, 37.04, 9, 8],
    tarento: [17.24, 40.47, -9, -6, 'end'], crotona: [17.12, 39.08, 9, 6], siracusa: [15.27, 37.07, 9, 10], agrigento: [13.6, 37.31, 6, 18], cumas: [14.05, 40.85, 6, -10],
  };
  const LAND = [
    // Grecia continental y Peloponeso (sentido de las agujas del reloj desde el Epiro).
    'M19.4,41.6 L19.4,40.4 20.0,39.7 20.7,38.95 21.1,38.35 21.75,38.33 22.0,38.38 22.35,38.37 22.45,38.43 22.65,38.3 22.9,38.15 23.15,38.1 22.95,37.97 22.7,38.03 22.2,38.15 21.75,38.27 21.35,38.15 21.1,37.85 21.65,37.6 21.57,37.15 21.7,36.82 21.95,36.98 22.15,36.95 22.48,36.39 22.6,36.8 22.85,36.75 23.2,36.43 23.05,36.85 22.75,37.45 22.75,37.56 23.15,37.43 23.5,37.5 23.2,37.62 23.0,37.9 23.3,38.0 23.6,37.95 24.03,37.65 24.05,38.0 24.0,38.15 23.6,38.35 23.55,38.45 23.1,38.65 22.65,38.85 23.0,38.9 23.25,39.15 23.35,39.2 22.95,39.3 23.35,39.45 22.6,40.05 22.65,40.5 22.95,40.62 22.9,40.35 23.4,40.0 23.75,39.93 23.45,40.25 23.95,39.95 23.75,40.3 24.38,40.13 23.9,40.45 23.8,40.75 24.4,40.94 25.0,40.95 25.5,40.87 26.05,40.83 26.6,40.55 26.2,40.1 26.7,40.4 27.3,40.7 29.6,40.8 29.6,41.6 Z',
    // Italia y Sicilia
    'M13.0,41.6 L13.0,41.28 13.75,41.22 14.02,40.86 14.45,40.65 14.75,40.66 15.0,40.2 15.65,40.05 15.8,39.6 16.1,39.0 15.85,38.65 15.65,38.25 15.66,37.96 16.05,37.93 16.6,38.45 17.15,38.98 17.12,39.4 16.55,39.7 16.62,40.15 16.85,40.45 17.25,40.5 17.9,40.28 18.35,39.82 18.5,40.15 18.0,40.65 17.0,41.05 16.0,41.45 16.2,41.6 Z',
    'M15.55,38.24 L15.2,37.5 15.28,37.05 15.1,36.68 14.3,37.05 13.6,37.28 13.0,37.55 13.0,38.05 13.35,38.2 14.0,38.04 15.0,38.16 Z',
    // Eubea
    'M22.85,38.85 L23.3,39.02 23.7,38.75 24.15,38.65 24.2,38.3 24.55,38.15 24.5,37.95 24.05,38.2 23.62,38.45 23.3,38.65 Z',
    // Asia Menor
    'M29.6,40.3 L27.9,40.35 26.7,40.25 26.15,39.98 26.1,39.5 26.9,39.55 26.65,39.3 27.0,38.9 26.75,38.7 27.15,38.45 26.3,38.55 26.35,38.2 27.25,37.95 27.2,37.55 27.55,37.35 27.3,37.0 28.2,37.05 27.4,36.68 28.25,36.8 29.1,36.6 29.35,36.2 29.6,36.2 Z',
    // Creta, Rodas, Lesbos, Quíos, Lemnos, Ítaca, Cefalonia, Corfú
    'M23.55,35.55 L24.0,35.62 24.7,35.42 25.1,35.34 25.75,35.33 26.3,35.3 26.15,35.02 25.0,34.93 24.7,35.08 23.6,35.24 Z',
    'M27.7,36.15 L28.22,36.45 28.1,36.1 27.75,35.9 Z', 'M25.85,39.2 L26.35,39.38 26.6,39.05 26.35,39.15 26.1,38.98 Z', 'M25.9,38.6 L26.15,38.55 26.13,38.2 25.9,38.3 Z',
    'M25.05,40.0 L25.45,39.98 25.35,39.8 25.1,39.82 Z', 'M20.62,38.48 L20.78,38.3 20.7,38.28 Z', 'M20.35,38.45 L20.8,38.15 20.45,38.05 Z', 'M19.65,39.8 L19.95,39.78 20.1,39.38 Z',
    // Cícladas, Samos, Cos, Tasos, Samotracia, Citera
    'M24.75,37.98 L25.0,37.7 24.8,37.82 Z', 'M25.15,37.47 L25.4,37.45 25.35,37.35 Z', 'M25.38,37.15 L25.6,37.1 25.45,36.92 Z', 'M24.35,36.75 L24.55,36.7 24.4,36.63 Z', 'M25.35,36.47 L25.48,36.4 25.38,36.33 Z',
    'M26.6,37.8 L27.05,37.72 26.75,37.63 Z', 'M26.95,36.9 L27.35,36.82 27.0,36.7 Z', 'M24.55,40.78 L24.75,40.72 24.65,40.55 24.52,40.65 Z', 'M25.45,40.5 L25.72,40.45 25.55,40.38 Z', 'M22.9,36.38 L23.1,36.28 23.0,36.14 Z',
  ].map((d) => `M${d.slice(1, -2).trim().replace(/L/g, '').split(/\s+/).map((c) => P(...c.split(',').map(Number)).join(',')).join(' L')}Z`);
  const PEAKS = [[15.0, 37.75], [14.4, 41.2], [15.6, 40.5], [16.5, 39.3], [14.2, 37.8], [21.1, 39.7], [21.3, 39.4], [21.55, 39.15], [21.8, 38.85], [22.35, 40.08], [22.7, 39.7], [23.05, 39.4], [22.58, 38.58], [21.95, 37.95], [22.3, 37.9], [22.32, 36.95], [22.0, 37.35], [23.95, 38.55], [24.6, 40.0], [24.9, 41.3], [23.4, 41.3], [28.6, 37.4], [28.0, 39.6], [28.9, 38.6], [24.2, 35.25], [24.95, 35.15], [25.6, 35.12]];
  const RIVERS = [[[21.3, 39.6], [21.45, 39.1], [21.35, 38.75], [21.15, 38.35]], [[22.3, 37.45], [21.95, 37.58], [21.62, 37.62], [21.35, 37.6]], [[21.7, 39.75], [22.1, 39.6], [22.4, 39.68], [22.65, 39.9]], [[22.75, 37.3], [22.45, 37.05], [22.65, 36.8]]];
  const AREAS = [['Macedonia', 22.6, 41.05], ['Tracia', 25.2, 41.25], ['Tesalia', 21.95, 39.45], ['Peloponeso', 22.1, 37.22], ['Jonia', 28.4, 38.25], ['Caria', 28.3, 37.3], ['Magna Grecia', 16.0, 40.8], ['Sicilia', 14.3, 37.55], ['Mar Jónico', 18.6, 37.4], ['Mar Egeo', 25.1, 38.75], ['Creta', 24.8, 34.85]];
  const SOON = [];
  // Mares (en cursiva, entre las olas) y monstruos marinos de figura negra.
  const SEAS = [['Mar de Creta', 25.4, 34.6], ['Mar Tirreno', 13.9, 40.1], ['Mar de Libia', 21.0, 34.65]];
  const MONSTERS = [
    [19.1, 37.05, '<path d="M0 22q8-14 16 0t16 0 14-8" fill="none" stroke="#15100c" stroke-width="5" stroke-linecap="round"/><path d="M45 14l9-7 2 6-5 4ZM12 14l3-6 3 6ZM24 14l3-6 3 6Z"/><circle cx="51" cy="11" r="1.200" fill="#c0633c"/>'],
    [27.1, 35.15, '<path d="M0 20c10-16 34-16 44-2l9-9v16l-9-5c-10 12-34 10-44 0Z"/><path d="M20 6c-3-5 3-7 2-12M24 6c0-5 6-6 5-11" fill="none" stroke="#15100c" stroke-width="2"/><circle cx="38" cy="16" r="1.500" fill="#c0633c"/>'],
    [25.5, 38.95, '<path d="M0 8c0-6 5-9 10-8l5-4 2 4c4 1 6 4 5 8l-6 3c0 6-3 12-7 16-3-8-4-12-9-11Z"/><path d="M10 28c-8 4-6 10 2 8 8-2 8 4 14 2-4 0-4-6-10-6Z"/><circle cx="14" cy="4" r="1.200" fill="#c0633c"/>'],
  ];
  // Tamaño de cada ciudad: m = muralla (capital), t = templo (santuario), p = puerto; el resto, pueblo.
  const TIER = { atenas: 'm', corinto: 'm', esparta: 'm', tebas: 'm', troya: 'm', cnoso: 'm', rodas: 'm', siracusa: 'm', mileto: 'm', efeso: 'm', argos: 'm', micenas: 'm',
    delfos: 't', olimpia: 't', delos: 't', epidauro: 't', tegea: 't', megara: 'p', calcis: 'p', maronea: 'p', yolco: 'p', halicarnaso: 'p', mitilene: 'p', quios: 'p', cumas: 'p', tarento: 'p', crotona: 'p', lemnos: 'p', agrigento: 't' };
  const GLYPH = {
    m: '<path fill-rule="evenodd" d="M-8 7V-4h3v2h3v-2h4v2h3v-2h3V7Zm6 0V3a2 2 0 0 1 4 0v4Z"/>',
    t: '<path d="M-8-2 0-8l8 6ZM-7-1h14v2H-7ZM-6 2h2v5h-2ZM-1 2h2v5h-2ZM4 2h2v5H4ZM-8 7h16v1.500H-8Z"/>',
    p: '<path d="M-8 1h16l-3 6H-5ZM-1 1V-8h2v9ZM1.500-7c5 1 6 4 5 7H1.500Z"/>',
    n: '<circle r="5"/>',
  };

  const at = (id) => (GEO[id] ? P(GEO[id][0], GEO[id][1]) : null);
  // Curva de una ruta: las marítimas se arquean más.
  const curve = (a, b, sea) => {
    const bend = sea ? 0.18 : 0.06;
    const c = [(a[0] + b[0]) / 2 - (b[1] - a[1]) * bend, (a[1] + b[1]) / 2 + (b[0] - a[0]) * bend];
    return `M${a} Q${c.map(Math.round)} ${b}`;
  };

  function base(z) {
    const s = (n) => Math.round((n / z) * 10) / 10;
    const speck = Array.from({ length: 230 }, (_, i) => `<circle cx="${(i * 137.5) % W}" cy="${(i * 71.3 + (i % 7) * 29) % H}" r="${(i % 3) * 0.5 + 0.6}"/>`).join('');
    const waves = Array.from({ length: 152 }, (_, i) => `M${(i % 19) * 70 + (Math.floor(i / 19) % 2) * 35},${Math.floor(i / 19) * 92 + 40}q6,-6 12,0t12,0`).join('');
    return `<defs><radialGradient id="perg" cx="50%" cy="45%" r="75%"><stop offset="0" stop-color="#e3cfa4"/><stop offset="0.7" stop-color="#d3b47f"/><stop offset="1" stop-color="#a98752"/></radialGradient></defs>
      <rect width="${W}" height="${H}" fill="url(#perg)"/>
      <g fill="#7a5a2c" opacity="0.14"><ellipse cx="180" cy="150" rx="120" ry="60"/><ellipse cx="1040" cy="90" rx="150" ry="50"/><ellipse cx="700" cy="600" rx="170" ry="70"/><ellipse cx="1200" cy="380" rx="90" ry="70"/><ellipse cx="90" cy="560" rx="110" ry="50"/></g>
      <g fill="none" stroke="#6b4a22" stroke-width="0.8" opacity="0.16">${Array.from({ length: 46 }, (_, i) => `<path d="M${(i * 211) % W},${(i * 97) % H}q18,-9 40,2t36,-4"/>`).join('')}</g>
      <path class="olas" d="${waves}" fill="none" stroke="#5d6f68" stroke-width="1.4" opacity="0.55"/>
      <path d="${LAND.join('')}" fill="#c0633c" stroke="#15100c" stroke-width="${s(2)}" stroke-linejoin="round"/>
      <g fill="#15100c" opacity="0.10">${speck}</g>
      <g fill="#2f4a52" font-family="serif" font-style="italic" letter-spacing="${s(3)}" opacity="0.7" font-size="${s(17)}" text-anchor="middle">${SEAS.map(([n, lo, la]) => { const [x, y] = P(lo, la); return `<text x="${x}" y="${y}">${n}</text>`; }).join('')}</g>
      <g fill="#15100c" opacity="0.78">${MONSTERS.map(([lo, la, d]) => { const [x, y] = P(lo, la); return `<g transform="translate(${x} ${y})">${d}</g>`; }).join('')}</g>
      <g fill="#15100c">${PEAKS.map(([lo, la]) => { const [x, y] = P(lo, la); return `<path d="M${x - 9},${y + 5}l9,-13 9,13h-4l-5,-7 -5,7Z"/>`; }).join('')}</g>
      <g fill="none" stroke="#3f5e66" stroke-width="${s(2)}" stroke-linecap="round">${RIVERS.map((r) => `<path d="M${r.map(([a, b]) => P(a, b)).join(' L')}"/>`).join('')}</g>
      <g font-family="serif" font-style="italic" fill="#3b2a1a" opacity="0.75" font-size="${s(16)}" text-anchor="middle">${AREAS.map(([n, lo, la]) => { const [x, y] = P(lo, la); return `<text x="${x}" y="${y}">${n}</text>`; }).join('')}</g>
      <g fill="#3b2a1a" opacity="0.5" font-family="serif" font-size="${s(12)}">${SOON.map(([n, lo, la]) => { const [x, y] = P(lo, la); return `<circle cx="${x}" cy="${y}" r="${s(3)}"/><text x="${x + 6}" y="${y + 4}">${n}</text>`; }).join('')}</g>
      <text x="1242" y="578" text-anchor="middle" font-family="serif" font-weight="700" font-size="20" fill="#15100c">N</text><g transform="translate(1242 640)" fill="none" stroke="#15100c" stroke-width="2"><circle r="34"/><circle r="26" stroke-dasharray="3 4"/><path d="M0-46L8-8 46 0 8 8 0 46-8 8-46 0-8-8Z" fill="#15100c"/><circle r="4" fill="#d6a84e"/><text y="-52" text-anchor="middle" fill="#15100c" stroke="none" font-family="serif" font-size="16">N</text></g>`;
  }

  // Zoom 1: el mundo entero. Zoom 2.6: la región, con todos los nombres.
  function svg(save, zoom, picked) {
    const z = Math.max(0.5, Math.min(3, zoom * 0.73));
    const visited = STORY.seen(save);
    const s = (n) => Math.round((n / z) * 10) / 10;
    const here = save.currentCityId;
    const known = zoom < 1 ? ['corinto', 'rodas', 'siracusa', 'cumas', 'troya'] : ['corinto', 'esparta', 'larisa', 'rodas', 'maronea', 'troya', 'mitilene', 'tarento', 'siracusa', 'cumas', 'efeso'];
    const near = picked && D.cities[picked] && picked !== here ? WORLD.path(save, picked) : null;
    const lines = Object.values(D.routes).map((r) => {
      const [a, b] = r.ends.map(at);
      if (!a || !b) return '';
      const mine = r.ends.includes(here);
      const onPath = near?.legs.some((id) => D.routes[id] === r);
      return `<path ${mine || onPath ? 'class="ruta-viva"' : ''} d="${curve(a, b, r.sea)}" fill="none" stroke="${onPath ? '#8a2b12' : r.sea ? '#24444d' : '#15100c'}" stroke-width="${s(onPath ? 4 : mine ? 3.2 : 1.6)}" stroke-dasharray="${r.sea ? `${s(2)} ${s(6)}` : `${s(8)} ${s(5)}`}" stroke-linecap="round" opacity="${mine || onPath ? 1 : 0.55}"/>`;
    }).join('');
    const towns = Object.keys(GEO).filter((id) => D.cities[id]).map((id) => {
      const [x, y] = at(id), [, , dx, dy, anchor] = GEO[id];
      const label = zoom >= 2 || known.includes(id) || (zoom >= 1 && ['m', 't'].includes(TIER[id])) || id === here || id === picked;
      return `<g data-act="ciudadmapa" data-v="${id}" role="button" aria-label="${D.cities[id].name}"><circle cx="${x}" cy="${y}" r="${s(17)}" fill="transparent"/>
        ${id === picked ? `<circle cx="${x}" cy="${y}" r="${s(12)}" fill="none" stroke="#15100c" stroke-width="${s(2.5)}"/>` : ''}
        <g transform="translate(${x} ${y}) scale(${s(id === here ? 1.45 : 1.15)})" fill="${id === here ? '#d6a84e' : visited.has(id) ? '#15100c' : '#eadfc6'}" stroke="#15100c" stroke-width="1.400" stroke-linejoin="round">${GLYPH[TIER[id] || 'n']}</g>
        ${id === here ? `<circle class="aqui" cx="${x}" cy="${y}" r="${s(12)}" fill="none" stroke="#8a2b12" stroke-width="${s(3)}"/>` : ''}
        ${label ? `<text x="${x + s(dx)}" y="${y + s(dy)}" text-anchor="${anchor || 'start'}" font-family="serif" font-weight="700" font-size="${s(14)}" fill="#15100c" stroke="#eadfc6" stroke-width="${s(3)}" paint-order="stroke">${D.cities[id].name}</text>` : ''}</g>`;
    }).join('');
    return `<svg viewBox="0 0 ${W} ${H}" width="${Math.round((zoom * W) / 8)}%" role="img" aria-label="Mapa del mundo griego">${base(z)}${lines}${towns}</svg>`;
  }

  // El trayecto recién hecho, con la nave o el caminante avanzando.
  function trip(from, to, sea, attacked) {
    const a = at(from), b = at(to);
    if (!a || !b) return '';
    const w = Math.max(240, Math.abs(a[0] - b[0]) * 1.5, Math.abs(a[1] - b[1]) * 2.2), h = w * 0.62;
    const x = (a[0] + b[0]) / 2 - w / 2, y = (a[1] + b[1]) / 2 - h / 2;
    const k = w / 360;
    const d = curve(a, b, sea);
    const still = document.documentElement.classList.contains('quieto') || matchMedia('(prefers-reduced-motion: reduce)').matches;
    const token = sea ? '<path d="M-10 2h20l-4 6h-12ZM-1 2v-14h2v14ZM1-11c8 2 9 7 8 11H1Z"/>' : '<circle cy="-11" r="3.5"/><path d="M-4-7h7l2 9 4 7h-4l-4-6-4 6h-4l4-9Z"/><path d="M7-14h1.500v24H7Z"/>';
    return `<svg class="viaje" viewBox="${x} ${y} ${w} ${h}" width="100%" role="img" aria-label="De ${D.cities[from].name} a ${D.cities[to].name}">${base(1 / k)}
      <path d="${d}" fill="none" stroke="#15100c" stroke-width="${3 * k}" stroke-dasharray="${8 * k} ${5 * k}"/>
      ${[[a, from], [b, to]].map(([p, id]) => `<circle cx="${p[0]}" cy="${p[1]}" r="${6 * k}" fill="#15100c"/><text x="${p[0]}" y="${p[1] - 11 * k}" text-anchor="middle" font-family="serif" font-weight="700" font-size="${16 * k}" fill="#15100c" stroke="#eadfc6" stroke-width="${3 * k}" paint-order="stroke">${D.cities[id].name}</text>`).join('')}
      ${attacked ? `<g transform="translate(${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2}) scale(${k * 1.4})" stroke="#15100c" stroke-width="3"><path d="M-9-9 9 9M9-9-9 9"/></g>` : ''}
      <g fill="#15100c" stroke="#eadfc6" stroke-width="0.8" ${still ? `transform="translate(${b}) scale(${k * 1.8})"` : ''}><g ${still ? '' : `transform="scale(${k * 1.8})"`}>${token}</g>${still ? '' : `<animateMotion dur="2.8s" fill="freeze" path="${d}"/>`}</g></svg>`;
  }

  window.MAPA = { svg, trip, at, width: W };
})();
