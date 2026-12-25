// Part 2 · Chapter 3: the dream «Закулисье» (prefix p23d), stage 'dream', played as Nikita after the escape. Four steps, each a checkpoint:
//  corr    - an endless hotel corridor. Nothing changed: walk on. Something changed: turn back. Five right choices in a row.
//  pools   - a maze of white tiled pools; the way out drips (the sound gets louder, the wave comes from the exit).
//  mirrors - five mirrors, one reflection does not repeat after Nikita: step into it. Three rounds.
//  chase   - the same corridor, Nagrada walks behind and the lamps die after him.
// Textures by the author: assets/part2/miami/miami_{carpet,wallpaper,pool,pool_water}_tile.png. Ambient: p2_dream_* in src/assets.js
// (tracks chosen by the author). Feet coordinates everywhere, the actor's y is feet-35.
'use strict';
for(const n of ['carpet_tile','wallpaper_tile','pool_tile','pool_water_tile']){const im=new Image();im.src='assets/part2/miami/miami_'+n+'.png';P23_IMG[n]=im;}
const P23D_NEED=5;
function p23EnterDream(step){
 const st=['corr','pools','mirrors','chase'].includes(step)?step:'corr';p23.scene='dream';p23.step=st;p23.sun=2;p2.night=0;p23.lead='nikita';p2.character='nikita';p23.party=[];p23.nag=null;p23.sf=null;
 p23.h={nikita:p23Hero('nikita','НИКИТА',0,0)};p23.d={t:0,blink:0,shake:0,rings:[],talk:false};$('clock').textContent='??:??';
 ({corr:p23dEnterCorr,pools:p23dEnterPools,mirrors:p23dEnterMirrors,chase:p23dEnterChase})[st]();
}
function p23dNext(step,caption=''){p23.d.lock=true;p2FadeTo(()=>p23Enter('dream',step),caption,1.8);}
function p23dPut(x,fy,dir){const a=p23Lead();a.x=x;a.y=fy-P21_FEET;a.dir=dir;p23.cam={x,y:H/2,z:1};}
function p23dSay(key,ms,cb){p23.d.lock=true;p23After(()=>p23Say(key,()=>{p23.d.lock=false;if(cb)cb();p23Obj();}),ms);}

// ---------- the corridor ----------
const P23D_L=1700,P23D_TOP=112,P23D_FACE=330,P23D_FLOOR=520;
const P23D_DOORS=[[240,'7'],[620,'31'],[1000,'4'],[1380,'112']],P23D_PICS=[[430,'boat'],[1190,'chapel']],P23D_LAMPS=[150,490,830,1170,1510],P23D_PLANTS=[90,850,1540];
const P23D_ODD=['num','door','face','dark','flip','open','nag','wet','plant','water'];
function p23dEnterCorr(){const d=p23.d;d.count=0;d.entry=-1;d.odd=null;d.seenOdd=[];d.normal=0;d.nagA=1;p23dPut(330,430,'right');p23dSay('dreamCorr',1300);}
function p23dRoll(){
 const d=p23.d;if(d.normal>=2||Math.random()<.58){let left=P23D_ODD.filter(o=>!d.seenOdd.includes(o));if(!left.length){d.seenOdd=[];left=P23D_ODD.slice();}
  d.odd=left[Math.floor(Math.random()*left.length)];d.seenOdd.push(d.odd);d.normal=0;}else{d.odd=null;d.normal++;}
 d.nagA=1;
}
function p23dPass(side){ // side: which end he left through; entry: the end he came from
 const d=p23.d,a=p23Lead(),right=d.odd?side===d.entry:side!==d.entry;
 a.x-=side*P23D_L;p23.cam.x-=side*P23D_L;d.entry=-side;d.blink=.32;
 if(right){d.count++;playSfx('pickup');}else{if(d.count)showToast('Вы снова в начале',1.8);d.count=0;p2Sound('p2_door_bang.wav',.35);}
 if(d.count>=P23D_NEED){d.odd=null;p23dNext('pools','ДВЕРЬ ОТКРЫЛАСЬ САМА');return;}
 p23dRoll();p23Obj();
 if(right&&(d.count===2||d.count===4)&&d.told!==d.count){d.told=d.count;d.mem={t:0,key:d.count===2?'dreamMem1':'dreamMem2',who:d.count===2?'sergey':'rusya'};a.moving=false;p23After(()=>p23Say(d.mem.key,()=>{d.mem=null;d.blink=.4;}),900);}
}
function p23dCorrBlocked(x,y){const fy=y+P21_FEET;return fy<348||fy>512;}
function p23dShade(x,y,w,h,c0,c1){const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,c0);g.addColorStop(1,c1);ctx.fillStyle=g;ctx.fillRect(x,y,w,h);}
// walls, carpet, ceiling between world x0..x1
function p23dShell(x0,x1){
 const w=x1-x0;p23dShade(x0,-10,w,P23D_TOP+10,'#2a2413','#8a7a45');
 p23Fill('wallpaper_tile',192,x0,P23D_TOP,w,P23D_FACE-P23D_TOP,'#e6d798');p23dShade(x0,P23D_TOP,w,40,'rgba(70,50,10,.45)','rgba(70,50,10,0)');
 ctx.fillStyle='#6d5327';ctx.fillRect(x0,P23D_FACE-16,w,16);ctx.fillStyle='#8a6b36';ctx.fillRect(x0,P23D_FACE-16,w,4);ctx.fillStyle='#6d5327';ctx.fillRect(x0,P23D_TOP-6,w,8);
 p23Fill('carpet_tile',160,x0,P23D_FACE,w,P23D_FLOOR-P23D_FACE,'#b38f3d');p23dShade(x0,P23D_FACE,w,30,'rgba(40,25,0,.5)','rgba(40,25,0,0)');
 p23dShade(x0,P23D_FLOOR,w,110,'#3a2c12','#0d0a04');ctx.fillStyle='#6d5327';ctx.fillRect(x0,P23D_FLOOR,w,7);
}
function p23dDoor(x,num,o={}){
 const w=104,h=152,y=P23D_FACE-h;ctx.fillStyle='rgba(40,25,0,.35)';ctx.fillRect(x-w/2+14,y+2,w-24,h-2);
 if(o.open){ctx.fillStyle='#050403';ctx.fillRect(x-w/2,y,w,h);const b=Math.sin(elapsed*.9)>-.9;if(b){ctx.fillStyle='#f4ead0';ctx.fillRect(x-14,y+62,6,4);ctx.fillRect(x+8,y+62,6,4);}}
 else if(p2ImgOk(worldImgs.town_door))ctx.drawImage(worldImgs.town_door,x-w/2,y,w,h);
 p23dPlate(x,y-38,num);
}
function p23dPic(x,what,o={}){
 ctx.save();ctx.translate(x,205);if(o.flip)ctx.rotate(Math.PI);ctx.fillStyle='#5a3d1c';ctx.fillRect(-52,-44,104,88);ctx.fillStyle='#8a6b36';ctx.fillRect(-48,-40,96,80);ctx.fillStyle=what==='face'?'#1a1510':'#8fc4d8';ctx.fillRect(-42,-34,84,68);
 const im=what==='face'?imgs.nikita_portrait:P23_IMG[what];if(p2ImgOk(im)){const h=66,w=h*im.naturalWidth/im.naturalHeight;ctx.drawImage(im,-w/2,-33,w,h);}ctx.restore();
}
function p23dLampGlow(x,on,k=1){
 ctx.fillStyle=on?'#fff6cf':'#4a4128';ctx.fillRect(x-46,P23D_TOP-46,92,14);ctx.fillStyle='#5a4a24';ctx.fillRect(x-50,P23D_TOP-32,100,4);if(!on)return;
 ctx.save();ctx.globalCompositeOperation='lighter';for(const [y,rx,ry,a] of [[180,170,120,.2],[440,190,70,.2]]){ctx.save();ctx.translate(x,y);ctx.scale(1,ry/rx);const g=ctx.createRadialGradient(0,0,4,0,0,rx);g.addColorStop(0,'rgba(255,225,130,'+a*k+')');g.addColorStop(1,'rgba(255,225,130,0)');ctx.fillStyle=g;ctx.fillRect(-rx,-rx,rx*2,rx*2);ctx.restore();}ctx.restore();
}
function p23dPlant(x){c2Atlas('lrk_decorations_LRK',80,80,16,31,x-24,P23D_FACE-78,48,93);}
// one segment; odd is null for the neighbours
function p23dSegment(ox,odd,L){
 const at=(y,f)=>L.push({y,draw:f});
 P23D_DOORS.forEach(([x,n],i)=>p23dDoor(ox+x,odd==='num'?'7':n,{open:odd==='open'&&i===1}));if(odd==='door')p23dDoor(ox+735,'13');
 P23D_PICS.forEach(([x,n],i)=>p23dPic(ox+x,odd==='face'&&i===0?'face':n,{flip:odd==='flip'&&i===1}));
 P23D_LAMPS.forEach((x,i)=>p23dLampGlow(ox+x,!(odd==='dark'&&i===2),.9+.1*Math.sin(elapsed*23+x)*(Math.sin(elapsed*.7+x)>.95?3:1)));
 P23D_PLANTS.forEach((x,i)=>{if(!(odd==='plant'&&i===1))at(P23D_FACE+15,()=>p23dPlant(ox+x));});
 if(odd==='water'){p23Fill('pool_water_tile',256,ox+660,372,250,96,'#8fd8e0');ctx.strokeStyle='rgba(60,40,0,.5)';ctx.lineWidth=3;ctx.strokeRect(ox+660,372,250,96);}
 if(odd==='wet')for(let i=0;i<16;i++){ctx.fillStyle='rgba(40,60,70,.4)';ctx.beginPath();ctx.ellipse(ox+1000-i*26,360+Math.min(70,i*9)+(i%2)*9,8,4,0,0,Math.PI*2);ctx.fill();}
 if(odd==='nag'&&p23.d.nagA>0)at(432,()=>p23DrawHero({key:'nagrada',x:ox+850+p23.d.entry*-330,y:432-P21_FEET,dir:p23.d.entry<0?'left':'right',visible:true,moving:false},{alpha:p23.d.nagA,name:' '}));
}
function p23dDrawCorr(){
 const d=p23.d,cx=p23.cam.x,L=[];p23dShell(cx-W/2-10,cx+W/2+10);
 for(const k of [-1,0,1])if((k+1)*P23D_L>cx-W/2-120&&k*P23D_L<cx+W/2+120)p23dSegment(k*P23D_L,k?null:d.odd,L);
 const a=p23Lead();L.push({y:a.y+P21_FEET,draw:()=>p23DrawHero(a,{name:' '})});L.sort((p,q)=>p.y-q.y);for(const l of L)l.draw();
}

// ---------- the pools ----------
const P23D_T=120,P23D_GC=23,P23D_GR=15;
const P23D_MAZE=(()=>{
 const g=Array.from({length:P23D_GR},()=>new Array(P23D_GC).fill(1));let s=2024;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 const st=[[1,1]];g[1][1]=0;while(st.length){const [x,y]=st[st.length-1],n=[[2,0],[-2,0],[0,2],[0,-2]].filter(([a,b])=>y+b>0&&y+b<P23D_GR-1&&x+a>0&&x+a<P23D_GC-1&&g[y+b][x+a]);
  if(!n.length){st.pop();continue;}const [a,b]=n[Math.floor(r()*n.length)];g[y+b/2][x+a/2]=0;g[y+b][x+a]=0;st.push([x+a,y+b]);}
 // some loops and a few open halls, so it feels like rooms and not like a hedge maze
 for(let i=0;i<26;i++){const x=1+Math.floor(r()*(P23D_GC-2)),y=1+Math.floor(r()*(P23D_GR-2));if((x+y)%2)g[y][x]=0;}
 for(const [x,y] of [[5,3],[13,7],[17,3],[5,11]])for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(!(i===1&&j===1))g[y+j][x+i]=0;
 const dist=g.map(q=>q.map(()=>-1)),q=[[1,1]];dist[1][1]=0;let far=[1,1];for(let h=0;h<q.length;h++){const [x,y]=q[h];for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])if(!g[y+b][x+a]&&dist[y+b][x+a]<0){dist[y+b][x+a]=dist[y][x]+1;q.push([x+a,y+b]);}}
 // the exit: a long walk, but far from the start on the map too, so it is never seen at once
 let best=-1;for(let y=1;y<P23D_GR;y+=2)for(let x=1;x<P23D_GC;x+=2){const k=dist[y][x];if(k<34||k>58)continue;const e=Math.hypot(x-1,y-1);if(e>best){best=e;far=[x,y];}}
 const water=g.map((row,y)=>row.map((v,x)=>!v&&Math.sin(x*.62+1.3)+Math.cos(y*.8+x*.21)>-.35&&!(x<3&&y<3)&&!(x===far[0]&&y===far[1])));
 return {g,water,exit:{x:(far[0]+.5)*P23D_T,y:(far[1]+.5)*P23D_T},far:dist[far[1]][far[0]]};
})();
const P23D_GHOSTS=[[13,3],[7,11],[19,9]];
function p23dWall(x,fy){const c=Math.floor(x/P23D_T),r=Math.floor(fy/P23D_T);return !P23D_MAZE.g[r]||P23D_MAZE.g[r][c]!==0;}
function p23dPoolBlocked(x,y){const fy=y+P21_FEET;return p23dWall(x-15,fy)||p23dWall(x+15,fy)||p23dWall(x-15,fy-8)||p23dWall(x+15,fy-8);}
function p23dInWater(x,fy){const c=Math.floor(x/P23D_T),r=Math.floor(fy/P23D_T);return !!(P23D_MAZE.water[r]&&P23D_MAZE.water[r][c]);}
let p23dPoolCv=null;
function p23dPoolLayer(){
 if(p23dPoolCv)return p23dPoolCv;const T=P23D_T,M=P23D_MAZE,cv=document.createElement('canvas');cv.width=P23D_GC*T;cv.height=P23D_GR*T;const g=cv.getContext('2d'),pat=(n,s,fb)=>p23Pat(n,s)||fb;
 for(let y=0;y<P23D_GR;y++)for(let x=0;x<P23D_GC;x++){const X=x*T,Y=y*T;
  if(M.g[y][x]){const open=M.g[y+1]&&!M.g[y+1][x],f=open?66:0;g.fillStyle='#e6eaf0';g.fillRect(X,Y,T,T-f);g.fillStyle='rgba(120,140,160,.35)';if(M.g[y][x-1]===0)g.fillRect(X,Y,4,T-f);if(M.g[y][x+1]===0)g.fillRect(X+T-4,Y,4,T-f);if(M.g[y-1]&&M.g[y-1][x]===0)g.fillRect(X,Y,T,4);
   if(open){g.fillStyle=pat('pool_tile',256,'#e4eaf0');g.fillRect(X,Y+T-f,T,f);const q=g.createLinearGradient(0,Y+T-f,0,Y+T);q.addColorStop(0,'rgba(70,100,125,.12)');q.addColorStop(1,'rgba(50,85,115,.42)');g.fillStyle=q;g.fillRect(X,Y+T-f,T,f);g.fillStyle='#cdd7e0';g.fillRect(X,Y+T-f,T,3);}continue;}
  if(M.water[y][x]){g.fillStyle='rgba(20,70,90,.35)';if(!M.water[y-1]||!M.water[y-1][x])g.fillRect(X,Y,T,9);if(!M.water[y][x-1])g.fillRect(X,Y,5,T);if(!M.water[y][x+1])g.fillRect(X+T-5,Y,5,T);if(!M.water[y+1]||!M.water[y+1][x]){g.fillStyle='rgba(255,255,255,.65)';g.fillRect(X,Y+T-5,T,5);}}
  else{g.fillStyle=pat('pool_tile',320,'#eef2f6');g.fillRect(X,Y,T,T);}
  if((x*7+y*13)%5===0){g.fillStyle='rgba(255,250,225,.2)';g.beginPath();g.moveTo(X+30,Y+8);g.lineTo(X+86,Y+8);g.lineTo(X+66,Y+T-8);g.lineTo(X+10,Y+T-8);g.closePath();g.fill();}}
 return p2ImgOk(P23_IMG.pool_tile)?p23dPoolCv=cv:cv;
}
function p23dEnterPools(){const d=p23.d;p23dPoolLayer();d.dripT=1.5;d.waves=[];d.ghosts=P23D_GHOSTS.filter(([x,y])=>!P23D_MAZE.g[y][x]).map(([x,y])=>({x:(x+.5)*P23D_T,y:(y+.5)*P23D_T,a:1}));p23dPut(1.5*P23D_T,1.6*P23D_T,'down');p23.cam.y=1.5*P23D_T;p23dSay('dreamPools',1300);}
function p23dDrawPools(){
 const c=p23.cam,d=p23.d,M=P23D_MAZE,L=[],vx=Math.round(c.x-W/2),vy=Math.round(c.y-H/2);
 // water moves a little
 ctx.save();ctx.translate(Math.sin(elapsed*.5)*7,Math.cos(elapsed*.4)*6);p23Fill('pool_water_tile',360,vx-12,vy-12,W+24,H+24,'#8fd8e0');ctx.restore();
 {const cv=p23dPoolLayer(),sx=Math.max(0,vx),sy=Math.max(0,vy),sw=Math.min(cv.width,vx+W)-sx,sh=Math.min(cv.height,vy+H)-sy;ctx.drawImage(cv,sx,sy,sw,sh,sx,sy,sw,sh);}
 // the way down
 const E=M.exit;ctx.fillStyle='#0a1216';ctx.beginPath();ctx.ellipse(E.x,E.y,38,24,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#8fa3ad';ctx.lineWidth=5;ctx.stroke();ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(E.x-13,E.y+8);ctx.lineTo(E.x-13,E.y-44);ctx.moveTo(E.x+13,E.y+8);ctx.lineTo(E.x+13,E.y-44);for(let i=0;i<4;i++){ctx.moveTo(E.x-13,E.y-36+i*13);ctx.lineTo(E.x+13,E.y-36+i*13);}ctx.stroke();
 for(const w of d.waves){ctx.strokeStyle='rgba(40,120,150,'+Math.max(0,.34*(1-w.r/1900))+')';ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(E.x,E.y,w.r,w.r*.86,0,0,Math.PI*2);ctx.stroke();}
 for(const r of d.rings){ctx.strokeStyle='rgba(255,255,255,'+(.8-r.t)+')';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(r.x,r.y,8+r.t*34,3+r.t*13,0,0,Math.PI*2);ctx.stroke();}
 const hero=(a,o)=>{const wet=p23dInWater(a.x,a.y+P21_FEET);ctx.save();if(wet){ctx.beginPath();ctx.rect(a.x-60,a.y-130,120,130+22);ctx.clip();p23DrawHero({...a,y:a.y+8},o);}else p23DrawHero(a,o);ctx.restore();};
 const a=p23Lead();L.push({y:a.y+P21_FEET,draw:()=>hero(a,{name:' '})});
 for(const g of d.ghosts)if(g.a>0)L.push({y:g.y,draw:()=>{ctx.save();ctx.globalAlpha=g.a*.55;const im=p2Filtered(imgs.rusya_back,'grayscale(1) brightness(.5)');if(p2ImgOk(im)){const w=78*im.naturalWidth/im.naturalHeight;ctx.drawImage(im,g.x-w/2,g.y-76,w,78);}ctx.restore();}});
 L.sort((p,q)=>p.y-q.y);for(const l of L)l.draw();
}

// ---------- the mirrors ----------
const P23D_MX=[220,440,660,880,1100],P23D_MW=1320,P23D_MODES=['still','swap','late'];
function p23dEnterMirrors(){const d=p23.d;d.round=0;d.hist=[];p23dMirrorRoll();p23dPut(660,470,'up');p23dSay('dreamMirrors',1300);}
function p23dMirrorRoll(){const d=p23.d;let n;do n=Math.floor(Math.random()*5);while(n===d.oddMirror);d.oddMirror=n;d.broken=-1;}
function p23dMirrorBlocked(x,y){const fy=y+P21_FEET;return x<70||x>P23D_MW-70||fy<352||fy>520;}
function p23dReflection(i){
 const d=p23.d,h=d.hist,now=h[h.length-1]||p23Lead(),mode=i===d.oddMirror?P23D_MODES[d.round]:'';if(mode==='still')return {x:0,dir:'up',moving:false,walkPhase:0,fy:now.y+P21_FEET};
 const s=mode==='late'?h[Math.max(0,h.length-1-34)]||now:now,o={x:s.x-P23D_MX[i],dir:s.dir,moving:s.moving,walkPhase:s.walkPhase,fy:s.y+P21_FEET};
 if(mode==='swap'){o.x=-o.x;o.dir=o.dir==='left'?'right':o.dir==='right'?'left':o.dir;}return o;
}
function p23dDrawMirrors(){
 const d=p23.d,cx=p23.cam.x,x0=cx-W/2-10,w=W+20;ctx.fillStyle='#07060b';ctx.fillRect(x0,-10,w,H+20);
 p23Fill('wallpaper_tile',192,0,96,P23D_MW,234,'#5b5038');ctx.fillStyle='rgba(24,14,48,.74)';ctx.fillRect(0,96,P23D_MW,234);p23Fill('carpet_tile',160,0,330,P23D_MW,206,'#6b5628');ctx.fillStyle='rgba(20,12,44,.62)';ctx.fillRect(0,330,P23D_MW,206);
 const a=p23Lead();
 P23D_MX.forEach((mx,i)=>{const X=mx-58,Y=128,mw=116,mh=196,br=d.broken===i;ctx.fillStyle='#8a6b2a';ctx.fillRect(X-9,Y-9,mw+18,mh+15);ctx.fillStyle='#d9b64f';ctx.fillRect(X-9,Y-9,mw+18,4);ctx.fillRect(X-9,Y-9,4,mh+15);
  const g=ctx.createLinearGradient(X,Y,X+mw,Y+mh);g.addColorStop(0,'#33405c');g.addColorStop(.5,'#1b2338');g.addColorStop(1,'#2a3550');ctx.fillStyle=g;ctx.fillRect(X,Y,mw,mh);
  ctx.save();ctx.beginPath();ctx.rect(X,Y,mw,mh);ctx.clip();ctx.fillStyle='rgba(120,100,60,.35)';ctx.fillRect(X,Y+mh-34,mw,34);
  const r=p23dReflection(i),fy=Y+mh-8-((r.fy||470)-352)*.12,dir=r.dir==='up'?'down':r.dir==='down'?'up':r.dir;
  if(!br)p23DrawHero({key:'nikita',x:mx+clamp(r.x*.24,-44,44),y:fy-P21_FEET,dir,visible:true,moving:r.moving,walkPhase:r.walkPhase},{name:' ',filter:'brightness(.82) saturate(.75)'});
  ctx.fillStyle='rgba(255,255,255,.07)';ctx.beginPath();ctx.moveTo(X+18,Y);ctx.lineTo(X+48,Y);ctx.lineTo(X+8,Y+mh);ctx.lineTo(X-22,Y+mh);ctx.closePath();ctx.fill();
  if(br){ctx.strokeStyle='rgba(230,240,255,.85)';ctx.lineWidth=2;for(let k=0;k<9;k++){const q=k*.7+i;ctx.beginPath();ctx.moveTo(mx,Y+90);ctx.lineTo(mx+Math.cos(q)*50,Y+90+Math.sin(q)*60);ctx.lineTo(mx+Math.cos(q+.3)*120,Y+90+Math.sin(q+.3)*130);ctx.stroke();}}
  ctx.restore();});
 p23DrawHero(a,{name:' '});
}

// ---------- the chase ----------
const P23D_CL=5600;
const P23D_OBST=(()=>{const o=[];let s=77;const r=()=>(s=(s*16807)%2147483647)/2147483647;let up=false;for(let x=720;x<P23D_CL-260;x+=250+r()*150){up=r()<.7?!up:up;o.push({x,up,k:Math.floor(r()*3)});}return o;})();
const P23D_WORDS=['ТЕБЕ ВСЁ\nМАЛО','ТЫ ИХ\nИСПОЛЬЗОВАЛ','Я ДЕЛАЮ ТО,\nЧТО ТЫ ХОТЕЛ','ПРИЯТНОГО\nОТДЫХА','КТО ИЗ НАС\nНАСТОЯЩИЙ?','НЕ\nОСТАНАВЛИВАЙСЯ'];
// own hand-drawn alphabet: strokes on a 4×6 grid, points as digit pairs xy. Painted with a rough pixel brush, with drips and splashes.
const P23D_ABC={А:'062046,1434',Б:'4000063645443303',В:'0006364544330300,33424130',Г:'060040',Д:'0605,0545,4546,15203035',Е:'40000646,0333',Ж:'2026,0046,4006',З:'01103041423313,334445361605',И:'00064046',К:'0006,4003,0346',Л:'06152046',М:'0600234046',Н:'0006,4046,0343',О:'100105163645413010',П:'06004046',Р:'06003041423303',С:'4130100105163645',Т:'0040,2026',У:'0023,4006',Ф:'2026,100103143443413010',Х:'0046,4006',Ц:'00063640,3647',Ч:'00023343,4046',Ш:'00064640,2026',Щ:'00064640,2026,4647',Ъ:'0010,101636453413',Ы:'000626352403,4046',Ь:'000636453403',Э:'0110304145361605,2343',Ю:'0006,0313,201115263645413020',Я:'46401001121343,2306',',':'2527','?':'01103041422324,2626','!':'2024,2626'};
function p23dScrawl(text,seed){
 let s=seed*7919+13;const r=()=>(s=(s*16807)%2147483647)/2147483647,U=5,lines=text.split('\n'),cw=26,cv=document.createElement('canvas');cv.width=Math.max(...lines.map(l=>l.length))*cw+30;cv.height=lines.length*44+52;const g=cv.getContext('2d'),dots=[];
 lines.forEach((l,li)=>{let x=15+(cv.width-30-l.length*cw)/2;for(const ch0 of l){const ch=ch0==='Ё'?'Е':ch0==='Й'?'И':ch0,A=P23D_ABC[ch],k=.88+r()*.24,sl=(r()-.5)*.26,oy=14+li*44+(r()-.5)*7,ox=x+(r()-.5)*4;x+=cw*(ch===','?.6:1);if(!A)continue;
  const pt=(a,b)=>[ox+(a*U+(6-b)*U*sl)*k,oy+b*U*k],all=A.split(',').map(q=>q.match(/../g).map(p=>pt(+p[0],+p[1])));if(ch0==='Ё')all.push([pt(1,-1.1),pt(1.2,-1.1)],[pt(3,-1.1),pt(3.2,-1.1)]);if(ch0==='Й')all.push([pt(1,-1.3),pt(2,-.8),pt(3,-1.3)]);
  for(const q of all){for(let i=1;i<q.length;i++){const [x0,y0]=q[i-1],[x1,y1]=q[i],n=Math.ceil(Math.hypot(x1-x0,y1-y0)*2)||1,w0=1.5+r()*1.1;for(let j=0;j<=n;j++){const t=j/n,w=w0*(1-.35*t)+r()*.7;dots.push([x0+(x1-x0)*t+(r()-.5)*.8,y0+(y1-y0)*t+(r()-.5)*.8,w]);}}
   const e=q[q.length-1];if(r()<.34){const len=5+r()*r()*30;for(let j=0;j<len;j++)dots.push([e[0]+(r()<.08?.6:0),e[1]+j,j>len-3?1.4:.7]);}}}});
 for(let i=0;i<26;i++)dots.push([r()*cv.width,r()*cv.height,.5+r()*r()*1.6]);
 const put=(c,dx,dy,k)=>{g.fillStyle=c;for(const [x,y,w] of dots){const q=Math.max(1,Math.round(w*2*k));g.fillRect(Math.round(x-w*k+dx),Math.round(y-w*k+dy),q,q);}};
 put('rgba(40,6,4,.75)',1,1,1);put('#8c1812',0,0,1);g.fillStyle='#c23a2c';for(const [x,y,w] of dots)if(w>1.3&&r()<.16)g.fillRect(Math.round(x-1),Math.round(y-1),1,1);
 // worn: the wallpaper shows through
 g.globalCompositeOperation='destination-out';for(let i=0;i<cv.width*cv.height/46;i++)g.fillRect(Math.floor(r()*cv.width),Math.floor(r()*cv.height),r()<.2?2:1,1);return cv;
}
function p23dPlate(x,y,t){
 const w=Math.max(40,t.length*15+14);ctx.fillStyle='rgba(30,18,0,.45)';ctx.fillRect(x-w/2+2,y+3,w,26);const g=ctx.createLinearGradient(0,y,0,y+26);g.addColorStop(0,'#f6dc92');g.addColorStop(.45,'#c9992f');g.addColorStop(1,'#8a6216');ctx.fillStyle='#4a320c';ctx.fillRect(x-w/2-2,y-2,w+4,30);ctx.fillStyle=g;ctx.fillRect(x-w/2,y,w,26);
 ctx.fillStyle='#5d420f';for(const q of [-w/2+3,w/2-6]){ctx.fillRect(x+q,y+3,3,3);ctx.fillRect(x+q,y+20,3,3);}ctx.font='italic 900 21px Georgia,"Times New Roman",serif';ctx.textAlign='center';ctx.fillStyle='rgba(255,240,190,.8)';ctx.fillText(t,x+1,y+21);ctx.fillStyle='#3a2408';ctx.fillText(t,x,y+20);
}
function p23dObRect(o){const w=[60,36,44][o.k];return [o.x-w,o.up?340:438,o.x+w,o.up?424:520];}
function p23dChaseBlocked(x,y){const fy=y+P21_FEET;if(fy<348||fy>512||x<40)return true;return P23D_OBST.some(o=>{const r=p23dObRect(o);return x>r[0]-8&&x<r[2]+8&&fy>r[1]&&fy<r[3];});}
function p23dEnterChase(){const d=p23.d;p2.stamina=100;d.nx=-330;d.run=false;p23dPut(170,430,'right');p23dSay('dreamChase',1200,()=>{d.run=true;});}
function p23dDrawChase(){
 const d=p23.d,cx=p23.cam.x,L=[];p23dShell(cx-W/2-10,cx+W/2+10);const see=x=>x>cx-W/2-140&&x<cx+W/2+140;
 for(let i=0;i<P23D_CL/380;i++){const x=240+i*380;if(see(x)&&x<P23D_CL-200)p23dDoor(x,String((i*37+7)%113));const lx=150+i*340;if(see(lx))p23dLampGlow(lx,lx>d.nx+120,1);}
 // the words appear on the wall as he comes closer, stroke after stroke
 if(!d.words)d.words=P23D_WORDS.map((t,i)=>p23dScrawl(t,i+3));const hx=p23Lead().x;
 d.words.forEach((cv,i)=>{const w=cv.width*1.75,h=cv.height*1.75,x=880+i*800-w/2;if(x>cx+W/2||x+w<cx-W/2)return;const k=clamp((hx+330-x)/w,0,1);if(k<=0)return;ctx.save();ctx.translate(x,P23D_TOP+8);ctx.rotate((i%2?.012:-.018));ctx.imageSmoothingEnabled=false;ctx.drawImage(cv,0,0,cv.width*k,cv.height,0,0,w*k,h);ctx.restore();});
 {const x=P23D_CL-60;if(see(x)){p23dDoor(x,'ВЫХОД');ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(x,260,6,x,260,190);g.addColorStop(0,'rgba(255,255,235,.75)');g.addColorStop(1,'rgba(255,255,235,0)');ctx.fillStyle=g;ctx.fillRect(x-190,70,380,380);ctx.restore();}}
 for(const o of P23D_OBST)if(see(o.x))L.push({y:o.up?424:520,draw:()=>{const b=o.up?430:526;if(o.k===0)c2Atlas('lrk_livingroom_LRK',16,32,48,32,o.x-64,b-86,128,86);else if(o.k===1)c2Atlas('lrk_cabinets_LRK',16,16,48,48,o.x-38,b-80,76,80);else c2Atlas('br_wardrobes_BR',208,24,48,40,o.x-46,b-78,92,78);}});
 const a=p23Lead();L.push({y:a.y+P21_FEET,draw:()=>p23DrawHero(a,{name:' '})});if(see(d.nx))L.push({y:432,draw:()=>p23DrawHero({key:'nagrada',x:d.nx,y:432-P21_FEET,dir:'right',visible:true,moving:d.run,walkPhase:d.t*5},{name:p23NagName()})});
 L.sort((p,q)=>p.y-q.y);for(const l of L)l.draw();
 const g=ctx.createLinearGradient(d.nx-90,0,d.nx+130,0);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle='#000';if(d.nx-90>cx-W/2-10)ctx.fillRect(cx-W/2-10,-10,d.nx-90-cx+W/2+11,H+20);ctx.fillStyle=g;ctx.fillRect(d.nx-90,-10,220,H+20);
}

// ---------- update, interact ----------
function p23dUpdate(dt){
 const d=p23.d,a=p23Lead(),c=p23.cam;d.t+=dt;d.blink=Math.max(0,d.blink-dt);d.shake=Math.max(0,d.shake-dt);if(d.mem)d.mem.t+=dt;
 for(const r of d.rings)r.t+=dt;d.rings=d.rings.filter(r=>r.t<.8);
 if(d.lock||d.mem){a.moving=false;return;}
 const camX=(lo,hi)=>{c.x+=(clamp(a.x,lo,hi)-c.x)*Math.min(1,dt*6);};
 if(p23.step==='corr'){
  p2Walk(a,dt,p23dCorrBlocked);c.x+=(a.x-c.x)*Math.min(1,dt*6);
  if(d.odd==='nag'){const nx=850-d.entry*330;if(Math.abs(a.x-nx)<250)d.nagA=Math.max(0,d.nagA-dt*3);}
  if(a.x>P23D_L)p23dPass(1);else if(a.x<0)p23dPass(-1);return;
 }
 if(p23.step==='pools'){
  const wet=p23dInWater(a.x,a.y+P21_FEET);if(wet)c5bWalk(a,dt,keys.shift?165:125,p23dPoolBlocked);else p2Walk(a,dt,p23dPoolBlocked);
  if(wet&&a.moving&&(d.stepT=(d.stepT||0)-dt)<=0){d.stepT=.3;d.rings.push({x:a.x,y:a.y+P21_FEET-10,t:0});}
  camX(W/2,P23D_GC*P23D_T-W/2);c.y+=(clamp(a.y,H/2,P23D_GR*P23D_T-H/2)-c.y)*Math.min(1,dt*6);
  const E=P23D_MAZE.exit,ds=Math.hypot(a.x-E.x,a.y+P21_FEET-E.y);d.dripT-=dt;if(d.dripT<=0){d.dripT=2.3;d.waves.push({r:10});p2Sound('p2_drip.wav',Math.max(.07,1.1*Math.pow(1-Math.min(1,ds/2700),2)));}
  for(const w of d.waves)w.r+=dt*760;d.waves=d.waves.filter(w=>w.r<1900);
  for(const g of d.ghosts)if(Math.hypot(a.x-g.x,a.y-g.y)<230)g.a=Math.max(0,g.a-dt*1.4);return;
 }
 if(p23.step==='mirrors'){
  p2Walk(a,dt,p23dMirrorBlocked);camX(W/2,P23D_MW-W/2);d.hist.push({x:a.x,y:a.y,dir:a.dir,moving:a.moving,walkPhase:a.walkPhase});if(d.hist.length>90)d.hist.shift();
  if(d.breakT>0&&(d.breakT-=dt)<=0){d.round=Math.max(0,d.round-1);p23dMirrorRoll();d.blink=.4;p23Obj();}return;
 }
 p2Walk(a,dt,p23dChaseBlocked);camX(W/2-60,P23D_CL-W/2+60);if(d.run)d.nx+=dt*(200+Math.min(18,d.t*.6));
 if(d.run&&a.x-d.nx<44){if(godOn){d.nx-=400;return;}d.run=false;p2GameOver('Награда догнал','Во сне тоже нельзя останавливаться.');return;}
 if(a.x>P23D_CL-110){d.run=false;d.lock=true;p2FadeTo(()=>p23Enter('night'),'НИКИТА ПРОСЫПАЕТСЯ В ЛОДКЕ',2);}
}
function p23dInteract(){
 const d=p23.d,a=p23Lead();if(d.lock||d.mem)return;
 if(p23.step==='corr'){if(P23D_DOORS.some(([x])=>Math.abs(a.x-x)<56)&&a.y+P21_FEET<410){playSfx('click');showToast(['Заперто','Заперто. За дверью кто-то дышит','Заперто. Слышно, как льётся вода'][Math.floor(Math.random()*3)],1.4);}return;}
 if(p23.step==='pools'){const E=P23D_MAZE.exit;if(Math.hypot(a.x-E.x,a.y+P21_FEET-E.y)<85)p23dNext('mirrors','ВНИЗ');return;}
 if(p23.step==='mirrors'&&!(d.breakT>0)&&a.y+P21_FEET<420){const i=P23D_MX.findIndex(x=>Math.abs(a.x-x)<62);if(i<0)return;
  if(i!==d.oddMirror){d.broken=i;d.breakT=1.3;d.shake=.5;p2Sound('p2_glass.wav',.8);return;}
  playSfx('confirm');d.round++;d.blink=.5;if(d.round>=3){d.round=2;p23dNext('chase','ПО ТУ СТОРОНУ');return;}p23dMirrorRoll();d.hist=[];p23dPut(660,470,'up');p23Obj();}
}

// ---------- drawing ----------
function p23dDraw(){
 const d=p23.d,c=p23.cam;ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);ctx.save();const sh=d.shake>0?(Math.random()-.5)*12*d.shake:0;ctx.translate(Math.round(W/2-c.x+sh),Math.round(H/2-c.y));
 ({corr:p23dDrawCorr,pools:p23dDrawPools,mirrors:p23dDrawMirrors,chase:p23dDrawChase})[p23.step]();
 if(!dialogueOpen&&!p2.fade&&!d.lock){const a=p23Lead(),fy=a.y+P21_FEET;
  if(p23.step==='pools'){const E=P23D_MAZE.exit;if(Math.hypot(a.x-E.x,fy-E.y)<130)p21Marker(E.x,E.y-66,'СПУСТИТЬСЯ · E');}
  if(p23.step==='mirrors'&&fy<420&&!(d.breakT>0)){const mx=P23D_MX.find(x=>Math.abs(a.x-x)<62);if(mx)p21Marker(mx,112,'ВОЙТИ · E');}}
 ctx.restore();
 // even light, dark corners
 const v=ctx.createRadialGradient(W/2,H/2,H*.38,W/2,H/2,H*.98);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,p23.step==='pools'?'rgba(30,70,90,.42)':'rgba(10,6,0,.72)');ctx.fillStyle=v;ctx.fillRect(0,0,W,H);
 if(d.blink>0){ctx.fillStyle='rgba(0,0,0,'+Math.min(1,d.blink*4)+')';ctx.fillRect(0,0,W,H);}
 if(d.mem)p23dDrawMem();
}
// behind the door: a lit doorway in the dark and the one who speaks
function p23dDrawMem(){
 const m=p23.d.mem,k=Math.min(1,m.t*1.6);ctx.fillStyle='rgba(0,0,0,'+k+')';ctx.fillRect(0,0,W,H);ctx.save();ctx.globalAlpha=k;const g=ctx.createLinearGradient(0,70,0,380);g.addColorStop(0,'#fff3c4');g.addColorStop(1,'#d8a94e');ctx.fillStyle=g;ctx.fillRect(W/2-74,70,148,290);
 ctx.fillStyle='rgba(255,220,130,.14)';ctx.beginPath();ctx.moveTo(W/2-74,360);ctx.lineTo(W/2+74,360);ctx.lineTo(W/2+240,H);ctx.lineTo(W/2-240,H);ctx.closePath();ctx.fill();
 const im=P2_IMG[m.who+'_summer_back'],im2=p2Filtered(p2ImgOk(im)?im:imgs[m.who+'_back'],'brightness(.16)');if(p2ImgOk(im2)){const h=176,w=h*im2.naturalWidth/im2.naturalHeight,j=Math.random()<.05?(Math.random()-.5)*14:0;ctx.drawImage(im2,W/2-w/2+j,184,w,h);}ctx.restore();
}
function p23dObjective(){
 const d=p23.d;if(!d)return '…';if(d.lock||d.mem)return '…';
 return {corr:'Если всё на месте — идите дальше. Если что-то изменилось — поверните назад · '+d.count+'/'+P23D_NEED,pools:'Найдите выход: где-то капает вода',mirrors:'Найдите отражение, которое не повторяет за вами, и войдите в него · '+d.round+'/3',chase:'Не останавливайтесь'}[p23.step];
}
function p23dMusic(){return {corr:'p2_dream_corridor',pools:'p2_dream_pools',mirrors:'p2_dream_mirrors',chase:'p2_dream_chase'}[p23.step];}
function p23dGodNext(){const n={corr:'pools',pools:'mirrors',mirrors:'chase'}[p23.step];p23Enter(n?'dream':'night',n);}
