// Etapa 9: Atenea y Hermes con escalera completa, sagas, trabajos con juez, profecías y lecciones.
(function (root) {
  const DATA = typeof module !== 'undefined' ? require('./data8.js') : root.DATA;

  Object.assign(DATA.gods, {
    atenea: ['Atenea', 'Juicio, oficio, guerra medida', 'Escucha a quien piensa antes de golpear.', 'lechuza'],
    hermes: ['Hermes', 'Caminos, tratos, mensajes', 'Sus pilares de piedra guardan los cruces.', 'mapa'],
  });
  delete DATA.pantheon.atenea;
  delete DATA.pantheon.hermes;

  Object.assign(DATA.boons, {
    n_ojo: ['atenea', 'Leer al enemigo', 'Empiezas los duelos con 1 de ánimo.'],
    n_egida: ['atenea', 'Alzar la égida', '+3 de defensa.'],
    n_lanza: ['atenea', 'Golpe medido', '+2 de ataque y +5 % de crítico.'],
    n_calma: ['atenea', 'Cabeza fría', '+15 de vida máxima.'],
    h_paso: ['hermes', 'Paso sin huella', 'Ningún salteador te encuentra en el camino.'],
    h_pies: ['hermes', 'Sandalias ligeras', '+8 % de esquiva.'],
    h_ruta: ['hermes', 'Atajos', 'Los pasajes cuestan la mitad.'],
    h_bolsa: ['hermes', 'Bolsa sin fondo', '+15 % de dracmas en la caza.'],
    h_mano: ['hermes', 'Mano ligera', 'Una pieza más al recolectar.'],
  });
  DATA.boonStats = { n_egida: { def: 3 }, n_lanza: { atk: 2, crit: 0.05 }, n_calma: { maxHp: 15 }, h_pies: { dodge: 0.08 } };
  // Quien ganó el don suelto de antes lo conserva; ahora sale de la escalera.
  DATA.verbBoon = { atenea: 'n_ojo', hermes: 'h_paso' };
  Object.assign(DATA.rivalGod, { atenea: 'poseidon', hermes: 'artemisa' });
  Object.assign(DATA.signs, {
    atenea: ['Una lechuza te mira desde el alero.', 'Tu huso aparece devanado.', 'Sueñas la respuesta antes que la pregunta.'],
    hermes: ['Encuentras una moneda en un cruce.', 'El viento te trae tu nombre desde lejos.', 'Un desconocido te señala el camino y desaparece.'],
  });
  Object.assign(DATA.disguises, {
    atenea: ['Una tejedora pide que juzgues su labor.', 'La tejedora era Atenea.'],
    hermes: ['Un buhonero quiere cambiarte algo que no vale nada.', 'El buhonero era Hermes.'],
  });
  Object.assign(DATA.visits, {
    atenea: ['La lámpara arde sin consumir aceite.', 'Alguien ha ordenado tus armas.', 'Una sombra con yelmo cruza la pared.', '«He visto cómo decides. Explícame una.»'],
    hermes: ['La puerta está abierta y la tranca, puesta.', 'Tus sandalias han caminado solas.', 'Alguien cuenta monedas en la oscuridad.', '«Tengo prisa. Siempre. ¿Qué ofreces?»'],
  });
  Object.assign(DATA.trials, {
    atenea: ['Autómata de la diosa', 115, 16, 7, 120, 0, 'hombre'],
    hermes: ['Buey que camina hacia atrás', 95, 19, 4, 120, 0, 'jabali'],
  });
  Object.assign(DATA.champion, {
    atenea: ['Campeón de Atenea', 'lleva una saga hasta el final'],
    hermes: ['Campeón de Hermes', 'haz que un juez acepte un trabajo'],
  });
  Object.assign(DATA.powers, { atenea: 'La égida', hermes: 'El caduceo' });

  // Sagas: actos con opciones. [texto del botón, lo que pasa, efecto]. No caducan.
  DATA.sagas = {
    calidon: {
      name: 'La cacería de Calidón', city: 'calidon',
      acts: [
        { title: 'La llamada', text: 'El rey Eneo olvidó a Artemisa en las primicias, y un jabalí arrasa sus viñas. Han venido héroes de media Grecia. Los hermanos de la reina no quieren cazar junto a Atalanta.',
          options: [
            ['Cazar con Atalanta', 'Los tíos del príncipe escupen al suelo. Meleagro te lo agradece con los ojos.', { kleos: 1 }],
            ['Dejarla fuera', 'Atalanta se encoge de hombros y se va sola al monte. Los tíos te pagan la cortesía.', { gold: 60 }],
          ] },
        { title: 'El jabalí', text: 'Los perros callan junto al cauce seco. Ahí está.', echo: ['Atalanta se coloca a tu flanco y tensa: su flecha llegará antes que tú.', 'Sin Atalanta, nadie hiere primero.'],
          options: [['Salir a por el jabalí', 'La bestia cae entre las cañas.', { fight: 'jabali_calidon', kleos: 4, soften: [0, 0, 0.75] }]] },
        { title: 'El reparto', text: 'La piel vale más que el campo que salvasteis. Todos miran a quien dio el último golpe: tú.',
          options: [
            ['Dársela a Atalanta', 'Los tíos la arrancan de sus manos. Meleagro desenvaina. Dos hombres no vuelven a levantarse.', { kleos: 3 }],
            ['Dársela a los tíos', 'Se la llevan cantando. Meleagro no te dirige la palabra.', { gold: 90 }],
            ['Quedártela', 'Nadie te lo discute en voz alta. Nadie brinda contigo.', { item: 'coraza', hubris: 2 }],
            ['Colgarla en el templo de Artemisa', 'La diosa, por una vez, no pide nada más.', { god: ['artemisa', 120] }],
          ] },
        { title: 'El tizón', text: 'La reina Altea guarda un leño: mientras no arda entero, su hijo Meleagro vivirá.',
          echo: ['Sus hermanos han muerto por tu piel. Ella mira el fuego.', 'Sus hermanos se llevaron la piel. El leño sigue en el arcón.', 'Sus hermanos preguntan dónde está la piel. Ella, el fuego.', 'La piel cuelga en el santuario. El leño sigue en el arcón.'],
          options: [
            ['Entrar y quitarle el leño', 'Te quemas las manos. Meleagro vivirá, y su madre no volverá a hablarte.', { wounds: 0.4, kleos: 5 }],
            ['No es asunto tuyo', 'Te vas de Calidón antes de oler el humo.', { gold: 40 }],
            ['Pedir a Artemisa que baste', 'La ofrenda es cara. El leño se apaga solo, a medias.', { cost: 80, god: ['artemisa', 60], kleos: 2 }],
          ] },
      ],
    },
    esfinge: {
      name: 'La esfinge de Tebas', city: 'tebas',
      acts: [
        { title: 'El encargo', text: 'Creonte gobierna una ciudad que no sale de sus puertas. En el monte Ficio espera la esfinge y devora a quien no responde.',
          options: [
            ['Pedir paga por adelantado', 'Creonte cuenta las monedas despacio, para que todos lo vean.', { gold: 50 }],
            ['Ir sin pedir nada', 'La gente se asoma a las ventanas. Es la primera vez en meses.', { kleos: 3 }],
          ] },
        { title: 'La pregunta', text: '«Son dos hermanas. Una pare a la otra, y la que nace vuelve a parir a la primera. ¿Quiénes son?»',
          hint: 'Tiresias no ve, y por eso habla mucho de la luz.',
          options: [
            ['La guerra y la paz', '«No.» La zarpa te abre el hombro. Te deja huir para que lo pienses.', { wounds: 0.35, retry: true }],
            ['El día y la noche', 'La esfinge calla mucho rato. Después se arroja desde la roca.', { kleos: 5, god: ['atenea', 100] }],
            ['La vida y la muerte', '«Casi todos dicen eso.» La zarpa te abre el costado.', { wounds: 0.35, retry: true }],
            ['No responder y atacarla', 'La respuesta se la das con el hierro.', { fight: 'esfinge', kleos: 7 }],
            ['Ofrecerle tres colmillos y otro monte', 'Huele los colmillos, te mira y se va hacia el sur. Algún otro tendrá que contestarle.', { mat: { colmillo: 3 }, god: ['hermes', 100] }],
          ] },
        { title: 'La recompensa', text: 'Tebas abre las puertas. Creonte ofrece banquete, bolsa y un favor.', echo: [null, 'En la plaza repiten tu respuesta como si la hubieran pensado ellos.', null, 'Arrastran el cuerpo por la puerta Electra.', 'Unos pastores juran haberla visto viva, lejos.'],
          options: [
            ['La bolsa', 'Pesa. Creonte descansa: ya no te debe nada.', { gold: 150 }],
            ['Que escuchen a Tiresias', 'El viejo habla una tarde entera. Algunos hasta se quedan.', { kleos: 6, god: ['atenea', 60] }],
            ['Un arma del tesoro', 'Te dan una lanza que nadie se atrevía a tocar.', { item: 'corintia' }],
          ] },
      ],
    },
  };

  // Trabajos con juez: se vence y además se vence como manda. rule(d, ctx) con lo usado en el duelo.
  DATA.labors = {
    leon: { city: 'delfos', judge: 'Los anfictiones', name: 'El león de piel dura', foe: 'leon_piel', min: 6,
      rule: 'Sin cargar ni usar el don: a esa piel no la rompe la fuerza.', ok: (d) => !d.used.includes('carga') && !d.used.includes('don'), prize: { kleos: 4, gold: 70 } },
    aves: { city: 'delfos', judge: 'Los anfictiones', name: 'Las aves de bronce', foe: 'aves_bronce', min: 8,
      rule: 'En ocho turnos como mucho, antes de que levanten el vuelo.', ok: (d) => d.turn <= 8, prize: { kleos: 5, item: 'ojo' } },
    toro: { city: 'delfos', judge: 'Los anfictiones', name: 'El toro suelto', foe: 'toro_suelto', min: 10,
      rule: 'Háblale antes de tocarlo.', ok: (d) => d.used[0] === 'hablar', prize: { kleos: 7, item: 'kopis' } },
    cierva: { city: 'tegea', judge: 'La sacerdotisa de Artemisa', name: 'La cierva vedada', foe: 'cierva_arcadia', min: 4,
      rule: 'Sin nadie a tu lado. La diosa no admite partidas.', ok: (d, ctx) => !ctx.company, prize: { kleos: 3, god: ['artemisa', 80] } },
    erimanto: { city: 'tegea', judge: 'La sacerdotisa de Artemisa', name: 'El jabalí del Erimanto', foe: 'jabali_erimanto', min: 7,
      rule: 'Sin hierbas ni don: solo lo que traes en el cuerpo.', ok: (d) => !d.used.includes('hierbas') && !d.used.includes('don'), prize: { kleos: 5, item: 'aspis' } },
  };

  // Profecías de Delfos: frase oscura, lectura al cumplirse. kind decide qué se vigila.
  DATA.prophecies = [
    { kind: 'piel', text: '«Quien corre a cuatro patas te dejará su abrigo.»', reading: 'Era una piel. Siempre era una piel.' },
    { kind: 'ciudad', text: '«Dormirás donde hoy nadie sabe tu nombre.»', reading: 'Bastaba con marcharse.' },
    { kind: 'herida', text: '«Tu sombra se hará más corta antes de que caiga otra.»', reading: 'Te doblaste de dolor.' },
    { kind: 'fama', text: '«Tu nombre llegará antes que tus pies.»', reading: 'Ya hablaban de ti al llegar.' },
    { kind: 'oro', text: '«Pesará más tu mano que tu paso.»', reading: 'La bolsa, no el brazo.' },
    { kind: 'nivel', text: '«Serás el mismo y no serás el mismo.»', reading: 'Creciste sin darte cuenta.' },
  ];
  DATA.prophecyCost = 20;

  // Lecciones de Quirón en el Pelión. Para siempre.
  DATA.lessons = {
    hierbas: { name: 'Las hierbas del monte', text: 'Las hierbas curan un 20 % más.', mat: { hierba: 5 }, min: 1 },
    huellas: { name: 'Leer el rastro', text: 'Los jefes dejan más rastro.', mat: { piel: 4 }, min: 5 },
    calma: { name: 'Respirar antes del golpe', text: 'Empiezas los duelos con 1 de ánimo.', mat: { colmillo: 4 }, min: 8 },
  };

  if (typeof module !== 'undefined') module.exports = DATA;
})(this);
