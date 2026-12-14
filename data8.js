// Etapa 8: gente de Atenas y Esparta, compañeros, mascota, forja y conjuntos.
(function (root) {
  const DATA = typeof module !== 'undefined' ? require('./data7.js') : root.DATA;

  Object.assign(DATA.people, {
    caliope: {
      name: 'Calíope', role: 'Rapsoda', city: 'atenas', place: 'taberna', figure: 'manto', when: [6, 1], with: 'Ensayar versos hasta que se apague la lámpara', gift: 'hierba',
      talk: ['«Un verso de más y te tiran los huesos de aceituna.»', '«A los héroes los cuento mejor cuando ya no pueden corregirme.»', '«Atenas escucha. Luego discute lo que no ha oído.»'],
      perks: ['Te cuenta lo que se canta en la ciudad.', 'Puede acompañarte y enredar al enemigo con la voz.', 'Te confía un secreto.', 'Sellas el vínculo: +2 de kleos.'],
      scenes: ['Te pide tu nombre dos veces, para medirlo en un verso.', 'Canta sin público. Se calla cuando entras y luego sigue.', 'Te enseña una tablilla llena de tachones.', 'Pone tu nombre al final de su mejor canto.'],
      keepsake: 'Plectro de cuerno',
      secret: ['El canto que le dio fama lo compuso su maestro, que murió sin firmarlo.', 40, 'Lo cuentas en el gimnasio.'],
      promise: { text: 'Gana tres cacerías antes de seis días. Necesito algo que cantar.', kind: 'victorias', n: 3, days: 6 },
      letters: ['«He cambiado dos versos tuyos. Ahora suenas más alto.»', '«En la taberna preguntan si existes.»'],
    },
    fanes: {
      name: 'Fanes', role: 'Alfarero del Cerámico', city: 'atenas', place: 'taller', figure: 'manto', when: [5, 1], with: 'Cargar el horno juntos', gift: 'piel',
      talk: ['«El barro no miente. Si lo apuras, se raja.»', '«Pinto héroes. Ninguno ha venido a quejarse de la nariz.»', '«Los espartanos compran sin adornos. Qué desperdicio.»'],
      perks: ['Te enseña a mirar una pieza.', 'Te da un recuerdo de su horno.', 'Te confía un secreto.', 'Sellas el vínculo: +2 de kleos.'],
      scenes: ['Te deja girar el torno y se ríe del resultado.', 'Guarda tu cuenco torcido en el estante bueno.', 'Cierra el taller y saca un vaso envuelto en lana.', 'Pinta tu emblema en una crátera y la firma.'],
      keepsake: 'Cuenco torcido',
      secret: ['Vende vasos como antiguos, envejecidos en el pozo.', 50, 'Lo cuentas en el ágora.'],
      promise: { text: 'Tráeme dos pieles para el fuelle.', kind: 'mat', mat: 'piel', n: 2, days: 6 },
      letters: ['«El horno salió bien. Ven a ver antes de que venda lo mejor.»', '«Me falta leña y me sobra opinión.»'],
    },
    brasidas: {
      name: 'Brásidas', role: 'Veterano de la falange', city: 'esparta', place: 'gimnasio', figure: 'lanza', when: [5, 2], with: 'Sostener el escudo hasta que tiemblen los brazos', gift: 'bronce',
      talk: ['«El escudo es para el de al lado.»', '«Hablas mucho. No está mal. Sigue de pie.»', '«Volví de tres guerras. No sé para qué.»'],
      perks: ['Te corrige la guardia.', 'Puede acompañarte y cubrirte con el escudo.', 'Te confía un secreto.', 'Sellas el vínculo: +2 de kleos.'],
      scenes: ['Te golpea el escudo tres veces. Aguantas dos.', 'Se coloca a tu izquierda sin decir nada.', 'Limpia una lanza que no es suya.', 'Te ata él mismo la correa del escudo.'],
      keepsake: 'Correa de escudo gastada',
      secret: ['Abandonó el escudo una vez, de noche, y volvió a buscarlo antes del alba.', 45, 'Lo cuentas en la mesa común.'],
      promise: { text: 'Gana cuatro peleas en ocho días. Entonces hablamos.', kind: 'victorias', n: 4, days: 8 },
      letters: ['«Entrena. No esperes a necesitarlo.»', '«Hay caldo. No prometo que sea bueno.»'],
    },
    thaleia: {
      name: 'Talía', role: 'Curandera del santuario', city: 'esparta', place: 'templos', figure: 'manto', when: [7, 2], with: 'Secar hierbas y clasificarlas', gift: 'hierba',
      talk: ['«La herida que escondes es la que mata.»', '«Aquí no se quejan. Por eso llegan tarde.»', '«Siéntate. No preguntes qué es.»'],
      perks: ['Te explica qué hierba es cuál.', 'Te da un recuerdo de su mesa.', 'Te confía un secreto.', 'Sellas el vínculo: +2 de kleos.'],
      scenes: ['Te venda sin preguntar quién fue.', 'Te deja un atado de tomillo en la puerta.', 'Habla de los que no pudo salvar, por su nombre.', 'Te enseña la mezcla que solo sabía su madre.'],
      keepsake: 'Atado de tomillo del Eurotas',
      secret: ['Atendió a un mensajero enemigo y lo dejó marchar.', 40, 'Lo cuentas a los éforos.'],
      promise: { text: 'Tráeme tres hierbas antes de que acabe la semana.', kind: 'mat', mat: 'hierba', n: 3, days: 7 },
      letters: ['«No te he visto cojear. Espero que sea buena señal.»', '«Se secó el tomillo. Ven a por el tuyo.»'],
    },
  });

  // Quién puede ir contigo. good: el encargo que se le da mejor. felt: lo que piensa de tus actos.
  DATA.companions = {
    alke: {
      style: 'Dispara en cada ronda.', switches: ['ataque', 'cura'], good: 'cazar',
      felt: { robar: -6, sabotear: -8, secreto: -10, ofrenda: 2, paz: 3, luchar: 2 },
      says: { nikandra: 'Sabe más de lo que cuenta. Cuidado con lo que sueltas.', brasidas: 'Ese aguanta. No sé si piensa.', caliope: 'Habla bonito. No me fío.', default: 'Acaba pronto. Hay luz todavía.' },
      story: [
        ['Alke se para ante una huella antigua. «Aquí cazaba con mi hermana. Ella era la buena.»'],
        ['De noche afila la misma punta una y otra vez. «No volví a Tegea desde que se fue.»'],
        ['Encuentra la marca de su hermana en un árbol, reciente. «Está viva. ¿Voy o me quedo?»',
          ['Ve a buscarla. Te espero.', 'Vuelve a los tres días, sola y más ligera. «No quiso venir. Está bien así.»', { loyalty: 20, kleos: 2 }],
          ['Te necesito aquí.', 'Rompe la corteza con la marca y no vuelve a mencionarlo.', { loyalty: -5, gold: 40 }]],
      ],
    },
    brasidas: {
      style: 'Pega menos, pero recibes un 15 % menos.', switches: ['cubrir'], good: 'espiar',
      felt: { robar: -10, sabotear: -12, secreto: -6, ofrenda: 3, paz: -3, luchar: 6 },
      says: { thaleia: 'Me ha cosido dos veces. No se lo digas a nadie.', caliope: 'Canta guerras en las que no estuvo.', alke: 'Buen pulso. Poca paciencia.', default: 'Sé breve.' },
      story: [
        ['Brásidas cuenta los pasos hasta la puerta, siempre. «Costumbre. Se me quedó de una retirada.»'],
        ['«Mi compañero de escudo tenía un hijo. No sabe cómo murió su padre.»'],
        ['Te pide que le acompañes a contárselo. «¿La verdad, o lo que le ayude?»',
          ['La verdad.', 'El muchacho calla mucho rato y luego pide aprender. Brásidas asiente.', { loyalty: 15, kleos: 3 }],
          ['Que murió de pie.', 'El muchacho sonríe. Brásidas no vuelve a mirarte en toda la tarde.', { loyalty: -5, item: 'aspis' }]],
      ],
    },
    caliope: {
      style: 'No pega: el enemigo falla más.', switches: ['enredo'], good: 'comerciar',
      felt: { robar: -4, sabotear: -6, secreto: -12, ofrenda: 3, paz: 8, luchar: -3 },
      says: { fanes: 'Sus vasos antiguos son de la semana pasada. Divino.', nikandra: 'Toda ciudad tiene una así. Las buenas cobran menos.', brasidas: 'No rima con nada.', default: 'Déjalo hablar. Luego lo usaremos.' },
      story: [
        ['Calíope recita mal a propósito. «Era el verso de mi maestro. No sé cantarlo entero.»'],
        ['Un viejo la llama ladrona en plena calle. No responde.'],
        ['«Puedo cantar su nombre delante de todos, o seguir como hasta ahora.»',
          ['Di su nombre.', 'Pierde la mitad del público. Canta mejor que nunca.', { loyalty: 20, kleos: 4 }],
          ['Los muertos no cobran.', 'Llena la plaza. Te da tu parte y no te mira al dártela.', { loyalty: -10, gold: 80 }]],
      ],
    },
  };
  DATA.storyWins = [3, 8, 15];
  DATA.switches = { ataque: 'que dispare', cura: 'que te vende', cubrir: 'que te cubra y devuelva', enredo: 'que lo enrede' };
  DATA.heirs.companero[0] = 'Quien iba a tu lado';

  DATA.techniques.artesano = ['Cepo de bronce', 'Golpeas y recibes la mitad.'];
  DATA.recipes = {
    fresno: { level: 1, bronce: 1, piel: 1 },
    mimbre: { level: 1, piel: 2 },
    cuero: { level: 1, piel: 3 },
    xifos: { level: 4, bronce: 3, piel: 1 },
    linotorax: { level: 4, piel: 5 },
    pelta: { level: 4, bronce: 2, piel: 3 },
    corintia: { level: 9, bronce: 6, colmillo: 2 },
    coraza: { level: 9, bronce: 8, piel: 2 },
    aspis: { level: 9, bronce: 6, piel: 3, colmillo: 1 },
  };
  Object.assign(DATA.sets, {
    atico: { name: 'Conjunto ático', items: ['arco', 'linotorax'], text: '+8 % de golpe crítico.', bonus: { crit: 0.08 } },
    lacedemonio: { name: 'Conjunto lacedemonio', items: ['xifos', 'pelta'], text: '+2 de ataque y +2 de defensa.', bonus: { atk: 2, def: 2 } },
  });
  if (typeof module !== 'undefined') module.exports = DATA;
})(this);
