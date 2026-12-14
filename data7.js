// Etapa 6, tanda B: panteón completo, dioses ocultos, Inframundo, casa, monturas y horizontes.
(function (root) {
  const DATA = typeof module !== 'undefined' ? require('./data6.js') : root.DATA;

  Object.assign(DATA.pantheon, {
    zeus: ['Zeus', 'La hospitalidad y el juramento son suyos.'],
    apolo: ['Apolo', 'Cura y hiere desde lejos.'],
    ares: ['Ares', 'Nadie lo quiere en casa. Todos lo llaman en batalla.'],
    demeter: ['Deméter', 'El grano es suyo, y el invierno también.'],
    dioniso: ['Dioniso', 'Llega con el vino y no pide permiso.'],
    hestia: ['Hestia', 'El fuego de la casa. No sale nunca.'],
  });
  // Don que concede cada uno tras tres ofrendas.
  DATA.verbs = {
    zeus: 'Aguante: +5 % de vida.',
    hera: 'La casa que mandas rinde el doble.',
    atenea: 'Lees al enemigo: empiezas los duelos con 1 de ánimo.',
    apolo: 'Las hierbas curan un 20 % más.',
    ares: '+2 de ataque.',
    demeter: '+1 en cada recolección.',
    hermes: 'Ningún salteador te encuentra en el camino.',
    hefesto: 'Mejorar equipo te cuesta la mitad de dracmas.',
    dioniso: 'Las tabas te pagan un cuarto más.',
    hestia: '+10 dracmas cada amanecer.',
    hades: 'Una vez por era, la muerte no te lleva.',
  };
  DATA.verbCost = { gold: 30, times: 3 };

  DATA.secrets = {
    hecate: { name: 'Hécate', boon: 'La de las encrucijadas: bajar al Inframundo ya no te cuesta óbolo.', hints: {
      misterios: 'En la iniciación alguien sostiene dos antorchas y no dice su nombre.',
      camino: 'En un cruce de tres caminos queda una cena sin tocar.',
      sombra: 'Una sombra te pregunta si ya saludaste a «la que tiene la llave».',
    } },
    asopo: { name: 'Asopo', boon: 'El río padre cuida tu quilla: tu barco ya no sufre piratas.', hints: {
      pesca: 'Tu red saca una tablilla con el nombre de un río.',
      tabas: 'Un viejo pierde a las tabas y paga con una historia sobre un río que busca a su hija.',
      bosque: 'Junto a una fuente del bosque alguien ha dejado cañas atadas.',
    } },
  };

  Object.assign(DATA.enemies, {
    empusa_honda: ['Empusa del Ténaro', 183, 32, 6, 150, 40, 'sombra', 'colmillo', 'Huye de quien la insulta.'],
    erinia: ['Erinia', 208, 35, 7, 170, 30, 'serpiente', 'colmillo', 'Solo persigue a quien tiene culpa.'],
    hoplita: ['Sombra hoplita', 234, 32, 9, 160, 50, 'hombre', 'bronce', 'Repite su última batalla: siempre igual.'],
    cerbero: ['Cerbero', 420, 34, 10, 900, 300, 'lobo', 'piel', 'La música lo adormece; tres cabezas, un solo sueño.'],
  });
  DATA.zones.inframundo = { city: 'esparta', toll: 60, name: 'Inframundo, por el Ténaro', level: '14+', min: 12, enemies: ['empusa_honda', 'erinia', 'hoplita'], boss: 'cerbero',
    gather: { colmillo: 2 }, rarity: { raro: 55, epico: 45 }, pity: 'epico', text: 'Bajar es fácil. Cada descenso cuesta un óbolo.',
    reward: { rarity: 'epico', title: 'Quien volvió', kleos: 16, god: 'artemisa' } };
  DATA.duelScale.cerbero = [2.32, 1.74];
  DATA.bossRules.cerbero = ['Tres cabezas: casi nunca se cubre.', { guardia: 5 }];

  DATA.house = [
    ['Cuarto alquilado', 0, 0],
    ['Altar familiar', 150, 3],
    ['Finca', 400, 9],
    ['Sala de trofeos', 900, 18],
  ];
  DATA.mounts = {
    mula: ['Mula', 200, '+1 en cada recolección.'],
    caballo: ['Caballo', 500, 'Los viajes duran un día menos (mínimo uno).'],
    pegaso: ['Pegaso', 1500, 'Todo viaje dura un día. Solo desde la segunda era.'],
  };
  DATA.wedding = 100;
  DATA.childNames = ['Lisandro', 'Melitea', 'Telémaco', 'Ifianasa', 'Glauco', 'Eurídice'];
  DATA.mysteries = { gold: 80, every: 15, open: 3 };
  DATA.apotheosis = { level: 20, kleos: 100 };
  // Metas largas. La condición está en myth.js.
  DATA.horizons = {
    campeon: ['Campeón de un dios', 'Predilecto'],
    dones: ['Dones de tres dioses del panteón', 'Devoto de muchos'],
    ocultos: ['Halla los tres nombres olvidados', 'Quien recuerda'],
    jefes: ['Vence a Escila y a Cerbero', 'Sin miedo al fondo'],
    casa: ['Levanta la sala de trofeos', 'Señor de su casa'],
    familia: ['Ten descendencia', 'Raíz de una casa'],
    bestia: ['Lleva la parte mayor contra una bestia del mundo', 'Salvador de campos'],
    era: ['Llega a la segunda era', 'Nombre de otra edad'],
    apoteosis: ['Que alguien de tu linaje ascienda', 'Sangre de estrella'],
  };
  if (typeof module !== 'undefined') module.exports = DATA;
})(this);
