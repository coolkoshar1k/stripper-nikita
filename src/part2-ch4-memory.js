// Part 2 · Chapter 4: frozen memories (prefix p24m). One screen each: the dacha room of Part 1 chapter 3 or its yard.
// Time stands still: the world is grey, colour comes back only around Sergey, splinters and snow hang in the air.
// E at a thing: a thought, then «НЕ СХОДИТСЯ / ВСЁ КАК НАДО». A right mark tears a crack, the other version of the evening shows through it.
// All three found: the memory breaks like glass, time runs back and the true scene is shown. Two are enough to leave without it.
// Layers of a frame: background (baked once) + live objects in full colour -> copied, everything else is desaturated, the copy comes back through a soft circle.
'use strict';
const P24M_OX=945,P24M_OY=2260; // the yard: world point of the screen corner
const P24M={
 rusya:{kind:'room',night:true,start:{x:198,y:440},exit:{x:198,y:468},done:'memR_',spots:{
  nikita:{x:748,y:225,my:140,clue:true},double:{x:856,y:320,my:262,clue:true},clock:{x:655,y:178,my:98,clue:true},
  glass:{x:690,y:330,my:300},joni:{x:398,y:320,my:205},abdu:{x:118,y:372,my:330}}},
 joni:{kind:'yard',start:{x:480,y:500},exit:{x:480,y:528},done:'memJ_',spots:{
  nikita:{x:580,y:372,my:312,clue:true},snow:{x:730,y:430,my:372,clue:true},boards:{x:480,y:272,my:190,clue:true},
  joni:{x:466,y:368,my:246},pot:{x:412,y:282,my:236},bench:{x:339,y:362,my:300}}},
 // Sergey's own memory: the neighbours' flat of Part 1 chapter 2
 flat:{kind:'flat',start:{x:180,y:440},exit:{x:180,y:466},done:'memS_',spots:{
  photo:{x:206,y:200,my:112,clue:true},nikita:{x:332,y:292,my:176,clue:true},cup:{x:438,y:334,my:352,clue:true},
  friend:{x:560,y:336,my:206},tv:{x:690,y:172,my:126},sofa:{x:134,y:410,my:318}}},
 abdu:{kind:'room',night:true,start:{x:198,y:440},exit:{x:198,y:468},done:'memA_',spots:{
  abdu:{x:180,y:225,my:196},nikita:{x:318,y:300,my:236},clock:{x:655,y:178,my:98},window:{x:758,y:170,my:128}}}
};
const p24mCv=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c;};
let P24M_BG=null,P24M_TRUE=null,P24M_RING=null,P24M_VIG=null;
function p24mCopy(cv){const g=cv.getContext('2d');g.globalCompositeOperation='source-over';g.clearRect(0,0,W,H);g.drawImage(canvas,0,0,W,H);}

// ---------- start ----------
function p24mStart(id){
 const D=P24M[id],s=p24.s;p24.lead='sergey';p2.character='sergey';p24.scene='mem';p24.step='mem';actors.nikita.visible=false;p2.night=0;
 s.x=D.start.x;s.y=D.start.y;s.dir='up';s.moving=false;s.visible=true;
 const m=p24.mem={id,D,t:0,found:[],ok:[],cracks:[],bits:[],trail:[],trailT:0,jerk:0,fin:null,left:false,baked:false};
 let q=id==='joni'?17:5;const r=()=>(q=(q*16807)%2147483647)/2147483647;
 if(id==='rusya')for(let i=0;i<46;i++){const d=r();m.bits.push({x:748+(r()-.5)*(60+d*300),y:96+d*d*300,s:3+r()*7,a:r()*6,k:'glass',dx:0,dy:0});}
 if(id==='joni')for(let i=0;i<90;i++)m.bits.push({x:r()*W,y:r()*H,s:2+r()*3,a:r()*6,k:'snow',dx:0,dy:0});
 for(let i=0;i<26;i++)m.bits.push({x:r()*W,y:r()*H,s:1.5+r()*1.5,a:r()*6,k:'dust',dx:0,dy:0});
 $('clock').textContent='ВРЕМЯ СТОИТ';
}

// ---------- pictures ----------
// the dacha room at night; flags of Part 1 chapter 3 are put back at once
function p24mFlags(fn){const k=[c3HasSlept,c3Morning,c3NikitaIn,c3TeaSitting];c3HasSlept=true;c3Morning=false;c3NikitaIn=true;c3TeaSitting=false;try{fn();}finally{[c3HasSlept,c3Morning,c3NikitaIn,c3TeaSitting]=k;}}
function p24mClock(x,y,h,mi){ // a tall floor clock: the top of the wall is covered by the game's panels
 ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(x-22,y+62,48,7);ctx.fillStyle='#2b1a10';ctx.fillRect(x-23,y-26,46,92);ctx.fillStyle='#6b4327';ctx.fillRect(x-20,y-23,40,86);ctx.fillStyle='#8a5a36';ctx.fillRect(x-20,y-23,40,4);ctx.fillRect(x-20,y+58,40,5);
 ctx.fillStyle='#20130b';ctx.fillRect(x-10,y+24,20,30);ctx.fillStyle='#d9b45a';ctx.fillRect(x-1,y+24,2,18);ctx.beginPath();ctx.arc(x,y+44,5,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#3a2618';ctx.beginPath();ctx.arc(x,y,20,0,Math.PI*2);ctx.fill();ctx.fillStyle='#efe4c8';ctx.beginPath();ctx.arc(x,y,16,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#3a2618';for(let i=0;i<12;i++){const a=i*Math.PI/6;ctx.fillRect(Math.round(x+Math.cos(a)*13)-1,Math.round(y+Math.sin(a)*13)-1,2,2);}
 ctx.strokeStyle='#2b1d17';ctx.lineCap='round';for(const [a,l,w] of [[h/12,8,3],[mi/60,12,2]]){ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.sin(a*Math.PI*2)*l,y-Math.cos(a*Math.PI*2)*l);ctx.stroke();}
}
function p24mRoomBg(){p24mFlags(()=>c3DrawInteriorRoom());}
function p24mRoomItems(add){
 add(206,()=>c2Atlas('lrk_kitchen_LRK',16,8,160,67,66,98,240,100));add(190,()=>c2Atlas('lrk_kitchen_LRK',352,20,32,62,312,96,48,93));
 add(196,()=>c2Atlas('lrk_livingroom_LRK',528,80,32,48,390,100,64,96));
 add(320,()=>{c2Atlas('lrk_livingroom_LRK',16,160,48,32,176,256,96,64);p24mFlags(c3DrawTeaThings);});
 add(250,()=>{c2Atlas('lrk_livingroom_LRK',152,144,16,32,190,200,30,60);c2Atlas('lrk_livingroom_LRK',128,144,16,32,236,200,30,60);});
 add(322,()=>c2Atlas('lrk_livingroom_LRK',176,151,16,25,140,272,32,50));add(322,()=>c2Atlas('lrk_livingroom_LRK',200,151,16,25,276,272,32,50));
 add(474,()=>c2Atlas('lrk_livingroom_LRK',16,32,48,32,290,410,96,64));add(166,()=>c2Atlas('br_wardrobes_BR',208,24,48,40,500,106,72,60));
 add(196,()=>c2Atlas('lrk_decorations_LRK',16,16,16,46,590,104,32,92));add(196,()=>c2Atlas('br_wardrobes_BR',16,32,48,64,826,100,72,96));
 for(const b of [[16,24,32,56,510,370,64,112],[16,24,32,56,600,370,64,112],[64,24,48,56,790,370,96,112]])add(482,()=>c2Atlas('br_beds_BR',...b));
}
function p24mYardBg(){
 ctx.save();ctx.translate(-P24M_OX,-P24M_OY);const x=P24M_OX,y=P24M_OY;
 textureRect('grass_tile',x,y,W,H,'#31563a');textureRect('grass_wild',1058,2098,852,752,'#355c3b');textureRect('path_tile',1395,2470,60,420,'#a98a5d');
 for(const g of C3_TUFTS)if(g.x>x&&g.x<x+W&&g.y>y&&g.y<y+H)c3Sprite('grass_tuft',g.x,g.y,24*g.s,28*g.s);
 for(const f of C3_FLOWERS)if(f.x>x&&f.x<x+W&&f.y>y&&f.y<y+H)c3Sprite('wildflower_'+f.t,f.x,f.y,32*f.s,30*f.s);
 for(const f of C3_FENCES)if(f.x+f.w>x&&f.x<x+W&&f.y+f.h>y&&f.y<y+H)drawFence(f);
 ctx.restore();
}
function p24mYardItems(add,boards){
 const W0=fn=>()=>{ctx.save();ctx.translate(-P24M_OX,-P24M_OY);fn();ctx.restore();},D=C3_DACHA;
 add(D.y+D.h-30-P24M_OY,W0(()=>{
  if(p2ImgOk(c3DachaCustom)){const h=c3DachaCustom.naturalHeight*D.w/c3DachaCustom.naturalWidth;ctx.drawImage(c3DachaCustom,D.x,D.y+D.h-h,D.w,h);}else{const im=c3World('house_1');if(im)ctx.drawImage(im,D.x,D.y,D.w,D.h);}
  if(boards)for(let i=0;i<4;i++){ctx.save();ctx.translate(1425,2410+i*22);ctx.rotate(i%2?.13:-.11);ctx.fillStyle='#8a5a32';ctx.fillRect(-48,-7,96,14);ctx.fillStyle='#a87444';ctx.fillRect(-48,-7,96,3);ctx.fillStyle='#5e3b1f';ctx.fillRect(-48,5,96,2);ctx.fillStyle='#d8d2bd';ctx.fillRect(-42,-2,3,3);ctx.fillRect(39,-2,3,3);ctx.restore();}}));
 add(C3_BATH.y+C3_BATH.h-8-P24M_OY,W0(()=>{const im=c3World('house_3');if(im)ctx.drawImage(im,C3_BATH.x,C3_BATH.y,C3_BATH.w,C3_BATH.h);}));
 for(const p of C3_YARD_PROPS)add(p.y+p.h-P24M_OY,W0(()=>{const im=c3World(p.k);if(im)ctx.drawImage(im,p.x,p.y,p.w,p.h);}));
 for(const t of C3_TREES)if(t.x>P24M_OX-80&&t.x<P24M_OX+W+80&&t.y>P24M_OY-20&&t.y<P24M_OY+H+140)add(t.y-P24M_OY,W0(()=>{const im=c3World('tree_'+(t.v+1)),s=t.s;if(im)ctx.drawImage(im,t.x-54*s,t.y-108*s,108*s,122*s);}));
}
// ---------- the flat ----------
function p24mFlatBg(){c2DrawRoomBase('neighbor');c2DrawRoomWindow(720,43,100,45);c2Atlas('br_decorations_BR',132,19,40,26,590,44,80,52);c2Atlas('lrk_livingroom_LRK',16,256,64,32,70,334,128,64);c2Atlas('lrk_livingroom_LRK',336,256,64,16,132,500,96,20);}
function p24mFlatItems(add){
 add(196,()=>c2Atlas('lrk_decorations_LRK',16,16,16,46,548,104,32,92));
 add(204,()=>{c2Atlas('lrk_cabinets_LRK',16,16,48,48,82,132,72,72);c2Atlas('lrk_cabinets_LRK',80,16,48,48,170,132,72,72);
  // the photo on the cabinet: the two of them as children
  ctx.fillStyle='#4a2f1c';ctx.fillRect(186,112,42,32);ctx.fillStyle='#bfe0ea';ctx.fillRect(190,116,34,24);ctx.fillStyle='#7fa65a';ctx.fillRect(190,132,34,8);for(const [k,x] of [['sergey',199],['nikita',214]]){const im=imgs[k+'_front'];if(p2ImgOk(im))ctx.drawImage(im,0,0,im.naturalWidth,im.naturalHeight*.6,x-8,118,16,22);}});
 add(169,()=>c2DrawTV(636,112));add(390,()=>c2Atlas('lrk_livingroom_LRK',16,96,48,32,86,326,96,64));add(414,()=>c2Atlas('br_wardrobes_BR',16,32,48,64,808,318,72,96));
 add(422,()=>{c2Atlas('lrk_livingroom_LRK',16,160,48,32,390,358,96,64);[[404,372],[424,382],[452,382],[472,372],[438,369]].forEach(([x,y],i)=>{ctx.fillStyle=i===4?'#2f6fb5':'#f1ead8';ctx.fillRect(x-5,y-7,10,10);ctx.fillRect(x+5,y-5,3,5);ctx.fillStyle='#8a4a22';ctx.fillRect(x-4,y-7,8,2);if(i===4){ctx.fillStyle='#fff';ctx.font='900 8px Arial';ctx.textAlign='center';ctx.fillText('С',x,y+2);}});});
 add(436,()=>{c2Atlas('lrk_livingroom_LRK',152,144,16,32,356,372,32,64);c2Atlas('lrk_livingroom_LRK',128,144,16,32,490,372,32,64);});
}
// words hang in the frozen air; the letters tremble
function p24mWords(text,x,y,c){ctx.save();ctx.font='900 22px "Trebuchet MS",Arial';ctx.textAlign='center';ctx.shadowColor='#000';ctx.shadowBlur=6;ctx.fillStyle=c;const w=17;[...text].forEach((q,i)=>ctx.fillText(q,x+(i-(text.length-1)/2)*w+Math.sin(elapsed*2.3+i)*1.6,y+Math.cos(elapsed*1.9+i*1.4)*2.4));ctx.restore();}
const p24mMan=(key,name,x,y,dir)=>p22Hero(key,name,x,y,dir);
function p24mRed(x,y,r=70){const g=ctx.createRadialGradient(x,y,4,x,y,r);g.addColorStop(0,'rgba(210,20,40,.5)');g.addColorStop(1,'rgba(60,0,10,0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);}
function p24mTilted(key,name,x,y,rot){ctx.save();ctx.translate(x,y+35);ctx.rotate(rot);drawActor(key,p24mMan(key,'',0,-35,'down'));ctx.restore();drawName(x,y-50,name);}
// the father behind Nikita with threads to his hands (what Nagrada wiped from the memory)
function p24mPuppeteer(x,y,n){
 const g=ctx.createRadialGradient(x,y,6,x,y,110);g.addColorStop(0,'rgba(120,200,255,.5)');g.addColorStop(1,'rgba(120,200,255,0)');ctx.fillStyle=g;ctx.fillRect(x-110,y-110,220,220);
 ctx.strokeStyle='rgba(190,230,255,.8)';ctx.lineWidth=1.5;for(const [a,b] of [[-10,-14],[6,14],[0,0]]){ctx.beginPath();ctx.moveTo(x+a,y-16);ctx.quadraticCurveTo((x+n.x)/2,Math.min(y,n.y)-56,n.x+b,n.y-8);ctx.stroke();}
 c5bDrawFather(x,y,'down',{name:'ОТЕЦ НИКИТЫ'});
}
// the people of the scene. truth: how it was in this story ('good' / 'bad' route), null: the planted memory
function p24mPeople(add,id,truth){
 const at=(a,f)=>add(a.y+P21_FEET,f||(()=>p24DrawHero(a))),im=(n,d)=>imgs[n+'_'+d];
 if(id==='abdu'||id==='rusya'&&truth==='good'){
  add(258,()=>c3DrawSeated(im('abdu','front'),196,300,82,.75));add(259,()=>c3DrawSeated(c3JoniImages.front,250,318,124,.62));add(323,()=>c3DrawSeated(im('sergey','right'),156,322,78,.72));
  const last=id==='abdu'?'nikita':'rusya';add(323,()=>c3DrawSeated(im(last,'left'),292,322,78,.72));
  add(999,()=>{drawName(196,214,'АБДУГУДБАЙ');drawName(252,190,'ДЖОНИ');drawName(150,240,'СЕРГЕЙ');drawName(298,240,last==='nikita'?'НИКИТА':'РУСЯ');});return;
 }
 if(id==='flat'){
  c2DrawFriend&&[[560,270,0],[650,300,1],[740,260,2]].forEach(([x,y,i])=>add(y+30,()=>c2DrawFriend(x,y,i)));
  if(truth){at(p24mMan('nikita','НИКИТА',318,300,'left'));at(p24mMan('sergey','СЕРГЕЙ',244,306,'right'));add(1e4,()=>p24mWords('ЗАХОДИ!',318,222,'#fff3c4'));}else at(p24mMan('nikita','НИКИТА',375,265,'down'));return;
 }
 if(id==='rusya'){
  const n=p24mMan('nikita','НИКИТА',748,206,'left');
  if(truth)at({y:n.y-14},()=>p24mPuppeteer(812,186,n));
  at(n,()=>{p24mRed(n.x,n.y);if(truth)c5bDrawNikita(n,true);else p2DrawChar('nikita_summer',n,{h:84,name:'НИКИТА'});});
  at({y:n.y+4},()=>p24mTilted('rusya','РУСЯ',700,214,-.32));
  if(!truth)at({y:300},()=>{ctx.save();ctx.globalAlpha=.8;drawActor('rusya',p24mMan('rusya','РУСЯ?',856,300,'left'));ctx.restore();});
  at(p24mMan('joni','ДЖОНИ',398,320,'right'));at({y:372},()=>{ctx.save();ctx.translate(118,407);ctx.scale(1,.78);drawActor('abdu',p24mMan('abdu','',0,-35,'right'));ctx.restore();drawName(118,334,'АБДУГУДБАЙ');});
  return;
 }
 if(truth==='good'){for(const a of [p24mMan('nikita','НИКИТА',560,372,'left'),p24mMan('joni','ДЖОНИ',470,360,'right'),p24mMan('abdu','АБДУГУДБАЙ',400,410,'right'),p24mMan('rusya','РУСЯ',610,425,'left')])at(a);return;}
 const n=p24mMan('nikita','НИКИТА',560,372,'left');
 if(truth)at({y:n.y-14},()=>p24mPuppeteer(630,340,n));
 at(n,()=>{ // Nikita without a shadow in the planted memory
  if(truth){c5bDrawNikita(n,true);return;}const s=C5B_DEMON.left;p24mRed(n.x,n.y-10);if(p2ImgOk(s)){const h=78,w=h*s.naturalWidth/s.naturalHeight;ctx.drawImage(s,n.x-w/2,n.y-h/2-4,w,h);}drawName(n.x,n.y-45,'НИКИТА');});
 at(p24mMan('joni','ДЖОНИ',466,360,'right'));at(p24mMan('abdu','АБДУГУДБАЙ',330,430,'right'));
 at({y:440},()=>{ctx.save();ctx.translate(640,470);ctx.rotate(-Math.PI/2);drawActor('rusya',p24mMan('rusya','',0,-10,'down'));ctx.restore();drawName(650,436,'РУСЯ');});
}
function p24mClockNow(m){ // the hands: running wild in Rusya's memory, still in Abdu's
 if(m.fin)return [7-m.fin.t*3,-m.fin.t*140];return m.id==='abdu'?[9.83,50]:[(Math.floor(m.t*1.3)*5)%12+7,(Math.floor(m.t*2.2)*17)%60];
}
function p24mScene(m,truth,withHero){
 const D=m.D,L=[],add=(y,draw)=>L.push({y,draw});
 if(D.kind==='room'){p24mRoomItems(add);const c=truth?[9.2,12]:p24mClockNow(m);add(194,()=>p24mClock(655,128,...c));
  if(m.id==='rusya'&&truth!=='good'){ctx.fillStyle='#0b0f1c';ctx.fillRect(704,42,88,50);ctx.fillStyle='rgba(200,230,255,.75)';for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(704+i*20,42);ctx.lineTo(712+i*20,58+(i%2)*10);ctx.lineTo(718+i*20,42);ctx.fill();ctx.beginPath();ctx.moveTo(702+i*20,92);ctx.lineTo(710+i*20,80-(i%2)*8);ctx.lineTo(718+i*20,92);ctx.fill();}}
 }else if(D.kind==='flat')p24mFlatItems(add);else p24mYardItems(add,truth!=='good');
 p24mPeople(add,m.id,truth);
 if(withHero)add(p24.s.y+P21_FEET,()=>{
  for(const [i,q] of m.trail.entries()){ctx.save();ctx.globalAlpha=.16*(1-i/m.trail.length);drawActor('sergey',{...q,name:'',visible:true,moving:false});ctx.restore();}
  drawActor('sergey',p24.s);});
 L.sort((a,b)=>a.y-b.y);for(const l of L)l.draw();
 if(D.kind==='room'){ctx.fillStyle='rgba(8,16,38,.12)';ctx.fillRect(0,0,W,H);}
}
function p24mBake(m){
 if(!P24M_BG){P24M_BG=p24mCv();P24M_TRUE=p24mCv();P24M_RING=p24mCv();
  P24M_VIG=p24mCv();const g=P24M_VIG.getContext('2d'),r=g.createRadialGradient(W/2,H/2,210,W/2,H/2,560);r.addColorStop(0,'rgba(8,12,26,0)');r.addColorStop(1,'rgba(8,12,26,.74)');g.fillStyle=r;g.fillRect(0,0,W,H);}
 ctx.save();if(m.D.kind==='room')p24mRoomBg();else if(m.D.kind==='flat')p24mFlatBg();else p24mYardBg();ctx.restore();p24mCopy(P24M_BG);
 p24mScene(m,p2.route==='bad'?'bad':'good',false);p24mCopy(P24M_TRUE);m.baked=true;
}

// ---------- cracks ----------
function p24mCrack(m,x,y){
 let s=Math.round(x*7+y*13)+3;const r=()=>(s=(s*16807)%2147483647)/2147483647,path=new Path2D(),lines=new Path2D(),n=6,a0=r()*6;
 for(let i=0;i<n;i++){
  let a=a0+i/n*Math.PI*2+(r()-.5)*.5,px=x,py=y;const len=200+r()*300,up=[[x,y]],dn=[];let w=0;const steps=7;
  for(let k=1;k<=steps;k++){a+=(r()-.5)*.8;px+=Math.cos(a)*len/steps;py+=Math.sin(a)*len/steps;w=k===steps?0:(5+r()*17)*(1-k/(steps+1));up.push([px-Math.sin(a)*w,py+Math.cos(a)*w]);dn.unshift([px+Math.sin(a)*w,py-Math.cos(a)*w]);
   if(r()<.4){const b=a+(r()<.5?-1:1)*(.6+r()*.7),l=26+r()*60;lines.moveTo(px,py);lines.lineTo(px+Math.cos(b)*l,py+Math.sin(b)*l);}}
  up.concat(dn).forEach((p,k)=>{k?path.lineTo(p[0],p[1]):path.moveTo(p[0],p[1]);k?lines.lineTo(p[0],p[1]):lines.moveTo(p[0],p[1]);});path.closePath();
 }
 m.cracks.push({path,lines,t:0});
}
function p24mDrawCracks(m){
 for(const c of m.cracks){
  ctx.save();ctx.globalAlpha=Math.min(1,c.t*2.5);ctx.save();ctx.clip(c.path);ctx.drawImage(P24M_TRUE,0,0);ctx.fillStyle='rgba(255,246,214,'+(.12+.08*Math.sin(m.t*2.4))+')';ctx.fillRect(0,0,W,H);ctx.restore();
  ctx.strokeStyle='rgba(235,248,255,.9)';ctx.lineWidth=1.4;ctx.stroke(c.lines);ctx.strokeStyle='rgba(120,190,255,.35)';ctx.lineWidth=4;ctx.stroke(c.lines);
  if(c.t<.35){ctx.fillStyle='rgba(255,255,255,'+(.7*(1-c.t/.35))+')';ctx.fillRect(0,0,W,H);}
  ctx.restore();
 }
}

// ---------- the memory breaks ----------
function p24mBreak(m){m.fin={t:0,snap:null,tris:null,phase:0};m.t0=m.t;p2Sound('p2_crack.wav',1.2);}
function p24mShatter(m){
 const f=m.fin;f.snap=p24mCv();p24mCopy(f.snap);f.tris=[];let s=77;const r=()=>(s=(s*16807)%2147483647)/2147483647,C=9,R=6,P=[];
 for(let j=0;j<=R;j++)for(let i=0;i<=C;i++)P.push([i/C*W+(i&&i<C?(r()-.5)*70:0),j/R*H+(j&&j<R?(r()-.5)*70:0)]);
 for(let j=0;j<R;j++)for(let i=0;i<C;i++){const a=P[j*(C+1)+i],b=P[j*(C+1)+i+1],c=P[(j+1)*(C+1)+i],d=P[(j+1)*(C+1)+i+1];
  for(const t of r()<.5?[[a,b,c],[b,d,c]]:[[a,b,d],[a,d,c]]){const x=(t[0][0]+t[1][0]+t[2][0])/3,y=(t[0][1]+t[1][1]+t[2][1])/3;f.tris.push({t,x,y,vx:(x-W/2)*.5+(r()-.5)*120,vy:-60-r()*140,vr:(r()-.5)*5,w:Math.hypot(x-W/2,y-H/2)/900+r()*.25});}}
 p2Sound('p2_glass.wav',1.4);
}
function p24mDrawFin(m){
 const f=m.fin,t=f.t-.9;ctx.drawImage(P24M_TRUE,0,0);
 if(t>1.7&&t<4.1){ // time runs back: torn bands and light lines, like an old tape
  const k=Math.sin((t-1.7)/2.4*Math.PI);
  for(let i=0;i<14;i++){const y=(i*53+t*760)%H,h=8+(i*7)%22,dx=Math.sin(i*3.7+t*31)*46*k;ctx.drawImage(P24M_TRUE,0,y,W,h,dx,y,W,h);}
  ctx.fillStyle='rgba(150,190,255,'+.16*k+')';ctx.fillRect(0,0,W,H);ctx.fillStyle='rgba(255,255,255,'+.35*k+')';for(let i=0;i<5;i++)ctx.fillRect(0,(i*131+t*900)%H,W,2);
  if(m.D.kind==='room')p24mClock(655,128,...p24mClockNow(m));
  ctx.save();ctx.globalAlpha=k;ctx.fillStyle='#fff';for(const o of [0,26]){ctx.beginPath();ctx.moveTo(40+o,150);ctx.lineTo(64+o,136);ctx.lineTo(64+o,164);ctx.closePath();ctx.fill();}ctx.restore();
 }
 for(const q of f.tris){const u=Math.max(0,t-q.w),y=q.vy*u+620*u*u;if(q.y+y>H+120)continue;
  ctx.save();ctx.translate(q.x+q.vx*u,q.y+y);ctx.rotate(q.vr*u);ctx.scale(1,Math.cos(q.vr*u*1.3));ctx.beginPath();q.t.forEach((p,i)=>i?ctx.lineTo(p[0]-q.x,p[1]-q.y):ctx.moveTo(p[0]-q.x,p[1]-q.y));ctx.closePath();
  ctx.save();ctx.clip();ctx.drawImage(f.snap,-q.x,-q.y);ctx.restore();ctx.strokeStyle='rgba(235,248,255,.75)';ctx.lineWidth=1.2;ctx.stroke();ctx.restore();}
}

// ---------- update / interact ----------
function p24mBlocked(x,y){
 const f=y+P21_FEET;if(p24.mem.D.kind==='room')return c3InteriorBlocked(x,f-5)||x>628&&x<682&&f<200;
 if(p24.mem.D.kind==='flat')return x<74||x>886||f<122||f>514||C2_NEIGHBOR_SOLIDS.some(r=>x>r[0]&&x<r[0]+r[2]&&f>r[1]&&f<r[1]+r[3]);
 const wx=x+P24M_OX,wy=f+P24M_OY;if(x<40||x>W-40||f>H-26||f<262)return true;
 return C3_SOLIDS.some(r=>wx>r[0]&&wx<r[0]+r[2]&&wy>r[1]&&wy<r[1]+r[3]);
}
function p24mUpdate(dt){
 const m=p24.mem,s=p24.s;if(!m)return;m.t+=dt;m.jerk=Math.max(0,m.jerk-dt);for(const c of m.cracks)c.t+=dt;
 const f=m.fin;
 if(f){
  s.moving=false;const was=f.t;f.t+=dt;if(was<.9&&f.t>=.9)f.want=true;if(was<2.6&&f.t>=2.6)p2Sound('p2_rewind.wav',.9);
  if(was<5.3&&f.t>=5.3)p24Say(m.D.done+(m.id==='flat'?'true':p2.route==='bad'?'bad':'good'),()=>p24mLeave());return;
 }
 if($('ui-ask').style.display==='flex'){s.moving=false;return;}
 if(!m.left)p2Walk(s,dt,p24mBlocked,150);
 m.trailT+=dt;if(m.trailT>.09){m.trailT=0;if(s.moving)m.trail.unshift({x:s.x,y:s.y,dir:s.dir});else m.trail.pop();if(m.trail.length>6)m.trail.pop();}
 for(const b of m.bits){const dx=b.x+b.dx-s.x,dy=b.y+b.dy-s.y,d=Math.hypot(dx,dy)||1;if(d<64){b.dx+=dx/d*(64-d)*dt*5;b.dy+=dy/d*(64-d)*dt*5;b.a+=dt*3;}else{b.dx*=1-dt*.5;b.dy*=1-dt*.5;}}
}
function p24mNear(){const m=p24.mem,s=p24.s;let best=null,bd=84;for(const k in m.D.spots){if(m.found.includes(k)||m.ok.includes(k))continue;const p=m.D.spots[k],d=Math.hypot(p.x-s.x,p.y-s.y);if(d<bd){bd=d;best=k;}}return best;}
function p24mAtExit(){const e=p24.mem.D.exit,s=p24.s;return Math.hypot(e.x-s.x,e.y-s.y)<52;}
function p24mNeed(){const m=p24.mem;return m.id==='abdu'?m.ok.length>=Object.keys(m.D.spots).length:m.id==='flat'?false:m.found.length>=2;}
function p24mMark(k){ // «does not add up»
 const m=p24.mem,p=m.D.spots[k];
 if(!p.clue){m.jerk=.7;p2Sound('p2_giggle.wav',1.1);showToast('Нет. Тут всё как надо',2);if(m.id==='abdu')p24mFine(k);return;}
 m.found.push(k);p24mCrack(m,p.x,p.my+30);p2Sound('p2_crack.wav',1.1);p24Obj();
 if(m.found.length===3)p24After(()=>p24mBreak(m),1500);
}
function p24mFine(k){const m=p24.mem;if(!m.D.spots[k].clue&&!m.ok.includes(k)){m.ok.push(k);p24Obj();if(m.id==='abdu'&&p24mNeed())p24After(()=>p24Say('memA_done'),700);}}
function p24mInteract(){
 const m=p24.mem;if(!m||m.fin||m.left||m.found.length===3)return;const k=p24mNear();
 if(k){playSfx('click');p24Say(m.D.done+k,()=>{
   const h=$('ui-ask').querySelector('h2'),title=h?h.textContent:'',back=()=>{if(h)h.textContent=title;};
   uiAsk('Вспомните, что вы знаете о друзьях и о том вечере.',()=>{back();p24mMark(k);},'НЕ СХОДИТСЯ','ВСЁ КАК НАДО');if(h)h.textContent='Это сходится?';
   const no=$('ui-ask-no'),close=no.onclick;no.onclick=()=>{close();back();p24mFine(k);};});return;}
 if(p24mAtExit()){
  if(!p24mNeed()){showToast(m.id==='abdu'?'Сначала осмотрите всё':m.id==='flat'?'Это ваша память. Найдите все три нестыковки':'Найдите хотя бы две нестыковки',2.4);return;}
  if(m.id==='abdu')p24mLeave();else uiAsk('Уйти из воспоминания? Найдено 2 нестыковки из 3.',()=>p24mLeave(),'УЙТИ','ОСТАТЬСЯ');
 }
}
function p24mLeave(){const m=p24.mem;if(!m||m.left)return;m.left=true;p2FadeTo(()=>p24MemDone(m.id,m.found.length),'',1.5);}
function p24mGodNext(){const m=p24.mem;if(m.id!=='abdu')m.found=Object.keys(m.D.spots).filter(k=>m.D.spots[k].clue);p24mLeave();}
function p24mObjective(){
 const m=p24.mem;if(!m)return '…';
 return m.id==='abdu'?(p24mNeed()?'Выйдите из воспоминания · E у двери':'Осмотрите людей и вещи: '+m.ok.length+'/'+Object.keys(m.D.spots).length):'Найдите, что не сходится: '+m.found.length+'/3'+(m.found.length===2&&m.id!=='flat'?' · или уйдите через '+(m.D.kind==='room'?'дверь':'калитку'):'');
}

// ---------- draw ----------
function p24mDraw(){
 const m=p24.mem;if(!m)return;if(!m.baked)p24mBake(m);const s=p24.s;
 if(m.fin&&m.fin.tris){p24mDrawFin(m);return;}
 ctx.save();const sh=m.fin?m.fin.t*9:m.jerk*8;if(sh)ctx.translate((Math.random()-.5)*sh,(Math.random()-.5)*sh);
 ctx.drawImage(P24M_BG,0,0);p24mScene(m,null,true);ctx.restore();
 // colour lives only near Sergey (Abdu's memory is true, so it is warmer and wider)
 const g=P24M_RING.getContext('2d'),R=m.id==='abdu'?330:170+Math.sin(m.t*1.6)*10;p24mCopy(P24M_RING);g.globalCompositeOperation='destination-in';
 const rg=g.createRadialGradient(s.x,s.y,R*.35,s.x,s.y,R);rg.addColorStop(0,'rgba(0,0,0,1)');rg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=rg;g.fillRect(0,0,W,H);
 ctx.save();ctx.globalCompositeOperation='saturation';ctx.fillStyle='#808080';ctx.fillRect(0,0,W,H);ctx.restore();
 ctx.fillStyle='rgba(92,116,168,.2)';ctx.fillRect(0,0,W,H);ctx.drawImage(P24M_RING,0,0);
 for(const b of m.bits){const x=b.x+b.dx,y=b.y+b.dy;
  if(b.k==='glass'){ctx.save();ctx.translate(x,y);ctx.rotate(b.a);ctx.fillStyle='rgba(205,232,250,.8)';ctx.beginPath();ctx.moveTo(-b.s,b.s*.6);ctx.lineTo(b.s*.9,b.s*.3);ctx.lineTo(0,-b.s);ctx.closePath();ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(-1,-1,2,2);ctx.restore();}
  else if(b.k==='snow'){const q=b.s;ctx.fillStyle='rgba(245,250,255,.95)';ctx.fillRect(x-q,y-1,q*2,2);ctx.fillRect(x-1,y-q,2,q*2);if(q>3.4){ctx.fillRect(x-q*.6,y-q*.6,2,2);ctx.fillRect(x+q*.6,y+q*.6,2,2);ctx.fillRect(x-q*.6,y+q*.6,2,2);ctx.fillRect(x+q*.6,y-q*.6,2,2);}}
  else{ctx.fillStyle='rgba(255,240,205,.5)';ctx.fillRect(x,y,b.s,b.s);}}
 p24mDrawCracks(m);ctx.drawImage(P24M_VIG,0,0);
 if(m.id==='flat'&&!m.fin)p24mWords('ТЫ КТО?',375,196,'#ff9a9a');
 if(m.jerk>0){for(let i=0;i<10;i++){const y=Math.random()*H,h=6+Math.random()*26;ctx.drawImage(canvas,0,y,W,h,(Math.random()-.5)*90*m.jerk,y,W,h);}ctx.fillStyle='rgba(150,0,20,'+.35*m.jerk+')';ctx.fillRect(0,0,W,H);}
 if(m.fin&&m.fin.want&&!m.fin.tris){p24mShatter(m);return;}
 if(!dialogueOpen&&!p2.fade&&!m.fin&&m.found.length<3){const k=p24mNear();
  if(k){const p=m.D.spots[k];p21Marker(p.x,p.my,'ОСМОТРЕТЬ · E');}else if(p24mAtExit())p21Marker(m.D.exit.x,m.D.exit.y-46,'УЙТИ · E');}
 if(m.id!=='abdu'){uiPanel(14,H-98,184,30);ctx.fillStyle='#3a2a1f';ctx.font='900 12px "Trebuchet MS",Arial';ctx.textAlign='center';ctx.fillText('НЕСТЫКОВКИ '+m.found.length+' / 3',106,H-79);}
}
