// فحص آلي: يفتح اللعبة، يلعب بدودة آلية، ويصوّر — node test/autoplay.js [out-dir]
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const out = process.argv[2] || '.';
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('file://' + path.resolve(__dirname, '../app/index.html')); await p.waitForTimeout(1200);
  await p.screenshot({ path: out + '/menu.png' });
  await p.evaluate(() => { save.pts = 999999; startGame(); });
  // نخلي اللاعب يلعب وحده بذكاء المنافسين
  const r = await p.evaluate(() => {
    const P = G.player; P.ai = { t: 0, skill: 0.95, aggro: 0.6, wander: 0 };
    const t0 = performance.now(); let steps = 0;
    for (let i = 0; i < 60 * 90 && G.state === 'play'; i++) { G.step(1 / 60); steps++; }
    return { state: G.state, mass: P.mass.toFixed(0), kills: G.stats.kills, rank: G.rank, worms: G.worms.length, food: G.food.length, ms: ((performance.now() - t0) / steps).toFixed(2) };
  });
  console.log(JSON.stringify(r));
  await p.waitForTimeout(600);
  await p.screenshot({ path: out + '/play.png' });
  await p.evaluate(() => { G.player.mass = 2500; G.player.ai = { t: 0, skill: 0.95, aggro: 0.6, wander: 0 }; for (let i = 0; i < 400; i++) G.step(1 / 60); G.player.ai = null; });
  await p.waitForTimeout(600);
  await p.screenshot({ path: out + '/big.png' });
  await p.evaluate(() => { save.theme = 'dark'; G.player.boost = true; });
  await p.waitForTimeout(500);
  await p.screenshot({ path: out + '/dark.png' });
  await p.evaluate(() => { G.kill(G.player, G.worms.find(w => !w.player && w.alive)); });
  await p.waitForTimeout(1600);
  await p.screenshot({ path: out + '/dead.png' });
  console.log('ERR', JSON.stringify(errs));
  await b.close();
})();
