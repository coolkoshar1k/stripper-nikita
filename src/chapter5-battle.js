// Chapter 5 boss fight against the hooded figure. Three phases with different attacks:
//   1: orb volleys, shadow dash (a red line warns where it will charge)
//   2: + dark puddles that burst under Sergey, orb spirals
//   3: + shadow clones (only the real one is hurt by light; light dispels clones), blackout (the light dies for a moment)
// Sergey: the flashlight beam drains the figure (double while it is stunned); SPACE — a bright flash (cooldown)
// that burns nearby orbs and stuns the figure. Friends take turns attacking. 4 hits and the fight restarts.
// Part of the game runtime; files share top-level variables and must load in the order listed in index.html.
'use strict';
const C5B_FLASH_CD=6;
function c5BRand(a,b){return a+Math.random()*(b-a);}
function c5StartBattle(retry){
 c5Step=14;const f=c5Fig;f.visible=true;f.doorClosed=false;f.kneel=false;c5Hide=null;const p=actors.sergey;p.x=C5_HIDE.x-40;p.y=C5_HIDE.y-60;
 const mk=(a,name,joni,x,y)=>{a.visible=true;a.x=x;a.y=y;a.dir='right';return {a,name,joni};};
 c5Battle={hp:100,hearts:4,inv:0,phase:1,stun:0,lit:false,orbs:[],puddles:[],clones:[],dash:null,blackout:0,attack:null,attackCD:2.2,
  flashCD:0,flashT:0,prevSpace:false,turn:0,turnT:4,assist:null,banner:'',bannerT:0,
  friends:[mk(C3_JONI,'joni',true,1190,430),mk(actors.abdu,'abdu',false,1220,520),mk(C5_RUSYA,'rusya',false,1220,330)]};
 c5Light.battery=Math.max(c5Light.battery,70);
 if(retry){c5Obj('Светите на тень фонарём · ПРОБЕЛ — вспышка · уворачивайтесь');showToast('Ещё раз! Следите за красной линией рывка и фиолетовыми кругами.',3);return;}
 c5Say('friendsArrive',()=>{c5Obj('Светите на тень фонарём · ПРОБЕЛ — вспышка · уворачивайтесь');showToast('Фонарь светит туда, куда смотрит Сергей. ПРОБЕЛ — яркая вспышка: сжигает сгустки рядом и оглушает тень.',5);});
}
function c5StartBattleRetry(){c5Fig.x=1450;c5Fig.y=500;c5Fig.kneel=false;c5StartBattle(true);}
function c5BBanner(t){c5Battle.banner=t;c5Battle.bannerT=1.6;}
function c5BHitPlayer(){const b=c5Battle;if(b.inv>0)return;b.hearts--;b.inv=1.2;c5Shake=.45;c5Sfx('step');
 if(b.hearts<=0){c5Battle=null;showToast('Сергея сбили с ног... Ещё раз!',2.5);c3Transition(()=>c5StartBattleRetry(),'',true);}}
function c5BFireOrb(x,y,ang,speed=230,r=10){c5Battle.orbs.push({x,y,vx:Math.cos(ang)*speed,vy:Math.sin(ang)*speed,t:0,r});}
function c5BPickAttack(){
 const b=c5Battle,pool=['volley','dash'];if(b.phase>=2)pool.push('puddles','spiral');if(b.phase>=3)pool.push(b.clones.length?'volley':'clones','blackout');
 const type=pool[Math.floor(Math.random()*pool.length)];const f=c5Fig,p=actors.sergey;
 if(type==='volley'){b.attack={type,t:0,shots:b.phase,next:0};}
 if(type==='dash'){const ang=Math.atan2(p.y-f.y,p.x-f.x);b.dash={ang,warn:.85,go:.5,from:{x:f.x,y:f.y}};b.attack={type,t:0};c5BBanner('РЫВОК!');}
 if(type==='puddles'){for(let i=0;i<3;i++)b.puddles.push({x:p.x+c5BRand(-90,90)*(i?1:0),y:p.y+30+c5BRand(-60,60)*(i?1:0),warn:1.1,live:.6});b.attack={type,t:0,len:1.8};c5BBanner('ЛУЖИ ТЬМЫ!');}
 if(type==='spiral'){b.attack={type,t:0,len:2.4,a:0,next:0};c5BBanner('СПИРАЛЬ!');}
 if(type==='clones'){for(let i=0;i<2;i++)b.clones.push({x:1250+i*260,y:c5BRand(380,600),t:0,life:8,next:c5BRand(.8,1.6)});b.attack={type,t:0,len:.6};c5BBanner('ТЕНЬ РАЗДВАИВАЕТСЯ!');}
 if(type==='blackout'){b.blackout=2.6;b.attack={type,t:0,len:2.6,next:.4};c5BBanner('СВЕТ ГАСНЕТ!');c5Sfx('creak');}
}
function c5UpdateBattle(dt){
 const b=c5Battle,f=c5Fig,p=actors.sergey;if(f.kneel)return false;
 if(b.inv>0)b.inv-=dt;if(b.stun>0)b.stun-=dt;if(b.flashCD>0)b.flashCD-=dt;if(b.flashT>0)b.flashT-=dt;if(b.bannerT>0)b.bannerT-=dt;if(b.blackout>0)b.blackout-=dt;
 // phases
 const ph=b.hp>66?1:b.hp>33?2:3;if(ph>b.phase){b.phase=ph;b.orbs=[];b.puddles=[];b.dash=null;b.attack=null;b.attackCD=1.4;c5Shake=.8;c5Sfx('bang');c5BBanner(ph===2?'ТЕНЬ ЗЛИТСЯ':'ТЕНЬ В ЯРОСТИ');}
 // SPACE — flash
 const space=!!keys[' '],pressed=space&&!b.prevSpace;b.prevSpace=space;
 if(pressed&&b.flashCD<=0){b.flashCD=C5B_FLASH_CD;b.flashT=.35;playSfx('diamond');b.orbs=b.orbs.filter(o=>Math.hypot(o.x-p.x,o.y-p.y)>230);
  if(Math.hypot(f.x-p.x,f.y-p.y)<330&&!b.dash){b.stun=Math.max(b.stun,1.3);b.hp-=3;}
  b.clones=b.clones.filter(c=>Math.hypot(c.x-p.x,c.y-p.y)>330);}
 // movement of the figure: drift, unless stunned or dashing
 f.t+=dt;
 if(b.dash){const d=b.dash;if(d.warn>0){d.warn-=dt;}else{d.go-=dt;const sp=680;f.x=clamp(f.x+Math.cos(d.ang)*sp*dt,C5_ROOM.x0+30,C5_ROOM.x1-20);f.y=clamp(f.y+Math.sin(d.ang)*sp*dt,410,620);f.moving=true;
   if(Math.hypot(f.x-p.x,f.y-p.y)<34)c5BHitPlayer();if(d.go<=0){b.dash=null;b.attack=null;b.attackCD=1;}}}
 else if(b.stun<=0){const tx=1400+Math.sin(f.t*.6)*150,ty=500+Math.sin(f.t*.9)*95;npcStepTo(f,tx,ty,dt,b.phase===3?105:80);}
 // flashlight damage (blackout kills the light)
 const lightOn=c5Light.battery>0&&b.blackout<=0;
 const inBeam=(x,y)=>{const dx=x-p.x,dy=y-p.y,dd=Math.hypot(dx,dy),a={right:0,left:Math.PI,up:-Math.PI/2,down:Math.PI/2}[p.dir]||0;let df=Math.atan2(dy,dx)-a;while(df>Math.PI)df-=Math.PI*2;while(df<-Math.PI)df+=Math.PI*2;return lightOn&&dd<360&&Math.abs(df)<.48;};
 b.lit=inBeam(f.x,f.y);if(b.lit)b.hp-=dt*(b.stun>0?7:3);
 // from phase 2 the figure does not stand in the light for long: it blinks to another spot
 b.litT=b.lit?(b.litT||0)+dt:Math.max(0,(b.litT||0)-dt);
 if(b.phase>=2&&b.litT>1.4&&!b.dash&&b.stun<=0){b.litT=0;b.puff={x:f.x,y:f.y,t:.5};for(let k=0;k<12;k++){const nx=c5BRand(1250,1600),ny=c5BRand(420,610);if(Math.hypot(nx-p.x,ny-p.y)>200){f.x=nx;f.y=ny;break;}}c5Sfx('step');}
 if(b.puff){b.puff.t-=dt;if(b.puff.t<=0)b.puff=null;}
 for(const c of b.clones)if(inBeam(c.x,c.y))c.life=Math.min(c.life,0.25);
 // attacks
 if(!b.attack&&!b.dash&&b.stun<=0){b.attackCD-=dt;if(b.attackCD<=0)c5BPickAttack();}
 const at=b.attack;
 if(at&&at.type!=='dash'){at.t+=dt;
  if(at.type==='volley'){at.next-=dt;if(at.next<=0&&at.shots>0){at.shots--;at.next=.45;const base=Math.atan2(p.y-f.y,p.x-f.x),n=b.phase===1?3:5;for(let i=0;i<n;i++)c5BFireOrb(f.x,f.y-10,base+(i-(n-1)/2)*.22);}
   if(at.shots<=0&&at.next<=0){b.attack=null;b.attackCD=c5BRand(1.4,2.2);}}
  if(at.type==='spiral'){at.next-=dt;at.a+=dt*3.2;if(at.next<=0){at.next=.08;c5BFireOrb(f.x,f.y-10,at.a,190,8);c5BFireOrb(f.x,f.y-10,at.a+Math.PI,190,8);}if(at.t>=at.len){b.attack=null;b.attackCD=1.6;}}
  if(at.type==='puddles'||at.type==='clones'){if(at.t>=at.len){b.attack=null;b.attackCD=c5BRand(1.2,2);}}
  if(at.type==='blackout'){at.next-=dt;if(at.next<=0){at.next=.55;const ang=Math.atan2(p.y-f.y,p.x-f.x)+c5BRand(-.3,.3);c5BFireOrb(f.x,f.y-10,ang,210);}if(at.t>=at.len){b.attack=null;b.attackCD=1.8;}}
 }
 // puddles: warning ring, then shadow spikes
 for(const pd of b.puddles){if(pd.warn>0)pd.warn-=dt;else{pd.live-=dt;if(Math.hypot(p.x-pd.x,p.y+30-pd.y)<44)c5BHitPlayer();}}
 b.puddles=b.puddles.filter(pd=>pd.warn>0||pd.live>0);
 // clones throw single orbs
 for(const c of b.clones){c.t+=dt;c.life-=dt;c.next-=dt;if(c.next<=0){c.next=c5BRand(1.1,1.8);c5BFireOrb(c.x,c.y-10,Math.atan2(p.y-c.y,p.x-c.x),200);}}
 b.clones=b.clones.filter(c=>c.life>0);
 // orbs
 for(const o of b.orbs){o.x+=o.vx*dt;o.y+=o.vy*dt;o.t+=dt;if(Math.hypot(o.x-p.x,o.y-p.y)<o.r+14){o.t=99;c5BHitPlayer();if(!c5Battle)return true;}}
 b.orbs=b.orbs.filter(o=>o.t<4&&o.x>C5_ROOM.x0-20&&o.x<C5_ROOM.x1+40&&o.y>150&&o.y<690);
 // friends take turns: run in, hit, stun, run back
 b.turnT-=dt;if(!b.assist&&b.turnT<=0&&!b.dash){const fr=b.friends[b.turn%3];b.turn++;b.assist={fr,phase:0,home:{x:fr.a.x,y:fr.a.y}};}
 if(b.assist){const as=b.assist;
  if(as.phase===0&&npcStepTo(as.fr.a,f.x-40,f.y,dt,320)){as.phase=1;b.stun=Math.max(b.stun,1);b.hp-=as.fr.joni?6:4;c5Sfx('step');c5Shake=.3;showToast(as.fr.joni?'Джони сносит тень плечом!':as.fr.name==='abdu'?'Абдугудбай бьёт с размаху!':'Руся отвлекает тень!',1.3);}
  else if(as.phase===1&&npcStepTo(as.fr.a,as.home.x,as.home.y,dt,260)){b.assist=null;b.turnT=c5BRand(6,8);}}
 for(const fr of b.friends)if(!b.assist||b.assist.fr!==fr)fr.a.dir=fr.a.x<f.x?'right':'left';
 if(b.hp<=0){b.hp=0;f.kneel=true;b.orbs=[];b.puddles=[];b.clones=[];b.dash=null;b.attack=null;b.blackout=0;c5Obj('Тень повержена! Подойдите и сорвите капюшон · E');showToast('Тень падает на колени!',2.5);playSfx('diamond');}
 return false;
}
function c5BattleAmbient(){return c5Battle&&c5Battle.blackout>0?.985:c5Battle?.8:.94;}
// Everything of the fight is drawn above the darkness so it stays readable.
function c5DrawBattleOverlay(){
 const b=c5Battle,f=c5Fig,p=actors.sergey;if(!b||!f||f.unmasked)return;
 ctx.save();ctx.translate(Math.round(W/2-c5Cam.x),Math.round(H/2-c5Cam.y));
 // puddle warnings / spikes
 for(const pd of b.puddles){if(pd.warn>0){const k=1-pd.warn/1.1;ctx.strokeStyle='rgba(170,60,220,'+(.4+k*.5)+')';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(pd.x,pd.y,44,18,0,0,Math.PI*2);ctx.stroke();ctx.fillStyle='rgba(60,0,90,'+(k*.35)+')';ctx.fill();}
  else{ctx.fillStyle='#07040a';for(let i=0;i<7;i++){const a=i/7*Math.PI*2,h=26+Math.sin(elapsed*30+i)*6;ctx.beginPath();ctx.moveTo(pd.x+Math.cos(a)*30-5,pd.y+Math.sin(a)*12);ctx.lineTo(pd.x+Math.cos(a)*22,pd.y+Math.sin(a)*8-h);ctx.lineTo(pd.x+Math.cos(a)*30+5,pd.y+Math.sin(a)*12);ctx.fill();}}}
 // dash warning line
 if(b.dash&&b.dash.warn>0){const d=b.dash;ctx.strokeStyle='rgba(255,60,60,'+(.35+Math.sin(elapsed*30)*.25)+')';ctx.lineWidth=26;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(d.from.x,d.from.y+10);ctx.lineTo(d.from.x+Math.cos(d.ang)*600,d.from.y+10+Math.sin(d.ang)*600);ctx.stroke();ctx.lineCap='butt';}
 // friends, clones, the figure
 ctx.globalAlpha=.8;for(const fr of b.friends){if(fr.joni)c3DrawJoni(fr.a.x,fr.a.y,1.15,fr.a.dir,fr.a.walkPhase,fr.a.moving);else drawActor(fr.name,fr.a);}
 for(const c of b.clones){ctx.globalAlpha=.45+Math.sin(elapsed*12+c.x)*.15;c4DrawShadowFigure(c.x,c.y,4000);}
 ctx.globalAlpha=.9;c5DrawFigure();
 if(b.dash&&b.dash.warn<=0){ctx.globalAlpha=.3;c4DrawShadowFigure(f.x-Math.cos(b.dash.ang)*30,f.y-Math.sin(b.dash.ang)*30,4000);}
 ctx.globalAlpha=1;
 // smoke where the figure blinked away
 if(b.puff){ctx.fillStyle='rgba(0,0,0,'+(b.puff.t*1.4)+')';for(let k=0;k<6;k++){ctx.beginPath();ctx.arc(b.puff.x+Math.cos(k)*18*(1.5-b.puff.t),b.puff.y-10+Math.sin(k)*14*(1.5-b.puff.t),12,0,Math.PI*2);ctx.fill();}}
 // orbs
 for(const o of b.orbs){ctx.fillStyle='rgba(15,0,25,.92)';ctx.beginPath();ctx.arc(o.x,o.y,o.r,0,Math.PI*2);ctx.fill();ctx.strokeStyle='rgba(180,100,240,.9)';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='rgba(180,100,240,.35)';ctx.beginPath();ctx.arc(o.x-o.vx*.03,o.y-o.vy*.03,o.r*.7,0,Math.PI*2);ctx.fill();}
 // Sergey blinks while invulnerable
 if(b.inv>0&&Math.sin(elapsed*40)>0){ctx.globalAlpha=.6;drawActor('sergey',p);ctx.globalAlpha=1;}
 ctx.restore();
 // flash
 if(b.flashT>0){const sx=p.x-c5Cam.x+W/2,sy=p.y-c5Cam.y+H/2,g=ctx.createRadialGradient(sx,sy,10,sx,sy,330);g.addColorStop(0,'rgba(255,255,240,'+(b.flashT*2.4)+')');g.addColorStop(1,'rgba(255,255,240,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);}
 c5DrawBattleHUD();
}
function c5DrawBattleHUD(){
 const b=c5Battle;if(!b)return;
 ctx.fillStyle='rgba(10,10,14,.8)';ctx.fillRect(W/2-180,12,360,44);ctx.fillStyle='#e9e3d6';ctx.font='bold 12px Arial';ctx.textAlign='center';ctx.fillText('ТЕНЬ · фаза '+b.phase,W/2,28);
 ctx.fillStyle='#2b2d30';ctx.fillRect(W/2-160,34,320,12);ctx.fillStyle=b.lit?'#f0e6a0':'#8a6ac0';ctx.fillRect(W/2-160,34,320*b.hp/100,12);
 ctx.fillStyle='#55505a';ctx.fillRect(W/2-160+320*.33,32,2,16);ctx.fillRect(W/2-160+320*.66,32,2,16);
 for(let i=0;i<4;i++){ctx.fillStyle=i<b.hearts?'#e0443a':'#3a2a2a';ctx.beginPath();ctx.arc(30+i*26,H-30,9,0,Math.PI*2);ctx.fill();}
 ctx.fillStyle='rgba(10,10,14,.8)';ctx.fillRect(140,H-44,170,28);ctx.fillStyle=b.flashCD<=0?'#fff6cf':'#7c7a70';ctx.font='bold 12px Arial';ctx.textAlign='left';ctx.fillText(b.flashCD<=0?'ПРОБЕЛ — ВСПЫШКА ГОТОВА':'вспышка: '+Math.ceil(b.flashCD)+' с',150,H-26);
 if(b.bannerT>0){ctx.globalAlpha=Math.min(1,b.bannerT);ctx.fillStyle='#ffd7a8';ctx.font='bold 22px Arial';ctx.textAlign='center';ctx.fillText(b.banner,W/2,100);ctx.globalAlpha=1;}
}

// ---------- Optional sound files for chapter 5 ----------
// Drop the author's files into audio/ with these names (.mp3 or .ogg). Until a file exists, existing tracks are used.
//   audio/ch5_boss      — boss fight music (loop)
//   audio/ch5_basement  — basement ambience (loop)
//   audio/ch5_door      — heavy metal door opening (one-shot)
const c5SoundOk={};
for(const name of ['boss','basement','door','bad_boss','bad_song','door_close'])for(const ext of ['mp3','ogg']){
 const src='audio/ch5_'+name+'.'+ext,a=new Audio();a.preload='auto';
 a.addEventListener('canplaythrough',()=>{if(!c5SoundOk[name]){c5SoundOk[name]=src;if(name!=='door'&&name!=='door_close')MUSIC_ASSETS['ch5_'+name]=src;}},{once:true});
 a.addEventListener('error',()=>{},{once:true});a.src=src;
}
function c5PlayDoor(){if(c5SoundOk.door&&!soundMuted){const a=new Audio(c5SoundOk.door);a.volume=Math.min(1,sfxVolume*1.8);a.play().catch(()=>{});}else c5Sfx('creak');}
