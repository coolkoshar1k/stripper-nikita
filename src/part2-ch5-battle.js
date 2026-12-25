// Part 2 · Chapter 5: the battles, the friends and the walk to Nagrada (prefix p25b). Pictures and effects: src/part2-ch5-fx.js.
// One screen: a broken glass floor in space. Nikita moves (WASD), dashes through attacks (SPACE), picks a glowing shard of memory and throws it (E).
// Battle 1 (alone, cannot be won): 0 the screen, 1 the interface, 2 earlier places, 3 the menu. Real saves are never touched: the «deleted save» is only drawn.
// Battle 2 (with the friends' buffs): 0 the broken double, 1 the giant, 2 chaos. A death starts the same phase again and makes hits a little weaker.
// Hazards live in B.H: {k, t, warn, act, …}; every one is shown before it can hurt. Attack scripts: P25B_SCRIPT, [second, attack, …arguments].
'use strict';
let p25b=null;
const P25B_A={x0:86,x1:874,y0:262,y1:566}; // the floor, feet
const P25B_NEED=[5,5,6,0];                 // battle 1: hits that end a phase (or its time runs out)
const P25B_LEN=[40,38,42,99];
const P25B_HP=[100,60,28];                 // battle 2: Nagrada's health at the start of each phase
const p25bR=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
function p25bHud(mode){const h=$('hud');if(h){h.classList.toggle('p25-hide',mode==='hide');h.classList.toggle('p25-fall',mode==='fall');}}

// ---------- start ----------
function p25bNew(mode,phase){
 p25.scene='battle';actors.nikita.visible=false;p2.stamina=100;
 p25b={mode,phase,t:0,pt:0,go:false,hp:100,inv:0,deaths:0,hits:0,p:{x:480,y:470,dir:'up',visible:true,moving:false,walkPhase:0,name:''},dash:{cd:0,t:0,dx:0,dy:0},held:0,
  boss:{x:480,y:150,tx:480,ty:150,hp:mode===2?P25B_HP[phase]:100,form:mode===2?(phase?'giant':'glitch'):'normal',pose:'',poseT:0,flash:0,next:2},H:[],sh:[],shT:2,th:[],parts:[],rings:[],ghosts:[],queue:[],loop:0,
  fx:{shake:0,rot:0,rotTo:0,flipX:1,flipTo:1,rgb:0,tear:0,white:0,slow:1,stop:0,end:0},bg:'space',ui:0,menu:0,dark:0,friends:[],wordN:0,fall:0,talk:false,prog:0,ask:0,erase:null};
 p25bHud('hide');p25bArt();return p25b;
}
function p25bStart(mode,phase){
 const B=p25bNew(mode,phase||0);p25.step='fight';$('clock').textContent='??:??';
 if(mode===2)B.friends=[['joni',44,330],['rusya',46,470],['sergey',914,330],['abdu',914,470]].filter(f=>f[0]==='sergey'||p25.trust[f[0]]).map(([k,x,y])=>({k,x,y}));
 p25After(()=>p25bPhase(B.phase,true),700);
}
function p25bPhase(n,first){
 const B=p25b;B.phase=n;B.pt=0;B.loop=0;B.hits=0;B.H=[];B.th=[];B.go=false;B.dark=0;B.ui=0;B.menu=0;p25bView();p25.phase=n;if(!first)p2Checkpoint();
 B.queue=(P25B_SCRIPT[B.mode-1][n]||[]).slice();const go=()=>{B.go=true;B.pt=0;B.shT=1.6;};
 if(B.mode===2){
  B.boss.form=n?'giant':'glitch';
  if(n===1){B.fx.white=1;B.fx.shake=1.4;p2Sound('p2_glass.wav',1.4);p25Say('b2Giant',go);return;}
  if(n===2){B.fx.white=.8;B.fx.shake=1.2;}go();return;
 }
 B.boss.form='normal';if(n===0&&first){p25iStart(go);return;}
 const key=['','b1Ui','b1Places','b1Menu'][n];if(!key){go();return;}p25bPose(n===0?'palm':n===3?'point':'laugh',4);
 p25Say(key,()=>{
  if(n===1){B.ui=.001;p25bHud('fall');setObjective('СДАЙСЯ');p2Sound('p2_crack.wav',1.2);p25After(()=>{if(p25b)p25bHud('hide');},2600);}
  go();});
}
function p25bView(){p25b.fx.rotTo=0;p25b.fx.flipTo=1;p25b.bg='space';}
function p25bPose(p,t){p25b.boss.pose=p;p25b.boss.poseT=t;}

// ---------- attacks ----------
const P25B_BOSSY=()=>p25b.boss.form==='giant'?150:p25b.boss.y;
const p25bWarn=w=>w*(p25b.mode===2?.96:.86)*(1+.06*Math.min(3,p25b.deaths)); // Sergey sees the strike earlier
const P25B_WORDS=parseDialogueText(P25_D.words||'');
const p25bLater=(fn,ms)=>{const B=p25b;p25After(()=>{if(p25b===B&&B.go)fn(B);},ms);};
function p25bBul(x,y,vx,vy,o={}){const K=o.home?1:p25b.mode===2?1.22:1.12;p25b.H.push({k:'bul',x,y,vx:vx*K,vy:vy*K,r:o.r||9,c:o.c||'violet',t:0,life:o.life||9,home:o.home||0,dmg:o.dmg||12});}
const P25B_ATK={
 ring(n=16,sp=150,c='violet'){const B=p25b,o=p25bR(6.3);p25bPose('palm',.8);for(let i=0;i<n;i++){const a=o+i/n*Math.PI*2;p25bBul(B.boss.x,P25B_BOSSY()+20,Math.cos(a)*sp,Math.sin(a)*sp,{c});}p2Sound('p2_ignite.wav',.35);},
 rings(){P25B_ATK.ring(14,130);p25bLater(()=>P25B_ATK.ring(14,175,'red'),650);},
 spiral(dur=3,arms=3,sp=150){p25b.H.push({k:'emit',t:0,life:dur,arms,sp,a:p25bR(6),n:0});p25bPose('laugh',dur);},
 tears(n=3){const B=p25b,xs=[B.p.x];let q=0;while(xs.length<n&&q++<200){const x=p25bR(P25B_A.x0+20,P25B_A.x1-20);if(xs.every(v=>Math.abs(v-x)>92))xs.push(x);}xs.forEach((x,i)=>B.H.push({k:'col',x,w:40,t:-i*.16,warn:p25bWarn(.95),act:.6}));},
 sweep(n=1){for(let i=0;i<n;i++){const y=i===0?p25b.p.y+P21_FEET:p25bR(P25B_A.y0+20,P25B_A.y1-10);p25b.H.push({k:'lane',y,h:46,dir:Math.random()<.5?-1:1,t:-i*.55,warn:p25bWarn(.85),act:.42});}},
 beams(n=2){for(let i=0;i<n;i++){const s=i%2?1:-1;p25b.H.push({k:'beam',ex:s,a:Math.PI/2-s*1.05,va:s*.62,t:0,warn:p25bWarn(1),act:2.6});}p2Sound('p2_rewind.wav',.4);},
 slam(n=1){for(let i=0;i<n;i++)p25b.H.push({k:'slam',x:i?p25bR(P25B_A.x0+60,P25B_A.x1-60):null,y:i?p25bR(P25B_A.y0+40,P25B_A.y1-30):0,r:74,side:i%2?1:-1,t:-i*.6,warn:p25bWarn(1.05),act:.5});},
 words(){const B=p25b,N=P25B_WORDS.length,dir=B.wordN%2?1:-1,rows=[P25B_A.y0+30+p25bR(40),P25B_A.y0+170+p25bR(70)];rows.forEach((y,q)=>{const d=q?-dir:dir;B.H.push({k:'word',w:P25B_WORDS[(B.wordN+q)%N].text,y,x:d>0?-40:W+40,v:d*175,t:-q*1.1});});B.wordN+=2;p25bPose('point',1.4);},
 wall(){const g=clamp(p25b.p.x+p25bR(-230,230),P25B_A.x0+90,P25B_A.x1-90);for(let x=P25B_A.x0-10;x<=P25B_A.x1+10;x+=34)if(Math.abs(x-g)>74)p25bBul(x,150,0,150,{c:'red',r:12});},
 home(n=2){for(let i=0;i<n;i++)p25bBul(p25b.boss.x+(i-(n-1)/2)*90,P25B_BOSSY()+30,0,40,{home:1,life:5.2,r:13,c:'white'});p2Sound('p2_giggle.wav',.6);},
 sword(d=1){p25b.H.push({k:'sword',d,t:0,warn:p25bWarn(.9),act:1.15});},
 swords(){P25B_ATK.sword(1);p25bLater(()=>P25B_ATK.sword(-1),2300);},
 windows(n=5){for(let i=0;i<n;i++)p25b.H.push({k:'win',x:i%2?p25bR(P25B_A.x0+90,P25B_A.x1-90):null,y:i%2?p25bR(P25B_A.y0+40,P25B_A.y1-40):0,w:172,h:74,t:-i*.42,warn:p25bWarn(1),act:.45,n:i});},
 wave(){const d=Math.random()<.5?-1:1;p25b.H.push({k:'wave',g:p25bR(P25B_A.y0+50,P25B_A.y1-40),gap:62,x:d>0?-60:W+60,v:d*215,t:0});},
 doors(){[398,778,210,590].sort(()=>Math.random()-.5).slice(0,3).forEach((x,i)=>p25b.H.push({k:'col',x,w:74,t:-i*.45,warn:p25bWarn(1),act:.5,door:true}));},
 // the picture itself
 flip(){p25b.fx.rotTo=Math.PI;p25b.fx.tear=.5;p2Sound('p2_rewind.wav',.7);p25bLater(B=>{B.fx.rotTo=0;},5600);},
 mirror(){p25b.fx.flipTo=-1;p25b.fx.tear=.5;p25bLater(B=>{B.fx.flipTo=1;},5200);},
 tilt(){p25b.fx.rotTo=.3*(Math.random()<.5?-1:1);p25bLater(B=>{B.fx.rotTo=0;},4200);},
 place(n){const B=p25b;B.bg=n;B.fx.white=.9;B.fx.tear=.7;B.fx.shake=.9;B.H=[];B.dark=n==='forest'?1:0;p2Sound('p2_glass.wav',.9);},
 // Nagrada changes his shape; the forest one comes down to the floor and hunts
 form(f='dark'){const B=p25b,b=B.boss;if(b.form===f)return;b.form=f;b.hunt=null;B.fx.white=.45;B.fx.tear=.35;B.fx.rgb=.5;b.y=b.ty=150;p25bBurst(b.x,150,f==='giant'?'violet':'red',34,300);p2Sound(f.startsWith('dark')?'p2_giggle.wav':'p2_glass.wav',.9);},
 hunt(n=3,back='',f='dark'){const B=p25b,b=B.boss;P25B_ATK.form(f);b.hunt={n,back,st:'fall',t:0,a:0,x:B.p.x<480?760:200,y:330};},
 blink(){const b=p25b.boss;b.x=b.tx=p25bR(200,760);b.y=b.ty=p25bR(125,175);p25b.fx.tear=.25;p25bBurst(b.x,b.y,'violet',16);},
 menu(){p25b.menu=.001;p25b.H=[];},
 quit(){p25b.menu=-.001;p25b.H=[];},
 finale(){p25b.fall=.001;p25b.fx.slow=.5;p2Sound('p2_rewind.wav',1.3);}
};
const P25B_SCRIPT=[[
 [[.2,'ring',14,140],[2,'tears',4],[3.6,'ring',12,150],[5,'flip'],[6,'sweep',2],[7.8,'tears',3],[9.4,'rings'],[12,'hunt',4,'normal'],[18.6,'words'],[20,'tears',3],[22.6,'tilt'],[23,'spiral',3,3,140],[26.6,'mirror'],[27.4,'sweep',3],[29.4,'ring',14,150],[32,'hunt',3,'normal']],
 [[1.4,'sword',1],[3.4,'windows',5],[6.4,'swords'],[8,'ring',12,130],[10.8,'home',3],[12.4,'windows',5],[16,'form','glitch'],[16.4,'spiral',2.6,3,140],[18.6,'tears',4],[21,'form','normal'],[21.4,'swords'],[23,'windows',6],[27,'hunt',4,'normal','dark_glitch']],
 [[.2,'place','miami'],[.4,'form','normal'],[1,'wave'],[2.6,'wave'],[4,'tears',3],[5.6,'wave'],[6.6,'ring',12,140],[8.4,'wave'],[10.6,'place','hotel'],[10.8,'form','glitch'],[11.4,'doors'],[13,'sweep',2],[14.6,'doors'],[16.2,'home',2],[18,'doors'],[19.2,'sweep',2],[21.6,'place','forest'],[22,'hunt',5,'dark'],[28.6,'home',3],[30.4,'tears',4],[32.4,'hunt',4,'normal']],
 [[.3,'menu'],[6,'rings'],[7.4,'tears',4],[9,'windows',5],[10.6,'sweep',2],[13,'quit'],[19,'hunt',4,'dark_glitch','dark_glitch'],[25,'spiral',3,4,150],[27,'tears',4],[29.4,'finale']]
],[
 [[.2,'form','glitch'],[.4,'rings'],[2.2,'blink'],[2.6,'sweep',2],[4.2,'tears',4],[5.8,'spiral',2.6,3,150],[7.4,'sweep',2],[9.4,'hunt',4,'glitch'],[16,'words'],[17,'home',2],[19.4,'tears',4],[21,'blink'],[21.4,'rings'],[23.4,'wall'],[24.4,'wall'],[26.4,'mirror'],[27,'hunt',5,'glitch','dark_glitch']],
 [[.2,'form','giant'],[.6,'slam',2],[3,'beams',2],[4.6,'ring',14,130],[7,'wall'],[8.2,'wall'],[9.4,'wall'],[10.8,'slam',3],[12.4,'home',2],[15,'words'],[16.4,'slam',2],[19.4,'hunt',5,'giant'],[27.4,'tears',5],[28.8,'beams',2],[30.6,'slam',2],[33,'spiral',2.6,3,145],[34,'slam',2]],
 [[.2,'form','giant'],[.3,'tilt'],[.6,'rings'],[1.6,'slam',2],[3.6,'place','miami'],[3.8,'form','glitch'],[4,'wave'],[5,'tears',2],[6,'wave'],[7.2,'sweep',2],[9,'place','forest'],[9.2,'hunt',5,'dark_glitch'],[15.6,'home',2],[17,'place','hotel'],[17.4,'doors'],[18.6,'sweep',2],[20,'doors'],[21.8,'place','space'],[22,'form','giant'],[22.4,'spiral',2.8,3,155],[23.8,'beams',2],[27,'flip'],[27.6,'slam',2],[29.4,'tears',4],[31.4,'wall']]
]];

// ---------- hits ----------
const p25bHas=k=>p25b.mode===2&&p25b.friends.some(f=>f.k===k);
function p25bBurst(x,y,c,n=14,sp=230){const P=p25b.parts;for(let i=0;i<n;i++){const a=p25bR(6.3),v=p25bR(.25,1)*sp;P.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,l:p25bR(.35,.9),s:p25bR(2,6),c});}if(P.length>420)P.splice(0,P.length-420);}
function p25bHurt(d){
 const B=p25b;if(B.inv>0||B.dash.t>0||godOn||B.fall||B.talk)return;
 if(B.mode==='repent'){B.prog=Math.max(B.ask,B.prog-.12);B.inv=.9;B.fx.shake=.5;B.fx.rgb=.5;p2Sound('p2_caught.wav',.35);return;}
 d*=(B.mode===2?1.2:1.32)*Math.max(.55,1-.1*B.deaths)*(p25bHas('joni')?.75:1);B.hp-=d;B.inv=.95;B.fx.shake=.7;B.fx.rgb=.8;B.fx.stop=.05;p25bBurst(B.p.x,B.p.y+10,'red',18);p2Sound('p2_caught.wav',.5);
 if(B.hp<=0)p25bDown();
}
function p25bDown(){
 const B=p25b,ph=B.phase,m=B.mode;B.hp=0;B.go=false;B.talk=true;B.fx.slow=.25;B.fx.tear=1;
 p25After(()=>p2FadeTo(()=>{const N=p25bNew(m,ph);N.deaths=B.deaths+1;N.friends=B.friends;N.queue=P25B_SCRIPT[m-1][ph].slice();if(m===1&&ph===1)N.ui=3;p25After(()=>{if(p25b===N){N.go=true;N.shT=1.2;}},900);},m===1?'НИКИТА ВСТАЁТ СНОВА':'ДРУЗЬЯ ПОДНИМАЮТ НИКИТУ',1.1),420);
}
function p25bStrike(){ // a shard reaches Nagrada
 const B=p25b,b=B.boss,y=P25B_BOSSY();b.flash=.3;B.fx.shake=.6;B.fx.stop=.07;B.fx.rgb=.45;B.hits++;p25bBurst(b.x,y,'gold',30,330);p25bBurst(b.x,y,'white',14,200);B.rings.push({x:b.x,y,t:0,c:'255,220,140'});p2Sound('p2_glass.wav',.8);
 if(B.mode===1){if(B.phase<3&&B.hits>=P25B_NEED[B.phase])p25bNext();return;}
 b.hp-=3.5;const lim=[...P25B_HP,0][B.phase+1];if(b.hp>lim)return;
 b.hp=lim;B.go=false;B.H=[];B.fx.slow=.3;B.fx.white=.7;p25After(()=>{B.fx.slow=1;if(B.phase<2)p25bPhase(B.phase+1);else p25bWin();},900);
}
function p25bNext(){const B=p25b;if(B.talk||!B.go)return;B.go=false;B.H=[];B.hp=Math.min(100,B.hp+26);p25After(()=>p25bPhase(B.phase+1),900);}
function p25bWin(){const B=p25b;B.talk=true;p25bView();p25After(()=>{B.boss.hp=100;B.fx.white=.8;B.fx.shake=1;p2Sound('p2_giggle.wav',1.4);p25Say('b2End',()=>p2FadeTo(()=>p25Enter('repent'),'',1.4));},900);}
function p25bInteract(){const B=p25b;if(!B||!B.go||B.held<=0||B.menu||B.mode==='repent')return;B.held--;playSfx('confirm');B.th.push({x:B.p.x,y:B.p.y-10,t:0});B.fx.shake=Math.max(B.fx.shake,.12);}
const p25bDir=()=>[(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0)];
function p25bKeyDown(e,k){
 if(!p25||p25.scene!=='battle'||!p25b||dialogueOpen||p2Paused||p2.fade||k!==' ')return false;if(!e.repeat&&p25iSkip()){e.preventDefault();return true;}
 e.preventDefault();const B=p25b,D=B.dash;if(e.repeat||!B.go||D.cd>0||B.menu)return true;
 let [dx,dy]=p25bDir();if(!dx&&!dy)[dx,dy]={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[B.p.dir];
 const n=Math.hypot(dx,dy);D.dx=dx/n;D.dy=dy/n;D.t=.2;D.cd=p25bHas('rusya')?.5:.8;playSfx('click');return true;
}

// ---------- update ----------
function p25bMove(dt){
 const B=p25b,p=B.p,D=B.dash,[dx,dy]=p25bDir(),n=Math.hypot(dx,dy)||1,sp=228*(p25bHas('rusya')?1.2:1);D.cd=Math.max(0,D.cd-dt);
 if(D.t>0){D.t-=dt;p.x+=D.dx*760*dt;p.y+=D.dy*760*dt;B.ghosts.push({x:p.x,y:p.y,dir:p.dir,t:0});}else{p.x+=dx/n*sp*dt;p.y+=dy/n*sp*dt;}
 p.moving=!!(dx||dy);if(p.moving){p.walkPhase+=dt*10;p.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');}
 p.x=clamp(p.x,P25B_A.x0,P25B_A.x1);p.y=clamp(p.y,P25B_A.y0-P21_FEET,P25B_A.y1-P21_FEET);
}
function p25bUpdate(dt){
 const B=p25b;if(!B)return;if(B.intro){p25iUpdate(dt);B.fx.white=Math.max(0,B.fx.white-dt*1.5);B.fx.shake=Math.max(0,B.fx.shake-dt*1.7);return;}
 const f=B.fx,b=B.boss;p2.stamina=100;B.t+=dt;if(B.title)B.title+=dt;if(B.mode===1||B.mode===2)p25iKeep(B);if(f.stop>0){f.stop-=dt;return;}dt*=f.slow;
 f.shake=Math.max(0,f.shake-dt*1.7);f.rgb=Math.max(0,f.rgb-dt*1.6);f.white=Math.max(0,f.white-dt*1.5);f.tear=Math.max(0,f.tear-dt);f.rot+=(f.rotTo-f.rot)*Math.min(1,dt*5);f.flipX+=(f.flipTo-f.flipX)*Math.min(1,dt*6);if(f.end)f.end+=dt;
 b.flash=Math.max(0,b.flash-dt);b.poseT-=dt;B.inv=Math.max(0,B.inv-dt);
 for(const a of B.parts){a.t+=dt;a.x+=a.vx*dt;a.y+=a.vy*dt;a.vx*=1-dt*1.6;a.vy*=1-dt*1.6;}B.parts=B.parts.filter(a=>a.t<a.l);
 for(const r of B.rings)r.t+=dt;B.rings=B.rings.filter(r=>r.t<.7);for(const g of B.ghosts)g.t+=dt;B.ghosts=B.ghosts.filter(g=>g.t<.34);
 if(B.erase)p25bEraseUpdate(dt);
 if(B.mode==='forgive')return;
 if(B.mode==='repent'){p25bRepentUpdate(dt);return;}
 if(B.ui>0)B.ui+=dt;if(B.menu)B.menu+=Math.sign(B.menu)*dt;
 if(B.menu>5.4||B.menu<-5.6){const q=B.menu<0;B.menu=0;f.white=.7;f.shake=1;p2Sound(q?'p2_giggle.wav':'p2_crack.wav',1.3);}
 if(b.hunt)p25bHunt(dt);
 // Nagrada drifts; the giant sways
 const big=b.form==='giant';if(!b.hunt&&(b.next-=dt)<0){b.next=p25bR(1.6,3.2);b.tx=big?480+p25bR(-50,50):p25bR(250,710);b.ty=big?150:p25bR(128,172);}if(!b.hunt){b.x+=(b.tx-b.x)*Math.min(1,dt*1.5);b.y+=(b.ty-b.y)*Math.min(1,dt*1.5);}
 if(!B.go){p25bHazards(dt);return;}
 if(!B.menu)p25bMove(dt);B.pt+=dt;
 const half=Math.floor(p25iBeat()*2),onBeat=half!==B.half;B.half=half; // attacks start on the beat of the track
 while(onBeat&&B.queue.length&&B.queue[0][0]<=B.pt-B.loop){const [,k,...a]=B.queue.shift();P25B_ATK[k](...a);}
 if(!B.queue.length&&!b.hunt&&!B.H.some(h=>h.k!=='bul')&&(B.mode===2||B.phase<3)){B.loop=B.pt+.8;B.queue=P25B_SCRIPT[B.mode-1][B.phase].slice();}
 if(B.mode===1&&B.phase<3&&B.pt>P25B_LEN[B.phase]){p25bNext();return;}
 if(B.fall){
  B.fall+=dt;if(B.fall<=1.5||B.talk)return;
  B.talk=true;B.go=false;f.white=1;f.shake=2;f.slow=1;B.H=[];B.hp=1;B.lie=true;p2Sound('p2_door_bang.wav',1.4);p25bBurst(B.p.x,B.p.y,'white',60,420);
  p25After(()=>p25Say('b1Fall',()=>p2FadeTo(()=>p25Enter('forgive'),'',1.4)),1500);return;
 }
 if(p25bHas('abdu'))B.hp=Math.min(100,B.hp+.55*dt);
 p25bShards(dt);if(p25b===B)p25bHazards(dt);
}
// the hunt: he falls to the floor, aims (a red path), rushes through it, several times, then goes back up
function p25bHunt(dt){
 const B=p25b,b=B.boss,h=b.hunt,px=B.p.x,py=B.p.y+16,to=(x,y,k)=>{b.x+=(x-b.x)*Math.min(1,dt*k);b.y+=(y-b.y)*Math.min(1,dt*k);};h.t+=dt;
 if(!B.go){b.hunt=null;return;}
 if(h.st==='fall'){to(h.x,h.y,9);if(h.t>.5){h.st='aim';h.t=0;B.fx.shake=.7;B.rings.push({x:b.x,y:b.y+40,t:0,c:'255,90,90'});p2Sound('p2_door_bang.wav',.6);}}
 else if(h.st==='aim'){const w=p25bWarn(.72);if(h.t<w*.72)h.a=Math.atan2(py-b.y,px-b.x);if(h.t>w){h.st='rush';h.t=0;h.x0=b.x;h.y0=b.y;p2Sound('p2_rewind.wav',.35);}}
 else if(h.st==='rush'){const v=2350*dt;b.x=clamp(b.x+Math.cos(h.a)*v,40,W-40);b.y=clamp(b.y+Math.sin(h.a)*v,215,530);B.ghosts.push({boss:b.form,x:b.x,y:b.y,dir:Math.cos(h.a)<0?'left':'right',t:0});if(Math.hypot(px-b.x,py-b.y)<44)p25bHurt(18);
  if(h.t>.24){h.st='rest';h.t=0;B.fx.shake=Math.max(B.fx.shake,.4);for(let i=0;i<7;i++){const a=i/7*6.283+h.a;p25bBul(b.x+Math.cos(a)*30,b.y+Math.sin(a)*30,Math.cos(a)*125,Math.sin(a)*125,{c:'red',r:7,life:2.6});}}}
 else if(h.t>.34){if(--h.n>0){h.st='aim';h.t=0;}else{const back=h.back;b.hunt=null;b.ty=150;if(back)P25B_ATK.form(back);}}
}
function p25bShards(dt){
 const B=p25b,b=B.boss,max=B.mode===2?2:1;
 if((B.shT-=dt)<=0&&B.sh.length<2&&!B.menu){B.shT=B.mode===2?2.7:4;let x,y,q=0;do{x=p25bR(P25B_A.x0+30,P25B_A.x1-30);y=p25bR(P25B_A.y0+24,P25B_A.y1-14);}while(Math.hypot(x-B.p.x,y-B.p.y-P21_FEET)<150&&q++<20);B.sh.push({x,y,t:0,pic:['bg_miami','bg_hotel','bg_forest'][Math.floor(p25bR(3))]});}
 for(const s of B.sh){s.t+=dt;if(B.held<max&&Math.hypot(s.x-B.p.x,s.y-B.p.y-P21_FEET+8)<38){s.on=true;B.held++;B.hp=Math.min(100,B.hp+2);playSfx('pickup');p25bBurst(s.x,s.y,'gold',10,130);}}B.sh=B.sh.filter(s=>!s.on);
 for(const s of B.th){s.t+=dt;const dx=b.x-s.x,dy=P25B_BOSSY()-s.y,d=Math.hypot(dx,dy)||1,v=Math.min(d,(420+s.t*1500)*dt);s.x+=dx/d*v;s.y+=dy/d*v;B.parts.push({x:s.x,y:s.y,vx:p25bR(-40,40),vy:p25bR(-40,40),t:0,l:.4,s:4,c:'gold'});if(d<34){s.on=true;if(B.go)p25bStrike();}}
 B.th=B.th.filter(s=>!s.on);
}
function p25bEye(s){const b=p25b.boss;if(b.form!=='giant')return [b.x+s*9,b.y-24];const q=p25bGiantRect();return [q.x+q.w*(.5+s*.066),q.y+q.h*.243];}
function p25bHazards(dt){
 const B=p25b,px=B.p.x,py=B.p.y+16,core=9,F=py+18,near=(x,y,r)=>Math.hypot(px-x,py-y)<r+core;
 // distance from Nikita to a ray: [along, across]
 const ray=(x,y,a)=>{const dx=px-x,dy=py-y,c=Math.cos(a),s=Math.sin(a);return [dx*c+dy*s,Math.abs(dx*s-dy*c)];};
 const T={
  bul(h){if(h.home){const a=Math.atan2(py-h.y,px-h.x),sp=Math.min(178,60+h.t*70),q=Math.min(1,dt*2.1);h.vx+=(Math.cos(a)*sp-h.vx)*q;h.vy+=(Math.sin(a)*sp-h.vy)*q;}
   h.x+=h.vx*dt;h.y+=h.vy*dt;if(near(h.x,h.y,h.r-2)){p25bHurt(h.dmg);if(h.home)h.dead=true;}if(h.t>h.life||h.x<-60||h.x>W+60||h.y<-80||h.y>H+60)h.dead=true;},
  emit(h){h.a+=dt*1.5;h.n+=dt;while(h.n>.15){h.n-=.15;for(let i=0;i<h.arms;i++){const a=h.a+i/h.arms*Math.PI*2;p25bBul(B.boss.x,P25B_BOSSY()+16,Math.cos(a)*h.sp,Math.sin(a)*h.sp,{c:'cyan',r:8});}}if(h.t>h.life)h.dead=true;},
  col(h,live){if(live&&Math.abs(px-h.x)<h.w/2+core-3)p25bHurt(15);},
  lane(h,live){if(!live)return;if(Math.abs(F-h.y)<h.h/2+2)p25bHurt(15);if(!h.snd){h.snd=1;p2Sound('p2_ignite.wav',.4);}},
  beam(h,live){if(h.t>h.warn)h.a+=h.va*dt;if(live){const [x,y]=p25bEye(h.ex),[al,ac]=ray(x,y,h.a);if(al>0&&ac<15+core)p25bHurt(16);}},
  slam(h,live){if(h.x===null){h.x=px;h.y=F-6;}if(!live||h.done)return;h.done=true;B.fx.shake=1;p2Sound('p2_door_bang.wav',.8);B.rings.push({x:h.x,y:h.y,t:0,c:'200,210,255'});p25bBurst(h.x,h.y,'white',20,260);if(Math.hypot(px-h.x,(F-h.y)*1.3)<h.r+core)p25bHurt(20);
   for(let i=0;i<8;i++){const a=i/8*6.283;p25bBul(h.x+Math.cos(a)*60,h.y+Math.sin(a)*45,Math.cos(a)*120,Math.sin(a)*120,{r:7,life:3});}},
  word(h){h.x+=h.v*dt;const n=h.w.length,s=27;for(let i=0;i<n;i++)if(h.w[i]!==' '&&near(h.x+(h.v>0?-(n-1-i)*s:i*s),h.y+Math.sin(h.t*3+i*.5)*5,11))p25bHurt(12);if(h.v>0?h.x-n*s>W+60:h.x+n*s<-60)h.dead=true;},
  sword(h,live){h.a=Math.PI/2+h.d*(1.25-2.5*clamp((h.t-h.warn)/h.act,0,1));if(live){const [al,ac]=ray(B.boss.x,B.boss.y+14,h.a);if(al>30&&al<470&&ac<13+core)p25bHurt(18);}},
  win(h,live){if(h.x===null){h.x=px;h.y=F-8;}if(!live||h.done)return;h.done=true;B.fx.shake=Math.max(B.fx.shake,.5);p2Sound('p2_message.wav',.5);if(Math.abs(px-h.x)<h.w/2+4&&Math.abs(F-h.y)<h.h/2+4)p25bHurt(14);},
  wave(h){h.x+=h.v*dt;if(Math.abs(px-h.x)<31&&Math.abs(F-h.g)>h.gap-6)p25bHurt(16);if(h.v>0?h.x>W+90:h.x<-90)h.dead=true;}
 };
 for(const h of B.H.slice()){h.t+=dt;if(h.t<0)continue;T[h.k](h,h.warn!==undefined&&h.t>h.warn&&h.t<h.warn+h.act);if(h.warn!==undefined&&h.t>h.warn+h.act+.25)h.dead=true;}
 B.H=B.H.filter(h=>!h.dead);
}

// ---------- the friends ----------
function p25bForgive(){
 const B=p25bNew('forgive',0),T=p25.trust;p25.step='forgive';B.p.y=440;B.lie=true;p25bPose('laugh',99);const add=(k,x,y)=>{B.friends.push({k,x,y,t:B.t});B.fx.white=.35;p2Sound('p2_crack.wav',.5);};
 p25After(()=>{add('sergey',560,420);p25Say('forgive',()=>{add('joni',380,400);B.lie=false;p25Say('forgiveJoni',()=>{if(T.rusya)add('rusya',300,455);p25Say('forgiveRusya',()=>{if(T.abdu)add('abdu',650,455);
  p25Say('forgiveAbdu',()=>p25Say('forgiveEnd',()=>p2FadeTo(()=>p25Enter('b2'),'',1.2)));});});});},1800);
}

// ---------- the walk without a weapon ----------
const P25B_FLAG=['p25a','p25b','p25c','p25d'];
function p25bRepent(){
 const B=p25bNew('repent',0);p25.step='repent';B.boss.form='giant';B.p.y=480;for(const k of [...P25B_FLAG,'p25diana'])delete story.flags[k];storySave();B.shT=3;
 p25After(()=>p25Say('call',()=>{if(storyFlag('p25diana')==='yes'){p2FadeTo(()=>p25Enter('weird'),'ДИАНА УЖЕ ЛЕТИТ',1.6);return;}p25Say('repentStart',()=>{B.go=true;});}),1500);
}
function p25bRepentUpdate(dt){
 const B=p25b,b=B.boss;b.x+=(480-b.x)*Math.min(1,dt*2);p25bHazards(dt);if(!B.go||B.talk)return;p25bMove(dt);B.p.y=Math.max(B.p.y,395);
 if(keys.w||keys.arrowup||B.dash.t>0&&B.dash.dy<0)B.prog+=dt*(B.dash.t>0?.62:.15);
 if((B.shT-=dt)<=0){B.shT=2.3-B.ask*.22;[()=>P25B_ATK.words(),()=>P25B_ATK.tears(3),()=>P25B_ATK.ring(14,150),()=>P25B_ATK.wall()][Math.floor(p25bR(4))]();}
 if(B.prog>=B.ask+1)p25bAsk();
}
function p25bAsk(){ // he speaks; an honest answer wipes a part of him, an excuse throws Nikita back
 const B=p25b,n=B.ask;B.prog=n+1;B.talk=true;B.H=[];
 if(n===3&&!p25AllTrust()){B.fx.shake=.6;p25Say('repentBad',()=>{B.fx.rgb=1.2;B.fx.tear=2;p2Sound('p2_glass.wav',1.5);p25After(()=>p2FadeTo(()=>p25Enter('bad'),'',1.8),900);});return;}
 p25Say('repent'+(n+1),()=>{
  if(storyFlag(P25B_FLAG[n])!=='yes'){B.prog=n+.35;B.fx.shake=1.2;B.fx.rgb=1;B.fx.white=.5;p2Sound('p2_giggle.wav',1.2);P25B_ATK.ring(18,170,'red');B.talk=false;return;}
  B.ask++;p25bErase(n);p2Sound('p2_rewind.wav',.7);
  p25After(()=>{if(n<3){B.talk=false;return;}p25Say('repentGood',()=>{p25bErase(4);p25After(()=>{B.fx.end=.001;p25After(()=>p2FadeTo(()=>p25Enter('good'),'',1.8),1500);},2200);});},2500);
 },'Никита');
}
// the giant is wiped out block by block: left arm, right arm, body, hood, face (parts of the picture, 0..1)
const P25B_ZONE=[(x,y)=>x<.3&&y>.36,(x,y)=>x>.7&&y>.36,(x,y)=>y>.47,(x,y)=>Math.hypot((x-.5)/.15,(y-.27)/.17)>1,()=>true];
function p25bErase(n){
 const B=p25b,im=P2_IMG.nagrada_giant,s=15,L=[];if(!p2ImgOk(im))return;if(B.erase){B.erase.t=99;p25bEraseUpdate(0);}
 if(!B.giant){B.giant=document.createElement('canvas');B.giant.width=im.naturalWidth;B.giant.height=im.naturalHeight;B.giant.getContext('2d').drawImage(im,0,0);B.gone=new Set();}
 const w=B.giant.width,h=B.giant.height;for(let y=0;y<h;y+=s)for(let x=0;x<w;x+=s)if(!B.gone.has(x+','+y)&&P25B_ZONE[n](x/w,y/h)){L.push([x,y,y/h*.8+p25bR(.6)]);B.gone.add(x+','+y);}
 L.sort((a,b)=>a[2]-b[2]);B.erase={L,i:0,t:0,s,rate:L.length/2};
}
function p25bEraseUpdate(dt){
 const B=p25b,E=B.erase,g=B.giant.getContext('2d'),q=p25bGiantRect(),to=Math.min(E.L.length,Math.floor((E.t+=dt)*E.rate));
 for(;E.i<to;E.i++){const [x,y]=E.L[E.i];g.clearRect(x,y,E.s,E.s);if(E.i%4===0)B.parts.push({x:q.x+x/B.giant.width*q.w,y:q.y+y/B.giant.height*q.h,vx:p25bR(-30,30),vy:p25bR(-120,-30),t:0,l:p25bR(.8,1.8),s:p25bR(3,8),c:E.i%8?'white':'gold'});}
 if(E.i>=E.L.length)B.erase=null;
}
function p25bObjective(){const B=p25b;return !B?'…':B.mode==='repent'?'Идите к Награде':B.ui>0?'СДАЙСЯ':'Выстоять';}
function p25bGodNext(){
 const B=p25b;if(!B)return false;if(p25iSkip())return true;p25.timers=[];B.talk=false;
 if(B.mode===1){if(B.phase<3)p25bPhase(B.phase+1);else p25Enter('forgive');}
 else if(B.mode==='forgive')p25Enter('b2');
 else if(B.mode===2){if(B.phase<2)p25bPhase(B.phase+1);else p25Enter('repent');}
 else p25Enter(p25AllTrust()?'good':'bad');
 return true;
}
