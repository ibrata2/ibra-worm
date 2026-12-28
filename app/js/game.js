// IBRA SNAKE — محرّك اللعبة: الدود، الأكل، الأغراض (مغناطيس/درع/عملات/جواهر)، التصادم، الذكاء، والرسم
// الأوضاع: local (فردي أو IBRA ARCADE) · host (صاحب الغرفة أونلاين) · client (منضم لغرفة)
'use strict';

const WORLD_R = 5200;
const CELL = 160;
const TAU = Math.PI * 2;
const FOOD_COLS = ['#ff4d5e', '#ffb22e', '#ffe23a', '#7ddc3c', '#27d3c3', '#2aa4ff', '#8a5bff', '#ff6fb0', '#ff7a1a', '#3a3a3a'];
const ITEM_TARGET = { coin: 170, gem: 9, magnet: 26, shield: 18 };
const MAGNET_TIME = 12;
const LV_GEMS = [2, 4, 7];           // سعر تطوير الشكل بالجواهر (نجمة 1، 2، 3)

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const angDiff = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
function rngFrom(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

class SGrid {
  constructor() { this.m = new Map(); }
  clear() { this.m.clear(); }
  key(cx, cy) { return (cx + 2000) * 8192 + (cy + 2000); }
  add(x, y, o) { const k = this.key(Math.floor(x / CELL), Math.floor(y / CELL)); let a = this.m.get(k); if (!a) { a = []; this.m.set(k, a); } a.push(o); }
  each(x, y, r, cb) {
    const x0 = Math.floor((x - r) / CELL), x1 = Math.floor((x + r) / CELL), y0 = Math.floor((y - r) / CELL), y1 = Math.floor((y + r) / CELL);
    for (let cx = x0; cx <= x1; cx++) for (let cy = y0; cy <= y1; cy++) {
      const a = this.m.get(this.key(cx, cy)); if (!a) continue;
      for (let i = 0; i < a.length; i++) if (cb(a[i]) === false) return;
    }
  }
}

/* ======================= الدودة ======================= */
class Worm {
  constructor(game, o) {
    this.g = game; this.id = o.id || ++game.uid; if (this.id > game.uid) game.uid = this.id;
    this.name = o.name; this.skin = o.skin; this.flag = o.flag || 'none'; this.lvl = o.lvl || 0;
    this.pid = o.pid || 0; this.net = o.net || null; this.human = !!(o.pid || o.net || o.human);
    this.mass = o.mass || (10 + (this.lvl >= 1 ? 15 : 0)); this.x = o.x; this.y = o.y;
    this.ang = o.ang != null ? o.ang : Math.random() * TAU; this.want = this.ang;
    this.boost = false; this.boosting = false; this.alive = true; this.kills = 0; this.eatT = 0; this.dropAcc = 0;
    this.shield = false; this.magnetT = 0; this.invT = o.inv != null ? o.inv : 1.3;
    this.coins = 0; this.gems = 0;
    this.spr = skinSprites(this.skin); this.born = game.t; this.ai = o.ai || null;
    this.segs = []; this.ns = 0; this.sx = this.x; this.sy = this.y;
    this.stats = { kills: 0, peak: this.mass, bestRank: 99, killer: null, start: game.t, deadAt: 0 };
    this.resetTrail();
  }
  resetTrail() {
    this.trail = [];
    const len = this.nSeg() * this.sp() + 40;
    for (let k = Math.ceil(len / 4); k >= 0; k--) this.trail.push({ x: this.x - Math.cos(this.ang) * k * 4, y: this.y - Math.sin(this.ang) * k * 4 });
    this.updateSegs();
  }
  get r() { return 12 + Math.min(44, Math.sqrt(this.mass) * 1.1); }
  nSeg() { const m = this.mass; return Math.floor(m < 1000 ? 8 + m * 0.1 : Math.min(330, 108 + (m - 1000) * 0.045)); }
  sp() { return this.r * 0.42; }
  get len() { return Math.floor(this.mass * 10); }
  pullR() { return (this.r * 2.1 + 34) * (this.magnetT > 0 ? 3.2 : 1) * (this.lvl >= 3 ? 1.25 : 1); }

  update(dt) {
    if (this.ai) {
      this.think(dt);
      if (this.g.story) this.g.story.steerBoss(this, dt);
    }
    const r = this.r, mirror = this.g.mode === 'client';
    const steering = angDiff(this.want, this.ang);
    // لاعب طور القصة واللعب العادي (العب) يستدير بنفس السرعة والدقة
    const storyPlayer = (this.g.mode === 'story' || !!this.g.arena) && this === this.g.player;
    const turnRate = storyPlayer ? 13 : this.ai?.wallT > 0 ? 9 : 5.4 - r * 0.045;
    this.ang += clamp(steering, -turnRate * dt, turnRate * dt);
    const turnSpeed = storyPlayer || this.ai?.wallT > 0 ? clamp(1 - Math.abs(steering) / 2.2, 0.08, 1) : 1;
    this.boosting = this.boost && turnSpeed > 0.7 && (this.mass > 14 || (mirror && this !== this.g.player));
    const spd = (this.boosting ? 540 : 255) * turnSpeed * (this.g.story?.speed(this) ?? this.g.arena?.speed(this) ?? 1) * (this.g.arena ? 1+Math.min(.55, Math.floor((this.g.arcadeEaten||0)/10)*.025):1);
    this.x += Math.cos(this.ang) * spd * dt; this.y += Math.sin(this.ang) * spd * dt;
    if(this.g.story&&['desert','ash'].includes(this.g.story.biome.id.split('-')[0]))this.x+=Math.sin(this.g.t*.7)*13*dt;
    if (mirror) { // نصحح باتجاه موقع الخادم
      const elapsed = Math.min(dt, this.snapLead);
      this.snapLead -= elapsed;
      const turn = (5.4 - r * 0.045) * elapsed;
      this.snapAngle += clamp(angDiff(this.snapWant, this.snapAngle), -turn, turn);
      this.sx += Math.cos(this.snapAngle) * this.snapSpeed * elapsed;
      this.sy += Math.sin(this.snapAngle) * this.snapSpeed * elapsed;
      const dx = this.sx - this.x, dy = this.sy - this.y;
      if (dx * dx + dy * dy > 400 * 400) { this.x = this.sx; this.y = this.sy; this.resetTrail(); }
      else { this.x += dx * (1 - Math.exp(-dt * (this === this.g.player ? 4 : 9))); this.y += dy * (1 - Math.exp(-dt * (this === this.g.player ? 4 : 9))); }
    }
    const last = this.trail[this.trail.length - 1];
    if ((this.x - last.x) ** 2 + (this.y - last.y) ** 2 >= 9) this.trail.push({ x: this.x, y: this.y });
    if (this.boosting && !mirror) {
      const lose = 7.5 * dt * (1 + this.mass / 900);
      this.mass -= lose; this.dropAcc += lose;
      if (this.dropAcc >= 1.1 && this.ns > 1) {
        const t = this.segs[this.ns - 1];
        const f = this.g.addFood(t.x + (Math.random() - 0.5) * r * 0.6, t.y + (Math.random() - 0.5) * r * 0.6, this.dropAcc * 0.85, this.spr.sk.food, false, true);
        f.dropBy = this.id; this.dropAcc = 0;
      }
    }
    if (this.eatT > 0) this.eatT -= dt;
    if (this.magnetT > 0) this.magnetT -= dt;
    if (this.invT > 0) this.invT -= dt;
    this.updateSegs();
  }

  updateSegs() {
    const sp = this.sp(), n = this.nSeg(), tr = this.trail, segs = this.segs;
    let px = this.x, py = this.y, need = 0, count = 0, i = tr.length - 1;
    const put = (x, y) => { let s = segs[count]; if (!s) s = segs[count] = { x: 0, y: 0 }; s.x = x; s.y = y; count++; };
    put(px, py); need = sp;
    for (; i >= 0 && count < n; i--) {
      const q = tr[i]; let dx = q.x - px, dy = q.y - py, d = Math.hypot(dx, dy);
      while (d >= need && count < n) { const t = need / d; px += dx * t; py += dy * t; put(px, py); dx = q.x - px; dy = q.y - py; d = Math.hypot(dx, dy); need = sp; }
      need -= d; px = q.x; py = q.y;
    }
    this.ns = count;
    if (i > 60) tr.splice(0, i - 2);
  }

  /* ---------- ذكاء المنافس ---------- */
  danger(a, dist) {
    const g = this.g, r = this.r; let dg = 0;
    for (const k of [0.35, 0.7, 1]) {
      const px = this.x + Math.cos(this.ang + a) * dist * k, py = this.y + Math.sin(this.ang + a) * dist * k;
      if (g.story?.blocked(px, py, r + 12)) { dg += 2; continue; }
      if (px * px + py * py > (WORLD_R - r * 2 - 30) ** 2) { dg += 1.6 - k; continue; }
      let hit = false;
      g.segGrid.each(px, py, r + 70, s => {
        if (s.w === this) return;
        const rr = s.w.r + r * 0.9 + 10;
        if ((s.x - px) ** 2 + (s.y - py) ** 2 < rr * rr) { hit = true; return false; }
      });
      if (hit) dg += 1.6 - k;
    }
    return dg;
  }
  think(dt) {
    const ai = this.ai, g = this.g; ai.t -= dt; if (ai.t > 0) return;
    ai.t = 0.07 + (1 - ai.skill) * 0.2;
    const r = this.r, look = r * 2.2 + 70 + (this.boosting ? 160 : 60);
    this.boost = false;
    const d0 = this.danger(0, look);
    if (d0 > 0 && !this.shield) {
      let best = 0, bestD = 99;
      for (const a of [-0.5, 0.5, -1, 1, -1.6, 1.6, -2.3, 2.3]) { const d = this.danger(a, look) + Math.abs(a) * 0.05; if (d < bestD) { bestD = d; best = a; } }
      if (Math.random() > 0.55 + ai.skill * 0.45) return;
      this.want = this.ang + best;
      if (ai.skill > 0.55 && d0 > 1.2 && this.mass > 40 && Math.random() < 0.35) this.boost = true;
      return;
    }
    const dc = Math.hypot(this.x, this.y);
    if (dc > WORLD_R * 0.86) { this.want = Math.atan2(-this.y, -this.x) + (Math.random() - 0.5) * 0.6; return; }
    if (ai.aggro > 0.4 && this.mass > 60) {
      let prey = null, pd = 600 * 600;
      for (const w of g.worms) {
        if (w === this || !w.alive || w.mass * 1.3 > this.mass || w.invT > 0) continue;
        const d = (w.x - this.x) ** 2 + (w.y - this.y) ** 2; if (d < pd) { pd = d; prey = w; }
      }
      if (prey && Math.random() < ai.aggro) {
        const lead = prey.r * 4 + 140;
        const tx = prey.x + Math.cos(prey.ang) * lead, ty = prey.y + Math.sin(prey.ang) * lead;
        this.want = Math.atan2(ty - this.y, tx - this.x);
        this.boost = Math.sqrt(pd) < 380 && this.mass > 80 && Math.random() < ai.aggro * 0.8;
        return;
      }
    }
    // أغراض قريبة (درع/مغناطيس)
    let bi = null, bd = 380 * 380;
    for (const it of g.items) { if (it.type === 'coin' || it.dead) continue; const d = (it.x - this.x) ** 2 + (it.y - this.y) ** 2; if (d < bd) { bd = d; bi = it; } }
    if (bi && Math.random() < 0.6) { this.want = Math.atan2(bi.y - this.y, bi.x - this.x); return; }
    let bf = null, bs = 0;
    g.foodGrid.each(this.x, this.y, 460, f => {
      const d = Math.hypot(f.x - this.x, f.y - this.y);
      const front = Math.cos(angDiff(Math.atan2(f.y - this.y, f.x - this.x), this.ang)) * 0.5 + 1;
      const s = f.v * front / (d + 50); if (s > bs) { bs = s; bf = f; }
    });
    if (bf) { this.want = Math.atan2(bf.y - this.y, bf.x - this.x); if (bf.big && bf.v > 3 && ai.skill > 0.5 && this.mass > 30 && Math.random() < 0.25) this.boost = true; return; }
    ai.wander += (Math.random() - 0.5) * 0.8; this.want = ai.wander;
  }
}

/* ======================= اللعبة ======================= */
class Game {
  constructor(opt) {
    this.opt = opt; this.mode = opt.mode || 'local'; this.t = 0; this.uid = 0; this.fid = 0; this.iid = 0;
    this.worms = []; this.food = []; this.items = []; this.fx = []; this.parts = [];
    this.segGrid = new SGrid(); this.foodGrid = new SGrid();
    this.botCount = opt.bots != null ? opt.bots : 22; this.skill = opt.skill != null ? opt.skill : 0.5;
    this.foodTarget = opt.foodTarget ?? 3000;
    this.events = []; this.board = []; this.boardT = 0; this.total = 0;
    this.respawn = !!opt.respawn;
    this.seed = opt.seed || ((Math.random() * 1e9) | 0);
    this.netLog = this.mode === 'host' ? { fa: [], fr: [], ia: [], ir: [], ev: [], wd: [] } : null;
    this.usedNames = new Set();
    this.humans = [];
    if (this.mode !== 'client') {
      const R = rngFrom(this.seed);
      for (let i = 0; i < this.foodTarget; i++) this.spawnFood(R);
      if (this.mode !== 'story') for (const t in ITEM_TARGET) for (let i = 0; i < ITEM_TARGET[t]; i++) this.spawnItem(t);
      for (const h of opt.humans || []) this.addHuman(h);
      for (let i = 0; i < this.botCount; i++) this.spawnBot(true);
    }
    this.player = this.humans[0] || null;
    this.rebuild();
  }

  freeSpot(minD) {
    let x = 0, y = 0;
    for (let tries = 0; tries < 40; tries++) {
      const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * WORLD_R * 0.8; x = Math.cos(a) * d; y = Math.sin(a) * d;
      let ok = true;
      for (const w of this.worms) { if (!w.alive) continue; for (let i = 0; i < w.ns; i += 4) { const s = w.segs[i]; if ((s.x - x) ** 2 + (s.y - y) ** 2 < minD * minD) { ok = false; break; } } if (!ok) break; }
      if (ok) break;
    }
    return { x, y };
  }
  addHuman(h) {
    const p = this.freeSpot(500);
    const w = new Worm(this, { name: h.name, skin: h.skin, flag: h.flag, lvl: h.lvl, pid: h.pid, net: h.net, human: true, x: p.x, y: p.y, inv: 2 });
    this.worms.push(w);
    if (h.pid) { this.humans = this.humans.filter(x => x.pid !== h.pid); this.humans.push(w); this.humans.sort((a, b) => a.pid - b.pid); }
    if (this.netLog && w.net) this.netLog.ev.push(['spawn', w.id, w.net]);
    return w;
  }

  spawnFood(R) {
    R = R || Math.random;
    if(this.arena){for(let i=0;i<40;i++){const p=this.arena.foodPoint(R);if(bodyClear(this,p.x,p.y,14))return this.addFood(p.x,p.y,p.v,p.c,false,false,true)}return null}
    const a = R() * TAU, d = Math.sqrt(R()) * (WORLD_R - 40);
    return this.addFood(Math.cos(a) * d, Math.sin(a) * d, 0.8 + R() * 1.6, FOOD_COLS[(R() * FOOD_COLS.length) | 0], false, false, true);
  }
  addFood(x, y, v, c, big, drop, natural, id) {
    if(this.story&&this.story.blocked(x,y,12))return {dead:true};
    const f = { id: id || ++this.fid, x, y, v, c, big: !!big, drop: !!drop, nat: !!natural, r: 3.2 + Math.sqrt(v) * (big ? 4.2 : 3), ph: Math.random() * TAU, born: this.t, dead: false };
    if (f.id > this.fid) this.fid = f.id;
    this.food.push(f);
    if (this.netLog) { const ci = FOOD_COLS.indexOf(c); this.netLog.fa.push([f.id, x | 0, y | 0, (v * 10) | 0, ci >= 0 ? ci : c, f.big ? 1 : 0]); }
    return f;
  }
  eatFood(f) { f.dead = true; if (this.netLog) this.netLog.fr.push(f.id); }

  spawnItem(type, x, y, id) {
    if (x == null) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * (WORLD_R - 120); x = Math.cos(a) * d; y = Math.sin(a) * d; }
    const it = { id: id || ++this.iid, type, x, y, ph: Math.random() * TAU, dead: false };
    if (it.id > this.iid) this.iid = it.id;
    this.items.push(it);
    if (this.netLog) this.netLog.ia.push([it.id, type, x | 0, y | 0]);
    return it;
  }

  spawnBot(initial) {
    const p = this.freeSpot(700);
    const q = Math.random();
    const mass = initial ? (q < 0.55 ? 10 + Math.random() * 60 : q < 0.85 ? 60 + Math.random() * 350 : q < 0.97 ? 400 + Math.random() * 1200 : 1600 + Math.random() * 2600) : 10 + Math.random() * 40;
    let name; for (let k = 0; k < 10; k++) { name = BOT_NAMES[(Math.random() * BOT_NAMES.length) | 0]; if (!this.usedNames.has(name)) break; }
    this.usedNames.add(name);
    const skin = SKINS[(Math.random() * SKINS.length) | 0].id;
    const fl = Math.random() < 0.35 ? 'iq' : Math.random() < 0.5 ? FLAGS[1 + ((Math.random() * (FLAGS.length - 1)) | 0)][0] : 'none';
    const sk = clamp(this.skill + (Math.random() - 0.5) * 0.5, 0.05, 1);
    const w = new Worm(this, { name, skin, flag: fl, lvl: Math.random() < 0.15 ? 1 + ((Math.random() * 3) | 0) : 0, x: p.x, y: p.y, mass, inv: 0.5, ai: { t: Math.random() * 0.3, skill: sk, aggro: Math.random() * (0.3 + this.skill * 0.7), wander: Math.random() * TAU } });
    this.worms.push(w);
    return w;
  }

  rebuild() {
    this.segGrid.clear();
    for (const w of this.worms) {
      if (!w.alive) continue;
      const step = w.ns > 120 ? 2 : 1;
      for (let i = 0; i < w.ns; i += step) { const s = w.segs[i]; this.segGrid.add(s.x, s.y, { w, i, x: s.x, y: s.y }); }
    }
    this.foodGrid.clear();
    for (const f of this.food) if (!f.dead) this.foodGrid.add(f.x, f.y, f);
  }

  kill(w, killer) {
    if (!w.alive) return;
    w.alive = false; w.stats.deadAt = this.t; w.stats.killer = killer ? killer.name : null;
    if (this.mode !== 'client') {
      const total = w.mass * 0.75 + 3;
      const n = clamp(Math.floor(w.ns / 2), 3, 160), every = w.ns / n, v = total / n, r = w.r;
      const cols = [w.spr.sk.food, FOOD_COLS[(Math.random() * FOOD_COLS.length) | 0]];
      for (let k = 0; k < n; k++) {
        const s = w.segs[Math.min(w.ns - 1, Math.floor(k * every))];
        this.addFood(s.x + (Math.random() - 0.5) * r, s.y + (Math.random() - 0.5) * r, v * (0.7 + Math.random() * 0.6), cols[k % 2], true);
      }
      // الدود الكبير يوگّع عملات وجوهرة
      const nc = Math.min(10, Math.floor(w.mass / 120));
      for (let k = 0; k < nc; k++) { const s = w.segs[Math.floor(Math.random() * w.ns)]; this.spawnItem('coin', s.x + (Math.random() - 0.5) * r * 2, s.y + (Math.random() - 0.5) * r * 2); }
      if (w.mass > 600) this.spawnItem('gem', w.x, w.y);
      if (this.netLog) { this.netLog.wd.push(w.id); this.netLog.ev.push(['kill', w.id, killer ? killer.id : 0]); }
    }
    this.burst(w.x, w.y, w.spr.sk.food, 24, w.r);
    this.usedNames.delete(w.name);
    if (killer && killer.alive) {
      if(this.arena&&killer===this.player)this.arcadeScore=(this.arcadeScore||0)+30;
      killer.kills++; killer.stats.kills++;
      if (killer.human) {
        const st = killer.stats;
        st.streak = st.streakT > 0 ? (st.streak || 0) + 1 : 1; st.streakT = 4;
        const key = st.streak >= 4 ? 'mega' : st.streak === 3 ? 'tri' : st.streak === 2 ? 'dbl' : 'kill';
        this.float(killer.x, killer.y - killer.r * 2.4, T(key), '#e5283e', 30, killer);
        this.events.push({ type: 'kill', w: killer, streak: st.streak, name: w.name });
      }
    }
    if (this.story && w.ai && killer === this.player) this.story.rewards.add(w.skin);
    if(w===this.player&&(this.story||this.arena))this.shakeUntil=this.t+.35;
    if (w.human) this.events.push({ type: 'dead', w, killer });
  }
  burst(x, y, c, n, r) { for (let k = 0; k < n; k++) { const a = Math.random() * TAU, sp = 60 + Math.random() * 260; this.parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: 0, life: 0.6 + Math.random() * 0.5, c, r: r * (0.15 + Math.random() * 0.2) }); } }
  float(x, y, text, col, size, owner) { this.fx.push({ x, y, text, col, size: size || 22, t: 0, life: 1.3, owner: owner || null }); }

  pickItem(w, it) {
    it.dead = true; if (this.netLog) this.netLog.ir.push(it.id);
    if (it.type === 'coin') { w.coins++; if (w.human) this.events.push({ type: 'coin', w }); }
    else if (it.type === 'gem') { w.gems++; if (w.human) { this.events.push({ type: 'gem', w }); this.float(w.x, w.y - w.r * 2.6, '+1 💎', '#3ad1f0', 24, w); } }
    else if (it.type === 'magnet') { w.magnetT = MAGNET_TIME; if (w.human) { this.events.push({ type: 'power', w, p: 'magnet' }); this.float(w.x, w.y - w.r * 2.6, T('pMagnet'), '#ff4a5a', 24, w); } }
    else if (it.type === 'shield') { w.shield = true; if (w.human) { this.events.push({ type: 'power', w, p: 'shield' }); this.float(w.x, w.y - w.r * 2.6, T('pShield'), '#3aa8ff', 24, w); } }
    if (this.netLog && w.net) this.netLog.ev.push(['pick', w.id, it.type]);
  }

  // الدرع يحمي مرة وحدة
  useShield(w) {
    if (!w.shield) return false;
    w.shield = false; w.invT = 1.6;
    this.float(w.x, w.y - w.r * 2.6, T('shieldSaved'), '#3aa8ff', 26, w);
    this.burst(w.x, w.y, '#3aa8ff', 18, w.r);
    if (w.human) this.events.push({ type: 'shieldUsed', w });
    if (this.netLog) this.netLog.ev.push(['shield', w.id]);
    return true;
  }

  step(dt) {
    dt = Math.min(dt, 1 / 20);
    this.t += dt;
    for (const w of this.worms) if (w.stats.streakT > 0) w.stats.streakT -= dt;
    for (const w of this.worms) if (w.alive) w.update(dt);
    this.rebuild();
    if (this.mode !== 'client') this.simulate(dt);
    for (const f of this.fx) { f.t += dt; f.y -= 30 * dt; }
    this.fx = this.fx.filter(f => f.t < f.life);
    for (const p of this.parts) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.94; p.vy *= 0.94; }
    this.parts = this.parts.filter(p => p.t < p.life);
    if (this.parts.length > 900) this.parts.splice(0, this.parts.length - 900);
    for (const w of this.worms) if (w.alive && w.lvl >= 3 && Math.random() < dt * 14 && w.ns > 3) { const s = w.segs[w.ns - 1]; this.parts.push({ x: s.x + (Math.random() - 0.5) * w.r, y: s.y + (Math.random() - 0.5) * w.r, vx: 0, vy: -20, t: 0, life: 0.7, c: '#ffe58a', r: w.r * 0.12 }); }
    this.boardT -= dt;
    if (this.boardT <= 0) {
      this.boardT = 0.4;
      const list = this.worms.filter(w => w.alive).sort((a, b) => b.mass - a.mass);
      this.board = list.slice(0, 10); this.total = list.length;
      for (const h of this.worms) {
        if (!h.human || !h.alive) continue;
        h.stats.peak = Math.max(h.stats.peak, h.mass);
        const rank = list.indexOf(h) + 1;
        if (h.rank && rank < h.rank && this.t - h.born > 3 && (h.pid || this.mode === 'client')) {
          if (rank === 1) this.float(h.x, h.y - h.r * 3, T('top1'), '#d4af37', 26, h);
          else if (rank <= 10) this.float(h.x, h.y - h.r * 3, T('rankUp'), '#ff9a1a', 20, h);
          if (rank <= 10) this.events.push({ type: 'rank', w: h, rank });
        }
        h.rank = rank; h.stats.bestRank = Math.min(h.stats.bestRank, rank);
      }
    }
  }

  simulate(dt) {
    // الأكل + المغناطيس
    for (const w of this.worms) {
      if (!w.alive) continue;
      const r = w.r, hx = w.x + Math.cos(w.ang) * r * 0.4, hy = w.y + Math.sin(w.ang) * r * 0.4, pull = w.pullR();
      this.foodGrid.each(hx, hy, pull + 20, f => {
        if (f.dead) return;
        if (f.drop && f.dropBy === w.id && this.t - f.born < 0.6) return;
        const dx = hx - f.x, dy = hy - f.y, d = Math.hypot(dx, dy);
        if (d < r * 0.75 + f.r * 0.5) {
          this.eatFood(f); w.mass += f.v; w.eatT = 0.28;
          if (this.story && w === this.player) {this.story.eaten++;w.stageScore=(w.stageScore||0)+10;if(this.story.biome.art==='cracks'||this.story.eaten%3===0)this.burst(f.x,f.y,this.story.biome.accent,5,w.r*.45);}
          if (this.arena && w === this.player) {this.arena.eaten++;this.arcadeEaten=(this.arcadeEaten||0)+1;this.arcadeScore=(this.arcadeScore||0)+10;if(this.arcadeEaten%5===0)this.burst(f.x,f.y,this.arena.biome.accent,6,w.r*.5);}
          if (w.human) this.events.push({ type: 'eat', w, v: f.v });
        } else if (d < pull) {
          const k = Math.min(1, dt * (8 + 120 / (d + 10)) * (w.magnetT > 0 ? 1.6 : 1));
          const nx=f.x+dx*k*.5,ny=f.y+dy*k*.5;
          if(!this.story||!this.story.blocked(nx,ny,10)){f.x=nx;f.y=ny;}
          w.eatT = Math.max(w.eatT, 0.12);
        }
      });
      // الأغراض
      const ipull = w.magnetT > 0 ? pull : r + 26;
      for (const it of this.items) {
        if (it.dead) continue;
        const dx = hx - it.x, dy = hy - it.y; if (Math.abs(dx) > ipull + 30 || Math.abs(dy) > ipull + 30) continue;
        const d = Math.hypot(dx, dy);
        if (d < r + 22) this.pickItem(w, it);
        else if (d < ipull && (it.type === 'coin' || it.type === 'gem')) { const k = Math.min(1, dt * 7); it.x += dx * k; it.y += dy * k; }
      }
    }
    // التصادم
    for (const w of this.worms) {
      if (!w.alive) continue;
      const r = w.r;
      if (w.x * w.x + w.y * w.y > (WORLD_R - r * 0.5) ** 2) {
        if (this.useShield(w)) { w.ang += Math.PI; w.want = w.ang; const d = Math.hypot(w.x, w.y); w.x *= (WORLD_R - r * 3) / d; w.y *= (WORLD_R - r * 3) / d; w.resetTrail(); continue; }
        this.kill(w, null); continue;
      }
      if (w.invT > 0) continue;
      let killer = null;
      this.segGrid.each(w.x, w.y, r + 60, s => {
        if (s.w === w || !s.w.alive) return;
        if (s.i < 2 && s.w.mass >= w.mass * 0.9 && s.w.mass <= w.mass * 1.1) return;
        const rr = r * 0.62 + s.w.r * 0.82;
        if ((s.x - w.x) ** 2 + (s.y - w.y) ** 2 < rr * rr) {
          if (s.i < 2 && w.mass > s.w.mass) return;
          killer = s.w; return false;
        }
      });
      if (killer) { if (!this.useShield(w)) this.kill(w, killer); }
    }
    // تنظيف + تعويض
    this.food = this.food.filter(f => !f.dead && !(f.drop && this.t - f.born > 45 && (this.eatFood(f), true)));
    let nat = 0; for (const f of this.food) if (f.nat) nat++;
    for (let k = 0; k < 12 && nat < this.foodTarget; k++, nat++) this.spawnFood();
    if (this.food.length > 6500) { const cut = this.food.splice(0, this.food.length - 6500); if (this.netLog) for (const f of cut) this.netLog.fr.push(f.id); }
    this.items = this.items.filter(i => !i.dead);
    const cnt = {}; for (const i of this.items) cnt[i.type] = (cnt[i.type] || 0) + 1;
    if (!this.story) for (const t in ITEM_TARGET) if ((cnt[t] || 0) < ITEM_TARGET[t] && Math.random() < dt * (t === 'coin' ? 6 : 0.6)) this.spawnItem(t);
    this.worms = this.worms.filter(w => w.alive || (w.pid && !this.respawn && this.mode === 'local'));
    const bots = this.worms.filter(w => !w.human).length;
    if (bots < this.botCount && Math.random() < dt * 2) this.spawnBot(false);
  }

  /* ============ الشبكة: عميل يطبّق لقطة من صاحب الغرفة ============ */
  applyInit(m) {
    this.player = null; this.humans = [];
    this.seed = m.seed; this.food = []; this.items = []; this.worms = []; this.fid = 0;
    for (const f of m.food) this.addFoodNet(f);
    for (const it of m.items) this.spawnItem(it[1], it[2], it[3], it[0]);
  }
  addFoodNet(f) { this.addFood(f[1], f[2], f[3] / 10, typeof f[4] === 'number' ? FOOD_COLS[f[4]] : f[4], !!f[5], false, false, f[0]); }
  applySnap(m) {
    if (m.fa) for (const f of m.fa) this.addFoodNet(f);
    if (m.fr && m.fr.length) { const s = new Set(m.fr); for (const f of this.food) if (s.has(f.id)) f.dead = true; this.food = this.food.filter(f => !f.dead); }
    if (m.ia) for (const it of m.ia) this.spawnItem(it[1], it[2], it[3], it[0]);
    if (m.ir && m.ir.length) { const s = new Set(m.ir); this.items = this.items.filter(i => !s.has(i.id)); }
    const meta = this.meta || (this.meta = {});
    if (m.wm) for (const w of m.wm) meta[w[0]] = w;
    const seen = new Set();
    for (const a of m.w || []) {
      const [id, x, y, ang, mass, fl, heading = ang] = a; seen.add(id);
      let w = this.worms.find(q => q.id === id);
      if (!w) {
        const md = meta[id]; if (!md) continue;
        w = new Worm(this, { id, name: md[1], skin: md[2], flag: md[3], lvl: md[4], net: md[5] || null, human: !!md[5], x, y, ang: heading / 100, mass: mass / 10, inv: 0 });
        if (id === this.myWormId || (md[5] && md[5] === this.myId)) { this.player = w; this.humans = [w]; w.pid = 1; }
        this.worms.push(w);
      }
      w.sx = x; w.sy = y;
      w.snapAngle = heading / 100; w.snapWant = ang / 100;
      w.snapSpeed = fl & 1 ? 540 : 255; w.snapLead = 0.2;
      if (w !== this.player) { w.want = w.snapWant; w.boost = !!(fl & 1); }
      w.mass = mass / 10; w.shield = !!(fl & 2); w.magnetT = fl & 4 ? 1 : 0; w.invT = fl & 8 ? 1 : 0;
    }
    for (const w of this.worms) if (!seen.has(w.id) && w.alive) { w.alive = false; this.burst(w.x, w.y, w.spr.sk.food, 18, w.r); }
    this.worms = this.worms.filter(w => w.alive);
  }

  /* ======================= الرسم ======================= */
  // vp = {x,y,w,h} جزء الشاشة · follow = الدودة اللي تتبعها الكاميرا · cam = {x,y,z}
  render(ctx, vp, follow, cam, o) {
    o = o || {};
    const dark = o.theme === 'dark' || !!this.story || !!this.arena, low = o.quality === 'low';
    const W = vp.w, H = vp.h;
    if (follow && follow.alive) { cam.x += (follow.x - cam.x) * 0.25; cam.y += (follow.y - cam.y) * 0.25; }
    const fr = follow ? follow.r : 30;
    const base = clamp(Math.min(W, H) / 620, 0.6, 2.2) * (o.zoomMul || 1);
    const zt = base * clamp(1.22 - (fr - 12) * 0.0105, 0.68, 1.22) * (follow && follow.boosting ? 0.96 : 1);
    cam.z = cam.z ? cam.z + (zt - cam.z) * 0.06 : zt;
    const z = cam.z;
    ctx.save();
    ctx.beginPath(); ctx.rect(vp.x, vp.y, W, H); ctx.clip();
    ctx.fillStyle = dark ? '#2a0608' : '#6d1018'; ctx.fillRect(vp.x, vp.y, W, H);
    const shake=this.shakeUntil>this.t?Math.max(0,this.shakeUntil-this.t)*13:0;
    ctx.translate(vp.x + W / 2+Math.sin(this.t*64)*shake, vp.y + H / 2+Math.cos(this.t*71)*shake); ctx.scale(z, z); ctx.translate(-cam.x, -cam.y);
    const vx0 = cam.x - W / 2 / z, vx1 = cam.x + W / 2 / z, vy0 = cam.y - H / 2 / z, vy1 = cam.y + H / 2 / z;
    const inView = (x, y, m) => x > vx0 - m && x < vx1 + m && y > vy0 - m && y < vy1 + m;

    ctx.save();
    ctx.beginPath(); ctx.arc(0, 0, WORLD_R, 0, TAU); ctx.fillStyle = dark ? '#0d0c0b' : '#eef0f8'; ctx.fill(); ctx.clip();
    const grid = (step, col, lw) => {
      ctx.strokeStyle = col; ctx.lineWidth = lw / z; ctx.beginPath();
      for (let x = Math.floor(vx0 / step) * step; x <= vx1; x += step) { ctx.moveTo(x, vy0); ctx.lineTo(x, vy1); }
      for (let y = Math.floor(vy0 / step) * step; y <= vy1; y += step) { ctx.moveTo(vx0, y); ctx.lineTo(vx1, y); }
      ctx.stroke();
    };
    if(this.arena){drawBiome(ctx,this.arena.biome,vx0,vy0,vx1-vx0,vy1-vy0,low);this.arena.draw(ctx,this.t,inView)}
    else if(!this.story){if (z > 0.45) grid(40, dark ? 'rgba(212,175,55,.05)' : 'rgba(110,130,190,.13)', 1);
    grid(200, dark ? 'rgba(212,175,55,.12)' : 'rgba(110,130,190,.28)', 1.4);}
    ctx.restore();
    ctx.lineWidth = 26; ctx.strokeStyle = dark ? 'rgba(255,40,40,.35)' : 'rgba(229,40,62,.35)';
    ctx.beginPath(); ctx.arc(0, 0, WORLD_R + 8, 0, TAU); ctx.stroke();
    ctx.lineWidth = 6; ctx.strokeStyle = '#e5283e'; ctx.beginPath(); ctx.arc(0, 0, WORLD_R, 0, TAU); ctx.stroke();

    if (this.story) this.story.draw(ctx, this.t);
    const tt = this.t;
    for (const f of this.food) {
      if (!inView(f.x, f.y, 30)) continue;
      const pr = f.r * (1 + Math.sin(tt * 4 + f.ph) * (f.big ? 0.14 : 0.08)) * (f.big || dark ? 2.2 : 1);
      ctx.drawImage(foodSprite(f.c, dark, f.big), f.x - pr, f.y - pr, pr * 2, pr * 2);
    }
    for (const it of this.items) {
      if (!inView(it.x, it.y, 60)) continue;
      const s = (it.type === 'coin' ? 26 : 40) * (1 + Math.sin(tt * 3 + it.ph) * 0.08), bob = Math.sin(tt * 2.4 + it.ph) * 4;
      ctx.drawImage(itemSprite(it.type), it.x - s, it.y - s + bob, s * 2, s * 2);
    }

    const ws = this.worms.filter(w => w.alive).sort((a, b) => (a === follow) - (b === follow) || (a.mass - b.mass));
    for (const w of ws) this.drawWorm(ctx, w, inView, z, dark, low);

    for (const p of this.parts) { if (!inView(p.x, p.y, 20)) continue; ctx.globalAlpha = 1 - p.t / p.life; ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill(); }
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const f of this.fx) {
      if (f.owner && follow && f.owner !== follow && f.owner.human) continue; // رسائل كل لاعب بشاشته
      const a = f.t < 0.15 ? f.t / 0.15 : 1 - Math.max(0, (f.t - 0.8) / (f.life - 0.8));
      const sc = f.t < 0.15 ? 0.6 + f.t / 0.15 * 0.5 : 1.1 - Math.min(0.1, (f.t - 0.15));
      ctx.globalAlpha = clamp(a, 0, 1);
      ctx.font = `900 ${f.size * sc / z * base}px "Cairo", system-ui, sans-serif`;
      ctx.lineWidth = 5 / z * base; ctx.strokeStyle = dark ? '#000' : '#fff'; ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.col; ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
    if(this.story)this.story.drawDarkness(ctx,follow,{x:vx0,y:vy0,w:vx1-vx0,h:vy1-vy0});
    ctx.restore();
  }

  drawWorm(ctx, w, inView, z, dark, low) {
    const r = w.r, segs = w.segs, n = w.ns, spr = w.spr;
    const blink = w.invT > 0 && Math.floor(this.t * 10) % 2 === 0;
    if (blink) ctx.globalAlpha = 0.45;
    if (!low && !dark) {
      ctx.fillStyle = 'rgba(40,50,90,.10)';
      for (let i = n - 1; i >= 0; i -= 2) { const s = segs[i]; if (!inView(s.x, s.y, r * 2)) continue; ctx.beginPath(); ctx.arc(s.x + r * 0.18, s.y + r * 0.3, r * this.taper(i, n), 0, TAU); ctx.fill(); }
    }
    // هالة النجمة 2 + توهج التسريع
    if (w.boosting || w.lvl >= 2) {
      ctx.globalCompositeOperation = dark ? 'lighter' : 'source-over';
      const gl = r * (w.boosting ? 2.4 + Math.sin(this.t * 18) * 0.25 : 1.9);
      const pa = ctx.globalAlpha; if (!w.boosting) ctx.globalAlpha = pa * 0.55;
      for (let i = n - 1; i >= 0; i -= 3) { const s = segs[i]; if (!inView(s.x, s.y, gl)) continue; ctx.drawImage(spr.glow, s.x - gl, s.y - gl, gl * 2, gl * 2); }
      ctx.globalAlpha = pa; ctx.globalCompositeOperation = 'source-over';
    }
    if (spr.img) this.drawImgBody(ctx, w, inView, low); else this.drawProcBody(ctx, w, inView);
    ctx.globalAlpha = 1;
    if (!inView(w.x, w.y, r * 4)) return;
    // الدرع والمغناطيس
    if (w.shield) {
      const sr = r * (1.75 + Math.sin(this.t * 5) * 0.06);
      const g = ctx.createRadialGradient(w.x, w.y, sr * 0.55, w.x, w.y, sr);
      g.addColorStop(0, 'rgba(58,168,255,0)'); g.addColorStop(0.8, 'rgba(58,168,255,.22)'); g.addColorStop(1, 'rgba(160,220,255,.7)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(w.x, w.y, sr, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(200,235,255,.9)'; ctx.lineWidth = Math.max(2, r * 0.08); ctx.stroke();
    }
    if (w.magnetT > 0) {
      ctx.save(); ctx.translate(w.x, w.y); ctx.rotate(this.t * 2);
      ctx.setLineDash([r * 0.5, r * 0.4]); ctx.strokeStyle = w.magnetT < 3 && Math.floor(this.t * 6) % 2 ? 'rgba(255,74,90,.25)' : 'rgba(255,74,90,.75)'; ctx.lineWidth = Math.max(2, r * 0.1);
      ctx.beginPath(); ctx.arc(0, 0, r * 2.2, 0, TAU); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
    }
    // الاسم + العلم + النجوم
    const fs = clamp(14 / z, 12, 40);
    ctx.font = `700 ${fs}px "Cairo", system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
    const ny = w.y - r * 1.7 - 6, label = w.name + (w.lvl ? ' ' + '★'.repeat(w.lvl) : '');
    const fc = flagCanvas(w.flag), tw = ctx.measureText(label).width, fh = fs * 0.9, fw = fh * 1.5;
    const tx = w.x + (fc ? (fw + 6) / 2 : 0);
    ctx.lineWidth = 3 / z; ctx.strokeStyle = dark ? 'rgba(0,0,0,.8)' : 'rgba(255,255,255,.9)'; ctx.strokeText(label, tx, ny);
    ctx.fillStyle = w.pid || (this.mode === 'client' && w === this.player) ? (dark ? '#f5d77a' : '#b8860b') : (dark ? '#e8e2d6' : '#c21f35'); ctx.fillText(label, tx, ny);
    if (fc) ctx.drawImage(fc, tx - tw / 2 - fw - 6, ny - fh - fs * 0.12, fw, fh);
  }

  drawProcBody(ctx, w, inView) {
    const r = w.r, segs = w.segs, n = w.ns, arr = w.spr.arr;
    for (let i = n - 1; i >= 1; i--) {
      const s = segs[i]; if (!inView(s.x, s.y, r * 1.3)) continue;
      const rr = r * this.taper(i, n);
      ctx.drawImage(arr[i % arr.length], s.x - rr, s.y - rr, rr * 2, rr * 2);
    }
    const hr = r * 1.1;
    if (!inView(w.x, w.y, hr * 3)) return;
    if (w.spr.sk.top) {
      ctx.save(); ctx.translate(w.x, w.y); ctx.rotate(w.ang);
      drawTopHead(ctx, w.spr.sk, r); ctx.restore(); return;
    }
    ctx.drawImage(arr[0], w.x - hr, w.y - hr, hr * 2, hr * 2);
    const sk = w.spr.sk, a = w.ang, ca = Math.cos(a), sa = Math.sin(a);
    if (w.eatT > 0) {
      const op = Math.min(1, w.eatT / 0.12);
      ctx.save(); ctx.translate(w.x + ca * r * 0.62, w.y + sa * r * 0.62); ctx.rotate(a);
      ctx.fillStyle = '#5a0f22'; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.32 * op, r * 0.5 * op, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ff6b8a'; ctx.beginPath(); ctx.ellipse(-r * 0.08 * op, 0, r * 0.14 * op, r * 0.26 * op, 0, 0, TAU); ctx.fill();
      ctx.restore();
    }
    const big = sk.eye === 'big', er = r * (big ? 0.46 : 0.34), ed = r * 0.5, sep = big ? 0.75 : 0.62;
    const look = w.want;
    for (const side of [-1, 1]) {
      const ex = w.x + Math.cos(a + side * sep) * ed + ca * r * (big ? 0.05 : 0.15), ey = w.y + Math.sin(a + side * sep) * ed + sa * r * (big ? 0.05 : 0.15);
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex, ey, er, 0, TAU); ctx.fill();
      ctx.lineWidth = Math.max(1, r * 0.06); ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.stroke();
      const px = ex + Math.cos(look) * er * 0.42, py = ey + Math.sin(look) * er * 0.42;
      ctx.fillStyle = big ? '#e3102e' : '#151515'; ctx.beginPath(); ctx.arc(px, py, er * (big ? 0.48 : 0.55), 0, TAU); ctx.fill();
      if (big) { ctx.fillStyle = '#151515'; ctx.beginPath(); ctx.arc(px, py, er * 0.26, 0, TAU); ctx.fill(); }
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(px - er * 0.18, py - er * 0.2, er * 0.16, 0, TAU); ctx.fill();
      if (sk.eye === 'angry') {
        ctx.strokeStyle = '#111'; ctx.lineWidth = r * 0.12; ctx.lineCap = 'round'; ctx.beginPath();
        const bx = ex + ca * er * 0.6, by = ey + sa * er * 0.6, perp = a + side * Math.PI / 2;
        ctx.moveTo(bx - Math.cos(perp) * er * 0.9, by - Math.sin(perp) * er * 0.9);
        ctx.lineTo(bx + Math.cos(perp) * er * 0.2 + ca * er * 0.5, by + Math.sin(perp) * er * 0.2 + sa * er * 0.5); ctx.stroke();
      }
    }
  }

  // أشكال الصور: كل قطعة تدور باتجاه الجسم، والراس يتوجه للأمام (ويتعدل إذا الدودة رايحة لليسار)
  drawImgBody(ctx, w, inView, low) {
    const r = w.r, segs = w.segs, n = w.ns, spr = w.spr;
    if (!spr.ready()) { // لحد ما تتحمل الصور
      ctx.fillStyle = spr.sk.food;
      for (let i = n - 1; i >= 0; i--) { const s = segs[i]; if (!inView(s.x, s.y, r * 1.3)) continue; ctx.beginPath(); ctx.arc(s.x, s.y, r * this.taper(i, n), 0, TAU); ctx.fill(); }
      return;
    }
    const B = spr.body, k = (2 * r) / Math.max(B.naturalWidth, B.naturalHeight);
    const bw = B.naturalWidth * k, bh = B.naturalHeight * k;
    for (let i = n - 1; i >= 1; i--) {
      const s = segs[i]; if (!inView(s.x, s.y, r * 1.5)) continue;
      const p = segs[i - 1], a = Math.atan2(p.y - s.y, p.x - s.x), t = this.taper(i, n);
      const img = i === n - 1 && n > 3 ? spr.tail : B;
      const iw = img === B ? bw : img.naturalWidth * k, ih = img === B ? bh : img.naturalHeight * k;
      if (low) { ctx.drawImage(img, s.x - iw * t / 2, s.y - ih * t / 2, iw * t, ih * t); continue; }
      const flip = Math.cos(a) < 0 ? -1 : 1;
      ctx.translate(s.x, s.y); ctx.rotate(a); if (flip < 0) ctx.scale(1, -1);
      ctx.drawImage(img, -iw * t / 2, -ih * t / 2, iw * t, ih * t);
      if (flip < 0) ctx.scale(1, -1); ctx.rotate(-a); ctx.translate(-s.x, -s.y);
    }
    if (!inView(w.x, w.y, r * 4)) return;
    if (w.skin === 'cobra') {
      ctx.save(); ctx.translate(w.x, w.y); ctx.rotate(w.ang);
      drawTopHead(ctx, spr.sk, r); ctx.restore(); return;
    }
    const Hd = spr.head, kh = k * 1.06 * (w.eatT > 0 ? 1 + Math.min(1, w.eatT / 0.12) * 0.06 : 1);
    const hw = Hd.naturalWidth * kh, hh = Hd.naturalHeight * kh, a = w.ang, flip = Math.cos(a) < 0 ? -1 : 1;
    ctx.translate(w.x, w.y); ctx.rotate(a); if (flip < 0) ctx.scale(1, -1);
    ctx.drawImage(Hd, r * 1.02 - hw, -hh / 2, hw, hh);
    if (flip < 0) ctx.scale(1, -1); ctx.rotate(-a); ctx.translate(-w.x, -w.y);
  }
  taper(i, n) { const k = n - 1 - i; return k >= 8 ? 1 : 0.55 + k / 8 * 0.45; }
}

const FOOD_CACHE = {};
function foodSprite(c, dark, big) {
  const key = c + (dark ? 'd' : 'l') + (big ? 'b' : '');
  if (FOOD_CACHE[key]) return FOOD_CACHE[key];
  const s = 48, cv = mkCanvas(s), g = cv.getContext('2d'), r = s / 2;
  if (big || dark) {
    const gr = g.createRadialGradient(r, r, 0, r, r, r); gr.addColorStop(0, c + 'cc'); gr.addColorStop(0.42, c + '66'); gr.addColorStop(1, c + '00');
    g.fillStyle = gr; g.fillRect(0, 0, s, s);
    const g2 = g.createRadialGradient(r * 0.9, r * 0.85, 1, r, r, r * 0.45); g2.addColorStop(0, '#fff'); g2.addColorStop(0.35, c); g2.addColorStop(1, c);
    g.fillStyle = g2; g.beginPath(); g.arc(r, r, r * 0.45, 0, TAU); g.fill();
  } else {
    const g2 = g.createRadialGradient(r * 0.8, r * 0.75, 1, r, r, r); g2.addColorStop(0, '#ffffffaa'); g2.addColorStop(0.3, c); g2.addColorStop(1, c);
    g.fillStyle = g2; g.beginPath(); g.arc(r, r, r - 1, 0, TAU); g.fill();
  }
  return (FOOD_CACHE[key] = cv);
}

// أيقونات الأغراض (مرسومة)
const ITEM_CACHE = {};
function itemSprite(type) {
  if (ITEM_CACHE[type]) return ITEM_CACHE[type];
  const s = 128, c = mkCanvas(s), g = c.getContext('2d'), m = s / 2;
  const glow = (col) => { const gr = g.createRadialGradient(m, m, s * 0.2, m, m, m); gr.addColorStop(0, col + '88'); gr.addColorStop(1, col + '00'); g.fillStyle = gr; g.fillRect(0, 0, s, s); };
  if (type === 'coin') {
    glow('#ffd23a');
    const gr = g.createRadialGradient(m * 0.8, m * 0.7, 4, m, m, s * 0.36); gr.addColorStop(0, '#fff6c2'); gr.addColorStop(0.5, '#f5c542'); gr.addColorStop(1, '#a87a08');
    g.fillStyle = gr; g.beginPath(); g.arc(m, m, s * 0.34, 0, TAU); g.fill();
    g.strokeStyle = '#8a6206'; g.lineWidth = 5; g.stroke();
    g.strokeStyle = 'rgba(255,240,180,.8)'; g.lineWidth = 3; g.beginPath(); g.arc(m, m, s * 0.25, 0, TAU); g.stroke();
    g.fillStyle = '#8a6206'; g.font = '900 44px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('I', m, m + 2);
  } else if (type === 'gem') {
    glow('#3ad1f0');
    g.beginPath(); g.moveTo(m - 30, m - 14); g.lineTo(m - 16, m - 30); g.lineTo(m + 16, m - 30); g.lineTo(m + 30, m - 14); g.lineTo(m, m + 34); g.closePath();
    const gr = g.createLinearGradient(m - 30, m - 30, m + 30, m + 30); gr.addColorStop(0, '#d8fbff'); gr.addColorStop(0.5, '#3ad1f0'); gr.addColorStop(1, '#1060b0');
    g.fillStyle = gr; g.fill(); g.strokeStyle = '#0a3a70'; g.lineWidth = 3; g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(m - 30, m - 14); g.lineTo(m + 30, m - 14); g.moveTo(m - 10, m - 14); g.lineTo(m, m + 34); g.lineTo(m + 10, m - 14); g.stroke();
  } else if (type === 'magnet') {
    glow('#ff4a5a');
    g.lineCap = 'butt'; g.lineWidth = 22; g.strokeStyle = '#e5283e';
    g.beginPath(); g.arc(m, m - 2, 24, Math.PI, 0, true); g.stroke();
    g.beginPath(); g.moveTo(m - 24, m - 2); g.lineTo(m - 24, m - 26); g.moveTo(m + 24, m - 2); g.lineTo(m + 24, m - 26); g.stroke();
    g.fillStyle = '#e8e8f0'; g.fillRect(m - 35, m - 40, 22, 14); g.fillRect(m + 13, m - 40, 22, 14);
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 3; g.strokeRect(m - 35, m - 40, 22, 14); g.strokeRect(m + 13, m - 40, 22, 14);
  } else if (type === 'shield') {
    glow('#3aa8ff');
    g.beginPath(); g.moveTo(m, m - 38); g.lineTo(m + 32, m - 26); g.quadraticCurveTo(m + 30, m + 18, m, m + 38); g.quadraticCurveTo(m - 30, m + 18, m - 32, m - 26); g.closePath();
    const gr = g.createLinearGradient(m, m - 38, m, m + 38); gr.addColorStop(0, '#8fd4ff'); gr.addColorStop(1, '#1858c8');
    g.fillStyle = gr; g.fill(); g.strokeStyle = '#0b2a6a'; g.lineWidth = 4; g.stroke();
    g.strokeStyle = '#fff'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(m - 13, m); g.lineTo(m - 3, m + 11); g.lineTo(m + 15, m - 10); g.stroke();
  }
  return (ITEM_CACHE[type] = c);
}
