// Part 2 · Chapter 2 «Фестиваль» (prefix p22). Story by the author; dialogue drafts: chapters/part2/ch2-dialogues.js.
// Stages (each one is a checkpoint):
//  call    - Nikita at home, Sergey calls: go out; meet him in the other yard;
//            Rusya calls: the festival; Nikita goes home to eat first.
//  eat     - in the house: eat at the table, then go out.
//  stop    - the bus stop by Nikita's house: Sergey, Rusya, Abdu, Joni; bus to the festival.
//  fest    - festival map: meet Diana (sometimes «Тон 618»), cafe, costumes, the stage.
//  rhythm  - the performance: notes in four lanes (arrows / WASD).
//  evening - home by bus, a walk, the bench in the park; eyes closed.
//  space   - glass walkways in open space: walk on glass, float off it; old Part 1 missions; the father on the throne.
//  end     - Nikita wakes on the bench; switch to Sergey.
// The street and the house reuse Part 2 chapter 1 (p21DrawYard / p21DrawHouse) with a stand-in p21 state.
'use strict';
const P22_D=window.PART2_CH2_DIALOGUES||{};
function p22Say(key,cb){beginDialogueQueue(parseDialogueText(P22_D[key]||'Система: Диалог пока не добавлен.'),cb||(()=>{}));}
let p22=null;
const P22_STAGE_NAMES={call:'Звонок Серёги',eat:'Обед дома',stop:'Остановка',fest:'Фестиваль',rhythm:'Выступление',evening:'Прогулка',space:'Космос',end:'Пробуждение'};
// the other yard: OSM point yard2 of the author, moved to the nearest free spot on the lane by p22FreeNear
const P22_MEET_RAW={x:4040,y:646};
// Diana (author's sprites) and costumes: assets/part2/characters/<id>_<view>.png and <id>_portrait.png, drawn by tools/make-ch2-costumes.js.
// h: the height on the screen (a costume can be taller than the hero). If a file is missing, the tint below stands in.
const P22_COSTUME={nikita:{id:'nikita_banana',h:94,c:'#ffd93b',a:.62,from:.3},sergey:{id:'sergey_glasswool',h:87,rx:20,c:'#f4c56a',a:.55,from:.3,fluff:true},
 abdu:{id:'abdu_gangster',h:89,c:'#1b1b1b',a:.5,from:.36,chain:true},joni:{id:'joni_gigachad',h:147,rx:27,gray:true,wide:1.18,from:1},diana:{id:'diana_burger'}};
for(const id of ['diana','diana_burger',...Object.values(P22_COSTUME).map(c=>c.id)])if(!P2_SHEETS[id]){P2_SHEETS[id]={files:id};
 for(const v of ['front','back','left','right']){const im=new Image();im.src='assets/part2/characters/'+id+'_'+v+'.png';P2_IMG[id+'_'+v]=im;}}
for(const d of ['front','back','left','right'])if(!imgs['joni_'+d]&&typeof c3JoniImages!=='undefined')imgs['joni_'+d]=c3JoniImages[d]; /* Joni's body sprites live in chapter 3 */
P2_IMG.diana_portrait=(()=>{const im=new Image();im.src='assets/part2/characters/diana_portrait.png';return im;})();
for(const c of Object.values(P22_COSTUME)){const im=new Image();im.src='assets/part2/characters/'+c.id+'_portrait.png';P2_IMG[c.id+'_portrait']=im;}
// the dialogue window shows the hero in the costume while the costumes are on
function p22CostumePortrait(s){
 if(!p22||!p22.costumes)return null;const k=s.includes('диан')||s.includes('тон 618')?'diana':s.includes('никит')?'nikita':s.includes('серг')?'sergey':s.includes('абду')?'abdu':s.includes('джони')?'joni':'',im=k&&P2_IMG[P22_COSTUME[k].id+'_portrait'];
 return p2ImgOk(im)?im:null;
}
function p22DianaName(){return Math.floor(elapsed/3)%4===3?'ТОН 618':'ДИАНА';}
function p22View(d){return d==='up'?'back':d==='left'?'left':d==='right'?'right':'front';}
const p22TintCache={};
function p22Tint(key,view,base,c){
 const k=key+view;if(p22TintCache[k])return p22TintCache[k];
 const w=base.naturalWidth,h=base.naturalHeight,cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');
 if(c.gray)g.filter='grayscale(1) contrast(1.35) brightness(1.05)';g.drawImage(base,0,0);g.filter='none';
 if(c.c){g.globalCompositeOperation='source-atop';g.globalAlpha=c.a;g.fillStyle=c.c;g.fillRect(0,h*c.from,w,h);g.globalAlpha=1;
  if(c.fluff){let s=7;for(let i=0;i<160;i++){s=(s*1103515245+12345)&0x7fffffff;const x=s%w;s=(s*1103515245+12345)&0x7fffffff;const y=h*c.from+s%Math.floor(h*(1-c.from));g.fillStyle=i%3?'#fff3d0':'#f2a5b5';g.fillRect(x,y,Math.max(2,w/40),Math.max(2,w/40));}}
  g.globalCompositeOperation='source-over';
  if(c.chain&&view!=='back'){g.strokeStyle='#f3c623';g.lineWidth=Math.max(3,w/16);g.beginPath();g.arc(w/2,h*.36,w*.22,.15*Math.PI,.85*Math.PI);g.stroke();}}
 return p22TintCache[k]=cv;
}
// draws a Part 1 hero or Diana, in costume when p22.costumes is on
function p22DrawHero(a){
 if(!a.visible)return;const view=p22View(a.dir),name=a.key==='diana'?p22DianaName():a.name;
 if(a.key==='diana'){p2DrawChar(p22.costumes?'diana_burger':'diana',a,{name,h:80});return;}
 const c=p22.costumes&&P22_COSTUME[a.key];
 if(a.key==='joni'&&!(c&&p2ImgOk(P2_IMG[c.id+'_'+view]))){p22DrawJoni(a,c);return;}
 if(!c){drawActor(a.key,a);return;}
 if(p2ImgOk(P2_IMG[c.id+'_'+view])){p2DrawChar(c.id,a,{name,h:c.h,rx:c.rx,nameY:c.h-32});return;}
 const base=imgs[a.key+'_'+view]||imgs[a.key+'_front'];if(!p2ImgOk(base))return;
 const cv=p22Tint(a.key,view,base,c),h=a.key==='sergey'||a.key==='nikita'?78:82,w=h*cv.width/cv.height*(c.wide||1),bob=a.moving?Math.abs(Math.sin((a.walkPhase||0)*.9))*2:0;
 ctx.fillStyle='rgba(0,0,0,.34)';ctx.beginPath();ctx.ellipse(a.x+2,a.y+37,16*(c.wide||1),5,0,0,Math.PI*2);ctx.fill();
 ctx.drawImage(cv,a.x-w/2,a.y+38-h-bob,w,h);
 if(a.key==='nikita'&&c.id==='nikita_banana'&&!p2ImgOk(P2_IMG.nikita_banana_front)){ctx.fillStyle='#5b3a1a';ctx.fillRect(a.x-3,a.y+38-h-bob-8,6,10);}
 drawName(a.x,a.y-48,name);
}
// Joni is drawn like in Part 1 chapter 3: 147 px tall (c3DrawJoni, scale 1.05), feet at the same line as the others
function p22DrawJoni(a,c){
 const key=p22View(a.dir),frame=a.moving?Math.floor((a.walkPhase||0)*.92)%4:-1,ref=c3JoniImages[key],im=frame>=0&&p2ImgOk(c3JoniImages[key+'_walk'+frame])?c3JoniImages[key+'_walk'+frame]:ref;
 if(!p2ImgOk(im))return;const src=c?p22Tint('joni',key,im,c):im,dh=147,dw=dh*src.width/src.height*(c&&c.wide||1),bottom=a.y+40;
 ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(a.x+1,a.y+37,26,7,0,0,Math.PI*2);ctx.fill();
 ctx.drawImage(src,a.x-dw/2,bottom-dh,dw,dh);drawName(a.x,bottom-dh-6,a.name);
}
function p22Hero(key,name,x,y,dir='down'){return {key,name,x,y,dir,visible:true,moving:false,walkPhase:0};}

// ---------- timers, sounds ----------
function p22After(fn,ms){p22.timers.push({t:ms/1000,fn});}
function p22Timers(dt){for(const t of p22.timers.slice()){t.t-=dt;if(t.t<=0){p22.timers.splice(p22.timers.indexOf(t),1);if(part2Active&&p2.chapter==='ch2')t.fn();}}}
function p22Ring(ms,then){p22StopLoop();const play=()=>p2Sound('p2_phone.wav');play();p22.loop=setInterval(play,1300);p22After(()=>{p22StopLoop();then();},ms);}
function p22StopLoop(){if(p22&&p22.loop){clearInterval(p22.loop);p22.loop=null;}}
function p22Obj(){p2RefreshObjective();}

// ---------- start / stages ----------
function p22Start(data){
 p22StopLoop();
 p22={stage:'call',step:'',scene:'house',npc:{},crew:[],trail:[],timers:[],t:0,costumes:false,cam:{x:0,y:0},loop:null,rhythm:null,quests:null,bench:null};
 const st=data&&P22_STAGE_NAMES[data.stage]?data.stage:'call';
 p22Enter(st);p2FadeIn(1.6,st==='call'?'ФЕСТИВАЛЬ':'');
}
function p22Stop(){p22StopLoop();}
function p22Enter(st){
 p22.timers=[];p22.stage=st;p22.npc={};p22.crew=[];p22.trail=[];p22.rhythm=null;p2.character='nikita';
 const n=actors.nikita;n.visible=true;n.moving=false;
 ({call:p22EnterCall,eat:p22EnterEat,stop:p22EnterStop,fest:p22EnterFest,rhythm:p22EnterRhythm,evening:p22EnterEvening,space:p22EnterSpace,end:p22EnterWake})[st]();
 p2Checkpoint();p22Obj();
}
// a stand-in state, so the chapter 1 street and house can be drawn and walked
function p22Stub(scene){
 const n=actors.nikita;p22.scene=scene;
 p21={stage:'ch2',scene,step:'',cam:{x:n.x,y:n.y},npc:{},sfs:[],hidden:null,shake:0,weeds:[],plants:[],bus:null,fading:false,t:0,timers:[],chair:'table',hcam:null,loop:null,extraLayers:p22Layers};
}
function p22ToYard(x,y,dir='down'){const n=actors.nikita;n.x=x;n.y=y;n.dir=dir;n.visible=true;p22Stub('yard');}
function p22ToHouse(x,y,dir='up'){const n=actors.nikita;n.x=x;n.y=y;n.dir=dir;n.visible=true;p22Stub('house');}
let P22_MEET=null;
function p22FreeNear(p){for(let r=0;r<400;r+=16)for(let a=0;a<16;a++){const x=p.x+Math.cos(a/16*Math.PI*2)*r,y=p.y+Math.sin(a/16*Math.PI*2)*r;if(p21OnStreet(x,y+P21_FEET,-6)&&!p21YardBlocked(x,y)&&!p21YardBlocked(x+20,y)&&!p21YardBlocked(x-20,y))return {x:Math.round(x),y:Math.round(y)};}return p;}
function p22EnterCall(){
 p22ToHouse(P21_IN.chair.x+10,P21_IN.chair.y+40,'down');p2.night=0;p22.step='ring';
 if(!P22_MEET)P22_MEET=p22FreeNear(P22_MEET_RAW);
 $('clock').textContent='11:30 · ДОМ';
 p22After(()=>p22Ring(2600,()=>p22Say('call',()=>{p22.step='out';p22Obj();})),1400);
}
function p22EnterEat(){p22ToHouse(P21_IN.frontDoor.x,P21_IN.frontDoor.y-10,'up');p2.night=0;p22.step='table';$('clock').textContent='12:10 · ДОМ';}
function p22StopSpots(){const s=P21_STOP_POS,r=P21_ROAD_INFO;return [-90,-30,30,90].map(o=>({x:s.x+r.dx*o+r.nx*30,y:s.y+r.dy*o+r.ny*30-P21_FEET}));}
function p22EnterStop(){
 p22ToYard(P21_DOOR_FRONT.x,P21_DOOR_FRONT.y+20,'down');p2.night=0;p22.step='go';
 const sp=p22StopSpots();
 p22.npc={sergey:p22Hero('sergey','СЕРГЕЙ',sp[0].x,sp[0].y),rusya:p22Hero('rusya','РУСЯ',sp[1].x,sp[1].y),abdu:p22Hero('abdu','АБДУГУДБАЙ',sp[2].x,sp[2].y),joni:p22Hero('joni','ДЖОНИ',sp[3].x,sp[3].y)};
 $('clock').textContent='12:40 · ОСТАНОВКА';
}

// festival map, cafe inside, side quests: src/part2-ch2-fest.js
function p22EnterRhythm(){
 if(!p22.crew.length){p22EnterFest();p22.npc={};p22.crew.push(p22.npc.diana||p22Hero('diana','ДИАНА',0,0));}
 p22.npc={};p22.scene='fest';p22.step='play';p22.costumes=true;p22.bus=null;
 if(!p22.crew.some(a=>a.key==='diana'))p22.crew.push(p22Hero('diana','ДИАНА',0,0));
 p22OnStage();p22.cam={x:1150,y:400};$('clock').textContent='16:00 · СЦЕНА';
 p22RhythmNew();
}
// ---------- rhythm game ----------
const P22_LANE_KEYS={arrowleft:0,a:0,arrowdown:1,s:1,arrowup:2,w:2,arrowright:3,d:3};
const P22_LANE_COL=['#c77dff','#4cc9f0','#80ed99','#ff6b6b'];
function p22RhythmNew(){
 const beat=60/124,notes=[];let s=3;const r=()=>(s=(s*16807)%2147483647)/2147483647;let last=-1;
 for(let i=8;i<104;i++){
  const ph=i<32?0:i<72?1:2;if(ph===0&&i%2)continue;
  let lane=Math.floor(r()*4);if(lane===last&&r()<.6)lane=(lane+1+Math.floor(r()*3))%4;last=lane;notes.push({t:i*beat,lane,j:null});
  if(ph===2&&r()<.35){let l2=(lane+2)%4;notes.push({t:(i+.5)*beat,lane:l2,j:null});}
 }
 p22.rhythm={t:-2.5,notes,speed:360,perfect:0,good:0,miss:0,combo:0,best:0,flash:[0,0,0,0],judge:null,end:notes[notes.length-1].t+2,done:false};
}
function p22RhythmScore(r){const total=r.notes.length;return (r.perfect+r.good*.6)/total;}
function p22RhythmKey(k){
 const r=p22.rhythm;if(!r||r.done)return;const lane=P22_LANE_KEYS[k];if(lane===undefined)return;
 r.flash[lane]=.12;let best=null;for(const n of r.notes)if(n.lane===lane&&!n.j&&Math.abs(n.t-r.t)<.16&&(!best||Math.abs(n.t-r.t)<Math.abs(best.t-r.t)))best=n;
 if(!best)return;const d=Math.abs(best.t-r.t);best.j=d<.07?'perfect':'good';r[best.j]++;r.combo++;r.best=Math.max(r.best,r.combo);
 r.judge={txt:d<.07?'ИДЕАЛЬНО!':'ХОРОШО',c:d<.07?'#ffe066':'#9be7ff',t:.5};
}
function p22RhythmUpdate(dt){
 const r=p22.rhythm;if(!r||r.done)return;r.t+=dt;for(let i=0;i<4;i++)r.flash[i]=Math.max(0,r.flash[i]-dt);if(r.judge&&(r.judge.t-=dt)<=0)r.judge=null;
 for(const n of r.notes)if(!n.j&&r.t-n.t>.16){n.j='miss';r.miss++;r.combo=0;r.judge={txt:'МИМО',c:'#ff8a8a',t:.45};}
 // the crew dances on the beat
 const beat=Math.floor(Math.max(0,r.t)/(60/124));for(const [i,a] of [actors.nikita,...p22.crew].entries()){a.moving=r.t>0;a.walkPhase=(a.walkPhase||0)+dt*6;a.dir=['down','left','down','right'][(beat+i)%4];}
 if(r.t>r.end){r.done=true;const ok=p22RhythmScore(r)>=.6;for(const a of [actors.nikita,...p22.crew]){a.moving=false;a.dir='down';}
  if(ok){playSfx('confirm');p22After(()=>p22Say('win',()=>{p22.step='bye';p22Say('farewell',()=>p2FadeTo(()=>p22Enter('evening'),'ДОРОГА ДОМОЙ',1.6));}),900);}
  else p22After(()=>p22Say('rhythmFail',()=>p22RhythmNew()),900);}
}
function p22RhythmDraw(){
 const r=p22.rhythm;if(!r)return;const x0=W-320,lw=68,top=24,hit=H-96;
 uiPanel(x0-14,top-10,lw*4+28,H-top-8);ctx.save();ctx.fillStyle='rgba(20,14,30,.88)';ctx.fillRect(x0,top,lw*4,H-top-24);
 for(let i=0;i<4;i++){ctx.fillStyle=r.flash[i]>0?'rgba(255,255,255,.16)':i%2?'rgba(255,255,255,.04)':'rgba(255,255,255,.07)';ctx.fillRect(x0+i*lw,top,lw,H-top-24);}
 ctx.fillStyle='rgba(255,255,255,.75)';ctx.fillRect(x0,hit-2,lw*4,4);
 const arrow=(cx,cy,lane,col,s=1)=>{ctx.save();ctx.translate(cx,cy);ctx.rotate([Math.PI,Math.PI/2,-Math.PI/2,0][lane]);ctx.scale(s,s);ctx.fillStyle=col;ctx.strokeStyle='#1b1030';ctx.lineWidth=3;
  ctx.beginPath();ctx.moveTo(22,0);ctx.lineTo(0,-20);ctx.lineTo(0,-9);ctx.lineTo(-20,-9);ctx.lineTo(-20,9);ctx.lineTo(0,9);ctx.lineTo(0,20);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();};
 for(let i=0;i<4;i++)arrow(x0+i*lw+lw/2,hit,i,r.flash[i]>0?'#ffffff':'rgba(255,255,255,.28)',1);
 ctx.beginPath();ctx.rect(x0,top,lw*4,H-top-24);ctx.clip();
 for(const n of r.notes){if(n.j==='perfect'||n.j==='good')continue;const y=hit-(n.t-r.t)*r.speed;if(y<top-30||y>H)continue;ctx.globalAlpha=n.j==='miss'?.35:1;arrow(x0+n.lane*lw+lw/2,y,n.lane,P22_LANE_COL[n.lane],.9);}
 ctx.restore();ctx.globalAlpha=1;
 ctx.textAlign='center';ctx.font='900 13px "Trebuchet MS",Arial';ctx.fillStyle='#f4f1df';
 if(r.t<0){ctx.font='900 44px "Trebuchet MS",Arial';ctx.fillText(String(Math.ceil(-r.t)),x0+lw*2,H/2);}
 if(r.judge){ctx.font='900 24px "Trebuchet MS",Arial';ctx.fillStyle=r.judge.c;ctx.fillText(r.judge.txt,x0+lw*2,hit-150);}
 if(r.combo>2){ctx.font='900 16px "Trebuchet MS",Arial';ctx.fillStyle='#fff';ctx.fillText('КОМБО ×'+r.combo,x0+lw*2,hit-120);}
 const sc=p22RhythmScore(r);uiBar(24,H-60,'ЖЮРИ',Math.min(100,sc/.6*60),sc>=.6?'#80ed99':'#ffb347',220);
}

// ---------- evening, bench ----------
function p22Benches(){return P21_OSM.benches;}
function p22EnterEvening(){
 p22ToYard(P21_SPAWN.x,P21_SPAWN.y,'down');p2.night=.35;p22.step='walk';p22.bench=null;p22.costumes=false;
 p21.bus={d:0};$('clock').textContent='20:10 · ВЕЧЕР';
 p22After(()=>p22Say('eveningStart'),1200);
}
function p22EnterWake(){
 const b=p22.bench||p22Benches()[0];p22ToYard(b.x,b.y-40,'down');p22.bench=b;actors.nikita.visible=false;p2.night=.55;p22.step='wake';
 $('clock').textContent='21:30 · ПАРК';
 p22After(()=>p22Say('wake',()=>p2FadeTo(()=>p22End(),'СЕРГЕЙ',1.6)),1400);
}
function p22End(){
 p22.stage='end';p22.step='end';p2.character='sergey';p2WriteSlot('auto');
 if(P2_CHAPTERS.ch3){p2FadeTo(()=>p2Begin({version:2,chapter:'ch3',route:p2.route,playtime:p2.playtime,data:null}),'ГЛАВА 3',1.6);return;}
 const e=$('p2-end');e.querySelector('.eyebrow').textContent='ЧАСТЬ 2 · ГЛАВА 2';e.querySelector('h2').textContent='Фестиваль';
 e.querySelector('.sub').textContent='Никита проснулся на лавочке. Дальше — за Сергея. Продолжение следует…';e.style.display='flex';
}

// space: src/part2-ch2-space.js

function p22Follow(dt){
 const n=actors.nikita,tr=p22.trail,l=tr[0];
 if(!l||Math.hypot(n.x-l.x,n.y-l.y)>6){tr.unshift({x:n.x,y:n.y});if(tr.length>200)tr.pop();}
 p22.crew.forEach((a,i)=>{const p=tr[(i+1)*9];if(!p||Math.hypot(a.x-p.x,a.y-p.y)<4){a.moving=false;return;}p21Step(a,p.x,p.y,dt,Math.max(150,Math.hypot(a.x-p.x,a.y-p.y)*3));});
}

// ---------- the yard / house layers (hooked into p21DrawYard and p21DrawHouse) ----------
function p22Layers(L){
 if(!p22)return;const n=actors.nikita;
 for(const a of Object.values(p22.npc))L.push({y:a.y+P21_FEET,draw:()=>p22DrawHero(a)});
 if(p22.bench&&!n.visible)L.push({y:p22.bench.y+7,draw:()=>{c6DrawSitting(imgs.nikita_front,p22.bench.x,p22.bench.y-6,72);drawName(p22.bench.x,p22.bench.y-74,'НИКИТА');}});
 if(p22.scene==='house'&&p21.step==='sitting')L.push({y:300,draw:()=>{ctx.fillStyle='#f1faee';ctx.beginPath();ctx.ellipse(250,282,22,9,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#e9a23b';ctx.beginPath();ctx.ellipse(250,280,15,6,0,0,Math.PI*2);ctx.fill();}});
 L.push({y:1e9,draw:p22YardPrompts});
}
function p22YardPrompts(){
 if(dialogueOpen||!n2())return;const n=actors.nikita,near=(p,r)=>p21Near(n,p,r);
 if(p22.scene==='house'){
  if(p22.step==='out'||p22.step==='leave')if(near(P21_IN.frontDoor,140))p21Marker(P21_IN.frontDoor.x,P21_IN.frontDoor.y-50,'ВО ДВОР · E');
  if(p22.step==='table'&&near(P21_IN.chair,140))p21Marker(P21_IN.chair.x,P21_IN.chair.y-30,'ПОЕСТЬ · E');
  return;
 }
 if(p22.step==='home'&&near(P21_DOOR_FRONT,200))p21Marker(P21_DOOR_FRONT.x,P21_DOOR_FRONT.y-40,'ДОМОЙ · E');
 if(p22.step==='meet'&&near(P22_MEET,220))p21Marker(P22_MEET.x,P22_MEET.y-58,'СЕРЁГА');
 if(p22.step==='walk')for(const b of p22Benches())if(Math.hypot(n.x-b.x,n.y+P21_FEET-b.y)<160)p21Marker(b.x,b.y-40,'СЕСТЬ · E');
}
function n2(){return actors.nikita.visible;}

// ---------- update / interact ----------
function p22Update(dt){
 p22.t+=dt;p22Timers(dt);const n=actors.nikita;
 if(p22.scene==='house'){if(p21.step!=='sitting'&&n.visible)p2Walk(n,dt,p21HouseBlocked,165);p21HouseCam(dt);return;}
 if(p22.scene==='yard'){
  if(p21.bus){p21.bus.d+=dt*(p21.bus.d<80?60:240);if(p21.bus.d>1900)p21.bus=null;}
  if(n.visible&&p22.step!=='talk'&&p22.step!=='board'){if(p21InWater(n.x,n.y+P21_FEET))c5bWalk(n,dt,105,p21YardBlocked);else p2Walk(n,dt,p21YardBlocked);}
  const t=n.visible?n:{x:p22.bench?p22.bench.x:n.x,y:p22.bench?p22.bench.y-40:n.y};
  p21.cam.x+=(clamp(t.x,P21_YARD.x0+W/2,P21_YARD.x1-W/2)-p21.cam.x)*Math.min(1,dt*5);p21.cam.y+=(clamp(t.y,P21_YARD.y0+H/2,P21_YARD.y1-H/2)-p21.cam.y)*Math.min(1,dt*5);
  if(p22.stage==='call'&&p22.step==='meet'&&p21Near(n,p22.npc.sergey,90)){
   p22.step='talk';n.dir=n.x<p22.npc.sergey.x?'right':'left';p22.npc.sergey.dir=n.x<p22.npc.sergey.x?'left':'right';
   p22Say('meet',()=>p22Ring(1800,()=>p22Say('rusya',()=>{p22.step='home';p22Obj();})));
  }
  if(p22.stage==='stop'&&p22.step==='go'&&p21Near(n,P21_STOP_POS,140)){
   p22.step='talk';p22Say('stop',()=>{p22.step='board';p21.bus={d:0};p22After(()=>p2FadeTo(()=>p22Enter('fest'),'ЕДЕМ НА ФЕСТИВАЛЬ',1.8),1600);});
  }
  return;
 }
 if(p22.scene==='fest'||p22.scene==='cafe'){p22FestUpdate(dt);return;}
 if(p22.scene==='space')p22SpaceUpdate(dt);
}
function p22Interact(){
 const n=actors.nikita,near=(p,r)=>p21Near(n,p,r);
 if(p22.scene==='house'){
  if(p22.stage==='call'&&p22.step==='out'&&near(P21_IN.frontDoor,80)){p2FadeTo(()=>{p22ToYard(P21_DOOR_FRONT.x,P21_DOOR_FRONT.y+20);p22.step='meet';p22.npc={sergey:p22Hero('sergey','СЕРГЕЙ',P22_MEET.x,P22_MEET.y)};p22Obj();},'',1.1);return;}
  if(p22.stage==='eat'&&p22.step==='table'&&near(P21_IN.chair,70)){p21.step='sitting';n.visible=false;p22Say('eat',()=>p2FadeTo(()=>{p21.step='';n.visible=true;n.x=P21_IN.chair.x+10;n.y=P21_IN.chair.y+40;p22.step='leave';p22Obj();},'НИКИТА ПООБЕДАЛ',1.4));return;}
  if(p22.stage==='eat'&&p22.step==='leave'&&near(P21_IN.frontDoor,80)){p2FadeTo(()=>p22Enter('stop'),'',1.1);return;}
  return;
 }
 if(p22.scene==='yard'){
  if(p22.stage==='call'&&p22.step==='home'&&near(P21_DOOR_FRONT,80)){p2FadeTo(()=>p22Enter('eat'),'',1.1);return;}
  if(p22.stage==='evening'&&p22.step==='walk'){
   const b=p22Benches().find(b=>Math.hypot(n.x-b.x,n.y+P21_FEET-b.y)<80);
   if(b){p22.bench=b;n.visible=false;p22.step='sit';p22Say('bench',()=>{p22.step='eyes';p2FadeTo(()=>p22Enter('space'),'НИКИТА ЗАКРЫВАЕТ ГЛАЗА…',2.2);});}
  }
  return;
 }
 if(p22.scene==='fest'||p22.scene==='cafe'){p22FestInteract();return;}
 if(p22.scene==='space')p22SpaceInteract();
}
function p22KeyDown(e,k){
 if(!p22||p22.stage!=='rhythm'||!p22.rhythm||p22.rhythm.done||dialogueOpen||p2Paused||k==='escape')return false;
 e.preventDefault();if(!e.repeat)p22RhythmKey(k);return true;
}
function p22Draw(){
 if(p22.scene==='yard')p21DrawYard();else if(p22.scene==='house')p21DrawHouse();else if(p22.scene==='fest')p22DrawFest();else if(p22.scene==='cafe')p22DrawCafe();else p22DrawSpace();
}
function p22Objective(){
 if(!p22)return '';const s=p22.step;
 switch(p22.stage){
  case 'call':return {ring:'…',out:'Выйдите во двор · входная дверь, E',meet:'Встретьтесь с Серёгой во дворе на соседней улице (оранжевая точка на карте)',talk:'…',home:'Зайдите домой поесть · дверь дома, E'}[s]||'…';
  case 'eat':return s==='table'?'Поешьте · E у стола на кухне':'Идите на остановку у дома · из дома во двор';
  case 'stop':return s==='go'?'Идите на остановку, там ждут друзья':'…';
  case 'fest':return p22FestObjective();
  case 'rhythm':return s==='play'?'Попадайте в ноты: стрелки или W A S D':'…';
  case 'evening':return s==='walk'?'Прогуляйтесь и сядьте на лавочку в парке · E':'…';
  case 'space':{if(p22.quests&&p22.quests.father)return 'Подойдите к золотому трону · E';const d=p22QuestsDone();return 'Выполните старые задания: '+d+'/'+p22QuestList().length+' · по стеклу идти, вне его плыть';}
  case 'end':return '…';
 }
 return '';
}
function p22Map(){
 if(!p22||p22.scene!=='yard')return null;const m=p21Map();if(!m)return null;
 const tg=p22.step==='meet'?P22_MEET:p22.stage==='stop'&&p22.step==='go'?P21_STOP_POS:p22.step==='home'?P21_DOOR_FRONT:null;
 if(tg)m.dots.push({x:tg.x,y:tg.y,c:'#ffd23f',r:5});
 return m;
}
function p22Music(){
 if(!p22)return 'p2_night_calm';
 if(p22.scene==='space'){const m=p22SpaceMusic(),late=p22QuestsDone()>=Math.ceil(p22QuestList().length/2)||p22.quests&&p22.quests.father;
  if(m==='fastOnly')return 'p2_space_fast';if(m.endsWith('Only'))return m==='plainOnly'?'p2_space_plain':'p2_space_violin';
  return late?'p2_space_fast':m==='plain'?'p2_space_plain':'p2_space_violin';}
 if(p22.stage==='rhythm')return 'new_music_lake';
 if(p22.stage==='fest')return 'new_ch2_neighborhood';
 if(p22.stage==='evening'||p22.stage==='end')return 'p2_night_calm';
 return 'p2_yard_day';
}
function p22SpaceMusic(){try{return localStorage.getItem('p2-space-music')||'violin';}catch(e){return 'violin';}}
(()=>{const s=document.getElementById('p2-space-music');if(!s)return;s.value=p22SpaceMusic();
 s.addEventListener('change',()=>{try{localStorage.setItem('p2-space-music',s.value);}catch(e){}if(typeof syncSoundForScene==='function')syncSoundForScene();});})();
function p22GodNext(){
 if(p22.stage==='space'){p22SpaceGodAll();return;}
 if(p22.stage==='rhythm'&&p22.rhythm){const r=p22.rhythm;r.notes.forEach(n=>n.j='perfect');r.perfect=r.notes.length;r.t=r.end+1;return;}
 const order=['call','eat','stop','fest','rhythm','evening','space','end'],i=order.indexOf(p22.stage);
 if(p22.stage==='end'){p22End();return;}p22Enter(order[i+1]);
}
P2_CHAPTERS.ch2={
 title:'Глава 2 · Фестиваль',menuTheme:'neon',label:'ЧАСТЬ 2 · ГЛАВА 2 · ФЕСТИВАЛЬ',
 start:p22Start,stop:p22Stop,update:p22Update,draw:p22Draw,interact:p22Interact,objective:p22Objective,map:p22Map,keyDown:p22KeyDown,
 save:()=>({stage:p22?p22.stage:'call'}),stageName:d=>P22_STAGE_NAMES[d&&d.stage]||'',music:p22Music,
 switchState:()=>({sergey:{ok:false,why:'позже'},nikita:{ok:true},third:{ok:false,why:'скоро'}}),switchTo:()=>{}
};
