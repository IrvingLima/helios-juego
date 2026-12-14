// Contenido de la etapa 4: escalera divina, bendiciones, celos, visitas y oráculo.
(function (root) {
  const DATA = typeof module !== 'undefined' ? require('./data3.js') : root.DATA;

  // id, nombre, favor necesario. Campeón pide además una hazaña.
  DATA.ranks = [['desconocido', 'Desconocido', 0], ['devoto', 'Devoto', 100], ['favorecido', 'Favorecido', 300], ['campeon', 'Campeón', 700]];
  DATA.attention = 8;

  // [dios, nombre, qué hace]
  DATA.boons = {
    p_tridente: ['poseidon', 'Golpear como la rompiente', '+3 de ataque.'],
    p_sal: ['poseidon', 'Aguantar como la roca', '+20 de vida máxima.'],
    p_temblor: ['poseidon', 'Sacudir la tierra', 'Cada pelea empieza con un temblor que hiere al enemigo.'],
    p_barco: ['poseidon', 'Guardar el barco', 'El barco es gratis y nadie te asalta en el mar.'],
    p_caballo: ['poseidon', 'Domar el camino', 'El camino de Cleonas dura un día.'],
    a_encanto: ['afrodita', 'Encantar', '+10 % de esquiva.'],
    a_puertas: ['afrodita', 'Abrir puertas', 'Compartir un rato da 5 de vínculo más.'],
    a_perdon: ['afrodita', 'Reconciliar', 'Faltar a tu palabra cuesta la mitad de vínculo.'],
    a_trato: ['afrodita', 'Ablandar al mercader', 'Un 10 % menos en los mercados.'],
    a_celos: ['afrodita', 'Sembrar celos', 'En la arena, tu rival pega un 15 % menos.'],
    a_oro: ['afrodita', 'Atraer regalos', '+15 % de dracmas en la caza.'],
    r_ojo: ['artemisa', 'Ver la debilidad', 'Haces un 15 % más a toda bestia que ya hayas vencido una vez.'],
    r_tiro: ['artemisa', 'Disparar certero', '+10 % de golpe crítico.'],
    r_paso: ['artemisa', 'Moverte sin ruido', '+8 % de esquiva.'],
    r_rastro: ['artemisa', 'Rastrear', 'Los jefes dejan más rastro.'],
    r_bosque: ['artemisa', 'Vivir del monte', 'Dos piezas más al recolectar.'],
    r_piel: ['artemisa', 'Guardar la piel', '+2 de defensa.'],
  };
  // Dos dioses que te favorecen a la vez, pese a rivalizar.
  DATA.duos = {
    presa: ['artemisa', 'afrodita', 'Presa encantada', '+10 % de esquiva y +10 % de crítico.'],
    espuma: ['poseidon', 'afrodita', 'Nacida de la espuma', 'Entre peleas de una cacería recuperas un quinto de tu vida.'],
  };
  DATA.rivalGod = { poseidon: 'atenea', afrodita: 'artemisa', artemisa: 'afrodita' };

  DATA.pantheon = {
    atenea: ['Atenea', 'Disputa a Poseidón más de una ciudad.'],
    hera: ['Hera', 'Argos es suya y lo recuerda.'],
    hermes: ['Hermes', 'Está en los cruces, sobre todo cuando pierdes el camino.'],
    hefesto: ['Hefesto', 'Los talleres humean en su nombre.'],
    hades: ['Hades', 'Nadie lo nombra. Todos le deben algo.'],
  };
  DATA.signs = {
    poseidon: ['Un caballo te mira desde la orilla y se va.', 'El pozo huele a sal.', 'La mar está lisa, pero tu copa tiembla.'],
    afrodita: ['Una paloma se posa en tu umbral.', 'Alguien te ha dejado una flor de mirto.', 'Dos desconocidos se reconcilian a tu paso.'],
    artemisa: ['La luna sigue clara ya de día.', 'Una cierva cruza sin mirarte.', 'Encuentras tu cuerda de arco tensada.'],
  };
  DATA.disguises = {
    poseidon: ['Un náufrago viejo pide pan junto a la puerta.', 'El náufrago era Poseidón.'],
    afrodita: ['Una anciana pide que le lleves el cántaro.', 'La anciana era Afrodita.'],
    artemisa: ['Una cazadora muda pide sitio junto a tu fuego.', 'La cazadora era Artemisa.'],
  };
  DATA.visits = {
    poseidon: ['La cama se mueve como una barca.', 'El suelo está mojado y no ha llovido.', 'Alguien enorme respira donde estaba la pared.', '«Me has nombrado muchas veces. Ahora contesta tú.»'],
    afrodita: ['Huele a mirto en plena noche.', 'La lámpara se enciende sola.', 'No puedes mirar de frente a quien se sienta a tu lado.', '«Me sirves bien. ¿Sabes lo que pides?»'],
    artemisa: ['Los perros callan todos a la vez.', 'La luna entra entera por la puerta.', 'Oyes una cuerda tensarse a tu espalda.', '«No te muevas. Quiero ver si tiemblas.»'],
  };
  // La prueba de la visita: nombre, vida, ataque, defensa, XP, dracmas, figura.
  DATA.trials = {
    poseidon: ['Toro salido del mar', 120, 17, 5, 120, 0, 'jabali'],
    afrodita: ['Sombra de tus celos', 100, 16, 4, 120, 0, 'sombra'],
    artemisa: ['Cierva de cuernos de oro', 90, 18, 6, 120, 0, 'lobo'],
  };
  DATA.champion = { poseidon: ['Campeón de Poseidón', 'vence al guardián de las cisternas'], afrodita: ['Campeón de Afrodita', 'vence a la lamia o sella un vínculo al máximo'], artemisa: ['Campeón de Artemisa', 'vence a la cerda de Cromión'] };
  DATA.powers = { poseidon: 'La ola', afrodita: 'La mirada', artemisa: 'La luna llena' };
  DATA.hidden = { name: 'Palemón', clues: 3, boon: 'El que recoge náufragos: caer ya no te cuesta dracmas.', hints: { oraculo: 'La Pitia menor nombra «al niño que el delfín dejó en el Istmo».', costa: 'Entre las algas hay un altar pequeño sin nombre.', mar: 'Un marinero jura que un muchacho lo sacó del agua.' } };
  if (typeof module !== 'undefined') module.exports = DATA;
})(this);
