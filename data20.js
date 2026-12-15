// Etapa 20: ver y oír el mundo. Texto de ambiente por hora y estación, y el diario del viajero. Textos inventados.
(function (root) {
  const DATA = typeof module !== 'undefined' ? require('./data.js') : root.DATA;
  // Índice por bloques que quedan: 4 = mañana, 3 = mediodía, 2 = tarde, 1 o 0 = noche.
  DATA.dayParts = ['Amanece.', 'Sube el sol.', 'La luz se alarga.', 'Es de noche.'];
  DATA.partLine = [
    ['Las calles huelen a pan y a lana húmeda.', 'Alguien barre una puerta, sin prisa.', 'Los mercaderes montan los puestos entre bostezos.'],
    ['El sol cae derecho y las sombras se encogen.', 'En la plaza se discute el precio de todo.', 'Pasa un carro con ruedas que chirrían.'],
    ['Las voces suenan más bajas. Alguien afina una lira.', 'El humo de las cocinas sube recto.', 'Los niños corren antes de que los llamen.'],
    ['Las lámparas de aceite dibujan círculos pequeños.', 'Se oye el mar, o el viento, o ambos.', 'Un perro ladra a nada en particular.'],
  ];
  DATA.seasonLine = {
    Primavera: ['Huele a tierra mojada y a tomillo.', 'Hay flores en los umbrales.'],
    Verano: ['El aire quema y las cigarras no callan.', 'Se busca la sombra como quien busca un amigo.'],
    Otoño: ['Se huele el mosto y las hojas secas.', 'Las aves cruzan hacia el sur.'],
    Invierno: ['El frío entra por las rendijas.', 'Los braseros hacen amigos en cada esquina.'],
  };
  DATA.isleLine = ['El mar está en todas partes, incluso en la conversación.', 'La sal se pega a todo.'];
  // Una línea del diario por estación. Se elige al llegar y no cambia.
  DATA.diaryLines = {
    Primavera: ['Todo empezaba a brotar.', 'Recuerdo el olor a lluvia reciente.', 'Había más gente en las calles que de costumbre.'],
    Verano: ['El calor no me dejó pensar con claridad.', 'Dormí con la ventana abierta.', 'Bebí más agua que en un mes.'],
    Otoño: ['Había vendimia en el aire.', 'Las hojas crujían bajo las sandalias.', 'Me detuve más de lo que pensaba.'],
    Invierno: ['Llegué con las manos heladas.', 'Alguien me prestó una manta sin preguntar.', 'Las noches eran largas y las conversaciones también.'],
  };
  DATA.diary = { max: 60 };
  if (typeof module !== 'undefined') module.exports = DATA;
})(this);
