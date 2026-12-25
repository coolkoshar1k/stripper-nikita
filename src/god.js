// God mode for the admin (prefix god). Turned on in «ГЛАВЫ» after the developer password: button «РЕЖИМ БОГА».
// While it is on:
//   G — flight on/off: move anywhere through walls (Shift — faster); press G again to walk normally;
//   N — skip the current mission: next stage in Part 2, next chapter in Part 1;
//   K — skip the dialogue on screen;
//   nobody can catch you, hunger and thirst stay full.
// Works by wrapping update(): with flight on the game updates without the movement keys, then the player is moved here.
'use strict';
const GOD_ADMIN_KEY='pgsn-admin',GOD_KEY='pgsn-god';
let godOn=false,godFly=false;
try{godOn=localStorage.getItem(GOD_ADMIN_KEY)==='1'&&localStorage.getItem(GOD_KEY)==='1';}catch(e){}
function godAdminUnlocked(){try{localStorage.setItem(GOD_ADMIN_KEY,'1');}catch(e){}godUpdateUI();}
function godIsAdmin(){try{return localStorage.getItem(GOD_ADMIN_KEY)==='1';}catch(e){return false;}}
function godSet(on){godOn=on;if(!on)godFly=false;try{localStorage.setItem(GOD_KEY,on?'1':'0');}catch(e){}godUpdateUI();showToast(on?'Режим бога включён · G полёт · N пропустить миссию · K пропустить диалог':'Режим бога выключен',3);}
function godUpdateUI(){
 const b=$('god-toggle');if(b){b.style.display=godIsAdmin()?'':'none';b.textContent='★ РЕЖИМ БОГА: '+(godOn?'ВКЛ':'ВЫКЛ');}
 const p=$('god-panel');if(p){p.style.display=godOn&&state==='playing'&&!dialogueOpen?'block':'none';p.innerHTML='<b>РЕЖИМ БОГА</b> · G полёт: '+(godFly?'ВКЛ':'выкл')+' · N след. миссия · K пропуск диалога';}
}
// Who the player controls right now.
function godPlayer(){
 if(typeof part2Active!=='undefined'&&part2Active){if(p2&&p2.chapter==='ch3'&&typeof p23!=='undefined'&&p23&&p23.h&&p23.h[p23.lead])return p23.h[p23.lead];const ch=p2&&P2_CHAPTERS[p2.chapter];return ch&&ch.player&&ch.player()||actors.nikita;}
 if(chapter2Active||chapter3Active||chapter4Active||chapter5Active)return actors.sergey;
 return active();
}
const GOD_MOVE=['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'];
function godMove(dt){
 let dx=0,dy=0;if(keys.w||keys.arrowup)dy--;if(keys.s||keys.arrowdown)dy++;if(keys.a||keys.arrowleft)dx--;if(keys.d||keys.arrowright)dx++;
 const a=godPlayer();if(!a||(typeof p21!=='undefined'&&p21&&p21.hidden&&part2Active))return;if(!dx&&!dy){a.moving=false;return;}
 const n=Math.hypot(dx,dy),sp=keys.shift?950:520;a.x+=dx/n*sp*dt;a.y+=dy/n*sp*dt;a.visible=true;
 a.moving=true;a.walkPhase=(a.walkPhase||0)+dt*12;a.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');
}
function godSkipDialogue(){let i=0;while(dialogueOpen&&i++<200)nextDialogue();}
// N: Part 2 — the next stage of the chapter; Part 1 — the next chapter.
function godSkipMission(){
 godSkipDialogue();
 if(typeof part2Active!=='undefined'&&part2Active&&p2&&p2.chapter==='ch3'&&typeof p23GodNext==='function'){
  if(p2GameOverShown)$('p2-gameover').style.display='none';p2GameOverShown=false;p2.fade=null;p23GodNext();showToast('Бог: пропуск · '+(P23_STAGE_NAMES[p23.stage]||''),2);return;
 }
 if(typeof part2Active!=='undefined'&&part2Active&&p2&&p2.chapter==='ch2'&&typeof p22GodNext==='function'){
  if(p2GameOverShown)$('p2-gameover').style.display='none';p2GameOverShown=false;p2.fade=null;actors.nikita.visible=true;p22GodNext();showToast('Бог: пропуск · '+(P22_STAGE_NAMES[p22.stage]||''),2);return;
 }
 if(typeof part2Active!=='undefined'&&part2Active&&p2&&p2.chapter==='ch4'&&typeof p24GodNext==='function'){
  if(p2GameOverShown)$('p2-gameover').style.display='none';p2GameOverShown=false;p2.fade=null;p24GodNext();showToast('Бог: пропуск · '+(P24_STAGE_NAMES[p24.stage]||''),2);return;
 }
 if(typeof part2Active!=='undefined'&&part2Active&&p2&&p2.chapter==='ch5'&&typeof p25GodNext==='function'){
  p2.fade=null;p25GodNext();showToast('Бог: пропуск · '+(P25_STAGE_NAMES[p25.stage]||''),2);return;
 }
 if(typeof part2Active!=='undefined'&&part2Active&&p21){
  if(p2GameOverShown)$('p2-gameover').style.display='none';p2GameOverShown=false;p21.hidden=null;actors.nikita.visible=true;p2.fade=null;
  const next={bench:()=>p21EnterYard(true),yard:()=>p21EnterHome(),home:()=>p21EnterNight(),night:()=>p21EnterOutside(),outside:()=>p21EnterMorning(),
   morning:()=>{if(p21.step==='arrive'||p21.step==='talk'){p21.step='chores';p21Obj();}else{p21.weeds.forEach(w=>w.done=true);p21.plants.forEach(p=>p.done=true);p21.dishes=1;p21CheckChores();}}}[p21.stage];
  if(next){next();showToast('Бог: пропуск · '+(P21_STAGE_NAMES[p21.stage]||''),2);}
  return;
 }
 const ch=chapter5Active?(typeof c5Route!=='undefined'&&c5Route==='final'?'end':'6'):chapter4Active?'5':chapter3Active?'4':chapter2Active?'3':'2';
 if(ch==='end'){if(typeof c6End==='function')c6End();return;}
 launchChapter(ch);showToast('Бог: следующая глава',2);
}
// update() wrapper: flight, invulnerability.
(function(){
 const orig=window.update;
 window.update=function(dt){
  if(godOn&&godFly&&state==='playing'&&!dialogueOpen){
   const saved={};for(const k of GOD_MOVE){saved[k]=keys[k];keys[k]=false;}
   try{orig(dt);}finally{for(const k of GOD_MOVE)keys[k]=saved[k];}
   godMove(dt);
  }else orig(dt);
  if(godOn){if(typeof c2Hunger!=='undefined'){c2Hunger=100;c2Thirst=100;}if(typeof p21!=='undefined'&&p21)p21.exposed=0;}
 };
 // nobody catches the god
 const caught=window.p21Caught;
 window.p21Caught=function(){if(godOn){showToast('Бог: здесь бы вас нашли',1.6);return;}caught();};
})();
document.addEventListener('keydown',e=>{
 if(!godOn||e.repeat||state!=='playing'||editorOpen)return;const k=e.key.toLowerCase(),c=e.code;
 if(c==='KeyG'||k==='g'){godFly=!godFly;showToast(godFly?'Полёт включён · G — обычная ходьба':'Обычная ходьба',1.6);}
 else if(c==='KeyN'||k==='n')godSkipMission();
 else if(c==='KeyK'||k==='k')godSkipDialogue();
 else return;
 e.preventDefault();e.stopImmediatePropagation();godUpdateUI();
},true);
$('god-toggle').addEventListener('click',()=>godSet(!godOn));
setInterval(godUpdateUI,500);godUpdateUI();
