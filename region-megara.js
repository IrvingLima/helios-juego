// Región de ejemplo: Mégara y las rocas Escironias.
(typeof module !== 'undefined' ? require('./data.js') : this.DATA).addRegion({
  id: 'megara',
  cities: {
    megara: {
      name: 'Mégara', pos: [224, 54], buys: ['piel', 'hierba'], sell: { bronce: 1.3, piel: 1.5, colmillo: 1.1, hierba: 1.4 },
      wares: ['fresno', 'arco', 'linotorax', 'pelta'], note: 'Lana, barcas y vecinos difíciles. Pagan bien las pieles.',
      places: {
        agora: 'Lana al peso y discusiones con Atenas.', templos: 'En la acrópolis de Alcátoo dicen que una piedra suena como una lira.',
        gimnasio: 'Poca arena y buenos corredores.', puerto: 'Nisea huele a brea y a pescado.',
        taberna: 'Se habla bajo de Atenas y alto de Corinto.', taller: 'Tejedores y un herrero viejo.',
        casa: 'Un cuarto sobre un almacén de lana.', puerta: 'El camino se asoma a las rocas sobre el mar.',
      },
    },
  },
  routes: {
    gerania: { name: 'Paso de los montes Gerania', ends: ['corinto', 'megara'], days: 1, cost: 0, ambush: 0.25, foes: ['bandido'], text: 'Corto, con pastores armados.' },
    eleusis: { name: 'Camino de Eleusis', ends: ['megara', 'atenas'], days: 1, cost: 0, ambush: 0.2, foes: ['bandido'], text: 'Llano y con peregrinos.' },
  },
  enemies: {
    salteador: ['Salteador de las rocas', 53, 13, 3, 40, 18, 'hombre', 'bronce', 'Se confía cuando tiene el mar detrás de ti.'],
    tortuga: ['Tortuga de las rocas', 74, 12, 7, 46, 6, 'cangrejo', 'piel', 'Boca arriba no hace nada.'],
    esciron: ['Escirón', 165, 19, 5, 260, 120, 'hombre', 'bronce', 'Pide que le laves los pies: no te agaches.'],
  },
  zones: {
    escironias: {
      city: 'megara', name: 'Rocas Escironias', level: '4-7', min: 4, enemies: ['salteador', 'tortuga', 'perro'], boss: 'esciron',
      gather: { hierba: 2, bronce: 1 }, rarity: { comun: 35, poco: 40, raro: 25 }, pity: 'raro', text: 'Una cornisa estrecha y el mar muy abajo.',
      reward: { rarity: 'raro', title: 'Quien no se agachó', kleos: 5, god: 'poseidon' },
    },
  },
  duelScale: { esciron: [1.99, 1.83] },
  bossRules: { esciron: ['Quiere arrojarte al mar: carga a menudo.', { carga: 40 }] },
  people: {
    timalco: {
      name: 'Timalco', role: 'Barquero de Nisea', city: 'megara', place: 'puerto', figure: 'manto', when: [6, 2], with: 'Remar hasta la punta y volver sin hablar', gift: 'piel',
      talk: ['«El mar de las rocas devuelve lo que quiere.»', '«Mi padre remaba. Su padre también. Ninguno aprendió a nadar.»', '«Si vas por la cornisa, no mires abajo. Ni a él.»'],
      perks: ['Te cuenta lo que ha visto desde el agua.', 'Te da un recuerdo de su barca.', 'Te confía un secreto.', 'Sois de la misma barca: +2 de kleos.'],
      scenes: ['Te señala la sombra grande que nada bajo las rocas.', 'Talla una muesca en el remo, por ti.', 'Deja de remar en mitad de la bahía. Quiere decirte algo.', 'Te pone el remo de su padre en las manos.'],
      keepsake: 'Astilla del remo de su padre',
      secret: ['Cruzó de noche a los que ayudaban a Escirón, y cobró por ello.', 45, 'Lo cuentas en el ágora.'],
      promise: { text: 'Tráeme dos pieles para calafatear la barca.', kind: 'mat', mat: 'piel', n: 2, days: 6 },
      letters: ['«La cornisa anda tranquila. No me fío.»', '«Hay viento de Nisea. Ven si quieres cruzar.»'],
    },
  },
  festivals: { alcatoas: { name: 'Juegos de Alcátoo', city: 'megara', day: 20, god: null, title: 'Vencedor en la muralla' } },
});
