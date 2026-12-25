// Chapter 1 (village, lake, aryk) world, drawing, main update loop and hints.
// Part of the game runtime; files share top-level variables and must load in the order listed in index.html.
'use strict';
function drawBus(x,y,s=1){
 ctx.save();ctx.translate(x,y);ctx.scale(s,s);
 // Soft shadow under the bus makes its position readable against the road.
 ctx.fillStyle='rgba(0,0,0,.34)';ctx.beginPath();ctx.ellipse(108,78,111,10,0,0,Math.PI*2);ctx.fill();
 // Side-view body, bumpers and roof.
 roundRect(ctx,0,0,210,72,9,'#858e8e','#202c2e');
 ctx.fillStyle='#c2c9c3';ctx.fillRect(12,5,168,6);
 ctx.fillStyle='#aab8b6';ctx.fillRect(15,12,158,26);
 ctx.fillStyle='#283c42';for(let i=0;i<5;i++){ctx.fillRect(21+i*30,15,23,20);ctx.strokeStyle='#d2dcda';ctx.lineWidth=1;ctx.strokeRect(21+i*30,15,23,20);}
 ctx.fillStyle='#35494a';ctx.fillRect(177,10,22,53);
 ctx.fillStyle='#d9e2d8';ctx.fillRect(4,44,8,12);ctx.fillStyle='#f4d58b';ctx.fillRect(198,43,8,9);
 ctx.fillStyle='#53666a';ctx.fillRect(14,63,185,5);
 // Animated wheels with spokes.
 for(const wx of [43,163]){ctx.fillStyle='#111719';ctx.beginPath();ctx.arc(wx,70,14,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#aebbb8';ctx.lineWidth=2;ctx.beginPath();ctx.arc(wx,70,7,0,Math.PI*2);ctx.stroke();ctx.save();ctx.translate(wx,70);ctx.rotate(elapsed*7);ctx.strokeStyle='#d4ddda';for(let a=0;a<4;a++){ctx.rotate(Math.PI/2);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-6);ctx.stroke();}ctx.restore();}
 ctx.restore();
}
function ease(t){return t*t*(3-2*t);}function mixColor(a,b,t){return `rgb(${Math.round(a[0]+(b[0]-a[0])*t)},${Math.round(a[1]+(b[1]-a[1])*t)},${Math.round(a[2]+(b[2]-a[2])*t)})`;}
function roundRect(c,x,y,w,h,r,fill,stroke){c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke();}}
// Collisions are tested at the FEET (C1_FEET px below actor.y, where drawActor puts the shadow),
// and the world is depth sorted by the same feet line in drawWorld, so characters can walk up to a
// house wall or pass behind a tree instead of stopping at an invisible wall around it.
const C1_FEET=34;
// Solid base of the larger village props: [side inset, depth from the bottom edge]. Pots stay walk-through.
const C1_PROP_BASE={well:[6,30],bench:[4,18],waterpump:[12,18],lamp:[18,12]};
function collision(x,y,who){
 const fy=y+C1_FEET;
 // Water is a solid terrain boundary for everyone except Nikita during the lake quest.
 if(!(who==='nikita'&&stage==='collectHats')&&insideLake(x,fy,-2))return true;
 // The irrigation canal is never walkable. The scripted swim state handles its own movement.
 if(stage!=='swim'&&insideAryk(x,fy,2))return true;
 for(const b of buildings){if(x+10>b.x&&x-10<b.x+b.w&&fy+4>b.y&&fy-4<b.y+b.h)return true;}
 for(const f of fences){if(x+8>f.x&&x-8<f.x+f.w&&fy+5>f.y&&fy-5<f.y+f.h)return true;}
 for(const p of villageProps){const d=C1_PROP_BASE[p.kind];if(d&&x+6>p.x+d[0]&&x-6<p.x+p.w-d[0]&&fy+3>p.y+p.h-d[1]&&fy-3<p.y+p.h-2)return true;}
 for(const t of trees){const s=0.82+(t.r-22)/90;if(Math.abs(x-t.x)<9*s+6&&fy>t.y-4&&fy<t.y+12*s)return true;} // trunk only, the crown is not solid
 return false;
}
function moveActor(p,dx,dy,dt,who){
 const m=Math.hypot(dx,dy);if(!m)return;p.moving=true;p.walkPhase=(p.walkPhase||0)+dt*8;
 const wet=who==='nikita'&&stage==='collectHats'&&insideLake(p.x,p.y,0);
 const baseSpeed=(who==='nikita'&&stage==='collectHats'?(wet?106:150):who==='sergey'?190:175)*p1RunMul();
 const survivalFactor=Math.max(.45,Math.min(c2Hunger,c2Thirst)/100);
 const sp=baseSpeed*survivalFactor;
 dx=dx/m*sp*dt;dy=dy/m*sp*dt;
 const nx=clamp(p.x+dx,25,WORLD.w-25),ny=clamp(p.y+dy,25,WORLD.h-25);
 if(!collision(nx,p.y,who))p.x=nx;
 if(!collision(p.x,ny,who))p.y=ny;
 if(Math.abs(dx)>Math.abs(dy))p.dir=dx>0?'right':'left';else if(Math.abs(dy)>0)p.dir=dy>0?'down':'up';
}
function worldToScreen(x,y){return{x:x-camera.x+W/2,y:y-camera.y+H/2};}
function getWorldPattern(name){
 const im=worldImgs[name];
 if(!im||!im.complete||!im.naturalWidth)return null;
 if(!worldPatterns[name])worldPatterns[name]=ctx.createPattern(im,'repeat');
 return worldPatterns[name];
}
function textureRect(name,x,y,w,h,fallback){const p=getWorldPattern(name);ctx.fillStyle=p||fallback||'#344a35';ctx.fillRect(x,y,w,h);}
function textureEllipse(name,cx,cy,rx,ry,fallback){ctx.save();ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);ctx.clip();textureRect(name,cx-rx,cy-ry,rx*2,ry*2,fallback);ctx.restore();}
function texturePolygon(name,points,fallback){ctx.save();ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);ctx.closePath();ctx.clip();let xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);textureRect(name,Math.min(...xs),Math.min(...ys),Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys),fallback);ctx.restore();}
function textureRound(name,x,y,w,h,r,fallback){ctx.save();ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.clip();textureRect(name,x,y,w,h,fallback);ctx.restore();}
function drawGround(){
 textureRect('grass_tile',0,0,WORLD.w,WORLD.h,'#31563a');
 // Irregular patches of scrub and dry grass give the village edge a lived-in look.
 for(let i=0;i<125;i++){
  const x=(i*197+83)%WORLD.w,y=(i*311+47)%WORLD.h,rx=18+(i%5)*8,ry=11+(i%4)*5;
  textureEllipse(i%4===0?'dry_grass':'grass_wild',x,y,rx,ry);
 }
 // Compact dirt yards around the low houses.
 const yards=[[70,430,210,165],[305,390,205,165],[530,475,220,170],[70,905,220,175],[340,940,205,165],[610,875,215,170],[1585,405,205,165]];
 for(const [x,y,w,h] of yards){textureRound('path_tile',x,y,w,h,18);}
 // Main village road: shoulder, asphalt and a broken center marking.
 texturePolygon('dirt_tile',[[0,700],[2070,721],[2070,867],[0,845]],'#846c4e');
 texturePolygon('asphalt_tile',[[0,713],[2070,734],[2070,851],[0,829]],'#454e4e');
 ctx.strokeStyle='#c9b98e';ctx.lineWidth=3;ctx.setLineDash([30,27]);ctx.beginPath();ctx.moveTo(0,772);ctx.lineTo(2050,793);ctx.stroke();ctx.setLineDash([]);
 ctx.strokeStyle='rgba(230,218,185,.5)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,719);ctx.lineTo(2068,740);ctx.moveTo(0,823);ctx.lineTo(2068,844);ctx.stroke();
 // Footpath through the woods and down to the irrigation channel.
 texturePolygon('path_tile',[[760,765],[1890,775],[2045,845],[1975,870],[760,825]],'#a98a5d');
 texturePolygon('dirt_tile',[[1830,790],[2020,780],[2185,1460],[2080,1470]],'#94754f');
 // A winding footpath continues beyond the original quest route, opening a much larger woodland edge.
 ctx.save();ctx.strokeStyle=getWorldPattern('path_tile')||'#ad8d5c';ctx.lineWidth=58;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(1990,820);ctx.bezierCurveTo(2240,690,2440,690,2580,850);ctx.bezierCurveTo(2720,1030,2910,1040,3060,900);ctx.bezierCurveTo(3220,760,3390,840,3540,1030);ctx.stroke();
 ctx.beginPath();ctx.moveTo(1500,1450);ctx.bezierCurveTo(1680,1640,1870,1740,2090,1690);ctx.bezierCurveTo(2320,1635,2490,1800,2680,1970);ctx.bezierCurveTo(2910,2180,3220,2160,3500,2300);ctx.stroke();
 ctx.beginPath();ctx.moveTo(320,1760);ctx.bezierCurveTo(620,1580,900,1620,1110,1820);ctx.bezierCurveTo(1350,2050,1470,2180,1750,2210);ctx.stroke();ctx.restore();
 // A few broad clearings make the extended woodland feel intentional rather than an empty canvas.
 textureEllipse('grass_wild',2670,1510,290,180,'#355c3b');textureEllipse('dry_grass',3200,430,235,140,'#8b8450');textureEllipse('grass_wild',850,2050,250,170,'#355c3b');
 // Azure lake with a stony, muddy edge and animated ripple accents.
 textureEllipse('mud_tile',lake.x+lake.w/2,lake.y+lake.h/2,lake.w/2+27,lake.h/2+27,'#6b654e');
 textureEllipse('lake_water',lake.x+lake.w/2,lake.y+lake.h/2,lake.w/2-4,lake.h/2-4,'#146b83');
 ctx.strokeStyle='rgba(197,211,174,.78)';ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(lake.x+lake.w/2,lake.y+lake.h/2,lake.w/2-1,lake.h/2-1,0,0,Math.PI*2);ctx.stroke();
 ctx.save();ctx.beginPath();ctx.ellipse(lake.x+lake.w/2,lake.y+lake.h/2,lake.w/2-8,lake.h/2-8,0,0,Math.PI*2);ctx.clip();
 const wg=ctx.createLinearGradient(lake.x,lake.y,lake.x+lake.w,lake.y+lake.h);wg.addColorStop(0,'rgba(112,220,212,.15)');wg.addColorStop(1,'rgba(0,45,83,.18)');ctx.fillStyle=wg;ctx.fillRect(lake.x,lake.y,lake.w,lake.h);
 for(let i=0;i<52;i++){const x=lake.x+22+(i*83)%(lake.w-44),y=lake.y+18+(i*57)%(lake.h-36);ctx.strokeStyle='rgba(198,245,229,.22)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x+Math.sin(elapsed*.7+i)*3,y,6+(i%4)*3,.15,2.45);ctx.stroke();}
 ctx.restore();
 // Aryk canal: stone-lined banks, blue current and moving foam.
 textureRound('cobble_tile',aryk.x-10,aryk.y-8,aryk.w+20,aryk.h+16,27,'#837960');
 textureRound('river_water',aryk.x+8,aryk.y+4,aryk.w-16,aryk.h-8,19,'#116781');
 for(let i=0;i<31;i++){const y=aryk.y+12+i*21+((elapsed*82)%21);ctx.strokeStyle='rgba(203,246,244,.38)';ctx.lineWidth=2+(i%3===0?1:0);ctx.beginPath();ctx.moveTo(aryk.x+22+(i%4)*4,y);ctx.quadraticCurveTo(aryk.x+55,y-8,aryk.x+105-(i%3)*5,y+3);ctx.stroke();}
 // Small stones and reeds at the lake edge and along the stream.
 for(let i=0;i<34;i++){const x=lake.x-12+(i*61)%(lake.w+24),y=lake.y+((i*97)%(lake.h+8));if((x-lake.x-lake.w/2)**2/(lake.w/2+25)**2+(y-lake.y-lake.h/2)**2/(lake.h/2+25)**2>0.86){ctx.fillStyle=i%2?'#807b64':'#a69b7c';ctx.fillRect(x,y,4+(i%3),3+(i%2));}}
}
// Dense but deterministic meadow details: flowers, tall grass, stones and reeds.
const natureSeed={v:8291};function natureRand(){natureSeed.v=(natureSeed.v*1664525+1013904223)>>>0;return natureSeed.v/4294967296;}
function naturePointAllowed(x,y){
 if(x<35||y<35||x>WORLD.w-35||y>WORLD.h-35)return false;
 if(x<2120&&y>690&&y<875)return false;
 if(x>lake.x-75&&x<lake.x+lake.w+75&&y>lake.y-75&&y<lake.y+lake.h+75)return false;
 if(x>aryk.x-85&&x<aryk.x+aryk.w+85&&y>aryk.y-85&&y<aryk.y+aryk.h+85)return false;
 if(buildings.some(b=>x>b.x-38&&x<b.x+b.w+38&&y>b.y-38&&y<b.y+b.h+38))return false;
 return true;
}
const wildGrass=[],wildFlowers=[],smallStones=[],sunflowers=[],mushroomSpots=[],leafSpots=[];
for(let i=0;i<660;i++){const x=45+natureRand()*(WORLD.w-90),y=45+natureRand()*(WORLD.h-90);if(naturePointAllowed(x,y)&&natureRand()<.84)wildGrass.push({x,y,s:.62+natureRand()*.62,phase:natureRand()*Math.PI*2});}
for(let i=0;i<230;i++){const x=45+natureRand()*(WORLD.w-90),y=45+natureRand()*(WORLD.h-90);if(naturePointAllowed(x,y))wildFlowers.push({x,y,s:.72+natureRand()*.52,type:1+Math.floor(natureRand()*3),phase:natureRand()*Math.PI*2});}
for(let i=0;i<88;i++){const x=45+natureRand()*(WORLD.w-90),y=45+natureRand()*(WORLD.h-90);if(naturePointAllowed(x,y))smallStones.push({x,y,s:.72+natureRand()*.72});}
for(let i=0;i<22;i++){const x=80+natureRand()*(WORLD.w-160),y=80+natureRand()*(WORLD.h-160);if(naturePointAllowed(x,y))sunflowers.push({x,y,s:.85+natureRand()*.38});}
for(let i=0;i<22;i++){const x=80+natureRand()*(WORLD.w-160),y=80+natureRand()*(WORLD.h-160);if(naturePointAllowed(x,y))mushroomSpots.push({x,y,s:.8+natureRand()*.6});}
for(let i=0;i<64;i++){const x=60+natureRand()*(WORLD.w-120),y=60+natureRand()*(WORLD.h-120);if(naturePointAllowed(x,y))leafSpots.push({x,y,s:.7+natureRand()*.7,phase:natureRand()*Math.PI*2});}
function drawNatureDetails(){
 const minX=camera.x-W/2-80,maxX=camera.x+W/2+80,minY=camera.y-H/2-80,maxY=camera.y+H/2+80;
 const sprite=(name,x,y,w,h,phase=0,sway=false)=>{const im=worldImgs[name];if(!im||!im.complete||!im.naturalWidth)return;ctx.save();ctx.translate(x,y);if(sway)ctx.rotate(Math.sin(elapsed*1.8+phase)*.045);ctx.drawImage(im,-w/2,-h,w,h);ctx.restore();};
 for(const g of wildGrass){if(g.x<minX||g.x>maxX||g.y<minY||g.y>maxY)continue;sprite('grass_tuft',g.x,g.y,24*g.s,28*g.s,g.phase,true);}
 for(const f of wildFlowers){if(f.x<minX||f.x>maxX||f.y<minY||f.y>maxY)continue;sprite('wildflower_'+f.type,f.x,f.y,32*f.s,30*f.s,f.phase,true);}
 for(const r of smallStones){if(r.x<minX||r.x>maxX||r.y<minY||r.y>maxY)continue;sprite('stone_cluster',r.x,r.y,28*r.s,18*r.s);}
 for(const p of sunflowers){if(p.x<minX||p.x>maxX||p.y<minY||p.y>maxY)continue;sprite('sunflower',p.x,p.y,30*p.s,38*p.s);}
 for(const p of mushroomSpots){if(p.x<minX||p.x>maxX||p.y<minY||p.y>maxY)continue;sprite('mushrooms',p.x,p.y,26*p.s,20*p.s);}
 for(const p of leafSpots){if(p.x<minX||p.x>maxX||p.y<minY||p.y>maxY)continue;sprite('fallen_leaves',p.x,p.y,22*p.s,16*p.s,p.phase);}
 // Reeds are concentrated around the lake and aryk edges.
 // Reeds stand in a ring along the shore, not in open water.
 for(let i=0;i<26;i++){const ang=i/26*Math.PI*2+.13,x=lake.x+lake.w/2+Math.cos(ang)*(lake.w/2+6),y=lake.y+lake.h/2+Math.sin(ang)*(lake.h/2+6)+20;if(i%4===2||x<minX||x>maxX||y<minY||y>maxY)continue;sprite('reeds',x,y,28,42,i,true);}
 for(let i=0;i<15;i++){const x=aryk.x-18+(i%3)*18,y=aryk.y+28+i*39;if(x<minX||x>maxX||y<minY||y>maxY)continue;sprite('reeds',x,y,24,38,i+30,true);}
}
function drawBuilding(b,index=0){
 const im=worldImgs['roof_'+((index%3)+1)];
 if(im&&im.complete&&im.naturalWidth){ctx.drawImage(im,b.x-22,b.y-18,b.w+44,b.h+36);}
 else{
  ctx.fillStyle='rgba(0,0,0,.26)';ctx.fillRect(b.x+8,b.y+9,b.w,b.h);
  ctx.fillStyle=['#b99a6c','#c5a477','#a86e4b'][index%3];ctx.fillRect(b.x,b.y,b.w,b.h);
  ctx.strokeStyle='#dfc59b';ctx.lineWidth=5;ctx.strokeRect(b.x+4,b.y+4,b.w-8,b.h-8);
  ctx.strokeStyle='#806649';ctx.lineWidth=2;ctx.strokeRect(b.x+11,b.y+11,b.w-22,b.h-22);
  ctx.fillStyle='#77634c';ctx.fillRect(b.x+b.w*.68,b.y+b.h*.17,13,17);
  ctx.fillStyle='#4c3a2b';ctx.fillRect(b.x+b.w*.68+3,b.y+b.h*.17+3,7,10);
 }
}
function drawTree(t){
 const im=worldImgs['tree_'+((t.variant%3)+1)];
 if(im&&im.complete&&im.naturalWidth){const s=0.82+(t.r-22)/90;
  // A crown that hides one of the heroes standing behind it turns see-through, so nobody gets lost in the forest.
  const hides=['sergey','nikita','abdu'].some(n=>{const a=actors[n];return a.visible&&a.y+C1_FEET<t.y+10&&Math.abs(a.x-t.x)<54*s&&a.y+C1_FEET>t.y-108*s;});
  if(hides){ctx.save();ctx.globalAlpha=.5;}ctx.drawImage(im,t.x-54*s,t.y-108*s,108*s,122*s);if(hides)ctx.restore();}
 else{ctx.fillStyle='#67452b';ctx.fillRect(t.x-5,t.y-3,10,27);ctx.fillStyle='#246b36';ctx.beginPath();ctx.arc(t.x,t.y-10,t.r,0,Math.PI*2);ctx.fill();}
}
function tinySquare(x,y,s,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),s,s);}
function drawFence(f){
 const horizontal=f.w>=f.h,im=worldImgs[horizontal?'fence_h':'fence_v'];
 if(im&&im.complete&&im.naturalWidth){
  const pat=worldPatterns['fence_'+(horizontal?'h':'v')]||(worldPatterns['fence_'+(horizontal?'h':'v')]=ctx.createPattern(im,'repeat'));
  ctx.fillStyle=pat;ctx.fillRect(horizontal?f.x:f.x-9,horizontal?f.y-9:f.y,horizontal?f.w:26,horizontal?26:f.h);
 }else{ctx.fillStyle='#785d3e';ctx.fillRect(f.x,f.y,f.w||8,f.h||8);}
}
function drawBusStop(){
 const x=busStop.x,y=busStop.y,im=worldImgs.busstop;
 if(im&&im.complete&&im.naturalWidth){ctx.drawImage(im,x-75,y-126,150,100);}
 else{ctx.fillStyle='#777f7b';ctx.fillRect(x-4,y-85,7,90);ctx.fillRect(x-35,y-85,70,8);ctx.fillStyle='#54645e';ctx.fillRect(x-31,y-76,62,47);}
}
function c1DrawProp(p){const im=worldImgs[p.kind];if(im&&im.complete&&im.naturalWidth)ctx.drawImage(im,p.x,p.y,p.w,p.h);}
function drawVillageProps(){
 for(const p of villageProps)if(!C1_PROP_BASE[p.kind])c1DrawProp(p); // tall props are depth sorted in drawWorld
 for(let i=0;i<shrubPositions.length;i++){const p=shrubPositions[i],im=worldImgs.shrub;if(im&&im.complete&&im.naturalWidth){const w=80*p.scale,h=64*p.scale;ctx.drawImage(im,p.x-w/2,p.y-h/2,w,h);}}
}
function drawSign(){ctx.fillStyle='#57432a';ctx.fillRect(sign.x-4,sign.y-2,8,62);roundRect(ctx,sign.x-59,sign.y-47,118,43,3,'#80613e','#c3a16d');ctx.fillStyle='#f0dfb8';ctx.font='bold 10px Georgia';ctx.textAlign='center';ctx.fillText('ЛЕСОПОСАДКА',sign.x,sign.y-21);ctx.fillStyle='#d9c49b';ctx.font='8px Arial';ctx.fillText('→',sign.x,sign.y-9);}
function drawHat(x,y){ctx.save();ctx.translate(x,y+Math.sin(elapsed*3+y)*3);ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(2,8,15,4,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#149de1';ctx.beginPath();ctx.ellipse(0,0,11,8,0,Math.PI,Math.PI*2);ctx.fill();ctx.fillStyle='#55c8ff';ctx.fillRect(-10,-1,20,5);ctx.fillStyle='#e2f5ff';ctx.fillRect(-2,-6,4,3);ctx.restore();}
function drawActor(name,actor){
 if(!actor.visible)return;
 const pos={x:actor.x,y:actor.y};ctx.save();ctx.translate(pos.x,pos.y);
 const swimming=name==='nikita'&&stage==='collectHats'&&insideLake(actor.x,actor.y,0);
 if(swimming){ctx.fillStyle='rgba(7,31,39,.18)';ctx.beginPath();ctx.ellipse(0,25,22,6,0,0,Math.PI*2);ctx.fill();drawSwimmer(actor);ctx.restore();drawName(pos.x,pos.y-42,actor.name);return;}
 // Sergey in the aryk: only head and shoulders above the water, with ripples, instead of walking on it.
 if(name==='sergey'&&stage==='swim'){
  const im=imgs.sergey_back;const bob=Math.sin(elapsed*6)*2;
  ctx.strokeStyle='rgba(220,250,250,.7)';ctx.lineWidth=2;for(let i=0;i<2;i++){const r=14+((elapsed*20+i*10)%16);ctx.globalAlpha=1-((elapsed*20+i*10)%16)/16;ctx.beginPath();ctx.ellipse(0,8,r,r*.4,0,0,Math.PI*2);ctx.stroke();}ctx.globalAlpha=1;
  if(im&&im.complete&&im.naturalWidth){const h=78,w=h*im.naturalWidth/im.naturalHeight,cut=im.naturalHeight*.5;ctx.drawImage(im,0,0,im.naturalWidth,cut,-w/2,-h/2-4+bob+14,w,h*.5);}
  // arms stroking
  const a=Math.sin(elapsed*7);ctx.fillStyle='#d9b08c';ctx.beginPath();ctx.ellipse(-16,4-a*5+bob,5,7,0,0,Math.PI*2);ctx.ellipse(16,4+a*5+bob,5,7,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='rgba(120,200,220,.55)';ctx.fillRect(-22,10+bob,44,6);
  ctx.restore();drawName(pos.x,pos.y-30,actor.name);return;
 }
 // The shadow sits directly beneath the feet, anchoring the sprite to the ground.
 ctx.fillStyle='rgba(0,0,0,.34)';ctx.beginPath();ctx.ellipse(2,37,16,5,0,0,Math.PI*2);ctx.fill();
 const dir=actor.dir==='up'?'back':actor.dir==='left'?'left':actor.dir==='right'?'right':'front';
 const frame=actor.moving?Math.floor((actor.walkPhase||0)*.92)%4:-1;
 // The bundled *_walkN frames have holes cut into the legs, so walking is animated from the intact idle sprite.
 const walkImg=null;
 const img=(walkImg&&walkImg.complete&&walkImg.naturalWidth?walkImg:imgs[name+'_'+dir])||imgs[name+'_front'];
 const h=name==='sergey'||name==='nikita'||name==='rusya'?78:82,w=h*(img.width/img.height);
 if(img.complete&&img.naturalWidth){
  const phase=actor.walkPhase||0;
  // More readable pixel animation: clear breathing idle, footstep bounce while walking.
  const bob=actor.moving?(chapter2Active?Math.abs(Math.sin(phase*1.45))*2.8:Math.abs(Math.sin(phase*.9))*1.7):(chapter2Active?Math.sin(elapsed*3.0+(name==='nikita'?0:name==='abdu'?1.4:.6))*1.8:0);
  const sway=actor.moving?(chapter2Active?Math.sin(phase*.92)*.9:Math.sin(phase*.65)*.45):(chapter2Active?Math.sin(elapsed*1.8+(name==='abdu'?1.2:0))*.55:0);
  const squash=chapter2Active?(actor.moving?1+Math.sin(phase*1.45)*.012:1+Math.sin(elapsed*3.0+(name==='nikita'?0:1))*.012):1;
  ctx.translate(sway,-bob);ctx.scale(1, squash);
  if(actor.moving)drawStride(img,dir,phase,-w/2,-h/2-4,w,h);else ctx.drawImage(img,-w/2,-h/2-4,w,h);
 }else{ctx.fillStyle='#258ac4';ctx.fillRect(-10,-18,20,36);}
 ctx.restore();drawName(pos.x,pos.y-45,actor.name);
}

// Walk cycle from one standing sprite: the legs (below the hip line) are split into two halves.
// Front/back views lift each leg in turn; side views swing the halves apart. Legs are drawn first,
// so the body always covers the joint and no gaps appear in the sprite.
function drawStride(img,dir,phase,x,y,w,h){
 const side=dir==='left'||dir==='right',iw=img.naturalWidth,ih=img.naturalHeight,k=h/ih,hip=Math.round(ih*(side?.76:.62)),lh=ih-hip,half=Math.round(iw/2);
 const s=Math.sin(phase*1.45),lift=4/k;
 if(dir==='left'||dir==='right'){
  // Side view: the whole leg block is drawn twice, one copy swung forward and one back,
  // so the two legs separate into a stride without any transparent gap between them.
  const swing=Math.abs(s)*2.6;
  ctx.drawImage(img,0,hip,iw,lh,x-swing,y+hip*k,w,lh*k);
  ctx.drawImage(img,0,hip,iw,lh,x+swing,y+hip*k-Math.abs(s)*1.5,w,lh*k);
 }else{
  const la=Math.max(0,s)*lift,ra=Math.max(0,-s)*lift;
  ctx.drawImage(img,0,hip,half,lh-la,x,y+hip*k,half*k,(lh-la)*k);
  ctx.drawImage(img,half,hip,iw-half,lh-ra,x+half*k,y+hip*k,(iw-half)*k,(lh-ra)*k);
 }
 ctx.drawImage(img,0,0,iw,hip+2,x,y,w,(hip+2)*k);
}
// Townsfolk: recoloured copies of the hero sprites in assets/characters/townsfolk/ (generated once and saved as PNG,
// so the game also works when index.html is opened straight from disk). Same walk cycle as the heroes.
const TOWNSFOLK_LOOKS=['villager_a','villager_b','grandma','grandpa','friend_1','friend_2','friend_3'];
const townsfolkImgs={};
for(const l of TOWNSFOLK_LOOKS)for(const d of ['front','back','left','right']){const im=new Image();im.src='assets/characters/townsfolk/'+l+'_'+d+'.png';townsfolkImgs[l+'_'+d]=im;}
function drawTownsperson(look,x,y,o={}){
 const dir=o.dir||'down',key=dir==='up'?'back':dir==='down'?'front':dir;
 const img=townsfolkImgs[look+'_'+key];
 ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(x+2,y+33,15,5,0,0,Math.PI*2);ctx.fill();
 if(!img||!img.complete||!img.naturalWidth)return;
 const h=o.h||(look==='grandma'||look==='grandpa'?72:76),w=h*img.naturalWidth/img.naturalHeight,phase=o.phase||0;
 const bob=o.moving?-Math.abs(Math.sin(phase*1.45))*2:Math.sin(elapsed*2.2+(o.seed||0))*.8;
 ctx.save();ctx.translate(Math.round(x),Math.round(y+bob));
 if(o.moving)drawStride(img,dir,phase,-w/2,35-h,w,h);else ctx.drawImage(img,-w/2,35-h,w,h);
 ctx.restore();
 if(o.name)drawName(x,y+29-h,o.name);
}
// Any character swimming: only the head and shoulders above the water, with ripples and stroking arms.
function drawSwimmingSprite(img,x,y,name,h=78,seed=0){
 const bob=Math.sin(elapsed*6+seed)*2;ctx.save();ctx.translate(x,y+bob);
 ctx.strokeStyle='rgba(230,250,255,.7)';ctx.lineWidth=2;
 for(let i=0;i<2;i++){const k=((elapsed*20+i*10+seed*7)%16);ctx.globalAlpha=1-k/16;ctx.beginPath();ctx.ellipse(0,h*.2,14+k+h*.05,(14+k)*.4,0,0,Math.PI*2);ctx.stroke();}
 ctx.globalAlpha=1;
 if(img&&img.complete&&img.naturalWidth){const w=h*img.naturalWidth/img.naturalHeight;ctx.drawImage(img,0,0,img.naturalWidth,img.naturalHeight*.48,-w/2,-h*.3,w,h*.48);}
 const a=Math.sin(elapsed*7+seed),sc=h/78;ctx.fillStyle='#d9b08c';ctx.beginPath();ctx.ellipse((-15+a*7)*sc,h*.12,6*sc,4.5*sc,0,0,Math.PI*2);ctx.ellipse((15-a*7)*sc,h*.14,6*sc,4.5*sc,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='rgba(120,200,225,.55)';ctx.fillRect(-26*sc,h*.17,52*sc,6*sc);ctx.restore();
 if(name)drawName(x,y-h*.4,name);
}
function drawSwimmer(actor){
 // AI-made swimming sheet: 4 rows (up/down/left/right), 4 frames per direction.
 const img=imgs.nikita_swim;
 if(img&&img.complete&&img.naturalWidth>=1024){
  const row=actor.dir==='up'?0:actor.dir==='down'?1:actor.dir==='left'?2:3;
  const frame=Math.floor(elapsed*6)%4;
  ctx.drawImage(img,frame*256,row*384,256,384,-36,-52,72,108);
 }else{
  // Fallback while the embedded sprite sheet is loading.
  ctx.fillStyle='#1c78cb';ctx.beginPath();ctx.ellipse(0,0,16,27,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#604333';ctx.beginPath();ctx.arc(0,-18,9,0,Math.PI*2);ctx.fill();
 }
}
function drawName(x,y,name){ctx.fillStyle='#f4f1df';ctx.font='bold 9px Arial';ctx.textAlign='center';ctx.shadowColor='#000';ctx.shadowBlur=4;ctx.fillText(name,x,y);ctx.shadowBlur=0;}
function drawCivilian(n){
 // Village residents drift slowly; they face the way they are drifting.
 drawTownsperson(n.look||'villager_a',n.x,n.y-6,{dir:Math.sin(n.walk*.7)>=0?'right':'left',seed:n.walk});
}
function drawArykEntry(){
 const p=worldToScreen(aryk.entry.x,aryk.entry.y);ctx.save();ctx.translate(p.x,p.y);
 ctx.fillStyle='#382b20';ctx.fillRect(-31,-13,62,30);
 for(let i=0;i<4;i++){ctx.fillStyle=i%2?'#98744b':'#b18a59';ctx.fillRect(-29,-12+i*8,58,6);ctx.fillStyle='#4c3929';ctx.fillRect(-29,-7+i*8,58,1);}
 ctx.fillStyle='#f1dfb9';ctx.font='bold 11px Arial';ctx.textAlign='center';ctx.shadowColor='#000';ctx.shadowBlur=4;ctx.fillText('СПУСК В АРЫК · E',0,-23);ctx.restore();
}
function drawDiamond(){const p=worldToScreen(aryk.diamond.x,aryk.diamond.y);ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.PI/4);ctx.fillStyle='#b8f7ff';ctx.shadowColor='#53deff';ctx.shadowBlur=18;ctx.fillRect(-9,-9,18,18);ctx.fillStyle='#e8ffff';ctx.fillRect(-4,-9,7,18);ctx.restore();}
function drawRedCar(){
 const p=worldToScreen(aryk.x+75,aryk.y-100),im=worldImgs.red_niva;ctx.save();ctx.translate(p.x,p.y);
 if(im&&im.complete&&im.naturalWidth){ctx.drawImage(im,-52,-75,104,150);}
 else{roundRect(ctx,-44,-68,88,136,13,'#ad2021','#e56d56');ctx.fillStyle='#405b62';ctx.fillRect(-31,-40,62,72);}
 if(imgs.nikita_portrait.complete)ctx.drawImage(imgs.nikita_portrait,-20,-20,40,34);ctx.restore();
}
function drawBlueShorts(x,y){
 ctx.save();ctx.translate(x,y);
 ctx.fillStyle='rgba(0,0,0,.32)';ctx.beginPath();ctx.ellipse(1,8,17,5,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#123f70';ctx.fillRect(-13,-5,26,16);
 ctx.fillStyle='#168bd0';ctx.fillRect(-11,-7,22,13);
 ctx.fillStyle='#55c9f4';ctx.fillRect(-10,-6,8,4);ctx.fillRect(2,-6,8,4);
 ctx.fillStyle='#0b477c';ctx.fillRect(-2,-1,4,10);ctx.fillRect(-12,5,10,5);ctx.fillRect(2,5,10,5);
 ctx.restore();
}
function drawFriskReference(x,y){
 ctx.save();ctx.translate(x,y);
 // Small butterscotch pie on a plate.
 ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.ellipse(-7,9,23,6,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#59402c';ctx.beginPath();ctx.ellipse(-8,2,19,12,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#c98739';ctx.beginPath();ctx.ellipse(-8,0,16,9,0,0,Math.PI*2);ctx.fill();
 ctx.strokeStyle='#f1cb78';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-19,-4);ctx.lineTo(2,5);ctx.moveTo(-19,4);ctx.lineTo(1,-5);ctx.stroke();
 // Adhesive bandage next to the pie.
 ctx.translate(22,-3);ctx.rotate(-.32);ctx.fillStyle='#e7c99b';ctx.fillRect(-12,-4,24,8);ctx.fillStyle='#fff0d2';ctx.fillRect(-3,-3,7,6);ctx.fillStyle='#b98f67';ctx.fillRect(-10,-2,2,4);ctx.fillRect(8,-2,2,4);
 ctx.restore();
}
function drawChapter1EasterEggs(layer){
 for(const egg of chapter1EasterEggItems){
  if(egg.placement==='nearest_lake_tree'&&layer==='behind_tree')drawBlueShorts(egg.x,egg.y);
  if(egg.placement==='aryk_bridge'&&layer==='front')drawFriskReference(egg.x,egg.y);
 }
}

function drawWorld(){
 ctx.fillStyle='#14201a';ctx.fillRect(0,0,W,H);ctx.save();ctx.translate(W/2-camera.x,H/2-camera.y);drawGround();drawNatureDetails();
 fences.forEach(drawFence);drawVillageProps();drawChapter1EasterEggs('behind_tree');drawBusStop();drawSign();drawChapter1EasterEggs('front');if(!part2Active&&!p2MenuOpen){c1DrawSupplies();c1DrawPages();}
 if(stage==='collectHats'||stage==='returnHats'){for(const hat of hats)if(!hat.got)drawHat(hat.x,hat.y);}
 // Houses, trees, residents and the heroes are depth sorted by where they stand (their feet / base).
 const depth=[];
 buildings.forEach((b,i)=>depth.push({y:b.y+b.h,draw:()=>drawBuilding(b,i)}));
 trees.forEach(t=>depth.push({y:t.y+10,draw:()=>drawTree(t)}));
 villageProps.forEach(p=>{if(C1_PROP_BASE[p.kind])depth.push({y:p.y+p.h-2,draw:()=>c1DrawProp(p)});});
 civilians.forEach(n=>depth.push({y:n.y-6+C1_FEET,draw:()=>drawCivilian(n)}));
 for(const n of ['sergey','nikita','abdu'])if(actors[n].visible)depth.push({y:actors[n].y+C1_FEET,draw:()=>drawActor(n,actors[n])});
 if(typeof c6Layers==='function')depth.push(...c6Layers());
 if(typeof p2Layers==='function')depth.push(...p2Layers());
 depth.sort((a,b)=>a.y-b.y);for(const l of depth)l.draw();
 // While swimming, Sergey passes under the bridge: draw the bridge (and the pie on it) over him again.
 if(stage==='swim'){const im=worldImgs.bridge;if(arykBridge.kind&&im&&im.complete&&im.naturalWidth)ctx.drawImage(im,arykBridge.x,arykBridge.y,arykBridge.w,arykBridge.h);drawChapter1EasterEggs('front');}
 if(stage==='toAryk'||stage==='swim'||stage==='ending'){drawArykEntry();drawDiamond();}
 if(stage==='ending'||stage==='ch1ToBus'||stage==='ch1BusDeparture')drawRedCar();
 // Bus left at the village stop
 drawBus(70,690,.58);
 ctx.restore();
 if(!chapter5Active&&!part2Active&&!p2MenuOpen){drawWaypoint();c1DrawSurvivalHUD();c1DrawPagesHUD();} // chapter 5/6 and Part 2 reuse the village without its HUD
 // Contextual E prompt for objects in reach.
 if(state==='playing'&&!dialogueOpen&&!editorOpen&&!chapter5Active&&!part2Active){
  const missionNear=(stage==='collectHats'&&dist(actors.nikita,actors.sergey)<108)||(stage==='meetAbdu'&&dist(actors.sergey,actors.abdu)<140)||(stage==='toNikita'&&dist(actors.sergey,actors.nikita)<140)||(stage==='toAryk'&&dist(actors.sergey,aryk.entry)<140)||(stage==='ch1ToBus'&&dist(actors.sergey,busStop)<140);
  const supply=c1NearestSupply(),pageNear=c1NearestPage();
  if(pageNear!==null){const pg=C1_PAGES[pageNear],sp=worldToScreen(pg.x,pg.y);roundRect(ctx,clamp(sp.x,94,W-94)-82,clamp(sp.y-48,44,H-45)-14,164,26,5,'#081419e8','#e5d79b');ctx.fillStyle='#f4f8f4';ctx.font='bold 11px Arial';ctx.textAlign='center';ctx.fillText('E · ПОДОБРАТЬ СТРАНИЦУ',clamp(sp.x,94,W-94),clamp(sp.y-48,44,H-45)+3);}
  else if(supply){const sp=worldToScreen(supply.x,supply.y);ctx.fillStyle='#081419e8';roundRect(ctx,clamp(sp.x,94,W-94)-76,clamp(sp.y-48,44,H-45)-14,152,26,5,'#081419e8','#b9d8d2');ctx.fillStyle='#f4f8f4';ctx.font='bold 11px Arial';ctx.textAlign='center';ctx.fillText(supply.type==='water'?'E · ВЗЯТЬ ВОДУ':'E · ВЗЯТЬ ЕДУ',clamp(sp.x,94,W-94),clamp(sp.y-48,44,H-45)+3);}
  else if(!missionNear&&stage!=='swim'){const item=nearestInspectable(active(),72);if(item){const ip=worldToScreen(item.x,item.y);ctx.fillStyle='#081419e8';roundRect(ctx,clamp(ip.x,94,W-94)-72,clamp(ip.y-48,44,H-45)-14,144,26,5,'#081419e8','#d2e6dd');ctx.fillStyle='#f4f8f4';ctx.font='bold 11px Arial';ctx.textAlign='center';ctx.fillText('E · ОСМОТРЕТЬ',clamp(ip.x,94,W-94),clamp(ip.y-48,44,H-45)+3);}}
 }
 // Evening lighting and edge vignette
 const g=ctx.createRadialGradient(W/2,H/2,55,W/2,H/2,530);g.addColorStop(0,'rgba(4,9,16,0)');g.addColorStop(1,'rgba(3,8,14,.32)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 if(stage==='collectHats'||stage==='returnHats'){ctx.fillStyle='#061117c8';roundRect(ctx,W-188,76,170,48,5,'#07131acc','#84b8c5aa');ctx.fillStyle='#e7f6f7';ctx.font='bold 14px Arial';ctx.textAlign='left';ctx.fillText(`Шапки: ${hatsCollected}/10`,W-174,106);}
 if(stage==='collectHats'&&hatsCollected===10&&dist(actors.nikita,actors.sergey)<108){
  const sp=worldToScreen(actors.sergey.x,actors.sergey.y-66);
  ctx.fillStyle='#081419e8';roundRect(ctx,sp.x-74,sp.y-15,148,28,5,'#081419e8','#d2e6dd');
  ctx.fillStyle='#f4f8f4';ctx.font='bold 11px Arial';ctx.textAlign='center';ctx.fillText('E · ПЕРЕДАТЬ ШАПКИ',sp.x,sp.y+3);
 }
 if(stage==='swim'){ctx.fillStyle='#061117cc';roundRect(ctx,W-188,76,170,48,5,'#07131acc','#84b8c5aa');ctx.fillStyle='#e7f6f7';ctx.font='bold 12px Arial';ctx.textAlign='left';ctx.fillText('ПРОТИВ ТЕЧЕНИЯ',W-174,96);ctx.font='11px Arial';ctx.fillText('Удерживайте W',W-174,113);}
 if(stage==='ch1BusDeparture'){const fade=Math.min(1,c1DepartureTimer/2.7);ctx.fillStyle=`rgba(0,0,0,${fade})`;ctx.fillRect(0,0,W,H);ctx.fillStyle='#edf0e9';ctx.font='bold 18px Arial';ctx.textAlign='center';ctx.fillText('СЕРГЕЙ ЕДЕТ ДОМОЙ',W/2,H/2);}
}
function drawWaypoint(){
 if(state!=='playing')return;
 let target=null,label='';
 if(stage==='walkToForest'){target=sign;label='ЛЕСОПОСАДКА';}
 else if(stage==='toNikita'){target=actors.nikita;label='НИКИТА';}
 else if(stage==='collectHats'&&hatsCollected===10){target=actors.sergey;label='СЕРГЕЙ';}
 else if(stage==='meetAbdu'){target=actors.abdu;label='АБДУГУДБАЙ';}
 else if(stage==='toAryk'){target=aryk.entry;label='АРЫК';}
 else if(stage==='ch1ToBus'){target=busStop;label='АВТОБУС';}
 if(!target)return;
 const dx=target.x-camera.x,dy=target.y-camera.y,sx=W/2+dx,sy=H/2+dy;
 if(sx>48&&sx<W-48&&sy>48&&sy<H-48)return;
 const angle=Math.atan2(dy,dx),edge=34,cx=clamp(sx,edge,W-edge),cy=clamp(sy,edge,H-edge);
 ctx.save();ctx.translate(cx,cy);ctx.rotate(angle);ctx.fillStyle='#f0d08b';ctx.strokeStyle='#312719';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(15,0);ctx.lineTo(-8,-9);ctx.lineTo(-4,0);ctx.lineTo(-8,9);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
 ctx.fillStyle='#fff0c9';ctx.font='bold 10px Arial';ctx.textAlign='center';ctx.shadowColor='#000';ctx.shadowBlur=5;ctx.fillText(label,clamp(cx,54,W-54),clamp(cy+25,18,H-14));ctx.shadowBlur=0;
}
function update(dt){
 elapsed+=dt;syncSoundForScene();if(texturePanelOpen)return;if(state==='intro'){introTime+=dt;return;}if(state!=='playing')return;
 for(const actor of Object.values(actors))actor.moving=false;
 if(part2Active){p2Update(dt);return;}
 if(stage==='ch1BusDeparture'){c1DepartureTimer+=dt;if(c1DepartureTimer>=2.7)c2EnterChapter2();return;}
 if(chapter2Active){if(dialogueOpen||editorOpen)return;c2Update(dt);return;}if(chapter5Active){c3UpdateFade(dt);if(dialogueOpen||editorOpen)return;c5Update(dt);return;}if(chapter4Active){c4UpdateFade(dt);if(dialogueOpen||editorOpen)return;c4Update(dt);return;}if(chapter3Active){if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)$('toast').classList.remove('show');}c3UpdateFade(dt);if(dialogueOpen||editorOpen)return;c3Update(dt);c3UpdateHint();return;}
 if(dialogueOpen||editorOpen)return;
 c1UpdateSurvival(dt);if(c2SurvivalEnded){updateHint();return;}
 const p=active();let dx=0,dy=0;
 if(stage==='swim'){
  if(keys.a||keys.arrowleft)dx-=1;if(keys.d||keys.arrowright)dx+=1;
  if(keys.w||keys.arrowup)dy-=1;if(keys.s||keys.arrowdown)dy+=.7;
  p.x=clamp(p.x+dx*82*dt,aryk.x+34,aryk.x+aryk.w-34);
  // The current pushes downstream continuously. W is needed to overcome it.
  const upstream=(keys.w||keys.arrowup)?-190:0,back=(keys.s||keys.arrowdown)?115:0;
  p.y+= (65+upstream+back)*dt;
  p.y=clamp(p.y,aryk.y-30,aryk.y+aryk.h+80);
  p.dir=(keys.w||keys.arrowup)?'up':'down';
  if(p.y>aryk.y+aryk.h+35){p.y=swimStartY;p.x=aryk.entry.x;showToast('Течение унесло Сергея. Заплыв начинается заново.',3);}
  if(p.y<aryk.diamond.y+20){stage='ending';controlled='sergey';actors.sergey.x=aryk.x+40;actors.sergey.y=aryk.y-35;actors.sergey.visible=true;endingShown=true;setObjective('Вы добрались до алмаза');showToast('Сергей выбрался из арыка',3);playSfx('diamond');c1TryEnding();}
 } else {
  if(keys.w||keys.arrowup)dy-=1;if(keys.s||keys.arrowdown)dy+=1;if(keys.a||keys.arrowleft)dx-=1;if(keys.d||keys.arrowright)dx+=1;
  moveActor(p,dx,dy,dt,controlled);
 }
 // Non-player villagers wander gently.
 for(const n of civilians){n.walk+=dt;n.x+=Math.sin(n.walk*.7)*4*dt;n.y+=Math.cos(n.walk*.55)*2*dt;}
 if(stage==='walkToForest'&&!chapterShown&&dist(actors.sergey,sign)<82){chapterShown=true;chapterTimer=3.1;$('chapter-card').classList.add('show');stage='toNikita';setObjective('Найдите Никиту в лесополосе');showToast('Вы вошли в лесополосу',2.4);}
 if(stage==='toNikita'&&dist(actors.sergey,actors.nikita)<82){startDialogue('dialogue1',()=>{
  stage='collectHats';controlled='nikita';actors.nikita.x=1370;actors.nikita.y=900;actors.nikita.dir='down';actors.sergey.x=1085;actors.sergey.y=770;hatsCollected=0;setObjective('Никита: соберите 10 голубых шапок в Лазурном озере');showToast('Теперь вы играете за Никиту',3.2);
 });}
 if(stage==='collectHats'){
  for(const h of hats){if(!h.got&&dist(actors.nikita,h)<27){h.got=true;hatsCollected++;playSfx('pickup');showToast(`Голубая шапка: ${hatsCollected}/10`,1.1);}}
  if(hatsCollected===10&&$('objective').textContent.indexOf('Вернитесь')<0){setObjective('Все шапки собраны. Вернитесь к Сергею и нажмите E');showToast('Собраны все 10 шапок!',2.5);playSfx('confirm');}
 }
 if(stage==='nikitaLeaving'){
  const n=actors.nikita,dx=1610-n.x,dy=580-n.y,m=Math.hypot(dx,dy);if(m>8){n.moving=true;n.walkPhase=(n.walkPhase||0)+dt*8;n.x+=dx/m*125*dt;n.y+=dy/m*125*dt;n.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');}else{n.visible=false;actors.abdu.visible=true;actors.abdu.x=1290;actors.abdu.y=770;stage='meetAbdu';setObjective('Поговорите с Абдугудбаем');showToast('Никита ушёл домой. К Сергею подошёл Абдугудбай.',3.5);}
 }
 if(c1AbduLeaving&&npcStepTo(actors.abdu,1760,775,dt,120)){actors.abdu.visible=false;c1AbduLeaving=false;}
 if(stage==='toAryk'&&dist(actors.sergey,aryk.entry)<78){setObjective('Подойдите к арыку и нажмите E, чтобы начать заплыв');}
 if(stage==='toAryk'&&dist(actors.sergey,aryk.entry)<78&&keys.e){keys.e=false;beginSwim();}
 camera.x+=(active().x-camera.x)*Math.min(1,dt*5);camera.y+=(active().y-camera.y)*Math.min(1,dt*5);camera.x=clamp(camera.x,W/2,WORLD.w-W/2);camera.y=clamp(camera.y,H/2,WORLD.h-H/2);
 if(chapterTimer>0){chapterTimer-=dt;if(chapterTimer<=0)$('chapter-card').classList.remove('show');}
 if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)$('toast').classList.remove('show');}
 worldClock=Math.min(20.3,18.77+elapsed*.002);$('clock').textContent=`${formatClock(worldClock)} · КИШЛАК`;
 updateHint();
}
let c1AbduLeaving=false;
// ---------- Map-wide search: pages of «Нига» ----------
// Sergey finishes reading «Нига» at the end of the chapter, so its scattered pages are hidden all over the map.
// The chapter ending card only appears once every page is found. var (not let) so resetChapterStart can clear it safely.
const C1_PAGES=[
 {x:490,y:520,text:'Страница «Ниги» за домом. Кто-то явно читал её прямо во дворе.'},
 {x:150,y:1180,text:'Страница «Ниги» у края кишлака. Загнута на самом интересном месте.'},
 {x:1142,y:566,text:'Страница «Ниги» в траве у лесопосадки.'},
 {x:1580,y:1380,text:'Страница «Ниги» на берегу озера. Чуть влажная, но читать можно.'},
 {x:1950,y:620,text:'Страница «Ниги» застряла в кустах.'},
 {x:2380,y:1520,text:'Страница «Ниги» за арыком. Как её сюда занесло?'},
 {x:2670,y:1510,text:'Страница «Ниги» посреди поляны.'},
 {x:3200,y:430,text:'Страница «Ниги» в сухой траве на дальней поляне.'},
 {x:3060,y:900,text:'Страница «Ниги» у лесной тропы.'},
 {x:3500,y:2300,text:'Страница «Ниги» в самом конце тропы. Дальше только лес.'},
 {x:1750,y:2210,text:'Страница «Ниги» у южной тропинки.'},
 {x:850,y:2050,text:'Последняя страница «Ниги» на лесной опушке.'}
];
var c1PagesFound=new Set(),c1EndingWaiting=false;
function c1NearestPage(maxD=70){const a=active();let best=null,bd=maxD;C1_PAGES.forEach((p,i)=>{if(c1PagesFound.has(i))return;const d=dist(a,p);if(d<bd){bd=d;best=i;}});return best;}
function c1PagesLeftText(){return 'Соберите оставшиеся страницы «Ниги» по всей карте: '+c1PagesFound.size+'/'+C1_PAGES.length;}
function c1CollectPage(i){c1PagesFound.add(i);playSfx('pickup');const n=c1PagesFound.size,t=C1_PAGES.length;showToast(C1_PAGES[i].text+' ('+n+'/'+t+')',3.5);
 if(n===t){showToast('Все страницы «Ниги» собраны!',3.5);playSfx('diamond');if(c1EndingWaiting){c1EndingWaiting=false;setObjective('Все страницы найдены');$('ending-card').style.display='flex';}}
 else if(c1EndingWaiting)setObjective(c1PagesLeftText());}
// Reached the diamond: the chapter ends only when the book is complete.
function c1TryEnding(){if(c1PagesFound.size>=C1_PAGES.length){$('ending-card').style.display='flex';return;}
 c1EndingWaiting=true;setObjective(c1PagesLeftText());showToast('Чтобы дочитать «Нигу», нужно найти все её страницы.',3.5);}
function c1DrawPages(){
 C1_PAGES.forEach((p,i)=>{if(c1PagesFound.has(i))return;const s=worldToScreen(p.x,p.y);if(s.x<-40||s.x>W+40||s.y<-40||s.y>H+40)return;
  ctx.save();ctx.translate(p.x,p.y+Math.sin(elapsed*2+i)*2);ctx.rotate(Math.sin(elapsed*1.5+i)*.12);
  ctx.fillStyle='rgba(255,240,170,'+(.18+Math.sin(elapsed*3+i)*.08)+')';ctx.beginPath();ctx.arc(0,0,20,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(-8,-9,18,22);ctx.fillStyle='#f3ecd6';ctx.fillRect(-10,-12,18,22);ctx.fillStyle='#9c8f73';for(let k=0;k<4;k++)ctx.fillRect(-7,-7+k*4,12,1);
  ctx.restore();});
}
function c1DrawPagesHUD(){const n=c1PagesFound.size,t=C1_PAGES.length;uiPanel(W-210,128,192,30);ctx.fillStyle=n===t?'#3f8f48':'#3a2a1f';ctx.font='900 12px "Trebuchet MS",Arial';ctx.textAlign='left';ctx.fillText('Страницы «Ниги»: '+n+'/'+t,W-198,148);}
function beginSwim(){stage='swim';controlled='sergey';actors.sergey.x=aryk.x+aryk.w/2;actors.sergey.y=swimStartY;actors.sergey.dir='up';setObjective('Доплывите до алмаза в конце арыка. Удерживайте W');showToast('Течение сильное: не отпускайте W',2.8);}
function updateHint(){
 if(chapter2Active){if(dialogueOpen)$('hint').textContent='Enter — следующая реплика';else c2UpdateHint();return;}
 if(dialogueOpen){$('hint').textContent='Enter — следующая реплика';return;}
 let hint='WASD / стрелки — движение · I — инвентарь';
 if(stage==='walkToForest')hint='WASD / стрелки — движение · Идите вправо к указателю «Лесопосадка»';
 else if(stage==='toNikita')hint='Подойдите к Никите · E — поговорить';
 else if(stage==='collectHats')hint=hatsCollected===10?(dist(actors.nikita,actors.sergey)<108?'E — передать 10 шапок Сергею':'Соберите 10 шапок и вернитесь к Сергею'):'Вы управляете Никитой · Плавайте в озере и собирайте шапки';
 else if(stage==='nikitaLeaving')hint='Никита возвращается домой…';
 else if(stage==='meetAbdu')hint='Подойдите к Абдугудбаю · E — поговорить';
 else if(stage==='toAryk')hint='Найдите арык · E — начать заплыв';
 else if(stage==='swim')hint='W — против течения · S — назад · A/D — держаться в русле';
 else if(stage==='ending')hint='Глава 1 завершена';
 else if(stage==='ch1ToBus')hint='Идите к автобусной остановке · E — уехать домой';
 const missionNear=(stage==='collectHats'&&dist(actors.nikita,actors.sergey)<108)||(stage==='meetAbdu'&&dist(actors.sergey,actors.abdu)<140)||(stage==='toNikita'&&dist(actors.sergey,actors.nikita)<140)||(stage==='toAryk'&&dist(actors.sergey,aryk.entry)<140);
 const supply=c1NearestSupply();
 if(supply)hint+=supply.type==='water'?' · E — взять воду':' · E — взять еду';
 else if(!missionNear){const item=nearestInspectable(active(),72);if(item)hint+=' · E — осмотреть: '+item.label;}
 $('hint').textContent=hint;
}
