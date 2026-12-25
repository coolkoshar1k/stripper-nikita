// Part 2 · Chapter 4: the dream in the winter forest (prefix p24d). The author's idea: snowy forest, blood sky, pitch dark;
// Nikita hides from a terrifying Nagrada and tries not to freeze.
// Scenes: sky (short intro) -> forest -> izba (an old wooden house, Nagrada at the table). From south to north: two fires, the red lake, the third fire, the run to the house.
// The lake, the chase and the house inside: src/part2-ch4-dream2.js.
// Warmth falls in the wind (faster in gusts), slower next to trees and in hiding places, grows by a fire. Three fires need brushwood;
// each lit fire is a respawn point, wakes a window of the house and calls Nagrada. No hint tells when to leave a hiding place (author's rule).
'use strict';
const P24D_W=2400,P24D_H=5200,P24D_TOP=690;
const P24D_LAKE={y0:2690,y1:3330};
const P24D_FIRES=[{x:760,y:4320},{x:1660,y:3560},{x:930,y:2170}];
const P24D_START={x:1200,y:5040},P24D_HOUSE={x:1010,y:354,w:380,h:336},P24D_DOOR={x:1200,y:690};
const P24D_HIDE=[{x:1080,y:4680},{x:480,y:4520},{x:560,y:4000},{x:1120,y:4100},{x:1420,y:3900},{x:1960,y:3800},{x:2050,y:3500},{x:1960,y:2560},{x:1330,y:2540},{x:640,y:2420},{x:1290,y:2230}];
const P24D_WOOD=[[1330,4840],[960,4500],[590,4160],[1010,4220],[480,4300],[1300,3740],[1840,3680],[1450,3480],[1900,3460],[1200,2450],[720,2340],[1160,2110],[600,2180]];
const P24D_RUN=[{x:930,y:2170},{x:620,y:1800},{x:1000,y:1500},{x:1700,y:1420},{x:1760,y:1100},{x:1200,y:930},{x:1200,y:700}];
const P24D_PATH=[P24D_START,P24D_FIRES[0],P24D_FIRES[1],{x:1500,y:3380},{x:1200,y:2640},...P24D_RUN];
const P24D_BASE={x:P24D_W/2,y:P24D_H/2};
let P24D_ART=null;
const p24dTurn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)); // signed
const p24dDist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

// ---------- forest layout ----------
const P24D_TREES=(()=>{
 let s=4242;const r=()=>(s=(s*16807)%2147483647)/2147483647,T=[];
 const free=(x,y)=>{
  for(const p of [...P24D_FIRES,...P24D_HIDE,P24D_START])if(Math.hypot(p.x-x,p.y-y)<(P24D_FIRES.includes(p)?125:74))return false;
  for(const w of P24D_WOOD)if(Math.hypot(w[0]-x,w[1]-y)<48)return false;
  if(x>P24D_HOUSE.x-60&&x<P24D_HOUSE.x+P24D_HOUSE.w+60&&y<860)return false;
  if(y>P24D_LAKE.y0-46&&y<P24D_LAKE.y1+52)return false;
  for(let i=1;i<P24D_PATH.length;i++)if(p21SegDist(x,y,P24D_PATH[i-1].x,P24D_PATH[i-1].y,P24D_PATH[i].x,P24D_PATH[i].y)<(P24D_PATH[i].y<2100?86:44))return false;
  return T.every(t=>Math.hypot(t.x-x,(t.y-y)*1.3)>82);};
 for(let i=0;i<9000&&T.length<430;i++){const x=40+r()*(P24D_W-80),y=P24D_TOP+20+r()*(P24D_H-P24D_TOP-30);if(free(x,y))T.push({x:Math.round(x),y:Math.round(y),v:r()<.2?4+Math.floor(r()*2):Math.floor(r()*4),s:.85+r()*.5});}
 return T;
})();
const P24D_GRID=(()=>{const g={};for(const t of P24D_TREES)for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const k=(Math.floor(t.x/100)+a)+','+(Math.floor(t.y/100)+b);(g[k]=g[k]||[]).push(t);}return g;})();
const p24dTreesAt=(x,y)=>P24D_GRID[Math.floor(x/100)+','+Math.floor(y/100)]||[];
function p24dBlocked(x,y){
 const f=y+P21_FEET;if(x<36||x>P24D_W-36||f<P24D_TOP+6||f>P24D_H-16)return true;
 const h=P24D_HOUSE;if(x>h.x+6&&x<h.x+h.w-6&&f<h.y+h.h-2)return true;
 for(const t of p24dTreesAt(x,f))if(Math.abs(t.x-x)<13*t.s+7&&Math.abs(t.y-4-f)<10)return true;
 for(const p of P24D_FIRES)if(Math.hypot(p.x-x,(p.y-f)*1.4)<24)return true;
 if(p24dHole(x,f))return true;
 return false;
}

// ---------- art (drawn once, small, then scaled up as pixel art) ----------
function p24dSprite(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'));c.complete=true;c.naturalWidth=w;c.naturalHeight=h;return c;}
function p24dFir(seed){
 let s=seed*991+7;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 return p24dSprite(52,78,g=>{
  const px=(x,y,c,w=1)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,1);};
  for(let y=64;y<78;y++)for(let x=24;x<28;x++)px(x,y,x<25?'#4a3428':x>26?'#1d1412':'#33241c');
  const N=6;
  for(let i=N-1;i>=0;i--){const y0=3+i*10,h=17+i*.8,half=5+i*3.7;
   for(let y=0;y<h;y++){const k=y/h,wd=half*Math.pow(k,.8)+(r()-.5)*2.4;for(let x=-wd;x<=wd;x++){const n=r(),l=(x+wd)/(wd*2+.1);px(26+x,y0+y,n<.16?'#0a1917':l<.34?(n<.55?'#2c5148':'#1f3e37'):l>.7?'#10231f':'#183029');}}
   // snow lies on the lower edge of every tier, thicker on the left
   for(let x=-half;x<=half;x++){if(r()<.14)continue;const y=y0+h-3-Math.abs(x)*.16-r()*2,t=2+Math.round(r()*2.2)-(x>half*.4?1:0);for(let q=0;q<t;q++)px(26+x,y+q,q===t-1?'#8fa3c4':x>half*.3?'#bccae2':'#eaf1fb');}
  }
  for(let y=0;y<5;y++)px(26-y*.5,2+y,'#eaf1fb',1+y);
 });
}
function p24dDead(seed){
 let s=seed*577+3;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 return p24dSprite(60,84,g=>{
  const br=(x,y,a,l,w)=>{for(let i=0;i<l;i++){a+=(r()-.5)*.16;x+=Math.cos(a);y+=Math.sin(a);const q=Math.max(1,w*(1-i/l));g.fillStyle=r()<.3?'#3b302e':'#191416';g.fillRect(Math.round(x-q/2),Math.round(y),Math.ceil(q),1);if(Math.abs(Math.cos(a))>.35&&r()<.75){g.fillStyle='#dde7f5';g.fillRect(Math.round(x-q/2),Math.round(y)-1,Math.ceil(q),1);}
   if(w>1.4&&i>l*.3&&r()<.13)br(x,y,a+(r()<.5?-1:1)*(.5+r()*.6),l*(.35+r()*.25),w*.55);}};
  br(30,83,-Math.PI/2,70,6);});
}
function p24dMakeArt(){
 if(P24D_ART)return P24D_ART;const A=P24D_ART={trees:[p24dFir(1),p24dFir(2),p24dFir(3),p24dFir(4),p24dDead(5),p24dDead(6)]};
 let s=99;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 // snow: fine grain and soft wind ridges, seamless
 const tile=p24dSprite(256,256,g=>{g.fillStyle='#aebbd3';g.fillRect(0,0,256,256);
  for(let i=0;i<60;i++){const x=r()*256,y=r()*256,w=24+r()*70,h=4+r()*8,c=r()<.5?'rgba(226,234,247,.34)':'rgba(120,138,172,.26)';for(const ox of [-256,0,256])for(const oy of [-256,0,256]){g.fillStyle=c;g.beginPath();g.ellipse(x+ox,y+oy,w,h,-.12,0,Math.PI*2);g.fill();}}
  for(let i=0;i<2600;i++){g.fillStyle=['#dfe8f6','#8c9cbd','#c7d2e6','#f6faff'][i%4];g.globalAlpha=.5;g.fillRect(Math.floor(r()*128)*2,Math.floor(r()*128)*2,2,2);}g.globalAlpha=1;});
 A.ground=ctx.createPattern(tile,'repeat');
 A.drift=p24dSprite(64,30,g=>{for(let x=0;x<64;x++){const h=Math.sin(x/64*Math.PI)*22+Math.sin(x*.4)*2;for(let y=0;y<h;y++){g.fillStyle=y>h-3?'#f3f8ff':y>h*.55?'#d3deef':x>40?'#8597ba':'#a9b8d3';g.fillRect(x,29-y,1,1);}}g.fillStyle='#1c2233';g.beginPath();g.ellipse(32,26,11,6,0,0,Math.PI*2);g.fill();});
 // the blood sky: torn clouds, a huge moon, the black edge of the forest
 A.sky=p24dSprite(W,H,g=>{const q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,'#1a0208');q.addColorStop(.45,'#6e0a12');q.addColorStop(.8,'#c22a1c');q.addColorStop(1,'#e8673a');g.fillStyle=q;g.fillRect(0,0,W,H);
  const m=g.createRadialGradient(690,170,30,690,170,230);m.addColorStop(0,'rgba(255,190,150,.75)');m.addColorStop(.3,'rgba(255,70,40,.4)');m.addColorStop(1,'rgba(255,40,30,0)');g.fillStyle=m;g.fillRect(0,0,W,H);
  g.fillStyle='#ffd9b8';g.beginPath();g.arc(690,170,64,0,Math.PI*2);g.fill();g.fillStyle='rgba(190,60,40,.4)';for(const [x,y,z] of [[670,150,15],[715,190,20],[690,205,9],[712,140,8]]){g.beginPath();g.arc(x,y,z,0,Math.PI*2);g.fill();}
  for(let i=0;i<130;i++){const y=r()*H*.72,x=r()*W;g.fillStyle=r()<.55?'rgba(28,2,8,.2)':'rgba(255,110,70,.1)';g.beginPath();g.ellipse(x,y,60+r()*170,4+r()*13,-.05,0,Math.PI*2);g.fill();}});
 A.wall=p24dSprite(W+260,240,g=>{for(let l=0;l<3;l++)for(let i=0;i<34;i++){const t=p2Filtered(A.trees[Math.floor(r()*4)],['brightness(.16) sepia(1) hue-rotate(-40deg) saturate(3)','brightness(.09)','brightness(0)'][l]),k=1.5+r()*1.3+l*.2,w=52*k,h=78*k;g.drawImage(t,i*36-40+r()*26,206+l*12-h,w,h);}});
 A.house=p2Filtered(P21_MH.ruin_wood,'saturate(.4) brightness(.62)');
 A.frost=p24dSprite(W,H,g=>{const q=g.createRadialGradient(W/2,H/2,230,W/2,H/2,600);q.addColorStop(0,'rgba(220,236,255,0)');q.addColorStop(1,'rgba(232,243,255,.95)');g.fillStyle=q;g.fillRect(0,0,W,H);
  g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=1.3;for(let i=0;i<150;i++){const side=i%4;let x=side===0?0:side===1?W:r()*W,y=side===2?0:side===3?H:r()*H,a=Math.atan2(H/2-y,W/2-x)+(r()-.5);g.beginPath();g.moveTo(x,y);for(let k=0;k<6;k++){a+=(r()-.5)*.9;x+=Math.cos(a)*(8+r()*13);y+=Math.sin(a)*(8+r()*13);g.lineTo(x,y);}g.stroke();}});
 return A;
}

// ---------- start ----------
const P24D_VOICES=parseDialogueText(P24_D.forestVoices||'');
function p24dEnter(){
 const n=actors.nikita;p24.lead='nikita';p2.character='nikita';p24.scene='sky';p24.step='sky';n.x=P24D_START.x;n.y=P24D_START.y-P21_FEET;n.dir='up';n.visible=true;n.moving=false;
 p24.d={t:0,cam:{x:n.x,y:n.y},warm:100,wood:0,sticks:P24D_WOOD.map(([x,y])=>({x,y,got:false})),fires:P24D_FIRES.map(p=>({...p,wood:0,lit:false,burn:0,said:false})),last:-1,hidden:null,seen:false,
  g:null,voice:null,voiceT:9,voiceN:0,gust:0,prints:[],printD:0,flakes:Array.from({length:110},(_,i)=>({x:(i*137)%W,y:(i*89)%H,z:.5+(i%5)*.22})),face:0,lock:false,end:false,lake:p24dLakeNew(),chase:null,shake:0,sunk:0};
 $('clock').textContent='НОЧЬ · СОН';
 p24After(()=>p2FadeTo(()=>{p24.scene='forest';p24.step='forest';p24dGhost(900,3700);p24Obj();p24After(()=>p24Say('forestStart'),900);},'',1.4),4600);
}
function p24dGhost(x,y){const p=p24dOpen(x,y);p24.d.g={x:p.x,y:p.y,dir:'down',look:Math.PI/2,mode:'roam',goal:null,wait:1,alert:0,lost:0,moving:false,walkPhase:0,side:1,stuck:0,grace:5};}
function p24dOpen(x,y){x=clamp(x,80,P24D_W-80);y=clamp(y,P24D_TOP+80,P24D_H-90);if(y>P24D_LAKE.y0-90&&y<P24D_LAKE.y1+40)y=actors.nikita.y<(P24D_LAKE.y0+P24D_LAKE.y1)/2?P24D_LAKE.y0-130:P24D_LAKE.y1+90;for(let r=0;r<400;r+=20)for(let a=0;a<10;a++){const X=x+Math.cos(a*.63)*r,Y=y+Math.sin(a*.63)*r;if(!p24dBlocked(X,Y)&&!p24dOnLake(X,Y+P21_FEET))return {x:X,y:Y};}return {x,y};}

// ---------- Nagrada ----------
function p24dClear(a,b){ // no trunk between two points
 const d=p24dDist(a,b),n=Math.ceil(d/22);for(let i=1;i<n;i++){const x=a.x+(b.x-a.x)*i/n,y=a.y+P21_FEET+(b.y-a.y)*i/n;for(const t of p24dTreesAt(x,y))if(Math.abs(t.x-x)<11*t.s&&Math.abs(t.y-y)<12)return false;}return true;
}
function p24dLitNear(p,r){return p24.d.fires.some(f=>f.burn>0&&Math.hypot(f.x-p.x,f.y-p.y-P21_FEET)<r);}
function p24dSees(){
 const D=p24.d,g=D.g,n=actors.nikita;if(D.hidden||g.grace>0)return false;const d=p24dDist(g,n);if(d<75)return true;
 const far=p24dLitNear(n,170)?430:keys.shift&&n.moving?310:245;return d<far&&Math.abs(p24dTurn(Math.atan2(n.y-g.y,n.x-g.x),g.look))<1&&p24dClear(g,n);
}
function p24dWalk(g,to,sp,dt){
 const dx=to.x-g.x,dy=to.y-g.y,d=Math.hypot(dx,dy);if(d<10){g.moving=false;return true;}
 const base=Math.atan2(dy,dx),s=Math.min(d,sp*dt);let ok=false;
 for(const o of [0,.5,-.5,1,-1,1.6,-1.6,2.2,-2.2]){const a=base+o*g.side,look=24;if(p24dBlocked(g.x+Math.cos(a)*look,g.y+Math.sin(a)*look)||p24dBlocked(g.x+Math.cos(a)*s,g.y+Math.sin(a)*s))continue;
  g.x+=Math.cos(a)*s;g.y+=Math.sin(a)*s;g.look+=clamp(p24dTurn(a,g.look),-dt*5,dt*5);if(o<0&&Math.abs(o)>.6)g.side*=-1;ok=true;break;}
 g.moving=ok;g.walkPhase+=dt*sp*.05;g.stuck=ok?Math.max(0,g.stuck-dt):g.stuck+dt;g.dir=p21DirOf(Math.cos(g.look),Math.sin(g.look));
 if(g.stuck>1.2){g.stuck=0;const p=p24dOpen(g.x+(Math.random()-.5)*160,g.y+(Math.random()-.5)*160);if(p24dDist(g,actors.nikita)>330){g.x=p.x;g.y=p.y;}g.side*=-1;return true;}
 return false;
}
function p24dGhostUpdate(dt){
 const D=p24.d,g=D.g,n=actors.nikita;if(!g)return;g.grace=Math.max(0,g.grace-dt);const sees=!godOn&&p24dSees();
 if(sees){g.alert=Math.min(1.2,g.alert+dt*(p24dDist(g,n)<150?3:1.5));g.look+=clamp(p24dTurn(Math.atan2(n.y-g.y,n.x-g.x),g.look),-dt*4,dt*4);}else g.alert=Math.max(0,g.alert-dt*.35);
 if(g.mode!=='hunt'&&g.alert>=1){g.mode='hunt';g.lost=0;p2Sound('p2_giggle.wav',1.4);}
 if(g.mode==='hunt'){
  if(sees){g.lost=0;g.goal={x:n.x,y:n.y};}else g.lost+=dt;
  if(D.hidden&&D.seen)g.goal={x:D.hidden.x,y:D.hidden.y-P21_FEET+16};
  const there=p24dWalk(g,g.goal||n,212,dt);
  if((!D.hidden||D.seen)&&p24dDist(g,n)<40&&!godOn){p24dCaught();return;}
  if(!(D.hidden&&D.seen)&&(g.lost>4||there&&!sees)){g.mode='search';g.wait=3.5;g.alert=.2;}
  return;
 }
 if(!D.hidden&&p24dDist(g,n)<36&&g.grace<=0&&!godOn){p24dCaught();return;}
 if(sees&&g.alert>.35){g.moving=false;return;} // he stops and stares
 if(g.wait>0){g.wait-=dt;g.moving=false;g.look+=Math.sin(D.t*1.7)*dt*1.5;g.dir=p21DirOf(Math.cos(g.look),Math.sin(g.look));return;}
 if(g.mode==='fire'&&g.goal){if(p24dWalk(g,g.goal,128,dt)){g.mode='roam';g.goal=null;g.wait=4;}return;}
 if(!g.goal){ // he circles around Nikita: close enough to be heard, never straight at him
  const a=Math.random()*Math.PI*2,r=240+Math.random()*380,p=p24dOpen(n.x+Math.cos(a)*r,n.y+Math.sin(a)*r);g.goal=p;g.mode='roam';}
 if(p24dWalk(g,g.goal,92,dt)){g.goal=null;g.wait=1.4+Math.random()*2.2;}
}
function p24dVoice(dt){
 const D=p24.d;if(D.voice){D.voice.t-=dt;if(D.voice.t<=0)D.voice=null;}
 if(D.g&&D.g.mode!=='hunt'&&(D.voiceT-=dt)<=0&&P24D_VOICES.length){D.voiceT=8+Math.random()*5;D.voice={t:4,...P24D_VOICES[D.voiceN++%P24D_VOICES.length]};}
}
function p24dCaught(){const D=p24.d;if(D.lock)return;D.lock=true;D.face=.001;p2Sound('p2_caught.wav',1.4);p24After(()=>p2FadeTo(()=>p24dRespawn(),'НЕ ОТЗЫВАЙСЯ НА ГОЛОСА',1.3),1100);}
function p24dFrozen(){const D=p24.d;if(D.lock)return;D.lock=true;actors.nikita.moving=false;p2FadeTo(()=>p24dRespawn(),'НИКИТА ЗАМЁРЗ',1.6);}
function p24dRespawn(){
 const D=p24.d,n=actors.nikita,f=D.last>=0?D.fires[D.last]:null,p=D.shore&&D.last<2?D.shore:f?{x:f.x+44,y:f.y-P21_FEET+26}:{x:P24D_START.x,y:P24D_START.y-P21_FEET};
 n.x=p.x;n.y=p.y;n.visible=true;n.dir='up';D.hidden=null;D.face=0;D.lock=false;D.warm=Math.max(D.warm,75);if(f)f.burn=Math.max(f.burn,14);const said=D.lake.said;D.lake=p24dLakeNew();D.lake.said=said;D.shake=0;const again=!!D.chase;D.chase=null;D.cam={x:n.x,y:n.y};D.voice=null;p2.stamina=100;
 p24dGhost(n.x>P24D_W/2?300:P24D_W-300,n.y+(D.last===1&&!D.shore?500:-600));D.g.grace=7;if(again)p24After(p24dChaseStart,2200);
}

// ---------- update / interact ----------
function p24dUpdate(dt){
 const D=p24.d,n=actors.nikita;if(!D)return;D.t+=dt;
 if(p24.scene==='sky')return;
 if(p24.scene==='izba'){if(!D.end)p2Walk(n,dt,p24iBlocked,140);else n.moving=false;return;}
 if(D.sunk)D.sunk+=dt;D.shake=Math.max(0,(D.shake||0)-dt);
 if(D.face){D.face+=dt;return;}if(D.lock)return;
 if(!D.hidden){const ice=p24dOnLake(n.x,n.y+P21_FEET);p2Walk(n,dt,p24dBlocked,ice?108:148);const q=n.x+n.y;if(n.moving&&!ice&&Math.abs(q-D.printD)>17){D.printD=q;D.prints.push({x:n.x+(D.prints.length%2?5:-5),y:n.y+P21_FEET,t:D.t});if(D.prints.length>90)D.prints.shift();}}
 D.gust=Math.max(0,Math.sin(D.t*.42)-.55)/.45;
 const byFire=p24dLitNear(n,130),shelter=!D.hidden&&p24dTreesAt(n.x,n.y+P21_FEET).some(t=>Math.hypot(t.x-n.x,t.y-n.y-P21_FEET)<58);
 D.byFire=byFire;if(!D.chase)D.warm=clamp(D.warm+(byFire?19:-(D.hidden?1.9:(shelter?2.3:3.3)*(1+D.gust*1.1)))*(godOn&&!byFire?0:1)*dt,0,100);
 for(const f of D.fires)if(f.burn>0){f.burn-=dt;if(f.burn<=0)f.burn=0;}
 if(D.chase)p24dChaseUpdate(dt);else if(!p24dLakeUpdate(dt)){p24dVoice(dt);p24dGhostUpdate(dt);}if(D.warm<=0)p24dFrozen();
 D.cam.x+=(clamp(n.x,W/2,P24D_W-W/2)-D.cam.x)*Math.min(1,dt*4);D.cam.y+=(clamp(n.y,P24D_TOP-250+H/2,P24D_H-H/2)-D.cam.y)*Math.min(1,dt*4);
}
const p24dFeet=()=>({x:actors.nikita.x,y:actors.nikita.y+P21_FEET});
function p24dNear(){ // what E would do here
 const D=p24.d,q=p24dFeet(),near=(list,r)=>{let b=null,bd=r;for(const o of list){const d=p24dDist(o,q);if(d<bd){bd=d;b=o;}}return b;};
 const s=near(D.sticks.filter(s=>!s.got),46);if(s&&D.wood<3)return {k:'wood',o:s};
 const f=near(D.fires,74);if(f&&(D.wood>0||!f.lit))return {k:'fire',o:f};
 if(p24dDist(q,{x:P24D_DOOR.x,y:P24D_DOOR.y+8})<62)return {k:'door'};
 const h=D.chase?null:near(P24D_HIDE,62);if(h)return {k:'hide',o:h};return null;
}
function p24dInteract(){
 const D=p24.d,n=actors.nikita;if(!D||D.lock||p24.scene==='sky')return;
 if(p24.scene==='izba'){if(!D.end&&p21Near(n,{x:495,y:300},120)){D.end=true;p24Say('forestEnd',()=>p2FadeTo(()=>p24Enter('gather'),'НИКИТА ПРОСЫПАЕТСЯ',2));}return;}
 if(D.hidden){n.visible=true;D.hidden=null;D.seen=false;playSfx('click');return;}
 const a=p24dNear();if(!a)return;
 if(a.k==='wood'){a.o.got=true;D.wood++;playSfx('click');p24Obj();return;}
 if(a.k==='hide'){D.hidden=a.o;D.seen=D.g&&D.g.mode==='hunt'&&p24dDist(D.g,n)<260&&p24dSeesNow();n.x=a.o.x;n.y=a.o.y-P21_FEET+12;n.visible=false;n.moving=false;playSfx('click');return;}
 if(a.k==='fire'){
  const f=a.o;if(!D.wood){showToast('Нужен хворост',1.6);return;}
  if(f.lit){D.wood--;f.burn=Math.min(40,f.burn+16);p2Sound('p2_ignite.wav',.8);return;}
  const give=Math.min(D.wood,3-f.wood);D.wood-=give;f.wood+=give;if(f.wood<3){playSfx('click');showToast('Мало. Нужно ещё охапок: '+(3-f.wood),1.8);return;}
  f.lit=true;f.burn=30;D.last=D.fires.indexOf(f);p2Sound('p2_ignite.wav',1.3);const c=D.fires.filter(q=>q.lit).length;p24Obj();p24Say('forestFire'+c,()=>{if(c===3){f.burn=40;p24After(p24dChaseStart,1800);}});
  p24After(()=>{const g=D.g;if(g&&g.mode!=='hunt'){const p=p24dOpen(f.x+70,f.y-60);g.mode='fire';g.goal=p;g.wait=0;}},5000);return;
 }
 if(a.k==='door'){if(D.chase||godOn&&D.fires.every(f=>f.lit)){D.lock=true;p2FadeTo(()=>p24dHouse(),'',1.4);}else p24Say('forestDoorShut');}
}
function p24dSeesNow(){const D=p24.d;return p24dClear(D.g,actors.nikita);}

// ---------- draw ----------
// Nagrada's nightmare form (author's sprites nagrada_dark_*); in the dark only the white face is seen
function p24dDrawGhost(g,x,y,h=158){
 const im=P2_IMG['nagrada_dark_'+p22View(g.dir)];if(!p2ImgOk(im))return;const w=h*im.naturalWidth/im.naturalHeight,f=y+39,hunt=g.mode==='hunt',j=hunt?(Math.random()-.5)*3:0,step=g.moving?Math.sin(g.walkPhase*1.1):0;
 const r=ctx.createRadialGradient(x,f-60,8,x,f-60,100);r.addColorStop(0,'rgba(110,0,12,.32)');r.addColorStop(1,'rgba(60,0,8,0)');ctx.fillStyle=r;ctx.fillRect(x-100,f-160,200,200);
 // black liquid under him
 ctx.fillStyle='rgba(4,3,8,.75)';ctx.beginPath();ctx.ellipse(x,f-1,w*.52,8,0,0,Math.PI*2);ctx.fill();for(let i=0;i<4;i++){const k=(elapsed*.6+i*.27)%1;ctx.globalAlpha=1-k;ctx.beginPath();ctx.ellipse(x+Math.sin(i*2.4)*w*.5,f+2+k*7,5*(1-k)+1,2.4,0,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;
 const put=(a,dx,dy)=>{ctx.save();ctx.globalAlpha=a;ctx.translate(x+dx,f+dy);ctx.transform(1,0,step*.05,1+Math.abs(step)*.012,0,0);ctx.drawImage(im,-w/2,-h+4,w,h);ctx.restore();};
 if(hunt)put(.28,-j*5,-4);put(1,j,0);
}
function p24dEyes(g,x,y,h=158){ // the white face shines through the dark; when he hunts it is lit red from behind
 if(g.dir==='up')return;const im=P2_IMG['nagrada_dark_'+p22View(g.dir)];if(!p2ImgOk(im))return;const w=h*im.naturalWidth/im.naturalHeight,f=y+39,hunt=g.mode==='hunt',step=g.moving?Math.sin(g.walkPhase*1.1):0,cut=.31,fx=x+(g.dir==='left'?-w*.28:g.dir==='right'?w*.28:-w*.06),fy=f-h*.8;
 const q=ctx.createRadialGradient(fx,fy,4,fx,fy,hunt?58:34);q.addColorStop(0,hunt?'rgba(255,40,30,.5)':'rgba(214,224,255,.22)');q.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=q;ctx.fillRect(fx-60,fy-60,120,120);
 ctx.save();ctx.globalAlpha=hunt?.92:.5;ctx.translate(x,f);ctx.transform(1,0,step*.05,1+Math.abs(step)*.012,0,0);ctx.drawImage(im,0,0,im.naturalWidth,im.naturalHeight*cut,-w/2,-h+4,w,h*cut);ctx.restore();
}
const p24dFace=D=>D.chase&&D.g.dir==='up'?{...D.g,dir:'down'}:D.g; // in the chase his eyes are always on Nikita
function p24dFlame(x,y,k){
 for(const [w,h,c,o] of [[17,44,'#c9301a',0],[12,33,'#f0761e',1.3],[7,21,'#ffd25a',2.1],[3,10,'#fff6d0',3]]){const a=elapsed*9+o,H1=h*k*(.86+Math.sin(a)*.14),sx=Math.sin(a*.7)*4;ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x-w,y);ctx.quadraticCurveTo(x-w*1.1,y-H1*.45,x+sx,y-H1);ctx.quadraticCurveTo(x+w*1.1,y-H1*.4,x+w,y);ctx.quadraticCurveTo(x,y+7,x-w,y);ctx.fill();}
 for(let i=0;i<6;i++){const t=(elapsed*.8+i*.17)%1;ctx.fillStyle='rgba(255,'+(190-t*120|0)+',70,'+(1-t)+')';ctx.fillRect(x+Math.sin(i*2.3+elapsed*2)*14,y-20-t*62,2,2);}
}
function p24dStick(x,y,s=1){ctx.save();ctx.translate(x,y);ctx.scale(s,s);for(const [a,c] of [[-.5,'#4b3324'],[.35,'#6b4a33'],[-.08,'#80583b']]){ctx.save();ctx.rotate(a);ctx.fillStyle='#1f1511';ctx.fillRect(-16,-2,32,6);ctx.fillStyle=c;ctx.fillRect(-16,-3,32,4);ctx.fillStyle='#e8f0fb';ctx.fillRect(-9,-4,13,2);ctx.restore();}ctx.restore();}
function p24dDraw(){
 const D=p24.d,A=p24dMakeArt(),n=actors.nikita;ctx.imageSmoothingEnabled=false;
 if(p24.scene==='sky'){ // the camera sinks from the sky to the trees
  const k=clamp(D.t/4.6,0,1);ctx.drawImage(A.sky,0,-30*k);ctx.fillStyle='#000';ctx.fillRect(0,H-60,W,60);ctx.drawImage(A.wall,-60-70*k,H-40-190*(.35+k*.8),W+260,240);p24dSnow(D,.4);return;}
 const cx=Math.round(W/2-D.cam.x),cy=Math.round(H/2-D.cam.y),x0=-cx,y0=-cy,seen=(x,y,m=90)=>x>x0-m&&x<x0+W+m&&y>y0-20&&y<y0+H+170;
 ctx.save();ctx.translate(cx+(Math.random()-.5)*(D.shake||0)*14,cy+(Math.random()-.5)*(D.shake||0)*14);
 ctx.fillStyle=A.ground;ctx.fillRect(x0,Math.max(y0,P24D_TOP-60),W,H);
 if(y0<P24D_TOP){ctx.drawImage(A.sky,0,H-330,W,330,x0,P24D_TOP-370,W,330);ctx.drawImage(A.wall,x0-110-x0*.12%30,P24D_TOP-248);}
 p24dLakeDraw(D,x0,y0);
 for(const p of D.prints){ctx.fillStyle='rgba(62,78,118,'+Math.max(0,.55-(D.t-p.t)*.02)+')';ctx.beginPath();ctx.ellipse(p.x,p.y,4,2.4,0,0,Math.PI*2);ctx.fill();}
 for(const s of D.sticks)if(!s.got&&seen(s.x,s.y))p24dStick(s.x,s.y);
 const L=[],lit=D.fires.filter(f=>f.lit).length;
 P24D_LAMPS.forEach((l,i)=>{if(seen(l.x,l.y))L.push({y:l.y,d:()=>{const im=worldImgs.lamp;if(p2ImgOk(im))ctx.drawImage(p2Filtered(im,'brightness(.6) saturate(.6)'),l.x-22,l.y-86,44,88);}});});
 for(const t of P24D_TREES)if(seen(t.x,t.y))L.push({y:t.y,d:()=>{const im=A.trees[t.v],w=im.width*2*t.s,h=im.height*2*t.s,hide=!D.hidden&&n.y+P21_FEET<t.y&&n.y+P21_FEET>t.y-h*.8&&Math.abs(n.x-t.x)<w*.36;
  ctx.fillStyle='rgba(40,52,86,.4)';ctx.beginPath();ctx.ellipse(t.x+5,t.y,w*.3,7,0,0,Math.PI*2);ctx.fill();if(hide)ctx.globalAlpha=.45;ctx.drawImage(im,t.x-w/2,t.y-h+3,w,h);ctx.globalAlpha=1;}});
 for(const p of P24D_HIDE)if(seen(p.x,p.y))L.push({y:p.y+2,d:()=>{ctx.drawImage(A.drift,p.x-54,p.y-48,108,52);}});
 for(const f of D.fires)if(seen(f.x,f.y,200))L.push({y:f.y,d:()=>{const im=worldImgs.stone_cluster;if(p2ImgOk(im)){ctx.drawImage(im,f.x-34,f.y-10,34,20);ctx.drawImage(im,f.x+2,f.y-8,34,20);}for(let i=0;i<Math.max(f.wood,f.lit?2:0);i++)p24dStick(f.x,f.y-3-i*5,.95);
  if(f.burn>0){const g=ctx.createRadialGradient(f.x,f.y-10,6,f.x,f.y-10,190);g.addColorStop(0,'rgba(255,150,60,.5)');g.addColorStop(1,'rgba(255,90,20,0)');ctx.fillStyle=g;ctx.fillRect(f.x-190,f.y-200,380,380);p24dFlame(f.x,f.y-6,Math.min(1,.45+f.burn/20));}
  else if(f.lit){ctx.fillStyle='rgba(255,80,30,'+(.4+Math.sin(elapsed*3)*.2)+')';for(let i=0;i<5;i++)ctx.fillRect(f.x-12+i*5,f.y-6+(i%2)*3,3,2);}}});
 const hs=P24D_HOUSE;if(y0<hs.y+hs.h+40)L.push({y:hs.y+hs.h-8,d:()=>{if(p2ImgOk(A.house))ctx.drawImage(A.house,hs.x,hs.y,hs.w,hs.h);}});
 if(n.visible&&!D.hidden)L.push({y:n.y+P21_FEET,d:()=>drawActor('nikita',n)});
 if(D.g&&seen(D.g.x,D.g.y,160))L.push({y:D.g.y+P21_FEET,d:()=>p24dDrawGhost(p24dFace(D),D.g.x,D.g.y,D.g.h||158)});
 L.sort((a,b)=>a.y-b.y);for(const l of L)l.d();ctx.restore();
 // darkness, then what shines through it
 const sc=(x,y)=>({x:x+cx,y:y+cy}),lights=[{...sc(n.x,n.y+8),r:D.hidden?70:D.lake.in?200:150,a:D.hidden?.4:D.lake.in?.85:.62}];
 for(const f of D.fires)if(f.burn>0)lights.push({...sc(f.x,f.y-14),r:(270+Math.sin(elapsed*8)*10)*Math.min(1,.4+f.burn/16),a:.95});
 for(let i=0;i<lit;i++)lights.push({...sc(P24D_DOOR.x-90+i*90,hs.y+hs.h-90),r:120,a:.85});
 if(D.chase)for(let i=0;i<D.chase.lit;i++){const l=P24D_LAMPS[i];if(seen(l.x,l.y,150))lights.push({...sc(l.x,l.y-60),r:170,a:.8});}
 p2DrawNight(.94,lights,[]);
 if(lit){ctx.save();ctx.globalCompositeOperation='lighter';for(let i=0;i<Math.min(3,lit);i++){const p=sc(hs.x+[72,307,180][i],hs.y+hs.h-[92,92,60][i]),q=ctx.createRadialGradient(p.x,p.y,3,p.x,p.y,70);q.addColorStop(0,'rgba(255,190,90,.75)');q.addColorStop(.25,'rgba(255,140,50,.3)');q.addColorStop(1,'rgba(255,110,30,0)');ctx.fillStyle=q;ctx.fillRect(p.x-70,p.y-70,140,140);}ctx.restore();}
 const q=ctx.createLinearGradient(0,0,0,H);q.addColorStop(0,'rgba(170,10,16,.26)');q.addColorStop(1,'rgba(90,0,12,.08)');ctx.fillStyle=q;ctx.fillRect(0,0,W,H);
 if(D.chase){ctx.save();ctx.globalCompositeOperation='lighter';for(let i=0;i<D.chase.lit;i++){const p=sc(P24D_LAMPS[i].x,P24D_LAMPS[i].y-74);if(p.x<-90||p.x>W+90||p.y<-90||p.y>H+90)continue;const q=ctx.createRadialGradient(p.x,p.y,2,p.x,p.y,84);q.addColorStop(0,'rgba(255,200,110,.8)');q.addColorStop(.2,'rgba(255,150,60,.3)');q.addColorStop(1,'rgba(255,110,30,0)');ctx.fillStyle=q;ctx.fillRect(p.x-84,p.y-84,168,168);}ctx.restore();}
 p24dLakeGlow(D,cx,cy);
 // an ember shows where the next fire place (then the house) is: at its place, or at the edge of the screen on that side
 const dark=D.fires.find(f=>!f.lit),lamp=D.chase&&P24D_LAMPS[D.chase.lit],to=sc(lamp?lamp.x:dark?dark.x:P24D_DOOR.x,lamp?lamp.y-60:dark?dark.y-8:hs.y+hs.h-30),ex=clamp(to.x,26,W-26),ey=clamp(to.y,128,H-70),ea=.45+Math.sin(D.t*2.6)*.25;
 if(!D.hidden){const e=ctx.createRadialGradient(ex,ey,0,ex,ey,22);e.addColorStop(0,'rgba(255,170,80,'+ea+')');e.addColorStop(1,'rgba(255,90,20,0)');ctx.fillStyle=e;ctx.fillRect(ex-22,ey-22,44,44);ctx.fillStyle='rgba(255,225,170,'+(ea+.25)+')';ctx.fillRect(ex-1.5,ey-1.5,3,3);}
 if(D.g){const p=sc(D.g.x,D.g.y);p24dEyes(p24dFace(D),p.x,p.y,D.g.h||158);}
 p24dSnow(D,1);
 const cold=clamp((62-D.warm)/62,0,1);if(cold>0){ctx.save();ctx.globalAlpha=cold;ctx.drawImage(A.frost,0,0);ctx.restore();}
 if(D.voice&&D.g)p24dDrawVoice(D,sc(D.g.x,D.g.y-120));
 if(!dialogueOpen&&!p2.fade&&!D.lock){
  const a=D.hidden?null:p24dNear();if(a){const o=a.o||{x:P24D_DOOR.x,y:P24D_DOOR.y},p=sc(o.x,o.y),t={wood:'ХВОРОСТ · E',hide:'СПРЯТАТЬСЯ · E',door:'ДОМОЙ · E',fire:a.o&&a.o.lit?'ПОДБРОСИТЬ · E':'РАЗЖЕЧЬ · E'}[a.k];p21Marker(p.x,p.y-(a.k==='door'?90:a.k==='wood'?18:56),t);}
  uiBar(14,H-104,'ТЕПЛО',D.warm,D.warm<30?'#7db8ff':'#ff9a4a',190);uiPanel(14,H-142,118,30);ctx.fillStyle='#3a2a1f';ctx.font='900 12px "Trebuchet MS",Arial';ctx.textAlign='left';ctx.fillText('ХВОРОСТ '+D.wood+' / 3',26,H-122);
  if(D.hidden){uiPanel(W/2-110,H-96,220,30);ctx.textAlign='center';ctx.fillStyle='#3a2a1f';ctx.fillText('ВЫ ПРЯЧЕТЕСЬ',W/2,H-77);}
 }
 if(D.face)p24dDrawFace(D);
}
function p24dSnow(D,k){
 const g=D.gust||0,vx=60+g*620,vy=70+g*60;ctx.fillStyle='rgba(240,246,255,.82)';
 for(const f of D.flakes){const x=((f.x+D.t*vx*f.z-(D.cam.x-P24D_BASE.x)*f.z)%W+W)%W,y=((f.y+D.t*vy*f.z-(D.cam.y-P24D_BASE.y)*f.z)%H+H)%H,s=1+f.z*1.6*k;ctx.fillRect(x,y,s+g*15*f.z,s);}
}
// a friend's voice comes from where Nagrada stands; off screen it is heard from that edge
function p24dDrawVoice(D,p){
 const v=D.voice,x=clamp(p.x,130,W-130),y=clamp(p.y,150,H-170),t=Math.min(1,v.t,(4-v.t)*2);ctx.save();ctx.globalAlpha=t*.92;ctx.textAlign='center';ctx.shadowColor='#000';ctx.shadowBlur=6;
 ctx.font='italic 700 15px Georgia,serif';ctx.fillStyle='#ffe9df';const w=Math.sin(D.t*13)*.8;ctx.fillText('«'+v.text+'»',x+w,y);ctx.font='900 10px "Trebuchet MS",Arial';ctx.fillStyle=Math.floor(D.t*5)%7===0?'#ff5040':'#d8c3bb';ctx.fillText(v.speaker.toUpperCase(),x,y-19);ctx.restore();
}
function p24dDrawFace(D){
 const k=Math.min(1,D.face*5),s=1+D.face*.45,j=()=>(Math.random()-.5)*24,im=P2_IMG.nagrada_dark_front;ctx.fillStyle='rgba(12,0,3,'+k+')';ctx.fillRect(0,0,W,H);if(!p2ImgOk(im))return;
 const g=ctx.createRadialGradient(W/2,H/2,60,W/2,H/2,500);g.addColorStop(0,'rgba(190,10,20,.8)');g.addColorStop(1,'rgba(50,0,8,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 const h=1900*s,w=h*im.naturalWidth/im.naturalHeight,x=W/2-(.43-.5)*w+j(),y=H/2-h*.19+j();ctx.drawImage(im,x-w/2,y,w,h);
 if(Math.random()<.3){ctx.save();ctx.globalCompositeOperation='difference';ctx.fillStyle='#fff';ctx.fillRect(0,Math.random()*H,W,8+Math.random()*50);ctx.restore();}
 ctx.fillStyle='#020104';for(let i=0;i<17;i++){const X=(i*61+17)%W,l=Math.min(H,(D.face*560+30)*(.35+((i*37)%60)/70));ctx.fillRect(X,0,6+(i*5)%11,l);ctx.beginPath();ctx.arc(X+3+((i*5)%11)/2,l,5+((i*5)%11)/2,0,Math.PI*2);ctx.fill();}
}
// ---------- objective, music ----------
function p24dObjective(){
 const D=p24.d;if(!D||p24.scene==='sky')return '…';if(p24.scene==='izba')return D.end?'…':'За столом кто-то сидит';
 if(D.chase)return 'Бегите к дому! Фонари показывают дорогу · Shift';if(D.lake.in)return 'Перейдите озеро. Не бегите и не стойте на месте';
 const c=D.fires.filter(f=>f.lit).length;return c<3?'Не замёрзните. Разожгите костры: '+c+'/3 · на каждый нужны три охапки хвороста':'Идите к дому на севере, в окнах свет';
}
function p24dMusic(){const D=p24.d;return D&&D.g&&D.g.mode==='hunt'&&p24.scene==='forest'?'p2_dream_chase':'p2_ch4_forest';}
function p24dGodNext(){
 const D=p24.d;p24.timers=[];if(p24.scene==='sky'){p24.scene='forest';p24.step='forest';p24dGhost(900,3700);p24Obj();return;}
 if(p24.scene==='forest'){D.hidden=null;D.fires.forEach(f=>{f.lit=true;});p24dHouse();return;}p24Enter('gather');
}
