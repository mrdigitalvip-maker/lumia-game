/* LUMIA — Vale das Flores 3D (prova Three.js, aprovada pelo Bruno 17:18).
   Mundo 3D real: câmeras primeira ↔ terceira ↔ livre/foto, personagem
   personalizado (nome/estilo/cores/acessório do save), missão curta com
   XP/prêmio, FPS medido e qualidade adaptativa. Carregado sob demanda;
   a trilogia 2.5D (PixiJS/canvas) segue intacta. Vendor local:
   assets/vendor/three.min.js (Three.js 0.158, MIT). Sem CDN, sem conta.
   Só expandir depois de segurar 60 FPS no aparelho + aprovação dele. */
(function () {
  'use strict';
  var P = window.__lumiaProg || {};
  var overlay, renderer, scene, camera, hero, heroParts = {}, lanterns = [], petals, clock;
  var built = false, running = false, raf = 0;
  var camMode = 'terceira'; // primeira | terceira | livre
  var yaw = Math.PI, pitch = 0.32, dist = 9, keys = {}, joy = { x: 0, y: 0 };
  var pos = null, velY = 0, grounded = true, heading = Math.PI, walkT = 0;
  var lit = 0, done = false, fpsAcc = 0, fpsN = 0, adaptT = 0, quality = 1;
  var state = { ready: false, fps: 0, camera: camMode, mission: 0, quality: 1 };
  window.__lumiaVale3D = state;

  function loadScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script'); s.src = src;
      s.onload = res; s.onerror = rej; document.head.appendChild(s);
    });
  }
  function el(html) { var d = document.createElement('div'); d.innerHTML = html; return d.firstChild; }

  function buildOverlay() {
    overlay = el('<div id="vale3d" style="position:fixed;inset:0;z-index:60;display:none;background:#1a0f14"></div>');
    overlay.innerHTML =
      '<div id="v3-hud" style="position:absolute;inset:0;pointer-events:none;z-index:3;font-family:Georgia,serif;color:#fff">' +
      '<button id="v3-back" aria-label="Voltar" style="pointer-events:auto;position:absolute;top:calc(12px + env(safe-area-inset-top));left:12px;width:46px;height:46px;border-radius:14px;background:rgba(10,6,24,.5);border:1px solid rgba(255,255,255,.3);color:#fff;font-size:20px">←</button>' +
      '<div id="v3-obj" style="position:absolute;top:calc(14px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);max-width:62vw;padding:9px 18px;border-radius:999px;background:rgba(6,3,14,.55);border:1px solid rgba(255,255,255,.22);font-size:15px;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">🌸 Lanternas do Vale · 0/3</div>' +
      '<div id="v3-fps" style="position:absolute;top:calc(64px + env(safe-area-inset-top));right:14px;padding:7px 12px;border-radius:999px;background:rgba(6,3,14,.45);border:1px solid rgba(255,255,255,.18);font-size:12px;letter-spacing:.08em">— FPS</div>' +
      '<button id="v3-cam" style="pointer-events:auto;position:absolute;top:calc(108px + env(safe-area-inset-top));right:14px;padding:11px 16px;border-radius:999px;background:rgba(10,6,24,.55);border:1px solid rgba(255,255,255,.35);color:#fff;font-family:inherit;font-size:14px">📷 Terceira pessoa</button>' +
      '<button id="v3-act" style="pointer-events:auto;position:absolute;right:20px;bottom:calc(28px + env(safe-area-inset-bottom));width:104px;height:104px;border-radius:50%;background:rgba(20,12,36,.55);border:2px solid rgba(255,255,255,.35);color:#fff;font-family:inherit;font-size:15px">Andar →</button>' +
      '<div id="v3-joy" style="pointer-events:auto;position:absolute;left:18px;bottom:calc(20px + env(safe-area-inset-bottom));width:124px;height:124px;border-radius:50%;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.3);touch-action:none"><div id="v3-knob" style="position:absolute;left:50%;top:50%;width:54px;height:54px;border-radius:50%;background:rgba(255,255,255,.3);transform:translate(-50%,-50%)"></div></div>' +
      '<div id="v3-toast" style="position:absolute;left:50%;top:17%;transform:translateX(-50%);padding:10px 22px;border-radius:999px;background:rgba(6,3,14,.65);font-style:italic;font-size:16px;opacity:0;transition:opacity .4s;white-space:nowrap;max-width:92vw;overflow:hidden;text-overflow:ellipsis"></div>' +
      '</div>';
    document.body.appendChild(overlay);
    overlay.querySelector('#v3-back').onclick = close;
    overlay.querySelector('#v3-cam').onclick = cycleCam;
    overlay.querySelector('#v3-act').onclick = interact;
    var joyEl = overlay.querySelector('#v3-joy'), knob = overlay.querySelector('#v3-knob'), joyId = null;
    function joyMove(e) {
      var r = joyEl.getBoundingClientRect();
      var dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
      var dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
      var m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; }
      joy.x = Math.abs(dx) < 0.12 ? 0 : dx; joy.y = Math.abs(dy) < 0.12 ? 0 : dy;
      knob.style.transform = 'translate(calc(-50% + ' + dx * 38 + 'px),calc(-50% + ' + dy * 38 + 'px))';
    }
    joyEl.addEventListener('pointerdown', function (e) { joyId = e.pointerId; joyEl.setPointerCapture(joyId); joyMove(e); });
    joyEl.addEventListener('pointermove', function (e) { if (e.pointerId === joyId) joyMove(e); });
    var joyEnd = function (e) { if (e.pointerId === joyId) { joyId = null; joy.x = joy.y = 0; knob.style.transform = 'translate(-50%,-50%)'; } };
    joyEl.addEventListener('pointerup', joyEnd); joyEl.addEventListener('pointercancel', joyEnd);
    // arrastar gira a câmera; roda do mouse = zoom (terceira/livre)
    var drag = null;
    overlay.addEventListener('pointerdown', function (e) {
      if (e.target.closest('button') || e.target.closest('#v3-joy')) return;
      drag = { x: e.clientX, y: e.clientY };
    });
    overlay.addEventListener('pointermove', function (e) {
      if (!drag) return;
      yaw -= (e.clientX - drag.x) * 0.005;
      pitch = Math.max(-0.15, Math.min(1.15, pitch + (e.clientY - drag.y) * 0.004));
      drag = { x: e.clientX, y: e.clientY };
    });
    addEventListener('pointerup', function () { drag = null; });
    overlay.addEventListener('wheel', function (e) {
      if (camMode !== 'primeira') dist = Math.max(4, Math.min(22, dist + e.deltaY * 0.02));
    }, { passive: true });
  }

  function toast(t) {
    var e = overlay.querySelector('#v3-toast');
    e.textContent = t; e.style.opacity = 1;
    clearTimeout(toast._t); toast._t = setTimeout(function () { e.style.opacity = 0; }, 2600);
  }
  function cycleCam() {
    camMode = camMode === 'terceira' ? 'primeira' : camMode === 'primeira' ? 'livre' : 'terceira';
    state.camera = camMode;
    overlay.querySelector('#v3-cam').textContent =
      '📷 ' + ({ primeira: 'Primeira pessoa', terceira: 'Terceira pessoa', livre: 'Livre / foto' })[camMode];
    if (P.buzz) P.buzz(10);
    toast('📷 ' + ({ primeira: 'Primeira pessoa', terceira: 'Terceira pessoa', livre: 'Câmera livre — arraste e aproxime' })[camMode]);
  }
  function nearLantern() {
    for (var i = 0; i < lanterns.length; i++)
      if (!lanterns[i].lit && pos.distanceTo(lanterns[i].pos) < 4.4) return lanterns[i];
    return null;
  }
  function interact() {
    var l = nearLantern();
    if (!l) { toast(done ? '🌸 Vale aceso — explore' : 'Siga as lanternas apagadas →'); return; }
    l.lit = true; lit++; state.mission = lit;
    l.light.intensity = 26; l.flame.material.emissiveIntensity = 3.2;
    l.flame.material.color.set(0xffe2b0);
    if (P.buzz) P.buzz(24);
    if (P.addXP) P.addXP(40, 3, 'lanterna do Vale');
    overlay.querySelector('#v3-obj').textContent = '🌸 Lanternas do Vale · ' + lit + '/3';
    if (lit >= 3 && !done) {
      done = true;
      if (P.giveItem) P.giveItem('🌸 Flor do Vale 3D');
      if (P.awardFeat) P.awardFeat('vale3d-lanternas', 'Vale das Flores aceso em 3D');
      if (P.addXP) P.addXP(100, 15, 'missão do Vale completa');
      overlay.querySelector('#v3-obj').textContent = '✦ Vale aceso — missão completa! Explore ou volte ←';
      toast('✦ Missão completa — Flor do Vale 3D no inventário');
    } else toast('✦ Lanterna acesa ' + lit + '/3');
  }

  function canvasTexture(draw, size) {
    var c = document.createElement('canvas'); c.width = c.height = size || 512;
    draw(c.getContext('2d'), c.width);
    var t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  function buildScene() {
    var THREE = window.THREE;
    renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
    renderer.setSize(innerWidth, innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none';
    overlay.insertBefore(renderer.domElement, overlay.firstChild);

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x2a1626);
    scene.fog = new THREE.FogExp2(0x3a1e2e, 0.011);
    camera = new THREE.PerspectiveCamera(58, innerWidth / innerHeight, 0.1, 400);
    clock = new THREE.Clock();
    pos = new THREE.Vector3(0, 0, 26);

    // céu em gradiente (pôr do sol do Vale)
    var sky = new THREE.Mesh(new THREE.SphereGeometry(320, 24, 16), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      vertexShader: 'varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      fragmentShader: 'varying vec3 vP; void main(){ float h=normalize(vP).y*0.5+0.5;' +
        ' vec3 c=mix(vec3(0.98,0.55,0.38), vec3(0.24,0.13,0.34), smoothstep(0.42,0.85,h));' +
        ' c=mix(vec3(0.35,0.16,0.22), c, smoothstep(0.0,0.42,h)); gl_FragColor=vec4(c,1.0); }'
    }));
    scene.add(sky);
    var sunBall = new THREE.Mesh(new THREE.SphereGeometry(9, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0xffd9a0, fog: false }));
    sunBall.position.set(-90, 34, -190); scene.add(sunBall);

    scene.add(new THREE.HemisphereLight(0xffd8c0, 0x2c1a2e, 1.05));
    var sun = new THREE.DirectionalLight(0xffbe8a, 2.4);
    sun.position.set(-38, 46, 28); sun.castShadow = true;
    sun.shadow.mapSize.set(512, 512);
    sun.shadow.camera.left = -55; sun.shadow.camera.right = 55;
    sun.shadow.camera.top = 55; sun.shadow.camera.bottom = -55;
    sun.shadow.bias = -0.0006;
    scene.add(sun); state._sun = sun;

    // chão: tapete de flores vermelhas (textura gerada) + caminho de terra
    var groundTex = canvasTexture(function (g, s) {
      g.fillStyle = '#3d1420'; g.fillRect(0, 0, s, s);
      for (var i = 0; i < 5200; i++) {
        g.fillStyle = ['#a81f2e', '#c92a3a', '#e04a52', '#7e1626', '#f0766a'][i % 5];
        g.beginPath(); g.arc(Math.random() * s, Math.random() * s, 1 + Math.random() * 2.6, 0, 6.29); g.fill();
      }
      for (var j = 0; j < 900; j++) {
        g.fillStyle = 'rgba(46,74,44,.8)';
        g.fillRect(Math.random() * s, Math.random() * s, 2, 5 + Math.random() * 6);
      }
    });
    groundTex.repeat.set(26, 26);
    var ground = new THREE.Mesh(new THREE.CircleGeometry(120, 48),
      new THREE.MeshLambertMaterial({ map: groundTex }));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
    var pathTex = canvasTexture(function (g, s) {
      g.fillStyle = '#5a4034'; g.fillRect(0, 0, s, s);
      for (var i = 0; i < 2600; i++) {
        g.fillStyle = ['#6e5040', '#4a3428', '#7d5c48'][i % 3];
        g.beginPath(); g.arc(Math.random() * s, Math.random() * s, 1 + Math.random() * 3, 0, 6.29); g.fill();
      }
    }, 256);
    pathTex.repeat.set(2, 30);
    var path = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 118),
      new THREE.MeshLambertMaterial({ map: pathTex }));
    path.rotation.x = -Math.PI / 2; path.position.y = 0.02; path.receiveShadow = true; scene.add(path);

    // lago com brilho do pôr do sol
    var pond = new THREE.Mesh(new THREE.CircleGeometry(11, 40),
      new THREE.MeshStandardMaterial({ color: 0x3a2a4e, roughness: 0.12, metalness: 0.65 }));
    pond.rotation.x = -Math.PI / 2; pond.position.set(-24, 0.04, -18); scene.add(pond);

    // flores instanciadas (GPU): milhares sem pesar
    var flowerGeo = new THREE.ConeGeometry(0.16, 0.5, 6);
    var flowerMat = new THREE.MeshLambertMaterial({});
    var flowers = new THREE.InstancedMesh(flowerGeo, flowerMat, 900);
    var m4 = new THREE.Matrix4(), col = new THREE.Color(), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (var i = 0; i < 900; i++) {
      var a = Math.random() * Math.PI * 2, r = 4 + Math.pow(Math.random(), 0.6) * 92;
      var x = Math.cos(a) * r, z = Math.sin(a) * r - 8;
      if (Math.abs(x) < 3.2) x += x < 0 ? -4 : 4;
      e.set((Math.random() - 0.5) * 0.35, Math.random() * 3, (Math.random() - 0.5) * 0.35);
      q.setFromEuler(e);
      var sc = 0.7 + Math.random() * 1.5;
      m4.compose(new THREE.Vector3(x, 0.22 * sc, z), q, new THREE.Vector3(sc, sc, sc));
      flowers.setMatrixAt(i, m4);
      flowers.setColorAt(i, col.set(['#c92a3a', '#e04a52', '#f0766a', '#a81f2e', '#ff9a8a'][i % 5]));
    }
    scene.add(flowers);

    // árvores de outono (tronco com textura real Poly Haven se carregada)
    var barkMat = new THREE.MeshLambertMaterial({ color: 0x4a3428 });
    if (window.LUMIA_TEXTURES && window.LUMIA_TEXTURES['bark-brown']) {
      var barkTex = new THREE.TextureLoader().load(window.LUMIA_TEXTURES['bark-brown']);
      barkTex.wrapS = barkTex.wrapT = THREE.RepeatWrapping; barkTex.colorSpace = THREE.SRGBColorSpace;
      barkMat.map = barkTex; barkMat.bumpMap = barkTex; barkMat.bumpScale = 0.6; barkMat.color.set(0xffffff);
    }
    var leafMats = [0xb83a26, 0xd3542e, 0xe87a3a, 0x9e2c34].map(function (c) {
      return new THREE.MeshLambertMaterial({ color: c });
    });
    function tree(x, z, s) {
      var g = new THREE.Group();
      var trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * s, 0.42 * s, 3.4 * s, 7), barkMat);
      trunk.position.y = 1.7 * s; trunk.castShadow = true; g.add(trunk);
      for (var j = 0; j < 3; j++) {
        var blob = new THREE.Mesh(new THREE.IcosahedronGeometry((1.5 - j * 0.22) * s, 1), leafMats[j % 4]);
        blob.position.set((Math.random() - 0.5) * 1.6 * s, (3.6 + j * 0.85) * s, (Math.random() - 0.5) * 1.6 * s);
        g.add(blob);
      }
      g.position.set(x, 0, z); g.rotation.y = Math.random() * 6.28;
      scene.add(g); return g;
    }
    var rnd = (function (seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; })(12345);
    for (var t = 0; t < 30; t++) {
      var ta = rnd() * Math.PI * 2, tr = 16 + rnd() * 78;
      var tx = Math.cos(ta) * tr, tz = Math.sin(ta) * tr - 10;
      if (Math.abs(tx) < 7 && tz > -60 && tz < 34) tx += tx < 0 ? -10 : 10;
      tree(tx, tz, 0.85 + rnd() * 1.1);
    }
    tree(-7.5, 14, 1.5); tree(8, 2, 1.35); tree(-9, -26, 1.6); tree(10, -40, 1.45);

    // montanhas + torii ao fundo
    for (var mn = 0; mn < 7; mn++) {
      var mount = new THREE.Mesh(new THREE.ConeGeometry(34 + rnd() * 26, 30 + rnd() * 26, 6),
        new THREE.MeshLambertMaterial({ color: 0x4a2c44 }));
      var ma = (mn / 7) * Math.PI * 2 + 0.4;
      mount.position.set(Math.cos(ma) * 150, 6, Math.sin(ma) * 150 - 20);
      scene.add(mount);
    }
    var toriiMat = new THREE.MeshLambertMaterial({ color: 0x8a2c22 });
    function beam(w, h, d, x, y, z) {
      var b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), toriiMat);
      b.position.set(x, y, z); b.castShadow = true; scene.add(b); return b;
    }
    beam(0.55, 7.5, 0.55, -3.4, 3.75, -52); beam(0.55, 7.5, 0.55, 3.4, 3.75, -52);
    beam(10.5, 0.7, 0.8, 0, 7.6, -52); beam(8.6, 0.55, 0.65, 0, 6.1, -52);

    // lanternas da missão
    function lantern(x, z) {
      var g = new THREE.Group();
      var post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 1.9, 8), barkMat);
      post.position.y = 0.95; post.castShadow = true; g.add(post);
      var box = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.72, 0.62),
        new THREE.MeshLambertMaterial({ color: 0x2c2114 }));
      box.position.y = 2.15; box.castShadow = true; g.add(box);
      var flame = new THREE.Mesh(new THREE.SphereGeometry(0.21, 16, 16),
        new THREE.MeshStandardMaterial({ color: 0x554433, emissive: 0xffb35c, emissiveIntensity: 0.25 }));
      flame.position.y = 2.15; g.add(flame);
      var roof = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.4, 4), toriiMat);
      roof.position.y = 2.72; roof.rotation.y = Math.PI / 4; g.add(roof);
      var light = new THREE.PointLight(0xffb35c, 2.2, 17, 1.8);
      light.position.y = 2.2; g.add(light);
      g.position.set(x, 0, z); scene.add(g);
      var item = { pos: new THREE.Vector3(x, 0, z), lit: false, flame: flame, light: light };
      lanterns.push(item); return item;
    }
    lantern(2.4, 12); lantern(-2.6, -14); lantern(2.5, -38);

    // pétalas no vento (Points, GPU)
    var pGeo = new THREE.BufferGeometry(), pCount = 260, pArr = new Float32Array(pCount * 3);
    for (var pi = 0; pi < pCount; pi++) {
      pArr[pi * 3] = (Math.random() - 0.5) * 110;
      pArr[pi * 3 + 1] = Math.random() * 16;
      pArr[pi * 3 + 2] = (Math.random() - 0.5) * 110 - 8;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pArr, 3));
    petals = new THREE.Points(pGeo, new THREE.PointsMaterial({
      color: 0xf2a0a8, size: 0.22, transparent: true, opacity: 0.85, depthWrite: false }));
    scene.add(petals);

    buildHero();
    buildNpc();
    built = true; state.ready = true;
  }

  function figureColors() {
    var c = P.custom || {};
    return {
      cloth: c.cloth || '#2c2118', cape: c.cape || '#1c130c',
      hair: c.hair || '#14100c', trim: c.trim || '#ffb37a',
      skin: '#e0b088', acc: c.acc || 'brilho', name: c.name || 'Viajante'
    };
  }
  function buildHero() {
    var THREE = window.THREE, C = figureColors();
    hero = new THREE.Group();
    var mat = function (color) { return new THREE.MeshLambertMaterial({ color: new THREE.Color(color) }); };
    var body = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.46, 1.05, 12), mat(C.cloth));
    body.position.y = 1.02; body.castShadow = true; hero.add(body);
    var belt = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.40, 0.14, 12), mat(C.trim, 0.6));
    belt.position.y = 0.86; hero.add(belt);
    var head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 20, 20), mat(C.skin, 0.65));
    head.position.y = 1.86; head.castShadow = true; hero.add(head);
    var hair = new THREE.Mesh(new THREE.SphereGeometry(0.295, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.58), mat(C.hair, 0.95));
    hair.position.set(0, 1.90, -0.03); hero.add(hair);
    var hairTail = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.85, 8), mat(C.hair, 0.95));
    hairTail.position.set(0, 1.45, -0.30); hairTail.rotation.x = 0.35; hero.add(hairTail);
    // capa com tecido (plano segmentado, ondula no vento/corrida)
    var capeGeo = new THREE.PlaneGeometry(0.62, 1.18, 6, 8);
    var cape = new THREE.Mesh(capeGeo, new THREE.MeshLambertMaterial({ color: new THREE.Color(C.cape), side: THREE.DoubleSide }));
    cape.position.set(0, 1.12, -0.34); cape.castShadow = true; hero.add(cape);
    heroParts.cape = cape; heroParts.capeBase = capeGeo.attributes.position.array.slice();
    var capeTrim = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.07, 0.03), mat(C.trim, 0.6));
    capeTrim.position.set(0, 0.56, -0.52); hero.add(capeTrim);
    function limb(x, y, len, r, color) {
      var pivot = new THREE.Group(); pivot.position.set(x, y, 0);
      var mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.8, len, 8), mat(color));
      mesh.position.y = -len / 2; mesh.castShadow = true; pivot.add(mesh);
      hero.add(pivot); return pivot;
    }
    heroParts.armL = limb(-0.42, 1.42, 0.72, 0.10, C.cloth);
    heroParts.armR = limb(0.42, 1.42, 0.72, 0.10, C.cloth);
    heroParts.legL = limb(-0.18, 0.58, 0.58, 0.12, C.cape);
    heroParts.legR = limb(0.18, 0.58, 0.58, 0.12, C.cape);
    // lanterna na mão (luz real acompanha)
    var lamp = new THREE.Group();
    var lampCore = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14),
      new THREE.MeshStandardMaterial({ color: 0xffe2b0, emissive: 0xffb35c, emissiveIntensity: 2.6 }));
    lamp.add(lampCore);
    var lampLight = new THREE.PointLight(0xffc27a, 14, 15, 1.8); lamp.add(lampLight);
    lamp.position.set(0, -0.78, 0.12); heroParts.armR.add(lamp);
    if (C.acc === 'flor') {
      var flor = new THREE.Mesh(new THREE.IcosahedronGeometry(0.11, 0),
        new THREE.MeshLambertMaterial({ color: 0xf2b8d8 }));
      flor.position.set(-0.24, 2.06, 0.08); hero.add(flor);
    } else if (C.acc === 'mochila') {
      var pack = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.62, 0.3), mat('#4a3520'));
      pack.position.set(0, 1.15, -0.42); pack.castShadow = true; hero.add(pack);
    } else if (C.acc === 'lenco') {
      var scarf = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.09, 8, 18), mat(C.trim, 0.9));
      scarf.position.y = 1.62; scarf.rotation.x = Math.PI / 2.25; hero.add(scarf);
    }
    hero.position.copy(pos); hero.rotation.y = heading;
    scene.add(hero);
  }
  function buildNpc() {
    var THREE = window.THREE;
    var g = new THREE.Group();
    var mat = function (c) { return new THREE.MeshLambertMaterial({ color: c }); };
    var dress = new THREE.Mesh(new THREE.ConeGeometry(0.52, 1.35, 12), mat(0x8a3524));
    dress.position.y = 0.68; dress.castShadow = true; g.add(dress);
    var head = new THREE.Mesh(new THREE.SphereGeometry(0.25, 18, 18), mat(0xf0c8a4));
    head.position.y = 1.72; g.add(head);
    var hair = new THREE.Mesh(new THREE.SphereGeometry(0.27, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.6), mat(0x241414));
    hair.position.set(0, 1.76, -0.03); g.add(hair);
    var arm = new THREE.Group(); arm.position.set(0.34, 1.32, 0);
    var armMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.62, 8), mat(0x8a3524));
    armMesh.position.y = 0.31; arm.add(armMesh); g.add(arm);
    g.position.set(2.6, 0, 20); g.rotation.y = -0.5;
    scene.add(g); heroParts.npcArm = arm;
  }

  function onKey(down) {
    return function (e) {
      if (!running) return;
      keys[e.code] = down;
      if (down && e.code === 'KeyC') cycleCam();
      if (down && (e.code === 'KeyE' || e.code === 'Enter')) interact();
      if (down && e.code === 'Escape') close();
      if (down && e.code === 'Space') { e.preventDefault(); jump(); }
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    };
  }
  function jump() { if (grounded) { velY = 6.4; grounded = false; if (P.buzz) P.buzz(8); } }
  addEventListener('keydown', onKey(true));
  addEventListener('keyup', onKey(false));
  addEventListener('resize', function () {
    if (!renderer) return;
    camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });

  function loop() {
    if (!running) return;
    raf = requestAnimationFrame(loop);
    var rawDt = clock.getDelta(); var dt = Math.min(0.05, rawDt), t = clock.elapsedTime;
    // movimento relativo à câmera (WASD/setas/joystick), correr com Shift
    var ix = joy.x, iz = joy.y;
    if (keys.KeyA || keys.ArrowLeft) ix -= 1;
    if (keys.KeyD || keys.ArrowRight) ix += 1;
    if (keys.KeyW || keys.ArrowUp) iz -= 1;
    if (keys.KeyS || keys.ArrowDown) iz += 1;
    var mag = Math.min(1, Math.hypot(ix, iz));
    var run = keys.ShiftLeft || keys.ShiftRight || mag > 0.92;
    var speed = run ? 10.5 : 5.6;
    if (mag > 0.08 && camMode !== 'livre') {
      var ang = Math.atan2(ix, -iz) + yaw;
      pos.x += Math.sin(ang) * speed * mag * dt;
      pos.z += Math.cos(ang) * speed * mag * dt;
      var targetHeading = ang;
      var dh = targetHeading - heading;
      while (dh > Math.PI) dh -= Math.PI * 2;
      while (dh < -Math.PI) dh += Math.PI * 2;
      heading += dh * Math.min(1, dt * 12);
      walkT += dt * (run ? 11 : 8);
    }
    var rr = Math.hypot(pos.x, pos.z + 8);
    if (rr > 104) { pos.x *= 104 / rr; pos.z = (pos.z + 8) * 104 / rr - 8; }
    if (!grounded) {
      velY -= 17 * dt; pos.y += velY * dt;
      if (pos.y <= 0) { pos.y = 0; velY = 0; grounded = true; }
    }
    hero.position.copy(pos);
    hero.rotation.y = heading;
    var moving = mag > 0.08 && camMode !== 'livre';
    var swing = moving ? Math.sin(walkT) * 0.75 : Math.sin(t * 1.7) * 0.05;
    heroParts.armL.rotation.x = swing; heroParts.armR.rotation.x = -swing * 0.8;
    heroParts.legL.rotation.x = -swing; heroParts.legR.rotation.x = swing;
    hero.position.y = pos.y + (moving ? Math.abs(Math.sin(walkT)) * 0.09 : Math.sin(t * 1.7) * 0.02);
    hero.visible = camMode !== 'primeira';
    // tecido da capa no vento + corrida
    var cp = heroParts.cape.geometry.attributes.position, base = heroParts.capeBase;
    for (var i = 0; i < cp.count; i++) {
      var bx = base[i * 3], by = base[i * 3 + 1];
      var f = (0.59 - by) / 1.18;
      cp.setZ(i, -f * f * (0.34 + (run && moving ? 0.5 : 0)) + Math.sin(t * 5 + bx * 6 + f * 4) * 0.07 * f);
      cp.setX(i, bx + Math.sin(t * 2.2) * 0.05 * f);
    }
    cp.needsUpdate = true;
    if (heroParts.npcArm) heroParts.npcArm.rotation.z = -2.4 + Math.sin(t * 3.4) * 0.45;
    // pétalas caindo
    var pp = petals.geometry.attributes.position;
    for (var j = 0; j < pp.count; j++) {
      var y = pp.getY(j) - dt * (0.7 + (j % 5) * 0.16);
      if (y < 0) y = 15;
      pp.setY(j, y);
      pp.setX(j, pp.getX(j) + Math.sin(t * 1.6 + j) * dt * 0.9 + dt * 0.55);
      if (pp.getX(j) > 58) pp.setX(j, -58);
    }
    pp.needsUpdate = true;
    lanterns.forEach(function (l, k) {
      if (l.lit) l.light.intensity = 24 + Math.sin(t * 7 + k * 2) * 3.5;
      else l.flame.material.emissiveIntensity = 0.22 + Math.sin(t * 3 + k * 2.1) * 0.12;
    });
    var act = overlay.querySelector('#v3-act');
    var near = nearLantern();
    act.textContent = near ? '✦ Acender' : (done ? 'Explorar' : 'Andar →');
    act.style.background = near ? 'radial-gradient(circle,#ffe9bf,#f59e4c)' : 'rgba(20,12,36,.55)';
    act.style.color = near ? '#2a1400' : '#fff';

    // câmeras suaves
    var eye = new window.THREE.Vector3(pos.x, pos.y + 1.82, pos.z);
    var desired;
    if (camMode === 'primeira') {
      desired = eye.clone();
      camera.position.lerp(desired, Math.min(1, dt * 22));
      camera.lookAt(eye.x + Math.sin(yaw) * Math.cos(pitch),
                    eye.y - Math.sin(pitch) + 0.12,
                    eye.z + Math.cos(yaw) * Math.cos(pitch));
    } else {
      var focus = new window.THREE.Vector3(pos.x, pos.y + 1.45, pos.z);
      desired = new window.THREE.Vector3(
        focus.x - Math.sin(yaw) * Math.cos(pitch) * dist,
        focus.y + Math.sin(pitch) * dist + 0.6,
        focus.z - Math.cos(yaw) * Math.cos(pitch) * dist);
      camera.position.lerp(desired, Math.min(1, dt * (camMode === 'livre' ? 7 : 9)));
      camera.lookAt(focus);
    }
    renderer.render(scene, camera);

    // FPS medido + qualidade adaptativa (pixelRatio/sombras)
    fpsAcc += 1 / Math.max(0.001, rawDt); fpsN++; adaptT += rawDt;
    if (adaptT > 1.6 && fpsN) {
      state.fps = Math.round(fpsAcc / fpsN); fpsAcc = 0; fpsN = 0; adaptT = 0;
      overlay.querySelector('#v3-fps').textContent = state.fps + ' FPS · ' + camMode;
      state.info = { calls: renderer.info.render.calls, tris: renderer.info.render.triangles };
      if (state.fps < 45 && quality > 0.4) {
        quality = Math.max(0.4, quality - 0.3); state.quality = quality;
        renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5) * quality + 0.25);
        if (quality <= 0.7 && state._sun) state._sun.castShadow = false;
      } else if (state.fps > 58 && quality < 1) {
        quality = Math.min(1, quality + 0.3); state.quality = quality;
        renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
        if (state._sun) state._sun.castShadow = true;
      }
    }
  }

  function open() {
    if (!overlay) buildOverlay();
    overlay.style.display = 'block';
    var start = function () {
      if (!built) buildScene();
      running = true; clock.getDelta();
      cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
      var C = figureColors();
      toast('🌸 Vale das Flores 3D — ' + C.name + ', acenda as lanternas');
    };
    if (window.THREE) start();
    else {
      toast('acendendo o Vale 3D…');
      loadScript('assets/textures.js').catch(function () {})
        .then(function () { return loadScript('assets/vendor/three.min.js'); })
        .then(start)
        .catch(function () { toast('Não consegui abrir o 3D aqui — o jogo 2.5D segue normal'); });
    }
  }
  function close() {
    running = false; cancelAnimationFrame(raf);
    if (overlay) overlay.style.display = 'none';
  }
  window.LUMIA_VALE3D = { open: open, close: close };
})();
