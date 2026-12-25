// Chapter 5 — bad ending route (prefix c5b). Plot and dialogue by the author; the lines are in
// chapters/chapter5/dialogues.js (keys start with "bad").
// Scenes: yardIntro → street (Chapter 1 village, play as Nikita) → bus → city (Chapter 2, fog and wind)
// → stairwell (Nikita meets his real father) → basement → deep (the hooded man is the father; he locks
// Nikita in and gives him dark powers) → dinner at the dacha (window smashed, Rusya taken) → defense
// (barricade the door and windows until Joni recovers) → ko (Joni knocks Nikita out) → battle with the
// father (rainbow / blue attacks, talk between phases) → end (a closed door, a sound and a song).
let c5b=null;

// ---------- characters ----------
// Nikita with black eyes and red horns: assets/characters/nikita_demon_*.png (made from his normal sprites).
const C5B_DEMON={};for(const d of ['front','back','left','right']){const im=new Image();im.src='assets/characters/nikita_demon_'+d+'.png';C5B_DEMON[d]=im;}
// Nikita's real father. Optional sprites assets/characters/father_{front,back,left,right,portrait}.png;
// until they exist he is drawn with the "villager_b" townsfolk look.
const C5B_FATHER={};for(const d of ['front','back','left','right','portrait']){const im=new Image();im.onerror=()=>{im.failed=true;};im.src='assets/characters/father_'+d+'.png';C5B_FATHER[d]=im;}
function c5bImgOk(im){return im&&im.complete&&im.naturalWidth&&!im.failed;}
function c5bFatherPortrait(){return c5bImgOk(C5B_FATHER.portrait)?C5B_FATHER.portrait:c5bImgOk(C5B_FATHER.front)?C5B_FATHER.front:(typeof townsfolkImgs!=='undefined'?townsfolkImgs.villager_b_front:imgs.sergey_portrait);}
function c5bDrawFather(x,y,dir='down',o={}){
 const key=dir==='up'?'back':dir==='down'?'front':dir,im=C5B_FATHER[key];
 if(c5bImgOk(im)){const h=88,w=h*im.naturalWidth/im.naturalHeight;ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(x+2,y+37,16,5,0,0,Math.PI*2);ctx.fill();
  if(o.moving)drawStride(im,key,o.phase||0,x-w/2,y-h/2-4,w,h);else ctx.drawImage(im,x-w/2,y-h/2-4,w,h);if(o.name)drawName(x,y-46,o.name);return;}
 drawTownsperson('villager_b',x,y-6,{dir,moving:o.moving,phase:o.phase,name:o.name,h:80,seed:3});
}
function c5bDrawNikita(a,demon){
 if(!demon){drawActor('nikita',a);return;}
 // dark-red glow under the possessed Nikita, then his sprite with the demon images swapped in
 ctx.save();const g=ctx.createRadialGradient(a.x,a.y+20,4,a.x,a.y+20,46);g.addColorStop(0,'rgba(200,20,40,.45)');g.addColorStop(1,'rgba(60,0,10,0)');ctx.fillStyle=g;ctx.fillRect(a.x-50,a.y-30,100,100);ctx.restore();
 const keep={};for(const d in C5B_DEMON){keep[d]=imgs['nikita_'+d];if(c5bImgOk(C5B_DEMON[d]))imgs['nikita_'+d]=C5B_DEMON[d];}
 try{drawActor('nikita',a);}finally{for(const d in keep)imgs['nikita_'+d]=keep[d];}
}
function c5bRusyaGone(){return c5Route==='bad'&&c5b&&c5b.rusyaTaken;}

// ---------- helpers ----------
function c5bDist(a,b){return Math.hypot(a.x-b.x,a.y-b.y);}
function c5bWalk(a,dt,speed,blocked){
 speed*=p1RunMul();
 let dx=0,dy=0;if(keys.w||keys.arrowup)dy--;if(keys.s||keys.arrowdown)dy++;if(keys.a||keys.arrowleft)dx--;if(keys.d||keys.arrowright)dx++;
 a.moving=false;if(!dx&&!dy)return;const n=Math.hypot(dx,dy),mx=dx/n*speed*dt,my=dy/n*speed*dt;
 if(!blocked(a.x+mx,a.y))a.x+=mx;if(!blocked(a.x,a.y+my))a.y+=my;
 a.moving=true;a.walkPhase=(a.walkPhase||0)+dt*9;a.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');
}
// Scripted walk toward a point; returns true on arrival.
function c5bStep(a,tx,ty,dt,speed=110){const dx=tx-a.x,dy=ty-a.y,d=Math.hypot(dx,dy);if(d<4){a.moving=false;return true;}
 const s=Math.min(d,speed*dt);a.x+=dx/d*s;a.y+=dy/d*s;a.moving=true;a.walkPhase=(a.walkPhase||0)+dt*9;a.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');return false;}
function c5bFollowCam(cam,a,w,h,dt){cam.x+=(clamp(a.x,W/2,Math.max(W/2,w-W/2))-cam.x)*Math.min(1,dt*5);cam.y+=(clamp(a.y,H/2,Math.max(H/2,h-H/2))-cam.y)*Math.min(1,dt*5);}
function c5bSpace(){const down=!!keys[' '];const hit=down&&!c5b.spaceWas;c5b.spaceWas=down;return hit;}
function c5bScene(s){c5b.scene=s;c5b.t=0;clearKeys();if(['street','bus','city','stairwell','basement','deep'].includes(s))actors.sergey.visible=false;} // Nikita's part: Sergey is not there
const C5B_NIKITA=()=>actors.nikita;

// ---------- start ----------
function c5bStart(){
 c5b={scene:'yardIntro',t:0,flags:{},father:null,fig:null,rusyaTaken:false,demon:false,spaceWas:false,shake:0};
 $('chapter-label').textContent='ГЛАВА 5 · ПЛОХАЯ КОНЦОВКА';$('clock').textContent='14:00 · ДАЧА';
 c3Ended=false;c3Morning=true;c3HasSlept=false;c3NikitaIn=false;c3Knock=false;c3TeaSitting=false;c3SwimFree=false;c3Walkers=[];c3FadePhase=0;c3FadeCallback=null;c3ExtraReset();
 c5Scene='yard';c3Scene='dacha';
 const p=actors.sergey;p.x=1425;p.y=2640;p.dir='up';p.visible=true;
 actors.abdu.visible=true;actors.abdu.x=1320;actors.abdu.y=2600;C3_JONI.visible=true;C3_JONI.x=1560;C3_JONI.y=2590;
 actors.nikita.visible=false;C5_RUSYA.visible=true;C5_RUSYA.x=1510;C5_RUSYA.y=2700;c3Camera={x:1425,y:2600};
 c5Obj('Друзья приехали на дачу');showToast('Глава 5 · Плохая концовка',3);
 setTimeout(()=>{if(chapter5Active&&c5Route==='bad'&&c5b.scene==='yardIntro'&&!dialogueOpen)c5Say('badArrive',()=>c3Transition(()=>c5bGoStreet(),'Тем временем... Никита'));},400);
}
function c5bGoStreet(){
 c5bScene('street');stage='chapter5';
 actors.sergey.visible=false;actors.abdu.visible=false;C5_RUSYA.visible=false;C3_JONI.visible=false;
 const n=C5B_NIKITA();n.visible=true;n.x=1480;n.y=770;n.dir='left';n.moving=false;camera.x=n.x;camera.y=n.y;
 $('chapter-label').textContent='ГЛАВА 5 · НИКИТА';$('clock').textContent='15:20 · КИШЛАК';c5Obj('Идите к автобусной остановке');
}
function c5bGoCity(){
 c5bScene('city');c2Scene='neighborhood';c2Phase='arrival';actors.abdu.visible=false;actors.sergey.visible=false;
 const n=C5B_NIKITA();n.visible=true;n.x=1000;n.y=960;n.dir='right';c5Cam={x:n.x,y:n.y};
 $('clock').textContent='18:10 · ГОРОД · ТУМАН';c5Obj('Дойдите до своего подъезда · E у двери');
}

// ---------- update ----------
function c5bUpdate(dt){
 const S=c5b.scene,n=C5B_NIKITA();c5b.t+=dt;if(c5b.shake>0)c5b.shake=Math.max(0,c5b.shake-dt);
 if(S==='street'){
  c5bWalk(n,dt,165,(x,y)=>x<30||y<40||x>WORLD.w-30||y>WORLD.h-30||collision(x,y,'nikita'));
  camera.x+=(clamp(n.x,W/2,WORLD.w-W/2)-camera.x)*Math.min(1,dt*5);camera.y+=(clamp(n.y,H/2,WORLD.h-H/2)-camera.y)*Math.min(1,dt*5);
  if(!c5b.flags.t1&&n.x<1150){c5b.flags.t1=true;c5Say('badThink1');}
  else if(!c5b.flags.t2&&n.x<650){c5b.flags.t2=true;c5Say('badThink2');}
  return;
 }
 if(S==='bus'){if(!c5b.flags.bus&&c5b.t>.8){c5b.flags.bus=true;c5Say('badBus',()=>c3Transition(()=>c5bGoCity(),'Город'));}return;}
 if(S==='city'){
  c2Scene='neighborhood';const bl=(x,y)=>{c2Scene='neighborhood';return x<40||y<40||x>C2_WORLD.w-40||y>C2_WORLD.h-40||c2Collides(x,y);};
  c5bWalk(n,dt,150,bl);
  // the wind keeps pushing Nikita to the left in gusts
  const wind=(26+Math.max(0,Math.sin(elapsed*.8))*46)*dt;if(!bl(n.x-wind,n.y))n.x-=wind;
  c5bFollowCam(c5Cam,n,C2_WORLD.w,C2_WORLD.h,dt);c2Camera.x=c5Cam.x;c2Camera.y=c5Cam.y;
  if(!c5b.flags.city&&c5b.t>1.2){c5b.flags.city=true;c5Say('badCity');}
  return;
 }
 if(S==='stairwell'){
  c5Scene='stairwell';const f=c5b.father;
  if(!f.gone){
   if(f.leaving){if(c5bStep(f,60,330,dt,95)){f.gone=true;c5b.t=0;}}
   else if(!c5b.flags.met&&c5bDist(n,f)<170){c5b.flags.met=true;n.moving=false;f.dir='left';c5Say('badFather',()=>{f.leaving=true;c5b.flags.known=true;});return;}
  }else if(!c5b.flags.bang&&c5b.t>1.6){c5b.flags.bang=true;c5Sfx('bang');c5b.shake=.6;showToast('Из подвала доносится грохот.',2.6);c5Obj('Спуститесь в подвал · E у двери подвала');}
  c5bWalk(n,dt,150,(x,y)=>{c5Scene='stairwell';return c5Blocked(x,y);});
  return;
 }
 if(S==='basement'){c5Scene='basement';c5bWalk(n,dt,150,(x,y)=>{c5Scene='basement';return c5Blocked(x,y);});c5bFollowCam(c5Cam,n,1480,720,dt);return;}
 if(S==='deep'){
  c5Scene='deep';const f=c5b.fig;if(f.flash>0)f.flash=Math.max(0,f.flash-dt);
  if(f.phase!=='wait')c5bFollowCam(c5Cam,{x:f.visible?(n.x+f.x)/2:n.x,y:n.y},C5_DEEP.w,C5_DEEP.h,dt); // keep both in the frame during the cutscene
  if(f.phase==='wait'){
   c5bWalk(n,dt,140,(x,y)=>{c5Scene='deep';return c5Blocked(x,y);});c5bFollowCam(c5Cam,n,C5_DEEP.w,C5_DEEP.h,dt);
   if(n.x>1205){f.phase='talk';n.moving=false;n.dir='right';c5Say('badReveal1',()=>{f.unhooded=true;f.flashAt=elapsed;c5Say('badReveal2',()=>{f.phase='leave';});});}
   return;
  }
  if(f.phase==='leave'){const pts=[[1300,440],[1156,435],[1040,435]];const tgt=pts[f.wp||0];if(c5bStep(f,tgt[0],tgt[1],dt,130)){f.wp=(f.wp||0)+1;if(f.wp>=pts.length){f.phase='locked';f.visible=false;c5b.doorClosed=true;c5Sfx('bang');c5b.shake=.8;c5b.t=0;}}n.dir=f.x<n.x?'left':'right';return;}
  if(f.phase==='locked'){if(c5b.t>1.2){f.phase='transform';c5b.t=0;c5Sfx('creak');}return;}
  if(f.phase==='transform'){if(c5b.t>3.2&&!c5b.flags.tf){c5b.flags.tf=true;c5b.demon=true;c5Say('badTransform',()=>c3Transition(()=>c5bGoDinner(),'Дача. Вечер'));}return;}
  return;
 }
 if(S==='dinner'){
  const sm=c5b.smash;if(!sm)return;sm.t+=dt;for(const s of sm.shards){s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=420*dt;}
  if(sm.t>2.1&&!c5b.rusyaTaken){c5b.rusyaTaken=true;c5b.shake=.5;c5Sfx('creak');}
  if(sm.t>3&&!c5b.flags.taken){c5b.flags.taken=true;c5Say('badTaken',()=>c5bStartDefense());}
  return;
 }
 if(S==='defense'){c5bUpdateDefense(dt);return;}
 if(S==='ko'){c5bUpdateKO(dt);return;}
 if(S==='battle'){c5bUpdateBattle(dt);return;}
 if(S==='end'){c5bUpdateEnd(dt);return;}
}

// ---------- interaction ----------
function c5bInteract(){
 if(!c5b)return;const S=c5b.scene,n=C5B_NIKITA();
 if(S==='street'&&c5bDist(n,busStop)<140){c5Say('badBusStop',()=>c3Transition(()=>{c5bScene('bus');$('clock').textContent='16:40 · АВТОБУС';c5Obj('Никита едет в город');},'Автобус'));return;}
 if(S==='city'&&c5bDist(n,c2HomeDoor)<110){c3Transition(()=>{c5bScene('stairwell');c5Scene='stairwell';c2Scene='stairwell';n.x=170;n.y=320;n.dir='right';c5Cam={x:W/2,y:H/2};
   c5b.father={x:560,y:360,dir:'left',moving:false,walkPhase:0,gone:false,leaving:false};c5Obj('В подъезде кто-то стоит');},'Подъезд');return;}
 if(S==='stairwell'&&c5b.flags.bang&&c5bDist(n,c2BasementDoor)<120){c5PlayDoor();c3Transition(()=>{c5bScene('basement');c5Scene='basement';c2Scene='basement';n.x=155;n.y=360;n.dir='right';c5Cam={x:W/2,y:360};c5Obj('Подвал. Железная дверь открыта...');},'Подвал');return;}
 if(S==='basement'){
  if(c5bDist(n,c2MetalDoor)<85){c5PlayDoor();c3Transition(()=>{c5bScene('deep');c5Scene='deep';n.x=90;n.y=420;n.dir='right';c5Cam={x:W/2,y:H/2};c5b.doorClosed=false;
    c5b.fig={x:1480,y:470,dir:'left',moving:false,walkPhase:0,visible:true,phase:'wait',unhooded:false,flash:0};c5Obj('Идите на звук');},'За железной дверью');return;}
  if(c5bDist(n,c2Skeleton)<120){c5Say('badSkeleton');return;}
 }
 if(S==='defense'){c5bDefenseHammer();return;}
 if(S==='battle'){const B=c5b.bat;if(B&&B.talk&&!B.talking){B.talking=true;const ph=B.phase;c5Say(['badTalk1','badTalk2','badTalk3'][ph],()=>{B.talking=false;if(ph<2){B.phase++;B.t=0;B.talk=false;B.stars=[];B.orbs=[];B.beams=[];B.bolts=[];c5Obj('Продержитесь · фаза '+(B.phase+1)+'/3');}else c5bGoEnd();});}return;}
}

// ---------- dinner at the dacha ----------
function c5bGoDinner(){
 c5bScene('dinner');c5b.demon=true;c5Scene='interior';c3Scene='interior';c3Morning=false;c3TeaSitting=true;c3Walkers=[];
 actors.nikita.visible=false;actors.sergey.visible=true;actors.abdu.visible=true;C3_JONI.visible=true;C5_RUSYA.visible=true;
 $('chapter-label').textContent='ГЛАВА 5 · ДАЧА';$('clock').textContent='21:30 · ДАЧА';c5Obj('Ужин на даче');
 setTimeout(()=>{if(c5b&&c5b.scene==='dinner'&&!dialogueOpen)c5Say('badDinner',()=>{c5b.smash={t:0,shards:Array.from({length:26},(_,i)=>({x:748+(Math.random()-.5)*80,y:110,vx:(Math.random()-.5)*260,vy:-60+Math.random()*120}))};c5b.shake=1;c5Sfx('bang');});},500);
}

// ---------- defense: barricade the door and the windows until Joni recovers ----------
// Openings: where Nikita attacks (x,y) and where Sergey stands to hammer planks (ix,iy).
function c5bOpenings(){return [
 {id:'door',name:'ДВЕРЬ',x:198,y:520,ix:198,iy:462,planks:2},
 {id:'top',name:'ОКНО',x:748,y:70,ix:748,iy:132,planks:0},
 {id:'left',name:'ОКНО',x:50,y:330,ix:96,iy:330,planks:1},
 {id:'right',name:'ОКНО',x:910,y:330,ix:868,iy:330,planks:1}
];}
function c5bStartDefense(){
 c5bScene('defense');c3TeaSitting=false;const p=actors.sergey;p.x=410;p.y=440;p.dir='up';p.visible=true;
 actors.abdu.x=400;actors.abdu.y=385;actors.abdu.dir='down';C3_JONI.x=600;C3_JONI.y=300;C3_JONI.dir='down';
 c5b.def={t:0,ready:0,goal:50,open:c5bOpenings(),nik:{state:'away',t:3.2,target:null,hitT:0,last:null},hammerCd:0,shoveCd:0,flash:0,breach:null};
 c5Obj('Заколачивайте окна и дверь (E), отгоняйте Никиту (ПРОБЕЛ), пока Джони не придёт в себя');
}
function c5bNearOpening(p,r=78){const D=c5b.def;let best=null,bd=r;for(const o of D.open){const d=Math.hypot(p.x-o.ix,p.y-o.iy);if(d<bd){bd=d;best=o;}}return best;}
function c5bDefenseHammer(){const D=c5b.def;if(!D||D.breach||D.hammerCd>0)return;const o=c5bNearOpening(actors.sergey);if(!o)return;
 if(o.planks>=3){showToast('Здесь уже заколочено.',1.2);return;}o.planks++;o.crack=0;D.hammerCd=.45;playSfx('pickup');}
function c5bUpdateDefense(dt){
 const D=c5b.def,p=actors.sergey,N=D.nik;D.t+=dt;
 if(D.breach){D.breach.t+=dt;if(D.breach.t>1.4&&!D.breach.done){D.breach.done=true;c3Transition(()=>{c5bStartDefense();},'Никита прорвался раньше времени. Ещё раз');}return;}
 D.ready=Math.min(D.goal,D.ready+dt);D.hammerCd=Math.max(0,D.hammerCd-dt);D.shoveCd=Math.max(0,D.shoveCd-dt);D.flash=Math.max(0,D.flash-dt);
 c5bWalk(p,dt,175,(x,y)=>c3InteriorBlocked(x,y+30));
 const space=c5bSpace();
 if(space&&D.shoveCd<=0){const o=c5bNearOpening(p,96);D.shoveCd=2.5;D.flash=.35;playSfx('confirm');
  if(o&&N.state==='attack'&&N.target===o){N.state='stun';N.t=2.6;o.crack=0;showToast('Сергей отбросил Никиту!',1.2);}}
 // Nikita: waits outside, picks the weakest opening, tears planks off, then breaks in
 const hard=Math.min(1,D.t/D.goal),hitEvery=1.55-.55*hard;
 if(N.state==='away'||N.state==='stun'){N.t-=dt;if(N.t<=0){const opts=D.open.filter(o=>o!==N.last);opts.sort((a,b)=>a.planks-b.planks+(Math.random()-.5)*1.2);N.target=opts[0];N.last=N.target;N.state='attack';N.hitT=hitEvery;}}
 else if(N.state==='attack'){const o=N.target;N.hitT-=dt;
  // Joni is ready: whatever the barricade, Nikita smashes through after a second and Joni meets him.
  if(D.ready>=D.goal&&N.hitT<hitEvery-1){c5bStartKO(o);return;}
  if(o.planks>0){if(N.hitT<=0){N.hitT=hitEvery;o.planks--;c5b.shake=.25;c5Sfx('step');}}
  else{o.crack=(o.crack||0)+dt/2.4;if(o.crack>=1){
   if(D.ready>=D.goal){c5bStartKO(o);return;}
   D.breach={t:0,o};c5b.shake=.8;c5Sfx('bang');showToast('Никита ворвался внутрь!',2);return;}}
  if(Math.random()<dt*.12&&o.planks>0){N.state='away';N.t=.9+Math.random()*.8;} // sometimes he switches to another opening
 }
 if(D.ready>=D.goal&&!D.readySaid){D.readySaid=true;showToast('Джони: Я готов! Пусть только сунется!',2.6);c5Obj('Джони готов. Дождитесь Никиту');for(const o of D.open)if(o===N.target)o.planks=Math.min(o.planks,1);}
}
function c5bDrawDefense(){
 const D=c5b.def;if(!D)return;
 // extra windows in the side walls (the top window and the door already exist in the room)
 for(const o of D.open){
  if(o.id==='left'||o.id==='right'){ctx.fillStyle='#3b2a1e';ctx.fillRect(o.x-12,o.y-44,24,88);ctx.fillStyle=c5b.demon?'#16203a':'#9fc3d8';ctx.fillRect(o.x-8,o.y-40,16,80);ctx.fillStyle='#3b2a1e';ctx.fillRect(o.x-8,o.y-2,16,4);}
  if(o.id==='top'){ctx.fillStyle='#0b0f1c';ctx.fillRect(704,42,88,50);ctx.fillStyle='rgba(200,230,255,.6)';for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(704+i*20,42);ctx.lineTo(712+i*20,58+(i%2)*10);ctx.lineTo(718+i*20,42);ctx.fill();}}
 }
 // Nikita at the opening he is attacking
 const N=D.nik;
 if(N.state==='attack'&&N.target){const o=N.target,pulse=.5+Math.sin(elapsed*10)*.5;
  ctx.save();ctx.fillStyle='rgba(220,20,40,'+(.18+pulse*.2)+')';ctx.beginPath();ctx.arc(o.x,o.y,48,0,Math.PI*2);ctx.fill();ctx.restore();
  const im=o.id==='left'?C5B_DEMON.right:o.id==='right'?C5B_DEMON.left:C5B_DEMON.front;
  if(c5bImgOk(im)&&o.id!=='door'){const h=78,w=h*im.naturalWidth/im.naturalHeight,sh=(Math.random()-.5)*(o.planks?1:3);ctx.drawImage(im,0,0,im.naturalWidth,im.naturalHeight*.45,o.x-w/2+sh,o.y-28,w,h*.45);}
  if(o.id==='door'){ctx.fillStyle='#ff2b3c';for(const dx of [-8,8]){ctx.fillRect(o.x+dx-2,o.y-6,4,3);}}
  ctx.fillStyle='#ff4d5a';ctx.font='bold 22px Arial';ctx.textAlign='center';ctx.fillText('!',o.x,o.y-50-pulse*4);}
 // planks
 for(const o of D.open){for(let i=0;i<o.planks;i++){ctx.save();ctx.translate(o.x,o.y+(o.id==='door'?-14:0));
   if(o.id==='left'||o.id==='right'){ctx.fillStyle='#8a5a32';ctx.fillRect(-13,-32+i*24,26,10);ctx.fillStyle='#5e3b1f';ctx.fillRect(-13,-32+i*24+8,26,2);ctx.fillStyle='#c9c4b0';ctx.fillRect(-10,-29+i*24,2,2);ctx.fillRect(8,-29+i*24,2,2);}
   else{ctx.rotate((i%2?.12:-.12));const w=o.id==='door'?100:92;ctx.fillStyle='#8a5a32';ctx.fillRect(-w/2,-18+i*14,w,10);ctx.fillStyle='#5e3b1f';ctx.fillRect(-w/2,-18+i*14+8,w,2);}
   ctx.restore();}
  if(o.crack>0){ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(o.x-30,o.y+(o.id==='top'?34:-60),60,7);ctx.fillStyle='#ff4d5a';ctx.fillRect(o.x-30,o.y+(o.id==='top'?34:-60),60*Math.min(1,o.crack),7);}
 }
 if(c5b.scene!=='defense'){if(D.breach){ctx.fillStyle='rgba(120,0,10,.5)';ctx.fillRect(0,0,W,H);}return;} // the KO cutscene only keeps the boards
 // the opening Sergey can hammer
 const near=c5bNearOpening(actors.sergey);if(near&&!D.breach){ctx.fillStyle='#fff2cf';ctx.font='bold 11px Arial';ctx.textAlign='center';ctx.fillText(near.planks>=3?'ЗАКОЛОЧЕНО':'E · ЗАКОЛОТИТЬ ('+near.planks+'/3)',near.ix,near.iy-52);}
 if(D.flash>0){ctx.fillStyle='rgba(255,250,220,'+(D.flash*1.4)+')';ctx.beginPath();ctx.arc(actors.sergey.x,actors.sergey.y,90,0,Math.PI*2);ctx.fill();}
 // Joni recovering: bar over him
 const jx=C3_JONI.x,jy=C3_JONI.y-98,f=D.ready/D.goal;ctx.fillStyle='rgba(0,0,0,.65)';ctx.fillRect(jx-40,jy,80,9);ctx.fillStyle=f>=1?'#7fe08a':'#e8c25a';ctx.fillRect(jx-40,jy,80*f,9);
 ctx.fillStyle='#fff';ctx.font='bold 10px Arial';ctx.textAlign='center';ctx.fillText(f>=1?'ДЖОНИ ГОТОВ':'ДЖОНИ ПРИХОДИТ В СЕБЯ',jx,jy-4);
 // HUD
 if(D.shoveCd>0){ctx.fillStyle='#e9e3c8';ctx.font='bold 10px Arial';ctx.textAlign='center';ctx.fillText('ПРОБЕЛ через '+Math.ceil(D.shoveCd),actors.sergey.x,actors.sergey.y-60);}
 if(D.breach){ctx.fillStyle='rgba(120,0,10,'+Math.min(.6,D.breach.t)+')';ctx.fillRect(0,0,W,H);}
}

// ---------- Joni knocks Nikita out, the father comes ----------
function c5bStartKO(o){
 c5bScene('ko');c5b.def.nik.state='gone';c5b.def.nik.target=null;const n=C5B_NIKITA();n.visible=true;n.x=o.ix;n.y=o.iy;n.dir='down';c5b.ko={o,t:0,lie:false,normal:0,father:null};c5b.shake=.9;c5Sfx('bang');o.planks=0;
}
function c5bUpdateKO(dt){
 const K=c5b.ko,n=C5B_NIKITA();K.t+=dt;
 if(K.t<1.2){c5bStep(n,430,360,dt,160);c5bStep(C3_JONI,445,300,dt,170);}
 else if(!K.lie){K.lie=true;c5b.shake=.7;c5Sfx('bang');showToast('БАМ! Джони вырубает Никиту одним ударом.',2.6);}
 else if(K.normal<1){K.normal=Math.min(1,K.normal+dt/2.2);if(K.normal>=1)c5b.demon=false;}
 else if(!K.said){K.said=true;c5Say('badKO',()=>{K.father={x:198,y:560,dir:'up',moving:false,walkPhase:0,glow:0};});}
 else if(K.father&&!K.fatherSaid){const f=K.father;f.glow=Math.min(1,f.glow+dt);if(c5bStep(f,230,440,dt,90)){K.fatherSaid=true;c5Say('badFatherCome',()=>c3Transition(()=>c5bStartBattle(),''));}}
}
function c5bDrawKO(){
 const K=c5b.ko;if(!K)return;const n=C5B_NIKITA();
 if(K.lie){ctx.save();ctx.translate(n.x,n.y+24);ctx.rotate(-Math.PI/2);const keep={...n,x:0,y:0,dir:'front',moving:false};
   if(K.normal<1){ctx.globalAlpha=1-K.normal;c5bDrawNikita({x:0,y:0,dir:'down',visible:true,moving:false,name:''},true);ctx.globalAlpha=K.normal;}drawActor('nikita',{x:0,y:0,dir:'down',visible:true,moving:false,name:''});ctx.restore();drawName(n.x,n.y-6,'НИКИТА');}
 else c5bDrawNikita(n,true);
 if(K.father){const f=K.father;ctx.save();const g=ctx.createRadialGradient(f.x,f.y,6,f.x,f.y,90);g.addColorStop(0,'rgba(120,200,255,'+(.45*f.glow)+')');g.addColorStop(1,'rgba(120,200,255,0)');ctx.fillStyle=g;ctx.fillRect(f.x-90,f.y-90,180,180);ctx.restore();c5bDrawFather(f.x,f.y,f.dir,{moving:f.moving,phase:f.walkPhase,name:'ОТЕЦ НИКИТЫ'});}
}

// ---------- battle with the father: rainbow and blue attacks, talk between phases ----------
const C5B_ARENA={x0:150,x1:810,y0:270,y1:550};
const C5B_PHASE_LEN=[18,19,21];
let c5bSky=null;
function c5bStartBattle(){
 c5bScene('battle');
 c5b.bat={phase:0,t:0,hp:5,inv:0,talk:false,talking:false,stars:[],orbs:[],beams:[],bolts:[],starT:.6,ringT:1.6,beamT:1.8,boltT:2,fx:480,fy:150,
  p:{x:480,y:480,dir:'up',visible:true,moving:false,walkPhase:0,name:'СЕРГЕЙ'}};
 if(!c5bSky)c5bSky=Array.from({length:140},(_,i)=>({x:(i*173)%W,y:(i*97)%H,s:1+(i%3),p:i*.7}));
 $('clock').textContent='??:?? · ДАЧА';c5Obj('Уворачивайтесь · фаза 1/3');
}
function c5bHurt(B){if(B.inv>0)return;B.hp--;B.inv=1.2;c5b.shake=.35;playSfx('hit');if(B.hp<=0){B.hp=5;B.t=0;B.talk=false;B.stars=[];B.orbs=[];B.beams=[];B.bolts=[];showToast('Сергей не выдержал. Фаза начинается заново.',2.4);}}
function c5bUpdateBattle(dt){
 const B=c5b.bat,A=C5B_ARENA,p=B.p;if(B.talking)return;
 B.t+=dt;B.inv=Math.max(0,B.inv-dt);
 c5bWalk(p,dt,215,(x,y)=>x<A.x0||x>A.x1||y<A.y0||y>A.y1);
 B.fx=480+Math.sin(elapsed*.7)*130;B.fy=150+Math.sin(elapsed*1.3)*10;
 const ph=B.phase,R=Math.random;
 if(!B.talk){
  if((B.starT-=dt)<=0){B.starT=[.42,.38,.36][ph];B.stars.push({x:A.x0-20+R()*(A.x1-A.x0+40),y:225,vy:140+R()*90,sw:R()*6,h:R()*360,a:R()*6});}
  if(ph!==1&&(B.ringT-=dt)<=0){B.ringT=ph===0?2.3:3.1;const nn=ph===0?12:14,off=R()*6.28;for(let i=0;i<nn;i++){const a=off+i/nn*Math.PI*2;B.orbs.push({x:B.fx,y:B.fy+30,vx:Math.cos(a)*135,vy:Math.sin(a)*135+40,h:190+i*8});}}
  if(ph>=1&&(B.beamT-=dt)<=0){B.beamT=ph===1?2.1:3;const v=R()<.5;B.beams.push({v,pos:v?p.x:p.y-8,warn:.9,act:.45});}
  if(ph===2&&(B.boltT-=dt)<=0){B.boltT=3;for(let k=0;k<3;k++)B.bolts.push({wait:k*.45,x:0,y:0,warn:.7,act:.25,set:false});}
  if(B.t>=C5B_PHASE_LEN[ph]){B.talk=true;c5Obj('Он остановился. Поговорите с ним · E');}
 }
 const hx=p.x,hy=p.y-8,hit=(x,y,r)=>Math.hypot(x-hx,y-hy)<r+12;
 for(const s of B.stars){s.y+=s.vy*dt;s.x+=Math.sin(elapsed*3+s.sw)*30*dt;s.a+=dt*4;if(hit(s.x,s.y,8))c5bHurt(B);}
 for(const o of B.orbs){o.x+=o.vx*dt;o.y+=o.vy*dt;if(hit(o.x,o.y,8))c5bHurt(B);}
 for(const b of B.beams){if(b.warn>0)b.warn-=dt;else{b.act-=dt;if(b.v?Math.abs(hx-b.pos)<22:Math.abs(hy-b.pos)<22)c5bHurt(B);}}
 for(const b of B.bolts){if(b.wait>0){b.wait-=dt;continue;}if(!b.set){b.set=true;b.x=p.x;b.y=p.y;}if(b.warn>0)b.warn-=dt;else{b.act-=dt;if(hit(b.x,b.y-8,24))c5bHurt(B);}}
 B.stars=B.stars.filter(s=>s.y<H+20);B.orbs=B.orbs.filter(o=>o.x>-30&&o.x<W+30&&o.y>-30&&o.y<H+30);B.beams=B.beams.filter(b=>b.warn>0||b.act>0);B.bolts=B.bolts.filter(b=>b.wait>0||b.warn>0||b.act>0);
}
function c5bStar(x,y,r,a){ctx.beginPath();for(let i=0;i<10;i++){const rr=i%2?r*.45:r,an=a+i*Math.PI/5;ctx.lineTo(x+Math.cos(an)*rr,y+Math.sin(an)*rr);}ctx.closePath();ctx.fill();}
function c5bDrawBattle(){
 const B=c5b.bat,A=C5B_ARENA;
 const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#050818');g.addColorStop(1,'#120a2a');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 for(const s of c5bSky){ctx.fillStyle='rgba(255,255,255,'+(.3+Math.sin(elapsed*2+s.p)*.3)+')';ctx.fillRect(s.x,s.y,s.s,s.s);}
 // rainbow ribbons behind the father
 ctx.save();ctx.globalAlpha=.22;for(let k=0;k<6;k++){ctx.strokeStyle='hsl('+((k*60+elapsed*40)%360)+',90%,60%)';ctx.lineWidth=10;ctx.beginPath();for(let x=0;x<=W;x+=20)ctx.lineTo(x,120+k*14+Math.sin(x/90+elapsed*1.5+k)*22);ctx.stroke();}ctx.restore();
 // the father, floating, with a blue aura
 ctx.save();const ag=ctx.createRadialGradient(B.fx,B.fy,10,B.fx,B.fy,120);ag.addColorStop(0,'rgba(140,210,255,.55)');ag.addColorStop(1,'rgba(140,210,255,0)');ctx.fillStyle=ag;ctx.fillRect(B.fx-130,B.fy-130,260,260);
 ctx.translate(B.fx,B.fy);ctx.scale(1.5,1.5);c5bDrawFather(0,0,'down',{});ctx.restore();
 drawName(B.fx,B.fy-82,'ОТЕЦ НИКИТЫ');
 // the box Sergey moves in
 ctx.strokeStyle='#f2f2f2';ctx.lineWidth=3;ctx.strokeRect(A.x0-26,A.y0-50,A.x1-A.x0+52,A.y1-A.y0+96);
 for(const b of B.beams){if(b.warn>0){ctx.strokeStyle='rgba(150,220,255,'+(.3+Math.sin(elapsed*40)*.25)+')';ctx.lineWidth=2;ctx.beginPath();if(b.v){ctx.moveTo(b.pos,A.y0-50);ctx.lineTo(b.pos,A.y1+46);}else{ctx.moveTo(A.x0-26,b.pos);ctx.lineTo(A.x1+26,b.pos);}ctx.stroke();}
  else{const gr=b.v?ctx.createLinearGradient(b.pos-24,0,b.pos+24,0):ctx.createLinearGradient(0,b.pos-24,0,b.pos+24);gr.addColorStop(0,'rgba(120,160,255,0)');gr.addColorStop(.3,'rgba(120,220,255,.9)');gr.addColorStop(.5,'#ffffff');gr.addColorStop(.7,'rgba(255,140,240,.9)');gr.addColorStop(1,'rgba(255,140,240,0)');ctx.fillStyle=gr;if(b.v)ctx.fillRect(b.pos-24,A.y0-50,48,A.y1-A.y0+96);else ctx.fillRect(A.x0-26,b.pos-24,A.x1-A.x0+52,48);}}
 for(const b of B.bolts){if(!b.set)continue;if(b.warn>0){ctx.strokeStyle='rgba(160,220,255,.8)';ctx.setLineDash([6,5]);ctx.lineWidth=2;ctx.beginPath();ctx.arc(b.x,b.y,24,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);}
  else{ctx.strokeStyle='#bfeaff';ctx.lineWidth=4;ctx.beginPath();let x=b.x,y=0;ctx.moveTo(x,y);while(y<b.y){y+=26;x=b.x+(Math.random()-.5)*26;ctx.lineTo(x,Math.min(y,b.y));}ctx.stroke();ctx.fillStyle='rgba(190,235,255,.7)';ctx.beginPath();ctx.arc(b.x,b.y,26,0,Math.PI*2);ctx.fill();}}
 for(const s of B.stars){ctx.fillStyle='hsl('+((s.h+elapsed*120)%360)+',95%,65%)';c5bStar(s.x,s.y,9,s.a);}
 for(const o of B.orbs){ctx.fillStyle='hsla('+o.h+',90%,65%,.9)';ctx.beginPath();ctx.arc(o.x,o.y,8,0,Math.PI*2);ctx.fill();ctx.fillStyle='rgba(255,255,255,.8)';ctx.beginPath();ctx.arc(o.x-2,o.y-2,3,0,Math.PI*2);ctx.fill();}
 if(!(B.inv>0&&Math.floor(elapsed*14)%2))drawActor('sergey',B.p);
 // HUD: hearts and the talk prompt
 for(let i=0;i<5;i++){ctx.fillStyle=i<B.hp?'#ff4d6d':'rgba(255,255,255,.18)';const x=30+i*26,y=34;ctx.beginPath();ctx.moveTo(x,y+6);ctx.bezierCurveTo(x,y-4,x-12,y-4,x-12,y+4);ctx.bezierCurveTo(x-12,y+12,x,y+16,x,y+22);ctx.bezierCurveTo(x,y+16,x+12,y+12,x+12,y+4);ctx.bezierCurveTo(x+12,y-4,x,y-4,x,y+6);ctx.fill();}
 ctx.fillStyle='#dfe8ff';ctx.font='bold 13px Arial';ctx.textAlign='right';ctx.fillText('ФАЗА '+(B.phase+1)+'/3',W-24,40);
 if(B.talk&&!B.talking){ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(W/2-140,A.y1+54,280,30);ctx.fillStyle='#fff2cf';ctx.textAlign='center';ctx.font='bold 15px Arial';ctx.fillText('E · ПОГОВОРИТЬ С НИМ',W/2,A.y1+75);}
}

// ---------- the end: a closed door, a sound and a song ----------
function c5bGoEnd(){c3Transition(()=>{c5bScene('end');c5b.end={t:0,closed:false,song:false};c5Obj('');$('clock').textContent='';},'');}
function c5bUpdateEnd(dt){const E=c5b.end;E.t+=dt;
 if(!E.creak&&E.t>.4){E.creak=true;if(!c5SoundOk.door_close)c5PlayDoor();} // the author's door sound covers it
 if(!E.closed&&E.t>2){E.closed=true;c5b.shake=.6;
  // the author's door-closing sound (audio/ch5_door_close.mp3|ogg); a synthesized bang until it exists
  if(c5SoundOk.door_close&&!soundMuted){const a=new Audio(c5SoundOk.door_close);a.volume=Math.min(1,sfxVolume*1.8);a.play().catch(()=>{});}else c5Sfx('bang');}
 if(!E.song&&E.t>(c5SoundOk.door_close?8.6:3.2)){E.song=true;} // the song waits until the door sound has finished
 if(!E.card&&E.t>(c5SoundOk.door_close?16:11)){E.card=true;c5bShowCard();}
}
function c5bDrawEnd(){const E=c5b.end;ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
 const open=E.closed?0:Math.max(0,1-E.t/2);ctx.save();ctx.fillStyle='#050607';ctx.fillRect(380,110,200,380);
 ctx.translate(380,0);ctx.transform(1-open*.65,0,0,1,0,0);c2DrawC2Sprite('basement_door',0,100,200,400);ctx.restore();
 const g=ctx.createRadialGradient(480,300,60,480,300,420);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.85)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 if(E.t>4){ctx.globalAlpha=Math.min(1,(E.t-4)/2);ctx.fillStyle='#e6e1d3';ctx.font='bold 20px Arial';ctx.textAlign='center';ctx.fillText('Дверь закрылась.',W/2,555);ctx.globalAlpha=1;}
}
function c5bShowCard(){
 c5Ended=true;markEnding('bad');const card=$('ending-card');card.style.display='flex';card.querySelector('.eyebrow').textContent='ГЛАВА 5 · ПЛОХАЯ КОНЦОВКА';card.querySelector('h2').textContent='Плохая концовка';
 const e=endingsDone();
 card.querySelector('p').innerHTML='Отец ушёл, а дверь закрылась.'+storySummaryHTML()+'<div class="story-summary">Концовки: '+((e.good?1:0)+(e.bad?1:0))+'/2<br>Ваш личный код для выбора глав: <b>'+personalCode()+'</b><br><small>Работает только на этом устройстве. Введите его в меню → «Главы».</small></div>';
 c5ShowEndButtons();
}
// Buttons under any chapter 5 ending: the other ending, and the final chapter once both endings are done.
function c5ShowEndButtons(){
 for(const id of ['continue-chapter2','continue-chapter4','continue-chapter5'])$(id).style.display='none';
 const o=otherEnding();$('continue-other').style.display=o?'':'none';$('continue-other').textContent=o==='bad'?'ДРУГАЯ КОНЦОВКА (ПЛОХАЯ)':'ДРУГАЯ КОНЦОВКА (ХОРОШАЯ)';
 const e=endingsDone(),fin=$('continue-final');if(fin)fin.style.display=e.good&&e.bad?'':'none';
}

// ---------- drawing ----------
// Extra depth layers for Chapter 2 scenes and the deep basement (Nikita and his father).
function c5bLayers(off){
 if(!chapter5Active||c5Route!=='bad'||!c5b)return [];const S=c5b.scene,out=[],n=C5B_NIKITA();
 // In the deep basement both are drawn above the darkness once the cutscene starts (see c5bDraw).
 const cut=S==='deep'&&c5b.fig&&c5b.fig.phase!=='wait';if(cut)return out;
 if(['city','stairwell','basement','deep'].includes(S))out.push({y:n.y+off,draw:()=>c5bDrawNikita(n,false)});
 if(S==='stairwell'&&c5b.father&&!c5b.father.gone){const f=c5b.father;out.push({y:f.y+off,draw:()=>c5bDrawFather(f.x,f.y,f.dir,{moving:f.moving,phase:f.walkPhase,name:c5b.flags.known?'ОТЕЦ НИКИТЫ':'НЕЗНАКОМЕЦ'})});}
 if(S==='deep'&&c5b.fig&&c5b.fig.visible){const f=c5b.fig;out.push({y:f.y+off,draw:()=>{if(f.unhooded)c5bDrawFather(f.x,f.y,f.dir,{moving:f.moving,phase:f.walkPhase,name:'ОТЕЦ НИКИТЫ'});else c4DrawShadowFigure(f.x,f.y,4000);}});}
 return out;
}
function c5bDrawBus(){
 const t=c5b.t;const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#4a5560');g.addColorStop(1,'#232a30');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 ctx.fillStyle='#2f3a33';ctx.beginPath();ctx.moveTo(0,330);for(let x=0;x<=W;x+=40)ctx.lineTo(x,300+Math.sin((x+t*20)/120)*24);ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.fill();
 ctx.fillStyle='#3a3d40';ctx.fillRect(0,400,W,110);ctx.fillStyle='#d8d2b8';for(let x=-(t*420%120);x<W;x+=120)ctx.fillRect(x,452,60,5);
 for(let x=-(t*260%180);x<W+40;x+=180){ctx.fillStyle='#5a4a3a';ctx.fillRect(x,300,6,104);ctx.fillStyle='#24342a';ctx.beginPath();ctx.arc(x+3,292,26,0,Math.PI*2);ctx.fill();}
 ctx.save();ctx.translate(Math.sin(t*9)*1.5,Math.abs(Math.sin(t*14))*1.5);drawBus(300,360,1);ctx.restore();
 ctx.strokeStyle='rgba(200,210,220,.35)';ctx.lineWidth=1;for(let i=0;i<70;i++){const x=(i*97+t*600)%(W+100)-50,y=(i*53+t*500)%H;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-8,y+16);ctx.stroke();}
}
function c5bDrawWeather(){
 const n=C5B_NIKITA(),sx=n.x-c5Cam.x+W/2,sy=n.y-c5Cam.y+H/2;
 ctx.fillStyle='rgba(18,22,32,.35)';ctx.fillRect(0,0,W,H);
 for(let i=0;i<9;i++){const x=((i*260-elapsed*70)%(W+600)+W+600)%(W+600)-300,y=(i*137)%H;ctx.fillStyle='rgba(190,198,205,.13)';ctx.beginPath();ctx.ellipse(x,y,260,90,0,0,Math.PI*2);ctx.fill();}
 const g=ctx.createRadialGradient(sx,sy,55,sx,sy,320);g.addColorStop(0,'rgba(175,184,190,.22)');g.addColorStop(1,'rgba(175,184,190,.95)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 ctx.strokeStyle='rgba(235,240,245,.35)';ctx.lineWidth=1;for(let i=0;i<80;i++){const x=W-((i*131+elapsed*900)%(W+200))+100,y=(i*71+elapsed*60)%H;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+38,y-5);ctx.stroke();}
 for(let i=0;i<14;i++){const x=W-((i*233+elapsed*520)%(W+100))+50,y=(i*89+Math.sin(elapsed*3+i)*30+elapsed*40)%H;ctx.fillStyle=i%2?'#7a5a2a':'#5e6b2a';ctx.fillRect(x,y,5,3);}
}
function c5bDrawFade(){if(c3FadePhase){const a=c3FadeAlpha();ctx.fillStyle='rgba(0,0,0,'+a+')';ctx.fillRect(0,0,W,H);if(c3FadeCaption){ctx.globalAlpha=a;ctx.fillStyle='#edf0e9';ctx.font='bold 22px Arial';ctx.textAlign='center';ctx.fillText(c3FadeCaption,W/2,H/2);ctx.globalAlpha=1;}}}
function c5bDraw(){
 ctx.imageSmoothingEnabled=false;const S=c5b.scene,n=C5B_NIKITA();
 const sh=c5b.shake>0?(Math.random()-.5)*16*c5b.shake:0;ctx.save();ctx.translate(sh,sh*.6);
 if(S==='yardIntro'){c3Draw();}
 else if(S==='street'){drawWorld();ctx.save();ctx.translate(Math.round(W/2-camera.x),Math.round(H/2-camera.y));c3Marker({x:busStop.x,y:busStop.y-70},'ОСТАНОВКА · E');ctx.restore();ctx.fillStyle='rgba(40,40,70,.18)';ctx.fillRect(0,0,W,H);}
 else if(S==='bus')c5bDrawBus();
 else if(S==='dinner'||S==='defense'||S==='ko'){
  c3Draw();ctx.fillStyle='rgba(10,16,40,.32)';ctx.fillRect(0,0,W,H);
  if(S==='dinner'&&c5b.smash){const sm=c5b.smash;ctx.fillStyle='#0b0f1c';ctx.fillRect(704,42,88,50);
   if(sm.t>1.1&&!c5b.rusyaTaken){const im=C5B_DEMON.front;if(c5bImgOk(im)){const h=78,w=h*im.naturalWidth/im.naturalHeight;ctx.drawImage(im,0,0,im.naturalWidth,im.naturalHeight*.45,748-w/2,48,w,h*.45);}}
   ctx.fillStyle='rgba(210,235,255,.85)';for(const s of sm.shards)ctx.fillRect(s.x,s.y,4,3);}
  if(S==='defense')c5bDrawDefense();
  if(S==='ko'){c5bDrawDefense();c5bDrawKO();}
 }
 else if(S==='battle')c5bDrawBattle();
 else if(S==='end')c5bDrawEnd();
 else{
  ctx.fillStyle='#111';ctx.fillRect(0,0,W,H);ctx.save();ctx.translate(Math.round(W/2-c5Cam.x),Math.round(H/2-c5Cam.y));
  if(S==='city'){c2Scene='neighborhood';c2DrawNeighborhood();}
  else if(S==='stairwell'){c2Scene='stairwell';c2DrawStairwell();}
  else if(S==='basement'){c2Scene='basement';c2DrawBasement();ctx.fillStyle='#050607';ctx.fillRect(c2MetalDoor.x-46,c2MetalDoor.y-86,92,176);ctx.save();ctx.transform(.35,0,-.1,1,c2MetalDoor.x+30,0);c2DrawC2Sprite('basement_door',0,c2MetalDoor.y-96,112,192);ctx.restore();}
  else if(S==='deep'){c5Scene='deep';c5DrawDeep();if(c5b.doorClosed)c2DrawC2Sprite('basement_door',1132,C5_ROOM.doorY0-40,48,110);}
  if(S==='stairwell'&&c5b.father&&c5b.father.gone&&!c5b.flags.bang){}
  ctx.restore();
  if(S==='city')c5bDrawWeather();
  if(S==='stairwell'){ctx.fillStyle='rgba(10,16,32,.3)';ctx.fillRect(0,0,W,H);}
  if(S==='basement'||S==='deep'){c5DrawDark(n.x-c5Cam.x+W/2,n.y-c5Cam.y+H/2+6,n.dir,0);}
  if(S==='deep'&&c5b.fig){const f=c5b.fig;ctx.save();ctx.translate(Math.round(W/2-c5Cam.x),Math.round(H/2-c5Cam.y));
   if(f.visible&&f.phase!=='wait'){if(f.unhooded)c5bDrawFather(f.x,f.y,f.dir,{moving:f.moving,phase:f.walkPhase,name:'ОТЕЦ НИКИТЫ'});else c4DrawShadowFigure(f.x,f.y,4000);}
   if(f.phase!=='wait')c5bDrawNikita(n,f.phase==='transform'&&c5b.t>1.2);
   if(f.phase==='transform'){const k=Math.min(1,c5b.t/3);for(let i=0;i<3;i++){const r=((c5b.t*90+i*60)%180);ctx.strokeStyle='rgba(200,20,40,'+(1-r/180)*.8+')';ctx.lineWidth=3;ctx.beginPath();ctx.arc(n.x,n.y+10,r,0,Math.PI*2);ctx.stroke();}
    ctx.fillStyle='rgba(120,0,20,'+(Math.sin(c5b.t*12)*.15+.15)*k+')';ctx.fillRect(c5Cam.x-W/2,c5Cam.y-H/2,W,H);}
   ctx.restore();
   const fa=f.flashAt!=null?Math.max(0,.6-(elapsed-f.flashAt)*.8):0;if(fa>0){ctx.fillStyle='rgba(255,255,255,'+fa+')';ctx.fillRect(0,0,W,H);}}
 }
 ctx.restore();
 c5bDrawFade();
}
function c5bMusicKey(){
 const S=c5b?c5b.scene:'yardIntro';
 if(S==='yardIntro'||S==='dinner')return 'music_village';
 if(S==='street'||S==='bus')return 'ch4_dream';
 if(S==='city')return 'field_wind_ambience';
 if(S==='stairwell')return 'ch2_apartment';
 if(S==='basement'||S==='deep')return c5SoundOk.basement?'ch5_basement':'ch2_basement';
 if(S==='defense'||S==='ko')return MUSIC_ASSETS.ch5_boss?'ch5_boss':'ch2_basement'; // tense, not the Chapter 2 military theme
 if(S==='battle'){const B=c5b.bat,k=!B?'ch5_bad_boss':B.talk?'ch5_bad_talk':['ch5_bad_boss','ch5_bad_boss_2','ch5_bad_boss_3'][B.phase];return MUSIC_ASSETS[k]?k:(MUSIC_ASSETS.ch5_boss?'ch5_boss':'ch2_basement');}
 if(S==='end')return c5b.end&&c5b.end.song?(c5SoundOk.bad_song?'ch5_bad_song':'ch4_dream'):'ch2_basement';
 return 'music_village';
}
