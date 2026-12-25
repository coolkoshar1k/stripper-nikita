// Part 2 · Chapter 1 «Ночное приключение» (prefix p21). Story by the author; dialogue drafts: chapters/part2/dialogues.js.
// Stages (each one is a checkpoint, saved by p2Checkpoint):
//  bench   - the village bench after the final chapter; a message to Sergey; switch to Nikita (Tab); bus home.
//  yard    - Nikita's street and yard at night: road with cypresses, panel block, the plot with house, garage,
//            greenhouse and the garden behind the house.
//  home    - in the house: father at home only after the good ending of Part 1; table, doorbell, Serebrita, tea, bed.
//  night   - door being broken: prop the chair under the handle, hide (wardrobe / under the bed), the stepfathers
//            search the house; leave the hiding place unseen and get out through the back door. No hints on timing.
//  outside - hide in the yard (garage, behind the house, behind the tree in the greenhouse); move to another spot
//            unseen while they come for yours, 3 times.
//  morning - father and Serebrita come; chores: weeds, greenhouse, dishes; Sergey calls.
// Coordinates: village = Part 1 world; yard = its own map (P21_YARD); house = one screen like Chapter 2 rooms.
// Feet are at actor.y+35 everywhere (hitboxes and depth).
'use strict';
const P21_D=window.PART2_CH1_DIALOGUES||{};
function p21Say(key,cb){beginDialogueQueue(parseDialogueText(P21_D[key]||'Система: Диалог пока не добавлен.'),cb||(()=>{}));}
let p21=null;
const P21_STAGE_NAMES={bench:'лавочка',yard:'дорога домой',home:'дома',night:'ночь',outside:'прятки во дворе',morning:'утро'};
const P21_FEET=35;

// ---------- yard map ----------
// The map follows OpenStreetMap around the author's coordinates: the big road with the roundabout and the
// cypress slope at the top, the mahalla of private houses below it, Nikita's plot on a side lane and the
// 4-storey blocks next to it. Sizes are squeezed for the game and the lanes are straightened.
const P21_PLOT={x:1100,y:1010,w:1000,h:680},P21_GATE={x1:1540,x2:1660,y:1690};
const P21_HOUSE={x:1478,y:1260,w:346,h:317},P21_GARAGE={x:1890,y:1410,w:183,h:138},P21_GREEN={x:1130,y:1030,w:272,h:202};
const P21_BEDS=[{x:1480,y:1040,w:190,h:90},{x:1690,y:1040,w:190,h:90}];
// Neighbours' walled plots with their houses, and the 4-storey blocks (Turkiston and Mukimi streets).
const P21_TREE_IN_GREEN={x:1345,y:1120};
const P21_TAPCHAN={x:1150,y:1420,w:170,h:137}; // in Nikita's yard, left of the house, under the grapevine
const P21_TRELLIS={x:1120,y:1300,w:230,h:244};
const P21_DOOR_FRONT={x:1651,y:1620},P21_DOOR_BACK={x:1651,y:1226};
const P21_CYPRESS=[];for(const [x,y] of [[1120,1026],[1120,1670],[2080,1026],[2080,1670],[1430,1022],[1900,1022]])P21_CYPRESS.push({x,y,s:.75});
// Leafy trees (assets/world tree_1..3): Tashkent lanes are lined with big trees, gardens behind every wall.
// Placed with a fixed seed so the map is the same every time. {x,y} is the trunk base, s the scale.
// Hiding spots outside: where Nikita presses E, and the node the stepfathers search.
const P21_SPOTS={garage:{x:1981,y:1570,node:'G',name:'гараж'},back:{x:1750,y:1230,node:'BK',name:'за домом'},green:{x:1335,y:1160,node:'GI',name:'за деревом в теплице'}};
// Waypoints for the stepfathers outside (actor coordinates) and their links.
const P21_NODES={F:[1651,1620],FL:[1390,1630],FR:[1880,1630],L:[1400,1430],R:[1880,1400],G:[1981,1595],BL:[1418,1280],BC:[1651,1230],BK:[1750,1230],BR:[1890,1260],GD:[1266,1275],GI:[1266,1175]};
const P21_LINKS=[['F','FL'],['F','FR'],['FL','L'],['L','BL'],['L','GD'],['BL','GD'],['BL','BC'],['BC','BK'],['BK','BR'],['BR','R'],['R','FR'],['FR','G'],['GD','GI']];

function p21YardBlocked(x,y){
 const fy=y+P21_FEET;
 if(!(x>P21_PLOT.x-14&&x<P21_PLOT.x+P21_PLOT.w+14&&fy>P21_PLOT.y-12&&fy<P21_PLOT.y+P21_PLOT.h+14))return p21StreetBlocked(x,fy);
 const night=p21&&(p21.stage==='night'||p21.stage==='outside');
 // Nikita's fence; the gate is locked at night
 if(fy>P21_PLOT.y&&fy<P21_PLOT.y+P21_PLOT.h&&(Math.abs(x-P21_PLOT.x)<12||Math.abs(x-(P21_PLOT.x+P21_PLOT.w))<12))return true;
 if(Math.abs(fy-(P21_PLOT.y+P21_PLOT.h))<12&&x>P21_PLOT.x&&x<P21_PLOT.x+P21_PLOT.w&&(night||x<P21_GATE.x1||x>P21_GATE.x2))return true;
 if(Math.abs(fy-P21_PLOT.y)<10&&x>P21_PLOT.x&&x<P21_PLOT.x+P21_PLOT.w)return true;
 if(x>P21_HOUSE.x+10&&x<P21_HOUSE.x+P21_HOUSE.w-10&&fy>P21_HOUSE.y+30&&fy<P21_HOUSE.y+P21_HOUSE.h-6)return true;
 if(x>P21_GARAGE.x&&x<P21_GARAGE.x+P21_GARAGE.w&&fy>P21_GARAGE.y+40&&fy<P21_GARAGE.y+P21_GARAGE.h)return true;
 const g=P21_GREEN;
 if(x>g.x&&x<g.x+g.w&&fy>g.y+10&&fy<g.y+g.h+4){
  if(x<g.x+16||x>g.x+g.w-16||fy<g.y+26)return true;
  if(fy>g.y+g.h-14&&(x<g.x+106||x>g.x+166))return true;
  if(Math.hypot(x-P21_TREE_IN_GREEN.x,fy-P21_TREE_IN_GREEN.y-30)<22)return true;
 }
 for(const b of P21_BEDS)if(x>b.x&&x<b.x+b.w&&fy>b.y&&fy<b.y+b.h)return true;
 const t=P21_TAPCHAN;if(x>t.x&&x<t.x+t.w&&fy>t.y+t.h*.45&&fy<t.y+t.h)return true;
 return false;
}

// ---------- helpers ----------
function p21Actor(x,y,dir='down'){return {x,y,dir,visible:true,moving:false,walkPhase:0};}
function p21Near(a,p,r){return Math.hypot(a.x-p.x,a.y-p.y)<r;}
function p21Ang(d){return d==='right'?0:d==='down'?Math.PI/2:d==='left'?Math.PI:-Math.PI/2;}
function p21DirOf(dx,dy){return Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');}
function p21AngDiff(a,b){let d=a-b;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;return Math.abs(d);}
// Liang–Barsky: does the segment cross the rectangle?
function p21SegHits(x1,y1,x2,y2,r){
 let t0=0,t1=1;const dx=x2-x1,dy=y2-y1;
 for(const [p,q] of [[-dx,x1-r.x],[dx,r.x+r.w-x1],[-dy,y1-r.y],[dy,r.y+r.h-y1]]){
  if(p===0){if(q<0)return false;continue;}const t=q/p;if(p<0){if(t>t1)return false;if(t>t0)t0=t;}else{if(t<t0)return false;if(t<t1)t1=t;}
 }
 return true;
}
// Does a stepfather see the point (x,y)? Cone of his flashlight, plus a short range all round.
function p21Sees(s,x,y,walls){
 const dx=x-s.x,dy=y-s.y,d=Math.hypot(dx,dy);
 if(d<46)return true;if(d>s.range)return false;
 if(p21AngDiff(Math.atan2(dy,dx),s.look)>s.spread)return false;
 for(const w of walls)if(p21SegHits(s.x,s.y+18,x,y+18,w))return false;
 return true;
}
function p21Turn(s,target,dt,speed=4){let d=target-s.look;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;s.look+=clamp(d,-speed*dt,speed*dt);}
function p21Step(a,tx,ty,dt,speed){const dx=tx-a.x,dy=ty-a.y,d=Math.hypot(dx,dy);if(d<3){a.moving=false;return true;}const s=Math.min(d,speed*dt);a.x+=dx/d*s;a.y+=dy/d*s;a.moving=true;a.walkPhase=(a.walkPhase||0)+dt*9;a.dir=p21DirOf(dx,dy);return false;}
function p21Marker(x,y,label){
 ctx.save();ctx.font='900 11px "Trebuchet MS",Arial';const tw=Math.max(96,ctx.measureText(label).width+22);
 uiPanel(x-tw/2,y-24,tw,22,9);ctx.fillStyle='#3a2a1f';ctx.textAlign='center';ctx.fillText(label,x,y-9);ctx.restore();
}
function p21Loop(name,interval){p21StopLoop();const play=()=>p2Sound(name);play();p21.loop=setInterval(play,interval);}
function p21StopLoop(){if(p21&&p21.loop){clearInterval(p21.loop);p21.loop=null;}}
function p21After(fn,ms){p21.timers.push({t:ms/1000,fn});}
function p21Timers(dt){for(const t of [...p21.timers]){t.t-=dt;if(t.t<=0){p21.timers.splice(p21.timers.indexOf(t),1);t.fn();}}}
function p21SetStage(stage){p21.stage=stage;p2Checkpoint();p2RefreshObjective();}
function p21Obj(){p2RefreshObjective();}

// ---------- stages ----------
function p21Start(data){
 p21StopLoop();
 p21={stage:'bench',scene:'village',step:'',cam:{x:1051,y:900},npc:{},sfs:[],hidden:null,chair:'table',doorTimer:0,bangT:0,shake:0,relocs:0,
  weeds:[[1505,1110],[1590,1090],[1650,1115],[1720,1110],[1800,1090],[1865,1115]].map(([x,y])=>({x,y,done:false})),
  plants:[[1190,1080],[1280,1070],[1370,1080]].map(([x,y])=>({x,y,done:false})),can:false,dishes:0,choresTalked:false,loop:null,t:0,timers:[]};
 const stage=data&&P21_STAGE_NAMES[data.stage]?data.stage:'bench';
 ({bench:p21EnterBench,yard:p21EnterYard,home:p21EnterHome,night:p21EnterNight,outside:p21EnterOutside,morning:p21EnterMorning})[stage]();
 p2FadeIn(1.6,stage==='bench'?'НОЧНОЕ ПРИКЛЮЧЕНИЕ':'');
}
function p21Stop(){p21StopLoop();}

function p21EnterBench(){
 p21.timers=[];
 p21.stage='bench';p21.scene='village';p21.step='sitting';p2.character='sergey';p2.night=.55;
 actors.sergey.visible=false;actors.nikita.visible=false;actors.abdu.visible=false;
 camera.x=clamp(C6_BENCH.x+120,W/2,WORLD.w-W/2);camera.y=clamp(C6_BENCH.y,H/2,WORLD.h-H/2);
 $('clock').textContent='21:40 · КИШЛАК';p2Checkpoint();
 p21After(()=>{if(p21&&p21.step==='sitting'&&part2Active)p21Say('bench',()=>{p2Sound('p2_message.wav');p21Say('message',()=>{p21.step='switch';p21Obj();p21Say('switchHint',()=>p2ShowSwitch(true));});});},2000);
}
function p21SwitchToNikita(){
 const n=actors.nikita;n.visible=true;n.x=C6_BENCH.x+70;n.y=C6_BENCH.y+40;n.dir='down';n.moving=false;
 p21.step='walk';controlled='nikita';p21Obj();showToast('Теперь вы играете за Никиту',2.6);
}
function p21EnterYard(fromBus){
 p21.timers=[];
 p21.stage='yard';p21.scene='yard';p21.step='walk';p2.character='nikita';p2.night=.6;
 const n=actors.nikita;n.visible=true;n.x=P21_SPAWN.x;n.y=P21_SPAWN.y;n.dir='down';p21.cam={x:n.x,y:n.y};
 p21.bus=fromBus!==false?{d:0}:null;p21.npc={};
 $('clock').textContent='22:30 · ДОМ НИКИТЫ';p2Checkpoint();p21Obj();
}
function p21EnterHome(){
 p21.timers=[];
 p21.stage='home';p21.scene='house';p21.hcam=null;p2.character='nikita';p2.night=0;
 const n=actors.nikita;n.visible=true;n.x=P21_IN.frontDoor.x;n.y=P21_IN.frontDoor.y-10;n.dir='up';
 p21.chair='table';p21.npc={};
 if(p2.route==='good'){p21.npc.father=p21Actor(420,230,'down');p21.step='greet';}
 else p21.step='greet';
 $('clock').textContent='22:40 · ДОМ';p2Checkpoint();p21Obj();
 p21After(()=>{if(p21&&p21.step==='greet'&&part2Active)p21Say(p2.route==='good'?'homeFather':'homeAlone',()=>{p21.step='sit';p21Obj();});},1700);
}
function p21EnterNight(){
 p21.timers=[];
 p21.stage='night';p21.scene='house';p21.hcam=null;p2.character='nikita';p2.night=.62;p21.npc={};p21.sfs=[];p21.hidden=null;p21.chair='table';
 const n=actors.nikita;n.visible=false;n.x=P21_IN.bed.x;n.y=P21_IN.bed.y+12;n.dir='down';
 p21.step='asleep';p21.doorTimer=0;p21.bangT=0;
 $('clock').textContent='03:10 · НОЧЬ';p2Checkpoint();p21Obj();
 p21After(()=>{if(!p21||p21.step!=='asleep'||!part2Active)return;p21Loop('p2_door_bang.wav',900);p21.shake=1;
  p21Say('bang',()=>{n.visible=true;p21.step='barricade';p21.doorTimer=16;p21Obj();});},1600);
}
function p21EnterOutside(){
 p21.timers=[];
 p21StopLoop();p21.stage='outside';p21.scene='yard';p2.character='nikita';p2.night=.66;p21.hidden=null;p21.lastSpot=null;p21.relocs=0;
 const n=actors.nikita;n.visible=true;n.x=P21_DOOR_BACK.x;n.y=P21_DOOR_BACK.y+4;n.dir='up';p21.cam={x:n.x,y:n.y};p21.bus=null;p21.npc={};
 p21.step='hide';p21.t=0;
 p21.sfs=[p21MakeStepfather('stepfather1',P21_NODES.F,'ОТЧИМ'),p21MakeStepfather('stepfather2',P21_NODES.F,'ОТЧИМ')];
 p21.sfs.forEach((s,i)=>{s.visible=false;s.delay=4.5+i*2.2;s.mode='wait';});
 $('clock').textContent='03:40 · НОЧЬ';p2Checkpoint();p21Obj();
}
function p21EnterMorning(){
 p21.timers=[];
 p21StopLoop();p21.stage='morning';p21.scene='yard';p2.character='nikita';p2.night=0;p21.sfs=[];p21.hidden=null;p21.fading=false;
 const n=actors.nikita;n.visible=true;n.x=P21_DOOR_FRONT.x;n.y=P21_DOOR_FRONT.y+10;n.dir='down';p21.cam={x:n.x,y:n.y};p21.bus=null;
 p21.npc={serebrita:p21Actor(1575,1770,'up')};p21.npc.serebrita.path=[[1575,1730],[1560,1650],[1530,1625]];
 if(p2.route==='good'){p21.npc.father=p21Actor(1630,1775,'up');p21.npc.father.path=[[1630,1730],[1640,1650],[1770,1625]];}
 p21.step='arrive';
 $('clock').textContent='08:20 · УТРО';p2Checkpoint();p21Obj();
}

// ---------- the stepfathers ----------
function p21MakeStepfather(sheet,pos,name){return {sheet,name,x:pos[0],y:pos[1],dir:'down',look:Math.PI/2,range:300,spread:.62,visible:true,moving:false,walkPhase:0,path:[],mode:'walk',wait:0,target:null};}
function p21NearestNode(x,y){let best=null,bd=1e9;for(const [k,[nx,ny]] of Object.entries(P21_NODES)){const d=Math.hypot(nx-x,ny-y);if(d<bd){bd=d;best=k;}}return best;}
function p21PathTo(from,to){
 const prev={[from]:null},q=[from];
 while(q.length){const c=q.shift();if(c===to)break;for(const [a,b] of P21_LINKS){const n=a===c?b:b===c?a:null;if(n&&!(n in prev)){prev[n]=c;q.push(n);}}}
 const path=[];for(let c=to;c;c=prev[c])path.unshift(c);return path;
}
// Grid path (16 px cells, 8 directions) from (fx,fy) to the free cell nearest (tx,ty) inside box b, so the stepfathers
// walk around furniture, walls and buildings instead of through them. blocked(x,y) takes actor coordinates (feet = y+35).
function p21FindPath(blocked,fx,fy,tx,ty,b,step=16){
 const cols=Math.ceil((b.x1-b.x0)/step),rows=Math.ceil((b.y1-b.y0)/step),prev=new Int32Array(cols*rows).fill(-2),P=k=>[b.x0+(k%cols)*step,b.y0+Math.floor(k/cols)*step];
 const sc=clamp(Math.round((fx-b.x0)/step),0,cols-1),sr=clamp(Math.round((fy-b.y0)/step),0,rows-1),start=sr*cols+sc,q=[start];prev[start]=-1;let best=start,bd=1e9;
 for(let h=0;h<q.length;h++){const k=q[h],[x,y]=P(k),d=Math.hypot(x-tx,y-ty);if(d<bd){bd=d;best=k;}if(d<18)break;const c=k%cols,r=Math.floor(k/cols);
  for(const [dc,dr] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const nc=c+dc,nr=r+dr;if(nc<0||nr<0||nc>=cols||nr>=rows)continue;const nk=nr*cols+nc;if(prev[nk]!==-2)continue;const [nx,ny]=P(nk);if(blocked(nx,ny)||blocked((x+nx)/2,(y+ny)/2))continue;prev[nk]=k;q.push(nk);}}
 const pts=[];for(let k=best;k>=0;k=prev[k])pts.unshift(P(k));pts.shift();
 if(bd<18&&!blocked(tx,ty))pts.push([tx,ty]);return pts;
}
const P21_HOUSE_BOX={x0:56,y0:90,x1:1224,y1:800};
function p21PlotBox(){return {x0:P21_PLOT.x+16,y0:P21_PLOT.y+20,x1:P21_PLOT.x+P21_PLOT.w-16,y1:P21_PLOT.y+P21_PLOT.h-30};}
function p21PickTarget(s){
 const other=p21.sfs.find(o=>o!==s),taken=other&&other.target,spots=Object.keys(P21_SPOTS).filter(k=>k!==taken&&k!==s.lastTarget);
 const prefer=p21.hidden&&spots.includes(p21.hidden)&&Math.random()<.6?p21.hidden:spots[Math.floor(Math.random()*spots.length)];
 s.target=prefer;const n=P21_NODES[P21_SPOTS[prefer].node];s.path=p21FindPath(p21YardBlocked,s.x,s.y,n[0],n[1],p21PlotBox());s.mode='walk';
}
function p21UpdateOutsideSf(s,dt){
 if(s.mode==='wait'){s.delay-=dt;if(s.delay<=0){s.visible=true;s.x=P21_NODES.F[0];s.y=P21_NODES.F[1];p21PickTarget(s);}return;}
 if(s.mode==='leave'){const p=s.path[0];if(!p){s.visible=false;return;}if(p21Step(s,p[0],p[1],dt,120))s.path.shift();p21Turn(s,p21Ang(s.dir),dt);return;}
 if(s.mode==='walk'){
  const p=s.path[0];if(!p){s.mode='search';s.wait=2.6;return;}
  if(p21Step(s,p[0],p[1],dt,92))s.path.shift();p21Turn(s,p21Ang(s.dir),dt);return;
 }
 if(s.mode==='search'){
  s.moving=false;const sp=P21_SPOTS[s.target];p21Turn(s,Math.atan2(sp.y-s.y,sp.x-s.x)+Math.sin(p21.t*2.2)*.5,dt);
  s.wait-=dt;if(s.wait<=0){if(p21.hidden===s.target){p21Caught();return;}s.lastTarget=s.target;p21PickTarget(s);}
 }
}
// Inside the house: two scripted searches with random waits; who takes the bedroom first is random.
function p21BreakIn(){
 p21StopLoop();p2Sound('p2_door_bang.wav',1.6);p21.shake=1.6;p21.chair='broken';
 if(!p21.hidden){p21Caught();return;}
 const routes=p21HouseRoutes();p21.step='search';
 p21.sfs=[p21MakeStepfather('stepfather1',[710,770],'ОТЧИМ'),p21MakeStepfather('stepfather2',[710,770],'ОТЧИМ')];
 p21.sfs.forEach((s,i)=>{s.route=routes[i];s.range=330;s.look=-Math.PI/2;});
 p21Say('breakIn');
}
function p21UpdateHouseSf(s,dt){
 const st=s.route[0];if(!st){s.visible=false;return;}
 if(!s.arrived){if(!s.path)s.path=p21FindPath(p21HouseBlocked,s.x,s.y,st.x,st.y,P21_HOUSE_BOX);const p=s.path[0];
  if(!p){s.arrived=true;s.wait=st.wait;s.moving=false;}else if(p21Step(s,p[0],p[1],dt,110))s.path.shift();p21Turn(s,p21Ang(s.dir),dt,5);return;}
 if(st.look!==undefined)p21Turn(s,st.look+Math.sin(p21.t*2)*.45,dt);
 s.wait-=dt;if(s.wait>0)return;
 if(st.spot&&p21.hidden===st.spot){p21Caught();return;}
 s.route.shift();s.arrived=false;s.path=null;
}
function p21Caught(){p21StopLoop();p2GameOver('Отчимы нашли Никиту','Они осмотрели укрытие, пока вы в нём сидели, или заметили вас по дороге.');}

// ---------- update ----------
function p21Update(dt){
 p21.t+=dt;p21Timers(dt);if(p21.shake>0)p21.shake=Math.max(0,p21.shake-dt*1.2);
 const n=actors.nikita;
 if(p21.scene==='village'){
  if(p21.step==='walk')p2Walk(n,dt,(x,y)=>x<30||y<40||x>WORLD.w-30||y>WORLD.h-30||collision(x,y,'nikita'));
  const fx=p21.step==='walk'?n.x:C6_BENCH.x+120,fy=p21.step==='walk'?n.y:C6_BENCH.y;
  camera.x+=(clamp(fx,W/2,WORLD.w-W/2)-camera.x)*Math.min(1,dt*5);camera.y+=(clamp(fy,H/2,WORLD.h-H/2)-camera.y)*Math.min(1,dt*5);
  for(const c of civilians){c.walk+=dt;c.x+=Math.sin(c.walk*.7)*4*dt;c.y+=Math.cos(c.walk*.55)*2*dt;}
  return;
 }
 if(p21.scene==='yard'){
  if(p21.bus){p21.bus.d+=dt*(p21.bus.d<80?60:240);if(p21.bus.d>1900)p21.bus=null;}
  if(!p21.hidden){const swim=p21InWater(n.x,n.y+P21_FEET);if(swim&&!p21.swimNoted){p21.swimNoted=true;showToast('Никита купается в пруду',2);}
   if(swim)c5bWalk(n,dt,105,p21YardBlocked);else p2Walk(n,dt,p21YardBlocked);}
  const t=p21.hidden?P21_SPOTS[p21.hidden]:n;
  p21.cam.x+=(clamp(t.x,P21_YARD.x0+W/2,P21_YARD.x1-W/2)-p21.cam.x)*Math.min(1,dt*5);p21.cam.y+=(clamp(t.y,P21_YARD.y0+H/2,P21_YARD.y1-H/2)-p21.cam.y)*Math.min(1,dt*5);
  if(p21.stage==='outside')p21UpdateOutside(dt);
  if(p21.stage==='morning')p21UpdateMorning(dt);
  return;
 }
 // house
 if(p21.step!=='sitting'&&p21.step!=='asleep'&&!p21.hidden&&n.visible)p2Walk(n,dt,p21HouseBlocked,165);
 p21HouseCam(dt);
 if(p21.stage==='night')p21UpdateNight(dt);
 if(p21.stage==='morning')p21UpdateMorning(dt);
}
function p21UpdateNight(dt){
 const n=actors.nikita;
 if(p21.step==='barricade'||p21.step==='hideNow'){
  p21.doorTimer-=dt;p21.shake=Math.max(p21.shake,.35);
  if(p21.doorTimer<=0)p21BreakIn();
  return;
 }
 if(p21.step==='search'){
  for(const s of p21.sfs){p21UpdateHouseSf(s,dt);if(p2GameOverShown)return;}
  if(!p21.hidden){
   const seen=p21.sfs.some(s=>s.visible&&p21Sees(s,n.x,n.y,P21_HOUSE_WALLS));
   p21.exposed=seen?(p21.exposed||0)+dt:0;if(p21.exposed>.3)p21Caught();
  }
 }
}
function p21UpdateOutside(dt){
 const n=actors.nikita;
 for(const s of p21.sfs){p21UpdateOutsideSf(s,dt);if(p2GameOverShown)return;}
 if(p21.step==='giveup'){if(p21.sfs.every(s=>!s.visible)&&!p21.fading){p21.fading=true;p2FadeTo(()=>p21EnterMorning(),'УТРО',1.4);}return;}
 if(!p21.hidden){
  const walls=[{x:P21_HOUSE.x+10,y:P21_HOUSE.y+20,w:P21_HOUSE.w-20,h:P21_HOUSE.h-30},{x:P21_GARAGE.x,y:P21_GARAGE.y+20,w:P21_GARAGE.w,h:P21_GARAGE.h-20}];
  const seen=p21.sfs.some(s=>s.visible&&p21Sees(s,n.x,n.y,walls));
  p21.exposed=seen?(p21.exposed||0)+dt:0;if(p21.exposed>.3)p21Caught();
 }
}
function p21UpdateMorning(dt){
 const n=actors.nikita;
 if(p21.step==='arrive'&&p21.scene==='yard'){
  let done=true;for(const a of Object.values(p21.npc)){const p=a.path&&a.path[0];if(!p)continue;done=false;if(p21Step(a,p[0],p[1],dt,110))a.path.shift();}
  if(done){p21.step='talk';for(const a of Object.values(p21.npc))a.dir='up';p21Say(p2.route==='good'?'morningFather':'morningAlone',()=>{p21.step='chores';p21Obj();});}
 }
 if(p21.step==='chores'&&p21.scene==='house'&&p21.dishes<1&&keys.e&&p21Near(n,P21_IN.sink,70)){
  p21.dishes=Math.min(1,p21.dishes+dt/2.4);n.dir='up';if(p21.dishes>=1){p2Sound('p2_message.wav',.5);showToast('Посуда вымыта',2);p21Obj();p21CheckChores();}
 }
}
function p21ChoresLeft(){return {weeds:p21.weeds.filter(w=>!w.done).length,plants:p21.plants.filter(p=>!p.done).length,dishes:p21.dishes<1};}
function p21CheckChores(){
 const c=p21ChoresLeft();if(c.weeds||c.plants||c.dishes)return;
 p21.step='call';p21Obj();
 p21Say('choresDone',()=>{p21Loop('p2_phone.wav',2600);p21After(()=>{p21StopLoop();p21Say('call',()=>p21End());},2800);});
}
function p21End(){
 p21.step='end';p2WriteSlot('auto');
 p2FadeTo(()=>p2Begin({version:2,chapter:'ch2',route:p2.route,playtime:p2.playtime,data:null}),'ГЛАВА 2',1.6);
}

// ---------- interaction (E) ----------
function p21Interact(){
 const n=actors.nikita;
 if(p21.scene==='village'){
  if(p21.step==='walk'&&p21Near(n,busStop,130)){p21.step='bus';p2FadeTo(()=>p21EnterYard(true),'НИКИТА ЕДЕТ ДОМОЙ',1.5);}
  return;
 }
 if(p21.scene==='yard'){
  if(p21.stage==='outside'){p21InteractOutside();return;}
  if(p21Near(n,{x:P21_DOOR_FRONT.x,y:P21_DOOR_FRONT.y},80)){
   if(p21.stage==='yard')p2FadeTo(()=>p21EnterHome(),'',1.1);
   else if(p21.stage==='morning'&&p21.step!=='arrive'&&p21.step!=='talk')p2FadeTo(()=>{p21.scene='house';p21.hcam=null;n.x=P21_IN.frontDoor.x;n.y=P21_IN.frontDoor.y-10;n.dir='up';},'',1);
   return;
  }
  if(p21.stage==='morning'&&p21.step==='chores'){
   if(p21Near(n,P21_DOOR_BACK,70)){p2FadeTo(()=>{p21.scene='house';p21.hcam=null;n.x=P21_IN.backDoor.x;n.y=P21_IN.backDoor.y+10;n.dir='down';},'',1);return;}
   const w=p21.weeds.find(w=>!w.done&&Math.hypot(n.x-w.x,n.y+P21_FEET-(w.y+24))<62);
   if(w){w.done=true;playSfx('pickup');const left=p21ChoresLeft().weeds;showToast(left?'Сорняк выдран · осталось '+left:'Огород прополот',1.6);p21Obj();p21CheckChores();return;}
   if(!p21.can&&p21Near(n,{x:1220,y:1260},70)){p21.can=true;playSfx('pickup');showToast('Лейка у вас. Полейте растения в теплице',2.2);p21Obj();return;}
   const pl=p21.can&&p21.plants.find(p=>!p.done&&Math.hypot(n.x-p.x,n.y+P21_FEET-(p.y+40))<70);
   if(pl){pl.done=true;playSfx('pickup');const left=p21ChoresLeft().plants;showToast(left?'Полито · осталось '+left:'Теплица полита',1.6);p21Obj();p21CheckChores();return;}
  }
  return;
 }
 // house
 if(p21.stage==='home'){
  if(p21.step==='sit'&&p21Near(n,P21_IN.chair,70)){
   p21.step='sitting';n.visible=false;if(p21.npc.father){p21.npc.father.sit=true;}
   p21Say(p2.route==='good'?'tableFather':'tableAlone',()=>{p2Sound('p2_doorbell.wav');p21Say('doorbell',()=>{p21.step='door';n.visible=true;n.x=P21_IN.chair.x+10;n.y=P21_IN.chair.y+40;n.dir='down';p21Obj();});});
   return;
  }
  if(p21.step==='door'&&p21Near(n,P21_IN.frontDoor,80)){
   p21.npc.serebrita=p21Actor(P21_IN.frontDoor.x+30,P21_IN.frontDoor.y-4,'up');n.dir='down';
   p21Say('serebritaDoor',()=>p2FadeTo(()=>{p21.step='tea';n.visible=false;p21.npc.serebrita.sit=true;
    p21After(()=>p21Say(p2.route==='good'?'teaFather':'teaAlone',()=>p2FadeTo(()=>{p21.npc={};p21.step='bed';n.visible=true;n.x=P21_IN.chair.x+10;n.y=P21_IN.chair.y+40;p21Obj();},'ЧАЕПИТИЕ ОКОНЧЕНО',1.3)),1500);},'ЧАЕПИТИЕ',1.3));
   return;
  }
  if(p21.step==='bed'&&p21Near(n,P21_IN.bed,80)){p21.step='asleep';n.visible=false;p2FadeTo(()=>p21EnterNight(),'НЕСКОЛЬКО ЧАСОВ СПУСТЯ…',1.5);return;}
  if(p21Near(n,P21_IN.frontDoor,70)&&p21.step!=='door'){p2FadeTo(()=>{p21.stage='yard';p21.scene='yard';n.x=P21_DOOR_FRONT.x;n.y=P21_DOOR_FRONT.y+20;n.dir='down';p21.cam={x:n.x,y:n.y};p21Obj();},'',1);return;}
  return;
 }
 if(p21.stage==='night'){
  if(p21.hidden){ // leave the hiding place
   const sp=P21_HOUSE_SPOTS[p21.hidden];p21.hidden=null;n.visible=true;n.x=sp.x;n.y=sp.y+18;n.dir='down';playSfx('click');p21Obj();return;
  }
  if(p21.step==='barricade'){
   if(p21.chair==='table'&&p21Near(n,P21_IN.chair,72)){p21.chair='carried';playSfx('pickup');p21Obj();return;}
   if(p21.chair==='carried'&&p21Near(n,P21_IN.frontDoor,85)){p21.chair='door';p21.doorTimer+=18;playSfx('confirm');p21.step='hideNow';p21Say('chairDone',()=>p21Obj());return;}
  }
  if(p21.step==='barricade'||p21.step==='hideNow'||p21.step==='search'){
   for(const [k,sp] of Object.entries(P21_HOUSE_SPOTS))if(p21Near(n,sp,62)){p21.hidden=k;n.visible=false;playSfx('click');showToast('Вы спрятались: '+sp.name+' · E — выйти',2.2);p21Obj();return;}
   if(p21Near(n,P21_IN.backDoor,70)){
    if(p21.step==='search'){p2FadeTo(()=>p21EnterOutside(),'',1);return;}
    showToast('Задняя дверь ведёт во двор. Там тоже могут ждать — лучше спрятаться в доме',2.8);return;
   }
  }
  return;
 }
 if(p21.stage==='morning'){
  if(p21Near(n,P21_IN.frontDoor,70)){p2FadeTo(()=>{p21.scene='yard';n.x=P21_DOOR_FRONT.x;n.y=P21_DOOR_FRONT.y+20;n.dir='down';p21.cam={x:n.x,y:n.y};},'',1);return;}
  if(p21Near(n,P21_IN.backDoor,70)){p2FadeTo(()=>{p21.scene='yard';n.x=P21_DOOR_BACK.x;n.y=P21_DOOR_BACK.y+4;n.dir='up';p21.cam={x:n.x,y:n.y};},'',1);return;}
  if(p21.dishes<1&&p21Near(n,P21_IN.sink,70))showToast('Держите E, чтобы помыть посуду',1.6);
 }
}
function p21InteractOutside(){
 const n=actors.nikita;
 if(p21.step==='giveup')return;
 if(p21.hidden){const sp=P21_SPOTS[p21.hidden];p21.lastSpot=p21.hidden;p21.hidden=null;n.visible=true;n.x=sp.x;n.y=sp.y+(p21.lastSpot==='garage'?40:16);n.dir='down';playSfx('click');p21Obj();return;}
 for(const [k,sp] of Object.entries(P21_SPOTS)){
  if(!p21Near(n,sp,66))continue;
  const from=p21.lastSpot,coming=from&&p21.sfs.some(s=>s.visible&&s.target===from);
  p21.hidden=k;n.visible=false;playSfx('click');
  if(from&&from!==k&&coming){p21.relocs++;showToast('Перепрятались: '+p21.relocs+'/3',1.8);}
  else showToast('Вы спрятались: '+sp.name+' · E — выйти',2);
  p21.lastSpot=null;p21Obj();
  if(p21.relocs>=3){p21.step='giveup';p21Say('giveUp',()=>{for(const s of p21.sfs){s.mode='leave';s.visible=true;s.path=[...p21FindPath(p21YardBlocked,s.x,s.y,P21_NODES.F[0],P21_NODES.F[1],p21PlotBox()),[1600,1670],[1600,1750],[1600,1840]];}});}
  return;
 }
}

// ---------- drawing ----------
function p21Draw(){
 if(p21.scene==='village')p21DrawVillage();else if(p21.scene==='yard')p21DrawYard();else p21DrawHouse();
}
// drawWorld() adds these to its depth sorting (see chapter1.js).
function p2Layers(){
 if(!part2Active||!p21||p21.scene!=='village'||p21.step==='walk'||p21.step==='bus')return [];
 return [{y:C6_BENCH.y+12,draw:()=>{c6DrawSitting(imgs.sergey_front,350,650,74);c6DrawSitting(imgs.nikita_front,385,650,74);drawName(350,594,'СЕРГЕЙ');drawName(385,580,'НИКИТА');}}];
}
function p21DrawVillage(){
 drawWorld();const n=actors.nikita,sx=n.x-camera.x+W/2,sy=n.y-camera.y+H/2;
 p2DrawNight(p2.night,[{x:p21.step==='walk'?sx:C6_BENCH.x+20-camera.x+W/2,y:p21.step==='walk'?sy:C6_BENCH.y-camera.y+H/2,r:200}],[]);
 if(p21.step==='walk'&&p21Near(n,busStop,260)){ctx.save();ctx.translate(Math.round(W/2-camera.x),Math.round(H/2-camera.y));p21Marker(busStop.x,busStop.y-70,'ОСТАНОВКА · E');ctx.restore();}
}
function p21Img(im,x,y,w,h){if(p2ImgOk(im))ctx.drawImage(im,x,y,w,h);}
function p21DrawFenceH(x1,x2,y){const im=worldImgs.fence_h;if(!p2ImgOk(im))return;for(let x=x1;x<x2;x+=80)ctx.drawImage(im,0,0,im.naturalWidth*Math.min(1,(x2-x)/80),im.naturalHeight,x,y-13,Math.min(80,x2-x),13);}
function p21DrawFenceV(x,y1,y2){const im=worldImgs.fence_v;if(!p2ImgOk(im))return;for(let y=y1;y<y2;y+=80)ctx.drawImage(im,0,0,im.naturalWidth,im.naturalHeight*Math.min(1,(y2-y)/80),x-6,y,13,Math.min(80,y2-y));}
function p21DrawYard(){
 const cam=p21.cam,shake=p21.shake>0?(Math.random()-.5)*6*p21.shake:0;
 ctx.fillStyle='#14201a';ctx.fillRect(0,0,W,H);ctx.save();ctx.translate(Math.round(W/2-cam.x+shake),Math.round(H/2-cam.y));
 p21StreetGround();
 textureRect('path_tile',P21_GATE.x1+10,P21_GATE.y-4,P21_GATE.x2-P21_GATE.x1-20,20,'#b59a6a');
 textureRect('path_tile',P21_DOOR_FRONT.x-40,P21_HOUSE.y+P21_HOUSE.h-8,80,P21_GATE.y-P21_HOUSE.y-P21_HOUSE.h+10,'#b59a6a');
 textureRect('dirt_tile',1460,1026,440,120,'#6b4b2e');
 // flat things first: beds, weeds, side fences, the watering can
 for(const b of P21_BEDS)p2Prop('bed',b.x,b.y,b.w,b.h);
 if(p21.stage==='morning')p21.weeds.forEach((w,i)=>{if(w.done)return;const im=P21_MH[P21_GRASS[11+i%8]];if(p2ImgOk(im))ctx.drawImage(im,w.x-im.naturalWidth*.6,w.y+8-im.naturalHeight*1.2,im.naturalWidth*1.2,im.naturalHeight*1.2);else p2Prop('weed',w.x-13,w.y-10,26,20);});
 if(p21.stage==='morning'&&!p21.can)p2Prop('can',1204,1248,40,29);
 p21DrawFenceV(P21_PLOT.x,P21_PLOT.y,P21_PLOT.y+P21_PLOT.h);p21DrawFenceV(P21_PLOT.x+P21_PLOT.w,P21_PLOT.y,P21_PLOT.y+P21_PLOT.h);
 // depth-sorted layers
 const L=[];
 L.push({y:P21_PLOT.y,draw:()=>p21DrawFenceH(P21_PLOT.x,P21_PLOT.x+P21_PLOT.w,P21_PLOT.y)});
 L.push({y:P21_PLOT.y+P21_PLOT.h,draw:()=>{p21DrawFenceH(P21_PLOT.x,P21_GATE.x1,P21_PLOT.y+P21_PLOT.h);p21DrawFenceH(P21_GATE.x2,P21_PLOT.x+P21_PLOT.w,P21_PLOT.y+P21_PLOT.h);}});
 L.push({y:P21_HOUSE.y+P21_HOUSE.h-8,draw:()=>{p21Img(P21_MH.house_green,P21_HOUSE.x,P21_HOUSE.y,P21_HOUSE.w,P21_HOUSE.h);}});
 L.push({y:P21_HOUSE.y+20,draw:()=>{const d=P21_DOOR_BACK;ctx.fillStyle='#2b1d17';ctx.fillRect(d.x-22,P21_HOUSE.y+4,44,30);ctx.fillStyle='#7a5434';ctx.fillRect(d.x-18,P21_HOUSE.y+8,36,26);ctx.fillStyle='#d5b66b';ctx.fillRect(d.x+10,P21_HOUSE.y+20,4,4);}});
 L.push({y:P21_GARAGE.y+P21_GARAGE.h,draw:()=>p2Prop('garage',P21_GARAGE.x,P21_GARAGE.y,P21_GARAGE.w,P21_GARAGE.h)});
 L.push({y:P21_GREEN.y+P21_GREEN.h,draw:()=>{p2Prop('greenhouse',P21_GREEN.x,P21_GREEN.y,P21_GREEN.w,P21_GREEN.h);
  const t=worldImgs.tree_2;if(p2ImgOk(t))ctx.drawImage(t,P21_TREE_IN_GREEN.x-34,P21_TREE_IN_GREEN.y-50,68,77);
  if(p21.stage==='morning')for(const p of p21.plants)if(p.done){ctx.fillStyle='rgba(120,190,255,.55)';ctx.beginPath();ctx.ellipse(p.x,p.y+42,16,6,0,0,Math.PI*2);ctx.fill();}}});
 p21StreetLayers(L);
 L.push({y:P21_TAPCHAN.y+P21_TAPCHAN.h,draw:()=>p21Img(P21_MH.tapchan,P21_TAPCHAN.x,P21_TAPCHAN.y,P21_TAPCHAN.w,P21_TAPCHAN.h)});
 L.push({y:P21_TAPCHAN.y+P21_TAPCHAN.h+1,draw:()=>p21Img(P21_MH.trellis,P21_TRELLIS.x,P21_TRELLIS.y,P21_TRELLIS.w,P21_TRELLIS.h)});
 for(const c of P21_CYPRESS)L.push({y:c.y,draw:()=>{const r=P2_PROPS.cypress,w=r[2]*c.s*1.6,h=r[3]*c.s*1.6;p2Prop('cypress',c.x-w/2,c.y-h,w,h);}});
 const n=actors.nikita;if(n.visible&&!p21.hidden)L.push({y:n.y+P21_FEET,draw:()=>{
  if(p21InWater(n.x,n.y+P21_FEET)){ctx.save();ctx.translate(n.x,n.y);ctx.strokeStyle='rgba(220,250,250,.6)';ctx.lineWidth=2;for(let i=0;i<2;i++){const r=16+((elapsed*20+i*10)%16);ctx.globalAlpha=1-((elapsed*20+i*10)%16)/16;ctx.beginPath();ctx.ellipse(0,26,r,r*.4,0,0,Math.PI*2);ctx.stroke();}ctx.globalAlpha=1;drawSwimmer(n);ctx.restore();drawName(n.x,n.y-50,n.name);}
  else drawActor('nikita',n);}});
 if(p21.stage==='morning'&&p21.npc.father)L.push({y:p21.npc.father.y+P21_FEET,draw:()=>c5bDrawFather(p21.npc.father.x,p21.npc.father.y,p21.npc.father.dir,{moving:p21.npc.father.moving,phase:p21.npc.father.walkPhase,name:'ПАПА'})});
 if(p21.stage==='morning'&&p21.npc.serebrita)L.push({y:p21.npc.serebrita.y+P21_FEET,draw:()=>p2DrawChar('serebrita',p21.npc.serebrita,{name:'СЕРЕБРИТА'})});
 for(const s of p21.sfs)if(s.visible)L.push({y:s.y+P21_FEET,draw:()=>p2DrawChar(s.sheet,s,{h:84})});
 if(p21.extraLayers)p21.extraLayers(L);
 L.sort((a,b)=>a.y-b.y);for(const l of L)l.draw();
 p21DrawBusOnRoad();
 // prompts
 if(!p21.fading)p21YardPrompts();
 ctx.restore();
 // night light
 const sc=(x,y)=>({x:x-cam.x+W/2,y:y-cam.y+H/2});
 if(p2.night>0){
  const lights=p21StreetLights(sc);
  if(!p21.hidden)lights.push({...sc(n.x,n.y+10),r:p21.stage==='outside'?110:170,a:.7});
  const beams=p21.sfs.filter(s=>s.visible).map(s=>({...sc(s.x+Math.cos(s.look)*10,s.y+8),angle:s.look,len:s.range,spread:s.spread}));
  p2DrawNight(p2.night,lights,beams);
 }
 if(p21.hidden){uiPanel(W/2-110,H-96,220,30);ctx.fillStyle='#3a2a1f';ctx.font='900 12px "Trebuchet MS",Arial';ctx.textAlign='center';ctx.fillText('ВЫ ПРЯЧЕТЕСЬ: '+P21_SPOTS[p21.hidden].name.toUpperCase(),W/2,H-77);}
}
function p21YardPrompts(){
 const n=actors.nikita;if(p21.hidden||dialogueOpen)return;
 if(p21.stage==='yard'&&p21Near(n,P21_DOOR_FRONT,200))p21Marker(P21_DOOR_FRONT.x,P21_DOOR_FRONT.y-40,'ДОМОЙ · E');
 if(p21.stage==='outside'&&p21.step!=='giveup')for(const sp of Object.values(P21_SPOTS))if(p21Near(n,sp,180))p21Marker(sp.x,sp.y-36,'СПРЯТАТЬСЯ · E');
 if(p21.stage==='morning'&&p21.step==='chores'){
  if(p21Near(n,P21_DOOR_FRONT,170))p21Marker(P21_DOOR_FRONT.x,P21_DOOR_FRONT.y-40,'В ДОМ · E');
  if(p21Near(n,P21_DOOR_BACK,140))p21Marker(P21_DOOR_BACK.x,P21_DOOR_BACK.y-24,'В ДОМ · E');
  for(const w of p21.weeds)if(!w.done&&Math.hypot(n.x-w.x,n.y-w.y)<150)p21Marker(w.x,w.y-4,'ВЫДРАТЬ · E');
  if(!p21.can&&p21Near(n,{x:1220,y:1260},170))p21Marker(1224,1246,'ЛЕЙКА · E');
  if(p21.can)for(const p of p21.plants)if(!p.done&&Math.hypot(n.x-p.x,n.y-p.y)<170)p21Marker(p.x,p.y+10,'ПОЛИТЬ · E');
 }
}
// ---------- objective, journal, saves ----------
function p21Objective(){
 if(!p21)return '';const s=p21.step,c=p21.stage==='morning'?p21ChoresLeft():null;
 switch(p21.stage){
  case 'bench':return s==='switch'?'Нажмите Tab и выберите Никиту':s==='walk'||s==='bus'?'Идите к автобусной остановке · E':'…';
  case 'yard':return 'Идите домой · дверь дома, E';
  case 'home':return {greet:'…',sit:'Сядьте за стол · E у стула',sitting:'…',door:'Откройте дверь · E',tea:'…',bed:'Ложитесь спать · E у кровати',asleep:'…'}[s]||'…';
  case 'night':
   if(p21.hidden)return 'Сидите тихо. E — выйти из укрытия';
   if(s==='barricade')return p21.chair==='carried'?'Подоприте стулом ручку входной двери · E':'Задержите их: возьмите стул у стола · E';
   if(s==='hideNow')return 'Спрячьтесь в надёжном месте · шкаф или под кроватью';
   if(s==='search')return 'Выберитесь во двор через заднюю дверь, чтобы вас не заметили';
   return '…';
  case 'outside':
   if(s==='giveup')return 'Не высовывайтесь';
   return (p21.relocs?'Перепрячьтесь незаметно, пока они идут к вам: '+p21.relocs+'/3':'Спрячьтесь: гараж, за домом или за деревом в теплице');
  case 'morning':
   if(s==='arrive'||s==='talk')return '…';
   if(s==='call'||s==='end')return 'Звонит Серёга';
   return 'Дела по дому: сорняки '+(6-c.weeds)+'/6 · теплица '+(3-c.plants)+'/3 · посуда '+(c.dishes?'—':'✓');
 }
 return '';
}
function p21Tasks(){
 const order=['bench','yard','home','night','outside','morning'],at=order.indexOf(p21.stage),c=p21ChoresLeft();
 const t=[
  {text:'Доехать на автобусе до дома',done:at>1},
  {text:'Посидеть за столом'+(p2.route==='good'?' с папой':''),done:at>2||(at===2&&!['greet','sit'].includes(p21.step))},
  {text:'Встретить Серебриту и попить чаю',done:at>2||(at===2&&p21.step==='bed')},
  {text:'Подпереть дверь стулом и спрятаться',done:at>3||(at===3&&(p21.step==='search'||p21.chair==='door'))},
  {text:'Незаметно выбраться из дома',done:at>3},
  {text:'Трижды перепрятаться во дворе ('+(at>4?3:at===4?p21.relocs:0)+'/3)',done:at>4}
 ];
 if(at===5)t.push({text:'Выдрать сорняки ('+(6-c.weeds)+'/6)',done:!c.weeds},{text:'Полить теплицу ('+(3-c.plants)+'/3)',done:!c.plants},{text:'Помыть посуду',done:!c.dishes});
 return t;
}
function p21Map(){
 if(!p21||p21.scene!=='yard')return null;const n=actors.nikita;
 const m=p21StreetMap();m.rects.push({x:P21_PLOT.x,y:P21_PLOT.y,w:P21_PLOT.w,h:P21_PLOT.h,c:'#93bd6c'},
  {x:P21_HOUSE.x,y:P21_HOUSE.y,w:P21_HOUSE.w,h:P21_HOUSE.h,c:'#b0784a'},{x:P21_GARAGE.x,y:P21_GARAGE.y,w:P21_GARAGE.w,h:P21_GARAGE.h,c:'#9a4b36'},
  {x:P21_GREEN.x,y:P21_GREEN.y,w:P21_GREEN.w,h:P21_GREEN.h,c:'#bfe3c8'},...P21_BEDS.map(b=>({...b,c:'#6b4b2e'})));
 return {...m,dots:p21.hidden?[]:[{x:n.x,y:n.y,c:'#ff8a3d',r:4}]};
}
function p21SwitchState(){
 const atBench=p21&&p21.stage==='bench'&&p21.step==='switch';
 return {sergey:{ok:false,why:atBench?'сейчас':'у Сергея свои дела'},nikita:{ok:!!p21&&(atBench||p2.character==='nikita')},third:{ok:false,why:'скоро'}};
}
function p21NightMusic(){try{return localStorage.getItem('p2-night-music')||'calm';}catch(e){return 'calm';}}
(()=>{const s=document.getElementById('p2-night-music');if(!s)return;s.value=p21NightMusic();
 s.addEventListener('change',()=>{try{localStorage.setItem('p2-night-music',s.value);}catch(e){}if(typeof syncSoundForScene==='function')syncSoundForScene();});})();
P2_CHAPTERS.ch1={
 title:'Глава 1 · Ночное приключение',menuTheme:'night',label:'ЧАСТЬ 2 · ГЛАВА 1 · НОЧНОЕ ПРИКЛЮЧЕНИЕ',
 start:p21Start,stop:p21Stop,update:p21Update,draw:p21Draw,interact:p21Interact,objective:p21Objective,tasks:p21Tasks,map:p21Map,
 save:()=>({stage:p21?p21.stage:'bench'}),stageName:d=>P21_STAGE_NAMES[d&&d.stage]||'',
 music:()=>{const calm=p21NightMusic()==='athaz'?'p2_athazagoraphobia':'p2_night_calm';return !p21?calm:p21.stage==='night'&&p21.step!=='asleep'||p21.stage==='outside'?'p2_night_tension':p21.stage==='morning'?'p2_yard_day':calm;},
 switchState:p21SwitchState,switchTo:id=>{if(id==='nikita'&&p21.stage==='bench')p21SwitchToNikita();}
};
