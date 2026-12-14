// Etapa 15: platos y debates.
(function (root) {
  const DATA = typeof module !== 'undefined' ? require('./data.js') : root.DATA;

  // id: [nombre, materiales, qué hace, efecto, quién lo enseña]
  DATA.dishes = {
    gachas: ['Gachas de casa', { hierba: 2 }, '+20 de vida máxima.', { stats: { maxHp: 20 } }, null],
    asado: ['Asado de caza', { piel: 2, hierba: 1 }, '+3 de ataque.', { stats: { atk: 3 } }, null],
    queso: ['Queso con hierbas', { hierba: 3 }, '+3 de defensa.', { stats: { def: 3 } }, { person: 'eumeo' }],
    caldo: ['Caldo negro', { piel: 1, hierba: 2 }, '+2 de ataque y +2 de defensa.', { stats: { atk: 2, def: 2 } }, { person: 'brasidas' }],
    vino: ['Vino con miel', { hierba: 3 }, '+10 % de golpe crítico.', { stats: { crit: 0.1 } }, { person: 'thaleia' }],
    torta: ['Torta de ofrenda', { hierba: 2, colmillo: 1 }, '+8 % de esquiva.', { stats: { dodge: 0.08 } }, { person: 'anio' }],
    adormidera: ['Pan de adormidera', { hierba: 4 }, 'Los perros callan y los ladrones duermen: hoy no hay emboscadas en los caminos.', { calm: true }, { person: 'nikandra' }],
    salazon: ['Salazón de travesía', { piel: 2 }, '+6 raciones a bordo y +10 de moral.', { sea: true }, { person: 'hipsipila' }],
    cecina: ['Cecina de camino', { piel: 3, hierba: 2 }, 'Si partes hoy de expedición, es más fácil volver con premio.', { trip: 0.2 }, { exp: 'temiscira' }],
    leche: ['Leche agria del norte', { hierba: 3 }, '+1 en cada recolección.', { gather: 1 }, { exp: 'hiperborea' }],
  };

  DATA.stances = { razon: ['Razón', 'Cuentas, pruebas, lo que se puede comprobar.'], emocion: ['Emoción', 'Lo que les duele o les da miedo.'], autoridad: ['Autoridad', 'Los dioses, los mayores, la costumbre.'] };
  // Lo que se nota en la cara del otro: [le llega de lleno, le roza, le resbala].
  DATA.replies = ['Se le cambia la cara. Ahí le duele.', 'Escucha, asiente a medias.', 'Sonríe: eso lo trae contestado.'];
  DATA.court = { every: 7, gold: 80, kleos: 3, cases: ['un aceitero acusado de aguar el aceite', 'una viuda a la que reclaman la casa', 'un muchacho sorprendido con una cabra ajena', 'un barquero al que culpan de un ahogado'] };

  // Debates con nombre: se ganan una vez y cambian la ley de la ciudad mientras dure tu vida.
  DATA.debates = {
    jurado: { city: 'atenas', name: 'El jurado cansado', foe: 'Antifonte', text: 'Antifonte quiere jurados más pequeños, pagados por quien acusa. Tú, que sigan siendo quinientos y que escuchen.',
      law: { name: 'Ley del jurado reformado', text: 'Escuchan de verdad. Las multas bajan.', fine: 0.8, odds: 0.3 }, won: 'La asamblea vota contigo. En Atenas se te escuchará mejor y se multará menos.' },
    suplicante: { city: 'tebas', name: 'El suplicante del rey', foe: 'El heraldo de Creonte', text: 'El heraldo pide sacar del templo a quien se refugió en él. Tú defiendes que el altar es el altar.',
      law: { name: 'Ley del suplicante', text: 'Ni el rey entra al altar.', asylum: 'perdona', fine: 1 }, won: 'El rey cede con mala cara. En Tebas los templos ampararán.' },
    escolta: { city: 'corinto', name: 'El peaje del Istmo', foe: 'Sóstrato, mercader', text: 'Los salteadores cobran peaje en los caminos. Sóstrato prefiere seguir pagándoles; tú pides que los mercaderes paguen una escolta.',
      law: { name: 'Ley de mercaderes con escolta', text: 'Los caminos de Corinto van vigilados.', road: true }, won: 'Los mercaderes pagan la escolta. No habrá emboscadas al salir de Corinto ni al llegar.' },
  };
  if (typeof module !== 'undefined') module.exports = DATA;
})(this);
