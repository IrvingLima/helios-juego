// Mythos: Jonia al este y la Magna Grecia al poniente.
(function (root) {
  const DATA = typeof module !== 'undefined' ? require('./region-mundo.js') : root.DATA;

  // id: [nombre, región, dios, compra, precios, mercancía, nota, ágora, templos, taberna, puerta]
  const CITIES = {
    mileto: ['Mileto', 'Jonia', 'apolo', ['bronce', 'hierba'], [1.6, 1.2, 1.1, 1.5], ['xifos', 'linotorax'], 'Cuatro puertos y hombres que preguntan de qué está hecho todo.',
      'Lana, púrpura y discusiones sobre el agua.', 'El camino sagrado sale hacia el oráculo de Dídima.', 'Un viejo dibuja el mundo en la mesa con vino.', 'El Meandro da vueltas hasta perderse.'],
    efeso: ['Éfeso', 'Jonia', 'artemisa', ['piel', 'colmillo'], [1.2, 1.7, 1.3, 1.1], ['arco', 'pelta'], 'La casa grande de Ártemis, medio levantada todavía.',
      'Plata, amuletos y abejas de oro.', 'Columnas sin techo y obreros que cantan.', 'Todos tienen un primo tallando capiteles.', 'El río Caístro trae cisnes y barro.'],
    halicarnaso: ['Halicarnaso', 'Caria', 'apolo', ['bronce', 'colmillo'], [1.5, 1.1, 1.5, 1], ['coraza', 'xifos'], 'Puerto cario donde un sepulcro quiere ser maravilla.',
      'Mármol, bronce y capataces sin paciencia.', 'El humo sale entre andamios.', 'Escultores que no se soportan beben aparte.', 'La bahía se cierra como un teatro.'],
    tarento: ['Tarento', 'Magna Grecia', 'poseidon', ['hierba', 'piel'], [1.2, 1.5, 1.2, 1.6], ['linotorax', 'pelta'], 'Hija de Esparta que aprendió a disfrutar.',
      'Lana teñida con caracoles y risas.', 'Un delfín de bronce recibe las primeras monedas.', 'Se baila deprisa para sudar el veneno.', 'Dos mares y olivos sin fin.'],
    crotona: ['Crotona', 'Magna Grecia', 'hera', ['colmillo', 'hierba'], [1.3, 1.2, 1.6, 1.4], ['fresno', 'coraza'], 'Atletas invencibles y una escuela que guarda silencio.',
      'Higos, miel y ninguna haba.', 'El cabo tiene una columna contra el mar.', 'Los discípulos callan; los luchadores no.', 'Colinas verdes hasta el agua.'],
    siracusa: ['Siracusa', 'Sicilia', 'demeter', ['bronce', 'piel'], [1.8, 1.4, 1.3, 1.2], ['xifos', 'coraza'], 'La ciudad más rica del poniente, con un tirano que escucha detrás de la pared.',
      'Grano, caballos y monedas con delfines.', 'La fuente Aretusa brota junto al mar.', 'Aquí se habla bajo cuando pasa un guardia.', 'El Etna fuma al norte.'],
    agrigento: ['Acragante', 'Sicilia', 'zeus', ['piel', 'colmillo'], [1.3, 1.6, 1.5, 1.2], ['pelta', 'arco'], 'Templos en fila sobre la colina y un recuerdo de bronce que muge.',
      'Sal, azufre y vasijas pintadas.', 'Un valle entero de columnas doradas.', 'Nadie nombra al tirano del toro.', 'Almendros y roca amarilla.'],
    cumas: ['Cumas', 'Campania', 'apolo', ['hierba', 'bronce'], [1.7, 1.3, 1.4, 1.8], ['linotorax', 'arco'], 'La puerta del poniente: aquí la Sibila habla desde la roca.',
      'Amuletos, ceniza y hojas escritas.', 'Cien bocas de piedra bajo el templo.', 'Se bebe mirando la montaña.', 'El lago Averno no tiene pájaros.'],
  };
  const cities = {};
  for (const [id, [name, region, god, buys, sell, wares, note, agora, templos, taberna, puerta]] of Object.entries(CITIES)) {
    cities[id] = { name, region, god, pos: [0, 0], buys, sell: { bronce: sell[0], piel: sell[1], colmillo: sell[2], hierba: sell[3] }, wares, note,
      places: { agora, templos, taberna, puerta, gimnasio: 'Palestra llena de acentos.', puerto: 'Barcos que vienen de donde acaba el mapa.',
        taller: 'Un artesano te cambia un truco por otro.', casa: 'Una habitación alquilada con vistas al camino.' } };
  }

  const R = (name, a, b, days, cost, ambush, foes, text, sea) => ({ name, ends: [a, b], days, cost, ambush, foes, text, ...(sea ? { sea: true } : {}) });
  const routes = {
    jonia: R('Nave de Quíos a Éfeso', 'quios', 'efeso', 1, 14, 0.15, ['pirata'], 'La costa de Asia enfrente.', true),
    meandro: R('Camino del Meandro', 'efeso', 'mileto', 2, 0, 0.25, ['bandido'], 'Curvas, juncos y peajes.'),
    caria: R('Sendas de Caria', 'mileto', 'halicarnaso', 2, 0, 0.3, ['lobo'], 'Montes secos y guías que cobran.'),
    dodecaneso: R('Cabotaje a Rodas', 'halicarnaso', 'rodas', 2, 20, 0.2, ['pirata'], 'Isla tras isla.', true),
    troade: R('Barco de Lesbos a Troya', 'mitilene', 'troya', 1, 18, 0.2, ['pirata'], 'El estrecho está a un día.', true),
    poniente: R('La travesía del poniente', 'corinto', 'tarento', 4, 45, 0.25, ['pirata'], 'Cuatro días sin ver tu tierra.', true),
    jonico: R('Camino del golfo', 'tarento', 'crotona', 2, 0, 0.25, ['bandido'], 'Olivares y pastores armados.'),
    estrecho: R('Nave por el estrecho', 'crotona', 'siracusa', 2, 28, 0.3, ['pirata'], 'Entre Escila y Caribdis, o casi.', true),
    sicula: R('Vía sícula', 'siracusa', 'agrigento', 2, 0, 0.3, ['bandido', 'lobo'], 'Campos de grano y barrancos.'),
    campania: R('Camino de Campania', 'tarento', 'cumas', 3, 0, 0.35, ['lobo', 'bandido'], 'Largo, verde y mal vigilado.'),
  };

  const E = (name, level, art, mat, tip, k = 1) => [name, Math.round((16 + 9 * level + 0.3 * level * level) * k), Math.round(6 + 2.1 * level), Math.round(1 + 0.5 * level),
    Math.round(8 + 5 * level + 0.4 * level * level), Math.round(3 + 2 * level), art, mat, tip];
  const enemies = {
    harpia: E('Harpía', 9, 'satiro', 'piel', 'Baja siempre en picado.'),
    lestrigon: E('Lestrigón', 12, 'hombre', 'bronce', 'Lento para girarse.'),
    tarantula: E('Tarántula de Apulia', 8, 'cangrejo', 'colmillo', 'El ritmo la marea.'),
    perro_hades: E('Sabueso del Averno', 13, 'lobo', 'colmillo', 'Teme la miel.'),
    hoplita_muerto: E('Hoplita sin tumba', 11, 'sombra', 'bronce', 'Descansa si le hablas.'),
    boa_meandro: E('Sierpe del Meandro', 10, 'serpiente', 'colmillo', 'Se enreda sola en los juncos.'),
  };
  const all = { ...DATA.enemies, ...enemies };
  const ambush = ['bandido', 'lobo', 'jabali'];

  // ciudad: [nivel, [segura, texto], [riesgo, texto], [élite, texto, jefe, figura, debilidad], dios, bestias]
  const ZONES = {
    mileto: [8, ['Juncales del Meandro', 'Ranas, barro y alguna cosa más.'], ['Camino de Dídima', 'Peregrinos y quien vive de ellos.'], ['Cuevas del Latmo', 'Alguien duerme aquí desde hace mucho.', 'La sierpe madre del Meandro', 'serpiente', 'Lenta tras comer.'], 'apolo', ['boa_meandro', 'harpia']],
    efeso: [8, ['Huertos de Ortigia', 'Donde dicen que nació la cazadora.'], ['Monte Pión', 'Canteras y aullidos.'], ['Bosque vedado', 'Cazar aquí se paga.', 'El ciervo de la diosa', 'lobo', 'Nunca embiste dos veces seguidas.'], 'artemisa', ['harpia', 'lince']],
    halicarnaso: [10, ['Bancales de Salmacis', 'La fuente ablanda a quien se baña.'], ['Canteras de mármol', 'Polvo y cuadrillas.'], ['El sepulcro inacabado', 'Cada noche falta un bloque.', 'El guardián del sepulcro', 'sombra', 'La luz de una antorcha lo detiene.'], 'apolo', ['hoplita_muerto']],
    tarento: [8, ['Olivares del Tara', 'Viejos y enormes.'], ['Campos de Apulia', 'Mira dónde pisas.'], ['Gruta de la tejedora', 'Seda gruesa como cuerda.', 'La gran tejedora', 'cangrejo', 'Se adormece con música.'], 'poseidon', ['tarantula']],
    crotona: [9, ['Dehesas de Lacinio', 'Ganado sagrado de Hera.'], ['Bosque de Sila', 'Pinos negros.'], ['Grutas de Escila', 'El mar ruge por dentro.', 'La cría de Escila', 'serpiente', 'Ataca con una cabeza cada vez.'], 'hera', ['lestrigon', 'harpia']],
    siracusa: [11, ['Papiros del Anapo', 'Garzas y barqueros.'], ['Latomías', 'Canteras que fueron cárcel.'], ['Faldas del Etna', 'La tierra quema.', 'El cíclope del Etna', 'hombre', 'Un solo ojo, un solo lado ciego.'], 'demeter', ['lestrigon', 'telquin']],
    agrigento: [11, ['Valle de los almendros', 'Flores sobre ruinas.'], ['Minas de azufre', 'Aire amarillo.'], ['La sala del toro', 'Bronce hueco que aún resuena.', 'El toro de Fálaris', 'jabali', 'Se calienta y se vuelve torpe.'], 'zeus', ['hoplita_muerto', 'lestrigon']],
    cumas: [13, ['Orillas del Fusaro', 'Pescadores que no miran al lago.'], ['Lago Averno', 'Ningún pájaro lo cruza.'], ['Las cien bocas', 'Bajo la roca, el hilo termina.', 'La Sombra que corta hilos', 'sombra', 'Quien recuerda su nombre no se pierde.'], 'apolo', ['perro_hades', 'hoplita_muerto']],
  };
  const GATHER = [{ hierba: 3 }, { piel: 2, hierba: 1 }, { bronce: 1, colmillo: 2 }];
  const zones = {};
  const duelScale = {};
  for (const [city, [base, safe, risk, elite, god, own]] of Object.entries(ZONES)) {
    [safe, risk, elite].forEach((z, tier) => {
      const level = [base - 3, base, base + 3][tier];
      const id = `${city}_${['segura', 'riesgo', 'elite'][tier]}`;
      const foes = tier ? [...new Set([...own, ...ambush])].slice(0, 3) : ambush;
      zones[id] = { city, name: z[0], text: z[1], level: `${level}-${level + 3}`, min: level, enemies: foes, boss: null,
        gather: GATHER[tier], rarity: [{ comun: 35, poco: 45, raro: 20 }, { comun: 15, poco: 40, raro: 37, epico: 8 }, { poco: 30, raro: 50, epico: 20 }][tier], pity: ['poco', 'raro', 'raro'][tier] };
      if (tier === 2) {
        const boss = `jefe_${city}`;
        const L = level + 1;
        enemies[boss] = [z[2], Math.round((16 + 9 * L + 0.3 * L * L) * 1.5), Math.round(7 + 2.1 * L), Math.round(2 + 0.55 * L), 60 + 30 * L, 30 + 12 * L, z[3], 'colmillo', z[4]];
        duelScale[boss] = [1.7, 1.3];
        Object.assign(zones[id], { boss, reward: { rarity: 'epico', title: `Vencedor de «${z[2]}»`, kleos: Math.min(14, 3 + Math.floor(level / 2)), god } });
      }
    });
  }

  DATA.addRegion({ id: 'poniente', cities, routes, enemies, zones, duelScale });
  if (typeof module !== 'undefined') module.exports = DATA;
})(this);
