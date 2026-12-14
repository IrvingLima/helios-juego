// Las islas: solo se llega zarpando.
(function (root) {
  const DATA = typeof module !== 'undefined' ? require('./data.js') : root.DATA;

  const isle = (name, buys, sell, wares, note, agora, templos, taberna, puerta) => ({
    name, isle: true, pos: [0, 0], buys, sell: { bronce: sell[0], piel: sell[1], colmillo: sell[2], hierba: sell[3] }, wares, note,
    places: { agora, templos, taberna, puerta, gimnasio: 'Arena de playa y nadie que la use.', puerto: 'Tu barco, varado en la arena.', taller: 'Un banco de carpintero prestado.', casa: 'Duermes junto al casco.' },
  });
  const person = (name, role, city, place, figure, when, together, gift, talk, scenes, keepsake, secret, promise, letters) => ({
    name, role, city, place, figure, when, with: together, gift, talk, scenes, keepsake, secret, promise, letters,
    perks: ['Te cuenta cómo van las cosas aquí.', 'Te da un recuerdo.', 'Te confía un secreto.', 'Sellas el vínculo: +2 de kleos.'],
  });
  const hides = (n, days) => ({ text: `Tráeme ${n} pieles antes de ${days} días.`, kind: 'mat', mat: 'piel', n, days });
  const herbs = (n, days) => ({ text: `Tráeme ${n} hierbas antes de ${days} días.`, kind: 'mat', mat: 'hierba', n, days });
  const fights = (n, days) => ({ text: `Gana ${n} peleas en ${days} días.`, kind: 'victorias', n, days });

  DATA.addRegion({
    id: 'delos',
    cities: { delos: isle('Delos', ['hierba'], [1, 1, 1, 0.6], ['nudo', 'ojo'], 'Nadie nace ni muere en la isla. Tampoco se pelea.',
      'Puestos de exvotos y agua dulce cara.', 'La palmera donde nació el dios.', 'Sin vino hasta la puesta del sol.', 'Un sendero hasta el lago redondo.') },
    people: {
      anio: person('Anio', 'Sacerdote y rey', 'delos', 'templos', 'manto', [6, 1], 'Barrer el recinto', 'hierba',
        ['«Aquí el hierro se deja en la playa.»', '«Mis hijas tocan y sale aceite. Cosas de familia.»', '«El dios escucha mejor cuando nadie grita.»'],
        ['Te quita la espada y sonríe.', 'Te enseña el lago.', 'Habla de sus hijas.', 'Te deja encender el fuego.'],
        'Hoja de palma trenzada', ['Una vez dejó que se derramara sangre y lo calló.', 40, 'Lo cuentas en los puertos.'], herbs(3, 8), ['«La mar está en calma. Ven.»', '«Ha llegado una nave de Atenas.»']),
      opis: person('Opis', 'Doncella del santuario', 'delos', 'agora', 'manto', [5, 2], 'Trenzar coronas', 'piel',
        ['«Vine de muy al norte. No preguntes cuánto.»', '«Las ofrendas llegan envueltas en paja.»', '«Cantamos para los que no vuelven.»'],
        ['Te corrige el paso de la danza.', 'Te regala una corona.', 'Canta en su lengua.', 'Te dice el nombre de su madre.'],
        'Corona seca', ['Quiere volver a su tierra y no puede decirlo.', 30, 'Lo cuentas a los sacerdotes.'], hides(2, 6), ['«Ensayamos al alba.»', '«He soñado con nieve.»']),
    },
  });

  DATA.addRegion({
    id: 'lemnos',
    cities: { lemnos: isle('Lemnos', ['bronce', 'piel'], [1.9, 1.3, 1, 1.4], ['xifos', 'coraza', 'pelta'], 'Humo de fraguas y una historia que nadie cuenta entera.',
      'Lingotes y tierra sellada.', 'El altar de Hefesto, siempre tibio.', 'Las mujeres mandan y los hombres escuchan.', 'La ladera humea.') },
    enemies: {
      perro_bronce: ['Perro de bronce', 122, 27, 7, 150, 40, 'lobo', 'bronce', 'Se calienta: espera a que se pare.'],
      sintio: ['Saqueador sintio', 118, 28, 6, 140, 55, 'hombre', 'bronce', 'Lucha de espaldas al mar.'],
      guardian_fragua: ['El guardián de la fragua', 300, 32, 11, 600, 220, 'centauro', 'bronce', 'Tiene un fuelle en la espalda.'],
    },
    zones: {
      mosiclo: { city: 'lemnos', name: 'Monte Mosiclo', level: '10-13', min: 10, enemies: ['perro_bronce', 'sintio', 'ciclope'], boss: 'guardian_fragua',
        gather: { bronce: 4, hierba: 1 }, rarity: { poco: 30, raro: 50, epico: 20 }, pity: 'raro', text: 'Grietas que respiran fuego.',
        reward: { rarity: 'epico', title: 'Quien apagó el fuelle', kleos: 8, god: 'atenea' } },
    },
    duelScale: { guardian_fragua: [2.25, 1.7] },
    bossRules: { guardian_fragua: ['Golpea despacio y guarda mucho.', { guardia: 45 }] },
    people: {
      hipsipila: person('Hipsípila', 'Reina de Lemnos', 'lemnos', 'agora', 'manto', [6, 5], 'Mirar el mar desde el muro', 'piel',
        ['«Aquí las cosas funcionan. No preguntes desde cuándo.»', '«Vinieron unos argonautas. Se fueron.»', '«Mi padre salió de la isla en un arcón.»'],
        ['Te mide de arriba abajo.', 'Te ofrece un sitio a la mesa.', 'Habla de unos gemelos.', 'Te da la llave del puerto.'],
        'Sello de arcilla', ['Salvó a su padre cuando no debía quedar ningún hombre.', 70, 'Lo cuentas en el ágora.'], fights(3, 7), ['«Hay fuego en el monte.»', '«El puerto está abierto para ti.»']),
      cedalion: person('Cedalión', 'Maestro de fragua', 'lemnos', 'puerta', 'manto', [5, 3], 'Darle al fuelle', 'bronce',
        ['«Un dios cayó aquí y aprendió a cojear.»', '«El bronce se oye antes de verse.»', '«He guiado a un gigante ciego a hombros. Pesaba.»'],
        ['Te quema una ceja.', 'Te deja el martillo pequeño.', 'Cuenta la caída del herrero.', 'Te marca una pieza.'],
        'Tenaza rota', ['El mejor yunque de la isla es robado.', 50, 'Lo cuentas en los talleres de Atenas.'], { text: 'Tráeme tres piezas de bronce antes de 7 días.', kind: 'mat', mat: 'bronce', n: 3, days: 7 }, ['«El horno está a punto.»', '«He estropeado una hoja pensando en otra cosa.»']),
    },
  });

  DATA.addRegion({
    id: 'creta',
    cities: { cnoso: isle('Cnoso', ['colmillo', 'piel'], [1.4, 1.5, 2, 1], ['linotorax', 'coraza', 'ojo'], 'Toros pintados en las paredes y un ruido bajo el suelo.',
      'Aceite en tinajas más altas que tú.', 'Dobles hachas y mujeres con serpientes.', 'Se apuesta a quién salta el toro.', 'La entrada de abajo huele a piedra mojada.') },
    enemies: {
      cabra_dicte: ['Cabra brava del Dicte', 135, 30, 6, 140, 20, 'jabali', 'piel', 'Embiste cuesta abajo.'],
      bandido_cretense: ['Arquero cretense', 130, 33, 5, 150, 60, 'hombre', 'bronce', 'De cerca no es nadie.'],
      talos: ['Talos, el hombre de bronce', 320, 34, 12, 700, 250, 'hombre', 'bronce', 'Un clavo en el tobillo.'],
      minotauro: ['El morador del laberinto', 250, 29, 7, 500, 0, 'centauro', 'colmillo', 'Ciego de rabia: se pasa de largo.'],
    },
    zones: {
      dicte: { city: 'cnoso', name: 'Monte Dicte', level: '11-14', min: 11, enemies: ['cabra_dicte', 'bandido_cretense', 'oso'], boss: 'talos',
        gather: { hierba: 3, colmillo: 2 }, rarity: { poco: 20, raro: 55, epico: 25 }, pity: 'epico', text: 'Cuevas donde dicen que lloró un dios niño.',
        reward: { rarity: 'epico', title: 'Quien sacó el clavo', kleos: 10, god: 'hermes' } },
    },
    duelScale: { talos: [2, 1.6], minotauro: [2, 1.6] },
    bossRules: { talos: ['No toma aliento nunca.', { respiro: 0 }], minotauro: ['Embiste sin parar.', { carga: 45 }] },
    people: {
      ariadna: person('Ariadna', 'Hija del rey', 'cnoso', 'agora', 'manto', [7, 1], 'Devanar lana en la azotea', 'piel',
        ['«El de abajo es mi hermano. A medias.»', '«Todos preguntan por el hilo. Nadie por mí.»', '«Desde la azotea se ven las velas que se van.»'],
        ['Te mira las muñecas.', 'Te enseña a devanar sin nudos.', 'Habla de su madre.', 'Te deja el primer ovillo que hizo.'],
        'Ovillo pequeño', ['Baja de noche a dejarle comida.', 40, 'Lo cuentas en palacio.'], hides(3, 8), ['«Esta noche ha bramado.»', '«¿Sigue tu barco en la playa?»']),
      icadio: person('Icadio', 'Saltador de toros', 'cnoso', 'gimnasio', 'lanza', [5, 4], 'Ensayar el salto sobre un toro de madera', 'colmillo',
        ['«Se agarra por los cuernos y se suelta a tiempo.»', '«He visto saltar a muchos. A menos, caer bien.»', '«El palacio tiene más pasillos que días.»'],
        ['Te hace caer tres veces.', 'Te sujeta la cuarta.', 'Enseña la cicatriz.', 'Salta con tu nombre.'],
        'Cinta de saltador', ['Tiene miedo desde la última cornada.', 35, 'Lo cuentas en la taberna.'], fights(3, 6), ['«Hoy hay toros.»', '«Me duele la costilla. Ven a reírte.»']),
    },
  });

  DATA.addRegion({
    id: 'eea',
    cities: { eea: isle('Eea', ['hierba'], [1, 1.2, 1.5, 0.5], ['nudo', 'ojo', 'arco'], 'Humo entre encinas y animales demasiado mansos.',
      'No hay mercado: hay trueque.', 'Un altar de piedra sin nombre.', 'La mesa está puesta.', 'Lobos que mueven la cola.') },
    people: {
      circe: person('Circe', 'Señora de la isla', 'eea', 'taberna', 'manto', [9, 4], 'Cortar raíces a la luz de la luna', 'hierba',
        ['«Siéntate. Si no te fías, haces bien.»', '«No convierto a nadie en lo que no era.»', '«Los marineros siempre comen primero.»'],
        ['Te observa beber.', 'Te dice el nombre de una raíz.', 'Habla de una ninfa que ya no lo es.', 'Te da el camino de vuelta.'],
        'Raíz negra de flor blanca', ['Algunos de los mansos pidieron quedarse así.', 45, 'Lo cuentas en los puertos.'], herbs(4, 8), ['«El fuego sigue encendido.»', '«Han llegado otros. Comieron deprisa.»']),
    },
  });

  DATA.addRegion({
    id: 'ogigia',
    cities: { ogigia: isle('Ogigia', ['piel'], [1, 1.1, 1, 0.7], ['linotorax', 'nudo'], 'El ombligo del mar. No llega ninguna noticia.',
      'Una despensa que no se acaba.', 'Cuatro fuentes y ningún altar.', 'Vino bueno y nadie con quien discutirlo.', 'Cipreses hasta la orilla.') },
    people: {
      calipso: person('Calipso', 'La que oculta', 'ogigia', 'casa', 'manto', [9, 5], 'Tejer con lanzadera de oro', 'piel',
        ['«Aquí los días no se cuentan.»', '«Los dioses deciden quién puede quedarse. Yo no.»', '«¿Qué hay allí que no haya aquí?»'],
        ['Te lava los pies sin preguntar.', 'Canta mientras teje.', 'Habla de otro que lloraba en la playa.', 'Te enseña a hacer una balsa.'],
        'Hilo de oro', ['Le dio las herramientas para irse antes de que se lo ordenaran.', 30, 'Lo cuentas donde nadie te cree.'], hides(3, 10), ['«No sé cómo ha llegado esta carta.»', '«La balsa sigue donde la dejaste.»']),
    },
  });

  DATA.addRegion({
    id: 'itaca',
    cities: { itaca: isle('Ítaca', ['bronce', 'colmillo'], [1.3, 1.2, 1.3, 1.2], ['fresno', 'arco', 'pelta'], 'Áspera, buena para criar hombres y malas cabras.',
      'Queso y aceite de casa.', 'La gruta de las ninfas.', 'Todos conocen a alguien que no volvió.', 'Un camino de piedras hasta la casa grande.') },
    enemies: { pretendiente: ['El pretendiente grandón', 220, 27, 7, 400, 90, 'hombre', 'bronce', 'Ha comido demasiado.'] },
    duelScale: { pretendiente: [1.9, 1.6] },
    bossRules: { pretendiente: ['Se cansa enseguida.', { respiro: 30 }] },
    people: {
      eumeo: person('Eumeo', 'Porquerizo', 'itaca', 'puerta', 'manto', [6, 3], 'Contar cerdos al anochecer', 'piel',
        ['«Siéntate y come. El nombre, luego.»', '«Mi amo se fue. Los cerdos no.»', '«Los de la casa grande comen lo que engordo.»'],
        ['Te cede su manta.', 'Te cuenta que nació príncipe.', 'Habla de su amo en presente.', 'Te llama hijo sin darse cuenta.'],
        'Astilla de la cerca', ['Guarda las mejores reses escondidas.', 40, 'Lo cuentas a los pretendientes.'], fights(3, 7), ['«Ha parido la cerda vieja.»', '«El perro te busca.»']),
      femio: person('Femio', 'Aedo de la casa', 'itaca', 'taberna', 'manto', [5, 2], 'Templar la lira', 'hierba',
        ['«Canto para quien paga la cena.»', '«El canto nuevo es siempre el que gusta.»', '«Algún día cantaré esto. Cuando no puedan oírlo.»'],
        ['Te pide un verso.', 'Te deja tocar.', 'Admite que canta a la fuerza.', 'Te promete un canto.'],
        'Cuerda rota', ['Escribe el nombre de cada pretendiente, por si vuelve el dueño.', 45, 'Lo cuentas en la casa grande.'], herbs(2, 6), ['«Hoy han matado otro buey.»', '«Ya tengo el primer verso.»']),
    },
  });
})(this);
