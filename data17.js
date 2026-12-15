// Etapa 17: rumores y viajeros. Los textos son inventados; el mito es la base.
(function (root) {
  const DATA = typeof module !== 'undefined' ? require('./data.js') : root.DATA;

  // Cada rumor es una promesa que se comprueba yendo al sitio: [cómo se dice, si era cierto, si era exageración].
  // «%» es el nombre de la ciudad.
  DATA.rumorKinds = {
    tesoro: {
      said: ['Un pastor tropezó con algo duro bajo una higuera, cerca de %.', 'Dicen que en %, un niño sacó una moneda vieja del barro.', 'Alguien enterró una bolsa en %, y murió sin decir dónde.'],
      yes: ['Escarbas donde dijeron y suena el metal. Alguien tuvo miedo de volver.', 'Bajo la higuera hay un cofre podrido y, dentro, lo que no se pudrió.'],
      no: ['Escarbas toda la mañana: huesos de cabra y una sandalia. Al menos conoces el sitio.', 'Era una moneda, una sola, y ya se la había llevado otro.'],
    },
    maestro: {
      said: ['Un viejo soldado de % enseña a quien se lo pide, y no cobra.', 'En % hay una mujer que sabe pelear mejor que tres hombres y está aburrida.', 'Dicen que un veterano de % da lecciones por un cuenco de lentejas.'],
      yes: ['Te corrige la postura, el aliento y la cara que pones. Aprendes más en una tarde que en una semana.', 'Te pone a golpear un tronco hasta que dejas de pensarlo. Funciona.'],
      no: ['Resulta que el veterano cobra, y mucho. Sales con una anécdota y sin lección.', 'La mujer se había ido a otra ciudad. Su vecina te cuenta cómo peleaba.'],
    },
    fiera: {
      said: ['Algo grande baja del monte por las noches, cerca de %.', 'En % cuentan que una bestia se llevó el ganado de dos familias.', 'Los pastores de % ya no duermen: unas huellas rodean el redil.'],
      yes: ['Las huellas llevan a una cueva. La bestia es real y no le gusta que entres.', 'La encuentras al anochecer, comiendo. Habrá que pelear por la cena de otro.'],
      no: ['Las huellas eran de un buey grande que se había soltado. Lo devuelves a su dueño.', 'Era un lobo flaco y asustado. Los pastores respiran, aunque no pagan.'],
    },
    fuente: {
      said: ['En % hay una fuente nueva, y dicen que cura.', 'Una anciana de % jura que el agua del pozo le quitó el dolor de huesos.', 'Los peregrinos de % beben de una roca que sudaba y ahora mana.'],
      yes: ['El agua sabe a hierro y a piedra fría. Te sientes más ligero, con las heridas cerradas.', 'Bebes despacio. Algo se afloja en el cuerpo y no vuelve a apretar.'],
      no: ['El agua está buena y nada más. La anciana, eso sí, te da un higo por la molestia.', 'Un manantial común y corriente; los peregrinos ya se fueron.'],
    },
  };

  DATA.visitorLines = [
    '% ha llegado de visita a %.',
    '% pasa unos días en %, de camino a otra parte.',
    '% ha venido a %. Dicen que por negocios, y nadie lo cree.',
    'Se ve a % por %. No es el sitio de siempre.',
  ];
  DATA.rumorTitles = { tesoro: 'Un tesoro', maestro: 'Un maestro', fiera: 'Una fiera', fuente: 'Una fuente' };
  DATA.living = { maxRumors: 5, ttl: 10, maxVisitors: 3 };
  if (typeof module !== 'undefined') module.exports = DATA;
})(this);
