// Part 1 save system (prefix save). Autosaves a checkpoint on this device (localStorage), so a player can close
// the browser and continue later instead of replaying the whole game.
//  - every chapter start is a checkpoint (1, 2, 3, 4, 5 good, 5b bad, 6 final);
//  - chapter 1 also saves after the hats, after the talk with Abdugudbay and at the diamond;
//  - chapter 2 keeps its own in-chapter progress (c2SaveProgress), copied into the save as well;
//  - story choices (object `story` in core.js) and hunger/thirst are saved with the checkpoint.
// The menu button «ПРОДОЛЖИТЬ» and the survival game-over button «С ПОСЛЕДНЕГО СОХРАНЕНИЯ» load it.
// Hooks: the chapter start functions are wrapped below, so the chapter files themselves stay unchanged.
'use strict';
const SAVE_KEY='pgsn-save-v1';
const SAVE_CHAPTER_NAMES={'1':'Глава 1 · Начало','2':'Глава 2 · Подвал','3':'Глава 3 · Поля и дача','4':'Глава 4 · Дом Никиты','5':'Глава 5 · Шашлыки','5b':'Глава 5 · Плохая концовка','6':'Финальная глава'};
const SAVE_C1_STAGES={meetAbdu:'разговор с Абдугудбаем',toAryk:'путь к арыку',ending:'алмаз найден',ch1ToBus:'дорога к автобусу'};
let saveLoading=false; // true while a save is being loaded: the chapter start must not overwrite it with a fresh checkpoint

function saveRead(){try{const s=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');return s&&SAVE_CHAPTER_NAMES[s.chapter]?s:null;}catch(e){return null;}}
function saveWrite(data){
 const s={...data,story:JSON.parse(JSON.stringify(story)),hunger:c2Hunger,thirst:c2Thirst,savedAt:Date.now()};
 try{localStorage.setItem(SAVE_KEY,JSON.stringify(s));}catch(e){return false;}
 saveFlash();saveUpdateMenu();return true;
}
function saveClear(){try{localStorage.removeItem(SAVE_KEY);}catch(e){}saveUpdateMenu();}
function saveCheckpoint(chapter,extra){if(saveLoading)return;saveWrite({chapter,...(extra||{})});}
function saveTitle(s){
 if(!s)return '';let t=SAVE_CHAPTER_NAMES[s.chapter];
 if(s.chapter==='1'&&s.c1&&SAVE_C1_STAGES[s.c1.stage])t+=' · '+SAVE_C1_STAGES[s.c1.stage];
 return t;
}
function saveWhen(ts){
 if(!ts)return '';const d=new Date(ts),p=n=>String(n).padStart(2,'0');
 return p(d.getDate())+'.'+p(d.getMonth()+1)+' '+p(d.getHours())+':'+p(d.getMinutes());
}
// Small «Сохранено» badge in the corner, separate from the toast so it never hides a story hint.
function saveFlash(){const el=$('save-indicator');if(!el)return;el.classList.remove('show');void el.offsetWidth;el.classList.add('show');clearTimeout(saveFlash.t);saveFlash.t=setTimeout(()=>el.classList.remove('show'),1800);}
function saveUpdateMenu(){
 const s=saveRead(),btn=$('continue-save'),gate=$('survival-load');
 if(btn){btn.style.display=s?'':'none';if(s)btn.innerHTML='⟲ ПРОДОЛЖИТЬ<small>'+saveTitle(s)+' · '+saveWhen(s.savedAt)+'</small>';}
 if(gate)gate.style.display=s?'':'none';
}

// ---------- chapter 1 checkpoints inside the chapter ----------
function saveC1Snapshot(){
 const p=actors.sergey;
 return {stage,x:Math.round(p.x),y:Math.round(p.y),pages:[...c1PagesFound],supplies:C1_SUPPLIES.map(v=>v.taken)};
}
let saveC1LastStage='',saveC1LastPages=0;
function saveWatchChapter1(){
 if(state!=='playing'||chapter2Active||chapter3Active||chapter4Active||chapter5Active||(typeof part2Active!=='undefined'&&part2Active))return;
 if(!SAVE_C1_STAGES[stage]){saveC1LastStage=stage;return;}
 // Save when a checkpoint stage starts, or when a page of «Нига» is found while in one.
 if(stage!==saveC1LastStage||c1PagesFound.size!==saveC1LastPages){
  saveC1LastStage=stage;saveC1LastPages=c1PagesFound.size;
  if(!dialogueOpen&&!c2SurvivalEnded)saveCheckpoint('1',{c1:saveC1Snapshot()});
  else saveC1LastStage=''; // try again once the dialogue is over
 }
}
// Puts chapter 1 back to a saved checkpoint stage (called right after the normal chapter 1 start).
function saveRestoreChapter1(c1){
 if(!c1||!SAVE_C1_STAGES[c1.stage])return;
 const p=actors.sergey;
 chapterShown=true;hats.forEach(h=>h.got=true);hatsCollected=10;controlled='sergey';
 actors.nikita.visible=false;actors.abdu.visible=false;c1AbduLeaving=false;
 c1PagesFound=new Set((c1.pages||[]).filter(i=>i>=0&&i<C1_PAGES.length));
 if(Array.isArray(c1.supplies))C1_SUPPLIES.forEach((v,i)=>v.taken=!!c1.supplies[i]);
 if(Number.isFinite(c1.x)&&Number.isFinite(c1.y)){p.x=c1.x;p.y=c1.y;}p.visible=true;p.dir='down';
 stage=c1.stage;
 if(stage==='meetAbdu'){actors.abdu.visible=true;actors.abdu.x=1290;actors.abdu.y=770;actors.abdu.dir='left';setObjective('Поговорите с Абдугудбаем');}
 else if(stage==='toAryk')setObjective('Найдите арык и доберитесь до алмаза');
 else if(stage==='ending'){endingShown=true;c1EndingWaiting=false;setObjective('Вы добрались до алмаза');c1TryEnding();}
 else if(stage==='ch1ToBus'){endingShown=true;setObjective('Идите к автобусу и возвращайтесь домой');}
 camera.x=clamp(p.x,W/2,WORLD.w-W/2);camera.y=clamp(p.y,H/2,WORLD.h-H/2);
 saveC1LastStage=stage;saveC1LastPages=c1PagesFound.size;updateHint();
}

// ---------- loading ----------
// rescue: loading after a survival game over gives at least 60% food and water, so the player is not stuck.
function saveContinue(rescue){
 const s=saveRead();if(!s){showToast('Сохранение не найдено',2.5);return;}
 saveLoading=true;
 try{
  if(s.story&&s.story.flags){story={flags:s.story.flags||{},rel:s.story.rel||{},log:s.story.log||[]};storySave();}
  let hunger=Number.isFinite(s.hunger)?clamp(s.hunger,0,100):100,thirst=Number.isFinite(s.thirst)?clamp(s.thirst,0,100):100;
  if(s.chapter==='1'&&!s.c1){hunger=100;thirst=100;C1_SUPPLIES.forEach(v=>v.taken=false);}
  if(rescue){hunger=Math.max(hunger,60);thirst=Math.max(thirst,60);}
  c2Hunger=hunger;c2Thirst=thirst;c2SurvivalEnded=false;sharedSurvivalRestored=true;
  const c2=s.c2?{...s.c2,hunger,thirst}:null;
  try{
   sessionStorage.removeItem(C2_SESSION_SAVE_KEY);
   if(s.chapter==='2'&&c2)sessionStorage.setItem(C2_SESSION_SAVE_KEY,JSON.stringify(c2));
   sessionStorage.setItem(SHARED_SURVIVAL_SESSION_KEY,JSON.stringify({hunger,thirst,chapter1Supplies:(s.c1&&s.c1.supplies)||C1_SUPPLIES.map(v=>v.taken)}));
  }catch(e){}
  launchChapter(s.chapter,true);
  if(s.chapter==='1'){c2Hunger=hunger;c2Thirst=thirst;saveRestoreChapter1(s.c1);}
 }finally{saveLoading=false;}
 showToast('Загружено: '+saveTitle(s),3);
}

// ---------- hooks into the chapter starts ----------
(function(){
 const wrap=(name,after)=>{const orig=window[name];if(typeof orig!=='function')return;window[name]=function(...args){const r=orig.apply(this,args);after(...args);return r;};};
 wrap('finishIntro',()=>{if(state==='playing'&&!chapter2Active)saveCheckpoint('1');});
 wrap('c2EnterChapter2',()=>saveCheckpoint('2'));
 wrap('c3Start',()=>saveCheckpoint('3'));
 wrap('c4Start',()=>saveCheckpoint('4'));
 wrap('c5Start',route=>saveCheckpoint(route==='bad'?'5b':route==='final'?'6':'5'));
 // Chapter 2 saves its own progress into sessionStorage; keep a copy in the device save too.
 wrap('c2SaveProgress',()=>{
  if(saveLoading||!chapter2Active)return;
  try{const c2=JSON.parse(sessionStorage.getItem(C2_SESSION_SAVE_KEY)||'null');if(c2){const s=saveRead();
   const data={chapter:'2',c2};if(s&&s.chapter==='2'&&s.c2&&JSON.stringify(s.c2)===JSON.stringify(c2))return;
   saveWrite(data);}}catch(e){}
 });
 // Chapter 1 checkpoints are checked once per frame.
 wrap('update',()=>saveWatchChapter1());
})();
