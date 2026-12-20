/* LUMIA — Vale das Flores Vermelhas 3D (Three.js, vendor local, lazy-load).
   Direção de arte das referências do Bruno: mar de flores vermelhas, ronin de
   chapéu, sol gigante, névoa quente, torii e lanternas de pedra.
   Gameplay SEMPRE deitado (modo jogo): aparelho em pé gira o palco 90°.
   Câmeras primeira ↔ terceira ↔ livre/foto, missão das lanternas com
   XP/prêmio, FPS medido e qualidade adaptativa. Trilogia 2.5D intacta. */
(function () {
  'use strict';
  var P = window.__lumiaProg || {};
  var overlay, renderer, scene, camera, hero, heroParts = {}, npc, npcParts = {};
  var lanterns = [], petals, birds = [], clock, sunLight, windUniform = { value: 0 };
  var built = false, running = false, raf = 0;
  var camMode = 'terceira';
  var yaw = Math.PI, pitch = 0.16, dist = 8.4, keys = {}, joy = { x: 0, y: 0 };
  var pos = null, velY = 0, grounded = true, heading = Math.PI, walkT = 0, speedSm = 0;
  var lit = 0, done = false, fpsAcc = 0, fpsN = 0, adaptT = 0, quality = 1;
  var camPos = null, lookSm = null;
  var state = { ready: false, fps: 0, camera: camMode, mission: 0, quality: 1 };
  window.__lumiaVale3D = state;

  function rotated() { return innerHeight > innerWidth; }
  function stageSize() { return rotated() ? { w: innerHeight, h: innerWidth } : { w: innerWidth, h: innerHeight }; }
  function loadScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script'); s.src = src;
      s.onload = res; s.onerror = rej; document.head.appendChild(s);
    });
  }
  function el(html) { var d = document.createElement('div'); d.innerHTML = html; return d.firstChild; }
  function rnd(seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }

  function buildOverlay() {
    overlay = el('<div id="vale3d" style="position:fixed;left:0;top:0;width:100%;height:100%;z-index:60;display:none;background:#1a0f14"></div>');
    overlay.innerHTML =
      '<div style="position:absolute;inset:0;pointer-events:none;z-index:2;background:radial-gradient(ellipse at 50% 42%,transparent 55%,rgba(20,4,10,.42) 100%)"></div>' +
      '<div id="v3-hud" style="position:absolute;inset:0;pointer-events:none;z-index:3;font-family:Georgia,serif;color:#fff">' +
      '<button id="v3-back" aria-label="Voltar" style="pointer-events:auto;position:absolute;top:12px;left:12px;width:46px;height:46px;border-radius:14px;background:rgba(10,6,24,.5);border:1px solid rgba(255,255,255,.3);color:#fff;font-size:20px">←</button>' +
      '<div id="v3-obj" style="position:absolute;top:14px;left:50%;transform:translateX(-50%);max-width:58%;padding:9px 18px;border-radius:999px;background:rgba(6,3,14,.55);border:1px solid rgba(255,255,255,.22);font-size:15px;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">🌸 Lanternas do Vale · 0/3</div>' +
      '<div id="v3-fps" style="position:absolute;top:14px;right:14px;padding:7px 12px;border-radius:999px;background:rgba(6,3,14,.45);border:1px solid rgba(255,255,255,.18);font-size:12px;letter-spacing:.08em">— FPS</div>' +
      '<button id="v3-cam" style="pointer-events:auto;position:absolute;top:56px;right:14px;padding:10px 15px;border-radius:999px;background:rgba(10,6,24,.55);border:1px solid rgba(255,255,255,.35);color:#fff;font-family:inherit;font-size:14px">📷 Terceira pessoa</button>' +
      '<button id="v3-act" style="pointer-events:auto;position:absolute;right:20px;bottom:20px;width:92px;height:92px;border-radius:50%;background:rgba(20,12,36,.55);border:2px solid rgba(255,255,255,.35);color:#fff;font-family:inherit;font-size:15px">Andar →</button>' +
      '<div id="v3-joy" style="pointer-events:auto;position:absolute;left:18px;bottom:16px;width:112px;height:112px;border-radius:50%;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.3);touch-action:none"><div id="v3-knob" style="position:absolute;left:50%;top:50%;width:52px;height:52px;border-radius:50%;background:rgba(255,255,255,.3);transform:translate(-50%,-50%)"></div></div>' +
      '<div id="v3-toast" style="position:absolute;left:50%;top:16%;transform:translateX(-50%);padding:10px 22px;border-radius:999px;background:rgba(6,3,14,.65);font-style:italic;font-size:16px;opacity:0;transition:opacity .4s;white-space:nowrap;max-width:88%;overflow:hidden;text-overflow:ellipsis"></div>' +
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
      if (rotated()) { var t = dx; dx = dy; dy = -t; }
      var m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; }
      joy.x = Math.abs(dx) < 0.12 ? 0 : dx; joy.y = Math.abs(dy) < 0.12 ? 0 : dy;
      knob.style.transform = 'translate(calc(-50% + ' + dx * 34 + 'px),calc(-50% + ' + dy * 34 + 'px))';
    }
    joyEl.addEventListener('pointerdown', function (e) { joyId = e.pointerId; joyEl.setPointerCapture(joyId); joyMove(e); });
    joyEl.addEventListener('pointermove', function (e) { if (e.pointerId === joyId) joyMove(e); });
    var joyEnd = function (e) { if (e.pointerId === joyId) { joyId = null; joy.x = joy.y = 0; knob.style.transform = 'translate(-50%,-50%)'; } };
    joyEl.addEventListener('pointerup', joyEnd); joyEl.addEventListener('pointercancel', joyEnd);
    var drag = null;
    overlay.addEventListener('pointerdown', function (e) {
      if (e.target.closest('button') || e.target.closest('#v3-joy')) return;
      drag = { x: e.clientX, y: e.clientY };
    });
    overlay.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (rotated()) { var t = dx; dx = dy; dy = -t; }
      yaw -= dx * 0.005;
      pitch = Math.max(-0.12, Math.min(1.05, pitch + dy * 0.004));
      drag = { x: e.clientX, y: e.clientY };
    });
    addEventListener('pointerup', function () { drag = null; });
    overlay.addEventListener('wheel', function (e) {
      if (camMode !== 'primeira') dist = Math.max(4.5, Math.min(20, dist + e.deltaY * 0.02));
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
      if (!lanterns[i].lit && pos.distanceTo(lanterns[i].pos) < 5.4) return lanterns[i];
    return null;
  }
  function interact() {
    var l = nearLantern();
    if (!l) { toast(done ? '🌸 Vale aceso — explore' : 'Siga as lanternas apagadas →'); return; }
    l.lit = true; lit++; state.mission = lit;
    l.light.intensity = 30; l.flame.material.emissiveIntensity = 3.4;
    l.flame.material.color.set(0xffe2b0);
    if (l.glow) l.glow.material.opacity = 0.85;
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

  function pathX(z) { return Math.sin(z * 0.021) * 3.2; }
  function terrainH(x, z) {
    var dPath = Math.abs(x - pathX(z));
    var hills = Math.sin(x * 0.045 + 1.7) * Math.cos(z * 0.038) * 2.6
      + Math.sin(x * 0.11) * Math.sin(z * 0.09 + 2.0) * 0.9
      + Math.max(0, Math.hypot(x, z + 10) - 62) * 0.16;
    var flat = Math.min(1, Math.max(0, (dPath - 4.5) / 14));
    var lakeD = Math.hypot((x + 26) / 15, (z + 16) / 11);
    var lakeFlat = Math.min(1, Math.max(0, (lakeD - 0.85) / 0.7));
    return hills * flat * lakeFlat - (lakeD < 1 ? (1 - lakeD) * 0.55 : 0);
  }

  function canvasTexture(draw, size) {
    var c = document.createElement('canvas'); c.width = c.height = size || 512;
    draw(c.getContext('2d'), c.width);
    var t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }
  function polyTex(key, rx, ry) {
    if (!window.LUMIA_TEXTURES || !window.LUMIA_TEXTURES[key]) return null;
    var t = new THREE.TextureLoader().load(window.LUMIA_TEXTURES[key]);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
    t.repeat.set(rx || 1, ry || 1); t.anisotropy = 4;
    return t;
  }
  function glowTexture() {
    return canvasTexture(function (g, s) {
      var gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      gr.addColorStop(0, 'rgba(255,225,170,1)'); gr.addColorStop(0.35, 'rgba(255,180,110,.55)');
      gr.addColorStop(1, 'rgba(255,150,80,0)');
      g.fillStyle = gr; g.fillRect(0, 0, s, s);
    }, 256);
  }
  function leafTexture() {
    return canvasTexture(function (g, s) {
      g.clearRect(0, 0, s, s);
      var r = rnd(777), cols = ['#a8232c', '#c93a2e', '#e0632f', '#8e1f30', '#f08a4a', '#d94f3d'];
      for (var i = 0; i < 340; i++) {
        var a = r() * 6.28, d = Math.pow(r(), 0.55) * s * 0.46;
        var x = s / 2 + Math.cos(a) * d, y = s / 2 + Math.sin(a) * d * 0.82;
        g.save(); g.translate(x, y); g.rotate(r() * 6.28);
        g.fillStyle = cols[(r() * cols.length) | 0];
        g.globalAlpha = 0.75 + r() * 0.25;
        g.beginPath(); g.ellipse(0, 0, 5 + r() * 9, 2.5 + r() * 4, 0, 0, 6.29); g.fill();
        g.restore();
      }
    }, 256);
  }
  function windify(mat, strength) {
    mat.onBeforeCompile = function (sh) {
      sh.uniforms.uTime = windUniform;
      sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n' +
        '#ifdef USE_INSTANCING\n' +
        ' float wph = instanceMatrix[3][0] * 0.55 + instanceMatrix[3][2] * 0.42;\n' +
        ' float wamp = ' + strength.toFixed(3) + ' * smoothstep(0.0, 0.65, position.y);\n' +
        ' transformed.x += sin(uTime * 2.1 + wph) * wamp;\n' +
        ' transformed.z += cos(uTime * 1.6 + wph * 1.3) * wamp * 0.7;\n' +
        '#endif');
    };
    return mat;
  }

  function buildScene() {
    var THREE = window.THREE;
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.35));
    var ss = stageSize(); renderer.setSize(ss.w, ss.h, false);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.38;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none';
    overlay.insertBefore(renderer.domElement, overlay.firstChild);

    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xe09a72, 0.0062);
    camera = new THREE.PerspectiveCamera(55, ss.w / ss.h, 0.1, 600);
    clock = new THREE.Clock();
    pos = new THREE.Vector3(pathX(30), 0, 30); pos.y = terrainH(pos.x, pos.z);
    camPos = new THREE.Vector3(pos.x, pos.y + 4, pos.z + 10);
    lookSm = new THREE.Vector3(pos.x, pos.y + 1.5, pos.z);
    var R = rnd(20261220);

    var sky = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 20), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      vertexShader: 'varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      fragmentShader:
        'varying vec3 vP;' +
        'void main(){ vec3 d=normalize(vP); float h=d.y;' +
        ' vec3 c=mix(vec3(0.99,0.62,0.38), vec3(0.42,0.24,0.44), smoothstep(0.04,0.55,h));' +
        ' c=mix(vec3(0.55,0.28,0.30), c, smoothstep(-0.18,0.05,h));' +
        ' vec3 sunDir=normalize(vec3(-0.34,0.16,-1.0)); float s=max(dot(d,sunDir),0.0);' +
        ' c+=vec3(1.0,0.55,0.25)*pow(s,18.0)*0.55;' +
        ' c+=vec3(1.0,0.72,0.42)*pow(s,90.0)*0.9;' +
        ' float disc=smoothstep(0.9965,0.9975,s);' +
        ' c=mix(c, vec3(1.0,0.86,0.62), disc*0.95);' +
        ' gl_FragColor=vec4(c,1.0); }'
    }));
    scene.add(sky);
    var glowTex = glowTexture();
    var sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, opacity: 0.95, depthWrite: false, fog: false }));
    sunGlow.position.set(-95, 46, -280); sunGlow.scale.set(190, 190, 1); scene.add(sunGlow);
    var cloudTex = canvasTexture(function (g, s) {
      g.clearRect(0, 0, s, s);
      for (var i = 0; i < 26; i++) {
        var x = s * (0.18 + R() * 0.64), y = s * (0.38 + R() * 0.24), r = s * (0.08 + R() * 0.13);
        var gr = g.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, 'rgba(255,205,170,.55)'); gr.addColorStop(1, 'rgba(255,180,150,0)');
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.29); g.fill();
      }
    }, 256);
    for (var ci = 0; ci < 9; ci++) {
      var cl = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, transparent: true, opacity: 0.5 + R() * 0.35, depthWrite: false, fog: false }));
      cl.position.set((R() - 0.5) * 380, 52 + R() * 55, -190 - R() * 130);
      cl.scale.set(120 + R() * 110, 30 + R() * 22, 1); scene.add(cl);
    }

    scene.add(new THREE.HemisphereLight(0xffe2c4, 0x5a3040, 1.5));
    sunLight = new THREE.DirectionalLight(0xffb37a, 3.1);
    sunLight.position.set(-46, 38, -70); sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.left = -42; sunLight.shadow.camera.right = 42;
    sunLight.shadow.camera.top = 42; sunLight.shadow.camera.bottom = -42;
    sunLight.shadow.camera.near = 5; sunLight.shadow.camera.far = 190;
    sunLight.shadow.bias = -0.0007; sunLight.shadow.normalBias = 0.03;
    scene.add(sunLight); scene.add(sunLight.target); state._sun = sunLight;
    var fill = new THREE.DirectionalLight(0xffd2b0, 0.85);
    fill.position.set(40, 30, 60); scene.add(fill);

    var groundGeo = new THREE.PlaneGeometry(260, 260, 84, 84);
    groundGeo.rotateX(-Math.PI / 2);
    var gp = groundGeo.attributes.position, colors = new Float32Array(gp.count * 3);
    var cGrass = new THREE.Color(0x7d8c4e), cRed = new THREE.Color(0xa83a42),
        cEarth = new THREE.Color(0x7c5a44), cWarm = new THREE.Color(0xa8744a), tmpC = new THREE.Color();
    for (var gi = 0; gi < gp.count; gi++) {
      var gx = gp.getX(gi), gz = gp.getZ(gi) - 10;
      gp.setZ(gi, gz);
      var gh = terrainH(gx, gz); gp.setY(gi, gh);
      var n = 0.5 + 0.5 * Math.sin(gx * 0.35 + gz * 0.22) * Math.sin(gx * 0.13 - gz * 0.3);
      tmpC.copy(cGrass).lerp(cRed, Math.min(1, n * 0.9 + 0.25)).lerp(cEarth, Math.max(0, 0.35 - Math.abs(gx - pathX(gz)) / 22));
      if (gh > 2.2) tmpC.lerp(cWarm, Math.min(0.6, (gh - 2.2) / 7));
      colors[gi * 3] = tmpC.r; colors[gi * 3 + 1] = tmpC.g; colors[gi * 3 + 2] = tmpC.b;
    }
    groundGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    groundGeo.computeVertexNormals();
    var groundTex = canvasTexture(function (g, s) {
      g.fillStyle = '#cbb49a'; g.fillRect(0, 0, s, s);
      for (var i = 0; i < 9000; i++) {
        g.fillStyle = ['rgba(90,60,40,.35)','rgba(255,235,210,.3)','rgba(120,40,40,.28)','rgba(70,90,50,.3)'][i % 4];
        g.fillRect(Math.random() * s, Math.random() * s, 2 + Math.random() * 4, 1 + Math.random() * 3);
      }
    }, 512);
    groundTex.repeat.set(38, 38);
    var ground = new THREE.Mesh(groundGeo, new THREE.MeshLambertMaterial({ map: groundTex || undefined, vertexColors: true }));
    ground.receiveShadow = true; scene.add(ground);

    var pathPts = [], pathUV = [], pathIdx = [];
    for (var pz = 44, pi2 = 0; pz >= -78; pz -= 3, pi2++) {
      var cx = pathX(pz), wHalf = 2.3;
      [-wHalf, wHalf].forEach(function (off) {
        var vx = cx + off;
        pathPts.push(vx, terrainH(vx, pz) + 0.045, pz);
        pathUV.push(off < 0 ? 0 : 2, pi2 * 0.8);
      });
      if (pi2 > 0) { var a = (pi2 - 1) * 2; pathIdx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    var pathGeo = new THREE.BufferGeometry();
    pathGeo.setAttribute('position', new THREE.Float32BufferAttribute(pathPts, 3));
    pathGeo.setAttribute('uv', new THREE.Float32BufferAttribute(pathUV, 2));
    pathGeo.setIndex(pathIdx); pathGeo.computeVertexNormals();
    var slabTex = canvasTexture(function (g, s) {
      g.fillStyle = '#8a6c58'; g.fillRect(0, 0, s, s);
      var r = rnd(4242);
      for (var row = 0; row < 4; row++) for (var colI = 0; colI < 2; colI++) {
        var x = colI * s / 2 + (row % 2) * 18 - 9, y = row * s / 4;
        g.fillStyle = ['#7d5f4c', '#6f5342', '#86664f', '#755741'][(r() * 4) | 0];
        g.beginPath(); g.roundRect(x + 5, y + 5, s / 2 - 10, s / 4 - 10, 16); g.fill();
        g.fillStyle = 'rgba(255,230,200,.18)';
        g.beginPath(); g.roundRect(x + 12, y + 9, s / 2 - 24, 14, 7); g.fill();
      }
      for (var i = 0; i < 2600; i++) {
        g.fillStyle = i % 2 ? 'rgba(60,40,28,.3)' : 'rgba(255,238,215,.22)';
        g.fillRect(Math.random() * s, Math.random() * s, 2.5, 2.5);
      }
    }, 512);
    var path = new THREE.Mesh(pathGeo, new THREE.MeshStandardMaterial({
      map: slabTex, roughness: 0.95 }));
    path.receiveShadow = true; scene.add(path);
    var rockGeo = new THREE.DodecahedronGeometry(0.32, 0);
    var rocks = new THREE.InstancedMesh(rockGeo,
      new THREE.MeshStandardMaterial({ map: polyTex('rock-ground', 1, 1), color: 0x9a8d84, roughness: 1, flatShading: true }), 260);
    var m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), eu = new THREE.Euler(), v3 = new THREE.Vector3(), col = new THREE.Color();
    for (var ri = 0; ri < 260; ri++) {
      var rz = 42 - R() * 118, side = R() < 0.5 ? -1 : 1;
      var rx = pathX(rz) + side * (2.55 + R() * 0.7);
      if (ri > 190) { rx = (R() - 0.5) * 150; rz = 30 - R() * 130; }
      eu.set(R() * 3, R() * 3, R() * 3); q.setFromEuler(eu);
      var rs = 0.5 + R() * 1.5;
      m4.compose(v3.set(rx, terrainH(rx, rz) + 0.1 * rs, rz), q, new THREE.Vector3(rs, rs * 0.75, rs));
      rocks.setMatrixAt(ri, m4);
    }
    rocks.castShadow = true; rocks.receiveShadow = true; scene.add(rocks);

    var lakeMat = new THREE.ShaderMaterial({
      transparent: true, fog: false,
      uniforms: { uTime: windUniform },
      vertexShader: 'varying vec2 vUv; varying vec3 vW; void main(){ vUv=uv; vec4 w=modelMatrix*vec4(position,1.0); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
      fragmentShader:
        'uniform float uTime; varying vec2 vUv; varying vec3 vW;' +
        'void main(){ vec2 c=vUv-0.5; float r=length(c)*2.0;' +
        ' float rip=sin(vW.x*2.6+uTime*1.7)*sin(vW.z*3.1-uTime*1.3);' +
        ' float sparkle=smoothstep(0.75,1.0,sin(vW.x*9.0+uTime*2.6+sin(vW.z*7.0)*2.0));' +
        ' vec3 deep=vec3(0.16,0.14,0.30); vec3 skyRef=vec3(0.98,0.55,0.34);' +
        ' vec3 colr=mix(skyRef,deep,0.35+0.4*r+rip*0.08);' +
        ' colr+=vec3(1.0,0.75,0.45)*sparkle*0.35;' +
        ' float alpha=0.92*smoothstep(1.0,0.82,r);' +
        ' gl_FragColor=vec4(colr,alpha); }'
    });
    var lake = new THREE.Mesh(new THREE.CircleGeometry(13.5, 48), lakeMat);
    lake.rotation.x = -Math.PI / 2; lake.position.set(-26, -0.18, -16); lake.scale.set(1.15, 0.85, 1);
    scene.add(lake);

    function flowerGeometry() {
      var posA = [], colA = [], idx = [], vi = 0;
      function tri(a, b, c, shade) {
        [a, b, c].forEach(function (p) { posA.push(p[0], p[1], p[2]); colA.push(shade, shade, shade); });
        idx.push(vi, vi + 1, vi + 2); vi += 3;
      }
      tri([-0.016, 0, 0], [0.016, 0, 0], [0, 0.42, 0], 0.32);
      tri([0, 0, -0.016], [0, 0, 0.016], [0, 0.42, 0], 0.26);
      for (var p = 0; p < 6; p++) {
        var a0 = p / 6 * Math.PI * 2, a1 = a0 + 0.62;
        var tip = [Math.cos(a0 + 0.31) * 0.25, 0.6, Math.sin(a0 + 0.31) * 0.25];
        tri([0, 0.42, 0], [Math.cos(a0) * 0.07, 0.47, Math.sin(a0) * 0.07], tip, 1.0);
        tri([0, 0.42, 0], tip, [Math.cos(a1) * 0.07, 0.47, Math.sin(a1) * 0.07], 0.82);
      }
      tri([-0.035, 0.5, 0], [0.035, 0.5, 0], [0, 0.58, 0.03], 1.25);
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(posA, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(colA, 3));
      g.setIndex(idx); g.computeVertexNormals();
      return g;
    }
    var NF = 3400;
    var flowers = new THREE.InstancedMesh(flowerGeometry(), windify(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 0.09), NF);
    var flowerCols = ['#c22333', '#e03440', '#f0564f', '#a81a2e', '#ff7a66', '#d92b4a'];
    var placed = 0, guard = 0;
    while (placed < NF && guard++ < NF * 4) {
      var fx = (R() - 0.5) * 190, fz = 40 - R() * 150;
      if (Math.abs(fx - pathX(fz)) < 2.9) continue;
      if (Math.hypot((fx + 26) / 15, (fz + 16) / 11) < 1.02) continue;
      var dens = Math.exp(-Math.pow((Math.abs(fx - pathX(fz)) - 9) / 26, 2));
      if (R() > 0.45 + dens * 0.75) continue;
      eu.set((R() - 0.5) * 0.3, R() * 6.28, (R() - 0.5) * 0.3); q.setFromEuler(eu);
      var fs = 1.15 + R() * 1.5;
      m4.compose(v3.set(fx, terrainH(fx, fz), fz), q, new THREE.Vector3(fs, fs * (0.9 + R() * 0.5), fs));
      flowers.setMatrixAt(placed, m4);
      flowers.setColorAt(placed, col.set(flowerCols[(R() * flowerCols.length) | 0]));
      placed++;
    }
    flowers.count = placed; state._flowers = flowers; state._flowerFull = placed;
    scene.add(flowers);
    var grassGeo = (function () {
      var p = [], c = [], idx = [];
      [[-0.05, 0, 0], [0.05, 0, 0], [0.012, 0.55, 0.03], [-0.012, 0.55, 0.03]].forEach(function (v, i) {
        p.push(v[0], v[1], v[2]); var s = i < 2 ? 0.35 : 1.0; c.push(s, s, s);
      });
      idx.push(0, 1, 2, 0, 2, 3);
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
      g.setIndex(idx); g.computeVertexNormals(); return g;
    })();
    var NG = 2000;
    var grass = new THREE.InstancedMesh(grassGeo, windify(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 0.13), NG);
    var grassCols = ['#5a6e3a', '#7a7a3e', '#8a5a34', '#4a5e34', '#a86a3e'];
    placed = 0; guard = 0;
    while (placed < NG && guard++ < NG * 4) {
      var gx2 = (R() - 0.5) * 180, gz2 = 40 - R() * 145;
      if (Math.abs(gx2 - pathX(gz2)) < 2.6) continue;
      if (Math.hypot((gx2 + 26) / 15, (gz2 + 16) / 11) < 1.0) continue;
      eu.set((R() - 0.5) * 0.35, R() * 6.28, (R() - 0.5) * 0.35); q.setFromEuler(eu);
      var gs = 0.8 + R() * 1.3;
      m4.compose(v3.set(gx2, terrainH(gx2, gz2), gz2), q, new THREE.Vector3(gs, gs, gs));
      grass.setMatrixAt(placed, m4);
      grass.setColorAt(placed, col.set(grassCols[(R() * grassCols.length) | 0]));
      placed++;
    }
    grass.count = placed; state._grass = grass; state._grassFull = placed;
    scene.add(grass);

    var barkTex = polyTex('bark-brown', 2, 3);
    var barkMat = new THREE.MeshStandardMaterial({ map: barkTex || undefined, color: barkTex ? 0xcbb39e : 0x4a3428, roughness: 1, bumpMap: barkTex || undefined, bumpScale: 0.5 });
    var leafCards = [];
    var canopyMat = new THREE.MeshLambertMaterial({ color: 0x6e2430 });
    function tree(x, z, s, lean) {
      var g = new THREE.Group(), baseY = terrainH(x, z);
      var bend = (R() - 0.5) * 0.5 + (lean || 0);
      var prev = new THREE.Vector3(0, 0, 0);
      for (var seg = 0; seg < 4; seg++) {
        var len = 1.15 * s, r0 = (0.34 - seg * 0.06) * s, r1 = (0.28 - seg * 0.06) * s;
        var trunk = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, len, 9), barkMat);
        var dir = new THREE.Vector3(bend * seg * 0.16, 1, (R() - 0.5) * 0.08).normalize();
        trunk.position.copy(prev).addScaledVector(dir, len / 2);
        trunk.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
        trunk.castShadow = true; trunk.receiveShadow = true; g.add(trunk);
        prev = prev.clone().addScaledVector(dir, len);
        if (seg >= 2) for (var br = 0; br < 2; br++) {
          var ba = R() * 6.28, bl = (1.3 - seg * 0.18) * s;
          var branch = new THREE.Mesh(new THREE.CylinderGeometry(0.045 * s, 0.1 * s, bl, 7), barkMat);
          var bd = new THREE.Vector3(Math.cos(ba) * 0.85, 0.55 + R() * 0.4, Math.sin(ba) * 0.85).normalize();
          branch.position.copy(prev).addScaledVector(bd, bl / 2);
          branch.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), bd);
          branch.castShadow = true; g.add(branch);
        }
      }
      var topY = prev.y;
      [[0, topY + 0.7 * s, 0, 2.5], [1.25 * s, topY + 0.1 * s, 0.4 * s, 1.7], [-1.2 * s, topY + 0.25 * s, -0.5 * s, 1.8], [0.2 * s, topY + 1.5 * s, -0.3 * s, 1.6]].forEach(function (cl) {
        var core = new THREE.Mesh(new THREE.IcosahedronGeometry(cl[3] * s * 0.78, 1), canopyMat);
        core.position.set(cl[0] + prev.x, cl[1], cl[2]); core.scale.y = 0.58;
        core.castShadow = true; g.add(core);
        var nCards = Math.round(34 * cl[3]);
        for (var lc = 0; lc < nCards; lc++) {
          var th = R() * 6.28, ph = Math.acos(2 * R() - 1), rr = cl[3] * s * (0.72 + R() * 0.4);
          leafCards.push({
            x: x + cl[0] + prev.x + Math.sin(ph) * Math.cos(th) * rr,
            y: baseY + cl[1] + Math.cos(ph) * rr * 0.58,
            z: z + cl[2] + Math.sin(ph) * Math.sin(th) * rr,
            s: (0.9 + R() * 0.9) * s, r: R() * 6.28, tilt: (R() - 0.5) * 1.6
          });
        }
      });
      g.position.set(x, baseY, z); scene.add(g);
    }
    var treeSpots = [[-8, 22, 1.5], [9, 14, 1.35], [-11, 2, 1.6], [11, -8, 1.45], [-14, -30, 1.7], [12, -34, 1.5], [-9, -48, 1.6], [10, -56, 1.4]];
    treeSpots.forEach(function (t) { tree(t[0] + pathX(t[1]) * 0.4, t[1], t[2]); });
    for (var ti = 0; ti < 15; ti++) {
      var tx = (R() - 0.5) * 210, tz = 36 - R() * 160;
      if (Math.abs(tx - pathX(tz)) < 10) continue;
      if (Math.hypot((tx + 26) / 16, (tz + 16) / 12) < 1.15) continue;
      tree(tx, tz, 0.9 + R() * 1.2);
    }
    var leaves = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.7, 1.7),
      windify(new THREE.MeshLambertMaterial({ map: leafTexture(), alphaTest: 0.32, side: THREE.DoubleSide }), 0.05),
      leafCards.length);
    leafCards.forEach(function (lc, i) {
      eu.set(lc.tilt, lc.r, lc.tilt * 0.6); q.setFromEuler(eu);
      m4.compose(v3.set(lc.x, lc.y, lc.z), q, new THREE.Vector3(lc.s, lc.s, lc.s));
      leaves.setMatrixAt(i, m4);
      leaves.setColorAt(i, col.set(['#ffffff', '#ffd9c2', '#ffb59a', '#f2c4b0'][(R() * 4) | 0]));
    });
    scene.add(leaves);
    state._leaves = leaves; state._leafFull = leafCards.length;

    function ridge(zBase, hMax, color, seed) {
      var rr2 = rnd(seed), pts = [], idx = [], N = 60;
      for (var i = 0; i <= N; i++) {
        var x = -260 + i / N * 520;
        var h = hMax * (0.35 + 0.65 * Math.abs(Math.sin(i * 0.55 + seed) * 0.6 + Math.sin(i * 1.7 + seed * 2) * 0.4)) * (0.7 + rr2() * 0.5);
        pts.push(x, -4, zBase - Math.abs(x) * 0.22, x, h, zBase - Math.abs(x) * 0.22);
        if (i < N) { var a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      }
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
      g.setIndex(idx);
      scene.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: color, fog: true })));
    }
    ridge(-215, 74, 0x7a4a58, 11); ridge(-175, 52, 0x5e3648, 23); ridge(-140, 34, 0x472a3e, 37);
    var pagodaMat = new THREE.MeshStandardMaterial({ color: 0x33222e, roughness: 1 });
    var pagoda = new THREE.Group();
    for (var pf = 0; pf < 4; pf++) {
      var pw = 7 - pf * 1.25;
      var floor = new THREE.Mesh(new THREE.BoxGeometry(pw, 2.6, pw), pagodaMat);
      floor.position.y = 1.3 + pf * 3.4; pagoda.add(floor);
      var proof = new THREE.Mesh(new THREE.ConeGeometry(pw * 0.92, 1.5, 4), pagodaMat);
      proof.position.y = 3.3 + pf * 3.4; proof.rotation.y = Math.PI / 4; pagoda.add(proof);
    }
    pagoda.position.set(58, terrainH(58, -96), -96); scene.add(pagoda);

    var lacquer = new THREE.MeshStandardMaterial({ color: 0x9e3226, roughness: 0.55, metalness: 0.05 });
    var darkWood = new THREE.MeshStandardMaterial({ map: polyTex('old-wood', 1, 2) || undefined, color: 0x6e4a38, roughness: 0.9 });
    var stoneMat = new THREE.MeshStandardMaterial({ map: polyTex('stone-block-wall', 1, 1) || undefined, color: 0xa89a90, roughness: 1 });
    var torii = new THREE.Group(), toriiZ = -64, toriiX = pathX(toriiZ);
    [-3.6, 3.6].forEach(function (off) {
      var pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.44, 8.6, 14), lacquer);
      pillar.position.set(off, 4.3, 0); pillar.rotation.z = off < 0 ? 0.035 : -0.035;
      pillar.castShadow = true; torii.add(pillar);
      var base = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.85, 0.7, 10), stoneMat);
      base.position.set(off, 0.35, 0); base.castShadow = true; torii.add(base);
      var collar = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.47, 0.34, 14), darkWood);
      collar.position.set(off, 6.55, 0); torii.add(collar);
    });
    for (var seg2 = 0; seg2 < 9; seg2++) {
      var fx2 = -5.6 + seg2 * 1.4, curve = Math.pow(Math.abs(fx2) / 5.6, 2) * 0.85;
      var beamTop = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.62, 0.85), lacquer);
      beamTop.position.set(fx2, 8.95 + curve, 0); beamTop.rotation.z = (fx2 / 5.6) * 0.30;
      beamTop.castShadow = true; torii.add(beamTop);
      var beamCap = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.2, 1.0), darkWood);
      beamCap.position.set(fx2, 9.36 + curve, 0); beamCap.rotation.z = (fx2 / 5.6) * 0.30; torii.add(beamCap);
    }
    var beamMid = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.5, 0.62), lacquer);
    beamMid.position.y = 6.9; beamMid.castShadow = true; torii.add(beamMid);
    var plaque = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.5, 0.16), darkWood);
    plaque.position.set(0, 7.85, 0); torii.add(plaque);
    torii.position.set(toriiX, terrainH(toriiX, toriiZ), toriiZ);
    scene.add(torii);

    function stoneLantern(x, z, s, mission) {
      var g = new THREE.Group();
      function part(geo, mat, y) {
        var mesh = new THREE.Mesh(geo, mat); mesh.position.y = y;
        mesh.castShadow = true; mesh.receiveShadow = true; g.add(mesh); return mesh;
      }
      part(new THREE.CylinderGeometry(0.42, 0.52, 0.3, 8), stoneMat, 0.15);
      part(new THREE.CylinderGeometry(0.15, 0.2, 1.05, 8), stoneMat, 0.82);
      part(new THREE.CylinderGeometry(0.4, 0.34, 0.18, 8), stoneMat, 1.42);
      part(new THREE.BoxGeometry(0.56, 0.52, 0.56), stoneMat, 1.77);
      var flame = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 16),
        new THREE.MeshStandardMaterial({ color: 0x6e5138, emissive: 0xffb35c, emissiveIntensity: mission ? 0.3 : 1.5 }));
      flame.position.y = 1.77; g.add(flame);
      [-0.29, 0.29].forEach(function (off) {
        var win = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.32),
          new THREE.MeshBasicMaterial({ color: 0xffcf92, transparent: true, opacity: mission ? 0.25 : 0.8 }));
        win.position.set(0, 1.77, off); if (off < 0) win.rotation.y = Math.PI; g.add(win);
      });
      var roof = part(new THREE.ConeGeometry(0.62, 0.42, 4), stoneMat, 2.24);
      roof.rotation.y = Math.PI / 4;
      part(new THREE.SphereGeometry(0.13, 10, 10), stoneMat, 2.56);
      var glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, opacity: mission ? 0.12 : 0.5, depthWrite: false }));
      glow.position.y = 1.77; glow.scale.set(2.6, 2.6, 1); g.add(glow);
      var light = null;
      if (mission) {
        light = new THREE.PointLight(0xffb35c, 2.4, 18, 1.8);
        light.position.y = 1.85; g.add(light);
      }
      g.scale.setScalar(s);
      g.position.set(x, terrainH(x, z), z);
      g.rotation.y = R() * 0.6 - 0.3;
      scene.add(g);
      if (mission) lanterns.push({ pos: new THREE.Vector3(x, terrainH(x, z), z), lit: false, flame: flame, light: light, glow: glow });
      return g;
    }
    for (var lz = 34; lz >= -58; lz -= 11.5) {
      var lside = ((lz / 11.5) | 0) % 2 === 0 ? -1 : 1;
      stoneLantern(pathX(lz) + lside * 3.4, lz, 0.92, false);
    }
    stoneLantern(pathX(12) + 3.1, 12, 1.18, true);
    stoneLantern(pathX(-16) + 2.9, -16, 1.18, true);
    stoneLantern(pathX(-42) + 3.1, -42, 1.18, true);

    var pCount = 280, pArr = new Float32Array(pCount * 3);
    for (var pi3 = 0; pi3 < pCount; pi3++) {
      pArr[pi3 * 3] = (R() - 0.5) * 130;
      pArr[pi3 * 3 + 1] = R() * 17;
      pArr[pi3 * 3 + 2] = 38 - R() * 130;
    }
    var pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pArr, 3));
    petals = new THREE.Points(pGeo, new THREE.PointsMaterial({
      map: glowTex, color: 0xf7b0ac, size: 0.34, transparent: true, opacity: 0.8, depthWrite: false }));
    scene.add(petals);
    var birdMat = new THREE.MeshBasicMaterial({ color: 0x2c1c26, side: THREE.DoubleSide });
    for (var bi = 0; bi < 8; bi++) {
      var bird = new THREE.Group();
      [-1, 1].forEach(function (sd) {
        var wing = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.3), birdMat);
        wing.position.x = sd * 0.55; wing.name = 'w' + sd; bird.add(wing);
      });
      bird.position.set((R() - 0.5) * 120, 20 + R() * 14, -30 - R() * 70);
      bird.userData = { sp: 3.5 + R() * 3, ph: R() * 6.28 };
      scene.add(bird); birds.push(bird);
    }

    buildHero(); buildNpc();
    built = true; state.ready = true;
  }

  function figureColors() {
    var c = P.custom || {};
    return {
      style: c.style || 'ronin', cloth: c.cloth || '#2c2118', cape: c.cape || '#1c130c',
      hair: c.hair || '#14100c', trim: c.trim || '#ffb37a',
      skin: '#e2b28c', acc: c.acc || 'brilho', name: c.name || 'Viajante'
    };
  }
  function clothTexture(base) {
    return canvasTexture(function (g, s) {
      g.fillStyle = base; g.fillRect(0, 0, s, s); g.fillStyle = 'rgba(255,240,220,.20)'; g.fillRect(0, 0, s, s);
      g.globalAlpha = 0.16;
      for (var i = 0; i < s; i += 5) {
        g.fillStyle = i % 10 ? '#000' : '#fff'; g.fillRect(i, 0, 2, s); g.fillRect(0, i, s, 2);
      }
      g.globalAlpha = 0.5; g.fillStyle = '#000';
      g.fillRect(0, s * 0.86, s, 3);
    }, 256);
  }
  function makeFigure(C, isNpc) {
    var THREE = window.THREE;
    var g = new THREE.Group(), parts = {};
    var std = function (color, rough, map) {
      return new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: rough == null ? 0.9 : rough, map: map || undefined });
    };
    var clothMat = std('#ffffff', 0.95, clothTexture(C.cloth)); clothMat.emissive = new THREE.Color(C.cloth).multiplyScalar(0.22);
    var capeMat = std('#ffffff', 0.98, clothTexture(C.cape)); capeMat.emissive = new THREE.Color(C.cape).multiplyScalar(0.25);
    capeMat.side = THREE.DoubleSide;
    function add(geo, mat, x, y, z, parent) {
      var mesh = new THREE.Mesh(geo, mat); mesh.position.set(x, y, z);
      mesh.castShadow = true; (parent || g).add(mesh); return mesh;
    }
    [-1, 1].forEach(function (sd) {
      var hip = new THREE.Group(); hip.position.set(sd * 0.17, 0.92, 0); g.add(hip);
      add(new THREE.CylinderGeometry(0.115, 0.095, 0.46, 10), std(C.cape), 0, -0.23, 0, hip);
      var knee = new THREE.Group(); knee.position.y = -0.46; hip.add(knee);
      add(new THREE.CylinderGeometry(0.09, 0.075, 0.42, 10), std(C.cape), 0, -0.21, 0, knee);
      add(new THREE.BoxGeometry(0.15, 0.1, 0.3), std('#241a12', 0.8), 0, -0.44, 0.08, knee);
      parts[sd < 0 ? 'legL' : 'legR'] = hip; parts[sd < 0 ? 'kneeL' : 'kneeR'] = knee;
    });
    add(new THREE.CylinderGeometry(0.34, 0.52, 0.62, 14, 1, true), clothMat, 0, 0.92, 0);
    add(new THREE.CylinderGeometry(0.27, 0.36, 0.72, 14), clothMat, 0, 1.38, 0);
    add(new THREE.CylinderGeometry(0.375, 0.4, 0.17, 14), std(C.trim, 0.7), 0, 1.14, 0);
    add(new THREE.BoxGeometry(0.2, 0.14, 0.1), std(C.trim, 0.7), 0, 1.14, -0.4).rotation.x = 0.2;
    add(new THREE.TorusGeometry(0.19, 0.055, 8, 18), std(C.trim, 0.8), 0, 1.72, 0.02).rotation.x = Math.PI / 2.3;
    add(new THREE.BoxGeometry(0.34, 0.42, 0.06), std(C.cape, 0.95), 0, 1.48, 0.27).rotation.x = -0.08;
    [-1, 1].forEach(function (sd) {
      var sh = new THREE.Group(); sh.position.set(sd * 0.36, 1.62, 0); g.add(sh);
      add(new THREE.SphereGeometry(0.16, 12, 12), clothMat, 0, 0.02, 0, sh);
      add(new THREE.CylinderGeometry(0.105, 0.085, 0.42, 10), clothMat, 0, -0.24, 0, sh);
      var el2 = new THREE.Group(); el2.position.y = -0.46; sh.add(el2);
      add(new THREE.CylinderGeometry(0.08, 0.065, 0.4, 10), std(C.cloth), 0, -0.2, 0, el2);
      add(new THREE.SphereGeometry(0.085, 12, 12), std(C.skin, 0.65), 0, -0.44, 0, el2);
      sh.rotation.z = sd * 0.1;
      parts[sd < 0 ? 'armL' : 'armR'] = sh; parts[sd < 0 ? 'elL' : 'elR'] = el2;
    });
    var headG = new THREE.Group(); headG.position.y = 1.98; g.add(headG); parts.head = headG;
    var head = add(new THREE.SphereGeometry(0.255, 24, 20), std(C.skin, 0.6), 0, 0, 0, headG);
    head.scale.set(0.92, 1.05, 0.98);
    [-1, 1].forEach(function (sd) {
      add(new THREE.SphereGeometry(0.028, 8, 8), std('#1c1210', 0.4), sd * 0.088, 0.03, 0.232, headG);
      add(new THREE.BoxGeometry(0.085, 0.018, 0.02), std(C.hair), sd * 0.09, 0.105, 0.238, headG).rotation.z = -sd * 0.14;
      var cheek = add(new THREE.SphereGeometry(0.05, 10, 10),
        new THREE.MeshStandardMaterial({ color: 0xe88a72, roughness: 1, transparent: true, opacity: 0.55 }),
        sd * 0.14, -0.055, 0.2, headG);
      cheek.scale.set(1, 0.7, 0.4);
      add(new THREE.SphereGeometry(0.05, 10, 10), std(C.skin, 0.65), sd * 0.24, 0, 0, headG);
    });
    add(new THREE.ConeGeometry(0.035, 0.09, 8), std(C.skin, 0.6), 0, -0.03, 0.26, headG).rotation.x = Math.PI / 2.2;
    add(new THREE.TorusGeometry(0.045, 0.012, 6, 12, Math.PI), std('#8a4a3e', 0.7), 0, -0.115, 0.235, headG).rotation.z = Math.PI;
    add(new THREE.CylinderGeometry(0.09, 0.11, 0.18, 10), std(C.skin, 0.65), 0, -0.3, 0, headG);
    if (C.style === 'ronin' && !isNpc) {
      var straw = canvasTexture(function (gg, s) {
        gg.fillStyle = '#b08c54'; gg.fillRect(0, 0, s, s);
        gg.strokeStyle = 'rgba(90,64,32,.65)';
        for (var i = 8; i < s; i += 11) { gg.beginPath(); gg.arc(s / 2, s / 2, i, 0, 6.29); gg.stroke(); }
      }, 256);
      var hat = add(new THREE.ConeGeometry(0.52, 0.24, 24, 1, true),
        new THREE.MeshStandardMaterial({ map: straw, roughness: 1, side: THREE.DoubleSide }), 0, 0.24, 0, headG);
      hat.rotation.x = 0.07;
      add(new THREE.TorusGeometry(0.2, 0.035, 8, 20), std(C.trim, 0.8), 0, 0.16, 0, headG).rotation.x = Math.PI / 2;
      add(new THREE.ConeGeometry(0.09, 0.7, 8), std(C.hair, 0.95), 0, -0.28, -0.24, headG).rotation.x = 0.3;
    } else {
      var hairCap = add(new THREE.SphereGeometry(0.285, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.62), std(C.hair, 0.95), 0, 0.045, -0.035, headG);
      hairCap.scale.set(0.95, 1.05, 1);
      var longHair = add(new THREE.CylinderGeometry(0.2, 0.13, isNpc ? 0.95 : 0.7, 12), std(C.hair, 0.95), 0, -0.42, -0.2, headG);
      longHair.scale.z = 0.55;
      if (isNpc || C.style === 'lila' || C.style === 'vera')
        add(new THREE.SphereGeometry(0.11, 12, 12), std(C.hair, 0.95), 0, 0.3, -0.08, headG);
    }
    var capeGeo = new THREE.PlaneGeometry(0.66, 1.3, 7, 10);
    var cape = new THREE.Mesh(capeGeo, capeMat);
    cape.position.set(0, 1.16, -0.36); cape.castShadow = true; g.add(cape);
    parts.cape = cape; parts.capeBase = capeGeo.attributes.position.array.slice();
    var capeStripe = add(new THREE.BoxGeometry(0.1, 1.24, 0.02), std(C.trim, 0.75), 0, 1.12, -0.63);
    capeStripe.rotation.x = -0.28; parts.capeStripe = capeStripe;
    if (C.style === 'ronin' && !isNpc) {
      var kat = new THREE.Group(); kat.position.set(0.16, 1.5, -0.34); kat.rotation.z = 0.72; g.add(kat);
      add(new THREE.CylinderGeometry(0.035, 0.04, 0.34, 8), std('#1c1410', 0.8), 0, 0.52, 0, kat);
      add(new THREE.CylinderGeometry(0.075, 0.075, 0.03, 14), std('#8a6a34', 0.45), 0, 0.33, 0, kat);
      add(new THREE.BoxGeometry(0.055, 0.95, 0.016),
        new THREE.MeshStandardMaterial({ color: 0xdfe8f2, roughness: 0.22, metalness: 0.9 }), 0, -0.16, 0, kat).rotation.y = 0.2;
    }
    if (!isNpc) {
      var lamp = new THREE.Group(); lamp.position.set(0, -0.52, 0.1); parts.elR.add(lamp);
      add(new THREE.CylinderGeometry(0.02, 0.02, 0.16, 6), std('#2c2114'), 0, 0.06, 0, lamp);
      add(new THREE.ConeGeometry(0.13, 0.1, 4), std('#3a2a1a'), 0, -0.02, 0, lamp).rotation.y = Math.PI / 4;
      var core = add(new THREE.SphereGeometry(0.095, 16, 16),
        new THREE.MeshStandardMaterial({ color: 0xffe2b0, emissive: 0xffb35c, emissiveIntensity: 3 }), 0, -0.16, 0, lamp);
      core.castShadow = false;
      var lampGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), transparent: true, opacity: 0.75, depthWrite: false }));
      lampGlow.position.y = -0.16; lampGlow.scale.set(1.15, 1.15, 1); lamp.add(lampGlow);
      var lampLight = new THREE.PointLight(0xffc27a, 13, 16, 1.8);
      lampLight.position.y = -0.16; lamp.add(lampLight);
      parts.lamp = lamp;
    }
    if (!isNpc) {
      if (C.acc === 'flor') {
        var flor = add(new THREE.IcosahedronGeometry(0.1, 0), std('#f2b8d8', 0.8), -0.23, 2.2, 0.1);
        flor.scale.y = 0.7;
      } else if (C.acc === 'mochila') {
        add(new THREE.BoxGeometry(0.48, 0.6, 0.28), std('#4a3520', 0.95), 0, 1.32, -0.44);
        add(new THREE.CylinderGeometry(0.11, 0.11, 0.5, 10), std(C.trim, 0.9), 0, 1.7, -0.44).rotation.z = Math.PI / 2;
      } else if (C.acc === 'lenco') {
        add(new THREE.TorusGeometry(0.23, 0.085, 9, 20), std(C.trim, 0.95), 0, 1.74, 0.02).rotation.x = Math.PI / 2.25;
        var scarfTail = add(new THREE.BoxGeometry(0.16, 0.55, 0.04), std(C.trim, 0.95), 0.2, 1.42, -0.3);
        scarfTail.rotation.x = 0.25; parts.scarfTail = scarfTail;
      }
    }
    return { group: g, parts: parts };
  }
  function buildHero() {
    var builtF = makeFigure(figureColors(), false);
    hero = builtF.group; heroParts = builtF.parts;
    hero.position.copy(pos); hero.rotation.y = heading;
    scene.add(hero);
  }
  function buildNpc() {
    var C = { style: 'vera', cloth: '#7a2c34', cape: '#4a1c26', hair: '#241014', trim: '#ffd9a0', skin: '#f0c8a4', acc: 'flor' };
    var builtF = makeFigure(C, true);
    npc = builtF.group; npcParts = builtF.parts;
    var nx = pathX(18) + 3.4, nz = 18;
    npc.position.set(nx, terrainH(nx, nz), nz);
    npc.rotation.y = -0.7;
    scene.add(npc);
  }
  function animateFigure(parts, t, moving, run, phase) {
    var swing = moving ? Math.sin(phase) * (run ? 0.95 : 0.68) : Math.sin(t * 1.7) * 0.045;
    parts.armL.rotation.x = swing; parts.armR.rotation.x = -swing * 0.82;
    parts.elL.rotation.x = moving ? -0.5 - Math.max(0, -swing) * 0.7 : -0.18 + Math.sin(t * 1.7) * 0.05;
    parts.elR.rotation.x = moving ? -0.42 - Math.max(0, swing) * 0.6 : -0.3;
    parts.legL.rotation.x = -swing; parts.legR.rotation.x = swing;
    parts.kneeL.rotation.x = moving ? Math.max(0, Math.sin(phase - 0.7)) * (run ? 1.15 : 0.8) : 0.03;
    parts.kneeR.rotation.x = moving ? Math.max(0, Math.sin(phase + Math.PI - 0.7)) * (run ? 1.15 : 0.8) : 0.03;
    if (parts.head) {
      parts.head.rotation.y = moving ? Math.sin(phase * 0.5) * 0.08 : Math.sin(t * 0.45) * 0.22;
      parts.head.rotation.x = moving && run ? 0.1 : 0.02;
    }
    if (parts.cape) {
      var cp = parts.cape.geometry.attributes.position, base = parts.capeBase;
      for (var i = 0; i < cp.count; i++) {
        var bx = base[i * 3], by = base[i * 3 + 1];
        var f = (0.65 - by) / 1.3;
        cp.setZ(i, -f * f * (0.3 + (moving ? (run ? 0.75 : 0.42) : 0.08)) + Math.sin(t * 5.2 + bx * 7 + f * 4.5) * 0.075 * f);
        cp.setX(i, bx * (1 + f * 0.22) + Math.sin(t * 2.3 + f * 2) * 0.045 * f);
      }
      cp.needsUpdate = true;
    }
    if (parts.scarfTail) parts.scarfTail.rotation.x = 0.25 + Math.sin(t * 4.4) * 0.16 + (moving ? 0.35 : 0);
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
  function jump() { if (grounded) { velY = 6.6; grounded = false; if (P.buzz) P.buzz(8); } }
  addEventListener('keydown', onKey(true));
  addEventListener('keyup', onKey(false));
  function applyStage() {
    if (!overlay) return;
    if (rotated()) {
      overlay.style.left = '50%'; overlay.style.top = '50%';
      overlay.style.width = innerHeight + 'px'; overlay.style.height = innerWidth + 'px';
      overlay.style.transform = 'translate(-50%,-50%) rotate(90deg)';
    } else {
      overlay.style.left = '0'; overlay.style.top = '0';
      overlay.style.width = '100%'; overlay.style.height = '100%';
      overlay.style.transform = '';
    }
  }
  function applySize() {
    applyStage();
    if (!renderer) return;
    var s = stageSize();
    camera.aspect = s.w / s.h; camera.updateProjectionMatrix();
    renderer.setSize(s.w, s.h, false);
  }
  addEventListener('resize', applySize);
  addEventListener('orientationchange', function () { setTimeout(applySize, 60); });

  function loop() {
    if (!running) return;
    raf = requestAnimationFrame(loop);
    var rawDt = clock.getDelta(), dt = Math.min(0.1, rawDt), t = clock.elapsedTime;
    windUniform.value = t;
    var ix = joy.x, iz = joy.y;
    if (keys.KeyA || keys.ArrowLeft) ix -= 1;
    if (keys.KeyD || keys.ArrowRight) ix += 1;
    if (keys.KeyW || keys.ArrowUp) iz -= 1;
    if (keys.KeyS || keys.ArrowDown) iz += 1;
    var mag = Math.min(1, Math.hypot(ix, iz));
    var run = keys.ShiftLeft || keys.ShiftRight || mag > 0.92;
    var targetSpeed = mag > 0.08 && camMode !== 'livre' ? (run ? 10.5 : 5.8) * mag : 0;
    speedSm += (targetSpeed - speedSm) * Math.min(1, dt * 7);
    var moving = speedSm > 0.4;
    if (mag > 0.08 && camMode !== 'livre') {
      var ang = Math.atan2(ix, -iz) + yaw;
      pos.x += Math.sin(ang) * speedSm * dt;
      pos.z += Math.cos(ang) * speedSm * dt;
      var dh = ang - heading;
      while (dh > Math.PI) dh -= Math.PI * 2;
      while (dh < -Math.PI) dh += Math.PI * 2;
      heading += dh * Math.min(1, dt * 11);
      walkT += dt * (run ? 11.5 : 8.2) * Math.max(0.35, speedSm / (run ? 10.5 : 5.8));
    }
    pos.x = Math.max(-72, Math.min(72, pos.x));
    pos.z = Math.max(-70, Math.min(42, pos.z));
    var groundY = terrainH(pos.x, pos.z);
    if (!grounded) {
      velY -= 17.5 * dt; pos.y += velY * dt;
      if (pos.y <= groundY) { pos.y = groundY; velY = 0; grounded = true; }
    } else pos.y += (groundY - pos.y) * Math.min(1, dt * 14);
    hero.position.set(pos.x, pos.y + (moving ? Math.abs(Math.sin(walkT)) * 0.085 : Math.sin(t * 1.7) * 0.018), pos.z);
    hero.rotation.y = heading;
    hero.rotation.x = moving && run ? 0.09 : 0;
    hero.visible = camMode !== 'primeira';
    animateFigure(heroParts, t, moving, run, walkT);
    if (npc) {
      var toHero = Math.atan2(pos.x - npc.position.x, pos.z - npc.position.z);
      var nd = toHero - npc.rotation.y;
      while (nd > Math.PI) nd -= Math.PI * 2;
      while (nd < -Math.PI) nd += Math.PI * 2;
      npc.rotation.y += nd * Math.min(1, dt * 3);
      animateFigure(npcParts, t + 2, false, false, 0);
      npcParts.armR.rotation.z = -2.35 + Math.sin(t * 3.6) * 0.42;
      npcParts.armR.rotation.x = 0;
      npc.position.y = terrainH(npc.position.x, npc.position.z) + Math.sin(t * 1.7 + 2) * 0.018;
    }
    var pp = petals.geometry.attributes.position;
    for (var j = 0; j < pp.count; j++) {
      var py = pp.getY(j) - dt * (0.65 + (j % 5) * 0.15);
      if (py < 0) py = 16;
      pp.setY(j, py);
      pp.setX(j, pp.getX(j) + Math.sin(t * 1.5 + j) * dt * 0.9 + dt * 0.6);
      if (pp.getX(j) > 66) pp.setX(j, -66);
    }
    pp.needsUpdate = true;
    birds.forEach(function (b) {
      b.position.x += b.userData.sp * dt;
      b.position.y += Math.sin(t * 2 + b.userData.ph) * dt * 0.7;
      if (b.position.x > 95) b.position.x = -95;
      var flap = Math.sin(t * 9 + b.userData.ph) * 0.65;
      b.children.forEach(function (w) { w.rotation.z = (w.name === 'w-1' ? -1 : 1) * flap; });
      b.rotation.y = Math.PI / 2;
    });
    lanterns.forEach(function (l, k) {
      if (l.lit) { l.light.intensity = 28 + Math.sin(t * 7 + k * 2) * 4; }
      else l.flame.material.emissiveIntensity = 0.3 + Math.sin(t * 3 + k * 2.1) * 0.14;
    });
    var act = overlay.querySelector('#v3-act');
    var near = nearLantern();
    act.textContent = near ? '✦ Acender' : (done ? 'Explorar' : 'Andar →');
    act.style.background = near ? 'radial-gradient(circle,#ffe9bf,#f59e4c)' : 'rgba(20,12,36,.55)';
    act.style.color = near ? '#2a1400' : '#fff';
    state.pos = { x: Math.round(pos.x * 10) / 10, z: Math.round(pos.z * 10) / 10 };

    sunLight.position.set(pos.x - 46, 38, pos.z - 70);
    sunLight.target.position.set(pos.x, 0, pos.z);
    var THREE = window.THREE;
    var eye = new THREE.Vector3(pos.x, pos.y + 2.02, pos.z);
    if (camMode === 'primeira') {
      camPos.lerp(eye, Math.min(1, dt * 24));
      camera.position.copy(camPos);
      camera.lookAt(eye.x + Math.sin(yaw) * Math.cos(pitch),
        eye.y - Math.sin(pitch) + 0.1,
        eye.z + Math.cos(yaw) * Math.cos(pitch));
      lookSm.copy(eye);
    } else {
      var focus = new THREE.Vector3(pos.x, pos.y + 1.55, pos.z);
      var desired = new THREE.Vector3(
        focus.x - Math.sin(yaw) * Math.cos(pitch) * dist,
        focus.y + Math.sin(pitch) * dist + 0.7,
        focus.z - Math.cos(yaw) * Math.cos(pitch) * dist);
      var camGround = terrainH(desired.x, desired.z) + 0.7;
      if (desired.y < camGround) desired.y = camGround;
      camPos.lerp(desired, Math.min(1, dt * (camMode === 'livre' ? 6.5 : 8.5)));
      lookSm.lerp(focus, Math.min(1, dt * 10));
      camera.position.copy(camPos);
      camera.lookAt(lookSm);
    }
    renderer.render(scene, camera);

    fpsAcc += 1 / Math.max(0.001, rawDt); fpsN++; adaptT += rawDt;
    if (adaptT > 1.6 && fpsN) {
      state.fps = Math.round(fpsAcc / fpsN); fpsAcc = 0; fpsN = 0; adaptT = 0;
      overlay.querySelector('#v3-fps').textContent = state.fps + ' FPS · ' + camMode;
      state.info = { calls: renderer.info.render.calls, tris: renderer.info.render.triangles };
      if (state.fps < 45 && quality > 0.4) {
        quality = Math.max(0.4, quality - 0.3); state.quality = quality;
        renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.6) * quality + 0.2);
        if (state._flowers) state._flowers.count = Math.round(state._flowerFull * (0.45 + quality * 0.55));
        if (state._grass) state._grass.count = Math.round(state._grassFull * (0.4 + quality * 0.6));
        if (quality <= 0.7) sunLight.castShadow = false;
      } else if (state.fps > 58 && quality < 1) {
        quality = Math.min(1, quality + 0.3); state.quality = quality;
        renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.6));
        if (state._flowers) state._flowers.count = state._flowerFull;
        if (state._grass) state._grass.count = state._grassFull;
        sunLight.castShadow = true;
      }
    }
  }

  function open() {
    if (!overlay) buildOverlay();
    document.body.classList.add('playing');
    overlay.style.display = 'block'; applyStage();
    var start = function () {
      if (!built) buildScene();
      applySize();
      running = true; clock.getDelta();
      cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
      toast('🌸 Vale das Flores — ' + figureColors().name + ', acenda as lanternas');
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
    document.body.classList.remove('playing');
  }
  window.LUMIA_VALE3D = { open: open, close: close };
})();
