// Part 2 framework (prefix p2). Opens after the whole of Part 1 (the final chapter): «★ Пройти 2 часть» on the
// final card, «★ Часть 2» in the Part 1 menu. Menu: #part2-title in index.html.
// What lives here: menu, save slots (saves keep the chapter's checkpoint), pause (Esc), minimap (M),
// running with stamina (Shift), night lighting with flashlights, the character switch window (Tab) and the
// «caught» game over. The chapters register themselves in P2_CHAPTERS (chapter 1: src/part2-ch1.js) with:
//   title, label, start(data), update(dt), draw(), interact(), objective(), tasks(), save(), music(),
//   map() (optional minimap info), switchState() (who can be picked in the Tab window), switchTo(id).
'use strict';
let part2Active=false,p2=null,p2MenuOpen=false,p2Paused=false,p2JournalOpen=false,p2SwitchOpen=false,p2GameOverShown=false,p2SavesMode='',p2MenuCam={t:0};
const PART1_DONE_KEY='pgsn-part1-done',LAST_PART_KEY='pgsn-last-part',P2_SAVE_PREFIX='pgsn-p2-save-';
const P2_SLOTS=['auto','1','2','3'];
const P2_WALK=175,P2_RUN=290;
const P2_CHAPTERS={};
// Part 2 images (SpriteCook, see assets/part2/spritecook-assets.json). Sheets are cut by the measured rectangles.
const P2_IMG={};
for(const [k,src] of Object.entries({serebrita_front:'assets/part2/characters/serebrita_front.png',serebrita_back:'assets/part2/characters/serebrita_back.png',serebrita_left:'assets/part2/characters/serebrita_left.png',serebrita_right:'assets/part2/characters/serebrita_right.png',stepfathers:'assets/part2/characters/stepfathers_sheet.png',props:'assets/part2/props_sheet.png',
 nagrada_dark_portrait:'assets/part2/characters/nagrada_dark_portrait.png',nagrada_portrait:'assets/part2/characters/nagrada_portrait.png',nikita_summer_portrait:'assets/part2/characters/nikita_summer_portrait.png',sergey_summer_portrait:'assets/part2/characters/sergey_summer_portrait.png',joni_summer_portrait:'assets/part2/characters/joni_summer_portrait.png',
 local_waiter_portrait:'assets/part2/characters/local_waiter_portrait.png',local_granny_portrait:'assets/part2/characters/local_granny_portrait.png',local_fisher_portrait:'assets/part2/characters/local_fisher_portrait.png',local_seller_portrait:'assets/part2/characters/local_seller_portrait.png',
 serebrita_portrait:'assets/part2/characters/serebrita_portrait.png',stepfather1_portrait:'assets/part2/characters/stepfather1_portrait.png',stepfather2_portrait:'assets/part2/characters/stepfather2_portrait.png'})){const im=new Image();im.src=src;P2_IMG[k]=im;}
// [x,y,w,h] in the sheet. Views: front, back, right (faces right), left (faces left).
// files: one image per view (sprites drawn by the author), the whole image is used.
const P2_SHEETS={
 serebrita:{files:'serebrita'},
 stepfather1:{img:'stepfathers',front:[1,7,50,88],back:[52,7,49,86],right:[109,7,32,88],left:[158,7,32,88]},
 stepfather2:{img:'stepfathers',front:[5,102,42,93],back:[55,102,41,92],right:[107,104,38,91],left:[153,105,38,90]}
};
const P2_PROPS={greenhouse:[12,7,85,63],garage:[117,17,61,46],cypress:[197,5,29,116],bed:[12,84,84,39],weed:[119,98,13,10],can:[150,90,33,24]};
function p2ImgOk(im){return im&&im.complete&&im.naturalWidth>0;}
function p2Prop(name,x,y,w,h){const r=P2_PROPS[name],im=P2_IMG.props;if(p2ImgOk(im))ctx.drawImage(im,r[0],r[1],r[2],r[3],x,y,w,h);}
// A sheet character standing at (x,y) = sprite centre, feet at y+35 like the heroes.
// a picture with a css filter applied once; never set ctx.filter in a per-frame draw
const p2FilterCache=new Map();
function p2Filtered(im,filter){
 if(!filter||!p2ImgOk(im))return im;let m=p2FilterCache.get(im);if(!m)p2FilterCache.set(im,m={});if(m[filter])return m[filter];
 const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const g=c.getContext('2d');g.filter=filter;g.drawImage(im,0,0);c.complete=true;c.naturalWidth=c.width;c.naturalHeight=c.height;return m[filter]=c;
}
function p2DrawChar(key,a,o={}){
 const s=P2_SHEETS[key],view=a.dir==='up'?'back':a.dir==='left'?'left':a.dir==='right'?'right':'front',im=p2Filtered(P2_IMG[s.files?s.files+'_'+view:s.img],o.filter);if(!p2ImgOk(im))return;
 const r=s.files?[0,0,im.naturalWidth,im.naturalHeight]:s[view];
 const h=o.h||82,w=h*r[2]/r[3],bob=a.moving?Math.abs(Math.sin((a.walkPhase||0)*.9))*2:0;
 ctx.fillStyle='rgba(0,0,0,.34)';ctx.beginPath();ctx.ellipse(a.x+2,a.y+37,o.rx||16,5,0,0,Math.PI*2);ctx.fill();
 ctx.drawImage(im,r[0],r[1],r[2],r[3],a.x-w/2,a.y+38-h-bob,w,h);
 if(o.name)drawName(a.x,a.y-(o.nameY||48),o.name);
}
// Sitting on a chair seen from the front (upper body over the seat line, legs squashed), for sheet characters.
function p2DrawCharSitting(key,x,seatY,h){
 const s=P2_SHEETS[key],im=P2_IMG[s.files?s.files+'_front':s.img];if(!p2ImgOk(im))return;const r=s.files?[0,0,im.naturalWidth,im.naturalHeight]:s.front,w=h*r[2]/r[3],hip=.6;
 ctx.drawImage(im,r[0],r[1]+r[3]*hip,r[2],r[3]*(1-hip),x-w/2,seatY-2,w,h*(1-hip)*.45);
 ctx.drawImage(im,r[0],r[1],r[2],r[3]*hip,x-w/2,seatY-h*hip,w,h*hip);
}
function p2Portrait(s){
 if(s.includes('серебрит'))return P2_IMG.serebrita_portrait;
 if(p2&&p2.chapter==='ch2'&&typeof p22CostumePortrait==='function'){const c=p22CostumePortrait(s);if(c)return c;}
 if(s.startsWith('«никита»'))return P2_IMG.nagrada_portrait; // chapter 5: Nagrada under Nikita's name
 if(s.includes('диан')||s.includes('тон 618'))return P2_IMG.diana_portrait;
 if(p2&&(p2.chapter==='ch3'||p2.chapter==='ch4'||p2.chapter==='ch5')){if(p2.chapter==='ch3')for(const [k,id] of [['никит','nikita'],['серг','sergey'],['джони','joni']])if(s.includes(k)&&p2ImgOk(P2_IMG[id+'_summer_portrait']))return P2_IMG[id+'_summer_portrait'];const L=s.includes('официант')?'local_waiter':s.includes('хозяйка')?'local_granny':s.includes('рыбак')?'local_fisher':s.includes('продав')?'local_seller':s.includes('наград')?'nagrada':null;if(L==='nagrada')return typeof p24!=='undefined'&&p2.chapter==='ch4'&&p24&&p24.scene==='forest'?P2_IMG.nagrada_dark_portrait:P2_IMG.nagrada_portrait;if(L&&p2ImgOk(P2_IMG[L+'_portrait']))return P2_IMG[L+'_portrait'];if(L&&P2_IMG[L+'_front'])return P2_IMG[L+'_front'];}
 if(s.includes('официант')||s.includes('ведущ')||s.includes('хозяин'))return typeof townsfolkImgs!=='undefined'?townsfolkImgs[s.includes('ведущ')?'villager_a_front':s.includes('хозяин')?'grandpa_front':'villager_b_front']:null;
 if(s.includes('скелет')&&typeof chapter2Imgs!=='undefined')return chapter2Imgs.skeleton_portrait||null;
 if(s.includes('отчим'))return s.includes('худ')?P2_IMG.stepfather2_portrait:P2_IMG.stepfather1_portrait;
 if(s.includes('папа')&&typeof c5bFatherPortrait==='function')return c5bFatherPortrait();
 return null;
}

// ---------- sounds ----------
const P2_LIVE=new Set(); // effects that are playing now, for the pause
function p2Sound(name,vol=1){if(soundMuted||p2Paused)return null;const a=new Audio('audio/'+name);P2_LIVE.add(a);a.addEventListener('ended',()=>P2_LIVE.delete(a));if(P2_LIVE.size>40)P2_LIVE.delete(P2_LIVE.values().next().value);a.volume=Math.min(1,sfxVolume*1.6*vol);a.play().catch(()=>{});return a;}
function p2MusicKey(){if(p2MenuOpen||!p2)return 'p2_night_calm';const ch=P2_CHAPTERS[p2.chapter];return ch&&ch.music?ch.music():'p2_night_calm';}

// ---------- unlocking ----------
function part1Done(){try{return localStorage.getItem(PART1_DONE_KEY)==='1';}catch(e){return false;}}
function markPart1Done(){try{localStorage.setItem(PART1_DONE_KEY,'1');}catch(e){}p2UpdatePart1Menu();}
function p2UpdatePart1Menu(){const b=$('open-part2');if(b)b.style.display=part1Done()?'':'none';}
// Called by c6End (chapter6.js) when the final chapter is over.
function p2UnlockFromFinal(){markPart1Done();const b=$('continue-part2');if(b)b.style.display='';}
function p2SetLastPart(part){try{localStorage.setItem(LAST_PART_KEY,part);}catch(e){}}

// ---------- saves: each slot keeps the chapter, its checkpoint and the Part 1 route ----------
function p2ReadSlot(slot){try{const s=JSON.parse(localStorage.getItem(P2_SAVE_PREFIX+slot)||'null');return s&&s.version===2&&P2_CHAPTERS[s.chapter]?s:null;}catch(e){return null;}}
function p2LatestSave(){let best=null;for(const slot of P2_SLOTS){const s=p2ReadSlot(slot);if(s&&(!best||s.savedAt>best.savedAt))best=s;}return best;}
function p2WriteSlot(slot){
 if(!p2)return false;const ch=P2_CHAPTERS[p2.chapter];
 const data={version:2,slot,chapter:p2.chapter,route:p2.route,data:ch.save(),playtime:Math.round(p2.playtime),savedAt:Date.now()};
 try{localStorage.setItem(P2_SAVE_PREFIX+slot,JSON.stringify(data));}catch(e){showToast('Браузер не дал сохранить игру',2.5);return false;}
 if(typeof saveFlash==='function')saveFlash();p2UpdateMenu();return true;
}
// Chapters call this when a new stage starts.
function p2Checkpoint(){if(part2Active&&p2&&!p2GameOverShown)p2WriteSlot('auto');}
function p2SlotName(slot){return slot==='auto'?'Автосохранение':'Ячейка '+slot;}
function p2Playtime(sec){sec=Math.max(0,Math.round(sec||0));const h=Math.floor(sec/3600),m=Math.floor(sec/60)%60;return h?h+' ч '+m+' мин':m+' мин';}
function p2SaveInfo(s){
 if(!s)return 'Пусто';const ch=P2_CHAPTERS[s.chapter],stageName=ch&&ch.stageName?ch.stageName(s.data):'';
 return (ch?ch.title:'Часть 2')+(stageName?' · '+stageName:'')+' · '+saveWhen(s.savedAt);
}

// ---------- menu ----------
function p2HideAll(){for(const id of ['title-screen','intro-ui','ending-card','chapter2-ending','chapter2-title','survival-gameover','chapter-gate','p2-pause','p2-journal','p2-saves','p2-gameover','p2-end','p2-chapters'])if($(id))$(id).style.display='none';p2ShowSwitch(false);}
function p2OpenMenu(){
 if(p2&&P2_CHAPTERS[p2.chapter]&&P2_CHAPTERS[p2.chapter].stop)P2_CHAPTERS[p2.chapter].stop();
 part2Active=false;p2Paused=false;pauseSound(false);p2JournalOpen=false;p2MenuOpen=true;p2GameOverShown=false;
 chapter2Active=false;chapter3Active=false;chapter4Active=false;chapter5Active=false;
 if(typeof stopChapter2Audio==='function')stopChapter2Audio();
 p2HideAll();$('hud').style.display='none';$('dialogue').classList.remove('visible');dialogueOpen=false;
 state='title';stage='part2';actors.nikita.visible=false;actors.abdu.visible=false;actors.sergey.visible=false;
 $('part2-title').style.display='flex';p2SetPalette(p2MenuTheme());p2SetLastPart('2');p2UpdateMenu();p2SetHudButtons(false);
 lastTime=performance.now();
}
function p2BackToPart1(){
 p2MenuOpen=false;part2Active=false;$('part2-title').style.display='none';p2HideAll();
 $('title-screen').style.display='flex';$('hud').style.display='none';state='title';stage='walkToForest';
 actors.sergey.visible=true;actors.nikita.visible=true;p2SetLastPart('1');p2SetHudButtons(false);
}
function p2UpdateMenu(){
 const latest=p2LatestSave(),c=$('p2-continue'),l=$('p2-load-menu');
 if(c){c.style.display=latest?'':'none';if(latest)c.innerHTML='⟲ ПРОДОЛЖИТЬ<small>'+p2SaveInfo(latest)+'</small>';}
 if(l)l.style.display=latest?'':'none';
 const sub=document.querySelector('#part2-title .sub'),ch=latest&&P2_CHAPTERS[latest.chapter];if(sub){if(!sub.dataset.first)sub.dataset.first=sub.textContent;sub.textContent=ch&&latest.chapter!=='ch1'?ch.title:sub.dataset.first;} // the first chapter keeps the author's words
}
function p2SetHudButtons(on){
 for(const id of ['p2-menu-btn','p2-map-btn','p2-switch-btn'])if($(id))$(id).style.display=on?'':'none';
 if(on){$('edit-dialogues').style.display='none';$('inventory-toggle').style.display='none';}
}

// ---------- starting and loading ----------
// The Part 1 ending the player reached decides who is at home (route 'good' or 'bad').
function p2Route(){return typeof storyEnding==='function'?storyEnding():'good';}
function p2NewGame(){
 if(p2LatestSave()){uiAsk('Начать часть 2 заново? Сохранения в ячейках останутся, их можно загрузить позже.',()=>p2Begin(null));return;}
 p2Begin(null);
}
function p2Begin(save){
 unlockSound();playSfx('confirm');clearKeys();
 const chapterId=save&&P2_CHAPTERS[save.chapter]?save.chapter:'ch1';p2MarkReached(chapterId);
 if(p2&&P2_CHAPTERS[p2.chapter]&&P2_CHAPTERS[p2.chapter].stop)P2_CHAPTERS[p2.chapter].stop();
 p2={chapter:chapterId,route:save&&save.route?save.route:p2Route(),stamina:100,playtime:save?save.playtime||0:0,map:true,fade:null,night:0,character:'nikita'};
 p2MenuOpen=false;part2Active=true;p2Paused=false;pauseSound(false);p2JournalOpen=false;p2GameOverShown=false;
 chapter2Active=false;chapter3Active=false;chapter4Active=false;chapter5Active=false;c2SurvivalEnded=false;
 p2HideAll();$('part2-title').style.display='none';$('hud').style.display='block';$('dialogue').classList.remove('visible');dialogueOpen=false;
 state='playing';stage='part2';controlled='nikita';lastTime=performance.now();
 actors.sergey.visible=false;actors.nikita.visible=false;actors.abdu.visible=false;
 const ch=P2_CHAPTERS[chapterId];$('chapter-label').textContent=ch.label;p2SetHudButtons(true);
 $('hint').textContent='Shift — бег · Tab — персонажи · M — карта · Esc — пауза';
 ch.start(save?save.data:null);p2RefreshObjective();p2SetLastPart('2');
 $('game-wrap').focus({preventScroll:true});
}
// chapter select: chapters the player has reached (the admin sees all)
function p2Reached(){try{return Number(localStorage.getItem('p2-reached')||'1');}catch(e){return 1;}}
function p2MarkReached(id){const n=Number(String(id).replace('ch',''))||1;try{if(n>p2Reached())localStorage.setItem('p2-reached',String(n));}catch(e){}}
function p2OpenChapters(){
 if(!chapterGateOpen){openChapterGate('p2');return;}
 playSfx('click');const box=$('p2-chapter-list');box.innerHTML='';
 const add=(title,note,chapter,data)=>{const b=document.createElement('button');b.type='button';b.className='p2-slot';b.innerHTML='<b>'+title+'</b><small>'+note+'</small>';
  b.addEventListener('click',()=>{$('p2-chapters').style.display='none';if(typeof accJumping!=='undefined')accJumping=true;try{p2Begin({version:2,chapter,route:p2Route(),playtime:0,data});}finally{if(typeof accJumping!=='undefined')accJumping=false;}});box.appendChild(b);};
 Object.keys(P2_CHAPTERS).sort().forEach(id=>add(P2_CHAPTERS[id].title,'Начать главу сначала',id,null));
 const all={joni:true,rusya:true,abdu:true};add('☀ Хорошая концовка','Глава 5 · сразу финал','ch5',{stage:'good',trust:all});add('☾ Плохая концовка','Глава 5 · сразу финал','ch5',{stage:'bad',trust:{...all,rusya:false}});add('🍔 Странная концовка','Глава 5 · сразу финал','ch5',{stage:'weird',trust:all});
 $('p2-chapters').style.display='flex';
}
function p2LoadSlot(slot){const s=p2ReadSlot(slot);if(!s)return;p2Begin(s);showToast('Загружено: '+p2SlotName(slot),2.4);}
function p2RefreshObjective(){if(p2&&part2Active)setObjective(P2_CHAPTERS[p2.chapter].objective());}

// ---------- fades (black transitions 2–3 s, like Part 1) ----------
// p2FadeTo(cb, caption): out to black, run cb, back in. Movement is frozen while it runs.
function p2FadeTo(cb,caption='',dur=1.25){if(!p2)return;p2.fade={t:0,dur,mode:'out',cb,caption};}
function p2FadeIn(dur=1.25,caption=''){if(p2)p2.fade={t:0,dur,mode:'in',caption};}
function p2UpdateFade(dt){
 const f=p2.fade;if(!f)return false;f.t+=dt;
 if(f.mode==='out'&&f.t>=f.dur){const cb=f.cb;p2.fade={t:0,dur:f.dur,mode:'hold',caption:f.caption};if(cb)cb();return true;}
 if(f.mode==='hold'&&f.t>=.35){p2.fade={t:0,dur:f.dur,mode:'in',caption:f.caption};return true;}
 if(f.mode==='in'&&f.t>=f.dur){p2.fade=null;return false;}
 return f.mode!=='in';
}
function p2DrawFade(){
 if(!p2||!p2.fade)return;const f=p2.fade,k=clamp(f.t/f.dur,0,1),a=f.mode==='out'?k:f.mode==='hold'?1:1-k;
 ctx.fillStyle='rgba(0,0,0,'+a+')';ctx.fillRect(0,0,W,H);
 if(f.caption&&a>.3){ctx.save();ctx.globalAlpha=a;ctx.fillStyle='#fff6dc';ctx.font='900 26px "Trebuchet MS",Arial';ctx.textAlign='center';ctx.fillText(f.caption,W/2,H/2+8);ctx.restore();}
}

// ---------- walking ----------
function p2Walk(a,dt,blocked,speed){
 const moving=keys.w||keys.a||keys.s||keys.d||keys.arrowup||keys.arrowdown||keys.arrowleft||keys.arrowright;
 const running=!!keys.shift&&moving&&p2.stamina>1;
 if(running)p2.stamina=Math.max(0,p2.stamina-26*dt);else p2.stamina=Math.min(100,p2.stamina+(moving?9:18)*dt);
 c5bWalk(a,dt,running?P2_RUN:(speed||P2_WALK),blocked);if(running)a.walkPhase+=dt*5;
 return running;
}

// ---------- night light: darkness with holes for lamps, the player and flashlights ----------
const p2Dark=document.createElement('canvas');p2Dark.width=W;p2Dark.height=H;const p2DarkCtx=p2Dark.getContext('2d');
// lights: [{x,y,r}] in screen space; beams: [{x,y,angle,len,spread}] (flashlights, warm cone).
function p2DrawNight(darkness,lights,beams){
 if(darkness<=0)return;const g=p2DarkCtx;g.globalCompositeOperation='source-over';g.clearRect(0,0,W,H);
 g.fillStyle='rgba(6,10,30,'+darkness+')';g.fillRect(0,0,W,H);g.globalCompositeOperation='destination-out';
 for(const l of lights||[]){const r=g.createRadialGradient(l.x,l.y,0,l.x,l.y,l.r);r.addColorStop(0,'rgba(0,0,0,'+(l.a||.85)+')');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(l.x-l.r,l.y-l.r,l.r*2,l.r*2);}
 for(const b of beams||[]){const r=g.createRadialGradient(b.x,b.y,0,b.x,b.y,b.len);r.addColorStop(0,'rgba(0,0,0,.95)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.beginPath();g.moveTo(b.x,b.y);g.arc(b.x,b.y,b.len,b.angle-b.spread,b.angle+b.spread);g.closePath();g.fill();}
 ctx.drawImage(p2Dark,0,0);
 // a faint warm tint inside the beams
 ctx.save();ctx.globalCompositeOperation='lighter';for(const b of beams||[]){const r=ctx.createRadialGradient(b.x,b.y,0,b.x,b.y,b.len);r.addColorStop(0,'rgba(255,220,140,.16)');r.addColorStop(1,'rgba(255,220,140,0)');ctx.fillStyle=r;ctx.beginPath();ctx.moveTo(b.x,b.y);ctx.arc(b.x,b.y,b.len,b.angle-b.spread,b.angle+b.spread);ctx.closePath();ctx.fill();}ctx.restore();
}

// ---------- HUD on the canvas ----------
function p2DrawStamina(){if(p2.stamina<99.5)uiBar(14,H-58,IS_TOUCH?'ВЫНОСЛИВОСТЬ':'ВЫНОСЛИВОСТЬ · SHIFT',p2.stamina,p2.stamina<25?'#e0664a':'#6aa8e8',190);}
function p2DrawMinimap(){
 const ch=P2_CHAPTERS[p2.chapter],m=ch.map&&ch.map();if(!m||!p2.map)return;
 const mw=m.size||180,mh=Math.round(mw*m.h/m.w),x=W-mw-16,y=H-mh-18,s=mw/m.w,ox=m.x0||0,oy=m.y0||0;
 uiPanel(x-5,y-18,mw+10,mh+23);ctx.save();ctx.fillStyle='#3a2a1f';ctx.font='900 10px "Trebuchet MS",Arial';ctx.textAlign='left';ctx.fillText('КАРТА · M',x,y-5);
 ctx.beginPath();ctx.rect(x,y,mw,mh);ctx.clip();ctx.fillStyle='#7fae5e';ctx.fillRect(x,y,mw,mh);
 ctx.lineCap='round';for(const l of m.lines||[]){ctx.strokeStyle=l.c;ctx.lineWidth=Math.max(1.5,l.w*s);ctx.beginPath();ctx.moveTo(x+(l.x1-ox)*s,y+(l.y1-oy)*s);ctx.lineTo(x+(l.x2-ox)*s,y+(l.y2-oy)*s);ctx.stroke();}
 for(const pl of m.polys||[]){ctx.fillStyle=pl.c;ctx.beginPath();pl.p.forEach((q,i)=>{const X=x+(q[0]-ox)*s,Y=y+(q[1]-oy)*s;i?ctx.lineTo(X,Y):ctx.moveTo(X,Y);});ctx.fill();}
 for(const r of m.rects){ctx.fillStyle=r.c;ctx.fillRect(x+(r.x-ox)*s,y+(r.y-oy)*s,Math.max(2,r.w*s),Math.max(2,r.h*s));}
 for(const d of m.dots||[]){ctx.fillStyle=d.c;ctx.beginPath();ctx.arc(x+(d.x-ox)*s,y+(d.y-oy)*s,d.r||3,0,Math.PI*2);ctx.fill();}
 ctx.restore();ctx.strokeStyle='#2b1d17';ctx.lineWidth=2;ctx.strokeRect(x,y,mw,mh);
}

function p2ToggleMap(){if(!part2Active||!p2)return;p2.map=!p2.map;playSfx('click');showToast(p2.map?'Карта включена · M':'Карта скрыта · M',1.4);}

// ---------- character switch window (Tab) ----------
const P2_CHARS=[{id:'sergey',name:'Сергей',img:'assets/characters/sergey_portrait.png'},{id:'nikita',name:'Никита',img:'assets/characters/nikita_portrait.png'},{id:'third',name:'???',img:null}];
function p2BuildSwitch(){
 const box=$('p2-switch');if(!box||box.childElementCount)return;
 P2_CHARS.forEach((c,i)=>{const d=document.createElement('div');d.className='p2-sw';d.dataset.id=c.id;
  d.innerHTML='<div class="face">'+(c.img?'<img alt="" src="'+c.img+'">':'<div class="silhouette"></div>')+'</div>'+(i+1)+' · '+c.name+'<small></small>';
  d.addEventListener('click',()=>p2PickCharacter(c.id));box.appendChild(d);});
}
function p2ShowSwitch(on){
 const box=$('p2-switch');if(!box)return;p2SwitchOpen=on&&part2Active;box.classList.toggle('show',p2SwitchOpen);if(!p2SwitchOpen)return;
 p2BuildSwitch();const st=P2_CHAPTERS[p2.chapter].switchState();
 for(const el of box.children){const id=el.dataset.id,s=st[id]||{};el.classList.toggle('active',p2.character===id);el.classList.toggle('locked',!s.ok&&p2.character!==id);el.querySelector('small').textContent=p2.character===id?'сейчас':s.ok?'выбрать':(s.why||'недоступен');}
}
function p2PickCharacter(id){
 if(!p2SwitchOpen||!p2)return;const st=P2_CHAPTERS[p2.chapter].switchState()[id]||{};
 if(id===p2.character){p2ShowSwitch(false);return;}
 if(!st.ok){playSfx('click');showToast(id==='third'?'Этот персонаж появится позже':'Сейчас нельзя: '+(st.why||'недоступен'),2);return;}
 p2ShowSwitch(false);playSfx('confirm');const name=(P2_CHARS.find(c=>c.id===id)||{}).name||'';
 p2FadeTo(()=>{p2.character=id;P2_CHAPTERS[p2.chapter].switchTo(id);},name.toUpperCase(),1);
}

// ---------- pause and save slots ----------
function p2TogglePause(force){
 if(!part2Active)return;const open=force===undefined?!p2Paused:force;p2Paused=open;clearKeys();
 pauseSound(open);$('p2-pause').style.display=open?'flex':'none';if(!open)$('p2-saves').style.display='none';playSfx('click');
 if(!open)$('game-wrap').focus({preventScroll:true});
}
function p2OpenSaves(mode){
 p2SavesMode=mode;const list=$('p2-slot-list');list.innerHTML='';
 $('p2-saves-mode').textContent=mode==='save'?'СОХРАНЕНИЕ':'ЗАГРУЗКА';$('p2-saves-title').textContent=mode==='save'?'Куда сохранить?':'Что загрузить?';
 $('p2-saves-note').textContent=mode==='save'?'Сохраняется начало текущего этапа главы.':'';
 for(const slot of P2_SLOTS){
  const s=p2ReadSlot(slot),b=document.createElement('button');b.type='button';b.className='p2-slot'+(s?'':' empty');
  b.innerHTML='<b>'+p2SlotName(slot)+'</b><small>'+p2SaveInfo(s)+'</small>';
  b.disabled=mode==='save'?slot==='auto':!s;
  b.addEventListener('click',()=>{
   if(mode==='save'){const doSave=()=>{if(p2WriteSlot(slot)){showToast('Сохранено: '+p2SlotName(slot),2.2);p2OpenSaves('save');}};if(s)uiAsk('Перезаписать «'+p2SlotName(slot)+'»?',doSave);else doSave();}
   else p2LoadSlot(slot);
  });
  list.appendChild(b);
 }
 $('p2-saves').style.display='flex';
}

// ---------- game over (found at night) ----------
function p2GameOver(title,text){
 if(p2GameOverShown)return;p2GameOverShown=true;clearKeys();p2ShowSwitch(false);
 const ch=P2_CHAPTERS[p2.chapter];if(ch.stop)ch.stop();
 p2Sound('p2_caught.wav',1.2);
 $('p2-gameover-title').textContent=title;$('p2-gameover-text').textContent=text||'';
 $('p2-gameover').style.display='flex';
}

// ---------- update / draw ----------
function p2Update(dt){
 if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)$('toast').classList.remove('show');}
 if(!p2||p2Paused||p2JournalOpen||p2GameOverShown||editorOpen)return;
 p2.playtime+=dt;
 if(p2UpdateFade(dt))return;
 if(dialogueOpen)return;
 P2_CHAPTERS[p2.chapter].update(dt);
}
function p2Interact(){if(!p2||p2.fade||p2Paused||p2JournalOpen||p2SwitchOpen||p2GameOverShown)return;P2_CHAPTERS[p2.chapter].interact();}
function p2Draw(){
 ctx.imageSmoothingEnabled=false;P2_CHAPTERS[p2.chapter].draw();
 p2DrawStamina();p2DrawMinimap();p2DrawFade();
}
// Menu background: the Chapter 1 village at night, the camera drifting slowly.
// Menu background: chapter 1 of Part 2 at night, the camera drifting slowly over the park pond and the mahalla.
// Uses the chapter's own street drawing with a stand-in state (no player, no stepfathers).
function p2DrawMenuBg(dt){
 p2MenuCam.t+=dt||0;const t=p2MenuCam.t;
 if(typeof p21DrawYard!=='function'){drawWorld();p2DrawNight(.55,[],[]);return;}
 if(!p2)p2={chapter:'ch1',route:'good',stamina:100,playtime:0,map:false,fade:null,night:.5,character:'nikita'};
 if(!p21||p21.menu===undefined&&!part2Active)p21={menu:true,stage:'yard',scene:'yard',step:'menu',cam:{x:0,y:0},npc:{},sfs:[],hidden:null,shake:0,weeds:[],plants:[],bus:null,fading:true,t:0,timers:[],chair:'table'};
 if(typeof p2mDraw==='function'&&p2mDraw(dt))return; // the picture of the newest save, src/part2-menu.js
 const keepNight=p2.night;p2.night=.58;
 p21.cam.x=clamp(1500+Math.sin(t*.035)*900,P21_YARD.x0+W/2,P21_YARD.x1-W/2);p21.cam.y=clamp(-500+Math.cos(t*.028)*1100,P21_YARD.y0+H/2,P21_YARD.y1-H/2);
 ctx.imageSmoothingEnabled=false;p21DrawYard();p2.night=keepNight;
}

// ---------- keys (called from keyDown in boot.js; returns true when the key was used) ----------
function p2KeyDown(e,k){
 if(!part2Active||state!=='playing')return false;
 if(p2GameOverShown)return true;
 if($('p2-saves').style.display==='flex'){if(k==='escape'){e.preventDefault();$('p2-saves').style.display='none';}return true;}
 {const ch=P2_CHAPTERS[p2.chapter];if(ch&&ch.keyDown&&!p2.fade&&ch.keyDown(e,k))return true;}
 if(k==='tab'){e.preventDefault();if(!e.repeat&&!p2Paused&&!p2JournalOpen&&!dialogueOpen&&!(p2.fade))p2ShowSwitch(!p2SwitchOpen);return true;}
 if(p2SwitchOpen){if(/^[1-3]$/.test(k)){p2PickCharacter(P2_CHARS[Number(k)-1].id);}else if(k==='escape')p2ShowSwitch(false);e.preventDefault();return true;}
 if(k==='escape'&&!e.repeat&&!editorOpen){e.preventDefault();p2TogglePause();return true;}
 if(p2Paused)return true;
 if(dialogueOpen)return false;
 if(p2JournalOpen)return true;
 if(k==='m'&&!e.repeat){e.preventDefault();p2ToggleMap();return true;}
 if(k==='shift')e.preventDefault();
 return false;
}

// ---------- buttons ----------
$('open-part2').addEventListener('click',()=>{unlockSound();playSfx('confirm');p2OpenMenu();});
$('continue-part2').addEventListener('click',()=>{$('continue-part2').style.display='none';unlockSound();playSfx('confirm');p2OpenMenu();});
$('p2-new').addEventListener('click',p2NewGame);
$('p2-chapters-btn').addEventListener('click',p2OpenChapters);
$('p2-chapters-close').addEventListener('click',()=>{$('p2-chapters').style.display='none';});
$('p2-continue').addEventListener('click',()=>{const s=p2LatestSave();if(s)p2Begin(s);});
$('p2-load-menu').addEventListener('click',()=>p2OpenSaves('load'));
$('p2-back').addEventListener('click',()=>{playSfx('click');p2BackToPart1();});
$('p2-sound-title').addEventListener('click',()=>toggleSoundPanel());
$('p2-texture-title').addEventListener('click',()=>toggleTexturePanel());
$('p2-resume').addEventListener('click',()=>p2TogglePause(false));
$('p2-save-btn').addEventListener('click',()=>p2OpenSaves('save'));
$('p2-load-btn').addEventListener('click',()=>p2OpenSaves('load'));
$('p2-sound-btn').addEventListener('click',()=>toggleSoundPanel());
$('p2-texture-btn').addEventListener('click',()=>toggleTexturePanel());
$('p2-quit').addEventListener('click',()=>p2OpenMenu());
$('p2-saves-close').addEventListener('click',()=>{$('p2-saves').style.display='none';});
$('p2-menu-btn').addEventListener('click',()=>p2TogglePause(true));
$('p2-map-btn').addEventListener('click',()=>p2ToggleMap());
$('p2-switch-btn').addEventListener('click',()=>{if(part2Active&&!dialogueOpen&&!p2.fade)p2ShowSwitch(!p2SwitchOpen);});
$('p2-retry').addEventListener('click',()=>{const s=p2ReadSlot('auto');if(s)p2Begin(s);else p2Begin(null);});
$('p2-gameover-menu').addEventListener('click',()=>p2OpenMenu());
$('p2-end-menu').addEventListener('click',()=>p2OpenMenu());
p2UpdatePart1Menu();

// Theme of the Part 2 menu: '' (cream, like Part 1), 'nebula', 'neon', 'aurora', 'stardust'. Saved on this device.
// The menu theme follows the chapter of the latest save (each chapter sets menuTheme), chapter 1 when there is none.
function p2MenuTheme(){const s=p2LatestSave(),ch=P2_CHAPTERS[s?s.chapter:'ch1'];return (ch&&ch.menuTheme)||'night';}
function p2SetPalette(pal){const el=$('part2-title');if(pal)el.dataset.pal=pal;else delete el.dataset.pal;try{localStorage.setItem('pgsn-p2-palette',pal||'');}catch(e){}}

