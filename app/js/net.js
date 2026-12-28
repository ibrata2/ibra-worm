// IBRA SNAKE — اللعب الجماعي أونلاين
// يشتغل عن طريق خادم MQTT عام (WebSocket) كـ"ساعي بريد" بين اللاعبين — ما يحتاج خادم خاص.
// صاحب الغرفة (host) يشغّل اللعبة ويرسل لقطات، والمنضمين (clients) يرسلون اتجاههم وتسريعهم بس.
'use strict';

const BROKERS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt'];
const NET_PREFIX = 'ibraworm/v1/';
const SNAP_HZ = 15;

/* ---------------- عميل MQTT صغير (3.1.1، QoS 0) ---------------- */
class MiniMQTT {
  constructor(url) { this.url = url; this.subs = {}; this.buf = new Uint8Array(0); this.onclose = null; this.open = false; }
  static enc(s) { return new TextEncoder().encode(s); }
  static str(s) { const b = MiniMQTT.enc(s); const o = new Uint8Array(b.length + 2); o[0] = b.length >> 8; o[1] = b.length & 255; o.set(b, 2); return o; }
  static len(n) { const o = []; do { let d = n % 128; n = Math.floor(n / 128); if (n > 0) d |= 128; o.push(d); } while (n > 0); return o; }
  static pkt(h, ...parts) { let L = 0; for (const p of parts) L += p.length; const ln = MiniMQTT.len(L); const o = new Uint8Array(1 + ln.length + L); o[0] = h; o.set(ln, 1); let i = 1 + ln.length; for (const p of parts) { o.set(p, i); i += p.length; } return o; }
  connect(timeout) {
    return new Promise((res, rej) => {
      let done = false; const fail = e => { if (!done) { done = true; clearTimeout(to); try { this.ws.close(); } catch (x) { } rej(e); } };
      const to = setTimeout(() => fail(new Error('timeout')), timeout || 6000);
      try { this.ws = new WebSocket(this.url, ['mqtt']); } catch (e) { return fail(e); }
      this.ws.binaryType = 'arraybuffer';
      this.ws.onopen = () => {
        const cid = 'iw' + Math.random().toString(36).slice(2, 12);
        const vh = new Uint8Array([0, 4, 77, 81, 84, 84, 4, 2, 0, 60]);
        this.ws.send(MiniMQTT.pkt(0x10, vh, MiniMQTT.str(cid)));
      };
      this.ws.onmessage = e => {
        const b = new Uint8Array(e.data); const n = new Uint8Array(this.buf.length + b.length); n.set(this.buf); n.set(b, this.buf.length); this.buf = n;
        this.drain((type, body) => { if (type === 2 && !done) { if (body[1] !== 0) return fail(new Error('broker refused connection')); done = true; clearTimeout(to); this.open = true; this.ping = setInterval(() => this.raw(new Uint8Array([0xC0, 0])), 30000); res(this); } });
      };
      this.ws.onerror = () => fail(new Error('ws error'));
      this.ws.onclose = () => { this.open = false; clearInterval(this.ping); if (!done) fail(new Error('closed')); else if (this.onclose) this.onclose(); };
    });
  }
  drain(onType) {
    for (;;) {
      const b = this.buf; if (b.length < 2) return;
      let mul = 1, L = 0, i = 1, d;
      do { if (i >= b.length) return; d = b[i++]; L += (d & 127) * mul; mul *= 128; } while (d & 128);
      if (b.length < i + L) return;
      const type = b[0] >> 4, body = b.subarray(i, i + L);
      this.buf = b.slice(i + L);
      if (type === 3) {
        const tl = (body[0] << 8) | body[1]; const topic = new TextDecoder().decode(body.subarray(2, 2 + tl));
        let p = 2 + tl; if ((b[0] >> 1) & 3) p += 2;
        const payload = new TextDecoder().decode(body.subarray(p));
        this.route(topic, payload);
      }
      if (onType) onType(type, body);
    }
  }
  route(topic, payload) {
    for (const f in this.subs) {
      const re = this.subs[f].re; if (!re.test(topic)) continue;
      let m; try { m = payload ? JSON.parse(payload) : null; } catch (e) { continue; }
      this.subs[f].cb(m, topic);
    }
  }
  raw(p) { if (this.open && this.ws.readyState === 1) this.ws.send(p); }
  sub(filter, cb) {
    const re = new RegExp('^' + filter.replace(/[.*?^${}()|[\]\\]/g, '\\$&').replace(/\\\+|\+/g, '[^/]+').replace(/#$/, '.*') + '$');
    this.subs[filter] = { re, cb };
    const id = (Math.random() * 60000 + 1) | 0;
    this.raw(MiniMQTT.pkt(0x82, new Uint8Array([id >> 8, id & 255]), MiniMQTT.str(filter), new Uint8Array([0])));
  }
  pub(topic, obj, retain) {
    const payload = obj == null ? new Uint8Array(0) : MiniMQTT.enc(JSON.stringify(obj));
    this.raw(MiniMQTT.pkt(0x30 | (retain ? 1 : 0), MiniMQTT.str(topic), payload));
  }
  close() { try { this.raw(new Uint8Array([0xE0, 0])); this.ws.close(); } catch (e) { } this.open = false; clearInterval(this.ping); }
}

async function netConnect(prefer) {
  const order = prefer != null ? [prefer] : [...BROKERS.keys()];
  for (const i of order) {
    try { const c = await new MiniMQTT(BROKERS[i]).connect(6000); c.bi = i; return c; } catch (e) { console.warn('broker', BROKERS[i], e.message); }
  }
  throw new Error('no broker');
}
function roomCode(bi) { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < 4; i++) s += A[(Math.random() * A.length) | 0]; return s + bi; }

/* ---------------- صاحب الغرفة ---------------- */
class NetHost {
  constructor(game, mq, code, hostName) {
    this.g = game; this.mq = mq; this.code = code; this.hostName = hostName;
    this.base = NET_PREFIX + 'r/' + code + '/';
    this.clients = {}; // cid -> {name,skin,flag,lvl, worm, last}
    this.metaSent = new Set(); this.snapT = 0; this.metaT = 0; this.lobbyT = 0; this.closed = false;
    game.netLog.fa.length = 0;
    game.netLog.ia.length = 0;
    mq.sub(this.base + 'in', m => this.onIn(m));
    this.announce();
  }
  announce() {
    if (this.closed) return;
    const n = Object.keys(this.clients).length + 1;
    this.mq.pub(NET_PREFIX + 'lobby/' + this.code, { code: this.code, host: this.hostName, n, ts: Date.now() }, true);
  }
  onIn(m) {
    if (!m || !m.cid) return;
    const c = this.clients[m.cid];
    if (m.t === 'join') {
      if (!c && Object.keys(this.clients).length >= 9) { this.mq.pub(this.base + 'c/' + m.cid, { t: 'full' }); return; }
      const cl = this.clients[m.cid] = Object.assign(c || {}, { name: String(m.name || 'لاعب').slice(0, 16), skin: m.skin, flag: m.flag, lvl: m.lvl | 0, last: Date.now() });
      if (cl.worm && cl.worm.alive) cl.worm.alive = false;
      cl.worm = this.g.addHuman({ name: cl.name, skin: SKINS.some(s => s.id === cl.skin) ? cl.skin : 'classic', flag: cl.flag, lvl: Math.min(3, cl.lvl), net: m.cid });
      this.g.float(cl.worm.x, cl.worm.y - 80, '👋 ' + cl.name, '#3aa8ff', 22);
      this.sendInit(m.cid);
      this.announce();
      if (this.onChange) this.onChange();
    } else if (m.t === 'respawn' && c) {
      c.last = Date.now();
      if (!c.worm.alive) {
        c.worm = this.g.addHuman({ name: c.name, skin: SKINS.some(s => s.id === c.skin) ? c.skin : 'classic', flag: c.flag, lvl: Math.min(3, c.lvl), net: m.cid });
      }
      this.sendInit(m.cid);
    } else if (m.t === 'in' && c && c.worm && c.worm.alive) {
      c.last = Date.now(); c.worm.want = m.a / 100; c.worm.boost = !!m.b;
    } else if (m.t === 'ping' && c) c.last = Date.now();
    else if (m.t === 'leave' && c) { if (c.worm && c.worm.alive) this.g.kill(c.worm, null); delete this.clients[m.cid]; this.announce(); if (this.onChange) this.onChange(); }
  }
  sendInit(cid) {
    const g = this.g;
    const food = g.food.filter(f => !f.dead).map(f => { const ci = FOOD_COLS.indexOf(f.c); return [f.id, f.x | 0, f.y | 0, (f.v * 10) | 0, ci >= 0 ? ci : f.c, f.big ? 1 : 0]; });
    const items = g.items.filter(i => !i.dead).map(i => [i.id, i.type, i.x | 0, i.y | 0]);
    this.mq.pub(this.base + 'c/' + cid, { t: 'init', respawn: true, seed: g.seed, food, items, wm: this.allMeta(), you: this.clients[cid].worm.id, w: [this.wormState(this.clients[cid].worm)] });
  }
  meta(w) { return [w.id, w.name, w.skin, w.flag, w.lvl, w.net || (w.pid ? 'host' : 0)]; }
  wormState(w) {
    const flags = (w.boosting ? 1 : 0) | (w.shield ? 2 : 0) | (w.magnetT > 0 ? 4 : 0) | (w.invT > 0 ? 8 : 0);
    return [w.id, w.x | 0, w.y | 0, (angDiff(w.want, 0) * 100) | 0, (w.mass * 10) | 0, flags, (angDiff(w.ang, 0) * 100) | 0];
  }
  allMeta() { return this.g.worms.filter(w => w.alive).map(w => this.meta(w)); }
  update(dt) {
    if (this.closed) return;
    const g = this.g, log = g.netLog;
    // أحداث تخص المنضمين
    for (const e of log.ev) {
      if (e[0] === 'kill') {
        for (const cid in this.clients) { const c = this.clients[cid]; if (c.worm && c.worm.id === e[1]) { const k = g.worms.find(w => w.id === e[2]); this.mq.pub(this.base + 'c/' + cid, { t: 'dead', killer: k ? k.name : null, st: c.worm.stats, coins: c.worm.coins, gems: c.worm.gems }); } }
      }
    }
    log.ev.length = 0;
    this.snapT -= dt;
    if (this.snapT > 0) return;
    this.snapT += 1 / SNAP_HZ;
    const wm = [];
    for (const w of g.worms) if (w.alive && !this.metaSent.has(w.id)) { this.metaSent.add(w.id); wm.push(this.meta(w)); }
    this.metaT -= 1 / SNAP_HZ; if (this.metaT <= 0) { this.metaT = 3; wm.length = 0; wm.push(...this.allMeta()); }
    const w = g.worms.filter(x => x.alive).map(x => this.wormState(x));
    const msg = { t: 's', w };
    if (wm.length) msg.wm = wm;
    for (const k of ['fa', 'fr', 'ia', 'ir']) if (log[k].length) { msg[k] = log[k].slice(); log[k].length = 0; }
    // نرسل كم مرة لكل مجموعة حتى ما تكبر الرسالة
    this.mq.pub(this.base + 's', msg);
    // المنضم اللي سكت 12 ثانية نطلعه
    const now = Date.now();
    for (const cid in this.clients) { const c = this.clients[cid]; if (now - c.last > 12000) { if (c.worm && c.worm.alive) g.kill(c.worm, null); delete this.clients[cid]; this.announce(); if (this.onChange) this.onChange(); } }
    this.lobbyT -= 1 / SNAP_HZ; if (this.lobbyT <= 0) { this.lobbyT = 10; this.announce(); }
  }
  close() {
    this.closed = true;
    try { this.mq.pub(this.base + 's', { t: 'bye' }); this.mq.pub(NET_PREFIX + 'lobby/' + this.code, null, true); } catch (e) { }
    setTimeout(() => this.mq.close(), 300);
  }
}

/* ---------------- المنضم ---------------- */
class NetClient {
  constructor(mq, code, me) {
    this.mq = mq; this.code = code; this.me = me; this.cid = 'c' + Math.random().toString(36).slice(2, 10);
    this.base = NET_PREFIX + 'r/' + code + '/'; this.g = null; this.sendT = 0; this.pingT = 0; this.lastSnap = Date.now(); this.closed = false;
    mq.sub(this.base + 'c/' + this.cid, m => this.onPrivate(m));
    mq.sub(this.base + 's', m => this.onSnap(m));
  }
  join() { this.mq.pub(this.base + 'in', Object.assign({ t: 'join', cid: this.cid }, this.me)); this.la = this.lb = undefined; this.sendT = 0; }
  respawn() {
    if (this.canRespawn) this.respawnT = 0;
    else this.join();
  }
  onPrivate(m) {
    if (!m || this.closed) return;
    if (m.t === 'init') {
      this.respawnT = null;
      this.canRespawn = !!m.respawn;
      if (!this.g) { this.g = new Game({ mode: 'client', bots: 0, foodTarget: 0 }); this.g.myId = this.cid; }
      this.g.applyInit(m); this.g.myId = this.cid; this.g.meta = {}; for (const w of m.wm) this.g.meta[w[0]] = w;
      this.g.myWormId = m.you;
      if (m.w) this.g.applySnap(m);
      this.lastSnap = Date.now();
      if (this.onInit) this.onInit(this.g);
    } else if (m.t === 'dead') { if (this.onDead) this.onDead(m); }
    else if (m.t === 'full') { if (this.onFull) this.onFull(); }
  }
  onSnap(m) {
    if (!m || this.closed) return;
    if (m.t === 'bye') { if (this.onBye) this.onBye(); return; }
    if (!this.g || m.t !== 's') return;
    this.lastSnap = Date.now();
    this.g.applySnap(m);
    if (this.g.player && !this.g.player.alive) this.g.player = null;
  }
  update(dt, ang, boost) {
    if (this.closed) return;
    if (this.respawnT != null) {
      this.respawnT -= dt;
      if (this.respawnT <= 0) {
        this.respawnT = 1;
        this.mq.pub(this.base + 'in', { t: 'respawn', cid: this.cid });
      }
    }
    this.sendT -= dt; this.pingT -= dt;
    if (this.g && this.g.player && this.g.player.alive && this.sendT <= 0) {
      this.sendT = 1 / 30;
      const a = (angDiff(ang, 0) * 100) | 0, b = boost ? 1 : 0;
      if (a !== this.la || b !== this.lb || this.pingT <= 0) { this.la = a; this.lb = b; this.pingT = 0.25; this.mq.pub(this.base + 'in', { t: 'in', cid: this.cid, a, b }); }
    } else if (this.pingT <= 0) { this.pingT = 3; this.mq.pub(this.base + 'in', { t: 'ping', cid: this.cid }); }
    if (Date.now() - this.lastSnap > 9000 && this.onBye) this.onBye();
  }
  close() { if (this.closed) return; this.closed = true; try { this.mq.pub(this.base + 'in', { t: 'leave', cid: this.cid }); } catch (e) { } setTimeout(() => this.mq.close(), 200); }
}
