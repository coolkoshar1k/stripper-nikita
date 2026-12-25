// Pause for Part 1 (chapters 1–6 and the final chapter): Esc or the «ПАУЗА» button. Part 2 has its own pause (part2.js).
// While paused the game does not update; sound, textures and «back to the main menu» are in the pause window.
'use strict';
let p1Paused=false;
// Everything that sounds is stopped on pause and goes on from the same place: music, nature, chapter 2 sounds, the tavern, long effects.
let pauseHeld=[];
function pauseSound(on){
 if(on){if(pauseHeld.length)return;const all=[musicPlayer,ambientPlayer,c2SpecialMusic,c2EventAudio,...Object.values(c2AmbientPlayers),...P2_LIVE,typeof p23!=='undefined'&&p23&&p23.tav];pauseHeld=[...new Set(all)].filter(a=>a&&typeof a.pause==='function'&&!a.paused&&!a.ended);for(const a of pauseHeld)a.pause();return;}
 for(const a of pauseHeld)a.play().catch(()=>{});pauseHeld=[];
}
function p1CanPause(){
 const shown=id=>{const e=$(id);return e&&e.style.display&&e.style.display!=='none';};
 return state==='playing'&&!(typeof part2Active!=='undefined'&&part2Active)&&!dialogueOpen&&!editorOpen&&!texturePanelOpen&&!c2InventoryOpen&&!c2SurvivalEnded
  &&!['ending-card','chapter2-ending','survival-gameover','chapter-gate','ui-ask'].some(shown);
}
function p1SetPause(on){
 p1Paused=on;$('pause').style.display=on?'flex':'none';clearKeys();playSfx('click');pauseSound(on);
 if(!on){lastTime=performance.now();$('game-wrap').focus({preventScroll:true});}
}
(function(){const orig=window.update;window.update=function(dt){if(p1Paused)return;orig(dt);};})();
document.addEventListener('keydown',e=>{
 const k=e.key.toLowerCase();
 if(p1Paused){if(k==='escape'&&!e.repeat){if(texturePanelOpen)return;p1SetPause(false);}e.preventDefault();e.stopImmediatePropagation();return;}
 if(k==='escape'&&!e.repeat&&p1CanPause()){e.preventDefault();e.stopImmediatePropagation();p1SetPause(true);}
},true);
$('pause-resume').addEventListener('click',()=>p1SetPause(false));
$('pause-sound').addEventListener('click',()=>toggleSoundPanel());
$('pause-texture').addEventListener('click',()=>toggleTexturePanel());
$('pause-menu').addEventListener('click',()=>uiAsk('Выйти в главное меню? Игра продолжится с последней точки сохранения.',()=>location.reload()));
$('pause-btn').addEventListener('click',()=>{if(p1CanPause())p1SetPause(true);});
setInterval(()=>{const b=$('pause-btn');if(b)b.style.display=state==='playing'&&!(typeof part2Active!=='undefined'&&part2Active)?'':'none';},400);
