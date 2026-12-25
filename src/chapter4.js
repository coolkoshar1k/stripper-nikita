// Chapter 4 «Дом Никиты»: Sergey's flat, Rusya's phone call, the swimming pool (easter eggs + lane 4),
// the fogcore dream with the shadow figure, Joni's call and the meeting outside the pool.
// Part of the game runtime; files share top-level variables and must load in the order listed in index.html.
'use strict';
let chapter4Active=false,c4Scene='home',c4Step=0,c4Camera={x:W/2,y:H/2};
let c4FadeTimer=0,c4FadePhase=0,c4FadeCallback=null,c4FadeCaption='',c4FadeFast=false,c4Shake=0,c4Flash=0,c4Timer=0,c4Ended=false;
let c4Swimming=false,c4SwimDone=false,c4EggsFound=new Set(),c4RusyaFollow=false,c4DreamPhase=0,c4DreamTimer=0,c4PendingCall='';
const C4_FADE_OUT=1.0,C4_FADE_HOLD=.7,C4_FADE_IN=1.1;
const C4_DIALOGUES=window.CHAPTER4_DIALOGUES||{};
const C4_RUSYA={x:0,y:0,dir:'down',visible:false,name:'РУСЯ'};
// World sizes per scene.
const C4_SIZE={home:{w:W,h:H},poolOutside:{w:1400,h:800},pool:{w:1500,h:920},dream:{w:4400,h:700}};
// Pool layout: six lanes running left to right, lane 4 is index 3.
const C4_POOL={x:360,y:300,w:1080,h:516,lanes:6};
const C4_LANE_H=C4_POOL.h/C4_POOL.lanes;
const C4_LANE4={y0:C4_POOL.y+3*C4_LANE_H,y1:C4_POOL.y+4*C4_LANE_H};
const C4_LANE4_START={x:C4_POOL.x-40,y:C4_LANE4.y0+C4_LANE_H/2-30};
// Easter eggs: two lie on the bottom of lane 4 (found while swimming), the rest are around the hall.
const C4_EGGS=[
 {id:'glasses',x:820,y:C4_LANE4.y0+C4_LANE_H/2,water:true,name:'Очки Абдугудбая',text:'На дне четвёртой дорожки — очки Абдугудбая. Как они вообще сюда попали?'},
 {id:'pants',x:1190,y:C4_LANE4.y0+C4_LANE_H/2+8,water:true,name:'Штаны мальчика в стрингах',text:'Штаны мальчика в стрингах. Сам он, видимо, ушёл домой без них.'},
 {id:'hat',x:170,y:505,name:'Голубая шапка',text:'Голубая шапка из Лазурного озера. Одиннадцатая? Никита бы обрадовался.'},
 {id:'bottle',x:1470,y:270,name:'Бутылка дяди Стёпы',text:'Знакомая бутылка. Дядя Стёпа и тут успел побывать.'},
 {id:'apple',x:240,y:560,name:'Яблоко из соседского сада',text:'Яблоко из соседского сада. Хозяин сада его точно ищет.'},
 {id:'badge',x:1230,y:880,name:'Старый значок',text:'Старый значок, точь-в-точь как дома на полке.'}
];
// Collision rectangles per scene (tested at the feet).
const C4_POOL_SOLIDS=[[0,0,1500,250],[30,250,290,260],[C4_POOL.x-6,C4_POOL.y-6,C4_POOL.w+12,C4_POOL.h+12]];
const C4_OUT_SOLIDS=[[250,0,900,520],[288,578,78,22],[1048,578,78,22],[616,550,14,12],[836,550,14,12]]; // building, two benches, two lamp posts
function c4Size(){return C4_SIZE[c4Scene]||C4_SIZE.home;}
function c4Blocked(x,y){
 const s=c4Size();if(x<24||x>s.w-24||y<20||y>s.h-12)return true;
 if(c4Scene==='locker')return c4xLockerBlocked(x,y);
 if(c4Scene==='home'){c2Scene='apartment';return c2Collides(x,y-30);}
 if(c4Scene==='pool'){if(c4Swimming)return false;return C4_POOL_SOLIDS.some(r=>x>r[0]&&x<r[0]+r[2]&&y>r[1]&&y<r[1]+r[3]);}
 if(c4Scene==='poolOutside')return C4_OUT_SOLIDS.some(r=>x>r[0]&&x<r[0]+r[2]&&y>r[1]&&y<r[1]+r[3]);
 if(c4Scene==='dream')return c4xDreamBlocked(x,y);
 return false;
}
function c4Dialogue(key,cb){beginDialogueQueue(parseDialogueText(C4_DIALOGUES[key]||'Система: Диалог пока не добавлен.'),cb);}
function c4Transition(cb,caption='',fast=false){clearKeys();c4FadeTimer=0;c4FadePhase=1;c4FadeCallback=cb;c4FadeCaption=caption;c4FadeFast=fast;}
function c4UpdateFade(dt){
 if(!c4FadePhase)return;const k=c4FadeFast?.35:1;c4FadeTimer+=dt;
 if(c4FadePhase===1&&c4FadeTimer>=C4_FADE_OUT*k){c4FadePhase=2;c4FadeTimer=0;const cb=c4FadeCallback;c4FadeCallback=null;if(cb)cb();}
 else if(c4FadePhase===2&&c4FadeTimer>=C4_FADE_HOLD){c4FadePhase=3;c4FadeTimer=0;}
 else if(c4FadePhase===3&&c4FadeTimer>=C4_FADE_IN){c4FadePhase=0;c4FadeTimer=0;c4FadeCaption='';}
}
function c4FadeAlpha(){const k=c4FadeFast?.35:1;if(c4FadePhase===1)return Math.min(1,c4FadeTimer/(C4_FADE_OUT*k));if(c4FadePhase===2)return 1;if(c4FadePhase===3)return 1-Math.min(1,c4FadeTimer/C4_FADE_IN);return 0;}
function c4SetObjective(s){setObjective(s);}
function c4Place(scene,x,y,dir='down'){c4Scene=scene;const p=actors.sergey;p.x=x;p.y=y;p.dir=dir;p.visible=true;const s=c4Size();c4Camera={x:clamp(x,W/2,Math.max(W/2,s.w-W/2)),y:clamp(y,H/2,Math.max(H/2,s.h-H/2))};}
// Sergey's flat from Chapter 2, after its story: no uncle, no soldiers, badge already taken.
function c4PrepareFlat(){c2UncleVisible=false;c2WeekLater=false;c2MilitaryTalked=false;c2BottleTaken=false;c2Drank=true;c2Collected={...c2Collected,badge:true};}

function c4Start(){
 chapter2Active=false;chapter3Active=false;chapter4Active=true;stopChapter2Audio();
 for(const id of ['chapter2-ending','ending-card','chapter2-title'])$(id).style.display='none';
 $('inventory-toggle').style.display='none';
 $('chapter-label').textContent='ГЛАВА 4 · ДОМ НИКИТЫ';$('clock').textContent='21:40 · ДОМ';
 c4Step=0;c4FadePhase=0;c4FadeCallback=null;c4Shake=0;c4Flash=0;c4Timer=0;c4Ended=false;c4Swimming=false;c4SwimDone=false;c4EggsFound=new Set();c4RusyaFollow=false;c4DreamPhase=0;c4DreamTimer=0;c4PendingCall='';
 stage='chapter4';sergeyBedPose=null;c4xReset();c4DreamCache=null;actors.nikita.visible=false;actors.abdu.visible=false;C4_RUSYA.visible=false;C3_JONI.visible=false;
 c4PrepareFlat();c4Place('home',190,440,'up');
 c4SetObjective('Сергей вернулся домой. Ложитесь спать · E у кровати');
 showToast('Глава 4 · Дом Никиты',3);
}

// ---------- update ----------
function c4Update(dt){
 if(c4Ended)return;
 if(c4Shake>0)c4Shake=Math.max(0,c4Shake-dt);if(c4Flash>0)c4Flash=Math.max(0,c4Flash-dt*1.6);
 if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)$('toast').classList.remove('show');}
 // A ringing phone wakes Sergey up: shake and ring for a moment, then the call starts by itself.
 if(c4PendingCall&&!c4FadePhase){c4Timer+=dt;if(Math.floor(c4Timer*4)%2===0&&Math.floor((c4Timer-dt)*4)%2===1)playSfx('confirm');
  if(c4Timer>1.8){const key=c4PendingCall;c4PendingCall='';sergeyBedPose='sitting';c4Dialogue(key,()=>c4AfterCall(key));}}
 if(c4FadePhase||c4PendingCall||sergeyBedPose)return;
 const p=actors.sergey;let dx=0,dy=0;
 if(keys.w||keys.arrowup)dy--;if(keys.s||keys.arrowdown)dy++;if(keys.a||keys.arrowleft)dx--;if(keys.d||keys.arrowright)dx++;
 if(c4Scene==='dream'&&c4DreamPhase>=2){dx=0;dy=0;}
 if(c4xFreeze(dt)){dx=0;dy=0;}
 if(dx||dy){
  const speed=(c4Scene==='dream'?(c4x.battery>0?120:85):c4Swimming?115:185)*p1RunMul()*dt,n=Math.hypot(dx,dy),mx=dx/n*speed,my=dy/n*speed;
  if(c4Swimming){p.x=clamp(p.x+mx,C4_POOL.x+20,C4_POOL.x+C4_POOL.w-10);p.y=clamp(p.y+my,C4_LANE4.y0+8,C4_LANE4.y1-30);}
  else{if(!c4Blocked(p.x+mx,p.y+30))p.x+=mx;if(!c4Blocked(p.x,p.y+30+my))p.y+=my;}
  p.moving=true;p.walkPhase=(p.walkPhase||0)+dt*9;p.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');
 }
 c4xUpdate(dt);
 if(c4Swimming&&p.x>=C4_POOL.x+C4_POOL.w-14){c4Swimming=false;c4SwimDone=true;c4xFinishRace();p.x=C4_POOL.x+C4_POOL.w+34;p.y=C4_LANE4.y0+20;p.dir='down';playSfx('diamond');showToast('Заплыв по четвёртой дорожке завершён!',3);c4CheckPoolDone();}
 // Rusya walks next to Sergey.
 if(c4RusyaFollow&&C4_RUSYA.visible&&!c4Swimming)npcFollow(C4_RUSYA,p,0,dt,(x,y)=>c4Blocked(x,y+30));else C4_RUSYA.moving=false;
 if(c4Scene==='dream'){c4UpdateDream(dt);c4xUpdateDream(dt);}
 const s=c4Size();
 c4Camera.x+=(clamp(p.x,W/2,Math.max(W/2,s.w-W/2))-c4Camera.x)*Math.min(1,dt*5);
 c4Camera.y+=(clamp(p.y,H/2,Math.max(H/2,s.h-H/2))-c4Camera.y)*Math.min(1,dt*5);
}
function c4UpdateDream(dt){
 const p=actors.sergey;
 if(c4DreamPhase===0&&p.x>3250){c4DreamPhase=1;c4SetObjective('В конце улицы кто-то стоит...');c4Dialogue('dreamFigure',()=>{});}
 if(c4DreamPhase===1&&p.x>3640){c4DreamPhase=2;c4DreamTimer=0;clearKeys();}
 if(c4DreamPhase===2){c4DreamTimer+=dt;
  // The figure rushes forward, then a hard white cut wakes Sergey up.
  if(c4DreamTimer>1.6&&c4DreamTimer-dt<=1.6){c4Flash=1;c4Shake=.6;playSfx('diamond');}
  if(c4DreamTimer>1.75){c4DreamPhase=3;c4Transition(()=>{c4PrepareFlat();c4Place('home',740,262,'down');sergeyBedPose='lying';$('clock').textContent='09:15 · ДОМ';c4Shake=.9;c4PendingCall='joniCall';c4Timer=0;showToast('Сергей резко просыпается. Звонит телефон!',3);},'',true);}
 }
}
function c4AfterCall(key){
 if(sergeyBedPose){sergeyBedPose=null;actors.sergey.x=740;actors.sergey.y=262;actors.sergey.dir='down';}
 if(key==='call'){c4Step=2;c4SetObjective('Идите в бассейн · E у входной двери');}
 if(key==='joniCall'){c4Step=6;c4SetObjective('Все встречаются у бассейна · E у входной двери');}
}
function c4CheckPoolDone(){
 if(c4Step!==4||!c4SwimDone||c4EggsFound.size<C4_EGGS.length)return;
 c4Step=5;
 c4Dialogue('allDone',()=>c4Transition(()=>{
  C4_RUSYA.visible=false;c4RusyaFollow=false;c4PrepareFlat();c4Place('home',190,440,'up');$('clock').textContent='22:10 · ДОМ';
  c4SetObjective('Дорога домой позади. Ложитесь спать · E у кровати');
 },'Сергей прощается с Русей и едет домой'));
}

// ---------- interaction ----------
function c4Interact(){
 if(c4Ended||c4FadePhase||c4PendingCall)return;
 const p=actors.sergey,d=(o)=>Math.hypot(p.x-o.x,p.y-o.y);
 if(c4xInteract())return;
 if(c4Scene==='home'){
  if((c4Step===0||c4Step===5)&&d(c2Bed)<130){
   const second=c4Step===5;sergeyBedPose='lying';
   c4Transition(()=>{
    if(second){sergeyBedPose=null;c4Step=50;c4Place('dream',160,500,'right');$('clock').textContent='??:?? · СОН';c4SetObjective('Идите вперёд по пустой улице');c4Dialogue('dream',()=>{});}
    else{c4Step=1;c4Place('home',740,262,'down');sergeyBedPose='lying';$('clock').textContent='08:30 · ДОМ';c4Shake=.9;c4PendingCall='call';c4Timer=0;showToast('ДЗЫНЬ-ДЗЫНЬ! Звонит телефон.',2.5);}
   },second?'Сон':'Ночь');
   if(second)c4Step=5.5;return;
  }
  if((c4Step===2||c4Step===6)&&d(c2ApartmentDoor)<130){
   const final=c4Step===6;
   c4Transition(()=>{
    c4Place('poolOutside',120,650,'right');$('clock').textContent=final?'10:00 · БАССЕЙН':'09:00 · БАССЕЙН';
    if(final){c4Step=7;c4SetupMeeting();c4SetObjective('Подойдите к друзьям у входа · E');}
    else{c4Step=3;C4_RUSYA.visible=true;C4_RUSYA.x=760;C4_RUSYA.y=580;C4_RUSYA.dir='left';c4SetObjective('Руся ждёт у входа в бассейн · E — поговорить');}
   },'Бассейн');return;
  }
  if(c4Step===2||c4Step===6){showToast('Входная дверь — слева внизу.',2);return;}
 }
 if(c4Scene==='poolOutside'){
  if(c4Step===3&&d(C4_RUSYA)<130){c4Dialogue('meet',()=>{c4Step=31;c4RusyaFollow=true;c4SetObjective('Зайдите в бассейн · E у дверей');});return;}
  if(c4Step===31&&Math.abs(p.x-700)<90&&p.y<600){c4Transition(()=>{c4Place('pool',140,860,'up');C4_RUSYA.x=200;C4_RUSYA.y=870;c4Step=4;
   c4Dialogue('lane',()=>{});c4SetObjective(`Переоденьтесь в раздевалке, найдите все забытые вещи и обгоните Русю на 4-й дорожке`);});return;}
  if(c4Step===7){const friend=[actors.abdu,actors.nikita,C3_JONI,C4_RUSYA].find(a=>a.visible&&d(a)<140);if(friend){c4Dialogue('meetAll',()=>c4Transition(()=>{c4Ended=true;$('ending-card').style.display='flex';$('ending-card').querySelector('.eyebrow').textContent='ГЛАВА 4';$('ending-card').querySelector('h2').textContent='Глава 4 завершена';$('ending-card').querySelector('p').innerHTML='Друзья едут к Джони на дачу. Продолжение — в главе 5.'+storySummaryHTML();$('continue-chapter2').style.display='none';$('continue-chapter4').style.display='none';$('continue-chapter5').style.display='';$('continue-chapter5').textContent='ПРОДОЛЖИТЬ · ГЛАВА 5';$('continue-other').style.display='none';},'Едем на шашлыки'));return;}}
 }
 if(c4Scene==='pool'&&c4Step===4){
  const egg=C4_EGGS.find(e=>(e.scene||'pool')==='pool'&&!c4EggsFound.has(e.id)&&!!e.water===c4Swimming&&d(e)<(e.water?70:95));
  if(egg){if(egg.water)c4x.diveT=.8;c4EggsFound.add(egg.id);playSfx('pickup');showToast(`${egg.text} (${c4EggsFound.size}/${C4_EGGS.length})`,4);c4CheckPoolDone();return;}
  if(!c4Swimming&&!c4SwimDone&&d(C4_LANE4_START)<110){c4Swimming=true;c4xStartRace();p.x=C4_POOL.x+30;p.y=C4_LANE4.y0+C4_LANE_H/2-22;p.dir='right';clearKeys();showToast('Плывите вправо по 4-й дорожке (D). E — нырнуть за вещью на дне.',3.5);return;}
 }
}
function c4SetupMeeting(){
 actors.abdu.visible=true;actors.abdu.x=640;actors.abdu.y=585;actors.abdu.dir='left';
 actors.nikita.visible=true;actors.nikita.x=720;actors.nikita.y=600;actors.nikita.dir='left';
 C3_JONI.visible=true;C3_JONI.x=800;C3_JONI.y=575;C3_JONI.dir='left';
 C4_RUSYA.visible=true;C4_RUSYA.x=880;C4_RUSYA.y=600;C4_RUSYA.dir='left';c4RusyaFollow=false;
}

// ---------- drawing ----------
function c4Draw(){
 ctx.imageSmoothingEnabled=false;ctx.fillStyle='#111';ctx.fillRect(0,0,W,H);
 if(c4Ended){return;}
 const sx=c4Shake>0?(Math.random()-.5)*14*c4Shake:0,sy=c4Shake>0?(Math.random()-.5)*10*c4Shake:0;
 ctx.save();ctx.translate(Math.round(W/2-c4Camera.x+sx),Math.round(H/2-c4Camera.y+sy));
 if(c4Scene==='home'){c2Scene='apartment';c2DrawApartment();c4DrawPhone();}
 else if(c4Scene==='poolOutside')c4DrawPoolOutside();
 else if(c4Scene==='pool'){c4DrawPool();c4xDrawPool();}
 else if(c4Scene==='locker')c4xDrawLocker();
 else if(c4Scene==='dream')c4DrawDream();
 ctx.restore();
 if(c4Scene==='dream'){c4DrawFogOverlay();c4xDrawDarkness();const p=actors.sergey;if(p.x>2900){const [fx,fy]=c4FigurePos();ctx.save();ctx.translate(Math.round(W/2-c4Camera.x),Math.round(H/2-c4Camera.y));ctx.globalAlpha=Math.min(.85,(p.x-2900)/700);c4DrawShadowFigure(fx,fy,p.x);ctx.restore();}}
 if(c4Scene==='home'&&c4Step>=1&&c4Step<2||c4PendingCall){ctx.fillStyle='rgba(255,240,200,.08)';ctx.fillRect(0,0,W,H);}
 if((c4Scene==='pool'||c4Scene==='locker')&&c4Step===4){ctx.fillStyle='rgba(8,20,28,.78)';ctx.fillRect(W-238,74,220,54);ctx.fillStyle='#eaf6f6';ctx.font='bold 13px Arial';ctx.textAlign='left';ctx.fillText(`Забытые вещи: ${c4EggsFound.size}/${C4_EGGS.length}`,W-226,96);ctx.fillText(`Гонка с Русей: ${c4SwimDone?'✓':'—'}`,W-226,116);}
 if(c4Flash>0){ctx.fillStyle=`rgba(255,255,255,${c4Flash})`;ctx.fillRect(0,0,W,H);}
 if(c4FadePhase){const a=c4FadeAlpha();ctx.fillStyle=`rgba(0,0,0,${a})`;ctx.fillRect(0,0,W,H);if(c4FadeCaption){ctx.globalAlpha=a;ctx.fillStyle='#edf0e9';ctx.font='bold 22px Arial';ctx.textAlign='center';ctx.fillText(c4FadeCaption,W/2,H/2);ctx.globalAlpha=1;}}
 c4UpdateHint();
}
function c4DrawPhone(){
 // A small phone on the chest of drawers buzzes while it rings.
 const ring=c4PendingCall?Math.sin(elapsed*40)*2:0;ctx.save();ctx.translate(844+ring,262);
 ctx.fillStyle='#1d2226';ctx.fillRect(-9,-15,18,30);ctx.fillStyle=c4PendingCall?'#9fe3ff':'#33424a';ctx.fillRect(-6,-11,12,20);ctx.restore();
 if(c4PendingCall){ctx.fillStyle='#fff6cf';ctx.font='bold 13px Arial';ctx.textAlign='center';ctx.fillText('♪ ДЗЫНЬ!',844,236-Math.abs(Math.sin(elapsed*8))*4);}
}
function c4Label(x,y,text){ctx.font='bold 11px Arial';const tw=ctx.measureText(text).width+18;ctx.fillStyle='rgba(12,20,24,.8)';ctx.fillRect(x-tw/2,y-15,tw,21);ctx.fillStyle='#fff2cf';ctx.textAlign='center';ctx.fillText(text,x,y);}
function c4DrawPoolOutside(){
 const S=C4_SIZE.poolOutside;
 c2FillPattern('town_grass_tile',0,0,S.w,S.h,'#4d6c48');
 c2FillPattern('town_pavement_tile',0,520,S.w,110,'#858b89');
 c2FillPattern('town_road_tile',0,630,S.w,170,'#4b5050');
 ctx.fillStyle='rgba(235,230,200,.7)';for(let x=20;x<S.w;x+=90)ctx.fillRect(x,712,46,5);
 // Pool building: white tiled facade, Uzbek-style blue mosaic band and arched windows.
 const bx=250,by=40,bw=900,bh=480;
 ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(bx+8,by+10,bw,bh);
 ctx.fillStyle='#e9ece6';ctx.fillRect(bx,by,bw,bh);
 ctx.strokeStyle='rgba(150,160,160,.35)';ctx.lineWidth=1;for(let y=by;y<by+bh;y+=16){ctx.beginPath();ctx.moveTo(bx,y);ctx.lineTo(bx+bw,y);ctx.stroke();}for(let x=bx;x<bx+bw;x+=24){ctx.beginPath();ctx.moveTo(x,by);ctx.lineTo(x,by+bh);ctx.stroke();}
 c4Mosaic(bx,by+18,bw,34);
 for(let i=0;i<7;i++){const wx=bx+52+i*124;if(i===3)continue;c4ArchWindow(wx,by+90,66,150,'#a9d4e6');c4Diamond(wx+33,by+290,22);}
 // Entrance: double glass doors under a canopy and the sign.
 ctx.fillStyle='#2f6f9a';ctx.fillRect(bx+380,by+60,140,40);ctx.fillStyle='#fff';ctx.font='bold 20px Arial';ctx.textAlign='center';ctx.fillText('БАССЕЙН',bx+450,by+88);
 ctx.fillStyle='#8a929a';ctx.fillRect(bx+372,by+330,156,14);
 ctx.fillStyle='#55616a';ctx.fillRect(bx+390,by+344,120,136);ctx.fillStyle='#bfe2ef';ctx.fillRect(bx+398,by+352,48,122);ctx.fillRect(bx+454,by+352,48,122);
 ctx.fillStyle='rgba(255,255,255,.45)';ctx.fillRect(bx+404,by+358,6,100);ctx.fillRect(bx+460,by+358,6,100);
 ctx.fillStyle='#9aa1a4';ctx.fillRect(bx+360,by+480,180,10);
 // Trees, benches and lamps reuse the Chapter 2 town sprites.
 const props=[['soviet_tree_poplar_1',120,520,1.8],['soviet_tree_poplar_2',200,520,1.7],['soviet_tree_poplar_3',1230,520,1.8],['soviet_tree_poplar_1',1310,520,1.7]];
 const items=[];
 for(const [k,x,y,s] of props)items.push({y,draw:()=>{const im=chapter2Imgs[k];if(im&&im.complete&&im.naturalWidth)ctx.drawImage(im,x-im.width*s/2,y-im.height*s,im.width*s,im.height*s);}});
 items.push({y:600,draw:()=>c2DrawSprite('town_bench',280,560,92,48)});items.push({y:600,draw:()=>c2DrawSprite('town_bench',1040,560,92,48)});
 items.push({y:560,draw:()=>c2DrawSprite('town_lamp',600,470,48,92)});items.push({y:560,draw:()=>c2DrawSprite('town_lamp',820,470,48,92)});
 c4AddActors(items);
 items.sort((a,b)=>a.y-b.y);for(const it of items)it.draw();
 if(c4Step===31)c4Label(700,500,'ВОЙТИ · E');
}
function c4Mosaic(x,y,w,h){for(let yy=0;yy<h;yy+=8)for(let xx=0;xx<w;xx+=8){const k=((xx/8)+(yy/8)*3)%5;ctx.fillStyle=['#1f5f8b','#3f8fc0','#e9ece6','#2a7aa8','#9cd0e6'][k];ctx.fillRect(x+xx,y+yy,8,8);}}
function c4Diamond(cx,cy,r){ctx.fillStyle='#5e9fd0';ctx.beginPath();ctx.moveTo(cx,cy-r);ctx.lineTo(cx+r,cy);ctx.lineTo(cx,cy+r);ctx.lineTo(cx-r,cy);ctx.closePath();ctx.fill();ctx.fillStyle='#9cd0e6';ctx.fillRect(cx-4,cy-4,8,8);}
function c4ArchWindow(x,y,w,h,glass){ctx.fillStyle='#c7cdd0';ctx.beginPath();ctx.moveTo(x-5,y+h+5);ctx.lineTo(x-5,y+w/2);ctx.arc(x+w/2,y+w/2,w/2+5,Math.PI,0);ctx.lineTo(x+w+5,y+h+5);ctx.closePath();ctx.fill();
 ctx.fillStyle=glass;ctx.beginPath();ctx.moveTo(x,y+h);ctx.lineTo(x,y+w/2);ctx.arc(x+w/2,y+w/2,w/2,Math.PI,0);ctx.lineTo(x+w,y+h);ctx.closePath();ctx.fill();
 ctx.fillStyle='#e8eef0';ctx.fillRect(x+w/2-2,y+6,4,h-6);for(let k=1;k<4;k++)ctx.fillRect(x,y+w/2+k*(h-w/2)/4,w,3);
 ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillRect(x+6,y+w/2,5,h-w/2-6);}
function c4AddActors(items){
 const p=actors.sergey;
 for(const [name,a] of [['abdu',actors.abdu],['nikita',actors.nikita]])if(a.visible)items.push({y:a.y+34,draw:()=>drawActor(name,a)});
 if(C3_JONI.visible&&c4Scene==='poolOutside')items.push({y:C3_JONI.y+58,draw:()=>c3DrawJoni(C3_JONI.x,C3_JONI.y,1.18,C3_JONI.dir,C3_JONI.walkPhase,C3_JONI.moving)});
 if(C4_RUSYA.visible)items.push({y:C4_RUSYA.y+34,draw:()=>drawActor('rusya',C4_RUSYA)});
 if(!(c4Scene==='pool'&&c4Swimming))items.push({y:p.y+34,draw:()=>drawActor('sergey',p)});
}
function c4DrawPool(){
 const S=C4_SIZE.pool,P=C4_POOL;
 // Deck: light tiles.
 ctx.fillStyle='#9fabad';ctx.fillRect(0,0,S.w,S.h);
 for(let y=240;y<S.h;y+=28)for(let x=0;x<S.w;x+=28){ctx.fillStyle=((x+y)/28)%2?'#bfc8c9':'#b2bcbe';ctx.fillRect(x,y,27,27);}
 // Back wall: white tiles, arched windows, blue mosaic diamonds.
 // Wall: muted grey-blue tiles with visible grout and soft shading from the ceiling, not flat white.
 const wg=ctx.createLinearGradient(0,0,0,240);wg.addColorStop(0,'#aeb9bd');wg.addColorStop(1,'#c9d2d3');ctx.fillStyle=wg;ctx.fillRect(0,0,S.w,240);
 ctx.fillStyle='rgba(90,105,112,.28)';for(let y=0;y<240;y+=14)ctx.fillRect(0,y,S.w,1);for(let y=0;y<240;y+=14)for(let x=(y/14)%2*10;x<S.w;x+=20)ctx.fillRect(x,y,1,14);
 ctx.fillStyle='rgba(255,255,255,.08)';for(let x=0;x<S.w;x+=40)ctx.fillRect(x+2,2,16,236);
 // Blue tile band along the bottom of the wall.
 c4Mosaic(0,206,S.w,24);
 for(let i=0;i<10;i++){const wx=70+i*145;c4ArchWindow(wx,40,60,160,'#bfe0ec');c4Diamond(wx+132,130,20);}
 ctx.fillStyle='#7f8d92';ctx.fillRect(0,232,S.w,10);
 // Pennant flags strung across the hall.
 for(const [y0,y1] of [[70,120],[150,100]]){ctx.strokeStyle='#5b6266';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,y0);ctx.lineTo(S.w,y1);ctx.stroke();
  for(let x=20;x<S.w;x+=56){const y=y0+(y1-y0)*x/S.w,sw=Math.sin(elapsed*2+x)*2;ctx.fillStyle=(x/56)%2<1?'#e2456b':'#4b3c8c';ctx.beginPath();ctx.moveTo(x-12,y);ctx.lineTo(x+12,y);ctx.lineTo(x+sw,y+30);ctx.closePath();ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(x-3,y+5,6,6);}}
 // Green stands on the left.
 for(let r=0;r<5;r++){const y=260+r*50;ctx.fillStyle='#cdd4d5';ctx.fillRect(30,y,290,50);ctx.fillStyle='#98a4a7';ctx.fillRect(30,y+44,290,6);
  for(let x=44;x<310;x+=30){ctx.fillStyle='#2f9a4b';ctx.beginPath();ctx.roundRect(x,y+8,22,26,6);ctx.fill();ctx.fillStyle='#46c165';ctx.fillRect(x+3,y+10,16,6);}}
 // Pool: gutter, blue mosaic bottom, lane markings, shimmering water and lane ropes.
 ctx.fillStyle='#dfe5e5';ctx.fillRect(P.x-14,P.y-14,P.w+28,P.h+28);ctx.fillStyle='#2a6fa8';ctx.fillRect(P.x-4,P.y-4,P.w+8,P.h+8);
 for(let y=P.y;y<P.y+P.h;y+=12)for(let x=P.x;x<P.x+P.w;x+=12){ctx.fillStyle=((x*7+y*3)/12)%3<1?'#2f80c0':'#2b76b6';ctx.fillRect(x,y,11,11);}
 for(let i=0;i<P.lanes;i++){const cy=P.y+i*C4_LANE_H+C4_LANE_H/2;ctx.fillStyle='#173f6e';ctx.fillRect(P.x+40,cy-4,P.w-80,8);ctx.fillRect(P.x+40,cy-22,8,44);ctx.fillRect(P.x+P.w-48,cy-22,8,44);}
 const lake=worldImgs.lake_water;if(lake&&lake.complete&&lake.naturalWidth){ctx.save();ctx.globalAlpha=.16;const pat=getWorldPattern('lake_water');ctx.translate(Math.sin(elapsed*.4)*12,0);ctx.fillStyle=pat;ctx.fillRect(P.x-12,P.y,P.w+24,P.h);ctx.restore();}
 for(let i=0;i<40;i++){const x=P.x+((i*137+elapsed*30)%P.w),y=P.y+((i*71)%P.h);ctx.strokeStyle='rgba(220,250,255,.22)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,8+(i%4)*3,.2,2.2);ctx.stroke();}
 // Underwater easter eggs show through the water.
 for(const e of C4_EGGS)if(e.water&&!c4EggsFound.has(e.id))c4DrawEgg(e,true);
 for(let i=1;i<P.lanes;i++){const y=P.y+i*C4_LANE_H;for(let x=P.x;x<P.x+P.w;x+=14){const c=i===3||i===4?(x<P.x+90||x>P.x+P.w-90?'#d33b3b':(x/14)%2<1?'#2c58b8':'#f3c43a'):(x<P.x+90||x>P.x+P.w-90?'#d33b3b':(x/14)%2<1?'#2c58b8':'#e9edf0');ctx.fillStyle=c;ctx.beginPath();ctx.arc(x+7,y,5,0,Math.PI*2);ctx.fill();}}
 ctx.fillStyle='#fff';ctx.font='bold 14px Arial';ctx.textAlign='center';for(let i=0;i<P.lanes;i++){ctx.fillStyle='#e9eef0';ctx.fillRect(P.x-38,P.y+i*C4_LANE_H+18,28,40);ctx.fillStyle='#1d3f63';ctx.fillText(String(i+1),P.x-24,P.y+i*C4_LANE_H+44);}
 // Ladders on the right side.
 for(const ly of [P.y+60,P.y+P.h-80]){ctx.strokeStyle='#c7ced3';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(P.x+P.w+18,ly);ctx.lineTo(P.x+P.w-6,ly+10);ctx.lineTo(P.x+P.w-6,ly+40);ctx.moveTo(P.x+P.w+18,ly+22);ctx.lineTo(P.x+P.w-6,ly+32);ctx.stroke();}
 // Swimming Sergey: head and shoulders above the water.
 if(c4Swimming){const p=actors.sergey,im=imgs.sergey_right,bob=Math.sin(elapsed*6)*2;ctx.save();ctx.translate(p.x,p.y+bob);
  ctx.strokeStyle='rgba(230,250,255,.7)';ctx.lineWidth=2;for(let i=0;i<2;i++){const r=14+((elapsed*20+i*10)%16);ctx.globalAlpha=1-((elapsed*20+i*10)%16)/16;ctx.beginPath();ctx.ellipse(0,18,r,r*.4,0,0,Math.PI*2);ctx.stroke();}ctx.globalAlpha=1;
  if(im&&im.complete&&im.naturalWidth){const h=78,w=h*im.naturalWidth/im.naturalHeight;ctx.drawImage(im,0,0,im.naturalWidth,im.naturalHeight*.48,-w/2,-24,w,h*.48);}
  const a=Math.sin(elapsed*7);ctx.fillStyle='#d9b08c';ctx.beginPath();ctx.ellipse(-14+a*8,10,7,5,0,0,Math.PI*2);ctx.ellipse(16-a*8,12,7,5,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='rgba(120,200,235,.55)';ctx.fillRect(-24,16,48,7);ctx.restore();drawName(p.x,p.y-30,'СЕРГЕЙ');}
 // Deck items and characters, depth sorted.
 const items=[];
 for(const e of C4_EGGS)if(!e.water&&(e.scene||'pool')==='pool'&&!c4EggsFound.has(e.id))items.push({y:e.y,draw:()=>e.id==='sunglasses'?c4xDrawExtraEgg(e):c4DrawEgg(e,false)});
 c4AddActors(items);
 items.sort((a,b)=>a.y-b.y);for(const it of items)it.draw();
 // Entrance door bottom-left and the lane 4 start marker.
 ctx.fillStyle='#6d7b82';ctx.fillRect(90,900,110,20);
 if(c4Step===4&&!c4SwimDone&&!c4Swimming)c4Label(C4_LANE4_START.x,C4_LANE4_START.y-10,'4-Я ДОРОЖКА · E');
 const p=actors.sergey;const near=C4_EGGS.find(e=>(e.scene||'pool')==='pool'&&!c4EggsFound.has(e.id)&&!!e.water===c4Swimming&&Math.hypot(p.x-e.x,p.y-e.y)<(e.water?70:95));
 if(near)c4Label(near.x,near.y-26,near.water?'НЫРНУТЬ · E':'ОСМОТРЕТЬ · E');
}
function c4DrawEgg(e,under){
 ctx.save();ctx.translate(e.x,e.y+(under?Math.sin(elapsed*1.5+e.x)*2:0));if(under)ctx.globalAlpha=.72;
 if(e.id==='glasses'){ctx.strokeStyle='#1a1a1a';ctx.lineWidth=3;ctx.beginPath();ctx.arc(-9,0,7,0,Math.PI*2);ctx.arc(9,0,7,0,Math.PI*2);ctx.moveTo(-2,0);ctx.lineTo(2,0);ctx.stroke();ctx.fillStyle='rgba(180,230,255,.5)';ctx.beginPath();ctx.arc(-9,0,5,0,Math.PI*2);ctx.arc(9,0,5,0,Math.PI*2);ctx.fill();}
 else if(e.id==='pants'){ctx.fillStyle='#d94f8a';ctx.beginPath();ctx.moveTo(-14,-8);ctx.lineTo(14,-8);ctx.lineTo(3,8);ctx.lineTo(-3,8);ctx.closePath();ctx.fill();ctx.fillStyle='#ffd1e4';ctx.fillRect(-14,-9,28,3);}
 else if(e.id==='hat'){if(typeof drawHat==='function'){ctx.translate(-e.x,-e.y);drawHat(e.x,e.y);}}
 else if(e.id==='bottle'){ctx.fillStyle='#846a45';ctx.fillRect(-5,-16,10,24);ctx.fillStyle='#c7b18a';ctx.fillRect(-3,-22,6,7);}
 else if(e.id==='apple'){c3Img('apple',0,-6,22,22);if(!(c3FarmImgs.apple&&c3FarmImgs.apple.complete)){ctx.fillStyle='#d23b2e';ctx.beginPath();ctx.arc(0,-6,8,0,Math.PI*2);ctx.fill();}}
 else if(e.id==='badge'){ctx.fillStyle='#d6b96d';ctx.fillRect(-7,-7,14,14);ctx.fillStyle='#695b38';ctx.fillRect(-3,-3,6,6);}
 ctx.restore();
}
// Fogcore dream: an endless empty street of grey abandoned houses.
const C4_DREAM_HOUSES=[];for(let i=0;i<26;i++)C4_DREAM_HOUSES.push({x:40+i*168,kind:i%3===1?'panel':'house',v:(i%3)+1,top:i%2===0});
// The grey street is rendered ONCE into an offscreen canvas (grayscale filters are far too slow per frame),
// then each frame only the visible slice is copied. Built lazily once the textures have loaded.
let c4DreamCache=null;
function c4BuildDreamCache(){
 const need=[worldImgs.dirt_tile,worldImgs.asphalt_tile,worldImgs.house_1,worldImgs.house_2,worldImgs.house_3,worldImgs.lamp,chapter2Imgs.soviet_panel_low];
 if(need.some(im=>!im||!im.complete||!im.naturalWidth))return null;
 const S=C4_SIZE.dream,c=document.createElement('canvas');c.width=S.w;c.height=S.h;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
 g.fillStyle='#3c3f40';g.fillRect(0,0,S.w,S.h);
 g.filter='grayscale(1) brightness(.55) contrast(1.05)';
 for(const [im,y,h] of [[worldImgs.dirt_tile,0,400],[worldImgs.asphalt_tile,400,220],[worldImgs.dirt_tile,620,80]]){g.fillStyle=g.createPattern(im,'repeat');g.fillRect(0,y,S.w,h);}
 g.filter='none';g.fillStyle='rgba(200,200,190,.22)';for(let x=0;x<S.w;x+=110)g.fillRect(x,508,60,5);
 g.filter='grayscale(1) brightness(.42) contrast(1.15)';
 for(const h of C4_DREAM_HOUSES){if(h.kind==='panel')g.drawImage(chapter2Imgs.soviet_panel_low,h.x-10,170,200,200);else g.drawImage(worldImgs['house_'+h.v],h.x,190,170,190);}
 g.filter='grayscale(1) brightness(.5)';for(let i=0;i<14;i++)g.drawImage(worldImgs.lamp,150+i*310,330,48,96);
 c4xBakeDream(g);
 g.filter='none';g.fillStyle='rgba(10,10,12,.55)';for(const h of C4_DREAM_HOUSES){g.fillRect(h.x+30,250,22,18);g.fillRect(h.x+110,256,20,16);}
 return c;
}
function c4DrawDream(){
 if(!c4DreamCache)c4DreamCache=c4BuildDreamCache();
 const S=C4_SIZE.dream,x0=Math.max(0,Math.floor(c4Camera.x-W/2-4)),w=Math.min(S.w-x0,W+8);
 if(c4DreamCache)ctx.drawImage(c4DreamCache,x0,0,w,S.h,x0,0,w,S.h);else{ctx.fillStyle='#3c3f40';ctx.fillRect(0,0,S.w,S.h);}
 // Flickering street lamps (only the light is animated).
 for(let i=0;i<14;i++){const x=150+i*310;if(x<x0-60||x>x0+w+60)continue;if(i%4===2&&Math.sin(elapsed*13+i)>.2){ctx.fillStyle='rgba(255,240,200,.25)';ctx.beginPath();ctx.arc(x+24,340,40,0,Math.PI*2);ctx.fill();}}
 const p=actors.sergey,items=[];
 if(p.x>2900){const [fx,fy]=c4FigurePos();items.push({y:fy+34,draw:()=>c4DrawShadowFigure(fx,fy,p.x)});}
 items.push({y:p.y+34,draw:()=>drawActor('sergey',p)});
 items.sort((a,b)=>a.y-b.y);for(const it of items)it.draw();
 c4xDrawDreamWorld();
}
function c4FigurePos(){const p=actors.sergey,rush=c4DreamPhase===2?Math.min(1,c4DreamTimer/1.6):0;return [4060-rush*(4060-p.x-90),470];}
function c4DrawShadowFigure(x,y,px){
 // A person in a black hooded robe, about Sergey's height (feet at y+35, top of hood near y-46):
 // two legs, a robe to the knees, shoulders wider than the hood, hanging sleeves and a void instead of a face.
 const reveal=Math.min(1,Math.max(0,(px-2900)/600)),sw=Math.sin(elapsed*1.7)*1.2,rim='rgba(85,85,98,.75)';
 ctx.save();ctx.globalAlpha*=.25+reveal*.7+Math.sin(elapsed*9)*.04;
 for(let i=0;i<6;i++){const a=elapsed*1.3+i;ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.arc(x+Math.sin(a)*22,y+30-((elapsed*22+i*14)%70),6+i%3*3,0,Math.PI*2);ctx.fill();}
 ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(x+2,y+36,15,5,0,0,Math.PI*2);ctx.fill();
 const shape=(pts,fill)=>{ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);for(let k=1;k<pts.length;k++)ctx.lineTo(pts[k][0],pts[k][1]);ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=rim;ctx.lineWidth=1.2;ctx.stroke();};
 // legs and feet below the hem
 shape([[x-9,y+14],[x-2,y+14],[x-2,y+33],[x-10,y+34]],'#050506');shape([[x+2,y+14],[x+9,y+14],[x+10,y+34],[x+2,y+33]],'#050506');
 // robe body: shoulders, waist, flared hem
 shape([[x-21,y-9],[x+21,y-9],[x+17,y+3],[x+20+sw,y+19],[x-20+sw,y+19],[x-17,y+3]],'#08080a');
 ctx.strokeStyle='rgba(40,40,48,.9)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,y-6);ctx.lineTo(x+sw*.5,y+19);ctx.stroke();
 // sleeves hanging at the sides with dark hands
 shape([[x-21,y-9],[x-16,y-6],[x-18,y+12],[x-26,y+12]],'#08080a');shape([[x+21,y-9],[x+16,y-6],[x+18,y+12],[x+26,y+12]],'#08080a');
 ctx.fillStyle='#111114';ctx.fillRect(x-24,y+12,5,5);ctx.fillRect(x+19,y+12,5,5);
 // hood: narrower than the shoulders, rising to a soft point
 ctx.beginPath();ctx.moveTo(x-15,y-6);ctx.quadraticCurveTo(x-18,y-32,x-3,y-45);ctx.quadraticCurveTo(x+2,y-48,x+5,y-44);ctx.quadraticCurveTo(x+18,y-32,x+15,y-6);ctx.closePath();ctx.fillStyle='#060607';ctx.fill();ctx.strokeStyle=rim;ctx.lineWidth=1.2;ctx.stroke();
 // the face: nothing but darkness
 ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(x,y-24,8,10,0,0,Math.PI*2);ctx.fill();
 ctx.strokeStyle='rgba(110,110,120,.45)';ctx.beginPath();ctx.ellipse(x,y-24,9,11,0,Math.PI*1.1,Math.PI*1.9);ctx.stroke();
 ctx.restore();
 if(reveal>.4){ctx.fillStyle='rgba(200,200,205,'+(reveal*.6)+')';ctx.font='bold 9px Arial';ctx.textAlign='center';ctx.fillText('???',x,y-58);}
}
// Fog sprites are pre-rendered once: one soft fog bank and one big vision mask.
let c4FogBlob=null,c4FogMask=null;
function c4MakeFogSprites(){
 c4FogBlob=document.createElement('canvas');c4FogBlob.width=c4FogBlob.height=440;let g=c4FogBlob.getContext('2d');
 let gr=g.createRadialGradient(220,220,10,220,220,220);gr.addColorStop(0,'rgba(190,192,190,.28)');gr.addColorStop(1,'rgba(190,192,190,0)');g.fillStyle=gr;g.fillRect(0,0,440,440);
 c4FogMask=document.createElement('canvas');c4FogMask.width=W*2;c4FogMask.height=H*2;g=c4FogMask.getContext('2d');
 gr=g.createRadialGradient(W,H,60,W,H,430);gr.addColorStop(0,'rgba(150,152,150,0)');gr.addColorStop(.6,'rgba(150,152,150,.55)');gr.addColorStop(1,'rgba(120,122,120,.92)');g.fillStyle=gr;g.fillRect(0,0,W*2,H*2);
}
function c4DrawFogOverlay(){
 if(!c4FogBlob)c4MakeFogSprites();
 for(let i=0;i<9;i++){const x=((i*260-elapsed*(14+i*3))%(W+400))-200,y=120+((i*97)%380);ctx.drawImage(c4FogBlob,x-220,y-220);}
 const p=actors.sergey,sx=p.x-c4Camera.x+W/2,sy=p.y-c4Camera.y+H/2;
 ctx.drawImage(c4FogMask,Math.round(sx-W),Math.round(sy-H));
 ctx.fillStyle='rgba(20,22,25,.18)';ctx.fillRect(0,0,W,H);
}
function c4UpdateHint(){
 let h='WASD / стрелки — движение · E — взаимодействовать';
 if(c4PendingCall)h='Звонит телефон...';
 else if(c4Scene==='home')h=(c4Step===0||c4Step===5)?'Кровать — в спальне справа · E':(c4Step===2||c4Step===6)?'Входная дверь — внизу слева · E':h;
 else if(c4Scene==='poolOutside')h=c4Step===3?'Подойдите к Русе · E':c4Step===31?'Двери бассейна — по центру здания · E':c4Step===7?'Подойдите к друзьям · E':h;
 else if(c4Scene==='locker')h=c4x.changed?'Переоделись. Выход в зал — внизу слева · E':'Ваш шкафчик — №4 · E';
 else if(c4Scene==='pool')h=c4Swimming?'D — плыть вперёд · W/S — держаться дорожки · E — нырнуть за вещью':`Забытые вещи ${c4EggsFound.size}/${C4_EGGS.length} · `+(c4x.changed?`гонка с Русей ${c4SwimDone?'✓':'— 4-я дорожка слева, E'}`:'сначала переоденьтесь в раздевалке (дверь слева)');
 else if(c4Scene==='dream')h=c4DreamPhase>=2?'...':c4x.battery<=0?'Фонарик сел... ищите батарейки (мерцают в темноте)':'Идите по улице. На развилках читайте таблички · фонарик светит туда, куда вы смотрите';
 $('hint').textContent=h;
}
function c4MusicKey(){return c4Scene==='dream'?'ch4_dream':(c4Scene==='pool'||c4Scene==='locker')?'music_lake':c4Scene==='poolOutside'?'ch2_neighborhood':'ch2_apartment';}
