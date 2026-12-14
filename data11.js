// Etapa 11: Hera, Ares y Zeus completos, la guerra de Troya, la carta ampliada, leyes por ciudad y lo que lejos se hace.
(function (root) {
  const DATA = typeof module !== 'undefined' ? require('./data10.js') : root.DATA;

  Object.assign(DATA.gods, {
    zeus: ['Zeus', 'Juramento, hospitalidad, justicia', 'Todo lo alto es suyo, y lo que se jura delante de él.', 'rayo'],
    hera: ['Hera', 'Casa, matrimonio, reinado', 'Manda en lo que se sostiene: una casa, un pacto, una reina.', 'corona'],
    ares: ['Ares', 'Guerra y su ruido', 'Nadie lo quiere en casa. Todos lo llaman en batalla.', 'yelmo'],
  });
  for (const id of ['zeus', 'hera', 'ares']) delete DATA.pantheon[id];

  Object.assign(DATA.boons, {
    zs_aguante: ['zeus', 'Aguante', '+5 % de vida.'],
    zs_rayo: ['zeus', 'El rayo', '+2 de ataque y +5 % de crítico.'],
    zs_trono: ['zeus', 'Trono alto', '+3 de defensa.'],
    zs_juramento: ['zeus', 'El juramento', 'En los juicios te creen un 15 % más.'],
    zs_hospedaje: ['zeus', 'Quien acoge', '+20 de vida máxima.'],
    hr_casa: ['hera', 'La casa mandada', 'La casa que mandas rinde el doble.'],
    hr_reina: ['hera', 'Porte de reina', '+3 de defensa y +10 de vida máxima.'],
    hr_celos: ['hera', 'Celos que guardan', '+8 % de esquiva.'],
    hr_pacto: ['hera', 'El pacto', 'Pagar una deuda o una multa cuesta un cuarto menos.'],
    hr_vaca: ['hera', 'La mirada de vaca', '+15 de vida máxima.'],
    ar_lanza: ['ares', 'La lanza', '+2 de ataque.'],
    ar_grito: ['ares', 'El grito', '+8 % de crítico.'],
    ar_coraza: ['ares', 'Coraza de bronce', '+3 de defensa.'],
    ar_sangre: ['ares', 'Sed de campo', '+20 de vida máxima.'],
    ar_botin: ['ares', 'Botín de guerra', 'En una guerra, cada pelea ganada paga un 25 % más.'],
  });
  Object.assign(DATA.boonStats, {
    zs_rayo: { atk: 2, crit: 0.05 }, zs_trono: { def: 3 }, zs_hospedaje: { maxHp: 20 },
    hr_reina: { def: 3, maxHp: 10 }, hr_celos: { dodge: 0.08 }, hr_vaca: { maxHp: 15 },
    ar_grito: { crit: 0.08 }, ar_coraza: { def: 3 }, ar_sangre: { maxHp: 20 },
  });
  Object.assign(DATA.verbBoon, { zeus: 'zs_aguante', hera: 'hr_casa', ares: 'ar_lanza' });
  Object.assign(DATA.rivalGod, { zeus: 'poseidon', hera: 'afrodita', ares: 'atenea' });
  Object.assign(DATA.signs, {
    zeus: ['Un trueno sin nubes, a lo lejos.', 'Un águila te sigue hasta la puerta.', 'Las velas se apagan todas a la vez y se encienden solas.'],
    hera: ['Un pavo real cruza tu calle como si fuera suya.', 'Una vaca blanca se queda mirando tu puerta.', 'Alguien ha puesto la mesa para dos.'],
    ares: ['Los perros ladran hacia el norte toda la noche.', 'Tu lanza amanece con la punta fría.', 'Un buitre da vueltas sobre un campo vacío.'],
  });
  Object.assign(DATA.disguises, {
    zeus: ['Un viajero sin nombre pide cobijo bajo tu techo.', 'El viajero era Zeus.'],
    hera: ['Una mujer con un cuco herido en el regazo pide ayuda.', 'La mujer era Hera.'],
    ares: ['Un soldado cojo pregunta por dónde se va a la guerra.', 'El soldado era Ares.'],
  });
  Object.assign(DATA.visits, {
    zeus: ['Se oye un trueno en un cielo limpio.', 'El agua del cuenco tiembla sin que nadie la toque.', 'Tu sombra se alarga hacia arriba.', '«Júrame algo. Lo recordaré mejor que tú.»'],
    hera: ['Hay flores frescas sobre una cama que nadie usa.', 'El anillo de la puerta está caliente.', 'Alguien te ha ordenado la casa sin mover nada.', '«Cuéntame qué has prometido. Y a quién.»'],
    ares: ['Huele a hierro mojado.', 'Tu escudo suena solo, como si lo golpearan.', 'Las moscas se juntan en el aire en forma de flecha.', '«Hace tiempo que nadie me pide nada. Pídeme.»'],
  });
  Object.assign(DATA.trials, {
    zeus: ['Águila del juramento', 125, 20, 6, 140, 0, 'jabali'],
    hera: ['Vaca de los cien ojos', 120, 18, 7, 140, 0, 'jabali'],
    ares: ['Hijo de la guerra', 130, 22, 5, 140, 0, 'hombre'],
  });
  Object.assign(DATA.champion, {
    zeus: ['Campeón de Zeus', 'pon fin a una guerra con tu palabra'],
    hera: ['Campeón de Hera', 'levanta tu casa hasta la sala de trofeos'],
    ares: ['Campeón de Ares', 'pelea en el sitio de Troya hasta el final'],
  });
  Object.assign(DATA.powers, { zeus: 'El rayo', hera: 'La corona', ares: 'La lanza de bronce' });

  // La carta se ensancha hacia el este y el sur. Las siete primeras columnas no cambian: las travesías guardadas siguen valiendo.
  DATA.chart.grid = ['E.#Y.....#Z#', '.T...M..W#..', 'IK.#.......#', '..C.A....L.#', '.Q#G.D......', 'O..S........', '............', '.....R......', '.........P..', '############'];
  Object.assign(DATA.chart.places, { W: ['troya', 'isle'], Z: ['aia', 'isle'], L: ['xanto', 'isle'], P: ['menfis', 'isle'] });

  // La guerra corre sola: ni la declaras ni la paras. Puedes entrar, o mirar.
  DATA.war = {
    start: 30, acts: [30, 55, 80, 105, 130], end: 150, min: 12,
    start0: { morale: 60, supplies: 60, fleet: 50 },
    sides: { aqueos: 'Aqueos', troyanos: 'Troyanos' },
    roles: {
      soldado: ['Soldado', 'Peleas en la línea: empuja el frente.'],
      espia: ['Espía', 'Cruzas de noche: informas y estropeas suministros.'],
      proveedor: ['Proveedor', 'Llevas bronce o hierbas: tu bando aguanta más.'],
      fuera: ['Fuera', 'Vendes a quien pague. La guerra no es tuya.'],
    },
    news: [
      'Han llegado mil velas negras a la costa de Troya.',
      'Se pelea ante las murallas desde hace semanas; los jefes riñen entre ellos.',
      'Los muertos de los dos lados llenan las playas. Se habla de un duelo.',
      'Nadie duerme en el campo: hay hombres que cruzan de noche la tierra de nadie.',
      'Se habla de un caballo de madera ante la puerta.',
    ],
    outcome: {
      caida: 'Troya ha caído. Los que pueden huyen por el mar; los que no, se quedan en la ceniza.',
      tregua: 'Los aqueos zarpan sin Troya. Algunos dicen que fue una tregua; otros, que se cansaron.',
    },
    after: {
      caida: 'Ceniza fría y murallas sin techo. Pasan carretas; nadie vive aquí.',
      tregua: 'La ciudad sigue en pie, y a la sombra de sus murallas hay un campamento vacío.',
    },
    debt: { caida: 120, tregua: 80 },
  };
  DATA.orphanNames = ['Astianacte', 'Polidoro', 'Laódice'];

  // Los héroes de la guerra: salen en la saga y en las peleas de línea.
  Object.assign(DATA.enemies, {
    hoplita_aqueo: ['Hoplita aqueo', 145, 32, 8, 170, 55, 'hombre', 'bronce', 'Avanza en bloque: rómpelo por el flanco.'],
    guerrero_troyano: ['Guerrero troyano', 140, 31, 8, 170, 55, 'hombre', 'bronce', 'Cubre la puerta; la espalda, no.'],
    hector: ['Héctor, el domador de caballos', 330, 36, 12, 800, 300, 'hombre', 'bronce', 'Pelea por los suyos: cede si lo dejas hablar.'],
    aquiles: ['Aquiles, el de pies ligeros', 360, 39, 12, 900, 320, 'hombre', 'bronce', 'Un solo punto flaco, y él lo sabe.'],
  });
  Object.assign(DATA.duelScale, { hector: [2.2, 1.7], aquiles: [2.05, 1.6] });
  Object.assign(DATA.bossRules, {
    hector: ['No retrocede delante de los suyos.', { guardia: 30 }],
    aquiles: ['No se cansa. Tampoco se detiene.', { respiro: 0 }],
  });

  Object.assign(DATA.items, {
    cinto_hector: ['Cinto de Héctor', 'amuleto', 'legendario', { hp: 30, def: 2 }],
    velo_casandra: ['Velo de Casandra', 'amuleto', 'legendario', { dodge: 0.08, crit: 0.05 }],
  });
  // Quién los tuvo y qué les pasó (se enseña en la pieza).
  DATA.history = {
    cinto_hector: ['Lo ciñó Héctor el día que salió a pelear con Aquiles.', 'Se lo llevó el vencedor, atado a un carro. El cinto quedó en una tienda.', 'Pasó de mano en mano. Hoy cuelga de la tuya.'],
    velo_casandra: ['Lo llevaba Casandra el día en que advirtió del caballo.', 'Nadie le creyó. Se lo quitaron en el templo, y nadie supo dónde fue.', 'Ahora es tuyo, y cree lo que dices.'],
  };
  DATA.rites = {};
  DATA.shapes = {};

  // Leyes y juicios: cada ciudad condena, perdona y cobra a su modo.
  // fine: multiplica la recompensa que ponen por ti. odds: suma a tu alegato. pay: multiplica lo que pagas para limpiar tu nombre.
  // asylum: 'perdona' | 'media' | 'niega'. flog: si te cogen, te azotan.
  DATA.laws = {
    default: { name: 'Costumbre local', text: 'Cada casa, su ley.', fine: 1, odds: 0, pay: 1, asylum: 'media' },
    corinto: { name: 'Ley de mercaderes', text: 'Todo se paga. Quien paga a tiempo no tiene tacha.', fine: 1, odds: 0, pay: 0.8, asylum: 'media' },
    argos: { name: 'Ley de la asamblea', text: 'Decide el pueblo en la plaza, y tarda.', fine: 1, odds: -0.1, pay: 1, asylum: 'perdona' },
    atenas: { name: 'Ley del jurado', text: 'Quinientos ciudadanos te escuchan. Ninguno tiene prisa.', fine: 1.2, odds: 0.15, pay: 1, asylum: 'media' },
    esparta: { name: 'Ley de los éforos', text: 'Robar no es delito: que te vean, sí.', fine: 0.5, odds: -0.15, pay: 1, asylum: 'niega', flog: true },
    megara: { name: 'Ley de la frontera', text: 'Aquí se cobra en el paso.', fine: 0.8, odds: 0, pay: 0.9, asylum: 'media' },
    delfos: { name: 'Paz del dios', text: 'En el recinto nadie levanta la mano.', fine: 1.5, odds: 0, pay: 1, asylum: 'perdona' },
    tebas: { name: 'Ley del rey', text: 'Lo que el rey dice ya está dicho.', fine: 1.3, odds: -0.05, pay: 1, asylum: 'niega' },
    calidon: { name: 'Ley de la caza', text: 'Lo que se caza se reparte; lo que se roba, se devuelve.', fine: 1, odds: 0.05, pay: 1, asylum: 'media' },
    tegea: { name: 'Ley de los pastores', text: 'Se juzga junto al fuego, con todos delante.', fine: 0.9, odds: 0.1, pay: 1, asylum: 'perdona' },
    yolco: { name: 'Ley del puerto', text: 'El capitán manda a bordo; en tierra, el alcalde.', fine: 1, odds: 0, pay: 1, asylum: 'media' },
    troya: { name: 'Ley del campamento', text: 'Aquí manda quien tiene la lanza más cerca.', fine: 0.5, odds: -0.1, pay: 1, asylum: 'niega' },
  };
  DATA.lawOf = (city, save) => {
    const base = DATA.laws[city] || DATA.laws.default;
    const won = save?.kitchen.laws[city];
    return won && won.era === save.myth.era ? { ...base, ...DATA.debates[won.id].law } : base;
  };

  // La saga de la guerra: cinco actos, cada uno solo cuando la guerra llega a ese momento.
  // phase: acto de la guerra a partir del cual se abre. side: 'aqueos' | 'troyanos' | 'fuera'. push: empuja el frente a favor de tu bando.
  // war: { side } fija tu bando (null: te quedas fuera).
  DATA.sagas.guerra = {
    name: 'La guerra de Troya', city: 'troya',
    acts: [
      { title: 'Las naves', phase: 1, text: 'Mil velas negras en la playa de Troya y, en las murallas, hombres que ya no se asoman. Todo el mundo te pregunta de qué lado estás.',
        options: [
          ['Pasar al campamento aqueo', 'Agamenón te recibe sin mirarte. Odiseo sí: calcula cuánto vales.', { war: { side: 'aqueos' }, kleos: 1 }],
          ['Entrar en la ciudad con los troyanos', 'Las puertas se abren lo justo. Héctor te estrecha el antebrazo.', { war: { side: 'troyanos' }, kleos: 1 }],
          ['Quedarte fuera y vender', 'Los dos bandos pagan en plata. Ninguno te da las gracias.', { war: { side: null }, gold: 60 }],
        ] },
      { title: 'La cólera', phase: 2, text: 'Aquiles se ha retirado a su tienda por una esclava y un insulto. Sin él, los aqueos pierden la playa; con él lejos, Troya se cree invencible.',
        options: [
          ['Ir a la tienda de Aquiles a pedirle que vuelva', 'Te escucha entero y dice que no. Pero deja de afilar la lanza.', { side: 'aqueos', push: 8, kleos: 2, god: ['atenea', 40] }],
          ['Cubrir la brecha sin él', 'Aguantáis la noche. Nadie os lo agradece: era lo mínimo.', { side: 'aqueos', push: 5, kleos: 1, god: ['ares', 40] }],
          ['Aprovechar la ausencia: salida en masa', 'Las naves arden por un costado. Héctor no lo celebra: sabe lo que viene.', { side: 'troyanos', push: 8, god: ['ares', 50] }],
          ['Proponer a Héctor un pacto de socorro con Licia', 'Llegan arqueros de la montaña. Pocos, pero buenos.', { side: 'troyanos', push: 5, god: ['zeus', 50] }],
          ['Vender yelmos a los dos bandos', 'Nadie pregunta de quién eran antes.', { side: 'fuera', gold: 90, hubris: 1 }],
        ] },
      { title: 'Ante las naves', phase: 3, text: 'Héctor ha matado a alguien que llevaba la armadura de Aquiles. Aquiles vuelve. Los dos bandos callan: esto no lo para nadie.',
        echo: ['Aquiles ha vuelto porque tú se lo pediste.', 'Aquiles ha vuelto sin que nadie se lo pidiera.', 'Héctor sale con los suyos detrás.', 'Héctor sale con arqueros licios a la espalda.', 'Los muertos de esta guerra ya no son los de siempre.'],
        options: [
          ['Salir al lado de Aquiles contra Héctor', 'Héctor no huye. Aguanta como quien sabe cómo termina.', { side: 'aqueos', fight: 'hector', soften: [1, 0, 0.75], push: 15, kleos: 6, god: ['ares', 80] }],
          ['Cubrir a Héctor frente a Aquiles', 'Aquiles sangra, pero no se detiene. Algo en él ya no es de aquí.', { side: 'troyanos', fight: 'aquiles', soften: [1, 2, 0.8], push: 15, kleos: 6, god: ['ares', 80] }],
          ['Esconder a los heridos de los dos bandos en tu barco', 'Ninguno te lo reprocha. Ninguno olvida que estabas.', { side: 'fuera', kleos: 3, god: ['zeus', 60] }],
          ['Vender la armadura de los muertos', 'El bronce no se queja.', { side: 'fuera', gold: 150, hubris: 1 }],
        ] },
      { title: 'La noche del espía', phase: 4, text: 'Un hombre salió a espiar y no volvió. Esta noche nadie duerme. Alguien tiene que cruzar la tierra de nadie.',
        options: [
          ['Cruzar con Odiseo y Diomedes', 'Volvéis con los caballos de un rey dormido y con la boca cerrada.', { side: 'aqueos', push: 8, kleos: 3, god: ['atenea', 60] }],
          ['Dejar que los otros crucen y esperar en las naves', 'Vuelven con la cara tiznada. No preguntas.', { side: 'aqueos', push: 3 }],
          ['Cruzar de noche y estropear las naves', 'Ardió un mástil. Los aqueos tardan una semana en repararlo.', { side: 'troyanos', push: 8, kleos: 3 }],
          ['Pedir una tregua para enterrar a los muertos', 'Ambos jefes aceptan. Las piras se ven desde Tracia.', { side: 'troyanos', push: 3, god: ['zeus', 80] }],
          ['Guiar a los dos bandos, por turnos', 'Cobras a los dos. Los dos lo saben, y no importa.', { side: 'fuera', gold: 140, hubris: 1 }],
        ] },
      { title: 'El caballo', phase: 5, text: 'Un caballo de madera ante la puerta. Nadie sabe quién lo hizo; todos saben quién lo pidió. La ciudad discute si dejarlo entrar.',
        options: [
          ['Entrar en el caballo con Odiseo', 'Esperas con la boca seca. Cuando abren la compuerta, la ciudad duerme.', { side: 'aqueos', push: 30, kleos: 8, item: 'cinto_hector' }],
          ['Quedarte a guardar las naves', 'Desde la playa ves el fuego. Alguien tiene que vigilar.', { side: 'aqueos', push: 10, kleos: 3 }],
          ['Escuchar a Casandra y quemarlo', 'Nadie le había creído antes. Hoy, por una vez, dos hombres sí.', { side: 'troyanos', push: 30, kleos: 8, item: 'velo_casandra' }],
          ['Dejarlo entrar como todos', 'La ciudad canta. Tú también, hasta que ya no.', { side: 'troyanos', push: -20, gold: 40 }],
          ['Zarpar antes del amanecer', 'Navegas con la bodega llena de lo que nadie quiso llevarse.', { side: 'fuera', gold: 220, hubris: 1 }],
        ] },
    ],
  };

  if (typeof module !== 'undefined') module.exports = DATA;
})(this);
