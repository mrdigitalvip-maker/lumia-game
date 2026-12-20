const { launch } = require('./harness');
(async () => {
  const { server, browser, url, SHOT } = await launch();
  const results = [];
  const check = (n, ok, x='') => { results.push(ok); console.log(ok?'PASS':'FAIL', n, x); };
  const sizes = [
    ['mobile-pe', {width:390,height:844}],
    ['mobile-deitado', {width:844,height:390}],
    ['janela', {width:644,height:583}],
    ['desktop', {width:1366,height:768}],
  ];
  for (const [label, vp] of sizes.filter(s=>!process.env.ONLY||process.env.ONLY.split(',').includes(s[0]))) {
    const page = await browser.newPage({ viewport: vp, hasTouch: vp.width<900, isMobile: vp.width<900 });
    const errors = [];
    page.on('console', m => { if (m.type()==='error') errors.push(m.text()); });
    page.on('pageerror', e => errors.push(String(e)));
    await page.goto(url);
    await page.waitForTimeout(1200);
    await page.evaluate(() => localStorage.setItem('lumia-v3', JSON.stringify({
      custom:{name:'Bruno',style:'ronin',trim:'#ffb37a',hair:'#14100c',cape:'#1c130c',cloth:'#2c2118',acc:'lenco'}})));
    await page.reload(); await page.waitForTimeout(1200);
    // trilogia deitada
    await page.click('#btn-play');
    await page.waitForTimeout(2800);
    let st = await page.evaluate(() => ({stage:__lumia.stage, world:__lumia.world, px:__lumia.px,
      playing:document.body.classList.contains('playing')}));
    check(label+' trilogia palco deitado', st.playing && st.stage.W > st.stage.H, JSON.stringify(st));
    const hud = await page.evaluate(() => {
      const ids=['#joy','#btn-action','#btn-jump','#objective','#btn-back','#btn-pause'];
      return ids.map(id=>{const r=document.querySelector(id).getBoundingClientRect();
        return {id,l:Math.round(r.left),t:Math.round(r.top),r:Math.round(r.right),b:Math.round(r.bottom),
          inside:r.left>=-2&&r.top>=-2&&r.right<=innerWidth+2&&r.bottom<=innerHeight+2};});
    });
    check(label+' HUD dentro da tela', hud.every(h=>h.inside), JSON.stringify(hud));
    await page.keyboard.down('d'); await page.waitForTimeout(1400); await page.keyboard.up('d');
    const px2 = await page.evaluate(() => __lumia.px);
    check(label+' andou na trilogia', px2 > st.px + 30, st.px+'->'+Math.round(px2));
    if (label==='mobile-pe') await page.screenshot({timeout:90000,path: SHOT+'/lumia-trilogia-deitado-mobile-pe.png'});
    if (label==='mobile-deitado') await page.screenshot({timeout:90000,path: SHOT+'/lumia-trilogia-deitado-mobile.png'});
    await page.click('#btn-back'); await page.waitForTimeout(700);
    const backHome = await page.evaluate(() => document.querySelector('#worlds').classList.contains('on'));
    check(label+' voltou aos mundos', backHome);
    await page.click('#btn-home-back'); await page.waitForTimeout(600);
    // Vale 3D deitado
    await page.click('#btn-vale3d');
    await page.waitForTimeout(4200);
    st = await page.evaluate(() => window.__lumiaVale3D && {ready:__lumiaVale3D.ready,camera:__lumiaVale3D.camera,
      pos:__lumiaVale3D.pos, playing:document.body.classList.contains('playing'),
      rect:(()=>{const r=document.querySelector('#vale3d').getBoundingClientRect();
        const o=document.querySelector('#vale3d');return {w:o.offsetWidth,h:o.offsetHeight};})()});
    check(label+' vale3d pronto deitado', !!(st && st.ready && st.playing && st.rect.w>st.rect.h), JSON.stringify(st));
    const hud3 = await page.evaluate(() => {
      const ids=['#v3-joy','#v3-act','#v3-obj','#v3-back','#v3-cam'];
      return ids.map(id=>{const r=document.querySelector(id).getBoundingClientRect();
        return {id,inside:r.left>=-2&&r.top>=-2&&r.right<=innerWidth+2&&r.bottom<=innerHeight+2};});
    });
    check(label+' HUD 3D dentro da tela', hud3.every(h=>h.inside), JSON.stringify(hud3));
    if (label==='mobile-pe') await page.screenshot({timeout:90000,path: SHOT+'/lumia-vale3d-deitado-mobile-pe.png'});
    if (label==='mobile-deitado') await page.screenshot({timeout:90000,path: SHOT+'/lumia-vale3d-deitado-mobile.png'});
    if (label==='desktop') await page.screenshot({timeout:90000,path: SHOT+'/lumia-vale3d-deitado-desktop.png'});
    // missão completa num tamanho; nos outros, andar + interagir
    if (label!=='mobile-deitado') {
      const p0 = await page.evaluate(() => __lumiaVale3D.pos.z);
      await page.keyboard.down('Shift'); await page.keyboard.down('w');
      await page.waitForTimeout(5000);
      await page.keyboard.up('w'); await page.keyboard.up('Shift');
      await page.keyboard.press('e'); await page.waitForTimeout(400);
      const p1 = await page.evaluate(() => __lumiaVale3D.pos.z);
      check(label+' andou no vale', p1 < p0 - 1, p0+'->'+p1);
    }
    if (label==='mobile-deitado') {
      await page.evaluate(() => { window.__eTimer = setInterval(() =>
        dispatchEvent(new KeyboardEvent('keydown', {code:'KeyE'})), 350); });
      await page.keyboard.down('w');
      await page.waitForFunction(() => __lumiaVale3D.mission>=3, null, {timeout:240000}).catch(()=>{});
      await page.keyboard.up('w');
      await page.evaluate(() => clearInterval(window.__eTimer));
    }
    await page.keyboard.press('e'); await page.waitForTimeout(500);
    const fin = await page.evaluate(() => ({mission:__lumiaVale3D.mission, fps:__lumiaVale3D.fps,
      info:__lumiaVale3D.info, quality:__lumiaVale3D.quality, pos:__lumiaVale3D.pos,
      xp:__lumia.prog.xp, items:__lumia.prog.items}));
    if (label==='mobile-deitado') check(label+' missão 3 lanternas', fin.mission>=3 && fin.items.join().includes('Vale 3D'), JSON.stringify(fin));
    console.log('  FPS headless', label, fin.fps, JSON.stringify(fin.info), 'qualidade', fin.quality);
    if (label==='mobile-deitado') await page.screenshot({timeout:90000,path: SHOT+'/lumia-vale3d-deitado-missao.png'});
    // câmeras
    await page.evaluate(()=>document.querySelector('#v3-cam').click()); await page.waitForTimeout(800);
    let cam = await page.evaluate(() => __lumiaVale3D.camera);
    check(label+' primeira pessoa', cam==='primeira', cam);
    if (label==='mobile-deitado') await page.screenshot({timeout:90000,path: SHOT+'/lumia-vale3d-deitado-primeira.png'});
    await page.evaluate(()=>document.querySelector('#v3-cam').click()); await page.waitForTimeout(600);
    cam = await page.evaluate(() => __lumiaVale3D.camera);
    check(label+' livre/foto', cam==='livre', cam);
    await page.evaluate(()=>document.querySelector('#v3-cam').click()); await page.waitForTimeout(400);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth+1);
    check(label+' sem overflow', !overflow);
    check(label+' zero erro console', errors.length===0, errors.slice(0,3).join(' | '));
    await page.evaluate(()=>document.querySelector('#v3-back').click()); await page.waitForTimeout(500);
    const closed = await page.evaluate(() => !document.body.classList.contains('playing'));
    check(label+' fechou e destravou palco', closed);
    await page.close();
  }
  console.log('TOTAL', results.filter(Boolean).length + '/' + results.length);
  await browser.close(); server.close();
  process.exit(results.every(Boolean) ? 0 : 1);
})();
