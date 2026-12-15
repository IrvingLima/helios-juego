// Bloque 3: casa, altares de los dioses y fiesta como escenas de figura negra (360 x 90).
(function () {
  const A = ART, D = DATA, F = FIG;
  const cut = (d, w = 0.9) => `<path d="${d}" fill="none" stroke="#c0633c" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const line = (d, w = 2.5) => `<path d="${d}" fill="none" stroke="#15100c" stroke-width="${w}" stroke-linecap="round"/>`;
  const p = (d) => `<path d="${d}"/>`;
  const fig = (spec, x, y, k = 0.8, flip) => `<g transform="translate(${x} ${y}) scale(${flip ? -k : k} ${k})">${F.human(F.SPECS[spec])}</g>`;
  const frame = (inner, h = 90) => `<svg class="band" viewBox="0 0 360 ${h}" fill="#15100c" aria-hidden="true">${inner}</svg>`;
  const smoke = (x, y, n = 3) => line(`M${x} ${y}` + 'c-7-6 7-10 0-16'.repeat(n).replace(/c-7-6 7-10 0-16/g, 'c-7-5 7-9 0-14'), 2);
  const flame = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${p('M0 0c-8-7 0-10-2-18 9 5 12 12 5 18Z')}${cut('M0-4c-2-3 0-5 0-8', 0.7)}</g>`;
  const CHTHONIC = ['hades'];

  // Casa: cama, fogón, perro, montura y compañía a la vista.
  const dog = (x, y) => `<g transform="translate(${x} ${y - 16}) scale(1.5)">${p('M0 14c0-5 4-8 9-7l5-5 2 4h5c5 0 8 4 8 9l-1 10h-3l-1-7H9l-1 7H5l1-9c-3 0-6-1-6-2Z')}${p('M26 10c4-2 8 0 9 4-4 0-7-1-9-4Z')}${cut('M12 12l4 1', 0.7)}</g>`;
  const horseHead = (x, y) => `<g transform="translate(${x} ${y})">${p('M0 60V30c0-10 6-16 14-18l-2-8 7 4c10 2 18 10 20 22l-8 4-6-3c-2 6-2 14 0 20v9Z')}${cut('M16 14l4 8M8 40c4 2 8 2 12 0', 0.8)}</g>`;
  A.homeScene = ({ pet, mount, party = 0 }) => frame(
    p('M12 70h104v6h-8v8h-6v-8H26v8h-6v-8h-8Z') + p('M16 58c10-6 20-6 36-2v14H16Z') + p('M56 54c8-6 20-8 56-4v20H56Z') + cut('M60 58c14-3 30-3 48 0M20 62c10-3 20-3 28 0')
    + p('M138 76h60v4h-60ZM144 70h48l-4 6h-40Z') + flame(168, 68, 1.2) + flame(182, 68, 0.9) + p('M200 64h18l-2 12h-14Z') + cut('M204 64c0-6 6-6 6 0')
    + (pet ? dog(232, 62) : '') + (mount ? horseHead(300, 20) : '') + (party >= 1 ? fig('arco', 128, 14, 0.8) : '') + (party >= 2 ? fig('lanza', 196, 14, 0.8, true) : ''));

  // Altar de cada dios: su silueta, el ara y la ofrenda (humo a los olímpicos; hoyo y sangre a los ctónicos).
  A.altar = (id, h = 80) => {
    const body = F.human(F.SPECS['dios_' + id] || F.SPECS.manto);
    const chthonic = CHTHONIC.includes(id);
    const ara = chthonic
      ? '<ellipse cx="76" cy="73" rx="17" ry="5"/>' + cut('M64 73c6 3 18 3 24 0M70 71l2-2M80 71l2-2', 0.8)
      : p('M58 60h36v5h-4v13H62V65h-4Z') + cut('M64 70h24M64 75h24', 0.8) + smoke(76, 56, 2) + flame(76, 60, 0.7);
    return `<svg class="altar" height="${h}" width="${h * 1.07}" viewBox="0 -6 96 90" fill="#15100c" aria-hidden="true"><g>${body}</g>${ara}</svg>`;
  };

  // Fiesta: guirnaldas, procesión y el dios de la ciudad en su altar.
  A.festival = (god) => frame(
    line('M0 8q22 16 45 0t45 0 45 0 45 0 45 0 45 0 45 0 45 0', 2) + [22, 67, 112, 157, 202, 247, 292, 337].map((x) => `<circle cx="${x}" cy="14" r="3.200"/>`).join('')
    + fig('lanza', 14, 24, 0.85) + fig('sacerdotisa', 64, 24, 0.85) + fig('arco', 114, 24, 0.85) + fig('poeta', 164, 24, 0.85)
    + `<g transform="translate(240 14) scale(.95)">${F.human(F.SPECS['dios_' + god] || F.SPECS.manto)}</g>`
    + p('M300 62h36v5h-4v16h-28V67h-4Z') + (CHTHONIC.includes(god) ? '' : smoke(318, 58, 2) + flame(318, 62, 0.8)) + cut('M306 72h24M306 77h24', 0.8));

  const baseCasa = UI.screens.casa;
  UI.screens.casa = () => {
    const s = UI.save;
    const mounted = s.myth && s.myth.mount;
    const party = Object.values(s.party || {}).filter((m) => m && m.active).length;
    return baseCasa().replace('<h1>Casa</h1>', `<h1>Casa</h1><div class="pottery place">${A.homeScene({ pet: s.pet, mount: mounted, party })}</div>`);
  };
})();
