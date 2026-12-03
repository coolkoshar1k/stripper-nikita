// Interaction dispatch, render loop, keyboard/mouse input, menu buttons, chapter select, dev hook. Loaded last.
// Part of the game runtime; files share top-level variables and must load in the order listed in index.html.
'use strict';
function formatClock(t){const h=Math.floor(t),m=Math.floor((t-h)*60);return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`;}
function resetRunAndReload(){
 try{sessionStorage.removeItem(SHARED_SURVIVAL_SESSION_KEY);sessionStorage.removeItem(C2_SESSION_SAVE_KEY);}catch(e){}
 location.reload();
}
function interact(){
 if(state!=='playing'||dialogueOpen||editorOpen||texturePanelOpen||c2SurvivalEnded||(chapter3Active&&c3FadePhase)||(chapter4Active&&c4FadePhase)||(chapter5Active&&c3FadePhase))return;
 if(chapter2Active){c2Interact();return;}if(chapter3Active){c3Interact();return;}if(chapter4Active){c4Interact();return;}if(chapter5Active){c5Interact();return;}
 const page=c1NearestPage();if(page!==null){c1CollectPage(page);return;}
 const supply=c1NearestSupply();if(supply){c1CollectSupply(supply);return;}
 if(stage==='ch1ToBus'&&dist(actors.sergey,busStop)<140){stage='ch1BusDeparture';c1DepartureTimer=0;clearKeys();showToast('Сергей садится в автобус и едет домой…',2.5);return;}
 if(stage==='collectHats'){
  const nearSergey=actors.sergey.visible&&dist(actors.nikita,actors.sergey)<108;
  if(nearSergey){
   if(hatsCollected<10){startDialogue('negative',()=>{setObjective(`Не хватает шапок: ${hatsCollected}/10. Соберите остальные и вернитесь к Сергею.`);});}
   else{startDialogue('positive',()=>{stage='nikitaLeaving';controlled='sergey';actors.sergey.dir='right';setObjective('Никита уходит домой…');showToast('Шапки переданы Сергею',2.2);});}
   return;
  }
 }
 if(stage==='meetAbdu'&&dist(actors.sergey,actors.abdu)<140){startDialogue('dialogue3',()=>{c1AbduLeaving=true;stage='toAryk';setObjective('Найдите арык и доберитесь до алмаза');showToast('Абдугудбай закончил разговор',2.5);});return;}
 if(stage==='toAryk'&&dist(actors.sergey,aryk.entry)<140){beginSwim();return;}
 if(stage==='toNikita'&&dist(actors.sergey,actors.nikita)<140){startDialogue('dialogue1',()=>{
  stage='collectHats';controlled='nikita';actors.nikita.x=1370;actors.nikita.y=900;actors.nikita.dir='down';actors.sergey.x=1085;actors.sergey.y=770;hatsCollected=0;setObjective('Никита: соберите 10 голубых шапок в Лазурном озере');showToast('Теперь вы играете за Никиту',3.2);
 });return;}
 const item=stage!=='swim'&&nearestInspectable(active(),72);
 if(item){inspectItem(item);return;}
 if(stage==='collectHats'&&hatsCollected===10)showToast('Выйдите на берег и подойдите к Сергею.',2.3);
}

function openEditor(){if(dialogueOpen)return;editorOpen=true;$('editor').style.display='flex';for(const k of Object.keys(DEFAULT_DIALOGUES))$('ed-'+k).value=dialogueText[k]||'';}
function closeEditor(){editorOpen=false;$('editor').style.display='none';}
function saveEditor(){for(const k of Object.keys(DEFAULT_DIALOGUES)){dialogueText[k]=$('ed-'+k).value.trim()||DEFAULT_DIALOGUES[k];}try{localStorage.setItem('kishlak-dialogues-v3',JSON.stringify(dialogueText));}catch(e){showToast('Браузер не разрешил сохранить изменения.');}closeEditor();showToast('Диалоги сохранены',2);}
function resetEditor(){dialogueText={...DEFAULT_DIALOGUES};for(const k of Object.keys(DEFAULT_DIALOGUES))$('ed-'+k).value=dialogueText[k];try{localStorage.removeItem('kishlak-dialogues-v3');}catch(e){}showToast('Восстановлены исходные диалоги',2);}
function render(now){const dt=Math.max(0,Math.min(.033,(now-lastTime)/1000||0)); /* a frame stamped before lastTime must not run time backwards */lastTime=now;update(dt);if(state==='intro')drawIntro(introTime);else if(state==='title')drawToonTitle(elapsed);else if(chapter2Active)c2DrawScene();else if(chapter3Active)c3Draw();else if(chapter4Active)c4Draw();else if(chapter5Active)c5Draw();else drawWorld();requestAnimationFrame(render);}
function keyFromEvent(e){
 const physical={KeyW:'w',KeyA:'a',KeyS:'s',KeyD:'d',KeyE:'e'};
 return physical[e.code]||e.key.toLowerCase();
}
function keyDown(e){
 const k=keyFromEvent(e);
 if(texturePanelOpen){e.preventDefault();if(k==='escape')toggleTexturePanel(false);return;}
 if(k==='i'&&!e.repeat&&state==='playing'&&chapter2Active){e.preventDefault();c2ToggleInventory();return;}
 if(k==='escape'&&c2InventoryOpen){e.preventDefault();c2ToggleInventory(false);return;}
 if(c2InventoryOpen){if(k==='escape')c2ToggleInventory(false);return;}
 if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k)||k==='e')e.preventDefault();
 if(chapter5Active&&c5Grill&&!dialogueOpen&&/^[1-4]$/.test(k)){c5GrillPress(Number(k)-1);return;}
 if(dialogueOpen&&dialogueQueue[dialogueIndex]&&dialogueQueue[dialogueIndex].choice){
  if(k==='arrowup'||k==='w'){moveChoice(-1);return;}if(k==='arrowdown'||k==='s'){moveChoice(1);return;}
  if(/^[1-9]$/.test(k)){pickChoice(Number(k)-1);return;}
 }
 keys[k]=true;
 if(k==='e'&&!e.repeat)interact();
 if(state==='intro'&&(k==='enter'||k===' '||k==='escape'))skipIntro();
 if(state==='playing'&&(k==='enter'||k===' ')&&dialogueOpen)nextDialogue();
 if(k==='escape'&&editorOpen)closeEditor();
}
function keyUp(e){keys[keyFromEvent(e)]=false;}
function openChapterGate(){
 $('chapter-gate-password').disabled=false;$('chapter-gate-unlock').style.display='';$('chapter-gate').style.display='flex';$('chapter-gate-password').value='';$('chapter-gate-select-wrap').style.display='none';$('chapter-gate-note').textContent='Введите пароль, чтобы открыть выбор глав.';$('chapter-gate-password').focus();
}
function closeChapterGate(){$('chapter-gate').style.display='none';}
function unlockChapterGate(){
 const val=$('chapter-gate-password').value.trim(),codeOk=personalCodeUnlocked()&&val.toUpperCase().replace(/\s/g,'')===personalCode();
 if(val==='nikita_praym'||codeOk){
  $('chapter-gate-note').textContent='Доступ открыт. Выберите главу для прямого запуска.';$('chapter-gate-select-wrap').style.display='block';$('chapter-gate-password').disabled=true;$('chapter-gate-unlock').style.display='none';
 }else{$('chapter-gate-note').textContent=/^[A-Z2-9]{4}-?[A-Z2-9]{4}$/i.test(val)?'Этот код не подходит для этого устройства. Личный код работает только у того игрока, которому он выдан.':'Неверный пароль. Проверьте написание и регистр.';$('chapter-gate-password').select();}
}
function launchSelectedChapter(){
 const chapter=$('chapter-gate-select').value;
 closeChapterGate();unlockSound();playSfx('confirm');clearKeys();
 $('title-screen').style.display='none';$('intro-ui').style.display='none';$('hud').style.display='block';$('ending-card').style.display='none';$('chapter2-ending').style.display='none';$('chapter2-title').style.display='none';$('survival-gameover').style.display='none';$('dialogue').classList.remove('visible');dialogueOpen=false;state='playing';lastTime=performance.now();
 chapter2Active=false;chapter3Active=false;chapter4Active=false;chapter5Active=false;
 if(typeof stopChapter2Audio==='function')stopChapter2Audio(); // no chapter 2 city/stairwell sounds left playing
 if(chapter==='1'){
  try{sessionStorage.removeItem(C2_SESSION_SAVE_KEY);sessionStorage.removeItem(SHARED_SURVIVAL_SESSION_KEY);}catch(e){}
  resetChapterStart();stage='walkToForest';$('chapter-label').textContent='ГЛАВА 1 · НАЧАЛО';$('clock').textContent='18:46 · КИШЛАК';$('edit-dialogues').style.display='';$('inventory-toggle').style.display='none';setObjective('Идите к лесополосе');updateHint();
 }else if(chapter==='2'){
  try{sessionStorage.removeItem(C2_SESSION_SAVE_KEY);sessionStorage.removeItem(SHARED_SURVIVAL_SESSION_KEY);}catch(e){}
  c2EnterChapter2();
 }else if(chapter==='5b'){
  c5Start('bad');
 }else if(chapter==='6'){
  c5Start('final');
 }else if(chapter==='5'){
  c5Start('good');
 }else if(chapter==='4'){
  c4Start();
 }else{
  try{sessionStorage.removeItem(C2_SESSION_SAVE_KEY);sessionStorage.removeItem(SHARED_SURVIVAL_SESSION_KEY);}catch(e){}
  c3Start();
 }
 $('game-wrap').focus({preventScroll:true});
}
$('open-chapter-gate').addEventListener('click',openChapterGate);
$('chapter-gate-close').addEventListener('click',()=>{closeChapterGate();$('chapter-gate-password').disabled=false;$('chapter-gate-unlock').style.display='';});
$('chapter-gate-unlock').addEventListener('click',unlockChapterGate);
$('chapter-gate-password').addEventListener('keydown',e=>{if(e.key==='Enter')unlockChapterGate();});
$('chapter-gate-start').addEventListener('click',launchSelectedChapter);
$('start').addEventListener('click',startGame);$('skip').addEventListener('click',e=>{e.preventDefault();skipIntro();});$('continue').addEventListener('click',nextDialogue);$('edit-dialogues').addEventListener('click',openEditor);$('open-editor-title').addEventListener('click',openEditor);$('close-editor').addEventListener('click',closeEditor);$('save-dialogues').addEventListener('click',saveEditor);$('reset-dialogues').addEventListener('click',resetEditor);
$('sound-toggle-title').addEventListener('click',()=>toggleSoundPanel());
$('sound-toggle-hud').addEventListener('click',()=>toggleSoundPanel());
$('sound-close').addEventListener('click',()=>toggleSoundPanel(false));
$('texture-toggle-title').addEventListener('click',()=>toggleTexturePanel());
$('texture-toggle-hud').addEventListener('click',()=>toggleTexturePanel());
$('texture-close').addEventListener('click',()=>toggleTexturePanel(false));
document.querySelectorAll('input[name="texture-theme"]').forEach(input=>input.addEventListener('change',e=>setTextureTheme(e.target.value)));
updateTextureUI();
$('music-volume').addEventListener('input',e=>{musicVolume=Number(e.target.value)/100;changeSoundLevels();});
$('sfx-volume').addEventListener('input',e=>{sfxVolume=Number(e.target.value)/100;changeSoundLevels();});
$('ambience-volume').addEventListener('input',e=>{ambienceVolume=Number(e.target.value)/100;changeSoundLevels();});
$('chapter2-audio-pack').addEventListener('change',e=>setChapter2AudioPack(e.target.value));
$('sound-mute').addEventListener('click',()=>{soundMuted=!soundMuted;changeSoundLevels();});
updateSoundUI();
$('restart').addEventListener('click',resetRunAndReload);
// Start chapter 5 straight from the menu or an ending card (used by «Другая концовка»).
function startChapter5Direct(route){
 unlockSound();playSfx('confirm');clearKeys();
 for(const id of ['title-screen','intro-ui','ending-card','chapter2-ending','chapter2-title','survival-gameover'])$(id).style.display='none';
 $('hud').style.display='block';$('dialogue').classList.remove('visible');dialogueOpen=false;state='playing';lastTime=performance.now();
 chapter2Active=false;chapter3Active=false;chapter4Active=false;chapter5Active=false;c5Start(route);$('game-wrap').focus({preventScroll:true});
}
$('final-chapter').addEventListener('click',()=>startChapter5Direct('final'));
$('continue-final').addEventListener('click',()=>startChapter5Direct('final'));
$('other-ending').addEventListener('click',()=>{const r=otherEnding();if(r)startChapter5Direct(r);});
$('continue-other').addEventListener('click',()=>{const r=otherEnding();if(r)startChapter5Direct(r);});
updatePlayerMenu();
$('continue-chapter5').addEventListener('click',()=>{const badShown=chapter5Active&&c5Ended;$('ending-card').style.display='none';c5Start(badShown?'good':storyEnding());$('game-wrap').focus({preventScroll:true});});
$('continue-chapter4').addEventListener('click',()=>{$('ending-card').style.display='none';c4Start();$('game-wrap').focus({preventScroll:true});});
$('continue-chapter2').addEventListener('click',()=>{if(state!=='playing'||stage!=='ending')return;$('ending-card').style.display='none';stage='ch1ToBus';controlled='sergey';setObjective('Идите к автобусу и возвращайтесь домой');showToast('Пора домой. Автобус ждёт на остановке.',3);updateHint();$('game-wrap').focus({preventScroll:true});});
$('restart-after-ch2')?.addEventListener('click',()=>{if(!chapter2Active)return;$('chapter2-ending').style.display='none';c3Start();});
$('inventory-toggle').addEventListener('click',()=>{if(state==='playing'&&chapter2Active)c2ToggleInventory();});$('inventory-close').addEventListener('click',()=>c2ToggleInventory(false));$('inventory-use').addEventListener('click',()=>showToast('Использование предметов появится в будущем обновлении.',2));
$('survival-restart')?.addEventListener('click',resetRunAndReload);
document.addEventListener('keydown',keyDown,{passive:false});document.addEventListener('keyup',keyUp);
document.addEventListener('visibilitychange',()=>{if(document.hidden){for(const k in keys)keys[k]=false;}});
requestAnimationFrame(render);
// Developer hook for local testing only: open index.html?dev to use window.__dev in the console.
if(/[?&]dev\b/.test(location.search))window.__dev={
 c3:(fn)=>eval(fn),
 sergey:actors.sergey,actors,joni:C3_JONI
};
