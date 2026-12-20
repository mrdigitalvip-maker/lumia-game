const { launch } = require('./harness');
(async () => {
  const { server, browser, url, SHOT } = await launch();
  const results = [];
  const check = (n, ok, x='') => { results.push(ok); console.log(ok?'PASS':'FAIL', n, x); };
  const fps = page => page.evaluate(() => new Promise(res => {
    let n=0; const t0=performance.now();
    const tick=()=>{n++; if(performance.now()-t0<2500) requestAnimationFrame(tick);
      else res(Math.round(n/((performance.now()-t0)/1000)*10)/10);};
    requestAnimationFrame(tick);
  }));
  for (const [label, vp] of [['mobile',{width:390,height:844}],['janela',{width:644,height:583}],['desktop',{width:1366,height:768}]]) {
    const page = await browser.newPage({ viewport: vp });
    const errors = [];
    page.on('console', m => { if (m.type()==='error') errors.push(m.text()); });
    page.on('pageerror', e => errors.push(String(e)));
    await page.goto(url);
    await page.waitForTimeout(1500);
    await page.evaluate(() => localStorage.setItem('lumia-v3', JSON.stringify({
      custom:{name:'Bruno',style:'ronin',trim:'#ffb37a',hair:'#7a3049',cape:'#1e1236',cloth:'#4a1f2c',acc:'lenco'}})));
    await page.reload(); await page.waitForTimeout(1500);
    await page.click('#btn-vale3d');
    await page.waitForTimeout(3500);
    const st = await page.evaluate(() => window.__lumiaVale3D && {ready:__lumiaVale3D.ready,camera:__lumiaVale3D.camera,mission:__lumiaVale3D.mission});
    check(label+' vale3d pronto', !!(st && st.ready), JSON.stringify(st));
    if (label==='mobile') await page.screenshot({path: SHOT+'/lumia-vale3d-terceira.png'});
    // andar em terceira pessoa (W = frente)
    await page.keyboard.down('w'); await page.waitForTimeout(1600); await page.keyboard.up('w');
    // primeira pessoa
    await page.click('#v3-cam'); await page.waitForTimeout(700);
    let cam = await page.evaluate(() => __lumiaVale3D.camera);
    check(label+' primeira pessoa', cam==='primeira', cam);
    if (label==='mobile') await page.screenshot({path: SHOT+'/lumia-vale3d-primeira.png'});
    await page.keyboard.down('w'); await page.waitForTimeout(900); await page.keyboard.up('w');
    // livre/foto
    await page.click('#v3-cam'); await page.waitForTimeout(700);
    cam = await page.evaluate(() => __lumiaVale3D.camera);
    check(label+' livre/foto', cam==='livre', cam);
    await page.click('#v3-cam'); await page.waitForTimeout(500);
    // missão: andar até lanternas e acender (E repetido andando)
    for (let i=0;i<44;i++) {
      const m = await page.evaluate(() => __lumiaVale3D.mission);
      if (m>=3) break;
      await page.keyboard.press('e');
      await page.keyboard.down('Shift'); await page.keyboard.down('w');
      await page.waitForTimeout(850);
      await page.keyboard.up('w'); await page.keyboard.up('Shift');
    }
    await page.keyboard.press('e'); await page.waitForTimeout(400);
    const fin = await page.evaluate(() => ({mission:__lumiaVale3D.mission, xp:__lumia.prog.xp,
      items:__lumia.prog.items, feats:__lumia.prog.feats}));
    check(label+' missão 3 lanternas + XP/prêmio', fin.mission>=3 && fin.xp>=200 && fin.items.join().includes('Vale 3D'), JSON.stringify(fin));
    const f = await fps(page);
    check(label+' FPS 3D (headless software)', f>10, String(f));
    const st2 = await page.evaluate(() => ({fps:__lumiaVale3D.fps, quality:__lumiaVale3D.quality}));
    console.log('  estado:', JSON.stringify(st2));
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth+1);
    check(label+' sem overflow', !overflow);
    check(label+' zero erro console', errors.length===0, errors.slice(0,3).join(' | '));
    await page.click('#v3-back'); await page.waitForTimeout(500);
    const back = await page.evaluate(() => document.querySelector('#home').classList.contains('on'));
    check(label+' voltou pra home', back);
    await page.close();
  }
  const pass = results.filter(Boolean).length;
  console.log(`\n${pass}/${results.length} checks`);
  await browser.close(); server.close();
  process.exit(pass===results.length?0:1);
})().catch(e=>{console.error(e);process.exit(2);});
