const { launch } = require('./harness');
const fs = require('fs');
(async () => {
  const { server, browser, url, SHOT } = await launch();
  const results = [];
  const check = (name, ok, extra='') => { results.push([name, ok, extra]); console.log((ok?'PASS':'FAIL'), name, extra); };
  const fps = page => page.evaluate(() => new Promise(res => {
    let n = 0; const t0 = performance.now();
    const tick = () => { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(tick);
      else res(Math.round(n / ((performance.now() - t0) / 1000) * 10) / 10); };
    requestAnimationFrame(tick);
  }));

  for (const [label, vp] of [['mobile', {width:390,height:844}], ['janela', {width:644,height:583}], ['desktop', {width:1366,height:768}]]) {
    const page = await browser.newPage({ viewport: vp });
    const errors = [];
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', e => errors.push(String(e)));
    await page.goto(url);
    await page.waitForTimeout(2600);
    const pixi = await page.evaluate(() => window.__lumiaPixi && {ready: __lumiaPixi.ready, version: __lumiaPixi.version, particles: __lumiaPixi.particles, fps: __lumiaPixi.fps});
    check(label+' pixi pronto', !!(pixi && pixi.ready), JSON.stringify(pixi));
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
    check(label+' sem overflow home', !overflow);
    if (label === 'mobile') await page.screenshot({ path: SHOT + '/lumia-stack-home-pixi.png' });

    // personalização profunda (primeiro JOGAR)
    await page.click('#btn-play');
    await page.waitForTimeout(500);
    const customVisible = await page.evaluate(() => document.querySelector('#custom').classList.contains('on'));
    check(label+' personalização abre', customVisible);
    if (customVisible) {
      await page.fill('#custom-name', 'Bruno');
      await page.evaluate(() => {
        document.querySelectorAll('#custom-hair .swatch')[5].click();
        document.querySelectorAll('#custom-cape .swatch')[2].click();
        document.querySelectorAll('#custom-cloth .swatch')[1].click();
        document.querySelectorAll('#custom-acc .chip')[2].click();
      });
      if (label === 'mobile') await page.screenshot({ path: SHOT + '/lumia-stack-personalizacao.png' });
      await page.click('#custom-start');
    }
    await page.waitForTimeout(2200);
    const inGame = await page.evaluate(() => document.querySelector('#game').classList.contains('on') && __lumia.world);
    check(label+' entrou jogando', !!inGame, String(inGame));
    const custom = await page.evaluate(() => JSON.parse(localStorage.getItem('lumia-v3')).custom);
    check(label+' personalização profunda salva', !!(custom && custom.hair && custom.cape && custom.cloth && custom.acc === 'lenco'), JSON.stringify(custom));

    // andar + pular com controles reais
    const x0 = await page.evaluate(() => __lumia.px);
    await page.keyboard.down('Shift'); await page.keyboard.down('d');
    await page.waitForTimeout(1300);
    await page.keyboard.press('Space');
    await page.waitForTimeout(500);
    await page.keyboard.up('d'); await page.keyboard.up('Shift');
    const x1 = await page.evaluate(() => __lumia.px);
    check(label+' andou correndo', x1 > x0 + 80, x0 + '->' + Math.round(x1));

    // interagir na estação -> XP/fragmentos
    await page.evaluate(() => { /* aproxima andando de verdade se faltar */ });
    for (let i = 0; i < 12; i++) {
      const st = await page.evaluate(() => __lumia.station);
      if (st > 0) break;
      const pxNow = await page.evaluate(() => __lumia.px);
      const dir = pxNow < 700 ? 'd' : 'a';
      await page.keyboard.down(dir); await page.waitForTimeout(Math.min(700, Math.abs(700-pxNow)*2.2)); await page.keyboard.up(dir);
      await page.keyboard.press('e'); await page.waitForTimeout(350);
    }
    const prog = await page.evaluate(() => ({ xp: __lumia.prog.xp, frag: __lumia.prog.frag, station: __lumia.station, feats: __lumia.prog.feats }));
    check(label+' estação deu XP', prog.station > 0 && prog.xp >= 40, JSON.stringify(prog));

    // câmeras: ciclo completo sem perder controle
    const modes = [];
    for (let i = 0; i < 4; i++) { await page.click('#btn-cam'); await page.waitForTimeout(650);
      modes.push(await page.evaluate(() => __lumia.camMode + ':' + __lumia.camZoom.toFixed(2))); }
    check(label+' câmeras ciclam', modes.join(' ').includes('perto') && modes.join(' ').includes('foto'), modes.join(' '));
    if (label === 'mobile') await page.screenshot({ path: SHOT + '/lumia-stack-camera.png' });
    // volta p/ cinema e confirma que ainda anda
    const xb = await page.evaluate(() => __lumia.px);
    await page.keyboard.down('d'); await page.waitForTimeout(600); await page.keyboard.up('d');
    const xa = await page.evaluate(() => __lumia.px);
    check(label+' controle após câmeras', xa > xb + 25, Math.round(xb) + '->' + Math.round(xa));

    const f = await fps(page);
    check(label+' FPS com Pixi (headless software)', f > 30, String(f));
    const overflow2 = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
    check(label+' sem overflow jogo', !overflow2);
    check(label+' zero erro console', errors.length === 0, errors.slice(0,3).join(' | '));
    await page.close();
  }

  // A/B: sem Pixi (?pixi=0) jogo segue igual
  const page = await browser.newPage({ viewport: {width:390,height:844} });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto(url + '?pixi=0');
  await page.waitForTimeout(1200);
  const off = await page.evaluate(() => window.__lumiaPixi);
  check('fallback pixi=0', !!(off && off.off), JSON.stringify(off));
  await page.click('#btn-worlds'); await page.waitForTimeout(600);
  await page.evaluate(() => document.querySelector('[data-world="aberto"]').click());
  await page.waitForTimeout(2200);
  const world = await page.evaluate(() => __lumia.world);
  check('fallback joga nas Terras', world === 'aberto', String(world));
  const f0 = await fps(page);
  check('FPS sem Pixi (comparação)', f0 > 25, String(f0));
  check('fallback zero erro', errors.length === 0, errors.join(' | '));
  await page.screenshot({ path: SHOT + '/lumia-stack-aberto-pixi.png' });
  await page.close();

  const pass = results.filter(r => r[1]).length;
  console.log(`\n${pass}/${results.length} checks`);
  await browser.close(); server.close();
  process.exit(pass === results.length ? 0 : 1);
})().catch(e => { console.error(e); process.exit(2); });
