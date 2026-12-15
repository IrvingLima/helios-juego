// Regiones como paquetes: un archivo region-*.js llama a DATA.addRegion con lo suyo.
// Añadir una: el archivo, su línea aquí abajo y su <script> en index.html.
(function (root) {
  const DATA = typeof module !== 'undefined' ? require('./data10.js') : root.DATA;
  const PARTS = ['cities', 'routes', 'zones', 'enemies', 'people', 'festivals', 'duelScale', 'bossRules'];

  // Ayudas para escribir regiones: ciudad lejana, persona con vínculo y encargos.
  DATA.mk = {
    isle: (name, buys, sell, wares, note, agora, templos, taberna, puerta) => ({
      name, isle: true, pos: [0, 0], buys, sell: { bronce: sell[0], piel: sell[1], colmillo: sell[2], hierba: sell[3] }, wares, note,
      places: { agora, templos, taberna, puerta, gimnasio: 'Arena de playa y nadie que la use.', puerto: 'Tu barco, varado en la arena.', taller: 'Un banco de carpintero prestado.', casa: 'Duermes junto al casco.' },
    }),
    person: (name, role, city, place, figure, when, together, gift, talk, scenes, keepsake, secret, promise, letters) => ({
      name, role, city, place, figure, when, with: together, gift, talk, scenes, keepsake, secret, promise, letters,
      perks: ['Te cuenta cómo van las cosas aquí.', 'Te da un recuerdo.', 'Te confía un secreto.', 'Sellas el vínculo: +2 de kleos.'],
    }),
    hides: (n, days) => ({ text: `Tráeme ${n} pieles antes de ${days} días.`, kind: 'mat', mat: 'piel', n, days }),
    herbs: (n, days) => ({ text: `Tráeme ${n} hierbas antes de ${days} días.`, kind: 'mat', mat: 'hierba', n, days }),
    fights: (n, days) => ({ text: `Gana ${n} peleas en ${days} días.`, kind: 'victorias', n, days }),
    bronze: (n, days) => ({ text: `Tráeme ${n} piezas de bronce antes de ${days} días.`, kind: 'mat', mat: 'bronce', n, days }),
  };

  DATA.regions = [];
  DATA.addRegion = (pack) => {
    for (const part of PARTS) {
      for (const [id, value] of Object.entries(pack[part] || {})) {
        if (Object.hasOwn(DATA[part], id)) throw new Error(`Región ${pack.id}: «${id}» ya existe en ${part}.`);
        DATA[part][id] = value;
      }
    }
    DATA.regions.push(pack);
  };

  if (typeof module !== 'undefined') {
    module.exports = DATA;
    require('./region-megara.js');
    require('./region-interior.js');
    require('./region-islas.js');
    require('./data11.js');
    require('./region-oriente.js');
    require('./data12.js');
    require('./region-margenes.js');
    require('./region-abajo.js');
    require('./data15.js');
    require('./data17.js');
    require('./data18.js');
    require('./data19.js');
    require('./data20.js');
    require('./region-mundo.js');
    require('./region-poniente.js');
    require('./gente-mundo.js');
  }
})(this);
