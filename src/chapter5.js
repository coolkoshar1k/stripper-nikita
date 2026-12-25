// Chapter 5 — good ending route. Day at Joni's dacha (shashlik mini-game, dinner where only Sergey notices that
// Nikita is gone, swimming, the banya), then the night: thinking by the window, a metallic bang from the basement,
// the dark stairwell (flashlight from the shelf), the open metal door, the abandoned deep basement, Nikita on a table,
// hiding from the hooded figure, calling the friends, the door flying off its hinges, the flashlight battle and the
// unmasking. The bad ending is in chapter5-bad.js, the final chapter in chapter6.js.
// Reuses: Chapter 3 dacha map / interior / lagoon / banya (rendered through c3Draw), Chapter 2 flat, stairwell, basement.
// Part of the game runtime; files share top-level variables and must load in the order listed in index.html.
'use strict';
let chapter5Active=false,c5Scene='yard',c5Step=0,c5Cam={x:W/2,y:H/2},c5Ended=false;
let c5Grill=null,c5NightT=0,c5Light=null,c5Hide=null,c5Fig=null,c5Battle=null,c5DoorFly=null,c5WindowView=false,c5Footsteps=0,c5Shake=0;
const C5_DIALOGUES=window.CHAPTER5_DIALOGUES||{};
// Which part of the chapter runs: 'good' (this file), 'bad' (chapter5-bad.js) or 'final' (chapter6.js).
let c5Route='good',c5NikitaUp=false;const C5_NIKITA_UP={x:1500,y:405,dir:'left',visible:true,moving:false,name:'НИКИТА'};
const C5_RUSYA={x:0,y:0,dir:'down',visible:true,name:'РУСЯ'};
const C5_MANGAL={x:1200,y:2700};
const C5_DEEP={w:1700,h:700};
const C5_ROOM={x0:1170,x1:1650,y0:190,y1:650,doorY0:385,doorY1:485};
const C5_TABLE={x:1330,y:290,w:144,h:96};
const C5_HIDE={x:1590,y:600};
function c5Say(key,cb){beginDialogueQueue(parseDialogueText(C5_DIALOGUES[key]||'Система: Диалог пока не добавлен.'),cb||(()=>{}));}
function c5Obj(t){setObjective(t);}

// A dark portrait for the figure, drawn in code once (no image file needed).
const c5ShadowPortrait=(()=>{const c=document.createElement('canvas');c.width=240;c.height=280;const g=c.getContext('2d');g.fillStyle='#15191b';g.fillRect(0,0,240,280);
 g.fillStyle='#060607';g.beginPath();g.moveTo(40,280);g.lineTo(50,190);g.quadraticCurveTo(40,60,120,30);g.quadraticCurveTo(200,60,190,190);g.lineTo(200,280);g.closePath();g.fill();
 g.fillStyle='#000';g.beginPath();g.ellipse(120,150,48,62,0,0,Math.PI*2);g.fill();g.strokeStyle='rgba(110,110,120,.5)';g.lineWidth=3;g.beginPath();g.ellipse(120,150,52,66,0,Math.PI*1.1,Math.PI*1.9);g.stroke();
 const im=new Image();im.src=c.toDataURL();return im;})();

// ---------- sound effects for the night (synthesised, no files) ----------
function c5Sfx(kind){
 if(soundMuted||!sfxContext)return;const a=sfxContext,now=a.currentTime,out=a.createGain();out.gain.value=Math.min(1,sfxVolume*1.6);out.connect(a.destination);
 if(kind==='bang'){const len=a.sampleRate*.9,buf=a.createBuffer(1,len,a.sampleRate),d=buf.getChannelData(0);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3);
  const n=a.createBufferSource();n.buffer=buf;const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;n.connect(lp);lp.connect(out);n.start(now);
  const o=a.createOscillator(),g=a.createGain();o.frequency.setValueAtTime(140,now);o.frequency.exponentialRampToValueAtTime(45,now+.8);g.gain.setValueAtTime(.9,now);g.gain.exponentialRampToValueAtTime(.001,now+1.2);o.connect(g);g.connect(out);o.start(now);o.stop(now+1.3);
  const r=a.createOscillator(),rg=a.createGain();r.type='triangle';r.frequency.value=420;rg.gain.setValueAtTime(.25,now);rg.gain.exponentialRampToValueAtTime(.001,now+1.6);r.connect(rg);rg.connect(out);r.start(now);r.stop(now+1.7);}
 if(kind==='creak'){const o=a.createOscillator(),g=a.createGain(),lp=a.createBiquadFilter();o.type='sawtooth';o.frequency.setValueAtTime(95,now);o.frequency.linearRampToValueAtTime(62,now+1.6);
  const lfo=a.createOscillator(),lg=a.createGain();lfo.frequency.value=13;lg.gain.value=14;lfo.connect(lg);lg.connect(o.frequency);lp.type='lowpass';lp.frequency.value=700;
  g.gain.setValueAtTime(.001,now);g.gain.linearRampToValueAtTime(.35,now+.2);g.gain.linearRampToValueAtTime(.001,now+1.7);o.connect(lp);lp.connect(g);g.connect(out);o.start(now);lfo.start(now);o.stop(now+1.8);lfo.stop(now+1.8);}
 if(kind==='step'){const len=a.sampleRate*.12,buf=a.createBuffer(1,len,a.sampleRate),d=buf.getChannelData(0);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,4);const n=a.createBufferSource();n.buffer=buf;const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=350;n.connect(lp);lp.connect(out);n.start(now);}
}

// ---------- start ----------
function c5Start(route){
 c5Route=route==='bad'||route==='final'?route:'good';c5NikitaUp=false;
 chapter2Active=false;chapter3Active=false;chapter4Active=false;chapter5Active=true;stopChapter2Audio();
 for(const id of ['chapter2-ending','ending-card','chapter2-title'])$(id).style.display='none';
 $('inventory-toggle').style.display='none';stage='chapter5';sergeyBedPose=null;
 $('chapter-label').textContent='ГЛАВА 5 · ШАШЛЫКИ';$('clock').textContent='14:00 · ДАЧА';
 if(c5Route!=='good'){c5Ended=false;c5Step=0;c5Grill=null;c5NightT=0;c5Light=null;c5Hide=null;c5Fig=null;c5Battle=null;c5DoorFly=null;c5WindowView=false;c5Shake=0;if(c5Route==='bad')c5bStart();else c6Start();return;}
 c5Ended=false;c5Step=0;c5Grill=null;c5NightT=0;c5Light=null;c5Hide=null;c5Fig=null;c5Battle=null;c5DoorFly=null;c5WindowView=false;c5Shake=0;
 // Chapter 3 state used for the dacha part: daytime, nobody asleep, fresh banya.
 c3Ended=false;c3Morning=true;c3HasSlept=false;c3NikitaIn=false;c3Knock=false;c3TeaSitting=false;c3SwimFree=false;c3Walkers=[];c3FadePhase=0;c3FadeCallback=null;c3ExtraReset();
 c5Scene='yard';c3Scene='dacha';
 const p=actors.sergey;p.x=1425;p.y=2640;p.dir='up';p.visible=true;
 actors.abdu.visible=true;actors.abdu.x=1320;actors.abdu.y=2600;C3_JONI.visible=true;C3_JONI.x=1560;C3_JONI.y=2590;
 actors.nikita.visible=true;actors.nikita.x=1340;actors.nikita.y=2700;C5_RUSYA.visible=true;C5_RUSYA.x=1510;C5_RUSYA.y=2700;
 c3Camera={x:1425,y:2600};
 c5Obj('Пожарьте шашлык на мангале · E у мангала');showToast('Глава 5 · Шашлыки',3);
 setTimeout(()=>{if(chapter5Active&&c5Step===0&&!dialogueOpen)c5Say('arrive');},400);
}

// ---------- update ----------
function c5Update(dt){
 if(c5Ended)return;
 if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)$('toast').classList.remove('show');}
 if(c5Shake>0)c5Shake=Math.max(0,c5Shake-dt);
 if(c3FadePhase)return;
 if(c5Route==='bad'){c5bUpdate(dt);return;}if(c5Route==='final'){c6Update(dt);return;}
 // Good ending: the mask crumbles and Nikita's real father is underneath.
 if(c5Fig&&c5Fig.crumble!=null&&!c5Fig.father){c5Fig.crumble+=dt;c5Shake=.12;if(c5Fig.crumble>=1.8){c5Fig.father=true;c5NikitaUp=true;
  c5Fig.x=clamp(c5Fig.x,1290,1540);c5Fig.y=clamp(c5Fig.y,420,560);c5Fig.dir='down';const sp=actors.sergey;sp.x=c5Fig.x-95;sp.y=c5Fig.y;sp.dir='right';sp.moving=false;
  C5_NIKITA_UP.x=c5Fig.x+85;C5_NIKITA_UP.y=c5Fig.y-6;C5_NIKITA_UP.dir='left';c5Say('fatherReveal',()=>c3Transition(()=>c5Finish(),'...'));}return;}
 const p=actors.sergey;
 // banya mini-game (Chapter 3 code)
 if(c3Scene==='banya'){c3ExtraUpdate(dt);return;}
 if(c5Step===4&&c3x.banyaDone&&c3Scene==='dacha'){c5Step=45;c5Say('evening',()=>c3Transition(()=>c5GoHome(),'Все расходятся по домам'));return;}
 if(c5Grill){c5UpdateGrill(dt);return;}
 if(c5WindowView)return;
 if(c5Step===6){c5UpdateNight(dt);return;}
 if(sergeyBedPose)return;
 if(c5Scene==='deep'&&c5UpdateDeep(dt))return;
 // movement
 let dx=0,dy=0;if(keys.w||keys.arrowup)dy--;if(keys.s||keys.arrowdown)dy++;if(keys.a||keys.arrowleft)dx--;if(keys.d||keys.arrowright)dx++;
 if(dx||dy){const sp=(c3SwimFree?120:c5Scene==='yard'?185:160)*p1RunMul()*dt,n=Math.hypot(dx,dy),mx=dx/n*sp,my=dy/n*sp;
  if(!c5Blocked(p.x+mx,p.y))p.x+=mx;if(!c5Blocked(p.x,p.y+my))p.y+=my;
  p.moving=true;p.walkPhase=(p.walkPhase||0)+dt*9;p.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');}
 if(c5Scene==='yard'){
  if(c3SwimFree)c3SwimTime+=dt;
  const bl=(x,y)=>c3Blocked(x,y+30);
  npcFollow(actors.abdu,p,0,dt,bl);npcFollow(C3_JONI,p,1,dt,(x,y)=>c3Blocked(x,y+(c3SwimFree?30:58)));npcFollow(C5_RUSYA,p,2,dt,bl);
  if(actors.nikita.visible)npcFollow(actors.nikita,p,3,dt,bl);
  c3Camera.x+=(clamp(p.x,W/2,C3_WORLD.w-W/2)-c3Camera.x)*Math.min(1,dt*5);c3Camera.y+=(clamp(p.y,H/2,C3_WORLD.h-H/2)-c3Camera.y)*Math.min(1,dt*5);
 }else{const s=c5Size();c5Cam.x+=(clamp(p.x,W/2,Math.max(W/2,s.w-W/2))-c5Cam.x)*Math.min(1,dt*5);c5Cam.y+=(clamp(p.y,H/2,Math.max(H/2,s.h-H/2))-c5Cam.y)*Math.min(1,dt*5);}
 if(c5Light){c5Light.battery=Math.max(0,c5Light.battery-dt*1.3);if(c5Light.battery<=0&&c5Light.spares>0){c5Light.spares--;c5Light.battery=100;showToast('Сергей меняет батарейки. Запасных: '+c5Light.spares,2);}}
}
function c5Size(){return c5Scene==='basement'?{w:1480,h:720}:c5Scene==='deep'?C5_DEEP:{w:W,h:H};}
function c5Blocked(x,y){
 const feet=y+30;
 if(c5Scene==='yard')return c3Blocked(x,feet);
 if(c5Scene==='interior')return c3InteriorBlocked(x,feet);
 if(c5Scene==='home'){c2Scene='apartment';return c2Collides(x,y);}
 if(c5Scene==='stairwell'){c2Scene='stairwell';return c2Collides(x,y);}
 if(c5Scene==='basement'){c2Scene='basement';return c2Collides(x,y)&&!(x>1290&&Math.abs(y-360)<70);}
 if(c5Scene==='deep'){
  if(x<40||x>C5_DEEP.w-40||feet<190||feet>660)return true;
  if(x>1140&&x<1172&&!(feet>C5_ROOM.doorY0&&feet<C5_ROOM.doorY1&&!(c5Battle||c5Fig&&c5Fig.doorClosed)))return true;
  if(x>C5_TABLE.x&&x<C5_TABLE.x+C5_TABLE.w&&feet>C5_TABLE.y+40&&feet<C5_TABLE.y+C5_TABLE.h)return true;
  if(c5Battle&&(x<C5_ROOM.x0+10||feet<C5_ROOM.y0+10))return true;
  return false;
 }
 return false;
}

// ---------- shashlik mini-game ----------
// Four skewers. Each side cooks on its own; flip at the right moment (1–4) and take the skewer off when both
// sides are golden. Over 100 — burnt. Flare-ups make one skewer cook faster for a while. 3 of 4 good = success.
function c5StartGrill(){c5Grill={t:0,sk:[0,1,2,3].map(i=>({side:0,c:[0,0],rate:.85+Math.random()*.4,state:'cook'})),flare:-1,flareT:0,sel:0,done:false};clearKeys();}
function c5GrillPress(i){const g=c5Grill;if(!g||g.done)return;const s=g.sk[i];if(!s||s.state!=='cook')return;
 if(s.c[0]>=70&&s.c[1]>=70){s.state=(s.c[0]<=100&&s.c[1]<=100)?'good':'burnt';playSfx(s.state==='good'?'pickup':'click');}
 else{s.side^=1;playSfx('click');}}
function c5UpdateGrill(dt){
 const g=c5Grill;if(g.done)return;g.t+=dt;
 if(g.flareT>0)g.flareT-=dt;else if(Math.random()<dt*.18){g.flare=Math.floor(Math.random()*4);g.flareT=2;}
 for(let i=0;i<4;i++){const s=g.sk[i];if(s.state!=='cook')continue;s.c[s.side]+=dt*10.5*s.rate*(g.flareT>0&&g.flare===i?1.9:1);if(s.c[s.side]>115){s.state='burnt';showToast('Шампур '+(i+1)+' сгорел!',1.4);}}
 if(g.sk.every(s=>s.state!=='cook')){g.done=true;const good=g.sk.filter(s=>s.state==='good').length;
  if(good>=3){c5Say('grillDone',()=>{c5Grill=null;c5Step=1;actors.nikita.visible=false;c5Obj('Несите шашлык в дом и ужинайте · E у двери');});}
  else c5Say('grillFail',()=>c5StartGrill());}
}
function c5DrawGrill(){
 const g=c5Grill;ctx.fillStyle='rgba(10,8,6,.86)';ctx.fillRect(0,0,W,H);
 ctx.fillStyle='#3a3c40';ctx.fillRect(160,250,640,150);ctx.fillStyle='#24262a';ctx.fillRect(160,390,640,16);ctx.fillRect(190,406,14,120);ctx.fillRect(756,406,14,120);
 for(let i=0;i<60;i++){const x=180+(i*53)%600,y=270+(i*37)%110;const k=.5+Math.sin(elapsed*4+i)*.3;ctx.fillStyle='rgba(255,'+(90+Math.floor(80*k))+',30,'+(.55+k*.3)+')';ctx.fillRect(x,y,14,9);}
 ctx.fillStyle='#fff2cf';ctx.font='bold 18px Arial';ctx.textAlign='center';ctx.fillText('ШАШЛЫК',W/2,60);
 ctx.font='13px Arial';ctx.fillText('1–4 — перевернуть шампур · когда обе стороны золотистые (зелёная зона) — снова 1–4, чтобы снять',W/2,86);
 g.sk.forEach((s,i)=>{const y=150+i*30,x=W/2;
  ctx.strokeStyle='#c7c7c7';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(140,y+130+i*8);ctx.lineTo(820,y+130+i*8);ctx.stroke();
  for(let k=0;k<6;k++){const avg=(s.c[0]+s.c[1])/2,col=s.state==='burnt'?'#1c1410':avg<40?'#c9725f':avg<70?'#b3542e':avg<=100?'#8a4a22':'#3a2214';ctx.fillStyle=col;ctx.fillRect(260+k*80,y+120+i*8,40,22);}
  if(g.flareT>0&&g.flare===i&&s.state==='cook'){ctx.fillStyle='rgba(255,150,40,.6)';ctx.beginPath();ctx.arc(480+Math.sin(elapsed*20)*30,y+116+i*8,18,0,Math.PI*2);ctx.fill();}
  // doneness bars per side
  const bx=840,by=420+i*38;ctx.fillStyle='#fff2cf';ctx.font='bold 13px Arial';ctx.textAlign='left';ctx.fillText(String(i+1),20,by+12);
  for(let sd=0;sd<2;sd++){const x0=46+sd*300;ctx.fillStyle='#2b2620';ctx.fillRect(x0,by,260,14);ctx.fillStyle='rgba(80,180,90,.6)';ctx.fillRect(x0+260*.7/1.15,by,260*.3/1.15,14);ctx.fillStyle=s.c[sd]>100?'#e0442a':'#e8b347';ctx.fillRect(x0,by,Math.min(260,260*s.c[sd]/115),14);if(s.side===sd&&s.state==='cook'){ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.strokeRect(x0-1,by-1,262,16);}}
  ctx.fillStyle=s.state==='good'?'#9fe39a':s.state==='burnt'?'#ff8a6a':'#d8d0b8';ctx.fillText(s.state==='good'?'ГОТОВ':s.state==='burnt'?'СГОРЕЛ':'жарится',620,by+12);
 });
}

// ---------- the day: dinner, swim, banya ----------
function c5SeatedAdd(add){
 const im=(n,d)=>imgs[n+'_'+d];
 add(258,()=>c3DrawSeated(im('abdu','front'),196,300,82,.75));
 add(259,()=>c3DrawSeated(c3JoniImages.front,250,318,124,.62));
 add(323,()=>c3DrawSeated(im('sergey','right'),156,322,78,.72));
 add(323,()=>{if(!c5bRusyaGone())c3DrawSeated(im('rusya','left'),292,322,78,.72);});
 // Nikita's empty seat with an untouched plate
 add(321,()=>{ctx.fillStyle='#f1efe6';ctx.beginPath();ctx.ellipse(250,300,12,6,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#8a4a22';ctx.fillRect(243,297,14,4);});
 add(999,()=>{drawName(196,214,'АБДУГУДБАЙ');drawName(252,190,'ДЖОНИ');drawName(150,240,'СЕРГЕЙ');if(!c5bRusyaGone())drawName(298,240,'РУСЯ');});
}
function c5AddOutdoor(add){
 if(!chapter5Active)return;
 // mangal with glowing coals and skewers
 add(C5_MANGAL.x,C5_MANGAL.y+30,()=>{const x=C5_MANGAL.x,y=C5_MANGAL.y;ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(x-46,y+24,96,8);ctx.fillStyle='#3a3c40';ctx.fillRect(x-44,y-10,88,26);ctx.fillStyle='#24262a';ctx.fillRect(x-40,y+16,6,18);ctx.fillRect(x+34,y+16,6,18);
  for(let i=0;i<8;i++){const k=.5+Math.sin(elapsed*5+i)*.4;ctx.fillStyle='rgba(255,'+(100+Math.floor(70*k))+',30,'+(.6+k*.3)+')';ctx.fillRect(x-38+i*10,y-6,8,6);}
  if(c5Step===0){ctx.strokeStyle='#bbb';ctx.lineWidth=2;for(let i=0;i<4;i++){ctx.beginPath();ctx.moveTo(x-50,y-14+i*5);ctx.lineTo(x+50,y-14+i*5);ctx.stroke();}}
  for(let i=0;i<3;i++){const t=(elapsed*.6+i*.33)%1;ctx.fillStyle='rgba(220,220,220,'+(.35*(1-t))+')';ctx.beginPath();ctx.arc(x+Math.sin(elapsed+i)*8,y-20-t*60,Math.max(1,8+t*14),0,Math.PI*2);ctx.fill();}});
 const p=actors.sergey;
 if(c3SwimFree)add(C5_RUSYA.x,C5_RUSYA.y+40,()=>drawSwimmingSprite(imgs['rusya_'+({up:'back',down:'front'}[C5_RUSYA.dir]||C5_RUSYA.dir)],C5_RUSYA.x,C5_RUSYA.y,'РУСЯ',78,3));
 else if(C5_RUSYA.visible)add(C5_RUSYA.x,C5_RUSYA.y+34,()=>drawActor('rusya',C5_RUSYA));
}
function c5Marker(o,t){if(c5Scene==='yard')c3Marker(o,t);}
function c5DayMarkers(){
 if(c5Step===0)c3Marker({x:C5_MANGAL.x,y:C5_MANGAL.y-10},'МАНГАЛ · E');
 if(c5Step===1)c3Marker({x:1425,y:2470},'УЖИН · E');
 if(c5Step===3&&!c3SwimFree)c3Marker({x:C3_LAGOON.x-C3_LAGOON.rx+40,y:C3_LAGOON.y-20},'ИСКУПАТЬСЯ · E');
 if(c5Step===3&&c3SwimFree&&c3SwimTime>=8)c3Marker({x:C3_LAGOON.x-C3_LAGOON.rx+40,y:C3_LAGOON.y-20},'ВЫЙТИ НА БЕРЕГ · E');
 if(c5Step===4)c3Marker({x:1800,y:2540},'БАНЯ · E');
}

// ---------- the evening at home and the night ----------
function c5GoHome(){
 c3Scene='dacha';c3SwimFree=false;c5Scene='home';c4PrepareFlat();c2Scene='apartment';
 const p=actors.sergey;p.x=190;p.y=440;p.dir='up';$('clock').textContent='23:10 · ДОМ';c5Cam={x:W/2,y:H/2};
 c5Step=5;c5Obj('Сядьте у окна и подумайте · E у окна в спальне');
}
function c5UpdateNight(dt){
 c5NightT+=dt;const p=actors.sergey;
 if(c5NightT>4&&c5NightT-dt<=4){c5Sfx('bang');c5Shake=.9;showToast('БАМ! Будто что-то тяжёлое ударило по металлу...',3);}
 if(c5NightT>6&&c5NightT-dt<=6){c5Sfx('creak');showToast('...и протяжный скрип старой железной двери.',3);sergeyBedPose='sitting';}
 if(c5NightT>8.2){sergeyBedPose=null;p.x=740;p.y=262;p.dir='down';c5Step=7;$('clock').textContent='03:12 · ДОМ';c5Obj('Звук шёл из подвала. Выйдите в подъезд · E у входной двери');}
}
function c5DrawWindowView(){
 ctx.fillStyle='rgba(0,0,0,.92)';ctx.fillRect(0,0,W,H);
 const fx=150,fy=50,fw=660,fh=420;ctx.fillStyle='#4a382d';ctx.fillRect(fx-16,fy-16,fw+32,fh+32);
 const sky=ctx.createLinearGradient(0,fy,0,fy+fh);sky.addColorStop(0,'#0b1424');sky.addColorStop(1,'#1d2b3a');ctx.fillStyle=sky;ctx.fillRect(fx,fy,fw,fh);
 ctx.fillStyle='#d8d6b8';ctx.beginPath();ctx.arc(fx+fw-120,fy+80,24,0,Math.PI*2);ctx.fill();
 // panel blocks across the yard with a few lit windows
 for(let b=0;b<4;b++){const bx=fx+20+b*165,bh=180+(b%2)*60;ctx.fillStyle='#0d141c';ctx.fillRect(bx,fy+fh-bh,140,bh);
  for(let r=0;r<Math.floor(bh/26);r++)for(let c=0;c<5;c++){const lit=((b*7+r*3+c)%9===0);ctx.fillStyle=lit?'#e8c46a':'#16212b';ctx.fillRect(bx+12+c*26,fy+fh-bh+12+r*26,14,14);}}
 ctx.fillStyle='#62472f';ctx.fillRect(fx+fw/2-8,fy,16,fh);
 // Sergey's back on the windowsill
 const im=imgs.sergey_back;if(im&&im.complete&&im.naturalWidth){const h=300,w=h*im.naturalWidth/im.naturalHeight;ctx.drawImage(im,0,0,im.naturalWidth,im.naturalHeight*.62,W/2-w/2-160,H-h*.62+20,w,h*.62);}
}

// ---------- the deep basement ----------
function c5DrawDeep(){
 const S=C5_DEEP;ctx.fillStyle='#0c0f10';ctx.fillRect(0,0,S.w,S.h);
 ctx.save();ctx.globalAlpha=.55;c2FillC2Pattern('basement_wall',0,0,S.w,190,'#3c4241');ctx.globalAlpha=.6;c2FillC2Pattern('basement_floor',0,190,S.w,480,'#2d3332');ctx.restore();
 ctx.fillStyle='rgba(20,24,25,.45)';ctx.fillRect(0,0,S.w,S.h);
 // bare dark-grey walls with patches where the paint used to be
 for(let i=0;i<40;i++){const x=(i*157)%S.w,y=30+(i*53)%130;ctx.fillStyle=i%3?'rgba(70,78,74,.5)':'rgba(110,120,96,.35)';ctx.fillRect(x,y,30+(i%4)*14,10+(i%3)*8);}
 // fallen paint flakes and dust on the floor
 for(let i=0;i<260;i++){const x=(i*97)%S.w,y=200+(i*61)%450;ctx.fillStyle=['rgba(140,150,120,.55)','rgba(170,170,150,.45)','rgba(90,100,90,.5)'][i%3];ctx.fillRect(x,y,3+(i%4),2+(i%3));}
 // cobwebs in the corners
 const web=(x,y,sx,sy)=>{ctx.strokeStyle='rgba(200,200,200,.28)';ctx.lineWidth=1;for(let k=0;k<6;k++){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+sx*(20+k*14),y+sy*(60-k*9));ctx.stroke();}for(let r=1;r<5;r++){ctx.beginPath();ctx.arc(x,y,r*14,sx>0?0:Math.PI/2,sx>0?Math.PI/2:Math.PI);ctx.stroke();}};
 web(0,190,1,1);web(1140,190,-1,1);web(C5_ROOM.x0,190,1,1);web(S.w,190,-1,1);
 // pipes along the corridor wall
 ctx.fillStyle='#3d4446';ctx.fillRect(0,150,1140,8);ctx.fillRect(0,166,1140,5);
 // the room wall with a doorway (and the door, which can fly off later)
 ctx.fillStyle='#262c2d';ctx.fillRect(1140,0,32,C5_ROOM.doorY0-30);ctx.fillRect(1140,C5_ROOM.doorY1-30,32,S.h);
 if(!c5DoorFly&&(c5Battle===null)&&!(c5Fig&&c5Fig.doorClosed)){}
 if(c5Fig&&c5Fig.doorClosed&&!c5DoorFly)c2DrawC2Sprite('basement_door',1132,C5_ROOM.doorY0-40,48,110);
 if(c5DoorFly){const d=c5DoorFly;ctx.save();ctx.translate(d.x,d.y);ctx.rotate(d.r);c2DrawC2Sprite('basement_door',-24,-55,48,110);ctx.restore();}
 // the room: a wooden table with Nikita lying on it, a bare bulb, crates in the corner
 ctx.save();ctx.filter='sepia(.55) saturate(.55) brightness(.85)';c2Atlas('lrk_livingroom_LRK',16,160,48,32,C5_TABLE.x,C5_TABLE.y,C5_TABLE.w,C5_TABLE.h);ctx.restore();
 const nk=imgs.nikita_front;if(c5Route==='good'&&!c5NikitaUp&&nk&&nk.complete&&nk.naturalWidth){ctx.save();ctx.translate(C5_TABLE.x+C5_TABLE.w/2,C5_TABLE.y+28);ctx.rotate(-Math.PI/2);const h=96,w=h*nk.naturalWidth/nk.naturalHeight;ctx.drawImage(nk,-w/2,-h/2,w,h);ctx.restore();}
 const sw=Math.sin(elapsed*1.3)*6;ctx.strokeStyle='#555';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(1400,190);ctx.lineTo(1400+sw,240);ctx.stroke();ctx.fillStyle='#e8dca0';ctx.beginPath();ctx.arc(1400+sw,246,6,0,Math.PI*2);ctx.fill();
 for(const [x,y] of [[1560,560],[1610,520],[1600,600]]){ctx.fillStyle='#6b4b2e';ctx.fillRect(x-24,y-18,48,36);ctx.strokeStyle='#4a3320';ctx.strokeRect(x-24,y-18,48,36);ctx.beginPath();ctx.moveTo(x-24,y-18);ctx.lineTo(x+24,y+18);ctx.stroke();}
 // characters
 const p=actors.sergey,items=[];
 if(!(c5Hide&&c5Hide.hidden))items.push({y:p.y+34,draw:()=>drawActor('sergey',p)});
 else items.push({y:C5_HIDE.y+40,draw:()=>{const im=imgs.sergey_left;if(im&&im.complete){const h=60,w=h*im.naturalWidth/im.naturalHeight;ctx.drawImage(im,0,0,im.naturalWidth,im.naturalHeight*.7,C5_HIDE.x-w/2,C5_HIDE.y+6,w,h*.7);}}});
 items.push(...c2ExtraLayers(34));
 if(c5Fig&&c5Fig.visible&&!c5Battle)items.push({y:c5Fig.y+34,draw:()=>c5DrawFigure()});
 if(false){for(const f of c5Battle.friends)items.push({y:f.a.y+(f.joni?58:34),draw:()=>f.joni?c3DrawJoni(f.a.x,f.a.y,1.15,f.a.dir,f.a.walkPhase,f.a.moving):drawActor(f.name,f.a)});
  for(const o of c5Battle.orbs){ctx.fillStyle='rgba(0,0,0,.8)';ctx.beginPath();ctx.arc(o.x,o.y,10,0,Math.PI*2);ctx.fill();ctx.strokeStyle='rgba(120,60,160,.7)';ctx.lineWidth=2;ctx.stroke();}}
 items.sort((a,b)=>a.y-b.y);for(const it of items)it.draw();
}
function c5DrawFigure(){
 const f=c5Fig;
 if(f.crumble!=null){c5DrawCrumble(f);return;}
 if(f.unmasked){c4DrawShadowFigure(f.x,f.y,4000);const nk=imgs.nikita_front;if(nk&&nk.complete){const h=78,w=h*nk.naturalWidth/nk.naturalHeight;ctx.drawImage(nk,0,0,nk.naturalWidth,nk.naturalHeight*.42,f.x-w/2,f.y-43,w,h*.42);}return;}
 ctx.save();if(c5Battle&&c5Battle.stun>0)ctx.translate(Math.sin(elapsed*60)*2,0);if(c5Battle&&c5Battle.lit)ctx.globalAlpha=.75+Math.sin(elapsed*30)*.2;c4DrawShadowFigure(f.x,f.y,4000);ctx.restore();
 if(f.kneel){ctx.fillStyle='#fff2cf';ctx.font='bold 11px Arial';ctx.textAlign='center';ctx.fillText('СОРВАТЬ КАПЮШОН · E',f.x,f.y-66);}
}
// Flashlight darkness (stairwell, basement, deep basement): an offscreen mask with a light cone.
let c5DarkCanvas=null;
function c5DrawDark(sx,sy,dir,ambient){
 if(!c5DarkCanvas){c5DarkCanvas=document.createElement('canvas');c5DarkCanvas.width=W;c5DarkCanvas.height=H;}
 const g=c5DarkCanvas.getContext('2d'),on=c5Light&&c5Light.battery>0&&!(c5Battle&&c5Battle.blackout>0);
 g.globalCompositeOperation='source-over';g.clearRect(0,0,W,H);g.fillStyle='rgba(0,0,0,'+ambient+')';g.fillRect(0,0,W,H);g.globalCompositeOperation='destination-out';
 let gr=g.createRadialGradient(sx,sy,8,sx,sy,on?75:55);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,W,H);
 if(on){const a={right:0,left:Math.PI,up:-Math.PI/2,down:Math.PI/2}[dir]||0,R=200+c5Light.battery*1.4;g.save();g.beginPath();g.moveTo(sx,sy);g.arc(sx,sy,R,a-.48,a+.48);g.closePath();g.clip();
  gr=g.createRadialGradient(sx,sy,18,sx,sy,R);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(.7,'rgba(0,0,0,.85)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,W,H);g.restore();}
 ctx.drawImage(c5DarkCanvas,0,0);
 if(c5Light){ctx.fillStyle='rgba(10,12,14,.8)';ctx.fillRect(W-200,74,182,40);ctx.fillStyle='#d8d6cf';ctx.font='bold 11px Arial';ctx.textAlign='left';ctx.fillText('ФОНАРИК · запасных: '+c5Light.spares,W-190,90);ctx.fillStyle='#2b2d30';ctx.fillRect(W-190,96,150,10);ctx.fillStyle=c5Light.battery>30?'#e8e0a8':'#e07a3a';ctx.fillRect(W-190,96,150*c5Light.battery/100,10);}
}

// Hiding, the figure's visits, the call, the door, the battle. Returns true when it owns the controls.
function c5UpdateDeep(dt){
 const p=actors.sergey;
 if(c5Step===12||c5Step===125)return true;
 // the door flying off its hinges keeps falling even after the fight starts
 if(c5DoorFly&&c5DoorFly.y<560){const d=c5DoorFly;d.t+=dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy+=500*dt;d.r+=dt*6;if(d.y>=560){d.y=560;d.vx=0;d.vy=0;d.r=Math.PI/2;}}else if(c5DoorFly)c5DoorFly.t+=dt;
 if(c5Step===9&&p.x>C5_ROOM.x0+30){c5Step=10;clearKeys();c5Say('foundNikita',()=>{c5Hide={t:6,hidden:false};c5Footsteps=0;showToast('Шаги! Кто-то идёт сюда — спрячьтесь за ящиками в углу! (E)',3.5);c5Obj('Спрячьтесь за ящиками в углу комнаты · E');});return true;}
 if(c5Hide&&!c5Hide.hidden&&c5Step===10){c5Hide.t-=dt;c5Footsteps+=dt;if(c5Footsteps>.55){c5Footsteps=0;c5Sfx('step');}
  if(c5Hide.t<=0){c5Hide=null;showToast('Сергея заметили...',2.5);c3Transition(()=>{p.x=C5_ROOM.x0+60;p.y=440;c5Hide={t:6,hidden:false};showToast('Шаги снова приближаются! Прячьтесь!',3);},'',true);}
  return false;}
 if(c5Step===11){ // the figure walks in, looks at Nikita, walks out
  const f=c5Fig;f.t+=dt;
  if(f.phase===0&&npcStepTo(f,1380,410,dt,70)){f.phase=1;f.t=0;}
  else if(f.phase===1&&f.t>2.6)f.phase=2;
  else if(f.phase===2&&npcStepTo(f,1060,430,dt,80)){f.visible=false;c5Step=12;c5Obj('Тень ушла. Позвоните друзьям · E');showToast('Оно ушло... Надо звать на помощь.',2.5);}
  return true;}
 if(c5Step===13&&!c5Battle){const f=c5Fig;f.t+=dt;
  if(f.phase===0&&f.t>3){f.visible=true;f.x=1060;f.y=430;f.phase=1;c5Sfx('step');}
  if(f.phase===1&&npcStepTo(f,1210,430,dt,90)){f.phase=2;f.doorClosed=true;c5Sfx('creak');}
  if(f.phase===2&&npcStepTo(f,C5_HIDE.x-90,C5_HIDE.y-30,dt,70)){f.phase=3;c5Say('figureTalk',()=>{c5DoorFly={x:1156,y:C5_ROOM.doorY0+15,vx:520,vy:-80,r:0,t:0};c5Sfx('bang');c5Shake=1;});}
  if(c5DoorFly&&c5DoorFly.t>1.2&&!c5Battle)c5StartBattle();
  return true;}
 if(c5Battle)return c5UpdateBattle(dt);
 return false;
}
// The boss fight lives in src/chapter5-battle.js.
// ---------- interaction ----------
function c5Interact(){
 if(c5Route==='bad'){c5bInteract();return;}if(c5Route==='final'){c6Interact();return;}
 if(c5Ended||c3FadePhase)return;
 const p=actors.sergey,d=o=>Math.hypot(p.x-o.x,p.y-o.y);
 if(c5Grill){return;}
 if(c5WindowView)return;
 if(c5Scene==='yard'){
  if(c5Step===0&&d(C5_MANGAL)<110){c5StartGrill();return;}
  if(c5Step===1&&d({x:1425,y:2505})<150){c3Transition(()=>{c5Scene='interior';c3Scene='interior';c3TeaSitting=true;p.x=224;p.y=370;actors.abdu.visible=false;C3_JONI.visible=false;C5_RUSYA.visible=false;c3Camera={x:W/2,y:H/2};
   c5Say('dinner',()=>c3Transition(()=>{c3TeaSitting=false;c5Scene='yard';c3Scene='dacha';p.x=1430;p.y=2600;actors.abdu.visible=true;actors.abdu.x=1330;actors.abdu.y=2600;C3_JONI.visible=true;C3_JONI.x=1560;C3_JONI.y=2590;C5_RUSYA.visible=true;C5_RUSYA.x=1500;C5_RUSYA.y=2680;c3Camera={x:1430,y:2600};
    c5Step=3;$('clock').textContent='18:30 · ДАЧА';c5Obj('Идите купаться на заводь');},'После ужина'));},'Ужин');return;}
  if(c5Step===3){const L=C3_LAGOON,edge=((p.x-L.x)/L.rx)**2+((p.y+30-L.y)/L.ry)**2;
   if(!c3SwimFree&&edge<1.5){c3Transition(()=>{c3SwimFree=true;c3SwimTime=0;p.x=3080;p.y=1610;actors.abdu.x=3190;actors.abdu.y=1570;C3_JONI.x=3250;C3_JONI.y=1690;C5_RUSYA.x=3150;C5_RUSYA.y=1700;c3Camera={x:3150,y:1650};c5Obj('Плавайте! Когда надоест — к берегу (E)');},'Купание');return;}
   if(c3SwimFree){if(c3SwimTime<8){showToast('Ещё немного поплавайте!',1.4);return;}if(edge<.4){showToast('Подплывите ближе к берегу.',1.6);return;}
    c5Say('swimDone',()=>c3Transition(()=>{c3SwimFree=false;p.x=1800;p.y=2600;actors.abdu.x=1700;actors.abdu.y=2620;C3_JONI.x=1650;C3_JONI.y=2560;C5_RUSYA.x=1760;C5_RUSYA.y=2680;c3Camera={x:1800,y:2600};c5Step=4;c5Obj('Попарьтесь в бане · E у бани');},'Баня'));return;}}
  if(c5Step===4&&d({x:1800,y:2560})<120){c3xEnterBanya();return;}
  return;
 }
 if(c5Scene==='home'){
  if(c5Step===5&&d(c2Window)<190){c5WindowView=true;c5Say('window',()=>{c5WindowView=false;c5Step=55;c5Obj('Ложитесь спать · E у кровати');});return;}
  if(c5Step===55&&d(c2Bed)<130){sergeyBedPose='lying';c5Step=6;c5NightT=0;$('clock').textContent='02:58 · НОЧЬ';return;}
  if(c5Step===7&&d(c2ApartmentDoor)<130){c3Transition(()=>{c5Scene='stairwell';c2Scene='stairwell';p.x=170;p.y=320;p.dir='right';c5Cam={x:W/2,y:H/2};c5Step=8;c5Obj('В подъезде нет света. Откройте полку и возьмите фонарик · E');},'Подъезд');return;}
 }
 if(c5Scene==='stairwell'){
  if(!c5Light&&d({x:300,y:300})<110){c5Light={battery:100,spares:2};playSfx('pickup');showToast('На полке фонарик и батарейки. Сергей берёт их.',3);c5Obj('Спуститесь в подвал · E у двери подвала');return;}
  if(!c5Light&&d(c2BasementDoor)<120){showToast('Слишком темно. Сначала фонарик с полки.',2);return;}
  if(c5Light&&d(c2BasementDoor)<120){c5PlayDoor();c3Transition(()=>{c5Scene='basement';c2Scene='basement';p.x=155;p.y=360;p.dir='right';c5Cam={x:W/2,y:360};c5Obj('Подвал. Железная дверь в конце открыта...');},'Подвал');return;}
 }
 if(c5Scene==='basement'){
  if(d(C2Q_SWITCH)<90){playSfx('click');showToast('Щёлк... Свет не включается.',2);return;}
  if(d(c2MetalDoor)<85){c5PlayDoor();c3Transition(()=>{c5Scene='deep';p.x=90;p.y=420;p.dir='right';c5Cam={x:W/2,y:H/2};c5Step=9;c5Obj('Идите вглубь заброшенного подвала');},'За железной дверью');return;}
  if(d(c2Skeleton)<120){c5Say('skeleton');return;}
 }
 if(c5Scene==='deep'){
  if(c5Step===10&&c5Hide&&!c5Hide.hidden&&d(C5_HIDE)<90){c5Hide.hidden=true;clearKeys();c5Step=11;c5Fig={x:1060,y:430,dir:'right',visible:true,moving:false,walkPhase:0,phase:0,t:0};c5Obj('Сидите тихо...');return;}
  if(c5Step===12){c5Step=125;c5Say('call',()=>{c5Step=13;c5Fig.visible=false;c5Fig.phase=0;c5Fig.t=0;c5Obj('Ждите друзей...');});return;}
  if(c5Battle&&c5Fig&&c5Fig.kneel&&d(c5Fig)<110){c5Fig.unmasked=true;c5Battle.orbs=[];c5Say('unmask',()=>{c5Fig.crumble=0;c5Obj('');});return;}
 }
}
function c5Finish(){
 c5Ended=true;$('ending-card').style.display='flex';$('ending-card').querySelector('.eyebrow').textContent='ГЛАВА 5 · ХОРОШАЯ КОНЦОВКА';$('ending-card').querySelector('h2').textContent='Хорошая концовка';
 markEnding('good');
 // Closing text of the good ending.
 $('ending-card').querySelector('p').innerHTML='Под маской Никиты оказался его родной отец. Он рассказал, почему ушёл, и Никита его понял.'+storySummaryHTML()+'<div class="story-summary">Концовки: '+((endingsDone().good?1:0)+(endingsDone().bad?1:0))+'/2<br>Ваш личный код для выбора глав: <b>'+personalCode()+'</b><br><small>Работает только на этом устройстве. Введите его в меню → «Главы».</small></div>';
 c5ShowEndButtons();
}

// ---------- drawing ----------
function c5Draw(){
 ctx.imageSmoothingEnabled=false;
 if(c5Ended){ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);return;}
 if(c5Route==='bad'){c5bDraw();return;}if(c5Route==='final'){c6Draw();return;}
 if(c5Scene==='yard'||c5Scene==='interior'){c3Draw();if(c5Scene==='yard'&&c3Scene==='dacha'){ctx.save();ctx.translate(Math.round(W/2-c3Camera.x),Math.round(H/2-c3Camera.y));c5DayMarkers();ctx.restore();}if(c5Grill)c5DrawGrill();c5Hint();return;}
 const sx=c5Shake>0?(Math.random()-.5)*14*c5Shake:0,sy=c5Shake>0?(Math.random()-.5)*10*c5Shake:0;
 ctx.fillStyle='#111';ctx.fillRect(0,0,W,H);ctx.save();ctx.translate(Math.round(W/2-c5Cam.x+sx),Math.round(H/2-c5Cam.y+sy));
 if(c5Scene==='home'){c2Scene='apartment';c2DrawApartment();}
 else if(c5Scene==='stairwell'){c2Scene='stairwell';c2DrawStairwell();ctx.fillStyle='#5a4130';ctx.fillRect(270,220,64,46);ctx.fillStyle='#7a5a40';ctx.fillRect(274,224,56,38);ctx.fillStyle='#c9a46a';ctx.fillRect(318,240,4,6);if(!c5Light){ctx.fillStyle='#fff2cf';ctx.font='bold 10px Arial';ctx.textAlign='center';ctx.fillText('ПОЛКА · E',302,212);}}
 else if(c5Scene==='basement'){c2Scene='basement';c2DrawBasement();ctx.fillStyle='#050607';ctx.fillRect(c2MetalDoor.x-46,c2MetalDoor.y-86,92,176);ctx.save();ctx.transform(.35,0,-.1,1,c2MetalDoor.x+30,0);c2DrawC2Sprite('basement_door',0,c2MetalDoor.y-96,112,192);ctx.restore();}
 else if(c5Scene==='deep')c5DrawDeep();
 ctx.restore();
 const p=actors.sergey;
 if(c5Scene==='home'&&c5Step===6){ctx.fillStyle='rgba(8,14,30,.55)';ctx.fillRect(0,0,W,H);}
 if(c5Scene==='home'&&c5Step>=5&&c5Step!==6){ctx.fillStyle='rgba(10,16,32,.35)';ctx.fillRect(0,0,W,H);}
 if(c5Scene==='stairwell'||c5Scene==='basement'||c5Scene==='deep'){const ps=c5Hide&&c5Hide.hidden?{x:C5_HIDE.x,y:C5_HIDE.y}:p;c5DrawDark(ps.x-c5Cam.x+W/2,ps.y-c5Cam.y+H/2+6,p.dir,c5BattleAmbient());}
 if(c5Battle)c5DrawBattleOverlay();
 if(c5Fig&&c5Fig.unmasked){ctx.save();ctx.translate(Math.round(W/2-c5Cam.x),Math.round(H/2-c5Cam.y));c5DrawFigure();if(c5NikitaUp)drawActor('nikita',C5_NIKITA_UP);ctx.restore();}
 if(c5Hide&&!c5Hide.hidden&&c5Step===10){ctx.fillStyle='#ffd7a8';ctx.font='bold 18px Arial';ctx.textAlign='center';ctx.fillText('СПРЯЧЬТЕСЬ! '+Math.ceil(c5Hide.t)+' с',W/2,60);}
 if(c5WindowView)c5DrawWindowView();
 if(c3FadePhase){const a=c3FadeAlpha();ctx.fillStyle='rgba(0,0,0,'+a+')';ctx.fillRect(0,0,W,H);if(c3FadeCaption){ctx.globalAlpha=a;ctx.fillStyle='#edf0e9';ctx.font='bold 22px Arial';ctx.textAlign='center';ctx.fillText(c3FadeCaption,W/2,H/2);ctx.globalAlpha=1;}}
 c5Hint();
}
function c5Hint(){
 let h='WASD — движение · E — действие';
 if(c5Grill)h='1–4 — перевернуть / снять шампур';
 else if(c5Battle)h='Повернитесь к тени, чтобы светить на неё · ПРОБЕЛ — вспышка · следите за красной линией рывка и фиолетовыми кругами';
 else if(c5Step===10&&c5Hide&&!c5Hide.hidden)h='Ящики в правом нижнем углу комнаты · E — спрятаться';
 else if(c5Step===12)h='E — позвонить друзьям';
 $('hint').textContent=h;
}
function c5MusicKey(){if(c5Route==='bad')return c5bMusicKey();if(c5Route==='final')return 'music_village';if(c5Scene==='yard'||c5Scene==='interior')return 'music_village';if(c5Scene==='home')return 'ch2_apartment';
 if(c5Battle)return MUSIC_ASSETS.ch5_boss?'ch5_boss':'ch2_basement';
 if(c5Scene==='deep'||c5Scene==='basement')return c5SoundOk.basement?'ch5_basement':(c5Scene==='deep'?'ch4_dream':'ch2_basement');
 return 'ch2_basement';}

// Good ending reveal: Nikita's face (the mask) breaks into falling pieces and his real father is underneath.
function c5DrawCrumble(f){
 const t=f.father?9:f.crumble;
 ctx.save();ctx.globalAlpha=Math.min(1,t/1.2);c5bDrawFather(f.x,f.y,'down',{name:t>=1.8?'ОТЕЦ НИКИТЫ':''});ctx.restore();
 if(t>=1.8)return;
 ctx.save();ctx.globalAlpha=Math.max(0,1-t/1.1);c4DrawShadowFigure(f.x,f.y,4000);ctx.restore();
 const nk=imgs.nikita_front;if(!nk||!nk.complete||!nk.naturalWidth)return;
 const h=78,w=h*nk.naturalWidth/nk.naturalHeight,sh=nk.naturalHeight*.42,cols=8,rows=6;
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const seed=((r*7+c*13)%11)/11,fall=Math.max(0,t-.15-seed*.6),dx=(c-cols/2)*fall*14*(.5+seed),dy=fall*fall*170;
  ctx.globalAlpha=Math.max(0,1-fall*1.4);ctx.drawImage(nk,c*nk.naturalWidth/cols,r*sh/rows,nk.naturalWidth/cols,sh/rows,f.x-w/2+c*w/cols+dx,f.y-43+r*h*.42/rows+dy,w/cols+.6,h*.42/rows+.6);}
 ctx.globalAlpha=1;
}
