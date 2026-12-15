// Etapa 18: héroes con gesta propia y señales de los dioses. Los textos son inventados; el mito es la base.
(function (root) {
  const DATA = typeof module !== 'undefined' ? require('./data.js') : root.DATA;

  // Cada gesta: [ciudad, lo que hace allí, lo que dice]. `deed` es el paso de la hazaña. `pace`, días entre pasos.
  DATA.gestas = {
    jason: { name: 'Jasón', start: 3, pace: 4, min: 16, foe: 'dragon_vellocino', deed: 3, prize: { gold: 150, kleos: 10 }, title: 'Quien llegó antes que Jasón',
      steps: [
        ['yolco', 'Reúne a los argonautas en el astillero: cincuenta nombres y una sola nave.', '«Quien no sepa remar, que sepa callar.»'],
        ['lemnos', 'Se queda más de lo previsto con las mujeres de la isla.', '«Dicen que me retrasé. Las islas son así.»'],
        ['maronea', 'Acompaña al viejo Fineo, al que las arpías le robaban la comida.', '«Se come mejor cuando nadie te la quita.»'],
        ['aia', 'Pide el vellón al rey, que le pone tres pruebas imposibles.', '«Medea sabe cosas. Yo sé fingir que las entiendo.»'],
        ['yolco', 'Vuelve con el vellón y con una esposa que ya no confía en nadie.', '«Ahora hay que contarlo bien.»'],
      ],
      done: 'Jasón vuelve a Yolco con el vellocino. Lo cuenta mejor de lo que fue.', late: 'Jasón llega a Aia y el dragón ya no está. Nadie sabe quién se le adelantó.', fail: 'Jasón abandona la nave a medio camino: el viaje se lo comió.' },
    teseo: { name: 'Teseo', start: 8, pace: 3, min: 10, foe: 'minotauro', deed: 3, prize: { gold: 110, kleos: 8 }, title: 'Quien entró antes que Teseo',
      steps: [
        ['megara', 'Despeña a Escirón por su propio acantilado.', '«Cada uno se merece su camino.»'],
        ['corinto', 'Dobla un pino y devuelve a Sinis su propia trampa.', '«Hay que conocer el truco antes de usarlo.»'],
        ['atenas', 'Se da a conocer a su padre con una espada que dejó bajo una roca.', '«Tardé en levantar la piedra. Más en entender por qué.»'],
        ['cnoso', 'Entra en el laberinto con un ovillo y sale sin él.', '«El hilo se lo debo a quien no esperaba.»'],
        ['atenas', 'Vuelve, y se le olvida cambiar la vela.', '«Fue un despiste. Pesa igual.»'],
      ],
      done: 'Teseo vuelve a Atenas, rey antes de lo que pensaba y con una vela equivocada.', late: 'Teseo llega a Cnoso y el laberinto está en silencio: alguien ya salió.', fail: 'Teseo se pierde en el camino y no pasa de Corinto.' },
    perseo: { name: 'Perseo', start: 13, pace: 4, min: 12, foe: 'serpiente_marina', deed: 2, prize: { gold: 100, kleos: 8 }, title: 'Quien rescató antes que Perseo',
      steps: [
        ['argos', 'Sale con unas sandalias prestadas y un zurrón que aún no sabe para qué sirve.', '«Me han dicho que no mire. Todo lo demás es opcional.»'],
        ['hesperides', 'Pide el camino a Atlante, que ya no se fía de nadie.', '«Hay quien carga el cielo. Yo, un saco.»'],
        ['etiopia', 'Una muchacha encadenada a una roca y un monstruo que sube con la marea.', '«Hoy es mejor que me adelante la valentía que la prudencia.»'],
        ['argos', 'Vuelve con un trofeo que nadie quiere mirar.', '«Cúbranlo. Por favor.»'],
      ],
      done: 'Perseo vuelve a Argos con su trofeo envuelto en un trapo. Nadie lo desenvuelve.', late: 'Perseo llega a la roca y la muchacha ya está libre. Nadie sabe de quién fue.', fail: 'Perseo pierde las sandalias en una tormenta y se queda en tierra.' },
    edipo: { name: 'Edipo', start: 18, pace: 3, min: 11, foe: 'esfinge', deed: 2, prize: { gold: 90, kleos: 7 }, title: 'Quien contestó antes que Edipo',
      steps: [
        ['corinto', 'Se va de la casa de sus padres para escapar de una profecía.', '«Quien se aleja de lo que teme, ¿hacia dónde va?»'],
        ['delfos', 'Pregunta lo que no debía y se lo contestan.', '«Hay respuestas que cuesta más oír que preguntar.»'],
        ['tebas', 'Una Esfinge sentada en el camino, con un acertijo y mucha paciencia.', '«Contestar es lo único que sé hacer bien.»'],
        ['tebas', 'Se sienta en el trono de una ciudad que no ha mirado con atención.', '«Todo está en orden. Eso me inquieta.»'],
      ],
      done: 'Edipo reina en Tebas. Todo marcha bien, y eso dura.', late: 'Edipo llega a Tebas y la Esfinge ya no está. Nadie quiere decir quién la venció.', fail: 'Edipo se queda en Delfos, tratando de olvidar lo que le dijeron.' },
    heracles: { name: 'Heracles', start: 23, pace: 4, min: 14, foe: 'jabali_erimanto', deed: 2, prize: { gold: 140, kleos: 9 }, title: 'Quien cumplió antes que Heracles',
      steps: [
        ['micenas', 'Euristeo le da un encargo desde el fondo de una tinaja.', '«Si me escondiera tanto, también mandaría.»'],
        ['tegea', 'Persigue una cierva durante un año sin hacerle daño.', '«Lo difícil es cansarla a ella, no a mí.»'],
        ['olimpia', 'Baja un jabalí de la nieve y se lo lleva sobre los hombros.', '«Pesa menos que el miedo de quien lo ve.»'],
        ['micenas', 'Entrega el encargo y vuelve a empezar con otro.', '«Mientras haya trabajos, hay camino.»'],
      ],
      done: 'Heracles entrega el encargo en Micenas. Euristeo se esconde dentro de la tinaja.', late: 'Heracles llega a Olimpia y el jabalí ya baja atado por otro. Se encoge de hombros.', fail: 'Heracles, harto, tira el encargo a un río y se va a descansar.' },
    odiseo: { name: 'Odiseo', start: 28, pace: 5, min: 14, foe: 'pretendiente', deed: 3, prize: { gold: 120, kleos: 9 }, title: 'Quien llegó a Ítaca antes que Odiseo',
      steps: [
        ['troya', 'Deja el caballo de madera ante una puerta que dice sí.', '«A veces lo único que hace falta es esperar dentro.»'],
        ['eea', 'Se come una advertencia con un trago de vino de bruja.', '«Todo el mundo quiere cuidarme. Prefiero no preguntar por qué.»'],
        ['ogigia', 'Siete años mirando el mar con una mujer que no lo deja irse.', '«Nadie pierde la patria. Se le queda a uno en el bolsillo.»'],
        ['itaca', 'Entra en su propia casa vestido de mendigo.', '«Si me reconocen, todo vuelve a empezar.»'],
      ],
      done: 'Odiseo recupera su casa. Penélope lo hace esperar un poco más.', late: 'Odiseo llega a Ítaca y los pretendientes ya no están. Nadie cuenta cómo.', fail: 'Odiseo se pierde en una isla de lotos y deja de preguntar por casa.' },
    cadmo: { name: 'Cadmo', start: 33, pace: 3, min: 8, foe: 'sembrado', deed: 1, prize: { gold: 80, kleos: 6 }, title: 'Quien sembró antes que Cadmo',
      steps: [
        ['delfos', 'Busca a su hermana y le mandan seguir a una vaca.', '«Hace años que no discuto con un animal.»'],
        ['tebas', 'Siembra unos dientes y se levantan hombres armados.', '«Les tiro una piedra: se pelean entre ellos.»'],
        ['tebas', 'Funda una ciudad con los cinco que quedan en pie.', '«Hay ciudades que empiezan peor.»'],
      ],
      done: 'Cadmo funda Tebas con los cinco que sobrevivieron a la siembra.', late: 'Cadmo llega a Tebas y el campo ya está arado y lleno de huesos. Se vuelve.', fail: 'Cadmo pierde de vista a la vaca y no la vuelve a encontrar.' },
    belerofonte: { name: 'Belerofonte', start: 38, pace: 4, min: 15, foe: 'quimera', deed: 1, prize: { gold: 130, kleos: 9 }, title: 'Quien subió al fuego antes que Belerofonte',
      steps: [
        ['corinto', 'Doma un caballo alado con una brida de oro que no era suya.', '«Obedece porque quiere. Eso es lo peligroso.»'],
        ['xanto', 'Sube a la ladera donde la Quimera lleva años quemando pastos.', '«Desde arriba se ve todo lo que no deberías querer.»'],
        ['corinto', 'Vuelve, y le queda un hueco en el pecho donde antes estaba la modestia.', '«Quizá me haya pasado de altura.»'],
      ],
      done: 'Belerofonte baja con la Quimera vencida. Desde entonces mira hacia arriba demasiado.', late: 'Belerofonte llega a Xanto y la ladera ya no humea. Mira al cielo, ofendido.', fail: 'Belerofonte se asusta de su propio caballo y se queda con los pies en la tierra.' },
  };

  // Señales: un dios (o alguien menor) se hace notar. Honrarlo cuesta 10 dracmas; ignorarlo no cuesta nada.
  DATA.omens = {
    zeus: ['Zeus', 'Un trueno sin nubes. Los viejos callan.'], poseidon: ['Poseidón', 'El agua del pozo sube sin que haya llovido.'],
    afrodita: ['Afrodita', 'Una paloma se posa en tu hombro y no se va.'], artemisa: ['Artemisa', 'Una cierva te mira desde el borde del camino.'],
    atenea: ['Atenea', 'Una lechuza te sigue entre los tejados.'], hermes: ['Hermes', 'Encuentras una moneda donde no la tenías.'],
    dioniso: ['Dioniso', 'Alguien deja una copa de vino junto a tu puerta.'], apolo: ['Apolo', 'Suena una nota de lira, y no hay lira.'],
    hera: ['Hera', 'Un pavo real cruza la plaza como si fuera suya.'], ares: ['Ares', 'Un cuervo posado en una lanza clavada.'],
    demeter: ['Deméter', 'Una espiga crece en tu umbral.'], hefesto: ['Hefesto', 'Una chispa que no apaga el agua.'],
    hestia: ['Hestia', 'El fuego de la casa arde azul un momento.'], hades: ['Hades', 'Tu sombra tarda un instante en seguirte.'],
    temis: ['Temis', 'Una balanza sin dueño oscila en el mercado.'], pan: ['Pan', 'Un silbido de flauta en el monte, y nadie.'],
    rea: ['Rea', 'Una mujer mayor te ofrece un pan y desaparece.'], dafne: ['Dafne', 'Una rama de laurel brota de una piedra.'],
  };
  DATA.omenGifts = {
    temis: '+2 kleos: la balanza se inclina de tu lado.', pan: 'Heridas curadas y +10 XP: el monte te deja ir ligero.',
    rea: '+40 dracmas: el pan viene con una bolsa.', dafne: '+30 XP: el laurel te roza la frente.',
  };
  DATA.epic = { omenChance: 0.22 };
  if (typeof module !== 'undefined') module.exports = DATA;
})(this);
