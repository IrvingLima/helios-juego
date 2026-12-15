// Transiciones, números que vuelan, barras que se animan y retratos.
(function () {
  const still = () => document.documentElement.classList.contains('quieto') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  let last = { screen: null, gold: 0, xp: 0, level: 0, kleos: 0 };
  const read = (save) => (save ? { gold: save.hero.gold, xp: save.hero.xp, level: save.hero.level, kleos: save.hero.kleos, seed: save.seed } : {});

  function fly(text, i) {
    const el = document.createElement('div');
    el.className = 'vuela';
    el.textContent = text;
    el.style.animationDelay = `${i * 0.18}s`;
    el.style.opacity = 0;
    el.style.marginTop = `${i * 2.4}rem`;
    el.setAttribute('aria-hidden', 'true');
    document.body.append(el);
    setTimeout(() => el.remove(), 1300 + i * 180);
  }

  window.FX = {
    // Recuerda el ancho de las barras antes de repintar.
    before: (app) => [...app.querySelectorAll('.bar i')].map((b) => b.style.width),
    after(app, bars, screen, save) {
      const now = read(save);
      const same = screen === last.screen;
      if (!still()) {
        if (!same) {
          app.classList.remove('entra');
          void app.offsetWidth;
          app.classList.add('entra');
        } else {
          app.querySelectorAll('.bar i').forEach((b, i) => {
            const to = b.style.width;
            if (!bars?.[i] || bars[i] === to) return;
            b.style.width = bars[i];
            void b.offsetWidth;
            b.style.width = to;
          });
        }
        if (now.seed && now.seed === last.seed && screen !== 'combate') {
          const gains = [['gold', 'dracmas'], ['xp', 'XP'], ['kleos', 'kleos']]
            .filter(([k]) => now[k] > last[k]).map(([k, n]) => `+${now[k] - last[k]} ${n}`);
          if (now.level > last.level) gains.unshift(`Nivel ${now.level}`);
          gains.forEach(fly);
        }
      }
      const box = app.querySelector('.mapbox');
      if (box) {
        const dot = box.querySelector(`g[data-v="${(screen === 'mapa' && UI.ui.picked) || save.currentCityId}"] circle`);
        if (dot) {
          const k = box.querySelector('svg').clientWidth / MAPA.width;
          box.scrollLeft = dot.cx.baseVal.value * k - box.clientWidth / 2;
          box.scrollTop = dot.cy.baseVal.value * k - box.clientHeight / 2;
        }
      }
      if (screen === 'tarjeta' && UI.ui.nace) { UI.ui.nace = false; if (!still()) app.querySelector('.pottery')?.classList.add('nace'); }
      last = { screen, ...now };
    },
  };

  // Retrato en figura negra de cada persona.
  const base = UI.screens.persona;
  if (base) UI.screens.persona = () => {
    const p = DATA.people[UI.ui.person];
    const html = base();
    return p ? html.replace('</h1>', `</h1><div class="pottery portrait-big">${ART.figure(ART.person(p), 130)}</div>`) : html;
  };
})();
