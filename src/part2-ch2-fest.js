// Part 2 · Chapter 2: the festival and the cafe inside (prefix p22).
// Sprites come from Part 1: trees, shrubs, flowers, lamps, benches, market stalls (assets/world), shop facades
// (c2DrawShopFacade, chapter 2) and furniture from the chapter 2 interior atlases.
// Side quests (optional, drafts): cotton candy for Diana, the shooting gallery, Abdu's lost cap.
'use strict';
const P22_F={w:2000,h:1400,stage:{x:760,y:170,w:480,h:260},steps:{x:1000,y:478},
 cafe:{x:140,y:430,w:380,h:170,label:'КАФЕ'},tent:{x:1470,y:440,w:350,h:160,label:'КОСТЮМЫ'},bus:{x:300,y:1180}};
P22_F.cafeDoor={x:P22_F.cafe.x+P22_F.cafe.w-40,y:P22_F.cafe.y+P22_F.cafe.h+8};
P22_F.tentDoor={x:P22_F.tent.x+P22_F.tent.w-40,y:P22_F.tent.y+P22_F.tent.h+8};
const P22_STALLS=[{id:'candy',x:650,y:1060,label:'САХАРНАЯ ВАТА'},{id:'tir',x:1350,y:1060,label:'ТИР'},{id:'shashlik',x:1720,y:960,label:'ШАШЛЫК'}];
const P22_CAP={x:1880,y:780};
// trees, shrubs, flowers, lamps, benches: one fixed layout (seeded)
const P22_DECOR=(()=>{const d=[];let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 const trees=['tree_1','tree_2','tree_3','town_tree','soviet_tree_poplar_1','soviet_tree_birch_1'];
 for(let x=70;x<1960;x+=150)if(x<660||x>1340)d.push({k:trees[Math.floor(r()*trees.length)],x:x+r()*40,y:150+r()*50,tree:true});
 for(let y=330;y<1180;y+=150){if(y<380||y>660)d.push({k:trees[Math.floor(r()*4)],x:55+r()*25,y,tree:true});if(y<380||y>660)d.push({k:trees[Math.floor(r()*4)],x:1945-r()*25,y:y+40,tree:true});}
 for(const [x,y] of [[460,880],[1540,880],[460,1150],[1560,1180],[700,330],[1300,330]])d.push({k:trees[Math.floor(r()*3)],x,y,tree:true});
 for(const [x,y] of [[560,470],[560,760],[1440,470],[1440,760],[560,1170],[1440,1170],[880,470],[1120,470]])d.push({k:'town_lamp',x,y,lamp:true});
 for(const [x,y] of [[640,820],[1360,820],[760,1150],[1240,1150]])d.push({k:'town_bench',x,y,bench:true});
 for(const [x,y] of [[700,820],[1300,820]])d.push({k:'town_trash',x,y,small:true});
 for(const [x,y] of [[170,640],[250,640],[1500,650],[1580,650],[600,440],[1400,440],[620,1190],[1380,1190]])d.push({k:'shrub',x,y,shrub:true});
 for(const [x,y] of [[175,628],[1495,628]])d.push({k:'town_flower_pot',x:x+250,y:y+6,small:true});
 const free=(x,y)=>!(x>500&&x<1500&&y>440&&y<1200)&&!(x>220&&x<560&&y>1060)&&y<1230&&!(x>700&&x<1300&&y<470);
 for(let i=0;i<160;i++){const x=40+r()*1920,y=140+r()*1090;if(!free(x,y))continue;d.push({k:['wildflower_1','wildflower_2','wildflower_3','sunflower','grass_tuft','grass_tuft'][Math.floor(r()*6)],x,y,flat:true});}
 return d;})();
const P22_CROWD=(()=>{const c=[];let s=5;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 for(let i=0;i<22;i++)c.push({look:TOWNSFOLK_LOOKS[i%TOWNSFOLK_LOOKS.length],x:800+r()*400,y:560+r()*230,ph:r()*6});return c;})();
function p22Img(k){return worldImgs[k]||(typeof chapter2Imgs!=='undefined'&&chapter2Imgs[k]);}
function p22DecorSize(d){const im=p22Img(d.k);if(!p2ImgOk(im))return null;const sc=d.k.startsWith('soviet_tree_poplar')?1.3:d.k.startsWith('soviet_tree_birch')?1.6:d.flat?.8:1;return {im,w:im.naturalWidth*sc,h:im.naturalHeight*sc};}
function p22FestBlocked(x,y){
 const fy=y+P21_FEET,F=P22_F,S=F.stage;
 if(x<30||x>F.w-30||fy<150||fy>F.h-20)return true;
 if(fy>1236&&fy<1252&&(x<240||x>560))return true; // fence along the road
 if(x>S.x-40&&x<S.x+S.w+40&&fy<S.y+S.h+22)return true;
 for(const b of [F.cafe,F.tent])if(x>b.x&&x<b.x+b.w&&fy>b.y&&fy<b.y+b.h+4)return true;
 for(const s of P22_STALLS)if(x>s.x-92&&x<s.x+92&&fy>s.y-60&&fy<s.y+2)return true;
 for(const d of P22_DECOR){if(d.flat)continue;const r=d.tree?16:d.bench?0:d.shrub?26:d.lamp?8:12;
  if(d.bench){if(x>d.x-44&&x<d.x+44&&fy>d.y-14&&fy<d.y+2)return true;continue;}
  if(Math.hypot(x-d.x,(fy-d.y)*(d.shrub?1.6:1))<r)return true;}
 if(p22.stage==='fest')for(const c of P22_CROWD)if(Math.hypot(x-c.x,fy-c.y-33)<14)return true;
 return false;
}
function p22EnterFest(){
 p22.scene='fest';p2.night=0;p21=null;
 const n=actors.nikita;n.x=P22_F.bus.x;n.y=P22_F.bus.y-40;n.dir='up';p22.cam={x:n.x,y:n.y};
 p22.crew=[p22Hero('sergey','СЕРГЕЙ',n.x-40,n.y+40),p22Hero('rusya','РУСЯ',n.x+40,n.y+40),p22Hero('abdu','АБДУГУДБАЙ',n.x-80,n.y+60),p22Hero('joni','ДЖОНИ',n.x+80,n.y+60)];
 p22.npc={diana:p22Hero('diana','ДИАНА',560,1110,'left')};
 p22.step='diana';p22.costumes=false;p22.bus={x:P22_F.bus.x,t:0};
 p22.side={candy:0,carry:false,tir:'',cap:'',tirGame:null};
 $('clock').textContent='13:20 · ФЕСТИВАЛЬ';
}
function p22OnStage(){
 const all=[actors.nikita,...p22.crew],S=P22_F.stage;
 all.forEach((a,i)=>{a.x=S.x+70+i*(S.w-140)/(all.length-1);a.y=S.y+S.h-80;a.dir='down';a.moving=false;});
}
// ---------- cafe inside ----------
const P22_CAFE={w:960,h:640,door:{x:480,y:560},seat:{x:690,y:330},room:{id:'cafe',x:40,y:40,w:880,h:560,wall:[16,16],wains:[80,48],floor:[80,192]}};
// who sits where: behind the long table (facing down) and at its ends
const P22_CAFE_SEATS=[{x:330,y:300},{x:420,y:300},{x:510,y:300},{x:600,y:300},{x:262,y:350},{x:670,y:350}];
function p22EnterCafe(){
 p22.scene='cafe';p22.step='cafeSit';const n=actors.nikita;n.x=P22_CAFE.door.x;n.y=P22_CAFE.door.y-50;n.dir='up';n.visible=true;
 p22.hcam={x:n.x,y:n.y};p22.cafeSeated=false;p22.food=0;
 p22.waiter={x:150,y:170,dir:'down'};
}
function p22CafeBlocked(x,y){
 const fy=y+P21_FEET,R=P22_CAFE.room;
 if(x<R.x+20||x>R.x+R.w-20||fy<R.y+P21_FACE+10||fy>R.y+R.h-6)return true;
 if(x>R.x&&x<R.x+250&&fy<R.y+150)return true;            // counter
 if(x>290&&x<650&&fy>290&&fy<380)return true;            // long table
 if(x>740&&x<870&&fy>420&&fy<520)return true;            // small table
 if(x>740&&x<870&&fy>160&&fy<250)return true;
 return false;
}
function p22DrawCafe(){
 const n=actors.nikita,c=p22.hcam;ctx.fillStyle='#1f1a16';ctx.fillRect(0,0,W,H);
 ctx.save();ctx.translate(Math.round(W/2-c.x),Math.round(H/2-c.y));
 const R=P22_CAFE.room;p21DrawRoom(R);
 ctx.fillStyle='#4b3a2c';ctx.fillRect(R.x-16,R.y-16,R.w+32,16);ctx.fillRect(R.x-16,R.y,16,R.h);ctx.fillRect(R.x+R.w,R.y,16,R.h);
 ctx.fillRect(R.x-16,R.y+R.h,P22_CAFE.door.x-50-R.x+16,16);ctx.fillRect(P22_CAFE.door.x+50,R.y+R.h,R.x+R.w+16-P22_CAFE.door.x-50,16);
 p21Window(400,44);p21Window(620,44);
 c2Atlas('lrk_livingroom_LRK',16,336,64,32,300,410,384,128);   // rug under the tables
 const L=[],at=(y,f)=>L.push({y,draw:f});
 at(166,()=>c2Atlas('lrk_kitchen_LRK',16,8,160,67,R.x+10,62,240,100));          // counter
 at(158,()=>c2Atlas('lrk_kitchen_LRK',352,20,32,62,R.x+260,62,48,93));          // fridge
 at(158,()=>c2Atlas('lrk_livingroom_LRK',432,80,32,48,860,62,64,96));            // shelf
 at(130,()=>c2Atlas('lrk_decorations_LRK',80,80,16,31,340,68,32,62));
 at(150,()=>c2Atlas('lrk_decorations_LRK',16,16,16,46,R.x+R.w-40,R.y+R.h-100,32,92));
 at(150,()=>c2Atlas('lrk_decorations_LRK',16,16,16,46,R.x+8,R.y+R.h-100,32,92));
 // small tables for other guests
 for(const [x,y] of [[750,170],[750,430]])at(y+72,()=>{c2Atlas('lrk_livingroom_LRK',152,144,16,32,x-26,y+4,32,64);c2Atlas('lrk_livingroom_LRK',16,160,48,32,x,y,112,72);c2Atlas('lrk_livingroom_LRK',128,144,16,32,x+108,y+4,32,64);});
 at(250,()=>drawTownsperson('grandpa',805,195,{dir:'down'}));at(510,()=>drawTownsperson('villager_b',805,455,{dir:'down'}));
 // the friends behind the long table
 const crew=p22.crew,seated=p22.step!=='cafeSit'||p22.cafeSeated;
 const who=[...crew.map(a=>a.key),'nikita'];
 at(340,()=>{for(let i=0;i<who.length;i++){const k=who[i];if(k==='nikita'&&!p22.cafeSeated)continue;const s=P22_CAFE_SEATS[i];p22DrawSeated(k,s.x,s.y);}});
 at(372,()=>{c2Atlas('lrk_livingroom_LRK',16,160,48,32,300,300,176,80);c2Atlas('lrk_livingroom_LRK',16,160,48,32,476,300,176,80);p22DrawFood();});
 if(p22.waiter)at(p22.waiter.y+33,()=>drawTownsperson('villager_a',p22.waiter.x,p22.waiter.y,{dir:p22.waiter.dir}));
 if(n.visible)at(n.y+P21_FEET,()=>p22DrawHero({...n,key:'nikita',name:'НИКИТА'}));
 L.sort((a,b)=>a.y-b.y);for(const l of L)l.draw();
 // exit door in the bottom wall
 ctx.fillStyle='#2b1d17';ctx.fillRect(P22_CAFE.door.x-50,R.y+R.h-2,100,20);ctx.fillStyle='#7a5434';ctx.fillRect(P22_CAFE.door.x-44,R.y+R.h+2,88,12);
 if(!dialogueOpen){const near=(p,r)=>p21Near(n,p,r);
  if(p22.step==='cafeSit'&&!p22.cafeSeated&&near(P22_CAFE.seat,150))p21Marker(P22_CAFE.seat.x,P22_CAFE.seat.y-40,'СЕСТЬ · E');
  if(p22.step==='costume'&&near(P22_CAFE.door,140))p21Marker(P22_CAFE.door.x,P22_CAFE.door.y-60,'ВЫЙТИ · E');}
 ctx.restore();
}
function p22DrawSeated(k,x,y){
 if(k==='diana'){p2DrawCharSitting('diana',x,y,74);drawName(x,y-70,p22DianaName());return;}
 if(k==='joni'){const im=c3JoniImages&&c3JoniImages.front;c6DrawSitting(im,x,y,140);drawName(x,y-122,'ДЖОНИ');return;}
 c6DrawSitting(imgs[k+'_front'],x,y,74);drawName(x,y-70,({sergey:'СЕРГЕЙ',rusya:'РУСЯ',abdu:'АБДУГУДБАЙ',nikita:'НИКИТА'})[k]||'');
}
// the whole menu three times and ten liters of oil, in front of Diana
function p22DrawFood(){
 if(!p22.food)return;const plates=Math.min(18,Math.floor(p22.food*18));
 for(let i=0;i<plates;i++){const x=320+(i%9)*36,y=320+Math.floor(i/9)*22;ctx.fillStyle='#f1faee';ctx.beginPath();ctx.ellipse(x,y,14,6,0,0,Math.PI*2);ctx.fill();ctx.fillStyle=['#e9a23b','#c0392b','#7fb069','#d4a373'][i%4];ctx.beginPath();ctx.ellipse(x,y-2,9,4,0,0,Math.PI*2);ctx.fill();}
 const bottles=Math.min(10,Math.floor(p22.food*10));
 for(let i=0;i<bottles;i++){const x=520+(i%5)*22,y=352+Math.floor(i/5)*16;ctx.fillStyle='rgba(240,200,60,.9)';ctx.fillRect(x-5,y-22,10,22);ctx.fillStyle='#2f6f3e';ctx.fillRect(x-3,y-28,6,6);ctx.fillStyle='rgba(255,255,255,.4)';ctx.fillRect(x-4,y-20,2,16);}
}
// ---------- festival drawing ----------
function p22DrawFest(){
 const cam=p22.cam,F=P22_F,S=F.stage;
 ctx.fillStyle='#2f4a2a';ctx.fillRect(0,0,W,H);ctx.save();ctx.translate(Math.round(W/2-cam.x),Math.round(H/2-cam.y));
 textureRect('grass_tile',0,0,F.w,F.h,'#5f8f45');
 textureRect('cobble_tile',520,460,960,740,'#9a8f80');
 textureRect('path_tile',240,1100,300,150,'#b59a6a');textureRect('path_tile',140,F.cafe.y+F.cafe.h,380,60,'#b59a6a');textureRect('path_tile',1470,F.tent.y+F.tent.h,350,60,'#b59a6a');
 textureRect('path_tile',420,650,100,460,'#b59a6a');textureRect('path_tile',1480,650,100,400,'#b59a6a');
 textureRect('asphalt_tile',0,1250,F.w,F.h-1250,'#3b3b3b');ctx.fillStyle='rgba(255,255,255,.7)';for(let x=20;x<F.w;x+=90)ctx.fillRect(x,1322,46,5);
 for(const d of P22_DECOR)if(d.flat){const s=p22DecorSize(d);if(s)ctx.drawImage(s.im,d.x-s.w/2,d.y-s.h,s.w,s.h);}
 for(const [x1,x2,y] of [[540,1460,520],[540,1460,700]]){ctx.strokeStyle='#3a2a1f';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x1,y);ctx.quadraticCurveTo((x1+x2)/2,y+40,x2,y);ctx.stroke();
  for(let i=1;i<24;i++){const t=i/24,x=x1+(x2-x1)*t,yy=y+40*t*(1-t)*2;ctx.fillStyle=P22_LANE_COL[i%4];ctx.beginPath();ctx.moveTo(x-7,yy);ctx.lineTo(x+7,yy);ctx.lineTo(x,yy+14);ctx.closePath();ctx.fill();}}
 const L=[],at=(y,f)=>L.push({y,draw:f});
 at(S.y+60,p22DrawStage);
 for(const b of [F.cafe,F.tent])at(b.y+b.h,()=>{c2DrawShopRoof(b);c2DrawShopFacade(b);});
 for(const s of P22_STALLS)at(s.y,()=>{const im=worldImgs.town_market_stall;if(p2ImgOk(im))ctx.drawImage(im,s.x-96,s.y-126,192,126);
  uiPanel(s.x-70,s.y-150,140,22,8);ctx.fillStyle='#3a2a1f';ctx.font='900 11px "Trebuchet MS",Arial';ctx.textAlign='center';ctx.fillText(s.label,s.x,s.y-135);});
 at(1250,()=>{const im=worldImgs.fence_h;if(!p2ImgOk(im))return;for(let x=0;x<F.w;x+=160)if(x+160<=240||x>=560)ctx.drawImage(im,x,1228,160,26);});
 for(const d of P22_DECOR)if(!d.flat)at(d.y,()=>{const s=p22DecorSize(d);if(!s)return;if(d.tree){ctx.fillStyle='rgba(0,0,0,.22)';ctx.beginPath();ctx.ellipse(d.x+4,d.y,s.w*.3,8,0,0,Math.PI*2);ctx.fill();}ctx.drawImage(s.im,d.x-s.w/2,d.y-s.h+(d.tree?8:2),s.w,s.h);});
 if(p22.side&&p22.side.cap===''&&p22.stage==='fest')at(P22_CAP.y,()=>{ctx.fillStyle='#1b1b1b';ctx.beginPath();ctx.ellipse(P22_CAP.x,P22_CAP.y-6,12,7,0,Math.PI,0);ctx.fill();ctx.fillRect(P22_CAP.x-2,P22_CAP.y-7,18,4);});
 if(p22.stage==='fest')for(const c of P22_CROWD)at(c.y+33,()=>drawTownsperson(c.look,c.x,c.y+Math.abs(Math.sin(elapsed*4+c.ph))*-3,{dir:'up'}));
 if(p22.bus)at(F.bus.y+120,()=>drawBus(p22.bus.x,1300,.8));
 const n=actors.nikita;if(n.visible)at(n.y+P21_FEET,()=>{p22DrawHero({...n,key:'nikita',name:'НИКИТА'});if(p22.side&&p22.side.carry)p22DrawCandy(n.x+16,n.y-6);});
 for(const a of p22.crew)at(a.y+P21_FEET,()=>p22DrawHero(a));
 for(const a of Object.values(p22.npc))at(a.y+P21_FEET,()=>p22DrawHero(a));
 if(p22.stage==='rhythm')for(const c of P22_CROWD)at(c.y+33,()=>drawTownsperson(c.look,c.x,c.y-Math.abs(Math.sin(elapsed*8+c.ph))*6,{dir:'up'}));
 L.sort((a,b)=>a.y-b.y);for(const l of L)l.draw();
 if(!dialogueOpen&&p22.stage==='fest'&&!p22.side.tirGame)p22FestPrompts();
 ctx.restore();
 if(p22.stage==='rhythm')p22RhythmDraw();
 if(p22.side&&p22.side.tirGame)p22TirDraw();
}
function p22DrawCandy(x,y){ctx.fillStyle='#8a5a32';ctx.fillRect(x-1,y,2,16);ctx.fillStyle='#ffb3d9';ctx.beginPath();ctx.arc(x,y-4,9,0,Math.PI*2);ctx.fill();ctx.fillStyle='#ffd6ec';ctx.beginPath();ctx.arc(x-3,y-7,4,0,Math.PI*2);ctx.fill();}
function p22DrawStage(){
 const S=P22_F.stage,t=elapsed;
 // back wall and red curtains
 c2FillPattern('town_wall_tile',S.x,S.y-60,S.w,140,'#d9cfb8');ctx.fillStyle='rgba(20,14,30,.55)';ctx.fillRect(S.x,S.y-60,S.w,140);
 for(let i=0;i<12;i++){const x=S.x+i*S.w/12,g=ctx.createLinearGradient(x,0,x+S.w/12,0);g.addColorStop(0,'#5c0f1a');g.addColorStop(.5,'#a3202e');g.addColorStop(1,'#5c0f1a');ctx.fillStyle=g;ctx.fillRect(x,S.y-30,S.w/12,110);}
 for(let i=0;i<8;i++){ctx.fillStyle=P22_LANE_COL[i%4];ctx.globalAlpha=.5+.5*Math.abs(Math.sin(t*3+i));ctx.beginPath();ctx.arc(S.x+30+i*(S.w-60)/7,S.y-44,9,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;
 uiPanel(S.x+S.w/2-120,S.y-20,240,34);ctx.fillStyle='#3a2a1f';ctx.font='900 18px "Trebuchet MS",Arial';ctx.textAlign='center';ctx.fillText('ФЕСТИВАЛЬ',S.x+S.w/2,S.y+4);
 // the floor: wooden planks from the interior atlas
 p21Tile('lrk_floorswalls_LRK',16,80,64,48,S.x,S.y+80,S.w,S.h-80,64,48);
 ctx.fillStyle='#5e3c22';ctx.fillRect(S.x,S.y+S.h,S.w,26);ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(S.x,S.y+S.h,S.w,4);
 for(let i=0;i<3;i++)p21Tile('lrk_floorswalls_LRK',16,80,64,48,P22_F.steps.x-34+i*4,S.y+S.h+i*9,68-i*8,10,64,48);
 for(const x of [S.x-40,S.x+S.w]){ctx.fillStyle='#16131d';ctx.fillRect(x,S.y+60,40,S.h-30);ctx.fillStyle='#3d3650';for(const y of [S.y+90,S.y+170]){ctx.beginPath();ctx.arc(x+20,y,14+Math.sin(t*10)*1.5,0,Math.PI*2);ctx.fill();}}
}
function p22FestPrompts(){
 const n=actors.nikita,near=(p,r)=>p21Near(n,p,r),F=P22_F,sd=p22.side;
 if(p22.step==='diana'&&near(p22.npc.diana,150))p21Marker(p22.npc.diana.x,p22.npc.diana.y-58,'ПОЗНАКОМИТЬСЯ · E');
 if(p22.step==='cafe'&&near(F.cafeDoor,220))p21Marker(F.cafeDoor.x,F.cafeDoor.y-90,'В КАФЕ · E');
 if(p22.step==='costume'&&near(F.tentDoor,220))p21Marker(F.tentDoor.x,F.tentDoor.y-90,'ПЕРЕОДЕТЬСЯ · E');
 if(p22.step==='stage'&&near(F.steps,220))p21Marker(F.steps.x,F.steps.y-40,'НА СЦЕНУ · E');
 for(const s of P22_STALLS){const p={x:s.x,y:s.y+10};if(!near(p,160))continue;
  if(s.id==='candy'&&p22.crew.some(a=>a.key==='diana')&&sd.candy<3&&!sd.carry)p21Marker(s.x,s.y+30,'ВЗЯТЬ ВАТУ · E');
  if(s.id==='tir'&&sd.tir!=='won')p21Marker(s.x,s.y+30,'СТРЕЛЯТЬ · E');}
 const di=p22.crew.find(a=>a.key==='diana');if(sd.carry&&di&&near(di,120))p21Marker(di.x,di.y-62,'ОТДАТЬ ВАТУ · E');
 const ab=p22.crew.find(a=>a.key==='abdu');if(sd.cap==='got'&&ab&&near(ab,120))p21Marker(ab.x,ab.y-62,'ОТДАТЬ КЕПКУ · E');
 if(sd.cap===''&&near(P22_CAP,150))p21Marker(P22_CAP.x,P22_CAP.y-30,'ПОДНЯТЬ · E');
}
// ---------- shooting gallery ----------
function p22TirStart(){p22.side.tirGame={shots:6,hits:0,x:0,v:420,ducks:[90,190,290,390,490].map(x=>({x,hit:false})),t:0};}
function p22TirShoot(){
 const g=p22.side.tirGame;if(!g||g.shots<=0)return;g.shots--;playSfx('click');
 const d=g.ducks.find(d=>!d.hit&&Math.abs(d.x-g.x)<20);if(d){d.hit=true;g.hits++;playSfx('pickup');}
 if(g.shots===0||g.hits===5)p22After(()=>{const won=g.hits>=4;p22.side.tirGame=null;if(won){p22.side.tir='won';p22Say('sideTirWin',()=>p22Obj());}else p22Say('sideTirLose');},500);
}
function p22TirDraw(){
 const g=p22.side.tirGame,x0=W/2-300,y0=H/2-120;uiPanel(x0-10,y0-10,620,250);ctx.fillStyle='#2a1f2e';ctx.fillRect(x0,y0,600,230);
 ctx.fillStyle='#6b4b2e';ctx.fillRect(x0,y0+150,600,14);
 for(const d of g.ducks){const X=x0+d.x;if(d.hit){ctx.fillStyle='#555';ctx.fillRect(X-14,y0+142,28,8);continue;}
  ctx.fillStyle='#ffd23f';ctx.beginPath();ctx.ellipse(X,y0+132,16,11,0,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(X+10,y0+116,8,0,Math.PI*2);ctx.fill();ctx.fillStyle='#ff8c42';ctx.fillRect(X+16,y0+115,7,4);ctx.fillStyle='#111';ctx.fillRect(X+11,y0+113,2,2);}
 const cx=x0+g.x;ctx.strokeStyle='#ff3b3b';ctx.lineWidth=3;ctx.beginPath();ctx.arc(cx,y0+125,18,0,Math.PI*2);ctx.moveTo(cx-26,y0+125);ctx.lineTo(cx+26,y0+125);ctx.moveTo(cx,y0+99);ctx.lineTo(cx,y0+151);ctx.stroke();
 ctx.fillStyle='#f4f1df';ctx.font='900 14px "Trebuchet MS",Arial';ctx.textAlign='center';ctx.fillText('ТИР · E — выстрел · патроны: '+g.shots+' · попаданий: '+g.hits+'/5 (нужно 4)',W/2,y0+200);
}
// ---------- update / interact ----------
function p22FestUpdate(dt){
 const n=actors.nikita;
 if(p22.scene==='cafe'){
  if(p22.food&&p22.food<1)p22.food=Math.min(1,p22.food+dt*.5);
  if(n.visible)p2Walk(n,dt,p22CafeBlocked,165);
  const c=p22.hcam;c.x+=(clamp(n.x,W/2,P22_CAFE.w-W/2)-c.x)*Math.min(1,dt*5);c.y+=(clamp(n.y,H/2-20,P22_CAFE.h-H/2+20)-c.y)*Math.min(1,dt*5);return;
 }
 if(p22.bus){p22.bus.t+=dt;if(p22.bus.t>1.5)p22.bus.x-=dt*260;if(p22.bus.x<-300)p22.bus=null;}
 if(p22.stage==='rhythm'){p22RhythmUpdate(dt);return;}
 const g=p22.side&&p22.side.tirGame;
 if(g){g.x+=g.v*dt;if(g.x>580){g.x=580;g.v=-Math.abs(g.v);}if(g.x<20){g.x=20;g.v=Math.abs(g.v);}n.moving=false;return;}
 p2Walk(n,dt,p22FestBlocked);p22Follow(dt);
 p22.cam.x+=(clamp(n.x,W/2,P22_F.w-W/2)-p22.cam.x)*Math.min(1,dt*5);p22.cam.y+=(clamp(n.y,H/2,P22_F.h-H/2)-p22.cam.y)*Math.min(1,dt*5);
}
function p22FestInteract(){
 const n=actors.nikita,near=(p,r)=>p21Near(n,p,r),F=P22_F;
 if(p22.scene==='cafe'){
  if(p22.step==='cafeSit'&&!p22.cafeSeated&&near(P22_CAFE.seat,150)){
   p22.cafeSeated=true;n.visible=false;p22.waiter={x:560,y:410,dir:'up'};
   p22Say('cafe',()=>{p22.food=.01;p22After(()=>p22Say('cafeFood',()=>{p22.step='costume';p22.cafeSeated=false;n.visible=true;n.x=P22_CAFE.seat.x;n.y=P22_CAFE.seat.y+70;n.dir='down';p22.waiter={x:150,y:170,dir:'down'};p22Obj();}),2400);});return;
  }
  if(p22.step==='costume'&&near(P22_CAFE.door,110)){p2FadeTo(()=>{p22.scene='fest';n.x=F.cafeDoor.x;n.y=F.cafeDoor.y+10;n.dir='down';p22.trail=[];p22.crew.forEach((a,i)=>{a.x=n.x-30+i*14;a.y=n.y+30;});p22.cam={x:n.x,y:n.y};p22Obj();},'',1.1);}
  return;
 }
 if(p22.stage!=='fest')return;
 const sd=p22.side;
 if(sd.tirGame){p22TirShoot();return;}
 if(p22.step==='diana'&&near(p22.npc.diana,90)){p22.npc.diana.dir=n.x<p22.npc.diana.x?'left':'right';p22Say('diana',()=>{p22.crew.push(p22.npc.diana);p22.npc={};p22.step='cafe';p22Obj();});return;}
 if(p22.step==='cafe'&&near(F.cafeDoor,110)){p2FadeTo(()=>p22EnterCafe(),'КАФЕ',1.3);return;}
 if(p22.step==='costume'&&near(F.tentDoor,110)){p2FadeTo(()=>{p22.costumes=true;p22.trail=[];p22After(()=>p22Say('costumes',()=>{p22.step='stage';p22Obj();}),700);},'ПЕРЕОДЕВАНИЕ',1.5);return;}
 if(p22.step==='stage'&&near(F.steps,110)){p22Say('contest',()=>p2FadeTo(()=>p22Enter('rhythm'),'ВЫСТУПЛЕНИЕ',1.4));return;}
 // side quests
 const di=p22.crew.find(a=>a.key==='diana'),ab=p22.crew.find(a=>a.key==='abdu');
 if(sd.carry&&di&&near(di,90)){sd.carry=false;sd.candy++;playSfx('pickup');p22Say(sd.candy>=3?'sideCandyDone':'sideCandy',()=>p22Obj());return;}
 if(sd.cap==='got'&&ab&&near(ab,90)){sd.cap='done';playSfx('confirm');p22Say('sideCapDone',()=>p22Obj());return;}
 if(sd.cap===''&&near(P22_CAP,80)){sd.cap='got';playSfx('pickup');p22Say('sideCapFound',()=>p22Obj());return;}
 for(const s of P22_STALLS)if(near({x:s.x,y:s.y+10},90)){
  if(s.id==='candy'){if(!di){showToast('Сахарная вата. Кажется, кое-кто её очень любит.',2);return;}if(sd.candy>=3){showToast('Диана уже наелась. Наверное.',2);return;}if(!sd.carry){sd.carry=true;playSfx('pickup');showToast('Сахарная вата для Дианы: '+(sd.candy+1)+'/3',2);p22Obj();}return;}
  if(s.id==='tir'){if(sd.tir==='won'){showToast('Приз уже ваш',1.6);return;}p22Say('sideTirStart',()=>p22TirStart());return;}
  if(s.id==='shashlik'){showToast('Шашлык закончился. Его съела Диана.',2.2);return;}
 }
}
function p22FestObjective(){
 const s=p22.step,sd=p22.side||{};
 const main={diana:'Познакомьтесь с девушкой у автобуса · E',cafe:'Идите в кафе · E у входа',cafeSit:'Сядьте к друзьям за стол · E',costume:p22.scene==='cafe'?'Выйдите из кафе · дверь внизу':'Переоденьтесь в костюмерной · E у входа',stage:'Поднимитесь на сцену · E у ступенек'}[s]||'…';
 if(p22.scene==='cafe'||s==='diana')return main;
 const side=[(sd.candy||0)>=3,sd.tir==='won',sd.cap==='done'].filter(Boolean).length;
 return main+' · побочные: '+side+'/3';
}
