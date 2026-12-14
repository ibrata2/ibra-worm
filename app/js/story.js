'use strict';

const STORY_WORLDS = {
  maze: { floor: '#142820', wall: '#6c987c', gate: '#8de8a1', skins: ['cobra', 'viper_top', 'python_top'] },
  lava: { floor: '#2c1110', wall: '#c14d2b', gate: '#ff9b43', skins: ['lava', 'dragon', 'fire'] },
  space: { floor: '#171332', wall: '#6151a5', gate: '#b694ff', skins: ['alien_top', 'galaxy', 'robot'] },
  bonus: { floor: '#302411', wall: '#a7793a', gate: '#ffe27f', skins: ['swan', 'moth_top', 'electric'] }
};
const STORY_ROUTE = ['maze', 'maze', 'bonus', 'lava', 'lava', 'bonus', 'space', 'space', 'bonus'];
const STORY_EDGE = 1450;

class StoryStage {
  constructor(game, level, mass) {
    this.level = level;
    this.kind = STORY_ROUTE[(level - 1) % STORY_ROUTE.length];
    this.next = STORY_ROUTE[level % STORY_ROUTE.length];
    this.world = STORY_WORLDS[this.kind];
    this.bonus = this.kind === 'bonus';
    this.goal = (this.bonus ? 10 : 14) + Math.min(level, 16);
    this.bonusSkin = this.world.skins[Math.floor(level / 3) % this.world.skins.length];
    this.eaten = 0;
    this.rewards = new Set();
    this.portal = { x: 1180, y: 0 };
    const random = rngFrom(level + 2026);
    this.walls = [];
    if (!this.bonus) {
      for (let i = 0; i < 3 + level % 3; i++) {
        const x = -750 + i * 375;
        const gap = (i % 2 ? -1 : 1) * (400 + 460 * random());
        this.walls.push({ x, y: -STORY_EDGE, w: 42, h: gap - 185 + STORY_EDGE });
        this.walls.push({ x, y: gap + 185, w: 42, h: STORY_EDGE - gap - 185 });
      }
    }
    const p = game.player;
    p.x = -1180; p.y = 0; p.ang = p.want = 0;
    p.mass = mass; p.resetTrail();
    const candidates = SKINS.filter(s => s.category && s.cost > 0);
    for (let i = 0, count = this.bonus ? 0 : 1 + Math.min(4, Math.floor(level / 3)); i < count; i++) {
      const themed = this.world.skins[(level + i) % this.world.skins.length];
      const skin = i === 0 ? themed : candidates[(level + i) % candidates.length].id;
      const pos = this.freePoint(random, 180);
      game.worms.push(new Worm(game, {
        ...pos, skin, name: T('storyBoss') + ' ' + (i + 1), inv: 0,
        mass: 65 + Math.min(level * 12 + i * 22, 450),
        ai: { t: 0, wander: 0, aggro: Math.min(0.85, 0.38 + level * 0.025), skill: Math.min(0.92, 0.55 + level * 0.025) }
      }));
    }
    for (let i = 0; i < 380; i++) {
      const pos = this.freePoint(random, -1370);
      game.addFood(pos.x, pos.y, this.bonus ? 4 : 2 + random() * 3, FOOD_COLS[i % FOOD_COLS.length], this.bonus);
    }
    for (const type of ['shield', 'magnet', 'gem', 'gem']) {
      const pos = this.freePoint(random, -1200);
      game.spawnItem(type, pos.x, pos.y);
    }
    game.rebuild();
  }

  blocked(x, y, r) {
    return Math.abs(x) > STORY_EDGE - r || Math.abs(y) > STORY_EDGE - r ||
      this.walls.some(b => x + r > b.x && x - r < b.x + b.w && y + r > b.y && y - r < b.y + b.h);
  }

  freePoint(random, minX) {
    let point;
    do {
      point = { x: minX + random() * (1340 - minX), y: (random() * 2 - 1) * 1310 };
    } while (this.blocked(point.x, point.y, 90));
    return point;
  }

  update(game) {
    for (const w of game.worms) {
      if (!w.alive || !this.blocked(w.x, w.y, w.r * 0.65)) continue;
      if (w === game.player && !game.useShield(w)) { game.kill(w, null); continue; }
      let i = w.trail.length - 1;
      while (i >= 0 && this.blocked(w.trail[i].x, w.trail[i].y, w.r)) i--;
      const previous = w.trail[i];
      if (previous) { w.x = previous.x; w.y = previous.y; }
      else { const p = this.freePoint(Math.random, w.human ? -1370 : 0); w.x = p.x; w.y = p.y; }
      w.ang += Math.PI; w.want = w.ang; w.resetTrail();
      if (w.ai) w.ai.t = 0.35;
    }
    const p = game.player;
    if (p.alive && this.bonus && this.eaten >= this.goal && !this.rewards.has(this.bonusSkin)) {
      this.rewards.add(this.bonusSkin);
      p.skin = this.bonusSkin;
      p.spr = skinSprites(p.skin);
      p.lvl = Math.min(3, p.lvl + 1);
    }
    this.cleared = this.eaten >= this.goal && !game.worms.some(w => w.ai && w.alive);
    return p.alive && this.cleared && Math.hypot(p.x - this.portal.x, p.y - this.portal.y) < 70;
  }

  draw(ctx, time) {
    ctx.fillStyle = this.world.floor;
    ctx.fillRect(-STORY_EDGE, -STORY_EDGE, STORY_EDGE * 2, STORY_EDGE * 2);
    ctx.strokeStyle = '#ffffff10';
    ctx.lineWidth = 2; ctx.beginPath();
    for (let p = -1320; p <= 1320; p += 120) {
      ctx.moveTo(p, -STORY_EDGE); ctx.lineTo(p, STORY_EDGE);
      ctx.moveTo(-STORY_EDGE, p); ctx.lineTo(STORY_EDGE, p);
    }
    ctx.stroke();
    ctx.strokeStyle = this.world.wall;
    ctx.lineWidth = 12;
    ctx.strokeRect(-STORY_EDGE, -STORY_EDGE, STORY_EDGE * 2, STORY_EDGE * 2);
    ctx.fillStyle = this.world.wall;
    for (const b of this.walls) ctx.fillRect(b.x, b.y, b.w, b.h);
    const { x, y } = this.portal;
    ctx.strokeStyle = this.cleared ? STORY_WORLDS[this.next].gate : '#84909b';
    ctx.fillStyle = '#090b14';
    ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(x, y, 62 + Math.sin(time * 4) * 4, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 24px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(this.cleared ? T('storyGate_' + this.next) : T('storyLocked'), x, y + 8);
  }
}
