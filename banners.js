// Banner propio de cada ciudad, en figura negra. Se ve la franja de abajo (y 26 a 90).
(function () {
  const cut = (d) => `<path d="${d}" fill="none" stroke="#c0633c" stroke-width="1.2" stroke-linecap="round"/>`;
  const p = (d) => `<path d="${d}"/>`;
  const line = (d, w = 2.5) => `<path d="${d}" fill="none" stroke="#15100c" stroke-width="${w}" stroke-linecap="round"/>`;
  const sea = (y = 84) => line(`M0 ${y}q15-6 30 0${' t30 0'.repeat(11)}`, 2);
  const land = (d = 'M0 90V80q90-10 180-2t180-4v16Z') => p(d);
  const temple = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${p('M0 12 30 0l30 12ZM4 13h52v4H4ZM0 40h60v5H0Z')}${[8, 18, 28, 38, 48].map((c) => p(`M${c} 17h5v23h-5Z`)).join('')}</g>`;
  const ship = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${p('M0 24h62l-8 10H10C4 32 0 28 0 24ZM58 24c8-4 9-12 5-18 9 4 9 17 0 22ZM29 0h3v24h-3ZM33 2c18 2 22 8 22 18H33Z')}${cut('M8 28h46')}</g>`;
  const mount = (x, w, h) => p(`M${x} 90l${w / 2}-${h} ${w / 2} ${h}Z`);
  const wall = (x, w, y) => p(`M${x} 90V${y}${`h8v-7h8v7`.repeat(Math.floor(w / 16))}h${w % 16}V90Z`) + cut(`M${x + 4} ${y + 10}h${w - 8}M${x + 4} ${y + 20}h${w - 8}`);
  const tree = (x, y) => p(`M${x - 2} ${y}h4v${88 - y}h-4ZM${x} ${y - 20}l11 22h-22Z`);
  const olive = (x) => p(`M${x - 2} 62h4v22h-4Z`) + `<ellipse cx="${x}" cy="56" rx="15" ry="11"/>` + cut(`M${x - 8} 56h16M${x} 50v12`);
  const vine = (x) => line(`M${x} 86V52M${x - 16} 54h32`) + [-12, 0, 12].map((d) => `<circle cx="${x + d}" cy="60" r="3.5"/><circle cx="${x + d - 3}" cy="66" r="3"/><circle cx="${x + d + 3}" cy="66" r="3"/>`).join('');
  const sun = (x, y) => `<circle cx="${x}" cy="${y}" r="10" fill="none" stroke="#15100c" stroke-width="3"/>`;
  const boar = (x, y) => p(`M${x} ${y}c6-14 26-16 38-8l12 2 6 8-12 2-3 12h-5l1-10-18 1-3 9h-5l2-12-7 2-6 10h-4l4-14Z`) + cut(`M${x + 40} ${y - 3}l4 2M${x + 8} ${y - 6}l20-4`);
  const horse = (x, y) => p(`M${x} ${y + 6}c4-10 16-8 26-6l10-12 6 1-2 5 8 8-5 3-7-5-5 12 2 20h-4l-5-16-14 1-4 15h-4l1-17-7 9-4-2Z`);
  const lyre = (x, y) => line(`M${x} ${y}c-8 16-2 30 12 30s20-14 12-30M${x - 3} ${y + 6}h30M${x + 6} ${y + 6}v22M${x + 12} ${y + 6}v24M${x + 18} ${y + 6}v22`);
  const jar = (x, y) => p(`M${x + 6} ${y}h12v4h-3v5c10 6 9 20-1 30h-4c-12-10-13-24-1-30v-5h-3Z`) + cut(`M${x + 3} ${y + 18}h18`);

  const SCENES = {
    calidon: () => land() + tree(30, 56) + tree(52, 64) + tree(320, 52) + tree(342, 66) + boar(150, 66) + mount(70, 90, 40),
    tegea: () => land() + mount(-20, 150, 56) + mount(230, 160, 50) + temple(150, 38) + tree(128, 62) + tree(230, 62),
    yolco: () => sea() + mount(230, 150, 60) + ship(70, 44, 1.2) + sun(190, 40),
    larisa: () => land() + horse(70, 52) + horse(150, 56) + mount(250, 130, 44) + sun(40, 42),
    egas: () => land() + mount(10, 130, 54) + temple(160, 36, 1.1) + vine(280) + vine(325),
    maronea: () => sea() + p('M0 84V60q60-16 130 8v16Z') + vine(40) + vine(84) + ship(240, 48),
    calcis: () => sea(78) + sea(86) + wall(0, 100, 58) + wall(260, 100, 58) + line('M96 62q84-26 168 0', 5) + ship(148, 52, 0.8),
    delos: () => sea() + p('M40 84q140-30 280 0Z') + temple(150, 34, 1.1) + sun(70, 40) + olive(266),
    cnoso: () => land() + p('M60 82V46h240v36h-6V52H66v30Z') + line('M80 82V60h200v22M96 82V68h168v14M112 82v-7h136v7', 3) + p('M150 44c-2-12 6-10 8-4h44c2-6 10-8 8 4-8 6-16 0-30 0s-22 6-30 0Z'),
    rodas: () => sea() + wall(30, 60, 70) + wall(270, 60, 70) + p('M180 30a7 7 0 1 1 0 14 7 7 0 0 1 0-14ZM170 46h20l-2 16 12 24h-9l-11-18-11 18h-9l12-24ZM190 48l20-18 3 4-18 19Z') + p('M208 24l5 6 3-8Z') + ship(100, 54, 0.8),
    mitilene: () => sea() + p('M0 84V66q50-12 100 6v12Z') + temple(20, 30, 0.9) + lyre(172, 38) + olive(270) + olive(316),
    quios: () => sea() + p('M20 84q100-34 210 0Z') + olive(80) + olive(160) + jar(250, 44) + jar(282, 44) + jar(314, 44),
    lemnos: () => sea() + p('M70 90 140 40h30l70 50Z') + p('M146 40c-10-8 2-12-2-18 10 4 8 8 12 8s0-10 8-12c-2 10 8 12 0 22Z') + cut('M155 40l-6 18M162 40l10 22') + ship(268, 50, 0.9),
    itaca: () => sea() + p('M0 84V70q60-34 130-24 60 8 90 38Z') + p('M58 54V36h36v18ZM52 37l24-13 24 13Z') + cut('M72 54V42h10v12') + olive(160) + ship(260, 48),
    troya: () => land() + wall(20, 110, 50) + wall(230, 110, 50) + p('M130 90V36h24v54ZM206 90V36h24v54ZM126 36h32v-8h-32ZM202 36h32v-8h-32Z') + p('M158 90V58c0-20 44-20 44 0v32h-8V60c0-10-28-10-28 0v30Z'),
    xanto: () => land() + mount(-10, 120, 42) + p('M150 82V44h40v38ZM144 44h52v-8h-52ZM156 36v-6h28v6Z') + cut('M160 54h20M160 66h20') + p('M270 82c-12-12 6-16 2-30 12 8 8 14 14 16 4-6 2-10 6-14 8 14 8 24-4 28Z') + tree(320, 58),
    olimpia: () => land() + temple(146, 36, 1.2) + olive(50) + olive(96) + olive(300),
    epidauro: () => land() + [0, 1, 2, 3].map((i) => line(`M${90 + i * 16} ${50 + i * 9}q${90 - i * 16} ${22 - i * 4} ${180 - i * 32} 0`, 4)).join('') + tree(40, 58) + tree(320, 58),
    micenas: () => land() + wall(0, 120, 56) + wall(240, 120, 56) + p('M126 90V46h108v44h-30V60h-48v30ZM152 46l28-24 28 24Z') + cut('M168 44l8-10M192 44l-8-10M180 26v18'),
    atenas: () => land() + p('M70 90l30-34h160l30 34Z') + temple(132, 20, 1.6) + olive(40) + olive(322),
    esparta: () => land() + mount(-20, 140, 58) + mount(80, 160, 46) + mount(240, 140, 60) + line('M190 82V40M214 82V44', 3) + p('M184 42l6-12 6 12ZM208 46l6-12 6 12Z') + `<circle cx="202" cy="68" r="12"/>` + cut('M196 74l6-12 6 12'),
    argos: () => land() + mount(-10, 120, 48) + temple(130, 42) + horse(246, 52),
    megara: () => sea() + wall(20, 130, 58) + ship(190, 48) + ship(280, 56, 0.7),
    delfos: () => land() + mount(-30, 200, 62) + mount(190, 200, 58) + temple(146, 40) + p('M262 82l8-24h6l8 24h-4l-7-19-7 19ZM262 56h22v5h-22Z'),
    tebas: () => land() + wall(30, 300, 58) + p('M164 90V70c0-14 32-14 32 0v20h-5V71c0-7-22-7-22 0v19Z') + p('M84 58V38h24v20ZM252 58V38h24v20Z'),
  };

  Object.assign(SCENES, {
    mileto: () => sea() + wall(20, 90, 64) + temple(140, 38) + ship(240, 46) + sun(60, 38),
    efeso: () => land() + [120, 142, 164, 186, 208, 230].map((x, i) => p(`M${x} 82V${40 + (i % 3) * 8}h10v${42 - (i % 3) * 8}Z`)).join('') + p('M116 34h80v7h-80Z') + tree(50, 56) + tree(300, 58) + boar(262, 68),
    halicarnaso: () => sea() + p('M110 82V66h140v16ZM124 66V44h112v22ZM118 44l62-20 62 20Z') + cut('M140 48v16M156 48v16M172 48v16M188 48v16M204 48v16M220 48v16') + ship(276, 52, 0.8) + ship(20, 54, 0.8),
    tarento: () => sea() + p('M0 84V68q60-14 120 6v10Z') + olive(36) + olive(78) + p('M180 50c16-20 46-14 50 4l14-8-4 16 6 12-16-8c-14 14-40 10-50-6l-14-2Z') + ship(280, 50, 0.8),
    crotona: () => sea() + p('M40 84q80-34 160 0Z') + p('M110 66V28h14v38ZM104 28h26v-6h-26Z') + cut('M117 32v30') + at_(230) + at_(280),
    siracusa: () => sea() + wall(0, 90, 60) + temple(110, 40) + p('M210 90l60-52h24l56 52Z') + p('M274 38c-10-8 4-10-2-18 14 6 20 0 24-6 0 10 10 16-6 24Z'),
    agrigento: () => land() + temple(30, 46, 0.8) + temple(150, 36, 1.1) + temple(270, 48, 0.75) + olive(118) + olive(240),
    cumas: () => sea() + p('M0 84V50l40-14 50 16 30-24 40 20 20 36Z') + p('M60 84V66c0-16 30-16 30 0v18Z') + cut('M66 84V68c0-9 18-9 18 0v16') + p('M200 84q60-10 140 0Z') + lyre(250, 40) + sun(320, 34),
  });
  // Las nueve que faltaban, y Corinto con su Acrocorinto, su templo, sus dos puertos y Pegaso.
  const palm = (x) => line(`M${x} 84q6-24 0-44`, 3) + p(`M${x} 40c-10-2-18 4-22 10 8-2 14-4 22-4ZM${x} 40c10-2 18 4 22 10-8-2-14-4-22-4ZM${x} 40c-6-8-6-16 0-20 6 4 6 12 0 20Z`);
  const pyramid = (x, w, h) => p(`M${x} 84l${w / 2}-${h} ${w / 2} ${h}Z`) + cut(`M${x + w / 2} ${84 - h}v${h}`);
  const apple = (x, y) => `<circle cx="${x}" cy="${y}" r="3.500"/>`;
  Object.assign(SCENES, {
    corinto: () => sea(86) + mount(-30, 220, 68) + temple(58, 8, 0.65) + wall(236, 70, 62) + ship(290, 52, 0.7) + horse(176, 50) + p('M214 56c8-16 20-18 28-14-8 2-12 6-14 14Z') + cut('M60 30h28'),
    eea: () => sea() + p('M20 84q150-52 320 0Z') + p('M148 54V34h56v20ZM142 35l34-16 34 16Z') + cut('M156 54V40h10v14') + boar(224, 62) + boar(264, 66) + tree(70, 56) + tree(98, 62) + ship(310, 54, 0.6),
    ogigia: () => sea() + p('M30 84q150-58 300 0Z') + cut('M150 84V62c0-20 50-20 50 0v22M158 84V64c0-14 34-14 34 0v20') + vine(86) + vine(272) + sun(310, 30) + line('M120 70q10-8 20 0', 2),
    aia: () => land() + tree(180, 30) + p('M168 40c-10 4-10 14 0 18 10-4 10-14 0-18Z') + cut('M163 46v8M168 44v12M173 46v8') + line('M196 84c26-6 24-20 0-24s-22-16 2-20', 4) + p('M200 36c8-6 18-4 20 2l-4 4-10-1Z') + wall(260, 90, 62) + mount(10, 110, 40),
    menfis: () => land('M0 90V78q180-8 360 0v12Z') + pyramid(20, 90, 52) + pyramid(110, 70, 40) + p('M300 82V32l6-10 6 10v50Z') + sun(236, 34) + sea(88),
    temiscira: () => land() + horse(60, 50) + horse(150, 54) + p('M250 40c0-6 8-8 16-4 8-4 16-2 16 4-4-2-8-2-10 2-1 6-1 10-6 16-5-6-5-10-6-16-2-4-6-4-10-2Z') + p('M300 84l22-34 22 34Z') + cut('M322 50v34'),
    hiperborea: () => land() + mount(-20, 160, 52) + mount(190, 180, 58) + cut('M20 60l12-8 12 8M240 58l14-10 14 10') + sun(180, 30) + lyre(278, 40) + tree(70, 62),
    etiopia: () => land() + sun(80, 34) + palm(190) + palm(240) + palm(290) + p('M30 84l22-30 22 30Z') + cut('M52 54v30'),
    hesperides: () => land() + mount(-20, 120, 60) + tree(200, 30) + [188, 200, 212, 194, 206].map((x, i) => apple(x, 44 + (i % 2) * 8)).join('') + line('M170 84c28-8 28-20 0-24', 4) + p('M168 56c-8-2-12 4-8 8l8-2Z') + olive(280) + olive(320),
  });
  function at_(x) { return `<g transform="translate(${x} 30)"><circle cx="12" cy="8" r="6"/><path d="M6 16h12l4 16 8 6-3 4-11-6-3-8-4 12 6 14h-5l-8-13-2 13H-4l5-18Z"/></g>`; }

  const generic = ART.skyline;
  ART.scene = (id) => (SCENES[id] ? `<svg class="skyline scene" viewBox="0 0 360 90" preserveAspectRatio="xMidYMax slice" fill="#15100c" aria-hidden="true">${SCENES[id]()}</svg>` : generic);
})();
