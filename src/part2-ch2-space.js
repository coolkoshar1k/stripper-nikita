// Part 2 · Chapter 2: the dream in open space (prefix p22). Glass walkways with reflections, floating off the glass,
// old Part 1 missions, glitches with memories, the black hole, the father on the golden throne.
'use strict';
const P22_S={w:2600,h:1800,throne:{x:1300,y:190}};
const P22_GLASS=[[1100,700,400,300],[700,800,400,90],[300,640,400,420],[1500,800,520,90],[2020,600,420,420],[1255,300,90,400],[1040,70,520,240],[1255,1000,90,380],[980,1380,640,300]];
const P22_STARS=(()=>{const a=[];let s=9;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<340;i++)a.push({x:r()*1600,y:r()*1100,z:.15+r()*.5,s:r()<.1?2:1,p:r()*6});return a;})();
const P22_RACE={x0:1530,x1:2000,y:812,ry:782};
const P22_BANYA={x:560,y:730,r:78,need:6};
// memories for the glitches: what flashes up and its caption
const P22_MEMS={
 hats:{kind:'village',cam:()=>({x:lake.x+lake.w/2,y:lake.y+lake.h/2}),cap:'ЛАЗУРНОЕ ОЗЕРО · ГОЛУБЫЕ ШАПКИ'},
 thongs:{kind:'village',cam:()=>({x:busStop.x,y:busStop.y}),cap:'КИШЛАК · ГОЛУБЫЕ СТРИНГИ'},
 skeleton:{kind:'face',img:()=>typeof chapter2Imgs!=='undefined'&&chapter2Imgs.skeleton_portrait,cap:'ПОДВАЛ · СКЕЛЕТ В ГАВАЙКЕ'},
 cotton:{kind:'face',img:()=>imgs.abdu_portrait,cap:'ПОЛЕ · ХЛОПОК С АБДУГУДБАЕМ'},
 banya:{kind:'face',img:()=>imgs.joni_portrait,cap:'ДАЧА ДЖОНИ · БАНЯ'},
 locker:{kind:'face',img:()=>imgs.rusya_portrait,cap:'БАССЕЙН · ШКАФЧИК №4'},
 batteries:{kind:'face',img:()=>imgs.rusya_portrait,cap:'БАССЕЙН · ФОНАРИК'},
 glasses:{kind:'face',img:()=>imgs.joni_portrait,cap:'БАССЕЙН · ОЧКИ ДЖОНИ'},
 race:{kind:'face',img:()=>imgs.rusya_portrait,cap:'БАССЕЙН · ДОРОЖКА 4'},
 night:{kind:'mahalla',cam:()=>({x:P21_DOOR_FRONT.x,y:P21_DOOR_FRONT.y}),cap:'НОЧЬ · ОТЧИМЫ У ДВЕРИ'},
 bench:{kind:'village',cam:()=>({x:C6_BENCH.x+120,y:C6_BENCH.y}),cap:'ЛАВОЧКА В КИШЛАКЕ'}
};
function p22OnGlass(x,y){for(const g of P22_GLASS)if(x>g[0]&&x<g[0]+g[2]&&y>g[1]&&y<g[1]+g[3])return true;return false;}
function p22EnterSpace(){
 p22.scene='space';p21=null;p2.night=0;const n=actors.nikita;n.x=1300;n.y=820;n.dir='down';n.vx=0;n.vy=0;p22.cam={x:n.x,y:n.y};p22.step='quests';p22.costumes=false;
 const hatPos=[[420,700],[620,1000],[860,560],[1300,560],[1700,700],[2200,640],[2380,980],[1800,1200],[1100,1600],[1500,1560]];
 p22.quests={hats:hatPos.map(([x,y])=>({x,y,got:false})),thongs:{x:430,y:900,worn:false},skeleton:{x:640,y:1380,talked:false},
  cotton:[[2100,700],[2200,760],[2330,690],[2150,900],[2290,930],[2380,820]].map(([x,y])=>({x,y,got:false})),key:{x:1080,y:1560,got:false},locker:{x:1540,y:1460,open:false},
  batteries:[[520,1000],[1700,1250],[2300,520]].map(([x,y])=>({x,y,got:false})),glasses:{x:1300,y:1640,got:false},banya:{t:0,done:false},
  race:{state:'idle',t:0,rx:P22_RACE.x0,won:false},father:false,done:{}};
 p22.glitch=null;p22.glitchIn=16;p22.ripples=[];p22.stepT=0;
 $('clock').textContent='??:?? · ???';
 p22After(()=>p22Say('space'),1500);
}
function p22QuestList(){
 const q=p22.quests;if(!q)return [];const cnt=a=>a.filter(x=>x.got).length;
 return [{k:'hats',t:'Собрать голубые шапки '+cnt(q.hats)+'/10',ok:cnt(q.hats)===10},{k:'thongs',t:'Надеть голубые стринги',ok:q.thongs.worn},
  {k:'skeleton',t:'Поговорить со скелетом в гавайке',ok:q.skeleton.talked},{k:'cotton',t:'Собрать хлопок '+cnt(q.cotton)+'/6',ok:cnt(q.cotton)===6},
  {k:'banya',t:q.banya.done?'Попариться в бане':'Попариться в бане '+Math.floor(q.banya.t)+'/'+P22_BANYA.need+' с',ok:q.banya.done},
  {k:'locker',t:q.key.got?'Открыть шкафчик №4':'Найти ключ от шкафчика №4',ok:q.locker.open},{k:'batteries',t:'Батарейки для фонарика '+cnt(q.batteries)+'/3',ok:cnt(q.batteries)===3},
  {k:'glasses',t:'Найти очки Джони',ok:q.glasses.got},{k:'race',t:'Обогнать Русю на дорожке',ok:q.race.won}];
}
function p22QuestsDone(){return p22QuestList().filter(x=>x.ok).length;}
function p22CheckQuests(){
 const q=p22.quests;for(const x of p22QuestList())if(x.ok&&!q.done[x.k]){q.done[x.k]=true;p22Memory(x.k);}
 if(q.father||p22QuestsDone()<p22QuestList().length)return;q.father=true;p22.step='father';p2Sound('p2_message.wav',.6);p22Say('fatherAppears',()=>p22Obj());
}
function p22SpaceGodAll(){
 const q=p22.quests;for(const a of [q.hats,q.cotton,q.batteries])a.forEach(x=>x.got=true);q.key.got=q.locker.open=q.thongs.worn=q.skeleton.talked=q.glasses.got=q.banya.done=q.race.won=true;
 for(const x of p22QuestList())q.done[x.k]=true;p22CheckQuests();
}
// ---------- glitches ----------
function p22Memory(key){const m=P22_MEMS[key];if(!m)return;p22.glitch={key,t:0,dur:1.6,seed:Math.random()*1000};p2Sound('p2_message.wav',.35);}
function p22GlitchUpdate(dt){
 if(p22.glitch){p22.glitch.t+=dt;if(p22.glitch.t>=p22.glitch.dur)p22.glitch=null;return;}
 if(dialogueOpen||p22.quests.race.state!=='idle')return;
 p22.glitchIn-=dt;if(p22.glitchIn>0)return;p22.glitchIn=13+Math.random()*11;
 const keys=Object.keys(P22_MEMS);p22.glitch={key:keys[Math.floor(Math.random()*keys.length)],t:0,dur:.7+Math.random()*.5,seed:Math.random()*1000};
}
let p22ScanPat=null;function p22Scan(){if(!p22ScanPat){const c=document.createElement('canvas');c.width=4;c.height=3;const q=c.getContext('2d');q.fillStyle='#000';q.fillRect(0,0,4,1);p22ScanPat=ctx.createPattern(c,'repeat');}return p22ScanPat;}
const p22Snap=document.createElement('canvas'),p22Mem=document.createElement('canvas');
function p22GlitchDraw(){
 const g=p22.glitch;if(!g)return;const m=P22_MEMS[g.key],p=g.t/g.dur,a=Math.sin(Math.PI*Math.min(1,p));
 for(const c of [p22Snap,p22Mem])if(c.width!==W){c.width=W;c.height=H;}
 if(!g.ready){g.ready=true;p22Snap.getContext('2d').drawImage(canvas,0,0);
 // the memory itself
 ctx.save();
 if(m.kind==='village'){const cx=camera.x,cy=camera.y,c=m.cam();camera.x=clamp(c.x,W/2,WORLD.w-W/2);camera.y=clamp(c.y,H/2,WORLD.h-H/2);try{drawWorld();}catch(e){}camera.x=cx;camera.y=cy;}
 else if(m.kind==='mahalla'){const keep=p21,nn=p2.night,vis=actors.nikita.visible,c=m.cam();p21={stage:'mem',scene:'yard',step:'',cam:c,npc:{},sfs:[],hidden:null,shake:0,weeds:[],plants:[],bus:null,fading:true,t:0,timers:[],chair:'table'};p2.night=.6;actors.nikita.visible=false;
  try{p21DrawYard();}catch(e){}p21=keep;p2.night=nn;actors.nikita.visible=vis;}
 else{ctx.fillStyle='#1d1420';ctx.fillRect(0,0,W,H);const im=m.img&&m.img();if(p2ImgOk(im)){const h=H*.8,w=h*im.naturalWidth/im.naturalHeight;ctx.drawImage(im,W/2-w/2,H*.1,w,h);}}
 ctx.restore();
 const mg=p22Mem.getContext('2d');mg.filter='sepia(.55) saturate(1.4) contrast(1.15)';mg.drawImage(canvas,0,0);mg.filter='none';
 ctx.drawImage(p22Snap,0,0);}
 // torn, shifted, faded copy of the memory over space
 let s=Math.floor(g.seed+elapsed*30);const r=()=>(s=(s*16807+7)%2147483647)/2147483647;
 ctx.save();
 for(let y=0;y<H;){const h=4+Math.floor(r()*34),off=(r()-.5)*(80*(1-a)+12);ctx.globalAlpha=a*(.45+.45*r());ctx.drawImage(p22Mem,0,y,W,h,off,y,W,h);y+=h;}
 ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a*.22;
 ctx.drawImage(p22Mem,6,0,W,H,0,0,W,H);ctx.fillStyle='rgba(255,0,80,.18)';ctx.fillRect(0,0,W,H);
 ctx.globalCompositeOperation='source-over';
 for(let i=0;i<6;i++){ctx.globalAlpha=a*.6*r();ctx.fillStyle=['#00f0ff','#ff2bd6','#ffffff'][i%3];ctx.fillRect(r()*W,r()*H,40+r()*260,2+r()*6);}
 ctx.globalAlpha=a*.3;ctx.fillStyle=p22Scan();ctx.fillRect(0,0,W,H);
 ctx.globalAlpha=a;ctx.font='900 22px "Trebuchet MS",Arial';ctx.textAlign='center';const jx=(r()-.5)*6;
 ctx.fillStyle='#ff2bd6';ctx.fillText(m.cap,W/2+jx-3,H-70);ctx.fillStyle='#00f0ff';ctx.fillText(m.cap,W/2+jx+3,H-70);ctx.fillStyle='#fff';ctx.fillText(m.cap,W/2+jx,H-70);
 ctx.restore();
}
// ---------- update / interact ----------
function p22SpaceUpdate(dt){
 const n=actors.nikita,q=p22.quests,feet=n.y+P21_FEET,bounds=(x,y)=>x<40||y<40||x>P22_S.w-40||y>P22_S.h-60,R=q.race;
 p22GlitchUpdate(dt);
 n.float=!p22OnGlass(n.x,feet);
 if(R.state==='count'){R.t-=dt;n.moving=false;if(R.t<=0){R.state='run';playSfx('confirm');}}
 else if(!n.float){p2Walk(n,dt,bounds);n.vx=0;n.vy=0;
  if(n.moving&&(p22.stepT-=dt)<=0){p22.stepT=.32;p22.ripples.push({x:n.x+(Math.random()-.5)*8,y:feet,t:0});}}
 else{const ix=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),iy=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);
  n.vx=(n.vx||0)+ix*420*dt;n.vy=(n.vy||0)+iy*420*dt;const k=Math.pow(.45,dt);n.vx*=k;n.vy*=k;const sp=Math.hypot(n.vx,n.vy);if(sp>170){n.vx*=170/sp;n.vy*=170/sp;}
  const nx=n.x+n.vx*dt,ny=n.y+n.vy*dt;if(!bounds(nx,ny)){n.x=nx;n.y=ny;}else{n.vx=0;n.vy=0;}
  if(ix||iy)n.dir=Math.abs(ix)>Math.abs(iy)?(ix>0?'right':'left'):(iy>0?'down':'up');n.moving=false;n.walkPhase=(n.walkPhase||0)+dt*2;}
 for(const r of p22.ripples)r.t+=dt;p22.ripples=p22.ripples.filter(r=>r.t<.9);
 p22.cam.x+=(clamp(n.x,W/2,P22_S.w-W/2)-p22.cam.x)*Math.min(1,dt*4);p22.cam.y+=(clamp(n.y,H/2,P22_S.h-H/2)-p22.cam.y)*Math.min(1,dt*4);
 const f={x:n.x,y:feet-20},near=(p,d=36)=>Math.hypot(f.x-p.x,f.y-p.y)<d;
 const grab=(list,label,total)=>{for(const h of list)if(!h.got&&near(h)){h.got=true;playSfx('pickup');showToast(label+': '+list.filter(h=>h.got).length+'/'+total,1.2);p22Obj();p22CheckQuests();}};
 grab(q.hats,'Голубая шапка',10);grab(q.cotton,'Хлопок',6);grab(q.batteries,'Батарейка',3);
 if(!q.key.got&&near(q.key)){q.key.got=true;playSfx('pickup');showToast('Ключ от шкафчика №4',1.6);p22Obj();}
 // banya: stand in the steam
 if(!q.banya.done&&!n.float&&Math.hypot(n.x-P22_BANYA.x,feet-P22_BANYA.y)<P22_BANYA.r){const was=Math.floor(q.banya.t);q.banya.t+=dt;if(Math.floor(q.banya.t)!==was)p22Obj();
  if(q.banya.t>=P22_BANYA.need){q.banya.done=true;playSfx('confirm');showToast('Напарился. Как у Джони на даче.',2.2);p22Obj();p22CheckQuests();}}
 // race with Rusya
 if(R.state==='run'){R.rx+=270*dt;
  if(n.x>=P22_RACE.x1){R.state='idle';R.won=true;showToast('Вы обогнали Русю!',2);p22Obj();p22CheckQuests();}
  else if(R.rx>=P22_RACE.x1){R.state='idle';R.rx=P22_RACE.x0;showToast('Руся первый. Ещё раз — E на старте. Бегите с Shift',2.6);}}
}
function p22SpaceInteract(){
 const n=actors.nikita,q=p22.quests,near=(p,r=80)=>Math.hypot(n.x-p.x,n.y+P21_FEET-20-p.y)<r;
 if(q.father&&near(P22_S.throne,140)){p22.step='wake';p22Say('father',()=>p2FadeTo(()=>p22Enter('end'),'НИКИТА ПРОСЫПАЕТСЯ',2));return;}
 if(!q.thongs.worn&&near(q.thongs)){q.thongs.worn=true;playSfx('confirm');showToast('Никита надел голубые стринги. Поверх штанов.',2.4);p22Obj();p22CheckQuests();return;}
 if(!q.glasses.got&&near(q.glasses)){q.glasses.got=true;playSfx('pickup');showToast('Очки Джони. Без них он как будто не он.',2.4);p22Obj();p22CheckQuests();return;}
 if(!q.skeleton.talked&&near(q.skeleton,110)){p22Say('skeleton',()=>{q.skeleton.talked=true;p22Obj();p22CheckQuests();});return;}
 if(!q.locker.open&&near(q.locker,90)){if(!q.key.got){showToast('Заперто. Нужен ключ от шкафчика №4',2);return;}q.locker.open=true;playSfx('confirm');showToast('Шкафчик №4 открыт. Внутри — сухое полотенце',2.4);p22Obj();p22CheckQuests();return;}
 if(!q.race.won&&q.race.state==='idle'&&near({x:P22_RACE.x0,y:P22_RACE.y+15},90)){
  n.x=P22_RACE.x0;n.y=P22_RACE.y;n.dir='right';q.race.rx=P22_RACE.x0;q.race.state='count';q.race.t=3;p22Say('race');return;}
}
// ---------- drawing ----------
const p22Hole=document.createElement('canvas');p22Hole.width=p22Hole.height=120;
const P22_DISK=(()=>{const a=[];let s=21;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<520;i++){const rad=19+Math.pow(r(),2)*26;a.push({rad,a0:r()*Math.PI*2,sz:r()<.2?2:1});}return a;})();
// a pixel black hole: accretion disk, the lensed arc over the top, the photon ring
function p22DrawBlackHole(X,Y,s){
 const g=p22Hole.getContext('2d'),C=60,tilt=-.22,t=elapsed;g.clearRect(0,0,120,120);
 const glow=g.createRadialGradient(C,C,10,C,C,60);glow.addColorStop(0,'rgba(255,170,80,.35)');glow.addColorStop(1,'rgba(255,120,40,0)');g.fillStyle=glow;g.fillRect(0,0,120,120);
 const col=r=>r<24?'#fff6d8':r<30?'#ffd27a':r<40?'#ff9a3c':'#d9482b';
 const disk=back=>{for(const d of P22_DISK){const ang=d.a0+t*(26/d.rad);const x=Math.cos(ang)*d.rad,y=Math.sin(ang)*d.rad*.2;if(back!==(y<0))continue;
  const rx=x*Math.cos(tilt)-y*Math.sin(tilt),ry=x*Math.sin(tilt)+y*Math.cos(tilt);g.globalAlpha=back?.75:1;g.fillStyle=col(d.rad);g.fillRect(Math.round(C+rx),Math.round(C+ry),d.sz,d.sz);}g.globalAlpha=1;};
 disk(true);
 // light bent over the top and under the bottom of the hole
 g.strokeStyle='rgba(255,200,110,.9)';g.lineWidth=2;g.beginPath();g.ellipse(C,C,24,21,tilt,Math.PI*1.08,Math.PI*1.92);g.stroke();
 g.strokeStyle='rgba(255,150,70,.55)';g.lineWidth=1;g.beginPath();g.ellipse(C,C,22,19,tilt,Math.PI*.15,Math.PI*.85);g.stroke();
 g.fillStyle='#000';g.beginPath();g.arc(C,C,16,0,Math.PI*2);g.fill();
 g.strokeStyle='rgba(255,240,210,.85)';g.lineWidth=1;g.beginPath();g.arc(C,C,17,0,Math.PI*2);g.stroke();
 disk(false);
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(p22Hole,Math.round(X-60*s),Math.round(Y-60*s),120*s,120*s);ctx.restore();
}
function p22GlassPath(){ctx.beginPath();for(const [x,y,w,h] of P22_GLASS)ctx.rect(x,y,w,h);}
function p22DrawGlass(){
 // the slab's thickness under every pane
 for(const [x,y,w,h] of P22_GLASS){const e=ctx.createLinearGradient(0,y+h,0,y+h+12);e.addColorStop(0,'rgba(150,225,255,.55)');e.addColorStop(1,'rgba(40,110,160,.15)');ctx.fillStyle=e;ctx.fillRect(x,y+h,w,12);}
 for(const [x,y,w,h] of P22_GLASS){
  const b=ctx.createLinearGradient(x,y,x+w*.5,y+h);b.addColorStop(0,'rgba(200,240,255,.20)');b.addColorStop(.55,'rgba(110,180,230,.08)');b.addColorStop(1,'rgba(170,225,255,.18)');ctx.fillStyle=b;ctx.fillRect(x,y,w,h);
  // seams between big panes
  ctx.lineWidth=2;for(let i=x+120;i<x+w-20;i+=120){ctx.strokeStyle='rgba(15,40,70,.45)';ctx.beginPath();ctx.moveTo(i,y);ctx.lineTo(i,y+h);ctx.stroke();ctx.strokeStyle='rgba(220,250,255,.22)';ctx.beginPath();ctx.moveTo(i+2,y);ctx.lineTo(i+2,y+h);ctx.stroke();}
  for(let j=y+120;j<y+h-20;j+=120){ctx.strokeStyle='rgba(15,40,70,.45)';ctx.beginPath();ctx.moveTo(x,j);ctx.lineTo(x+w,j);ctx.stroke();ctx.strokeStyle='rgba(220,250,255,.22)';ctx.beginPath();ctx.moveTo(x,j+2);ctx.lineTo(x+w,j+2);ctx.stroke();}
  // edges: bright where the light hits, darker on the far sides
  ctx.lineWidth=7;ctx.strokeStyle='rgba(190,240,255,.10)';ctx.strokeRect(x+4,y+4,w-8,h-8);
  ctx.lineWidth=2;ctx.strokeStyle='rgba(240,253,255,.9)';ctx.beginPath();ctx.moveTo(x,y+h);ctx.lineTo(x,y);ctx.lineTo(x+w,y);ctx.stroke();
  ctx.strokeStyle='rgba(90,170,220,.75)';ctx.beginPath();ctx.moveTo(x+w,y);ctx.lineTo(x+w,y+h);ctx.lineTo(x,y+h);ctx.stroke();
 }
 // moving highlights and small glints, only on the glass
 ctx.save();p22GlassPath();ctx.clip();
 for(const [off,wd,al] of [[0,90,.13],[260,36,.09]]){const k=((elapsed*110+off)%3400)-400;const gr=ctx.createLinearGradient(k,0,k+wd,0);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.5,'rgba(255,255,255,'+al+')');gr.addColorStop(1,'rgba(255,255,255,0)');
  ctx.fillStyle=gr;ctx.beginPath();ctx.moveTo(k,0);ctx.lineTo(k+wd,0);ctx.lineTo(k+wd-900,P22_S.h);ctx.lineTo(k-900,P22_S.h);ctx.closePath();ctx.fill();}
 for(let i=0;i<60;i++){const gx=(i*397)%P22_S.w,gy=(i*251)%P22_S.h,tw=Math.max(0,Math.sin(elapsed*1.7+i*1.3));if(tw<.6)continue;ctx.globalAlpha=(tw-.6)*2.2;ctx.fillStyle='#fff';ctx.fillRect(gx-3,gy,7,1);ctx.fillRect(gx,gy-3,1,7);}
 ctx.globalAlpha=1;ctx.restore();
}
// a mirrored, fading copy of a sprite under its feet, clipped to the glass
const p22ReflCv=document.createElement('canvas');
function p22Reflect(img,x,feetY,h,alpha=.5){
 img=p2Filtered(img,'saturate(.7) brightness(1.15)');if(!p2ImgOk(img))return;const w=Math.max(1,Math.round(h*img.naturalWidth/img.naturalHeight)),c=p22ReflCv,g=c.getContext('2d');c.width=w;c.height=Math.round(h);
 g.save();g.translate(0,c.height);g.scale(1,-1);g.drawImage(img,0,0,w,c.height);g.restore();
 g.globalCompositeOperation='destination-in';const gr=g.createLinearGradient(0,0,0,c.height);gr.addColorStop(0,'rgba(0,0,0,'+alpha+')');gr.addColorStop(.7,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,w,c.height);g.globalCompositeOperation='source-over';
 ctx.save();p22GlassPath();ctx.clip();ctx.drawImage(c,x-w/2,feetY+1,w,c.height*.85);ctx.filter='none';ctx.restore();
}
function p22DrawSpace(){
 const cam=p22.cam,q=p22.quests,n=actors.nikita;
 const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#05030f');g.addColorStop(1,'#120a2a');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 for(const [x,y,r,c] of [[.25,.3,340,'rgba(140,60,200,.22)'],[.8,.7,300,'rgba(40,160,200,.18)']]){const X=x*W-(cam.x-1300)*.05,Y=y*H-(cam.y-900)*.05,rg=ctx.createRadialGradient(X,Y,0,X,Y,r);rg.addColorStop(0,c);rg.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=rg;ctx.fillRect(0,0,W,H);}
 for(const s of P22_STARS){const x=((s.x-cam.x*s.z)%1600+1600)%1600-320,y=((s.y-cam.y*s.z)%1100+1100)%1100-250;if(x<0||y<0||x>W||y>H)continue;ctx.globalAlpha=.4+.6*Math.abs(Math.sin(elapsed*1.3+s.p));ctx.fillStyle='#fff';ctx.fillRect(x,y,s.s,s.s);}
 ctx.globalAlpha=1;
 p22DrawBlackHole(W*.78-(cam.x-1300)*.06,H*.3-(cam.y-900)*.06,3);
 {const X=W*.1-(cam.x-1300)*.1,Y=H*.82-(cam.y-900)*.1;ctx.fillStyle='#e07a5f';ctx.beginPath();ctx.arc(X,Y,26,0,Math.PI*2);ctx.fill();ctx.strokeStyle='rgba(255,220,180,.55)';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(X,Y,46,8,-.3,0,Math.PI*2);ctx.stroke();}
 ctx.save();ctx.translate(Math.round(W/2-cam.x),Math.round(H/2-cam.y));
 p22DrawGlass();
 // reflections: Nikita standing on the glass, the father's throne
 const view=p22View(n.dir);if(!n.float&&n.visible)p22Reflect(imgs['nikita_'+view]||imgs.nikita_front,n.x,n.y+38,78,.55);
 if(q.father){ctx.save();p22GlassPath();ctx.clip();const T=P22_S.throne,rg=ctx.createRadialGradient(T.x,T.y+110,4,T.x,T.y+110,120);rg.addColorStop(0,'rgba(255,210,90,.45)');rg.addColorStop(1,'rgba(255,190,60,0)');ctx.fillStyle=rg;ctx.fillRect(T.x-130,T.y+60,260,200);ctx.restore();}
 for(const r of p22.ripples){ctx.strokeStyle='rgba(210,248,255,'+(.5*(1-r.t/.9))+')';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(r.x,r.y,6+r.t*30,2+r.t*9,0,0,Math.PI*2);ctx.stroke();}
 const L=[],at=(y,f)=>L.push({y,draw:f}),bob=k=>Math.sin(elapsed*2+k)*4;
 for(const h of q.hats)if(!h.got)at(h.y,()=>drawHat(h.x,h.y+bob(h.x)));
 for(const c of q.cotton)if(!c.got)at(c.y,()=>{const y=c.y+bob(c.x);ctx.fillStyle='#6b4b2e';ctx.fillRect(c.x-2,y,4,14);ctx.fillStyle='#fbfbf2';for(const [dx,dy] of [[-7,-2],[7,-2],[0,-9],[0,2]]){ctx.beginPath();ctx.arc(c.x+dx,y+dy,7,0,Math.PI*2);ctx.fill();}});
 for(const b of q.batteries)if(!b.got)at(b.y,()=>{const y=b.y+bob(b.x);ctx.fillStyle='#1b1b1b';ctx.fillRect(b.x-6,y-12,12,24);ctx.fillStyle='#57cc99';ctx.fillRect(b.x-6,y-12,12,10);ctx.fillStyle='#c0c0c0';ctx.fillRect(b.x-3,y-15,6,3);});
 if(!q.glasses.got)at(q.glasses.y,()=>{const x=q.glasses.x,y=q.glasses.y+bob(5);ctx.fillStyle='#111';ctx.fillRect(x-18,y-5,14,9);ctx.fillRect(x+4,y-5,14,9);ctx.fillRect(x-4,y-4,8,2);ctx.fillStyle='rgba(120,200,255,.5)';ctx.fillRect(x-16,y-4,4,2);ctx.fillRect(x+6,y-4,4,2);});
 if(!q.thongs.worn)at(q.thongs.y,()=>{const x=q.thongs.x,y=q.thongs.y+bob(1);ctx.fillStyle='#4cc9f0';ctx.strokeStyle='#14537a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-16,y-8);ctx.lineTo(x+16,y-8);ctx.lineTo(x,y+10);ctx.closePath();ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(x-16,y-8);ctx.lineTo(x-24,y-14);ctx.moveTo(x+16,y-8);ctx.lineTo(x+24,y-14);ctx.stroke();});
 if(!q.key.got)at(q.key.y,()=>{const x=q.key.x,y=q.key.y+bob(2);ctx.strokeStyle='#f3c623';ctx.lineWidth=4;ctx.beginPath();ctx.arc(x-8,y,6,0,Math.PI*2);ctx.moveTo(x-2,y);ctx.lineTo(x+14,y);ctx.moveTo(x+10,y);ctx.lineTo(x+10,y+6);ctx.stroke();});
 at(q.locker.y+30,()=>{const x=q.locker.x,y=q.locker.y;ctx.fillStyle='#7d8597';ctx.fillRect(x-24,y-50,48,80);ctx.strokeStyle='#33415c';ctx.lineWidth=3;ctx.strokeRect(x-24,y-50,48,80);
  if(q.locker.open){ctx.fillStyle='#1b2030';ctx.fillRect(x-20,y-46,40,72);ctx.fillStyle='#f1faee';ctx.fillRect(x-14,y-20,28,10);}else{ctx.fillStyle='#33415c';for(let i=0;i<3;i++)ctx.fillRect(x-14,y-40+i*6,28,2);}
  ctx.fillStyle='#fff';ctx.font='900 14px "Trebuchet MS",Arial';ctx.textAlign='center';ctx.fillText('4',x,y+20);});
 // banya: a bench and the steam
 at(P22_BANYA.y-20,()=>{const B=P22_BANYA;ctx.fillStyle='#8a5a32';ctx.fillRect(B.x-50,B.y-46,100,12);ctx.fillStyle='#5e3c22';ctx.fillRect(B.x-44,B.y-34,8,18);ctx.fillRect(B.x+36,B.y-34,8,18);
  if(!q.banya.done)for(let i=0;i<9;i++){const k=(elapsed*.35+i/9)%1;ctx.globalAlpha=.35*(1-k);ctx.fillStyle='#f4f4f4';ctx.beginPath();ctx.arc(B.x-50+(i*37)%100+Math.sin(elapsed+i)*6,B.y-k*120,14+k*16,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;});
 // race lane: start and finish lines, Rusya's ghost
 for(const X of [P22_RACE.x0,P22_RACE.x1])at(800,()=>{for(let j=0;j<9;j++)for(let i=0;i<2;i++){ctx.fillStyle=(i+j)%2?'rgba(255,255,255,.75)':'rgba(20,20,30,.6)';ctx.fillRect(X-6+i*6,802+j*10,6,10);}});
 const R=q.race;if(!R.won&&R.state!=='idle'||!R.won&&p21Near(n,{x:P22_RACE.x0,y:P22_RACE.y},260))at(P22_RACE.ry+P21_FEET,()=>{ctx.save();ctx.globalAlpha=.6;drawActor('rusya',{x:R.rx,y:P22_RACE.ry,dir:'right',moving:R.state==='run',walkPhase:elapsed*9,visible:true,name:'РУСЯ'});ctx.restore();});
 at(q.skeleton.y+30,()=>{const x=q.skeleton.x,y=q.skeleton.y+bob(3),im=typeof chapter2Imgs!=='undefined'&&chapter2Imgs.skeleton_hawaiian;ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(elapsed*.7)*.25);
  if(p2ImgOk(im)){const h=84,w=h*im.naturalWidth/im.naturalHeight;ctx.drawImage(im,-w/2,-h/2,w,h);}else{ctx.fillStyle='#f1f1e6';ctx.beginPath();ctx.arc(0,-24,14,0,Math.PI*2);ctx.fill();ctx.fillRect(-12,-8,24,40);}
  ctx.restore();drawName(x,y-50,'СКЕЛЕТ');});
 if(q.father)at(P22_S.throne.y+60,p22DrawThrone);
 at(n.y+P21_FEET,()=>{if(!n.float){drawActor('nikita',n);return;}ctx.save();ctx.translate(n.x,n.y);ctx.rotate(Math.sin(elapsed*1.2)*.18);ctx.translate(-n.x,-n.y+Math.sin(elapsed*2)*5);drawActor('nikita',n);ctx.restore();});
 L.sort((a,b)=>a.y-b.y);for(const l of L)l.draw();
 if(!dialogueOpen){const f={x:n.x,y:n.y+P21_FEET-20},near=(p,r)=>Math.hypot(f.x-p.x,f.y-p.y)<r;
  if(!q.thongs.worn&&near(q.thongs,140))p21Marker(q.thongs.x,q.thongs.y-24,'НАДЕТЬ · E');
  if(!q.glasses.got&&near(q.glasses,140))p21Marker(q.glasses.x,q.glasses.y-20,'ВЗЯТЬ · E');
  if(!q.skeleton.talked&&near(q.skeleton,170))p21Marker(q.skeleton.x,q.skeleton.y-66,'ПОГОВОРИТЬ · E');
  if(!q.locker.open&&near(q.locker,150))p21Marker(q.locker.x,q.locker.y-62,q.key.got?'ОТКРЫТЬ · E':'ЗАПЕРТО');
  if(!q.banya.done&&near({x:P22_BANYA.x,y:P22_BANYA.y},200))p21Marker(P22_BANYA.x,P22_BANYA.y-70,'БАНЯ · стойте в пару');
  if(!R.won&&R.state==='idle'&&near({x:P22_RACE.x0,y:P22_RACE.y+15},170))p21Marker(P22_RACE.x0,P22_RACE.y-50,'ЗАБЕГ С РУСЕЙ · E');
  if(q.father&&near(P22_S.throne,200))p21Marker(P22_S.throne.x,P22_S.throne.y-110,'ПОДОЙТИ · E');}
 ctx.restore();
 if(R.state==='count'){ctx.save();ctx.font='900 60px "Trebuchet MS",Arial';ctx.textAlign='center';ctx.fillStyle='#fff';ctx.fillText(String(Math.ceil(R.t)),W/2,H/2-60);ctx.restore();}
 if(!q.banya.done&&q.banya.t>0)uiBar(W/2-90,H-60,'БАНЯ',q.banya.t/P22_BANYA.need*100,'#ff9f6b',180);
 const list=p22QuestList();const QY=74;uiPanel(14,QY,300,30+list.length*20);ctx.font='900 12px "Trebuchet MS",Arial';ctx.textAlign='left';ctx.fillStyle='#3a2a1f';ctx.fillText('СТАРЫЕ ЗАДАНИЯ',28,QY+20);
 list.forEach((x,i)=>{ctx.fillStyle=x.ok?'#2f7d32':'#3a2a1f';ctx.font=(x.ok?'700':'900')+' 12px "Trebuchet MS",Arial';ctx.fillText((x.ok?'✓ ':'• ')+x.t,28,QY+40+i*20);});
 p22GlitchDraw();
}
// The throne: a pixel sprite built once (64×84, drawn ×2.4). A file assets/part2/space/throne.png replaces it.
const P22_THRONE_FILE=(()=>{const im=new Image();im.src='assets/part2/space/'+'throne.png'; /* optional file */return im;})();
const P22_THRONE=(()=>{
 const c=document.createElement('canvas');c.width=64;c.height=84;const g=c.getContext('2d');
 const R=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h);},O='#3a2600';
 const gold=(x,y,w,h)=>{R(x-1,y-1,w+2,h+2,O);R(x,y,w,h,'#e6b437');R(x,y,Math.max(1,Math.floor(w*.35)),h,'#ffe08a');R(x+w-Math.max(1,Math.floor(w*.25)),y,Math.max(1,Math.floor(w*.25)),h,'#b8860b');R(x,y,w,1,'#fff2b8');R(x,y+h-1,w,1,'#8a6410');};
 // dais: two marble steps with gold edges
 R(3,73,58,11,O);R(4,74,56,9,'#e9e4f2');R(4,74,56,2,'#ffffff');R(4,81,56,2,'#a59fb8');R(4,74,56,1,'#d4a017');
 R(9,65,46,9,O);R(10,66,44,7,'#f1edf7');R(10,66,44,2,'#ffffff');R(10,71,44,2,'#b3adc6');R(10,66,44,1,'#d4a017');
 // legs and base
 gold(13,52,6,13);gold(45,52,6,13);gold(12,50,40,5);
 // backrest frame, red velvet with buttons
 gold(15,10,34,42);R(19,14,26,34,'#7a1022');R(20,15,24,32,'#a3203a');R(20,15,6,32,'#c8344f');
 for(let y=19;y<46;y+=8)for(let x=24;x<44;x+=8){R(x,y,2,2,'#5c0a18');R(x,y,1,1,'#e0607a');}
 // crest: arch, side finials, a crown with a red gem
 gold(13,6,6,6);gold(45,6,6,6);R(15,3,2,3,O);R(47,3,2,3,O);R(15,4,2,2,'#ffe08a');R(47,4,2,2,'#ffe08a');
 gold(22,4,20,7);R(23,0,3,4,O);R(30,0,4,4,O);R(38,0,3,4,O);R(24,1,1,3,'#ffd23f');R(31,1,2,3,'#ffd23f');R(39,1,1,3,'#ffd23f');
 R(29,5,6,5,O);R(30,6,4,3,'#e63946');R(30,6,2,1,'#ff9aa5');
 // seat cushion and armrests with scrolls
 R(16,45,32,8,O);R(17,46,30,6,'#a3203a');R(17,46,30,2,'#d8455f');R(17,51,30,1,'#6d0f20');
 gold(7,38,8,16);gold(49,38,8,16);R(6,36,10,5,O);R(7,37,8,3,'#ffe08a');R(48,36,10,5,O);R(49,37,8,3,'#e6b437');
 R(9,47,3,3,'#e63946');R(51,47,3,3,'#3a86ff');
 return c;})();
function p22DrawThrone(){
 const {x,y}=P22_S.throne,p=.75+.25*Math.sin(elapsed*2.2),file=p2ImgOk(P22_THRONE_FILE),src=file?P22_THRONE_FILE:P22_THRONE;
 ctx.save();ctx.globalCompositeOperation='lighter';const rg=ctx.createRadialGradient(x,y-40,10,x,y-40,260*p);rg.addColorStop(0,'rgba(255,215,90,.8)');rg.addColorStop(.4,'rgba(255,190,40,.3)');rg.addColorStop(1,'rgba(255,170,0,0)');ctx.fillStyle=rg;ctx.fillRect(x-300,y-340,600,600);ctx.restore();
 const s=file?202/src.naturalHeight:2.4,w=(file?src.naturalWidth:64)*s,h=(file?src.naturalHeight:84)*s,top=y+64-h;
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(src,Math.round(x-w/2),Math.round(top),w,h);ctx.restore();
 if(typeof C5B_FATHER!=='undefined')c6DrawSitting(C5B_FATHER.front,x,top+52*s,88);
 // light rays and the golden glow over the father
 ctx.save();ctx.globalCompositeOperation='lighter';
 for(let i=0;i<10;i++){const a=i/10*Math.PI*2+elapsed*.25;ctx.globalAlpha=.07+.05*Math.sin(elapsed*2+i);ctx.fillStyle='#ffd23f';ctx.beginPath();ctx.moveTo(x,y-60);ctx.lineTo(x+Math.cos(a-.06)*230,y-60+Math.sin(a-.06)*230);ctx.lineTo(x+Math.cos(a+.06)*230,y-60+Math.sin(a+.06)*230);ctx.closePath();ctx.fill();}
 ctx.globalAlpha=.22+.12*Math.sin(elapsed*3);ctx.fillStyle='#ffd23f';ctx.beginPath();ctx.ellipse(x,y-40,48,66,0,0,Math.PI*2);ctx.fill();ctx.restore();
 drawName(x,top-8,'ПАПА');
}
