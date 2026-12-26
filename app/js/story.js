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

// A deterministic clearance grid makes procedural additions safe and reproducible.
function stageReach(walls,spawn,exit,margin=58){
 const step=70,lo=-1330,N=39,open=new Uint8Array(N*N),seen=new Uint8Array(N*N),points=[];
 const blocked=(x,y)=>walls.some(b=>x+margin>b.x&&x-margin<b.x+b.w&&y+margin>b.y&&y-margin<b.y+b.h);
 let nearest=-1,min=Infinity,total=0;
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=lo+i*step,y=lo+j*step,k=j*N+i;if(blocked(x,y))continue;open[k]=1;total++;const d=(x-spawn.x)**2+(y-spawn.y)**2;if(d<min){min=d;nearest=k}}
 if(nearest<0)return {points:[],exit:false,ratio:0};
 const q=[nearest];seen[nearest]=1;let exitOK=false;
 for(let n=0;n<q.length;n++){const k=q[n],i=k%N,j=Math.floor(k/N),x=lo+i*step,y=lo+j*step;points.push({x,y});if(Math.hypot(x-exit.x,y-exit.y)<105)exitOK=true;
 for(const [a,b] of [[i+1,j],[i-1,j],[i,j+1],[i,j-1]]){if(a<0||b<0||a>=N||b>=N)continue;const z=b*N+a;if(open[z]&&!seen[z]){seen[z]=1;q.push(z)}}}
 return {points,exit:exitOK,ratio:points.length/Math.max(total,1)};
}
function bodyClear(game,x,y,r){
 let ok=true;game.segGrid.each(x,y,r+64,s=>{if(s.w.alive&&Math.hypot(s.x-x,s.y-y)<r+s.w.r){ok=false;return false}});return ok;
}
function storyPalette(base,level){
 if(level<=18&&level%5!==0)return base;
 const colors=['#b460df','#2abfbe','#ec8c32','#6d8ee8','#e55f83','#63cf8f'],tone=colors[Math.floor((level-1)/18+level)%colors.length];
 const mix=(a,b,f)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-f)+parseInt(b.slice(i,i+2),16)*f).toString(16).padStart(2,'0')).join('');
 const boss=level%5===0;
 return {...base,id:base.id+'-'+level,seed:level*71+981,floor:mix(base.floor,boss?'#44091b':tone,boss?.42:.20),wall:mix(base.wall,boss?'#ba3948':tone,.32),accent:mix(base.accent,boss?'#ffad56':tone,.40)};
}
class StoryStage {
  constructor(game, level, mass) {
    this.level = level;
    const index = (level - 1) % STORY_CHAPTERS.length;
    this.journey = Math.floor((level - 1) / STORY_CHAPTERS.length) + 1;
    this.chapter = STORY_CHAPTERS[index];
    this.kind = this.chapter.world;
    this.next = STORY_CHAPTERS[level % STORY_CHAPTERS.length].world;
    this.biome = storyPalette(BIOMES[index],level);
    this.world = {...STORY_WORLDS[this.kind], floor:this.biome.floor, wall:this.biome.wall, gate:this.biome.accent};
    this.nextBiome = BIOMES[level % STORY_CHAPTERS.length];
    this.bossEvent=level%5===0;
    const pattern=['food','beacons','gold','time','boss','food','switches','gold','time','boss','beacons','food','gold','switches','boss','time','beacons','gold'];
    this.objective=this.bossEvent?'boss':pattern[(level-1)%pattern.length];
    this.bonus = this.kind === 'bonus' && !this.bossEvent && this.objective!=='boss';
    this.darkness=level>=7&&(index===0||index===15||level%7===0);
    this.plot=this.bossEvent?['ظهر حارس المنطقة، تجاوز الحواجز وواجهه.','The guardian has arrived; evade the hazards and challenge it.']:({
      food:['طاقة المنطقة ضاعت، اجمعها حتى تتنشط البوابة.','Restore the region’s energy to activate the gate.'],
      gold:['ظهرت تفاحات ذهبية نادرة؛ التقطها قبل اختفائها.','Rare golden apples have appeared; collect them before they vanish.'],
      time:['العالم غير مستقر، اصمد حتى تنفتح البوابة.','The world is unstable; survive until the gate opens.'],
      beacons:['المنارات ترشدك إلى الطريق، فعّلها واحدة تلو الأخرى.','The beacons guide you onward; activate each one.'],
      switches:['أوقف الحواجز المتحركة بمفاتيحها المضيئة.','Disable the moving barriers with their glowing switches.'],
      boss:['واجه الحراس حتى تفتح طريقك.','Defeat the guardians to open your path.']
    })[this.objective];
    this.goldCount=0;this.goldGoal=3+Math.min(4,Math.floor(level/12));
    this.switches=0;this.specials=[];this.hazards=[];this.pairs=[];this.nextGold=0;
    this.game=game;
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
    // Add seed-specific obstacle arrangements only if the spawn-to-gate route
    // and open-area connectivity remain valid. No unsafe random walls.
    let reach=stageReach(this.walls,spawn,this.portal);
    const wanted=1+Math.min(5,Math.floor(level/6));
    for(let tries=0,added=0;tries<55&&added<wanted;tries++){
      if(!reach.exit||!reach.points.length)break;
      const q=reach.points[(random()*reach.points.length)|0];
      const w=85+Math.floor(random()*3)*55,h=85+Math.floor(random()*3)*55;
      const b={x:q.x-w/2,y:q.y-h/2,w,h};
      if(Math.hypot(q.x-spawn.x,q.y-spawn.y)<430||Math.hypot(q.x-this.portal.x,q.y-this.portal.y)<350||this.blocked(q.x,q.y,Math.max(w,h)/2+105))continue;
      const candidate=stageReach([...this.walls,b],spawn,this.portal);
      if(candidate.exit&&candidate.ratio>=Math.min(.96,reach.ratio-.005)&&candidate.points.length>350){this.walls.push(b);reach=candidate;added++;}
    }
    this.reach=reach.points;
    const p = game.player;
    p.x = spawn.x; p.y = spawn.y;
    p.ang = p.want = Math.atan2(-p.y, -p.x);
    p.mass = mass; p.resetTrail();
    for(let i=0;i<4;i++){
      let pos=this.freePoint(random,spawn);
      for(let retry=0;retry<60 && (this.beacons.some(b=>Math.hypot(b.x-pos.x,b.y-pos.y)<350)||Math.hypot(pos.x-this.portal.x,pos.y-this.portal.y)<220);retry++) pos=this.freePoint(random,spawn);
      this.beacons.push({...pos,visited:false});this.zones.push({...pos,r:115});
    }
    if(level>=3){
      for(let i=0;i<2;i++){const pos=this.chooseFeature(random,180);if(pos)this.pairs.push({...pos,r:68})}
      if(this.pairs.length!==2)this.pairs=[];
    }
    if(level>=4&&(this.bossEvent||this.objective==='switches'||index===6||level%4===0)){
      const count=this.objective==='switches'?3:Math.min(4,1+Math.floor(level/10));
      for(let i=0;i<count;i++){
       const pos=this.chooseFeature(random,165);
       if(pos)this.hazards.push({cx:pos.x,cy:pos.y,x:pos.x-70,y:pos.y-24,w:140,h:48,axis:i%2,phase:i*1.4,active:false,warning:false,off:false});
      }
      if(this.objective==='switches'&&!this.hazards.length){this.objective='beacons';this.plot=['المنارات ترشدك إلى الطريق، فعّلها كلها.','The beacons guide you onward; activate each one.'];}
    }
    const candidates = SKINS.filter(s => s.category && s.cost > 0);
    for (let i = 0, count = this.bonus ? 0 : (this.bossEvent?2+Math.min(3,Math.floor(level/15)):this.objective==='boss'?2:1+Math.min(2,Math.floor(level/8))); i < count; i++) {
      const themed = this.world.skins[(level + i) % this.world.skins.length];
      const skin = i === 0 ? themed : candidates[(level + i) % candidates.length].id;
      const pos = this.freePoint(random, spawn);
      game.worms.push(new Worm(game, {
        ...pos, skin, name: (this.bossEvent&&i===0?'★ '+T('eventBoss'):T('storyBoss')) + ' ' + (i + 1), inv: 0,
        mass: (this.bossEvent&&i===0?150:65) + Math.min(level * 12 + i * 22, 450),
        ai: { t: 0, wander: 0, aggro: Math.min(0.85, 0.38 + level * 0.025), skill: Math.min(0.92, 0.55 + level * 0.025) }
      }));
    }
    game.rebuild();
    for (let i = 0; i < 380; i++) {
      const pos = this.freePoint(random,undefined,true);
      game.addFood(pos.x, pos.y, this.bonus ? 4 : 2 + random() * 3, i%4===0?this.biome.accent:FOOD_COLS[i % FOOD_COLS.length], this.bonus);
    }
    for (const type of ['shield', 'magnet', 'gem', 'gem']) {
      const pos = this.freePoint(random,undefined,true);
      game.spawnItem(type, pos.x, pos.y);
    }
    if(level>=3||this.objective==='gold')this.spawnSpecial('gold',game,random);
    if(level>=4)this.spawnSpecial('shrink',game,random);
    if(this.objective==='switches')for(const h of this.hazards){const pos=this.freePoint(random,undefined,true);this.specials.push({...pos,type:'switch',hazard:h,expires:Infinity})}
    game.rebuild();
  }

  chooseFeature(random,margin){
    for(let i=0;i<400;i++){
     const pos=this.freePoint(random);
     if(this.blocked(pos.x,pos.y,margin)||Math.hypot(pos.x-this.gateSpawn.x,pos.y-this.gateSpawn.y)<400||Math.hypot(pos.x-this.portal.x,pos.y-this.portal.y)<400)continue;
     if([...this.pairs,...this.hazards.map(h=>({x:h.cx,y:h.cy})),...this.beacons].some(q=>Math.hypot(pos.x-q.x,pos.y-q.y)<400))continue;
     return pos;
    }return null;
  }
  spawnSpecial(type,game,R=Math.random){
    const pos=this.freePoint(R,undefined,true);
    this.specials.push({...pos,type,expires:type==='gold'?game.t+14:Infinity});
  }
  tickFeatures(game){
    const p=game.player;
    for(const h of this.hazards){
      const phase=(game.t+h.phase)%7;
      const move=Math.sin((game.t+h.phase)*.8)*70;
      h.x=h.cx-70+(h.axis?0:move);h.y=h.cy-24+(h.axis?move:0);
      h.warning=!h.off&&phase>=3&&phase<4.4;h.active=!h.off&&phase>=4.4;
    }
    if(!p.alive)return;
    if(this.pairs.length===2&&game.t>=(p.portalUntil||0)){
      const from=this.pairs.findIndex(z=>Math.hypot(z.x-p.x,z.y-p.y)<z.r);
      if(from!==-1){
       const z=this.pairs[1-from],a=p.ang,x=z.x+Math.cos(a)*100,y=z.y+Math.sin(a)*100;
       if(!this.blocked(x,y,p.r+15)&&bodyClear(game,x,y,p.r+12)){
        p.x=x;p.y=y;p.portalUntil=game.t+2;p.resetTrail();game.burst(x,y,this.biome.accent,18,p.r);game.rebuild();
       }
      }
    }
    for(const it of this.specials){
      if(it.dead||game.t>=it.expires){it.dead=true;continue}
      if(Math.hypot(p.x-it.x,p.y-it.y)>p.r+25)continue;
      it.dead=true;
      if(it.type==='gold'){this.goldCount++;p.mass+=10;p.coins+=2;p.stageScore=(p.stageScore||0)+40;game.float(it.x,it.y,'+40', '#ffe184',29,p);this.nextGold=game.t+1}
      if(it.type==='shrink'){p.mass=Math.max(18,p.mass*.77);p.resetTrail();game.float(it.x,it.y,T('tailShrink'),'#8bf0a5',23,p)}
      if(it.type==='switch'){it.hazard.off=true;it.hazard.active=false;this.switches++;game.float(it.x,it.y,'✓','#8bf0a5',28,p)}
      game.burst(it.x,it.y,it.type==='gold'?'#ffe184':this.biome.accent,22,p.r);
      game.events.push({type:'eat',w:p,v:10});
    }
    this.specials=this.specials.filter(it=>!it.dead);
    if((this.level>=3||this.objective==='gold')&&!this.specials.some(it=>it.type==='gold')&&game.t>=this.nextGold){this.spawnSpecial('gold',game);this.nextGold=game.t+2}
  }

  blocked(x, y, r) {
    return Math.abs(x) > STORY_EDGE - r || Math.abs(y) > STORY_EDGE - r ||
      this.walls.some(b=>x+r>b.x&&x-r<b.x+b.w&&y+r>b.y&&y-r<b.y+b.h)||
      this.hazards.some(b=>b.active&&!b.off&&x+r>b.x&&x-r<b.x+b.w&&y+r>b.y&&y-r<b.y+b.h);
  }

  freePoint(random, avoid, food=false) {
    const valid=p=>!this.blocked(p.x,p.y,100)&&(!avoid||Math.hypot(p.x-avoid.x,p.y-avoid.y)>=720)&&(!food||(bodyClear(this.game,p.x,p.y,22)&&!this.hazards.some(h=>Math.abs(p.x-h.cx)<190&&Math.abs(p.y-h.cy)<140)&&!this.pairs.some(z=>Math.hypot(p.x-z.x,p.y-z.y)<100)));
    for(let i=0;i<1200;i++){const q=this.reach?.length?this.reach[(random()*this.reach.length)|0]:null;const p=q?{x:q.x+(random()-.5)*42,y:q.y+(random()-.5)*42}:{x:(random()*2-1)*1310,y:(random()*2-1)*1310};if(valid(p))return p}
    for(const p of (this.reach||[]))if(valid(p))return {...p};
    for(let y=-1250;y<=1250;y+=100)for(let x=-1250;x<=1250;x+=100)if(valid({x,y}))return {x,y};
    throw new Error('No safe stage position');
  }

  speed(w){return zoneSpeed(this.zones,this.biome,w)*(this.bossEvent?(w.ai?1.13:1.05):1+Math.min(.28,this.journey*.015))}
  progress(game){
    if(this.objective==='beacons')return this.beacons.filter(b=>b.visited).length;
    if(this.objective==='time')return Math.floor(game.t-this.started);
    if(this.objective==='gold')return this.goldCount;
    if(this.objective==='switches')return this.switches;
    if(this.objective==='boss')return game.worms.filter(w=>w.ai&&w.alive).length;
    return this.eaten;
  }
  target(){return this.objective==='beacons'?this.beacons.length:this.objective==='time'?this.timeGoal:this.objective==='boss'?0:this.objective==='gold'?this.goldGoal:this.objective==='switches'?this.hazards.length:this.goal}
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
    this.tickFeatures(game);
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
    const passed=this.objective==='boss'?this.progress(game)===0:this.progress(game)>=this.target();
    if (p.alive && this.bonus && passed && !this.rewards.has(this.bonusSkin)) {
      this.rewards.add(this.bonusSkin);
      p.skin = this.bonusSkin;
      p.spr = skinSprites(p.skin);
      p.lvl = Math.min(3, p.lvl + 1);
    }
    this.cleared = passed && (this.objective!=='boss'||!game.worms.some(w => w.ai && w.alive));
    return p.alive && this.cleared && Math.hypot(p.x - this.portal.x, p.y - this.portal.y) < 70;
  }

  drawDarkness(ctx,player,view){
   if(!this.darkness||!player?.alive)return;
   const gr=ctx.createRadialGradient(player.x,player.y,120,player.x,player.y,430);
   gr.addColorStop(0,'#00000000');gr.addColorStop(.52,'#04051512');gr.addColorStop(1,'#02040aee');
   ctx.fillStyle=gr;ctx.fillRect(view.x,view.y,view.w,view.h);
  }
  draw(ctx, time) {
    drawBiome(ctx,this.biome,-STORY_EDGE,-STORY_EDGE,STORY_EDGE*2,STORY_EDGE*2);
    ctx.strokeStyle=this.biome.accent;ctx.lineWidth=8;ctx.strokeRect(-STORY_EDGE,-STORY_EDGE,STORY_EDGE*2,STORY_EDGE*2);
    for(const b of this.walls)drawWorldWall(ctx,this.biome,b);
    for(let i=0;i<this.zones.length;i++)drawZone(ctx,this.zones[i],this.biome,time,this.objective==='beacons'?(this.beacons[i].visited?'✓':'★'):zoneLabel(this.biome));
    for(const h of this.hazards){
      if(h.off)continue;
      ctx.save();ctx.strokeStyle=h.warning?'#ffe184':h.active?'#ff6349':'#c98f5b55';ctx.fillStyle=h.active?'#e0442999':h.warning?'#ffca2844':'#ffffff10';ctx.lineWidth=h.warning?6:3;
      ctx.setLineDash(h.active?[]:[12,8]);ctx.fillRect(h.x,h.y,h.w,h.h);ctx.strokeRect(h.x,h.y,h.w,h.h);ctx.restore();
    }
    for(const z of this.pairs){ctx.save();ctx.strokeStyle='#aa8dff';ctx.fillStyle='#7045c655';ctx.lineWidth=6;ctx.beginPath();ctx.arc(z.x,z.y,z.r,0,TAU);ctx.fill();ctx.stroke();ctx.strokeStyle='#f4d8ff';ctx.setLineDash([14,12]);ctx.beginPath();ctx.arc(z.x,z.y,z.r-13,0,TAU);ctx.stroke();ctx.restore();}
    for(const it of this.specials){
     if(it.dead)continue;
     const col=it.type==='gold'?'#ffe16b':it.type==='shrink'?'#65efaa':'#74e4ff';
     ctx.save();ctx.translate(it.x,it.y);ctx.shadowColor=col;ctx.shadowBlur=18;ctx.fillStyle=col;ctx.beginPath();ctx.arc(0,0,20+Math.sin(time*5)*2,0,TAU);ctx.fill();ctx.shadowBlur=0;ctx.font='bold 22px sans-serif';ctx.textAlign='center';ctx.fillStyle='#10151f';ctx.fillText(it.type==='gold'?'★':it.type==='shrink'?'−':'✓',0,8);
     if(it.type==='gold'){ctx.fillStyle=col;ctx.font='bold 19px sans-serif';ctx.fillText(Math.max(0,Math.ceil(it.expires-time))+'s',0,-30)}ctx.restore();
    }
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
