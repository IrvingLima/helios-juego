// Los márgenes del mundo: solo se llega en expedición.
(function (root) {
  const DATA = typeof module !== 'undefined' ? require('./data12.js') : root.DATA;
  const { isle, person, hides, herbs, fights, bronze } = DATA.mk;

  // ---------- Temiscira (Amazonas) ----------
  DATA.addRegion({
    id: 'temiscira',
    cities: { temiscira: isle('Temiscira', ['bronce', 'colmillo'], [2.3, 1, 0.9, 0.8], ['xifos', 'pelta', 'coraza'], 'Un campamento que se llama ciudad. Nadie pregunta de dónde vienes, solo qué sabes hacer.',
      'Armeros y caballos, sin regateo.', 'Un altar de Ares con el filo mirando al suelo.', 'Se bebe de pie y se habla poco.', 'Una empalizada de troncos, con centinelas de verdad.') },
    enemies: {
      amazona_batidora: ['Amazona de la vanguardia', 170, 37, 9, 190, 70, 'hombre', 'bronce', 'Ataca siempre por la derecha: cúbrela.'],
      yegua_termodonte: ['Yegua del Termodonte', 160, 35, 8, 180, 40, 'centauro', 'piel', 'Se encabrita antes de cargar: golpea entonces.'],
      reina_amazona: ['Pentesilea, la de las flechas', 420, 41, 14, 1050, 340, 'hombre', 'bronce', 'Pelea por honor: si la desarmas sin matarla, afloja.'],
    },
    zones: {
      termodonte: { city: 'temiscira', name: 'Las orillas del Termodonte', level: '16-19', min: 16, enemies: ['amazona_batidora', 'yegua_termodonte', 'hoplita_aqueo'], boss: 'reina_amazona',
        gather: { bronce: 3, piel: 2 }, rarity: { poco: 20, raro: 50, epico: 30 }, pity: 'epico', text: 'Praderas anchas, hogueras y mujeres que no bajan la mirada.',
        reward: { rarity: 'epico', title: 'Quien miró a una amazona a los ojos', kleos: 12, god: 'ares' } },
    },
    duelScale: { reina_amazona: [2.2, 1.7] },
    bossRules: { reina_amazona: ['Cubre, cede un paso y devuelve el doble.', { guardia: 38 }] },
    people: {
      hipolita: person('Hipólita', 'Reina de las amazonas', 'temiscira', 'agora', 'lanza', [7, 3], 'Pulir un cinturón que no suelta', 'bronce',
        ['«Aquí mandamos las que lo merecemos. No es difícil de entender.»', '«Un hombre vino por mi cinto. Se fue con otra idea.»', '«Respeto al que viene a ver. Al que viene a llevarse, no.»'],
        ['Te mide la mano antes de dártela.', 'Te enseña a medir a un enemigo.', 'Habla de una hija.', 'Te devuelve el saludo, con la lanza.'],
        'Hebilla de cinto', ['Habría dado el cinto de buena gana; la pelea la sembró otra.', 60, 'Lo cuentas en los puertos.'], bronze(3, 7), ['«Vuelven las patrullas.»', '«Has hecho el camino. Eso cuenta.»']),
      melanipa: person('Melanipa', 'Domadora de yeguas', 'temiscira', 'puerta', 'arco', [6, 2], 'Cepillar a una yegua que muerde', 'piel',
        ['«Con los caballos se hace lo mismo que con la gente: se espera.»', '«Mi hermana no volvió de una escolta.»', '«Mira primero las patas. Las patas mienten menos.»'],
        ['Te sube a lomos sin avisar.', 'Te enseña a caer.', 'Calla un buen rato.', 'Te regala una crin trenzada.'],
        'Crin trenzada', ['Prefiere a las yeguas que a casi todas las amigas.', 35, 'Lo cuentas en la taberna.'], hides(3, 6), ['«Ha parido la baya.»', '«El viento huele a tormenta.»']),
    },
  });
  Object.assign(DATA.sagas, {
    temiscira: {
      name: 'El cinto de Hipólita', city: 'temiscira',
      acts: [
        { title: 'La petición', text: 'Una embajada micénica espera en la puerta. Piden el cinto de la reina como si fuera un préstamo.',
          options: [
            ['Interceder: que lo pidan con respeto', 'Hipólita escucha hasta el final. Luego mira a los micénicos de otra manera.', { kleos: 3, god: ['ares', 60] }],
            ['Mediar y cobrar una comisión', 'Todos cobran algo. Nadie queda contento.', { gold: 90 }],
            ['Callar y mirar', 'La reina no te pide nada. Tú tampoco.', {}],
          ] },
        { title: 'La emboscada', text: 'De noche, alguien prende las tiendas. La vanguardia sale a ciegas.', echo: ['Te creen de fiar.', 'Dudan de ti.', 'Ya te daban por ajeno.'],
          options: [['Pelear junto a la reina', 'Pentesilea llega al galope, con la ceja alzada.', { fight: 'reina_amazona', soften: [0, 0, 0.8], kleos: 8, god: ['artemisa', 80] }]] },
      ],
    },
  });
  Object.assign(DATA.items, { cinto_hipolita: ['Hacha de la reina', 'arma', 'legendario', { atk: 8, crit: 0.04 }] });
  DATA.history.cinto_hipolita = ['La empuñó Hipólita antes de que le pidieran el cinto.', 'Se la ofreció a una hija que no la quiso; acabó guardada entre mantas.', 'Te la dan porque no pediste nada que no supieras ganar.'];
  DATA.rites.temiscira = { city: 'temiscira', name: 'El juramento de la lanza', text: 'Clavas la lanza en el suelo, delante de todas. Nadie dice nada. Eso es un sí.',
    cost: { gold: 60, mat: { bronce: 2 } }, give: { attr: { fuerza: 1 }, kleos: 2, god: ['ares', 60] }, once: true, needs: 'welcome' };
  DATA.shapes.amazona_ofendida = { name: 'Brazo de amazona deshonrada', text: 'Te sacan a golpes del campamento. El brazo derecho tarda semanas en volver a obedecerte.', days: 5, stats: { atk: -2, dodge: 0.1 } };
  DATA.shapes.amazona_hermana = { name: 'Hermana de lanza', text: 'Te cortan el pelo y te dan una lanza. Algo cambia en cómo te ves los hombros.', days: 6, stats: { atk: 3, def: 1 } };
  DATA.expeditions.temiscira = {
    city: 'temiscira', name: 'A orillas del Termodonte', min: 16, days: 6, food: 10,
    text: 'Se cruza el Ponto hasta una costa que los mapas dibujan como un rumor. Allí gobiernan las mujeres y las armas no se regalan.',
    prep: {
      regalo: ['Llevar un regalo de bronce', { mat: { bronce: 4 } }, 'Entras como visita, no como asunto.'],
      yegua: ['Comprar una yegua mansa', { gold: 120 }, 'Llegas a caballo: te toman por jinete.'],
      escolta: ['Pagar un intérprete', { gold: 70 }, 'Sabrás qué decir y qué callar.'],
    },
    law: { text: 'La ley de la hospitalidad amazona: dos guerreras te reciben en la puerta, te piden el arma y no te la devuelven hasta que se te vea la cara.',
      options: [
        ['Entregar el arma con un regalo', 'Te la devuelven el último día, afilada. «Ahora sí eres visita.»', { good: true, prep: 'regalo', kleos: 2 }],
        ['Entregar el arma sin más ceremonia', 'La guardan hasta que te vas. Te llevas, eso sí, un cuenco de leche de yegua.', { good: true, prep: null }],
        ['Entrar armado, por si acaso', 'Se levantan todas a la vez. No hace falta que nadie hable.', { good: false, prep: null, shape: 'amazona_ofendida', chance: 0.2, hubris: 1 }],
      ] },
    prize: 'cinto_hipolita', consolation: { gold: 90, kleos: 1 },
  };

  // ---------- Hiperbórea ----------
  DATA.addRegion({
    id: 'hiperborea',
    cities: { hiperborea: isle('Hiperbórea', ['hierba', 'piel'], [0.8, 1.2, 1, 2.2], ['ojo', 'nudo', 'linotorax'], 'Sol que no se pone y gente que no discute. Dormir cuesta.',
      'Panes de miel y trueque sin cuentas.', 'Un templo redondo donde Apolo pasa los inviernos.', 'Cantan en lugar de brindar.', 'Un bosque de laureles al borde del hielo.') },
    enemies: {
      grifo_nieve: ['Grifo del Rífeo', 180, 39, 10, 205, 70, 'serpiente', 'colmillo', 'Guarda oro; se descuida si le enseñas brillo.'],
      arimaspo: ['Arimaspo tuerto', 170, 36, 9, 190, 60, 'hombre', 'piel', 'Un solo ojo: ataca desde el lado ciego.'],
      boreas_cuervo: ['Cuervo de Bóreas, viento con pico', 410, 40, 13, 1000, 330, 'sombra', 'colmillo', 'Arrecia y se agota: aguanta el primer soplo.'],
    },
    zones: {
      rifeo: { city: 'hiperborea', name: 'Montes Rifeos', level: '16-19', min: 16, enemies: ['grifo_nieve', 'arimaspo', 'oso'], boss: 'boreas_cuervo',
        gather: { hierba: 3, piel: 2 }, rarity: { poco: 25, raro: 50, epico: 25 }, pity: 'raro', text: 'Un sol bajo y plano ilumina picos que parecen de azúcar.',
        reward: { rarity: 'epico', title: 'Quien vio el sol sin ocaso', kleos: 12, god: 'apolo' } },
    },
    duelScale: { boreas_cuervo: [2.15, 1.65] },
    bossRules: { boreas_cuervo: ['Sopla fuerte y se queda sin aire.', { respiro: 20 }] },
    people: {
      abaris: person('Ábaris', 'Sacerdote del arco volador', 'hiperborea', 'templos', 'arco', [8, 3], 'Pulir una flecha de oro', 'hierba',
        ['«Una flecha lleva a quien la entiende.»', '«No como. Tampoco lo echo de menos.»', '«A Apolo le gusta que lo esperen.»'],
        ['Te sube a una flecha sin explicar cómo.', 'Te enseña a callar una hora.', 'Cuenta un viaje a Grecia.', 'Te da una pluma.'],
        'Pluma de oro', ['Cruzó el mundo sin tocar el suelo y desde entonces no soporta las botas.', 50, 'Lo cuentas en Delfos.'], herbs(3, 8), ['«Hay tormenta de nieve en el sur.»', '«Es hora de la danza.»']),
      himnodia: person('Himnodia', 'Cantora de ofrendas', 'hiperborea', 'agora', 'manto', [5, 4], 'Cantar sin cansarse', 'piel',
        ['«Aquí cantamos a los dioses. Ellos devuelven el favor, a veces.»', '«La noche nunca llega. A mí me da igual.»', '«No pido nada. Cuando lo pido, me lo dan.»'],
        ['Te marca el compás.', 'Te enseña un himno corto.', 'Habla de las ofrendas en paja.', 'Te canta sola.'],
        'Corona de laurel', ['Se aburre y no lo dice por educación.', 35, 'Lo cuentas en la taberna.'], hides(2, 7), ['«Han cambiado el himno.»', '«Falta una voz.»']),
    },
  });
  Object.assign(DATA.sagas, {
    hiperborea: {
      name: 'La ofrenda en paja', city: 'hiperborea',
      acts: [
        { title: 'El paquete', text: 'Llega un fardo envuelto en paja, con destino Delos. Los hiperbóreos lo dejan en tu barco sin preguntar si quieres.',
          options: [
            ['Prometer entregarlo tal cual', 'Ábaris asiente, aliviado. No dice nada más.', { kleos: 2, god: ['apolo', 70] }],
            ['Abrirlo por curiosidad', 'Dentro hay un pan y una piedra tibia. Los vuelves a envolver mal.', { gold: 40, hubris: 1 }],
            ['Cobrar el flete', 'Aceptan. El pan que llega a Delos sabe un poco menos.', { gold: 70 }],
          ] },
        { title: 'La nieve', text: 'En la ladera, el viento te sopla el fardo de las manos. Algo con alas lo mira.', echo: ['El dios sabe que lo llevabas bien.', 'El dios lo notó.', 'Nadie te vigila, pero lo notas.'],
          options: [['Defender la ofrenda', 'El cuervo se retira con una pluma menos y tú con la ofrenda intacta.', { fight: 'boreas_cuervo', soften: [0, 0, 0.8], kleos: 8, god: ['apolo', 80] }]] },
      ],
    },
  });
  Object.assign(DATA.items, { pluma_apolo: ['Amuleto de la pluma de oro', 'amuleto', 'legendario', { hp: 30, def: 2, crit: 0.04 }] });
  DATA.history.pluma_apolo = ['La llevó Ábaris por todo el mundo sobre una flecha que no caía.', 'La dejó caer en el Ponto al discutir con un marino; un delfín la devolvió.', 'Ahora brilla en tu cuello sin pedirte permiso.'];
  DATA.rites.hiperborea = { city: 'hiperborea', name: 'El himno del sol sin ocaso', text: 'Cantas con ellos hasta que el sueño no te alcanza. No sabes cuántos días pasan. Sales más ligero.',
    cost: { gold: 40, mat: { hierba: 2 } }, give: { attr: { gracia: 1 }, kleos: 2, heal: true, god: ['apolo', 80] }, once: true, needs: 'welcome' };
  DATA.shapes.ceguera_dorada = { name: 'Ojos de sol', text: 'Miras el sol sin protegerte. Tardas una semana en ver los colores bien.', days: 5, stats: { dodge: 0.1, maxHp: -10, atk: -1 } };
  DATA.shapes.hijo_de_apolo = { name: 'Aire de hiperbóreo', text: 'Tu respiración se alarga. Los golpes llegan lentos.', days: 6, stats: { maxHp: 20, dodge: 0.05, crit: 0.05 } };
  DATA.expeditions.hiperborea = {
    city: 'hiperborea', name: 'Al norte del viento norte', min: 17, days: 8, food: 12,
    text: 'Se va más allá de Bóreas, donde el hielo se vuelve sol. El camino es largo y nadie lo explica bien.',
    prep: {
      abrigo: ['Comprar pieles de abrigo', { mat: { piel: 4 } }, 'Resistes el frío sin gastar tanto.'],
      miel: ['Llevar miel y pan', { gold: 60 }, 'Ofrenda de visita: ellos comparten, tú también.'],
      guia: ['Contratar un guía del norte', { gold: 110 }, 'Sabes cuándo callar y cuándo cantar.'],
    },
    law: { text: 'La hospitalidad hiperbórea es tranquila: te dan un lecho y una canción, y esperan que no pidas nada que no te hayan ofrecido.',
      options: [
        ['Cantar con ellos, con miel en las manos', 'Te dan un puesto en el coro. Apolo, de paso, te mira.', { good: true, prep: 'miel', kleos: 2 }],
        ['Esperar a que te ofrezcan', 'Tardan dos días. Sin prisa, te dan un cuenco de leche y una cama.', { good: true, prep: null }],
        ['Pedir directamente el amuleto', 'Se hace un silencio largo. Alguien deja de cantar.', { good: false, prep: null, shape: 'ceguera_dorada', chance: 0.15, hubris: 1 }],
      ] },
    prize: 'pluma_apolo', consolation: { gold: 100, kleos: 2 },
  };

  // ---------- Etiopía ----------
  DATA.addRegion({
    id: 'etiopia',
    cities: { etiopia: isle('Etiopía', ['hierba', 'piel'], [1, 1.3, 1, 2.4], ['linotorax', 'pelta', 'coraza'], 'Un banquete sin fin, y siempre sobra pan.',
      'Mercado de frutas que no conoces.', 'Un altar donde los dioses vienen a cenar.', 'La mesa tiene tu nombre, aunque no lo hayas dicho.', 'Una puerta abierta en un muro sin guardias.') },
    enemies: {
      gigante_nilo: ['Cazador del Océano', 175, 36, 10, 195, 65, 'hombre', 'piel', 'Rehuye el sol del mediodía.'],
      esfinge_menor: ['Esfinge menor', 165, 38, 9, 190, 70, 'serpiente', 'colmillo', 'Pregunta antes de atacar: contesta y duda.'],
      memnon: ['Memnón, rey de la aurora', 440, 42, 15, 1150, 380, 'hombre', 'bronce', 'Su madre llora cada amanecer: tarda en golpear fuerte.'],
    },
    zones: {
      aurora: { city: 'etiopia', name: 'Tierra de la aurora', level: '16-19', min: 16, enemies: ['gigante_nilo', 'esfinge_menor', 'saqueador_delta'], boss: 'memnon',
        gather: { hierba: 3, piel: 2 }, rarity: { poco: 15, raro: 55, epico: 30 }, pity: 'epico', text: 'Campos que huelen a pan y a un sol que se acaba de levantar.',
        reward: { rarity: 'epico', title: 'Quien comió con los dioses', kleos: 12, god: 'demeter' } },
    },
    duelScale: { memnon: [2.3, 1.75] },
    bossRules: { memnon: ['Armadura divina: pega y se cubre.', { guardia: 45 }] },
    people: {
      memnon_escriba: person('Tauro', 'Escriba del banquete', 'etiopia', 'agora', 'manto', [9, 4], 'Anotar quién comió qué', 'hierba',
        ['«Aquí todo está bien. Es la ley.»', '«Los dioses vienen y nadie pregunta cuándo se van.»', '«Un irreprochable no lo sabe. Eso lo hace irreprochable.»'],
        ['Te acerca una silla.', 'Te enseña un libro sin letras.', 'Habla de los dioses que pasaron.', 'Te guarda un asiento.'],
        'Tablilla de arcilla', ['El orden lo guarda él, aunque diga que no.', 45, 'Lo cuentas donde te pregunten.'], herbs(4, 8), ['«El banquete empieza al alba.»', '«Han venido invitados.»']),
      eos_nodriza: person('Mara', 'Nodriza de la aurora', 'etiopia', 'templos', 'manto', [5, 2], 'Lavar el rostro de una estatua', 'piel',
        ['«El rey es hijo de la luz. Y de la tristeza.»', '«La aurora llora un poco cada día.»', '«No cuentes lo que te enseñé.»'],
        ['Te seca los pies.', 'Te enseña un canto.', 'Calla un rato.', 'Te da un pañuelo.'],
        'Pañuelo húmedo', ['Lloró al hijo de otra aunque no era suyo.', 40, 'Lo cuentas en la taberna.'], hides(2, 6), ['«Ha llorado esta mañana.»', '«La aurora llega tarde.»']),
    },
  });
  Object.assign(DATA.sagas, {
    etiopia: {
      name: 'La mesa del sol', city: 'etiopia',
      acts: [
        { title: 'El banquete', text: 'Zeus y los demás comen en Etiopía doce días. Te sientan lejos de la cabecera y sin pedirte nada.',
          options: [
            ['Servir la mesa en silencio', 'Nadie te da las gracias. Alguien se acuerda.', { kleos: 3, god: ['zeus', 60] }],
            ['Escuchar lo que se dice', 'Oyes cosas que no te convienen. Te las quedas.', { god: ['hermes', 70] }],
            ['Pedir un favor a los dioses', 'Te lo conceden con una sonrisa fina. Cuesta caro.', { cost: 80, hubris: 1 }],
          ] },
        { title: 'La espiga', text: 'Deméter anda cerca, con una espiga sin dueño. Pregunta qué traes de vuelta.', echo: ['Te ve como a un servidor.', 'Te ve atento.', 'Te ve pedigüeño.'],
          options: [['Dejar una ofrenda de grano', 'Te mira. Se lleva la mitad y deja la otra con un guiño.', { mat: { hierba: 3 }, kleos: 5, god: ['demeter', 120] }],
            ['Marcharte con las manos vacías', 'No pasa nada. Tampoco pasa nada bueno.', {}]] },
      ],
    },
  });
  Object.assign(DATA.items, { escudo_memnon: ['Égida de la aurora', 'escudo', 'legendario', { def: 9, hp: 18 }] });
  DATA.history.escudo_memnon = ['Lo llevó Memnón a Troya, con la armadura que le forjó Hefesto.', 'Aquiles lo mató y su madre lloró sobre este escudo hasta que se volvió rocío.', 'Te lo dan en la mesa de los dioses, aún húmedo.'];
  DATA.rites.etiopia = { city: 'etiopia', name: 'La mesa de las espigas', text: 'Compartes el pan del banquete. Deméter se acuerda de quien no se lo guarda.',
    cost: { gold: 50, mat: { hierba: 3 } }, give: { attr: { voluntad: 1 }, kleos: 2, upgrade: 'armadura', god: ['demeter', 100] }, once: true, needs: 'welcome' };
  DATA.shapes.hambre_de_banquete = { name: 'Hambre del que comió demasiado', text: 'Tragas de más. Tu cuerpo no sabe ya qué es suficiente.', days: 5, stats: { maxHp: -10, def: -1, dodge: 0.1 } };
  DATA.shapes.irreprochable = { name: 'Irreprochable', text: 'Nadie te mira mal. Tus pasos dejan de dudar.', days: 7, stats: { def: 3, maxHp: 15 } };
  DATA.expeditions.etiopia = {
    city: 'etiopia', name: 'Los irreprochables', min: 16, days: 7, food: 9,
    text: 'Se baja hasta donde el mar se acaba y el sol sale primero. Hay un banquete y no está claro quién lo paga.',
    prep: {
      grano: ['Llevar un saco de grano', { mat: { hierba: 4 } }, 'Una ofrenda a Deméter, por si acaso.'],
      regalo: ['Comprar telas finas', { gold: 90 }, 'Entras como invitado de peso.'],
      guia: ['Contratar un guía del Nilo', { gold: 70 }, 'Conocerá la mesa y sus normas.'],
    },
    law: { text: 'La hospitalidad etíope es una mesa: te sientan, te sirven, y esperan que no hables de lo que no te han ofrecido.',
      options: [
        ['Dejar el grano en la mesa de los dioses', 'Deméter lo ve y sonríe. «Vuelve con espiga, que huele bien.»', { good: true, prep: 'grano', kleos: 3 }],
        ['Sentarte donde te pongan y comer', 'Nadie te dice nada. Te llevas un trozo de pan seco y una mirada amable.', { good: true, prep: null }],
        ['Pedir la mejor silla', 'Te la dan. Nadie vuelve a dirigirte la palabra en toda la cena.', { good: false, prep: null, shape: 'hambre_de_banquete', chance: 0.2, hubris: 2 }],
      ] },
    prize: 'escudo_memnon', consolation: { gold: 80, kleos: 2 },
  };

  // ---------- Jardín de las Hespérides ----------
  DATA.addRegion({
    id: 'hesperides',
    cities: { hesperides: isle('Jardín de las Hespérides', ['hierba', 'colmillo'], [1, 1, 1.3, 2.0], ['ojo', 'nudo', 'xifos'], 'Un huerto que suena. Cuesta recordar por qué viniste.',
      'Frutos de tamaño sospechoso.', 'Un altar donde Hera deja sus manzanas.', 'Se bebe néctar, y no se paga.', 'Una puerta con un dragón enroscado.') },
    enemies: {
      centinela_ladon: ['Serpiente guardiana menor', 180, 38, 10, 200, 70, 'serpiente', 'colmillo', 'Se encoge cuando huele a manzana.'],
      sombra_atlante: ['Sombra de atlante', 165, 36, 9, 185, 55, 'sombra', 'bronce', 'Mira al cielo: ataca por debajo.'],
      ladon: ['Ladón, el dragón de cien cabezas', 450, 43, 15, 1100, 390, 'serpiente', 'colmillo', 'Cien cabezas y un solo tronco: ataca el centro.'],
    },
    zones: {
      huerto: { city: 'hesperides', name: 'El huerto del ocaso', level: '16-19', min: 16, enemies: ['centinela_ladon', 'sombra_atlante', 'guardia_colco'], boss: 'ladon',
        gather: { hierba: 3, colmillo: 2 }, rarity: { poco: 15, raro: 50, epico: 35 }, pity: 'epico', text: 'Un jardín que vive del último sol, bajo el hombro de un titán.',
        reward: { rarity: 'epico', title: 'Quien probó la manzana', kleos: 12, god: 'hera' } },
    },
    duelScale: { ladon: [2.2, 1.65] },
    bossRules: { ladon: ['Enrosca el cuerpo y espera.', { carga: 45 }] },
    people: {
      atlas: person('Atlante', 'Titán que sostiene el cielo', 'hesperides', 'puerta', 'manto', [8, 3], 'Cargar con el cielo', 'bronce',
        ['«No me pidas que lo suelte. Me lo piden todos.»', '«Antes era más joven. Y el cielo, más ligero.»', '«Si quieres una manzana, pide con respeto. Si no, con paciencia.»'],
        ['Te mira desde arriba.', 'Te cuenta una guerra.', 'Se sienta, y el cielo se sienta con él.', 'Te saluda con un gesto que hace temblar el cielo.'],
        'Guijarro de cielo', ['Lleva siglos y ya no sabe si ayuda a alguien.', 60, 'Lo cuentas donde hay dioses.'], bronze(3, 8), ['«Hoy hay viento.»', '«El cielo pesa más de noche.»']),
      egle: person('Egle', 'Hespéride', 'hesperides', 'taberna', 'manto', [6, 1], 'Contar manzanas en voz baja', 'hierba',
        ['«Somos cuatro. A veces tres. No preguntes.»', '«Cantamos mientras Ladón duerme.»', '«Una manzana de menos duele más que una de más.»'],
        ['Te alcanza un fruto sin decirte qué es.', 'Te canta una estrofa.', 'Calla sobre algo.', 'Te da un hueso de manzana.'],
        'Hueso de manzana', ['Ya robó una manzana, hace mucho, y nadie lo sabe.', 40, 'Lo cuentas en la taberna.'], herbs(3, 7), ['«Faltan manzanas.»', '«Cantamos esta noche.»']),
    },
  });
  Object.assign(DATA.sagas, {
    hesperides: {
      name: 'La manzana de oro', city: 'hesperides',
      acts: [
        { title: 'El cielo', text: 'Atlante te propone sostener el cielo un momento mientras él coge unas manzanas. Dice que será breve.',
          options: [
            ['Cargar tú el cielo', 'Pesa más de lo que parece. Tus rodillas lo recuerdan.', { kleos: 3, god: ['hera', 60] }],
            ['Decirle que él vaya, tú vigilas', 'Atlante se encoge de hombros. La manzana llegará, o no.', {}],
            ['Engañarlo con una excusa', 'Te mira, no dice nada y se da la vuelta. Arriba, algo cruje.', { gold: 60, hubris: 2 }],
          ] },
        { title: 'El dragón', text: 'Ladón levanta cabezas. La hespéride calla; Atlante, ya de vuelta, también.', echo: ['El titán te debe una.', 'El titán no te dice nada.', 'El titán te mira con desgana.'],
          options: [['Enfrentar al dragón', 'Ladón se enrosca y cae. La manzana espera, sin mérito.', { fight: 'ladon', soften: [0, 0, 0.8], kleos: 8, god: ['hera', 80] }]] },
      ],
    },
  });
  Object.assign(DATA.items, { manzana_hesperides: ['Manzana de oro, engarzada', 'amuleto', 'legendario', { hp: 30, def: 2 }] });
  DATA.history.manzana_hesperides = ['La guardaban las hespérides; Hera la había recibido de regalo de bodas.', 'Una disputa por ella empezó una guerra de la que nadie quiere hablar.', 'Ya no es de nadie. Se ha quedado en tu bolsa por costumbre.'];
  DATA.rites.hesperides = { city: 'hesperides', name: 'La estrofa de las hespérides', text: 'Cantas con ellas un verso que no entiendes. Algo en ti afloja y se endurece a la vez.',
    cost: { gold: 60, mat: { hierba: 2 } }, give: { attr: { carisma: 1 }, kleos: 2, shape: 'sabor_de_oro', god: ['hera', 80] }, once: true, needs: 'welcome' };
  DATA.shapes.sabor_de_oro = { name: 'Sabor de oro', text: 'Te sabe todo a manzana. La piel se te vuelve fina y un poco dorada.', days: 6, stats: { crit: 0.06, atk: 2, maxHp: 10 } };
  DATA.shapes.tentacion_de_ladon = { name: 'Escamas de dragón', text: 'Quisiste tocar lo prohibido. Te salen escamas en las manos, torpes y ásperas.', days: 5, stats: { atk: -2, def: 2 } };
  DATA.expeditions.hesperides = {
    city: 'hesperides', name: 'El huerto del ocaso', min: 17, days: 8, food: 11,
    text: 'Se navega hacia donde se pone el sol y el mar se acaba, bajo la sombra de Atlante.',
    prep: {
      antidoto: ['Preparar un antídoto', { mat: { hierba: 4 } }, 'Ladón ya no te asusta tanto, aunque te siga mirando.'],
      regalo: ['Llevar miel y vino', { gold: 90 }, 'Las hespérides aceptan bien a los que traen algo.'],
      guia: ['Pagar a un marino de Gades', { gold: 70 }, 'Sabrá dónde fondear sin que Ladón se entere.'],
    },
    law: { text: 'La ley del jardín: nada se toma, todo se acepta. Las hespérides ofrecen, tú aceptas; no hay otra puerta.',
      options: [
        ['Aceptar la manzana con el antídoto en la mano', 'Ladón levanta una cabeza, huele el antídoto y se aparta.', { good: true, prep: 'antidoto', kleos: 3 }],
        ['Esperar a que te la ofrezcan', 'Es un día entero. Te dan una manzana y un cuenco de néctar.', { good: true, prep: null }],
        ['Arrancar tú la manzana', 'Ladón levanta todas las cabezas. Las hespérides miran para otro lado.', { good: false, prep: null, shape: 'tentacion_de_ladon', chance: 0.2, hubris: 2 }],
      ] },
    prize: 'manzana_hesperides', consolation: { gold: 100, kleos: 2 },
  };
})(this);
