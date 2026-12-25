// Part 2 · Chapter 3: the hotel inside and the night with the stepfathers (prefix p23h). Loaded after part2-ch3.js.
// Stage 'inn': evening, the hostess gives room 7; settle in (unpack, tea, TV with Joni), go to bed.
// Stage 'sf': night as Nikita. Nagrada sent the stepfathers again. Step 'hotel': take the back door key from the lobby and
// leave through the service room; step 'city': get to the fisherman's boat on the pier.
// Hide (E), distract with noise (TV, radio, bell, flower pot, the tavern) or thrown coins. Running is loud.
// No hints about when to leave a hiding place: the author's rule. Coordinates below are feet coordinates.
'use strict';
const P23H_W=1600,P23H_H=1040;
const P23H_ROOMS=[
 {id:'r5',x:40,y:40,w:380,h:400,wall:[80,16],wains:[16,48],floor:[144,80]},
 {id:'r6',x:420,y:40,w:380,h:400,wall:[16,16],wains:[80,48],floor:[144,80]},
 {id:'r7',x:800,y:40,w:440,h:400,wall:[80,16],wains:[16,48],floor:[16,80]},
 {id:'store',x:1240,y:40,w:320,h:400,wall:[144,160],wains:[144,48],floor:[144,192]},
 {id:'corr',x:40,y:440,w:1520,h:200,wall:[16,16],wains:[80,48],floor:[16,80]},
 {id:'lobby',x:40,y:640,w:600,h:360,wall:[80,16],wains:[16,48],floor:[80,192]},
 {id:'dining',x:640,y:640,w:480,h:360,wall:[80,160],wains:[16,48],floor:[16,192]},
 {id:'service',x:1120,y:640,w:440,h:360,wall:[144,160],wains:[144,48],floor:[144,192]}
];
// horizontal walls (the face is part of the wall) with doorways, vertical walls with doorways
const P23H_HOR=[{y0:432,y1:522,gaps:[[196,272],[572,648],[982,1058],[1362,1438]]},{y0:632,y1:722,gaps:[[290,430],[842,918],[1302,1378]]}];
const P23H_VER=[{x:420,y0:40,y1:440,gaps:[]},{x:800,y0:40,y1:440,gaps:[]},{x:1240,y0:40,y1:440,gaps:[]},{x:640,y0:640,y1:1000,gaps:[[850,935]]},{x:1120,y0:640,y1:1000,gaps:[[850,935]]}];
const P23H_NUM=[['5',300],['6',676],['7',1086]];
const P23H_LR='lrk_livingroom_LRK',P23H_BB='br_beds_BR',P23H_BW='br_wardrobes_BR';
// furniture: a atlas, s source rect, d drawn rect, f height of the solid footprint at the bottom (0 = not solid)
const P23H_FURN=[
 {a:P23H_BB,s:[64,24,48,56],d:[64,110,96,112],f:84},{a:P23H_BW,s:[208,24,48,40],d:[230,64,72,60],f:14},{a:P23H_BW,s:[16,32,48,64],d:[332,66,72,96],f:46},
 {a:P23H_BB,s:[64,104,48,56],d:[446,110,96,112],f:84},{a:P23H_BB,s:[64,104,48,56],d:[566,110,96,112],f:84},{a:P23H_BW,s:[16,112,48,64],d:[712,66,72,96],f:46},
 {a:P23H_BB,s:[64,24,48,56],d:[826,110,96,112],f:84,bed:'sergey'},{a:P23H_BB,s:[64,24,48,56],d:[938,110,96,112],f:84,bed:'joni'},{a:P23H_BB,s:[64,24,48,56],d:[1050,110,96,112],f:84},{a:P23H_BW,s:[80,32,64,66],d:[1150,64,84,99],f:48},
 {a:P23H_LR,s:[16,160,48,32],d:[826,330,112,72],f:46},
 {a:'lrk_cabinets_LRK',s:[16,16,48,48],d:[1262,72,72,72],f:28},{a:'lrk_cabinets_LRK',s:[80,16,48,48],d:[1340,72,72,72],f:28},{a:P23H_BW,s:[16,112,48,64],d:[1470,66,72,96],f:46},
 // lobby: the desk, the lounge with a TV
 {a:P23H_LR,s:[16,160,48,32],d:[112,762,112,72],f:46},{a:P23H_LR,s:[16,160,48,32],d:[224,762,112,72],f:46},
 {a:P23H_LR,s:[358,342,36,20],d:[474,694,72,40],f:0},{a:P23H_LR,s:[275,352,10,32],d:[454,694,10,32],f:0},{a:P23H_LR,s:[291,352,10,32],d:[556,694,10,32],f:0},
 {a:P23H_LR,s:[16,32,48,32],d:[450,846,120,80],f:42},{a:P23H_LR,s:[145,16,31,48],d:[574,760,52,84],f:34},
 {a:'lrk_decorations_LRK',s:[80,80,16,31],d:[52,900,38,74],f:16},{a:'lrk_decorations_LRK',s:[16,16,16,46],d:[596,900,32,92],f:14},
 // dining
 {a:'lrk_kitchen_LRK',s:[16,8,160,67],d:[676,682,160,92],f:46},{a:'lrk_kitchen_LRK',s:[352,20,32,62],d:[930,682,48,93],f:40},{a:P23H_LR,s:[432,80,32,48],d:[1040,684,64,96],f:44},
 {a:P23H_LR,s:[152,144,16,32],d:[678,864,32,64],f:0},{a:P23H_LR,s:[16,160,48,32],d:[706,858,112,72],f:44},{a:P23H_LR,s:[128,144,16,32],d:[812,864,32,64],f:0},
 {a:P23H_LR,s:[16,160,48,32],d:[950,858,112,72],f:44},{a:P23H_LR,s:[128,144,16,32],d:[1056,864,32,64],f:0},
 // service room
 {a:P23H_BW,s:[16,32,48,64],d:[1150,686,72,96],f:46},{a:'lrk_cabinets_LRK',s:[16,16,48,48],d:[1420,700,72,72],f:28},{a:'lrk_cabinets_LRK',s:[80,16,48,48],d:[1490,700,66,72],f:28},
 {a:'lrk_decorations_LRK',s:[16,16,16,46],d:[1520,420,32,92],f:0}
];
const P23H_SOLID=P23H_FURN.filter(f=>f.f).map(f=>[f.d[0]-4,f.d[1]+f.d[3]-f.f,f.d[0]+f.d[2]+4,f.d[1]+f.d[3]]);
const P23H_FRONT={x:360,y:985},P23H_BACK={x:1340,y:985},P23H_KEY={x:78,y:800},P23H_DESK={x:224,y:870},P23H_BED={x:1100,y:246},P23H_WARD={x:1192,y:190},P23H_TV={x:510,y:800},P23H_TEA={x:762,y:955};
// hiding places and things that make noise
const P23H_SPOTS={
 bed5:{x:112,y:246,name:'под кроватью'},ward6:{x:748,y:190,name:'шкаф номера 6'},ward7:{x:1192,y:190,name:'шкаф номера 7'},closet:{x:1506,y:190,name:'шкаф в кладовке'},
 desk:{x:366,y:808,name:'за стойкой'},table:{x:1006,y:955,name:'под столом'},wardS:{x:1186,y:806,name:'шкаф с бельём'}
};
const P23H_NOISE={tv:{x:510,y:775,name:'ВКЛЮЧИТЬ ТЕЛЕВИЗОР',dur:6,toast:'Телевизор включится через пару секунд'},radio:{x:870,y:800,name:'ЗАВЕСТИ ПРИЁМНИК',dur:6,toast:'Приёмник сейчас заиграет'},bell:{x:280,y:862,name:'ЗВОНОК НА СТОЙКЕ',dur:4,toast:'Звонок с заводом: зазвенит через пару секунд'}};
const P23H_NODES=[[234,580],[610,580],[1020,580],[1400,580],[230,330],[610,330],[1040,330],[1400,300],[400,880],[880,960],[880,810],[1330,880]];
// the town at night
const P23C_SPOTS={stall1:{x:1150,y:1822,name:'под прилавком'},stall2:{x:1450,y:1822,name:'под прилавком'},table1:{x:620,y:1925,name:'под столиком'},bush:{x:1085,y:1682,name:'в бугенвиллее'},boat:{x:930,y:2015,name:'за бочками на причале'},lemon:{x:1190,y:1614,name:'за лимонным деревом'},lemon2:{x:2150,y:1610,name:'за лимонным деревом'}};
const P23C_NOISE={pot:{x:1450,y:1590,name:'УРОНИТЬ ГЕРАНЬ',dur:4,toast:'Горшок качается на краю…',once:true},music:{x:430,y:1905,name:'ВКЛЮЧИТЬ МУЗЫКУ В ТАВЕРНЕ',dur:8,toast:'Музыка в таверне сейчас заиграет'},crates:{x:1350,y:1826,name:'СТОЛКНУТЬ ЯЩИК',dur:4,toast:'Ящик сползает…',once:true}};
const P23C_NODES=[[760,1600],[1100,1610],[1540,1610],[1950,1610],[500,1830],[850,1830],[1300,1860],[1720,1800],[960,1740],[1720,1610]];
const P23C_BOX={x0:420,y0:1500,x1:2140,y1:1990},P23H_BOX={x0:56,y0:76,x1:1544,y1:950};

// ---------- the hotel: walking, sight ----------
const p23hGap=(v,gaps)=>gaps.some(g=>v>g[0]&&v<g[1]);
function p23hBlocked(x,y){
 const fy=y+P21_FEET;if(x<58||x>P23H_W-58||fy<112||fy>992)return true;
 for(const w of P23H_HOR)if(fy>w.y0&&fy<w.y1&&!w.gaps.some(g=>x>g[0]+12&&x<g[1]-12))return true;
 for(const w of P23H_VER)if(Math.abs(x-w.x)<20&&fy>w.y0&&fy<w.y1+20&&!w.gaps.some(g=>fy>g[0]+6&&fy<g[1]))return true;
 for(const r of P23H_SOLID)if(x>r[0]-6&&x<r[2]+6&&fy>r[1]&&fy<r[3]+4)return true;
 return false;
}
const P23H_SIGHT=(()=>{const o=[];
 for(const w of P23H_HOR){let x=40;for(const g of [...w.gaps,[1560,1560]]){if(g[0]>x)o.push({x,y:w.y0,w:g[0]-x,h:w.y1-w.y0});x=g[1];}}
 for(const w of P23H_VER){let y=w.y0;for(const g of [...w.gaps,[w.y1,w.y1]]){if(g[0]>y)o.push({x:w.x-8,y,w:16,h:g[0]-y});y=g[1];}}
 return o;})();
function p23cSight(){return p23Solids().rects.filter(r=>r[2]-r[0]>60).map(r=>({x:r[0],y:r[1],w:r[2]-r[0],h:r[3]-r[1]}));}
function p23hCam(dt){const c=p23.cam,a=p23Lead(),wide=p23.sf&&p23.sf.hidden,z=wide?Math.min(W/P23H_W,H/P23H_H):1,k=Math.min(1,dt*4);c.z+=(z-c.z)*k;
 const hw=Math.min(W/2/c.z,P23H_W/2),hh=Math.min(H/2/c.z,P23H_H/2),tx=wide?P23H_W/2:a.x,ty=wide?P23H_H/2:a.y;c.x+=(clamp(tx,hw,P23H_W-hw)-c.x)*k;c.y+=(clamp(ty,hh,P23H_H-hh)-c.y)*k;}

// ---------- stage: evening in the hotel ----------
function p23EnterInn(step){
 p23.sun=1;p23.nag=null;p23.sf=null;p23.inn={unpack:false,tea:false,tv:false};$('clock').textContent='20:40 · МАЙАМИ';
 const lead=p23.lead==='nikita'?'nikita':'sergey';p23.lead=lead;p2.character=lead;p23.party=['sergey','nikita','joni'].filter(k=>k!==lead);
 if(step==='settle'||step==='bed'){p23hGoIn();p23.step='settle';return;}
 const V=P23_SPOTS.view;p23.scene='map';p23.step='go';
 p23.h={sergey:p23Hero('sergey','СЕРГЕЙ',V.x,V.y-P21_FEET+12),nikita:p23Hero('nikita','НИКИТА',V.x-50,V.y-P21_FEET+30),joni:p23Hero('joni','ДЖОНИ',V.x+50,V.y-P21_FEET+30)};
 p23.cam={x:V.x,y:V.y,z:1};p23After(()=>p23Say('innCall'),1100);
}
function p23hPlace(x,y,dir){
 const a=p23Lead();a.x=x;a.y=y-P21_FEET;a.dir=dir;p23.trail=[];p23.party.forEach((k,i)=>{const f=p23.h[k];if(f){f.x=x+(i?40:-40);f.y=a.y+(dir==='up'?14:-14);f.dir=dir;f.moving=false;}});
}
function p23hGoIn(){
 if(!p23.h.sergey)p23.h={sergey:p23Hero('sergey','СЕРГЕЙ',0,0),nikita:p23Hero('nikita','НИКИТА',0,0),joni:p23Hero('joni','ДЖОНИ',0,0)};
 p23.scene='inn';p23hPlace(P23H_FRONT.x,P23H_FRONT.y-20,'up');p23.cam={x:P23H_FRONT.x,y:800,z:1};if(p23.step==='go')p23.step='checkin';p23Obj();
}
function p23hGoOut(){p23.scene='map';p23hPlace(P23_SPOTS.hotel.x,P23_SPOTS.hotel.y+24,'down');const a=p23Lead();p23.cam={x:a.x,y:a.y,z:1};p23Obj();}
function p23hInnLeft(){const s=p23.inn;return [s.unpack,s.tea,s.tv].filter(v=>!v).length;}
function p23hInnActs(){
 const A=[],s=p23.inn;
 if(p23.scene==='map'){A.push({p:P23_SPOTS.hotel,r:100,t:'ВОЙТИ В ОТЕЛЬ · E',f:()=>p2FadeTo(p23hGoIn,'',1.1)});return A;}
 A.push({p:P23H_FRONT,r:70,t:'НА УЛИЦУ · E',f:()=>p2FadeTo(p23hGoOut,'',1.1)});
 if(p23.step==='checkin')A.push({p:P23H_DESK,r:110,t:'ЗАСЕЛИТЬСЯ · E',f:()=>p23Say('innCheckin',()=>{p23.step='settle';playSfx('pickup');showToast('Ключ от номера 7',2);p2Checkpoint();p23Obj();})});
 if(p23.step==='settle'){
  const done=k=>()=>{s[k]=true;p23Obj();if(!p23hInnLeft())showToast('Пора спать: номер 7',2.2);};
  if(!s.unpack)A.push({p:P23H_WARD,r:75,t:'РАЗЛОЖИТЬ ВЕЩИ · E',f:()=>p23Say('innUnpack',done('unpack'))});
  if(!s.tea)A.push({p:P23H_TEA,r:85,t:'ПОПИТЬ ЧАЮ · E',f:()=>p23Say('innTea',done('tea'))});
  if(!s.tv)A.push({p:P23H_TV,r:85,t:'ФУТБОЛ С ДЖОНИ · E',f:()=>p23Say('innTv',done('tv'))});
  if(!p23hInnLeft())A.push({p:P23H_BED,r:85,t:'СПАТЬ · E',f:()=>p23Say('innBed',()=>p2FadeTo(()=>p23Enter('sf','hotel'),'ТРИ ЧАСА НОЧИ…',2))});
 }
 return A;
}

// ---------- stage: the stepfathers ----------
function p23EnterSf(step){
 const city=step==='city';p23.sun=2;p2.night=city?.68:.64;p23.lead='nikita';p2.character='nikita';p23.party=[];p23.nag=null;p23.step=city?'city':'hotel';p23.scene=city?'map':'inn';
 const n=p23Hero('nikita','НИКИТА',city?1440:1100,(city?1618:262)-P21_FEET,city?'left':'down');p23.h={nikita:n};p23.cam={x:n.x,y:n.y,z:1};
 p23.sf={men:[],hidden:null,expo:0,coins:3,thrown:[],pending:[],used:{},key:false,on:false,seen:0};
 $('clock').textContent=city?'03:20 · МАЙАМИ':'03:00 · ОТЕЛЬ';
 if(city){
  p23.sf.men=[p23hMan('stepfather1',760,1600,'ОТЧИМ'),p23hMan('stepfather2',1000,1830,'ОТЧИМ')];
  p23After(()=>p23Say('sfCity',()=>{p23.sf.on=true;}),900);return;
 }
 p23After(()=>{p2Sound('p2_doorbell.wav',.8);p23Say('sfWake',()=>{
  p23.sf.men=[p23hMan('stepfather1',P23H_FRONT.x-20,P23H_FRONT.y-12,'ОТЧИМ'),p23hMan('stepfather2',P23H_FRONT.x+30,P23H_FRONT.y-4,'ОТЧИМ')];
  p2Sound('p2_door_bang.wav',.9);p23.sf.on=true;
  const [a,b]=p23.sf.men;a.wait=3.5;a.next={x:P23H_BED.x,y:P23H_BED.y};b.wait=2;b.next={x:400,y:880};p23Obj();});},1300);
}
function p23hMan(sheet,x,y,name){const s=p21MakeStepfather(sheet,[x,y-P21_FEET],name);return {...s,range:310,spread:.58,look:-Math.PI/2,path:null,wait:.5,next:null,inspect:null,alert:0,mark:'',markT:0,react:0,repath:0,seeing:0};}
function p23hEnv(){return p23.scene==='inn'?{blocked:p23hBlocked,box:P23H_BOX,walls:P23H_SIGHT,nodes:P23H_NODES,spots:P23H_SPOTS,noise:P23H_NOISE}:{blocked:p23Blocked,box:P23C_BOX,walls:p23.sf.sight||(p23.sf.sight=p23cSight()),nodes:P23C_NODES,spots:P23C_SPOTS,noise:P23C_NOISE};}
function p23hSees(s,a,walls){
 const sy=s.y+P21_FEET,ay=a.y+P21_FEET,dx=a.x-s.x,dy=ay-sy,d=Math.hypot(dx,dy);if(d>s.range)return 0;if(d>44&&p21AngDiff(Math.atan2(dy,dx),s.look)>s.spread)return 0;
 for(const w of walls)if(p21SegHits(s.x,sy,a.x,ay,w))return 0;return d<110?2:1;
}
function p23hSend(s,x,y,o={}){s.next={x,y};s.path=null;s.wait=0;s.alert=o.alert||0;s.inspect=o.inspect||null;s.stay=o.stay||1.8;if(o.mark){s.mark=o.mark;s.markT=1.3;}s.react=o.react||0;}
function p23hNoise(x,y,dur,loud){for(const s of p23.sf.men){if(s.seeing>0||Math.hypot(s.x-x,s.y+P21_FEET-y)>loud)continue;p23hSend(s,x,y,{alert:1,stay:dur,mark:'?',react:.45});}}
function p23hCaught(){if(godOn){p23.sf.expo=0;return;}p23.sf.on=false;p2GameOver('Отчимы нашли Никиту',p23.sf.hidden?'Они заглянули прямо в укрытие.':'Они заметили его с фонариком.');}
function p23hManUpdate(s,dt,E){
 const sf=p23.sf,a=p23Lead();if(s.markT>0)s.markT-=dt;
 const sees=sf.hidden?0:p23hSees(s,a,E.walls);
 if(sees){
  sf.seen=.25;if(s.seeing<=0){s.mark='!';s.markT=1.2;}s.seeing=.5;sf.expo+=dt*(sees>1?2.4:1.15);
  p21Turn(s,Math.atan2(a.y-s.y,a.x-s.x),dt,7);s.repath-=dt;
  if(sf.expo>.3&&s.repath<=0){s.repath=.5;p23hSend(s,a.x,a.y+P21_FEET,{alert:2,stay:1.6});}
  if(sf.expo<=.3){s.moving=false;return;}
 }else s.seeing=Math.max(0,s.seeing-dt);
 if(s.react>0){s.react-=dt;s.moving=false;if(s.next)p21Turn(s,Math.atan2(s.next.y-P21_FEET-s.y,s.next.x-s.x),dt,5);return;}
 if(s.next&&!s.path&&s.wait<=0){s.path=p21FindPath(E.blocked,s.x,s.y,s.next.x,s.next.y-P21_FEET,E.box);s.next=null;s.going=true;}
 const p=s.path&&s.path[0];
 if(p){if(!sees)p21Turn(s,Math.atan2(p[1]-s.y,p[0]-s.x),dt,6);if(p21Step(s,p[0],p[1],dt,s.alert===2?170:s.alert?135:92))s.path.shift();return;}
 s.moving=false;
 if(s.going){s.going=false;s.wait=s.stay||1.8;s.base=s.look;}
 if(!sees)p21Turn(s,(s.base||0)+Math.sin(p23.t*1.7+s.x)*.9,dt,2.5);
 s.wait-=dt;
 if(s.inspect&&s.wait<.5){if(sf.hidden===s.inspect){p23hCaught();return;}s.inspect=null;}
 if(s.wait>0||s.next)return;
 s.path=null;
 // the next place: usually just a walk, sometimes a look into a hiding place
 if(Math.random()<.24){const ks=Object.keys(E.spots).filter(k=>k!==s.lastSpot),k=ks[Math.floor(Math.random()*ks.length)],q=E.spots[k];s.lastSpot=k;p23hSend(s,q.x,q.y,{inspect:k,stay:1.7});}
 else{const other=sf.men.find(o=>o!==s),ns=E.nodes.filter(n=>Math.hypot(n[0]-s.x,n[1]-s.y-P21_FEET)>120&&!(other&&Math.hypot(n[0]-other.x,n[1]-other.y-P21_FEET)<150)),n=ns[Math.floor(Math.random()*ns.length)]||E.nodes[0];p23hSend(s,n[0],n[1],{stay:1.4+Math.random()*1.4});}
}
function p23hSfUpdate(dt){
 const sf=p23.sf,E=p23hEnv(),a=p23Lead();
 if(!sf.hidden){const run=p2Walk(a,dt,E.blocked,p23.scene==='inn'?165:undefined);sf.stepT=(sf.stepT||0)-dt;
  if(run&&sf.on&&sf.stepT<=0){sf.stepT=.6;p23hNoise(a.x,a.y+P21_FEET,1.6,190);}}
 for(const t of sf.thrown){t.t+=dt*2.6;if(t.t>=1&&!t.done){t.done=true;t.ring=.7;playSfx('pickup');p23hNoise(t.x1,t.y1,3.4,560);}if(t.ring>0)t.ring-=dt;}
 for(const q of sf.pending.slice()){q.t-=dt;if(q.t<=0){sf.pending.splice(sf.pending.indexOf(q),1);p2Sound('p2_doorbell.wav',.7);sf.ringing={x:q.n.x,y:q.n.y,t:q.n.dur};p23hNoise(q.n.x,q.n.y,q.n.dur,1000);}}
 if(sf.ringing&&(sf.ringing.t-=dt)<=0)sf.ringing=null;
 if(sf.on){sf.seen-=dt;for(const s of sf.men){p23hManUpdate(s,dt,E);if(!sf.on)return;}if(sf.seen<=0)sf.expo=Math.max(0,sf.expo-dt*.55);if(sf.expo>=1){p23hCaught();return;}}
 if(p23.scene==='inn')p23hCam(dt);else p23CamTo(a.x,a.y,dt,sf.hidden?.72:1);
 if(p23.step==='city'&&sf.on&&Math.hypot(a.x-P23_SPOTS.fisher.x,a.y+P21_FEET-P23_SPOTS.fisher.y)<80&&!sf.hidden){sf.on=false;sf.men.forEach(s=>s.moving=false);p23Say('sfSafe',()=>p2FadeTo(()=>p23Enter('dream','corr'),'НИКИТА ЗАСЫПАЕТ В ЛОДКЕ ПОД СЕТЯМИ…',2.2));}
}
function p23hHide(k){
 const sf=p23.sf,q=p23hEnv().spots[k];sf.hidden=k;p23Lead().visible=false;p23Lead().moving=false;playSfx('click');
 // somebody was looking: he comes to check exactly this place
 const w=sf.men.filter(s=>s.seeing>0).sort((a,b)=>Math.hypot(a.x-q.x,a.y-q.y)-Math.hypot(b.x-q.x,b.y-q.y))[0];if(w)p23hSend(w,q.x,q.y,{alert:2,inspect:k,stay:1.1});
 p23Obj();
}
function p23hThrow(){
 const sf=p23.sf,a=p23Lead(),E=p23hEnv(),[dx,dy]={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[a.dir];let x=a.x,y=a.y;
 for(let i=0;i<16;i++){const nx=x+dx*16,ny=y+dy*16;if(E.blocked(nx,ny))break;x=nx;y=ny;}
 sf.coins--;playSfx('click');sf.thrown.push({x0:a.x,y0:a.y,x1:x,y1:y+P21_FEET,t:0,ring:0});
}
function p23hSfActs(){
 const A=[],sf=p23.sf,E=p23hEnv();
 for(const [k,q] of Object.entries(E.spots))A.push({p:q,r:58,show:130,t:'СПРЯТАТЬСЯ · E',f:()=>p23hHide(k)});
 for(const [k,q] of Object.entries(E.noise))if(!sf.used[k]&&!sf.pending.some(z=>z.n===q))A.push({p:q,r:60,show:150,t:q.name+' · E',f:()=>{if(q.once)sf.used[k]=true;sf.pending.push({n:q,t:2.4});playSfx('click');showToast(q.toast,1.8);}});
 if(p23.scene==='inn'){
  if(!sf.key)A.push({p:P23H_KEY,r:70,show:170,t:'КЛЮЧ ОТ ЧЁРНОГО ХОДА · E',f:()=>{sf.key=true;playSfx('pickup');showToast('Ключ от чёрного хода у вас',2);p23Obj();}});
  A.push({p:P23H_BACK,r:70,show:150,t:sf.key?'ЧЁРНЫЙ ХОД · E':'ЗАПЕРТО',f:()=>{if(!sf.key){showToast('Заперто. Ключи висят в лобби, у стойки',2.2);return;}sf.on=false;p2FadeTo(()=>p23Enter('sf','city'),'НА УЛИЦУ',1.3);}});
  if(sf.on)A.push({p:P23H_FRONT,r:60,show:120,t:'ЗАПЕРТО СНАРУЖИ',f:()=>showToast('Отчимы закрыли входную дверь за собой',2)});
 }
 return A;
}
function p23hActs(){return p23.stage==='inn'?p23hInnActs():p23.stage==='sf'?p23hSfActs():[];}
function p23hNear(A,k){const a=p23Lead();return A.map(q=>({q,d:Math.hypot(a.x-q.p.x,a.y+P21_FEET-q.p.y)})).filter(o=>o.d<(k?o.q.show||o.q.r*1.8:o.q.r)).sort((x,y)=>x.d-y.d);}
function p23hInteract(){
 const sf=p23.sf;
 if(p23.stage==='sf'){
  if(sf.hidden){const q=p23hEnv().spots[sf.hidden],a=p23Lead();sf.hidden=null;a.visible=true;a.x=q.x;a.y=q.y-P21_FEET;a.dir='down';playSfx('click');p23Obj();return;}
  if(!sf.on)return;
 }
 const near=p23hNear(p23hActs(),0)[0];if(near){near.q.f();return;}
 if(p23.stage==='sf'&&sf.coins>0)p23hThrow();
}
function p23hUpdate(dt){
 if(p23.stage==='sf'){p23hSfUpdate(dt);return;}
 const a=p23Lead();p2Walk(a,dt,p23hBlocked,165);p23Follow(dt);p23hCam(dt);
}

// ---------- drawing ----------
function p23hDraw(){
 const c=p23.cam,z=c.z,sf=p23.sf,night=p23.stage==='sf';ctx.fillStyle='#1b1714';ctx.fillRect(0,0,W,H);
 ctx.save();ctx.translate(W/2,H/2);ctx.scale(z,z);ctx.translate(-Math.round(c.x),-Math.round(c.y));
 for(const r of P23H_ROOMS)p21DrawRoom(r);
 // doorways cut through the wall faces
 const F='lrk_floorswalls_LRK';
 for(const w of P23H_HOR)for(const g of w.gaps){p21Tile(F,16,80,64,48,g[0],w.y0,g[1]-g[0],w.y1-w.y0+6,64,48);ctx.fillStyle='rgba(20,12,6,.22)';ctx.fillRect(g[0],w.y0,g[1]-g[0],w.y1-w.y0+6);
  ctx.fillStyle='#5a3d28';ctx.fillRect(g[0]-6,w.y0,6,w.y1-w.y0+6);ctx.fillRect(g[1],w.y0,6,w.y1-w.y0+6);}
 // walls
 ctx.fillStyle='#4b3a2c';ctx.fillRect(24,24,P23H_W-48,16);ctx.fillRect(24,24,16,P23H_H-48);ctx.fillRect(P23H_W-40,24,16,P23H_H-48);
 for(const [a,b] of [[24,P23H_FRONT.x-46],[P23H_FRONT.x+46,P23H_BACK.x-46],[P23H_BACK.x+46,P23H_W-24]])ctx.fillRect(a,1000,b-a,16);
 for(const w of P23H_HOR){let x=40;for(const g of [...w.gaps,[1560,1560]]){ctx.fillRect(x,w.y0,g[0]-x,16);x=g[1];}}
 for(const w of P23H_VER){let y=w.y0;for(const g of [...w.gaps,[w.y1,w.y1]]){ctx.fillStyle='#4b3a2c';ctx.fillRect(w.x-8,y,16,g[0]-y);ctx.fillStyle='#8a6c4f';ctx.fillRect(w.x-5,y,3,g[0]-y);y=g[1];}}
 for(const d of [P23H_FRONT,P23H_BACK]){ctx.fillStyle='#2b1d17';ctx.fillRect(d.x-46,998,92,20);ctx.fillStyle='#2a6fb3';ctx.fillRect(d.x-42,1002,84,12);ctx.fillStyle='#d5b66b';ctx.fillRect(d.x+28,1006,5,4);}
 for(const x of [180,500,650,900,1080])p21Window(x-38,44);
 for(const [n,x] of P23H_NUM){p23dPlate(x,470,n);}
 // rugs, the key board
 c2Atlas(P23H_LR,16,336,64,32,860,250,256,70);c2Atlas(P23H_LR,144,256,64,32,180,250,160,72);c2Atlas(P23H_LR,144,256,64,32,520,250,160,72);for(let i=0;i<5;i++)c2Atlas(P23H_LR,336,256,64,16,90+i*290,560,260,48);c2Atlas(P23H_LR,16,336,64,32,420,800,190,150);
 ctx.fillStyle='#6b4b2e';ctx.fillRect(56,672,56,34);for(let i=0;i<6;i++){if(night&&sf.key&&i===2)continue;ctx.fillStyle='#e6c35a';ctx.fillRect(62+(i%3)*17,678+Math.floor(i/3)*14,5,8);}
 const L=[],at=(y,f)=>L.push({y,draw:f}),lying=night;
 for(const f of P23H_FURN)at(f.d[1]+f.d[3]-(f.f===0?20:0),()=>{const draw=()=>c2Atlas(f.a,...f.s,...f.d);
  if(f.bed&&lying)p23hSleeper(f,draw);else draw();});
 if(!night||sf.ringing&&sf.ringing.y===P23H_NOISE.tv.y||p23.inn&&p23.inn.tv&&!night)at(740,()=>{ctx.fillStyle=Math.floor(elapsed*8)%2?'rgba(120,200,255,.75)':'rgba(150,230,190,.75)';if(!night?p23.step==='settle':true)ctx.fillRect(482,700,46,24);});
 if(p23.stage==='inn')at(765,()=>p2DrawChar('local_granny',{x:224,y:765-P21_FEET,dir:'down',moving:false},{h:82,name:'ХОЗЯЙКА ОТЕЛЯ'}));
 for(const k of Object.keys(p23.h)){const h=p23.h[k];if(h.visible)at(h.y+P21_FEET,()=>p23DrawHero(h));}
 p23hSfLayers(at);
 L.sort((a,b)=>a.y-b.y);for(const l of L)l.draw();
 p23hOver();ctx.restore();
 if(night){const S=(x,y)=>({x:(x-c.x)*z+W/2,y:(y-c.y)*z+H/2}),lights=[[200,540],[640,540],[1060,540],[1420,540],[224,740],[880,700],[180,90],[650,90],[1080,90]].map(([x,y])=>({...S(x,y),r:170*z,a:.5}));p23hLights(S,z,lights,150);}
 p23hHud();
}
// a friend asleep: only the head on the pillow, the blanket is the lower part of the bed drawn again
function p23hSleeper(f,draw){
 draw();const [x,y,w,h]=f.d,im=P2_IMG[f.bed+'_summer_front'],cx=x+w/2,j=f.bed==='joni';
 if(p2ImgOk(im)){const iw=im.naturalWidth,ih=im.naturalHeight,sw=iw*(j?.36:.92),sh=ih*(j?.165:.44),dw=j?34:44,dh=dw*sh/sw;ctx.drawImage(im,(iw-sw)/2,0,sw,sh,cx-dw/2,y+8,dw,dh);
  ctx.save();ctx.beginPath();ctx.rect(x-4,y+h*.42,w+8,h);ctx.clip();draw();ctx.restore();}
 ctx.fillStyle='#e9eef7';ctx.font='bold 13px Arial';ctx.textAlign='center';ctx.globalAlpha=.6+Math.sin(elapsed*2.6+x)*.3;ctx.fillText('z',cx+28,y+4-(elapsed*13+x)%18);ctx.fillText('Z',cx+38,y-10-(elapsed*10+x)%14);ctx.globalAlpha=1;
 drawName(cx,y-8,j?'ДЖОНИ':'СЕРГЕЙ');
}
function p23hLights(S,z,lights,own){
 const sf=p23.sf,a=p23Lead();if(!sf.hidden)lights.push({...S(a.x,a.y+8),r:own*z,a:.65});if(sf.ringing)lights.push({...S(sf.ringing.x,sf.ringing.y-30),r:120*z,a:.6});
 p2DrawNight(p2.night,lights,sf.men.filter(s=>s.visible).map(s=>({...S(s.x+Math.cos(s.look)*10,s.y+8),angle:s.look,len:s.range*z,spread:s.spread})));
}
function p23hSfLayers(at){
 const sf=p23.sf;if(!sf)return;
 for(const s of sf.men)if(s.visible)at(s.y+P21_FEET,()=>{p2DrawChar(s.sheet,s,{h:84});if(s.markT>0){ctx.font='900 30px "Trebuchet MS",Arial';ctx.textAlign='center';ctx.lineWidth=5;ctx.strokeStyle='#2b1d17';ctx.fillStyle=s.mark==='!'?'#ff5a4d':'#ffd23f';ctx.strokeText(s.mark,s.x,s.y-54);ctx.fillText(s.mark,s.x,s.y-54);}});
 for(const t of sf.thrown){const k=Math.min(1,t.t);if(k<1)at(t.y1+400,()=>{ctx.fillStyle='#f3c623';ctx.beginPath();ctx.arc(t.x0+(t.x1-t.x0)*k,t.y0+(t.y1-t.y0)*k-Math.sin(k*Math.PI)*60,4,0,Math.PI*2);ctx.fill();});
  else if(t.ring>0)at(t.y1,()=>{ctx.strokeStyle='rgba(255,220,120,'+t.ring+')';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(t.x1,t.y1,(1-t.ring)*90+8,(1-t.ring)*36+4,0,0,Math.PI*2);ctx.stroke();});}
 if(sf.ringing)at(1e8,()=>{const r=sf.ringing;for(let i=0;i<3;i++){const k=(elapsed*1.1+i/3)%1;ctx.globalAlpha=1-k;ctx.strokeStyle='#ffd23f';ctx.lineWidth=3;ctx.beginPath();ctx.arc(r.x,r.y-34,14+k*50,0,Math.PI*2);ctx.stroke();}ctx.globalAlpha=1;});
}
// prompts, in world coordinates
function p23hOver(){if(dialogueOpen||p2.fade||p23.stage!=='inn'&&p23.stage!=='sf'||p23.sf&&(p23.sf.hidden||!p23.sf.on&&p23.stage==='sf'))return;const m=p23hNear(p23hActs(),1)[0];if(m)p21Marker(m.q.p.x,m.q.p.y-88,m.q.t);}
function p23hHud(){
 const sf=p23.sf;if(p23.stage!=='sf'||!sf)return;
 if(sf.expo>.02)uiBar(W/2-90,H-64,'ВАС ЗАМЕЧАЮТ',Math.min(100,sf.expo*100),'#e5533d',180);
 const t=sf.hidden?'ВЫ ПРЯЧЕТЕСЬ: '+p23hEnv().spots[sf.hidden].name.toUpperCase():'МОНЕТЫ: '+sf.coins+(sf.coins?' · E — бросить':'');
 ctx.font='900 12px "Trebuchet MS",Arial';const w=ctx.measureText(t).width+28;uiPanel(16,H-118,w,28);ctx.fillStyle='#3a2a1f';ctx.textAlign='left';ctx.fillText(t,30,H-100);
}
function p23hObjective(){
 const s=p23.step;
 if(p23.stage==='inn')return {go:'Вернитесь в отель на первой террасе: хозяйка нашла номер · E у двери',checkin:'Заселитесь: стойка в лобби · E'}[s]||(p23hInnLeft()?'Обживитесь: вещи в шкаф (номер 7) '+(p23.inn.unpack?'✓':'—')+' · чай в столовой '+(p23.inn.tea?'✓':'—')+' · футбол в лобби '+(p23.inn.tv?'✓':'—'):'Ложитесь спать: номер 7 · E у кровати');
 const sf=p23.sf;if(!sf||!sf.on)return '…';if(sf.hidden)return 'Сидите тихо. E — выйти из укрытия';
 return s==='city'?'Доберитесь до рыбака на причале. Шумом можно увести отчимов':sf.key?'Выйдите через чёрный ход: служебная комната справа внизу':'Возьмите ключ от чёрного хода: он висит в лобби у стойки';
}
function p23hGodNext(){
 const a=p23Lead();
 if(p23.stage==='inn'){if(p23.step==='go'){p23.step='checkin';p23hGoIn();return;}if(p23.step==='checkin'){p23.step='settle';p23Obj();return;}p23Enter('sf','hotel');return;}
 if(p23.step==='hotel'){p23Enter('sf','city');return;}p23.sf.on=true;p23.sf.hidden=null;a.visible=true;a.x=P23_SPOTS.fisher.x+40;a.y=P23_SPOTS.fisher.y-P21_FEET;
}
