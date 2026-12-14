// Contenido de la etapa 2: mundo, rutas, rivales, contratos, festivales y ruina.
(function (root) {
  const DATA = typeof module !== 'undefined' ? require('./data.js') : root.DATA;

  DATA.cities = {
    corinto: {
      name: 'Corinto', buys: ['bronce', 'hierba'], sell: { bronce: 0.8, piel: 2, colmillo: 1, hierba: 1 },
      wares: ['fresno', 'arco', 'xifos', 'cuero', 'linotorax', 'mimbre', 'pelta'],
      note: 'El bronce sobra y las pieles se pagan bien.', places: {},
    },
    argos: {
      name: 'Argos', buys: ['piel', 'hierba'], sell: { bronce: 2.2, piel: 0.6, colmillo: 1.4, hierba: 1 },
      wares: ['fresno', 'xifos', 'linotorax', 'coraza', 'pelta', 'nudo', 'ojo'],
      note: 'Tierra de caballos y de Hera. Aquí falta bronce y sobran pieles.',
      places: {
        agora: 'Tratantes de caballos y tablillas bajo los plátanos.', templos: 'El camino sube hacia el Hereo, santuario de Hera.',
        gimnasio: 'Aquí se compite por un escudo de bronce.', puerto: 'Nauplia queda a media jornada: sal, redes y barcos pequeños.',
        taberna: 'Se habla de caballos, de agravios y de Micenas.', taller: 'El herrero paga por el bronce de Corinto.',
        casa: 'Una habitación de huésped con tu arcón.', puerta: 'La puerta mira a las ciénagas de Lerna.',
      },
    },
  };

  Object.assign(DATA.items.coraza, { 4: 260 });
  Object.assign(DATA.items.nudo, { 4: 110 });
  Object.assign(DATA.items.ojo, { 4: 240 });

  Object.assign(DATA.enemies, {
    culebra: ['Culebra de agua', 36, 13, 2, 26, 6, 'serpiente', 'colmillo', 'Fuera del agua es lenta.'],
    cangrejon: ['Cangrejo de Lerna', 52, 12, 5, 28, 6, 'cangrejo', 'bronce', 'Volcado queda indefenso.'],
    cuatrero: ['Cuatrero', 42, 14, 2, 24, 14, 'hombre', 'piel', 'Teme a los caballos que no conoce.'],
    anguila: ['Anguila de cisterna', 34, 13, 1, 24, 5, 'serpiente', 'colmillo', 'La luz la confunde.'],
    ahogado: ['Ahogado sin rito', 52, 16, 3, 34, 9, 'sombra', 'bronce', 'Una moneda lo detiene un instante.'],
    guardian: ['Guardián de la cisterna', 130, 18, 5, 180, 90, 'serpiente', 'colmillo', 'Golpea fuerte primero y luego se cansa.'],
  });
  for (const z of Object.values(DATA.zones)) z.city = 'corinto';
  DATA.zones.lerna = {
    city: 'argos', name: 'Ciénagas de Lerna', level: '3-7', min: 3, enemies: ['culebra', 'cangrejon', 'cuatrero'], boss: null,
    gather: { hierba: 3, colmillo: 1 }, rarity: { comun: 30, poco: 45, raro: 21, epico: 4 }, pity: 'raro', text: 'Juncos, niebla y agua quieta.',
  };

  // Ruina de tres pisos. Mecánica: el agua sube y cada piso resta esquiva y vida.
  DATA.ruin = {
    city: 'corinto', name: 'Cisternas bajo Pirene', level: '4-7', boss: 'guardian',
    floors: [['anguila', 'anguila'], ['ahogado', 'anguila', 'ahogado'], ['guardian']],
    loot: ['poco', 'raro', 'epico'], title: 'Quien bajó a las cisternas',
    text: 'El agua sube con cada piso: esquivas peor y llegas más cansado. Puedes salir con lo ganado.',
  };

  Object.assign(DATA.actions, {
    hereo: { city: 'argos', place: 'templos', once: true, label: 'Subir al Hereo', xp: 30, kleos: 1,
      text: 'Las sacerdotisas de Hera te miran largo rato antes de dejarte pasar.', more: 'Desde la escalinata se ve toda la llanura de Argos.' },
    dexios: { city: 'argos', place: 'agora', once: true, label: 'Conocer a Dexios, criador de caballos', xp: 15, meet: 'dexios',
      text: 'Dexios te enseña a acercarte a un potro por el lado bueno.', more: 'Jura que ningún caballo de Corinto aguantaría un día entero.' },
    danae: { city: 'argos', place: 'puerta', once: true, label: 'Buscar la torre de Dánae', xp: 30, kleos: 1,
      text: 'Un pastor señala unas piedras: allí, dice, cayó la lluvia de oro.', more: 'Otro pastor señala unas piedras distintas.' },
  });
  for (const id of ['vino', 'nikandra', 'peirene']) DATA.actions[id].city = 'corinto';

  DATA.routes = {
    llano: { name: 'Camino de Cleonas', days: 2, cost: 0, ambush: 0.2, foes: ['bandido'], text: 'Llano y transitado. Lento y bastante seguro.' },
    nemea: { name: 'Sendero de Nemea', days: 1, cost: 0, ambush: 0.7, foes: ['lobo', 'bandido'], text: 'Un día por el monte. Pasas junto al santuario de Nemea.', shrine: true },
    mar: { name: 'Barco desde Céncreas a Nauplia', days: 1, cost: 18, ambush: 0.1, foes: ['cuatrero'], text: 'Rápido y tranquilo, si pagas el pasaje.' },
  };

  // nombre, camino, ciudad, emblema, color, figura, nivel inicial
  DATA.rivals = {
    theron: ['Therón', 'guerrero', 'corinto', 'rayo', 'vino', 'lanza', 2],
    myrto: ['Myrto', 'cazador', 'argos', 'laurel', 'olivo', 'arco', 1],
    kallias: ['Kallias', 'orador', 'corinto', 'lira', 'egeo', 'manto', 1],
    damaris: ['Damaris', 'sacerdote', 'argos', 'lechuza', 'noche', 'manto', 2],
    agenor: ['Agénor', 'explorador', 'corinto', 'barco', 'egeo', 'lanza', 3],
  };
  DATA.tiers = [[0, 'Desconocido'], [10, 'Bronce'], [30, 'Plata'], [70, 'Oro']];

  // Vuelven cada 40 días y duran 2.
  DATA.festivalPeriod = 40;
  DATA.festivals = {
    istmicos: { name: 'Juegos Ístmicos', city: 'corinto', day: 12, god: 'poseidon', title: 'Vencedor ístmico' },
    hereas: { name: 'Hereas', city: 'argos', day: 26, god: null, title: 'Portador del escudo de Hera' },
  };
  DATA.contests = { carrera: ['Carrera', ['destreza']], lucha: ['Lucha', ['fuerza']], canto: ['Canto', ['mente', 'carisma']] };

  // forbid: lo que anula el trabajo a ojos del juez.
  DATA.works = {
    cromion: { city: 'corinto', judge: 'El arconte de Corinto', name: 'Limpiar el camino de Cromión', goal: 'Gana 3 cacerías en el bosque de Cromión.',
      zone: 'bosque', need: 3, forbid: 'hierba', rule: 'No vale si usas hierbas mientras dura.', gold: 90, kleos: 5 },
    lerna: { city: 'argos', judge: 'La sacerdotisa de Hera', name: 'Sanear Lerna', goal: 'Gana 3 cacerías en las ciénagas de Lerna.',
      zone: 'lerna', need: 3, forbid: 'barrido', rule: 'No vale barrer: quiere que mires lo que matas.', gold: 90, kleos: 5 },
    istmo: { city: 'corinto', judge: 'El sacerdote del Istmo', name: 'Tres victorias limpias', goal: 'Gana 3 combates de arena.',
      zone: 'arena', need: 3, forbid: 'derrota', rule: 'No vale caer en ningún combate mientras dura.', gold: 70, kleos: 4 },
  };
  if (typeof module !== 'undefined') module.exports = DATA;
})(this);
