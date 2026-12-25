// Part 2 · Chapter 1: Nikita's house inside (prefix p21, shares state with src/part2-ch1.js).
// A private one-storey house, 1280×880, the camera follows Nikita; when he hides at night the view zooms out to
// the whole house. Six rooms: kitchen (back door to the garden), living room, Nikita's room (top row);
// father's room, hall with the front door, storage room (bottom row).
// Floors, wallpaper and furniture are exact rectangles from the Chapter 2 atlases (assets/chapter2/interiors).
// Feet are at actor.y+35: hitboxes (p21HouseBlocked) and depth sorting use that line.
'use strict';
const P21_HMAP={w:1280,h:880};
// Rooms: wallpaper [atlas x,y], wainscot [x,y], floor [x,y] in lrk_floorswalls_LRK (tiles 64×32 / 64×48).
const P21_ROOMS=[
 {id:'kitchen',name:'КУХНЯ',x:40,y:40,w:480,h:400,wall:[80,160],wains:[16,48],floor:[16,192]},
 {id:'living',name:'ЗАЛ',x:520,y:40,w:380,h:400,wall:[16,16],wains:[80,48],floor:[16,80]},
 {id:'bedroom',name:'КОМНАТА НИКИТЫ',x:900,y:40,w:340,h:400,wall:[80,16],wains:[16,48],floor:[144,80]},
 {id:'father',name:'КОМНАТА ПАПЫ',x:40,y:440,w:480,h:400,wall:[16,160],wains:[144,48],floor:[16,80]},
 {id:'hall',name:'ПРИХОЖАЯ',x:520,y:440,w:380,h:400,wall:[144,16],wains:[144,48],floor:[80,192]},
 {id:'storage',name:'КЛАДОВКА',x:900,y:440,w:340,h:400,wall:[144,160],wains:[144,48],floor:[144,192]}
];
const P21_FACE=70; // height of the wall face at the top of every room
// Doorways: vertical walls x=520 and x=900 open at y 290–380 (top row) and 600–690 (bottom row);
// living room ↔ hall through x 665–755.
const P21_HWALLS=[
 {x:512,y:40,w:16,h:250},{x:512,y:380,w:16,h:60},{x:512,y:440,w:16,h:160},{x:512,y:690,w:16,h:150},
 {x:892,y:40,w:16,h:250},{x:892,y:380,w:16,h:60},{x:892,y:440,w:16,h:160},{x:892,y:690,w:16,h:150},
 {x:40,y:432,w:625,h:88},{x:755,y:432,w:485,h:88}
];
const P21_BED={x:930,y:72,w:96,h:112};
const P21_IN={frontDoor:{x:710,y:770},backDoor:{x:420,y:112},chair:{x:182,y:262},sink:{x:130,y:140},bed:{x:978,y:205},
 seatNikita:{x:182,y:300},seatFather:{x:330,y:300},seatTop:{x:256,y:262}};
const P21_HOUSE_SPOTS={
 bed:{x:978,y:200,name:'под кроватью'},wardrobe:{x:1176,y:152,name:'шкаф в комнате'},
 fatherWardrobe:{x:428,y:612,name:'шкаф папы'},closet:{x:1176,y:612,name:'шкаф в кладовке'}
};
// Furniture hitboxes in feet space [x,y,w,h].
const P21_HOUSE_SOLID=[
 [70,100,240,66],[320,100,48,58],[200,262,112,52],[166,296,32,28],[314,296,32,28],[560,120,64,38],[670,100,80,30],[650,350,120,58],[830,300,60,46],
 [930,100,96,86],[1140,100,72,62],[1140,300,72,42],
 [80,548,96,86],[380,560,96,62],[240,780,72,40],
 [940,560,72,42],[1020,560,72,42],[1140,560,72,62],[850,760,34,40]
];
function p21HouseBlocked(x,y){
 const fy=y+P21_FEET;
 if(x<58||x>1222||fy<112||fy>826)return true;
 for(const vx of [520,900])if(Math.abs(x-vx)<14&&!((fy>300&&fy<380)||(fy>610&&fy<690)))return true;
 if(fy>432&&fy<522&&!(x>672&&x<748))return true;
 for(const [rx,ry,rw,rh] of P21_HOUSE_SOLID)if(x>rx-6&&x<rx+rw+6&&fy>ry&&fy<ry+rh)return true;
 return false;
}
const P21_HOUSE_WALLS=P21_HWALLS;
// The two stepfathers' searches. Each stop: [x,y,wait,look,spot]. Who takes which route and the waits are random.
function p21HouseRoutes(){
 const U=-Math.PI/2,D=Math.PI/2,L=Math.PI,R=0;
 const a=[[710,700,.5,U],[710,620,1.5,U],[540,650,0],[300,700,2,L],[428,650,2.5,U,'fatherWardrobe'],[540,650,0],[710,560,0],[710,455,0],[700,330,2,U],[905,335,0],[978,235,2.5,U,'bed'],[1176,190,2.5,U,'wardrobe'],[905,335,0],[520,335,0],[300,330,2,L]];
 const b=[[710,700,1.6,U],[880,650,0],[1050,700,2,R],[1176,650,2.5,U,'closet'],[880,650,0],[710,560,0],[710,455,0],[530,335,0],[250,330,2.5,U],[420,170,1.5,U],[700,330,0],[905,335,0],[1176,190,2.5,U,'wardrobe'],[978,235,2.5,U,'bed']];
 const r=()=>.8+Math.random()*.55,mk=list=>list.map(([x,y,w,look,spot])=>({x,y,wait:w*r(),look,spot}));
 return Math.random()<.5?[mk(a),mk(b)]:[mk(b),mk(a)];
}

// ---------- camera ----------
function p21HouseCam(dt){
 const n=actors.nikita,c=p21.hcam||(p21.hcam={x:n.x,y:n.y,z:1});
 const wide=p21.stage==='night'&&p21.hidden;
 const z=wide?Math.min(W/P21_HMAP.w,H/P21_HMAP.h):1,tx=wide?P21_HMAP.w/2:n.x,ty=wide?P21_HMAP.h/2:n.y,k=Math.min(1,dt*4);
 c.z+=(z-c.z)*k;const hw=W/2/c.z,hh=H/2/c.z;
 c.x+=(clamp(tx,Math.min(hw,P21_HMAP.w/2),Math.max(P21_HMAP.w-hw,P21_HMAP.w/2))-c.x)*k;
 c.y+=(clamp(ty,Math.min(hh,P21_HMAP.h/2),Math.max(P21_HMAP.h-hh,P21_HMAP.h/2))-c.y)*k;
}
function p21HouseToScreen(x,y){const c=p21.hcam;return {x:(x-c.x)*c.z+W/2,y:(y-c.y)*c.z+H/2};}

// ---------- drawing ----------
function p21Tile(atlas,sx,sy,sw,sh,x,y,w,h,dw,dh){for(let yy=y;yy<y+h;yy+=dh)for(let xx=x;xx<x+w;xx+=dw){const cw=Math.min(dw,x+w-xx),ch=Math.min(dh,y+h-yy);c2Atlas(atlas,sx,sy,sw*cw/dw,sh*ch/dh,xx,yy,cw,ch);}}
function p21DrawRoom(r){
 const A='lrk_floorswalls_LRK';
 p21Tile(A,r.floor[0],r.floor[1],64,48,r.x,r.y+P21_FACE,r.w,r.h-P21_FACE,64,48);
 if(r.id==='hall'){p21Tile(A,r.wall[0],r.wall[1],64,32,r.x,r.y+16,155,40,64,40);p21Tile(A,r.wall[0],r.wall[1],64,32,r.x+225,r.y+16,155,40,64,40);
  p21Tile(A,r.wains[0],r.wains[1],64,32,r.x,r.y+56,155,30,64,30);p21Tile(A,r.wains[0],r.wains[1],64,32,r.x+225,r.y+56,155,30,64,30);return;}
 p21Tile(A,r.wall[0],r.wall[1],64,32,r.x,r.y+(r.y>400?16:0),r.w,r.y>400?40:44,64,40);
 p21Tile(A,r.wains[0],r.wains[1],64,32,r.x,r.y+(r.y>400?56:44),r.w,r.y>400?30:26,64,30);
 ctx.fillStyle='rgba(43,29,23,.25)';ctx.fillRect(r.x,r.y+P21_FACE-4,r.w,4);
}
function p21DrawWalls(){
 ctx.fillStyle='#4b3a2c';
 ctx.fillRect(24,24,P21_HMAP.w-48,16);ctx.fillRect(24,24,16,P21_HMAP.h-48);ctx.fillRect(P21_HMAP.w-40,24,16,P21_HMAP.h-48);
 ctx.fillRect(24,P21_HMAP.h-40,641,16);ctx.fillRect(755,P21_HMAP.h-40,P21_HMAP.w-779,16);
 for(const w of P21_HWALLS)ctx.fillRect(w.x,w.y,w.w,w.w===16?w.h:16);
 ctx.fillStyle='#8a6c4f';for(const w of P21_HWALLS)if(w.w===16)ctx.fillRect(w.x+3,w.y,3,w.h);
 // front door leaf in the bottom wall
 const open=p21.chair==='broken';ctx.fillStyle='#2b1d17';ctx.fillRect(663,P21_HMAP.h-42,94,20);
 ctx.fillStyle=open?'#1a1410':'#7a5434';ctx.fillRect(667,P21_HMAP.h-38,open?16:86,12);
 if(!open){ctx.fillStyle='#d5b66b';ctx.fillRect(740,P21_HMAP.h-34,5,4);}
}
function p21Window(x,y){ctx.fillStyle='#2b1d17';ctx.fillRect(x-3,y-3,82,44);ctx.fillStyle=p2.night?'#24324f':'#9fd3ee';ctx.fillRect(x,y,76,38);ctx.fillStyle='#e8e0c8';ctx.fillRect(x+36,y,4,38);ctx.fillRect(x,y+17,76,3);}
function p21DrawHouse(){
 const n=actors.nikita,c=p21.hcam||(p21.hcam={x:n.x,y:n.y,z:1}),night=p21.stage==='night',shake=p21.shake>0?(Math.random()-.5)*5*p21.shake:0;
 ctx.fillStyle='#1f1a16';ctx.fillRect(0,0,W,H);
 ctx.save();ctx.translate(W/2+shake,H/2);ctx.scale(c.z,c.z);ctx.translate(-c.x,-c.y);
 for(const r of P21_ROOMS)p21DrawRoom(r);
 p21Window(140,44);p21Window(780,44);p21Window(1050,44);p21Window(1100,456);
 // flat things: rugs and the back door
 c2Atlas('lrk_livingroom_LRK',16,336,64,32,600,232,192,96);
 c2Atlas('lrk_livingroom_LRK',416,256,48,32,975,246,96,64);
 c2Atlas('lrk_livingroom_LRK',144,256,64,32,190,640,160,80);
 c2Atlas('lrk_livingroom_LRK',336,256,64,16,614,700,192,48);
 c2Atlas('lrk_livingroom_LRK',96,336,32,64,670,780,64,56);
 c2DrawDoor(420,90,'ВО ДВОР',false);
 p21DrawWalls();
 const L=[],at=(y,f)=>L.push({y,draw:f});
 // kitchen
 at(166,()=>c2Atlas('lrk_kitchen_LRK',16,8,160,67,70,62,240,100));
 at(158,()=>c2Atlas('lrk_kitchen_LRK',352,20,32,62,320,62,48,93));
 at(130,()=>c2Atlas('lrk_decorations_LRK',80,80,16,31,476,68,32,62));
 at(240,()=>{if(p21SeatedTop())c2Atlas('lrk_livingroom_LRK',176,151,16,25,240,214,32,50);});
 at(314,()=>c2Atlas('lrk_livingroom_LRK',16,160,48,32,200,250,112,72));
 at(324,()=>{if(p21.chair==='table')c2Atlas('lrk_livingroom_LRK',152,144,16,32,166,262,32,64);c2Atlas('lrk_livingroom_LRK',128,144,16,32,314,262,32,64);});
 // living room
 at(158,()=>c2Atlas('lrk_livingroom_LRK',432,80,32,48,560,62,64,96));
 at(130,()=>{c2Atlas('lrk_livingroom_LRK',358,342,36,20,674,70,72,40);c2Atlas('lrk_livingroom_LRK',275,352,10,32,654,70,10,32);c2Atlas('lrk_livingroom_LRK',291,352,10,32,756,70,10,32);});
 at(408,()=>c2Atlas('lrk_livingroom_LRK',16,32,48,32,650,344,120,80));
 at(346,()=>c2Atlas('lrk_livingroom_LRK',145,16,31,48,830,250,60,96));
 at(150,()=>c2Atlas('lrk_decorations_LRK',16,16,16,46,858,62,32,92));
 // Nikita's room
 const lying=(p21.stage==='night'&&p21.step==='asleep')||(p21.stage==='home'&&p21.step==='asleep');
 at(186,()=>{const drawBed=()=>c2Atlas('br_beds_BR',64,24,48,56,P21_BED.x,P21_BED.y,P21_BED.w,P21_BED.h);if(lying)drawInBed(imgs.nikita_front,P21_BED,'lying',drawBed,'НИКИТА');else drawBed();});
 at(162,()=>c2Atlas('br_wardrobes_BR',16,32,48,64,1140,64,72,96));
 at(342,()=>c2Atlas('br_wardrobes_BR',208,24,48,40,1140,280,72,60));
 at(60,()=>c2Atlas('br_decorations_BR',132,19,40,26,960,24,80,52));
 // father's room
 at(634,()=>c2Atlas('br_beds_BR',64,104,48,56,80,520,96,112));
 at(622,()=>c2Atlas('br_wardrobes_BR',80,32,64,66,380,522,96,99));
 at(820,()=>c2Atlas('br_wardrobes_BR',208,72,48,40,240,760,72,60));
 // hall and storage
 at(800,()=>c2Atlas('lrk_decorations_LRK',48,15,16,47,850,706,32,94));
 at(602,()=>{c2Atlas('lrk_cabinets_LRK',16,16,48,48,940,530,72,72);c2Atlas('lrk_cabinets_LRK',80,16,48,48,1020,530,72,72);});
 at(622,()=>c2Atlas('br_wardrobes_BR',16,112,48,64,1140,526,72,96));
 if(p21.chair==='door')at(800,()=>c2Atlas('lrk_livingroom_LRK',152,144,16,32,756,744,32,64));
 // people
 if(n.visible&&!p21.hidden)at(n.y+P21_FEET,()=>{drawActor('nikita',n);if(p21.chair==='carried')c2Atlas('lrk_livingroom_LRK',152,144,16,32,n.x+16,n.y-10,24,48);});
 if(p21.step==='sitting'||p21.step==='tea')at(318,()=>{c6DrawSitting(imgs.nikita_front,P21_IN.seatNikita.x,P21_IN.seatNikita.y,72);drawName(P21_IN.seatNikita.x,244,'НИКИТА');});
 const f=p21.stage==='home'&&p21.npc.father;
 if(f)at(f.sit?318:f.y+P21_FEET,()=>{if(f.sit){c6DrawSitting(C5B_FATHER.front,P21_IN.seatFather.x,P21_IN.seatFather.y,76);drawName(P21_IN.seatFather.x,242,'ПАПА');}else c5bDrawFather(f.x,f.y,f.dir,{name:'ПАПА'});});
 const s=p21.stage==='home'&&p21.npc.serebrita;
 if(s)at(s.sit?(f?250:318):s.y+P21_FEET,()=>{if(s.sit){const p=f?P21_IN.seatTop:P21_IN.seatFather;p2DrawCharSitting('serebrita',p.x,p.y,78);drawName(p.x,p.y-62,'СЕРЕБРИТА');}else p2DrawChar('serebrita',s,{name:'СЕРЕБРИТА'});});
 for(const sf of p21.sfs)if(sf.visible)at(sf.y+P21_FEET,()=>p2DrawChar(sf.sheet,sf,{h:84}));
 if(p21.extraLayers)p21.extraLayers(L);
 L.sort((a,b)=>a.y-b.y);for(const l of L)l.draw();
 if(p21.stage==='morning'&&p21.dishes>0&&p21.dishes<1)uiBar(P21_IN.sink.x-70,P21_IN.sink.y-40,'МОЕМ ПОСУДУ',p21.dishes*100,'#6aa8e8',140);
 if(!dialogueOpen&&!p21.hidden)p21HousePrompts();
 ctx.restore();
 if(night){
  const S=p21HouseToScreen,z=c.z,lights=[[178,64],[818,64],[1088,64],[1138,476]].map(([x,y])=>({...S(x,y+40),r:150*z,a:.5}));
  if(n.visible&&!p21.hidden)lights.push({...S(n.x,n.y+8),r:150*z,a:.7});
  const beams=p21.sfs.filter(s=>s.visible).map(s=>({...S(s.x+Math.cos(s.look)*10,s.y+8),angle:s.look,len:s.range*z,spread:s.spread}));
  p2DrawNight(p2.night,lights,beams);
 }
 if(p21.hidden){uiPanel(W/2-120,H-96,240,30);ctx.fillStyle='#3a2a1f';ctx.font='900 12px "Trebuchet MS",Arial';ctx.textAlign='center';ctx.fillText('ВЫ ПРЯЧЕТЕСЬ: '+P21_HOUSE_SPOTS[p21.hidden].name.toUpperCase(),W/2,H-77);}
}
function p21SeatedTop(){return p21.stage==='home'&&p21.npc.serebrita&&p21.npc.serebrita.sit&&p21.npc.father;}
function p21HousePrompts(){
 const n=actors.nikita;if(!n.visible)return;const near=(p,r=140)=>p21Near(n,p,r);
 if(p21.stage==='home'){
  if(p21.step==='sit'&&near(P21_IN.chair))p21Marker(P21_IN.chair.x,P21_IN.chair.y-30,'СЕСТЬ · E');
  if(p21.step==='door'&&near(P21_IN.frontDoor))p21Marker(P21_IN.frontDoor.x,P21_IN.frontDoor.y-50,'ОТКРЫТЬ · E');
  if(p21.step==='bed'&&near(P21_IN.bed))p21Marker(P21_IN.bed.x,P21_IN.bed.y-110,'СПАТЬ · E');
  if(p21.step!=='door'&&near(P21_IN.frontDoor,110))p21Marker(P21_IN.frontDoor.x,P21_IN.frontDoor.y-50,'ВО ДВОР · E');
 }
 if(p21.stage==='night'&&p21.step!=='asleep'){
  if(p21.step==='barricade'&&p21.chair==='table'&&near(P21_IN.chair))p21Marker(P21_IN.chair.x,P21_IN.chair.y-30,'ВЗЯТЬ СТУЛ · E');
  if(p21.step==='barricade'&&p21.chair==='carried'&&near(P21_IN.frontDoor))p21Marker(P21_IN.frontDoor.x,P21_IN.frontDoor.y-50,'ПОДПЕРЕТЬ ДВЕРЬ · E');
  for(const sp of Object.values(P21_HOUSE_SPOTS))if(near(sp,120))p21Marker(sp.x,sp.y-60,'СПРЯТАТЬСЯ · E');
  if(p21.step==='search'&&near(P21_IN.backDoor,120))p21Marker(P21_IN.backDoor.x,P21_IN.backDoor.y+70,'ВО ДВОР · E');
 }
 if(p21.stage==='morning'){
  if(p21.dishes<1&&near(P21_IN.sink))p21Marker(P21_IN.sink.x,P21_IN.sink.y-40,'ПОМЫТЬ ПОСУДУ · держите E');
  if(near(P21_IN.frontDoor,110))p21Marker(P21_IN.frontDoor.x,P21_IN.frontDoor.y-50,'ВО ДВОР · E');
  if(near(P21_IN.backDoor,110))p21Marker(P21_IN.backDoor.x,P21_IN.backDoor.y+70,'К ОГОРОДУ · E');
 }
}
