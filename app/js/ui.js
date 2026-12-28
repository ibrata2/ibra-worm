// IBRA SNAKE — الواجهة، المتجر، الأعلام، التحكم، الأصوات، الأوضاع (فردي/جماعي/أونلاين/تلفزيون)، والتحديث
'use strict';
const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);

/* ---------------- الحفظ ---------------- */
const DEF = { name: '', skin: 'classic', pts: 0, best: 0, games: 0, coins: 0, gems: 0, owned: [], lv: {}, flag: 'iq', lang: 'ar', theme: 'paper', sound: 1, bots: 'normal', diff: 'mid', ctrl: 'stick', quality: 'high', storyLevel: 1, storyMass: 18, arenaLevel: 1, arcadeBest: 0 };
let save = Object.assign({}, DEF);
try { save = Object.assign(save, JSON.parse(localStorage.getItem('ibraworm') || '{}')); } catch (e) { }
function persist() { try { localStorage.setItem('ibraworm', JSON.stringify(save)); } catch (e) { } }
function T(k) { return (TXT[save.lang] || TXT.ar)[k] || TXT.ar[k] || k; }
// ترحيل من النسخة 1.0 (النقاط صارت عملات، والأشكال المفتوحة تبقى)
// v1.3: preserve the completed 12-chapter journeys and the exact old chapter.
if (!save.worldsExpanded) {
  const oldLevel = Math.max(1, Math.trunc(Number(save.storyLevel) || 1));
  save.storyLevel = Math.floor((oldLevel - 1) / 12) * 18 + (oldLevel - 1) % 12 + 1;
  save.worldsExpanded = 1;
  persist();
}
if (!save.migrated) {
  if (save.pts > 0) { save.coins += Math.floor(save.pts / 2); for (const s of SKINS) if (!s.img && s.cost <= save.pts) save.owned.push(s.id); }
  save.migrated = 2; persist();
}
for (const s of SKINS) if (s.cost === 0 && !(s.gems > 0) && !save.owned.includes(s.id)) save.owned.push(s.id);
if (!save.owned.includes(save.skin)) save.skin = 'classic';
const owns = id => save.owned.includes(id);
const lvOf = id => save.lv[id] | 0;
const skName = sk => sk.name[save.lang] || sk.name.ar;

/* ---------------- المنصة ---------------- */
const CAP = window.Capacitor || null;
const PLATFORM = CAP && CAP.getPlatform ? CAP.getPlatform() : (window.ibra ? 'windows' : 'web');
const isTouch = matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window;
if (isTouch) document.body.classList.add('touch');
function openExt(url) {
  if (window.ibra && window.ibra.open) return window.ibra.open(url);
  if (CAP && CAP.isNativePlatform && CAP.isNativePlatform()) { location.href = url; return; }
  window.open(url, '_blank');
}
$$('[data-ext]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); openExt(a.href); }));
function toggleFs() {
  if (window.ibra && window.ibra.toggleFullscreen) return window.ibra.toggleFullscreen();
  if (!document.fullscreenElement) (document.documentElement.requestFullscreen || (() => { })).call(document.documentElement); else document.exitFullscreen();
}
let toastT = 0;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 1600); }

/* ---------------- الأصوات ---------------- */
const AU = {
  ctx: null, master: null, lastEat: 0, boostNode: null,
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); this.master = this.ctx.createGain(); this.master.gain.value = 0.5; this.master.connect(this.ctx.destination); } catch (e) { }
  },
  tone(f, d, type, vol, slide, delay) {
    if (!save.sound || !this.ctx) return;
    const t = this.ctx.currentTime + (delay || 0), o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.2, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + d + 0.02);
  },
  click() { this.tone(660, 0.07, 'triangle', 0.15); },
  eat(v) { const n = performance.now(); if (n - this.lastEat < 45) return; this.lastEat = n; const f = 520 + Math.random() * 380 + Math.min(400, v * 60); this.tone(f, 0.06, 'sine', v > 2 ? 0.16 : 0.07, f * 1.5); },
  coin() { this.tone(1320, 0.07, 'square', 0.06); this.tone(1760, 0.12, 'square', 0.06, null, 0.06); },
  gem() { [1046, 1318, 1568, 2093].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.1, null, i * 0.05)); },
  power() { this.tone(440, 0.25, 'sawtooth', 0.08, 1320); },
  shield() { this.tone(300, 0.3, 'triangle', 0.15, 900); },
  buy() { [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, 0.14, 'triangle', 0.12, null, i * 0.07)); },
  kill(s) { [523, 659, 784, 1046].slice(0, 2 + Math.min(2, s)).forEach((f, i) => this.tone(f, 0.16, 'square', 0.08, null, i * 0.07)); },
  rank() { this.tone(880, 0.12, 'triangle', 0.12); this.tone(1320, 0.18, 'triangle', 0.1, null, 0.09); },
  die() { this.tone(330, 0.6, 'sawtooth', 0.15, 60); this.tone(220, 0.7, 'square', 0.06, 50, 0.05); },
  boost(on) {
    if (!this.ctx || !save.sound) on = false;
    if (on && !this.boostNode) {
      const t = this.ctx.currentTime, len = this.ctx.sampleRate;
      const b = this.ctx.createBuffer(1, len, this.ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const src = this.ctx.createBufferSource(); src.buffer = b; src.loop = true;
      const fl = this.ctx.createBiquadFilter(); fl.type = 'bandpass'; fl.frequency.value = 900; fl.Q.value = 0.8;
      const g = this.ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.06, t + 0.08);
      src.connect(fl); fl.connect(g); g.connect(this.master); src.start();
      this.boostNode = { src, g };
    } else if (!on && this.boostNode) {
      const { src, g } = this.boostNode, t = this.ctx.currentTime;
      g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12); src.stop(t + 0.15);
      this.boostNode = null;
    }
  }
};

/* ---------------- رسم معاينة الشكل ---------------- */
const waiting = new Set();
function whenLoaded(spr, cb) {
  if (!spr.img || spr.ready()) return;
  for (const im of [spr.head, spr.body, spr.tail]) if (!imgReady(im)) { const prev = im.onload; im.onload = () => { if (prev) prev(); cb(); }; }
}
function drawSkinPreview(c, id, lvl, wave) {
  const g = c.getContext('2d'), W = c.width, H = c.height;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
  g.fillStyle = save.theme === 'dark' ? '#0d0c0b' : '#eef0f8'; g.fillRect(0, 0, W, H);
  g.strokeStyle = save.theme === 'dark' ? 'rgba(212,175,55,.08)' : 'rgba(110,130,190,.18)'; g.lineWidth = 1; g.beginPath();
  for (let x = 0; x < W; x += 20) { g.moveTo(x, 0); g.lineTo(x, H); } for (let y = 0; y < H; y += 20) { g.moveTo(0, y); g.lineTo(W, y); } g.stroke();
  const spr = skinSprites(id), sk = spr.sk, r = H * 0.27, ph = wave != null ? wave : 0;
  const n = Math.max(6, Math.floor((W - r * 3.2) / (r * 0.62)));
  const pts = []; for (let i = 0; i < n; i++) pts.push({ x: r * 1.2 + i * r * 0.62, y: H / 2 + Math.sin(i * 0.33 - ph) * H * 0.14 });
  if (lvl >= 2) { for (let i = 0; i < n; i += 2) { const p = pts[i]; g.drawImage(spr.glow, p.x - r * 1.9, p.y - r * 1.9, r * 3.8, r * 3.8); } }
  if (spr.img) {
    if (!spr.ready()) { whenLoaded(spr, () => drawSkinPreview(c, id, lvl, wave)); g.fillStyle = sk.food; for (const p of pts) { g.beginPath(); g.arc(p.x, p.y, r, 0, 6.28); g.fill(); } return; }
    const B = spr.body, k = 2 * r / Math.max(B.naturalWidth, B.naturalHeight);
    for (let i = 0; i < n - 1; i++) {
      const p = pts[i], q = pts[i + 1], a = Math.atan2(q.y - p.y, q.x - p.x), img = i === 0 ? spr.tail : B, t = i < 4 ? 0.6 + i * 0.1 : 1;
      const iw = img.naturalWidth * k * t, ih = img.naturalHeight * k * t;
      g.save(); g.translate(p.x, p.y); g.rotate(a); g.drawImage(img, -iw / 2, -ih / 2, iw, ih); g.restore();
    }
    const h = pts[n - 1], a = Math.atan2(h.y - pts[n - 2].y, h.x - pts[n - 2].x), Hd = spr.head, kh = k * 1.06;
    g.save(); g.translate(h.x, h.y); g.rotate(a); g.drawImage(Hd, r * 1.02 - Hd.naturalWidth * kh, -Hd.naturalHeight * kh / 2, Hd.naturalWidth * kh, Hd.naturalHeight * kh); g.restore();
  } else {
    for (let i = 0; i < n; i++) { const p = pts[i], t = i < 6 ? 0.55 + i / 6 * 0.45 : 1, rr = r * t; g.drawImage(spr.arr[(n - 1 - i) % spr.arr.length], p.x - rr, p.y - rr, rr * 2, rr * 2); }
    const h = pts[n - 1], a = Math.atan2(h.y - pts[n - 2].y, h.x - pts[n - 2].x), hr = r * 1.1;
    if (sk.top) {
      g.save(); g.translate(h.x, h.y); g.rotate(a);
      drawTopHead(g, sk, r); g.restore();
      return;
    }
    g.drawImage(spr.arr[0], h.x - hr, h.y - hr, hr * 2, hr * 2);
    const big = sk.eye === 'big', er = r * (big ? 0.46 : 0.34), sep = big ? 0.75 : 0.62;
    for (const s of [-1, 1]) {
      const ex = h.x + Math.cos(a + s * sep) * r * 0.5, ey = h.y + Math.sin(a + s * sep) * r * 0.5;
      g.fillStyle = '#fff'; g.beginPath(); g.arc(ex, ey, er, 0, 6.28); g.fill(); g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 1.5; g.stroke();
      g.fillStyle = big ? '#e3102e' : '#151515'; g.beginPath(); g.arc(ex + Math.cos(a) * er * 0.4, ey + Math.sin(a) * er * 0.4, er * 0.5, 0, 6.28); g.fill();
    }
  }
  if (lvl >= 3) { g.fillStyle = '#ffe58a'; for (let i = 0; i < 8; i++) { const p = pts[(i * 3) % n]; g.beginPath(); g.arc(p.x + Math.sin(i * 7) * r, p.y - r * 1.1 + Math.cos(i * 5) * 4, 2.2, 0, 6.28); g.fill(); } }
}

/* ---------------- اللغة + القائمة ---------------- */
function applyLang() {
  document.documentElement.lang = save.lang; document.documentElement.dir = save.lang === 'ar' ? 'rtl' : 'ltr';
  $$('[data-t]').forEach(el => { el.textContent = T(el.dataset.t); });
  $('#name').placeholder = T('namePh');
  $('#hint').textContent = isTouch ? T('hintTouch') : T('hintDesk');
  renderMenu(); renderUpdate();
}
function renderMenu() {
  $('#mCoins').textContent = Math.floor(save.coins).toLocaleString(); $('#mGems').textContent = save.gems; $('#mBest').textContent = save.best.toLocaleString();
  $$('.wCoins').forEach(e => e.textContent = Math.floor(save.coins).toLocaleString()); $$('.wGems').forEach(e => e.textContent = save.gems);
  const sk = skinById(save.skin), lv = lvOf(sk.id);
  $('#skName').textContent = skName(sk) + (lv ? ' ' + '★'.repeat(lv) : '');
  const fu = flagUrl(save.flag); const fi = $('#flagImg'); if (fu) { fi.src = fu; fi.style.visibility = ''; } else fi.style.visibility = 'hidden';
}
let menuWave = 0;
$('#skinPrev').onclick = () => openShop();

/* ---------------- المتجر ---------------- */
let shopTab = 'all';
const TABS = ['all', 'snakes', 'birds', 'wild', 'pets', 'cute', 'street', 'space', 'common', 'rare', 'epic', 'legend', 'pattern'];
function openShop() { AU.init(); AU.click(); renderShop(); $('#shopOv').classList.add('on'); }
$('#btnShop').onclick = openShop;
function renderShop() {
  renderMenu();
  const tabs = $('#shopTabs'); tabs.innerHTML = '';
  for (const t of TABS) {
    const b = document.createElement('button'); b.textContent = RARITY[t] ? RARITY[t][save.lang] || RARITY[t].ar : T(t);
    if (RARITY[t]) b.style.color = shopTab === t ? '' : RARITY[t].c;
    if (shopTab === t) b.className = 'on'; b.onclick = () => { shopTab = t; AU.click(); renderShop(); }; tabs.appendChild(b);
  }
  const grid = $('#shopGrid'); grid.innerHTML = '';
  const order = { common: 1, rare: 2, epic: 3, legend: 4, pattern: 0 };
  const list = SKINS.filter(s => shopTab === 'all' || (s.rarity === shopTab || s.category === shopTab)).sort((a, b) => (owns(b.id) - owns(a.id)) || (order[a.rarity] - order[b.rarity]) || (a.cost - b.cost));
  for (const sk of list) {
    const own = owns(sk.id), lv = lvOf(sk.id), eq = save.skin === sk.id, R = RARITY[sk.rarity];
    const d = document.createElement('div'); d.className = 'sk' + (eq ? ' eq' : '');
    const c = document.createElement('canvas'); c.width = 300; c.height = 128; d.appendChild(c);
    d.insertAdjacentHTML('beforeend', `<div class="nm">${skName(sk)}</div><div class="rr" style="color:${R.c}">${R[save.lang] || R.ar}</div><div class="st">${own ? '★'.repeat(lv) + '<span style="opacity:.25">' + '★'.repeat(3 - lv) + '</span>' : ''}</div>`);
    const b2 = document.createElement('div'); b2.className = 'b2';
    if (!own) {
      const bb = document.createElement('button'); bb.className = 'bBuy';
      bb.textContent = `${T('buy')} ${sk.cost.toLocaleString()}🪙${sk.gems ? ' + ' + sk.gems + '💎' : ''}`;
      bb.disabled = save.coins < sk.cost || save.gems < (sk.gems || 0);
      bb.onclick = () => buySkin(sk); b2.appendChild(bb);
    } else {
      const be = document.createElement('button'); be.className = 'bEq'; be.textContent = eq ? T('equipped') : T('equip');
      be.onclick = () => { save.skin = sk.id; persist(); AU.click(); renderShop(); }; b2.appendChild(be);
      const bu = document.createElement('button'); bu.className = 'bUp';
      if (lv >= 3) { bu.textContent = T('maxLv'); bu.disabled = true; }
      else { bu.textContent = `⭐ ${LV_GEMS[lv]}💎`; bu.disabled = save.gems < LV_GEMS[lv]; bu.title = T('upgrade'); bu.onclick = () => upgradeSkin(sk); }
      b2.appendChild(bu);
    }
    d.appendChild(b2); grid.appendChild(d);
    drawSkinPreview(c, sk.id, own ? lv : 0, 0.5);
  }
  $('#shopLv').textContent = `${T('upgrade')}: ${T('lv1')} · ${T('lv2')} · ${T('lv3')}`;
}
function buySkin(sk) {
  if (save.coins < sk.cost || save.gems < (sk.gems || 0)) { toast(T('notEnough')); return; }
  save.coins -= sk.cost; save.gems -= sk.gems || 0; save.owned.push(sk.id); save.skin = sk.id; persist();
  AU.init(); AU.buy(); toast(T('bought')); renderShop();
}
function upgradeSkin(sk) {
  const lv = lvOf(sk.id); if (lv >= 3) return;
  if (save.gems < LV_GEMS[lv]) { toast(T('notEnough')); return; }
  save.gems -= LV_GEMS[lv]; save.lv[sk.id] = lv + 1; persist(); AU.init(); AU.buy(); toast(T('upgraded') + ' ' + '★'.repeat(lv + 1)); renderShop();
}

/* ---------------- الأعلام ---------------- */
$('#btnFlag').onclick = () => {
  AU.init(); AU.click();
  const g = $('#flagGrid'); g.innerHTML = '';
  for (const [id, ar, en] of FLAGS) {
    const b = document.createElement('button'); if (save.flag === id) b.className = 'on';
    const u = flagUrl(id); b.innerHTML = (u ? `<img src="${u}" alt="">` : '<div style="height:44px;font-size:26px">🏳️</div>') + (save.lang === 'ar' ? ar : en);
    b.onclick = () => { save.flag = id; persist(); AU.click(); renderMenu(); $('#flagOv').classList.remove('on'); };
    g.appendChild(b);
  }
  $('#flagOv').classList.add('on');
};

/* ---------------- الإعدادات ---------------- */
const SETTINGS = [
  ['lang', 'lang', [['ar', 'العربية'], ['en', 'English']]],
  ['theme', 'theme', [['paper', 'themePaper'], ['dark', 'themeDark']]],
  ['sound', 'sound', [[1, 'on'], [0, 'off']]],
  ['bots', 'bots', [['few', 'few'], ['normal', 'normal'], ['many', 'many']]],
  ['diff', 'diff', [['easy', 'easy'], ['mid', 'mid'], ['hard', 'hard']]],
  ['ctrl', 'control', [['stick', 'ctrlStick'], ['follow', 'ctrlFollow']]],
  ['quality', 'quality', [['high', 'qHigh'], ['low', 'qLow']]],
];
function renderSettings() {
  const box = $('#setList'); box.innerHTML = '';
  for (const [key, label, opts] of SETTINGS) {
    const row = document.createElement('div'); row.className = 'opt';
    row.innerHTML = `<span>${T(label)}</span>`;
    const seg = document.createElement('div'); seg.className = 'seg';
    for (const [v, l] of opts) {
      const b = document.createElement('button'); b.textContent = TXT.ar[l] ? T(l) : l; if (save[key] == v) b.className = 'on';
      b.onclick = () => { AU.init(); save[key] = v; persist(); AU.click(); if (key === 'lang') applyLang(); if (key === 'quality') resize(); renderSettings(); };
      seg.appendChild(b);
    }
    row.appendChild(seg); box.appendChild(row);
  }
}
$('#btnSet').onclick = () => { AU.init(); AU.click(); renderSettings(); $('#setOv').classList.add('on'); };
$('#btnAbout').onclick = () => { AU.init(); AU.click(); $('#aVer').textContent = 'v' + appVersion(); $('#aboutOv').classList.add('on'); };
$$('[data-close]').forEach(b => b.onclick = () => { AU.click(); b.closest('.ov').classList.remove('on'); });

/* ---------------- الشاشة ---------------- */
const cv = $('#cv'), ctx = cv.getContext('2d');
let W = 0, H = 0, DPR = 1;
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, save.quality === 'low' ? 1 : 2);
  W = innerWidth; H = innerHeight; cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
}
addEventListener('resize', resize); resize();

/* ---------------- الجلسات ---------------- */
// S = { kind: solo|arcade|host|client, G, net, views:[{pid,cam}], respawnAt:{} }
let S = null, demo = null, demoCam = { x: 0, y: 0, z: 0 }, paused = false;
const BOTS = { few: 12, normal: 22, many: 34 }, DIFF = { easy: 0.25, mid: 0.5, hard: 0.85 };
function newDemo() { demo = new Game({ bots: 22, skill: 0.6, humans: [] }); }
newDemo();
const myName = () => ($('#name').value || '').trim().slice(0, 16) || (save.lang === 'ar' ? 'إبرا' : 'IBRA');
function me() { return { name: myName(), skin: save.skin, flag: save.flag, lvl: lvOf(save.skin) }; }

function enterGame() {
  paused = false; input.ang = null; input.boost = false; input.turnQueue=[];
  $('#btnAgain').textContent = T(S.net ? 'returnRoom' : S.kind === 'story' ? 'retryStage' : 'again');
  $('#menu').classList.add('hide'); $('#hud').classList.remove('hide');$('#btnRestartLocal').classList.toggle('hide',!['solo','story'].includes(S.kind));$('#touchDpad').classList.toggle('hide',!['solo','story'].includes(S.kind)); $('#tvLobby').classList.remove('on');
  $$('.ov').forEach(o => o.classList.remove('on'));
  const multi = S.views.length > 1;
  $('#stats').classList.toggle('hide', multi); $('#mini').classList.toggle('hide', multi);
  $('#roomTag').style.display = S.kind === 'host' || S.kind === 'client' ? 'block' : 'none';
  document.body.classList.toggle('multi', multi);
  const h = $('#hint'); h.classList.remove('off'); clearTimeout(h._t); h._t = setTimeout(() => h.classList.add('off'), 5000);
  if (multi) h.classList.add('off');
}
function startStory() {
  AU.init(); AU.click(); save.name = myName(); persist();
  const level = Math.max(1, Math.trunc(Number(save.storyLevel) || 1));
  const mass = clamp(Number(save.storyMass) || 18, 18, 380);
  const G = new Game({ mode: 'story', humans: [{ pid: 1, ...me() }], foodTarget: 0, bots: 0 });
  G.story = new StoryStage(G, level, mass);
  S = { kind: 'story', G, views: [{ pid: 1, cam: camAt(G.player) }], respawnAt: {} };
  enterGame();
  paused = true;
  const st = G.story, language = save.lang === 'ar' ? 0 : 1;
  $('#storyTitle').textContent = T('storyStage') + ' ' + level + ' · ' + st.chapter.title[language] + (st.bossEvent?' · ★ '+T('eventBoss'):'');
  $('#storyPlot').textContent = st.plot[language];
  $('#storyGoal').textContent = st.label(G)+' · '+zoneLabel(st.biome)+(st.darkness?' · '+T('darkness'):'')+(st.bossEvent?' · '+T('eventBoss'):'');
  $('#storyOv').classList.add('on');
  $('#btnStoryGo').focus();
}
function finishStoryStage(G) {
  const { story, player } = G;
  const unlocked = [...story.rewards].filter(id => !owns(id));
  save.owned.push(...unlocked);
  save.coins += 15 + Math.min(story.level, 80) * 3 + player.coins * 5;
  save.gems += player.gems + (story.bonus ? 2 : 1);
  if (story.bonus) {
    save.skin = player.skin;
    save.lv[player.skin] = player.lvl;
  }
  save.storyMass = Math.min(380, Math.max(18, player.mass * 0.7));
  save.storyLevel = story.level + 1;
  startStory();
  toast(unlocked.length ? T('storyGift') + ' ' + unlocked.map(id => skName(skinById(id))).join(' · ') : T('storyCleared'));
}
$('#btnStory').onclick = startStory;
$('#btnStoryGo').onclick = () => { $('#storyOv').classList.remove('on'); paused = false; $('#btnStoryGo').blur(); };
$('#btnStoryExit').onclick = () => toMenu();
function startSolo() {
  AU.init(); AU.click(); save.name = myName(); persist();
  const G = new Game({ humans: [Object.assign({ pid: 1 }, me())], bots: BOTS[save.bots] || 22, skill: DIFF[save.diff] != null ? DIFF[save.diff] : 0.5 });
  G.arcadeEaten=0;G.arcadeScore=0;
  applySoloWorld(G, Math.max(1,Math.trunc(Number(save.arenaLevel)||1)));
  S = { kind: 'solo', G, views: [{ pid: 1, cam: camAt(G.humans[0]) }], respawnAt: {} };
  enterGame();
}
function applySoloWorld(G,level){
  G.arena=new SoloWorld(level,G);
  G.food=G.food.filter(f=>!f.nat);G.rebuild();
  const R=rngFrom(G.seed+level*713);
  for(let i=0;i<G.foodTarget;i++)G.spawnFood(R);
  G.rebuild();
}
function advanceSoloWorld(G){
  const level=G.arena.level+1;
  save.arenaLevel=level;save.coins+=25+Math.min(level,50)*2;persist();
  applySoloWorld(G,level);
  toast(T('biomeCleared')+' · '+G.arena.biome.name[save.lang==='ar'?0:1]);
}
const camAt = w => ({ x: w ? w.x : 0, y: w ? w.y : 0, z: 0 });
function toMenu() {
  AU.boost(false);
  if (S && S.net) { try { S.net.close(); } catch (e) { } }
  S = null; paused = false;
  $('#hud').classList.add('hide'); $$('.ov').forEach(o => o.classList.remove('on'));
  if (arcade.on) { showTvLobby(); return; }
  $('#menu').classList.remove('hide'); renderMenu();
}
function togglePause(force) {
  if ($('#storyOv').classList.contains('on')) return;
  if (!S || S.kind === 'host' || S.kind === 'client') return; // أونلاين ما يتوقف
  const P = myWorm(); if (S.kind === 'solo' && (!P || !P.alive)) return;
  paused = force != null ? force : !paused; $('#pauseOv').classList.toggle('on', paused); if (paused) AU.boost(false);
}
$('#btnPlay').onclick = startSolo;
$('#btnAgain').onclick = () => playAgain();
$('#btnMenu').onclick = toMenu; $('#btnQuit').onclick = toMenu;
$('#btnResume').onclick = () => togglePause(false);
$('#btnRestartLocal').onclick=()=>{if(S?.kind==='solo'||S?.kind==='story')playAgain()};
const updateMute=()=>{$('#btnMute').textContent=save.sound?'🔊':'🔇';$('#btnMute').setAttribute('aria-label',save.sound?T('sound')+' '+T('off'):T('sound')+' '+T('on'))};
$('#btnMute').onclick=()=>{save.sound=save.sound?0:1;persist();if(!save.sound)AU.boost(false);updateMute()};
updateMute(); $('#btnPause').onclick = () => { if (S && (S.kind === 'host' || S.kind === 'client')) toMenu(); else togglePause(true); };
$('#btnFs').onclick = toggleFs;
$('#name').value = save.name || '';
$('#name').addEventListener('keydown', e => { if (e.key === 'Enter') startSolo(); e.stopPropagation(); });

function myWorm() {
  if (!S) return null;
  if (S.kind === 'client') return S.G ? S.G.player : null;
  return S.G.humans.find(w => w.pid === 1) || null;
}
function playAgain() {
  $('#deadOv').classList.remove('on');
  if (!S) return startSolo();
  if (S.kind === 'solo') return startSolo();
  if (S.kind === 'story') return startStory();
  if (S.kind === 'host') { const w = S.G.addHuman(Object.assign({ pid: 1 }, me())); S.views[0].cam = camAt(w); return; }
  if (S.kind === 'client') { toast(T('returningRoom')); S.net.respawn(); return; }
}

/* ---------------- الموت والأرباح ---------------- */
function fmtTime(s) { s = Math.floor(s); return Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0'); }
function earn(peak, kills, coins, gems) {
  const earned = coins * 5 + Math.floor(peak / 4) + kills * 10;
  save.coins += earned; save.gems += gems; save.games++;
  const len = Math.floor(peak * 10), newBest = len > save.best; if (newBest) save.best = len;
  persist(); return { earned, len, newBest };
}
function showDeath(st, killer, coins, gems, time) {
  AU.boost(false); AU.die();
  const r = earn(st.peak, st.kills, coins, gems);
  $('#dWhy').textContent = killer ? `${T('killedBy')} «${killer}»` : T('hitWall');
  $('#dLen').textContent = r.len.toLocaleString(); $('#dKills').textContent = st.kills; $('#dRank').textContent = st.bestRank < 99 ? '#' + st.bestRank : '-';
  $('#dTime').textContent = fmtTime(time);
  let extra = `${T('earned')} +${r.earned.toLocaleString()} 🪙` + (gems ? ` · +${gems} 💎` : '');
  if (r.newBest) extra = T('newBest') + ' · ' + extra;
  $('#dExtra').textContent = extra;
  const session = S;
  setTimeout(() => { if (S === session && !(myWorm() && myWorm().alive)) $('#deadOv').classList.add('on'); }, 900);
}

/* ---------------- الواجهة أثناء اللعب ---------------- */
let hudT = 0;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function isMine(w) { return S && (S.kind === 'client' ? w === S.G.player : !!w.pid); }
function updateHUD() {
  const G = S.G, P = myWorm();
  if (S.views.length === 1) {
    const st = P ? P.stats : null;
    $('#sLen').textContent = (P && P.alive ? P.len : st ? Math.floor(st.peak * 10) : 0).toLocaleString();
    $('#sMore').textContent = `${T('kills')}: ${P ? P.stats.kills : 0} · ${T('rank')}: ${P && P.rank ? P.rank : '-'}/${G.total || 0} · 🪙 ${P ? P.coins : 0}` + (P && P.gems ? ` · 💎 ${P.gems}` : '');
    if (G.story) {
      const st = G.story, bosses = G.worms.filter(w => w.ai && w.alive).length;
      $('#sMore').textContent = st.chapter.title[save.lang === 'ar' ? 0 : 1] + ' · ' + (st.cleared ? T('biomeGate') : st.label(G));
    }
    if(G.arena)$('#sMore').textContent=G.arena.biome.name[save.lang==='ar'?0:1]+' · '+T('biomeLevel')+' '+G.arena.level+' · '+G.arena.label(G).split(' · ').slice(-1)[0]+' · 🪙 '+(P?.coins||0);
    $('#sScore').textContent=G.arena?T('arcadeScore')+' '+(G.arcadeScore||0)+' · '+T('best')+' '+(save.arcadeBest||0)+' · '+T('speedRank')+' '+(1+Math.floor((G.arcadeEaten||0)/10)):G.story?T('arcadeScore')+' '+(P?.stageScore||0)+(G.story.bossEvent?' · ★':''):'';
    $('#sScore').classList.toggle('hide',!G.arena&&!G.story);
    let pw = '';
    if (P && P.alive && P.shield) pw += `<div style="color:#8fd4ff">🛡️ ${T('pShield').replace(/[🛡️!]/g, '').trim()}</div>`;
    if (P && P.alive && P.magnetT > 0) pw += `<div style="color:#ff8a95">🧲 ${Math.ceil(P.magnetT)}</div>`;
    $('#pw').innerHTML = pw;
  } else $('#pw').innerHTML = '';
  let h = `<h4>${T('leaderboard')}</h4>`;
  G.board.forEach((w, i) => { const fu = flagUrl(w.flag); h += `<div class="l${isMine(w) ? ' me' : ''}"><span>${i + 1}. ${fu ? `<img src="${fu}" style="width:16px;height:11px;vertical-align:middle;border-radius:2px"> ` : ''}${esc(w.name)}</span><b>${w.len.toLocaleString()}</b></div>`; });
  if (P && P.alive && P.rank > 10) h += `<div class="l me"><span>${P.rank}. ${esc(P.name)}</span><b>${P.len.toLocaleString()}</b></div>`;
  $('#board').innerHTML = h;
  if (S.kind === 'host') $('#roomTag').innerHTML = `${T('room')}: <bdi dir="ltr">${S.code}</bdi> · 👥 ${Object.keys(S.net.clients).length + 1} · ${T('copyCode')}`;
  if (S.kind === 'client') $('#roomTag').innerHTML = `${T('room')}: <bdi dir="ltr">${esc(S.code)}</bdi> · ${T('copyCode')}`;
  if (S.views.length === 1) {
    const m = $('#mini'), g = m.getContext('2d'), SZ = m.width, k = SZ / 2 / (G.story ? STORY_EDGE * 1.45 : WORLD_R);
    g.clearRect(0, 0, SZ, SZ);
    g.fillStyle = 'rgba(14,12,10,.55)'; g.beginPath(); g.arc(SZ / 2, SZ / 2, SZ / 2 - 2, 0, 6.28); g.fill();
    g.strokeStyle = 'rgba(229,40,62,.8)'; g.lineWidth = 3; g.stroke();
    if(G.arena){g.fillStyle=G.arena.biome.accent;for(const z of G.arena.zones){g.globalAlpha=z.visited?.4:.9;g.beginPath();g.arc(SZ/2+z.x*k,SZ/2+z.y*k,z.r*k,0,TAU);g.fill()}g.globalAlpha=1;}
    if (G.story) {
      g.fillStyle = G.story.world.wall;
      for (const b of G.story.walls) g.fillRect(SZ / 2 + b.x * k, SZ / 2 + b.y * k, b.w * k, b.h * k);
      const p = G.story.portal; g.fillStyle = G.story.cleared ? '#7aff91' : '#aaa';
      g.fillRect(SZ / 2 + p.x * k - 3, SZ / 2 + p.y * k - 3, 6, 6);
      if(G.story.pairs)for(const z of G.story.pairs){g.fillStyle='#b694ff';g.beginPath();g.arc(SZ/2+z.x*k,SZ/2+z.y*k,4,0,TAU);g.fill()}
      if(G.story.specials)for(const it of G.story.specials){g.fillStyle=it.type==='gold'?'#ffe184':it.type==='switch'?'#74e4ff':'#65efaa';g.beginPath();g.arc(SZ/2+it.x*k,SZ/2+it.y*k,4,0,TAU);g.fill()}
      if(G.story.objective==='beacons')for(const b of G.story.beacons){g.fillStyle=b.visited?'#7aff9188':'#ffe184';g.beginPath();g.arc(SZ/2+b.x*k,SZ/2+b.y*k,5,0,TAU);g.fill()}
    }
    for (const w of G.worms) {
      if (!w.alive || w === P || (w.mass < 300 && !w.human)) continue;
      g.fillStyle = w.human ? 'rgba(58,168,255,.9)' : 'rgba(255,255,255,.45)'; g.beginPath(); g.arc(SZ / 2 + w.x * k, SZ / 2 + w.y * k, 2 + Math.min(6, w.mass / 600), 0, 6.28); g.fill();
    }
    if (P && P.alive) { g.fillStyle = '#f5d77a'; g.beginPath(); g.arc(SZ / 2 + P.x * k, SZ / 2 + P.y * k, 7, 0, 6.28); g.fill(); g.strokeStyle = '#000'; g.lineWidth = 2; g.stroke(); }
  }
}
// أجزاء الشاشة للعب الجماعي
function layout(n) {
  if (n <= 1) return [{ x: 0, y: 0, w: W, h: H }];
  if (n === 2) return W >= H ? [{ x: 0, y: 0, w: W / 2, h: H }, { x: W / 2, y: 0, w: W / 2, h: H }] : [{ x: 0, y: 0, w: W, h: H / 2 }, { x: 0, y: H / 2, w: W, h: H / 2 }];
  const a = []; for (let i = 0; i < n; i++) a.push({ x: (i % 2) * W / 2, y: Math.floor(i / 2) * H / 2, w: W / 2, h: H / 2 }); return a;
}
function drawViewHud(vp, w, pid, G) {
  const pad = 10, col = arcade.on && arcade.players[pid] ? arcade.players[pid].color : ['#f5d77a', '#f5d77a', '#3ad1f0', '#ff8a1f', '#b05bff'][pid];
  ctx.save(); ctx.beginPath(); ctx.rect(vp.x, vp.y, vp.w, vp.h); ctx.clip();
  ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.strokeRect(vp.x + 1.5, vp.y + 1.5, vp.w - 3, vp.h - 3);
  const name = w ? w.name : (arcade.players[pid] || {}).name || T('player') + ' ' + pid;
  ctx.font = '900 18px "Cairo", sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  const txt = `${name}  ${w && w.alive ? w.len.toLocaleString() : ''}` + (w && w.alive && w.shield ? '  🛡️' : '') + (w && w.alive && w.magnetT > 0 ? '  🧲' + Math.ceil(w.magnetT) : '');
  const tw = ctx.measureText(txt).width;
  ctx.fillStyle = 'rgba(14,12,10,.7)'; ctx.fillRect(vp.x + pad, vp.y + pad, tw + 20, 32);
  ctx.fillStyle = col; ctx.fillText(txt, vp.x + pad + 10, vp.y + pad + 4);
  const ra = S.respawnAt[pid];
  if ((!w || !w.alive) && ra) {
    ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(vp.x, vp.y, vp.w, vp.h);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; ctx.font = '900 30px "Cairo", sans-serif';
    ctx.fillText(`${T('respawnIn')} ${Math.max(1, Math.ceil(ra - G.t))}`, vp.x + vp.w / 2, vp.y + vp.h / 2);
  }
  ctx.restore();
}

/* ---------------- التحكم ---------------- */
const input = { ang: null, boost: false, keys: {}, mx: 0, my: 0, mouse: false };
addEventListener('mousemove', e => { input.mouse = true; input.mx = e.clientX; input.my = e.clientY; });
cv.addEventListener('mousedown', () => { AU.init(); if (S) input.boost = true; });
addEventListener('mouseup', () => { input.boost = false; });
addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => {
  if (arcade.on && !e.isTrusted) return;
  input.keys[e.code] = true;
  if (e.code === 'Space') { input.boost = true; e.preventDefault(); }
  if (/^Arrow/.test(e.code) && S) e.preventDefault();
  if (arcade.on) { arcadeKey(1, e.code, true); return; }
  if (e.code === 'Escape' || e.code === 'KeyP') { const o = [...$$('.ov.on')].find(x => x.id !== 'deadOv' && x.id !== 'pauseOv'); if (o) dismissOverlay(o); else togglePause(); }
  if (e.code === 'F11') { e.preventDefault(); toggleFs(); }
  if (e.code === 'Enter' && !S && !$$('.ov.on').length && document.activeElement !== $('#name')) startSolo();
  if (e.code === 'Enter' && S && $('#deadOv').classList.contains('on')) playAgain();
});
const queuedAngles={ArrowUp:-Math.PI/2,KeyW:-Math.PI/2,ArrowDown:Math.PI/2,KeyS:Math.PI/2,ArrowLeft:Math.PI,KeyA:Math.PI,ArrowRight:0,KeyD:0};
function queueTurn(angle){
 if(!S||paused||!['story','solo'].includes(S.kind))return;
 const q=input.turnQueue||(input.turnQueue=[]);if(q.length<2&&(q.length===0||q[q.length-1]!==angle))q.push(angle);
 input.mouse=false;input.ang=angle;
}
addEventListener('keydown',e=>{if(!e.repeat&&Object.hasOwn(queuedAngles,e.code))queueTurn(queuedAngles[e.code])});
document.querySelectorAll('#touchDpad button').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();AU.init();queueTurn(Number(b.dataset.angle))}));
addEventListener('keyup', e => { input.keys[e.code] = false; if (e.code === 'Space') input.boost = false; if (arcade.on) arcadeKey(1, e.code, false); });

const stick = $('#stick'), stickDot = stick.querySelector('i');
let stickId = null, sx = 0, sy = 0, boostTouch = null;
cv.addEventListener('touchstart', e => {
  AU.init();
  if (!S) return;
  for (const t of e.changedTouches) {
    if (save.ctrl === 'follow') {
      if (stickId === null) { stickId = t.identifier; input.ang = Math.atan2(t.clientY - H / 2, t.clientX - W / 2); }
      else { boostTouch = t.identifier; input.boost = true; }
    } else {
      if (t.clientX < W * 0.6 && stickId === null) { stickId = t.identifier; sx = t.clientX; sy = t.clientY; stick.style.display = 'block'; stick.style.left = sx + 'px'; stick.style.top = sy + 'px'; stickDot.style.transform = ''; }
      else if (t.clientX >= W * 0.6) { boostTouch = t.identifier; input.boost = true; }
    }
  }
  e.preventDefault();
}, { passive: false });
cv.addEventListener('touchmove', e => {
  for (const t of e.changedTouches) {
    if (t.identifier !== stickId) continue;
    if (save.ctrl === 'follow') { input.ang = Math.atan2(t.clientY - H / 2, t.clientX - W / 2); continue; }
    const dx = t.clientX - sx, dy = t.clientY - sy, d = Math.hypot(dx, dy);
    if (d > 6) input.ang = Math.atan2(dy, dx);
    const k = Math.min(1, 45 / (d || 1)); stickDot.style.transform = `translate(${dx * k}px,${dy * k}px)`;
  }
  e.preventDefault();
}, { passive: false });
function touchEnd(e) {
  for (const t of e.changedTouches) {
    if (t.identifier === stickId) { stickId = null; stick.style.display = 'none'; }
    if (t.identifier === boostTouch) { boostTouch = null; input.boost = false; }
  }
}
cv.addEventListener('touchend', touchEnd); cv.addEventListener('touchcancel', touchEnd);
const bb = $('#boostBtn');
bb.addEventListener('touchstart', e => { e.preventDefault(); AU.init(); input.btnBoost = true; bb.classList.add('on'); }, { passive: false });
bb.addEventListener('touchend', e => { e.preventDefault(); input.btnBoost = false; bb.classList.remove('on'); });
bb.addEventListener('touchcancel', () => { input.btnBoost = false; bb.classList.remove('on'); });

function keyAng(U, D, L, R) {
  if (!(U || D || L || R)) return null;
  const x = (R ? 1 : 0) - (L ? 1 : 0), y = (D ? 1 : 0) - (U ? 1 : 0);
  return x || y ? Math.atan2(y, x) : null;
}
// يرجع {ang, boost} لكل لاعب محلي
function controlsFor(pid, np) {
  const k = input.keys; let ang = null, boost = false;
  const pads = navigator.getGamepads ? [...navigator.getGamepads()].filter(Boolean) : [];
  const padOf = p => { if (np === 1) return pads; const order = np === 2 ? [2] : [3, 4]; const i = order.indexOf(p); return i >= 0 && pads[i] ? [pads[i]] : []; };
  for (const gp of padOf(pid)) {
    const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
    if (Math.hypot(ax, ay) > 0.35) ang = Math.atan2(ay, ax);
    if ((gp.buttons[0] && gp.buttons[0].pressed) || (gp.buttons[7] && gp.buttons[7].value > 0.3) || (gp.buttons[5] && gp.buttons[5].pressed)) boost = true;
  }
  if (pid === 1) {
    const a = np === 1 ? keyAng(k.ArrowUp || k.KeyW, k.ArrowDown || k.KeyS, k.ArrowLeft || k.KeyA, k.ArrowRight || k.KeyD) : keyAng(k.KeyW, k.KeyS, k.KeyA, k.KeyD);
    if (a != null) { ang = a; input.mouse = false; }
    if (ang == null && input.ang != null && isTouch) ang = input.ang;
    if (ang == null && input.mouse) {
      const vp = layout(np)[0]; ang = Math.atan2(input.my - (vp.y + vp.h / 2), input.mx - (vp.x + vp.w / 2));
    }
    boost = boost || (np === 1 ? input.boost : (input.boost && !k.Enter)) || !!input.btnBoost || !!k.ShiftLeft;
  } else if (pid === 2 && np >= 2) {
    const a = keyAng(k.ArrowUp, k.ArrowDown, k.ArrowLeft, k.ArrowRight); if (a != null) ang = a;
    boost = boost || !!k.Enter || !!k.NumpadEnter || !!k.ShiftRight || !!k.Numpad0;
  }
  return { ang, boost };
}
let padStartPrev = false;
function readControls() {
  const G = S.G;
  const pads = navigator.getGamepads ? [...navigator.getGamepads()].filter(Boolean) : [];
  const st = pads.some(p => p.buttons[9] && p.buttons[9].pressed); if (st && !padStartPrev) togglePause(); padStartPrev = st;
  if (S.kind === 'arcade') {
    for (const v of S.views) {
      const w = G.humans.find(h => h.pid === v.pid); if (!w || !w.alive) continue;
      const a = arcade.input[v.pid] || {}; if (a.ang != null) w.want = a.ang; w.boost = !!a.boost;
    }
    return;
  }
  const np = S.views.length;
  for (const v of S.views) {
    const w = S.kind === 'client' ? G.player : G.humans.find(h => h.pid === v.pid);
    if (!w || !w.alive) continue;
    const c = controlsFor(v.pid, np);
    const queued=S.kind==='story'||S.kind==='solo';
    if(queued&&!input.mouse){
      const q=input.turnQueue||[];
      if(q.length&&(!(w.turnUntil>G.t)||Math.abs(angDiff(w.want,w.ang))<.25)){w.want=q.shift();w.turnUntil=G.t+.22;}
      else if(!q.length&&!(w.turnUntil>G.t)&&c.ang!=null)w.want=c.ang;
    }else{if(input.mouse&&queued)input.turnQueue=[];if(c.ang!=null)w.want=c.ang;}
    w.boost = c.boost;
    if (S.kind === 'client') { S.myAng = w.want; S.myBoost = c.boost; }
  }
  const P = myWorm(); AU.boost(!!(P && P.alive && P.boosting && S.views.length === 1));
}

/* ---------------- الحلقة ---------------- */
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  const ro = { theme: save.theme, quality: save.quality };
  if (S && S.G) {
    const G = S.G;
    if (!paused) {
      readControls();
      if (S.kind === 'client') S.net.update(dt, S.myAng, S.myBoost);
      if (!S) { requestAnimationFrame(frame); return; }
      G.step(dt);
      if (G.story?.update(G)) { finishStoryStage(G); requestAnimationFrame(frame); return; }
      if(G.arena&&(G.arcadeScore||0)>(save.arcadeBest||0)){save.arcadeBest=G.arcadeScore;persist()}
      if (G.arena?.update(G)) advanceSoloWorld(G);
      if (S.kind === 'host') S.net.update(dt);
      handleEvents(G);
      // رجوع اللاعبين بالجماعي/التلفزيون
      for (const pid in S.respawnAt) if (G.t >= S.respawnAt[pid]) {
        delete S.respawnAt[pid];
        const info = arcadeHuman(+pid);
        if (info) { const w = G.addHuman(info); const v = S.views.find(x => x.pid === +pid); if (v) v.cam = camAt(w); }
      }
    }
    const vps = layout(S.views.length);
    S.views.forEach((v, i) => {
      const w = S.kind === 'client' ? G.player : G.humans.find(h => h.pid === v.pid);
      G.render(ctx, vps[i], w && w.alive ? w : null, v.cam, Object.assign({ zoomMul: S.views.length > 2 ? 1.25 : S.views.length > 1 ? 1.1 : 1 }, ro));
      if (S.views.length > 1) drawViewHud(vps[i], w, v.pid, G);
    });
    hudT -= dt; if (hudT <= 0) { hudT = 0.2; updateHUD(); }
  } else {
    demo.step(dt); demo.events.length = 0;
    const f = demo.board[0]; if (f && (!demoCam.f || !demoCam.f.alive)) demoCam.f = f;
    demo.render(ctx, { x: 0, y: 0, w: W, h: H }, demoCam.f, demoCam, ro);
    menuWave += dt * 2.5;
    if (!$('#menu').classList.contains('hide')) drawSkinPreview($('#skinPrev'), save.skin, lvOf(save.skin), menuWave);
  }
  requestAnimationFrame(frame);
}
function handleEvents(G) {
  const one = S.views.length === 1;
  for (const ev of G.events) {
    const mine = ev.w && isMine(ev.w);
    if (!mine) continue;
    if (ev.type === 'eat') { if (one) AU.eat(ev.v); }
    else if (ev.type === 'coin') AU.coin();
    else if (ev.type === 'gem') AU.gem();
    else if (ev.type === 'power') AU.power();
    else if (ev.type === 'shieldUsed') { AU.shield(); vib(ev.w.pid, 120); }
    else if (ev.type === 'kill') { AU.kill(ev.streak); vib(ev.w.pid, 60); }
    else if (ev.type === 'rank') AU.rank();
    else if (ev.type === 'dead') {
      const w = ev.w;
      if (S.kind === 'solo' || S.kind === 'story' || (S.kind === 'host' && w.pid === 1)) showDeath(w.stats, ev.killer ? ev.killer.name : null, w.coins, w.gems, G.t - w.stats.start);
      else if (S.kind === 'arcade') {
        AU.die(); vib(w.pid, 300);
        if (w.pid === 1) earn(w.stats.peak, w.stats.kills, w.coins, w.gems);
        S.respawnAt[w.pid] = G.t + 3;
      }
    }
  }
  G.events.length = 0;
}

/* ---------------- أونلاين ---------------- */
let roomAttempt = null;
const onlineOverlay = $('#onOv'), codeInput = $('#codeIn');
function setRoomBusy(busy) {
  $('#btnCreate').disabled = $('#btnJoin').disabled = codeInput.disabled = busy;
}
function openOnline() {
  AU.init(); AU.click(); save.name = myName(); persist();
  codeInput.placeholder = T('joinCode');
  codeInput.setAttribute('aria-label', T('joinCode'));
  onlineOverlay.classList.add('on');
  $('#onMsg').textContent = T('onlineHelp');
}
function closeOnline() {
  const attempt = roomAttempt;
  roomAttempt = null;
  if (attempt) {
    clearTimeout(attempt.timer);
    if (attempt.net) attempt.net.close();
  }
  setRoomBusy(false);
  onlineOverlay.classList.remove('on');
}
function dismissOverlay(overlay) {
  if (overlay.id === 'storyOv') toMenu();
  else if (overlay === onlineOverlay) closeOnline();
  else overlay.classList.remove('on');
}
function endRoomAttempt(attempt, message) {
  if (roomAttempt !== attempt) return;
  roomAttempt = null;
  clearTimeout(attempt.timer);
  setRoomBusy(false);
  $('#onMsg').textContent = message;
}
async function connectRoom(code, broker) {
  if (roomAttempt) return;
  AU.click();
  const attempt = {};
  roomAttempt = attempt;
  setRoomBusy(true);
  $('#onMsg').textContent = T(code ? 'waitingInit' : 'connecting');
  try {
    const mq = await netConnect(broker);
    if (roomAttempt !== attempt) { mq.close(); return; }
    if (!code) {
      code = roomCode(mq.bi);
      const G = new Game({ mode: 'host', humans: [{ pid: 1, ...me() }], bots: 14, foodTarget: 2200, skill: DIFF[save.diff] ?? 0.5 });
      const net = new NetHost(G, mq, code, myName());
      mq.onclose = () => { if (S?.net === net) { toast(T('connFail')); toMenu(); } };
      S = { kind: 'host', G, net, code, views: [{ pid: 1, cam: camAt(G.humans[0]) }], respawnAt: {} };
      endRoomAttempt(attempt, '');
      enterGame();
      toast(T('shareCode'));
      return;
    }
    const net = new NetClient(mq, code, me());
    attempt.net = net;
    function failJoin(key) {
      if (roomAttempt !== attempt) return;
      endRoomAttempt(attempt, T(key));
      net.close();
    }
    attempt.timer = setTimeout(() => failJoin('roomMissing'), 8000);
    net.onInit = G => {
      if (S?.net === net) { S.views[0].cam = camAt(G.player); input.ang = null; input.boost = false; return; }
      if (roomAttempt !== attempt) return;
      S = { kind: 'client', G, net, code, views: [{ pid: 1, cam: camAt(G.player) }], respawnAt: {} };
      endRoomAttempt(attempt, '');
      enterGame();
    };
    net.onDead = m => {
      if (S?.net !== net) return;
      const st = Object.assign({ kills: 0, peak: 10, bestRank: 99 }, m.st || {});
      showDeath(st, m.killer, m.coins | 0, m.gems | 0, (st.deadAt || 0) - (st.start || 0));
    };
    net.onFull = () => failJoin('roomFull');
    net.onBye = () => {
      if (S?.net === net) { toast(T('hostLeft')); toMenu(); }
      else failJoin('roomMissing');
    };
    mq.onclose = () => {
      if (S?.net === net) { toast(T('connFail')); toMenu(); }
      else failJoin('connFail');
    };
    net.join();
  } catch (e) { endRoomAttempt(attempt, T('connFail')); }
}
$('#btnOnline').onclick = openOnline;
$('#btnOnClose').onclick = closeOnline;
$('#btnCreate').onclick = () => connectRoom();
$('#btnJoin').onclick = () => {
  const code = codeInput.value.replace(/[٠-٩۰-۹]/g, digit => String(digit.charCodeAt(0) & 15)).trim().toUpperCase();
  const broker = Number(code.slice(-1));
  if (!/^[A-HJ-NP-Z2-9]{4}[0-9]$/.test(code) || broker >= BROKERS.length) {
    $('#onMsg').textContent = T('invalidCode');
    codeInput.focus();
    return;
  }
  connectRoom(code, broker);
};
codeInput.addEventListener('keydown', e => {
  if (e.key === 'Escape') { e.stopPropagation(); closeOnline(); }
  else if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); $('#btnJoin').click(); }
  else e.stopPropagation();
});
$('#roomTag').onclick = async () => {
  if (!S?.code) return;
  const code = S.code;
  try {
    if (!navigator.clipboard) throw new Error('clipboard unavailable');
    await navigator.clipboard.writeText(code);
    toast(T('codeCopied'));
  } catch (e) {
    const field = document.createElement('textarea');
    field.value = code;
    field.style.position = 'fixed';
    field.style.opacity = '0';
    document.body.appendChild(field);
    field.select();
    let copied = false;
    try { copied = document.execCommand('copy'); } catch (error) { }
    field.remove();
    toast(copied ? T('codeCopied') : code);
  }
};

/* ---------------- التلفزيون (IBRA ARCADE) ---------------- */
// داخل تطبيق IBRA ARCADE: الموبايلات جويستكات — {ibraPlayers}, {ibraPad:{p,code,down}}, {ibraAxis:{p,x,y}}
const arcade = { on: /[?&]arcade/.test(location.search), players: {}, input: {}, skins: {} };
if (arcade.on) document.body.classList.add('arcade');
function showTvLobby() {
  $('#menu').classList.add('hide'); $('#tvLobby').classList.add('on'); renderTvLobby();
}
function renderTvLobby() {
  const box = $('#tvPl'); box.innerHTML = '';
  for (let p = 1; p <= 4; p++) {
    const pl = arcade.players[p], d = document.createElement('div');
    if (pl) {
      if (!arcade.skins[p]) arcade.skins[p] = SKINS[(p * 7 + 3) % SKINS.length].id;
      d.style.borderColor = pl.color; d.innerHTML = `<b style="color:${pl.color}">${esc(pl.name)}</b>`;
      const c = document.createElement('canvas'); c.width = 300; c.height = 90; d.appendChild(c);
      d.insertAdjacentHTML('beforeend', `<div class="msg">${skName(skinById(arcade.skins[p]))}</div>`);
      drawSkinPreview(c, arcade.skins[p], 0, 0.5);
    } else d.innerHTML = `<b style="opacity:.35">${T('player')} ${p}</b><div class="msg">${T('waitingPlayers')}</div>`;
    box.appendChild(d);
  }
}
function arcadeHuman(p) { const pl = arcade.players[p]; if (!pl) return null; return { pid: p, name: pl.name, skin: arcade.skins[p] || 'classic', flag: p === 1 ? save.flag : 'none', lvl: 0 }; }
function startArcade() {
  const ids = Object.keys(arcade.players).map(Number).sort();
  if (!ids.length) ids.push(1), arcade.players[1] = { name: T('player') + ' 1', color: '#f5d77a' };
  const humans = ids.map(arcadeHuman);
  const G = new Game({ humans, bots: 16, skill: 0.45, respawn: true });
  S = { kind: 'arcade', G, views: ids.map(p => ({ pid: p, cam: camAt(G.humans.find(h => h.pid === p)) })), respawnAt: {} };
  enterGame();
}
function arcadeKey(p, code, down) {
  const inp = arcade.input[p] || (arcade.input[p] = {});
  if (code === 'Space' || code === 'KeyW') inp.boost = down;
  if (/^Arrow/.test(code)) { inp.k = inp.k || {}; inp.k[code] = down; const k = inp.k; const a = keyAng(k.ArrowUp, k.ArrowDown, k.ArrowLeft, k.ArrowRight); if (a != null) inp.ang = a; }
  if (!down) return;
  if (!S) {
    if (code === 'Space' || code === 'Enter') startArcade();
    if (code === 'KeyE' || code === 'KeyQ') { const i = SKINS.findIndex(s => s.id === arcade.skins[p]); arcade.skins[p] = SKINS[(i + (code === 'KeyE' ? 1 : -1) + SKINS.length) % SKINS.length].id; renderTvLobby(); }
  } else if (code === 'Escape') toMenu();
}
function vib(p, ms) { if (arcade.on && p) try { parent.postMessage({ ibraVibrate: { p, ms } }, '*'); } catch (e) { } }
addEventListener('message', e => {
  const d = e.data || {};
  if (d.ibraPlayers) {
    const was = arcade.on; arcade.on = true; document.body.classList.add('arcade'); arcade.players = d.ibraPlayers;
    if (!was && !S) showTvLobby(); else if (!S) renderTvLobby();
    if (S && S.kind === 'arcade') { // لاعب جديد دخل أثناء اللعب
      for (const p in arcade.players) if (!S.views.find(v => v.pid === +p) && S.views.length < 4) { const w = S.G.addHuman(arcadeHuman(+p)); S.views.push({ pid: +p, cam: camAt(w) }); S.views.sort((a, b) => a.pid - b.pid); }
    }
  }
  if (d.ibraPad) { arcade.on = true; arcadeKey(d.ibraPad.p, d.ibraPad.code, d.ibraPad.down); }
  if (d.ibraAxis) { const a = d.ibraAxis, inp = arcade.input[a.p] || (arcade.input[a.p] = {}); if (Math.hypot(a.x, a.y) > 0.3) inp.ang = Math.atan2(a.y, a.x); }
});
if (arcade.on) showTvLobby();
try { if (parent !== window) parent.postMessage({ ibraWantPlayers: 1 }, '*'); } catch (e) { }

/* ---------------- موبايل: زر الرجوع والخلفية ---------------- */
if (CAP && CAP.Plugins) {
  try { CAP.Plugins.StatusBar && CAP.Plugins.StatusBar.hide(); } catch (e) { }
  try {
    CAP.Plugins.App && CAP.Plugins.App.addListener('backButton', () => {
      const o = [...$$('.ov.on')].find(x => x.id !== 'deadOv' && x.id !== 'pauseOv'); if (o) { dismissOverlay(o); return; }
      if (S) { const P = myWorm(); if (P && P.alive && S.kind !== 'host' && S.kind !== 'client') { if (paused) toMenu(); else togglePause(true); } else toMenu(); return; }
      CAP.Plugins.App.exitApp();
    });
    CAP.Plugins.App && CAP.Plugins.App.addListener('pause', () => togglePause(true));
  } catch (e) { }
}
document.addEventListener('visibilitychange', () => { if (document.hidden) togglePause(true); });

/* ---------------- فحص التحديثات ---------------- */
const REPO_API = 'https://api.github.com/repos/ibrata2/ibra-worm/releases/latest';
const UPD = { state: 'checking', latest: null, url: null, assets: {}, p: 0 };
function appVersion() { return (window.ibra && window.ibra.version) || window.APP_VERSION || '0.0.0'; }
function verCmp(a, b) { const pa = a.replace(/^v/, '').split('.').map(Number), pb = b.replace(/^v/, '').split('.').map(Number); for (let i = 0; i < 3; i++) { const d = (pa[i] || 0) - (pb[i] || 0); if (d) return d > 0 ? 1 : -1; } return 0; }
function renderUpdate() {
  const v = appVersion();
  for (const el of $$('.upd')) {
    el.classList.remove('new', 'ok', 'fail', 'busy'); el.onclick = null;
    if (UPD.state === 'checking') el.textContent = `v${v} · ${T('upChecking')}`;
    else if (UPD.state === 'latest') { el.classList.add('ok'); el.textContent = `v${v} · ${T('upLatest')}`; }
    else if (UPD.state === 'new') { el.classList.add('new'); el.textContent = `${T('upNew')}: v${UPD.latest} — ${T(canSelfUpdate() ? 'upInstall' : 'upDownload')}`; el.onclick = startUpdate; }
    else if (UPD.state === 'downloading') { el.classList.add('new', 'busy'); el.textContent = `${T('upDownloading')} v${UPD.latest}… ${UPD.p >= 0 ? Math.round(UPD.p * 100) + '%' : ''}`; el.style.setProperty('--p', Math.max(0, UPD.p)); }
    else if (UPD.state === 'installing') { el.classList.add('new', 'busy'); el.textContent = T('upInstalling'); el.style.setProperty('--p', 1); }
    else if (UPD.state === 'allow') { el.classList.add('new'); el.textContent = T('upAllow'); el.onclick = startUpdate; }
    else if (UPD.state === 'error') { el.classList.add('new'); el.textContent = T('upErr'); el.onclick = startUpdate; }
    else { el.classList.add('fail'); el.textContent = `v${v} · ${T('upFail')}`; }
  }
}
async function checkUpdate() {
  if (arcade.on) return;
  UPD.state = 'checking'; renderUpdate();
  try {
    const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 8000);
    const r = await fetch(REPO_API, { headers: { Accept: 'application/vnd.github+json' }, signal: ctl.signal, cache: 'no-store' });
    clearTimeout(to); if (!r.ok) throw new Error('http ' + r.status);
    const j = await r.json(); const tag = (j.tag_name || '').replace(/^v/, ''); if (!tag) throw new Error('no tag');
    UPD.latest = tag;
    const want = PLATFORM === 'android' ? /android\.apk$/i : PLATFORM === 'ios' ? /\.ipa$/i : /setup\.exe$/i;
    const asset = (j.assets || []).find(a => want.test(a.name));
    UPD.url = asset ? asset.browser_download_url : j.html_url;
    for (const a of j.assets || []) {
      if (/setup\.exe$/i.test(a.name)) UPD.assets.setup = a.browser_download_url;
      else if (/portable\.exe$/i.test(a.name)) UPD.assets.portable = a.browser_download_url;
      else if (/android\.apk$/i.test(a.name)) UPD.assets.apk = a.browser_download_url;
    }
    UPD.state = verCmp(tag, appVersion()) > 0 ? 'new' : 'latest';
  } catch (e) { UPD.state = 'fail'; }
  renderUpdate();
}
function updPlugin() { return CAP && CAP.isNativePlatform && CAP.isNativePlatform() && PLATFORM === 'android' ? (CAP.registerPlugin ? CAP.registerPlugin('IbraUpdate') : CAP.Plugins.IbraUpdate) : null; }
function canSelfUpdate() { return (window.ibra && window.ibra.update && UPD.assets.setup) || (PLATFORM === 'android' && UPD.assets.apk && updPlugin()); }
let updListen = false;
async function startUpdate() {
  if (UPD.state === 'downloading' || UPD.state === 'installing') return;
  if (!canSelfUpdate()) return openExt(UPD.url);
  const prog = p => { UPD.p = p; UPD.state = p >= 1 ? 'installing' : 'downloading'; renderUpdate(); };
  UPD.state = 'downloading'; UPD.p = 0; renderUpdate();
  try {
    if (window.ibra && window.ibra.update) {
      if (!updListen) { window.ibra.onUpdateProgress(prog); updListen = true; }
      await window.ibra.update({ setup: UPD.assets.setup, portable: UPD.assets.portable || UPD.assets.setup });
      UPD.state = 'installing'; renderUpdate();
    } else {
      const pl = updPlugin();
      if (!updListen) { try { await pl.addListener('progress', d => prog(d.p)); } catch (e) { } updListen = true; }
      const r = await pl.install({ url: UPD.assets.apk });
      if (r && r.needPermission) { UPD.state = 'allow'; renderUpdate(); return; }
      UPD.state = 'new'; renderUpdate();
    }
  } catch (e) { console.warn('update', e); UPD.state = 'error'; renderUpdate(); }
}

applyLang();
checkUpdate();
requestAnimationFrame(frame);
