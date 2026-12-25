// Chapter 3 (fields, lagoon, dacha, night with Nikita, orchard, bus).
// Part of the game runtime; files share top-level variables and must load in the order listed in index.html.
'use strict';
// ================= CHAPTER 3: THE FIELDS =================
// A self-contained chapter module inside the existing runtime. Chapter 1/2 systems stay intact.
// All terrain, water, trees, shrubs, flowers and village houses reuse the Chapter 1 world textures
// (worldImgs, so the texture-theme selector applies here too) and Chapter 2 poplars / interior atlases.
// Only cotton, fruit trees, the tractor and the hand plow come from the Chapter 3 farm packs, because
// Chapters 1-2 have no equivalent sprites.
let chapter3Active=false,c3Scene='fields',c3Step=0,c3Camera={x:480,y:600};
let c3Tasks={plowed:false,cotton:0,water:false},c3Plowing=false,c3PlowRows=new Set(),c3PlowTravel=0,c3PlowLastX=null,c3Swam=false,c3Tea=false,c3Fruit=0,c3Caught=false,c3FruitDone=false;
let c3Bucket=false;const C3_GARDEN_DROP={x:2680,y:850};
let c3WakeT=0;
let c3SwimFree=false,c3SwimTime=0,c3TeaSitting=false;
let c3NightTimer=0,c3Knock=false,c3NikitaIn=false,c3Morning=false,c3StealthClock=0,c3FruitWindow=0;
let c3WindowLook=false,c3SleepPending=false,c3HasSlept=false,c3FadeTimer=0,c3FadePhase=0,c3FadeCallback=null,c3FadeCaption='',c3Ended=false;
// Black transitions: fade out, hold on black (scene switches here), fade in. ~2.8 s in total.
const C3_FADE_OUT=1.0,C3_FADE_HOLD=.7,C3_FADE_IN=1.1;
const C3_WORLD={w:4200,h:3000};
const C3_JONI={x:870,y:720,dir:'down',visible:true,moving:false,walkPhase:0};
const C3_LAGOON={x:3210,y:1650,rx:360,ry:250};
const C3_OBJECTS={
 plow:{x:1460,y:850},cotton:{x:1900,y:700},well:{x:2700,y:1080},
 lagoon:{x:3210,y:1650},dachaDoor:{x:1425,y:2505},orchard:{x:3590,y:2400},bus:{x:640,y:2760}
};
const C3_COTTON_POINTS=[
 {x:1690,y:650},{x:1810,y:850},{x:1980,y:600},{x:2110,y:850},{x:2240,y:650},
 {x:1560,y:1000},{x:1760,y:1080},{x:2000,y:980},{x:2180,y:1100},{x:2280,y:900}
];
const C3_FRUIT_TREES=[
 {x:3400,y:2180},{x:3570,y:2180},{x:3740,y:2180},
 {x:3400,y:2380},{x:3570,y:2380},{x:3740,y:2380},
 {x:3400,y:2580},{x:3570,y:2580},{x:3740,y:2580}
];
const C3_SECRETS=[
 {x:160,y:1650,label:'Старая тропа',text:'Старая тропа уходит к предгорью. Похоже, здесь давно никто не ходит.'},
 {x:4050,y:2850,label:'Вид на долину',text:'С высоты видны равнина, сад и тонкая лента реки.'},
 {x:3900,y:350,label:'Заброшенный сарай',text:'В сарае остались старые инструменты и следы давней работы.'},
 {x:2650,y:2750,label:'Родник',text:'Холодная вода бьёт прямо из-под камней.'}
];
let c3SecretsFound=new Set(),c3FruitTaken=new Set(),c3CottonTaken=new Set();
let c3Farmer={x:3650,y:2380,phase:0,walk:0,dx:1,fx:1,fy:0};
const C3_FARMER_VIEW=190,C3_FARMER_FOV=.62; // vision range (px) and half-angle (rad)
// The farmer sees a cone in front of him; fruit tree canopies block his line of sight.
function c3FarmerSees(p){const dx=p.x-c3Farmer.x,dy=p.y-c3Farmer.y,d=Math.hypot(dx,dy);if(d<50)return true;if(d>C3_FARMER_VIEW)return false;
 const ang=Math.acos(Math.max(-1,Math.min(1,(dx*c3Farmer.fx+dy*c3Farmer.fy)/d)));if(ang>C3_FARMER_FOV)return false;
 for(const t of C3_FRUIT_TREES){const cx=t.x,cy=t.y+10,tt=Math.max(0,Math.min(1,((cx-c3Farmer.x)*dx+(cy-c3Farmer.y)*dy)/(d*d))),px=c3Farmer.x+dx*tt,py=c3Farmer.y+dy*tt;if(tt>.05&&tt<.95&&Math.hypot(px-cx,py-cy)<40)return false;}
 return true;}
const C3_DIALOGUES=window.CHAPTER3_DIALOGUES||{};

// ---------- static map layout ----------
// Village houses use Chapter 1 house sprites (192x144) drawn at 240x180.
const C3_HOUSES=[{x:180,y:2250,v:1},{x:1080,y:1850,v:3},{x:3020,y:640,v:2},{x:2640,y:2300,v:1},{x:300,y:1050,v:2}];
const C3_DACHA={x:1225,y:2203,w:400,h:300};
const C3_BATH={x:1700,y:2380,w:200,h:150};
const C3_YARD_PROPS=[{k:'clothesline',x:1660,y:2640,w:150,h:86},{k:'bench',x:1240,y:2560,w:88,h:44},{k:'waterpump',x:1150,y:2280,w:50,h:70},{k:'pot',x:1340,y:2500,w:34,h:40},{k:'pot',x:1520,y:2500,w:34,h:40},{k:'shrub',x:1110,y:2790,w:80,h:64},{k:'shrub',x:1840,y:2790,w:80,h:64},{k:'shrub',x:1120,y:2470,w:70,h:56}];
const C3_RIVER={x:3330,w:120,bottom:1460,bridgeY:670};
const C3_FENCES=[
 // cotton plot, gap on the west side for the entrance
 {x:1370,y:470,w:1028,h:8},{x:1370,y:1230,w:1028,h:8},{x:1370,y:470,w:8,h:320},{x:1370,y:920,w:8,h:318},{x:2390,y:470,w:8,h:768},
 // dacha yard, gate gap on the south side
 {x:1050,y:2090,w:868,h:8},{x:1050,y:2090,w:8,h:768},{x:1910,y:2090,w:8,h:768},{x:1050,y:2850,w:330,h:8},{x:1480,y:2850,w:438,h:8},
 // neighbour's orchard, gap on the west side
 {x:3280,y:2050,w:628,h:8},{x:3280,y:2750,w:628,h:8},{x:3900,y:2050,w:8,h:708},{x:3280,y:2050,w:8,h:300},{x:3280,y:2450,w:8,h:308}
];
// Areas kept free of random vegetation (fields, yards, water, roads, spawn points, secrets).
const C3_ZONES=[
 [1330,430,1110,850],[2440,470,480,370],[2800,1360,820,600],[1010,2040,940,860],[3240,2010,700,780],
 [430,2620,420,240],[0,1410,2850,120],[880,0,100,3000],[2480,1360,110,900],[2480,2180,1160,100],
 [2610,990,190,190],[1180,840,200,150],[480,620,520,300],[3040,2240,240,320],[1330,2560,300,200],[2620,1520,260,300],[3300,0,180,1500],
 ...C3_HOUSES.map(h=>[h.x-30,h.y-20,300,230]),...C3_SECRETS.map(s=>[s.x-110,s.y-110,220,220]),[580,2700,400,90]
];
function c3Free(x,y,m=0){return !C3_ZONES.some(([zx,zy,zw,zh])=>x>zx-m&&x<zx+zw+m&&y>zy-m&&y<zy+zh+m);}
const c3Seed={v:5150};function c3Rand(){c3Seed.v=(c3Seed.v*1664525+1013904223)>>>0;return c3Seed.v/4294967296;}
const C3_TREES=[],C3_SHRUBS=[],C3_POPLARS=[],C3_TUFTS=[],C3_FLOWERS=[],C3_STONES=[],C3_SUNFLOWERS=[],C3_MUSHROOMS=[];
// Dense tree line along the northern edge, standing in for the foothills.
for(let x=40;x<C3_WORLD.w;x+=86){for(const row of [70,190]){const y=row+c3Rand()*60,xx=x+c3Rand()*40;if(c3Free(xx,y,40))C3_TREES.push({x:xx,y,v:Math.floor(c3Rand()*3),s:1+c3Rand()*.35});}}
for(let i=0;i<150;i++){const x=60+c3Rand()*(C3_WORLD.w-120),y=330+c3Rand()*(C3_WORLD.h-400);if(c3Free(x,y,70)&&!C3_TREES.some(t=>Math.hypot(t.x-x,t.y-y)<110))C3_TREES.push({x,y,v:Math.floor(c3Rand()*3),s:.9+c3Rand()*.4});}
// Poplar rows along the main road and the western track, as along Central Asian field roads.
for(let x=60;x<2800;x+=150){C3_POPLARS.push({x,y:1400,v:1+Math.floor(c3Rand()*3)});C3_POPLARS.push({x:x+60,y:1560,v:1+Math.floor(c3Rand()*3)});}
for(let y=380;y<2600;y+=170){if((y>1350&&y<1620)||(y>560&&y<960))continue;C3_POPLARS.push({x:995,y,v:1+Math.floor(c3Rand()*3)});}
for(let i=0;i<110;i++){const x=60+c3Rand()*(C3_WORLD.w-120),y=330+c3Rand()*(C3_WORLD.h-400);if(c3Free(x,y,40))C3_SHRUBS.push({x,y,s:.7+c3Rand()*.5});}
for(let i=0;i<900;i++){const x=40+c3Rand()*(C3_WORLD.w-80),y=40+c3Rand()*(C3_WORLD.h-80);if(c3Free(x,y,10))C3_TUFTS.push({x,y,s:.62+c3Rand()*.62,phase:c3Rand()*6.28});}
for(let i=0;i<380;i++){const x=40+c3Rand()*(C3_WORLD.w-80),y=40+c3Rand()*(C3_WORLD.h-80);if(c3Free(x,y,10))C3_FLOWERS.push({x,y,s:.72+c3Rand()*.52,t:1+Math.floor(c3Rand()*3),phase:c3Rand()*6.28});}
for(let i=0;i<120;i++){const x=40+c3Rand()*(C3_WORLD.w-80),y=40+c3Rand()*(C3_WORLD.h-80);if(c3Free(x,y,10))C3_STONES.push({x,y,s:.72+c3Rand()*.72});}
for(let i=0;i<40;i++){const x=40+c3Rand()*(C3_WORLD.w-80),y=40+c3Rand()*(C3_WORLD.h-80);if(c3Free(x,y,20))C3_SUNFLOWERS.push({x,y,s:.85+c3Rand()*.38});}
for(let i=0;i<30;i++){const x=40+c3Rand()*(C3_WORLD.w-80),y=40+c3Rand()*(C3_WORLD.h-80);if(c3Free(x,y,20))C3_MUSHROOMS.push({x,y,s:.8+c3Rand()*.6});}
// Solid rectangles [x,y,w,h], tested against the actor's feet.
const C3_SOLIDS=[
 ...C3_HOUSES.map(h=>[h.x+16,h.y+40,208,128]),
 [C3_DACHA.x+20,C3_DACHA.y+40,C3_DACHA.w-40,C3_DACHA.h-72],[C3_BATH.x+10,C3_BATH.y+24,C3_BATH.w-20,C3_BATH.h-26],
 ...C3_FENCES.map(f=>f.w>=f.h?[f.x,f.y-6,f.w,14]:[f.x-6,f.y,14,f.h]),
 ...C3_TREES.map(t=>[t.x-11*t.s,t.y-6,22*t.s,16]),...C3_POPLARS.map(t=>[t.x-8,t.y-6,16,12]),
 ...C3_FRUIT_TREES.map(t=>[t.x-12,t.y+42,24,16]),
 [2662,1060,76,40],[1215,905,130,40],[1150,2330,50,20],[1240,2585,88,18],
 [1674,2712,12,12],[1784,2712,12,12] // clothesline poles
];
function c3Blocked(x,y){
 if(c3Scene==='interior')return c3InteriorBlocked(x,y);
 // While swimming, the water is the only walkable area.
 if(c3SwimFree){const L=C3_LAGOON;return ((x-L.x)/L.rx)**2+((y-L.y)/L.ry)**2>.8;}
 for(const r of C3_SOLIDS)if(x>r[0]&&x<r[0]+r[2]&&y>r[1]&&y<r[1]+r[3])return true;
 const L=C3_LAGOON;if(((x-L.x)/L.rx)**2+((y-L.y)/L.ry)**2<.9)return true;
 const R=C3_RIVER;if(x>R.x-4&&x<R.x+R.w+4&&y<R.bottom&&!(y>R.bridgeY-26&&y<R.bridgeY+34))return true;
 return false;
}

// ---------- dacha interior layout (960x600 screen space) ----------
// Every atlas rectangle below is the exact sprite bounding box measured from the Chapter 2 PNGs.
const C3_IN={door:{x:198,y:512},window:{x:748,y:150},beds:{x:600,y:370},table:{x:224,y:300}};
const C3_IN_SOLIDS=[
 [190,236,76,20],[140,298,32,22],[276,298,32,22], // chairs around the tea table
 [66,98,294,104],[390,140,64,62],[176,284,96,40],[290,446,96,30],[462,102,20,150],[462,368,20,160],
 [500,128,72,40],[590,170,32,28],[826,150,72,48],[510,384,64,100],[600,384,64,100],[790,384,96,100]
];
function c3InteriorBlocked(x,y){
 const atDoor=x>150&&x<246;
 if(x<76||x>888||y<150||y>(atDoor?530:494))return true; // feet stay above the front wall
 return C3_IN_SOLIDS.some(r=>x>r[0]&&x<r[0]+r[2]&&y>r[1]&&y<r[1]+r[3]);
}
function c3Night(){return c3HasSlept&&!c3Morning;}

function c3Start(){
 chapter2Active=false;chapter3Active=true;stopChapter2Audio();
 $('chapter2-ending').style.display='none';$('inventory-toggle').style.display='none';
 $('chapter-label').textContent='ГЛАВА 3 · ПОЛЯ И ДАЧА';
 $('clock').textContent='16:20 · ПРЕДГОРЬЕ';
 // Chapter 3 starts directly in the world. Do not show the shared chapter title overlay.
 const chapterTitle=$('chapter2-title');
 chapterTitle.classList.remove('show');
 chapterTitle.style.display='none';
 c3Scene='fields';c3Step=0;c3Tasks={plowed:false,cotton:0,water:false};c3Plowing=false;c3PlowRows=new Set();c3PlowTravel=0;c3PlowLastX=null;c3Swam=false;c3Tea=false;c3Fruit=0;c3Caught=false;c3FruitDone=false;c3NightTimer=0;c3Knock=false;c3NikitaIn=false;c3Morning=false;c3WindowLook=false;c3SleepPending=false;c3HasSlept=false;c3FadeTimer=0;c3FadePhase=0;c3FadeCallback=null;c3FadeCaption='';c3Ended=false;c3Bucket=false;c3WakeT=0;sergeyBedPose=null;if(typeof c3ExtraReset==='function')c3ExtraReset();c3Walkers=[];c3SwimFree=false;c3SwimTime=0;c3TeaSitting=false;c3SecretsFound=new Set();c3FruitTaken=new Set();c3CottonTaken=new Set();c3Farmer={x:3650,y:2380,phase:0,walk:0,dx:1};
 actors.sergey.x=600;actors.sergey.y=800;actors.sergey.visible=true;actors.sergey.dir='right';actors.abdu.x=700;actors.abdu.y=720;actors.abdu.visible=true;actors.abdu.dir='down';actors.nikita.visible=false;C3_JONI.x=870;C3_JONI.y=720;C3_JONI.dir='down';C3_JONI.visible=true;
 c3SetObjective('Подойдите к Абдугудбаю · E — поговорить');
 c3Camera={x:600,y:800};showToast('Глава 3 · Новые поля, новые знакомства',3);
}
function c3SetObjective(s){setObjective(s);$('hint').textContent=s;}
function c3Transition(callback,caption=''){
 clearKeys();c3FadeTimer=0;c3FadePhase=1;c3FadeCallback=callback;c3FadeCaption=caption;
}
function c3UpdateFade(dt){
 if(!c3FadePhase)return;
 c3FadeTimer+=dt;
 if(c3FadePhase===1&&c3FadeTimer>=C3_FADE_OUT){
  c3FadePhase=2;c3FadeTimer=0;
  const cb=c3FadeCallback;c3FadeCallback=null;if(cb)cb();
 }else if(c3FadePhase===2&&c3FadeTimer>=C3_FADE_HOLD){c3FadePhase=3;c3FadeTimer=0;}
 else if(c3FadePhase===3&&c3FadeTimer>=C3_FADE_IN){c3FadePhase=0;c3FadeTimer=0;c3FadeCaption='';}
}
function c3FadeAlpha(){
 if(c3FadePhase===1)return Math.min(1,c3FadeTimer/C3_FADE_OUT);
 if(c3FadePhase===2)return 1;
 if(c3FadePhase===3)return 1-Math.min(1,c3FadeTimer/C3_FADE_IN);
 return 0;
}

function c3Dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y);}
function c3Actor(){return actors.sergey;}
function c3Dialogue(key,cb){const script=C3_DIALOGUES[key]||'Система: Диалог пока не добавлен.';beginDialogueQueue(parseDialogueText(script),cb);}
const c3JoniImages={};
for(const d of ['front','back','left','right']){
 const im=new Image();im.src=`assets/characters/joni_${d}.png`;c3JoniImages[d]=im;
 for(let f=0;f<4;f++){const walk=new Image();walk.src=`assets/characters/joni_${d}_walk${f}.png`;c3JoniImages[d+'_walk'+f]=walk;}
}
function c3DrawJoni(x,y,scale=1,dir='down',phase=0,moving=false){
 const key=dir==='up'?'back':dir==='down'?'front':dir;
 const frame=moving?Math.floor(phase*.92)%4:-1;
 const im=frame>=0?c3JoniImages[key+'_walk'+frame]:c3JoniImages[key];
 ctx.save();ctx.translate(Math.round(x),Math.round(y));
 ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.ellipse(1,46*scale,28*scale,7*scale,0,0,Math.PI*2);ctx.fill();
 const ref=c3JoniImages[key];
 if(im&&im.complete&&im.naturalWidth){const rh=ref&&ref.naturalHeight?ref.naturalHeight:im.naturalHeight,dh=140*scale*(im.naturalHeight/rh),dw=dh*im.naturalWidth/im.naturalHeight;ctx.drawImage(im,-dw/2,70*scale-dh,dw,dh);}
 else {ctx.fillStyle='#26334b';ctx.fillRect(-24*scale,-48*scale,48*scale,80*scale);}
 ctx.restore();
 drawName(x,y-72*scale,'ДЖОНИ');
}
const c3FarmImgs={};
const c3FarmSources={
 cotton0:'assets/chapter3/tiles/cotton_sway0.png',cotton1:'assets/chapter3/tiles/cotton_sway1.png',
 cotton2:'assets/chapter3/tiles/cotton_sway2.png',cotton3:'assets/chapter3/tiles/cotton_sway3.png',
 cotton:'assets/chapter3/tiles/cotton_harvest.png',apple:'assets/chapter3/tiles/apple_tree.png',
 pear:'assets/chapter3/tiles/pear_tree.png',cherry:'assets/chapter3/tiles/cherry_tree.png',
 peach:'assets/chapter3/tiles/peach_tree.png',
 tractor:'assets/chapter3/tiles/tractor.png',handPlow:'assets/chapter3/tiles/hand_plow.png'
};
for(const [k,src] of Object.entries(c3FarmSources)){const im=new Image();im.src=src;c3FarmImgs[k]=im;}
function c3Img(key,x,y,w,h){const im=c3FarmImgs[key];if(im&&im.complete&&im.naturalWidth)ctx.drawImage(im,x-w/2,y-h/2,w,h);}
// Optional replacement art for Joni's dacha: drop a PNG at this path and it is used automatically
// (scaled to 400 px wide, bottom-aligned on the same spot). Until then the Chapter 1 house sprite is used.
const c3DachaCustom=new Image();c3DachaCustom.src='assets/chapter3/dacha/dacha_house.png';
function c3World(name){const im=worldImgs[name];return im&&im.complete&&im.naturalWidth?im:null;}
function c3DrawHeldPlow(x,y,dir='right'){
 const im=c3FarmImgs.handPlow;
 ctx.save();ctx.translate(x+(dir==='left'?-30:30),y-6);
 if(dir==='left')ctx.scale(-1,1);
 if(im&&im.complete&&im.naturalWidth)ctx.drawImage(im,-20,-28,44,44);
 ctx.restore();
}
function c3View(m=160){return{x0:c3Camera.x-W/2-m,x1:c3Camera.x+W/2+m,y0:c3Camera.y-H/2-m,y1:c3Camera.y+H/2+m};}
function c3InView(v,x,y){return x>v.x0&&x<v.x1&&y>v.y0&&y<v.y1;}
function c3Sprite(name,x,y,w,h,phase=0,sway=false){const im=c3World(name);if(!im)return;ctx.save();ctx.translate(x,y);if(sway)ctx.rotate(Math.sin(elapsed*1.8+phase)*.045);ctx.drawImage(im,-w/2,-h,w,h);ctx.restore();}

function c3DrawGround(){
 const w=C3_WORLD.w,h=C3_WORLD.h,v=c3View(80);
 // Chapter 1 meadow: grass tile with wild / dry grass patches.
 textureRect('grass_tile',0,0,w,h,'#31563a');
 for(let i=0;i<190;i++){const x=(i*197+83)%w,y=(i*311+47)%h,rx=30+(i%5)*14,ry=18+(i%4)*9;if(!c3InView(v,x,y))continue;textureEllipse(i%4===0?'dry_grass':'grass_wild',x,y,rx,ry);}
 // Roads: the main dirt road, the western track and footpaths.
 textureRect('dirt_tile',0,1430,2830,76,'#846c4e');
 textureRect('path_tile',900,0,58,3000,'#a98a5d');textureRect('path_tile',2500,1380,62,850,'#a98a5d');textureRect('path_tile',2500,2200,780,54,'#a98a5d');
 textureRect('path_tile',600,2730,330,58,'#a98a5d');textureRect('path_tile',1395,2470,60,420,'#a98a5d');
 ctx.fillStyle='rgba(230,211,165,.30)';ctx.fillRect(0,1466,2830,3);
 // Cotton plot: tilled mud with rows of cotton (farm-pack sprites; no Chapter 1 equivalent exists).
 textureRect('mud_tile',1370,470,1028,768,'#6b654e');
 textureRect('dirt_tile',1420,510,920,680,'#846c4e');
 for(let r=0;r<9;r++){const y=545+r*72;
  if(c3PlowRows.has(r)){ctx.fillStyle='rgba(58,40,24,.55)';ctx.fillRect(1440,y-14,865,30);ctx.fillStyle='rgba(30,20,12,.35)';for(let x=1440;x<2305;x+=24)ctx.fillRect(x,y-4,14,6);}
  else{ctx.fillStyle='rgba(70,52,32,.35)';ctx.fillRect(1440,y+4,865,5);for(let x=1460;x<2290;x+=48)c3Img(['cotton0','cotton1','cotton2','cotton3'][(r+Math.floor(x/48)+Math.floor(elapsed*2))%4],x,y-9,32,38);}
 }
 // Cotton bolls still waiting to be picked.
 C3_COTTON_POINTS.forEach((q,i)=>{if(!c3CottonTaken.has(i))c3Img('cotton',q.x,q.y,44,48);});
 // Kitchen garden: tilled bed with sunflower rows (Chapter 1 sunflower sprite).
 textureRect('mud_tile',2470,500,420,310,'#6b654e');
 for(let r=0;r<4;r++)for(let x=2500;x<2870;x+=38)c3Sprite('sunflower',x,560+r*70,30,38,x*.1+r,true);
 // Dacha yard and orchard ground.
 textureRect('grass_wild',1058,2098,852,752,'#355c3b');textureRect('path_tile',1395,2470,60,380,'#a98a5d');
 textureRect('grass_wild',3288,2058,612,692,'#355c3b');
 // River (Chapter 1 aryk style): cobble banks, river water, moving foam. A wooden bridge crosses it.
 const R=C3_RIVER;
 textureRect('cobble_tile',R.x-14,0,R.w+28,R.bottom,'#837960');
 textureRect('river_water',R.x,0,R.w,R.bottom+20,'#116781');
 for(let i=0;i<70;i++){const y=(i*21+((elapsed*82)%21));if(y<v.y0||y>v.y1||y>R.bottom)continue;ctx.strokeStyle='rgba(203,246,244,.38)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(R.x+16+(i%4)*4,y);ctx.quadraticCurveTo(R.x+R.w/2,y-8,R.x+R.w-18-(i%3)*5,y+3);ctx.stroke();}
 const bridge=c3World('bridge');if(bridge)ctx.drawImage(bridge,R.x-28,R.bridgeY-36,R.w+56,72);else{ctx.fillStyle='#8d6b45';ctx.fillRect(R.x-28,R.bridgeY-30,R.w+56,60);}
 // Lagoon: identical construction to the Chapter 1 lake (mud rim, lake water, ripples, reeds).
 const L=C3_LAGOON;
 textureEllipse('mud_tile',L.x,L.y,L.rx+27,L.ry+27,'#6b654e');
 textureEllipse('lake_water',L.x,L.y,L.rx-4,L.ry-4,'#146b83');
 ctx.strokeStyle='rgba(197,211,174,.78)';ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(L.x,L.y,L.rx-1,L.ry-1,0,0,Math.PI*2);ctx.stroke();
 ctx.save();ctx.beginPath();ctx.ellipse(L.x,L.y,L.rx-8,L.ry-8,0,0,Math.PI*2);ctx.clip();
 const wg=ctx.createLinearGradient(L.x-L.rx,L.y-L.ry,L.x+L.rx,L.y+L.ry);wg.addColorStop(0,'rgba(112,220,212,.15)');wg.addColorStop(1,'rgba(0,45,83,.18)');ctx.fillStyle=wg;ctx.fillRect(L.x-L.rx,L.y-L.ry,L.rx*2,L.ry*2);
 for(let i=0;i<46;i++){const x=L.x-L.rx+22+(i*83)%(L.rx*2-44),y=L.y-L.ry+18+(i*57)%(L.ry*2-36);ctx.strokeStyle='rgba(198,245,229,.22)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x+Math.sin(elapsed*.7+i)*3,y,6+(i%4)*3,.15,2.45);ctx.stroke();}
 ctx.restore();
 for(let i=0;i<26;i++){const a=i/26*Math.PI*2+.1,x=L.x+Math.cos(a)*(L.rx+12),y=L.y+Math.sin(a)*(L.ry+12);if((i%3)!==1)c3Sprite('reeds',x,y,28,42,i,true);else c3Sprite('stone_cluster',x,y+6,36,20);}
 // Small meadow details (Chapter 1 sprites), culled to the camera.
 for(const g of C3_TUFTS)if(c3InView(v,g.x,g.y))c3Sprite('grass_tuft',g.x,g.y,24*g.s,28*g.s,g.phase,true);
 for(const f of C3_FLOWERS)if(c3InView(v,f.x,f.y))c3Sprite('wildflower_'+f.t,f.x,f.y,32*f.s,30*f.s,f.phase,true);
 for(const r of C3_STONES)if(c3InView(v,r.x,r.y))c3Sprite('stone_cluster',r.x,r.y,28*r.s,18*r.s);
 for(const p of C3_SUNFLOWERS)if(c3InView(v,p.x,p.y))c3Sprite('sunflower',p.x,p.y,30*p.s,38*p.s);
 for(const p of C3_MUSHROOMS)if(c3InView(v,p.x,p.y))c3Sprite('mushrooms',p.x,p.y,26*p.s,20*p.s);
 // Fences (Chapter 1 fence sprites).
 for(const f of C3_FENCES)drawFence(f);
 // Bus stop on the southern track.
 const stop=c3World('busstop');if(stop)ctx.drawImage(stop,560,2650,150,100);
}
// Y-sorted props and characters so people walk behind trees and houses correctly.
function c3DrawOutdoorObjects(){
 const v=c3View(220),items=[];
 const add=(x,y,draw)=>{if(c3InView(v,x,y))items.push({y,draw});};
 for(const t of C3_TREES)add(t.x,t.y,()=>{const im=c3World('tree_'+(t.v+1));if(im){const s=t.s;ctx.drawImage(im,t.x-54*s,t.y-108*s,108*s,122*s);}});
 for(const t of C3_POPLARS)add(t.x,t.y,()=>{const im=chapter2Imgs['soviet_tree_poplar_'+t.v];if(im&&im.complete&&im.naturalWidth){const s=1.7;ctx.save();ctx.translate(t.x,t.y);ctx.rotate(Math.sin(elapsed*1.2+t.x)*.012);ctx.drawImage(im,-im.width*s/2,-im.height*s,im.width*s,im.height*s);ctx.restore();}});
 for(const b of C3_SHRUBS)add(b.x,b.y,()=>{const im=c3World('shrub');if(im){const w=80*b.s,h=64*b.s;ctx.drawImage(im,b.x-w/2,b.y-h,w,h);}});
 for(const hs of C3_HOUSES)add(hs.x+120,hs.y+168,()=>{const im=c3World('house_'+hs.v);if(im)ctx.drawImage(im,hs.x,hs.y,240,180);});
 add(C3_DACHA.x+200,C3_DACHA.y+C3_DACHA.h-30,()=>{if(c3DachaCustom.complete&&c3DachaCustom.naturalWidth){const k=C3_DACHA.w/c3DachaCustom.naturalWidth,hh=c3DachaCustom.naturalHeight*k;ctx.drawImage(c3DachaCustom,C3_DACHA.x,C3_DACHA.y+C3_DACHA.h-hh,C3_DACHA.w,hh);}else{const im=c3World('house_2');if(im)ctx.drawImage(im,C3_DACHA.x,C3_DACHA.y,C3_DACHA.w,C3_DACHA.h);}
  // warm light in the windows in the evening
  if(c3Scene==='dacha'&&!c3Morning){ctx.fillStyle='rgba(255,214,130,.22)';ctx.beginPath();ctx.arc(1425,2440,60,0,Math.PI*2);ctx.fill();}});
 for(const yp of C3_YARD_PROPS)add(yp.x+yp.w/2,yp.y+yp.h,()=>{const im=c3World(yp.k);if(im)ctx.drawImage(im,yp.x,yp.y,yp.w,yp.h);});
 add(C3_BATH.x+100,C3_BATH.y+C3_BATH.h-8,()=>{const im=c3World('house_3');if(im)ctx.drawImage(im,C3_BATH.x,C3_BATH.y,C3_BATH.w,C3_BATH.h);});
 add(2700,1100,()=>{const im=c3World('well');if(im)ctx.drawImage(im,2652,1030,96,96);});
 add(1280,940,()=>c3Img('tractor',1280,900,150,110));
 if(!c3Plowing&&!c3Tasks.plowed)add(C3_OBJECTS.plow.x,C3_OBJECTS.plow.y+16,()=>c3Img('handPlow',C3_OBJECTS.plow.x,C3_OBJECTS.plow.y,52,52));
 const types=['apple','pear','cherry','peach'];
 C3_FRUIT_TREES.forEach((t,i)=>add(t.x,t.y+56,()=>{ctx.save();if(c3FruitTaken.has(i))ctx.globalAlpha=.75;c3Img(types[i%4],t.x,t.y,112,132);ctx.restore();}));
 add(800,2780,()=>drawBus(730,2715,.58));
 // Characters
 const sc=c3Scene;
 const dk=d=>d==='up'?'back':d==='down'?'front':d;
 if(c3SwimFree){
  // Everyone is in the water: draw them swimming instead of standing.
  add(actors.abdu.x,actors.abdu.y+40,()=>drawSwimmingSprite(imgs['abdu_'+dk(actors.abdu.dir)],actors.abdu.x,actors.abdu.y,'АБДУГУДБАЙ',82,1));
  add(C3_JONI.x,C3_JONI.y+40,()=>drawSwimmingSprite(c3JoniImages[dk(C3_JONI.dir)],C3_JONI.x,C3_JONI.y,'ДЖОНИ',118,2));
 } else {
 if(actors.abdu.visible)add(actors.abdu.x,actors.abdu.y+34,()=>drawActor('abdu',actors.abdu));
 if(C3_JONI.visible)add(C3_JONI.x,C3_JONI.y+46*1.28,()=>c3DrawJoni(C3_JONI.x,C3_JONI.y,1.28,C3_JONI.dir,C3_JONI.walkPhase,C3_JONI.moving));
 }
 if(actors.nikita.visible&&(sc==='orchard'||(sc==='dacha'&&c3Morning)))add(actors.nikita.x,actors.nikita.y+34,()=>drawActor('nikita',actors.nikita));
 if(c3SwimFree)add(actors.sergey.x,actors.sergey.y+40,()=>drawSwimmingSprite(imgs['sergey_'+dk(actors.sergey.dir)],actors.sergey.x,actors.sergey.y,'СЕРГЕЙ',78,0));
 else add(actors.sergey.x,actors.sergey.y+34,()=>{drawActor('sergey',actors.sergey);if(c3Plowing)c3DrawHeldPlow(actors.sergey.x,actors.sergey.y,actors.sergey.dir);if(c3Bucket){const bx=actors.sergey.x+20,by=actors.sergey.y+10;ctx.fillStyle='#8a9399';ctx.fillRect(bx-7,by,14,13);ctx.fillStyle='#5aa9d6';ctx.fillRect(bx-6,by+1,12,3);ctx.strokeStyle='#5d666b';ctx.lineWidth=2;ctx.beginPath();ctx.arc(bx,by,7,Math.PI,0);ctx.stroke();}});
 if(typeof chapter5Active!=='undefined'&&chapter5Active)c5AddOutdoor(add);
 else if(typeof c3ExtraAddOutdoor==='function')c3ExtraAddOutdoor(add);
 if(sc==='orchard'&&c3FruitWindow>0)add(c3Farmer.x,c3Farmer.y+28,()=>{
  {const a=Math.atan2(c3Farmer.fy,c3Farmer.fx);ctx.fillStyle='rgba(255,80,60,.14)';ctx.strokeStyle='rgba(255,120,90,.5)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(c3Farmer.x,c3Farmer.y);ctx.arc(c3Farmer.x,c3Farmer.y,C3_FARMER_VIEW,a-C3_FARMER_FOV,a+C3_FARMER_FOV);ctx.closePath();ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(c3Farmer.x,c3Farmer.y+10,50,0,Math.PI*2);ctx.stroke();}
  drawTownsperson('grandpa',c3Farmer.x,c3Farmer.y,{dir:Math.abs(c3Farmer.fx)>Math.abs(c3Farmer.fy)?(c3Farmer.fx>0?'right':'left'):(c3Farmer.fy>0?'down':'up'),moving:true,phase:c3Farmer.walk*6});drawName(c3Farmer.x,c3Farmer.y-38,'ХОЗЯИН САДА');});
 items.sort((a,b)=>a.y-b.y);for(const it of items)it.draw();
}
function c3Marker(p,label){ctx.font='bold 11px Arial';const tw=Math.max(108,ctx.measureText(label).width+20);ctx.fillStyle='rgba(16,25,19,.78)';ctx.fillRect(p.x-tw/2,p.y-50,tw,22);ctx.fillStyle='#fff2cf';ctx.textAlign='center';ctx.fillText(label,p.x,p.y-35);}

// ---------- dacha interior ----------
function c3DrawInteriorRoom(){
 ctx.fillStyle='#1f2827';ctx.fillRect(0,0,W,H);
 ctx.fillStyle='#4b3a2a';ctx.fillRect(28,26,904,548);
 // Wooden wainscot walls (atlas 80,48 / 144,48) and plank floor (atlas 16,80), native 2x / 1x scale.
 for(let x=36;x<924;x+=64){c2Atlas('lrk_floorswalls_LRK',144,48,64,32,x,36,64,32);c2Atlas('lrk_floorswalls_LRK',80,48,64,32,x,68,64,32);}
 ctx.fillStyle='#5e4430';ctx.fillRect(36,98,888,6);
 for(let y=104,row=0;y<522;y+=48,row++)for(let x=58;x<902;x+=64)c2Atlas('lrk_floorswalls_LRK',16,80,64,48,x,y,Math.min(64,902-x),48);
 ctx.fillStyle='#7a5a3c';ctx.fillRect(36,104,22,426);ctx.fillRect(902,104,22,426);
 // Front skirting with the exit gap and a doormat.
 ctx.fillStyle='#6d5035';ctx.fillRect(36,522,114,12);ctx.fillRect(246,522,678,12);
 ctx.fillStyle='#2c2119';ctx.fillRect(150,522,96,16);
 c2Atlas('lrk_livingroom_LRK',336,256,64,16,150,500,96,24);
 ctx.fillStyle='#eee0bf';ctx.font='bold 11px Arial';ctx.textAlign='center';ctx.fillText('ВЫХОД ВО ДВОР',198,552);
 // Partition between kitchen and bedroom with a doorway.
 ctx.fillStyle='#6a4c33';ctx.fillRect(466,104,12,148);ctx.fillRect(466,368,12,154);
 ctx.fillStyle='#8f6c4a';ctx.fillRect(464,104,3,148);ctx.fillRect(464,368,3,154);
 // Wall decor: window (night variant after sleeping) and a framed picture.
 c2Atlas('lrk_doorswindowsstairs_LRK',208,c3Night()?49:17,48,30,700,38,96,60);
 c2Atlas('br_decorations_BR',132,19,40,26,520,44,60,39);
 // Rugs lie flat under the furniture.
 c2Atlas('lrk_livingroom_LRK',16,336,64,32,160,252,128,64);
 c2Atlas('lrk_livingroom_LRK',16,256,64,32,640,250,128,64);
}
// Tea things: teapot, a glass of tea in front of each seat and a plate of sweets.
function c3DrawTeaThings(){
 const glass=(x,y)=>{ctx.fillStyle='rgba(235,240,240,.85)';ctx.fillRect(x-4,y-7,8,11);ctx.fillStyle='#b5632f';ctx.fillRect(x-3,y-4,6,7);ctx.fillStyle='rgba(255,255,255,.6)';ctx.fillRect(x-3,y-6,1,8);
  if(c3TeaSitting){ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=1;const t=elapsed*2+x;ctx.beginPath();ctx.moveTo(x,y-9);ctx.quadraticCurveTo(x+3*Math.sin(t),y-14,x,y-19);ctx.stroke();}};
 if(!c3NikitaIn&&!c3TeaSitting){glass(214,276);glass(238,276);return;}
 // teapot
 ctx.fillStyle='#e9e2d0';ctx.beginPath();ctx.ellipse(224,272,10,8,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#3d6fa8';ctx.fillRect(216,270,16,3);
 ctx.fillStyle='#e9e2d0';ctx.fillRect(232,268,7,3);ctx.fillRect(237,265,3,4);ctx.fillRect(220,262,8,3);ctx.fillStyle='#c9b78f';ctx.fillRect(222,260,4,3);
 ctx.strokeStyle='#cfc6b0';ctx.lineWidth=2;ctx.beginPath();ctx.arc(213,271,4,Math.PI*.5,Math.PI*1.5);ctx.stroke();
 // glasses of tea, one per person
 glass(200,284);glass(248,284);glass(192,296);glass(256,296);
 // plate of sweets
 ctx.fillStyle='#f1efe6';ctx.beginPath();ctx.ellipse(224,295,13,6,0,0,Math.PI*2);ctx.fill();
 for(const [dx,c] of [[-7,'#c0392b'],[-2,'#e6b450'],[3,'#8e5a3c'],[8,'#e58fb1'],[0,'#f4d35e']])
  {ctx.fillStyle=c;ctx.fillRect(220+dx,292+(dx%2?1:-1),4,3);}
}
// Seated drawing: the table hides the legs of the two people behind it; on the stools only the upper body shows.
function c3DrawSeated(img,x,y,h,crop=1){if(!img||!img.complete||!img.naturalWidth)return;const w=h*img.naturalWidth/img.naturalHeight;ctx.drawImage(img,0,0,img.naturalWidth,img.naturalHeight*crop,x-w/2,y-h,w,h*crop);}
function c3AddSeated(add){
 const im=(n,d)=>imgs[n+'_'+d];
 add(258,()=>c3DrawSeated(im('abdu','front'),196,300,82,.75));
 add(259,()=>c3DrawSeated(c3JoniImages.front,250,318,124,.62));
 add(323,()=>c3DrawSeated(im('sergey','right'),156,322,78,.72));
 add(323,()=>c3DrawSeated(im('nikita','left'),292,322,78,.72));
 // names on top of everything so they never overlap the sprites
 add(999,()=>{drawName(196,214,'АБДУГУДБАЙ');drawName(252,190,'ДЖОНИ');drawName(150,240,'СЕРГЕЙ');drawName(298,240,'НИКИТА');});
}
function c3DrawInteriorObjects(){
 const items=[];const add=(y,draw)=>items.push({y,draw});
 add(206,()=>c2Atlas('lrk_kitchen_LRK',16,8,160,67,66,98,240,100));     // kitchen counter with sink and stove
 add(190,()=>c2Atlas('lrk_kitchen_LRK',352,20,32,62,312,96,48,93));      // fridge
 add(196,()=>{c2Atlas('lrk_livingroom_LRK',528,80,32,48,390,100,64,96);   // brick stove (pechka)
  ctx.fillStyle=`rgba(255,160,70,${.10+Math.sin(elapsed*6)*.03})`;ctx.beginPath();ctx.arc(422,170,46,0,Math.PI*2);ctx.fill();});
 add(320,()=>{c2Atlas('lrk_livingroom_LRK',16,160,48,32,176,256,96,64);c3DrawTeaThings();});  // dining table with tea
 add(250,()=>{c2Atlas('lrk_livingroom_LRK',152,144,16,32,190,200,30,60);c2Atlas('lrk_livingroom_LRK',128,144,16,32,236,200,30,60);}); // chairs behind the table
 add(322,()=>c2Atlas('lrk_livingroom_LRK',176,151,16,25,140,272,32,50));
 add(322,()=>c2Atlas('lrk_livingroom_LRK',200,151,16,25,276,272,32,50));
 add(474,()=>c2Atlas('lrk_livingroom_LRK',16,32,48,32,290,410,96,64));    // sofa
 add(166,()=>c2Atlas('br_wardrobes_BR',208,24,48,40,500,106,72,60));     // chest of drawers
 add(196,()=>c2Atlas('lrk_decorations_LRK',16,16,16,46,590,104,32,92));  // floor lamp
 add(196,()=>c2Atlas('br_wardrobes_BR',16,32,48,64,826,100,72,96));      // wardrobe
 // Beds: Sergey's, Abdugudbay's and the big one for Joni.
 const beds=[[16,24,32,56,510,370,64,112],[16,24,32,56,600,370,64,112],[64,24,48,56,790,370,96,112]];
 beds.forEach((b,i)=>add(482,()=>{
  // Sergey sleeps in the first bed; Abdugudbay and Joni sleep in theirs until Nikita arrives.
  const drawBed=()=>c2Atlas('br_beds_BR',...b),rect={x:b[4],y:b[5],w:b[6],h:b[7]};
  if(i===0&&sergeyBedPose){drawInBed(imgs.sergey_front,rect,sergeyBedPose,drawBed,'СЕРГЕЙ');return;}
  if(i===1&&c3Night()&&!c3NikitaIn&&!actors.abdu.visible){drawInBed(imgs.abdu_front,rect,'lying',drawBed,'');return;}
  if(i===2&&c3Night()&&!c3NikitaIn&&!C3_JONI.visible){drawInBed(c3JoniImages.front,rect,'lying',drawBed,'');return;}
  drawBed();
  if(c3Night()&&!c3NikitaIn&&i>0){ctx.fillStyle='#e9eef7';ctx.font='bold 13px Arial';ctx.textAlign='center';const t=elapsed*1.3+i;ctx.globalAlpha=.6+Math.sin(t*2)*.3;ctx.fillText('z',b[4]+b[6]/2+8+Math.sin(t)*4,b[5]+10-(t*10%18));ctx.fillText('Z',b[4]+b[6]/2+18,b[5]-6-(t*8%14));ctx.globalAlpha=1;}}));
 // Characters (feet at y+34; Joni's at y+46*scale). During tea everyone sits at the table.
 if(c3TeaSitting){if(typeof chapter5Active!=='undefined'&&chapter5Active)c5SeatedAdd(add);else c3AddSeated(add);}
 else{
 if(actors.abdu.visible)add(actors.abdu.y+34,()=>drawActor('abdu',actors.abdu));
 if(C3_JONI.visible)add(C3_JONI.y+48,()=>c3DrawJoni(C3_JONI.x,C3_JONI.y,1.05,C3_JONI.dir,C3_JONI.walkPhase,C3_JONI.moving));
 if(c3NikitaIn&&actors.nikita.visible)add(actors.nikita.y+34,()=>drawActor('nikita',actors.nikita));
 if(!sergeyBedPose)add(actors.sergey.y+34,()=>drawActor('sergey',actors.sergey));
 }
 items.sort((a,b)=>a.y-b.y);for(const it of items)it.draw();
 // Night lighting: dark blue room, warm glow from the stove, moonlight through the window.
 if(c3Night()){
  ctx.fillStyle='rgba(8,16,38,.50)';ctx.fillRect(0,0,W,H);
  ctx.save();ctx.globalCompositeOperation='lighter';
  const g=ctx.createRadialGradient(422,170,10,422,170,150);g.addColorStop(0,'rgba(255,150,60,.28)');g.addColorStop(1,'rgba(255,150,60,0)');ctx.fillStyle=g;ctx.fillRect(272,20,300,300);
  const m=ctx.createRadialGradient(748,120,10,748,160,170);m.addColorStop(0,'rgba(150,180,230,.20)');m.addColorStop(1,'rgba(150,180,230,0)');ctx.fillStyle=m;ctx.fillRect(578,30,340,320);
  ctx.restore();
 }
 // Interaction hints inside the house.
 const p=actors.sergey;
 if(c3Knock&&!c3NikitaIn){ctx.fillStyle=`rgba(255,240,190,${.35+Math.sin(elapsed*5)*.25})`;ctx.strokeStyle='rgba(255,240,190,.8)';ctx.lineWidth=3;ctx.strokeRect(696,34,104,68);c3Marker({x:748,y:140},'ОКНО · E');}
 else if(!c3HasSlept&&!c3SleepPending&&!(typeof chapter5Active!=='undefined'&&chapter5Active)&&c3Dist(p,C3_IN.beds)<170)c3Marker({x:600,y:380},'ЛЕЧЬ СПАТЬ · E');
 if(c3NikitaIn&&!c3Tea)c3Marker({x:224,y:270},'ЧАЙ · E');
 if(!c3Night()&&c3Dist(p,C3_IN.door)<140)c3Marker({x:198,y:500},'ВЫЙТИ · E');
}
// Window inspection: a full-screen look through the glass at the figure knocking outside.
function c3DrawWindowLook(){
 ctx.fillStyle='rgba(0,0,0,.92)';ctx.fillRect(0,0,W,H);
 const fx=150,fy=60,fw=660,fh=440;
 ctx.fillStyle='#4a382d';ctx.fillRect(fx-18,fy-18,fw+36,fh+36);
 ctx.fillStyle='#a98b61';ctx.fillRect(fx-8,fy-8,fw+16,fh+16);
 const sky=ctx.createLinearGradient(0,fy,0,fy+fh);sky.addColorStop(0,'#0d1a2c');sky.addColorStop(1,'#22343a');ctx.fillStyle=sky;ctx.fillRect(fx,fy,fw,fh);
 ctx.fillStyle='#c5c7a2';ctx.beginPath();ctx.arc(fx+fw-110,fy+80,26,0,Math.PI*2);ctx.fill();
 // Dark garden silhouettes using the Chapter 1 tree sprite.
 const tree=c3World('tree_2');ctx.save();ctx.beginPath();ctx.rect(fx,fy,fw,fh);ctx.clip();ctx.filter='brightness(.18) saturate(.4)';
 if(tree)for(let i=0;i<6;i++)ctx.drawImage(tree,fx-30+i*125,fy+fh-200-(i%2)*24,150,170);
 ctx.filter='none';ctx.fillStyle='#0d171a';ctx.fillRect(fx,fy+fh-60,fw,60);ctx.restore();
 // The figure: Nikita's real sprite rendered as a black silhouette, knocking (bobbing toward the glass).
 const knock=Math.max(0,Math.sin(elapsed*9))*(Math.sin(elapsed*1.6)>0?1:0);
 ctx.save();ctx.translate(fx+fw*.32,fy+fh-150-knock*4);ctx.scale(3.1,3.1);ctx.filter='brightness(0)';
 drawActor('nikita',{x:0,y:0,dir:'down',visible:true,moving:false,name:''});ctx.restore();
 if(knock>.6){ctx.fillStyle='rgba(235,235,220,.85)';ctx.font='bold 18px Arial';ctx.textAlign='center';ctx.fillText('тук-тук',fx+fw*.32+95,fy+fh-200);}
 // Window cross-bar sits between the two panes, not over the figure.
 ctx.fillStyle='#62472f';ctx.fillRect(fx+fw*.62,fy,16,fh);ctx.fillRect(fx,fy+fh*.2,fw,14);
 ctx.fillStyle='rgba(214,229,225,.14)';ctx.fillRect(fx+30,fy+24,180,5);ctx.fillRect(fx+fw*.66,fy+30,120,4);
 ctx.fillStyle='rgba(10,14,18,.85)';ctx.fillRect(0,0,W,40);
 ctx.fillStyle='#f3e6c8';ctx.font='bold 16px Arial';ctx.textAlign='center';ctx.fillText('За окном кто-то стоит и стучит в стекло… · E — открыть окно',W/2,26);
}
function c3Draw(){
 if(c3Ended){ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);return;}
 if(c3Scene==='banya'){c3DrawBanya();}
 else if(c3Scene==='interior'){
  ctx.save();c3DrawInteriorRoom();c3DrawInteriorObjects();ctx.restore();
  if(c3WindowLook)c3DrawWindowLook();
 }else{
  ctx.save();ctx.translate(Math.round(W/2-c3Camera.x),Math.round(H/2-c3Camera.y));
  c3DrawGround();c3DrawOutdoorObjects();if(typeof c3ExtraMarkers==='function'&&!(typeof chapter5Active!=='undefined'&&chapter5Active))c3ExtraMarkers();
  if(c3Scene==='fields'){
   if(c3Step>=2){c3Marker(C3_OBJECTS.plow,c3Tasks.plowed?'ПОЛЕ ВСПАХАНО':c3Plowing?`ВСПАШКА ${c3PlowRows.size}/9`:'ВЗЯТЬ ПЛУГ · E');c3Marker(C3_OBJECTS.cotton,`ХЛОПОК ${c3Tasks.cotton}/10`);c3Marker(C3_OBJECTS.well,c3Tasks.water?'ОГОРОД ПОЛИТ':c3Bucket?'ВЕДРО У ВАС':'КОЛОДЕЦ · E');if(c3Bucket)c3Marker(C3_GARDEN_DROP,'ПОЛИТЬ ОГОРОД · E');}
  }else if(c3Scene==='lagoon'){
   c3Marker({x:C3_LAGOON.x-C3_LAGOON.rx+40,y:C3_LAGOON.y-20},c3SwimFree?(c3SwimTime<10?'ПЛАВАЕМ':'ВЫЙТИ НА БЕРЕГ · E'):c3Swam?'ЗАВОДЬ':'ИСКУПАТЬСЯ · E');
  }else if(c3Scene==='dacha'){
   if(typeof chapter5Active!=='undefined'&&chapter5Active){}else if(!c3Morning)c3Marker({x:1425,y:2470},'ВОЙТИ В ДОМ · E');else c3Marker({x:640,y:2660},'АВТОБУС ДОМОЙ · E');
  }else if(c3Scene==='orchard'){
   c3Marker(C3_OBJECTS.orchard,`ФРУКТЫ ${c3Fruit}/7`);
  }
  for(const q of C3_SECRETS){if(c3SecretsFound.has(q.label))continue;ctx.fillStyle='rgba(16,25,19,.55)';ctx.font='bold 11px Arial';ctx.textAlign='center';const tw=ctx.measureText(q.label).width+14;ctx.fillRect(q.x-tw/2,q.y-14,tw,18);ctx.fillStyle='#e9e3b8';ctx.fillText(q.label,q.x,q.y);}
  ctx.restore();
  // Time-of-day tint: warm evening at the dacha before sleeping.
  if(c3Scene==='dacha'&&!c3Morning){ctx.fillStyle='rgba(255,120,40,.13)';ctx.fillRect(0,0,W,H);ctx.fillStyle='rgba(20,10,40,.18)';ctx.fillRect(0,0,W,H);}
  else if(c3Scene==='lagoon'&&c3Swam){ctx.fillStyle='rgba(255,140,60,.10)';ctx.fillRect(0,0,W,H);}
 }
 if(c3Scene==='orchard'&&c3FruitWindow>0){ctx.fillStyle='rgba(0,0,0,.18)';ctx.fillRect(0,0,W,H);ctx.fillStyle='#fff2d8';ctx.font='bold 16px Arial';ctx.textAlign='center';ctx.fillText(`ТИХО! ХОЗЯИН МОЖЕТ ВАС ЗАМЕТИТЬ · ${Math.ceil(c3FruitWindow)} с`,W/2,42);}
 if(typeof c3ExtraHUD==='function'&&c3Scene!=='banya'&&!(typeof chapter5Active!=='undefined'&&chapter5Active))c3ExtraHUD();
 // Black transition overlay with an optional caption ("Ночь", "Утро"...).
 if(c3FadePhase){const a=c3FadeAlpha();ctx.fillStyle=`rgba(0,0,0,${a})`;ctx.fillRect(0,0,W,H);
  if(c3FadeCaption){ctx.globalAlpha=a;ctx.fillStyle='#edf0e9';ctx.font='bold 22px Arial';ctx.textAlign='center';ctx.fillText(c3FadeCaption,W/2,H/2);ctx.globalAlpha=1;}}
}
function c3Update(dt){
 if(c3Ended)return;
 if(c3Scene==='interior'&&c3HasSlept&&!c3Knock&&!c3NikitaIn&&!c3WindowLook&&!c3FadePhase){c3NightTimer+=dt;if(c3NightTimer>7){c3Knock=true;sergeyBedPose='sitting';c3WakeT=1.4;playSfx('click');showToast('Тук-тук… Кто-то стучит в окно.',3);c3SetObjective('Подойдите к окну и посмотрите, кто там · E');}}
 if(c3WakeT>0){c3WakeT-=dt;if(c3WakeT<=0){sergeyBedPose=null;actors.sergey.x=545;actors.sergey.y=330;}}
 if(c3FadePhase||c3WindowLook)return;
 if(c3TeaSitting)return;
 if(sergeyBedPose)return;
 if(typeof c3ExtraUpdate==='function'&&c3ExtraUpdate(dt))return;
 const p=c3Actor(),speed=(c3SwimFree?120:185)*p1RunMul()*dt;if(c3SwimFree)c3SwimTime+=dt;let dx=0,dy=0;
 if(keys.w||keys.arrowup)dy--;if(keys.s||keys.arrowdown)dy++;if(keys.a||keys.arrowleft)dx--;if(keys.d||keys.arrowright)dx++;
 if(dx||dy){
  const n=Math.hypot(dx,dy),mx=dx/n*speed,my=dy/n*speed;
  // Collision is tested at the feet; slide along walls by resolving each axis separately.
  if(!c3Blocked(p.x+mx,p.y+30))p.x+=mx;
  if(!c3Blocked(p.x,p.y+30+my))p.y+=my;
  if(c3Scene!=='interior'){p.x=clamp(p.x,30,C3_WORLD.w-30);p.y=clamp(p.y,80,C3_WORLD.h-40);}
  p.moving=true;p.walkPhase=(p.walkPhase||0)+dt*9;p.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');
 }
 if(c3Scene==='fields'&&c3Plowing){
  const inPlot=p.x>=1430&&p.x<=2320&&p.y>=535&&p.y<=1165;
  if(inPlot&&dx){
   const row=Math.max(0,Math.min(8,Math.floor((p.y-535)/72)));
   if(c3PlowLastX&&c3PlowLastX.row===row)c3PlowTravel+=Math.abs(p.x-c3PlowLastX.x);
   else c3PlowTravel=0;
   c3PlowLastX={x:p.x,row};
   if(c3PlowTravel>=760&&!c3PlowRows.has(row)){
    c3PlowRows.add(row);c3PlowTravel=0;showToast(`Вспахано рядов: ${c3PlowRows.size}/9`,1.2);
    if(c3PlowRows.size>=9){c3Tasks.plowed=true;c3Plowing=false;c3PlowLastX=null;playSfx('pickup');showToast('Поле полностью вспахано!',2.5);c3CheckTasks();}
   }
  }else if(!inPlot){c3PlowLastX=null;c3PlowTravel=0;}
 }
 // Companions walk with Sergey outdoors, and walk to their places indoors, instead of teleporting.
 if(c3Scene==='lagoon'||c3Scene==='dacha'){const bl=(x,y)=>c3Blocked(x,y+30);npcFollow(actors.abdu,p,0,dt,bl);npcFollow(C3_JONI,p,1,dt,(x,y)=>c3Blocked(x,y+(c3SwimFree?30:58)));if(c3Morning&&actors.nikita.visible)npcFollow(actors.nikita,p,2,dt,bl);}
 if(c3Scene==='interior')c3UpdateWalkers(dt);
 if(c3Scene==='interior')c3Camera={x:W/2,y:H/2};
 else{c3Camera.x+=(clamp(p.x,W/2,C3_WORLD.w-W/2)-c3Camera.x)*Math.min(1,dt*5);c3Camera.y+=(clamp(p.y,H/2,C3_WORLD.h-H/2)-c3Camera.y)*Math.min(1,dt*5);}
 if(c3Scene==='orchard'&&c3FruitWindow>0){
  c3FruitWindow-=dt;c3StealthClock+=dt;c3Farmer.phase+=dt;
  const nx=3600+Math.sin(c3Farmer.phase*.42)*170,ny=2390+Math.sin(c3Farmer.phase*.65)*170;
  {const vx=nx-c3Farmer.x,vy=ny-c3Farmer.y,vl=Math.hypot(vx,vy);if(vl>.01){c3Farmer.fx=vx/vl;c3Farmer.fy=vy/vl;}}
  c3Farmer.dx=nx>=c3Farmer.x?1:-1;c3Farmer.walk+=dt;c3Farmer.x=nx;c3Farmer.y=ny;
  if(c3FarmerSees(p)&&!c3FruitDone){c3Caught=true;c3FruitDone=true;c3FruitWindow=0;c3Dialogue('fruitFail',()=>c3FinishFruit());}
  else if(c3FruitWindow<=0&&!c3FruitDone){c3Caught=true;c3FruitDone=true;c3Dialogue('fruitFail',()=>c3FinishFruit());}
 }
}
// Scripted indoor walks: each walker follows a list of waypoints (e.g. through the doorway in the partition).
let c3Walkers=[];
function c3WalkTo(a,pts){c3Walkers=c3Walkers.filter(w=>w.a!==a);c3Walkers.push({a,pts:pts.slice()});}
function c3UpdateWalkers(dt){for(const w of c3Walkers){if(!w.pts.length){w.a.moving=false;continue;}const [tx,ty]=w.pts[0];const off=w.a===C3_JONI?48:30;if(npcStepTo(w.a,tx,ty,dt,140,(x,y)=>c3InteriorBlocked(x,y+off)))w.pts.shift();}c3Walkers=c3Walkers.filter(w=>w.pts.length||w.a.moving);}
function c3FinishFruit(){
 c3Transition(()=>{
  c3Scene='dacha';c3Morning=true;actors.sergey.x=1425;actors.sergey.y=2600;actors.abdu.x=1320;actors.abdu.y=2580;C3_JONI.x=1560;C3_JONI.y=2570;actors.nikita.visible=true;actors.nikita.x=1360;actors.nikita.y=2660;
  c3Camera={x:1425,y:2600};
  c3SetObjective('Идите к автобусу на южной дороге · E — уехать домой');
  showToast(c3Caught?'Не удалось собрать фрукты. Пора домой.':'Фрукты собраны. Пора домой.',3);
 });
}
function c3CheckTasks(){
 if(!(c3Tasks.plowed&&c3Tasks.cotton>=10&&c3Tasks.water)||c3Step!==2)return;
 c3Step=3;
 c3Dialogue('tasksDone',()=>c3Transition(()=>{
  const p=c3Actor();c3Scene='lagoon';p.x=2760;p.y=1660;p.dir='right';actors.abdu.x=2700;actors.abdu.y=1590;C3_JONI.x=2690;C3_JONI.y=1740;C3_JONI.dir='right';
  c3Camera={x:2900,y:1650};c3SetObjective('Подойдите к воде и искупайтесь · E');
 },'Речка · заводь'));
}
function c3Interact(){
 if(c3Ended)return;
 if(typeof c3ExtraInteract==='function'&&c3ExtraInteract())return;
 const p=c3Actor();
 if(c3Scene!=='interior'){const secret=C3_SECRETS.find(q=>!c3SecretsFound.has(q.label)&&c3Dist(p,q)<95);if(secret){c3SecretsFound.add(secret.label);showToast(secret.text,4.2);playSfx('pickup');return;}}
 if(c3Scene==='fields'){
  if(c3Step===0&&c3Dist(p,actors.abdu)<140){c3Dialogue('abdu',()=>{c3Step=1;c3SetObjective('Познакомьтесь с Джони · E');});return;}
  if(c3Step===1&&c3Dist(p,C3_JONI)<155){c3Dialogue('joni',()=>{c3Step=2;c3SetObjective('Возьмите плуг и пройдите все 9 рядов, соберите 10 коробочек хлопка, наберите ведро воды и полейте огород');});return;}
  if(c3Step>=2&&!c3Tasks.plowed&&c3Dist(p,C3_OBJECTS.plow)<135){
   c3Plowing=!c3Plowing;c3PlowLastX=null;c3PlowTravel=0;
   showToast(c3Plowing?'Взяли плуг. Пройдите вдоль всех рядов хлопка.':'Работу с плугом приостановили.',2.4);
   return;
  }
  if(c3Step>=2&&c3Tasks.cotton<10){let cottonIndex=-1,cottonDist=92;C3_COTTON_POINTS.forEach((q,i)=>{const d=c3Dist(p,q);if(!c3CottonTaken.has(i)&&d<cottonDist){cottonIndex=i;cottonDist=d;}});if(cottonIndex>=0){c3CottonTaken.add(cottonIndex);c3Tasks.cotton++;playSfx('pickup');showToast(`Хлопок собран: ${c3Tasks.cotton}/10`,1.3);c3CheckTasks();return;}}
  if(c3Step>=2&&!c3Tasks.water&&!c3Bucket&&c3Dist(p,C3_OBJECTS.well)<120){c3Bucket=true;playSfx('pickup');showToast('Ведро набрано. Отнесите его на огород и полейте грядки.',2.6);return;}
  if(c3Step>=2&&c3Bucket&&c3Dist(p,C3_GARDEN_DROP)<130){c3Bucket=false;c3Tasks.water=true;playSfx('pickup');showToast('Огород полит.',2);c3CheckTasks();return;}
 }else if(c3Scene==='lagoon'){
  const L=C3_LAGOON,edge=((p.x-L.x)/L.rx)**2+((p.y+30-L.y)/L.ry)**2;
  if(edge<1.5&&!c3Swam){c3Swam=true;c3Dialogue('lagoon',()=>c3Transition(()=>{
   c3SwimFree=true;c3SwimTime=0;p.x=3080;p.y=1610;p.dir='right';actors.abdu.x=3190;actors.abdu.y=1570;C3_JONI.x=3250;C3_JONI.y=1690;
   c3SetObjective('Поплавайте в заводи вместе со всеми · E у берега — выйти');
  },'Купание в заводи'));return;}
  if(c3SwimFree){
   if(c3SwimTime<10){showToast('Вода отличная, поплавайте ещё немного!',1.6);return;}
   if(edge<.4){showToast('Подплывите ближе к берегу, чтобы выйти.',1.8);return;}
   c3Dialogue('afterSwim',()=>c3Transition(()=>{
   c3SwimFree=false;c3Scene='dacha';p.x=1430;p.y=2700;p.dir='up';actors.abdu.x=1330;actors.abdu.y=2640;C3_JONI.x=1560;C3_JONI.y=2620;C3_JONI.dir='left';c3Camera={x:1430,y:2650};c3NightTimer=0;c3SetObjective('Войдите в дом Джони · E у двери');
  },'Вечер · дача Джони'));return;}
 }else if(c3Scene==='dacha'){
  if(c3Morning&&c3Dist(p,C3_OBJECTS.bus)<150){c3Dialogue('ending',()=>c3Transition(()=>{c3Ended=true;$('chapter2-ending').style.display='none';$('ending-card').style.display='flex';$('ending-card').querySelector('h2').textContent='Глава 3 завершена';$('ending-card').querySelector('p').textContent='Сергей, Никита, Абдугудбай и Джони возвращаются домой.';$('continue-chapter2').style.display='none';$('continue-chapter4').style.display='';$('continue-other').style.display='none';$('continue-chapter5').style.display='none';},'Автобус увозит ребят домой'));return;}
  if(!c3Morning&&c3Dist(p,C3_OBJECTS.dachaDoor)<150){c3Transition(()=>{c3Scene='interior';p.x=198;p.y=440;p.dir='up';actors.abdu.x=330;actors.abdu.y=330;actors.abdu.dir='left';C3_JONI.x=560;C3_JONI.y=262;C3_JONI.dir='down';c3Camera={x:W/2,y:H/2};c3SetObjective('Осмотритесь в доме. Кровати — в спальне справа.');});return;}
 }else if(c3Scene==='interior'){
  if(c3WindowLook&&!c3NikitaIn){c3WindowLook=false;c3NikitaIn=true;actors.nikita.visible=true;actors.nikita.x=748;actors.nikita.y=200;actors.nikita.dir='down';p.x=700;p.y=250;p.dir='right';
   c3Dialogue('nikita',()=>{actors.abdu.visible=true;C3_JONI.visible=true;actors.abdu.x=632;actors.abdu.y=340;C3_JONI.x=838;C3_JONI.y=318;c3WalkTo(actors.abdu,[[520,320],[440,315],[330,340]]);c3WalkTo(C3_JONI,[[700,300],[520,300],[420,262]]);c3WalkTo(actors.nikita,[[600,232],[520,300],[430,300],[316,232]]);c3SetObjective('Все проснулись. Идите к столу пить чай · E');});return;}
  if(c3Knock&&!c3NikitaIn&&c3Dist(p,C3_IN.window)<150){c3WindowLook=true;clearKeys();c3SetObjective('За стеклом кто-то стоит · E — открыть окно');return;}
  if(!c3SleepPending&&!c3HasSlept&&c3Dist(p,C3_IN.beds)<170){c3SleepPending=true;sergeyBedPose='lying';showToast('Все устраиваются на ночь.',2.5);c3Transition(()=>{
   c3SleepPending=false;c3HasSlept=true;c3NightTimer=0;p.x=545;p.y=330;p.dir='down';sergeyBedPose='lying';actors.abdu.visible=false;C3_JONI.visible=false;
   $('clock').textContent='02:40 · ДАЧА';c3SetObjective('Сергей проснулся среди ночи. За окном тихо шелестят деревья...');
  },'Ночь');return;}
  if(c3NikitaIn&&!c3Tea&&c3Dist(p,C3_IN.table)<150){c3Tea=true;c3TeaSitting=true;c3Walkers=[];clearKeys();c3Dialogue('tea',()=>{c3Dialogue('morning',()=>c3Transition(()=>{c3TeaSitting=false;c3Morning=true;c3Scene='orchard';p.x=3200;p.y=2400;p.dir='right';actors.abdu.x=3120;actors.abdu.y=2340;actors.abdu.visible=true;C3_JONI.x=3110;C3_JONI.y=2470;C3_JONI.visible=true;actors.nikita.visible=true;actors.nikita.x=3200;actors.nikita.y=2300;c3Camera={x:3300,y:2400};c3FruitWindow=150;c3StealthClock=0;$('clock').textContent='07:10 · САД';c3SetObjective('Соберите 7 фруктов в соседском саду. Хозяин видит перед собой — прячьтесь за деревьями');},'Утро'));});return;}
  if(!c3Night()&&c3Dist(p,C3_IN.door)<120){c3Transition(()=>{c3Scene='dacha';p.x=1425;p.y=2560;p.dir='down';actors.abdu.x=1330;actors.abdu.y=2640;C3_JONI.x=1560;C3_JONI.y=2620;c3Camera={x:1425,y:2560};c3SetObjective('Вы вышли во двор. Вернитесь в дом, когда будете готовы ко сну.');});return;}
 }else if(c3Scene==='orchard'){
  if(c3FruitWindow>0){let best=-1,bestD=110;C3_FRUIT_TREES.forEach((t,i)=>{const d=c3Dist(p,{x:t.x,y:t.y+40});if(!c3FruitTaken.has(i)&&d<bestD){best=i;bestD=d;}});if(best>=0){c3FruitTaken.add(best);c3Fruit++;playSfx('pickup');showToast(`Фрукты: ${c3Fruit}/7`,1);if(c3Fruit>=7){c3FruitDone=true;c3FruitWindow=0;c3Caught=false;c3Dialogue('fruitSuccess',()=>c3FinishFruit());}}else showToast('Подойдите к дереву с оставшимися фруктами.',1.5);}
 }
}
function c3UpdateHint(){
 let h='WASD / стрелки — движение · E — взаимодействовать';
 if(c3Scene==='fields')h=c3Step===0?'Подойдите к Абдугудбаю · E':c3Step===1?'Познакомьтесь с Джони · E':`Задания: вспашка ${c3Tasks.plowed?'✓':c3PlowRows.size+'/9'} · хлопок ${c3Tasks.cotton}/10 · вода ${c3Tasks.water?'✓':c3Bucket?'несём':'○'}`;
 else if(c3Scene==='lagoon')h=c3SwimFree?(c3SwimTime<10?'Плавайте по заводи · WASD':'У берега · E — выйти из воды'):'Подойдите к воде и искупайтесь · E';
 else if(c3Scene==='banya')h='ПРОБЕЛ — вдох, когда белая метка в зелёной зоне';
 else if(c3Scene==='dacha')h=c3Morning?'Идите к автобусу на юге карты · E':'Войдите в дом · E у двери · баня справа — по желанию';
 else if(c3Scene==='interior')h=c3WindowLook?'За стеклом тёмный силуэт · E — открыть окно':c3Knock&&!c3NikitaIn?'Подойдите к окну в спальне · E':c3NikitaIn&&!c3Tea?'Идите к столу на кухне пить чай · E':c3SleepPending?'Сергей засыпает...':c3HasSlept?'Ночь. Тихо шелестят деревья...':'Кровати — в спальне справа (E) · выход — внизу слева';
 else if(c3Scene==='orchard')h=`Соберите фрукты с семи разных деревьев. Прячьтесь за деревьями от взгляда хозяина · ${c3Fruit}/7`;
 const secret=c3Scene!=='interior'&&C3_SECRETS.find(q=>!c3SecretsFound.has(q.label)&&c3Dist(c3Actor(),q)<105);if(secret)h+=' · E — осмотреть: '+secret.label;
 $('hint').textContent=h;
}
