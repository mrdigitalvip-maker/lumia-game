/* LUMIA — camada PixiJS (GPU) de atmosfera viva.
   Migração por camadas: o jogo canvas atual continua dono de gameplay,
   personagem e HUD. O PixiJS entra por cima (sem capturar toque) com
   partículas aditivas, névoa suave, pétalas/cinzas e brilho do herói e
   do objetivo, reagindo ao estado real do jogo (window.__lumia).
   Se WebGL/Pixi falhar, a camada some e o jogo segue igual (fallback).
   Desligar p/ teste A/B: ?pixi=0  ·  Vendor local: assets/vendor/pixi.min.js
   (PixiJS 7.4.2, MIT — ver assets/vendor/PIXI-LICENSE.txt). Sem CDN. */
(function () {
  'use strict';
  var qs = new URLSearchParams(location.search);
  if (qs.get('pixi') === '0') { window.__lumiaPixi = { ready: false, off: true }; return; }
  try { if (localStorage.getItem('lumia-pixi') === 'off') { window.__lumiaPixi = { ready: false, off: true }; return; } } catch (e) {}
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  var PALETTES = {
    home:     { dots: [0xe2c6ff, 0xffd9a0, 0xffffff], petals: 0xc9a6ff, glow: 0xffd9a0, fog: 0xcfc4ff },
    catedral: { dots: [0xffe6be, 0xd8d8e0, 0xffffff], petals: 0x9a9aa4, glow: 0xffd9a0, fog: 0xdfe6f2 },
    sangue:   { dots: [0xffa08c, 0xffd0b8, 0xffffff], petals: 0xb84a3c, glow: 0xff9a8a, fog: 0xbfe0d8 },
    lua:      { dots: [0xe2c6ff, 0xfff2c8, 0xffffff], petals: 0xb98fe8, glow: 0xe2c6ff, fog: 0xd8c8ff },
    aberto:   { dots: [0xffc8a0, 0xffe2b8, 0xffffff], petals: 0xe86a4a, glow: 0xffb37a, fog: 0xffd8c0 }
  };

  function softTexture(PIXI, size, inner) {
    var c = document.createElement('canvas'); c.width = c.height = size;
    var g = c.getContext('2d');
    var grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255,255,255,' + inner + ')');
    grad.addColorStop(0.4, 'rgba(255,255,255,' + (inner * 0.45) + ')');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad; g.fillRect(0, 0, size, size);
    return PIXI.Texture.from(c);
  }
  function petalTexture(PIXI) {
    var c = document.createElement('canvas'); c.width = 32; c.height = 20;
    var g = c.getContext('2d');
    g.fillStyle = 'rgba(255,255,255,.92)';
    g.beginPath(); g.moveTo(2, 10);
    g.quadraticCurveTo(12, -3, 30, 8); g.quadraticCurveTo(16, 20, 2, 10); g.fill();
    return PIXI.Texture.from(c);
  }

  function init() {
    var PIXI = window.PIXI;
    if (!PIXI) throw new Error('pixi ausente');
    var app = new PIXI.Application({
      resizeTo: window, backgroundAlpha: 0, antialias: false,
      resolution: innerWidth > 1000 ? 0.45 : 0.55, autoDensity: true,
      powerPreference: 'high-performance'
    });
    var view = app.view;
    view.id = 'pixi-layer'; view.setAttribute('aria-hidden', 'true');
    view.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:2;pointer-events:none';
    document.body.appendChild(view);

    var dotTex = softTexture(PIXI, 64, 1);
    var fogTex = softTexture(PIXI, 128, 0.55);
    var petTex = petalTexture(PIXI);

    var fogLayer = new PIXI.Container();
    var glowLayer = new PIXI.Container();
    var petalLayer = new PIXI.Container();
    var dotLayer = new PIXI.Container();
    app.stage.addChild(fogLayer, glowLayer, petalLayer, dotLayer);

    var rnd = function (a, b) { return a + Math.random() * (b - a); };
    var fogs = [], dots = [], petals = [];
    var i, s;
    for (i = 0; i < 3; i++) {
      s = new PIXI.Sprite(fogTex); s.anchor.set(0.5);
      s.blendMode = PIXI.BLEND_MODES.SCREEN;
      s.userData = { fx: Math.random(), fy: rnd(0.45, 0.95), sp: rnd(4, 13), ph: rnd(0, 6.28), sc: rnd(1.8, 3.4) };
      fogLayer.addChild(s); fogs.push(s);
    }
    var heroGlow = new PIXI.Sprite(dotTex); heroGlow.anchor.set(0.5);
    heroGlow.blendMode = PIXI.BLEND_MODES.ADD; heroGlow.alpha = 0;
    var objGlow = new PIXI.Sprite(dotTex); objGlow.anchor.set(0.5);
    objGlow.blendMode = PIXI.BLEND_MODES.ADD; objGlow.alpha = 0;
    glowLayer.addChild(heroGlow, objGlow);

    var NDOT = reduced ? 40 : (innerWidth > 1000 ? 70 : 100), NPET = reduced ? 6 : 20;
    for (i = 0; i < NDOT; i++) {
      s = new PIXI.Sprite(dotTex); s.anchor.set(0.5);
      s.blendMode = PIXI.BLEND_MODES.ADD;
      s.userData = { fx: Math.random(), fy: Math.random(), r: rnd(0.05, 0.30), ph: rnd(0, 6.28),
                     vx: rnd(-7, 7), vy: rnd(-13, -3), depth: rnd(0.25, 1) };
      dotLayer.addChild(s); dots.push(s);
    }
    for (i = 0; i < NPET; i++) {
      s = new PIXI.Sprite(petTex); s.anchor.set(0.5);
      s.userData = { fx: Math.random(), fy: Math.random(), sc: rnd(0.35, 0.95), ph: rnd(0, 6.28),
                     fall: rnd(14, 38), spin: rnd(-1.6, 1.6), depth: rnd(0.4, 1) };
      petalLayer.addChild(s); petals.push(s);
    }

    var state = { ready: true, version: PIXI.VERSION, fps: 0, particles: NDOT + NPET, quality: 1 };
    window.__lumiaPixi = state;

    var lastCam = 0, curKey = '', fpsAcc = 0, fpsN = 0, adaptT = 0;
    function applyPalette(key) {
      var p = PALETTES[key] || PALETTES.home;
      dots.forEach(function (d, j) { d.tint = p.dots[j % p.dots.length]; });
      petals.forEach(function (d) { d.tint = p.petals; });
      fogs.forEach(function (d) { d.tint = p.fog; });
      heroGlow.tint = p.glow; objGlow.tint = p.glow;
    }
    applyPalette('home');

    app.ticker.maxFPS = 120; // 60 estáveis; até 120 onde a tela suportar
    app.ticker.add(function () {
      var rawDt = app.ticker.deltaMS / 1000;
      var dt = Math.min(0.05, rawDt);
      var t = performance.now() / 1000;
      var W = app.screen.width, H = app.screen.height;
      var L = window.__lumia || {};
      var inGame = !!document.querySelector('#game.on');
      var key = inGame && L.world ? L.world : 'home';
      if (key !== curKey) { curKey = key; applyPalette(key); }
      var wind = inGame ? (L.wind || 0) : Math.sin(t * 0.2) * 0.5;
      var cam = inGame ? (L.camX || 0) : 0;
      var camDelta = cam - lastCam; lastCam = cam;

      // FPS real da camada + qualidade adaptativa (nunca travar o jogo)
      fpsAcc += 1 / Math.max(0.001, rawDt); fpsN++; adaptT += rawDt;
      if (adaptT > 1.6 && fpsN) {
        state.fps = Math.round(fpsAcc / fpsN); fpsAcc = 0; fpsN = 0; adaptT = 0;
        if (state.fps < 55 && state.quality > 0.35) { state.quality = Math.max(0.35, state.quality - 0.25); if (state.quality <= 0.5 && app.renderer.resolution > 0.6) { app.renderer.resolution = 0.6; app.renderer.resize(innerWidth, innerHeight); } }
        else if (state.fps > 59 && state.quality < 1) state.quality = Math.min(1, state.quality + 0.25);
        var showDots = Math.floor(dots.length * state.quality);
        var showPet = Math.floor(petals.length * state.quality);
        dots.forEach(function (d, j) { d.visible = j < showDots; });
        petals.forEach(function (d, j) { d.visible = j < showPet; });
        state.particles = showDots + showPet;
      }

      fogs.forEach(function (f) {
        var u = f.userData;
        u.fx += (u.sp + wind * 9) * dt / Math.max(1, W);
        if (u.fx > 1.35) u.fx = -0.35;
        f.x = u.fx * W; f.y = u.fy * H + Math.sin(t * 0.16 + u.ph) * 16;
        f.scale.set(u.sc * (W / 900 + 0.55), u.sc * 0.34 * (W / 900 + 0.55));
        f.alpha = 0.055 + Math.sin(t * 0.22 + u.ph) * 0.02;
      });
      dots.forEach(function (d) {
        if (!d.visible) return;
        var u = d.userData;
        u.fx += (u.vx + wind * 26 * u.depth) * dt / Math.max(1, W);
        u.fy += u.vy * dt / Math.max(1, H);
        if (u.fy < -0.04) { u.fy = 1.04; u.fx = Math.random(); }
        if (u.fx > 1.05) u.fx = -0.05; if (u.fx < -0.05) u.fx = 1.05;
        d.x = u.fx * W - (camDelta * u.depth % 2);
        d.y = u.fy * H + Math.sin(t * 1.4 + u.ph) * 9;
        var tw = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.3 + u.ph));
        d.scale.set(u.r * tw + 0.03);
        d.alpha = 0.16 + 0.5 * tw * u.depth;
      });
      petals.forEach(function (d) {
        if (!d.visible) return;
        var u = d.userData;
        u.fy += u.fall * dt / Math.max(1, H);
        u.fx += (wind * 30 * u.depth + Math.sin(t * 1.8 + u.ph) * 17) * dt / Math.max(1, W);
        if (u.fy > 1.06) { u.fy = -0.06; u.fx = Math.random(); }
        if (u.fx > 1.08) u.fx = -0.08; if (u.fx < -0.08) u.fx = 1.08;
        d.x = u.fx * W; d.y = u.fy * H;
        d.rotation += u.spin * dt;
        d.scale.set(u.sc, u.sc * (0.55 + 0.45 * Math.abs(Math.sin(t * 2.6 + u.ph))));
        d.alpha = 0.34 + 0.3 * u.depth;
      });

      // brilho GPU no herói e no objetivo (posições reais do jogo)
      var targetHero = 0, targetObj = 0;
      if (inGame && !L.paused && typeof L.heroScreenX === 'number') {
        heroGlow.x = L.heroScreenX; heroGlow.y = L.heroScreenY;
        var hs = 3.4 + Math.sin(t * 5.2) * 0.28;
        heroGlow.scale.set(hs); targetHero = 0.30;
        if (typeof L.objectiveScreenX === 'number' &&
            L.objectiveScreenX > -60 && L.objectiveScreenX < W + 60) {
          objGlow.x = L.objectiveScreenX; objGlow.y = L.objectiveScreenY;
          objGlow.scale.set(4.6 + Math.sin(t * 3.4) * 0.7); targetObj = 0.34;
        }
      }
      heroGlow.alpha += (targetHero - heroGlow.alpha) * Math.min(1, dt * 6);
      objGlow.alpha += (targetObj - objGlow.alpha) * Math.min(1, dt * 6);
    });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) app.ticker.stop(); else app.ticker.start();
    });
    // Vale 3D aberto: pausa a camada 2D (GPU livre p/ o Three.js)
    setInterval(function () {
      var v = document.getElementById('vale3d');
      var valeOpen = v && v.style.display !== 'none';
      if (valeOpen && app.ticker.started) app.ticker.stop();
      else if (!valeOpen && !document.hidden && !app.ticker.started) app.ticker.start();
    }, 400);
  }

  function boot() {
    var s = document.createElement('script');
    s.src = 'assets/vendor/pixi.min.js'; s.async = true;
    s.onload = function () {
      try { init(); }
      catch (e) { window.__lumiaPixi = { ready: false, error: String(e && e.message || e) }; }
    };
    s.onerror = function () { window.__lumiaPixi = { ready: false, error: 'vendor não carregou' }; };
    document.head.appendChild(s);
  }
  // depois do primeiro paint: home abre igual, atmosfera entra em seguida
  if ('requestIdleCallback' in window) requestIdleCallback(boot, { timeout: 1600 });
  else setTimeout(boot, 350);
})();
