// Part 2 · Chapter 4 «Чужие проступки» (prefix p24). Plan approved by the author: docs/PART2_STORY_DRAFT.md; dialogue drafts: chapters/part2/ch4-dialogues.js.
// Stages (each one is a checkpoint):
//  quarrel - the bench in the park: old grudges come out, Nikita leaves;
//  rusya   - Sergey finds Rusya and walks through his frozen memory (the dacha, the kidnapping);
//  joni    - the same with Joni (the fight in the dacha yard); Joni believes Nikita afterwards;
//  flat    - Sergey's own memory is planted too; behind the glass he sees Nagrada at work (src/part2-ch4-edit.js, prefix p24e);
//  abdu    - Abdu's memory: 1000 sum, nothing is wrong there, the debt is real;
//  stash   - as Nikita: find the hidden money in the yard, give it back at the gate;
//  dream   - as Nikita: the winter forest (src/part2-ch4-dream.js, prefix p24d);
//  gather  - the bench again: who believes Nikita;   father - the last scene;   end.
// Frozen memories: src/part2-ch4-memory.js (prefix p24m). The street and the house are drawn by chapter 1 with a stand-in p21.
// Result for chapter 5: p24.trust {rusya,joni,abdu}, kept in the save and in localStorage 'pgsn-p2-trust'.
'use strict';
const P24_D=window.PART2_CH4_DIALOGUES||{};
// who: the hero who speaks the chosen line (choices belong to Sergey by default)
function p24Say(key,cb,who){const q=parseDialogueText(P24_D[key]||'Система: Диалог пока не добавлен.');if(who)for(const l of q)if(l.choice)l.speaker=who;beginDialogueQueue(q,cb||(()=>{}));}
let p24=null;
const P24_STAGE_NAMES={quarrel:'Ссора',rusya:'Память Руси',joni:'Память Джони',flat:'Память Сергея',abdu:'Память Абду',stash:'Тысяча сум',dream:'Лес',gather:'Сбор',father:'Папа',end:'Конец главы'};
const P24_ORDER=['quarrel','rusya','joni','flat','abdu','stash','dream','gather','father'];
const P24_NAMES={rusya:'РУСЯ',joni:'ДЖОНИ',abdu:'АБДУГУДБАЙ'};
// where the friends wait (moved to the nearest free spot on a lane by p22FreeNear)
const P24_WAIT_RAW={rusya:{x:1500,y:-1180},joni:{x:1960,y:765},abdu:{x:1420,y:1790}};let P24_WAIT=null;
// places where Nikita looks for the money (hero centres); only «green» is right
const P24_STASH={tapchan:{x:1235,y:1548},garage:P21_SPOTS.garage,back:P21_SPOTS.back,green:P21_SPOTS.green};
const P24_GATE={x:1600,y:P21_GATE.y+45};
const P24_BENCH=P21_OSM.benches[0];

function p24After(fn,ms){p24.timers.push({t:ms/1000,fn});}
function p24Timers(dt){for(const t of p24.timers.slice()){t.t-=dt;if(t.t<=0){p24.timers.splice(p24.timers.indexOf(t),1);if(part2Active&&p2.chapter==='ch4')t.fn();}}}
function p24Obj(){p2RefreshObjective();}
function p24Lead(){return p24&&p24.lead==='nikita'?actors.nikita:p24.s;}
function p24Flag(k,v){story.flags[k]=v;storySave();}
function p24Trust(){
 const t={joni:true,rusya:(p24.clues.rusya||0)>=3&&storyFlag('p24rusya')==='soft',abdu:storyFlag('p24abdu')==='honest'};
 p24.trust=t;p24Flag('rusyatrust',t.rusya?'yes':'no');p24Flag('abdutrust',t.abdu?'yes':'no');
 try{localStorage.setItem('pgsn-p2-trust',JSON.stringify(t));}catch(e){}return t;
}

// ---------- start / stages ----------
function p24Start(data){
 p24={stage:'quarrel',step:'',scene:'yard',lead:'sergey',s:p22Hero('sergey','СЕРГЕЙ',0,0),npc:{},timers:[],t:0,sit:null,clues:{rusya:0,joni:0},trust:null,mem:null,d:null,looked:{},father:null};
 if(data&&data.clues)Object.assign(p24.clues,data.clues);
 if(!P24_WAIT){P24_WAIT={};for(const k in P24_WAIT_RAW)P24_WAIT[k]=p22FreeNear(P24_WAIT_RAW[k]);}
 p24Flag('p24route',p2.route==='bad'?'bad':'good');
 const st=data&&P24_ORDER.includes(data.stage)?data.stage:'quarrel';
 p24Enter(st);p2FadeIn(1.6,st==='quarrel'?'ЧУЖИЕ ПРОСТУПКИ':'');
}
function p24Stop(){if(p24)p24.timers=[];$('ui-ask').style.display='none';}
function p24Enter(st){
 p24.timers=[];p24.stage=st;p24.step='';p24.npc={};p24.sit=null;p24.mem=null;p24.d=null;p24.e=null;p24.father=null;p2.night=0;
 ({quarrel:p24EnterQuarrel,rusya:()=>p24EnterFriend('rusya'),joni:()=>p24EnterFriend('joni'),flat:p24EnterFlat,abdu:()=>p24EnterFriend('abdu'),stash:p24EnterStash,dream:()=>p24dEnter(),gather:p24EnterGather,father:p24EnterFather})[st]();
 p2Checkpoint();p24Obj();
}
// a stand-in chapter 1 state, so its street and house can be drawn and walked
function p24Stub(scene){
 const a=p24Lead();p24.scene=scene;
 p21={stage:'ch4',scene,step:'',cam:{x:clamp(a.x,P21_YARD.x0+W/2,P21_YARD.x1-W/2),y:clamp(a.y,P21_YARD.y0+H/2,P21_YARD.y1-H/2)},npc:{},sfs:[],hidden:null,shake:0,weeds:[],plants:[],bus:null,fading:false,t:0,timers:[],chair:'table',hcam:null,loop:null,extraLayers:p24Layers};
}
function p24Place(lead,x,y,dir='down',scene='yard'){
 p24.lead=lead;p2.character=lead;const a=p24Lead();a.x=x;a.y=y;a.dir=dir;a.moving=false;a.visible=true;
 const n=actors.nikita;if(lead!=='nikita'){n.visible=false;n.moving=false;n.x=x;n.y=y;}p24Stub(scene);
}
// the friends around the bench: [key, dx, dy, dir]
function p24AtBench(list){const b=P24_BENCH;for(const [k,dx,dy,dir] of list)p24.npc[k]=p22Hero(k,P24_NAMES[k]||'НИКИТА',b.x+dx,b.y+dy,dir);}
function p24EnterQuarrel(){
 const b=P24_BENCH;p24Place('sergey',b.x,b.y-38);p24.sit=b;p24.step='talk';p2.night=.3;$('clock').textContent='19:30 · ПАРК';
 p24AtBench([['rusya',-92,-22,'right'],['abdu',-62,48,'right'],['joni',96,-6,'left'],['nikita',38,66,'up']]);
 p24After(()=>p24Say('quarrel',()=>{const n=p24.npc.nikita;p24.step='leave';n.goal={x:n.x+40,y:n.y+420};
  p24After(()=>{delete p24.npc.nikita;p24Say('quarrelAfter',()=>p2FadeTo(()=>p24Enter('rusya'),'НА СЛЕДУЮЩИЙ ДЕНЬ',1.7));},2600);}),1700);
}
const P24_FROM={rusya:null,joni:'rusya',abdu:'joni'};
function p24EnterFriend(k){
 const from=P24_FROM[k]?P24_WAIT[P24_FROM[k]]:{x:P24_BENCH.x,y:P24_BENCH.y+30},w=P24_WAIT[k];
 p24Place('sergey',from.x,from.y);p24.step='go';p24.npc[k]=p22Hero(k,P24_NAMES[k],w.x,w.y);
 $('clock').textContent={rusya:'11:00',joni:'13:20',abdu:'16:40'}[k]+' · МАХАЛЛЯ';
}
function p24EnterFlat(){
 const b=P24_BENCH;p24Place('sergey',b.x,b.y-38);p24.sit=b;p24.step='talk';p2.night=.3;$('clock').textContent='19:10 · ПАРК';
 p24After(()=>p24Say('flatStart',()=>p2FadeTo(()=>{p24mStart('flat');p24Obj();},'ВОСПОМИНАНИЕ СЕРГЕЯ',1.8)),1500);
}
function p24EnterStash(){
 p24Place('nikita',P21_DOOR_FRONT.x,P21_DOOR_FRONT.y+20);p24.step='talk';p24.looked={};p2.night=.12;$('clock').textContent='18:10 · ДОМ НИКИТЫ';
 p24After(()=>p24Say('stash',()=>{p24.step='search';p24Obj();}),1300);
}
function p24EnterGather(){
 const b=P24_BENCH;p24Trust();p24Place('sergey',b.x,b.y-38);p24.sit=b;p24.step='talk';p2.night=.45;$('clock').textContent='20:40 · ПАРК';
 p24AtBench([['rusya',-118,-14,'right'],['abdu',-66,48,'right'],['joni',96,-6,'left'],['nikita',44,62,'left']]);
 p24After(()=>p24Say('gather',()=>p24Say('gatherRusya',()=>{p24React('rusya');p24Say('gatherAbdu',()=>{p24React('abdu');p24Say('gatherEnd',()=>p2FadeTo(()=>p24Enter('father'),'ВСЕ РАЗОШЛИСЬ',1.7));});})),1700);
}
// a friend who believes steps closer to Nikita, one who does not steps away
function p24React(k){const a=p24.npc[k];if(!a)return;a.goal=p24.trust[k]?{x:a.x+22,y:a.y+22}:k==='rusya'?{x:a.x-8,y:a.y-46}:{x:a.x-30,y:a.y+38};}
function p24EnterFather(){
 const b=P24_BENCH,far=p2.route==='bad';p24Place('sergey',b.x,b.y-38);p24.sit=b;p24.step='wait';p2.night=.6;$('clock').textContent='22:15 · ПАРК';
 p24.father={x:b.x+250,y:b.y+150,dir:'left',moving:true,walkPhase:0,a:0,far,goal:far?{x:b.x+190,y:b.y+110}:{x:b.x+76,y:b.y+4}};
 p24After(()=>{p24.father.on=true;},1500);
}
function p24End(){
 p24.stage='end';p24.step='end';p2WriteSlot('auto');p24Stop();
 if(P2_CHAPTERS.ch5){p2FadeTo(()=>p2Begin({version:2,chapter:'ch5',route:p2.route,playtime:p2.playtime,data:{stage:'door',trust:p24.trust||p24Trust()}}),'ГЛАВА 5',1.6);return;}
 const t=p24.trust||p24Trust(),e=$('p2-end'),n=['joni','rusya','abdu'].filter(k=>t[k]).map(k=>({joni:'Джони',rusya:'Руся',abdu:'Абдугудбай'}[k]));
 e.querySelector('.eyebrow').textContent='ЧАСТЬ 2 · ГЛАВА 4';e.querySelector('h2').textContent='Чужие проступки';
 e.querySelector('.sub').textContent='Никите поверили: '+n.join(', ')+'. Продолжение следует…';e.style.display='flex';
}

// ---------- drawing: people on the street ----------
function p24DrawHero(a){if(!a.visible)return;if(a.key==='joni')p22DrawJoni(a);else drawActor(a.key,a);}
function p24DrawFather(){
 const f=p24.father;if(!f||f.a<=0)return;ctx.save();ctx.globalAlpha=f.a;
 const g=ctx.createRadialGradient(f.x,f.y,6,f.x,f.y,110);g.addColorStop(0,'rgba(255,220,130,.42)');g.addColorStop(1,'rgba(255,220,130,0)');ctx.fillStyle=g;ctx.fillRect(f.x-110,f.y-110,220,220);
 c5bDrawFather(f.x,f.y,f.dir,{moving:f.moving,phase:f.walkPhase,name:'ПАПА'});ctx.restore();
}
function p24Layers(L){
 if(!p24)return;
 if(p24.sit)L.push({y:p24.sit.y+7,draw:()=>{c6DrawSitting(imgs.sergey_front,p24.sit.x,p24.sit.y-6,72);drawName(p24.sit.x,p24.sit.y-74,'СЕРГЕЙ');}});
 else if(p24.lead==='sergey')L.push({y:p24.s.y+P21_FEET,draw:()=>p24DrawHero(p24.s)});
 for(const a of Object.values(p24.npc))L.push({y:a.y+P21_FEET,draw:()=>p24DrawHero(a)});
 if(p24.father)L.push({y:p24.father.y+P21_FEET,draw:p24DrawFather});
 L.push({y:1e9,draw:p24Prompts});
}
function p24Prompts(){
 if(dialogueOpen||p2.fade)return;const a=p24Lead();
 if(p24.step==='go'){const n=p24.npc[p24.stage];if(p21Near(a,n,200))p21Marker(n.x,n.y-(p24.stage==='joni'?116:58),'ПОГОВОРИТЬ · E');}
 if(p24.step==='search')for(const k in P24_STASH){const p=P24_STASH[k];if(!p24.looked[k]&&p21Near(a,p,150))p21Marker(p.x,p.y-36,'ПОИСКАТЬ · E');}
 if(p24.step==='give'&&p21Near(a,P24_GATE,260))p21Marker(P24_GATE.x,P24_GATE.y-58,'ПОГОВОРИТЬ · E');
}

// ---------- update / interact ----------
function p24StreetBlocked(x,y){return p21YardBlocked(x,y)||p21InWater(x,y+P21_FEET)||Object.values(p24.npc).some(a=>Math.hypot(a.x-x,a.y-y)<24&&Math.hypot(a.x-p24Lead().x,a.y-p24Lead().y)>=24);}
function p24Update(dt){
 p24.t+=dt;p24Timers(dt);
 if(p24.scene==='mem'){p24mUpdate(dt);return;}
 if(p24.scene==='edit'){p24eUpdate(dt);return;}
 if(p24.scene==='forest'||p24.scene==='sky'||p24.scene==='izba'){p24dUpdate(dt);return;}
 const a=p24Lead(),n=actors.nikita;
 for(const q of Object.values(p24.npc))if(q.goal&&p21Step(q,q.goal.x,q.goal.y,dt,150)){q.goal=null;q.moving=false;}
 if(!p24.sit&&['go','search','give'].includes(p24.step))p2Walk(a,dt,p24StreetBlocked);else a.moving=false;
 if(p24.lead!=='nikita'){n.x=a.x;n.y=a.y;} // chapter 1 lights the place where Nikita stands
 p21.cam.x+=(clamp(a.x,P21_YARD.x0+W/2,P21_YARD.x1-W/2)-p21.cam.x)*Math.min(1,dt*5);p21.cam.y+=(clamp(a.y,P21_YARD.y0+H/2,P21_YARD.y1-H/2)-p21.cam.y)*Math.min(1,dt*5);
 const f=p24.father;
 if(f&&f.on){
  if(p24.step==='wait'){f.a=Math.min(1,f.a+dt*.8);if(p21Step(f,f.goal.x,f.goal.y,dt,70)){f.moving=false;f.dir='left';p24.step='talk';p24Say(f.far?'fatherFar':'father',()=>{p24.step='gone';});}}
  else if(p24.step==='gone'){f.a-=dt*.6;if(f.a<=0){f.a=0;f.on=false;p24After(()=>p24Say('fatherGone',()=>p2FadeTo(()=>p24End(),'',2)),700);}}
 }
}
function p24Interact(){
 if($('ui-ask').style.display==='flex')return;
 if(p24.scene==='mem'){p24mInteract();return;}
 if(p24.scene==='edit'){p24eInteract();return;}
 if(p24.scene==='forest'||p24.scene==='sky'||p24.scene==='izba'){p24dInteract();return;}
 const a=p24Lead();
 if(p24.step==='go'){
  const k=p24.stage,n=p24.npc[k];if(!p21Near(a,n,90))return;
  a.dir=a.x<n.x?'right':'left';n.dir=a.x<n.x?'left':'right';p24.step='talk';p24Obj();
  p24Say(k+'Talk',()=>p2FadeTo(()=>{p24mStart(k);p24Obj();},'ВОСПОМИНАНИЕ',1.6));return;
 }
 if(p24.step==='search'){
  const k=Object.keys(P24_STASH).find(k=>!p24.looked[k]&&p21Near(a,P24_STASH[k],75));if(!k)return;p24.looked[k]=true;playSfx('click');
  p24Say('stash_'+k,()=>{if(k!=='green')return;playSfx('confirm');p24.step='give';p24.npc.abdu=p22Hero('abdu',P24_NAMES.abdu,P24_GATE.x,P24_GATE.y,'up');p24Obj();});return;
 }
 if(p24.step==='give'&&p21Near(a,P24_GATE,95)){
  a.dir='down';p24.step='talk';p24Obj();p24Say('stashGive',()=>p2FadeTo(()=>p24Enter('dream'),'НИКИТА ЛОЖИТСЯ СПАТЬ',1.8),'Никита');
 }
}
// back from a memory to the street
function p24MemDone(k,found){
 if(k==='flat'){p24.mem=null;p24eStart();p24Obj();return;}
 if(k!=='abdu')p24.clues[k]=found;p24Flag('p24full',found>=3?'yes':'no');p24.mem=null;
 const n=p24.npc[k];p24Place('sergey',n.x-56,n.y,'right');n.dir='left';p24.step='talk';p24Obj();
 const next=P24_ORDER[P24_ORDER.indexOf(k)+1];
 p24After(()=>p24Say(k+'After',()=>p2FadeTo(()=>p24Enter(next),k==='abdu'?'НИКИТА':'',1.3)),900);
}

// ---------- draw, objective, map, music ----------
function p24Draw(){
 if(p24.scene==='mem')p24mDraw();
 else if(p24.scene==='edit')p24eDraw();
 else if(p24.scene==='forest'||p24.scene==='sky')p24dDraw();
 else if(p24.scene==='izba')p24iDraw();
 else p21DrawYard();
}
function p24Objective(){
 if(!p24)return '';
 if(p24.scene==='mem')return p24mObjective();
 if(p24.scene==='edit')return p24eObjective();
 if(p24.stage==='dream')return p24dObjective();
 if(p24.step==='go')return {rusya:'Найдите Русю и поговорите с ним (жёлтая точка на карте)',joni:'Найдите Джони (жёлтая точка на карте)',abdu:'Найдите Абдугудбая (жёлтая точка на карте)'}[p24.stage];
 if(p24.step==='search')return 'Найдите во дворе тайник с деньгами · E';
 if(p24.step==='give')return 'Отдайте деньги Абдугудбаю · он у калитки';
 return '…';
}
function p24Map(){
 if(!p24||p24.scene!=='yard'||p24.sit)return null;const m=p21Map();if(!m)return null;
 const tg=p24.step==='go'?P24_WAIT[p24.stage]:p24.step==='give'?P24_GATE:null;if(tg)m.dots.push({x:tg.x,y:tg.y,c:'#ffd23f',r:5});return m;
}
function p24Music(){
 if(!p24)return 'p2_night_calm';
 if(p24.scene==='mem')return 'p2_ch4_memory';
 if(p24.scene==='edit')return p24.e&&p24.e.mode==='run'?'p2_dream_chase':'p2_space_plain';
 if(p24.stage==='dream')return p24dMusic();
 return ['rusya','joni','abdu','stash'].includes(p24.stage)?'p2_yard_day':p24.stage==='father'?'p2_athazagoraphobia':'p2_night_calm';
}
function p24GodNext(){
 $('ui-ask').style.display='none';actors.nikita.visible=p24.lead==='nikita';
 if(p24.scene==='mem'){p24mGodNext();return;}
 if(p24.scene==='edit'){p24eGodNext();return;}
 if(p24.stage==='flat'){p24mStart('flat');p24Obj();return;}
 if(p24.stage==='dream'){p24dGodNext();return;}
 if(p24.stage==='father'||p24.stage==='end'){p24End();return;}
 if(p24.step==='go'){const n=p24.npc[p24.stage],a=p24Lead();a.x=n.x-50;a.y=n.y;p24Interact();return;}
 p24Enter(P24_ORDER[P24_ORDER.indexOf(p24.stage)+1]);
}
P2_CHAPTERS.ch4={
 title:'Глава 4 · Чужие проступки',menuTheme:'nebula',label:'ЧАСТЬ 2 · ГЛАВА 4 · ЧУЖИЕ ПРОСТУПКИ',
 start:p24Start,stop:p24Stop,update:p24Update,draw:p24Draw,interact:p24Interact,objective:p24Objective,map:p24Map,
 save:()=>({stage:p24?p24.stage:'quarrel',clues:p24?{...p24.clues}:{},trust:p24&&p24.trust}),stageName:d=>P24_STAGE_NAMES[d&&d.stage]||'',music:p24Music,player:()=>p24&&p24Lead(),
 switchState:()=>({sergey:{ok:p24&&p24.lead==='sergey',why:'сейчас нельзя'},nikita:{ok:p24&&p24.lead==='nikita',why:'сейчас нельзя'},third:{ok:false,why:'скоро'}}),switchTo:()=>{}
};
