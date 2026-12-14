// Etapa 16: ambiente, peso en los golpes y tarjeta del héroe. Se carga la última y arranca.
(function () {
  const D = DATA;
  const { screens, actions, ui, esc, persist } = UI;

  // ---- ambiente: ruido filtrado, sin archivos ----

  // [frecuencia de corte, volumen, vaivén por segundo]
  const PLACES = { mar: [500, 0.05, 0.12], monte: [900, 0.022, 0.07], ciudad: [260, 0.035, 0.03], abajo: [110, 0.09, 0.05] };
  const COAST = ['corinto', 'atenas', 'yolco', 'calidon', 'argos', 'troya'];
  let ctx;
  let nodes;
  let playing = null;

  const kind = () => {
    const save = UI.save;
    if (!save) return 'ciudad';
    if (ui.screen === 'alla') return 'abajo';
    if (ui.screen === 'zonas') return 'monte';
    const id = save.currentCityId;
    return save.sea.voyage || D.cities[id].isle || COAST.includes(id) ? 'mar' : 'ciudad';
  };

  function hush() {
    nodes?.forEach((n) => { try { n.stop?.(); n.disconnect(); } catch { /* ya parado */ } });
    nodes = null;
    playing = null;
  }

  function ambient() {
    if (!UI.settings.sound || document.hidden) return hush();
    const want = kind();
    if (want === playing) return;
    try {
      // Safari solo deja sonar después de un toque: esto se llama desde uno.
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      ctx.resume();
      hush();
      const [cut, volume, swell] = PLACES[want];
      const buffer = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let last = 0;
      for (let i = 0; i < data.length; i++) data[i] = last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = cut;
      const gain = ctx.createGain();
      gain.gain.value = volume * 3;
      const lfo = ctx.createOscillator();
      const depth = ctx.createGain();
      lfo.frequency.value = swell;
      depth.gain.value = volume * 2;
      lfo.connect(depth).connect(gain.gain);
      source.connect(filter).connect(gain).connect(ctx.destination);
      source.start();
      lfo.start();
      nodes = [source, lfo, filter, gain, depth];
      playing = want;
    } catch { /* sin audio se juega igual */ }
  }
  document.addEventListener('click', ambient);
  document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); });

  // ---- peso en los golpes del duelo ----

  const move = actions.mover;
  actions.mover = (v) => {
    const before = UI.save.duel && { hp: UI.save.duel.hp, foe: UI.save.duel.foe };
    move(v);
    const d = UI.save.duel;
    if (!before || !d || ui.screen !== 'duelo') return;
    const [me, foe] = document.querySelectorAll('.fighters > div');
    if (d.hp < before.hp) me?.classList.add('impacto');
    if (d.foe < before.foe) foe?.classList.add('impacto');
  };

  // ---- tarjeta del héroe ----

  const load = (svg) => new Promise((done, fail) => {
    const img = new Image();
    img.onload = () => done(img);
    img.onerror = fail;
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '))}`;
  });

  async function draw() {
    const save = UI.save;
    const h = save.hero;
    const canvas = document.getElementById('tarjeta');
    if (!canvas) return;
    const [emblem, figure] = await Promise.all([load(ART.emblem(h.emblem, 180)), load(ART.figure(h.figure, 300))]);
    const c = canvas.getContext('2d');
    const text = (t, y, size, color = '#eadfc6') => {
      c.fillStyle = color;
      let px = size;
      do { c.font = `${px}px Palatino, Georgia, serif`; px -= 2; } while (c.measureText(t).width > 540 && px > 14);
      c.fillText(t, 300, y);
    };
    c.fillStyle = '#15100c';
    c.fillRect(0, 0, 600, 900);
    c.fillStyle = '#c0633c';
    c.fillRect(30, 30, 540, 340);
    c.drawImage(figure, 60, 55, 250, 300);
    c.drawImage(emblem, 350, 110, 180, 180);
    c.textAlign = 'center';
    text(h.name, 440, 54, '#d6a84e');
    text(`${D.lineages[h.lineage]?.[0] || ''} · ${D.cities[save.currentCityId].name}`, 485, 26);
    if (h.emblem.motto) text(`«${h.emblem.motto}»`, 525, 26);
    text(`Nivel ${h.level} · ${h.kleos} de kleos · día ${save.worldDay}`, 585, 30, '#d6a84e');
    const deeds = [...h.titles.slice(-5), ...(save.dynasty.length ? [`Heredero de ${save.dynasty.at(-1).name}`] : [])];
    (deeds.length ? deeds : ['Todavía sin gestas']).forEach((t, i) => text(t, 645 + i * 40, 28));
  }

  screens.tarjeta = () => {
    setTimeout(draw);
    return `<button data-act="ir" data-v="personaje">Volver</button><h1>Tarjeta de ${esc(UI.save.hero.name)}</h1>
      <canvas id="tarjeta" class="tarjeta" width="600" height="900" role="img" aria-label="Tarjeta del héroe"></canvas>
      <button class="primary wide" data-act="tarjeta_guardar">Guardar o compartir</button>`;
  };
  actions.tarjeta_guardar = () => {
    document.getElementById('tarjeta').toBlob(async (blob) => {
      const file = new File([blob], 'heroe.png', { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] })) {
        try { await navigator.share({ files: [file] }); } catch { /* lo cerró sin compartir */ }
        return;
      }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = file.name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
    persist();
  };

  const baseHero = screens.personaje;
  screens.personaje = () => baseHero().replace('<h2>Partida</h2>', '<button class="wide" data-act="ir" data-v="tarjeta">Tarjeta del héroe</button><h2>Partida</h2>');

  UI.start();
})();
