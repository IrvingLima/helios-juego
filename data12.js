// Etapa 12: Deméter, Hefesto y Hestia completos, y las expediciones a los márgenes del mundo.
(function (root) {
  const DATA = typeof module !== 'undefined' ? require('./data11.js') : root.DATA;

  Object.assign(DATA.gods, {
    demeter: ['Deméter', 'Grano, estaciones, hambre', 'El grano es suyo, y el invierno también.', 'espiga'],
    hefesto: ['Hefesto', 'Fragua, oficio, lo hecho a mano', 'Cojea, y nada lo ha igualado a la hora de hacer.', 'martillo'],
    hestia: ['Hestia', 'Hogar, fuego de casa, acogida', 'El fuego de la casa. No sale nunca.', 'hogar'],
  });
  for (const id of ['demeter', 'hefesto', 'hestia']) delete DATA.pantheon[id];

  Object.assign(DATA.boons, {
    dm_grano: ['demeter', 'Más grano', '+1 en cada recolección.'],
    dm_surco: ['demeter', 'El surco', '+15 de vida máxima.'],
    dm_invierno: ['demeter', 'Invierno sereno', '+3 de defensa.'],
    dm_pan: ['demeter', 'Pan de viaje', 'Las raciones del barco cuestan la mitad.'],
    dm_espiga: ['demeter', 'La espiga', '+6 % de esquiva.'],
    hf_yunque: ['hefesto', 'El yunque', 'Mejorar equipo te cuesta la mitad de dracmas.'],
    hf_martillo: ['hefesto', 'Martillo de mano', '+2 de ataque.'],
    hf_fragua: ['hefesto', 'Hierro oído', '+3 de defensa.'],
    hf_manos: ['hefesto', 'Manos de oro', 'Templar en Lemnos cuesta la mitad.'],
    hf_cojera: ['hefesto', 'El que cojea', '+15 de vida máxima.'],
    ht_hogar: ['hestia', 'El hogar', '+10 dracmas cada amanecer.'],
    ht_llama: ['hestia', 'La llama que no sale', '+20 de vida máxima.'],
    ht_calor: ['hestia', 'Calor de casa', '+2 de defensa y +4 % de esquiva.'],
    ht_asilo: ['hestia', 'Asilo', 'El asilo de un templo siempre perdona la deuda.'],
    ht_pan: ['hestia', 'El pan de la casa', '+10 de vida máxima.'],
  });
  Object.assign(DATA.boonStats, {
    dm_surco: { maxHp: 15 }, dm_invierno: { def: 3 }, dm_espiga: { dodge: 0.06 },
    hf_martillo: { atk: 2 }, hf_fragua: { def: 3 }, hf_cojera: { maxHp: 15 },
    ht_llama: { maxHp: 20 }, ht_calor: { def: 2, dodge: 0.04 }, ht_pan: { maxHp: 10 },
  });
  Object.assign(DATA.verbBoon, { demeter: 'dm_grano', hefesto: 'hf_yunque', hestia: 'ht_hogar' });
  Object.assign(DATA.rivalGod, { demeter: 'dioniso', hefesto: 'afrodita', hestia: 'hermes' });
  Object.assign(DATA.signs, {
    demeter: ['Una espiga madura fuera de estación.', 'La harina de tu saco no baja.', 'Una vieja te pregunta si ya comiste.'],
    hefesto: ['El hierro de tu cinto suena como si lo golpearan.', 'Una chispa baila donde no hay fuego.', 'Una herramienta que no es tuya aparece en tu bolsa, mejor hecha.'],
    hestia: ['La lumbre prende a la primera.', 'Alguien te ha guardado un sitio junto al fuego.', 'El pan de ayer sigue caliente.'],
  });
  Object.assign(DATA.disguises, {
    demeter: ['Una anciana busca a su hija de puerta en puerta.', 'La anciana era Deméter.'],
    hefesto: ['Un herrero cojo te pide que le sujetes la pieza.', 'El herrero era Hefesto.'],
    hestia: ['Una muchacha callada pide un rincón junto a tu fuego.', 'La muchacha era Hestia.'],
  });
  Object.assign(DATA.visits, {
    demeter: ['Huele a pan y a tierra removida.', 'Una brizna de trigo crece entre las losas.', 'La despensa pesa más que anoche.', '«¿Cuánto tiempo hace que alguien te ha dado de comer sin pedirte nada?»'],
    hefesto: ['El aire junto a tu puerta es una fragua.', 'Tus armas amanecen limpias y afiladas, con una marca que no es tuya.', 'Se oye un golpe regular, de martillo, bajo el suelo.', '«Enséñame tus manos. Luego, tus armas.»'],
    hestia: ['La lumbre crece en silencio.', 'Hay una manta sobre tus hombros y nadie la ha traído.', 'Todos los de la casa se sientan a la vez.', '«Aquí estás. Siéntate. No digas nada.»'],
  });
  Object.assign(DATA.trials, {
    demeter: ['Segador sin sombra', 130, 19, 7, 150, 0, 'hombre'],
    hefesto: ['Autómata de la fragua', 140, 22, 8, 150, 0, 'hombre'],
    hestia: ['Brasa que anda', 120, 18, 6, 150, 0, 'sombra'],
  });
  Object.assign(DATA.champion, {
    demeter: ['Campeón de Deméter', 'vuelve de Etiopía con las manos llenas'],
    hefesto: ['Campeón de Hefesto', 'templa una pieza a +4 en Lemnos'],
    hestia: ['Campeón de Hestia', 'vuelve vivo de tres expediciones'],
  });
  Object.assign(DATA.powers, { demeter: 'La espiga', hefesto: 'El martillo', hestia: 'La llama de casa' });

  // Expediciones a los márgenes. Se salen desde un puerto con barco, se preparan, y se vuelve o no con premio.
  // id: { city, name, min, days, food, text, prep: { id: [botón, coste, qué cambia] }, law: { text, options: [[botón, frase, efecto]] },
  //       prize: id de pieza, consolation: { gold, kleos }, god }
  //   prep coste: { gold?, mat? { bronce: 4 } }.  Efecto de una opción de ley:
  //   { good: true|false, prep: id de preparación que hace falta o null, shape?: id, chance?: 0..1, kleos?, hubris? }
  DATA.expeditions = {};
  DATA.margin = { base: 0.35, perPrep: 0.15, welcome: 0.25 };

  if (typeof module !== 'undefined') module.exports = DATA;
})(this);
