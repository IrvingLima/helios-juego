// Dioses menores: altares repartidos por el mundo, objetos nuevos y más rivales. Sin DOM.
(function (root) {
  const node = typeof module !== 'undefined';
  const DATA = node ? require('./regions.js') : root.DATA;

  // id|nombre|ciudad|qué cuida|tipo|valor
  // tipo: atk def maxHp crit dodge (protector, siempre activo) · heal gold xp kleos hierba bronce colmillo piel (se invoca cada 3 días)
  const ROWS = `pan|Pan|tegea|Pastores, cumbres y el susto repentino|dodge|0.05
eros|Eros|corinto|El deseo que no pide permiso|crit|0.04
anteros|Anteros|atenas|El amor correspondido|maxHp|12
himero|Hímero|mitilene|El anhelo|crit|0.03
peito|Peitó|megara|La persuasión|gold|30
armonia|Armonía|tebas|La concordia|def|1
hebe|Hebe|micenas|La juventud|maxHp|18
ilitia|Ilitía|argos|Los partos y lo que empieza|heal|1
iris|Iris|delos|El arcoíris y los recados|xp|35
nike|Nike|olimpia|La victoria|atk|2
tique|Tique|egas|La fortuna de cada ciudad|gold|40
kairos|Kairós|rodas|El instante oportuno|crit|0.05
nemesis_n|Némesis|esparta|La medida y el castigo del exceso|atk|2
temis|Temis|delfos|La ley antigua|def|2
dike|Dike|larisa|La justicia entre vecinos|def|1
eunomia|Eunomía|crotona|El buen orden|def|1
irene|Eirene|cumas|La paz|maxHp|15
mnemosine|Mnemósine|itaca|La memoria|xp|45
musas|Las Musas|yolco|El canto que hace durar los nombres|kleos|1
carites|Las Cárites|quios|La gracia y el agradecimiento|gold|35
horas|Las Horas|calcis|Las estaciones que abren puertas|hierba|2
moiras|Las Moiras|maronea|El hilo de cada uno|maxHp|20
erinias|Las Erinias|cnoso|Las deudas de sangre|atk|3
enio|Enio|troya|El estruendo de la batalla|atk|2
fobos|Fobos|temiscira|El miedo que desarma|dodge|0.05
eris|Eris|eea|La discordia|crit|0.05
selene|Selene|epidauro|La luna|dodge|0.04
helios_n|Helios|hesperides|El sol que todo lo ve|atk|2
eos|Eos|etiopia|La aurora|xp|40
nix|Nix|hiperborea|La noche primera|dodge|0.06
hipnos|Hipnos|lemnos|El sueño|heal|1
tanatos|Tánatos|xanto|La muerte sin violencia|def|2
morfeo|Morfeo|ogigia|Las formas del sueño|xp|40
perse|Perséfone|agrigento|La reina de abajo y la semilla|hierba|3
triptolemo|Triptólemo|menfis|El primer sembrador|gold|30
aristeo|Aristeo|cumas|Abejas, queso y olivo|heal|1
priapo|Príapo|efeso|Huertos y rebaños|hierba|2
cibeles|Cibeles|mileto|La madre de los montes|maxHp|20
adonis|Adonis|efeso|La flor que vuelve cada año|hierba|2
himeneo|Himeneo|atenas|Las bodas|kleos|1
asclepio|Asclepio|epidauro|La medicina|heal|1
panacea|Panacea|halicarnaso|El remedio para todo|hierba|3
boreas|Bóreas|maronea|El viento del norte|atk|2
noto|Noto|menfis|El viento del sur, que trae lluvia|hierba|2
cefiro|Céfiro|siracusa|El viento suave del oeste|dodge|0.05
eolo|Eolo|tarento|El guardián de los vientos|dodge|0.04
triton|Tritón|calcis|La caracola que calma el mar|atk|1
nereo|Nereo|aia|El viejo del mar, que no miente|xp|40
anfitrite|Anfítrite|delos|La reina del mar|maxHp|15
leucotea|Leucótea|megara|La que salva náufragos|heal|1
tetis|Tetis|larisa|La nereida madre de héroes|def|2
forcis|Forcis|itaca|Los peligros hondos|colmillo|2
aqueloo|Aqueloo|calidon|El río toro|atk|2
alfeo|Alfeo|olimpia|El río que cruza el mar|gold|35
peneo|Peneo|larisa|El río de Tempe|maxHp|10
cefiso|Cefiso|tebas|El río de la llanura|piel|2
escamandro|Escamandro|troya|El río de Troya|def|1
estigia|Estigia|hiperborea|El agua por la que juran los dioses|maxHp|22
caronte|Caronte|cumas|El barquero|gold|45
cabiros|Los Cabiros|lemnos|Fragua secreta y marineros|bronce|3
dactilos|Los Dáctilos|cnoso|Los primeros herreros|bronce|2
curetes|Los Curetes|calidon|La danza armada|def|2
dictina|Dictina|cnoso|Las redes y la caza en Creta|piel|3
afaya|Afaya|atenas|La diosa escondida de Egina|dodge|0.04
ortia|Ortia|esparta|El aguante de los jóvenes|maxHp|16
enodia|Enodia|larisa|Los cruces de Tesalia|xp|30
bendis|Bendis|maronea|La cazadora tracia|crit|0.04
ananke|Ananké|delfos|La necesidad|def|2
momo|Momo|agrigento|La burla que dice verdades|gold|25
pluto|Pluto|mileto|La riqueza|gold|50`;

  const NUMINA = {};
  for (const row of ROWS.split('\n')) {
    const [id, name, city, domain, kind, value] = row.split('|');
    NUMINA[id] = { name, city: DATA.cities[city] ? city : 'eea', domain, kind, value: Number(value) };
  }
  const PASSIVE = { atk: 'ataque', def: 'defensa', maxHp: 'vida máxima', crit: 'golpe crítico', dodge: 'esquiva' };
  const WHAT = { heal: 'te cura del todo', gold: 'dracmas', xp: 'XP', kleos: 'kleos', hierba: 'hierbas', bronce: 'de bronce', colmillo: 'colmillos', piel: 'pieles' };
  const effectText = (id) => {
    const { kind, value } = NUMINA[id];
    if (PASSIVE[kind]) return `Como protector: +${value < 1 ? `${Math.round(value * 100)} %` : value} de ${PASSIVE[kind]}.`;
    return kind === 'heal' ? 'Invócalo cada 3 días: cierra tus heridas.' : `Invócalo cada 3 días: +${value} ${WHAT[kind]}.`;
  };

  const NEED = 3;
  const state = (s) => {
    if (!s.atlas || typeof s.atlas !== 'object') s.atlas = {};
    return (s.atlas.numina ||= { dev: {}, day: {}, used: {}, active: null });
  };
  const devotion = (s, id) => s.atlas?.numina?.dev?.[id] || 0;
  const cost = (s, id) => Math.round((10 + 8 * devotion(s, id)) * DATA.price[s.config.dificultad]);
  const here = (s) => Object.keys(NUMINA).filter((id) => NUMINA[id].city === s.currentCityId);
  const known = (s) => Object.keys(NUMINA).filter((id) => devotion(s, id) >= NEED);

  function offer(s, id) {
    const n = NUMINA[id];
    if (!n || n.city !== s.currentCityId) return { ok: false, text: 'Su altar no está aquí.' };
    const st = state(s);
    if (devotion(s, id) >= NEED) return { ok: false, text: 'Ya te reconoce.' };
    if (st.day[id] === s.worldDay) return { ok: false, text: 'Hoy ya dejaste tu ofrenda. Vuelve mañana.' };
    const c = cost(s, id);
    if (s.hero.gold < c) return { ok: false, text: `Necesitas ${c} dracmas.` };
    s.hero.gold -= c;
    st.day[id] = s.worldDay;
    st.dev[id] = devotion(s, id) + 1;
    if (st.dev[id] < NEED) return { ok: true, text: `Dejas tu ofrenda a ${n.name}.`, gains: [`Devoción ${st.dev[id]} de ${NEED}`] };
    if (PASSIVE[n.kind] && !st.active) st.active = id;
    s.chronicle.push(`Día ${s.worldDay}. ${n.name} le reconoce.`);
    return { ok: true, text: `${n.name} te reconoce. ${effectText(id)}`, gains: ['Nuevo numen'] };
  }

  function choose(s, id) {
    if (devotion(s, id) < NEED || !PASSIVE[NUMINA[id].kind]) return { ok: false, text: 'Aún no puede protegerte.' };
    state(s).active = id;
    return { ok: true, text: `${NUMINA[id].name} camina contigo.` };
  }

  const wait = (s, id) => Math.max(0, 3 - (s.worldDay - (s.atlas?.numina?.used?.[id] ?? -3)));
  function invoke(s, id, addXp) {
    const n = NUMINA[id];
    if (devotion(s, id) < NEED || PASSIVE[n.kind] || wait(s, id)) return { ok: false, text: 'Ahora no responde.' };
    state(s).used[id] = s.worldDay;
    let levelUp = 0;
    if (n.kind === 'heal') s.hero.wounds = 0;
    else if (n.kind === 'gold') s.hero.gold += n.value;
    else if (n.kind === 'kleos') s.hero.kleos += n.value;
    else if (n.kind === 'xp') levelUp = addXp(s, n.value) ? s.hero.level : 0;
    else s.materials[n.kind] += n.value;
    return { ok: true, text: `${n.name} responde.`, gains: [n.kind === 'heal' ? 'Heridas curadas' : `+${n.value} ${WHAT[n.kind]}`], levelUp };
  }

  // Lo que suma el protector activo a las estadísticas.
  const stats = (s) => {
    const n = NUMINA[s.atlas?.numina?.active];
    return n && PASSIVE[n.kind] ? { [n.kind]: n.value } : {};
  };

  // ---- objetos ----  id|nombre|hueco|rareza|stats|precio
  const GEAR = `jabalina|Jabalina de fresno|arma|comun|atk:2|22
honda|Honda de cuero|arma|comun|atk:1,crit:0.05|18
maza|Maza de olivo|arma|comun|atk:2|20
cuchillo|Cuchillo de obsidiana|arma|comun|atk:1,crit:0.07|
sarisa|Sarisa macedonia|arma|poco|atk:4|95
labrys|Labrys cretense|arma|poco|atk:4,crit:0.03|100
sica|Sica tracia|arma|poco|atk:3,crit:0.08|90
arco_cretense|Arco cretense|arma|poco|atk:3,crit:0.07|
tirso|Tirso de hiedra|arma|poco|atk:3,dodge:0.05|
clava|Clava de Heracles joven|arma|raro|atk:7,hp:8|
hoz|Hoz de Crono, réplica|arma|raro|atk:6,crit:0.09|
tridente_pes|Tridente de pescador mayor|arma|raro|atk:6,def:1|
arco_filoctetes|Arco de Filoctetes|arma|epico|atk:9,crit:0.12|
lanza_peleo|Lanza del Pelión|arma|epico|atk:11|
harpe|Harpé de Perseo|arma|legendario|atk:14,crit:0.12|
arco_heracles|Arco de Heracles|arma|legendario|atk:14,crit:0.14|
espada_teseo|Espada de Egeo|arma|legendario|atk:15,def:2|
rayo_roto|Astilla de rayo|arma|legendario|atk:16,crit:0.06|
tunica|Túnica de lana gruesa|armadura|comun|def:1,hp:4|20
pieles|Pieles de pastor|armadura|comun|def:1,dodge:0.02|22
grebas|Grebas de bronce|armadura|poco|def:2,hp:8|90
escamas|Coraza de escamas|armadura|poco|def:3,hp:4|105
piel_jabali|Piel del jabalí|armadura|raro|def:5,hp:14|
manto_orfeo|Manto de Orfeo|armadura|raro|def:4,dodge:0.09|
piel_nemea|Piel de león|armadura|epico|def:7,hp:22|
coraza_diomedes|Coraza de Diomedes|armadura|epico|def:7,crit:0.05|
armas_aquiles|Armas de Aquiles|armadura|legendario|def:10,hp:28|
peplo_harmonia|Peplo de Harmonía|armadura|legendario|def:8,crit:0.09|
sandalias_aladas|Sandalias aladas|armadura|legendario|def:7,dodge:0.14|
rodela|Rodela de madera|escudo|comun|def:1|18
cuero_buey|Escudo de piel de buey|escudo|comun|def:1,hp:5|22
dipilon|Escudo del Dípilon|escudo|poco|def:2,hp:10|80
beocio|Escudo beocio|escudo|poco|def:3|85
gorgoneion|Escudo con gorgoneion|escudo|raro|def:5,crit:0.05|
torre_ayax|Escudo de torre|escudo|raro|def:6,hp:8|
siete_pieles|Escudo de Áyax|escudo|epico|def:8,hp:18|
escudo_heracles|Escudo cincelado de Heracles|escudo|epico|def:7,atk:2|
egida_atenea|Fleco de la égida|escudo|legendario|def:10,dodge:0.06|
higa|Higa de coral|amuleto|comun|dodge:0.03|15
abeja|Abeja de barro|amuleto|comun|hp:8|18
astragalo|Astrágalo de la suerte|amuleto|comun|crit:0.04|20
ala_lechuza|Ala de lechuza tallada|amuleto|poco|crit:0.05,def:1|95
bulla|Bulla de bronce|amuleto|poco|hp:12,def:1|100
moly|Raíz de moly|amuleto|raro|hp:20,dodge:0.05|
ambar|Lágrima de las Helíades|amuleto|raro|hp:16,crit:0.06|
anillo_polícrates|Anillo que vuelve|amuleto|raro|crit:0.08,dodge:0.04|
collar_harmonia|Collar de Harmonía|amuleto|epico|crit:0.12,atk:2|
casco_hades|Yelmo de la sombra|amuleto|epico|dodge:0.13,def:1|
anillo_giges|Anillo de Giges|amuleto|epico|dodge:0.11,crit:0.06|
ceñidor_afrodita|Ceñidor bordado|amuleto|legendario|dodge:0.1,hp:24|
hilo_moiras|Hebra de las Moiras|amuleto|legendario|hp:40,def:2|
lira_hermes|Primera lira, de tortuga|amuleto|legendario|crit:0.1,dodge:0.08|`;
  for (const row of GEAR.split('\n')) {
    const [id, name, slot, rarity, stats_, price] = row.split('|');
    if (DATA.items[id]) continue;
    const base = Object.fromEntries(stats_.split(',').map((p) => { const [k, v] = p.split(':'); return [k, Number(v)]; }));
    DATA.items[id] = price ? [name, slot, rarity, base, Number(price)] : [name, slot, rarity, base];
  }

  // ---- rivales ----  id|nombre|camino|ciudad|emblema|color|figura|nivel|quién es
  const RIVALS = `nireo|Nireo|guerrero|atenas|lechuza|noche|lanza|3|Pelea bonito y lo sabe.
kirke|Cirene|cazador|larisa|laurel|olivo|arco|4|Dicen que venció a un león a manos desnudas.
idas|Idas|guerrero|esparta|rayo|vino|lanza|5|Una vez apuntó su arco contra un dios.
linceo|Linceo|explorador|esparta|barco|egeo|lanza|4|Ve a través de las paredes, o eso presume.
autolico|Autólico|orador|delfos|lira|noche|manto|3|Todo lo que toca cambia de dueño.
palamedes|Palamedes|artesano|calcis|anfora|egeo|manto|4|Inventa juegos para ganar siempre.
pentatlo|Ferias|guerrero|olimpia|laurel|vino|lanza|4|Vive de premio en premio.
cleite|Clite|cazador|calidon|laurel|noche|arco|3|No falla dos veces el mismo blanco.
euforbo|Euforbo|guerrero|argos|rayo|egeo|lanza|6|Fue el primero en herir a alguien muy famoso.
pandaro|Pándaro|cazador|halicarnaso|laurel|vino|arco|5|Rompe treguas con una sola flecha.
melampo|Melampo|sacerdote|olimpia|lechuza|olivo|manto|3|Entiende lo que dicen las serpientes.
mopso|Mopso|sacerdote|efeso|tridente|noche|manto|4|Cuenta higos sin abrir la higuera.
tamiris|Támiris|orador|egas|lira|vino|manto|3|Retó a las Musas y todavía canta de memoria.
arion|Arión|orador|mitilene|lira|egeo|manto|4|Asegura que un delfín le debe la vida.
dedalia|Perdix|artesano|atenas|anfora|vino|manto|4|Inventó la sierra y nadie se lo reconoce.
epeo|Epeo|artesano|yolco|anfora|olivo|lanza|3|Grande, torpe y genial con la madera.
nauplia|Hipónoe|explorador|megara|barco|olivo|lanza|2|Cartografía por deporte.
coleo|Coleo|explorador|rodas|barco|noche|lanza|5|Un viento lo llevó hasta el fin del mundo.
escilax|Escílax|explorador|halicarnaso|tridente|egeo|lanza|5|Ha visto ríos que nadie cree.
filipo|Filipo de Crotona|guerrero|crotona|rayo|noche|lanza|6|El hombre más hermoso de la palestra, según él.
dorieo|Dorieo|guerrero|siracusa|rayo|olivo|lanza|6|Un príncipe buscando dónde reinar.
telesicles|Telesicles|explorador|quios|barco|vino|lanza|3|Funda ciudades en la arena de las tabernas.
ergino|Ergino|guerrero|tebas|tridente|vino|lanza|4|Cobra tributos que ya nadie le debe.
melanion|Melanión|cazador|tegea|laurel|egeo|arco|3|Corre con manzanas en la bolsa.
anceo|Anceo|guerrero|tarento|tridente|olivo|lanza|5|Pelea con un hacha de dos filos.
hipaso|Hípaso|artesano|mileto|anfora|noche|manto|3|Mide todo y discute el resultado.
lamis|Lamis|explorador|agrigento|barco|egeo|lanza|5|Ha fundado tres campamentos y perdido tres.
aristonoo|Aristónoo|orador|cumas|lira|olivo|manto|6|Habla bajo y la gente se acerca.
evadne|Evadne|sacerdote|micenas|lechuza|vino|manto|4|Guarda un rito que no explica a nadie.
telefo|Télefo|guerrero|maronea|rayo|egeo|lanza|5|Lleva una herida que no cierra.`;
  const BIOS = {};
  for (const row of RIVALS.split('\n')) {
    const [id, name, path, city, charge, field, figure, level, bio] = row.split('|');
    DATA.rivals[id] = [name, path, city, charge, field, figure, Number(level)];
    BIOS[id] = bio;
  }

  const MINOR = { NUMINA, PASSIVE, NEED, BIOS, here, known, devotion, cost, offer, choose, invoke, wait, stats, state, effectText };
  if (node) module.exports = MINOR;
  else root.MINOR = MINOR;
})(this);
