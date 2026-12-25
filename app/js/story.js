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
  { world: 'bonus', title: ['بوابة العودة', 'Homeward Gate'], plot: ['انفتح درب الرجعة. اجمع المكافآت وادخل البوابة حتى تبدأ رحلة أصعب بطرق جديدة.', 'The road home is open. Collect the rewards and step through to begin a harder run with new routes.'], walls: [[-630,-100,440,64],[190,35,440,64]], exit: [1110,0] },
  { world: 'maze', title: ['سراب الصحراء', 'Desert mirage'], plot: ['اتبع المنارات بين الكثبان حتى تصل إلى الواحة.', 'Follow the beacons among the dunes to the oasis.'], walls: [[-900,-850,420,160],[-350,-300,700,140],[520,420,450,160],[-980,680,360,170]], start: [-1160,-950], exit: [1120,1000] },
  { world: 'bonus', title: ['مهرجان الحلوى', 'Candy carnival'], plot: ['استغل مهرجان الحلوى واجمع أكبر كمية قبل البوابة.', 'Feast at the candy carnival before the gate.'], walls: [[-800,-520,160,600],[640,-80,160,600],[-260,-160,520,100]], exit: [1120,800] },
  { world: 'maze', title: ['مدينة العاصفة', 'Storm city'], plot: ['فتّش أحياء المدينة واصمد أمام الحراس حتى تهدأ العاصفة.', 'Explore the city and survive the guards until the storm passes.'], walls: [[-900,-900,400,320],[500,-900,400,320],[-900,580,400,320],[500,580,400,320],[-270,-220,540,440]], start: [-1150,0], exit: [1150,0] },
  { world: 'space', title: ['كهف البلورات', 'Crystal cavern'], plot: ['اجتز المنارات المضيئة واخرج من الكهف.', 'Reach the glowing beacons and escape the cavern.'], walls: [[-830,-1110,130,820],[-830,300,130,810],[-160,-450,320,900],[700,-1110,130,820],[700,300,130,810]], start: [-1190,-950], exit: [1190,970] },
  { world: 'maze', title: ['أعماق المحيط', 'Ocean depths'], plot: ['اجمع الطعام بين الشعاب وواجه حارس الأعماق.', 'Feed among the reefs and face the guardian of the depths.'], walls: [[-650,-750,280,380],[370,-750,280,380],[-650,370,280,380],[370,370,280,380]], exit: [1150,0] },
  { world: 'space', title: ['مجرة اللانهاية', 'Infinite galaxy'], plot: ['المواجهة الأخيرة تفتح رحلة جديدة أصعب. اجتز الحراس واعبر البوابة.', 'The final confrontation opens a tougher journey. Defeat the guardians and cross the gate.'], walls: [[-770,-740,1540,80],[-770,660,1540,80],[-770,-500,100,320],[670,180,100,320],[-200,-200,400,400]], start: [-1140,0], exit: [1140,0] }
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
    this.biome = BIOMES[index];
    this.world = {...STORY_WORLDS[this.kind], floor:this.biome.floor, wall:this.biome.wall, gate:this.biome.accent};
    this.nextBiome = BIOMES[level % STORY_CHAPTERS.length];
    this.objective = ['food','beacons','boss','food','beacons','boss','time','food','beacons','time','boss','food','beacons','food','time','beacons','food','boss'][index];
    this.bonus = this.kind === 'bonus';
    this.goal = (this.bonus ? 14 : 18) + Math.min(level, 24);
    this.timeGoal = 22 + Math.min(level,25); this.beacons = []; this.zones=[]; this.started=game.t;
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
    for(let i=0;i<4;i++){
      let pos=this.freePoint(random,spawn);
      for(let retry=0;retry<60 && (this.beacons.some(b=>Math.hypot(b.x-pos.x,b.y-pos.y)<350)||Math.hypot(pos.x-this.portal.x,pos.y-this.portal.y)<220);retry++) pos=this.freePoint(random,spawn);
      this.beacons.push({...pos,visited:false});this.zones.push({...pos,r:115});
    }
    const candidates = SKINS.filter(s => s.category && s.cost > 0);
    for (let i = 0, count = this.bonus ? 0 : (this.objective==='boss'?2:1) + Math.min(3, Math.floor(level / 5)); i < count; i++) {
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
      game.addFood(pos.x, pos.y, this.bonus ? 4 : 2 + random() * 3, i%4===0?this.biome.accent:FOOD_COLS[i % FOOD_COLS.length], this.bonus);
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
    const valid=p=>!this.blocked(p.x,p.y,100)&&(!avoid||Math.hypot(p.x-avoid.x,p.y-avoid.y)>=720);
    for(let i=0;i<1200;i++){const p={x:(random()*2-1)*1310,y:(random()*2-1)*1310};if(valid(p))return p}
    for(let y=-1250;y<=1250;y+=100)for(let x=-1250;x<=1250;x+=100)if(valid({x,y}))return {x,y};
    throw new Error('No safe stage position');
  }

  speed(w){return zoneSpeed(this.zones,this.biome,w)}
  progress(game){
    if(this.objective==='beacons')return this.beacons.filter(b=>b.visited).length;
    if(this.objective==='time')return Math.floor(game.t-this.started);
    if(this.objective==='boss')return game.worms.filter(w=>w.ai&&w.alive).length;
    return this.eaten;
  }
  target(){return this.objective==='beacons'?this.beacons.length:this.objective==='time'?this.timeGoal:this.objective==='boss'?0:this.goal}
  label(game){const type=this.objective,p=this.progress(game);return T('biome_'+(type==='boss'?'boss':type))+' '+(type==='boss'?p:Math.min(p,this.target())+'/'+this.target())}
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
    if(p.alive)for(const b of this.beacons)if(!b.visited&&Math.hypot(p.x-b.x,p.y-b.y)<85){b.visited=true;game.float(b.x,b.y,'✓',this.biome.accent,28,p)}
    if (p.alive && this.bonus && this.eaten >= this.goal && !this.rewards.has(this.bonusSkin)) {
      this.rewards.add(this.bonusSkin);
      p.skin = this.bonusSkin;
      p.spr = skinSprites(p.skin);
      p.lvl = Math.min(3, p.lvl + 1);
    }
    const passed=this.objective==='boss'?this.progress(game)===0:this.progress(game)>=this.target();
    this.cleared = passed && (!['food','boss'].includes(this.objective)||!game.worms.some(w => w.ai && w.alive));
    return p.alive && this.cleared && Math.hypot(p.x - this.portal.x, p.y - this.portal.y) < 70;
  }

  draw(ctx, time) {
    drawBiome(ctx,this.biome,-STORY_EDGE,-STORY_EDGE,STORY_EDGE*2,STORY_EDGE*2);
    ctx.strokeStyle=this.biome.accent;ctx.lineWidth=8;ctx.strokeRect(-STORY_EDGE,-STORY_EDGE,STORY_EDGE*2,STORY_EDGE*2);
    for(const b of this.walls)drawWorldWall(ctx,this.biome,b);
    for(let i=0;i<this.zones.length;i++)drawZone(ctx,this.zones[i],this.biome,time,this.objective==='beacons'?(this.beacons[i].visited?'✓':'★'):zoneLabel(this.biome));
    const { x, y } = this.portal;
    ctx.strokeStyle = this.cleared ? this.nextBiome.accent : '#84909b';
    ctx.fillStyle = '#090b14';
    ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(x, y, 62 + Math.sin(time * 4) * 4, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 24px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(this.cleared ? T('biomeGate') : T('storyLocked'), x, y + 8);
  }
}
