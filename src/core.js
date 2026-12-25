// Shared runtime: asset loading, texture themes, characters, audio, HUD/toasts, dialogue system, game start.
// Part of the game runtime; files share top-level variables and must load in the order listed in index.html.
'use strict';
const ASSETS = window.GAME_ASSETS;
const WORLD_ASSETS = window.WORLD_ASSETS;
const CLASSIC_WORLD_ASSETS = window.CLASSIC_WORLD_ASSETS || {};
const MUSIC_ASSETS = window.MUSIC_ASSETS;
// Optional tracks that may be missing (kept out of the public repository, see .gitignore and audio/CREDITS.md):
// if the file cannot be loaded the entry is removed, so musicFileFor() falls back to the regular track.
for(const key of ['new_music_lake']){if(!MUSIC_ASSETS[key])continue;const probe=new Audio();probe.preload='metadata';probe.addEventListener('error',()=>{delete MUSIC_ASSETS[key];},{once:true});probe.src=MUSIC_ASSETS[key];}
const CHAPTER1_EASTER_EGGS = window.CHAPTER1_EASTER_EGGS || [];
const CHAPTER2_ASSETS = window.CHAPTER2_ASSETS || {};
const chapter2Imgs = {};
for(const [name,src] of Object.entries(CHAPTER2_ASSETS)){const im=new Image();im.src=src;chapter2Imgs[name]=im;}
const $ = id => document.getElementById(id);
const canvas=$('game'),ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height;
const WORLD={w:3600,h:2600};
const keys=Object.create(null);
const imgs={};
for(const [name,src] of Object.entries(ASSETS)){const im=new Image();im.src=src;imgs[name]=im;}

// Visual themes: the original 0.9 look, the full 1.0 texture set, and a mixed
// option that keeps the new terrain but restores the softer original trees.
let textureTheme='mixed';
try {
 const savedTheme=localStorage.getItem('pgsn-texture-theme-v1');
 if(['classic','mixed','modern'].includes(savedTheme))textureTheme=savedTheme;
} catch(e) {}
const worldImageStore={},classicWorldImgs={},worldPatterns={};
const classicTownAliases={
 town_grass_tile:'grass_tile',town_road_tile:'asphalt_tile',town_pavement_tile:'path_tile',
 town_cobble_tile:'cobble_tile',town_dirt_tile:'dirt_tile',town_water_tile:'lake_water',
 town_tree:'tree_1',town_bench:'bench',town_lamp:'lamp',town_flower_pot:'pot'
};
const classicFoliage=new Set(['tree_1','tree_2','tree_3','shrub']);
const worldImgs=new Proxy(worldImageStore,{
 get(target,key){
  if(typeof key!=='string')return target[key];
  let classicKey=null;
  if(textureTheme==='classic')classicKey=classicTownAliases[key]||key;
  else if(textureTheme==='mixed'&&classicFoliage.has(key))classicKey=key;
  if(classicKey&&classicWorldImgs[classicKey])return classicWorldImgs[classicKey];
  return target[key];
 },
 set(target,key,value){target[key]=value;return true;}
});
ctx.imageSmoothingEnabled=false;
for(const [name,src] of Object.entries(WORLD_ASSETS)){const im=new Image();im.src=src;worldImgs[name]=im;}
for(const [name,src] of Object.entries(CLASSIC_WORLD_ASSETS)){const im=new Image();im.src=src;classicWorldImgs[name]=im;}
const DEFAULT_DIALOGUES = window.DEFAULT_DIALOGUES;
let dialogueText={...DEFAULT_DIALOGUES};
try{const saved=localStorage.getItem('kishlak-dialogues-v3');if(saved)dialogueText={...dialogueText,...JSON.parse(saved)};}catch(e){}
const actors={
 sergey:{x:260,y:770,dir:'right',visible:true,name:'СЕРГЕЙ'},
 nikita:{x:1090,y:770,dir:'down',visible:true,name:'НИКИТА'},
 abdu:{x:1330,y:780,dir:'left',visible:false,name:'АБДУГУДБАЙ'}
};
let controlled='sergey';
const camera={x:260,y:770};
const INTRO_DURATION=8;
let state='title',stage='walkToForest',lastTime=0,introTime=0,worldClock=18.77,elapsed=0;
let chapterShown=false,chapterTimer=0,toastTimer=0,dialogueOpen=false,dialogueQueue=[],dialogueIndex=0,afterDialogue=null,currentAudio=null,editorOpen=false;
let texturePanelOpen=false;
let hats=[],hatsCollected=0,nikitaHomeTimer=0,swimStartY=1375,endingShown=false;
const sign={x:900,y:765},busStop={x:180,y:770},sergeyMeet={x:1085,y:770};
const lake={x:1290,y:875,w:560,h:430};
const aryk={x:2100,y:850,w:135,h:640,entry:{x:2058,y:1450},diamond:{x:2165,y:865}};
const buildings=[
 {x:90,y:450,w:155,h:118},{x:330,y:415,w:142,h:112},{x:555,y:500,w:160,h:120},
 {x:100,y:930,w:176,h:120},{x:370,y:970,w:150,h:104},{x:635,y:900,w:150,h:116},
 {x:690,y:330,w:105,h:88},{x:475,y:285,w:95,h:78},{x:1640,y:430,w:145,h:110}
];
const fences=[{x:25,y:380,w:355,h:8},{x:370,y:380,w:8,h:110},{x:725,y:455,w:8,h:140},{x:1780,y:520,w:8,h:165}];
const villageProps=[
 {kind:'well',x:260,y:610,w:70,h:70},{kind:'bench',x:305,y:625,w:88,h:44},
 {kind:'waterpump',x:790,y:535,w:50,h:70},{kind:'lamp',x:795,y:625,w:48,h:96},
 {kind:'pot',x:810,y:955,w:40,h:48},{kind:'pot',x:855,y:1010,w:40,h:48},
 {kind:'clothesline',x:535,y:1110,w:150,h:86},{kind:'bench',x:680,y:1110,w:88,h:44},
 {kind:'bridge',x:2145,y:1155,w:176,h:72},{kind:'pole',x:850,y:460,w:44,h:88},
 {kind:'pole',x:1880,y:515,w:44,h:88},
 {kind:'bench',x:1030,y:655,w:88,h:44},{kind:'bench',x:1180,y:1090,w:88,h:44},
 {kind:'bench',x:760,y:1285,w:88,h:44},{kind:'bench',x:1940,y:655,w:88,h:44},
 {kind:'bench',x:2380,y:1120,w:88,h:44},{kind:'bench',x:2730,y:720,w:88,h:44},
 {kind:'bench',x:3090,y:1680,w:88,h:44},{kind:'bench',x:3310,y:980,w:88,h:44},
 {kind:'pot',x:970,y:635,w:34,h:40},{kind:'pot',x:1240,y:1115,w:34,h:40}
];
const shrubPositions=Array.from({length:112},(_,i)=>({x:55+((i*173)% (WORLD.w-110)),y:130+((i*97)%(WORLD.h-260)),scale:.62+(i%4)*.13})).filter(p=>!(p.x<2100&&p.y>690&&p.y<875)&&!buildings.some(b=>p.x>b.x-55&&p.x<b.x+b.w+55&&p.y>b.y-48&&p.y<b.y+b.h+48)&&!((p.x-lake.x-lake.w/2)**2/(lake.w/2+60)**2+(p.y-lake.y-lake.h/2)**2/(lake.h/2+60)**2<1)&&!(p.x>aryk.x-55&&p.x<aryk.x+aryk.w+55&&p.y>aryk.y-50&&p.y<aryk.y+aryk.h+60));
const civilians=[{x:230,y:660,walk:0,dx:1,look:'grandpa'},{x:570,y:760,walk:1.4,dx:-1,look:'villager_a'},{x:700,y:675,walk:2.1,dx:1,look:'grandma'},{x:430,y:1100,walk:1.2,dx:-1,look:'villager_b'}];
let seed=147;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
const trees=[];
for(let i=0;i<330;i++){
 let x=40+rand()*(WORLD.w-80),y=70+rand()*(WORLD.h-140);
 if(y>710&&y<890&&x<2020)continue;
 if(x>lake.x-40&&x<lake.x+lake.w+40&&y>lake.y-40&&y<lake.y+lake.h+40)continue;
 if(x>aryk.x-70&&x<aryk.x+aryk.w+80&&y>aryk.y-70&&y<aryk.y+aryk.h+70)continue;
 if(buildings.some(b=>x>b.x-40&&x<b.x+b.w+40&&y>b.y-55&&y<b.y+b.h+55))continue;
 trees.push({x,y,r:22+rand()*16,variant:Math.floor(rand()*3)});
}
// Deliberate forest borders beside the route to the lake.
for(let i=0;i<36;i++){
 const x=760+rand()*1050,side=rand()<.5?-1:1,y=770+side*(135+rand()*270);
 if(x>lake.x-50&&x<lake.x+lake.w+50&&y>lake.y-50&&y<lake.y+lake.h+50)continue;
 trees.push({x,y,r:25+rand()*15,variant:Math.floor(rand()*3)});
}
// Resolve the two chapter-one easter eggs from the author's placement notes.
const nearestLakeTree = trees.reduce((best, t) => {
 const d = Math.hypot(t.x-(lake.x+lake.w/2), t.y-(lake.y+lake.h/2));
 return !best || d < best.d ? {tree:t,d} : best;
}, null)?.tree || {x:lake.x+lake.w/2-70,y:lake.y-100};
const arykBridge = villageProps.find(p=>p.kind==='bridge') || {x:aryk.x,y:aryk.y+300,w:176,h:72};
const chapter1EasterEggItems = CHAPTER1_EASTER_EGGS.map(def => {
 const anchor = def.placement==='nearest_lake_tree' ? nearestLakeTree : arykBridge;
 const baseX = def.placement==='nearest_lake_tree' ? anchor.x : anchor.x + (anchor.w||0)/2;
 const baseY = def.placement==='nearest_lake_tree' ? anchor.y : anchor.y + (anchor.h||0)/2;
 return {...def, x:baseX+(def.offsetX||0), y:baseY+(def.offsetY||0), r:def.radius||72, easterEgg:true};
});
hats=[
 {x:1390,y:965},{x:1515,y:915},{x:1645,y:990},{x:1770,y:1085},{x:1600,y:1170},
 {x:1450,y:1135},{x:1700,y:1230},{x:1350,y:1050},{x:1540,y:1050},{x:1730,y:1000}
].map((p,i)=>({...p,got:false,phase:i*.7}));
function active(){return actors[controlled];}
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y);}
function insideLake(x,y,pad=0){const rx=Math.max(1,lake.w/2-pad),ry=Math.max(1,lake.h/2-pad),dx=(x-lake.x-lake.w/2)/rx,dy=(y-lake.y-lake.h/2)/ry;return dx*dx+dy*dy<1;}
function insideAryk(x,y,pad=8){return x>aryk.x+pad&&x<aryk.x+aryk.w-pad&&y>aryk.y+pad&&y<aryk.y+aryk.h-pad;}
const inspectables=[
 {label:'Колодец',x:295,y:645,r:70,text:'Старый колодец. Камни отполированы руками и верёвками. Вода прохладная, но ведро выглядит подозрительно тяжёлым.'},
 {label:'Лавочка',x:349,y:647,r:58,text:'Обычная деревянная лавочка. Краска давно облезла, зато место удобное: отсюда видно почти всю улицу.'},
 {label:'Водяной насос',x:815,y:570,r:64,text:'Ручной насос. На металле проступила ржавчина. Похоже, им до сих пор пользуются.'},
 {label:'Фонарь',x:819,y:670,r:58,text:'Старый уличный фонарь. Лампочка мерцает, но пока ещё держится.'},
 {label:'Глиняные кувшины',x:850,y:980,r:62,text:'Пара больших кувшинов. В одном, кажется, хранят воду, другой закрыт тряпкой.'},
 {label:'Верёвка с бельём',x:610,y:1150,r:76,text:'На верёвке сушится бельё. Ветер слегка раскачивает ткань.'},
 {label:'Мостик',x:2230,y:1190,r:82,text:'Небольшой деревянный мостик через арык. Доски скрипят, когда на них наступаешь.'},
 {label:'Автобусная остановка',x:180,y:770,r:76,text:'Небольшая остановка у дороги. Автобус уже уехал, и вокруг снова тихо.'},
 {label:'Табличка лесопосадки',x:900,y:765,r:70,text:'Деревянная табличка указывает на лесопосадку. Краска выцвела от солнца и дождей.'},
 ...chapter1EasterEggItems
];
function nearestInspectable(p,max=66){let best=null,bestD=max;for(const item of inspectables){const d=dist(p,item);if(d<bestD){best=item;bestD=d;}}return best;}
function inspectItem(item){if(!item)return;playSfx('dialogue');dialogueQueue=[{speaker:'Сергей',audio:null,text:item.text}];dialogueIndex=0;afterDialogue=null;dialogueOpen=true;for(const k in keys)keys[k]=false;$('dialogue').classList.add('visible');showDialogueLine();}
function showToast(t,time=2.7){$('toast').textContent=typeof touchText==='function'?touchText(t):t;$('toast').classList.add('show');toastTimer=time;}
function setObjective(t){$('objective').textContent=typeof touchText==='function'?touchText(t):t;}
function getImagePortrait(speaker){const s=(speaker||'').toLowerCase();if(typeof p2Portrait==='function'){const p=p2Portrait(s);if(p)return p;}if(s.includes('военный')&&chapter2Imgs.military_portrait)return chapter2Imgs.military_portrait;if(s.includes('скелет')&&chapter2Imgs.skeleton_portrait)return chapter2Imgs.skeleton_portrait;if(s.includes('джони')||s.includes('джонатан')||s.includes('jonathan'))return imgs.joni_portrait||imgs.sergey_portrait;if(s.includes('абду'))return imgs.abdu_portrait;if(s.includes('рус'))return imgs.rusya_portrait;if((s.includes('тень')||s.includes('???')||s.includes('голос'))&&typeof c5ShadowPortrait!=='undefined')return c5ShadowPortrait;if(typeof townsfolkImgs!=='undefined'){if(s.includes('бабушк'))return townsfolkImgs.grandma_front;if(s.includes('мальчик'))return townsfolkImgs.friend_2_front;if(s.includes('житель'))return townsfolkImgs.villager_b_front;}if((s.includes('отец')||s.includes('незнаком'))&&typeof c5bFatherPortrait==='function')return c5bFatherPortrait();if(s.includes('никит'))return imgs.nikita_portrait;if(s.includes('серг'))return imgs.sergey_portrait;return imgs.sergey_portrait;}
// ---------- Player decisions ----------
// Everything Sergey chooses is stored here and saved in the browser, so later chapters and the ending can react.
// flags: named decisions (e.g. dream=told); rel: attitude of each character (+/-); log: what was chosen and where.
const STORY_KEY='pgsn-story-v1';
let story={flags:{},rel:{},log:[]};
try{const s=JSON.parse(localStorage.getItem(STORY_KEY)||'null');if(s&&s.flags)story={flags:s.flags||{},rel:s.rel||{},log:s.log||[]};}catch(e){}
function storySave(){try{localStorage.setItem(STORY_KEY,JSON.stringify(story));}catch(e){}}
function storyReset(){story={flags:{},rel:{},log:[]};storySave();}
function storyFlag(name){return story.flags[name];}
function storyRel(name){return story.rel[name]||0;}
// Every choice moves Sergey towards the good (end+1) or the bad (end-1) ending. A tie counts as good.
function storyEnding(){return storyRel('end')>=0?'good':'bad';}
// effects: "diamond=share, abdu+1, nikita-1"
function storyApply(effects,label){
 for(const e of String(effects||'').split(',').map(x=>x.trim()).filter(Boolean)){
  let m=e.match(/^([\wа-яё]+)\s*=\s*(.+)$/i);if(m){story.flags[m[1]]=m[2].trim();continue;}
  m=e.match(/^([\wа-яё]+)\s*([+-])\s*(\d+)$/i);if(m){story.rel[m[1]]=(story.rel[m[1]]||0)+(m[2]==='+'?1:-1)*Number(m[3]);}
 }
 story.log.push({chapter:$('chapter-label').textContent,choice:label});storySave();
}
// Conditions for "[if ...]" lines: "flag=value", "flag" (is set), "!flag", "nikita>0", "abdu<=-1".
function storyCheck(cond){
 cond=cond.trim();let m;
 if((m=cond.match(/^([\wа-яё]+)\s*(>=|<=|>|<)\s*(-?\d+)$/i))){const v=storyRel(m[1]),n=Number(m[3]);return m[2]==='>'?v>n:m[2]==='<'?v<n:m[2]==='>='?v>=n:v<=n;}
 if((m=cond.match(/^([\wа-яё]+)\s*=\s*(.+)$/i)))return storyFlag(m[1])===m[2].trim();
 if(cond.startsWith('!'))return !storyFlag(cond.slice(1).trim());
 return !!storyFlag(cond);
}
// Dialogue script format (one line per replica):
//   Имя: реплика
//   [if dream=told] Имя: реплика, которая звучит только при этом условии
//   ? Вариант ответа Сергея | эффекты | Имя: ответ / Имя: ещё ответ
// Consecutive "?" lines form one choice. Effects and replies are optional.
function parseDialogueLine(line){
 const i=line.indexOf(':');let head=i>=0?line.slice(0,i).trim():'СИСТЕМА';let text=i>=0?line.slice(i+1).trim():line;
 let parts=head.split('|');return {speaker:parts[0]||'СИСТЕМА',audio:parts[1]||null,text:text||'…'};
}
function parseDialogueText(source){
 const raw=String(source||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean),out=[];
 for(let line of raw){
  const cond=line.match(/^\[if\s+([^\]]+)\]\s*(.*)$/i);
  // conditions are checked when the line is about to be shown, so a choice earlier in the same dialogue counts
  let when=null;if(cond){when=cond[1];line=cond[2];if(!line)continue;}
  // A choice is "? text | ..." (one question mark, then a space); "???: ..." is an ordinary line by an unknown speaker.
  if(/^\?\s/.test(line)){
   const [text,effects,replies]=line.slice(1).split('|').map(x=>(x||'').trim());
   const opt={text,effects,reply:(replies||'').split(' / ').map(x=>x.trim()).filter(Boolean).map(parseDialogueLine)};
   const last=out[out.length-1];
   if(last&&last.choice)last.options.push(opt);else out.push({choice:true,speaker:'Сергей',text:'Что ответить?',options:[opt]});
   continue;
  }
  const item=parseDialogueLine(line);if(when)item.cond=when;out.push(item);
 }
 return out;
}
let choiceIndex=0;
function renderChoices(){
 const d=dialogueQueue[dialogueIndex],box=$('choices');
 if(!d||!d.choice){box.style.display='none';box.innerHTML='';return;}
 box.style.display='flex';box.innerHTML='';
 d.options.forEach((o,i)=>{const b=document.createElement('button');b.type='button';b.className='choice'+(i===choiceIndex?' selected':'');b.textContent=(i+1)+'. '+o.text;b.addEventListener('click',()=>pickChoice(i));b.addEventListener('mouseenter',()=>{choiceIndex=i;renderChoices();});box.appendChild(b);});
}
function moveChoice(delta){const d=dialogueQueue[dialogueIndex];if(!d||!d.choice)return;choiceIndex=(choiceIndex+delta+d.options.length)%d.options.length;playSfx('click');renderChoices();}
// Sergey says the chosen line, the consequences are stored, then the replies for that option play.
function pickChoice(i){
 const d=dialogueQueue[dialogueIndex];if(!d||!d.choice||!d.options[i])return;
 const o=d.options[i];storyApply(o.effects,o.text);playSfx('confirm');
 dialogueQueue.splice(dialogueIndex,1,{speaker:d.speaker||'Сергей',audio:null,text:o.text},...o.reply);
 choiceIndex=0;showDialogueLine();
}
function parseDialogue(key){return parseDialogueText(dialogueText[key]||'');}
let musicPlayer=null,ambientPlayer=null,currentMusicKey='',musicStarted=false,musicVolume=.30,sfxVolume=.42,ambienceVolume=.14,soundMuted=false,sfxContext=null,musicFadeToken=0;
// Chapter 2 audio can be switched between the owner's original tracks and the added alternative pack.
let c2AudioPack='alternate';
try{const ss=JSON.parse(localStorage.getItem('kishlak-sound-v1')||'{}');musicVolume=Number.isFinite(ss.music)?ss.music:musicVolume;sfxVolume=Number.isFinite(ss.sfx)?ss.sfx:sfxVolume;ambienceVolume=Number.isFinite(ss.ambience)?ss.ambience:ambienceVolume;soundMuted=!!ss.muted;c2AudioPack=ss.chapter2Pack==='original'?'original':'alternate';}catch(e){}
function persistSound(){try{localStorage.setItem('kishlak-sound-v1',JSON.stringify({music:musicVolume,sfx:sfxVolume,ambience:ambienceVolume,muted:soundMuted,chapter2Pack:c2AudioPack}));}catch(e){}}
function updateSoundUI(){const m=$('music-volume'),s=$('sfx-volume'),a=$('ambience-volume'),b=$('sound-mute'),p=$('chapter2-audio-pack');if(m)m.value=String(Math.round(musicVolume*100));if(s)s.value=String(Math.round(sfxVolume*100));if(a)a.value=String(Math.round(ambienceVolume*100));if(b)b.textContent=soundMuted?'ВКЛЮЧИТЬ ЗВУК':'ВЫКЛЮЧИТЬ ЗВУК';if(p)p.value=c2AudioPack;}
function setChapter2AudioPack(pack){
 if(pack!=='original'&&pack!=='alternate')return;
 if(c2AudioPack===pack){updateSoundUI();return;}
 c2AudioPack=pack;persistSound();updateSoundUI();
 if(chapter2Active){
  if(c2MusicEventKey)fadeToMusic(c2MusicEventKey);else setChapter2MusicForScene();
  setChapter2Ambience();
 }
 showToast(pack==='alternate'?'Аудио главы 2: альтернативный набор':'Аудио главы 2: твои оригинальные треки',2.2);
}
function ensureSound(){try{const C=window.AudioContext||window.webkitAudioContext;if(C){if(!sfxContext)sfxContext=new C();if(sfxContext.state==='suspended')sfxContext.resume();}}catch(e){}}
let musicSwapToken=0;
// Music sets (menu → Звук → «Набор музыки»): in chapter 2 the "alternate" set plays alt_* tracks;
// from chapter 3 on the "original" set plays new_* tracks and the "alternate" set keeps the regular ones.
// Returns the MUSIC_ASSETS key that will actually be played for a scene's music key.
function musicFileFor(key){
 const laterChapter=(typeof chapter3Active!=='undefined'&&chapter3Active)||(typeof chapter4Active!=='undefined'&&chapter4Active)||(typeof chapter5Active!=='undefined'&&chapter5Active);
 if(chapter2Active&&key.startsWith('ch2_')&&c2AudioPack==='alternate'&&MUSIC_ASSETS['alt_'+key])return 'alt_'+key;
 if(laterChapter&&c2AudioPack==='original'&&MUSIC_ASSETS['new_'+key])return 'new_'+key;
 return key;
}
function fadeToMusic(key){
 if(!musicStarted)return;
 const alternativeKey=musicFileFor(key);
 const source=MUSIC_ASSETS[alternativeKey];if(!source)return;
 const normalizedSource=new URL(source,document.baseURI).href;
 if(currentMusicKey===key&&musicPlayer&&musicPlayer.src===normalizedSource)return;
 const token=++musicFadeToken;
 const player=musicPlayer||(musicPlayer=new Audio());
 player.loop=key!=='ch2_fields_arrival';player.preload='auto';
 const hadTrack=!!player.src&&!player.paused&&player.volume>.002;
 const initialVolume=hadTrack?player.volume:0;
 const fadeOutStart=performance.now();
 const startNewTrack=()=>{
  if(token!==musicFadeToken)return;
  player.pause();
  try{player.currentTime=0;}catch(e){}
  player.src=source;player.loop=key!=='ch2_fields_arrival';player.preload='auto';player.volume=0;
  currentMusicKey=key;
  const playResult=player.play();
  if(playResult&&typeof playResult.catch==='function')playResult.catch(error=>{
   if(token===musicFadeToken){console.warn('Music playback failed:',key,error);}
  });
  const fadeInStart=performance.now();
  function fadeIn(now){
   if(token!==musicFadeToken)return;
   const t=Math.max(0,Math.min(1,(now-fadeInStart)/650));
   player.volume=(soundMuted?0:musicVolume)*t;
   if(t<1)requestAnimationFrame(fadeIn);
   else player.volume=soundMuted?0:musicVolume;
  }
  requestAnimationFrame(fadeIn);
 };
 if(!hadTrack){startNewTrack();return;}
 function fadeOut(now){
  if(token!==musicFadeToken)return;
  const t=Math.max(0,Math.min(1,(now-fadeOutStart)/450));
  player.volume=initialVolume*(1-t);
  if(t<1)requestAnimationFrame(fadeOut);else startNewTrack();
 }
 requestAnimationFrame(fadeOut);
}
let ambientIsOn=false;function setAmbience(on){if(!MUSIC_ASSETS.river_ambience)return;if(!ambientPlayer){ambientPlayer=new Audio(MUSIC_ASSETS.river_ambience);ambientPlayer.loop=true;ambientPlayer.volume=0;}ambientPlayer.volume=soundMuted?0:ambienceVolume;if(on===ambientIsOn)return;ambientIsOn=on;if(on){ambientPlayer.play().catch(()=>{});}else{ambientPlayer.pause();ambientPlayer.currentTime=0;}}
// Tracks that are sound beds (water, birds, field) rather than music: the river ambience is not layered on top of them.
const AMBIENCE_TRACKS=new Set(['new_music_lake','new_music_village','new_music_fields','field_wind_ambience']);
function musicIsAmbience(key){return AMBIENCE_TRACKS.has(musicFileFor(key));}
function syncSoundForScene(){if(!musicStarted)return;if(typeof part2Active!=='undefined'&&(part2Active||p2MenuOpen)){fadeToMusic(p2MusicKey());setAmbience(false);return;}if(chapter2Active){setAmbience(false);return;}if(typeof chapter4Active!=='undefined'&&chapter4Active){fadeToMusic(c4MusicKey());setAmbience(c4Scene==='pool'&&!musicIsAmbience(c4MusicKey()));return;}if(typeof chapter5Active!=='undefined'&&chapter5Active){fadeToMusic(c5MusicKey());setAmbience(false);return;}if(typeof chapter3Active!=='undefined'&&chapter3Active){fadeToMusic(c2AudioPack==='original'&&(c3Scene==='fields'||c3Scene==='orchard')?'music_fields':'music_village');setAmbience(!!c3SwimFree);return;}if(stage==='chapter2')return;let key='music_village';if(stage==='collectHats')key='music_lake';else if(stage==='swim'||stage==='ending')key='music_river';fadeToMusic(key);setAmbience(stage==='collectHats'||stage==='swim');}
function changeSoundLevels(){
 if(musicPlayer&&!musicPlayer.paused)musicPlayer.volume=soundMuted?0:musicVolume;
 if(ambientPlayer)ambientPlayer.volume=soundMuted?0:ambienceVolume;
 for(const [key,a] of Object.entries(c2AmbientPlayers))a.volume=soundMuted?0:ambienceVolume/Math.max(1,c2AmbientActive.length);
 persistSound();updateSoundUI();
}
function toggleSoundPanel(force){const panel=$('sound-panel');if(!panel)return;const open=force===undefined?panel.style.display!=='block':force;panel.style.display=open?'block':'none';if(open)updateSoundUI();}
const TEXTURE_THEME_LABELS={classic:'Классический стиль 0.9',mixed:'Смешанный стиль: новый мир и прежние деревья',modern:'Обновлённый стиль 1.0'};
function updateTextureUI(){
 document.querySelectorAll('input[name="texture-theme"]').forEach(input=>{input.checked=input.value===textureTheme;});
}
function setTextureTheme(theme,announce=true){
 if(!['classic','mixed','modern'].includes(theme))return;
 textureTheme=theme;
 try{localStorage.setItem('pgsn-texture-theme-v1',theme);}catch(e){}
 for(const key of Object.keys(worldPatterns))delete worldPatterns[key];
 updateTextureUI();
 if(announce&&state==='playing')showToast('Оформление: '+TEXTURE_THEME_LABELS[theme],2.4);
}
function toggleTexturePanel(force){
 const panel=$('texture-panel');if(!panel)return;
 const open=force===undefined?panel.style.display!=='block':force;
 panel.style.display=open?'block':'none';texturePanelOpen=open;
 if(open){toggleSoundPanel(false);clearKeys();updateTextureUI();}
}

function playSfx(kind='click'){if(soundMuted||sfxVolume<=0||!sfxContext)return;const now=sfxContext.currentTime;const osc=sfxContext.createOscillator(),gain=sfxContext.createGain();osc.type=kind==='pickup'?'triangle':'square';let f=kind==='pickup'?740:kind==='confirm'?520:kind==='dialogue'?360:kind==='diamond'?980:260;osc.frequency.setValueAtTime(f,now);if(kind==='pickup'||kind==='diamond')osc.frequency.exponentialRampToValueAtTime(f*1.55,now+.13);else osc.frequency.exponentialRampToValueAtTime(f*.72,now+.08);gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(Math.max(.0002,sfxVolume*.11),now+.012);gain.gain.exponentialRampToValueAtTime(.0001,now+(kind==='diamond'?.38:.16));osc.connect(gain);gain.connect(sfxContext.destination);osc.start(now);osc.stop(now+(kind==='diamond'?.4:.18));}
function unlockSound(){musicStarted=true;ensureSound();fadeToMusic('music_village');setAmbience(false);}
function stopAudio(){if(currentAudio){try{currentAudio.pause();currentAudio.currentTime=0;}catch(e){}currentAudio=null;}}
function showDialogueLine(){
 while(dialogueQueue[dialogueIndex]&&dialogueQueue[dialogueIndex].cond&&!storyCheck(dialogueQueue[dialogueIndex].cond))dialogueQueue.splice(dialogueIndex,1);
 const d=dialogueQueue[dialogueIndex];if(!d){dialogueIndex=dialogueQueue.length-1;dialogueQueue.push({speaker:'',text:''});dialogueIndex=dialogueQueue.length-1;nextDialogue();return;}
 $('speaker').textContent=d.speaker.toUpperCase();$('line').textContent=d.text;
 {const sys=/^систем/i.test(d.speaker||'');$('portrait-frame').style.display=sys?'none':'';$('dialogue').classList.toggle('no-portrait',sys);if(!sys)$('portrait').src=getImagePortrait(d.speaker).src;}
 $('voice-note').textContent=d.audio?'Голосовая дорожка: '+d.audio:'Enter — следующая реплика';
 $('continue').textContent='ДАЛЕЕ ▶';
 if(d.choice){$('voice-note').textContent='1–'+d.options.length+' или ↑/↓ — выбрать · Enter — ответить';$('continue').textContent='ОТВЕТИТЬ ▶';}
 $('dialogue').classList.toggle('has-choice',!!d.choice);renderChoices();
 stopAudio();if(d.audio){currentAudio=new Audio(d.audio);currentAudio.play().catch(()=>{});}
}
function beginDialogueQueue(queue,callback){
 playSfx('dialogue');dialogueQueue=Array.isArray(queue)?queue:[];dialogueIndex=0;afterDialogue=callback||null;
 if(!dialogueQueue.length){if(afterDialogue)afterDialogue();return;}
 dialogueOpen=true;clearKeys();$('dialogue').classList.remove('alpha-placeholder');$('dialogue').classList.add('visible');showDialogueLine();
}
function startDialogue(key,callback){beginDialogueQueue(parseDialogue(key),callback);}

function nextDialogue(){if(!dialogueOpen)return;{const c=dialogueQueue[dialogueIndex];if(c&&c.choice){pickChoice(choiceIndex);return;}}if(dialogueIndex<dialogueQueue.length-1){dialogueIndex++;showDialogueLine();}else{dialogueOpen=false;stopAudio();$('choices').style.display='none';$('dialogue').classList.remove('visible','alpha-placeholder','has-choice');const cb=afterDialogue;afterDialogue=null;if(cb)cb();}}
function clearKeys(){for(const k in keys)keys[k]=false;}
function resetChapterStart(){
 if(typeof C1_PAGES!=='undefined'){c1PagesFound=new Set();c1EndingWaiting=false;}
 controlled='sergey';stage='walkToForest';chapterShown=false;chapterTimer=0;hatsCollected=0;
 actors.sergey.x=260;actors.sergey.y=770;actors.sergey.dir='right';actors.sergey.visible=true;
 actors.nikita.x=1090;actors.nikita.y=770;actors.nikita.dir='down';actors.nikita.visible=true;
 actors.abdu.x=1330;actors.abdu.y=780;actors.abdu.dir='left';actors.abdu.visible=false;
 hats.forEach(h=>h.got=false);camera.x=actors.sergey.x;camera.y=actors.sergey.y;
 dialogueOpen=false;dialogueQueue=[];dialogueIndex=0;afterDialogue=null;stopAudio();$('dialogue').classList.remove('visible');
}
function startGame(){
 storyReset();
 unlockSound();playSfx('confirm');resetChapterStart();clearKeys();$('title-screen').style.display='none';$('intro-ui').style.display='flex';$('hud').style.display='none';$('ending-card').style.display='none';state='intro';introTime=0;lastTime=performance.now();
 $('game-wrap').focus({preventScroll:true});
}
function finishIntro(skipped=false){
 if(state!=='intro')return;
 clearKeys();state='playing';introTime=INTRO_DURATION;$('intro-ui').style.display='none';$('hud').style.display='block';stage='walkToForest';controlled='sergey';
 camera.x=clamp(actors.sergey.x,W/2,WORLD.w-W/2);camera.y=clamp(actors.sergey.y,H/2,WORLD.h-H/2);setObjective('Идите к лесополосе — ориентир справа');
 showToast(skipped?'Кат-сцена пропущена. Сергей прибыл. Идите к лесополосе →':'18:46 · Автобус прибыл в кишлак. Идите к лесополосе →',4.2);
 updateHint();$('game-wrap').focus({preventScroll:true});
}
function skipIntro(){if(state==='intro')finishIntro(true);}

// ---------- NPC movement ----------
// Companions walk (with the normal walk animation) instead of teleporting.
// blocked(x,y) is optional and receives the NPC's centre position.
function npcStepTo(a,tx,ty,dt,speed=170,blocked){
 const dx=tx-a.x,dy=ty-a.y,d=Math.hypot(dx,dy);
 if(d<5){a.moving=false;return true;}
 const st=Math.min(d,speed*dt),mx=dx/d*st,my=dy/d*st;
 let moved=false;
 if(!blocked||!blocked(a.x+mx,a.y+my)){a.x+=mx;a.y+=my;moved=true;}
 else{if(!blocked(a.x+mx,a.y)){a.x+=mx;moved=true;}if(!blocked(a.x,a.y+my)){a.y+=my;moved=true;}}
 a.moving=moved;if(moved){a.walkPhase=(a.walkPhase||0)+dt*9;a.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');}
 return false;
}
// Follow the leader in a loose group: each slot keeps its own spot behind and to the side.
function npcFollow(a,leader,slot,dt,blocked){
 const d=Math.hypot(leader.x-a.x,leader.y-a.y);
 if(d<70+slot*22){a.moving=false;return;}
 const back={up:[0,1],down:[0,-1],left:[1,0],right:[-1,0]}[leader.dir||'down'],side=slot%2?1:-1,dist=58+slot*26;
 const tx=leader.x+back[0]*dist+(back[0]===0?side*40:0),ty=leader.y+back[1]*dist+(back[1]===0?side*30:0);
 npcStepTo(a,tx,ty,dt,d>320?280:200,blocked);
}

// ---------- Sleeping in a bed ----------
// sergeyBedPose: null (standing), 'lying' (head on the pillow, blanket over the body) or 'sitting' (just woke up:
// upper body raised, legs still under the blanket). drawBed() draws the bed into bed={x,y,w,h}; it is drawn again,
// clipped, on top of the body so the blanket covers it.
let sergeyBedPose=null;
function drawInBed(img,bed,pose,drawBed,name){
 drawBed();
 if(!img||!img.complete||!img.naturalWidth)return;
 const iw=img.naturalWidth,ih=img.naturalHeight,cx=bed.x+bed.w/2;
 if(pose==='lying'){
  const w=bed.w*.6,h=w*ih/iw,breath=Math.sin(elapsed*1.6);
  ctx.drawImage(img,0,0,iw,ih*.4,cx-w/2,bed.y+bed.h*.02,w,h*.4);
  ctx.save();ctx.beginPath();ctx.rect(bed.x-6,bed.y+bed.h*.4,bed.w+12,bed.h);ctx.clip();drawBed();ctx.restore();
  ctx.fillStyle='rgba(255,255,255,.08)';ctx.fillRect(bed.x+bed.w*.18,bed.y+bed.h*.5+breath,bed.w*.64,3);
  ctx.fillStyle='#e9eef7';ctx.font='bold 13px Arial';ctx.textAlign='center';const t=elapsed*1.3;ctx.globalAlpha=.6+Math.sin(t*2)*.3;
  ctx.fillText('z',cx+bed.w*.3+Math.sin(t)*4,bed.y+4-(t*10%18));ctx.fillText('Z',cx+bed.w*.42,bed.y-12-(t*8%14));ctx.globalAlpha=1;
 }else{
  const w=bed.w*.66,h=w*ih/iw,show=.6;
  ctx.drawImage(img,0,0,iw,ih*show,cx-w/2,bed.y+bed.h*.52-h*show,w,h*show);
  ctx.save();ctx.beginPath();ctx.rect(bed.x-6,bed.y+bed.h*.52,bed.w+12,bed.h);ctx.clip();drawBed();ctx.restore();
 }
 if(name)drawName(cx,bed.y-8,name);
}
// Short human-readable list of the decisions made so far (for end-of-chapter cards).
function storySummaryHTML(){
 if(!story.log.length)return '';
 const esc=t=>String(t).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
 return '<div class="story-summary"><b>Решения Сергея</b><ul>'+story.log.map(l=>'<li>'+esc(l.choice)+'</li>').join('')+'</ul><small>Глава 5 и концовка будут это помнить.</small></div>';
}


// ---------- Completed endings and the player's personal chapter code ----------
// Endings that were finished on this device are remembered for good (a new game does not reset them).
const ENDINGS_KEY='pgsn-endings-v1',PLAYER_ID_KEY='pgsn-player-id';
function endingsDone(){try{return JSON.parse(localStorage.getItem(ENDINGS_KEY)||'{}')||{};}catch(e){return {};}}
function markEnding(kind){const e=endingsDone();e[kind]=true;try{localStorage.setItem(ENDINGS_KEY,JSON.stringify(e));}catch(err){}updatePlayerMenu();}
function otherEnding(){const e=endingsDone();if(e.good&&!e.bad)return 'bad';if(e.bad&&!e.good)return 'good';return null;}
// Every device gets a random player id. The personal code is derived from it, so a code shown to one player
// does not work on anybody else's device. (Client-side only: it keeps honest players out, it is not real security.)
function playerId(){let id=null;try{id=localStorage.getItem(PLAYER_ID_KEY);}catch(e){}
 if(!id){id=Array.from({length:16},()=>Math.floor(Math.random()*16).toString(16)).join('');try{localStorage.setItem(PLAYER_ID_KEY,id);}catch(e){}}return id;}
function personalCode(){
 const fnv=(str,seed)=>{let h=seed>>>0;for(const ch of str){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)>>>0;}return h;};
 const abc='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',id=playerId()+'|pgsn-chapters';let out='';
 for(const seed of [2166136261,374761393]){let h=fnv(id,seed);for(let i=0;i<4;i++){out+=abc[h%abc.length];h=Math.floor(h/abc.length);}out+=seed===2166136261?'-':'';}
 return out;
}
// The code is given to the player once they have finished the game (any ending).
function personalCodeUnlocked(){const e=endingsDone();return !!(e.good||e.bad);}
function updatePlayerMenu(){
 const other=otherEnding(),btn=document.getElementById('other-ending'),code=document.getElementById('player-code'),fin=document.getElementById('final-chapter');
 if(fin){const e=endingsDone();fin.style.display=e.good&&e.bad?'':'none';}
 if(btn){btn.style.display=other?'':'none';btn.textContent=other==='bad'?'☾ ДРУГАЯ КОНЦОВКА (ПЛОХАЯ)':'☀ ДРУГАЯ КОНЦОВКА (ХОРОШАЯ)';}
 if(code){if(personalCodeUnlocked()){const e=endingsDone();code.style.display='';code.innerHTML='Концовки: '+((e.good?1:0)+(e.bad?1:0))+'/2 · ваш код для выбора глав: <b>'+personalCode()+'</b>';}else code.style.display='none';}
}

// ---------- Canvas UI in the main-menu style (cream panel, dark-brown outline, rounded) ----------
function uiPanel(x,y,w,h,r=10){
 ctx.save();ctx.fillStyle='#2b1d17';ctx.beginPath();ctx.roundRect(x,y+3,w,h,r);ctx.fill();
 ctx.fillStyle='#fff6dcf2';ctx.strokeStyle='#2b1d17';ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();ctx.stroke();ctx.restore();
}
function uiBar(x,y,label,value,color,w=178){
 uiPanel(x,y,w,38);ctx.save();
 ctx.fillStyle='#3a2a1f';ctx.font='900 11px "Trebuchet MS",Arial';ctx.textAlign='left';ctx.fillText(label,x+10,y+14);
 ctx.fillStyle='#f4e6c1';ctx.strokeStyle='#2b1d17';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(x+9,y+20,w-18,10,5);ctx.fill();ctx.stroke();
 if(value>0){ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x+10,y+21,Math.max(4,(w-20)*clamp(value,0,100)/100),8,4);ctx.fill();}
 ctx.restore();
}

// In-game yes/no question. The browser's own confirm() is not used: some browsers (and embedded previews)
// block it and answer «Cancel» silently, which made «new game» do nothing.
// Running in Part 1: hold Shift to move 1.6 times faster (Part 2 has its own run with stamina, see p2Walk).
function p1RunMul(){return keys.shift&&state==='playing'&&!(typeof part2Active!=='undefined'&&part2Active)?1.6:1;}
function uiAsk(text,onYes,yes='ДА',no='НЕТ'){
 const box=$('ui-ask');$('ui-ask-text').textContent=text;$('ui-ask-yes').textContent=yes;$('ui-ask-no').textContent=no;box.style.display='flex';
 const close=()=>{box.style.display='none';$('ui-ask-yes').onclick=null;$('ui-ask-no').onclick=null;};
 $('ui-ask-yes').onclick=()=>{close();onYes();};$('ui-ask-no').onclick=close;$('ui-ask-yes').focus();
}
