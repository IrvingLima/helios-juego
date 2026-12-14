// Etapa 6, tanda A: Atenas, Esparta, islas, barco, hetairias, guerra, subasta, bestia y ley.
(function (root) {
  const DATA = typeof module !== 'undefined' ? require('./data5.js') : root.DATA;

  Object.assign(DATA.cities.corinto, { pos: [178, 80] });
  Object.assign(DATA.cities.argos, { pos: [112, 140] });
  DATA.cities.atenas = {
    name: 'Atenas', pos: [268, 76], buys: ['piel', 'bronce', 'colmillo'], sell: { bronce: 1.4, piel: 1.6, colmillo: 0.7, hierba: 1.2 },
    wares: ['fresno', 'arco', 'linotorax', 'pelta', 'ojo'], note: 'Aceite, plata y pleitos. Pagan bien las pieles.',
    places: {
      agora: 'Cambistas, oradores y tablillas bajo los plátanos.', templos: 'La Acrópolis mira desde arriba. Atenea no comparte.',
      gimnasio: 'Se lucha y se discute a la vez.', puerto: 'El Pireo huele a resina y a remeros.',
      taberna: 'Todo el mundo tiene una opinión sobre la guerra.', taller: 'Ceramistas que pintan en rojo.',
      casa: 'Un cuarto alquilado cerca del Cerámico.', puerta: 'El camino sube al Himeto entre tomillo.',
    },
  };
  DATA.cities.esparta = {
    name: 'Esparta', pos: [92, 188], buys: ['bronce', 'hierba'], sell: { bronce: 1.8, piel: 1, colmillo: 2, hierba: 1.5 },
    wares: ['fresno', 'xifos', 'coraza', 'pelta', 'nudo'], note: 'Poca plata y mucho hierro. Los colmillos son trofeo.',
    places: {
      agora: 'Pocos puestos y pocas palabras.', templos: 'Un santuario bajo, sin adornos.', gimnasio: 'Aquí el entrenamiento no se acaba.',
      puerto: 'Giteo queda lejos y nadie presume de barcos.', taberna: 'Mesas comunes, caldo negro.', taller: 'El herrero no regatea.',
      casa: 'Un jergón en casa de un veterano.', puerta: 'El Taigeto cierra el horizonte.',
    },
  };

  DATA.routes.llano.ends = DATA.routes.nemea.ends = DATA.routes.mar.ends = ['corinto', 'argos'];
  DATA.routes.mar.sea = true;
  Object.assign(DATA.routes, {
    istmo: { name: 'Camino de las rocas Escironias', ends: ['corinto', 'atenas'], days: 2, cost: 0, ambush: 0.35, foes: ['bandido', 'bandido'], text: 'Acantilados y salteadores.' },
    pireo: { name: 'Barco del Istmo al Pireo', ends: ['corinto', 'atenas'], days: 1, cost: 20, ambush: 0.1, foes: ['bandido'], sea: true, text: 'Corto si el viento ayuda.' },
    tegea: { name: 'Paso de Tegea', ends: ['argos', 'esparta'], days: 2, cost: 0, ambush: 0.4, foes: ['lobo', 'bandido'], text: 'Montaña y pastores armados.' },
    giteo: { name: 'Barco del Pireo a Giteo', ends: ['atenas', 'esparta'], days: 2, cost: 30, ambush: 0.15, foes: ['cuatrero'], sea: true, text: 'Larga vuelta al Peloponeso.' },
  });

  Object.assign(DATA.enemies, {
    centauro_himeto: ['Centauro del Himeto', 92, 21, 5, 70, 16, 'centauro', 'piel', 'El vino lo vuelve torpe.'],
    ladronplata: ['Ladrón de las minas', 78, 20, 4, 62, 30, 'hombre', 'bronce', 'Solo pelea si gana.'],
    ciclope: ['Cíclope menor', 150, 27, 6, 95, 24, 'hombre', 'bronce', 'Un solo ojo: cuida su izquierda.'],
    oso: ['Oso del Taigeto', 137, 26, 5, 85, 12, 'jabali', 'piel', 'Se alza antes de golpear.'],
    sirena: ['Sirena', 117, 30, 5, 120, 40, 'sombra', 'colmillo', 'Si no escuchas, no puede nada.'],
    hipocampo: ['Hipocampo bravo', 160, 29, 7, 130, 30, 'serpiente', 'colmillo', 'Fuera de la ola es lento.'],
    pirata: ['Pirata tirreno', 128, 30, 6, 125, 80, 'hombre', 'bronce', 'Teme a la tormenta más que a ti.'],
    polifemo: ['El cíclope pastor', 260, 30, 8, 500, 200, 'hombre', 'bronce', 'Nadie es un buen nombre.'],
    escila: ['Escila', 340, 36, 9, 800, 350, 'serpiente', 'colmillo', 'No se la vence: se pasa de largo. O casi.'],
  });
  Object.assign(DATA.zones, {
    himeto: { city: 'atenas', name: 'Monte Himeto', level: '6-10', min: 6, enemies: ['centauro_himeto', 'ladronplata', 'satiro'], boss: null,
      gather: { hierba: 4, piel: 1 }, rarity: { comun: 20, poco: 40, raro: 32, epico: 8 }, pity: 'raro', text: 'Tomillo, abejas y bocas de mina.' },
    taigeto: { city: 'esparta', name: 'Taigeto', level: '7-11', min: 7, enemies: ['ciclope', 'oso', 'lobo'], boss: 'polifemo',
      gather: { piel: 2, bronce: 1 }, rarity: { comun: 10, poco: 35, raro: 43, epico: 12 }, pity: 'raro', text: 'Cumbres, cuevas y rebaños sin dueño a la vista.',
      reward: { rarity: 'epico', title: 'Nadie', kleos: 10, god: 'poseidon' } },
    islas: { city: 'mar', ship: true, name: 'Islas y mar abierto', level: '10+', min: 10, enemies: ['sirena', 'hipocampo', 'pirata'], boss: 'escila',
      gather: { colmillo: 2, bronce: 2 }, rarity: { poco: 30, raro: 50, epico: 20 }, pity: 'epico', text: 'Solo se llega en barco propio.',
      reward: { rarity: 'epico', title: 'Quien pasó entre Escila y la roca', kleos: 14, god: 'poseidon' } },
  });
  DATA.zones.bosque.reward = { rarity: 'raro', title: 'Azote de la cerda de Cromión', kleos: 4, god: 'artemisa' };
  DATA.zones.ruinas.reward = { rarity: 'epico', title: 'Quien desenmascaró a la lamia', kleos: 8, god: 'afrodita' };
  Object.assign(DATA.duelScale, { polifemo: [2.25, 1.73], escila: [2.28, 1.71] });
  DATA.bossRules.polifemo = ['Sus cargas son más frecuentes.', { carga: 40 }];
  DATA.bossRules.escila = ['Sin descanso: nunca toma aliento.', { respiro: 0 }];

  DATA.festivals.panateneas = { name: 'Panateneas', city: 'atenas', day: 32, god: null, title: 'Vencedor panatenaico' };
  DATA.festivals.carneas = { name: 'Carneas', city: 'esparta', day: 38, god: null, title: 'Corredor de las Carneas' };

  DATA.ship = { cost: 300, days: 3, max: 10, pirates: 0.15 };
  DATA.guilds = {
    lanzas: ['Lanzas del Istmo', 'xp', '+10 % de experiencia en la caza.'],
    anforas: ['Las Ánforas', 'gold', '+10 % de dracmas en la caza.'],
    escudos: ['Los Escudos Rotos', 'def', '+2 de defensa.'],
  };
  DATA.guildJob = { wins: 5, days: 7, gold: 60, points: 20 };
  DATA.beasts = {
    toro: ['El toro de Maratón', 900, 22, 6, 'jabali', 'atenas'],
    leon: ['El león del Citerón', 1100, 24, 7, 'lobo', 'corinto'],
    pitia: ['Una cría de Pitón', 1300, 27, 8, 'serpiente', 'argos'],
  };
  DATA.bounty = { rob: 60, gold: [20, 60] };
  if (typeof module !== 'undefined') module.exports = DATA;
})(this);
