// IBRA WORM — محرّك اللعبة: الدود، الأكل، التصادم، ذكاء المنافسين، والرسم
'use strict';

const WORLD_R = 5200;          // نصف قطر الساحة
const CELL = 160;              // حجم خلية الشبكة المكانية
const TAU = Math.PI * 2;
const FOOD_COLS = ['#ff4d5e', '#ffb22e', '#ffe23a', '#7ddc3c', '#27d3c3', '#2aa4ff', '#8a5bff', '#ff6fb0', '#ff7a1a', '#3a3a3a'];

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const angDiff = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };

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
    this.g = game; this.id = ++game.uid;
    this.name = o.name; this.skin = o.skin; this.player = !!o.player;
    this.mass = o.mass || 10; this.x = o.x; this.y = o.y;
    this.ang = o.ang != null ? o.ang : Math.random() * TAU; this.want = this.ang;
    this.boost = false; this.boosting = false; this.alive = true; this.kills = 0; this.eatT = 0; this.dropAcc = 0;
    this.spr = skinSprites(this.skin); this.born = game.t; this.ai = o.ai || null;
    this.segs = []; this.ns = 0;
    // نرسم أثر خلفي حتى الجسم يطلع كامل من البداية
    this.trail = [];
    const len = this.nSeg() * this.sp() + 40;
    for (let k = Math.ceil(len / 4); k >= 0; k--) this.trail.push({ x: this.x - Math.cos(this.ang) * k * 4, y: this.y - Math.sin(this.ang) * k * 4 });
    this.updateSegs();
  }
  get r() { return 12 + Math.min(44, Math.sqrt(this.mass) * 1.1); }
  nSeg() { const m = this.mass; return Math.floor(m < 1000 ? 8 + m * 0.1 : Math.min(330, 108 + (m - 1000) * 0.045)); }
  sp() { return this.r * 0.42; }
  get len() { return Math.floor(this.mass * 10); }

  update(dt) {
    if (this.ai) this.think(dt);
    const r = this.r;
    const tr = (5.4 - r * 0.045) * dt;
    this.ang += clamp(angDiff(this.want, this.ang), -tr, tr);
    this.boosting = this.boost && this.mass > 14;
    const spd = this.boosting ? 540 : 255;
    this.x += Math.cos(this.ang) * spd * dt; this.y += Math.sin(this.ang) * spd * dt;
    const last = this.trail[this.trail.length - 1];
    if ((this.x - last.x) ** 2 + (this.y - last.y) ** 2 >= 9) this.trail.push({ x: this.x, y: this.y });
    if (this.boosting) {
      const lose = 7.5 * dt * (1 + this.mass / 900);
      this.mass -= lose; this.dropAcc += lose;
      if (this.dropAcc >= 1.1 && this.ns > 1) {
        const t = this.segs[this.ns - 1];
        this.g.addFood(t.x + (Math.random() - 0.5) * r * 0.6, t.y + (Math.random() - 0.5) * r * 0.6, this.dropAcc * 0.85, this.spr.sk.food, false, true);
        this.g.food[this.g.food.length - 1].dropBy = this.id;
        this.dropAcc = 0;
      }
    }
    if (this.eatT > 0) this.eatT -= dt;
    this.updateSegs();
  }

  // يوزّع قطع الجسم على الأثر بمسافات متساوية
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
    if (d0 > 0) {
      let best = 0, bestD = 99;
      for (const a of [-0.5, 0.5, -1, 1, -1.6, 1.6, -2.3, 2.3]) { const d = this.danger(a, look) + Math.abs(a) * 0.05; if (d < bestD) { bestD = d; best = a; } }
      // المنافس الضعيف أحياناً ما ينتبه
      if (Math.random() > 0.55 + ai.skill * 0.45) return;
      this.want = this.ang + best;
      if (ai.skill > 0.55 && d0 > 1.2 && this.mass > 40 && Math.random() < 0.35) this.boost = true;
      return;
    }
    // ابقى بعيد عن الحافة
    const dc = Math.hypot(this.x, this.y);
    if (dc > WORLD_R * 0.86) { this.want = Math.atan2(-this.y, -this.x) + (Math.random() - 0.5) * 0.6; return; }
    // صيد: يقطع طريق دودة أصغر منه
    if (ai.aggro > 0.4 && this.mass > 60) {
      let prey = null, pd = 600 * 600;
      for (const w of g.worms) {
        if (w === this || !w.alive || w.mass * 1.3 > this.mass) continue;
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
    // أكل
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
    this.opt = opt; this.t = 0; this.uid = 0;
    this.worms = []; this.food = []; this.fx = []; this.parts = [];
    this.segGrid = new SGrid(); this.foodGrid = new SGrid();
    this.botCount = opt.bots || 22; this.skill = opt.skill != null ? opt.skill : 0.5;
    this.foodTarget = 3000;
    this.state = 'play'; this.events = [];
    for (let i = 0; i < this.foodTarget; i++) this.spawnFood();
    // اللاعب
    const pa = Math.random() * TAU, pr = Math.random() * WORLD_R * 0.5;
    this.player = new Worm(this, { name: opt.name || 'IBRA', skin: opt.skin || 'classic', player: true, x: Math.cos(pa) * pr, y: Math.sin(pa) * pr, mass: 10 });
    this.worms.push(this.player);
    this.usedNames = new Set();
    for (let i = 0; i < this.botCount; i++) this.spawnBot(true);
    this.cam = { x: this.player.x, y: this.player.y, z: 1 };
    this.stats = { kills: 0, peak: 10, bestRank: 99, start: 0, streak: 0, streakT: 0, killer: null };
    this.rank = 0; this.board = []; this.boardT = 0;
    this.rebuild();
  }

  spawnFood() {
    const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * (WORLD_R - 40);
    this.addFood(Math.cos(a) * d, Math.sin(a) * d, 0.8 + Math.random() * 1.6, FOOD_COLS[(Math.random() * FOOD_COLS.length) | 0], false, false, true);
  }
  addFood(x, y, v, c, big, drop, natural) {
    this.food.push({ x, y, v, c, big: !!big, drop: !!drop, nat: !!natural, r: 3.2 + Math.sqrt(v) * (big ? 4.2 : 3), ph: Math.random() * TAU, born: this.t, dead: false });
  }

  spawnBot(initial) {
    const p = this.player; let x, y, tries = 0;
    do { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * WORLD_R * 0.85; x = Math.cos(a) * d; y = Math.sin(a) * d; tries++; }
    while (tries < 30 && p && Math.hypot(x - p.x, y - p.y) < 900);
    // أغلب الدود صغير، وكم واحد كبير حتى تصير لوحة الصدارة حلوة
    const q = Math.random();
    const mass = initial ? (q < 0.55 ? 10 + Math.random() * 60 : q < 0.85 ? 60 + Math.random() * 350 : q < 0.97 ? 400 + Math.random() * 1200 : 1600 + Math.random() * 2600) : 10 + Math.random() * 40;
    let name; for (let k = 0; k < 10; k++) { name = BOT_NAMES[(Math.random() * BOT_NAMES.length) | 0]; if (!this.usedNames.has(name)) break; }
    this.usedNames.add(name);
    const skin = SKINS[(Math.random() * SKINS.length) | 0].id;
    const sk = clamp(this.skill + (Math.random() - 0.5) * 0.5, 0.05, 1);
    const w = new Worm(this, { name, skin, x, y, mass, ai: { t: Math.random() * 0.3, skill: sk, aggro: Math.random() * (0.3 + this.skill * 0.7), wander: Math.random() * TAU } });
    this.worms.push(w);
    return w;
  }

  rebuild() {
    this.segGrid.clear();
    for (const w of this.worms) {
      if (!w.alive) continue;
      const step = w.ns > 120 ? 2 : 1; // للأداء: الدود الطويل نسجّل قطعة وقطعة
      for (let i = 0; i < w.ns; i += step) { const s = w.segs[i]; this.segGrid.add(s.x, s.y, { w, i, x: s.x, y: s.y }); }
    }
    this.foodGrid.clear();
    for (const f of this.food) if (!f.dead) this.foodGrid.add(f.x, f.y, f);
  }

  kill(w, killer) {
    if (!w.alive) return;
    w.alive = false;
    // الجسم يتحول أكل
    const total = w.mass * 0.75 + 3;
    const n = clamp(Math.floor(w.ns / 2), 3, 160), every = w.ns / n, v = total / n, r = w.r;
    const cols = [w.spr.sk.food, FOOD_COLS[(Math.random() * FOOD_COLS.length) | 0]];
    for (let k = 0; k < n; k++) {
      const s = w.segs[Math.min(w.ns - 1, Math.floor(k * every))];
      this.addFood(s.x + (Math.random() - 0.5) * r, s.y + (Math.random() - 0.5) * r, v * (0.7 + Math.random() * 0.6), cols[k % 2], true);
    }
    for (let k = 0; k < 24; k++) { const a = Math.random() * TAU, sp = 60 + Math.random() * 260; this.parts.push({ x: w.x, y: w.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: 0, life: 0.6 + Math.random() * 0.5, c: w.spr.sk.food, r: r * (0.15 + Math.random() * 0.2) }); }
    this.usedNames.delete(w.name);
    if (killer && killer.alive) {
      killer.kills++;
      if (killer.player) {
        const st = this.stats; st.kills++;
        st.streak = st.streakT > 0 ? st.streak + 1 : 1; st.streakT = 4;
        const key = st.streak >= 4 ? 'mega' : st.streak === 3 ? 'tri' : st.streak === 2 ? 'dbl' : 'kill';
        this.float(killer.x, killer.y - killer.r * 2.4, T(key), '#e5283e', 30);
        this.events.push({ type: 'kill', streak: st.streak, name: w.name });
      }
    }
    if (w.player) {
      this.state = 'dead'; this.stats.killer = killer ? killer.name : null; this.deadAt = this.t;
      this.events.push({ type: 'dead' });
    } else if (killer && killer.player) { /* */ }
  }

  float(x, y, text, col, size) { this.fx.push({ x, y, text, col, size: size || 22, t: 0, life: 1.3 }); }

  step(dt) {
    dt = Math.min(dt, 1 / 20);
    this.t += dt;
    if (this.stats.streakT > 0) this.stats.streakT -= dt;
    for (const w of this.worms) if (w.alive) w.update(dt);
    this.rebuild();

    // الأكل + المغناطيس
    for (const w of this.worms) {
      if (!w.alive) continue;
      const r = w.r, hx = w.x + Math.cos(w.ang) * r * 0.4, hy = w.y + Math.sin(w.ang) * r * 0.4, pull = r * 2.1 + 34;
      this.foodGrid.each(hx, hy, pull + 20, f => {
        if (f.dead) return;
        if (f.drop && f.dropBy === w.id && this.t - f.born < 0.6) return;
        const dx = hx - f.x, dy = hy - f.y, d = Math.hypot(dx, dy);
        if (d < r * 0.75 + f.r * 0.5) {
          f.dead = true; w.mass += f.v; w.eatT = 0.28;
          if (w.player) this.events.push({ type: 'eat', v: f.v });
        } else if (d < pull) {
          const k = Math.min(1, dt * (8 + 120 / (d + 10)));
          f.x += dx * k * 0.5; f.y += dy * k * 0.5;
          w.eatT = Math.max(w.eatT, 0.12);
        }
      });
    }

    // التصادم
    for (const w of this.worms) {
      if (!w.alive) continue;
      const r = w.r;
      if (w.x * w.x + w.y * w.y > (WORLD_R - r * 0.5) ** 2) { this.kill(w, null); continue; }
      if (this.t - w.born < 1.2) continue; // حماية لحظة الولادة
      let killer = null;
      this.segGrid.each(w.x, w.y, r + 60, s => {
        if (s.w === w || !s.w.alive) return;
        if (s.i < 2 && s.w.mass >= w.mass * 0.9 && s.w.mass <= w.mass * 1.1) return; // راس لراس متساوين: يتعدّون
        const rr = r * 0.62 + s.w.r * 0.82;
        if ((s.x - w.x) ** 2 + (s.y - w.y) ** 2 < rr * rr) {
          if (s.i < 2 && w.mass > s.w.mass) return; // راس لراس: الأصغر يموت
          killer = s.w; return false;
        }
      });
      if (killer) this.kill(w, killer);
    }

    // تنظيف + تعويض
    this.food = this.food.filter(f => !f.dead && !(f.drop && this.t - f.born > 45));
    let nat = 0; for (const f of this.food) if (f.nat) nat++;
    for (let k = 0; k < 12 && nat < this.foodTarget; k++, nat++) this.spawnFood();
    if (this.food.length > 6500) this.food.splice(0, this.food.length - 6500);
    this.worms = this.worms.filter(w => w.alive || w.player);
    const bots = this.worms.filter(w => !w.player).length;
    if (bots < this.botCount && Math.random() < dt * 2) this.spawnBot(false);

    // تأثيرات
    for (const f of this.fx) { f.t += dt; f.y -= 30 * dt; }
    this.fx = this.fx.filter(f => f.t < f.life);
    for (const p of this.parts) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.94; p.vy *= 0.94; }
    this.parts = this.parts.filter(p => p.t < p.life);

    // لوحة الصدارة
    const P = this.player;
    if (P.alive) { this.stats.peak = Math.max(this.stats.peak, P.mass); }
    this.boardT -= dt;
    if (this.boardT <= 0) {
      this.boardT = 0.4;
      const list = this.worms.filter(w => w.alive).sort((a, b) => b.mass - a.mass);
      this.board = list.slice(0, 10);
      const rank = P.alive ? list.indexOf(P) + 1 : 0;
      if (P.alive && this.rank && rank < this.rank && this.t > 3) {
        if (rank === 1) this.float(P.x, P.y - P.r * 3, T('top1'), '#d4af37', 26);
        else if (rank <= 10) this.float(P.x, P.y - P.r * 3, T('rankUp'), '#ff9a1a', 20);
        if (rank <= 10) this.events.push({ type: 'rank', rank });
      }
      if (P.alive) { this.rank = rank; this.stats.bestRank = Math.min(this.stats.bestRank, rank); }
      this.total = list.length;
    }
  }

  /* ======================= الرسم ======================= */
  render(ctx, W, H, o) {
    o = o || {};
    const dark = o.theme === 'dark', low = o.quality === 'low';
    const P = this.player, cam = this.cam;
    if (P.alive) { cam.x += (P.x - cam.x) * 0.25; cam.y += (P.y - cam.y) * 0.25; }
    const base = clamp(Math.min(W, H) / 620, 0.72, 2.2);
    const zt = base * clamp(1.22 - (P.r - 12) * 0.0105, 0.68, 1.22) * (P.boosting ? 0.96 : 1);
    cam.z += (zt - cam.z) * 0.06;
    const z = cam.z;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = dark ? '#2a0608' : '#6d1018'; ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-cam.x, -cam.y);
    const vx0 = cam.x - W / 2 / z, vx1 = cam.x + W / 2 / z, vy0 = cam.y - H / 2 / z, vy1 = cam.y + H / 2 / z;
    const inView = (x, y, m) => x > vx0 - m && x < vx1 + m && y > vy0 - m && y < vy1 + m;

    // الأرضية
    ctx.save();
    ctx.beginPath(); ctx.arc(0, 0, WORLD_R, 0, TAU); ctx.fillStyle = dark ? '#0d0c0b' : '#eef0f8'; ctx.fill(); ctx.clip();
    const grid = (step, col, lw) => {
      ctx.strokeStyle = col; ctx.lineWidth = lw / z; ctx.beginPath();
      for (let x = Math.floor(vx0 / step) * step; x <= vx1; x += step) { ctx.moveTo(x, vy0); ctx.lineTo(x, vy1); }
      for (let y = Math.floor(vy0 / step) * step; y <= vy1; y += step) { ctx.moveTo(vx0, y); ctx.lineTo(vx1, y); }
      ctx.stroke();
    };
    if (z > 0.45) grid(40, dark ? 'rgba(212,175,55,.05)' : 'rgba(110,130,190,.13)', 1);
    grid(200, dark ? 'rgba(212,175,55,.12)' : 'rgba(110,130,190,.28)', 1.4);
    ctx.restore();
    // الحافة
    ctx.lineWidth = 26; ctx.strokeStyle = dark ? 'rgba(255,40,40,.35)' : 'rgba(229,40,62,.35)';
    ctx.beginPath(); ctx.arc(0, 0, WORLD_R + 8, 0, TAU); ctx.stroke();
    ctx.lineWidth = 6; ctx.strokeStyle = '#e5283e'; ctx.beginPath(); ctx.arc(0, 0, WORLD_R, 0, TAU); ctx.stroke();

    // الأكل
    const tt = this.t;
    for (const f of this.food) {
      if (!inView(f.x, f.y, 30)) continue;
      const pr = f.r * (1 + Math.sin(tt * 4 + f.ph) * (f.big ? 0.14 : 0.08)) * (f.big || dark ? 2.2 : 1);
      ctx.drawImage(foodSprite(f.c, dark, f.big), f.x - pr, f.y - pr, pr * 2, pr * 2);
    }

    // الدود (الصغير أول، اللاعب فوگ)
    const ws = this.worms.filter(w => w.alive).sort((a, b) => (a.player - b.player) || (a.mass - b.mass));
    for (const w of ws) this.drawWorm(ctx, w, inView, z, dark, low);

    // جزيئات
    for (const p of this.parts) { ctx.globalAlpha = 1 - p.t / p.life; ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill(); }
    ctx.globalAlpha = 1;
    // نصوص طايرة
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const f of this.fx) {
      const a = f.t < 0.15 ? f.t / 0.15 : 1 - Math.max(0, (f.t - 0.8) / (f.life - 0.8));
      const sc = f.t < 0.15 ? 0.6 + f.t / 0.15 * 0.5 : 1.1 - Math.min(0.1, (f.t - 0.15));
      ctx.globalAlpha = clamp(a, 0, 1);
      ctx.font = `900 ${f.size * sc / z * base}px "Cairo", system-ui, sans-serif`;
      ctx.lineWidth = 5 / z * base; ctx.strokeStyle = dark ? '#000' : '#fff'; ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.col; ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  drawWorm(ctx, w, inView, z, dark, low) {
    const r = w.r, segs = w.segs, n = w.ns, spr = w.spr, arr = spr.arr;
    // ظل خفيف
    if (!low && !dark) {
      ctx.fillStyle = 'rgba(40,50,90,.10)';
      for (let i = n - 1; i >= 0; i -= 2) { const s = segs[i]; if (!inView(s.x, s.y, r * 2)) continue; ctx.beginPath(); ctx.arc(s.x + r * 0.18, s.y + r * 0.3, r * this.taper(i, n), 0, TAU); ctx.fill(); }
    }
    // توهج التسريع
    if (w.boosting) {
      ctx.globalCompositeOperation = dark ? 'lighter' : 'source-over';
      const gl = r * (2.4 + Math.sin(this.t * 18) * 0.25);
      for (let i = n - 1; i >= 0; i -= 3) { const s = segs[i]; if (!inView(s.x, s.y, gl)) continue; ctx.drawImage(spr.glow, s.x - gl, s.y - gl, gl * 2, gl * 2); }
      ctx.globalCompositeOperation = 'source-over';
    }
    for (let i = n - 1; i >= 1; i--) {
      const s = segs[i]; if (!inView(s.x, s.y, r * 1.3)) continue;
      const rr = r * this.taper(i, n);
      ctx.drawImage(arr[i % arr.length], s.x - rr, s.y - rr, rr * 2, rr * 2);
    }
    // الراس
    const hr = r * 1.1;
    if (!inView(w.x, w.y, hr * 3)) return;
    ctx.drawImage(arr[0], w.x - hr, w.y - hr, hr * 2, hr * 2);
    const sk = spr.sk, a = w.ang, ca = Math.cos(a), sa = Math.sin(a);
    // الحلگ يتفتح لما ياكل
    if (w.eatT > 0) {
      const op = Math.min(1, w.eatT / 0.12);
      ctx.save(); ctx.translate(w.x + ca * r * 0.62, w.y + sa * r * 0.62); ctx.rotate(a);
      ctx.fillStyle = '#5a0f22'; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.32 * op, r * 0.5 * op, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ff6b8a'; ctx.beginPath(); ctx.ellipse(-r * 0.08 * op, 0, r * 0.14 * op, r * 0.26 * op, 0, 0, TAU); ctx.fill();
      ctx.restore();
    }
    // العيون
    const big = sk.eye === 'big', er = r * (big ? 0.46 : 0.34), ed = r * (big ? 0.5 : 0.5), sep = big ? 0.75 : 0.62;
    const look = w.player ? w.want : a;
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
    // الاسم
    const fs = clamp(14 / z, 12, 40);
    ctx.font = `700 ${fs}px "Cairo", system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
    const ny = w.y - r * 1.6 - 6;
    ctx.lineWidth = 3 / z; ctx.strokeStyle = dark ? 'rgba(0,0,0,.8)' : 'rgba(255,255,255,.9)'; ctx.strokeText(w.name, w.x, ny);
    ctx.fillStyle = w.player ? (dark ? '#f5d77a' : '#b8860b') : (dark ? '#e8e2d6' : '#c21f35'); ctx.fillText(w.name, w.x, ny);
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
