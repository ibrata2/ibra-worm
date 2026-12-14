// فحص آلي: يفتح اللعبة ويجرّب الأوضاع ويصوّر — node test/autoplay.js [out-dir]
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const out = process.argv[2] || '.';
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_/.test(m.text())) errs.push(m.text()); });
  await p.goto('file://' + path.resolve(__dirname, '../app/index.html')); await p.waitForTimeout(1500);
  await p.screenshot({ path: out + '/menu.png' });
  // المتجر
  await p.evaluate(() => { save.coins = 50000; save.gems = 40; openShop(); }); await p.waitForTimeout(800);
  await p.screenshot({ path: out + '/shop.png' });
  await p.evaluate(() => { buySkin(skinById('dragon')); upgradeSkin(skinById('dragon')); upgradeSkin(skinById('dragon')); upgradeSkin(skinById('dragon')); $('#shopOv').classList.remove('on'); $('#btnFlag').click(); });
  await p.waitForTimeout(300); await p.screenshot({ path: out + '/flags.png' });
  await p.evaluate(() => { $('#flagOv').classList.remove('on'); startSolo(); });
  const r = await p.evaluate(() => {
    const G = S.G, P = G.humans[0]; P.ai = { t: 0, skill: 0.95, aggro: 0.6, wander: 0 };
    const t0 = performance.now(); let n = 0;
    for (let i = 0; i < 60 * 60 && P.alive; i++) { G.step(1 / 60); n++; }
    P.ai = null;
    return { alive: P.alive, mass: P.mass | 0, coins: P.coins, gems: P.gems, shield: P.shield, mag: P.magnetT > 0, items: G.items.length, ms: ((performance.now() - t0) / n).toFixed(2) };
  });
  console.log('solo', JSON.stringify(r));
  await p.evaluate(() => { const P = S.G.humans[0]; if (!P.alive) { S.G.addHuman(Object.assign({ pid: 1 }, me())); } const Q = S.G.humans[0]; Q.mass = 900; Q.shield = true; Q.magnetT = 8; Q.resetTrail(); });
  await p.waitForTimeout(1500);
  await p.screenshot({ path: out + '/play.png' });
  await p.evaluate(() => toMenu());
  await p.locator('#btnOnline').click();
  await p.locator('#btnCreate').waitFor();
  await p.locator('#codeIn').fill('XXXXX');
  await p.locator('#btnJoin').click();
  await p.evaluate(() => {
    if ($('#onMsg').textContent !== T('invalidCode')) throw new Error('Invalid room code was accepted');
  });
  await p.locator('#btnOnClose').click();
  await p.evaluate(() => { toMenu(); window.postMessage({ ibraPlayers: { 1: { name: 'ابراهيم', color: '#f5c542' }, 2: { name: 'علي', color: '#3ad1f0' } } }, '*'); });
  await p.waitForTimeout(800);
  await p.screenshot({ path: out + '/tvlobby.png' });
  await p.evaluate(() => { window.postMessage({ ibraPad: { p: 1, code: 'Space', down: true } }, '*'); });
  await p.waitForTimeout(300);
  await p.evaluate(() => { window.postMessage({ ibraPad: { p: 1, code: 'Space', down: false } }, '*'); window.postMessage({ ibraAxis: { p: 2, x: 1, y: 0 } }, '*'); });
  await p.waitForTimeout(1500);
  await p.screenshot({ path: out + '/tvgame.png' });
  console.log('ERR', JSON.stringify(errs));
  await b.close();
})();
