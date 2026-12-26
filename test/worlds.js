// Actual browser entry-point regression checks; objective transitions are accelerated by test state.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
(async()=>{
 const out=path.resolve(process.argv[2]||'world-previews');fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({headless:true});
 try{
 const page=await browser.newPage({viewport:{width:1280,height:720}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('file://'+path.resolve('app/index.html'));await page.locator('#btnStory').waitFor();
 await page.locator('#name').fill('IBRA');
 // Exercise upgrade from a realistic 1.2.3 persisted profile, including a later journey.
 await page.evaluate(()=>{localStorage.setItem('ibraworm',JSON.stringify({migrated:2,name:'Upgrade',skin:'dragon',owned:['classic','dragon'],lv:{dragon:2},coins:12345,gems:39,best:9876,games:12,storyLevel:14,storyMass:147,lang:'ar',sound:0}));});
 await page.reload();await page.locator('#btnStory').waitFor();
 const restored=await page.evaluate(()=>({level:save.storyLevel,mass:save.storyMass,skin:save.skin,coins:save.coins,gems:save.gems,star:save.lv.dragon,oldBest:save.best,arena:save.arenaLevel}));
 assert.deepEqual(restored,{level:20,mass:147,skin:'dragon',coins:12345,gems:39,star:2,oldBest:9876,arena:1});
 await page.reload();await page.locator('#btnStory').waitFor();assert.equal(await page.evaluate(()=>save.storyLevel),20,'Migration repeated');
 await page.locator('#btnStory').click();assert.equal(await page.evaluate(()=>S.G.story.chapter.title[1]),'Flooded Passages');
 await page.locator('#btnStoryExit').click();
 await page.evaluate(()=>{save.storyLevel=1;save.storyMass=18;persist()});
 await page.locator('#btnStory').click();await page.locator('#btnStoryGo').click();
 console.log('PASS: persisted 1.2.3 upgrade retained skin, coins, gems, rank, mass and chapter');
 const before=await page.evaluate(()=>({x:S.G.player.x,y:S.G.player.y}));
 await page.keyboard.down('ArrowRight');await page.waitForTimeout(350);await page.keyboard.up('ArrowRight');
 const after=await page.evaluate(()=>({x:S.G.player.x,y:S.G.player.y}));
 assert(Math.hypot(after.x-before.x,after.y-before.y)>10,'Story controls moved');
 await page.evaluate(()=>{paused=true;});
 const info=await page.evaluate(()=>{
  const rows=[]; const n=STORY_CHAPTERS.length; 
  for(let lv=1;lv<=n*2;lv++){
   const g=new Game({mode:'story',humans:[{pid:1,...me()}],bots:0,foodTarget:0});
   const st=g.story=new StoryStage(g,lv,18);
   const p=g.player,step=40,lo=-1400,hi=1400,N=71;
   const ix=x=>Math.round((x-lo)/step), coord=i=>lo+i*step;
   const q=[[ix(p.x),ix(p.y)]],seen=new Set();
   for(let j=0;j<q.length;j++){
    const [x,y]=q[j],k=x+','+y;if(x<0||y<0||x>=N||y>=N||seen.has(k)||st.blocked(coord(x),coord(y),25))continue;
    seen.add(k);q.push([x+1,y],[x-1,y],[x,y+1],[x,y-1]);
   }
   const reach=o=>[-1,0,1].some(dx=>[-1,0,1].some(dy=>seen.has((ix(o.x)+dx)+','+(ix(o.y)+dy))));
   if(!reach(st.portal))throw Error('Unreachable portal: '+lv);
   if(st.objective==='beacons'&&st.beacons.some(b=>!reach(b)))throw Error('Unreachable beacon: '+lv);
   if(st.blocked(p.x,p.y,25))throw Error('Blocked spawn '+lv);
   if(st.update(g)||st.cleared)throw Error('Premature gate '+lv);
   if(st.objective==='beacons')st.beacons.forEach(b=>{p.x=b.x;p.y=b.y;st.update(g)});
   if(st.objective==='time')g.t=st.timeGoal+1;
   if(st.objective==='food')st.eaten=st.goal;
   if(['food','boss'].includes(st.objective))g.worms.filter(w=>w.ai).forEach(w=>w.alive=false);
   p.x=st.portal.x;p.y=st.portal.y;
   if(!st.update(g))throw Error('Gate did not open '+lv);
   rows.push([lv,st.biome.id,st.objective]);
  }return rows;
 });
 const bossTest=await page.evaluate(()=>{
  const g=new Game({mode:'story',humans:[{pid:1,...me()}],bots:0,foodTarget:0});
  const st=g.story=new StoryStage(g,1,18),w=g.worms.find(w=>w.ai);
  w.x=-965;w.y=100;w.ang=0;w.want=0;w.resetTrail();g.rebuild();
  const x=w.x,y=w.y;let bad=0;
  for(let i=0;i<300;i++){g.t+=1/60;w.update(1/60);st.update(g);if(st.blocked(w.x,w.y,w.r*.65))bad++;if(i%20===0)g.rebuild()}
  return {distance:Math.hypot(w.x-x,w.y-y),bad,alive:w.alive}
 });
 assert(bossTest.alive&&bossTest.distance>100&&bossTest.bad===0,JSON.stringify(bossTest));
 console.log('PASS: a boss turns away from a story wall',JSON.stringify(bossTest));
 const naturalSolo=await page.evaluate(()=>{
  const g=new Game({mode:'local',humans:[{pid:1,...me()}],bots:0,foodTarget:700,seed:43210});
  applySoloWorld(g,1);const p=g.player;
  for(let i=0;i<5400&&p.alive;i++){
   if(i%12===0){let near=null,min=Infinity;for(const f of g.food){if(f.dead||Math.hypot(f.x,f.y)>WORLD_R-260)continue;const d=(f.x-p.x)**2+(f.y-p.y)**2;if(d<min){near=f;min=d}}if(near)p.want=Math.atan2(near.y-p.y,near.x-p.x);}
   g.step(1/60);if(g.arena.update(g))return {passed:true,eaten:g.arena.eaten,t:g.t};
  }
  return {passed:false,alive:p.alive,eaten:g.arena.eaten,t:g.t};
 });
 assert(naturalSolo.passed,JSON.stringify(naturalSolo));console.log('PASS: solo objective cleared by normal movement and food collision',JSON.stringify(naturalSolo));
 console.log('Story path and objective checks',JSON.stringify(info));assert.equal(info.length,36);assert.equal(new Set(info.slice(0,18).map(r=>r[1])).size,18);
 for(let lv=1;lv<=18;lv++){
  await page.evaluate(lv=>{save.storyLevel=lv;save.storyMass=18;startStory();},lv);
  await page.locator('#btnStoryGo').click();
  await page.evaluate(()=>{paused=true;});
  await page.waitForTimeout(120);
  await page.screenshot({path:path.join(out,'story-'+String(lv).padStart(2,'0')+'.png')});
 }
 // Verify real story transition saves the next stage, without erasing skin or coins.
 const storyResult=await page.evaluate(()=>{
  save.storyLevel=1;startStory();const g=S.G,st=g.story;st.eaten=st.goal;g.worms.filter(w=>w.ai).forEach(w=>w.alive=false);g.player.x=st.portal.x;g.player.y=st.portal.y;
  if(!st.update(g))throw Error('story gate');finishStoryStage(g);return {level:save.storyLevel,newLevel:S.G.story.level};
 });
 assert.deepEqual(storyResult,{level:2,newLevel:2});
 await page.evaluate(()=>{toMenu();save.arenaLevel=1;});
 await page.locator('#btnPlay').click();await page.evaluate(()=>{paused=true;});
 const solo=await page.evaluate(()=>{
  const g=S.G,p=g.player, start=p.mass, rows=[];
  for(let level=1;level<=18;level++){
   const w=g.arena;if(w.level!==level)throw Error('Wrong arena '+level);
   if(w.update(g))throw Error('Immediate clear '+level);
   switch(w.type){case 'food':w.eaten=w.goal;break;case 'coins':p.coins+=w.goal;break;case 'time':g.t+=w.goal+1;break;case 'beacons':w.zones.slice(0,w.goal).forEach(z=>{p.x=z.x;p.y=z.y;w.update(g)});break;case 'growth':p.mass+=w.goal+1;break;case 'kills':p.kills+=w.goal;break;}
   if(!w.update(g))throw Error('Solo goal not cleared '+level+' '+w.type);
   const mass=p.mass;advanceSoloWorld(g);
   if(g.player!==p||p.mass!==mass||save.arenaLevel!==level+1)throw Error('Solo progression reset player or save');
   rows.push([level,w.biome.id,w.type]);
  }
  return rows;
 });
 assert.equal(new Set(solo.map(r=>r[1])).size,18);assert.equal(new Set(solo.map(r=>r[2])).size,6);console.log('Solo objective checks',JSON.stringify(solo));
 for(let lv of [1,2,3,5,8,10,13,14,16,18]){
  await page.evaluate(lv=>{save.arenaLevel=lv;startSolo();paused=true;},lv);
  await page.waitForTimeout(100);await page.screenshot({path:path.join(out,'solo-'+String(lv).padStart(2,'0')+'.png')});
 }
 await page.setViewportSize({width:390,height:844});await page.evaluate(()=>{save.storyLevel=16;startStory();});await page.locator('#btnStoryGo').click();await page.evaluate(()=>{paused=true;});await page.screenshot({path:path.join(out,'mobile-story.png')});
 await page.evaluate(()=>{toMenu();save.arenaLevel=2;startSolo();paused=true;});await page.screenshot({path:path.join(out,'mobile-solo.png')});
 assert.deepEqual(errors,[]);console.log('PASS: 36 story maps, 18 solo worlds, 6 solo objectives, real menu/keyboard, desktop and mobile viewport screenshots');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
