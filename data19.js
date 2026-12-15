// Etapa 19: historias largas que se cruzan. Los textos son inventados; el mito es la base.
// Opción: { t: etiqueta, r: lo que pasa, gold, kleos, xp, trato: { ciudad: n }, mark: marca, needs: marca necesaria, hint: por qué no.
(function (root) {
  const DATA = typeof module !== 'undefined' ? require('./data.js') : root.DATA;

  DATA.cycles = {
    edipo: { name: 'La peste de Tebas', min: 9, gap: 2, title: 'Testigo de Tebas', chapters: [
      { city: 'tebas', title: 'La peste', text: 'Tebas se muere de fiebre y de miedo. Creonte, con los ojos hundidos, te pide ayuda sin pedirla del todo: algo en esta ciudad está manchado y nadie dice qué.',
        options: [
          { t: 'Preguntar en el mercado', r: 'Cada puesto cuenta una versión. Todas tienen un muerto en común: el rey Layo.', xp: 20, mark: 'peste_mercado' },
          { t: 'Pagar remedios a los sanadores', r: 'Se acaban las hierbas el mismo día, pero la gente recuerda quién las pagó.', gold: -60, trato: { tebas: 2 } },
          { t: 'Ofrecerte para ir a Delfos', r: 'Creonte asiente aliviado: él ya iba a pedírtelo.', kleos: 1, mark: 'mensajero' },
        ] },
      { city: 'delfos', title: 'La Pitia', text: 'La Pitia habla entre humos y sin mirarte. Dice que la peste se irá cuando se expulse al que mató a Layo. Y que ese hombre vive entre vosotros.',
        echo: { mensajero: 'Vas con el encargo de Creonte, y la sacerdotisa lo sabe antes de que abras la boca.' },
        options: [
          { t: 'Llevarlo a Creonte tal cual', r: 'Lo repites palabra por palabra. Creonte baja la cabeza.', kleos: 1, trato: { tebas: 1 }, mark: 'dijo' },
          { t: 'Callar la parte de «entre vosotros»', r: 'Guardas la mitad que más pesa. Quizá sea un favor, quizá una cobardía.', mark: 'callado' },
          { t: 'Pagar por preguntar más', r: 'La Pitia cobra por cada sílaba extra. Lo que oyes no te deja dormir.', gold: -40, xp: 25, mark: 'sabe_mas' },
        ] },
      { city: 'tebas', title: 'El ciego', text: 'Tiresias se niega a hablar en palacio. Dice que no quiere lo que sabe, y que Edipo se enfadará si se lo dice.',
        echo: { callado: 'Tiresias nota tu silencio y asiente despacio, como quien reconoce a un cómplice.', dijo: 'Tiresias sabe que has repetido lo que dijo la Pitia y te mira con algo parecido al agradecimiento.', sabe_mas: 'Tiresias te susurra: «Ya sabes demasiado, extranjero.»' },
        options: [
          { t: 'Presionarlo hasta que hable', r: 'Habla. Se arrepiente. Tú también.', kleos: 2, trato: { tebas: -1 }, mark: 'presiono' },
          { t: 'Dejar que hable cuando quiera', r: 'Tarda una tarde y una jarra. Lo que cuenta es peor de lo que imaginabas.', xp: 20, mark: 'espera' },
          { t: 'Decirle a Edipo lo que ya sabes', r: 'Edipo te escucha sin interrumpir. Es lo más difícil que has visto hacer a nadie.', kleos: 3, mark: 'verdad', needs: 'sabe_mas', hint: 'Necesitas haber preguntado más en Delfos.' },
        ] },
      { city: 'tebas', title: 'El final', text: 'Edipo lo comprende todo en una tarde. Yocasta se encierra. El pueblo espera en la plaza, y ninguno sabe qué decir.',
        echo: { verdad: 'Edipo recuerda que fuiste tú quien le dijo la verdad cara a cara.', presiono: 'Tiresias te evita la mirada.' },
        options: [
          { t: 'Quedarte con él hasta el amanecer', r: 'No dices nada. Es lo único que sirve. Por la mañana te dan las gracias.', kleos: 4, trato: { tebas: 2 } },
          { t: 'Acompañar a Antígona, que no sabe qué hacer', r: 'La niña no pregunta nada. Se agarra a tu manto hasta quedarse dormida.', kleos: 3, xp: 30, mark: 'antigona' },
          { t: 'Marcharte antes de que amanezca', r: 'La ciudad no te lo reprocha. Tú sí, a ratos.', gold: 50, trato: { tebas: -1 } },
        ] },
    ] },
    atreo: { name: 'La casa de Atreo', min: 12, gap: 2, title: 'Quien vio caer una casa', chapters: [
      { city: 'micenas', title: 'El banquete', text: 'En Micenas se comenta, bajando la voz, un banquete que acabó mal hace años. Un anciano te invita a un cuenco de sopa, y a escuchar.',
        options: [
          { t: 'Oír la historia entera', r: 'Es peor de lo que dicen. No hay quien la cuente sin dejar de comer.', xp: 25, mark: 'conoce_banquete' },
          { t: 'Cambiar de tema', r: 'El anciano sonríe: «Todos cambian, hasta que no se puede».', gold: 20 },
          { t: 'Comprarle un recuerdo del palacio', r: 'Una copa muy vieja, con una mancha que no sale.', gold: -30, kleos: 1, mark: 'copa' },
        ] },
      { city: 'argos', title: 'Egisto', text: 'En Argos, un hombre de voz suave paga las rondas y pregunta cuándo vuelve el rey. Se llama Egisto y recuerda cada agravio de su padre.',
        echo: { conoce_banquete: 'Reconoces en su cara la del que sobrevivió a aquel banquete.' },
        options: [
          { t: 'Hacerte su amigo', r: 'Te presenta a media ciudad. Casi te cae bien.', trato: { argos: 2 }, mark: 'amigo_egisto' },
          { t: 'Avisar a un criado de palacio', r: 'El criado se encoge de hombros: «Aquí cada uno avisa a quien le conviene».', kleos: 1, mark: 'avisado' },
          { t: 'No meterte', r: 'Sigues tu camino. A veces es lo más sensato.', gold: 10 },
        ] },
      { city: 'micenas', title: 'El baño', text: 'Agamenón vuelve de Troya con una profetisa a su lado y media ciudad en la puerta. Clitemnestra lo recibe con alfombras rojas.',
        echo: { amigo_egisto: 'Egisto te guiña un ojo desde el fondo, como si ya hubierais hablado de esto.', avisado: 'El criado al que avisaste te mira desde lejos, impotente.' },
        options: [
          { t: 'Gritar una advertencia', r: 'Alguien te tapa la boca por tu bien. Agamenón entra sin oírte.', kleos: 2, trato: { micenas: -1 } },
          { t: 'Seguirlo hasta el baño', r: 'Te cierran la puerta en la cara con una sonrisa. Oyes lo que oyes.', xp: 30, mark: 'testigo' },
          { t: 'Proteger a la profetisa', r: 'Casandra te mira una vez, de verdad. «No servirá», dice. Lo haces igual.', kleos: 3, mark: 'casandra_salva' },
        ] },
      { city: 'micenas', title: 'Orestes', text: 'Años después, un muchacho vuelve a Micenas con un amigo callado. Trae algo que hacer y mucho miedo de hacerlo.',
        echo: { testigo: 'Recuerdas lo que oíste aquella tarde. Él también quiere saberlo.', casandra_salva: 'Alguien deja una rama de laurel en la puerta de tu cuarto. No se lo cuentas a nadie.' },
        options: [
          { t: 'Ayudarle a entrar sin que lo vean', r: 'Es lo justo y es lo terrible. Las dos cosas a la vez.', kleos: 4, trato: { micenas: 1 } },
          { t: 'Pedirle que se lo piense', r: 'No te hace caso. Pero te da las gracias por haberlo dicho.', xp: 40 },
          { t: 'Marcharte antes del final', r: 'No quieres estar en esa casa cuando suceda. Nadie lo querría.', gold: 40, trato: { micenas: -1 } },
        ] },
    ] },
    regreso: { name: 'El regreso de los héroes', min: 14, gap: 2, title: 'Quien miró el humo', chapters: [
      { city: 'troya', title: 'Humo', text: 'Troya arde todavía. Entre los escombros hay quien busca a los suyos y quien busca oro, y se parecen demasiado.',
        options: [
          { t: 'Ayudar a los que buscan a los suyos', r: 'Encuentras un niño bajo una viga. No sabes de quién es. Ya es tuyo para siempre.', kleos: 3, trato: { troya: 3 }, gold: -20, mark: 'ayudo_troya' },
          { t: 'Llevarte lo que nadie reclame', r: 'Hay mucho que nadie reclama. Pesa en las manos.', gold: 80, trato: { troya: -2 }, mark: 'saqueo' },
          { t: 'Buscar a Casandra', r: 'La encuentras cantando bajito en un altar. Te dice lo que viene y no se lo cree nadie.', xp: 35, mark: 'busco_casandra' },
        ] },
      { city: 'esparta', title: 'Helena', text: 'Menelao vuelve con Helena después de ocho años de viaje. En Esparta se les trata con una cortesía rígida, de la que se usa para no hablar.',
        echo: { ayudo_troya: 'Una mujer te dice que alguien le ha contado que cuidaste de los troyanos. No sabe si agradecértelo.', saqueo: 'Alguien nota el bronce troyano que llevas y no dice nada.' },
        options: [
          { t: 'Hablar con Helena a solas', r: 'No es lo que cuentan. Tampoco es lo contrario. Es una mujer cansada.', xp: 25, mark: 'hablo_helena' },
          { t: 'Hablar con Menelao', r: 'Habla de bronce, de vientos y de lo que le costó. De ella no habla.', kleos: 1 },
          { t: 'Marcharte sin hacer ruido', r: 'Hay casas a las que más vale no entrar.', gold: 15 },
        ] },
      { city: 'itaca', title: 'La casa de Penélope', text: 'En Ítaca hay una tela que nunca se acaba y unos pretendientes que ya no esperan. Odiseo no ha vuelto, y a veces parece que no volverá.',
        echo: { hablo_helena: 'Penélope te pregunta cómo es Helena. Le cuentas, y le gusta oírlo.', busco_casandra: 'Le repites lo que Casandra dijo. Penélope se queda callada mucho rato.' },
        options: [
          { t: 'Ofrecerte de guardia', r: 'Pasas una semana vigilando una tela. Se cuenta antes que una batalla.', kleos: 3, trato: { itaca: 2 } },
          { t: 'Decirle que espere', r: 'Ella lo sabe. Pero le sienta bien que lo diga alguien.', xp: 30 },
          { t: 'Pedirle que te enseñe a tejer', r: 'Te enseña tres puntos y un secreto. El secreto no es de lana.', xp: 35, mark: 'sabe_tejer' },
        ] },
      { city: 'micenas', title: 'Los que vuelven', text: 'Se cuenta que todos los que volvieron de Troya volvieron cambiados. En Micenas se llevan la cuenta, y la cuenta sale larga.',
        echo: { ayudo_troya: 'Hay quien te señala como el que cuidó niños en medio del humo.', saqueo: 'Hay quien murmura de dónde sacaste tanto bronce.' },
        options: [
          { t: 'Contar lo que viste con tus palabras', r: 'No te ponen una estatua. Alguien lo repite luego, mejor que tú.', kleos: 5, trato: { micenas: 1, troya: 1 } },
          { t: 'Guardar silencio', r: 'Algunas cosas no son de contar. Se quedan contigo, pesadas y limpias.', xp: 50 },
          { t: 'Vender la historia a un rapsoda', r: 'Se la queda. Su versión es mejor y más falsa. Cobras bien.', gold: 90, trato: { troya: -1 } },
        ] },
    ] },
    medea: { name: 'Medea en Corinto', min: 15, gap: 2, title: 'Quien conoció a Medea', chapters: [
      { city: 'yolco', title: 'El vellón de vuelta', text: 'Jasón vuelve con el vellón y una esposa que nadie quiere mirar a los ojos. Pelias, el rey, ya no está en condiciones de quejarse.',
        options: [
          { t: 'Saludar a Medea con respeto', r: 'Ella asiente, sorprendida. No le hacen esa cortesía casi nunca.', trato: { yolco: 1 }, mark: 'respeto_medea' },
          { t: 'Hablar con Jasón de su futuro', r: 'Jasón habla de contratos, de reinos, de ser alguien. De ella habla poco.', xp: 25 },
          { t: 'No meterte', r: 'En Yolco, a veces, es la mejor política.', gold: 10 },
        ] },
      { city: 'corinto', title: 'Medea', text: 'En Corinto, Jasón ha encontrado novia nueva, hija del rey. Medea lo sabe y se mueve por las calles como quien cuenta los pasos hasta una puerta.',
        echo: { respeto_medea: 'Medea te reconoce y te inclina la cabeza. No tiene muchos amigos.' },
        options: [
          { t: 'Ofrecerle tu hombro', r: 'No pide nada. Se queda contigo un rato en silencio y se va.', kleos: 2, mark: 'hombro_medea' },
          { t: 'Avisar al rey de Corinto', r: 'El rey no lo toma en serio. Te da una moneda por la molestia.', gold: 30, trato: { corinto: 1 } },
          { t: 'Pedirle una poción para dormir', r: 'Te da una que funciona demasiado bien.', xp: 30, mark: 'pocion_medea' },
        ] },
      { city: 'corinto', title: 'Los niños', text: 'Dos niños juegan en la plaza sin saber lo que hay. Medea los llama por su nombre y suena como una despedida.',
        echo: { hombro_medea: 'Medea te lanza una mirada que dice: «tú, quizá, entiendas».', pocion_medea: 'La poción duerme a media plaza. Nadie sabe por qué.' },
        options: [
          { t: 'Llevar a los niños a otra ciudad', r: 'Los pones a salvo con un barquero. Medea te lo agradecerá, o no.', kleos: 4, gold: -50, mark: 'salvo_ninos' },
          { t: 'Quedarte vigilando', r: 'No pasa nada hasta que pasa. Llegas tarde, o a tiempo, nunca se sabe.', xp: 35 },
          { t: 'Dejar que sea lo que sea', r: 'No eres el dueño de esta historia. Lo sabes. Pesa igual.', trato: { corinto: -1 } },
        ] },
      { city: 'yolco', title: 'El Argo se pudre', text: 'Años después, Jasón, solo, se sienta bajo la quilla podrida del Argo. Piensa en lo que fue. Alguien te lo cuenta, o te lo cuenta él.',
        echo: { salvo_ninos: 'Jasón te mira sin reconocerte, pero te da una moneda. No sabe de qué.', hombro_medea: 'Piensas en Medea. A veces, cuando llueve.' },
        options: [
          { t: 'Sentarte con él un rato', r: 'No habla. Se le pasa la tarde. Ya es algo.', kleos: 3, trato: { yolco: 1 } },
          { t: 'Decirle lo que piensas', r: 'Lo escucha, y se lo toma peor de lo que merecías.', xp: 45 },
          { t: 'Llevarte un trozo de madera del Argo', r: 'Huele a sal y a algo más viejo. Lo guardas.', gold: 60, mark: 'madera_argo' },
        ] },
    ] },
  };

  DATA.cycleMarks = [...new Set(Object.values(DATA.cycles).flatMap((c) => c.chapters.flatMap((ch) => ch.options.map((o) => o.mark).filter(Boolean))))];
  if (typeof module !== 'undefined') module.exports = DATA;
})(this);
