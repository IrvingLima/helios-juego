// Oriente: Troya, Licia, la Cólquide y Egipto. Se llega por mar.
(function (root) {
  const DATA = typeof module !== 'undefined' ? require('./data11.js') : root.DATA;
  const { isle, person, hides, herbs, fights, bronze } = DATA.mk;

  // ---------- Troya ----------
  DATA.addRegion({
    id: 'troya',
    cities: { troya: isle('Troya', ['bronce', 'colmillo'], [2.2, 1.1, 1, 0.8], ['xifos', 'coraza', 'pelta'], 'Murallas que hizo un dios y un campamento que hizo el hambre.',
      'Carros parados y mercaderes que cobran por adelantado.', 'El templo de Atenea, con el manto de siempre.', 'Aquí se bebe por los que ya no están.', 'La puerta Escea, cerrada de día y de noche.') },
    enemies: {
      auriga_troyano: ['Auriga troyano', 135, 32, 6, 165, 60, 'hombre', 'bronce', 'Sin carro es un hombre a pie: derríbale las ruedas.'],
      escamandro: ['El Escamandro airado', 360, 37, 12, 850, 300, 'serpiente', 'hierba', 'Quiere ahogar a uno solo: que se seque el cauce y se aplaca.'],
    },
    zones: {
      llanura: { city: 'troya', name: 'Llanura de Troya', level: '13-16', min: 13, enemies: ['hoplita_aqueo', 'guerrero_troyano', 'auriga_troyano'], boss: 'escamandro',
        gather: { bronce: 4, hierba: 2 }, rarity: { poco: 25, raro: 50, epico: 25 }, pity: 'raro', text: 'Diez años de hierba pisada y un río que se acuerda.',
        reward: { rarity: 'epico', title: 'Quien discutió con el río', kleos: 10, god: 'ares' } },
    },
    duelScale: { escamandro: [2.2, 1.7] },
    bossRules: { escamandro: ['El agua no se cansa: ataca sin respiro.', { respiro: 0 }] },
    people: {
      hector: person('Héctor', 'Príncipe de Troya', 'troya', 'puerta', 'lanza', [7, 2], 'Revisar la guardia de la muralla', 'bronce',
        ['«Defiendo una ciudad que no he elegido. Es la misma que defendería si la hubiera elegido.»', '«Mi hijo se asusta del penacho. Me lo quito para cogerlo.»', '«Mi hermano trajo la guerra. Yo la pago.»'],
        ['Te mide sin hostilidad.', 'Te deja ver la muralla desde dentro.', 'Habla de su hijo.', 'Te estrecha el antebrazo.'],
        'Crin de yelmo', ['Sabe que la ciudad caerá y sale igual cada mañana.', 70, 'Lo cuentas en el campamento aqueo.'], fights(3, 7), ['«Hoy salimos.»', '«Cuida de quien se quede.»']),
      odiseo: person('Odiseo', 'Rey de Ítaca', 'troya', 'taberna', 'manto', [8, 3], 'Contar cada barco del campamento', 'piel',
        ['«Lo que no se gana de frente se gana de lado.»', '«Fingí estar loco por no venir. Ya ves.»', '«Llevo diez años pensando en volver. Es lo único que no me cansa.»'],
        ['Te sonríe antes de saber qué quieres.', 'Te hace una pregunta que no era la importante.', 'Habla de su hijo, al que no ha visto crecer.', 'Te regala un consejo a cambio de otro.'],
        'Nudo marinero', ['Ya tiene pensado un caballo.', 60, 'Lo cuentas en el campamento troyano.'], hides(3, 8), ['«Vendrán tiempos largos.»', '«No te fíes de nadie. Tampoco de mí.»']),
      casandra: person('Casandra', 'Profetisa de Troya', 'troya', 'templos', 'manto', [9, 4], 'Mirar el mar sin parpadear', 'hierba',
        ['«Te lo diré y no me creerás. Así empezó todo.»', '«Apolo me dio el don y luego me quitó el crédito.»', '«No lloro por la ciudad. Lloro porque me lo sé de memoria.»'],
        ['Te dice cómo morirás y no lo repite.', 'Te pide que no entres en el caballo.', 'Habla de su hermano gemelo, con cariño.', 'Te cuelga un hilo del cuello.'],
        'Hilo de laurel', ['Dijo la verdad el primer día y nadie la oyó.', 80, 'Lo cuentas a quien quiera creerte.'], herbs(3, 8), ['«Cuenta los barcos.»', '«Hay algo dentro del caballo.»']),
    },
  });

  // ---------- Xanto (Licia) ----------
  DATA.addRegion({
    id: 'xanto',
    cities: { xanto: isle('Xanto', ['piel', 'colmillo'], [1.1, 2.2, 1, 0.9], ['linotorax', 'arco', 'ojo'], 'Tumbas de piedra en lo alto y llamas en la ladera.',
      'Pieles curtidas y un sol que no perdona.', 'El altar de Apolo licio, lobo en piedra.', 'Se brinda con los ojos hacia la montaña.', 'El camino de la ladera, siempre humeante.') },
    enemies: {
      cabra_licia: ['Cabra de fuego licia', 140, 32, 7, 160, 30, 'jabali', 'piel', 'Se prende al correr: aguanta y se apaga.'],
      solimo: ['Guerrero sólimo', 150, 34, 8, 170, 60, 'hombre', 'bronce', 'Combate en fila: rómpela por el extremo.'],
      quimera: ['La Quimera', 380, 38, 13, 900, 320, 'serpiente', 'colmillo', 'Tres cabezas y un solo cuerpo: la cola de serpiente no guarda nada.'],
    },
    zones: {
      monte_quimera: { city: 'xanto', name: 'Monte de la Quimera', level: '14-17', min: 14, enemies: ['cabra_licia', 'solimo', 'guerrero_troyano'], boss: 'quimera',
        gather: { piel: 3, colmillo: 2 }, rarity: { poco: 25, raro: 45, epico: 30 }, pity: 'epico', text: 'Llamas que salen de la roca y nadie las apaga.',
        reward: { rarity: 'epico', title: 'Quien subió al fuego', kleos: 11, god: 'poseidon' } },
    },
    duelScale: { quimera: [2.3, 1.75] },
    bossRules: { quimera: ['Tres bocas y una sola guardia: la del león.', { guardia: 35 }] },
    people: {
      glauco: person('Glauco', 'Caudillo licio', 'xanto', 'agora', 'lanza', [6, 1], 'Repasar la lista de caídos', 'bronce',
        ['«Uno no escoge a sus abuelos. Yo tampoco escogí a mi enemigo.»', '«En esta tierra la hospitalidad se hereda.»', '«Mi abuelo cenó con un griego. Los hijos de ambos lo recordamos.»'],
        ['Te saluda de lejos.', 'Te hace compartir el pan.', 'Habla de su abuelo.', 'Te deja tocar el oro de su coraza.'],
        'Fragmento de coraza dorada', ['Cambió el oro por el bronce y no se arrepintió.', 60, 'Lo cuentas en las tabernas.'], bronze(3, 7), ['«El camino de la ladera está libre.»', '«Una tormenta se acerca.»']),
      belerofonte: person('Belerofonte', 'Domador de monstruos', 'xanto', 'taberna', 'arco', [8, 3], 'Limpiar las bridas de un caballo que ya no está', 'piel',
        ['«Un día quise subir donde no debía.»', '«Ya no vuelo. Mis rodillas lo agradecen.»', '«Las bestias hacen su trabajo. Los hombres las matan por gusto.»'],
        ['Te mira las manos.', 'Te cuenta cómo cayó.', 'Habla del caballo con la voz baja.', 'Te regala una brida gastada.'],
        'Brida de cuero', ['Cayó por mirar con orgullo hacia arriba.', 55, 'Lo cuentas donde hablen de soberbia.'], hides(3, 8), ['«Hoy el cielo está limpio.»', '«Ven a ver cómo ya no vuelo.»']),
    },
  });

  // ---------- Aia (Cólquide) ----------
  DATA.addRegion({
    id: 'aia',
    cities: { aia: isle('Aia', ['hierba', 'bronce'], [1, 0.9, 1.1, 2.4], ['nudo', 'ojo', 'arco'], 'Tierra de brujas y un rey que no perdona un hurto.',
      'Hierbas secas en tinajas selladas.', 'El altar de Hécate, entre cipreses.', 'Nadie brinda. Se vacía la copa y se vuelve a casa.', 'El camino al bosque sagrado, vigilado de día.') },
    enemies: {
      guardia_colco: ['Guardia colco', 150, 34, 8, 170, 55, 'hombre', 'bronce', 'Mira al bosque, no a ti: ataca por el costado.'],
      toro_bronce: ['Toro de pies de bronce', 165, 34, 9, 180, 40, 'jabali', 'bronce', 'Embiste a ciegas: espera que se pare para respirar.'],
      dragon_vellocino: ['El dragón del vellocino', 410, 39, 14, 950, 340, 'serpiente', 'colmillo', 'Nunca duerme, pero se aturde con el canto y la hierba.'],
    },
    zones: {
      bosque_ares: { city: 'aia', name: 'Bosque de Ares', level: '15-18', min: 15, enemies: ['guardia_colco', 'toro_bronce', 'solimo'], boss: 'dragon_vellocino',
        gather: { hierba: 4, bronce: 2 }, rarity: { poco: 20, raro: 50, epico: 30 }, pity: 'epico', text: 'Una encina vieja y un vellón que cuelga sin viento.',
        reward: { rarity: 'epico', title: 'Quien veló al dragón', kleos: 12, god: 'ares' } },
    },
    duelScale: { dragon_vellocino: [2.3, 1.7] },
    bossRules: { dragon_vellocino: ['Se enrosca y guarda hasta que lo cansas.', { guardia: 40 }] },
    people: {
      medea: person('Medea', 'Hechicera, hija del rey', 'aia', 'templos', 'manto', [7, 4], 'Cortar raíces a oscuras', 'hierba',
        ['«Mi padre confía en los muros. Yo, en lo que crece al pie.»', '«No me gusta lo que sé hacer. Lo hago igual.»', '«Los extranjeros prometen mucho y cargan poco.»'],
        ['Te mira las manos antes que la cara.', 'Te enseña a distinguir dos raíces casi iguales.', 'Habla de su hermano pequeño.', 'Te da un frasco sellado y te pide que no lo abras.'],
        'Raíz de azafrán', ['No está segura de querer irse.', 80, 'Lo cuentas en el palacio.'], herbs(4, 8), ['«Hay luna oscura.»', '«El rey hoy no ha comido.»']),
      apsirto: person('Apsirto', 'Príncipe de la Cólquide', 'aia', 'puerta', 'lanza', [6, 5], 'Contar los barcos que no son suyos', 'bronce',
        ['«Mi padre dice que alguien vendrá a robar. Lo sabe porque se lo han dicho.»', '«Mi hermana habla poco conmigo. Es mala señal.»', '«Algún día mandaré. Mientras, vigilo.»'],
        ['Te saluda con la lanza baja.', 'Te cuenta cómo creció entre hechizos.', 'Habla de su hermana con una mezcla rara.', 'Te enseña la mejor guardia de palacio.'],
        'Cinta de guardia', ['Teme por su hermana y no sabe decírselo.', 50, 'Lo cuentas a Medea.'], fights(3, 7), ['«Hay una nave desconocida en el puerto.»', '«Mi padre sospecha de todos.»']),
    },
  });

  // ---------- Menfis (Egipto) ----------
  DATA.addRegion({
    id: 'menfis',
    cities: { menfis: isle('Menfis', ['hierba', 'piel'], [1, 1.1, 0.9, 2.5], ['pelta', 'linotorax', 'ojo'], 'Piedra que lleva más años que cualquier relato.',
      'Lino fino, papiro y perfumes que no reconoces.', 'El templo de Ptah, y gatos por todas partes.', 'Cerveza espesa y nadie con prisa.', 'El embarcadero del Nilo, lleno de barcas.') },
    enemies: {
      cocodrilo_nilo: ['Cocodrilo del Nilo', 150, 35, 8, 170, 30, 'serpiente', 'piel', 'Abre la boca al atacar: golpea al cerrarla.'],
      saqueador_delta: ['Saqueador del delta', 140, 33, 7, 160, 60, 'hombre', 'bronce', 'Va en barca: arrójalo al agua.'],
      proteo_cambiante: ['Proteo, el que cambia', 170, 33, 8, 190, 0, 'sombra', 'hierba', 'Cambia de forma: agárralo y no lo sueltes.'],
      busiris: ['Busiris, el rey de los sacrificios', 400, 39, 13, 950, 340, 'hombre', 'bronce', 'Ya tiene el cuchillo: que ataque, y luego tú.'],
    },
    zones: {
      delta: { city: 'menfis', name: 'Delta del Nilo', level: '15-18', min: 15, enemies: ['cocodrilo_nilo', 'saqueador_delta', 'guardia_colco'], boss: 'busiris',
        gather: { hierba: 4, piel: 2 }, rarity: { poco: 20, raro: 50, epico: 30 }, pity: 'raro', text: 'Cañaverales, barro y un rey que cobra con sangre.',
        reward: { rarity: 'epico', title: 'Quien detuvo el cuchillo', kleos: 12, god: 'hermes' } },
    },
    duelScale: { busiris: [2.2, 1.65], proteo_cambiante: [2.1, 1.65] },
    bossRules: { busiris: ['Sacrifica con calma: ataca fuerte y descubre el flanco.', { carga: 45 }], proteo_cambiante: ['Cambia de forma a cada golpe: no se deja pegar dos veces igual.', { respiro: 20 }] },
    people: {
      proteo: person('Proteo', 'Viejo del mar', 'menfis', 'puerto', 'manto', [8, 5], 'Contar focas en la orilla', 'piel',
        ['«Lo sé todo y no lo cuento a quien pregunta mal.»', '«Cambio de forma por costumbre. Si no, me aburro.»', '«Hay quien me agarra y se asusta de lo que sale.»'],
        ['Te mira desde una foca.', 'Se transforma delante de ti sin ceremonia.', 'Habla de sus focas con cariño.', 'Te dice algo tuyo que nadie sabe.'],
        'Piel de foca vieja', ['Todo lo que cuenta es verdad, aunque no sirva de nada.', 60, 'Lo cuentas en los puertos.'], hides(3, 8), ['«La marea cambia.»', '«Esta vez soy una roca.»']),
      polidamna: person('Polidamna', 'Sanadora de Egipto', 'menfis', 'casa', 'manto', [6, 3], 'Machacar hierbas en mortero', 'hierba',
        ['«Aquí hay más remedios que enfermos. Eso dice algo.»', '«Dos gotas curan. Tres, no.»', '«Una reina griega vino a mí buscando olvido. Se lo di.»'],
        ['Te huele la ropa.', 'Te hace probar una raíz amarga.', 'Habla de su maestra.', 'Te guarda un frasco.'],
        'Frasco de arcilla', ['Sabe qué hierba quita el dolor del todo, y no la vende.', 70, 'Lo cuentas a un médico.'], herbs(4, 7), ['«Hay una hierba nueva.»', '«No me traigas más flores. Raíces.»']),
    },
  });

  // ---------- Sagas ----------
  Object.assign(DATA.sagas, {
    quimera: {
      name: 'La que respira fuego', city: 'xanto',
      acts: [
        { title: 'La hospitalidad', text: 'Glauco te ofrece el pan y su coraza de oro a cambio de tu coraza de bronce. En su familia es tradición: así empezó una vieja amistad con un griego.',
          options: [
            ['Intercambiar armaduras', 'Su oro pesa más. Él sonríe: «Pierdo en valor, gano en historia».', { item: 'armadura_glauco', kleos: 3 }],
            ['Aceptar solo el pan', 'Comes sin deber nada. Glauco lo entiende y no lo comenta.', {}],
            ['Rechazar y seguir camino', 'Se queda con la mano tendida un instante largo.', { hubris: 1 }],
          ] },
        { title: 'La ladera', text: 'La Quimera espera arriba. Belerofonte te mira subir sin decir nada.', echo: ['Subes con el oro de Glauco al pecho: el fuego se resbala.', 'Subes sin deudas, solo con tu bronce.', 'Subes con un nudo que no esperabas.'],
          options: [
            ['Enfrentarla', 'Tres bocas, tres ruidos, un cuerpo. Al final cae.', { fight: 'quimera', soften: [0, 0, 0.8], kleos: 8, god: ['poseidon', 80] }],
            ['Esperar a que Belerofonte te dé un consejo', 'Te cuenta cómo cayó. Es el mejor consejo que oirás.', { kleos: 2, god: ['atenea', 50] }],
          ] },
      ],
    },
    vellocino: {
      name: 'El vellón de la encina', city: 'aia',
      acts: [
        { title: 'La hija del rey', text: 'Medea sabe cómo dormir al dragón. Quiere algo a cambio: una promesa que no sabes si podrás cumplir.',
          options: [
            ['Prometerle que se irá contigo', 'Asiente con una sonrisa que no es de alegría.', { kleos: 2 }],
            ['Pagar con plata', 'Pesa las monedas. «Así no hay deuda, pero tampoco confianza.»', { cost: 150 }],
            ['Dormir tú al dragón con tus propias manos', 'Te dice que serás tonto, y se aparta.', { hubris: 1 }],
          ] },
        { title: 'El dragón', text: 'La encina, el vellón, el dragón enroscado. Es de noche.', echo: ['Medea canta bajo el árbol y el dragón cabecea.', 'Medea te ha dado un frasco, no su compañía.', 'Estás solo con lo que traes.'],
          options: [
            ['Tomar el vellón', 'El vellón pesa más de lo que parecía. Lo ciñes sobre el pecho.', { fight: 'dragon_vellocino', soften: [0, 0, 0.75], item: 'vellocino', kleos: 10, god: ['ares', 60] }],
            ['Volver con las manos vacías', 'Lo que no se coge no se pierde.', { gold: 20 }],
          ] },
      ],
    },
    proteo: {
      name: 'El viejo de las focas', city: 'menfis',
      acts: [
        { title: 'Esperar en la orilla', text: 'Proteo sale a mediodía y cuenta sus focas. Hay que esperarlo escondido entre ellas, cubierto de pieles.',
          options: [
            ['Cubrirte con una piel de foca', 'Hueles a pescado una semana. Él no se da cuenta.', { mat: { piel: 2 } }],
            ['Esconderte detrás de una roca', 'Te ve y suspira. No dice nada.', {}],
            ['Pedirle ayuda a Polidamna', 'Te da un ungüento que apesta distinto. Funciona.', { cost: 40 }],
          ] },
        { title: 'El que cambia', text: 'Agarrarlo es fácil. Retenerlo, no: será león, será serpiente, será agua.', echo: ['La piel de foca lo confunde: te toma por una de las suyas.', 'Te ha visto desde lejos. Sabe que vas.', 'El ungüento lo desorienta.'],
          options: [
            ['No soltarlo hasta que hable', 'Cuando recupera su forma de viejo, te mira cansado y te dice lo que sabe.', { fight: 'proteo_cambiante', soften: [0, 0, 0.7], item: 'nepente', kleos: 6, god: ['poseidon', 60] }],
            ['Soltarlo y pedirle que te cuente por las buenas', 'Se ríe. Te cuenta menos, pero por voluntad propia.', { kleos: 2, gold: 40 }],
          ] },
      ],
    },
  });

  // ---------- Ritos ----------
  Object.assign(DATA.rites, {
    intercambio: { city: 'xanto', name: 'Intercambio de armaduras', text: 'Cambias tu coraza por la de un huésped, como hicieron los abuelos. Gana quien la lleva mejor.',
      cost: { mat: { bronce: 3 } }, give: { upgrade: 'armadura', kleos: 2 }, once: true },
    filtro_medea: { city: 'aia', name: 'El filtro de Medea', text: 'Medea prepara un filtro de raíces y luna. No sabe a nada bueno, pero sirve.',
      cost: { gold: 120 }, give: { shape: 'filtro_medea', god: ['hermes', 40] }, once: true },
    casa_vida: { city: 'menfis', name: 'La Casa de la Vida', text: 'Los escribas te dejan leer papiros que no son para ti. Entiendes la mitad. La mitad ya es mucho.',
      cost: { gold: 150 }, give: { attr: { mente: 2 }, kleos: 3 }, once: true },
  });

  // ---------- Forma ----------
  DATA.shapes.filtro_medea = { name: 'Filtro de Medea', text: 'Los sentidos se afinan y el cuerpo responde antes de pensar.', days: 5, stats: { atk: 3, def: 2, maxHp: 15, crit: 0.06, dodge: 0.05 } };

  // ---------- Piezas ----------
  Object.assign(DATA.items, {
    armadura_glauco: ['Armadura de oro de Glauco', 'armadura', 'legendario', { def: 9, hp: 20 }],
    vellocino: ['Vellocino de oro', 'armadura', 'legendario', { def: 8, hp: 25, dodge: 0.04 }],
    nepente: ['Nepente de Polidamna', 'amuleto', 'legendario', { hp: 30, def: 2 }],
  });
  Object.assign(DATA.history, {
    armadura_glauco: ['La vistió Glauco, que la cambió por una de bronce sin pensarlo mucho.', 'Dicen que Zeus le nubló el juicio para que el trato resultara tan raro.', 'Hoy te protege a ti, que no recuerdas haber pagado la diferencia.'],
    vellocino: ['Colgó de una encina, guardado por un dragón que no dormía.', 'Se lo llevaron entre una promesa, un hechizo y un hermano muerto.', 'Ahora pesa sobre tu pecho. Pesa más de lo que debería.'],
    nepente: ['Se lo dio Polidamna a una reina que quería olvidar.', 'La reina olvidó lo que quería y lo que no. Bebió y vivió.', 'Lo tienes tú ahora, y el olvido te mira de lejos.'],
  });
})(this);
