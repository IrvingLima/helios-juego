// Contenido de la etapa 3: gente, vínculos, encargos de compañera y mascota.
// Pirene (Pausanias 2.2.3 y 2.3.2) y Nauplio (Pausanias 2.38.2) salen del paquete de datos; el resto es original.
(function (root) {
  const DATA = typeof module !== 'undefined' ? require('./data2.js') : root.DATA;

  DATA.bondSteps = [10, 30, 60, 100];
  // when: [cada cuántos días, qué resto falta]. perks y scenes: uno por nivel.
  DATA.people = {
    nikandra: {
      name: 'Nikandra', role: 'Tabernera', city: 'corinto', place: 'taberna', figure: 'manto', when: [5, 3], with: 'Cerrar la taberna juntas las copas', gift: 'hierba',
      talk: ['«Aquí todo se sabe. Lo difícil es saberlo a tiempo.»', '«Hoy el vino viene aguado y los rumores no.»', '«Siéntate. Tienes cara de camino.»'],
      perks: ['Las noticias de fuera te llegan sin retraso.', 'Un 10 % menos en el mercado de Corinto.', 'Te confía un secreto.', 'Los encargos de Corinto pagan un 10 % más.'],
      scenes: ['Te guarda el taburete del fondo, el que oye las dos mesas.', 'Regatea por ti con los del ágora y te enseña la cara que hay que poner.', 'Cierra la puerta antes de hora. Quiere contarte algo.', 'Parte una tablilla en dos y te da la mitad: en su casa ya no eres cliente.'],
      keepsake: 'Media tablilla de taberna',
      secret: ['La taberna era de su hermano y aún debe 200 dracmas por ella a un prestamista del puerto.', 60, 'Vendes la noticia al prestamista.'],
      promise: { text: 'Tráeme tres hierbas para la fiebre de mi madre.', kind: 'mat', mat: 'hierba', n: 3, days: 6 },
      letters: ['«Ha pasado gente preguntando por ti. No les dije nada que no supieran.»', '«El aceite subió. La taberna sigue. Ven.»'],
    },
    alke: {
      name: 'Alke', role: 'Cazadora de Tegea', city: 'corinto', place: 'gimnasio', figure: 'arco', when: [4, 2], with: 'Entrenar tiro hasta que oscurezca', gift: 'colmillo',
      talk: ['«Tensas demasiado pronto.»', '«En Tegea los lobos son más listos. O yo era más joven.»', '«Si vas a salir, sal antes de que caliente.»'],
      perks: ['Al recolectar traes una pieza más.', 'Puede acompañarte: dispara contigo y acepta encargos.', 'Te confía un secreto.', 'Hermandad de armas: sus flechas pegan la mitad más.'],
      scenes: ['Te corrige el codo sin pedir permiso. Luego asiente.', 'Deja su carcaj junto al tuyo. No lo dice, pero se queda.', 'Espera a que se apague el fuego para hablar de Tegea.', 'Cruzáis una flecha cada una sobre el altar. Desde hoy sois hermanas de armas.'],
      keepsake: 'Punta de flecha de Tegea',
      secret: ['Dejó Tegea tras abatir una cierva consagrada a Artemisa.', 40, 'Lo cuentas en la taberna.'],
      promise: { text: 'Gana tres cacerías antes de cinco días. Quiero verlo.', kind: 'victorias', n: 3, days: 5 },
      letters: ['«He visto huellas al norte. Grandes. No vayas sin mí.»', '«El perro te espera en la puerta. Yo no.»'],
    },
    peirene: {
      name: 'Pirene', role: 'Ninfa de la fuente', city: 'corinto', place: 'puerta', figure: 'manto', when: [7, 4], with: 'Velar junto al agua', gift: 'bronce',
      talk: ['El agua se mueve sin viento. Entiendes que te escucha.', '«Unos me llaman hija del Aqueloo y otros del Asopo. Elige; yo no me acuerdo.»', '«Todos beben. Casi nadie pregunta.»'],
      perks: ['Te deja dos hierbas en el brocal.', 'Beber de la fuente te cura del todo, una vez al día.', 'Te confía un secreto.', 'Consagración: +15 de vida máxima.'],
      scenes: ['Al amanecer hay hierbas frescas en el borde, con gotas que no caen.', 'El agua te reconoce: sube hasta tu mano.', 'Esta noche la fuente suena a llanto y luego a voz.', 'Te lava la frente. Desde hoy llevas su agua contigo.'],
      keepsake: 'Guijarro que nunca se seca',
      secret: ['Se hizo fuente llorando a su hijo Cencrias, muerto sin querer por una flecha de Artemisa.', 40, 'Se lo cuentas a un poeta, que lo cantará.'],
      promise: { text: '«Dame dos piezas de bronce. El agua también quiere brillar.»', kind: 'mat', mat: 'bronce', n: 2, days: 6 },
      letters: ['Sueñas con agua clara que corre cuesta arriba.', 'Sueñas que alguien pronuncia tu nombre dentro de un cántaro.'],
    },
    dexios: {
      name: 'Dexios', role: 'Criador de caballos', city: 'argos', place: 'agora', figure: 'lanza', when: [6, 2], with: 'Domar un potro a medias', gift: 'piel',
      talk: ['«Un caballo no olvida. Un corintio, sí.»', '«Entra, que en Argos no se habla de pie.»', '«La yegua pinta te mira. Buena señal.»'],
      perks: ['Te presta montura: el camino de Cleonas dura un día.', 'Xenia: un 10 % menos en el mercado de Argos.', 'Te confía un secreto.', 'Las escoltas hasta Argos pagan un 20 % más.'],
      scenes: ['Te presta una montura vieja y mansa. «Devuélvela entera.»', 'Parte pan, vierte vino y nombra a Zeus Xenios: desde hoy sois huéspedes, tú y los tuyos.', 'Te lleva al establo de noche, sin lámpara.', 'Sus hijos te llaman por el nombre que se da a los de casa.'],
      keepsake: 'Símbolo de huésped: medio anillo',
      secret: ['Su mejor yegua desciende de una robada del Hereo.', 80, 'Lo denuncias a las sacerdotisas y rompes la hospitalidad.'],
      promise: { text: 'Necesito dos pieles para las cinchas antes de la feria.', kind: 'mat', mat: 'piel', n: 2, days: 6 },
      letters: ['«Parió la pinta. Si vienes, le pones nombre.»', '«Mi casa sigue siendo la tuya. No tardes tanto.»'],
    },
    nauplios: {
      name: 'Nauplio', role: 'Semidiós, hijo de Poseidón', city: 'argos', place: 'puerto', figure: 'lanza', when: [5, 4], with: 'Salir a remar antes del alba', gift: 'bronce',
      talk: ['«Fundé este puerto. Ahora me cobran por amarrar.»', '«Mi padre no contesta. A ti tampoco te va a contestar.»', '«El mar se lee por la espuma, no por el color.»'],
      perks: ['El barco te cuesta la mitad.', 'El barco te sale gratis.', 'Te confía un secreto.', 'Las entregas por encargo pagan un 30 % más.'],
      scenes: ['Te enseña a no vomitar mirando la costa.', 'Grita a su piloto: «Este no paga. Nunca.»', 'Te lleva a un cabo donde no hay puerto.', 'Vierte agua de mar en tu mano y te llama de los suyos.'],
      keepsake: 'Escálamo de su primera barca',
      secret: ['Guarda leña seca en un cabo sin puerto. Un fuego allí llevaría cualquier nave contra las rocas.', 70, 'Vendes el aviso a los armadores.'],
      promise: { text: 'Limpia dos veces los caminos por donde baja mi carga.', kind: 'victorias', n: 2, days: 6 },
      letters: ['«Mar de fondo. No embarques sin mí.»', '«Un heraldo preguntó por ti en el muelle.»'],
    },
  };

  DATA.errands = {
    cazar: ['Que salga a cazar', 0.2],
    comerciar: ['Que comercie en el ágora', 0.15],
    espiar: ['Que vigile a un rival', 0.1],
  };
  DATA.curse = { atk: 2, cost: 30 };
  if (typeof module !== 'undefined') module.exports = DATA;
})(this);
