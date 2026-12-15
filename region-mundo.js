// El mundo grande: polis nuevas, islas y norte, tres zonas de caza por ciudad y sus jefes.
(function (root) {
  const DATA = typeof module !== 'undefined' ? require('./regions.js') : root.DATA;

  // id: [nombre, región, dios dominante, compra, precios, mercancía, nota, ágora, templos, taberna, puerta]
  const CITIES = {
    olimpia: ['Olimpia', 'Élide', 'zeus', ['piel', 'hierba'], [1.2, 1.1, 1, 1.3], ['fresno', 'pelta'], 'El recinto de Zeus. Aquí se compite y se calla.',
      'Vendedores de aceite y de coronas falsas.', 'El gran altar de ceniza crece cada cuatro años.', 'Los atletas comen queso y mienten sobre sus marcas.', 'El Alfeo baja ancho entre olivos.'],
    epidauro: ['Epidauro', 'Argólide', 'apolo', ['hierba', 'colmillo'], [1, 1.1, 1.2, 0.8], ['linotorax', 'arco'], 'El santuario de Asclepio: aquí se duerme para sanar.',
      'Puestos de vendas, miel y exvotos de barro.', 'Las serpientes sagradas pasean entre los durmientes.', 'Se habla bajo, como en casa de un enfermo.', 'Pinos y el rumor de un teatro enorme.'],
    micenas: ['Micenas', 'Argólide', 'hera', ['bronce', 'colmillo'], [1.5, 1, 1.3, 1], ['xifos', 'linotorax'], 'Murallas de gigantes y tumbas llenas de oro viejo.',
      'Pocos puestos al pie de la puerta de los leones.', 'Un altar entre piedras que nadie pudo mover.', 'Los pastores juran que las tumbas hablan.', 'Dos leones de piedra miran quién sale.'],
    calcis: ['Calcis', 'Eubea', 'hefesto', ['bronce', 'piel'], [1.4, 1.2, 1, 1], ['xifos', 'coraza'], 'La puerta de Eubea: fraguas y corrientes que cambian siete veces al día.',
      'Lingotes, anzuelos y discusiones de armadores.', 'Humo de fragua mezclado con incienso.', 'Los marineros apuestan sobre la marea del estrecho.', 'El puente de barcas cruje con la corriente.'],
    larisa: ['Larisa', 'Tesalia', 'poseidon', ['piel', 'hierba'], [1.2, 1.4, 1.1, 1], ['fresno', 'coraza'], 'Llanura de caballos y señores que no se apean.',
      'Sillas, bridas y grano.', 'Un caballo de bronce recibe las primeras espigas.', 'Los jinetes brindan sin sentarse.', 'La llanura no se acaba; el Olimpo se adivina al norte.'],
    egas: ['Egas', 'Macedonia', 'dioniso', ['bronce', 'colmillo'], [1.3, 1.1, 1.4, 1.1], ['xifos', 'coraza'], 'La ciudad de los reyes del norte: vino sin agua y lanzas largas.',
      'Madera, brea y plata del monte.', 'Se danza más de lo que se reza.', 'El vino se bebe puro y las peleas empiezan pronto.', 'Bosques negros suben hacia las cumbres.'],
    maronea: ['Maronea', 'Tracia', 'ares', ['colmillo', 'piel'], [1.2, 1.3, 1.4, 1.2], ['xifos', 'arco'], 'Costa tracia de vino fuerte y jinetes que no piden permiso.',
      'Mantas de lana, esclavitud de la que se habla poco y mucho vino.', 'Un santuario sin techo, con lanzas clavadas.', 'Canciones largas en una lengua que medio entiendes.', 'El viento del norte trae olor a nieve.'],
    rodas: ['Rodas', 'Rodas', 'apolo', ['bronce', 'hierba'], [1.6, 1, 1, 1.3], ['coraza', 'linotorax'], 'La isla del sol: astilleros y bronce fundido.',
      'Ánforas selladas con una rosa.', 'El sol tiene aquí más altares que nadie.', 'Capitanes que comparan rutas a Egipto.', 'Molinos y muros blancos frente a Asia.'],
    mitilene: ['Mitilene', 'Lesbos', 'afrodita', ['hierba', 'piel'], [1.1, 1.2, 1, 1.5], ['arco', 'linotorax'], 'Puerto de poetas en Lesbos.',
      'Aceite, liras y cintas teñidas.', 'Coros de muchachas ensayan junto al altar.', 'Alguien siempre está afinando una lira.', 'Olivos hasta el agua.'],
    quios: ['Quíos', 'Quíos', 'dioniso', ['colmillo', 'bronce'], [1.3, 1, 1.2, 1.1], ['pelta', 'xifos'], 'Vino caro, resina de lentisco y un ciego que canta.',
      'Resina, higos y vino que viaja lejos.', 'Guirnaldas de vid sobre la piedra.', 'Todos discuten si Homero nació aquí.', 'Terrazas de vid sobre el mar.'],
  };
  const cities = {};
  for (const [id, [name, region, god, buys, sell, wares, note, agora, templos, taberna, puerta]] of Object.entries(CITIES)) {
    cities[id] = { name, region, god, pos: [0, 0], buys, sell: { bronce: sell[0], piel: sell[1], colmillo: sell[2], hierba: sell[3] }, wares, note,
      places: { agora, templos, taberna, puerta, gimnasio: 'Arena, aceite y gente que mide al recién llegado.', puerto: 'Barcos que van y vienen con la marea.',
        taller: 'Un artesano te deja un rincón del banco.', casa: 'Un jergón alquilado y tu arcón.' } };
  }

  const R = (name, a, b, days, cost, ambush, foes, text, sea) => ({ name, ends: [a, b], days, cost, ambush, foes, text, ...(sea ? { sea: true } : {}) });
  const routes = {
    alfeo_olimpia: R('Vía sagrada del Alfeo', 'tegea', 'olimpia', 2, 0, 0.2, ['bandido'], 'Camino de peregrinos, casi siempre en tregua.'),
    argolide: R('Camino de los leones', 'argos', 'micenas', 1, 0, 0.15, ['lobo'], 'Corto y entre piedras antiguas.'),
    asclepio: R('Senda de Asclepio', 'argos', 'epidauro', 1, 0, 0.2, ['bandido'], 'Enfermos en litera y algún aprovechado.'),
    euripo: R('Puente del Euripo', 'tebas', 'calcis', 1, 0, 0.2, ['bandido'], 'Un salto sobre el estrecho.'),
    peneo: R('Valle del Peneo', 'yolco', 'larisa', 1, 0, 0.25, ['lobo'], 'Llano y bien pisado.'),
    tempe: R('Paso de Tempe', 'larisa', 'egas', 2, 0, 0.35, ['bandido', 'lobo'], 'Desfiladero entre el Olimpo y el Osa.'),
    costa_tracia: R('Barco a Tracia', 'egas', 'maronea', 2, 24, 0.25, ['pirata'], 'Costeando el norte.', true),
    rodio: R('Nave del Pireo a Rodas', 'atenas', 'rodas', 4, 55, 0.2, ['pirata'], 'Travesía larga entre las islas.', true),
    lesbio: R('Nave a Lesbos', 'calcis', 'mitilene', 3, 35, 0.2, ['pirata'], 'Mar abierto y delfines.', true),
    quiota: R('Nave a Quíos', 'atenas', 'quios', 3, 32, 0.2, ['pirata'], 'De isla en isla.', true),
    egeo: R('Cabotaje de Lesbos a Quíos', 'mitilene', 'quios', 1, 12, 0.12, ['pirata'], 'Un salto a la vista de Asia.', true),
  };

  // Bestias propias del norte y de las islas: [nombre, vida, ataque, defensa, XP, dracmas, figura, material, debilidad]
  const E = (name, level, art, mat, tip, k = 1) => [name, Math.round((16 + 9 * level + 0.3 * level * level) * k), Math.round(6 + 2.1 * level), Math.round(1 + 0.5 * level),
    Math.round(8 + 5 * level + 0.4 * level * level), Math.round(3 + 2 * level), art, mat, tip];
  const enemies = {
    yegua: E('Yegua de Diomedes', 8, 'centauro', 'piel', 'El ayuno la vuelve torpe.'),
    jinete: E('Jinete tracio', 9, 'hombre', 'bronce', 'Sin caballo es otro hombre.'),
    lince: E('Lince del Olimpo', 7, 'lobo', 'piel', 'Salta siempre por la izquierda.'),
    menade: E('Ménade extraviada', 8, 'satiro', 'hierba', 'La música la distrae.'),
    telquin: E('Telquín', 11, 'cangrejo', 'bronce', 'Odia la luz directa.'),
    serpiente_marina: E('Serpiente del estrecho', 10, 'serpiente', 'colmillo', 'En seco apenas se mueve.'),
  };

  // Zonas ya existentes de cada ciudad antes de completar hasta tres.
  const have = (city) => Object.values(DATA.zones).filter((z) => z.city === city);
  const all = { ...DATA.enemies, ...enemies };
  const approx = (id) => Math.max(1, Math.round((all[id][2] - 6) / 2.1));
  const bosses = new Set(Object.values(DATA.zones).map((z) => z.boss));
  const pool = Object.keys(all).filter((id) => !bosses.has(id) && id !== DATA.ruin.boss && all[id][4] < 140);
  const near = (level, prefer) => {
    const sorted = [...pool].sort((a, b) => Math.abs(approx(a) - level) - Math.abs(approx(b) - level));
    return [...new Set([...prefer, ...sorted])].slice(0, 3);
  };

  // ciudad: [nivel base, [segura, texto], [riesgo, texto], [élite, texto, jefe, figura, debilidad], dios, bestias propias]
  const ZONES = {
    corinto: null,
    argos: [3, ['Huertos del Ínaco', 'Acequias, higueras y ladrones de fruta.'], null, ['Barranco de Nemea', 'Huellas anchas como escudos.', 'El hijo del león', 'lobo', 'No mires la melena: mira las patas.'], 'hera'],
    atenas: [6, ['Olivares del Cefiso', 'Sombra, cigarras y perros sueltos.'], null, ['Minas de Laurión', 'Galerías donde la plata y la oscuridad pesan.', 'El capataz de las sombras', 'sombra', 'Una antorcha lo hace dudar.'], 'atenea'],
    esparta: [7, ['Riberas del Eurotas', 'Juncos, nutrias y muchachos que roban para aprender.'], null, null, 'ares'],
    megara: [5, ['Campos de Nisea', 'Pastos salados junto al puerto.'], null, ['Cumbres de Gerania', 'Las grullas enseñaron aquí el camino a un náufrago.', 'El salteador de las cumbres', 'hombre', 'Presume antes de cada tajo.'], 'poseidon'],
    delfos: [5, ['Olivar de Anfisa', 'Un mar de olivos bajo el santuario.'], null, ['Antro Coricio', 'La cueva de las ninfas, muy arriba.', 'La hija de Pitón', 'serpiente', 'Se enrosca antes de morder.'], 'apolo'],
    tebas: [7, ['Fuente de Ares', 'Juncos y leyendas de dientes sembrados.'], null, ['Monte Citerón', 'Donde se abandona lo que no se quiere mirar.', 'El león del Citerón', 'lobo', 'Ruge antes de saltar.'], 'dioniso'],
    calidon: [6, ['Orillas del Eveno', 'Barqueros y cañas altas.'], null, ['Bosque del jabalí', 'Encinas partidas a media altura.', 'La cría del jabalí de Calidón', 'jabali', 'Carga en línea recta.'], 'artemisa'],
    tegea: [3, ['Prados de Alea', 'Rebaños y flautas.'], null, ['Cima del Liceo', 'Un altar del que no se habla.', 'El hombre lobo de Licaón', 'lobo', 'Duda cuando oye su nombre.'], 'zeus'],
    yolco: [8, ['Playa de Págasas', 'Cuadernas viejas y gaviotas.'], null, ['Cueva de Quirón', 'El maestro no está; sus malos alumnos sí.', 'El centauro sin maestro', 'centauro', 'El vino lo pierde.'], 'hefesto'],
    lemnos: [10, ['Calas de Mirina', 'Arena negra y redes rotas.'], ['Campos humeantes', 'El suelo está tibio.'], null, 'hefesto'],
    cnoso: [11, ['Viñas de Juktas', 'Terrazas y avispas.'], ['Pasillos caídos', 'El palacio sigue confundiendo.'], null, 'zeus'],
    troya: [13, ['Orillas del Escamandro', 'Tamarindos y restos de campamento.'], ['Túmulos de la llanura', 'Nadie cava de noche.'], null, 'atenea'],
    xanto: [14, ['Huertas licias', 'Granadas y cabras.'], ['Fuegos de Olimpo', 'Llamas que salen de la roca.'], null, 'apolo'],
    aia: [15, ['Riberas del Fasis', 'Niebla y faisanes.'], ['Campo de los dientes', 'Surcos que aún brotan.'], null, 'ares'],
    menfis: [15, ['Palmerales del Nilo', 'Barro, ibis y calor.'], ['Arenas de las tumbas', 'El viento destapa puertas.'], null, 'hermes'],
    temiscira: [16, ['Vados del Termodonte', 'Huellas de cascos.'], ['Torres de vigía', 'Flechas antes que saludos.'], null, 'artemisa'],
    hiperborea: [16, ['Valle sin invierno', 'Luz que no se apaga.'], ['Pasos de los grifos', 'Oro entre la nieve.'], null, 'apolo'],
    etiopia: [16, ['Orillas de la aurora', 'Espigas y garzas.'], ['Fuentes del sol', 'El agua quema al mediodía.'], null, 'demeter'],
    hesperides: [16, ['Playas del ocaso', 'El sol se acuesta a tus pies.'], ['Laderas de Atlas', 'El cielo pesa aquí más.'], null, 'hera'],
    olimpia: [4, ['Bosque sagrado del Altis', 'Plátanos, altares y jabalíes consentidos.'], ['Colina de Cronos', 'Sombras viejas bajo los pinos.'], ['Cuevas del Erimanto', 'Frío y colmillos.', 'El jabalí del Erimanto', 'jabali', 'La nieve lo frena.'], 'zeus'],
    epidauro: [3, ['Pinares de Asclepio', 'Hierbas buenas y culebras mansas.'], ['Barrancos de Cinortio', 'Perros que perdieron a su amo.'], ['Gruta de la fiebre', 'Aire espeso y olor a enfermedad.', 'La Fiebre encarnada', 'sombra', 'El agua fría la encoge.'], 'apolo'],
    micenas: [5, ['Bancales de la ciudadela', 'Higueras entre sillares.'], ['Tumbas abiertas', 'Ajuar roto y pasos ajenos.'], ['Cisterna secreta', 'Escalones que bajan demasiado.', 'El guardián de Atreo', 'sombra', 'Teme que pronuncien a su rey.'], 'hera'],
    calcis: [6, ['Llano Lelantino', 'La tierra por la que se pelean dos ciudades.'], ['Acantilados del Euripo', 'La corriente tira hacia abajo.'], ['Cueva de la fragua vieja', 'Escoria y marcas de martillo enorme.', 'El coloso de escoria', 'hombre', 'El agua lo agrieta.'], 'hefesto', ['serpiente_marina']],
    larisa: [7, ['Dehesas del Peneo', 'Potros sueltos y ladrones de potros.'], ['Faldas del Osa', 'Bosque cerrado y ojos amarillos.'], ['Gargantas del Olimpo', 'Más arriba no se sube.', 'El lince de Zeus', 'lobo', 'Nunca ataca de frente.'], 'poseidon', ['lince']],
    egas: [8, ['Viñedos de Pieria', 'Cepas altas y cantos lejanos.'], ['Monte Bermio', 'Rosas silvestres y danzantes.'], ['Bosque de las bacantes', 'Tirsos abandonados.', 'La primera de las ménades', 'satiro', 'El silencio la desconcierta.'], 'dioniso', ['menade', 'lince']],
    maronea: [9, ['Viñas de Ismaro', 'El vino de Odiseo salió de aquí.'], ['Estepa tracia', 'Cascos a lo lejos.'], ['Establos de Diomedes', 'Pesebres de bronce con cadenas.', 'La yegua que come hombres', 'centauro', 'Harta, se duerme.'], 'ares', ['jinete', 'yegua']],
    rodas: [10, ['Valle de las mariposas', 'Sombra y agua.'], ['Canteras del sur', 'Algo forja de noche.'], ['Taller de los telquines', 'Bronce que aún está caliente.', 'El maestro telquín', 'cangrejo', 'La luz lo ciega.'], 'apolo', ['telquin']],
    mitilene: [8, ['Olivares del golfo', 'Cabras y coros.'], ['Bosque petrificado', 'Troncos de piedra.'], ['Cabo de la cabeza que canta', 'Se oye una lira sin manos.', 'El eco de los ahogados', 'sombra', 'Calla si le contestas.'], 'afrodita', ['serpiente_marina']],
    quios: [9, ['Lentiscales', 'Resina en los dedos.'], ['Barrancos de Pelineo', 'Lobos y vino olvidado.'], ['Cueva de la serpiente', 'Orión limpió la isla; no del todo.', 'La última serpiente de Quíos', 'serpiente', 'Lenta al amanecer.'], 'dioniso', ['serpiente_marina']],
  };

  const rarity = (level, tier) => {
    if (tier === 0) return level < 6 ? { comun: 70, poco: 25, raro: 5 } : { comun: 35, poco: 45, raro: 20 };
    if (tier === 1) return level < 6 ? { comun: 35, poco: 45, raro: 20 } : { comun: 15, poco: 40, raro: 37, epico: 8 };
    return { poco: 30, raro: 50, epico: 20 };
  };
  const GATHER = [{ hierba: 3 }, { piel: 2, hierba: 1 }, { bronce: 1, colmillo: 2 }];
  const zones = {};
  const duelScale = {};
  for (const [city, spec] of Object.entries(ZONES)) {
    if (!spec) continue;
    const [base, safe, risk, elite, god, own = []] = spec;
    const tiers = [[safe, Math.max(1, base - 3)], [risk, base], [elite, base + 3]];
    tiers.forEach(([z, level], tier) => {
      // La ciudad que ya tenía una zona de ese tipo no la repite.
      if (!z || have(city).length + Object.values(zones).filter((x) => x.city === city).length >= 3) return;
      const id = `${city}_${['segura', 'riesgo', 'elite'][tier]}`;
      const foes = near(level, tier ? own : []);
      zones[id] = { city, name: z[0], text: z[1], level: `${level}-${level + 3}`, min: level, enemies: foes, boss: null,
        gather: GATHER[tier], rarity: rarity(level, tier), pity: ['poco', 'raro', 'epico'][tier] === 'poco' && level < 4 ? 'comun' : ['poco', 'raro', 'raro'][tier] };
      if (tier === 2) {
        const bossId = `jefe_${city}`;
        const L = level + 1;
        enemies[bossId] = [z[2], Math.round((16 + 9 * L + 0.3 * L * L) * 1.5), Math.round(7 + 2.1 * L), Math.round(2 + 0.55 * L), 60 + 30 * L, 30 + 12 * L, z[3], 'colmillo', z[4]];
        duelScale[bossId] = [1.7, 1.3];
        Object.assign(zones[id], { boss: bossId, reward: { rarity: level >= 7 ? 'epico' : 'raro', title: `Vencedor de «${z[2]}»`, kleos: Math.min(14, 3 + Math.floor(level / 2)), god } });
      }
    });
  }

  DATA.addRegion({ id: 'mundo', cities, routes, enemies, zones, duelScale });
  if (typeof module !== 'undefined') module.exports = DATA;
})(this);
