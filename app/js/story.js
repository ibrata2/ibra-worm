'use strict';

const STORY_WORLDS = {
  maze: { floor: '#142820', wall: '#6c987c', gate: '#8de8a1', skins: ['cobra', 'viper_top', 'python_top'] },
  lava: { floor: '#2c1110', wall: '#c14d2b', gate: '#ff9b43', skins: ['lava', 'dragon', 'fire'] },
  space: { floor: '#171332', wall: '#6151a5', gate: '#b694ff', skins: ['alien_top', 'galaxy', 'robot'] },
  bonus: { floor: '#302411', wall: '#a7793a', gate: '#ffe27f', skins: ['swan', 'moth_top', 'electric'] }
};
const STORY_EDGE = 1450;
const STORY_CHAPTERS = [
  { world: 'maze', title: ['درب الجذور', 'Root Passage'], plot: ['انغلق طريق الرجعة. اتبع الأكل بين الجذور واهزم حارس أول بوابة.', 'The way home has closed. Follow the food through the roots and defeat the first gatekeeper.'], walls: [[-820,-1450,55,1790],[-100,-340,55,1790],[620,-1450,55,1790]], exit: [1180,800] },
  { world: 'maze', title: ['ممرّات الماء', 'Flooded Passages'], plot: ['أثر الحارس يوصلك لقنوات قديمة. لف حول الحواجز واكشف وين يختبئ الوحش.', 'The keeper’s trail leads into the old canals. Circle the barriers and find where the beast hides.'], walls: [[-1450,-480,2050,60],[-600,380,2050,60],[180,-130,475,60]], start: [-1080,-1020], exit: [980,1060] },
  { world: 'maze', title: ['قلب المتاهة', 'Heart of the Maze'], plot: ['الحارس الأخير يحمي مفتاح اللافا. واجهه وسط الأطلال وخذ طريقك للبوابة.', 'The last keeper guards the lava key. Face it among the ruins and make for the gate.'], walls: [[-670,-750,460,440],[240,-750,450,440],[-670,300,460,440],[240,300,450,440]], exit: [1090,-990] },
  { world: 'bonus', title: ['خزنة المفتاح', 'Key Vault'], plot: ['المفتاح فتح مخزن المؤن. اجمع الزاد وطوّر شكلك قبل دخول اللافا.', 'The key opens a supply vault. Gather food and change form before entering the lava world.'], walls: [[-400,-720,800,55],[-400,665,800,55]], exit: [1160,0] },
  { world: 'lava', title: ['جسور الرماد', 'Ash Bridges'], plot: ['تجمّد الرماد وصار جسور بين الشقوق. اختار الدرب الواسع قبل مواجهة وحش اللافا.', 'Hardened ash has left bridges over the cracks. Find a wide route before facing the lava beast.'], walls: [[-700,-1450,105,1550],[-110,-80,105,1530],[520,-1450,115,1550]], exit: [1150,940] },
  { world: 'lava', title: ['أفران الجبل', 'Mountain Furnaces'], plot: ['وحوش النار طلعت من الأفران. خلّي الأعمدة بينك وبينها واستدر للهجوم.', 'Fire beasts have emerged from the furnaces. Use the pillars for cover and circle back to attack.'], walls: [[-760,-850,300,490],[-250,260,300,620],[280,-870,300,630],[780,280,300,520]], exit: [1090,-980] },
  { world: 'lava', title: ['فوهة البركان', 'Volcanic Crater'], plot: ['داخل الفوهة أكو حجر يفتح الطريق للفضاء. اقضِ على الحراس حتى تستعيده.', 'A stone inside the crater can open the path to space. Defeat the guards to recover it.'], walls: [[-610,-730,1220,65],[-610,665,1220,65],[-610,-730,65,425],[-610,305,65,425],[545,-730,65,425],[545,305,65,425]], exit: [1130,0] },
  { world: 'bonus', title: ['المحطة المهجورة', 'Abandoned Station'], plot: ['اشتغلت إشارة المحطة. اجمع الشحنات حتى تستعد للعبور الفضائي.', 'The station signal is back. Collect its supplies before making the jump to space.'], walls: [[-580,-520,115,1040],[465,-520,115,1040]], exit: [0,-1160] },
  { world: 'space', title: ['حزام النيازك', 'Meteor Belt'], plot: ['الإشارة جابتك لحزام النيازك. شق طريقك بين الصخور وواجه أول مخلوق فضائي.', 'The signal leads into a meteor belt. Pick a route through the rocks and face the first alien creature.'], walls: [[-750,-900,240,240],[-360,260,290,300],[-40,-400,300,230],[480,410,260,250],[780,-790,255,360]], exit: [1130,1020] },
  { world: 'space', title: ['مختبر الإشارة', 'Signal Lab'], plot: ['تتبّعت الإشارة للمختبر. الوحوش تحرس الممرات بين الحجرات. افتح الطريق إلى مركزها.', 'You traced the signal to the lab. Creatures guard the hallways between its chambers. Clear the path to the core.'], walls: [[-780,-850,1400,65],[-780,785,1400,65],[-780,-850,65,540],[-780,310,65,540],[-245,-420,65,840],[405,-420,65,840]], exit: [1130,-930] },
  { world: 'space', title: ['قلب المركبة', 'Ship Core'], plot: ['وصلت للقلب. اهزم قائد الوحوش حتى تفتح بوابة الرجعة.', 'You reached the core. Defeat the alien commander to open the way home.'], walls: [[-810,-1050,680,68],[130,-1050,680,68],[-810,980,680,68],[130,980,680,68],[-410,-410,820,70],[-410,340,820,70]], start: [0,1190], exit: [0,-1190] },
  { world: 'bonus', title: ['بوابة العودة', 'Homeward Gate'], plot: ['انفتح درب الرجعة. اجمع المكافآت وادخل البوابة حتى تبدأ رحلة أصعب بطرق جديدة.', 'The road home is open. Collect the rewards and step through to begin a harder run with new routes.'], walls: [[-630,-100,440,64],[190,35,440,64]], exit: [1110,0] }
];
function storyPoint(x, y, turns) {
  for (let i = 0; i < turns; i++) [x, y] = [-y, x];
  return { x, y };
}

class StoryStage {
  constructor(game, level, mass) {
    this.level = level;
    const index = (level - 1) % STORY_CHAPTERS.length;
    this.journey = Math.floor((level - 1) / STORY_CHAPTERS.length) + 1;
    this.chapter = STORY_CHAPTERS[index];
    this.kind = this.chapter.world;
    this.next = STORY_CHAPTERS[level % STORY_CHAPTERS.length].world;
    this.world = STORY_WORLDS[this.kind];
    this.bonus = this.kind === 'bonus';
    this.goal = (this.bonus ? 10 : 14) + Math.min(level, 16);
    this.bonusSkin = this.world.skins[Math.floor(level / 3) % this.world.skins.length];
    this.eaten = 0;
    this.rewards = new Set();
    const random = rngFrom(level + 2026);
    const turns = (this.journey - 1) % 4;
    this.portal = storyPoint(...this.chapter.exit, turns);
    this.walls = this.chapter.walls.map(([x, y, w, h]) => {
      const a = storyPoint(x, y, turns), b = storyPoint(x + w, y + h, turns);
      return { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(a.x - b.x), h: Math.abs(a.y - b.y) };
    });
    const spawn = storyPoint(...(this.chapter.start || [-1180, 0]), turns);
    this.gateSpawn = spawn;
    const p = game.player;
    p.x = spawn.x; p.y = spawn.y;
    p.ang = p.want = Math.atan2(-p.y, -p.x);
    p.mass = mass; p.resetTrail();
    const candidates = SKINS.filter(s => s.category && s.cost > 0);
    for (let i = 0, count = this.bonus ? 0 : 1 + Math.min(4, Math.floor(level / 3)); i < count; i++) {
      const themed = this.world.skins[(level + i) % this.world.skins.length];
      const skin = i === 0 ? themed : candidates[(level + i) % candidates.length].id;
      const pos = this.freePoint(random, spawn);
      game.worms.push(new Worm(game, {
        ...pos, skin, name: T('storyBoss') + ' ' + (i + 1), inv: 0,
        mass: 65 + Math.min(level * 12 + i * 22, 450),
        ai: { t: 0, wander: 0, aggro: Math.min(0.85, 0.38 + level * 0.025), skill: Math.min(0.92, 0.55 + level * 0.025) }
      }));
    }
    for (let i = 0; i < 380; i++) {
      const pos = this.freePoint(random);
      game.addFood(pos.x, pos.y, this.bonus ? 4 : 2 + random() * 3, FOOD_COLS[i % FOOD_COLS.length], this.bonus);
    }
    for (const type of ['shield', 'magnet', 'gem', 'gem']) {
      const pos = this.freePoint(random);
      game.spawnItem(type, pos.x, pos.y);
    }
    game.rebuild();
  }

  blocked(x, y, r) {
    return Math.abs(x) > STORY_EDGE - r || Math.abs(y) > STORY_EDGE - r ||
      this.walls.some(b => x + r > b.x && x - r < b.x + b.w && y + r > b.y && y - r < b.y + b.h);
  }

  freePoint(random, avoid) {
    let point;
    do {
      point = { x: (random() * 2 - 1) * 1310, y: (random() * 2 - 1) * 1310 };
    } while (this.blocked(point.x, point.y, 100) || (avoid && Math.hypot(point.x - avoid.x, point.y - avoid.y) < 720));
    return point;
  }

  clearRun(x, y, angle, radius) {
    for (const distance of [25, 55, 95, 155]) {
      if (this.blocked(x + Math.cos(angle) * distance, y + Math.sin(angle) * distance, radius)) return false;
    }
    return true;
  }

  steerBoss(w, dt) {
    const ai = w.ai, clearance = w.r * 0.75;
    if (ai.wallT > 0) { ai.wallT -= dt; w.want = ai.wallAngle; w.boost = false; return; }
    if (this.clearRun(w.x, w.y, w.ang, clearance) && this.clearRun(w.x, w.y, w.want, clearance)) return;
    const offsets = [0, 0.45, -0.45, 0.9, -0.9, 1.4, -1.4, 2, -2, 2.6, -2.6, Math.PI];
    const offset = offsets.find(a => this.clearRun(w.x, w.y, w.ang + a, clearance));
    ai.wallAngle = offset === undefined ? w.ang + Math.PI : w.ang + offset;
    ai.wallT = 0.55;
    w.want = ai.wallAngle;
    w.boost = false;
  }

  update(game) {
    for (const w of game.worms) {
      if (!w.alive || !this.blocked(w.x, w.y, w.r * 0.65)) continue;
      if (w === game.player && !game.useShield(w)) { game.kill(w, null); continue; }
      let i = w.trail.length - 1;
      while (i >= 0 && this.blocked(w.trail[i].x, w.trail[i].y, w.r + 10)) i--;
      const previous = w.trail[i] || this.freePoint(Math.random, w.ai ? this.gateSpawn : undefined);
      w.x = previous.x; w.y = previous.y;
      w.ang += Math.PI; w.want = w.ang; w.boost = false; w.resetTrail();
      if (w.ai) { w.ai.wallT = 0; this.steerBoss(w, 0); }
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
