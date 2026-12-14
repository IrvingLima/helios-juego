// Etapas 13 y 14: el inframundo, el Olimpo, los titanes, Hades y las historias que faltaban.
(function (root) {
  const DATA = typeof module !== 'undefined' ? require('./data.js') : root.DATA;

  // ---- Hades con escalera ----
  Object.assign(DATA.gods, { hades: ['Hades', 'Los muertos, lo enterrado, las deudas', 'Nadie lo nombra. Todos le deben algo.', 'columnas'] });
  delete DATA.pantheon.hades;
  Object.assign(DATA.boons, {
    hd_deuda: ['hades', 'Todavía no', 'Una vez por era, la muerte no te lleva.'],
    hd_filo: ['hades', 'El filo de abajo', '+3 de ataque.'],
    hd_casco: ['hades', 'El casco', '+8 % de esquiva.'],
    hd_piedra: ['hades', 'Peso de la piedra', '+3 de defensa.'],
    hd_hondo: ['hades', 'Aliento hondo', '+20 de vida máxima.'],
  });
  Object.assign(DATA.boonStats, { hd_filo: { atk: 3 }, hd_casco: { dodge: 0.08 }, hd_piedra: { def: 3 }, hd_hondo: { maxHp: 20 } });
  Object.assign(DATA.verbBoon, { hades: 'hd_deuda' });
  Object.assign(DATA.rivalGod, { hades: 'zeus' });
  Object.assign(DATA.signs, { hades: ['Una moneda negra en tu bolsa.', 'Los perros miran a tu lado, donde no hay nadie.', 'Tu sombra tarda en seguirte.'] });
  Object.assign(DATA.disguises, { hades: ['Un hombre callado pregunta cuánto debes.', 'El hombre callado era Hades.'] });
  Object.assign(DATA.visits, { hades: ['La lámpara arde sin moverse.', 'No ladra ningún perro en toda la calle.', 'Huele a tierra recién abierta.', '«No tengo prisa. Tú tampoco deberías.»'] });
  Object.assign(DATA.trials, { hades: ['El perro de la puerta', 130, 24, 6, 160, 0, 'lobo'] });
  Object.assign(DATA.champion, { hades: ['Campeón de Hades', 'deja ir a una sombra'] });
  Object.assign(DATA.powers, { hades: 'El casco' });

  // ---- abajo y arriba ----
  // id: [nombre, ciudad de entrada, nivel, regla]
  DATA.layers = {
    asfodelos: ['Asfódelos', 'esparta', 12, 'Nadie recuerda nada hasta que bebe: cada charla pide 2 hierbas y 1 bloque.'],
    eliseo: ['Elíseo', 'esparta', 12, 'Solo entra un linaje recordado (30 de kleos entre todos). Aquí no se paga ni se pelea.'],
    tartaro: ['Tártaro', 'esparta', 14, 'Cada bajada se paga en carne: un cuarto de tu vida y 1 bloque.'],
  };
  // Sombras de otras generaciones: [nombre, capa, atributo, qué dicen]
  DATA.shades = {
    tiresias: ['Tiresias', 'asfodelos', 'mente', '«Bebo y veo. Lo que se revuelve abajo tiene un punto blando.»'],
    agamenon: ['Agamenón', 'asfodelos', 'voluntad', '«Gané una guerra y me mataron en el baño. Mira quién te prepara el agua.»'],
    aquiles: ['Aquiles', 'eliseo', 'fuerza', '«Prefiero arar la tierra de otro que mandar aquí.»'],
    penelope: ['Penélope', 'eliseo', 'destreza', '«Deshacer de noche también es un oficio.»'],
  };
  DATA.ancestorSays = ['«¿Sigue en pie la casa?»', '«Cuéntame quién cobra mis deudas.»', '«No me dolió tanto como parece.»', '«Haz lo que yo dejé para mañana.»'];

  // Audiencias: [dios, petición, coste, qué concede]
  DATA.petitions = {
    clemencia: ['zeus', 'Pedir clemencia', { kleos: 10 }, 'Borra hibris, maldición e ira.'],
    perdon: ['hera', 'Pedir que se olviden las cuentas', { gold: 300 }, 'Ninguna ciudad te busca.'],
    cicatriz: ['apolo', 'Pedir que cierre la cicatriz', { gold: 200 }, 'Quita la cicatriz y las heridas.'],
    temple: ['hefesto', 'Pedir un golpe en tu arma', { mat: { bronce: 10 } }, 'Tu arma sube un grado, hasta +4.'],
    consejo: ['atenea', 'Pedir consejo', { kleos: 15 }, '+1 de mente y +1 de voluntad.'],
    tiempo: ['hermes', 'Pedir más día', { gold: 250 }, 'Recuperas los 4 bloques de hoy.'],
  };
  DATA.audienceEvery = 30;

  DATA.titanOrder = ['japeto', 'hiperion', 'cronos'];
  // id: qué pasa cuando despierta, cómo se le calma y lo que da cada salida.
  DATA.titans = {
    japeto: { rises: 'Japeto tira de sus cadenas y la tierra cruje.', weak: 'Carga el peso en la pierna izquierda.' },
    hiperion: { rises: 'Hiperión abre los ojos y amanece dos veces.', weak: 'No ve lo que queda a su sombra.' },
    cronos: { rises: 'Cronos pregunta qué año es.', weak: 'Teme que le hablen de sus hijos.' },
  };
  DATA.seals = { chains: { gold: 600, bronce: 20 }, plea: { kleos: 15 } };

  // Quien ascendió vela por los suyos, una vez cada diez días.
  DATA.aid = { every: 10, powers: { amparo: ['Amparo', 'Cierra tus heridas.'], aviso: ['Aviso', 'Te dice dónde es débil el titán.'], favor: ['Palabra en el Olimpo', '+40 de favor con tu dios patrón.'] } };

  Object.assign(DATA.horizons, {
    sombras: ['Deja ir a tres sombras', 'Quien suelta'],
    titan: ['Contén a un titán', 'Guardián de la era'],
    olimpo: ['Pide audiencia en el Olimpo', 'Oído por los dioses'],
  });
  DATA.horizons.dones = ['Dones de tres dioses', 'Devoto de muchos'];

  DATA.addRegion({
    id: 'abajo',
    enemies: {
      japeto: ['Japeto', 360, 33, 12, 800, 0, 'centauro', 'colmillo', 'Carga el peso en una pierna.'],
      hiperion: ['Hiperión', 340, 36, 10, 800, 0, 'centauro', 'colmillo', 'Deslumbra y se deslumbra.'],
      cronos: ['Cronos', 400, 35, 13, 900, 0, 'centauro', 'colmillo', 'Todo le llega tarde.'],
    },
    duelScale: { japeto: [2.6, 2], hiperion: [2.5, 1.9], cronos: [2.3, 1.75] },
    bossRules: { japeto: ['Golpea despacio y guarda mucho.', { guardia: 45 }], hiperion: ['Embiste sin parar.', { carga: 45 }], cronos: ['No toma aliento nunca.', { respiro: 0 }] },
  });

  // ---- etapa 14: las historias que faltaban ----
  Object.assign(DATA.sagas, {
    laurel: {
      name: 'La voz cansada', city: 'delfos',
      acts: [
        { title: 'La Pitia no puede', text: 'La Pitia tiene fiebre y la cola de consultantes llega al camino. Un sacerdote te pide ayuda.',
          options: [
            ['Buscarle hierbas y que descanse', 'Duerme dos días. Los de la cola refunfuñan y esperan.', { cost: 40, god: ['apolo', 80] }],
            ['Ordenar la cola a cambio de plata', 'Cobras por el orden. Nadie pregunta por ella.', { gold: 90, hubris: 1 }],
            ['Decir en voz alta que hoy no habrá respuesta', 'Te abuchean. Ella oye el silencio y llora de alivio.', { kleos: 3 }],
          ] },
        { title: 'Lo que dijo al despertar', text: 'La Pitia te manda llamar.', echo: ['Recuerda quién le trajo las hierbas.', 'Sabe lo que cobraste.', 'Recuerda tu voz diciendo que no.'],
          options: [
            ['Pedirle una respuesta para ti', '«Volverás a pedir menos de lo que necesitas.»', { god: ['apolo', 40], kleos: 1 }],
            ['Preguntarle cómo está', 'Tarda mucho en contestar. Nadie se lo había preguntado.', { kleos: 2, god: ['hestia', 60] }],
          ] },
      ],
    },
    cierva: {
      name: 'La red del Liceo', city: 'tegea',
      acts: [
        { title: 'Una cría en la red', text: 'Un pastor ha cogido una cervatilla en monte vedado. Su familia no ha comido en tres días.',
          options: [
            ['Soltarla y pagarle el hambre', 'La cría no mira atrás. El pastor, a ti, sí.', { cost: 60, god: ['artemisa', 90] }],
            ['Ayudarle a esconderla', 'Cenáis carne en silencio.', { mat: { piel: 3 }, hubris: 2 }],
            ['Llevarlo ante la sacerdotisa', 'Le ponen trabajo en el templo. Comerá, a su manera.', { kleos: 3 }],
          ] },
        { title: 'El rastro', text: 'Días después aparecen huellas de cierva junto a tu puerta.', echo: ['Se quedan un rato y se van.', 'Rodean la casa tres veces.', 'Van hacia el templo.'],
          options: [
            ['Seguirlas sin arco', 'Te llevan a una fuente que no está en ningún camino.', { mat: { hierba: 4 }, god: ['artemisa', 40] }],
            ['Cerrar la puerta', 'Por la mañana no queda ni una.', {}],
          ] },
      ],
    },
    aula: {
      name: 'El mal alumno', city: 'yolco',
      acts: [
        { title: 'El arco roto', text: 'Un muchacho ha roto el arco de Quirón y quiere que digas que fuiste tú.',
          options: [
            ['Cargar con la culpa', 'Quirón te mira largo. No te cree y no lo dice.', { cost: 30, kleos: 2 }],
            ['Contar lo que viste', 'El muchacho no te habla en toda la tarde.', { god: ['atenea', 80] }],
            ['Enseñarle a arreglarlo', 'Queda torcido. Quirón dice que así tira mejor.', { kleos: 3, mat: { colmillo: 2 } }],
          ] },
        { title: 'Años después', text: 'El muchacho ya es un hombre y te reconoce en el camino.', echo: ['«Me cubriste.»', '«Me delataste.»', '«Aún tengo el arco.»'],
          options: [
            ['Caminar un trecho juntos', 'Habla de su hija todo el camino.', { kleos: 2, god: ['hermes', 60] }],
            ['Saludar y seguir', 'Levanta la mano hasta que doblas la loma.', { gold: 20 }],
          ] },
      ],
    },
  });

  if (typeof module !== 'undefined') module.exports = DATA;
})(this);
