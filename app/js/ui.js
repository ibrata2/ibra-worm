// IBRA WORM — الواجهة، التحكم، الأصوات، الحفظ، والتحديث
'use strict';
const $ = s => document.querySelector(s);

/* ---------------- الحفظ ---------------- */
const DEF = { name: '', skin: 'classic', pts: 0, best: 0, games: 0, lang: 'ar', theme: 'paper', sound: 1, bots: 'normal', diff: 'mid', ctrl: 'stick', quality: 'high' };
let save = Object.assign({}, DEF);
try { save = Object.assign(save, JSON.parse(localStorage.getItem('ibraworm') || '{}')); } catch (e) { }
function persist() { try { localStorage.setItem('ibraworm', JSON.stringify(save)); } catch (e) { } }
function T(k) { return (TXT[save.lang] || TXT.ar)[k] || TXT.ar[k] || k; }
const unlockedSkin = sk => save.pts >= sk.cost;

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
document.querySelectorAll('[data-ext]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); openExt(a.href); }));
function toggleFs() {
  if (window.ibra && window.ibra.toggleFullscreen) return window.ibra.toggleFullscreen();
  if (!document.fullscreenElement) (document.documentElement.requestFullscreen || (() => { })).call(document.documentElement); else document.exitFullscreen();
}

/* ---------------- الأصوات (مولّدة، بدون ملفات) ---------------- */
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

/* ---------------- اللغة ---------------- */
function applyLang() {
  document.documentElement.lang = save.lang; document.documentElement.dir = save.lang === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-t]').forEach(el => { el.textContent = T(el.dataset.t); });
  $('#name').placeholder = T('namePh');
  $('#hint').textContent = isTouch ? T('hintTouch') : T('hintDesk');
  renderSkin(); renderUpdate(); renderMenuStats();
}

/* ---------------- اختيار الشكل ---------------- */
let skinIdx = Math.max(0, SKINS.findIndex(s => s.id === save.skin));
function renderSkin() {
  const sk = SKINS[skinIdx], c = $('#skinPrev'), g = c.getContext('2d');
  const W = c.width, H = c.height;
  g.clearRect(0, 0, W, H);
  g.fillStyle = save.theme === 'dark' ? '#0d0c0b' : '#eef0f8'; g.fillRect(0, 0, W, H);
  g.strokeStyle = save.theme === 'dark' ? 'rgba(212,175,55,.08)' : 'rgba(110,130,190,.18)'; g.lineWidth = 1; g.beginPath();
  for (let x = 0; x < W; x += 20) { g.moveTo(x, 0); g.lineTo(x, H); } for (let y = 0; y < H; y += 20) { g.moveTo(0, y); g.lineTo(W, y); } g.stroke();
  const spr = skinSprites(sk.id), r = 22, n = 34, ph = performance.now() / 400;
  const pts = []; for (let i = 0; i < n; i++) { const x = 40 + i * 10.5; pts.push({ x, y: H / 2 + Math.sin(i * 0.28 - ph) * 16 }); }
  // الراس على اليمين
  for (let i = 0; i < n; i++) { const p = pts[i], k = i < 6 ? 0.55 + i / 6 * 0.45 : 1, rr = r * k; g.drawImage(spr.arr[(n - 1 - i) % spr.arr.length], p.x - rr, p.y - rr, rr * 2, rr * 2); }
  const h = pts[n - 1], a = Math.atan2(h.y - pts[n - 2].y, h.x - pts[n - 2].x), hr = r * 1.1;
  g.drawImage(spr.arr[0], h.x - hr, h.y - hr, hr * 2, hr * 2);
  const big = sk.eye === 'big', er = r * (big ? 0.46 : 0.34), sep = big ? 0.75 : 0.62;
  for (const s of [-1, 1]) {
    const ex = h.x + Math.cos(a + s * sep) * r * 0.5, ey = h.y + Math.sin(a + s * sep) * r * 0.5;
    g.fillStyle = '#fff'; g.beginPath(); g.arc(ex, ey, er, 0, 6.28); g.fill(); g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 1.5; g.stroke();
    g.fillStyle = big ? '#e3102e' : '#151515'; g.beginPath(); g.arc(ex + Math.cos(a) * er * 0.4, ey + Math.sin(a) * er * 0.4, er * 0.5, 0, 6.28); g.fill();
  }
  if (!unlockedSkin(sk)) { g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, 0, W, H); g.font = '900 34px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🔒', W / 2, H / 2); }
  const name = sk.name[save.lang] || sk.name.ar;
  $('#skInfo').innerHTML = unlockedSkin(sk) ? `${name} <span style="color:var(--mute);font-size:12px">(${skinIdx + 1}/${SKINS.length})</span>`
    : `${name} <div class="lock">🔒 ${T('needPts')} ${sk.cost.toLocaleString()} ${T('pts')}</div>`;
  $('#btnPlay').disabled = false;
}
function moveSkin(d) {
  AU.init(); AU.click();
  skinIdx = (skinIdx + d + SKINS.length) % SKINS.length;
  if (unlockedSkin(SKINS[skinIdx])) { save.skin = SKINS[skinIdx].id; persist(); }
  renderSkin();
}
$('#skPrev').onclick = () => moveSkin(save.lang === 'ar' ? 1 : -1);
$('#skNext').onclick = () => moveSkin(save.lang === 'ar' ? -1 : 1);
function renderMenuStats() { $('#mBest').textContent = save.best.toLocaleString(); $('#mPts').textContent = Math.floor(save.pts).toLocaleString(); }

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
      b.onclick = () => { AU.init(); save[key] = v; persist(); AU.click(); if (key === 'lang') applyLang(); if (key === 'theme') renderSkin(); renderSettings(); };
      seg.appendChild(b);
    }
    row.appendChild(seg); box.appendChild(row);
  }
}
$('#btnSet').onclick = () => { AU.init(); AU.click(); renderSettings(); $('#setOv').classList.add('on'); };
$('#btnAbout').onclick = () => { AU.init(); AU.click(); $('#aVer').textContent = 'v' + appVersion(); $('#aboutOv').classList.add('on'); };
document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => { AU.click(); b.closest('.ov').classList.remove('on'); });

/* ---------------- اللعبة والحلقة ---------------- */
const cv = $('#cv'), ctx = cv.getContext('2d');
let W = 0, H = 0, DPR = 1;
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, save.quality === 'low' ? 1 : 2);
  W = innerWidth; H = innerHeight; cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
}
addEventListener('resize', resize); resize();

let G = null, demo = null, paused = false, mode = 'menu';
const BOTS = { few: 12, normal: 22, many: 34 }, DIFF = { easy: 0.25, mid: 0.5, hard: 0.85 };

function newDemo() {
  demo = new Game({ bots: 20, skill: 0.6, name: 'IBRA', skin: SKINS[(Math.random() * SKINS.length) | 0].id });
  const p = demo.player; p.ai = { t: 0, skill: 0.9, aggro: 0.5, wander: 0 }; p.mass = 300 + Math.random() * 400;
}
newDemo();

function startGame() {
  AU.init(); AU.click();
  const name = ($('#name').value || '').trim().slice(0, 16) || (save.lang === 'ar' ? 'إبرا' : 'IBRA');
  save.name = name; if (!unlockedSkin(SKINS[skinIdx])) { skinIdx = Math.max(0, SKINS.findIndex(s => s.id === save.skin && unlockedSkin(s))); }
  save.skin = SKINS[skinIdx].id; persist();
  G = new Game({ name, skin: save.skin, bots: BOTS[save.bots] || 22, skill: DIFF[save.diff] != null ? DIFF[save.diff] : 0.5 });
  window.G = G; paused = false; mode = 'play'; input.ang = null; input.boost = false;
  $('#menu').classList.add('hide'); $('#hud').classList.remove('hide');
  $('#deadOv').classList.remove('on'); $('#pauseOv').classList.remove('on');
  const h = $('#hint'); h.classList.remove('off'); clearTimeout(h._t); h._t = setTimeout(() => h.classList.add('off'), 5000);
}
function toMenu() {
  AU.boost(false); G = null; window.G = null; mode = 'menu'; paused = false;
  $('#hud').classList.add('hide'); $('#deadOv').classList.remove('on'); $('#pauseOv').classList.remove('on'); $('#menu').classList.remove('hide');
  renderSkin(); renderMenuStats();
}
function togglePause(force) {
  if (mode !== 'play' || !G || G.state !== 'play') return;
  paused = force != null ? force : !paused; $('#pauseOv').classList.toggle('on', paused); if (paused) AU.boost(false);
}
$('#btnPlay').onclick = startGame; $('#btnAgain').onclick = startGame; $('#btnMenu').onclick = toMenu; $('#btnQuit').onclick = toMenu;
$('#btnResume').onclick = () => togglePause(false); $('#btnPause').onclick = () => togglePause(true); $('#btnFs').onclick = toggleFs;
$('#name').value = save.name || '';
$('#name').addEventListener('keydown', e => { if (e.key === 'Enter') startGame(); e.stopPropagation(); });

function fmtTime(s) { s = Math.floor(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
function onDead() {
  AU.boost(false); AU.die();
  const st = G.stats, len = Math.floor(st.peak * 10);
  const earned = Math.floor(st.peak) + st.kills * 20;
  const before = SKINS.filter(unlockedSkin).length;
  save.pts += earned; save.games++;
  const newBest = len > save.best; if (newBest) save.best = len;
  persist();
  const unlockedNow = SKINS.filter(unlockedSkin).slice(before);
  $('#dWhy').textContent = st.killer ? `${T('killedBy')} «${st.killer}»` : T('hitWall');
  $('#dLen').textContent = len.toLocaleString(); $('#dKills').textContent = st.kills; $('#dRank').textContent = st.bestRank < 99 ? '#' + st.bestRank : '-';
  $('#dTime').textContent = fmtTime(G.deadAt);
  let extra = `${T('earned')} +${earned.toLocaleString()} ${T('pts')}`;
  if (newBest) extra = T('newBest') + ' · ' + extra;
  if (unlockedNow.length) extra += ` · 🎉 ${T('newSkin')} ${unlockedNow.map(s => s.name[save.lang] || s.name.ar).join('، ')}`;
  $('#dExtra').textContent = extra;
  setTimeout(() => { if (G && G.state === 'dead') $('#deadOv').classList.add('on'); }, 900);
}

/* ---------------- الواجهة أثناء اللعب ---------------- */
let hudT = 0;
function updateHUD() {
  const P = G.player;
  $('#sLen').textContent = (P.alive ? P.len : Math.floor(G.stats.peak * 10)).toLocaleString();
  $('#sMore').textContent = `${T('kills')}: ${G.stats.kills} · ${T('rank')}: ${G.rank || '-'}/${G.total || 0}`;
  let h = `<h4>${T('leaderboard')}</h4>`;
  G.board.forEach((w, i) => { h += `<div class="l${w.player ? ' me' : ''}"><span>${i + 1}. ${esc(w.name)}</span><b>${w.len.toLocaleString()}</b></div>`; });
  if (P.alive && G.rank > 10) h += `<div class="l me"><span>${G.rank}. ${esc(P.name)}</span><b>${P.len.toLocaleString()}</b></div>`;
  $('#board').innerHTML = h;
  // الخريطة الصغيرة
  const m = $('#mini'), g = m.getContext('2d'), S = m.width, k = S / 2 / WORLD_R;
  g.clearRect(0, 0, S, S);
  g.fillStyle = 'rgba(14,12,10,.55)'; g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 2, 0, 6.28); g.fill();
  g.strokeStyle = 'rgba(229,40,62,.8)'; g.lineWidth = 3; g.stroke();
  for (const w of G.worms) {
    if (!w.alive || w.player || w.mass < 300) continue;
    g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.arc(S / 2 + w.x * k, S / 2 + w.y * k, 2 + Math.min(6, w.mass / 600), 0, 6.28); g.fill();
  }
  if (P.alive) { g.fillStyle = '#f5d77a'; g.beginPath(); g.arc(S / 2 + P.x * k, S / 2 + P.y * k, 7, 0, 6.28); g.fill(); g.strokeStyle = '#000'; g.lineWidth = 2; g.stroke(); }
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------------- التحكم ---------------- */
const input = { ang: null, boost: false, keys: {}, mx: 0, my: 0, mouse: false };
addEventListener('mousemove', e => { input.mouse = true; input.mx = e.clientX; input.my = e.clientY; });
cv.addEventListener('mousedown', e => { AU.init(); if (mode === 'play') input.boost = true; });
addEventListener('mouseup', () => { input.boost = false; });
addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => {
  input.keys[e.code] = true;
  if (e.code === 'Space') { input.boost = true; e.preventDefault(); }
  if (e.code === 'Escape' || e.code === 'KeyP') { if ($('#setOv').classList.contains('on') || $('#aboutOv').classList.contains('on')) { $('#setOv').classList.remove('on'); $('#aboutOv').classList.remove('on'); } else togglePause(); }
  if (e.code === 'F11') { e.preventDefault(); toggleFs(); }
  if (e.code === 'Enter' && mode === 'menu' && document.activeElement !== $('#name')) startGame();
  if (e.code === 'Enter' && G && G.state === 'dead' && $('#deadOv').classList.contains('on')) startGame();
});
addEventListener('keyup', e => { input.keys[e.code] = false; if (e.code === 'Space') input.boost = false; });

// اللمس
const stick = $('#stick'), stickDot = stick.querySelector('i');
let stickId = null, sx = 0, sy = 0, boostTouch = null;
cv.addEventListener('touchstart', e => {
  AU.init();
  if (mode !== 'play') return;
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

function readControls(dt) {
  const P = G.player; if (!P.alive) return;
  let ang = null, boost = input.boost || !!input.btnBoost;
  // يد التحكم
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  for (const gp of pads) {
    if (!gp) continue;
    const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
    if (Math.hypot(ax, ay) > 0.35) ang = Math.atan2(ay, ax);
    if ((gp.buttons[0] && gp.buttons[0].pressed) || (gp.buttons[7] && gp.buttons[7].value > 0.3) || (gp.buttons[5] && gp.buttons[5].pressed)) boost = true;
    if (gp.buttons[9] && gp.buttons[9].pressed && !input.padStart) togglePause(); input.padStart = gp.buttons[9] && gp.buttons[9].pressed;
  }
  // الكيبورد
  const k = input.keys, L = k.ArrowLeft || k.KeyA, R = k.ArrowRight || k.KeyD, U = k.ArrowUp || k.KeyW, D = k.ArrowDown || k.KeyS;
  if (L || R || U || D) {
    if ((U || D) && !(L || R)) ang = U ? -Math.PI / 2 : Math.PI / 2;
    else if ((U || D) && (L || R)) ang = Math.atan2(U ? -1 : D ? 1 : 0, L ? -1 : 1);
    else ang = P.want + (R ? 3.4 : -3.4) * dt;
    input.mouse = false;
  }
  if (ang == null && input.ang != null && isTouch) ang = input.ang;
  if (ang == null && input.mouse) ang = Math.atan2(input.my - H / 2, input.mx - W / 2);
  if (ang != null) P.want = ang;
  P.boost = boost;
  AU.boost(P.boosting);
}

/* ---------------- الحلقة ---------------- */
let last = performance.now(), menuSkinT = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  const ro = { theme: save.theme, quality: save.quality };
  if (mode === 'play' && G) {
    if (!paused) {
      if (G.state === 'play') readControls(dt);
      G.step(dt);
      for (const ev of G.events) {
        if (ev.type === 'eat') AU.eat(ev.v);
        else if (ev.type === 'kill') AU.kill(ev.streak);
        else if (ev.type === 'rank') AU.rank();
        else if (ev.type === 'dead') onDead();
      }
      G.events.length = 0;
    }
    withDpr(() => G.render(ctx, W, H, ro));
    hudT -= dt; if (hudT <= 0) { hudT = 0.2; updateHUD(); }
  } else {
    demo.step(dt); demo.events.length = 0;
    if (demo.state !== 'play') newDemo();
    withDpr(() => demo.render(ctx, W, H, ro));
    menuSkinT -= dt; if (menuSkinT <= 0) { menuSkinT = 0.05; renderSkin(); }
  }
  requestAnimationFrame(frame);
}
// الرسم يستخدم setTransform داخلياً، فنطبق نسبة الشاشة عليه
function withDpr(fn) {
  const st = ctx.setTransform.bind(ctx);
  ctx.setTransform = (a, b, c, d, e, f) => st(a * DPR, b * DPR, c * DPR, d * DPR, e * DPR, f * DPR);
  try { fn(); } finally { ctx.setTransform = st; }
}

/* ---------------- موبايل: زر الرجوع والخلفية ---------------- */
if (CAP && CAP.Plugins) {
  try { CAP.Plugins.StatusBar && CAP.Plugins.StatusBar.hide(); } catch (e) { }
  try {
    CAP.Plugins.App && CAP.Plugins.App.addListener('backButton', () => {
      const ovs = ['#setOv', '#aboutOv']; for (const o of ovs) if ($(o).classList.contains('on')) { $(o).classList.remove('on'); return; }
      if (mode === 'play') { if (G && G.state === 'play') { if (paused) toMenu(); else togglePause(true); } else toMenu(); return; }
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
  for (const el of document.querySelectorAll('.upd')) {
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
