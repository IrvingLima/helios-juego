// Vida para las ciudades: tres personas por ciudad, compañeros, fiestas y zonas seguras.
(function (root) {
  const DATA = typeof module !== 'undefined' ? require('./region-mundo.js') : root.DATA;

  // Islas sin caza propia: se caza fuera del recinto o en el monte.
  Object.assign(DATA.zones, {
    renea: { city: 'delos', name: 'Islote de Renea', level: '2-5', min: 2, enemies: ['cangrejo', 'perro', 'bandido'], boss: null,
      gather: { hierba: 3 }, rarity: { comun: 60, poco: 30, raro: 10 }, pity: 'raro', text: 'En Delos no se caza. Al otro lado del canal, sí.' },
    nerito: { city: 'itaca', name: 'Monte Nérito', level: '4-7', min: 4, enemies: ['lobo', 'jabali', 'perro'], boss: null,
      gather: { piel: 2, hierba: 1 }, rarity: { comun: 40, poco: 40, raro: 20 }, pity: 'raro', text: 'Bosque que tiembla con el viento, y cabras de nadie.' },
  });
  // La zona más baja de cada ciudad es la segura.
  const byCity = {};
  for (const [id, z] of Object.entries(DATA.zones)) if (!z.ship && (!byCity[z.city] || z.min < DATA.zones[byCity[z.city]].min)) byCity[z.city] = id;
  for (const id of Object.values(byCity)) DATA.zones[id].safe = true;

  // id: [nombre, oficio, ciudad, lugar, figura, regalo, frase 1, frase 2, secreto, recuerdo]
  const PEOPLE = {
    deyanira: ['Deyanira', 'Arquera de las viñas', 'calidon', 'agora', 'arco', 'piel', '«El jabalí grande no murió solo una vez.»', '«Si vas al Eveno, no te fíes del barquero.»', 'Guarda un mechón de quien no debía querer.', 'Cuenta de cuerno'],
    melantio: ['Melantio', 'Pastor de Alea', 'tegea', 'puerta', 'manto', 'hierba', '«La cabra sabe antes que yo cuándo llueve.»', '«La diosa no perdona el ruido.»', 'Vendió una piel que era ofrenda del templo.', 'Flauta rajada'],
    licimno: ['Licimno', 'Cordelero del puerto', 'yolco', 'agora', 'manto', 'piel', '«Toda nave famosa se sostiene con cuerda de alguien sin fama.»', '«Pregunta en el muelle quién cobró y quién no.»', 'Hizo de menos el cordaje de una nave que no volvió.', 'Nudo encerado'],
    alevas: ['Alevas', 'Señor de caballos', 'larisa', 'agora', 'lanza', 'piel', '«En Tesalia se habla desde la silla.»', '«Un potro se gana con paciencia, no con gritos.»', 'No sabe montar desde una caída que nadie vio.', 'Bocado de bronce'],
    mica: ['Mica', 'Curandera del Peneo', 'larisa', 'templos', 'manto', 'hierba', '«Las tesalias bajamos la luna, dicen. Bajo fiebres.»', '«El río se lleva lo que le cuentas.»', 'No sabe ningún hechizo: solo plantas y mucha cara.', 'Bolsita de ruda'],
    crato: ['Crato', 'Jinete sin amo', 'larisa', 'taberna', 'lanza', 'bronce', '«Yo peleo por quien paga. Contigo, quizá me quede.»', '«Mi caballo murió. Sigo llevando las bridas.»', 'Huyó de una batalla y dejó caer a su señor.', 'Espuela partida'],
    arquelao: ['Arquelao', 'Primo del rey', 'egas', 'agora', 'manto', 'bronce', '«Aquí los primos viven poco. Yo sonrío mucho.»', '«El vino puro suelta la lengua que conviene.»', 'Escribe a un rival del rey desde hace un año.', 'Anillo de sello roto'],
    estratonice: ['Estratonice', 'Guía de las bacantes', 'egas', 'templos', 'manto', 'hierba', '«No busques al dios. Él busca.»', '«Quien se ríe en el monte no vuelve igual.»', 'Hace años que no siente nada al danzar.', 'Corona de hiedra seca'],
    perdicas: ['Pérdicas', 'Maderero de Pieria', 'egas', 'puerta', 'lanza', 'colmillo', '«Los barcos del sur flotan con mis pinos.»', '«Cuenta los árboles antes de contar la plata.»', 'Taló un bosque consagrado y no lo ha dicho.', 'Cuña de boj'],
    ismaro: ['Ismaro', 'Viñador', 'maronea', 'agora', 'manto', 'hierba', '«Mi vino se rebaja con veinte partes de agua.»', '«Con este vino cayó un cíclope. Bebe despacio.»', 'Lleva dos cosechas aguándolo él mismo.', 'Odre pequeño'],
    bendis: ['Cotito', 'Sacerdotisa tracia', 'maronea', 'templos', 'manto', 'colmillo', '«Nuestros dioses no piden mármol.»', '«El norte te mira. No le des la espalda.»', 'Reza a escondidas a un dios griego.', 'Lámina de hueso'],
    reso: ['Sitalces', 'Jinete tracio', 'maronea', 'puerta', 'lanza', 'piel', '«Tu ciudad tiene muros. Qué pena.»', '«Si caes, te recojo. Luego te cobro.»', 'Su tribu lo desterró por perdonar a un enemigo.', 'Broche de ciervo'],
    antedon: ['Antedón', 'Fundidor', 'calcis', 'agora', 'lanza', 'bronce', '«El bronce avisa antes de partirse. La gente no.»', '«Hefesto cojea y aun así llega.»', 'Rebaja el estaño y cobra igual.', 'Punta mal templada'],
    nausicles: ['Náusicles', 'Piloto del estrecho', 'calcis', 'puerta', 'manto', 'hierba', '«La corriente cambia siete veces. Yo, ninguna.»', '«Nadie cruza sin esperar su agua.»', 'No entiende la marea: la adivina.', 'Plomada de sonda'],
    eubule: ['Eubule', 'Tabernera del Euripo', 'calcis', 'taberna', 'manto', 'piel', '«Aquí se apuesta a la marea y se pierde.»', '«Siéntate lejos del de la red.»', 'Su marido no se ahogó: se fue.', 'Ficha de apuesta'],
    cleobulo: ['Cleobulo', 'Armador', 'rodas', 'agora', 'manto', 'bronce', '«Un barco es una deuda que flota.»', '«Egipto compra lo que aquí sobra.»', 'Aseguró dos veces la misma carga.', 'Tablilla con una rosa'],
    heliade: ['Helíade', 'Sacerdotisa del sol', 'rodas', 'templos', 'manto', 'hierba', '«El sol vio lo que hiciste. Todo lo ve.»', '«La isla salió del mar para él.»', 'Ha empezado a ver mal y lo oculta.', 'Disco de cobre'],
    pisandro: ['Pisandro', 'Hondero de la isla', 'rodas', 'puerta', 'arco', 'colmillo', '«Una honda cabe en el puño y llega más que tu lanza.»', '«Los telquines no se fueron. Se esconden.»', 'Mató a un hombre de una pedrada sin querer.', 'Glande de plomo'],
    cleis: ['Cleis', 'Maestra de coro', 'mitilene', 'templos', 'manto', 'hierba', '«Una nota falsa se perdona. La prisa no.»', '«Canta aunque sea mal: el mar no juzga.»', 'El canto que la hizo famosa lo escribió una alumna.', 'Plectro de concha'],
    pitaco: ['Fitón', 'Mercader de aceite', 'mitilene', 'agora', 'manto', 'bronce', '«Perdonar es mejor que vengarse. Y más barato.»', '«Pesa dos veces, discute una.»', 'Financió un golpe que luego condenó.', 'Pesa de balanza'],
    arion: ['Terpes', 'Citarista', 'mitilene', 'taberna', 'manto', 'piel', '«Una vez un delfín me escuchó. O eso cuento.»', '«Sin vino no hay segunda estrofa.»', 'Nunca ha salido de la isla, pese a sus viajes.', 'Cuerda de tripa'],
    melampo: ['Ión', 'Resinero', 'quios', 'agora', 'manto', 'hierba', '«El lentisco llora si le haces el corte justo.»', '«Fuera de aquí nadie la saca igual.»', 'Vende resina de pino a los de fuera.', 'Lágrima de resina'],
    cineto: ['Cineto', 'Rapsoda', 'quios', 'taberna', 'manto', 'bronce', '«El ciego era de aquí. Quien lo niegue, paga la ronda.»', '«Un verso se hereda como una viña.»', 'Mete versos suyos entre los antiguos.', 'Bastón de rapsoda'],
    enopion: ['Enópide', 'Guardiana de las bodegas', 'quios', 'templos', 'manto', 'colmillo', '«El vino negro lo trajo un dios a mi abuelo.»', '«Cada ánfora tiene nombre.»', 'Hay una bodega sellada con algo que no es vino.', 'Sello de ánfora'],
    toante: ['Toante', 'Pescador de Mirina', 'lemnos', 'taberna', 'manto', 'hierba', '«Esta isla huele a fragua hasta en el pescado.»', '«De lo de las mujeres de antes no se habla.»', 'Guarda una barca para irse y no se atreve.', 'Anzuelo de bronce'],
    laertes: ['Dolio', 'Hortelano del viejo rey', 'itaca', 'agora', 'manto', 'hierba', '«Los perales no preguntan quién reina.»', '«Quien vuelve no encuentra la casa que dejó.»', 'Reconoció a su señor antes que nadie y calló.', 'Injerto de olivo'],
    tlepolemo: ['Amisodaro', 'Criador licio', 'xanto', 'puerta', 'lanza', 'piel', '«Aquí alimentamos cosas que luego otros matan.»', '«El fuego sale de la piedra. No lo apagues.»', 'Crió él a la bestia que aterrorizó el valle.', 'Collar de hierro'],
    heraclides: ['Ífito', 'Juez de la tregua', 'olimpia', 'templos', 'manto', 'bronce', '«Mientras hay juegos, las lanzas esperan.»', '«Un soborno se paga con una estatua de Zeus.»', 'Aceptó una corona amañada hace años.', 'Disco de tregua'],
    cinisca: ['Cinisca', 'Criadora de cuadrigas', 'olimpia', 'agora', 'manto', 'piel', '«Gano sin poder entrar a verlo.»', '«El caballo no sabe de quién es el premio.»', 'Su mejor auriga compite drogado de hambre.', 'Crin trenzada'],
    milon: ['Damarco', 'Luchador viejo', 'olimpia', 'taberna', 'lanza', 'colmillo', '«Levanté un ternero cada día. Acabó ganando él.»', '«La fuerza se va. Las historias engordan.»', 'Su última victoria se la regaló un amigo.', 'Cinta de vencedor'],
    hagne: ['Higiea', 'Cuidadora de durmientes', 'epidauro', 'templos', 'manto', 'hierba', '«Duerme. El dios no habla con quien no descansa.»', '«La serpiente no muerde a quien la espera.»', 'Cambia vendajes mientras dicen que el dios cura.', 'Exvoto de barro'],
    macaon: ['Macaón', 'Cirujano', 'epidauro', 'agora', 'manto', 'bronce', '«Los sueños están bien. Yo además coso.»', '«Una herida limpia vale por dos plegarias.»', 'Perdió a un paciente por dormir él.', 'Sonda de bronce'],
    aristarco: ['Aristarco', 'Poeta enfermo', 'epidauro', 'taberna', 'manto', 'piel', '«Llevo un año curándome. Me gusta demasiado.»', '«Escribo himnos a cambio de cama.»', 'Ya está sano.', 'Tablilla con un himno'],
    orsiloco: ['Orsíloco', 'Guardián de tumbas', 'micenas', 'puerta', 'lanza', 'bronce', '«Los muertos de aquí llevan oro. Yo, sandalias rotas.»', '«No silbes dentro.»', 'Vendió una máscara de las tumbas.', 'Grapa de oro'],
    crisotemis: ['Crisótemis', 'Tejedora de la ciudadela', 'micenas', 'agora', 'manto', 'piel', '«En esta casa nadie muere de viejo.»', '«Tejo lo que no puedo decir.»', 'Sabe quién abrió la puerta aquella noche.', 'Peso de telar'],
    taltibio: ['Taltibio', 'Heraldo retirado', 'micenas', 'taberna', 'manto', 'hierba', '«He llevado órdenes que no repetiría.»', '«Un heraldo recuerda por oficio. Es una desgracia.»', 'Cambió una palabra de un mensaje y salvó a alguien.', 'Contera de caduceo'],
    delias: ['Nicandra', 'Guía de peregrinos', 'delos', 'puerta', 'manto', 'hierba', '«Todos quieren ver la palmera. Es una palmera.»', '«Aquí las penas se dejan en la barca.»', 'Nació en la isla, contra la ley sagrada.', 'Hoja de palma'],
    deucalion: ['Deucalión', 'Pintor de frescos', 'cnoso', 'taberna', 'manto', 'bronce', '«Pinto toros porque pagan. Prefiero los delfines.»', '«El corredor más largo da a la cocina.»', 'Conoce una puerta que no está en ningún mapa.', 'Pincel de junco'],
    teano: ['Teano', 'Maestra de números', 'mileto', 'agora', 'manto', 'hierba', '«Cuenta los pasos hasta el puerto. Luego discutimos.»', '«Nada nace de la nada. Tampoco tu fama.»', 'Predijo un eclipse copiando tablillas ajenas.', 'Tablilla de cera'],
    hecateo: ['Hecateo', 'Dibujante de mapas', 'mileto', 'taberna', 'manto', 'bronce', '«El mundo es redondo como un escudo. Creo.»', '«Escribo lo que me parece cierto.»', 'Ha dibujado costas que nunca vio.', 'Mapa en bronce'],
    lisandra: ['Lisandra', 'Tintorera', 'mileto', 'puerta', 'manto', 'piel', '«La púrpura no se quita. Los rumores tampoco.»', '«Mi lana viaja más que yo.»', 'Mezcla tinte barato con el caro.', 'Madeja púrpura'],
    melisa: ['Melisa', 'Sacerdotisa abeja', 'efeso', 'templos', 'manto', 'hierba', '«La diosa tiene muchas hijas y ningún esposo.»', '«La miel se guarda, no se cuenta.»', 'Guarda una colmena en la cella.', 'Abeja de oro'],
    querisifronte: ['Quersifrón', 'Arquitecto', 'efeso', 'agora', 'manto', 'bronce', '«Una columna mal puesta espera años para caer.»', '«El pantano sostiene mejor que la roca.»', 'No sabe cómo subir el dintel.', 'Plomada de cedro'],
    timarete: ['Timarete', 'Pintora', 'efeso', 'taberna', 'manto', 'piel', '«Pinto a la diosa como la vi, no como la piden.»', '«El rojo bueno cuesta más que un buey.»', 'Firmó con el nombre de su padre.', 'Tabla pintada'],
    artemisia: ['Artemisia', 'Capitana caria', 'halicarnaso', 'puerta', 'lanza', 'bronce', '«Mando mis propias naves. Acostúmbrate.»', '«El que duda en el mar, se queda en él.»', 'Hundió una nave amiga para escapar.', 'Ancla de plata'],
    escopas: ['Escopas', 'Escultor', 'halicarnaso', 'agora', 'manto', 'colmillo', '«El mármol ya tiene la cara. Yo quito lo que sobra.»', '«No me hables mientras mido.»', 'Rompió la obra de un rival.', 'Cincel mellado'],
    ada: ['Ada', 'Tañedora de flauta', 'halicarnaso', 'taberna', 'manto', 'hierba', '«En Caria se llora bien y se cobra mejor.»', '«Toco para vivos y para muertos.»', 'Es de sangre real y lo calla.', 'Flauta doble'],
    filomena: ['Fílide', 'Bailarina del veneno', 'tarento', 'taberna', 'manto', 'hierba', '«Si te pica, baila hasta caer. Funciona.»', '«Aquí llamamos cura a una fiesta.»', 'Nunca la ha picado nada.', 'Pandero rojo'],
    arquitas: ['Arquitas', 'Inventor', 'tarento', 'agora', 'manto', 'bronce', '«Hice una paloma que vuela. Casi.»', '«Un buen número gobierna mejor que un rey.»', 'La paloma cuelga de un hilo.', 'Paloma de madera'],
    falanto: ['Cleóneto', 'Pescador de púrpura', 'tarento', 'puerta', 'lanza', 'piel', '«Dos mares, dos humores.»', '«El delfín salvó al primero de nosotros.»', 'Faena de noche en aguas sagradas.', 'Concha tallada'],
    milonc: ['Astilo', 'Corredor', 'crotona', 'gimnasio', 'lanza', 'piel', '«El último de Crotona es el primero de los demás.»', '«Corre antes de desayunar.»', 'Corrió por otra ciudad a cambio de plata.', 'Sandalia de corredor'],
    pitagoras: ['Mía', 'Guardiana de la escuela', 'crotona', 'templos', 'manto', 'hierba', '«Cinco años de silencio. Llevo cuatro.»', '«Todo es número, hasta tu miedo.»', 'Comió habas una vez.', 'Guijarro contado'],
    democedes: ['Democedes', 'Médico viajero', 'crotona', 'agora', 'manto', 'colmillo', '«He curado a reyes. Pagan tarde.»', '«El cuerpo es una ciudad: que nadie mande solo.»', 'Huyó de una corte disfrazado.', 'Frasco de ungüento'],
    aretusa: ['Nais', 'Aguadora de Aretusa', 'siracusa', 'puerta', 'manto', 'hierba', '«El agua viene desde Grecia por debajo del mar.»', '«Bebe y sabrás si vuelves.»', 'Escucha secretos en la fuente y los vende.', 'Cántaro pequeño'],
    epicarmo: ['Epicarmo', 'Comediógrafo', 'siracusa', 'taberna', 'manto', 'bronce', '«El tirano ríe. Por ahora.»', '«Quien no se ríe de sí, se equivoca mucho.»', 'Su mejor chiste es de su mujer.', 'Máscara de comedia'],
    gelon: ['Dinómenes', 'Capitán de la guardia', 'siracusa', 'agora', 'lanza', 'colmillo', '«Aquí las paredes tienen oreja.»', '«Sirvo a quien paga. Y vigilo al que sirvo.»', 'Prepara un golpe desde hace un año.', 'Llave de cárcel'],
    empedocles: ['Pausanias', 'Buscador de azufre', 'agrigento', 'puerta', 'manto', 'colmillo', '«Cuatro raíces: fuego, aire, tierra y agua.»', '«Mi maestro se asomó demasiado al volcán.»', 'Guarda la sandalia de su maestro.', 'Sandalia de bronce'],
    telina: ['Telina', 'Criadora de caballos', 'agrigento', 'agora', 'lanza', 'piel', '«Aquí hasta los gorriones tienen estatua.»', '«Mis yeguas ganan y mi marido presume.»', 'Cambió un caballo antes de la carrera.', 'Bocado dorado'],
    fintias: ['Fintias', 'Amigo leal', 'agrigento', 'taberna', 'manto', 'hierba', '«Si prometo volver, vuelvo.»', '«Un amigo vale más que un juicio.»', 'Una vez estuvo a punto de no volver.', 'Medio anillo'],
    deifobe: ['Deífobe', 'Voz de la Sibila', 'cumas', 'templos', 'manto', 'hierba', '«Pedí años y olvidé pedir juventud.»', '«Las hojas vuelan. Léelas pronto.»', 'Ya no oye al dios: recuerda.', 'Hoja escrita'],
    miseno: ['Miseno', 'Trompetero', 'cumas', 'puerta', 'lanza', 'bronce', '«Toqué contra un dios del mar. No lo repitas.»', '«Se entra fácil. Salir es el trabajo.»', 'Le tiene miedo al agua.', 'Caracola'],
    parthenope: ['Parténope', 'Cantora del golfo', 'cumas', 'taberna', 'manto', 'piel', '«Mis abuelas cantaban a los barcos. Con peor intención.»', '«El golfo guarda lo que se le canta.»', 'Su canto sí puede detener a un hombre.', 'Pluma gris'],
  };

  const DAYS = [6, 5, 7, 4];
  const people = {};
  Object.entries(PEOPLE).forEach(([id, [name, role, city, place, figure, gift, a, b, secret, keepsake]], i) => {
    const where = DATA.cities[city].name;
    people[id] = {
      name, role, city, place, figure, gift, herb: true, when: [DAYS[i % 4], i % DAYS[i % 4]], with: `Compartir la tarde con ${name}`,
      talk: [a, b, `«En ${where} las cosas van despacio. Vuelve y las verás.»`],
      perks: ['Cuando charláis te pasa una hierba.', 'Te da un recuerdo.', 'Te confía un secreto.', 'Sellas el vínculo: +2 de kleos.'],
      scenes: [`${name} te hace sitio a su lado.`, `Te pone en la mano algo suyo: ${keepsake.toLowerCase()}.`, 'Baja la voz. Hay algo que no ha contado.', `Delante de todos dice que en ${where} ya no eres de fuera.`],
      keepsake, secret: [secret, 40 + (i % 3) * 15, `Lo cuentas en ${where}.`],
      promise: i % 3 === 2 ? { text: 'Gana dos peleas en seis días y ven a contarlo.', kind: 'victorias', n: 2, days: 6 }
        : { text: `Tráeme 2 de ${DATA.materials[gift][0].toLowerCase()} antes de seis días.`, kind: 'mat', mat: gift, n: 2, days: 6 },
      letters: [`«${where} sigue en su sitio. Tu silla también.»`, '«He pensado en lo último que dijiste.»'],
    };
  });
  DATA.addRegion({ id: 'gente', people });

  // Dónde está cada cual según el bloque del día: [al amanecer, media mañana, tarde, anochecer].
  const CITIES = ['calidon', 'tegea', 'yolco', 'larisa', 'egas', 'maronea', 'calcis', 'delos', 'cnoso', 'rodas', 'mitilene', 'quios', 'lemnos', 'itaca', 'troya', 'xanto', 'olimpia', 'epidauro', 'micenas', 'mileto', 'efeso', 'halicarnaso', 'tarento', 'crotona', 'siracusa', 'agrigento', 'cumas'];
  for (const p of Object.values(DATA.people)) {
    if (!CITIES.includes(p.city)) continue;
    const other = p.place === 'agora' ? 'puerta' : 'agora';
    p.spots = [p.place, p.place, other, p.place === 'taberna' ? 'templos' : 'taberna'];
  }

  // Compañeros reclutables: kind dice qué aportan en la pelea.
  const companion = (style, kind, who, good, asks, yes, no) => ({
    style, kind, who, switches: [{ dmg: 'ataque', guard: 'cubrir', dodge: 'enredo' }[kind]], good,
    felt: { robar: -6, sabotear: -8, secreto: -8, ofrenda: 2, paz: 2, luchar: 2 },
    says: { default: 'Cuando quieras. Yo voy.' },
    story: [[asks[0]], [asks[1]], [asks[2], [yes[0], yes[1], { loyalty: 18, kleos: 3 }], [no[0], no[1], { loyalty: -6, gold: 60 }]]],
  });
  Object.assign(DATA.companions, {
    deyanira: companion('Dispara en cada ronda.', 'dmg', 'Deyanira dispara.', 'cazar',
      ['«Mi padre contaba la cacería del jabalí cada noche, distinta.»', '«Nunca he cazado sola de noche. Contigo quizá.»', '«Han visto a la cría del jabalí. ¿Vamos, o la dejamos vivir?»'],
      ['Déjala vivir.', 'Deyanira baja el arco y respira como si lo llevara años tensado.'], ['Es una buena presa.', 'La abate sin mirarte. No celebra.']),
    crato: companion('Carga con el caballo prestado: pega duro.', 'dmg', 'Crato arremete.', 'comerciar',
      ['«Las bridas eran de un caballo tordo. No preguntes más hoy.»', '«Mi antiguo señor tiene un hijo. Vive en la llanura.»', '«Puedo decirle la verdad de cómo cayó su padre. ¿Lo hago?»'],
      ['Díselo.', 'El muchacho escucha hasta el final. Crato duerme por primera vez en semanas.'], ['Déjalo estar.', 'Guarda las bridas y habla de precios de grano.']),
    reso: companion('Se interpone: recibes menos daño.', 'guard', 'Sitalces te cubre.', 'espiar',
      ['«En mi tribu el escudo se hereda. El mío es prestado.»', '«Aquel a quien perdoné manda ahora una banda.»', '«Me ofrece volver a casa si te dejo. ¿Qué dices?»'],
      ['Eres libre de ir.', 'Se queda. «Precisamente por eso.»'], ['Te necesito.', 'Escupe a un lado y sigue contigo sin una palabra.']),
    pisandro: companion('Hostiga con la honda: el enemigo falla más.', 'dodge', 'Pisandro los aturde.', 'espiar',
      ['«La pedrada fue a un muchacho que corría. Creí que era un ladrón.»', '«Su madre vende higos en el puerto.»', '«¿Voy a decírselo, o sigo comprándole higos?»'],
      ['Ve y díselo.', 'Ella calla mucho rato. Luego le da un higo y le dice que no vuelva.'], ['Sigue comprando.', 'Compra toda la cesta y no la prueba.']),
    antedon: companion('Fragua en mano: recibes menos daño.', 'guard', 'Antedón para el golpe.', 'comerciar',
      ['«Mi maestro fundía campanas para los carneros. Se reían.»', '«El estaño bueno viene de muy lejos y muy caro.»', '«¿Sigo rebajando el metal, o cierro el horno un mes?»'],
      ['Haz buen bronce.', 'Sale menos, y no se parte ninguna hoja. Silba trabajando.'], ['Come primero.', 'Sigue rebajando. Te paga la cena sin mirarte.']),
    artemisia: companion('Manda como en cubierta: pega duro.', 'dmg', 'Artemisia ordena y hiere.', 'comerciar',
      ['«Mi tripulación no sabe lo de aquella nave.»', '«El timonel de la otra sobrevivió. Está en Rodas.»', '«¿Lo busco para pagarle, o dejo que el mar lo tape?»'],
      ['Págale.', 'El hombre toma la plata y escupe. Ella duerme con la puerta abierta.'], ['Que lo tape.', 'Manda bruñir el ancla y no vuelve a mirar hacia Rodas.']),
    miseno: companion('Toca y el enemigo vacila.', 'dodge', 'Miseno sopla la caracola.', 'espiar',
      ['«Desde aquel día toco bajito.»', '«He soñado que el dios del mar me pedía otra ronda.»', '«¿Vamos al cabo y toco fuerte una vez?»'],
      ['Toca fuerte.', 'El mar calla. Miseno llora y ríe.'], ['No lo tientes.', 'Guarda la caracola envuelta en lana.']),
  });

  // Fiestas: vuelven cada 40 días, como las demás.
  const FESTIVALS = {
    calidon: ['Lafrias', 3, 'artemisa'], tegea: ['Aleas', 7, 'atenea'], yolco: ['Fiestas del Argo', 9, 'poseidon'], larisa: ['Juegos Eleuterios', 15, 'zeus'],
    egas: ['Dionisias del norte', 17, 'dioniso'], maronea: ['Vendimia de Ismaro', 22, 'dioniso'], calcis: ['Hefestias', 24, 'hefesto'], delos: ['Delias', 29, 'apolo'],
    cnoso: ['Danza del laberinto', 30, 'zeus'], rodas: ['Halieas', 34, 'apolo'], mitilene: ['Coros de Lesbos', 36, 'afrodita'], quios: ['Apaturias de Quíos', 39, 'dioniso'],
    lemnos: ['Fuego nuevo', 35, 'hefesto'], itaca: ['Fiesta del arco', 13, 'apolo'], troya: ['Juegos de Ilión', 19, 'atenea'], xanto: ['Fiestas de Leto', 28, 'apolo'],
    olimpia: ['Olimpíada', 10, 'zeus'], epidauro: ['Asclepeas', 21, 'apolo'], micenas: ['Hereas de la puerta', 33, 'hera'],
    mileto: ['Didimeas', 4, 'apolo'], efeso: ['Artemisias', 8, 'artemisa'], halicarnaso: ['Fiestas de Salmacis', 14, 'afrodita'], tarento: ['Jacintias de Tarento', 18, 'apolo'],
    crotona: ['Juegos Lacinios', 23, 'hera'], siracusa: ['Asinarias', 27, 'demeter'], agrigento: ['Fiestas de Zeus Atabirio', 31, 'zeus'], cumas: ['Luces del Averno', 37, 'apolo'],
  };
  for (const [city, [name, day, god]] of Object.entries(FESTIVALS)) DATA.festivals[`fiesta_${city}`] = { name, city, day, god, title: `Coronado en ${name}` };

  // Cómo se llama cada prueba en cada fiesta: [carrera, lucha, canto].
  const FLAVOR = {
    calidon: ['Batida a pie', 'Lucha con la piel del jabalí', 'Himno a la cazadora'], tegea: ['Carrera de las vírgenes', 'Pulso ante Atenea Alea', 'Canto de pastores'],
    yolco: ['Regata del Argo', 'Combate de remeros', 'Canto de Orfeo'], larisa: ['Carrera a caballo', 'Derribo del toro', 'Canto de los jinetes'],
    egas: ['Carrera con antorcha al monte', 'Lucha tras el vino', 'Coro de bacantes'], maronea: ['Carrera entre viñas', 'Lucha tracia', 'Canto de vendimia'],
    calcis: ['Cruce del estrecho', 'Pulso de herreros', 'Canto de yunque'], delos: ['Procesión veloz', 'Pugilato de Delos', 'Himno de las delíades'],
    cnoso: ['Salto del toro', 'Lucha en el patio', 'Danza de la grulla'], rodas: ['Carrera de cuadrigas', 'Pancracio del puerto', 'Peán al Sol'],
    mitilene: ['Carrera por la playa', 'Lucha de marineros', 'Certamen de liras'], quios: ['Carrera de odres', 'Lucha en el lagar', 'Recitado del ciego'],
    lemnos: ['Relevo del fuego', 'Lucha de herreros', 'Canto a Hefesto'], itaca: ['Carrera al Nérito', 'El tiro del arco', 'Canto del regreso'],
    troya: ['Vuelta a las murallas', 'Duelo de campeones', 'Lamento por Héctor'], xanto: ['Carrera de Leto', 'Lucha licia', 'Canto de Sarpedón'],
    olimpia: ['Estadio', 'Pancracio', 'Himno al vencedor'], epidauro: ['Carrera de convalecientes', 'Lucha suave', 'Peán de Asclepio'],
    micenas: ['Carrera de los leones', 'Lucha ante la puerta', 'Canto de Atreo'], mileto: ['Carrera sagrada', 'Pugilato jonio', 'Disputa de sabios'],
    efeso: ['Carrera de arqueras', 'Lucha de cazadores', 'Himno de las abejas'], halicarnaso: ['Regata caria', 'Lucha en el mármol', 'Flautas de Salmacis'],
    tarento: ['Carrera de Jacinto', 'Lucha espartana', 'Tarantela'], crotona: ['Estadio de Lacinio', 'La llave de Milón', 'Armonía de las cuerdas'],
    siracusa: ['Carrera de cuadrigas', 'Combate de hoplitas', 'Comedia improvisada'], agrigento: ['Carrera entre templos', 'Lucha del toro', 'Himno de las cuatro raíces'],
    cumas: ['Carrera de luces', 'Lucha contra la sombra', 'Canto de la Sibila'],
    corinto: ['Carrera ístmica', 'Pancracio del Istmo', 'Ditirambo'], argos: ['Carrera del escudo', 'Lucha de Argos', 'Coro a Hera'],
    atenas: ['Carrera de antorchas', 'Danza armada', 'Certamen de rapsodas'], esparta: ['Caza del racimo', 'Combate sin armas', 'Canto de Tirteo'], megara: ['Carrera de Alcátoo', 'Lucha megarense', 'Canto de Teognis'],
  };
  for (const f of Object.values(DATA.festivals)) f.tests = FLAVOR[f.city];

  if (typeof module !== 'undefined') module.exports = DATA;
})(this);
