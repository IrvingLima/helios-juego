// Etapa 10: Dioniso y Apolo completos, la carta del mar, la tripulación y las sagas de las islas.
(function (root) {
  const DATA = typeof module !== 'undefined' ? require('./data9.js') : root.DATA;

  Object.assign(DATA.gods, {
    dioniso: ['Dioniso', 'Vino, teatro, lo que se desata', 'No tiene un solo sitio: llega.', 'anfora'],
    apolo: ['Apolo', 'Medida, curación, profecía', 'Delos es su cuna y Delfos su boca.', 'lira'],
  });
  delete DATA.pantheon.dioniso;
  delete DATA.pantheon.apolo;
  Object.assign(DATA.boons, {
    d_tabas: ['dioniso', 'Suerte de taberna', 'Las tabas te pagan un cuarto más.'],
    d_furia: ['dioniso', 'El arrebato', '+3 de ataque.'],
    d_vida: ['dioniso', 'La viña', '+15 de vida máxima.'],
    d_danza: ['dioniso', 'La danza', '+8 % de esquiva.'],
    d_coro: ['dioniso', 'El coro', 'La tripulación pierde la mitad de moral.'],
    l_hierbas: ['apolo', 'Manos de curar', 'Las hierbas curan un 20 % más.'],
    l_arco: ['apolo', 'El arco que no yerra', '+1 de ataque y +5 % de crítico.'],
    l_luz: ['apolo', 'La medida', '+3 de defensa.'],
    l_salud: ['apolo', 'Salud', '+20 de vida máxima.'],
    l_vista: ['apolo', 'Ver a lo lejos', 'En el mar ves una casilla más allá.'],
  });
  Object.assign(DATA.boonStats, { d_furia: { atk: 3 }, d_vida: { maxHp: 15 }, d_danza: { dodge: 0.08 }, l_arco: { atk: 1, crit: 0.05 }, l_luz: { def: 3 }, l_salud: { maxHp: 20 } });
  Object.assign(DATA.verbBoon, { dioniso: 'd_tabas', apolo: 'l_hierbas' });
  Object.assign(DATA.rivalGod, { dioniso: 'apolo', apolo: 'dioniso' });
  Object.assign(DATA.signs, {
    dioniso: ['Una parra ha crecido en una noche.', 'El agua de tu odre sabe a vino.', 'Oyes flautas donde no hay nadie.'],
    apolo: ['Un cuervo blanco, o eso te parece.', 'Las cuerdas suenan solas al alba.', 'La fiebre de un vecino se corta cuando pasas.'],
  });
  Object.assign(DATA.disguises, {
    dioniso: ['Un extranjero de melena larga pide de beber.', 'El extranjero era Dioniso.'],
    apolo: ['Un pastor desafía tu forma de cantar.', 'El pastor era Apolo.'],
  });
  Object.assign(DATA.visits, {
    dioniso: ['Huele a mosto en toda la casa.', 'La hiedra sube por tu lanza.', 'Todos en la calle se ríen sin saber de qué.', '«¿Cuánto hace que no sueltas nada?»'],
    apolo: ['La luz entra antes de que salga el sol.', 'Callan los perros y los gallos.', 'Alguien afina una lira junto a tu cama.', '«Conócete. Luego pide.»'],
  });
  Object.assign(DATA.trials, {
    dioniso: ['Pantera del cortejo', 100, 20, 3, 120, 0, 'lobo'],
    apolo: ['Serpiente de la medida', 110, 17, 6, 120, 0, 'serpiente'],
  });
  Object.assign(DATA.champion, {
    dioniso: ['Campeón de Dioniso', 'lleva la moral de tu tripulación hasta arriba'],
    apolo: ['Campeón de Apolo', 'deja que se cumpla una profecía'],
  });
  Object.assign(DATA.powers, { dioniso: 'El tirso', apolo: 'La flecha' });

  // La carta: 7 columnas y 8 filas, con el norte arriba. # tierra, . mar, letras: lugares.
  DATA.chart = {
    grid: ['E.#Y...', '.T...M.', 'IK.#...', '..C.A..', '.Q#G.D.', 'O..S...', '.......', '.....R.'],
    places: {
      Y: ['yolco', 'port'], K: ['calidon', 'port'], C: ['corinto', 'port'], A: ['atenas', 'port'], G: ['argos', 'port'], S: ['esparta', 'port'],
      E: ['eea', 'isle'], M: ['lemnos', 'isle'], I: ['itaca', 'isle'], D: ['delos', 'isle'], O: ['ogigia', 'isle'], R: ['cnoso', 'isle'],
      T: ['lestrigones', 'hazard'], Q: ['caribdis', 'hazard'],
    },
  };
  DATA.hazards = { lestrigones: 'Lestrigones', caribdis: 'Caribdis' };
  DATA.winds = { N: 'hacia el norte', S: 'hacia el sur', E: 'hacia el este', O: 'hacia el oeste', '-': 'en calma' };
  DATA.food = { price: 3, base: 10, hold: 6, officer: 4 };
  // id: [nombre, oficio, ciudad, coste, qué hace, cuando habla]
  DATA.officers = {
    tifis: ['Tifis', 'Piloto', 'yolco', 90, 'Navegar contra el viento cuesta como sin él.', '«El viento no discute. Se rodea.»'],
    eufemo: ['Eufemo', 'Contramaestre', 'esparta', 80, '+4 de víveres en la bodega.', '«Contad los odres otra vez.»'],
    linceo: ['Linceo', 'Vigía', 'atenas', 80, 'Ve una casilla más allá.', '«Lo veo desde antes de que lo digáis.»'],
    orfeo: ['Orfeo', 'Cantor', 'calidon', 100, 'La tripulación pierde la mitad de moral.', '«Remad a este compás.»'],
    polites: ['Polites', 'Jefe de remo', 'corinto', 70, 'Huir de piratas y peligros sale mejor.', '«Mis hombres reman. No preguntan.»'],
  };
  DATA.shipUps = {
    velas: ['Vela mayor nueva', 150, 'Con el viento a favor no pasa el tiempo.'],
    bodega: ['Bodega ampliada', 100, '+6 de víveres.'],
    espolon: ['Espolón de bronce', 220, 'Los piratas se embisten y se saquean.'],
  };
  // id: [qué se ve, [opciones]]. Cada opción: [botón, frase]. Las consecuencias están en sea.js.
  DATA.seaEvents = {
    pecio: ['Un mástil asoma del agua.', [['Bucear', ''], ['Seguir', 'Que descansen.']]],
    mercante: ['Un mercante fenicio os hace señas.', [['Comprar cuatro víveres (16 dracmas)', ''], ['Seguir', 'Se despiden sin prisa.']]],
    piratas: ['Una vela negra cambia de rumbo hacia vosotros.', [['Plantar cara', ''], ['Pagar 40 dracmas', 'Cuentan las monedas y se van.'], ['Forzar los remos', '']]],
    naufrago: ['Un hombre abrazado a una tabla grita.', [['Subirlo a bordo', ''], ['Pasar de largo', 'Nadie mira atrás. Nadie habla en toda la tarde.']]],
    lestrigones: ['Un puerto en calma entre acantilados. Arriba hay gente demasiado grande.', [['Dejarles tributo (60 dracmas)', ''], ['Salir a remo antes de que os vean', '']]],
    caribdis: ['El mar se hunde en un embudo y vuelve a subir.', [['Aligerar: tirar víveres y carga', ''], ['Pasar pegados al borde', '']]],
  };
  // Lo que se ve cuando no pasa nada que decidir: [frase, efecto].
  DATA.sights = [
    ['Delfines junto a la proa. Alguien canta.', { morale: 6 }],
    ['Una tormenta corta os empapa los odres.', { food: -2, morale: -10 }],
    ['Flota un ánfora sellada. Dentro, aceite.', { gold: 15 }],
    ['Un islote con hierbas y ningún nombre.', { herb: 2 }],
    ['Aves de tierra pasan hacia el sur. Hay costa cerca.', {}],
    ['De noche el mar brilla bajo los remos.', { morale: 3 }],
    ['Restos de una hoguera en una roca. Aún templados.', {}],
    ['Un remo tallado con un nombre que nadie conoce.', { morale: -4 }],
    ['Calma chicha. Se cuentan historias de casa.', { morale: 4 }],
    ['Una ballena sopla lejos. Los viejos callan.', {}],
  ];

  Object.assign(DATA.sagas, {
    delos: {
      name: 'El suplicante de Delos', city: 'delos',
      acts: [
        { title: 'En el altar', text: 'Un hombre se abraza al altar. Tres marineros armados esperan fuera del recinto: aquí no se puede derramar sangre.',
          options: [
            ['Hablar por él ante los sacerdotes', 'Los marineros esperan dos días y se marchan. El hombre llora de vergüenza.', { kleos: 3, god: ['apolo', 100] }],
            ['Pagar su deuda', 'Cobran y se van sin saludar.', { cost: 90, god: ['apolo', 60] }],
            ['Sacarlo fuera del recinto', 'Lo entregas. No miras hacia dónde lo llevan.', { gold: 80, hubris: 2 }],
          ] },
      ],
    },
    lemnos: {
      name: 'El arquero de Lemnos', city: 'lemnos',
      acts: [
        { title: 'La cueva', text: 'Filoctetes lleva años solo, con una herida que hiede. Sus compañeros lo dejaron aquí. Tiene un arco que no falla.',
          options: [
            ['Curarlo con la tierra de la isla', 'Tarda semanas en apoyar el pie. Te mira como quien no esperaba a nadie.', { mat: { hierba: 4 }, kleos: 5 }],
            ['Pedirle el arco a cambio de comida', 'Come sin soltar el arco. Te lo niega y te da flechas viejas.', { item: 'diente' }],
            ['Dejarlo como estaba', 'Al zarpar lo oyes gritar tu nombre. No sabías que lo recordaba.', { gold: 30 }],
          ] },
      ],
    },
    laberinto: {
      name: 'El laberinto de Cnoso', city: 'cnoso',
      acts: [
        { title: 'El ovillo', text: 'Ariadna tiene un ovillo y condiciones. Sin hilo no se entra: nadie ha salido.',
          options: [
            ['Jurarle que la sacarás de Creta', 'Te ata el hilo a la muñeca sin sonreír.', { thread: true }],
            ['Comprarle el hilo', 'Pesa la plata. «Así no me debes nada, ni yo a ti.»', { cost: 120, thread: true }],
            ['Robárselo mientras duerme', 'Al alba sabe que fuiste tú y no lo dice.', { thread: true, hubris: 1 }],
          ] },
        { title: 'Lo que hay dentro', text: 'Recorrido el laberinto, algo respira en la sala del fondo.',
          options: [['Entrar en la sala', 'Sales siguiendo el hilo, con la cara negra de polvo.', { fight: 'minotauro', maze: true, kleos: 8, item: 'egida' }]] },
        { title: 'El hilo', text: 'En la playa, Ariadna mira el barco.', echo: ['Espera que cumplas.', 'No espera nada. Lo dijo.', 'Espera que le pidas perdón.'],
          options: [
            ['Llevarla contigo', 'Sube sin equipaje. Creta no la despide.', { kleos: 3, god: ['dioniso', 120] }],
            ['Zarpar sin ella', 'Su figura se queda en la arena hasta que deja de verse.', { gold: 100, hubris: 1 }],
            ['Devolverle el ovillo y preguntar qué quiere', 'Se queda. Quiere tiempo, y por una vez alguien se lo da.', { god: ['apolo', 80], kleos: 2 }],
          ] },
      ],
    },
    itaca: {
      name: 'El regreso', city: 'itaca',
      acts: [
        { title: 'El viejo remero', text: 'Un hombre de tu banco lleva veinte años fuera. Esta es su playa y no se atreve a bajar.',
          options: [
            ['Ir delante y anunciarle', 'En su casa hay gente comiendo que no es de su familia.', {}],
            ['Que entre disfrazado de mendigo', 'Nadie lo mira dos veces. Un perro viejo, sí.', {}],
          ] },
        { title: 'La casa ocupada', text: 'Los pretendientes llevan años a la mesa. El más grande se levanta.', echo: ['Saben que venís.', 'Nadie sospecha todavía.'],
          options: [
            ['Tensar el arco delante de todos', 'El grandón cae junto a la mesa. Los demás descubren que tienen prisa.', { fight: 'pretendiente', soften: [0, 1, 0.75], kleos: 5 }],
            ['Pactar que se vayan con los regalos', 'Se van cargados. La casa queda vacía y en pie.', { cost: 100 }],
          ] },
        { title: 'La que esperó', text: 'La mujer lo mira largo rato y no dice que lo conoce.',
          options: [
            ['Contar tú lo que hizo para volver', 'Escucha todo. Luego le pregunta a él por la cama, y él sabe contestar.', { kleos: 4, god: ['atenea', 60] }],
            ['Marcharte antes de que hablen', 'Desde el puerto ves que la lámpara sigue encendida.', { gold: 60, god: ['hermes', 60] }],
          ] },
      ],
    },
  });

  // Quedarse cuesta años. [años, texto, atributos, kleos]
  DATA.stays = {
    eea: [1, 'Circe te deja aprender de sus calderos. Un año entero, que parecen tres noches.', { mente: 2, gracia: 2 }, 0],
    ogigia: [7, 'Calipso no te retiene: solo te ofrece otro día. Aceptas dos mil quinientas veces.', { fuerza: 2, destreza: 2, voluntad: 2 }, -10],
  };
  DATA.maze = { rooms: 4, doors: ['la izquierda', 'el centro', 'la derecha'], clues: ['no corre el aire', 'hay polvo sin pisar', 'huele a cerrado', 'el hilo se engancha en huesos', 'no llega ningún eco'] };

  if (typeof module !== 'undefined') module.exports = DATA;
})(this);
