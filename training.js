// Entrenamientos: en cada ciudad hay un compañero a tu altura y un maestro por encima. Sin DOM.
(function (root) {
  const node = typeof module !== 'undefined';
  const DATA = node ? require('./regions.js') : root.DATA;
  const E = node ? require('./engine.js') : root.ENGINE;

  // ciudad|compañero|apodo|atributo|maestro|apodo|atributo
  const ROWS = `corinto|Lykos|el corredor del Istmo|destreza|Ferenice|la vieja púgil|fuerza
argos|Ileo|lancero joven|fuerza|Telesila|poeta que manda hoplitas|voluntad
atenas|Lisias el Mozo|discutidor de pórtico|mente|Aspasia|maestra de oratoria|carisma
esparta|Gorgo la Menor|corredora de la agogé|voluntad|Dienekes|veterano sin chiste malo|fuerza
megara|Eupalino|medidor de túneles|mente|Orsipo|corredor descalzo|destreza
delfos|Cleóbulo de Fócide|portador de laurel|gracia|Femonoe|intérprete de la Pitia|mente
tebas|Ismene|arquera de la muralla|destreza|Pelópidas|jefe de la banda sagrada|fuerza
calidon|Onesto|rastreador de jabalíes|destreza|Eneo|cazador canoso|voluntad
tegea|Cefeo|guardián de la puerta|fuerza|Ítalo|ojeador de Arcadia|destreza
yolco|Acasto|remero impaciente|fuerza|Argifonte|domador de caballos|gracia
delos|Leto de la orilla|danzarina del altar|gracia|Glauce|arquera de la isla|destreza
lemnos|Euneo|mozo de fragua|fuerza|Mirina|capitana de lanzas|voluntad
cnoso|Androgeo|saltador de toros|destreza|Radamantis|juez de palestra|mente
eea|Perséide|recogedora de raíces|mente|Cratéis|señora de las fieras|voluntad
ogigia|Nausítoo|nadador sin prisa|voluntad|Nausínoo|remero de tormentas|fuerza
itaca|Pisenor|heraldo discutidor|carisma|Mentor|amigo de la casa|mente
troya|Deífobo|hijo del rey|fuerza|Andrómaca|la que conoce la muralla|voluntad
xanto|Sarpedón el Nieto|lancero licio|fuerza|Ivana de Licia|arquera a caballo|destreza
aia|Calcíope|hija del rey|carisma|Frontis|piloto de la Cólquide|mente
menfis|Senet|escriba luchador|mente|Amasis|maestro de bastón|destreza
temiscira|Antíope|jinete joven|destreza|Pentesilea|reina de guerra|fuerza
hiperborea|Aristeas|viajero en trance|mente|Loxo|doncella del arco largo|gracia
etiopia|Ematión|corredor del alba|voluntad|Memnón el Viejo|general de la aurora|fuerza
hesperides|Eritia|guardiana del huerto|gracia|Ladonte|el que no duerme|voluntad
olimpia|Corebo|cocinero velocista|destreza|Hipodamia|señora de los carros|gracia
epidauro|Aceso|aprendiz de médico|mente|Podalirio|médico de campaña|voluntad
micenas|Orestíada|joven de la ciudadela|voluntad|Electrión|guardián de los leones|fuerza
calcis|Calcodonte|hondero de Eubea|destreza|Anfidamas|campeón de la llanura|fuerza
larisa|Tésalo|jinete de la llanura|gracia|Hipóloco|maestro de caballería|destreza
egas|Perdica|portaestandarte|carisma|Cenón|viejo de la falange|voluntad
maronea|Marón el Joven|catador pendenciero|carisma|Ciconia|jabalinera tracia|destreza
rodas|Diágoras|púgil de familia|fuerza|Calipatira|la que entrena campeones|carisma
mitilene|Faón|barquero nadador|gracia|Pítaco|sabio que también pelea|mente
quios|Glaucón|luchador de la viña|fuerza|Homérida|recitador de memoria imposible|mente
mileto|Anaxímenes|preguntón del aire|mente|Timoteo|citarista de once cuerdas|gracia
efeso|Heródoro|arquero del templo|destreza|Hipsicratea|jinete de Ártemis|voluntad
halicarnaso|Lígdamis|marino de Caria|fuerza|Paniasis|narrador de trabajos|carisma
tarento|Icco|atleta de dieta severa|voluntad|Aristóxeno|maestro de ritmo|gracia
crotona|Faílo|saltador de récord|destreza|Milón|el que carga el toro|fuerza
siracusa|Ligdamo|pancratiasta|fuerza|Sofrón|mimo de mil voces|carisma
agrigento|Exéneto|auriga celebrado|destreza|Acrón|médico y luchador|mente
cumas|Aristodemo|capitán ambicioso|carisma|Amaltea|la de las hojas|gracia`;

  const PARTNERS = {};
  for (const row of ROWS.split('\n')) {
    const [city, a, at, aa, b, bt, ba] = row.split('|');
    PARTNERS[`${city}_par`] = { city, name: a, title: at, attr: aa, master: false };
    PARTNERS[`${city}_maestro`] = { city, name: b, title: bt, attr: ba, master: true };
  }

  const LESSONS = 6;
  const atlas = (s) => (s.atlas && typeof s.atlas === 'object' ? s.atlas : (s.atlas = {}));
  const record = (s, id) => ((atlas(s).train ||= {})[id] ||= { w: 0, d: 0, day: 0 });
  const here = (s) => Object.entries(PARTNERS).filter(([, p]) => p.city === s.currentCityId);
  const level = (s, id) => s.hero.level + (PARTNERS[id].master ? 2 : 0);
  const odds = (s, id) => {
    const p = PARTNERS[id];
    return Math.max(0.1, Math.min(0.92, 0.66 + 0.05 * (s.hero.attributes[p.attr] - 3) - (p.master ? 0.26 : 0)));
  };

  function train(s, id) {
    const p = PARTNERS[id];
    if (!p || p.city !== s.currentCityId) return { ok: false, text: 'No está en esta ciudad.' };
    const r = record(s, id);
    if (r.day === s.worldDay) return { ok: false, text: `${p.name} ya entrenó contigo hoy.` };
    if (s.actionBlocksLeft < 1) return { ok: false, text: 'No te quedan bloques hoy. Duerme para seguir.' };
    const win = E.rng(`${s.seed}|entreno|${id}|${s.worldDay}`)() < odds(s, id);
    s.actionBlocksLeft--;
    r.day = s.worldDay;
    const extra = Math.max(0, s.hero.attributes.voluntad - 3) * 2;
    const xp = (win ? (p.master ? 34 : 20) : p.master ? 12 : 8) + extra;
    const gains = [`+${xp} XP`];
    let text = win ? `Le ganas el asalto a ${p.name}.` : `${p.name} te deja en la arena. Algo se aprende.`;
    if (win) {
      r.w++;
      s.merit += 1;
      gains.push('+1 mérito');
      if (r.w === 3) {
        const a = atlas(s);
        if (p.master && (a.lessons || 0) < LESSONS) {
          a.lessons = (a.lessons || 0) + 1;
          s.hero.attributes[p.attr]++;
          gains.push(`+1 ${DATA.attrs[p.attr][0].toLowerCase()}`);
          text += ` «Ya está», dice: esta lección te la llevas para siempre.`;
        } else {
          s.hero.kleos += 2;
          gains.push('+2 kleos');
          text += ` Tres victorias: en el gimnasio se habla de ti.`;
        }
      }
    } else r.d++;
    const levelUp = E.addXp(s, xp) ? s.hero.level : 0;
    s.chronicle.push(`Día ${s.worldDay}. Entrena con ${p.name}.`);
    return { ok: true, text, gains, levelUp };
  }

  const TRAINING = { PARTNERS, LESSONS, here, level, odds, record, train, lessons: (s) => atlas(s).lessons || 0 };
  if (node) module.exports = TRAINING;
  else root.TRAINING = TRAINING;
})(this);
