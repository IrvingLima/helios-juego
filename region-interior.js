// Grecia interior: Delfos, Tebas, Calidón, Arcadia (Tegea) y el Pelión (Yolco).
(function (root) {
  const DATA = typeof module !== 'undefined' ? require('./data.js') : root.DATA;

  const places = (agora, templos, gimnasio, puerto, taberna, taller, casa, puerta) => ({ agora, templos, gimnasio, puerto, taberna, taller, casa, puerta });
  const sells = (bronce, piel, colmillo, hierba) => ({ bronce, piel, colmillo, hierba });
  const person = (name, role, city, place, figure, when, together, gift, talk, scenes, keepsake, secret, promise, letters) => ({
    name, role, city, place, figure, when, with: together, gift, talk, scenes, keepsake, secret, promise, letters,
    perks: ['Te cuenta cómo van las cosas aquí.', 'Te da un recuerdo.', 'Te confía un secreto.', 'Sellas el vínculo: +2 de kleos.'],
  });

  DATA.addRegion({
    id: 'delfos',
    cities: {
      delfos: { name: 'Delfos', pos: [104, 48], buys: ['hierba', 'piel'], sell: sells(1.2, 1.1, 1.3, 0.8), wares: ['arco', 'linotorax', 'ojo', 'nudo'], note: 'Peregrinos con prisa y respuestas sin ella.',
        places: places('Exvotos a buen precio, o eso dicen.', 'El templo de Apolo. La Pitia habla si pagas y esperas.', 'Los jueces de los trabajos entrenan la mirada.', 'El puerto de Cirra queda cuesta abajo.', 'Cada mesa interpreta un oráculo distinto.', 'Fundidores de trípodes votivos.', 'Un catre en la casa de los peregrinos.', 'El camino sube entre rocas brillantes.') },
    },
    routes: {
      golfo: { name: 'Travesía del golfo de Crisa', ends: ['corinto', 'delfos'], days: 2, cost: 12, ambush: 0.12, foes: ['bandido'], text: 'En barca hasta Cirra y luego a pie.' },
      focide: { name: 'Camino de Fócide', ends: ['delfos', 'tebas'], days: 1, cost: 0, ambush: 0.25, foes: ['bandido'], text: 'Pasa por el cruce de tres caminos.' },
    },
    enemies: {
      sierpe: ['Sierpe del Parnaso', 62, 16, 4, 48, 10, 'serpiente', 'colmillo', 'Antes de morder se recoge.'],
      expoliador: ['Ladrón de exvotos', 58, 17, 3, 46, 28, 'hombre', 'bronce', 'Huye con las manos llenas.'],
      cria_piton: ['La cría de Pitón', 190, 22, 6, 300, 110, 'serpiente', 'colmillo', 'Cambia de piel: ahí no tiene escamas.'],
      leon_piel: ['El león de piel dura', 130, 22, 8, 150, 0, 'lobo', 'piel', 'El hierro resbala en el lomo.'],
      aves_bronce: ['Las aves de bronce', 120, 28, 5, 200, 0, 'sombra', 'bronce', 'Temen el ruido.'],
      toro_suelto: ['El toro suelto', 210, 30, 7, 260, 0, 'jabali', 'piel', 'Fue manso una vez.'],
    },
    zones: {
      parnaso: { city: 'delfos', name: 'Laderas del Parnaso', level: '5-8', min: 5, enemies: ['sierpe', 'expoliador', 'lobo'], boss: 'cria_piton',
        gather: { hierba: 2, bronce: 1 }, rarity: { comun: 25, poco: 40, raro: 35 }, pity: 'raro', text: 'Cuevas, pinos y humo que no es de fuego.',
        reward: { rarity: 'raro', title: 'Guardián del ombligo', kleos: 5, god: 'atenea' } },
    },
    duelScale: { cria_piton: [2, 1.75], leon_piel: [2, 1.6], aves_bronce: [1.8, 1.5], toro_suelto: [2, 1.6] },
    bossRules: { cria_piton: ['Se enrosca: guarda mucho.', { guardia: 45 }] },
    people: {
      aristonice: person('Aristónice', 'Sirvienta de la Pitia', 'delfos', 'templos', 'manto', [5, 3], 'Barrer el laurel antes del alba', 'hierba',
        ['«La pregunta importa más que la respuesta.»', '«No me mires a mí: yo solo barro.»', '«Los reyes preguntan lo mismo que los pastores, con más oro.»'],
        ['Te deja la sombra del laurel.', 'Te cuenta qué peregrinos vuelven.', 'Cierra la puerta antes de hablar.', 'Te corta una rama que no debería cortar.'],
        'Hoja de laurel prensada', ['A veces el dios no dice nada y alguien tiene que decirlo.', 40, 'Lo cuentas a los peregrinos.'],
        { text: 'Tráeme dos hierbas para la pila de agua.', kind: 'mat', mat: 'hierba', n: 2, days: 6 }, ['«Hoy el humo sube torcido.»', '«Han preguntado por ti. No he contestado.»']),
      meges: person('Meges', 'Juez de los trabajos', 'delfos', 'gimnasio', 'manto', [6, 4], 'Revisar cómo cayó cada bestia', 'bronce',
        ['«Vencer lo hace cualquiera con suerte.»', '«Me importa el cómo. El qué ya lo veo.»', '«He rechazado a hijos de reyes. Duermo bien.»'],
        ['Te mira las manos.', 'Te discute un golpe que no vio.', 'Admite una sentencia injusta.', 'Te pide que juzgues tú.'],
        'Guijarro blanco de voto', ['Aceptó un trabajo mal hecho a cambio de un campo.', 60, 'Lo cuentas a la anfictionía.'],
        { text: 'Gana tres peleas en seis días. Quiero verte entero.', kind: 'victorias', n: 3, days: 6 }, ['«Hay trabajo para quien escuche las reglas.»', '«Sigo pensando en tu último golpe.»']),
    },
  });

  DATA.addRegion({
    id: 'tebas',
    cities: {
      tebas: { name: 'Tebas', pos: [222, 34], buys: ['bronce', 'colmillo'], sell: sells(1.6, 1.2, 1.4, 1.1), wares: ['xifos', 'pelta', 'coraza', 'nudo'], note: 'Siete puertas y ninguna abierta de buena gana.',
        places: places('Grano caro desde que no se sale.', 'En la Cadmea se ofrece con las puertas cerradas.', 'Entrenan para huir corriendo, por si acaso.', 'No hay mar. Hay un río que todos mencionan.', 'Todos tienen un primo que casi acertó.', 'Armeros con más encargos que bronce.', 'Un cuarto junto a la puerta Electra.', 'El monte Ficio se ve desde aquí.') },
    },
    routes: { citeron: { name: 'Paso del Citerón', ends: ['atenas', 'tebas'], days: 1, cost: 0, ambush: 0.3, foes: ['lobo', 'bandido'], text: 'Monte de leñadores y cosas peores.' } },
    enemies: {
      sembrado: ['Hombre sembrado', 112, 23, 6, 92, 22, 'hombre', 'bronce', 'Pelea contra cualquiera, incluso los suyos.'],
      perra_ficio: ['Perra del Ficio', 104, 25, 4, 90, 14, 'lobo', 'colmillo', 'Caza en silencio por la izquierda.'],
      zorra_teumesia: ['La zorra de Teumeso', 230, 26, 6, 420, 160, 'lobo', 'piel', 'No se deja alcanzar: fíntala.'],
      esfinge: ['La esfinge', 250, 28, 7, 450, 0, 'centauro', 'colmillo', 'Si la haces dudar, baja la guardia.'],
    },
    zones: {
      ficio: { city: 'tebas', name: 'Monte Ficio', level: '7-10', min: 7, enemies: ['sembrado', 'perra_ficio', 'satiro'], boss: 'zorra_teumesia',
        gather: { bronce: 2, colmillo: 1 }, rarity: { comun: 10, poco: 40, raro: 40, epico: 10 }, pity: 'raro', text: 'Huesos al sol y pastores que ya no suben.',
        reward: { rarity: 'raro', title: 'Más rápido que la zorra', kleos: 6, god: 'hermes' } },
    },
    duelScale: { zorra_teumesia: [2, 1.7], esfinge: [2.1, 1.7] },
    bossRules: { zorra_teumesia: ['Esquiva y espera: guarda a menudo.', { guardia: 45 }], esfinge: ['Piensa antes de golpear: toma aliento a menudo.', { respiro: 30 }] },
    people: {
      tiresias: person('Tiresias', 'Adivino ciego', 'tebas', 'templos', 'manto', [5, 4], 'Escuchar pájaros y decirle cuáles son', 'hierba',
        ['«No hace falta ver para saber que dudas.»', '«Cuando no hay sol, lo recuerdo. Cuando lo hay, también.»', '«Los reyes me llaman tarde.»'],
        ['Te pide que describas el cielo.', 'Te reconoce por el paso.', 'Cuenta lo que vio por última vez.', 'Te pone la mano en la cara para recordarte.'],
        'Pluma de ave agorera', ['Algunos días los pájaros no le dicen nada, y lo disimula.', 45, 'Lo cuentas en el ágora.'],
        { text: 'Tráeme tres hierbas para los ojos.', kind: 'mat', mat: 'hierba', n: 3, days: 7 }, ['«Ha pasado un bando de grullas. Ven.»', '«Sé que no vienes hoy.»']),
      manto: person('Manto', 'Hija del adivino', 'tebas', 'agora', 'manto', [6, 5], 'Guiar a su padre hasta la puerta', 'piel',
        ['«Mi padre ve el futuro. Yo veo el escalón.»', '«Aquí se vende miedo al peso.»', '«Algún día me iré por una de las siete.»'],
        ['Te cobra el doble, y luego no.', 'Te pide que vigiles a su padre.', 'Habla de irse de Tebas.', 'Te enseña la puerta que usará.'],
        'Cordón de guiar', ['Ya lee los pájaros mejor que su padre.', 40, 'Se lo cuentas a él.'],
        { text: 'Tráeme dos pieles para el invierno.', kind: 'mat', mat: 'piel', n: 2, days: 6 }, ['«Mi padre pregunta por ti.»', '«He vendido el manto viejo. Ya queda menos.»']),
    },
  });

  DATA.addRegion({
    id: 'calidon',
    cities: {
      calidon: { name: 'Calidón', pos: [30, 64], buys: ['piel', 'colmillo'], sell: sells(1.3, 0.9, 1.8, 1.3), wares: ['fresno', 'arco', 'cuero', 'nudo'], note: 'Viñas pisoteadas y huéspedes con lanza.',
        places: places('Se vende lo que el jabalí dejó.', 'El altar de Artemisa huele a disculpa.', 'Lleno de forasteros comparando cicatrices.', 'El Eveno baja turbio.', 'Cada héroe cuenta su propia cacería.', 'Se afilan puntas sin descanso.', 'El rey te cede un rincón del mégaron.', 'Los campos, con surcos que no son de arado.') },
    },
    routes: { etolia: { name: 'Sendas de Etolia', ends: ['delfos', 'calidon'], days: 2, cost: 0, ambush: 0.35, foes: ['lobo', 'bandido'], text: 'Largo, agreste y sin posadas.' } },
    enemies: {
      jabato: ['Jabato de las viñas', 82, 19, 4, 66, 8, 'jabali', 'colmillo', 'Carga en línea recta.'],
      curete: ['Guerrero curete', 88, 21, 5, 70, 24, 'hombre', 'bronce', 'Presume de pelo largo y descuida la pierna.'],
      aqueloo: ['El toro del Aqueloo', 210, 25, 6, 380, 130, 'jabali', 'piel', 'Sin un cuerno pierde el ánimo.'],
      jabali_calidon: ['El jabalí de Calidón', 220, 25, 6, 350, 60, 'jabali', 'colmillo', 'El ojo, cuando baja la cabeza.'],
    },
    zones: {
      vinas: { city: 'calidon', name: 'Viñas arrasadas', level: '6-9', min: 6, enemies: ['jabato', 'curete', 'lobo'], boss: 'aqueloo',
        gather: { piel: 2, hierba: 1 }, rarity: { comun: 15, poco: 40, raro: 37, epico: 8 }, pity: 'raro', text: 'Cepas arrancadas de raíz.',
        reward: { rarity: 'raro', title: 'Quien quebró el cuerno', kleos: 6, god: 'artemisa' } },
    },
    duelScale: { aqueloo: [2, 1.7], jabali_calidon: [2.1, 1.7] },
    bossRules: { aqueloo: ['Embiste sin parar.', { carga: 45 }], jabali_calidon: ['Embiste y no respira.', { carga: 40, respiro: 0 }] },
    people: {
      meleagro: person('Meleagro', 'Príncipe de Calidón', 'calidon', 'gimnasio', 'lanza', [7, 3], 'Lanzar jabalina hasta que no quede luz', 'colmillo',
        ['«Mi padre olvidó una ofrenda. Las viñas la pagan.»', '«A mi madre le gusta demasiado el fuego.»', '«No preguntes por Atalanta delante de mis tíos.»'],
        ['Te mide el tiro y no comenta.', 'Te defiende en la mesa.', 'Habla de un leño que no ha visto arder.', 'Te llama compañero delante de todos.'],
        'Punta de jabalina doblada', ['No teme al jabalí. Teme a su casa.', 50, 'Se lo cuentas a sus tíos.'],
        { text: 'Gana tres peleas en siete días: quiero buenos brazos.', kind: 'victorias', n: 3, days: 7 }, ['«Han llegado dos más de Tesalia.»', '«El jabalí ha vuelto a la viña del sur.»']),
      atalanta: person('Atalanta', 'Cazadora de Arcadia', 'calidon', 'puerta', 'arco', [5, 2], 'Correr hasta el río, ella delante', 'piel',
        ['«No me preguntes si sé usar esto.»', '«Me dejaron en un monte. Me crió una osa. Siguiente pregunta.»', '«Quien me alcance corriendo, que pida lo que quiera. Nadie ha cobrado.»'],
        ['Te deja ir delante una vez.', 'Te corrige la suelta.', 'Cuenta que su padre quería un hijo.', 'Te espera antes de disparar.'],
        'Flecha con pluma de lechuza', ['Ha vuelto a ver a su padre y no sabe si perdonarlo.', 45, 'Lo cuentas en la mesa del rey.'],
        { text: 'Tráeme tres pieles. Pasaré el invierno fuera.', kind: 'mat', mat: 'piel', n: 3, days: 8 }, ['«Huellas frescas. No tardes.»', '«Aquí se habla mucho y se caza poco.»']),
    },
  });

  DATA.addRegion({
    id: 'arcadia',
    cities: {
      tegea: { name: 'Tegea', pos: [40, 146], buys: ['piel', 'hierba'], sell: sells(1.4, 0.8, 1.2, 0.9), wares: ['arco', 'fresno', 'cuero', 'linotorax'], note: 'Pastores, bellotas y normas de la diosa.',
        places: places('Queso, lana y poco bronce.', 'Atenea Alea tiene aquí su casa.', 'Se corre descalzo.', 'El mar queda lejos y nadie lo echa de menos.', 'Se bebe leche agria sin disculparse.', 'Un tallista de cuernos de ciervo.', 'Una cabaña con hogar en el centro.', 'Encinas hasta donde alcanza la vista.') },
    },
    routes: {
      partenio: { name: 'Monte Partenio', ends: ['argos', 'tegea'], days: 1, cost: 0, ambush: 0.3, foes: ['lobo'], text: 'Donde Pan corta el paso a quien quiere.' },
      alfeo: { name: 'Orillas del Alfeo', ends: ['tegea', 'esparta'], days: 1, cost: 0, ambush: 0.2, foes: ['bandido'], text: 'Fresco y con barro.' },
    },
    enemies: {
      cabrero: ['Cuatrero arcadio', 40, 12, 2, 28, 12, 'hombre', 'bronce', 'Mira al rebaño, no a ti.'],
      oso_joven: ['Oso de las encinas', 52, 13, 3, 34, 6, 'jabali', 'piel', 'Se cansa pronto.'],
      licaon: ['El lobo de Licaón', 150, 18, 5, 230, 90, 'lobo', 'colmillo', 'Recuerda que fue hombre: háblale.'],
      cierva_arcadia: ['La cierva vedada', 95, 17, 5, 110, 0, 'centauro', 'piel', 'Se detiene a beber.'],
      jabali_erimanto: ['El jabalí del Erimanto', 135, 24, 6, 170, 0, 'jabali', 'colmillo', 'En nieve honda no puede girar.'],
    },
    zones: {
      liceo: { city: 'tegea', name: 'Monte Liceo', level: '3-6', min: 3, enemies: ['cabrero', 'oso_joven', 'perro'], boss: 'licaon',
        gather: { piel: 1, hierba: 2 }, rarity: { comun: 40, poco: 45, raro: 15 }, pity: 'poco', text: 'Un altar del que no se habla.',
        reward: { rarity: 'raro', title: 'Quien volvió del Liceo', kleos: 4, god: 'artemisa' } },
    },
    duelScale: { licaon: [1.9, 1.7], cierva_arcadia: [1.8, 1.5], jabali_erimanto: [1.9, 1.6] },
    bossRules: { licaon: ['A ratos duda, como un hombre.', { respiro: 30 }], cierva_arcadia: ['Huidiza: guarda a menudo.', { guardia: 40 }] },
    people: {
      altea_sac: person('Euríclea', 'Sacerdotisa de Artemisa', 'tegea', 'templos', 'manto', [6, 1], 'Contar ciervas al atardecer', 'hierba',
        ['«Cazar está permitido. Cazar cualquier cosa, no.»', '«La diosa no explica sus vedas. Yo tampoco.»', '«Lo que matas te mira un momento. Míralo tú.»'],
        ['Te enseña las marcas de veda.', 'Te deja sentarte en el umbral.', 'Confiesa que una vez erró el tiro.', 'Te ata una cinta de cazador.'],
        'Cinta de lana roja', ['Guarda una cornamenta que no debió existir.', 40, 'Lo cuentas en el ágora.'],
        { text: 'Tráeme dos pieles para el ajuar del templo.', kind: 'mat', mat: 'piel', n: 2, days: 6 }, ['«La cierva ha parido. Hay veda.»', '«Ven, el monte está tranquilo.»']),
      evandro: person('Evandro', 'Pastor del Liceo', 'tegea', 'taberna', 'lanza', [5, 1], 'Seguir al rebaño sin decir nada', 'colmillo',
        ['«Yo no subo de noche.»', '«El lobo grande llora. ¿Has oído llorar a un lobo?»', '«Mis cabras saben más que el heraldo.»'],
        ['Te da queso sin preguntar.', 'Te señala el sendero bueno.', 'Habla de un hermano que subió al altar.', 'Te regala el cayado de su padre.'],
        'Cencerro abollado', ['Cree que el lobo es su hermano.', 35, 'Lo cuentas a los cazadores.'],
        { text: 'Gana tres peleas en seis días y duerme el pueblo.', kind: 'victorias', n: 3, days: 6 }, ['«Faltan dos cabras.»', '«Anoche no lloró.»']),
    },
  });

  DATA.addRegion({
    id: 'pelion',
    cities: {
      yolco: { name: 'Yolco', pos: [158, 22], buys: ['colmillo', 'bronce'], sell: sells(1.7, 1.3, 1, 0.7), wares: ['coraza', 'xifos', 'ojo', 'nudo'], note: 'Puerto de salida y, encima, el monte del centauro.',
        places: places('Madera de barco y resina.', 'Ofrendas de marineros con miedo.', 'Aquí aprendieron algunos nombres grandes.', 'Se construye una nave demasiado larga.', 'Se buscan remeros para una locura.', 'Carpinteros de ribera.', 'Una choza al pie del Pelión.', 'La senda sube hasta la cueva de Quirón.') },
    },
    routes: { tesalia: { name: 'Llanos de Tesalia', ends: ['tebas', 'yolco'], days: 2, cost: 0, ambush: 0.3, foes: ['bandido'], text: 'Caballos sueltos y nadie que responda.' } },
    enemies: {
      lapita: ['Saqueador lápita', 122, 25, 6, 108, 34, 'hombre', 'bronce', 'Bebe antes de pelear.'],
      centauro_pelion: ['Centauro bravo', 132, 27, 5, 115, 16, 'centauro', 'piel', 'Frena mal cuesta abajo.'],
      leon_pelion: ['El león del Pelión', 260, 30, 8, 520, 190, 'lobo', 'colmillo', 'Quien lo venció lo agarró, no lo hirió.'],
    },
    zones: {
      pelion: { city: 'yolco', name: 'Monte Pelión', level: '8-12', min: 8, enemies: ['lapita', 'centauro_pelion', 'oso'], boss: 'leon_pelion',
        gather: { hierba: 4, colmillo: 1 }, rarity: { poco: 35, raro: 50, epico: 15 }, pity: 'raro', text: 'Fresnos de lanza y hierbas que curan.',
        reward: { rarity: 'epico', title: 'Discípulo del monte', kleos: 8, god: 'atenea' } },
    },
    duelScale: { leon_pelion: [2.1, 1.7] },
    bossRules: { leon_pelion: ['Salta a menudo.', { carga: 40 }] },
    people: {
      quiron: person('Quirón', 'Centauro maestro', 'yolco', 'puerta', 'manto', [9, 4], 'Recoger raíces y nombrarlas', 'hierba',
        ['«No te enseño a matar. Eso lo aprendiste solo.»', '«He criado a muchos. Pocos vuelven a contarme.»', '«Una herida mía no cierra. No preguntes cuál.»'],
        ['Te pregunta por tu infancia.', 'Te deja afinar su lira.', 'Habla de un discípulo que no escuchó.', 'Te llama por el nombre que tendrás.'],
        'Raíz envuelta en hoja', ['Sabe cómo acabará cada discípulo y los enseña igual.', 30, 'Lo cuentas en el puerto.'],
        { text: 'Tráeme cuatro hierbas de donde yo ya no llego.', kind: 'mat', mat: 'hierba', n: 4, days: 8 }, ['«La cueva está seca. Ven.»', '«He soñado con un barco. No subas sin despedirte.»']),
      argos_carp: person('Argo', 'Carpintero de ribera', 'yolco', 'puerto', 'manto', [6, 3], 'Calafatear a la luz de una tea', 'piel',
        ['«Cincuenta remos. ¿Quién tiene cincuenta amigos?»', '«La madera de proa habla. No me mires así.»', '«El rey quiere que se hunda lejos.»'],
        ['Te pone a sujetar un tablón.', 'Graba tu inicial bajo la cubierta.', 'Enseña los planos que esconde.', 'Te guarda un banco en la nave.'],
        'Clavija de fresno', ['El rey le pagó por dejar floja una tabla. No lo hizo.', 55, 'Lo cuentas en palacio.'],
        { text: 'Tráeme dos pieles para las correas de los remos.', kind: 'mat', mat: 'piel', n: 2, days: 6 }, ['«Ya tiene mástil.»', '«Vino un joven con una sola sandalia.»']),
    },
  });
})(this);
