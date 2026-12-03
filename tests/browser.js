// Browser tests: the real game runs in the iframe, the tests drive it through the ?dev hook.
// Groups: page load, textures, dialogues, every chapter starts and moves, hitboxes / reachability
// in every scene, the two endings and the final chapter, the personal chapter code.
// Progress is saved by the game in localStorage; the tests save it first and put it back at the end.
'use strict';
(async () => {
const frame = document.getElementById('game'), list = document.getElementById('results');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const results = [];
function report(name, ok, detail = '', note = false) {
  results.push({ name, ok, detail });
  const li = document.createElement('li'); li.className = ok ? (note ? 'note' : 'ok') : 'bad';
  li.textContent = (ok ? '✓ ' : '✗ ') + name + (detail ? ' — ' + detail : ''); list.appendChild(li);
}
const KEEP = ['pgsn-endings-v1', 'pgsn-story-v1', 'pgsn-player-id'];
const saved = Object.fromEntries(KEEP.map(k => [k, localStorage.getItem(k)]));

frame.src = '../index.html?dev';
await new Promise(r => frame.onload = r);
const w = frame.contentWindow, errors = [];
w.addEventListener('error', e => errors.push(e.message));
for (let i = 0; i < 40 && !w.__dev; i++) await sleep(100);
w.eval(await (await fetch('../tools/audit.js')).text());
const G = code => w.__dev.c3(code);                     // run code inside the game's scope
const A = w.audit;
const skip = () => G('(()=>{let i=0;while(dialogueOpen&&i++<99)nextDialogue();})()');
async function test(name, fn) {
  const before = errors.length;
  try { const r = await fn(); const errs = errors.slice(before);
    if (errs.length) report(name, false, 'JS error: ' + errs[0]);
    else if (r === true || r === undefined) report(name, true);
    else if (typeof r === 'string' && r.startsWith('note:')) report(name, true, r.slice(5), true);
    else report(name, false, String(r));
  } catch (e) { report(name, false, 'crash: ' + e.message); }
}
// audit.check() result 'ok' or the list of unreachable points
const reach = code => { const r = G(code); return r === 'ok' || (typeof r === 'object' && Object.values(r).every(v => v === 'ok')) ? true : JSON.stringify(r); };

await test('page loads without errors', async () => { await sleep(1500); return G('typeof update==="function"&&typeof render==="function"') || 'game functions missing'; });

await test('all textures load', async () => {
  let broken = [];
  for (let i = 0; i < 60; i++) {
    broken = G(`(()=>{const out=[];const chk=(n,im)=>{if(im&&(!im.complete||!im.naturalWidth)&&!im.failed)out.push(n+(im.complete?' (broken)':' (loading)'));};
      for(const [k,v] of Object.entries(imgs))chk('imgs.'+k,v);for(const [k,v] of Object.entries(chapter2Imgs))chk('chapter2.'+k,v);
      for(const [k,v] of Object.entries(worldImageStore))chk('world.'+k,v);for(const [k,v] of Object.entries(townsfolkImgs))chk('townsfolk.'+k,v);
      for(const [k,v] of Object.entries(C5B_DEMON))chk('nikita_demon.'+k,v);for(const [k,v] of Object.entries(C5B_FATHER))chk('father.'+k,v);return out;})()`);
    if (!broken.some(b => b.includes('loading'))) break; await sleep(250);
  }
  return broken.length ? broken.slice(0, 8).join(', ') + (broken.length > 8 ? ' …+' + (broken.length - 8) : '') : true;
});

await test('dialogues parse; every choice has exactly 2 options', async () => G(`(()=>{const bad=[];
  const books={1:window.DEFAULT_DIALOGUES,2:window.CHAPTER2_DIALOGUES,3:window.CHAPTER3_DIALOGUES,4:window.CHAPTER4_DIALOGUES,5:window.CHAPTER5_DIALOGUES,6:window.CHAPTER6_DIALOGUES};
  for(const [ch,b] of Object.entries(books))for(const [k,t] of Object.entries(b||{})){if(typeof t!=='string')continue;
   try{const q=parseDialogueText(t);if(!q.length)bad.push(ch+'.'+k+' is empty');for(const l of q)if(l.choice&&l.options.length!==2)bad.push(ch+'.'+k+': '+l.options.length+' options');}catch(e){bad.push(ch+'.'+k+': '+e.message);}}
  return bad.length?bad.join('; '):true;})()`));

for (const ch of ['1', '2', '3', '4', '5', '5b', '6']) {
  await test('chapter ' + ch + ' starts, updates and draws', async () => {
    frame.contentDocument.getElementById('ending-card').style.display = 'none';
    await A.start(ch); await sleep(500); skip();
    for (const k of ['w', 'a', 's', 'd']) { A.tick(12, k); skip(); }
    return G('state') === 'playing' || 'state is ' + G('state');
  });
}

await test('music sets: both sets differ in chapters 3–6, chapter 2 keeps alt_ tracks', async () => {
  const bad = [];
  for (const [ch, key] of [['3', 'music_village'], ['4', 'ch2_apartment'], ['5', 'music_village'], ['5b', 'ch4_dream'], ['6', 'music_village']]) {
    await A.start(ch); skip();
    const r = G(`(()=>{const was=c2AudioPack;c2AudioPack='original';const o=musicFileFor('${key}');c2AudioPack='alternate';const a=musicFileFor('${key}');c2AudioPack=was;return [o,a];})()`);
    if (r[0] !== 'new_' + key || r[1] !== key) bad.push('chapter ' + ch + ': ' + r.join(' / '));
  }
  await A.start(2); skip();
  const c2 = G(`(()=>{const was=c2AudioPack;c2AudioPack='alternate';const a=musicFileFor('ch2_neighborhood');c2AudioPack='original';const o=musicFileFor('ch2_neighborhood');c2AudioPack=was;return [o,a];})()`);
  if (c2[0] !== 'ch2_neighborhood' || c2[1] !== 'alt_ch2_neighborhood') bad.push('chapter 2: ' + c2.join(' / '));
  return bad.length ? bad.join('; ') : true;
});

await test('touch controls: joystick moves, E talks and turns dialogue pages', async () => {
  await A.start(1); skip();
  const d = frame.contentDocument, zone = d.getElementById('stick-zone'), e = d.getElementById('tb-e');
  const pe = (el, t, x, y) => el.dispatchEvent(new w.PointerEvent(t, { pointerId: 9, clientX: x, clientY: y, bubbles: true, pointerType: 'touch' }));
  const x0 = G('actors.sergey.x'); pe(zone, 'pointerdown', 100, 200); pe(zone, 'pointermove', 150, 200);
  if (!G('keys.d') || G('keys.a')) return 'joystick to the right did not press D';
  A.tick(20, null); G('keys.d=true'); for (let i = 0; i < 20; i++) G('update(1/30)');
  pe(zone, 'pointerup', 150, 200); if (G('keys.d')) return 'joystick release did not clear D';
  if (!(G('actors.sergey.x') > x0)) return 'Sergey did not move';
  G("beginDialogueQueue(parseDialogueText('Сергей: раз\\nСергей: два'),()=>{})");
  pe(e, 'pointerdown', 0, 0); pe(e, 'pointerup', 0, 0); pe(e, 'pointerdown', 0, 0); pe(e, 'pointerup', 0, 0);
  return !G('dialogueOpen') || 'E did not turn the dialogue pages';
});

await test('sound: no doubled water in the pool, nothing left playing after switching chapters', async () => {
  // Remember which media elements the game wants playing (play() marks, pause() unmarks).
  const MP = w.HTMLMediaElement.prototype, op = MP.play, opa = MP.pause, set = new Set();
  MP.play = function () { this._want = true; set.add(this); try { return op.call(this).catch(() => {}); } catch (e) { return Promise.resolve(); } };
  MP.pause = function () { this._want = false; return opa.call(this); };
  const playing = () => [...set].filter(a => a._want && !a.ended).map(a => decodeURIComponent((a.currentSrc || a.src).split('/').pop()));
  const settle = async () => { for (let k = 0; k < 4; k++) { for (let i = 0; i < 10; i++) G('update(1/30)'); await sleep(600); } }; // let the music fades finish
  const bad = [];
  try {
    G("musicStarted=true;soundMuted=false;c2AudioPack='original'");
    await A.start(4); skip(); G("c4Place('pool',140,860,'up');c4FadePhase=0"); await settle();
    let p = playing(); const ownTrack = G('!!MUSIC_ASSETS.new_music_lake');  // the author's pool track is local-only
    if (ownTrack ? (!p.includes('new_pool_music.mp3') || p.includes('river_ambience.mp3')) : !p.includes('music_lake.mp3')) bad.push('pool: ' + p.join(' + '));
    await A.start(2); skip(); G('setChapter2MusicForScene()'); await settle();
    p = playing(); if (p.includes('river_ambience.mp3')) bad.push('chapter 2 after the pool: ' + p.join(' + '));
    await A.start(1); skip(); await settle();
    p = playing(); if (!p.includes('music_village.mp3') || p.some(f => /^(alt_)?(city|stairwell|apartment|basement)_ambience/.test(f))) bad.push('chapter 1 after chapter 2: ' + p.join(' + '));
  } finally { MP.play = op; MP.pause = opa; G("musicStarted=false;c2AudioPack='alternate'"); }
  return bad.length ? bad.join('; ') : true;
});

// ---------- hitboxes: every interaction point can be reached from where the player appears ----------
await A.start(1); skip();
await test('hitboxes · chapter 1 village (pages, supplies, story points)', async () => reach(`(()=>{const P=[];C1_PAGES.forEach((p,i)=>P.push({name:'page'+i,x:p.x,y:p.y,r:70}));
  for(const s of C1_SUPPLIES)P.push({name:s.id,x:s.x,y:s.y,r:76});for(const s of inspectables)P.push({name:s.label,x:s.x,y:s.y,r:s.r||70});
  P.push({name:'busStop',x:busStop.x,y:busStop.y,r:140},{name:'sign',x:sign.x,y:sign.y,r:82},{name:'aryk',x:aryk.entry.x,y:aryk.entry.y,r:78},{name:'abdu',x:1290,y:770,r:140},{name:'sergeyMeet',x:sergeyMeet.x,y:sergeyMeet.y,r:108});
  return audit.check((x,y)=>collision(x,y,'sergey'),WORLD.w,WORLD.h,{x:260,y:770},P,10);})()`));
await test('hitboxes · chapter 1 lake (Nikita reaches all 10 hats)', async () => reach(`(()=>{const st=stage;stage='collectHats';const r=audit.check((x,y)=>collision(x,y,'nikita'),WORLD.w,WORLD.h,{x:1370,y:900},hats.map((h,i)=>({name:'hat'+i,x:h.x,y:h.y,r:27})),8);stage=st;return r;})()`));
await A.start(2); skip();
await test('hitboxes · chapter 2 (street, stairwell, basement, 3rd floor, both flats)', async () => reach(`(()=>{const out={};const P=(n,o,r)=>({name:n,x:o.x!==undefined?o.x:o[0],y:o.y!==undefined?o.y:o[1],r});
  const S=(sc,sx,sy,pts)=>{c2Scene=sc;const sz=c2SceneSize();out[sc+sx]=audit.check((x,y)=>{c2Scene=sc;return c2Collides(x,y)},sz.w,sz.h,{x:sx,y:sy},pts,6);};
  const insp=sc=>(C2_INSPECTABLES[sc]||[]).map((it,i)=>P(sc+'note'+i,it,88)),manga=sc=>C2_MANGA.filter(m=>m.scene===sc).map(m=>P(m.id,m,70));
  S('stairwell',170,320,[P('basementDoor',c2BasementDoor,115),P('stairsUp',c2StairsUp,120),...insp('stairwell'),...manga('stairwell')]);
  S('basement',155,360,[P('skeleton',c2Skeleton,120),P('metalDoor',c2MetalDoor,110),P('flashlight',C2Q_FLASHLIGHT,80),P('switch',C2Q_SWITCH,90),...insp('basement')]);
  S('hall3',150,455,[P('own',c2OwnDoor,100),P('neighbour',c2NeighborDoor,105),...c2OtherDoors.map((d,i)=>P('door'+i,d,92)),...insp('hall3'),...manga('hall3')]);
  const u=c2UncleVisible;c2UncleVisible=true;S('apartment',190,440,[P('bed',c2Bed,120),P('uncle',c2Uncle,120),P('door',c2ApartmentDoor,125),P('bottle',c2BottleAction,105),P('window',c2Window,175),P('badge',{x:365,y:285},92),...insp('apartment')]);c2UncleVisible=u;
  S('neighborApartment',180,445,[P('nikita',{x:375,y:265},150),...insp('neighborApartment')]);
  S('neighborhood',1580,875,[P('home',c2HomeDoor,105),P('poster',C2_USER_POSTER,94),...C2_NPCS.map((n,i)=>P('npc'+i,n,94)),P('grandmaDoor',C2Q_BAG_DOOR,110),P('cat',C2Q_CAT_SPOT,80),P('ballTree',{x:C2Q_TREE.x,y:C2Q_TREE.y+20},95),P('boy',C2Q_BOY,95),...insp('neighborhood'),...manga('neighborhood')]);
  c2Scene='neighborhood';return out;})()`));
await A.start(3); skip();
await test('hitboxes · chapter 3 (fields, orchard, dacha, extras, house)', async () => reach(`(()=>{const P=(n,o,r)=>({name:n,x:o.x,y:o.y,r});const out={};
  c3Scene='fields';out.fields=audit.check((x,y)=>c3Blocked(x,y+30),C3_WORLD.w,C3_WORLD.h,{x:600,y:800},[P('plow',C3_OBJECTS.plow,110),P('cotton',C3_OBJECTS.cotton,110),P('well',C3_OBJECTS.well,110),P('lagoon',C3_OBJECTS.lagoon,C3_LAGOON.rx+40),P('dachaDoor',C3_OBJECTS.dachaDoor,150),P('orchard',C3_OBJECTS.orchard,150),P('bus',C3_OBJECTS.bus,140),P('garden',C3_GARDEN_DROP,100),
   ...C3_COTTON_POINTS.map((c,i)=>P('boll'+i,c,60)),...C3_FRUIT_TREES.map((c,i)=>P('fruit'+i,c,80)),...C3_SECRETS.map((c,i)=>P('secret'+i,c,90)),
   P('neighbour',C3X_NEIGHBOUR,100),P('hay',C3X_HAY_STACK,100),P('hayDrop',C3X_HAY_DROP,100),P('fishing',C3X_FISH_SPOT,90),P('banya',C3X_BATH_DOOR,100)],10);
  c3Scene='interior';out.house=audit.check((x,y)=>c3Blocked(x,y+30),960,600,{x:198,y:440},[P('door',C3_IN.door,120),P('window',C3_IN.window,130),P('beds',C3_IN.beds,130),P('table',C3_IN.table,150)],5);
  c3Scene='fields';return out;})()`));
await A.start(4); skip();
await test('hitboxes · chapter 4 (home, pool, locker room, dream)', async () => reach(`(()=>{const out={};const P=(n,o,r)=>({name:n,x:o.x,y:o.y,r});
  const T=(sc,start,pts)=>{c4Scene=sc;const s=c4Size();out[sc+start.x]=audit.check((x,y)=>{c4Scene=sc;return c4Blocked(x,y+30)},s.w,s.h,start,pts,6);};
  T('home',{x:740,y:262},[P('bed',c2Bed,130),P('door',c2ApartmentDoor,130)]);T('home',{x:190,y:440},[P('bed',c2Bed,130)]);
  T('poolOutside',{x:120,y:650},[P('rusya',{x:760,y:580},130),P('entrance',{x:700,y:560},90)]);
  T('pool',{x:140,y:860},[P('lockerDoor',C4X_DOOR,90),P('key',C4X_KEY,70),...C4_EGGS.filter(e=>!e.water&&!e.scene).map(e=>P(e.id,e,70))]);
  T('locker',{x:110,y:500},[P('locker4',C4X_LOCKER4,80),P('exit',C4X_EXIT,80)]);
  T('dream',{x:160,y:500},[...C4X_BATTERIES.map((b,i)=>P('battery'+i,{x:b.x,y:b.y-30},42))]);
  c4Scene='home';return out;})()`));
await A.start(5); skip();
await test('hitboxes · chapter 5 (home, stairwell, basement, deep basement)', async () => reach(`(()=>{const out={};const P=(n,o,r)=>({name:n,x:o.x,y:o.y,r});
  const T=(sc,start,pts)=>{c5Scene=sc;const s=c5Size();out[sc]=audit.check((x,y)=>{c5Scene=sc;return c5Blocked(x,y)},s.w,s.h,start,pts,6);};
  T('home',{x:190,y:440},[P('window',c2Window,190),P('bed',c2Bed,130),P('door',c2ApartmentDoor,130)]);
  T('stairwell',{x:170,y:320},[P('shelf',{x:300,y:300},110),P('basementDoor',c2BasementDoor,120)]);
  T('basement',{x:155,y:360},[P('switch',C2Q_SWITCH,90),P('metalDoor',c2MetalDoor,85),P('skeleton',c2Skeleton,120)]);
  T('deep',{x:90,y:420},[P('hide',C5_HIDE,90),P('table',{x:C5_TABLE.x+C5_TABLE.w/2,y:C5_TABLE.y+C5_TABLE.h/2},140)]);
  c5Scene='yard';return out;})()`));
await test('hitboxes · bad ending (spawn points free, defense reaches door and windows)', async () => reach(`(()=>{const out={};
  const spawns=[['street',1480,770,(x,y)=>collision(x,y,'nikita')],['city',1000,960,(x,y)=>{c2Scene='neighborhood';return c2Collides(x,y);}],['stairwell',170,320,(x,y)=>{c5Scene='stairwell';return c5Blocked(x,y);}],
   ['basement',155,360,(x,y)=>{c5Scene='basement';return c5Blocked(x,y);}],['deep',90,420,(x,y)=>{c5Scene='deep';return c5Blocked(x,y);}],['defense',410,440,(x,y)=>c3InteriorBlocked(x,y+30)],['final',700,770,(x,y)=>collision(x,y,'sergey')]];
  for(const [n,x,y,f] of spawns)out['spawn '+n]=f(x,y)?'START BLOCKED':'ok';
  out.defense=audit.check((x,y)=>c3InteriorBlocked(x,y+30),960,600,{x:410,y:440},c5bOpenings().map(o=>({name:o.id,x:o.ix,y:o.iy,r:70})),5);
  out.bench=audit.check((x,y)=>collision(x,y,'sergey'),WORLD.w,WORLD.h,{x:700,y:770},[{name:'bench',x:C6_BENCH.x,y:C6_BENCH.y,r:140}],8);
  c5Scene='yard';return out;})()`));

// ---------- endings ----------
await test('bad ending: battle → talk → closed door → ending card', async () => {
  await A.start('5b'); skip();
  G('c3FadePhase=0;c5bStartBattle();c5b.bat.phase=2;c5b.bat.talk=true;'); A.e(2); skip(); A.tick(110);
  if (G('c5b.scene') !== 'end') return 'scene is ' + G('c5b.scene');
  A.tick(30 * 17); return (G('c5Ended') && G('endingsDone().bad')) || 'no ending card';
});
await test('bad ending: defense can be held, then Joni knocks Nikita out', async () => {
  await A.start('5b'); skip();
  return G(`(()=>{c3FadePhase=0;c5bGoDinner();c3FadePhase=0;c5b.rusyaTaken=true;c5bStartDefense();const D=c5b.def,p=actors.sergey;
   for(let f=0;f<30*70&&c5b.scene==='defense';f++){const N=D.nik,o=N.state==='attack'?N.target:D.open.slice().sort((a,b)=>a.planks-b.planks)[0];
    const dx=o.ix-p.x,dy=o.iy-p.y,d=Math.hypot(dx,dy);if(d>20){const s=Math.min(d,175/30);p.x+=dx/d*s;p.y+=dy/d*s;}
    for(const q in keys)delete keys[q];if(N.state==='attack'&&N.target===o&&d<90&&D.shoveCd<=0)keys[' ']=true;if(d<70)c5bDefenseHammer();if(D.breach)return 'Nikita broke in although the bot defended';update(1/30);}
   for(const q in keys)delete keys[q];return c5b.scene==='ko'||'scene is '+c5b.scene;})()`);
});
await test('good ending: the mask crumbles, the father talks, ending card', async () => {
  await A.start(5); skip();
  G(`c3FadePhase=0;c5Scene='deep';const p=actors.sergey;p.x=1360;p.y=470;c5Light={battery:100,spares:2};c5Fig={x:1380,y:470,dir:'left',visible:true,moving:false,walkPhase:0,phase:0,t:0,unmasked:true,kneel:true};c5Fig.crumble=0;`);
  A.tick(70); if (!G('c5Fig.father')) return 'the father was not revealed';
  skip(); A.tick(120); return (G('c5Ended') && G('endingsDone().good')) || 'no ending card';
});
await test('final chapter is offered after both endings and can be finished', async () => {
  if (frame.contentDocument.getElementById('continue-final').style.display === 'none') return 'no final chapter button on the ending card';
  await A.start(6); G('actors.sergey.x=C6_BENCH.x+60;actors.sergey.y=C6_BENCH.y+40'); A.e(3); skip(); A.tick(5); skip(); A.tick(120);
  return frame.contentDocument.querySelector('#ending-card h2').textContent === 'Конец?' || 'final card not shown';
});
await test('personal chapter code has the XXXX-XXXX form', async () => /^[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(G('personalCode()')) || G('personalCode()'));

// ---------- restore the player's saves ----------
for (const k of KEEP) { if (saved[k] === null) localStorage.removeItem(k); else localStorage.setItem(k, saved[k]); }
const failed = results.filter(r => !r.ok).length;
document.getElementById('status').textContent = failed ? `— ${failed} из ${results.length} не прошли` : `— все ${results.length} прошли`;
document.getElementById('status').className = failed ? 'bad' : 'ok';
document.getElementById('report').textContent = 'TEST-REPORT ' + JSON.stringify({ passed: results.length - failed, failed, results });
document.title = failed ? 'TESTS FAILED' : 'TESTS PASSED';
})();
