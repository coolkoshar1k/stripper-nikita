// Final chapter (prefix c6). Unlocked after both endings of Chapter 5. Runs on the Chapter 5 engine as the
// route 'final': the friends meet on the bench in the Chapter 1 village, talk, and get a hint of a sequel.
// Dialogue: chapters/chapter6/dialogues.js.
let c6=null;
const C6_DIALOGUES=window.CHAPTER6_DIALOGUES||{};
const C6_BENCH={x:349,y:668}; // the village bench (villageProps in core.js)
function c6Say(key,cb){beginDialogueQueue(parseDialogueText(C6_DIALOGUES[key]||'Система: Диалог пока не добавлен.'),cb||(()=>{}));}
function c6Start(){
 c6={step:0};stage='chapter5';
 $('chapter-label').textContent='ФИНАЛЬНАЯ ГЛАВА';$('clock').textContent='19:10 · КИШЛАК';
 const p=actors.sergey;p.visible=true;p.x=700;p.y=770;p.dir='left';
 actors.nikita.visible=true;actors.nikita.x=430;actors.nikita.y=700;actors.nikita.dir='left';
 actors.abdu.visible=true;actors.abdu.x=255;actors.abdu.y=745;actors.abdu.dir='right';
 C3_JONI.visible=true;C3_JONI.x=470;C3_JONI.y=640;C3_JONI.dir='left';C3_JONI.moving=false;
 C5_RUSYA.visible=true;C5_RUSYA.x=330;C5_RUSYA.y=760;C5_RUSYA.dir='up';C5_RUSYA.moving=false;
 camera.x=p.x;camera.y=p.y;
 c5Obj('Подойдите к друзьям у лавочки · E');showToast('Финальная глава',3);
}
function c6Update(dt){
 if(!c6)return;const p=actors.sergey;
 if(c6.step===0){c5bWalk(p,dt,175,(x,y)=>x<30||y<40||x>WORLD.w-30||y>WORLD.h-30||collision(x,y,'sergey'));
  for(const a of [actors.nikita,actors.abdu,C5_RUSYA])a.dir=Math.abs(p.x-a.x)>Math.abs(p.y-a.y)?(p.x>a.x?'right':'left'):(p.y>a.y?'down':'up');}
 camera.x+=(clamp(p.x,W/2,WORLD.w-W/2)-camera.x)*Math.min(1,dt*5);camera.y+=(clamp(p.y,H/2,WORLD.h-H/2)-camera.y)*Math.min(1,dt*5);
}
function c6Interact(){
 if(!c6)return;const p=actors.sergey;
 if(c6.step===0&&Math.hypot(p.x-C6_BENCH.x,p.y-C6_BENCH.y)<140){
  c6.step=1;p.visible=false;actors.nikita.visible=false;actors.abdu.dir='right';C5_RUSYA.dir='up';C3_JONI.dir='left';c5Obj('');
  c6Say('bench',()=>{c6.step=2;playSfx('confirm');c6Say('hint',()=>c3Transition(()=>c6End(),'...'));});
 }
}
// Joni, Rusya and the two friends sitting on the bench, depth sorted with the village (see drawWorld).
function c6Layers(){
 if(!chapter5Active||c5Route!=='final'||!c6)return [];const out=[];
 if(C3_JONI.visible)out.push({y:C3_JONI.y+52,draw:()=>c3DrawJoni(C3_JONI.x,C3_JONI.y,1.15,C3_JONI.dir,C3_JONI.walkPhase||0,false)});
 if(C5_RUSYA.visible)out.push({y:C5_RUSYA.y+34,draw:()=>drawActor('rusya',C5_RUSYA)});
 if(c6.step>=1){out.push({y:C6_BENCH.y+12,draw:()=>{c6DrawSitting(imgs.sergey_front,350,650,74);c6DrawSitting(imgs.nikita_front,385,650,74);drawName(350,594,'СЕРГЕЙ');drawName(385,580,'НИКИТА');}});}
 return out;
}
// Someone sitting on the bench, seen from the front: the body down to the hips stands on the seat line,
// the legs below the hips are squashed so they read as bent knees hanging over the front of the seat.
function c6DrawSitting(img,x,seatY,h){
 if(!img||!img.complete||!img.naturalWidth)return;const w=h*img.naturalWidth/img.naturalHeight,iw=img.naturalWidth,ih=img.naturalHeight,hip=.6;
 ctx.drawImage(img,0,ih*hip,iw,ih*(1-hip),x-w/2,seatY-2,w,h*(1-hip)*.45);
 ctx.drawImage(img,0,0,iw,ih*hip,x-w/2,seatY-h*hip,w,h*hip);
}
function c6Draw(){
 ctx.imageSmoothingEnabled=false;drawWorld();
 if(c6&&c6.step===0){ctx.save();ctx.translate(Math.round(W/2-camera.x),Math.round(H/2-camera.y));c3Marker({x:C6_BENCH.x,y:C6_BENCH.y-74},'ЛАВОЧКА · E');ctx.restore();}
 c5bDrawFade();
}
function c6End(){
 c5Ended=true;const card=$('ending-card');card.style.display='flex';card.querySelector('.eyebrow').textContent='ФИНАЛЬНАЯ ГЛАВА';card.querySelector('h2').textContent='Конец?';
 card.querySelector('p').innerHTML='Друзья ещё долго сидели на лавочке. Продолжение следует...';
 for(const id of ['continue-chapter2','continue-chapter4','continue-chapter5','continue-other','continue-final']){const b=$(id);if(b)b.style.display='none';}
 if(typeof p2UnlockFromFinal==='function')p2UnlockFromFinal(); // shows «★ ПРОЙТИ 2 ЧАСТЬ»
}
