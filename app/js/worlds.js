
'use strict';
// Original illustrated biomes. Drawn into a repeatable texture once, not every frame.
const BIOMES = [
 ['jungle','غابة العمالقة','Giant jungle','#173b30','#2c6946','#baf571','leaves','boost'],
 ['reef','الشعاب المرجانية','Coral reef','#09364c','#187a90','#74f4e8','coral','slow'],
 ['ruins','مدينة الأطلال','Ancient ruins','#4a3930','#8a6d53','#ffdc83','stone','boost'],
 ['vault','خزنة الذهب','Golden vault','#342714','#91672d','#ffe184','coins','rich'],
 ['ash','وديان الرماد','Ash canyon','#38252b','#6e4043','#ff9a63','cracks','slow'],
 ['forge','مصانع النار','Fire foundry','#301b18','#9a422a','#ffb14e','metal','boost'],
 ['volcano','قلب البركان','Volcano heart','#3b1018','#a52b25','#ffbb42','cracks','slow'],
 ['ice','مملكة الجليد','Ice kingdom','#193d59','#397c9e','#b5f8ff','ice','boost'],
 ['meteor','حزام النيازك','Meteor belt','#202036','#484c70','#ffcb9d','meteor','slow'],
 ['lab','المختبر النيون','Neon laboratory','#1d183c','#533779','#e2a4ff','circuit','boost'],
 ['core','قلب المركبة','Starship core','#192d3d','#3f748c','#94ffec','metal','rich'],
 ['garden','حديقة الأحلام','Dream garden','#322b48','#815b8b','#ffd2f6','flowers','rich'],
 ['desert','بحر الرمال','Sea of sand','#594126','#ac7943','#ffe09b','dunes','slow'],
 ['candy','جزيرة الحلوى','Candy island','#472a4b','#9a537e','#ffd2ed','candy','rich'],
 ['storm','مدينة العاصفة','Storm city','#29394b','#54687e','#c4efff','streets','boost'],
 ['crystal','كهف البلور','Crystal caves','#253052','#5355a1','#acb8ff','crystal','slow'],
 ['abyss','قاع المحيط','Ocean abyss','#132b44','#235976','#73ebd0','coral','rich'],
 ['cosmos','مجرة اللانهاية','Infinite galaxy','#201239','#6a3b95','#ffc5fc','stars','boost']
].map(([id,ar,en,floor,wall,accent,art,effect])=>({id:id.trim(),name:[ar,en],floor,wall,accent,art,effect}));
const WORLD_TILE = 384;
const worldTiles = new Map();
function worldPoly(g, points, fill, stroke) {
 g.beginPath(); points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();
 if(fill){g.fillStyle=fill;g.fill()} if(stroke){g.strokeStyle=stroke;g.lineWidth=2;g.stroke()}
}
function worldTile(b) {
 if(worldTiles.has(b.id)) return worldTiles.get(b.id);
 const c=document.createElement('canvas'); c.width=c.height=WORLD_TILE; const g=c.getContext('2d');
 const R=rngFrom(b.seed||981+BIOMES.indexOf(b)*71); g.fillStyle=b.floor;g.fillRect(0,0,384,384);
 const line=(a,d,col,w=2)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(...a);g.lineTo(...d);g.stroke()};
 const circ=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
 for(let i=0;i<1200;i++){g.fillStyle=R()<.5?'#ffffff09':'#00000013';g.fillRect(R()*384,R()*384,1+R()*4,1+R()*3)}
 if(b.art==='metal'||b.art==='circuit'||b.art==='streets'||b.art==='stone'){
  for(let y=0;y<384;y+=96)for(let x=0;x<384;x+=96){
   g.fillStyle=b.wall+'30';g.fillRect(x+5,y+5,86,86);g.strokeStyle=b.accent+'22';g.strokeRect(x+6,y+6,84,84);
   if(b.art==='circuit'){line([x+8,y+48],[x+48,y+48],b.accent+'66',3);line([x+48,y+48],[x+48,y+8],b.accent+'66',3);circ(x+48,y+48,5,b.accent+'88')}
   if(b.art==='streets'){line([x,y+48],[x+96,y+48],'#a0c5d522',2);line([x+48,y],[x+48,y+96],'#a0c5d522',2);g.fillStyle='#10172188';g.fillRect(x+12,y+12,26,26)}
   if(b.art==='metal'){for(const dx of [12,84])for(const dy of [12,84])circ(x+dx,y+dy,3,b.accent+'70');line([x+17,y+78],[x+78,y+17],b.accent+'22',4)}
   if(b.art==='stone'){line([x+48,y+6],[x+40,y+48], '#0b0a0944',2);line([x+40,y+48],[x+60,y+70],'#0b0a0944',2)}
  }
 }
 for(let i=0;i<28;i++){
  const x=28+R()*328,y=28+R()*328,s=10+R()*22;
  g.save();g.translate(x,y);g.rotate(R()*TAU);
  if(b.art==='leaves'||b.art==='flowers'){
   for(let j=0;j<5;j++){g.rotate(TAU/5);g.fillStyle=j%2?b.wall+'a0':b.accent+'42';g.beginPath();g.ellipse(s*.8,0,s,.38*s,0,0,TAU);g.fill()}
   if(b.art==='flowers')circ(0,0,s*.22,b.accent+'cc');
  }else if(b.art==='coral'){
   for(let j=-2;j<=2;j++){let xx=j*s*.4;line([0,0],[xx,-s],b.wall+'aa',5);circ(xx,-s,3,b.accent+'99')}
  }else if(b.art==='cracks'){
   worldPoly(g,[[-s,-s*.6],[0,-s],[s,s*.1],[s*.4,s],[-s*.8,s*.4]],b.wall+'75',b.accent+'60');line([-s*.7,-s*.5],[s*.6,s*.5],b.accent+'80',2);
  }else if(b.art==='meteor'||b.art==='crystal'||b.art==='ice'){
   worldPoly(g,[[-s,-s*.3],[-s*.4,-s],[s*.55,-s*.8],[s,s*.25],[s*.1,s],[-s*.7,s*.55]],b.wall+'70',b.accent+'55');
   worldPoly(g,[[0,-s*.8],[s,s*.25],[0,s*.8]],b.accent+'40');if(b.art==='ice')line([-s,0],[s,0],b.accent+'66');
  }else if(b.art==='dunes'){
   g.strokeStyle=b.accent+'48';g.lineWidth=3;g.beginPath();g.moveTo(-s,0);g.quadraticCurveTo(0,-s,s,0);g.stroke();
  }else if(b.art==='coins'||b.art==='candy'){
   circ(0,0,s*.55,b.wall+'90');circ(-s*.15,-s*.1,s*.3,b.accent+'70');g.strokeStyle=b.accent+'99';g.lineWidth=2;g.beginPath();g.arc(0,0,s*.55,0,TAU);g.stroke();
  }else if(b.art==='stars'){
   worldPoly(g,[[0,-s*.6],[s*.12,-s*.12],[s*.6,0],[s*.12,s*.12],[0,s*.6],[-s*.12,s*.12],[-s*.6,0],[-s*.12,-s*.12]],b.accent+'aa');circ(0,0,s*.13,'#ffffffbb');
  }
  g.restore();
 }
 worldTiles.set(b.id,c);if(worldTiles.size>26)worldTiles.delete(worldTiles.keys().next().value);return c;
}
function drawBiome(ctx,b,x,y,w,h,low=false){
 const tile=worldTile(b);ctx.fillStyle=ctx.createPattern(tile,'repeat')||b.floor;ctx.fillRect(x,y,w,h);
}
function drawWorldWall(ctx,b,r){
 ctx.fillStyle='#00000055';ctx.fillRect(r.x+8,r.y+12,r.w,r.h);
 const grad=ctx.createLinearGradient(r.x,r.y,r.x,r.y+r.h);grad.addColorStop(0,b.wall);grad.addColorStop(1,b.floor);ctx.fillStyle=grad;ctx.fillRect(r.x,r.y,r.w,r.h);
 ctx.strokeStyle=b.accent+'bb';ctx.lineWidth=3;ctx.strokeRect(r.x+2,r.y+2,r.w-4,r.h-4);
 // Inlaid joins on both horizontal and vertical walls.
 ctx.strokeStyle=b.accent+'44';ctx.lineWidth=2;ctx.beginPath();
 if(r.w>=r.h){for(let x=r.x+70;x<r.x+r.w;x+=70){ctx.moveTo(x,r.y+6);ctx.lineTo(x,r.y+r.h-6)}}else{for(let y=r.y+70;y<r.y+r.h;y+=70){ctx.moveTo(r.x+6,y);ctx.lineTo(r.x+r.w-6,y)}}ctx.stroke();
}
function drawZone(ctx,z,b,t,label){
 const col=b.effect==='slow'?'#75c8ff':b.effect==='rich'?'#ffda6d':'#93faae';
 ctx.save();ctx.globalAlpha=.85;ctx.fillStyle=col+'20';ctx.strokeStyle=col+'bb';ctx.lineWidth=3;ctx.setLineDash([18,12]);ctx.beginPath();ctx.arc(z.x,z.y,z.r,0,TAU);ctx.fill();ctx.stroke();ctx.setLineDash([]);
 ctx.strokeStyle=col+'55';ctx.beginPath();ctx.arc(z.x,z.y,z.r*(.72+.12*Math.sin(t*2)),0,TAU);ctx.stroke();
 ctx.fillStyle=col;ctx.font='bold 21px sans-serif';ctx.textAlign='center';ctx.fillText(label,z.x,z.y+5);ctx.restore();
}
function zoneLabel(b){return b.effect==='slow'?T('biomeSlow'):b.effect==='rich'?T('biomeRich'):T('biomeBoost')}
function zoneSpeed(zones,b,w){const inZone=zones.some(z=>(w.x-z.x)**2+(w.y-z.y)**2<z.r*z.r);return inZone?(b.effect==='slow'?.72:b.effect==='boost'?1.24:1):1}
class SoloWorld {
 constructor(level,game){
  this.level=level;this.biome=storyPalette(BIOMES[(level-1)%BIOMES.length],level);
  this.type=['food','coins','time','beacons','growth','kills'][(level-1)%6];
  this.goal={food:30,coins:8,time:45,beacons:3,growth:75,kills:2}[this.type]+Math.min(10,Math.floor((level-1)/BIOMES.length))*(this.type==='time'?5:this.type==='food'?4:0);
  this.t0=game.t;this.eaten=0;this.startCoins=game.player?.coins||0;this.startKills=game.player?.kills||0;this.baseMass=game.player?.mass||10;this.peak=0;
  const R=rngFrom(721+level*77);
  // Six spatial layouts: river, islands, crossroad, spiral, ring and two banks.
  // Different world scales are non-lethal, so the existing solo controls remain intact.
  this.layout=(level-1)%6;
  const pts=[
   [[-2700,-1300],[-1350,-500],[0,-800],[1350,500],[2700,1300]],
   [[-2200,-2100],[1800,-2200],[-1900,2100],[2100,2000],[0,0]],
   [[-3000,0],[-1500,0],[0,0],[1500,0],[3000,0],[0,-2000],[0,2000]],
   [[0,0],[650,0],[850,1050],[-850,1450],[-1850,-550],[1400,-2100]],
   Array.from({length:7},(_,i)=>[Math.cos(i*TAU/7)*2550,Math.sin(i*TAU/7)*2550]),
   [[-1900,-2100],[-1900,0],[-1900,2100],[1900,-2100],[1900,0],[1900,2100]]
  ][this.layout];
  const rot=R()*TAU,cs=Math.cos(rot),sn=Math.sin(rot);
  this.zones=pts.map(([x,y])=>({x:x*cs-y*sn+(R()-.5)*360,y:x*sn+y*cs+(R()-.5)*360,r:250+R()*200,visited:false}));
  this.visited=0;
 }
 speed(w){return zoneSpeed(this.zones,this.biome,w)}
 foodPoint(R){
  if(R()<.28){const z=this.zones[(R()*this.zones.length)|0],a=R()*TAU,d=Math.sqrt(R())*z.r;return {x:z.x+Math.cos(a)*d,y:z.y+Math.sin(a)*d,v:this.biome.effect==='rich'?3.6:1.8,c:this.biome.accent}}
  const a=R()*TAU,d=Math.sqrt(R())*(WORLD_R-40);return{x:Math.cos(a)*d,y:Math.sin(a)*d,v:.8+R()*1.6,c:FOOD_COLS[(R()*FOOD_COLS.length)|0]};
 }
 progress(game){const p=game.player;if(!p)return 0;return {food:this.eaten,coins:p.coins-this.startCoins,time:Math.floor(game.t-this.t0),beacons:this.visited,growth:Math.floor(this.peak),kills:p.kills-this.startKills}[this.type]}
 update(game){const p=game.player;if(!p?.alive)return false;this.peak=Math.max(this.peak,p.mass-this.baseMass);for(const z of this.zones){if(!z.visited&&Math.hypot(p.x-z.x,p.y-z.y)<z.r*.75){z.visited=true;this.visited++;}}return this.progress(game)>=this.goal}
 label(game){return this.biome.name[save.lang==='ar'?0:1]+' · '+T('biomeLevel')+' '+this.level+' · '+T('biome_'+this.type)+' '+Math.min(this.goal,this.progress(game))+'/'+this.goal}
 draw(ctx,t,inView){
  ctx.save();ctx.lineWidth=90;ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=this.biome.accent+'13';
  ctx.beginPath();this.zones.forEach((z,i)=>i?ctx.lineTo(z.x,z.y):ctx.moveTo(z.x,z.y));if(this.layout===4)ctx.closePath();ctx.stroke();
  ctx.lineWidth=4;ctx.strokeStyle=this.biome.accent+'55';ctx.setLineDash([34,28]);ctx.stroke();ctx.restore();
  for(const z of this.zones)if(inView(z.x,z.y,z.r))drawZone(ctx,z,this.biome,t,this.type==='beacons'?(z.visited?'✓':'★'):zoneLabel(this.biome))
 }
}
