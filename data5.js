// Contenido de la etapa 5: duelos, muerte, herencia y pista de kleos.
(function (root) {
  const DATA = typeof module !== 'undefined' ? require('./data4.js') : root.DATA;

  // Postura que anuncia el enemigo antes de que elijas.
  DATA.intents = {
    golpe: ['Planta los pies: va a golpear.', 'Un golpe normal.'],
    carga: ['Baja la cabeza y toma impulso: viene una carga.', 'Pega casi el doble. Cubrirte te deja contraatacar.'],
    guardia: ['Se cierra sobre sí: está en guardia.', 'No ataca. Los golpes rebotan; una finta la abre.'],
    respiro: ['Jadea y retrocede: busca aliento.', 'Se cura si no le aprietas con una carga o tu técnica.'],
  };
  DATA.bossRules = {
    faya: ['Embiste a menudo.', { carga: 40 }],
    lamia: ['Sin curación: no puedes usar hierbas.', {}],
    guardian: ['Empieza cargando.', {}],
  };
  DATA.techniques = {
    guerrero: ['Muro de lanzas', 'Golpe fuerte y recibes la mitad.'],
    cazador: ['Flecha al ojo', 'El golpe más duro.'],
    sacerdote: ['Plegaria armada', 'Golpeas y recuperas vida.'],
    orador: ['Palabra que hiela', 'Golpeas y el enemigo no responde.'],
    explorador: ['Por el flanco', 'Ignora su defensa y recibes la mitad.'],
  };
  DATA.switches = { ataque: 'Alke: que dispare', cura: 'Alke: que te vende', cubrir: 'Alke: que te cubra' };

  // Vida y ataque de cada jefe en duelo, ajustados a su nivel recomendado.
  DATA.duelScale = { faya: [1.9, 1.35], lamia: [1.6, 1.05], guardian: [1.6, 1.6] };
  // Qué pasa a cada heredero. favor, oro y vínculo son fracciones.
  DATA.heirs = {
    hijo: ['Tu descendencia', 'Casa, objetos, media fortuna y dos chispas. También tus deudas y maldiciones.', { bond: 0.5, gold: 0.5, favour: 0.5, sparks: 2, items: 'todo', debts: true }],
    discipulo: ['Quien aprendió de ti', 'Lo que llevabas puesto y tres chispas. Poco trato con tu gente, ninguna deuda.', { bond: 0.25, gold: 0.25, favour: 0.25, sparks: 3, items: 'puesto' }],
    companero: ['Alke', 'Conserva a tu gente y lo que llevabas puesto. Una chispa.', { bond: 0.5, gold: 0.3, favour: 0.1, sparks: 1, items: 'puesto' }],
    nuevo: ['Alguien sin relación contigo', 'Empieza de cero en el mismo mundo. El álbum y la crónica siguen.', { bond: 0, gold: 0, favour: 0, sparks: 0, items: 'nada' }],
  };
  DATA.heat = ['Sin calor', 'Calor 1', 'Calor 2', 'Calor 3'];
  DATA.cult = { kleos: 20, income: 3, care: 20 };
  // Pista de kleos de todo el linaje: nunca caduca.
  DATA.track = [[5, 'titulo', 'Nombre que se repite'], [15, 'objeto', 'raro'], [30, 'titulo', 'Linaje cantado'], [60, 'objeto', 'epico'], [100, 'titulo', 'Estirpe de héroes']];
  if (typeof module !== 'undefined') module.exports = DATA;
})(this);
