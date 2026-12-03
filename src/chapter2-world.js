// Shared survival (hunger/thirst, also used by chapter 1) and Chapter 2 outdoors: data, saves, inventory, district, buildings, trees, NPCs.
// Part of the game runtime; files share top-level variables and must load in the order listed in index.html.
'use strict';
// Chapter 2 alpha blockout. All locations use simple gray placeholder geometry.
const C2_WORLD={w:3500,h:2450};
// Chapter 2 survival loop. Needs decay only while the player is in the outdoor world;
// pause during dialogue, inventory, sleep and cinematic transitions.
const C2_SURVIVAL_LIMITS={hungerSeconds:720,thirstSeconds:480};
let c2Hunger=100,c2Thirst=100,c2SurvivalElapsed=0,c2SurvivalEnded=false,c2SurvivalSaveTimer=0;
const SHARED_SURVIVAL_SESSION_KEY='pgsn-survival-session-v1';
let sharedSurvivalRestored=false;
// Chapter 1 supplies follow the existing village -> lake -> irrigation-channel route.
// Coordinates were checked against buildings, fences, water boundaries and tree trunks.
const C1_SUPPLIES=[
 {id:'ch1_water_01',type:'water',x:360,y:690,amount:58},
 {id:'ch1_food_01',type:'food',x:545,y:875,amount:48},
 {id:'ch1_water_02',type:'water',x:820,y:585,amount:58},
 {id:'ch1_food_02',type:'food',x:740,y:1420,amount:48},
 {id:'ch1_water_03',type:'water',x:1250,y:885,amount:58},
 {id:'ch1_food_03',type:'food',x:1190,y:1420,amount:48},
 {id:'ch1_water_04',type:'water',x:1800,y:875,amount:58},
 {id:'ch1_food_04',type:'food',x:2380,y:1255,amount:48},
 {id:'ch1_water_05',type:'water',x:2430,y:1700,amount:58},
 {id:'ch1_food_05',type:'food',x:3000,y:1450,amount:48}
].map(item=>({...item,taken:false}));
const C2_SUPPLIES=[
 {id:'water_01',type:'water',x:410,y:1040,amount:58},
 {id:'food_01',type:'food',x:535,y:1280,amount:48},
 {id:'water_02',type:'water',x:1760,y:900,amount:58},
 {id:'food_02',type:'food',x:2180,y:1280,amount:48},
 {id:'water_03',type:'water',x:2590,y:1030,amount:58},
 {id:'food_03',type:'food',x:2910,y:1510,amount:48},
 {id:'water_04',type:'water',x:3330,y:2020,amount:58},
 {id:'food_04',type:'food',x:760,y:1900,amount:48},
 {id:'water_05',type:'water',x:1450,y:1850,amount:58},
 {id:'food_05',type:'food',x:2350,y:2100,amount:48}
].map(item=>({...item,taken:false}));
function saveSharedSurvivalState(){
 try{sessionStorage.setItem(SHARED_SURVIVAL_SESSION_KEY,JSON.stringify({hunger:c2Hunger,thirst:c2Thirst,chapter1Supplies:C1_SUPPLIES.map(v=>v.taken)}));}catch(e){}
}
function loadSharedSurvivalState(){
 try{
  const saved=JSON.parse(sessionStorage.getItem(SHARED_SURVIVAL_SESSION_KEY)||'null');
  if(!saved||typeof saved!=='object')return false;
  if(Number.isFinite(saved.hunger))c2Hunger=clamp(saved.hunger,0,100);
  if(Number.isFinite(saved.thirst))c2Thirst=clamp(saved.thirst,0,100);
  if(Array.isArray(saved.chapter1Supplies))C1_SUPPLIES.forEach((v,i)=>v.taken=!!saved.chapter1Supplies[i]);
  return true;
 }catch(e){return false;}
}
sharedSurvivalRestored=loadSharedSurvivalState();
function showSurvivalGameOver(chapter){
 c2SurvivalEnded=true;clearKeys();
 const label=$('survival-chapter-label');if(label)label.textContent=`ГЛАВА ${chapter} · ВЫЖИВАНИЕ`;
 const panel=$('survival-gameover');if(panel)panel.style.display='flex';
}
function c1UpdateSurvival(dt){
 if(c2SurvivalEnded||state!=='playing'||dialogueOpen||editorOpen||texturePanelOpen||stage==='swim'||stage==='ending'||stage==='ch1BusDeparture')return;
 c2Hunger=Math.max(0,c2Hunger-100/C2_SURVIVAL_LIMITS.hungerSeconds*dt);
 c2Thirst=Math.max(0,c2Thirst-100/C2_SURVIVAL_LIMITS.thirstSeconds*dt);
 if(c2Hunger<=0||c2Thirst<=0){showSurvivalGameOver(1);return;}
 c1SurvivalSaveTimer+=dt;
 if(c1SurvivalSaveTimer>=5){c1SurvivalSaveTimer=0;saveSharedSurvivalState();}
}
let c1SurvivalSaveTimer=0;
function c1NearestSupply(maxDistance=76){
 if(stage==='swim'||stage==='ending'||stage==='ch1BusDeparture')return null;
 const p=active();let best=null,bestD=maxDistance;
 for(const item of C1_SUPPLIES){if(item.taken)continue;const d=dist(p,item);if(d<bestD){best=item;bestD=d;}}
 return best;
}
function c1CollectSupply(item){
 if(!item||item.taken)return false;
 item.taken=true;
 if(item.type==='water')c2Thirst=Math.min(100,c2Thirst+item.amount);else c2Hunger=Math.min(100,c2Hunger+item.amount);
 saveSharedSurvivalState();playSfx('pickup');
 showToast(item.type==='water'?'Найдена вода · жажда утолена':'Найдена еда · голод уменьшился',2.2);
 return true;
}
function c1DrawSupplies(){
 for(const item of C1_SUPPLIES){
  if(item.taken)continue;
  const bob=Math.sin(elapsed*2.2+item.x*.01)*2;
  ctx.save();ctx.translate(item.x,item.y+bob);
  ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.ellipse(0,10,12,4,0,0,Math.PI*2);ctx.fill();
  if(item.type==='water'){
   ctx.fillStyle='#347f9c';ctx.fillRect(-6,-13,12,22);ctx.fillStyle='#a8dce2';ctx.fillRect(-4,-10,3,14);ctx.fillStyle='#d5c18b';ctx.fillRect(-3,-17,6,4);ctx.fillStyle='#e3f7f2';ctx.fillRect(1,-8,2,7);
  }else{
   ctx.fillStyle='#a87845';ctx.fillRect(-11,-9,22,17);ctx.fillStyle='#e0c58c';ctx.fillRect(-8,-6,16,11);ctx.fillStyle='#6b914c';ctx.fillRect(-4,-11,8,3);ctx.fillStyle='#f0d7a3';ctx.fillRect(-6,-3,12,2);
  }
  ctx.restore();
 }
}
function c1DrawSurvivalHUD(){
 if(state!=='playing'||chapter2Active||c2SurvivalEnded||stage==='ending'||stage==='ch1BusDeparture')return;
 const drawBar=(x,y,label,value,color)=>{
  ctx.fillStyle='rgba(9,15,14,.86)';ctx.fillRect(x,y,178,36);
  ctx.fillStyle='#e7e9df';ctx.font='bold 11px Arial';ctx.textAlign='left';ctx.fillText(label,x+8,y+13);
  ctx.fillStyle='#303a36';ctx.fillRect(x+8,y+20,162,9);
  ctx.fillStyle=color;ctx.fillRect(x+8,y+20,162*value/100,9);
  ctx.strokeStyle='rgba(230,235,222,.35)';ctx.strokeRect(x+8,y+20,162,9);
 };
 drawBar(14,76,'ЕДА',c2Hunger,'#d7ad58');drawBar(200,76,'ВОДА',c2Thirst,'#63b8d1');
}
const C2_USER_POSTER={x:2465,y:486,w:30,h:34,asset:'assets/chapter2/easter_eggs/user_poster.png'};
let c2PosterImage=null;try{c2PosterImage=new Image();c2PosterImage.src='assets/chapter2/easter_eggs/user_poster.png';}catch(e){c2PosterImage=null;}

const c2Camera={x:1100,y:1100};
const C2_BUILDINGS=[
 {id:'five_west',x:610,y:630,w:350,h:215,floors:5,label:'5 ЭТАЖЕЙ',doorX:785,doorSide:'south'},
 {id:'home',x:1030,y:620,w:390,h:230,floors:9,label:'9 ЭТАЖЕЙ',doorX:1225,doorSide:'south'},
 {id:'nine_east',x:1460,y:640,w:390,h:210,floors:9,label:'9 ЭТАЖЕЙ',doorX:1655,doorSide:'south'},
 {id:'nine_southwest',x:600,y:1250,w:390,h:220,floors:9,label:'9 ЭТАЖЕЙ',doorX:795,doorSide:'north'},
 {id:'five_south',x:1460,y:1250,w:390,h:220,floors:5,label:'5 ЭТАЖЕЙ',doorX:1655,doorSide:'north'},
 {id:'five_center',x:1030,y:1300,w:360,h:200,floors:5,label:'5 ЭТАЖЕЙ',doorX:1210,doorSide:'north'},
 {id:'five_north_east',x:2200,y:260,w:350,h:205,floors:5,label:'5 ЭТАЖЕЙ',doorX:2375,doorSide:'south'},
 {id:'nine_east_edge',x:2750,y:590,w:400,h:225,floors:9,label:'9 ЭТАЖЕЙ',doorX:2950,doorSide:'south'},
 {id:'five_south_east',x:2260,y:1450,w:360,h:205,floors:5,label:'5 ЭТАЖЕЙ',doorX:2440,doorSide:'north'},
 {id:'nine_far_south',x:2880,y:1840,w:410,h:235,floors:9,label:'9 ЭТАЖЕЙ',doorX:3085,doorSide:'north'}
];
const C2_SHOPS=[
 {x:285,y:720,w:290,h:150,label:'МАГАЗИН'},
 {x:2010,y:690,w:310,h:174,label:'ПРОДУКТЫ'},
 {x:2430,y:670,w:275,h:152,label:'ХОЗТОВАРЫ'},
 {x:2700,y:1685,w:285,h:150,label:'МАГАЗИН'}
];
const C2_TREES=[
 [560,700,30],[980,720,27],[1510,720,30],[1880,770,28],
 [650,1080,31],[900,1160,28],[1490,1110,30],[1740,1160,26],
 [900,1530,30],[1430,1540,33],[2100,500,31],[420,500,27],
 [2020,390,28],[2630,430,32],[3240,470,30],[2140,980,28],[2510,1210,32],
 [2750,1100,27],[3160,1320,31],[2050,1810,30],[2500,2000,32],[3380,2180,29],
 [600,1850,28],[1650,2080,34],[1800,420,29],[480,1430,31],[2030,2200,28]
];
const C2_BENCHES=[{x:680,y:820},{x:1515,y:820},{x:520,y:1120},{x:1780,y:1130},{x:2140,y:760},{x:2470,y:1250},{x:2860,y:980},{x:3020,y:1660},{x:1890,y:1840},{x:760,y:1680}];
// Additional deterministic courtyard trees; no story prop or entrance is moved.
(function addCourtyardTrees(){
 const candidates=[];
 for(let i=0;i<132;i++){
  const x=120+((i*197+83)%3260),y=180+((i*149+211)%2180);
  if(y>870&&y<1068)continue; // keep the main avenue and sidewalks open
  if(x>1065&&x<1220)continue; // keep the west vertical street and its lower continuation clear
  if(x>1860&&x<2005)continue; // keep the east vertical street and its lower continuation clear
  if(x>1960&&y>1470&&y<1650)continue; // keep the south-east cross street open
  // Keep the chapter start, home entry and Abdu meet-up clear.
  if(Math.hypot(x-1080,y-960)<150||Math.hypot(x-1225,y-875)<140||Math.hypot(x-1690,y-1080)<145)continue;
  if(C2_BUILDINGS.some(b=>x>b.x-65&&x<b.x+b.w+65&&y>b.y-95&&y<b.y+b.h+70))continue;
  if(C2_SHOPS.some(b=>x>b.x-45&&x<b.x+b.w+45&&y>b.y-55&&y<b.y+b.h+55))continue;
  if(C2_TREES.some(t=>Math.hypot(t[0]-x,t[1]-y)<98)||candidates.some(t=>Math.hypot(t[0]-x,t[1]-y)<105))continue;
  candidates.push([x,y,22+(i%4)*3]);
 }
 C2_TREES.push(...candidates);
 // A few additional trees in broad green pockets; keep roads, shop fronts and entrance approaches clear.
 const extras=[[310,620,27],[760,590,29],[1390,610,26],[1700,1260,30],[2300,590,28],[2890,570,29],[3330,1580,31],[520,1770,27],[1160,1900,28],[2800,1910,30],[3450,900,26],[340,2200,28]];
 for(const t of extras){
  const [x,y,r]=t;
  if(y>850&&y<1068)continue;
  if(C2_BUILDINGS.some(b=>x>b.x-65&&x<b.x+b.w+65&&y>b.y-95&&y<b.y+b.h+70))continue;
  if(C2_SHOPS.some(b=>x>b.x-45&&x<b.x+b.w+45&&y>b.y-55&&y<b.y+b.h+55))continue;
  if(C2_TREES.some(q=>Math.hypot(q[0]-x,q[1]-y)<92))continue;
  C2_TREES.push([x,y,r]);
 }
})();
const C2_NPCS=[
 {x:560,y:900,name:'ЖИТЕЛЬ',walk:0,kind:'resident'},
 {x:1550,y:900,name:'БАБУШКА',walk:1.4,kind:'grandma'},
 {x:820,y:1160,name:'ЖИТЕЛЬ',walk:2.1,kind:'resident'},
 {x:1990,y:1090,name:'БАБУШКА',walk:.7,kind:'grandma'},
 {x:2210,y:1120,name:'ЖИТЕЛЬ',walk:2.4,kind:'resident'},
 {x:2710,y:1160,name:'БАБУШКА',walk:1.1,kind:'grandma'},
 {x:3050,y:890,name:'ЖИТЕЛЬ',walk:3.1,kind:'resident'},
 {x:2480,y:1930,name:'ЖИТЕЛЬ',walk:1.8,kind:'resident'}
];
const c2HomeDoor={x:1225,y:875};
const c2BasementDoor={x:750,y:320};
const c2StairsUp={x:230,y:500};
const c2Skeleton={x:1200,y:360};
const c2MetalDoor={x:1350,y:360};
const c2OwnDoor={x:235,y:250};
const c2OtherDoors=[{x:475,y:250},{x:475,y:425},{x:760,y:425}];
const c2NeighborDoor={x:760,y:250};
const c2Bed={x:760,y:170};
const c2Uncle={x:535,y:405};
const c2ApartmentDoor={x:145,y:450};
const c2BottleAction={x:455,y:225};
const c2Window={x:800,y:90};
// A clear, visible courtyard meeting point: outside building/shop footprints and away from tree trunks.
const C2_ABDU_MEET={x:1690,y:1080};
function c2PlaceAbduMeet(){
 actors.abdu.visible=true;actors.abdu.x=C2_ABDU_MEET.x;actors.abdu.y=C2_ABDU_MEET.y;
 actors.abdu.dir='left';actors.abdu.moving=false;actors.abdu.walkPhase=0;
}
let chapter2Active=false,c2Scene='neighborhood',c2Phase='arrival';
let c2BasementVisited=false,c2Slept=false,c2NeighborDoorOpen=false,c2NeighborTalked=false;
let c2UncleVisible=false,c2BottleTaken=false,c2WeekLater=false,c2MilitaryTalked=false,c2Drank=false,c2SkeletonMusicStarted=false;
let c2IntroTimer=0,c2SleepTimer=0,c2SleepPending=false,c2FieldTimer=0,c2EndingVisible=false;
let c2CenterMessage='',c2CenterTimer=0,c2CenterTotal=0,c2ClockText='18:57';
let c2PeepholeVisible=false,c2PeepholePending=false,c2PeepholeTimer=0;
let c1DepartureTimer=0;
let c2TreeShakeTimer=0;
// The author will provide the skeleton's unique music file. Set this to its local path when received.
const CH2_SKELETON_MUSIC=null;

let c2SpecialMusic=null;
let c2AmbientPlayers={};
let c2AmbientActive=[];
let c2MusicEventKey='';
let c2EventAudio=null;
const C2_AMBIENCE_BY_SCENE={
 neighborhood:['city_ambience','birds_ambience'],
 stairwell:['stairwell_ambience'],
 basement:['basement_ambience'],
 hall3:['stairwell_ambience'],
 apartment:['apartment_ambience'],
 neighborApartment:['apartment_ambience'],
 fields:['field_wind_ambience','birds_ambience']
};
function playChapter2Sfx(key){
 const src=MUSIC_ASSETS[key];if(!src||soundMuted||sfxVolume<=0)return;
 try{
  const a=new Audio();a.preload='auto';a.src=src;a.loop=false;a.volume=Math.min(1,sfxVolume);a.currentTime=0;
  a.play().catch(error=>console.warn('Chapter 2 SFX playback failed:',key,error));
  c2EventAudio=a;
 }catch(e){console.warn('Chapter 2 SFX could not be created:',key,e);}
}
function setChapter2Ambience(){
 if(!musicStarted||!chapter2Active)return;
 const wanted=C2_AMBIENCE_BY_SCENE[c2Scene]||[];
 for(const [key,player] of Object.entries(c2AmbientPlayers)){
  if(!wanted.includes(key)&&!player.paused){player.pause();player.currentTime=0;}
 }
 for(const key of wanted){
  const audioKey=(c2AudioPack==='alternate'&&MUSIC_ASSETS['alt_'+key])?'alt_'+key:key;
  const source=MUSIC_ASSETS[audioKey];if(!source)continue;
  const normalizedSource=new URL(source,document.baseURI).href;
  if(!c2AmbientPlayers[key]){
   const player=new Audio();player.preload='auto';player.loop=true;player.volume=0;c2AmbientPlayers[key]=player;
  }
  const player=c2AmbientPlayers[key];
  if(player.src!==normalizedSource){player.pause();player.currentTime=0;player.src=source;player.dataset.failed='0';}
  if(player.dataset.failed==='1')continue;
  player.volume=soundMuted?0:ambienceVolume/Math.max(1,wanted.length);
  if(player.paused)player.play().catch(error=>{player.dataset.failed='1';console.warn('Chapter 2 ambience playback failed:',audioKey,error);});
 }
 c2AmbientActive=wanted;
}
function setChapter2MusicForScene(){
 if(!musicStarted||!chapter2Active)return;
 const sceneTrack={neighborhood:'ch2_neighborhood',stairwell:'ch2_neighborhood',hall3:'ch2_neighborhood',apartment:'ch2_apartment',neighborApartment:'ch2_apartment',basement:'ch2_basement',fields:'ch2_fields'}[c2Scene]||'ch2_neighborhood';
 if(!c2MusicEventKey)fadeToMusic(sceneTrack);
 setChapter2Ambience();
}
function playChapter2MusicEvent(key){
 if(!MUSIC_ASSETS[key])return;
 c2MusicEventKey=key;fadeToMusic(key);
}
function clearChapter2MusicEvent(){
 c2MusicEventKey='';
 setChapter2MusicForScene();
}
function stopChapter2Audio(){
 c2MusicEventKey='';
 for(const a of Object.values(c2AmbientPlayers)){a.pause();a.currentTime=0;}
 c2AmbientActive=[];
}


// Chapter 2 inventory: stable item IDs make duplicate pickup prevention deterministic.
const C2_ITEM_DEFS={
 bottle:{name:'Бутылка',icon:'▣',description:'Бутылка, которую Сергей забрал у дяди Стёпы. Содержимое уже использовано.',type:'story',usable:false},
 badge:{name:'Старый значок',icon:'✦',description:'Потёртый значок с эмблемой какого-то районного кружка. Маленькая пасхалка, которую можно сохранить.',type:'easter-egg',usable:false}
};
let c2Inventory=[];
let c2Collected={};
let c2SelectedItem=null;
let c2InventoryOpen=false;
let c2PosterSeen=false;
function c2AddItem(id){
 if(!C2_ITEM_DEFS[id]||c2Collected[id])return false;
 c2Collected[id]=true;c2Inventory.push(id);c2SaveProgress();return true;
}
// Chapter progress is intentionally scoped to the current browser tab/session.
// sessionStorage survives scene changes and page reloads, but is cleared when the
// browser tab/session is closed. Old localStorage saves are ignored to prevent
// stale coordinates from placing Sergey inside the window/building collision.
const C2_SESSION_SAVE_KEY='pgsn-ch2-session-v2';
function c2SaveProgress(){
 saveSharedSurvivalState();
 try{
  sessionStorage.setItem(C2_SESSION_SAVE_KEY,JSON.stringify({
   inventory:c2Inventory, collected:c2Collected, drank:c2Drank, bottleTaken:c2BottleTaken, hunger:c2Hunger, thirst:c2Thirst, supplies:C2_SUPPLIES.map(v=>v.taken), posterSeen:c2PosterSeen,
   slept:c2Slept, basementVisited:c2BasementVisited, neighborDoorOpen:c2NeighborDoorOpen,
   neighborTalked:c2NeighborTalked, uncleVisible:c2UncleVisible, weekLater:c2WeekLater,
   militaryTalked:c2MilitaryTalked, phase:c2Phase, scene:c2Scene, x:actors.sergey.x,y:actors.sergey.y
  }));
 }catch(e){}
}
function c2LoadProgress(){
 try{
  const s=JSON.parse(sessionStorage.getItem(C2_SESSION_SAVE_KEY)||'null');
  if(!s)return false;
  c2Inventory=Array.isArray(s.inventory)?s.inventory.filter(id=>C2_ITEM_DEFS[id]):[];
  c2Collected=s.collected&&typeof s.collected==='object'?s.collected:{};
  for(const id of c2Inventory)c2Collected[id]=true;
  c2Drank=!!s.drank;c2BottleTaken=!!s.bottleTaken;c2Slept=!!s.slept;
  if(!sharedSurvivalRestored){c2Hunger=Number.isFinite(s.hunger)?clamp(s.hunger,0,100):100;c2Thirst=Number.isFinite(s.thirst)?clamp(s.thirst,0,100):100;}
  c2PosterSeen=!!s.posterSeen;
  if(Array.isArray(s.supplies))C2_SUPPLIES.forEach((v,i)=>v.taken=!!s.supplies[i]);
  c2BasementVisited=!!s.basementVisited;c2NeighborDoorOpen=!!s.neighborDoorOpen;
  c2NeighborTalked=!!s.neighborTalked;c2UncleVisible=!!s.uncleVisible;
  c2WeekLater=!!s.weekLater;c2MilitaryTalked=!!s.militaryTalked;
  c2Phase=s.phase||'arrival';
  const allowed=['neighborhood','stairwell','basement','hall3','apartment','neighborApartment','fields'];
  const scene=allowed.includes(s.scene)?s.scene:'neighborhood';
  const safeSpawns={
   neighborhood:[1080,960],stairwell:[170,320],basement:[155,360],
   hall3:[150,455],apartment:[190,440],neighborApartment:[180,445],fields:[170,720]
  };
  const spawn=safeSpawns[scene]||safeSpawns.neighborhood;
  const x=Number.isFinite(s.x)?s.x:spawn[0],y=Number.isFinite(s.y)?s.y:spawn[1];
  c2SetScene(scene,x,y);
  // Reject legacy/corrupt coordinates that overlap a solid object in the restored scene.
  if(c2Collides(actors.sergey.x,actors.sergey.y))c2SetScene(scene,spawn[0],spawn[1]);
  if(c2NeighborTalked)c2UncleVisible=true;
  return true;
 }catch(e){return false;}
}
function c2RenderInventory(){
 const panel=$('inventory-panel');if(!panel)return;
 panel.classList.toggle('visible',c2InventoryOpen);
 if(!c2InventoryOpen)return;
 const grid=$('inventory-grid');grid.innerHTML='';
 const ids=c2Inventory;
 for(let i=0;i<12;i++){
  const id=ids[i],item=id&&C2_ITEM_DEFS[id],slot=document.createElement('button');
  slot.type='button';slot.className='inventory-slot'+(id===c2SelectedItem?' selected':'');
  if(item){slot.innerHTML='<span class="inventory-icon"></span><b></b>';slot.querySelector('.inventory-icon').textContent=item.icon;slot.querySelector('b').textContent=item.name;slot.addEventListener('click',()=>{c2SelectedItem=id;c2RenderInventory();});}
  else slot.classList.add('empty');
  grid.appendChild(slot);
 }
 const def=c2SelectedItem&&C2_ITEM_DEFS[c2SelectedItem];
 $('inventory-name').textContent=def?def.name:'Предмет не выбран';
 $('inventory-description').textContent=def?(c2SelectedItem==='bottle'&&!c2Drank?'Бутылка, которую Сергей забрал у дяди Стёпы. Содержимое ещё не использовано.':def.description):'Выберите ячейку, чтобы прочитать описание предмета.';
 $('inventory-use').disabled=!def||!def.usable;
}
function c2ToggleInventory(force){
 c2InventoryOpen=force===undefined?!c2InventoryOpen:!!force;
 if(c2InventoryOpen){clearKeys();c2RenderInventory();}
 else {$('inventory-panel').classList.remove('visible');}
}


function c2UpdateSurvival(dt){
 if(c2SurvivalEnded||c2Scene!=='neighborhood'||dialogueOpen||editorOpen||c2InventoryOpen||c2IntroTimer>0||c2SleepPending||c2PeepholeVisible||c2EndingVisible)return;
 c2SurvivalElapsed+=dt;c2SurvivalSaveTimer+=dt;
 c2Hunger=Math.max(0,c2Hunger-100/C2_SURVIVAL_LIMITS.hungerSeconds*dt);
 c2Thirst=Math.max(0,c2Thirst-100/C2_SURVIVAL_LIMITS.thirstSeconds*dt);
 if(c2Hunger<=0||c2Thirst<=0){showSurvivalGameOver(2);return;}
 if(c2SurvivalSaveTimer>=5){c2SurvivalSaveTimer=0;c2SaveProgress();}
}
function c2DrawSurvivalHUD(){
 if(!chapter2Active||c2Scene!=='neighborhood'||c2SurvivalEnded)return;
 const drawBar=(x,y,label,value,color)=>{ctx.fillStyle='rgba(9,15,14,.86)';ctx.fillRect(x,y,178,36);ctx.fillStyle='#e7e9df';ctx.font='bold 11px Arial';ctx.textAlign='left';ctx.fillText(label,x+8,y+13);ctx.fillStyle='#303a36';ctx.fillRect(x+8,y+20,162,9);ctx.fillStyle=color;ctx.fillRect(x+8,y+20,162*value/100,9);ctx.strokeStyle='rgba(230,235,222,.35)';ctx.strokeRect(x+8,y+20,162,9);};
 drawBar(14,76,'ЕДА',c2Hunger,'#d7ad58');drawBar(200,76,'ВОДА',c2Thirst,'#63b8d1');
}
function c2DrawSupplies(){
 if(c2Scene!=='neighborhood')return;
 for(const item of C2_SUPPLIES){if(item.taken)continue;const bob=Math.sin(c2ParticleClock*2.2+item.x*.01)*2;ctx.save();ctx.translate(item.x,item.y+bob);
  ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.ellipse(0,10,12,4,0,0,Math.PI*2);ctx.fill();
  if(item.type==='water'){ctx.fillStyle='#347f9c';ctx.fillRect(-6,-13,12,22);ctx.fillStyle='#a8dce2';ctx.fillRect(-4,-10,3,14);ctx.fillStyle='#d5c18b';ctx.fillRect(-3,-17,6,4);}
  else{ctx.fillStyle='#a87845';ctx.fillRect(-11,-9,22,17);ctx.fillStyle='#e0c58c';ctx.fillRect(-8,-6,16,11);ctx.fillStyle='#6b914c';ctx.fillRect(-4,-11,8,3);}
  ctx.restore();
 }
 // User-supplied poster slot: a clearly visible framed placeholder until the image is added.
 const q=C2_USER_POSTER,px=q.x,py=q.y-120;ctx.fillStyle='#49372b';ctx.fillRect(px-3,py-3,q.w+6,q.h+6);ctx.fillStyle='#d9c99c';ctx.fillRect(px,py,q.w,q.h);
 if(c2PosterImage&&c2PosterImage.complete&&c2PosterImage.naturalWidth)ctx.drawImage(c2PosterImage,px+2,py+2,q.w-4,q.h-4);
 else{ctx.fillStyle='#78594a';ctx.fillRect(px+4,py+4,q.w-8,q.h-8);ctx.fillStyle='#f0dfb6';ctx.font='bold 7px monospace';ctx.textAlign='center';ctx.fillText('?',px+q.w/2,py+22);}
}
function c2NearestSupply(){let best=null,d0=76;for(const item of C2_SUPPLIES){if(item.taken)continue;const d=c2Dist(c2Player(),item);if(d<d0){best=item;d0=d;}}return best;}
function c2CollectSupply(item){if(!item||item.taken)return false;item.taken=true;if(item.type==='water')c2Thirst=Math.min(100,c2Thirst+item.amount);else c2Hunger=Math.min(100,c2Hunger+item.amount);saveSharedSurvivalState();playSfx('pickup');showToast(item.type==='water'?'Найдена вода · жажда утолена':'Найдена еда · голод уменьшился',2.2);c2SaveProgress();return true;}
function c2SceneSize(){
 if(c2Scene==='neighborhood')return C2_WORLD;
 if(c2Scene==='basement')return {w:1480,h:720};
 if(c2Scene==='fields')return {w:1800,h:1050};
 return {w:W,h:H};
}
function c2SetScene(scene,x,y){
 c2Scene=scene;clearKeys();actors.sergey.x=x;actors.sergey.y=y;actors.sergey.dir='down';actors.sergey.visible=true;
 c2SetSceneVisualEffects(scene);
 if(chapter2Active){setChapter2Ambience();if(!c2MusicEventKey)setChapter2MusicForScene();}
 if(scene==='neighborApartment'){actors.nikita.x=375;actors.nikita.y=265;actors.nikita.dir='down';actors.nikita.visible=true;}
 const size=c2SceneSize();
 c2Camera.x=size.w<=W?W/2:clamp(x,W/2,size.w-W/2);
 c2Camera.y=size.h<=H?H/2:clamp(y,H/2,size.h-H/2);
 if(chapter2Active)c2SaveProgress();
}
function c2EnterChapter2(){
 chapter2Active=true;stage='chapter2';controlled='sergey';$('toast').classList.add('chapter2-fade');$('inventory-toggle').style.display='inline-flex';
 setAmbience(false);c2MusicEventKey='';setChapter2MusicForScene();
 c2BasementVisited=false;c2Slept=false;c2NeighborDoorOpen=false;c2NeighborTalked=false;if(typeof c2QuestReset==='function')c2QuestReset();
 c2UncleVisible=false;c2BottleTaken=false;c2WeekLater=false;c2MilitaryTalked=false;c2Drank=false;c2SkeletonMusicStarted=false;
 sergeyBedPose=null;c2Phase='arrival';c2EndingVisible=false;c2FieldTimer=0;c2SleepPending=false;c2CenterMessage='';
 c2InventoryOpen=false;c2Inventory=[];c2Collected={};c2Drank=false;c2SurvivalElapsed=0;c2SurvivalEnded=false;c2SurvivalSaveTimer=0;c2PosterSeen=false;c2BottleTaken=false;c2PeepholeVisible=false;c2PeepholePending=false;c2PeepholeTimer=0;
 const resumed=c2LoadProgress();
 actors.nikita.visible=false;actors.abdu.visible=false;
 setChapter2Ambience();if(!c2MusicEventKey)setChapter2MusicForScene();
 if(!resumed)c2SetScene('neighborhood',1080,960);
 if(c2Phase==='fieldMeet')c2PlaceAbduMeet();
 actors.sergey.dir='up';
 c2ClockText='18:57';$('chapter-label').textContent='ГЛАВА 2 · ПОДВАЛ';$('clock').textContent=c2ClockText+' · РАЙОН';
 setObjective('Идите к своему подъезду');$('edit-dialogues').style.display='none';
 $('chapter2-title').style.display='';$('chapter2-title').classList.add('show');c2IntroTimer=3.3;c2UpdateHint();
 showToast('18:57 · Автобус прибыл в район Сергея',3.4);
}
function c2ShowCenter(text,duration=3.8){c2CenterMessage=text;c2CenterTimer=duration;c2CenterTotal=duration;}
function c2StartDialogueText(script,callback){
 // Chapter 2 uses the exact same queue, portrait, navigation and dialogue panel as Chapter 1.
 beginDialogueQueue(parseDialogueText(script),callback);
}
function c2StartScriptDialogue(key,callback){
 const script=(window.CHAPTER2_DIALOGUES||{})[key]||'Система: Для этой сцены пока нет текста диалога.';
 c2StartDialogueText(script,callback);
}
function c2StartPlaceholderDialogue(label,message,callback){
 c2StartDialogueText(message&&message.includes(':')?message:`Сергей: ${message||label}`,callback);
}
function c2StartSergeyLine(text,callback){c2StartDialogueText(`Сергей: ${text}`,callback);}
function c2TriggerSkeletonMusic(){
 if(c2SkeletonMusicStarted)return;c2SkeletonMusicStarted=true;playChapter2MusicEvent('ch2_skeleton');
}
function c2StopSkeletonMusic(){c2SkeletonMusicStarted=false;clearChapter2MusicEvent();}
function c2Player(){return actors.sergey;}
function c2Dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y);}
const C2_INSPECTABLES={
 neighborhood:[
  {x:410,y:780,label:'Скамейка',text:'Скамейка пережила несколько ремонтов. На досках остались следы от чьих-то ключей.'},
  {x:2165,y:835,label:'Продуктовый',text:'Небольшой районный магазин. За стеклом стоят банки с крупой, несколько бутылок лимонада и хлеб в бумажных пакетах. На двери висит выцветшее объявление: «Перерыв 13:00–14:00».'},
  {x:2565,y:800,label:'Хозтовары',text:'Хозяйственный магазин. В витрине видны лампочки, мотки провода и эмалированные кружки. Половина ценников написана от руки.'},
  {x:1550,y:900,label:'Подъезд',text:'Обычный панельный дом. У входа кто-то оставил старую газету, а домофон давно не светится. На табличке едва читается номер подъезда.'},
  {x:860,y:820,label:'Цветник',text:'Небольшой цветник у дорожки. Цветы посажены неровными рядами, но видно, что за ними ухаживают.'},
  {x:2720,y:1320,label:'Дворовые кусты',text:'Кусты разрослись так, что почти закрывают бордюр. Внутри шуршит что-то маленькое — вероятно, воробей.'},
  {x:1260,y:1090,label:'Дворовая тропинка',text:'Утоптанная земляная тропинка. Люди срезают здесь путь к подъездам, несмотря на аккуратную плитку вокруг.'}
 ],
 basement:[
  {x:280,y:235,label:'Вентиляция',text:'Вентиляционная решётка дребезжит. За ней слышно ровное гудение, будто кто-то оставил включённый старый холодильник.'},
  {x:455,y:260,label:'Электрощит',text:'На щите наклейка «НЕ ВКЛЮЧАТЬ». Некоторые автоматы подписаны от руки, но чернила почти стёрлись.'},
  {x:670,y:230,label:'Трубы',text:'Толстые трубы уходят под потолок. Одна покрыта свежим конденсатом.'},
  {x:1090,y:235,label:'Светильник',text:'Лампа мигает с неприятной регулярностью. Кажется, она вот-вот погаснет.'},
  {x:1350,y:360,label:'Металлическая дверь',text:'Тяжёлая металлическая дверь. Ручка холодная, замок не поддаётся.'}
 ],
 hall3:[
  {x:480,y:265,label:'Окно подъезда',text:'Через мутное стекло видно двор. Кто-то оставил на подоконнике пустую пачку семечек.'},
  {x:150,y:270,label:'Почтовые ящики',text:'Почтовые ящики. На одном нацарапано чьё-то имя, но разобрать его уже невозможно.'}
 ],
 apartment:[
  {x:245,y:145,label:'Кухонный гарнитур',text:'Кухонные шкафчики. На дверцах потёрлись ручки, а одна петля давно просится на замену.'},
  {x:740,y:170,label:'Кровать',text:'Пружины тихо скрипят даже без движения. Пора бы поменять матрас.'},
  {x:800,y:90,label:'Окно',text:'За окном двор и знакомые панельные дома. Стекло немного запотело.'},
  {x:455,y:225,label:'Бутылка',text:'Обычная бутылка. Содержимое пахнет резко и сладковато. Сергей не уверен, что это хорошая идея.'},
  {x:390,y:145,label:'Холодильник',text:'Холодильник. Внутри подозрительно мало продуктов.'},
  {x:410,y:380,label:'Телевизор',text:'Телевизор. Показывает что-то, но звук еле слышен.'},
  {x:325,y:245,label:'Стол',text:'Стол. На клеёнке остался круглый след от горячей кружки и несколько хлебных крошек.'},
  {x:855,y:160,label:'Шкаф',text:'Шкаф. Здесь хранится больше вещей, чем кажется.'},
  {x:485,y:355,label:'Бытовые предметы',text:'Старая настольная лампа и несколько мелочей. Всё стоит на своих местах, будто здесь недавно прибирались.'}
 ],
 neighborApartment:[
  {x:650,y:140,label:'Телевизор',text:'Телевизор шипит на пустом канале. На экране иногда проступают полосы.'},
  {x:190,y:400,label:'Диван',text:'Старый диван с продавленной серединой. На подлокотнике лежит чья-то толстовка.'},
  {x:820,y:360,label:'Шкаф',text:'Шкаф соседей. На верхней полке лежат коробки, а снизу аккуратно сложена обувь.'},
  {x:410,y:390,label:'Стол',text:'На столе чашки, газета и открытая пачка печенья. Похоже, разговор здесь затянулся.'}
 ]
};
function c2InspectNearby(){
 const list=C2_INSPECTABLES[c2Scene]||[];let best=null,bestD=88;
 for(const item of list){const d=c2Dist(c2Player(),item);if(d<bestD){best=item;bestD=d;}}
 // Courtyard residents can be spoken to even when they are not story-critical NPCs.
 if(c2Scene==='neighborhood'){
  for(let i=0;i<C2_NPCS.length;i++){
   const n=C2_NPCS[i],d=c2Dist(c2Player(),n);
   if(d<94&&d<bestD){
    const lines=n.kind==='grandma'?
     ['Бабушка поправляет сумку: «Опять ветер поднялся. А бельё ещё не снято…»','«В магазин лучше до закрытия сходи, сынок. Вечером очередь бывает».','Бабушка кивает на цветник: «Хорошо, что хоть кто-то за двором присматривает».']:
     ['Мужчина на секунду отрывается от телефона: «Автобус? Минут десять назад ушёл».','«Во дворе опять лампа мигает. Заявку подавали — толку пока нет».','Сосед пожимает плечами: «Да всё как обычно. Только асфальт опять обещали поменять».'];
    best={text:lines[i%lines.length]};bestD=d;
   }
  }
  for(const t of C2_TREES){const d=c2Dist(c2Player(),{x:t[0],y:t[1]});if(d<70&&d<bestD){best={text:'Обычное дворовое дерево. На коре видны старые царапины, а у корней пробивается молодая трава.'};bestD=d;}}
  for(const bed of C2_FLOWER_BEDS){const d=c2Dist(c2Player(),{x:bed.x+bed.w/2,y:bed.y+bed.h/2});if(d<76&&d<bestD){best={text:'Цветник у дома. Здесь растут простые дворовые цветы, но кто-то аккуратно убирает сухие листья и поливает землю.'};bestD=d;}}
 }
 if(!best)return false;
 c2StartSergeyLine(best.text);return true;
}
function c2MovePlayer(dt){
 const p=c2Player();p.moving=false;let dx=0,dy=0;if(keys.w||keys.arrowup)dy--;if(keys.s||keys.arrowdown)dy++;if(keys.a||keys.arrowleft)dx--;if(keys.d||keys.arrowright)dx++;
 const m=Math.hypot(dx,dy);if(!m)return;p.moving=true;p.walkPhase=(p.walkPhase||0)+dt*8;const survivalFactor=Math.min(1,Math.max(.45,Math.min(c2Hunger,c2Thirst)/100));const speed=(c2Drank?258:178)*survivalFactor;dx=dx/m*speed*dt;dy=dy/m*speed*dt;
 const edgePad=c2Scene==='apartment'?28:42;const nx=clamp(p.x+dx,edgePad,c2SceneSize().w-edgePad),ny=clamp(p.y+dy,edgePad,c2SceneSize().h-edgePad);
 if(!c2Collides(nx,p.y))p.x=nx;if(!c2Collides(p.x,ny))p.y=ny;
 if(Math.abs(dx)>Math.abs(dy))p.dir=dx>0?'right':'left';else p.dir=dy>0?'down':'up';
}
// Indoor furniture is solid where its base stands on the floor. Rects are in FEET coordinates:
// a character's feet are C2_FEET px below actor.y (drawActor draws the sprite from y-43 to y+35).
const C2_FEET=35;
function c2FeetHit(x,y,rects){const fy=y+C2_FEET;for(const [rx,ry,rw,rh] of rects)if(x+6>rx&&x-6<rx+rw&&fy+3>ry&&fy-3<ry+rh)return true;return false;}
const C2_APT_SOLIDS=[
 [92,100,232,104],[344,100,40,97],                 // kitchen counter, fridge (against the back wall)
 [284,292,88,34],[250,330,24,25],[396,330,24,25],  // table, chairs
 [86,320,64,30],[172,320,64,30],                   // cupboard, bookcase
 [252,424,88,32],[396,484,96,25],[112,488,66,16],  // sofa, TV, entrance door
 [598,184,16,12],[772,316,16,12],                  // floor lamps
 [694,100,88,128],[820,100,64,122],[812,300,64,28],// bed, wardrobe, chest of drawers
 [560,100,16,176],[560,452,16,80]                  // partition with a doorway (feet 276..452)
];
const C2_NEIGHBOR_SOLIDS=[
 [86,100,64,104],[174,100,64,104],[640,100,96,69],[556,184,16,12], // bookcases, TV, lamp
 [90,356,88,34],[394,386,88,36],[360,410,24,26],[494,410,24,26],   // sofa, table, chairs
 [812,380,64,34],                                                   // wardrobe
 [365,290,20,10],[550,295,20,10],[640,325,20,10],[730,285,20,10]   // Nikita and his friends stand still
];
// Extra characters for Chapter 2 scenes reused by other chapters (the bad ending of Chapter 5).
function c2ExtraLayers(off){return typeof c5bLayers==='function'?c5bLayers(off):[];}
function c2Collides(x,y){
 const r=(c2Scene==='apartment'||c2Scene==='neighborApartment')?7:15;
 if(c2Scene==='neighborhood'){
  // Feet-based (as indoors): Sergey can walk right up to a facade instead of stopping ~50 px short of it.
  const fy=y+C2_FEET;
  for(const b of C2_BUILDINGS){const vw=c2BuildingVisualWidth(b),vx=b.x+(b.w-vw)/2,fh=c2BuildingFacadeHeight(b),top=b.y+b.h-fh,bottom=b.y+b.h;if(x+10>vx&&x-10<vx+vw&&fy+3>top&&fy-3<bottom)return true;}
  for(const s of C2_SHOPS)if(x+10>s.x&&x-10<s.x+s.w&&fy+3>s.y&&fy-3<s.y+s.h)return true;
  for(const t of C2_TREES){if(c2TreeOverlapsStructure(t))continue;if(x+6>t[0]-9&&x-6<t[0]+9&&fy+3>t[1]-2&&fy-3<t[1]+14)return true;}
  return false;
 }
 if(c2Scene==='basement'){
  if(x<105||x>1375||y<265||y>575)return true;
  // The end door and the protruding electrical cabinets have solid footprints.
  if(x>1288&&x<1375&&y>268&&y<452)return true;
  for(const [fx,fy,fw,fh] of [[420,180,72,104],[850,180,72,104]])
   if(x+ r>fx&&x-r<fx+fw&&y+r>fy&&y-r<fy+fh)return true;
  return false;
 }
 if(c2Scene==='apartment'){
  // Floor is x 58..902, y 102..522: the feet stay on it (the front skirting is not walkable).
  if(x<74||x>886||y<70||y>485)return true;
  if(c2UncleVisible&&c2FeetHit(x,y,[[497,395,92,36]]))return true; // uncle Styopa lying on the floor
  return c2FeetHit(x,y,C2_APT_SOLIDS);
 }
 if(c2Scene==='neighborApartment'){
  if(x<74||x>886||y<70||y>485)return true;
  return c2FeetHit(x,y,C2_NEIGHBOR_SOLIDS);
 }
 if(c2Scene==='fields')return false;
 if(c2Scene==='stairwell'){
  // Feet stay on the tiled floor (y 312..570); the back wall is not walkable.
  const fy=y+C2_FEET;if(x<52||x>908||fy<316||fy>556)return true;
  return c2FeetHit(x,y,[[678,312,144,116]]); // the basement door frame stands on the floor
 }
 if(c2Scene==='hall3'){
  // Back corridor (floor y 302..389), the short near wall (389..442) and the landing (442..563).
  const fy=y+C2_FEET;if(x<52||x>908||fy<306||fy>546)return true;
  if(fy>383&&fy<448&&!(x>306&&x<419))return true; // the near wall is crossed only through its opening
  return c2FeetHit(x,y,[[437,440,76,44],[722,440,76,44],[834,440,64,18]]); // doors 44, 45, fire cabinet
 }
 return x<90||x>890||y<70||y>535;
}
function c2WorldToScreen(x,y){return{x:x-c2Camera.x+W/2,y:y-c2Camera.y+H/2};}
function c2FillPattern(name,x,y,w,h,fallback){
 const pattern=getWorldPattern(name);
 ctx.fillStyle=pattern||fallback||'#59645f';
 ctx.fillRect(x,y,w,h);
}
function c2DrawSprite(name,x,y,w,h){
 const im=worldImgs[name];
 if(im&&im.complete&&im.naturalWidth){ctx.drawImage(im,x,y,w,h);return true;}
 return false;
}
function c2DrawC2Sprite(name,x,y,w,h){
 const im=chapter2Imgs[name];
 if(im&&im.complete&&im.naturalWidth){ctx.drawImage(im,x,y,w,h);return true;}
 return false;
}
const chapter2Patterns={};
function c2GetPattern(name){
 const image=chapter2Imgs[name];
 if(!image||!image.complete||!image.naturalWidth)return null;
 if(!chapter2Patterns[name])chapter2Patterns[name]=ctx.createPattern(image,'repeat');
 return chapter2Patterns[name];
}
function c2FillC2Pattern(name,x,y,w,h,fallback){
 const pattern=c2GetPattern(name);ctx.fillStyle=pattern||fallback||'#4e5755';ctx.fillRect(x,y,w,h);
}
function c2BuildingFacadeHeight(b){return b.floors===9?360:292;}
// Facades used to be 1.48x wider than their lots and overlapped neighbouring blocks; 1.12x keeps a gap.
function c2BuildingVisualWidth(b){return Math.round((b.w-20)*1.12);}
function c2BuildingFacadeDepth(b){return b.y+b.h;}
function c2DrawFacadeDoor(x,y,w=54,h=70){
 // Recessed Soviet entrance door: masonry reveal, metal frame, wooden leaf and visible handle.
 ctx.fillStyle='#293237';ctx.fillRect(x-w/2-5,y-4,w+10,h+9);
 ctx.fillStyle='#a9aaa0';ctx.fillRect(x-w/2-2,y-2,w+4,h+5);
 ctx.fillStyle='#47352c';ctx.fillRect(x-w/2+3,y+3,w-6,h-1);
 ctx.fillStyle='#704832';ctx.fillRect(x-w/2+7,y+7,w-14,h-10);
 ctx.fillStyle='#9a6843';ctx.fillRect(x-w/2+11,y+11,w-22,h-18);
 ctx.fillStyle='#4d3429';ctx.fillRect(x-w/2+14,y+15,w-28,h-26);
 ctx.fillStyle='#c59a57';ctx.fillRect(x+w/2-17,y+h*.56,5,10);ctx.fillStyle='#f0d17b';ctx.fillRect(x+w/2-16,y+h*.56+2,2,5);
 ctx.fillStyle='#6b7470';ctx.fillRect(x-w/2-8,y+h-1,w+16,6);ctx.fillStyle='#b7b8a9';ctx.fillRect(x-w/2-8,y+h-1,w+16,2);
}
function c2DrawBuildingRoof(b){
 // Quiet rear silhouette only. The bright frame from the former strokeRect
 // looked like a white sticker border and is intentionally removed.
 const visualW=c2BuildingVisualWidth(b),visualX=b.x+(b.w-visualW)/2,facadeH=c2BuildingFacadeHeight(b);
 const facadeY=b.y+b.h-facadeH+2;
 ctx.fillStyle='rgba(0,0,0,.28)';ctx.fillRect(visualX+13,facadeY+14,visualW,facadeH+16);
 ctx.fillStyle='#485250';ctx.fillRect(visualX-3,facadeY-2,visualW+6,facadeH+4);
 // Narrow side reveal creates depth without outlining the entire building.
 ctx.fillStyle='rgba(18,27,28,.45)';ctx.fillRect(visualX+visualW,facadeY+12,9,facadeH-4);
}
function c2DrawBuildingFacade(b,index){
 const facadeH=c2BuildingFacadeHeight(b);
 const facadeY=b.y+b.h-facadeH+2;
 const facadeW=c2BuildingVisualWidth(b),facadeX=b.x+(b.w-facadeW)/2;
 ctx.fillStyle='rgba(0,0,0,.22)';ctx.fillRect(facadeX+2,facadeY+5,facadeW,facadeH);
 if(b.floors===9){
  const variant=index%2?'soviet_panel_tall_blue':'soviet_panel_tall_warm';
  const moduleW=facadeW/2;
  c2DrawC2Sprite(variant,facadeX,facadeY,moduleW,facadeH);
  c2DrawC2Sprite(variant,facadeX+moduleW,facadeY,moduleW,facadeH);
 }else{
  c2DrawC2Sprite('soviet_panel_low',facadeX,facadeY,facadeW,facadeH);
 }
 // Front plinth is the foreground edge of the building, not roof decoration.
 ctx.fillStyle='#424c4b';ctx.fillRect(facadeX+5,b.y+b.h-9,facadeW-10,9);
 ctx.fillStyle='rgba(68,78,73,.7)';ctx.fillRect(facadeX+6,b.y+b.h-9,facadeW-12,2);
 // Preserve the pre-existing interaction/entrance coordinates and their doors.
 const dx=b.doorX||b.x+b.w/2,dy=b.y+b.h-1;
 ctx.fillStyle='#4b5354';ctx.fillRect(dx-25,dy-3,50,13);
 const doorY=dy-70;
 c2DrawFacadeDoor(dx,doorY,54,70);
}
function c2DrawShopRoof(s){
 // Store shadow and side wall. The complete front is painted once below.
 ctx.fillStyle='rgba(0,0,0,.34)';ctx.fillRect(s.x+10,s.y+13,s.w+5,s.h+9);
 ctx.fillStyle='#573d35';ctx.fillRect(s.x+5,s.y+5,s.w,s.h);
}
function c2DrawShopFacade(s){
 const x=s.x,y=s.y,w=s.w,h=s.h;
 // Brick shop body with a dark foundation; all features share one facade grid.
 c2FillPattern('town_wall_brick_tile',x,y+30,w,h-30,'#925440');
 ctx.fillStyle='#49352e';ctx.fillRect(x,y+26,w,8);
 ctx.fillStyle='#bd7658';ctx.fillRect(x+5,y+35,w-10,5);
 ctx.fillStyle='#3e4947';ctx.fillRect(x+4,y+h-12,w-8,12);
 ctx.fillStyle='#252f31';ctx.fillRect(x+4,y+h-12,w-8,4);
 // Sign is physically mounted to the facade instead of floating above the roof.
 const boardW=Math.min(170,w*.58),boardH=27,boardX=x+(w-boardW)/2,boardY=y+7;
 ctx.fillStyle='#382a27';ctx.fillRect(boardX-4,boardY-4,boardW+8,boardH+8);
 ctx.fillStyle='#9a683f';ctx.fillRect(boardX,boardY,boardW,boardH);
 ctx.fillStyle='#e5c27c';ctx.fillRect(boardX+4,boardY+4,boardW-8,boardH-8);
 ctx.fillStyle='#4a352b';ctx.font='bold 13px Arial';ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.fillText((s.label||'МАГАЗИН').toUpperCase(),boardX+boardW/2,boardY+boardH/2+1);
 // Red/cream striped canopy, drawn as one continuous awning with a short valance.
 const awY=y+43,awH=27;
 ctx.fillStyle='#302c2b';ctx.fillRect(x+9,awY-3,w-18,awH+8);
 ctx.fillStyle='#f2e8d2';ctx.fillRect(x+12,awY,w-24,awH);
 const stripeW=(w-24)/8;
 for(let i=0;i<8;i++){
  if(i%2===0){ctx.fillStyle=i%4===0?'#e9544b':'#bd2937';ctx.fillRect(x+12+i*stripeW,awY,stripeW,awH);}
  ctx.fillStyle='rgba(255,255,255,.12)';ctx.fillRect(x+12+i*stripeW,awY,stripeW,3);
 }
 ctx.fillStyle='#43332e';ctx.fillRect(x+12,awY+awH,w-24,5);
 // Display windows: dark frame, glass, shelves and simple grocery silhouettes.
 const winY=y+82,winH=Math.max(45,h-112),doorW=Math.max(42,Math.min(55,w*.17));
 const side=12,gap=9,doorX=x+w-side-doorW,windowArea=doorX-x-side-gap;
 const winW=(windowArea-side-gap)/2;
 for(let i=0;i<2;i++){
  const wx=x+side+i*(winW+gap);
  ctx.fillStyle='#302d2e';ctx.fillRect(wx-3,winY-3,winW+6,winH+6);
  ctx.fillStyle='#7e6651';ctx.fillRect(wx,winY,winW,winH);
  ctx.fillStyle='#8bd1d9';ctx.fillRect(wx+5,winY+5,winW-10,winH-10);
  ctx.fillStyle='rgba(231,248,232,.35)';ctx.fillRect(wx+8,winY+8,Math.max(3,winW*.13),winH-16);
  ctx.fillStyle='#6e5945';ctx.fillRect(wx+5,winY+winH*.65,winW-10,4);
  // Grocery packs and jars behind glass.
  const colors=i===0?['#c98d45','#e7d39a','#7f9a70']:['#b65d4e','#d7bc73','#6f89a7'];
  for(let j=0;j<3;j++){
   const gx=wx+10+j*((winW-25)/3),gy=winY+winH*.32+(j%2)*7;
   ctx.fillStyle=colors[j];ctx.fillRect(gx,gy,Math.max(5,winW*.12),Math.max(10,winH*.26));
   ctx.fillStyle='rgba(255,255,255,.3)';ctx.fillRect(gx+2,gy+2,2,Math.max(4,winH*.1));
  }
 }
 // Entrance door with recessed frame, glass panel, handle, threshold and top transom.
 ctx.fillStyle='#302d30';ctx.fillRect(doorX-3,winY-3,doorW+6,winH+6);
 ctx.fillStyle='#345f86';ctx.fillRect(doorX,winY,doorW,winH);
 ctx.fillStyle='#1f334b';ctx.fillRect(doorX+5,winY+5,doorW-10,winH-10);
 ctx.fillStyle='#84c7dc';ctx.fillRect(doorX+9,winY+9,doorW-18,Math.max(18,winH*.48));
 ctx.fillStyle='#5c412e';ctx.fillRect(doorX+9,winY+winH*.58,doorW-18,winH*.32);
 ctx.fillStyle='#edca72';ctx.fillRect(doorX+doorW-12,winY+winH*.6,4,8);
 ctx.fillStyle='#d4c8a7';ctx.fillRect(doorX-4,winY+winH+3,doorW+8,5);
 // Window/door upper trim is restrained and matches the brick palette.
 ctx.fillStyle='#d99a72';ctx.fillRect(x+4,y+30,w-8,3);
 ctx.textBaseline='alphabetic';
}
function c2TreeOverlapsStructure(t){
 // Only the trunk/base must stay clear of buildings. The old canopy-sized
 // rectangle incorrectly marked nearby trees as structural overlaps.
 const [x,y]=t,tx=x-10,tw=20,ty=y-8,th=24;
 return C2_BUILDINGS.some(b=>tx<b.x+b.w+4&&tx+tw>b.x-4&&ty<b.y+b.h+4&&ty+th>b.y-4)||
  C2_SHOPS.some(s=>tx<s.x+s.w+4&&tx+tw>s.x-4&&ty<s.y+s.h+4&&ty+th>s.y-4);
}
function c2TreeTrunkCollides(px,py,t,playerRadius=15){
 const [tx,ty]=t;
 // Compact trunk hitbox near the tree's ground anchor; foliage is non-solid.
 const left=tx-9,right=tx+9,top=ty-7,bottom=ty+13;
 const nearestX=clamp(px,left,right),nearestY=clamp(py,top,bottom);
 const dx=px-nearestX,dy=py-nearestY;
 return dx*dx+dy*dy<playerRadius*playerRadius;
}
function c2DrawTree(t){
 const [x,y,r]=t;
 // Chapter 2 follows the exact classic/mixed/modern choice: old foliage in
 // classic and mixed; Soviet poplar/birch silhouettes in the updated theme.
 const useSoviet=textureTheme==='modern';
 const variant=Math.abs(Math.round(x+y))%3+1;
 const kind=(Math.round(x+y)%2)?'birch':'poplar';
 const im=useSoviet?chapter2Imgs[`soviet_tree_${kind}_${variant}`]:worldImgs.tree_1;
 ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(x+5,y+10,r*1.15,r*.56,0,0,Math.PI*2);ctx.fill();
 if(im&&im.complete&&im.naturalWidth){
  const h=r*3.65;
  const w=h*im.naturalWidth/im.naturalHeight;
  const sway=Math.sin(elapsed*1.25+(x+y)*.006)*.010;
  ctx.save();ctx.translate(x,y+10);ctx.rotate(sway);
  ctx.drawImage(im,-w/2,-h,w,h);ctx.restore();
 }else{ctx.fillStyle='#315d3e';ctx.beginPath();ctx.arc(x,y-r*.4,r,0,Math.PI*2);ctx.fill();}
}
function c2DrawBench(b){
 if(!c2DrawSprite('town_bench',b.x-46,b.y-27,92,48)){
  const im=worldImgs.bench;if(im&&im.complete&&im.naturalWidth)ctx.drawImage(im,b.x-46,b.y-27,92,48);
  else{ctx.fillStyle='#394548';ctx.fillRect(b.x-38,b.y-8,76,17);}
 }
 // Seed husks and cigarette butts deliberately remain around the benches.
 for(let i=0;i<9;i++){ctx.fillStyle=i%3===0?'#b0a78f':'#d0c5a5';ctx.save();ctx.translate(b.x-30+(i*17)%63,b.y+19+(i%3)*5);ctx.rotate((i%2?1:-1)*.45);ctx.fillRect(0,0,5,2);ctx.restore();}
 ctx.fillStyle='#d4d0c3';ctx.fillRect(b.x+44,b.y+17,9,2);ctx.fillStyle='#d28b5b';ctx.fillRect(b.x+52,b.y+17,3,2);
}
function c2DrawNPC(n){
 const look=n.kind==='grandma'?'grandma':['villager_a','villager_b','grandpa'][Math.round(n.x/10)%3];
 drawTownsperson(look,n.x,n.y-6,{dir:'down',seed:n.walk,name:n.name});
}
const C2_FLOWER_BEDS=[
 {x:410,y:1115,w:150,h:78},{x:610,y:1250,w:150,h:42},{x:1560,y:330,w:190,h:60},
 {x:2070,y:1710,w:230,h:58},{x:2780,y:1110,w:200,h:62},{x:3120,y:1910,w:175,h:58},
 {x:350,y:550,w:135,h:56},{x:1980,y:1190,w:170,h:52},{x:2520,y:560,w:160,h:54},
 {x:180,y:330,w:145,h:54},{x:780,y:420,w:165,h:54},{x:1310,y:440,w:150,h:50},
 {x:2120,y:1240,w:210,h:58},{x:3000,y:1510,w:180,h:56},{x:1020,y:1850,w:165,h:52},
 {x:1800,y:2000,w:160,h:54}
];
const C2_PLANT_CLUSTERS=[
 [390,1200],[560,1300],[720,1330],[1470,570],[1660,560],[2010,1775],[2280,1850],
 [2730,1370],[2930,1350],[3090,1990],[470,530],[620,1150],[1790,1260],[2420,1180],
 [220,430],[870,500],[1330,520],[2160,1320],[2480,1430],[3040,1580],[1120,1910],[1880,2080],
 [3400,1760],[540,2040],[720,2160],[1480,2200]
];
function c2DrawNature(){
 // Planted beds with a restrained wooden/stone edge and mixed flowers.
 for(let bi=0;bi<C2_FLOWER_BEDS.length;bi++){
  const bed=C2_FLOWER_BEDS[bi];
  c2FillPattern('town_grass_tile',bed.x,bed.y,bed.w,bed.h,'#425d43');
  ctx.fillStyle='rgba(44,57,39,.42)';ctx.fillRect(bed.x,bed.y+bed.h-5,bed.w,5);
  ctx.strokeStyle='#7b7659';ctx.lineWidth=2;ctx.strokeRect(bed.x+1,bed.y+1,bed.w-2,bed.h-2);
  const flowerNames=['wildflower_1','wildflower_2','wildflower_3'];
  let n=0;
  for(let fx=bed.x+14;fx<bed.x+bed.w-10;fx+=25){
   const fy=bed.y+bed.h*.52+Math.sin((fx+bi*17)*.11)*8;
   c2DrawSprite(flowerNames[(n+bi)%3],fx,fy-14,22,22);
   if(n%3===0)c2DrawSprite('town_flower_pot',fx+5,bed.y+bed.h-35,20,27);
   n++;
  }
 }
 // Dense but legible courtyard planting: grasses, bushes and wildflowers in clusters.
 const grass=worldImgs.grass_tuft,shrub=worldImgs.shrub;
 for(let i=0;i<252;i++){
  const x=350+(i*113)%2940,y=1090+(i*83)%1160;
  if((x>1060&&x<1210)||(x>1870&&x<2000)||y>1480&&y<1625||(y>870&&y<1070))continue;
  if(C2_BUILDINGS.some(b=>x>b.x-48&&x<b.x+b.w+48&&y>b.y-64&&y<b.y+b.h+48))continue;
  if(C2_SHOPS.some(b=>x>b.x-28&&x<b.x+b.w+28&&y>b.y-32&&y<b.y+b.h+24))continue;
  if(grass&&grass.complete&&grass.naturalWidth&&i%3!==0)ctx.drawImage(grass,x,y,18+(i%3)*3,19+(i%2)*4);
  if(i%8===0)c2DrawSprite('wildflower_'+(i%3+1),x+8,y-8,20,20);
  if(i%13===0&&shrub&&shrub.complete&&shrub.naturalWidth)ctx.drawImage(shrub,x+14,y-8,35,28);
 }
 for(let i=0;i<C2_PLANT_CLUSTERS.length;i++){
  const [x,y]=C2_PLANT_CLUSTERS[i];
  for(let j=0;j<4;j++){
   const px=x+j*18-24,py=y+(j%2)*9;
   c2DrawSprite('wildflower_'+((i+j)%3+1),px,py-13,23,23);
  }
  if(shrub&&shrub.complete&&shrub.naturalWidth)ctx.drawImage(shrub,x-16,y-4,58,42);
 }
 // Litter remains sparse around benches; utility objects give the yards lived-in detail.
 for(const [x,y] of [[360,860],[1900,850],[2150,1660],[3150,1510],[520,1570],[3020,860],[770,1335],[2280,1905]])c2DrawSprite('town_trash',x,y,30,38);
 for(const [x,y] of [[270,855],[1670,875],[2350,885],[3040,1250],[2560,1790],[740,1420],[2200,1120],[3240,1510]])c2DrawSprite('town_lamp',x,y,29,56);
 const litter=worldImgs.seed_litter;
 if(litter&&litter.complete&&litter.naturalWidth){for(const b of C2_BENCHES)ctx.drawImage(litter,b.x-24,b.y+16,32,18);}
}
function c2DrawNeighborhood(){
 c2FillPattern('town_grass_tile',0,0,C2_WORLD.w,C2_WORLD.h,'#3e6648');
 // Main avenue with Town asphalt and concrete sidewalks.
 c2FillPattern('town_road_tile',0,880,C2_WORLD.w,165,'#454d50');
 c2FillPattern('town_pavement_tile',0,860,C2_WORLD.w,22,'#858b89');
 c2FillPattern('town_pavement_tile',0,1045,C2_WORLD.w,24,'#858b89');
 ctx.strokeStyle='#d1c6a5';ctx.lineWidth=3;ctx.setLineDash([46,39]);ctx.beginPath();ctx.moveTo(0,962);ctx.lineTo(C2_WORLD.w,962);ctx.stroke();ctx.setLineDash([]);
 // Secondary residential streets and crossings stay at their original coordinates.
 c2FillPattern('town_road_tile',1085,0,115,880,'#454d50');
 c2FillPattern('town_road_tile',1085,1045,115,C2_WORLD.h-1045,'#454d50');
 c2FillPattern('town_road_tile',1880,0,112,880,'#454d50');
 c2FillPattern('town_road_tile',1880,1045,112,C2_WORLD.h-1045,'#454d50');
 c2FillPattern('town_road_tile',1985,1510,C2_WORLD.w-1985,112,'#454d50');
 c2FillPattern('town_pavement_tile',0,1480,1880,26,'#858b89');
 c2FillPattern('town_pavement_tile',1985,1480,C2_WORLD.w-1985,26,'#858b89');
 ctx.fillStyle='rgba(218,220,207,.72)';for(let i=0;i<6;i++)ctx.fillRect(1095+i*18,880,10,165);
 c2FillPattern('town_pavement_tile',70,840,470,22,'#858b89');
 c2FillPattern('town_pavement_tile',1480,840,420,22,'#858b89');
 c2FillPattern('town_pavement_tile',1990,955,550,22,'#858b89');
 c2FillPattern('town_pavement_tile',2360,1660,440,22,'#858b89');
 // Original courtyard footprints and paths are retained.
 c2FillPattern('town_grass_tile',350,1065,420,245,'#3e6648');
 c2FillPattern('town_pavement_tile',375,1085,370,205,'#858b89');
 c2FillPattern('town_grass_tile',1530,300,380,230,'#3e6648');
 c2FillPattern('town_pavement_tile',1550,320,340,190,'#858b89');
 c2FillPattern('town_grass_tile',2040,1680,580,190,'#3e6648');
 c2FillPattern('town_pavement_tile',2060,1700,540,150,'#858b89');
 c2FillPattern('town_grass_tile',2700,1070,430,260,'#3e6648');
 c2FillPattern('town_pavement_tile',2720,1090,390,220,'#858b89');
 c2FillPattern('town_pavement_tile',1208,680,38,180,'#747d7d');
 c2FillPattern('town_pavement_tile',1180,850,100,25,'#747d7d');
 c2FillPattern('town_pavement_tile',1190,1068,25,175,'#747d7d');
 // Narrow worn dirt paths connect residential entrances to the sidewalks.
 for(const [px,py,pw,ph] of [[1208,850,34,34],[1628,850,34,42],[760,1470,36,42],[1618,1470,36,42],[2358,465,34,44],[2932,815,34,42],[2418,1655,34,42],[3060,2075,34,42]]){
  c2FillPattern('town_dirt_tile',px,py,pw,ph,'#a9895f');
  ctx.fillStyle='rgba(75,55,39,.13)';ctx.fillRect(px+4,py+4,pw-8,ph-8);
 }
 // Small informal footpaths curve through the lawns instead of leaving empty green slabs.
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();
 const paths=[
  [[430,1290],[510,1350],[610,1370]],[[1538,515],[1570,560],[1650,590]],
  [[2080,1850],[2170,1905],[2300,1900]],[[2730,1320],[2810,1360],[2890,1350]],
  [[150,470],[260,535],[390,545]],[[780,545],[875,575],[965,610]],
  [[1300,520],[1380,560],[1450,610]],[[2110,1255],[2250,1315],[2390,1385]],
  [[2580,960],[2720,1005],[2865,1060]],[[3030,1390],[3160,1450],[3310,1505]],
  [[2440,1790],[2530,1845],[2640,1855]],[[540,1900],[650,1955],[760,1980]]
 ];
 ctx.strokeStyle='#6b5b43';ctx.lineWidth=27;for(const p of paths){ctx.beginPath();ctx.moveTo(p[0][0],p[0][1]);ctx.quadraticCurveTo(p[1][0],p[1][1],p[2][0],p[2][1]);ctx.stroke();}
 ctx.strokeStyle='#a88c60';ctx.lineWidth=21;for(const p of paths){ctx.beginPath();ctx.moveTo(p[0][0],p[0][1]);ctx.quadraticCurveTo(p[1][0],p[1][1],p[2][0],p[2][1]);ctx.stroke();}
 ctx.strokeStyle='rgba(213,190,141,.28)';ctx.lineWidth=2;ctx.setLineDash([5,12]);for(const p of paths){ctx.beginPath();ctx.moveTo(p[0][0],p[0][1]);ctx.quadraticCurveTo(p[1][0],p[1][1],p[2][0],p[2][1]);ctx.stroke();}ctx.setLineDash([]);ctx.restore();
 // Soft grass verges along selected paths.
 for(const [gx,gy,gw,gh] of [[395,1280,175,18],[1515,510,190,17],[2060,1840,250,18],[2705,1310,220,18],[175,455,210,15],[785,530,185,15],[1295,505,175,15],[2100,1240,260,16],[2570,945,300,16],[3020,1375,300,16],[2430,1775,235,16],[530,1888,240,16]])c2FillPattern('town_grass_tile',gx,gy,gw,gh,'#476b42');
 c2DrawNature();

 // Rear/roof planes are rendered first. The facades with windows are a separate
 // foreground layer, preventing windows from being painted across roof surfaces.
 C2_BUILDINGS.forEach(c2DrawBuildingRoof);
 C2_SHOPS.forEach(c2DrawShopRoof);
 const depth=[];
 C2_BUILDINGS.forEach((b,i)=>depth.push({y:c2BuildingFacadeDepth(b),draw:()=>c2DrawBuildingFacade(b,i)}));
 C2_SHOPS.forEach(s=>depth.push({y:s.y+s.h,draw:()=>c2DrawShopFacade(s)}));
 C2_TREES.forEach(t=>{if(!c2TreeOverlapsStructure(t))depth.push({y:t[1]+12,draw:()=>c2DrawTree(t)});});
 C2_BENCHES.forEach(b=>depth.push({y:b.y+20,draw:()=>c2DrawBench(b)}));
 C2_NPCS.forEach(n=>depth.push({y:n.y+27,draw:()=>c2DrawNPC(n)}));
 // RedTramway urban props are drawn at their ground anchors and use pixel-nearest scaling.
 if(textureTheme==='modern'){
  for(const [x,y] of [[270,855],[1670,875],[2350,885],[3040,1250],[2560,1790]])
   depth.push({y:y+48,draw:()=>c2DrawC2Sprite('soviet_lighting_pole',x,y-72,32,96)});
  depth.push({y:850,draw:()=>c2DrawC2Sprite('soviet_transport_stop',895,824,62,38)});
 }else{
  depth.push({y:850,draw:()=>c2DrawSprite('town_street_sign',920,818,32,52)});
 }
 depth.push({y:904,draw:()=>c2DrawSprite('town_bench',900,870,68,34)});
 depth.push({y:928,draw:()=>drawBus(830,925,.52)});
 if(c2Phase==='arrival')depth.push({y:c2HomeDoor.y-8,draw:()=>{
  // Small physical entrance number plate instead of floating title text.
  ctx.fillStyle='#293437';ctx.fillRect(c2HomeDoor.x-44,c2HomeDoor.y-72,25,16);
  ctx.fillStyle='#b5b8a7';ctx.fillRect(c2HomeDoor.x-41,c2HomeDoor.y-69,19,10);
  ctx.fillStyle='#39413d';ctx.font='bold 9px Arial';ctx.textAlign='center';ctx.fillText('42',c2HomeDoor.x-31.5,c2HomeDoor.y-61);
 }});
 if(c2Phase==='fieldMeet'&&actors.abdu.visible)depth.push({y:actors.abdu.y+C2_FEET,draw:()=>drawActor('abdu',actors.abdu)});
 depth.push({y:actors.sergey.y+C2_FEET,draw:()=>drawActor('sergey',actors.sergey)});
 depth.push(...c2ExtraLayers(C2_FEET));
 depth.sort((a,b)=>a.y-b.y);
 for(const layer of depth)layer.draw();
}

function c2DrawSkeleton(x,y){
 ctx.save();ctx.fillStyle='rgba(0,0,0,.42)';ctx.beginPath();ctx.ellipse(x+3,y+45,27,8,0,0,Math.PI*2);ctx.fill();
 const im=chapter2Imgs.skeleton_hawaiian;
 if(im&&im.complete&&im.naturalWidth){const h=112,w=h*im.naturalWidth/im.naturalHeight;ctx.drawImage(im,x-w/2,y-h+10,w,h);}
 else{ctx.fillStyle='#e9e2cf';ctx.fillRect(x-12,y-28,24,28);ctx.fillStyle='#17191d';ctx.fillRect(x-14,y-25,28,8);ctx.fillStyle='#087f82';ctx.fillRect(x-17,y,34,28);}
 ctx.restore();drawName(x,y-112,'СКЕЛЕТ');
}
