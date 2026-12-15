// La historia principal («El hilo cortado») y las gestas que se van contando solas. Sin DOM.
(function (root) {
  const DATA = typeof module !== 'undefined' ? require('./regions.js') : root.DATA;

  const atlas = (s) => {
    if (!s.atlas || typeof s.atlas !== 'object') s.atlas = {};
    return s.atlas;
  };
  // Ciudades pisadas: las anotadas, las del diario y la actual.
  const seen = (s) => {
    const out = new Set([...Object.keys(atlas(s).seen || {}), s.currentCityId, 'corinto']);
    for (const [id, c] of Object.entries(DATA.cities)) if (s.chronicle.some((t) => t.includes(`Llega a ${c.name} `))) out.add(id);
    return out;
  };
  const sum = (obj, f) => Object.values(obj || {}).reduce((n, v) => n + f(v), 0);
  const M = {
    hunts: (s) => sum(s.zones, (z) => z.hunts),
    people: (s) => Object.keys(s.relationships).length,
    bond: (s) => Math.max(0, ...Object.values(s.relationships).map((b) => b.score)),
    favour: (s) => sum(s.gods, (g) => Math.max(0, g.favour)),
    bosses: (s) => Object.entries(s.bestiary).filter(([id, b]) => b.kills && Object.values(DATA.zones).some((z) => z.boss === id)).length,
    cities: (s) => seen(s).size,
    kills: (s) => sum(s.bestiary, (b) => b.kills),
    kinds: (s) => Object.values(s.bestiary).filter((b) => b.kills).length,
    contests: (s) => s.contested.length,
    level: (s) => s.hero.level,
    kleos: (s) => s.hero.kleos,
    gold: (s) => s.hero.gold,
    items: (s) => s.found.length,
    day: (s) => s.worldDay,
    party: (s) => Object.keys(s.party).length,
    been: (s, id) => (seen(s).has(id) ? 1 : 0),
    killed: (s, id) => (s.bestiary[id]?.kills ? 1 : 0),
    jonia: (s) => (['mileto', 'efeso', 'halicarnaso'].some((c) => seen(s).has(c)) ? 1 : 0),
  };
  // Meta: [texto, medida, cuánto, argumento]
  const CHAPTERS = [
    { title: 'El hilo en el agua', where: 'corinto', text: 'En la fuente Pirene flota un hilo de lana cortado limpio. Una vieja te mira: «Cuando un hilo se corta antes de tiempo, alguien ha metido las tijeras. Camina, pelea y escucha: el que no sabe nada no encuentra nada».',
      goals: [['Sal de caza 3 veces', 'hunts', 3], ['Conoce a una persona', 'people', 1]], reward: { gold: 40, xp: 40 } },
    { title: 'Las preguntas correctas', where: 'delfos', text: 'La Pitia no responde a quien no ha dado nada. «Las Moiras hilan, miden y cortan. Alguien les ha robado el tercer oficio», murmura, «y ofrece antes de preguntar».',
      goals: [['Pisa Delfos', 'been', 1, 'delfos'], ['Gana el favor de algún dios', 'favour', 1]], reward: { xp: 70, kleos: 1 } },
    { title: 'Sangre de bestia', text: 'Los hilos cortados dejan huecos, y en los huecos crecen monstruos. Cada gran bestia que cae devuelve una hebra.',
      goals: [['Vence a una bestia con nombre', 'bosses', 1]], reward: { gold: 90, kleos: 3 } },
    { title: 'Muchas puertas', text: 'La vieja vuelve a aparecer, en otra ciudad y con otra cara. «Un hilo se sigue caminando. ¿Cuántas puertas has cruzado?»',
      goals: [['Pisa 6 ciudades', 'cities', 6]], reward: { gold: 120, xp: 120 } },
    { title: 'No ir solo', text: 'Las tijeras buscan a quien nadie echaría de menos. Que alguien te eche de menos.',
      goals: [['Llega a vínculo 30 con alguien', 'bond', 30]], reward: { xp: 150, hierba: 4 } },
    { title: 'El coro de las fiestas', text: 'En las fiestas los dioses bajan la guardia y los mortales oyen cosas. Compite: que te escuchen a ti también.',
      goals: [['Compite en 2 pruebas de fiesta', 'contests', 2]], reward: { gold: 150, kleos: 3 } },
    { title: 'La otra orilla', text: 'En Jonia hay hombres que preguntan de qué está hecho el hilo mismo. Cruza el mar y pregúntales.',
      goals: [['Llega a una ciudad de Jonia', 'jonia', 1], ['Vence 4 clases de bestia', 'kinds', 4]], reward: { gold: 180, xp: 220 } },
    { title: 'El ojo del Etna', text: 'Un herrero de un solo ojo forjó las tijeras. Lo dicen en Siracusa en voz muy baja.',
      goals: [['Pisa Siracusa', 'been', 1, 'siracusa'], ['Vence al cíclope del Etna', 'killed', 1, 'jefe_siracusa']], reward: { kleos: 6, bronce: 8, gold: 200 } },
    { title: 'Las cien bocas', text: 'La Sibila de Cumas ha vivido demasiado para mentir: «Quien corta está abajo. Baja cuando seas bastante».',
      goals: [['Pisa Cumas', 'been', 1, 'cumas'], ['Alcanza el nivel 12', 'level', 12]], reward: { gold: 250, xp: 400 } },
    { title: 'El hilo cortado', text: 'En el fondo de las cien bocas hay una sombra con unas tijeras de bronce, y una madeja que tiene tu nombre.',
      goals: [['Vence a la Sombra que corta hilos', 'killed', 1, 'jefe_cumas']], reward: { kleos: 20, gold: 600 },
      end: 'Las tijeras caen al agua del Averno. Las Moiras no dan las gracias: vuelven a hilar. El tuyo sigue, más grueso que antes.' },
  ];

  const chapter = (s) => atlas(s).chapter || 0;
  const goals = (s, c) => c.goals.map(([text, metric, n, arg]) => {
    const have = Math.min(n, M[metric](s, arg));
    return { text, have, n, done: have >= n };
  });
  const ready = (s) => chapter(s) < CHAPTERS.length && goals(s, CHAPTERS[chapter(s)]).every((g) => g.done);

  function claim(s, addXp) {
    if (!ready(s)) return { ok: false, text: 'Todavía faltan cosas de este capítulo.' };
    const c = CHAPTERS[chapter(s)];
    const { gold = 0, xp = 0, kleos = 0, bronce = 0, hierba = 0 } = c.reward;
    s.hero.gold += gold;
    s.hero.kleos += kleos;
    s.materials.bronce += bronce;
    s.materials.hierba += hierba;
    const levelUp = xp && addXp(s, xp) ? s.hero.level : 0;
    atlas(s).chapter = chapter(s) + 1;
    s.chronicle.push(`Día ${s.worldDay}. Cierra el capítulo «${c.title}».`);
    return { ok: true, text: c.end || 'La hebra vuelve a tu mano.', gains: rewardText(c.reward), levelUp };
  }
  const rewardText = (r) => [r.gold && `+${r.gold} dracmas`, r.xp && `+${r.xp} XP`, r.kleos && `+${r.kleos} kleos`, r.bronce && `+${r.bronce} bronce`, r.hierba && `+${r.hierba} hierbas`].filter(Boolean);

  // Gestas: [título, descripción, medida, cuánto, argumento]
  const FEATS = [
    ['Primera sangre', 'Vence a tu primera bestia', 'kills', 1], ['Cazador de la comarca', 'Vence 25 bestias', 'kills', 25], ['Terror de los montes', 'Vence 100 bestias', 'kills', 100],
    ['Bestiario abierto', 'Vence 10 clases distintas', 'kinds', 10], ['Matamonstruos', 'Vence 3 bestias con nombre', 'bosses', 3], ['Azote de leyendas', 'Vence 10 bestias con nombre', 'bosses', 10],
    ['Caminante', 'Pisa 5 ciudades', 'cities', 5], ['Periegeta', 'Pisa 15 ciudades', 'cities', 15], ['El mundo entero', 'Pisa 30 ciudades', 'cities', 30],
    ['Entre Asia y Europa', 'Llega a Jonia', 'jonia', 1], ['Poniente', 'Pisa Siracusa', 'been', 1, 'siracusa'],
    ['Buen huésped', 'Conoce a 10 personas', 'people', 10], ['Todos te saludan', 'Conoce a 40 personas', 'people', 40], ['Amistad de hierro', 'Vínculo 100 con alguien', 'bond', 100], ['En compañía', 'Recluta a alguien', 'party', 1],
    ['Voz en las fiestas', 'Compite 5 veces', 'contests', 5], ['Nombre que suena', '25 de kleos', 'kleos', 25], ['Nombre que queda', '100 de kleos', 'kleos', 100],
    ['Arcón lleno', 'Encuentra 15 objetos', 'items', 15], ['Bolsa pesada', 'Junta 1000 dracmas', 'gold', 1000], ['Veterano', 'Alcanza el nivel 10', 'level', 10], ['Un año entero', 'Llega al día 160', 'day', 160],
  ];
  const feats = (s) => FEATS.map(([title, text, metric, n, arg]) => ({ title, text, have: Math.min(n, M[metric](s, arg)), n }));

  const STORY = { CHAPTERS, chapter, goals, ready, claim, rewardText, feats, seen };
  if (typeof module !== 'undefined') module.exports = STORY;
  else root.STORY = STORY;
})(this);
