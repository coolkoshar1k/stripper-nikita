// Chapter 2 side content: three courtyard errands, the dark basement (flashlight + breaker switch)
// and a collection of manga volumes hidden around the district. Draft lines — the author will rewrite them.
// The metal door in the basement stays locked on purpose (it belongs to Chapter 5).
// Part of the game runtime; files share top-level variables and must load in the order listed in index.html.
'use strict';
let c2Q=null;
const C2Q_BAG_DOOR={x:2440,y:1690};          // grandma's entrance (five_south_east)
const C2Q_CAT_SPOT={x:3050,y:1620};           // the cat hides by the shop
const C2Q_TREE={x:2140,y:980};                // the ball is stuck in this tree
const C2Q_BOY={x:2075,y:1035,name:'МАЛЬЧИК'};
const C2Q_FLASHLIGHT={x:260,y:430};
const C2Q_SWITCH={x:456,y:300};
const C2_MANGA=[
 {id:'manga_naruto',scene:'neighborhood',x:300,y:700,title:'«Наруто»',color:'#f08a24'},
 {id:'manga_onepiece',scene:'neighborhood',x:2600,y:300,title:'«Ван-Пис»',color:'#d63b3b'},
 {id:'manga_aot',scene:'neighborhood',x:3300,y:1200,title:'«Атака титанов»',color:'#6b7d4a'},
 {id:'manga_deathnote',scene:'neighborhood',x:1900,y:1700,title:'«Тетрадь смерти»',color:'#1e1e22'},
 {id:'manga_jjk',scene:'stairwell',x:560,y:500,title:'«Магическая битва»',color:'#3f4fa8'},
 {id:'manga_csm',scene:'hall3',x:300,y:520,title:'«Человек-бензопила»',color:'#e6c13a'}
];
for(const m of C2_MANGA)C2_ITEM_DEFS[m.id]={name:'Манга '+m.title,icon:'▤',description:'Том манги '+m.title+'. Кто-то оставил его прямо здесь.',type:'collectible',usable:false};

function c2QuestReset(){
 c2Q={bags:0,cat:0,ball:0,shakes:0,leafTimer:0,flashlight:false,lights:false,catActor:{x:C2Q_CAT_SPOT.x,y:C2Q_CAT_SPOT.y,dir:'left',moving:false,walkPhase:0}};
}
c2QuestReset();
function c2QDone(){return (c2Q.bags===2)+(c2Q.cat===3)+(c2Q.ball===3);}
function c2QMangaCount(){return C2_MANGA.filter(m=>c2Collected[m.id]).length;}
function c2QReward(text){c2Hunger=Math.min(100,c2Hunger+25);c2Thirst=Math.min(100,c2Thirst+25);playSfx('diamond');showToast(text+' Поручения: '+c2QDone()+'/3',3.5);}
function c2QSay(script,cb){c2StartDialogueText(script,cb||(()=>{}));}
function c2QNear(o,r){return c2Dist(c2Player(),o)<r;}

// Returns true when the press of E was used by side content.
function c2QuestInteract(){
 if(!c2Q)c2QuestReset();
 const sc=c2Scene;
 // Manga lying around.
 const manga=C2_MANGA.find(m=>m.scene===sc&&!c2Collected[m.id]&&c2QNear(m,70));
 if(manga){if(c2AddItem(manga.id)){playSfx('pickup');showToast('Найдена манга '+manga.title+'. Манга: '+c2QMangaCount()+'/'+C2_MANGA.length,3);}return true;}
 if(sc==='basement'){
  if(!c2Q.flashlight&&c2QNear(C2Q_FLASHLIGHT,80)){c2Q.flashlight=true;playSfx('pickup');showToast('Сергей нашёл фонарик. Стало видно чуть дальше.',3);setObjective('Найдите рубильник на стене и включите свет');return true;}
  if(c2Q.flashlight&&!c2Q.lights&&c2QNear(C2Q_SWITCH,90)){c2Q.lights=true;playSfx('confirm');showToast('Щёлк! Под потолком загораются лампы.',3);setObjective('Спуститесь вглубь подвала. Там видна металлическая дверь.');return true;}
  if(!c2Q.flashlight&&c2QNear(c2Skeleton,140)){showToast('Слишком темно, чтобы идти дальше. Нужен фонарик — кажется, что-то лежит у входа.',3);return true;}
  return false;
 }
 if(sc!=='neighborhood')return false;
 const grandma=C2_NPCS[1],owner=C2_NPCS[2];
 // Errand 1: grandma's shopping bags.
 if(c2Q.bags===0&&c2QNear(grandma,95)){c2QSay('Бабушка: Сынок, помоги донести сумки до подъезда. Вон тот дом, справа внизу.\nСергей: Конечно, давайте.',()=>{c2Q.bags=1;showToast('Сумки у Сергея. Отнесите их к подъезду бабушки.',3);});return true;}
 if(c2Q.bags===1&&c2QNear(C2Q_BAG_DOOR,110)){c2Q.bags=2;c2QReward('Сумки доставлены. Бабушка угостила пирожками.');return true;}
 if(c2Q.bags===1&&c2QNear(grandma,95)){c2QSay('Бабушка: Подъезд вон там, у большого дома справа внизу. Спасибо, сынок!');return true;}
 // Errand 2: the resident's lost cat.
 if(c2Q.cat===0&&c2QNear(owner,95)){c2QSay('Житель: Ты кота моего не видел? Рыжий такой, Мурзик. Убежал утром куда-то к магазинам.\nСергей: Поищу.',()=>{c2Q.cat=1;showToast('Найдите рыжего кота Мурзика у магазинов.',3);});return true;}
 if(c2Q.cat===1&&c2QNear(c2Q.catActor,80)){c2Q.cat=2;playSfx('pickup');showToast('Мурзик нашёлся и пошёл за Сергеем. Отведите его к хозяину.',3);return true;}
 if(c2Q.cat===2&&c2QNear(owner,110)){c2Q.cat=3;c2Q.catActor.x=owner.x+30;c2Q.catActor.y=owner.y+20;c2QSay('Житель: Мурзик! Вот спасибо, выручил.',()=>c2QReward('Кот вернулся домой.'));return true;}
 // Errand 3: the boy's ball stuck in a tree.
 if(c2Q.ball===0&&c2QNear(C2Q_BOY,95)){c2QSay('Мальчик: Мой мяч на дереве застрял! Можешь его сбить?\nСергей: Сейчас попробую.',()=>{c2Q.ball=1;showToast('Потрясите дерево рядом с мальчиком (E несколько раз).',3);});return true;}
 if(c2Q.ball===1&&c2QNear({x:C2Q_TREE.x,y:C2Q_TREE.y+20},95)){c2Q.shakes++;c2Q.leafTimer=1;playChapter2Sfx('tree_shake_sfx');
  if(c2Q.shakes>=3){c2Q.ball=2;showToast('Мяч упал! Поднимите его.',2.5);}else showToast('Дерево качается... ещё разок!',1.6);return true;}
 if(c2Q.ball===2&&c2QNear({x:C2Q_TREE.x+30,y:C2Q_TREE.y+40},90)){c2Q.ball=25;playSfx('pickup');showToast('Мяч у Сергея. Отдайте его мальчику.',2.5);return true;}
 if(c2Q.ball===25&&c2QNear(C2Q_BOY,100)){c2Q.ball=3;c2QSay('Мальчик: Ура! Спасибо!',()=>c2QReward('Мяч вернулся к мальчику.'));return true;}
 return false;
}
function c2QuestUpdate(dt){
 if(!c2Q)return;
 if(c2Scene==='basement'&&!c2Q.flashlight&&!c2Q.darkHint){c2Q.darkHint=true;setObjective('В подвале темно. Найдите фонарик у входа');}
 if(c2Q.leafTimer>0)c2Q.leafTimer=Math.max(0,c2Q.leafTimer-dt);
 if(c2Scene==='neighborhood'&&c2Q.cat===2)npcFollow(c2Q.catActor,c2Player(),0,dt,(x,y)=>c2Collides(x,y));
}
function c2QDrawCat(c){
 const t=elapsed,step=c.moving?Math.sin(t*14)*2:0,flip=c.dir==='left'?-1:1;
 ctx.save();ctx.translate(c.x,c.y+20);ctx.scale(flip,1);
 ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(0,9,13,4,0,0,Math.PI*2);ctx.fill();
 ctx.strokeStyle='#d2782e';ctx.lineWidth=4;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-10,0);ctx.quadraticCurveTo(-20,-6+Math.sin(t*3)*4,-16,-14);ctx.stroke();
 ctx.fillStyle='#e48a3a';ctx.beginPath();ctx.ellipse(0,0,12,7,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#c46a24';ctx.fillRect(-4,-6,3,10);ctx.fillRect(2,-6,3,10);
 ctx.fillStyle='#e48a3a';ctx.fillRect(-8,4+step,3,6);ctx.fillRect(6,4-step,3,6);
 ctx.beginPath();ctx.arc(11,-6,6,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.moveTo(7,-10);ctx.lineTo(9,-16);ctx.lineTo(12,-11);ctx.moveTo(12,-11);ctx.lineTo(15,-16);ctx.lineTo(16,-9);ctx.fill();
 ctx.fillStyle='#1c1c1c';ctx.fillRect(12,-8,2,2);
 ctx.restore();
}
function c2QDrawManga(m){
 ctx.save();ctx.translate(m.x,m.y+Math.sin(elapsed*2+m.x)*1.5);
 ctx.fillStyle='rgba(255,240,180,'+(.16+Math.sin(elapsed*3+m.y)*.07)+')';ctx.beginPath();ctx.arc(0,0,18,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(-7,-8,16,20);
 ctx.fillStyle=m.color;ctx.fillRect(-9,-11,16,20);ctx.fillStyle='#f4f1e6';ctx.fillRect(-9,-11,3,20);ctx.fillStyle='rgba(255,255,255,.8)';ctx.fillRect(-4,-7,8,3);
 ctx.restore();
}
// World-space drawing (called inside the camera transform).
function c2QuestDrawWorld(){
 if(!c2Q)return;const sc=c2Scene,p=c2Player();
 for(const m of C2_MANGA)if(m.scene===sc&&!c2Collected[m.id])c2QDrawManga(m);
 if(sc==='basement'&&!c2Q.flashlight){ctx.save();ctx.translate(C2Q_FLASHLIGHT.x,C2Q_FLASHLIGHT.y);ctx.fillStyle='rgba(255,240,180,.25)';ctx.beginPath();ctx.arc(0,0,14,0,Math.PI*2);ctx.fill();ctx.fillStyle='#2b2f33';ctx.fillRect(-10,-3,16,6);ctx.fillStyle='#c9c9b5';ctx.fillRect(6,-4,5,8);ctx.restore();}
 if(sc==='basement'&&c2Q.flashlight&&!c2Q.lights){ctx.fillStyle='#fff2cf';ctx.font='bold 11px Arial';ctx.textAlign='center';ctx.fillText('РУБИЛЬНИК · E',C2Q_SWITCH.x,C2Q_SWITCH.y-40);}
 if(sc!=='neighborhood')return;
 // Boy, ball in the tree / on the ground, falling leaves while shaking.
 drawTownsperson('friend_2',C2Q_BOY.x,C2Q_BOY.y,{dir:'right',h:58,seed:3,name:C2Q_BOY.name});
 if(c2Q.ball<2){const sh=c2Q.leafTimer>0?Math.sin(elapsed*40)*4:0;ctx.fillStyle='#e8e8e8';ctx.beginPath();ctx.arc(C2Q_TREE.x+12+sh,C2Q_TREE.y-58,8,0,Math.PI*2);ctx.fill();ctx.fillStyle='#d23b3b';ctx.fillRect(C2Q_TREE.x+5+sh,C2Q_TREE.y-60,14,3);}
 if(c2Q.ball===2){ctx.fillStyle='#e8e8e8';ctx.beginPath();ctx.arc(C2Q_TREE.x+30,C2Q_TREE.y+40,8,0,Math.PI*2);ctx.fill();ctx.fillStyle='#d23b3b';ctx.fillRect(C2Q_TREE.x+23,C2Q_TREE.y+38,14,3);}
 if(c2Q.leafTimer>0)for(let i=0;i<8;i++){const k=1-c2Q.leafTimer;ctx.fillStyle=i%2?'#5e8f3c':'#86b04a';ctx.fillRect(C2Q_TREE.x-30+i*9+Math.sin(elapsed*5+i)*5,C2Q_TREE.y-70+k*90+i*4,4,3);}
 if(c2Q.cat>=1)c2QDrawCat(c2Q.catActor);
 // Things Sergey carries.
 if(c2Q.bags===1){ctx.fillStyle='#8a6d4a';ctx.fillRect(p.x-24,p.y+8,10,13);ctx.fillRect(p.x+14,p.y+8,10,13);ctx.fillStyle='#d9c89a';ctx.fillRect(p.x-22,p.y+6,6,3);ctx.fillRect(p.x+16,p.y+6,6,3);}
 if(c2Q.ball===25){ctx.fillStyle='#e8e8e8';ctx.beginPath();ctx.arc(p.x+18,p.y+6,7,0,Math.PI*2);ctx.fill();ctx.fillStyle='#d23b3b';ctx.fillRect(p.x+12,p.y+4,12,3);}
 // Where to take things.
 const mark=(o,t)=>{ctx.font='bold 11px Arial';const w=ctx.measureText(t).width+16;ctx.fillStyle='rgba(16,25,19,.8)';ctx.fillRect(o.x-w/2,o.y-58,w,20);ctx.fillStyle='#fff2cf';ctx.textAlign='center';ctx.fillText(t,o.x,o.y-44);};
 if(c2Q.bags===1)mark(C2Q_BAG_DOOR,'ПОДЪЕЗД БАБУШКИ');
 if(c2Q.ball===1)mark({x:C2Q_TREE.x,y:C2Q_TREE.y-40},'ПОТРЯСТИ ДЕРЕВО · E');
}
// Screen-space overlay: basement darkness and the side-content counter.
let c2QDarkMasks={};
function c2QDarkMask(r){if(c2QDarkMasks[r])return c2QDarkMasks[r];const c=document.createElement('canvas');c.width=W*2;c.height=H*2;const g=c.getContext('2d');const gr=g.createRadialGradient(W,H,r*.35,W,H,r);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(2,3,4,.97)');g.fillStyle=gr;g.fillRect(0,0,W*2,H*2);c2QDarkMasks[r]=c;return c;}
function c2QuestOverlay(){
 if(!c2Q)return;
 if(c2Scene==='basement'&&!c2Q.lights){const p=c2Player(),sx=p.x-c2Camera.x+W/2,sy=p.y-c2Camera.y+H/2;const r=c2Q.flashlight?(230+Math.sin(elapsed*13)*4):95;ctx.drawImage(c2QDarkMask(c2Q.flashlight?230:95),Math.round(sx-W),Math.round(sy-H));
  if(!c2Q.flashlight){ctx.fillStyle='#d8d0b8';ctx.font='bold 13px Arial';ctx.textAlign='center';ctx.fillText('Темно... Где-то у входа должен быть фонарик',W/2,H-60);}}
 if(c2Scene==='neighborhood'||c2Scene==='stairwell'||c2Scene==='hall3'){
  ctx.fillStyle='#071015cc';ctx.fillRect(W-232,128,214,30);ctx.strokeStyle='#d8c78f88';ctx.strokeRect(W-232,128,214,30);
  ctx.fillStyle='#f1e6c2';ctx.font='bold 12px Arial';ctx.textAlign='left';ctx.fillText('Поручения '+c2QDone()+'/3 · Манга '+c2QMangaCount()+'/'+C2_MANGA.length,W-220,148);
 }
}
