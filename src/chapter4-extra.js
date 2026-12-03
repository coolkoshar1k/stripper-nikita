// Chapter 4 extensions: the changing room (locker 4 + key), four more easter eggs, the lane-4 race against Rusya
// and the dream with a flashlight, batteries, forks in the fog and glimpses of the hooded figure.
// Part of the game runtime; files share top-level variables and must load in the order listed in index.html.
'use strict';
C4_SIZE.locker={w:W,h:H};
// Extra easter eggs (10 in total). scene: where it lies; locker: handed over when locker 4 is opened.
C4_EGGS.push(
 {id:'sunglasses',x:1462,y:720,name:'Очки Джони',text:'Чёрные очки Джони лежат у лесенки. Без них он как будто не он.'},
 {id:'manga',scene:'locker',x:430,y:318,name:'Том манги',text:'На скамейке забытый том «Ван-Писа». Похоже, тот самый, со двора.'},
 {id:'shorts',scene:'locker',x:840,y:470,name:'Синие шорты',text:'Синие шорты в душевой. Почти такие же Никита оставил у озера.'},
 {id:'shirt',scene:'locker',locker:true,x:391,y:150,name:'Гавайская рубашка',text:'В шкафчике №4 висит гавайская рубашка. Скелет из подвала передаёт привет.'}
);
const C4X_DOOR={x:50,y:700};             // pool hall → changing room
const C4X_KEY={x:90,y:540};              // key to locker 4, under the stands
const C4X_LOCKER4={x:391,y:250};
const C4X_EXIT={x:75,y:560};
let c4x={};
function c4xReset(){c4x={key:false,changed:false,lockerOpen:false,diveT:0,race:false,rusyaX:0,battery:100,batteriesTaken:new Set(),glimpses:new Set(),glimpse:null,loopT:0};}
c4xReset();
function c4xEggScene(e){return e.scene||'pool';}

// ---------- interaction (called first from c4Interact) ----------
function c4xInteract(){
 const p=actors.sergey,d=o=>Math.hypot(p.x-o.x,p.y-o.y);
 if(c4Scene==='pool'&&c4Step===4){
  if(!c4x.key&&d(C4X_KEY)<75){c4x.key=true;playSfx('pickup');showToast('Под трибуной лежит ключ с биркой «4».',2.6);return true;}
  if(!c4Swimming&&d(C4X_DOOR)<90){c4Transition(()=>{c4Place('locker',110,500,'right');},'',true);return true;}
  if(!c4Swimming&&!c4SwimDone&&d(C4_LANE4_START)<110&&!c4x.changed){showToast('Руся: Сначала переоденься! Раздевалка слева, твой шкафчик — четвёртый.',3.2);return true;}
 }
 if(c4Scene==='locker'){
  const egg=C4_EGGS.find(e=>c4xEggScene(e)==='locker'&&!e.locker&&!c4EggsFound.has(e.id)&&d(e)<85);
  if(egg){c4EggsFound.add(egg.id);playSfx('pickup');showToast(egg.text+' ('+c4EggsFound.size+'/'+C4_EGGS.length+')',4);c4CheckPoolDone();return true;}
  if(d(C4X_LOCKER4)<80){
   if(c4x.lockerOpen){showToast('Шкафчик №4 пуст.',1.6);return true;}
   if(!c4x.key){showToast('Шкафчик №4 заперт. Ключ, наверное, где-то в зале.',2.6);return true;}
   c4x.lockerOpen=true;c4x.changed=true;const shirt=C4_EGGS.find(e=>e.id==='shirt');c4EggsFound.add('shirt');playSfx('diamond');
   showToast('Сергей переоделся. '+shirt.text+' ('+c4EggsFound.size+'/'+C4_EGGS.length+')',4.5);c4CheckPoolDone();return true;
  }
  if(p.y<260&&p.x>110&&p.x<760&&Math.abs(p.x-C4X_LOCKER4.x)>45){showToast('Чужой шкафчик. Не стоит.',1.4);return true;}
  if(d(C4X_EXIT)<90){c4Transition(()=>{c4Place('pool',90,700,'right');C4_RUSYA.x=150;C4_RUSYA.y=760;},'',true);return true;}
 }
 return false;
}
function c4xLockerBlocked(x,y){if(x<40||x>920||y<240||y>(x<150?590:564))return true;/* the feet stay off the front wall except at the exit */return [[200,322,420,26],[200,412,420,26]].some(r=>x>r[0]&&x<r[0]+r[2]&&y>r[1]&&y<r[1]+r[3]);}

// ---------- the race on lane 4 ----------
const C4X_LANE5_Y=C4_POOL.y+4.5*C4_LANE_H-22;
function c4xStartRace(){c4x.race=true;c4x.rusyaX=C4_POOL.x+30;C4_RUSYA.visible=false;showToast('Руся: На старт, внимание... марш! Кто первый до той стенки!',2.6);}
// Freezes the swimmer while diving for an egg. Returns true to block movement this frame.
function c4xFreeze(dt){if(c4x.diveT>0){c4x.diveT-=dt;return true;}return false;}
function c4xUpdate(dt){
 if(!c4Swimming||!c4x.race)return;
 const p=actors.sergey,gap=p.x-c4x.rusyaX,end=C4_POOL.x+C4_POOL.w-14;
 c4x.rusyaX+=dt*(gap>160?100:gap<-180?80:88); // Sergey: 115 px/s; two dives (0.8 s each) still leave room to win
 if(c4x.rusyaX>=end&&p.x<end){
  c4Swimming=false;c4x.race=false;c4x.diveT=0;p.x=C4_LANE4_START.x;p.y=C4_LANE4_START.y;p.dir='right';
  C4_RUSYA.visible=true;C4_RUSYA.x=C4_LANE4_START.x-10;C4_RUSYA.y=C4_LANE4_START.y+60;playSfx('click');
  showToast('Руся приплыл первым! Ещё раз? Подойдите к старту (E). Ныряйте за вещами с умом — это отнимает время.',4);
 }
}
function c4xFinishRace(){c4x.race=false;C4_RUSYA.visible=true;C4_RUSYA.x=C4_POOL.x+C4_POOL.w+34;C4_RUSYA.y=C4X_LANE5_Y+40;showToast('Сергей обогнал Русю! Руся: Ну ты ракета!',3);}
function c4xDrawPool(){
 // door to the changing room on the left wall
 ctx.fillStyle='#5d6f78';ctx.fillRect(0,640,22,120);ctx.fillStyle='#8fa5b0';ctx.fillRect(4,646,14,108);ctx.fillStyle='#d8c47a';ctx.fillRect(14,700,3,8);
 ctx.save();ctx.translate(30,630);ctx.fillStyle='rgba(12,20,24,.8)';ctx.fillRect(-4,-14,96,18);ctx.fillStyle='#fff2cf';ctx.font='bold 10px Arial';ctx.textAlign='left';ctx.fillText('РАЗДЕВАЛКА',2,-1);ctx.restore();
 if(!c4x.key&&c4Step===4){const t=elapsed*3;ctx.fillStyle='rgba(255,240,170,'+(.2+Math.sin(t)*.1)+')';ctx.beginPath();ctx.arc(C4X_KEY.x,C4X_KEY.y,12,0,Math.PI*2);ctx.fill();ctx.fillStyle='#d9b54a';ctx.beginPath();ctx.arc(C4X_KEY.x-5,C4X_KEY.y,4,0,Math.PI*2);ctx.fill();ctx.fillRect(C4X_KEY.x-2,C4X_KEY.y-1,10,3);ctx.fillRect(C4X_KEY.x+5,C4X_KEY.y+1,2,3);}
 if(c4Swimming&&c4x.race)drawSwimmingSprite(imgs.rusya_right,c4x.rusyaX,C4X_LANE5_Y,'РУСЯ',78,4);
}

// ---------- changing room ----------
function c4xDrawLocker(){
 ctx.fillStyle='#1d2629';ctx.fillRect(0,0,W,H);
 // walls and floor tiles
 const wg=ctx.createLinearGradient(0,0,0,240);wg.addColorStop(0,'#a9b6ba');wg.addColorStop(1,'#c3cdcf');ctx.fillStyle=wg;ctx.fillRect(30,20,900,220);
 ctx.fillStyle='rgba(90,105,112,.25)';for(let y=20;y<240;y+=14)ctx.fillRect(30,y,900,1);
 for(let y=240;y<590;y+=28)for(let x=30;x<930;x+=28){ctx.fillStyle=((x+y)/28)%2?'#b9c3c4':'#adb8ba';ctx.fillRect(x,y,27,27);}
 c4Mosaic(30,226,900,14);
 // lockers 1..8 along the back wall; №4 is Sergey's
 for(let i=0;i<8;i++){const x=110+i*82,y=60,open=i===3&&c4x.lockerOpen;
  ctx.fillStyle='#4f6a7c';ctx.fillRect(x,y,70,170);ctx.fillStyle=open?'#1f2a31':'#6f8fa6';ctx.fillRect(x+4,y+4,62,162);
  if(open){ctx.fillStyle='#8a8f93';ctx.fillRect(x+12,y+20,46,3);}
  else{for(let k=0;k<4;k++){ctx.fillStyle='#4f6a7c';ctx.fillRect(x+20,y+18+k*6,30,2);}ctx.fillStyle='#d6dde2';ctx.fillRect(x+52,y+86,6,14);}
  ctx.fillStyle='#e9eef0';ctx.fillRect(x+26,y+130,18,14);ctx.fillStyle='#22313a';ctx.font='bold 11px Arial';ctx.textAlign='center';ctx.fillText(String(i+1),x+35,y+141);
  if(i===3&&!open&&c4x.key){ctx.strokeStyle='rgba(255,230,140,'+(.5+Math.sin(elapsed*5)*.3)+')';ctx.lineWidth=3;ctx.strokeRect(x-2,y-2,74,174);}}
 // benches
 for(const by of [330,420]){ctx.fillStyle='#b98450';ctx.fillRect(200,by-8,420,18);ctx.fillStyle='#8a5c33';ctx.fillRect(200,by+10,420,6);ctx.fillRect(214,by+16,8,14);ctx.fillRect(598,by+16,8,14);}
 // showers on the right
 ctx.fillStyle='#7fb3cf';ctx.fillRect(720,250,210,340);for(let y=250;y<590;y+=20)for(let x=720;x<930;x+=20){ctx.fillStyle=((x+y)/20)%2?'#86bad6':'#78acc8';ctx.fillRect(x,y,19,19);}
 for(let i=0;i<3;i++){const sx=760+i*60;ctx.fillStyle='#c7ced3';ctx.fillRect(sx-2,232,4,24);ctx.fillRect(sx-8,252,16,5);for(let k=0;k<5;k++){const dy=(elapsed*160+k*30+i*17)%110;ctx.fillStyle='rgba(220,245,255,.7)';ctx.fillRect(sx-6+k*3,258+dy,1,6);}}
 ctx.fillStyle='#3d5664';ctx.beginPath();ctx.arc(820,540,8,0,Math.PI*2);ctx.fill();
 // exit door
 ctx.fillStyle='#5d6f78';ctx.fillRect(40,580,100,14);ctx.fillStyle='rgba(12,20,24,.8)';ctx.fillRect(40,560,100,18);ctx.fillStyle='#fff2cf';ctx.font='bold 10px Arial';ctx.textAlign='center';ctx.fillText('В ЗАЛ · E',90,573);
 // eggs, Sergey
 for(const e of C4_EGGS)if(c4xEggScene(e)==='locker'&&!e.locker&&!c4EggsFound.has(e.id))c4xDrawExtraEgg(e);
 drawActor('sergey',actors.sergey);
 const p=actors.sergey;
 if(Math.hypot(p.x-C4X_LOCKER4.x,p.y-C4X_LOCKER4.y)<80&&!c4x.lockerOpen)c4Label(C4X_LOCKER4.x,250,c4x.key?'ОТКРЫТЬ ШКАФЧИК · E':'ШКАФЧИК №4 ЗАПЕРТ');
}
function c4xDrawExtraEgg(e){
 ctx.save();ctx.translate(e.x,e.y);
 ctx.fillStyle='rgba(255,240,170,'+(.15+Math.sin(elapsed*3+e.x)*.07)+')';ctx.beginPath();ctx.arc(0,0,16,0,Math.PI*2);ctx.fill();
 if(e.id==='sunglasses'){ctx.fillStyle='#111';ctx.fillRect(-14,-4,12,7);ctx.fillRect(2,-4,12,7);ctx.fillRect(-2,-3,4,2);}
 else if(e.id==='manga'){ctx.fillStyle='#d63b3b';ctx.fillRect(-8,-10,16,20);ctx.fillStyle='#f4f1e6';ctx.fillRect(-8,-10,3,20);}
 else if(e.id==='shorts'){if(typeof drawBlueShorts==='function'){ctx.translate(-e.x,-e.y);drawBlueShorts(e.x,e.y);}}
 ctx.restore();
}

// ---------- the dream: flashlight, batteries, forks, glimpses ----------
// Two forks: a broken fence splits the road into an upper and a lower lane. The wrong lane loops back into the fog.
const C4X_FORKS=[{x0:1250,x1:1750,right:'lower'},{x0:2650,x1:3150,right:'upper'}];
const C4X_BATTERIES=[{x:700,y:560},{x:1100,y:450},{x:1520,y:450},{x:2050,y:450},{x:2920,y:580},{x:3350,y:470}];
const C4X_GLIMPSE_AT=[900,2000,2550];
function c4xForkAt(x){return C4X_FORKS.find(f=>x>f.x0&&x<f.x1);}
function c4xDreamBlocked(x,y){if(y<400||y>610)return true;const f=c4xForkAt(x);return !!(f&&y>503&&y<517);}
function c4xBakeDream(g){
 // fences between the lanes and the signs at each fork (baked once into the street cache)
 g.filter='grayscale(1) brightness(.45)';
 for(const f of C4X_FORKS){const im=worldImgs.fence_h;if(im&&im.complete&&im.naturalWidth)for(let x=f.x0;x<f.x1;x+=160)g.drawImage(im,x,498,Math.min(160,f.x1-x),26);}
 g.filter='none';
 for(const f of C4X_FORKS){
  const sign=(y,text)=>{g.fillStyle='#3a3836';g.fillRect(f.x0-74,y,6,40);g.fillStyle='#5b5752';g.fillRect(f.x0-118,y-22,96,24);g.fillStyle='#c9c5bb';g.font='bold 11px Arial';g.textAlign='center';g.fillText(text,f.x0-70,y-6);};
  sign(f.right==='upper'?380:430,f.right==='upper'?'ДОМОЙ →':'ТУПИК');
  sign(f.right==='upper'?460:520,f.right==='upper'?'ТУПИК':'ДОМОЙ →');
 }
}
function c4xUpdateDream(dt){
 const p=actors.sergey,feet=p.y+30;
 if(c4DreamPhase<2){
  c4x.battery=Math.max(0,c4x.battery-dt*3);
  C4X_BATTERIES.forEach((b,i)=>{if(!c4x.batteriesTaken.has(i)&&Math.hypot(p.x-b.x,feet-b.y)<42){c4x.batteriesTaken.add(i);c4x.battery=Math.min(100,c4x.battery+40);playSfx('pickup');showToast('Батарейка! Фонарик светит ярче.',1.8);}});
  // glimpses of the figure ahead, in the flashlight beam
  for(const gx of C4X_GLIMPSE_AT)if(!c4x.glimpses.has(gx)&&p.x>gx){c4x.glimpses.add(gx);c4x.glimpse={x:p.x+(p.dir==='left'?-260:260),y:p.y,t:.7};playSfx('click');}
  if(c4x.glimpse){c4x.glimpse.t-=dt;if(c4x.glimpse.t<=0)c4x.glimpse=null;}
  // the wrong lane ends in thick fog and leads back to the start of the fork
  const f=C4X_FORKS.find(f=>p.x>f.x1-50&&p.x<f.x1+5);
  if(f&&!c4FadePhase){const lane=feet<510?'upper':'lower';if(lane!==f.right){c4Flash=.5;c4x.glimpse={x:p.x+120,y:p.y,t:.5};c4Transition(()=>{p.x=f.x0-140;p.y=470;},'',true);showToast('Туман сгущается... Сергей снова у развилки.',2.5);}}
 }
}
let c4xDarkCanvas=null;
function c4xDrawDarkness(){
 if(!c4xDarkCanvas){c4xDarkCanvas=document.createElement('canvas');c4xDarkCanvas.width=W;c4xDarkCanvas.height=H;}
 const g=c4xDarkCanvas.getContext('2d'),p=actors.sergey,sx=p.x-c4Camera.x+W/2,sy=p.y-c4Camera.y+H/2+6;
 const on=c4x.battery>0,flick=on&&c4x.battery<15&&Math.sin(elapsed*31)>.6;
 g.globalCompositeOperation='source-over';g.clearRect(0,0,W,H);g.fillStyle='rgba(0,0,0,.93)';g.fillRect(0,0,W,H);
 g.globalCompositeOperation='destination-out';
 let gr=g.createRadialGradient(sx,sy,10,sx,sy,on?80:50);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,W,H);
 if(on&&!flick){const a={right:0,left:Math.PI,up:-Math.PI/2,down:Math.PI/2}[p.dir]||0,R=160+c4x.battery*1.6;
  g.save();g.beginPath();g.moveTo(sx,sy);g.arc(sx,sy,R,a-.5,a+.5);g.closePath();g.clip();
  gr=g.createRadialGradient(sx,sy,20,sx,sy,R);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(.75,'rgba(0,0,0,.85)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,W,H);g.restore();}
 ctx.drawImage(c4xDarkCanvas,0,0);
 // faint twinkles so batteries can be spotted in the dark
 C4X_BATTERIES.forEach((b,i)=>{if(c4x.batteriesTaken.has(i))return;const bx=b.x-c4Camera.x+W/2,by=b.y-c4Camera.y+H/2;if(bx<-20||bx>W+20)return;if(Math.sin(elapsed*2.4+i*1.7)>.7){ctx.fillStyle='rgba(255,245,200,.8)';ctx.fillRect(bx-1,by-6,2,12);ctx.fillRect(bx-6,by-1,12,2);}});
 // battery HUD
 ctx.fillStyle='rgba(10,12,14,.8)';ctx.fillRect(W-200,74,182,40);ctx.fillStyle='#d8d6cf';ctx.font='bold 11px Arial';ctx.textAlign='left';ctx.fillText('ФОНАРИК',W-190,90);
 ctx.fillStyle='#2b2d30';ctx.fillRect(W-190,96,150,10);ctx.fillStyle=c4x.battery>30?'#e8e0a8':c4x.battery>0?'#e07a3a':'#555';ctx.fillRect(W-190,96,150*c4x.battery/100,10);ctx.fillStyle='#2b2d30';ctx.fillRect(W-38,98,4,6);
}
function c4xDrawDreamWorld(){
 // batteries lying on the road (visible only in the light) and the figure's glimpses
 C4X_BATTERIES.forEach((b,i)=>{if(c4x.batteriesTaken.has(i))return;ctx.fillStyle='#2d3a2a';ctx.fillRect(b.x-8,b.y-4,16,8);ctx.fillStyle='#c8b24a';ctx.fillRect(b.x+6,b.y-2,3,4);ctx.fillStyle='#9fb06a';ctx.fillRect(b.x-8,b.y-4,6,8);});
 if(c4x.glimpse){ctx.save();ctx.globalAlpha=Math.min(1,c4x.glimpse.t*2);c4DrawShadowFigure(c4x.glimpse.x,c4x.glimpse.y,4000);ctx.restore();}
}
