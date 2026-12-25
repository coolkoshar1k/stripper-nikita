// Part 2 · Chapter 5 «Двое», the finale (prefix p25). Plan approved by the author: docs/PART2_STORY_DRAFT.md; dialogue drafts: chapters/part2/ch5-dialogues.js.
// Stages (each one is a checkpoint):
//  door    - evening, Nikita comes home; a micro-sleep: Serebrita does not let him in;
//  home    - strange things in the house (P25_TR), then Nagrada at the kitchen table, the friends, reality cracks;
//  b1      - battle one, Nikita alone (four phases, cannot be won);    forgive - the friends;    b2 - battle two with the friends' buffs;
// Endings and the credits: src/part2-ch5-endings.js.
//  repent  - the call to Diana, the walk to Nagrada without a weapon;  good / bad / weird - the endings;  end.
// Battles, effects and the walk: src/part2-ch5-battle.js (prefix p25b). Who believed Nikita: 'pgsn-p2-trust' from chapter 4.
'use strict';
const P25_D=window.PART2_CH5_DIALOGUES||{};
function p25Say(key,cb,who){const q=parseDialogueText(P25_D[key]||'Система: Диалог пока не добавлен.');if(who)for(const l of q)if(l.choice)l.speaker=who;beginDialogueQueue(q,cb||(()=>{}));}
let p25=null;
const P25_STAGE_NAMES={door:'Дверь',home:'Следы',b1:'Один',forgive:'Прощение',b2:'Вместе',repent:'Раскаяние',good:'Лавочка',bad:'Отражение',weird:'Кафе',end:'Конец'};
const P25_ORDER=['door','home','b1','forgive','b2','repent'];
for(const id of ['nagrada_glitch','nagrada_dark_glitch'])if(!P2_SHEETS[id]){P2_SHEETS[id]={files:id};for(const v of ['front','back','left','right']){const im=new Image();im.src='assets/part2/characters/'+id+'_'+v+'.png';P2_IMG[id+'_'+v]=im;}}
for(const n of ['1a','1b','2a','2b','3a','3b','4a','4b','5a']){const im=new Image();im.src='assets/part2/credits/'+n+'.png';P2_IMG['cr_'+n]=im;}
for(const [k,src] of Object.entries({nagrada_pose_palm:'characters/nagrada_pose_palm',nagrada_pose_laugh:'characters/nagrada_pose_laugh',nagrada_pose_point:'characters/nagrada_pose_point',nagrada_giant:'characters/nagrada_giant',bg_miami:'battle/miami',bg_hotel:'battle/hotel',bg_forest:'battle/forest'})){const im=new Image();im.src='assets/part2/'+src+'.png';P2_IMG[k]=im;}
// strange things in the house (hero centres; marker over my)
const P25_TR={brush:{x:130,y:150,my:96},cup:{x:182,y:236,my:206},bed:{x:978,y:200,my:150},photo:{x:1070,y:104,my:78}};
const P25_NAG={x:P21_IN.seatFather.x,y:P21_IN.seatFather.y};

function p25After(fn,ms){p25.timers.push({t:ms/1000,fn});}
function p25Timers(dt){for(const t of p25.timers.slice()){t.t-=dt;if(t.t<=0){p25.timers.splice(p25.timers.indexOf(t),1);if(part2Active&&p2.chapter==='ch5')t.fn();}}}
function p25Obj(){p2RefreshObjective();}
function p25Trust(){let t=null;try{t=JSON.parse(localStorage.getItem('pgsn-p2-trust')||'null');}catch(e){}
 if(!t)t={joni:true,rusya:storyFlag('rusyatrust')!=='no',abdu:storyFlag('abdutrust')!=='no'};t={joni:true,rusya:!!t.rusya,abdu:!!t.abdu};
 story.flags.rusyatrust=t.rusya?'yes':'no';story.flags.abdutrust=t.abdu?'yes':'no';storySave();return t;}
function p25AllTrust(){return p25.trust.rusya&&p25.trust.abdu;}

// ---------- start / stages ----------
function p25Start(data){
 p25={stage:'door',step:'',scene:'yard',timers:[],t:0,npc:{},seen:{},cracks:[],crackT:0,shake:0,sit:null,trust:null,micro:0,cut:null,ending:'',phase:data&&data.phase||0};
 p25.trust=data&&data.trust||p25Trust();
 const st=data&&(P25_ORDER.includes(data.stage)||['good','bad','weird'].includes(data.stage))?data.stage:'door';
 p25Enter(st,p25.phase);p2FadeIn(1.6,st==='door'?'ДВОЕ':'');
}
function p25Stop(){if(p25)p25.timers=[];p25bHud('');p25HudBack();}
function p25Enter(st,phase){
 p25.timers=[];p25.stage=st;p25.step='';p25.npc={};p25.sit=null;p25.cracks=[];p25.cut=null;p25.red=0;p25.snow=0;p25.father=null;p25.phone=0;p25.phase=phase||0;p25.shake=0;p2.night=0;p25b=null;p25bHud('');p25HudBack();p2.character='nikita';
 ({door:p25EnterDoor,home:p25EnterHome,b1:()=>p25bStart(1,p25.phase),forgive:()=>p25bForgive(),b2:()=>p25bStart(2,p25.phase),repent:()=>p25bRepent(),good:p25EnterGood,bad:p25EnterBad,weird:p25EnterWeird})[st]();
 p2Checkpoint();p25Obj();
}
function p25Stub(scene,x,y,dir){
 const n=actors.nikita;n.x=x;n.y=y;n.dir=dir;n.visible=true;n.moving=false;p25.scene=scene;
 p21={stage:'ch5',scene,step:'',cam:{x:clamp(x,P21_YARD.x0+W/2,P21_YARD.x1-W/2),y:clamp(y,P21_YARD.y0+H/2,P21_YARD.y1-H/2)},npc:{},sfs:[],hidden:null,shake:0,weeds:[],plants:[],bus:null,fading:false,t:0,timers:[],chair:'table',hcam:null,loop:null,extraLayers:p25Layers};
}
function p25EnterDoor(){p25Stub('yard',P24_GATE.x,P24_GATE.y+30,'up');p2.night=.5;p25.step='walk';$('clock').textContent='22:50 · ДОМ НИКИТЫ';}
function p25EnterHome(){
 p25Stub('house',P21_IN.frontDoor.x,P21_IN.frontDoor.y-12,'up');p25.step='talk';p25.seen={};p25.npc.serebrita={x:690,y:560,dir:'down',visible:true};$('clock').textContent='22:55 · ДОМ';
 p25After(()=>p25Say('homeStart',()=>{p25.step='look';p25Obj();}),1100);
}
function p25Seat(){ // Nagrada shows himself at the kitchen table
 p25.step='creak';p25.npc.serebrita=null;p2Sound('p2_door_bang.wav',.35);p25Say('trAll',()=>{p25.step='kitchen';p25Obj();});
}
function p25Reveal(){
 p25.step='talk';p25Obj();actors.nikita.dir='left';
 p25Say('nagrada',()=>{p2Sound('p2_doorbell.wav');p25After(()=>{
  const at=[['sergey','СЕРГЕЙ',470,350],['joni','ДЖОНИ',560,330],['abdu','АБДУГУДБАЙ',470,410],['rusya','РУСЯ',590,392]];for(const [k,n,x,y] of at)p25.npc[k]=p22Hero(k,n,x,y,'left');
  p25Say('friends',()=>{p25.step='crack';p25.crackT=.001;p25After(()=>p25Say('fall',()=>{p25.step='fall';p25After(()=>p2FadeTo(()=>p25Enter('b1'),'',1.1),2400);}),1900);});},1500);});
}

// ---------- layers over the chapter 1 yard and house ----------
function p25Layers(L){
 if(!p25)return;
 for(const k in p25.npc){const a=p25.npc[k];if(!a)continue;L.push({y:a.y+P21_FEET,draw:()=>{if(k==='serebrita')p2DrawChar('serebrita',a,{name:'СЕРЕБРИТА'});else if(a.noShadow)p25Shadeless(a);else{if(p25.stage==='bad')p25LongShadow(a);p24DrawHero(a);}}});}
 if(p25.sit)for(const s of p25.sit)L.push({y:s.y+7,draw:()=>{c6DrawSitting(s.im,s.x,s.y-6,s.h||72);drawName(s.x,s.y-74,s.name);}});
 if(p25.scene==='house'&&['kitchen','talk','crack','fall'].includes(p25.step)&&!p25.npc.serebrita)L.push({y:327,draw:()=>{const p=P25_NAG;c6DrawSitting(P2_IMG.nagrada_front,p.x,p.y+4,82);drawName(p.x,238,p23NagName());}});
 if(p25.phone&&!p25.sit)L.push({y:P24_BENCH.y+9,draw:p25PhoneDraw});
 if(p25.father){const f=p25.father;L.push({y:f.y+P21_FEET,draw:()=>{ctx.save();ctx.globalAlpha=f.a;const g=ctx.createRadialGradient(f.x,f.y,6,f.x,f.y,110);g.addColorStop(0,'rgba(255,220,130,.5)');g.addColorStop(1,'rgba(255,220,130,0)');ctx.fillStyle=g;ctx.fillRect(f.x-110,f.y-110,220,220);c5bDrawFather(f.x,f.y,f.dir,{moving:f.moving,phase:f.walkPhase,name:'ПАПА'});ctx.restore();}});}
 L.push({y:1e9,draw:p25Prompts});
}
function p25Prompts(){
 if(dialogueOpen||p2.fade)return;const n=actors.nikita;
 if(p25.step==='walk'&&p21Near(n,P21_DOOR_FRONT,200))p21Marker(P21_DOOR_FRONT.x,P21_DOOR_FRONT.y-40,'ДОМОЙ · E');
 if(p25.step==='look')for(const k in P25_TR){const p=P25_TR[k];if(!p25.seen[k]&&p21Near(n,p,130))p21Marker(p.x,p.my,'ОСМОТРЕТЬ · E');}
 if(p25.step==='kitchen'&&p21Near(n,P25_NAG,240))p21Marker(P25_NAG.x,P25_NAG.y-92,'ПОДОЙТИ · E');
}
function p25Shadeless(a){const im=imgs['nikita_'+p22View(a.dir)],h=78;if(p2ImgOk(im)){const w=h*im.naturalWidth/im.naturalHeight;ctx.drawImage(im,a.x-w/2,a.y-h/2-4,w,h);}drawName(a.x,a.y-45,a.name);}
function p25LongShadow(a){const im=a.key==='joni'?c3JoniImages.front:imgs[a.key+'_front'];if(!p2ImgOk(im))return;const h=a.key==='joni'?190:120,w=h*im.naturalWidth/im.naturalHeight;ctx.save();ctx.translate(a.x,a.y+36);ctx.transform(1,0,-1.5,-.42,0,0);ctx.globalAlpha=.34;ctx.drawImage(p2Filtered(im,'brightness(0)'),-w/2,-h,w,h);ctx.restore();}

// ---------- update / interact ----------
function p25Update(dt){
 p25.t+=dt;p25Timers(dt);p25.shake=Math.max(0,p25.shake-dt);
 if(p25.scene==='battle'){p25bUpdate(dt);return;}
 if(p25.cut){p25.cut.t+=dt;p25CutUpdate(dt);return;}
 if(p25.stage==='good'||p25.stage==='bad')p25EndingUpdate(dt);
 const n=actors.nikita;if(p25.micro)p25.micro+=dt;
 if(p25.scene==='yard'){
  if(p25.step==='walk')p2Walk(n,dt,p21YardBlocked);else n.moving=false;
  p21.cam.x+=(clamp(n.x,P21_YARD.x0+W/2,P21_YARD.x1-W/2)-p21.cam.x)*Math.min(1,dt*5);p21.cam.y+=(clamp(n.y,P21_YARD.y0+H/2,P21_YARD.y1-H/2)-p21.cam.y)*Math.min(1,dt*5);
 }else if(p25.scene==='house'){
  if(p25.step==='look'||p25.step==='kitchen')p2Walk(n,dt,p21HouseBlocked,165);else n.moving=false;p21HouseCam(dt);
  if(p25.crackT){const was=p25.crackT;p25.crackT+=dt;p21.shake=Math.min(1.4,p25.crackT*.35);const c=n2=>Math.floor(n2/.55);if(c(was)!==c(p25.crackT)&&p25.cracks.length<9){p24mCrack({cracks:p25.cracks},180+Math.random()*600,110+Math.random()*380);p2Sound('p2_crack.wav',1);}for(const q of p25.cracks)q.t+=dt;}
 }
}
function p25Interact(){
 if(p25.scene==='battle'){p25bInteract();return;}
 const n=actors.nikita;
 if(p25.step==='walk'&&p21Near(n,P21_DOOR_FRONT,85)){
  p25.step='micro';p25Obj();playSfx('click');p2FadeTo(()=>{p25.scene='doorway';p25.micro=.001;p25After(()=>p25Say('door',()=>{p2Sound('p2_crack.wav',.7);p2FadeTo(()=>{p25.micro=0;p25.scene='yard';n.dir='up';p25After(()=>p25Say('doorWake',()=>p2FadeTo(()=>p25Enter('home'),'',1.2)),900);},'',.35);}),1100);},'',.9);return;
 }
 if(p25.step==='look'){
  const k=Object.keys(P25_TR).filter(k=>!p25.seen[k]).sort((a,b)=>Math.hypot(P25_TR[a].x-n.x,P25_TR[a].y-n.y)-Math.hypot(P25_TR[b].x-n.x,P25_TR[b].y-n.y))[0];
  if(k&&p21Near(n,P25_TR[k],82)){p25.seen[k]=true;playSfx('click');p25Obj();p25Say('tr_'+k,()=>{if(Object.keys(P25_TR).every(q=>p25.seen[q]))p25After(p25Seat,700);});}return;
 }
 if(p25.step==='kitchen'&&p21Near(n,P25_NAG,125))p25Reveal();
}

// ---------- endings ----------
function p25Bench(list,nk){ // the friends at the bench of the park; nk: Nikita's own entry
 const b=P24_BENCH;p25Stub('yard',b.x,b.y-38,'down');actors.nikita.visible=false;for(const [k,dx,dy,dir] of list)p25.npc[k]=p22Hero(k,{rusya:'РУСЯ',joni:'ДЖОНИ',abdu:'АБДУГУДБАЙ',sergey:'СЕРГЕЙ',nikita:'НИКИТА'}[k],b.x+dx,b.y+dy,dir);if(nk)Object.assign(p25.npc.nikita,nk);
}
function p25End(){
 p25.stage='end';p25.step='end';p2WriteSlot('auto');p25Stop();try{const s=JSON.parse(localStorage.getItem('pgsn-p2-endings')||'{}');s[p25.ending]=true;localStorage.setItem('pgsn-p2-endings',JSON.stringify(s));}catch(e){}
 const e=$('p2-end');e.querySelector('.eyebrow').textContent='ЧАСТЬ 2 · ФИНАЛ';e.querySelector('h2').textContent={good:'Хорошая концовка',bad:'Плохая концовка',weird:'Ст ан ая к нц вка'}[p25.ending]||'Финал';
 e.querySelector('.sub').textContent={good:'Награды больше нет. Но кто-то его прислал.',bad:'Никите поверили не все. Сергей ничего не помнит. А вы помните.',weird:'Диана съела всё. Кафе она всё ещё ждёт.'}[p25.ending]||'';e.style.display='flex';
}
// ---------- drawing ----------
function p25DrawDoorway(){ // the micro-sleep: the door is open, Serebrita in it, somebody at the table behind
 const t=p25.micro,br=1+Math.sin(t*1.4)*.006;ctx.fillStyle='#05060c';ctx.fillRect(0,0,W,H);ctx.save();ctx.translate(W/2,H/2);ctx.scale(br*1.02,br*1.02);ctx.rotate(Math.sin(t*.6)*.012);ctx.translate(-W/2,-H/2);
 for(let y=0;y<H;y+=34)for(let x=-((y/34)%2)*30;x<W;x+=60){ctx.fillStyle=((x*7+y*3)%5<2)?'#2c1a16':'#341f19';ctx.fillRect(x,y,58,32);}
 ctx.fillStyle='#1a0f0b';ctx.fillRect(300,40,360,560);const g=ctx.createLinearGradient(0,60,0,600);g.addColorStop(0,'#e7b765');g.addColorStop(1,'#8a5327');ctx.fillStyle=g;ctx.fillRect(322,62,316,540);
 // the kitchen far behind
 ctx.save();ctx.beginPath();ctx.rect(322,62,316,540);ctx.clip();ctx.fillStyle='rgba(70,36,18,.5)';ctx.fillRect(322,330,316,280);c2Atlas('lrk_livingroom_LRK',16,160,48,32,470,300,150,96);
 {const im=P2_IMG.nagrada_front,up=clamp((t-3.2)/2,0,1);if(p2ImgOk(im)){ctx.save();ctx.globalAlpha=.55+.4*up;ctx.drawImage(up>.5?im:p2Filtered(im,'brightness(.25)'),0,0,im.naturalWidth,im.naturalHeight*.62,512,214-up*5,66,96);ctx.restore();}}
 c2Atlas('lrk_livingroom_LRK',16,160,48,16,470,300,150,34);ctx.restore();
 const s=P2_IMG.serebrita_front;if(p2ImgOk(s)){const h=430,w=h*s.naturalWidth/s.naturalHeight;ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(420,592,90,16,0,0,Math.PI*2);ctx.fill();ctx.drawImage(s,418-w/2,166,w,h);}
 ctx.fillStyle='#5a3521';ctx.beginPath();ctx.moveTo(638,62);ctx.lineTo(748,26);ctx.lineTo(748,640);ctx.lineTo(638,602);ctx.fill();ctx.fillStyle='#d9b45a';ctx.fillRect(728,330,8,30);ctx.restore();
 // sleep: soft red breathing edges, double vision
 const a=.10+.07*Math.sin(t*2.1);ctx.save();ctx.globalAlpha=.26;ctx.drawImage(canvas,Math.sin(t*1.1)*12,4,W,H);ctx.restore();const v=ctx.createRadialGradient(W/2,H/2,180,W/2,H/2,560);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(20,0,6,.94)');ctx.fillStyle=v;ctx.fillRect(0,0,W,H);ctx.fillStyle='rgba(120,10,24,'+a+')';ctx.fillRect(0,0,W,H);
}
function p25DrawCracks(){ // space shows through the broken reality
 for(const c of p25.cracks){ctx.save();ctx.globalAlpha=Math.min(1,c.t*3);ctx.save();ctx.clip(c.path);ctx.fillStyle='#0b0620';ctx.fillRect(0,0,W,H);for(const s of P22_STARS){const x=(s.x+elapsed*20*s.z)%W,y=s.y%H;ctx.fillStyle='#fff';ctx.fillRect(x,y,s.s,s.s);}const g=ctx.createRadialGradient(W/2,H/2,20,W/2,H/2,460);g.addColorStop(0,'rgba(210,60,150,.5)');g.addColorStop(1,'rgba(40,60,200,.1)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.restore();
  ctx.strokeStyle='rgba(235,244,255,.95)';ctx.lineWidth=1.6;ctx.stroke(c.lines);ctx.strokeStyle='rgba(150,120,255,.45)';ctx.lineWidth=5;ctx.stroke(c.lines);if(c.t<.25){ctx.fillStyle='rgba(255,255,255,'+(.8*(1-c.t/.25))+')';ctx.fillRect(0,0,W,H);}ctx.restore();}
}
function p25Draw(){
 if(p25.scene==='battle'){p25bDraw();return;}
 if(p25.scene==='doorway'){p25DrawDoorway();return;}
 if(p25.scene==='mirror'){p25DrawMirror();return;}
 if(p25.scene==='weird'){p25DrawWeird();return;}
 if(p25.scene==='sky'){p25DrawSky();return;}
 if(p25.scene==='credits'){p25cDraw();return;}
 if(p25.scene==='house'){p21DrawHouse();const n=actors.nikita,S=p21HouseToScreen;p2DrawNight(.34,[{...S(n.x,n.y+8),r:190,a:.8},{...S(256,250),r:230,a:.75},{...S(700,560),r:200,a:.6}],[]);p25DrawCracks();if(p25.step==='fall'){ctx.fillStyle='rgba(255,255,255,'+clamp((p25.crackT-4)*.25,0,.6)+')';ctx.fillRect(0,0,W,H);}return;}
 p21DrawYard();if(p25EndingOver())return;
 if(p25.stage==='bad'){ctx.fillStyle='rgba(255,120,50,.13)';ctx.fillRect(0,0,W,H);}if(p25.stage==='good'){const g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,'rgba(255,214,120,.24)');g.addColorStop(1,'rgba(255,150,90,.05)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);for(let i=0;i<22;i++){const x=(i*97+p25.t*24)%(W+40)-20,y=(i*53+Math.sin(p25.t+i)*26+p25.t*11)%H;ctx.fillStyle='rgba(255,240,190,.55)';ctx.fillRect(x,y,3,3);}}
}

// ---------- objective, map, music ----------
function p25Objective(){
 if(!p25)return '';if(p25.scene==='battle')return p25bObjective();
 if(p25.step==='walk')return 'Идите домой · дверь дома, E';
 if(p25.step==='look')return 'Осмотритесь дома. Что-то здесь не так: '+Object.keys(p25.seen).length+'/4';
 if(p25.step==='kitchen')return 'На кухне кто-то сидит';return '…';
}
function p25Map(){if(!p25||p25.scene!=='yard'||p25.step!=='walk')return null;const m=p21Map();if(m)m.dots.push({x:P21_DOOR_FRONT.x,y:P21_DOOR_FRONT.y,c:'#ffd23f',r:5});return m;}
// battle music: «Time Paradox» from the author's video (src/part2-ch5-intro.js keeps the battle in time with it)
const P25_MUSIC={b1:'p25_paradox',b2:'p25_paradox'};
function p25Music(){
 if(!p25)return 'p2_night_calm';
 return {door:'p2_night_calm',home:'p2_ch4_memory',b1:P25_MUSIC.b1,forgive:'p2_space_violin',b2:P25_MUSIC.b2,repent:'p2_space_violin',good:'p2_yard_day',bad:p25.scene==='mirror'?'p2_athazagoraphobia':'p2_night_calm',weird:'new_ch2_neighborhood'}[p25.scene==='credits'?'':p25.red?'home':p25.stage]||p25.scene==='credits'&&p25cMusic()||'p2_night_calm';
}
function p25GodNext(){
 if(p25.scene==='battle'&&p25bGodNext())return;
 if(p25.scene==='credits'){p25End();return;}
 if(['good','bad','weird','end'].includes(p25.stage)){p25cStart();return;}
 if(p25.stage==='home'&&p25.step==='look'){for(const k in P25_TR)p25.seen[k]=true;p25Seat();return;}
 p25Enter(P25_ORDER[P25_ORDER.indexOf(p25.stage)+1]||'good');
}
P2_CHAPTERS.ch5={
 title:'Глава 5 · Двое',menuTheme:'stardust',label:'ЧАСТЬ 2 · ГЛАВА 5 · ДВОЕ',
 start:p25Start,stop:p25Stop,update:p25Update,draw:p25Draw,interact:p25Interact,objective:p25Objective,map:p25Map,keyDown:(e,k)=>p25cKey(e,k)||p25bKeyDown(e,k),
 save:()=>({stage:p25?p25.stage:'door',phase:p25?p25.phase:0,trust:p25&&p25.trust}),stageName:d=>P25_STAGE_NAMES[d&&d.stage]||'',music:p25Music,player:()=>p25&&p25.scene==='battle'&&p25b?p25b.p:actors.nikita,
 switchState:()=>({sergey:{ok:false,why:'сейчас нельзя'},nikita:{ok:true},third:{ok:false,why:'Это уже не он'}}),switchTo:()=>{}
};
