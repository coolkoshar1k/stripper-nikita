// Browser tests: the real game runs in the iframe, the tests drive it through the ?dev hook.
// Groups: page load, textures, dialogues, every chapter starts and moves, hitboxes / reachability
// in every scene, the two endings and the final chapter, Part 2 and saves, the personal chapter code.
// Progress is saved by the game in localStorage; the tests save it first and put it back at the end.
'use strict';
(async () => {
const frame = document.getElementById('game'), list = document.getElementById('results');
const sleep = ms => new Promise(r => setTimeout(r, ms));
// Without a video card headless Chrome falls behind with the canvas, a frame then takes a second and every timer waits for it.
// A test that waits by the clock holds the frames of the game (A.tick still works); test() lets them go on afterwards.
let held = null, realFrame = null;
const calm = () => { G('state="title";chapter2Active=chapter3Active=chapter4Active=chapter5Active=part2Active=false'); if (realFrame) return; realFrame = w.requestAnimationFrame; w.requestAnimationFrame = f => { held = f; return 0; }; };
const wake = () => { if (!realFrame) return; w.requestAnimationFrame = realFrame; realFrame = null; const f = held; held = null; if (f) w.requestAnimationFrame(f); };
const results = [];
function report(name, ok, detail = '', note = false) {
  results.push({ name, ok, detail });
  const li = document.createElement('li'); li.className = ok ? (note ? 'note' : 'ok') : 'bad';
  li.textContent = (ok ? '✓ ' : '✗ ') + name + (detail ? ' — ' + detail : ''); list.appendChild(li);
}
const KEEP = ['pgsn-endings-v1', 'pgsn-story-v1', 'pgsn-player-id', 'pgsn-save-v1', 'pgsn-part1-done', 'pgsn-last-part', 'pgsn-p2-save-auto', 'pgsn-p2-save-1', 'pgsn-p2-save-2', 'pgsn-p2-save-3', 'pgsn-acc-v1', 'pgsn-p2-endings', 'pgsn-p2-trust', 'p2-miami-music'];
const saved = Object.fromEntries(KEEP.map(k => [k, localStorage.getItem(k)]));

localStorage.removeItem('pgsn-acc-v1'); // the tests play under their own name, see test()
frame.src = '../index.html?dev';
await new Promise(r => frame.onload = r);
const w = frame.contentWindow, errors = [];
w.addEventListener('error', e => errors.push(e.message));
for (let i = 0; i < 40 && !w.__dev; i++) await sleep(100);
w.eval(await (await fetch('../tools/audit.js')).text());
const G = code => w.__dev.c3(code);                     // run code inside the game's scope
const A = w.audit;
const skip = () => G('(()=>{let i=0;while(dialogueOpen&&i++<99)nextDialogue();})()');
const ONLY = (new URLSearchParams(location.search).get('only') || '').toLowerCase().split(',').map(s => s.trim()).filter(Boolean);
const SHARD = (new URLSearchParams(location.search).get('shard') || '').split('/').map(Number).length === 2 ? new URLSearchParams(location.search).get('shard').split('/').map(Number) : null; let counter = 0;
// The sounds of the game can hold all six connections to localhost, then a report would never leave: 127.0.0.1 is another host with its own six.
const tell = (url, body) => fetch('http://' + (location.hostname === 'localhost' ? '127.0.0.1' : location.hostname) + ':' + location.port + url, { method: 'POST', mode: 'no-cors', body }).catch(() => {});
async function test(name, fn) {
  // the two loading tests always run: they warm the page up, without them the sound test fails when started alone
  if (!/^(page loads|all textures)/.test(name) && ONLY.length && !ONLY.some(o => name.toLowerCase().includes(o))) return;
  // endings unlock the final chapter, which unlocks Part 2: this chain stays in one browser
  if (SHARD && (/^(bad|good) ending|final chapter/.test(name) ? 0 : counter++ % SHARD[1]) !== SHARD[0]) return;
  const before = errors.length; tell('/__at' + location.search + (location.search ? '&' : '?') + 'name=' + encodeURIComponent(name), ''); // so that the runner can name a test that hangs
  G('ONLINE_DB="";if(!accMe())acc={current:"tester",list:{tester:{name:"tester",code:"TEST-2345",first:1,last:1,best:{},ends:""}},run:{}}'); // never the real leaderboard
  try { const r = await fn(); const errs = errors.slice(before);
    if (errs.length) report(name, false, 'JS error: ' + errs[0]);
    else if (r === true || r === undefined) report(name, true);
    else if (typeof r === 'string' && r.startsWith('note:')) report(name, true, r.slice(5), true);
    else report(name, false, String(r));
  } catch (e) { report(name, false, 'crash: ' + e.message); } finally { wake(); }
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
await test('part 2: menu after the final chapter, bench, switch to Nikita, bus home', async () => {
  const d = frame.contentDocument;
  if (!ONLY.length && d.getElementById('continue-part2').style.display === 'none') return 'no «Пройти 2 часть» button on the final card';
  G('p2UnlockFromFinal()'); d.getElementById('continue-part2').click();
  if (d.getElementById('part2-title').style.display !== 'flex') return 'part 2 menu not shown';
  G("['auto','1','2','3'].forEach(s=>localStorage.removeItem(P2_SAVE_PREFIX+s))");
  d.getElementById('p2-new').click(); A.tick(90); skip(); A.tick(5); skip(); A.tick(5); skip(); A.tick(5); skip();
  if (G('p21.step') !== 'switch') return 'bench scene did not reach the switch, step=' + G('p21.step');
  G("p2ShowSwitch(true);p2PickCharacter('nikita')"); A.tick(90);
  if (G('p2.character') !== 'nikita' || !G('actors.nikita.visible')) return 'switch to Nikita failed';
  G('actors.nikita.x=busStop.x+40;actors.nikita.y=busStop.y'); A.e(); A.tick(100);
  if (G('p21.scene') !== 'yard') return 'bus did not bring Nikita home';
  return G("p2ReadSlot('auto').data.stage") === 'yard' || 'no checkpoint at the yard';
});
await test('hitboxes · part 2 yard and house', async () => reach(`(()=>{const P=(n,o,r)=>({name:n,x:o.x,y:o.y,r});const out={};
  if(!p21)p2Begin({version:2,chapter:'ch1',route:'good',data:{stage:'yard'}});p21.stage='morning';
  const X=P21_YARD.x0,Y=P21_YARD.y0,sh=p=>({...p,x:p.x-X,y:p.y-Y});out.yard=audit.check((x,y)=>p21YardBlocked(x+X,y+Y),P21_YARD.x1-X,P21_YARD.y1-Y,sh(P21_SPAWN),[P('door',P21_DOOR_FRONT,70),P('back',P21_DOOR_BACK,60),P('garage',P21_SPOTS.garage,60),P('behind',P21_SPOTS.back,60),P('green',P21_SPOTS.green,60),P('can',{x:1220,y:1260},60),
   ...p21.weeds.map((w,i)=>P('weed'+i,{x:w.x,y:w.y-10},62)),...p21.plants.map((p,i)=>P('plant'+i,{x:p.x,y:p.y+5},62))].map(sh),12);
  out.house=audit.check(p21HouseBlocked,P21_HMAP.w,P21_HMAP.h,{x:710,y:740},[P('chair',P21_IN.chair,66),P('sink',P21_IN.sink,66),P('bed',P21_IN.bed,70),P('backdoor',P21_IN.backDoor,66),P('front',P21_IN.frontDoor,66),...Object.entries(P21_HOUSE_SPOTS).map(([k,v])=>P(k,v,58))]);
  p21.stage='yard';return out;})()`));
await test('part 2 night: chair, hiding, the search finds Nikita if he stays', async () => {
  G("p2Begin({version:2,chapter:'ch1',route:'good',data:{stage:'night'}})"); A.tick(110); skip(); A.tick(2);
  if (G('p21.step') !== 'barricade') return 'no barricade step';
  G('actors.nikita.x=P21_IN.chair.x;actors.nikita.y=P21_IN.chair.y+30'); A.e();
  G('actors.nikita.x=P21_IN.frontDoor.x+20;actors.nikita.y=P21_IN.frontDoor.y-10'); A.e(); skip();
  if (G('p21.chair') !== 'door') return 'chair not under the door handle';
  G('actors.nikita.x=P21_HOUSE_SPOTS.wardrobe.x;actors.nikita.y=P21_HOUSE_SPOTS.wardrobe.y+10'); A.e();
  if (G('p21.hidden') !== 'wardrobe') return 'could not hide in the wardrobe';
  G('p21.doorTimer=0'); A.tick(3); skip();
  if (G('p21.step') !== 'search') return 'no break-in';
  A.tick(1800); if (!G('p2GameOverShown')) return 'staying in the wardrobe was not caught';
  const ok = frame.contentDocument.getElementById('p2-gameover').style.display === 'flex';
  frame.contentDocument.getElementById('p2-retry').click(); A.tick(60);
  return (ok && G('p21.stage') === 'night' && !G('p2GameOverShown')) || 'game over screen or retry failed';
});
await test('part 2 outside: three unseen moves end the night, morning chores, call', async () => {
  skip(); G("p2Begin({version:2,chapter:'ch1',route:'good',data:{stage:'outside'}})"); A.tick(280);
  if (!G('p21.sfs.some(s=>s.visible)')) return 'stepfathers did not come out';
  G("p21.relocs=3;p21.step='giveup';for(const s of p21.sfs){s.mode='leave';s.path=[];}"); A.tick(150);
  if (G('p21.stage') !== 'morning') return 'no morning after the night';
  A.tick(200); skip(); A.tick(2);
  if (G('p21.step') !== 'chores') return 'no chores, step=' + G('p21.step');
  G('p21.weeds.forEach(w=>w.done=true);p21.plants.forEach(p=>p.done=true);p21.dishes=1;p21CheckChores()'); skip(); A.tick(100); skip(); A.tick(3);
  A.tick(120);
  const ch2 = G('p2.chapter') === 'ch2' && G('p22.stage') === 'call';
  G('p2OpenMenu()'); frame.contentDocument.getElementById('p2-back').click();
  return ch2 || 'chapter 2 did not start after the call';
});
await test('part 2 chapter 2: meeting, festival, rhythm, space, father, switch to Sergey', async () => {
  skip(); G("p2Begin({version:2,chapter:'ch2',route:'good',data:{stage:'call'}})"); A.tick(200); skip(); A.tick(2);
  G("actors.nikita.x=P21_IN.frontDoor.x;actors.nikita.y=P21_IN.frontDoor.y-10;p22Interact()"); A.tick(90);
  if (G("p22.scene+'/'+p22.step") !== 'yard/meet') return 'not outside: ' + G("p22.scene+'/'+p22.step");
  if (G('p21YardBlocked(P22_MEET.x,P22_MEET.y)')) return 'meeting spot is blocked';
  G("actors.nikita.x=P22_MEET.x-60;actors.nikita.y=P22_MEET.y"); A.tick(3); skip(); A.tick(140); skip(); A.tick(2);
  if (G('p22.step') !== 'home') return 'no Rusya call, step=' + G('p22.step');
  G("p22Enter('fest');p2.fade=null"); A.tick(2);
  for (const k of ['diana', 'cafeDoor', 'tentDoor', 'steps']) { if (G('p22FestBlocked(' + (k === 'diana' ? 'p22.npc.diana.x-60,p22.npc.diana.y' : 'P22_F.' + k + '.x,P22_F.' + k + '.y') + ')')) return k + ' spot is blocked'; }
  G("actors.nikita.x=p22.npc.diana.x-60;actors.nikita.y=p22.npc.diana.y;p22Interact()"); skip(); A.tick(2);
  G('actors.nikita.x=P22_F.cafeDoor.x;actors.nikita.y=P22_F.cafeDoor.y;p22Interact()'); A.tick(90);
  if (G('p22.scene') !== 'cafe') return 'no cafe inside';
  if (G('p22CafeBlocked(P22_CAFE.seat.x,P22_CAFE.seat.y)') || G('p22CafeBlocked(P22_CAFE.door.x,P22_CAFE.door.y-30)')) return 'cafe seat or door blocked';
  G('actors.nikita.x=P22_CAFE.seat.x;actors.nikita.y=P22_CAFE.seat.y;p22Interact()'); skip(); A.tick(100); skip(); A.tick(2);
  if (G('p22.step') !== 'costume') return 'cafe did not finish, step=' + G('p22.step');
  G('actors.nikita.x=P22_CAFE.door.x;actors.nikita.y=P22_CAFE.door.y-30;p22Interact()'); A.tick(80);
  if (G('p22.scene') !== 'fest') return 'did not leave the cafe';
  G("const s=P22_STALLS[1];actors.nikita.x=s.x;actors.nikita.y=s.y+40;p22Interact()"); skip(); A.tick(2);
  if (!G('p22.side.tirGame')) return 'shooting gallery did not start';
  G('p22.side.tirGame.ducks.forEach(d=>d.hit=true);p22.side.tirGame=null');
  G("p22Enter('rhythm');p2.fade=null"); A.tick(5);
  G("p22RhythmKey('arrowleft')"); if (G('p22.rhythm.notes.length') < 60) return 'too few notes';
  G('p22GodNext()'); A.tick(80); skip(); A.tick(3); skip(); A.tick(150);
  if (G('p22.stage') !== 'evening') return 'no evening after the win, stage=' + G('p22.stage');
  skip(); G("p22Enter('space');p2.fade=null"); A.tick(100); skip();
  if (!G('p22OnGlass(actors.nikita.x,actors.nikita.y+P21_FEET)')) return 'not on glass in space';
  G('actors.nikita.x-=250;actors.nikita.y-=250'); A.tick(5); if (!G('actors.nikita.float')) return 'does not float off the glass';
  G('actors.nikita.x=P22_BANYA.x;actors.nikita.y=P22_BANYA.y-35'); A.tick(420); if (!G('p22.quests.banya.done')) return 'banya not counted';
  if (G('p22QuestList().length') < 9) return 'too few space quests';
  G('p22Memory(\'night\');p22.glitch.t=.8;render();p22.glitch=null');
  G('p22GodNext()'); skip(); if (!G('p22.quests.father')) return 'no father after the quests';
  G("actors.nikita.x=P22_S.throne.x;actors.nikita.y=P22_S.throne.y+40;p22Interact()"); skip(); A.tick(160); skip(); A.tick(160);
  A.tick(120);
  const ch3 = G('p2.chapter') === 'ch3';
  G('p2OpenMenu()'); frame.contentDocument.getElementById('p2-back').click();
  return ch3 || 'chapter 3 did not start after chapter 2';
});
await test('part 2: every speaker of chapters 2 and 3 has a portrait, costumes change it', async () => {
  const file = n => G(`(i=>i&&i.naturalWidth?i.src.split('/').pop():'none')(getImagePortrait('${n}'))`), bad = [], want = l => { for (const [n, f] of Object.entries(l)) if (file(n) !== f + '_portrait.png') bad.push(n + ': ' + file(n)); };
  A.p2('ch3'); await sleep(200); want({ 'Хозяйка отеля': 'local_granny', 'Официант': 'local_waiter', 'Рыбак': 'local_fisher', 'Продавец': 'local_seller', 'Никита': 'nikita_summer', 'Сергей': 'sergey_summer', 'Джони': 'joni_summer', 'Отчим (худой)': 'stepfather2', 'Отчим (толстый)': 'stepfather1' });
  A.p2('ch2', 'fest'); want({ 'Никита': 'nikita', 'Диана': 'diana' }); G('p22.costumes=true'); want({ 'Никита': 'nikita_banana', 'Сергей': 'sergey_glasswool', 'Абдугудбай': 'abdu_gangster', 'Джони': 'joni_gigachad', 'Диана': 'diana_burger', 'Руся': 'rusya' });
  for (const id of ['nikita_banana', 'sergey_glasswool', 'abdu_gangster', 'joni_gigachad']) for (const v of ['front', 'back', 'left', 'right']) if (!G(`p2ImgOk(P2_IMG['${id}_${v}'])`)) bad.push('no ' + id + '_' + v);
  G('p22.costumes=false;p2OpenMenu()'); frame.contentDocument.getElementById('p2-back').click(); return bad.join('; ') || true;
});
await test('part 2 chapter 3: Miami map reachable, story to the stare, side quests', async () => {
  skip(); G("p2Begin({version:2,chapter:'ch3',route:'good',data:{stage:'port'}})"); G('p2.fade=null'); A.tick(60); skip();
  const pts = G(`JSON.stringify(Object.entries(P23_SPOTS).map(([n,p])=>({name:n,x:p.x,y:p.y-P21_FEET+5,r:70})))`);
  const reach = G(`audit.check(p23Blocked,P23_W,P23_H,{x:p23Lead().x,y:p23Lead().y},${pts})`);
  if (reach !== 'ok') return 'unreachable: ' + reach;
  G('chapterGateOpen=false;p2OpenChapters()'); if (frame.contentDocument.getElementById('chapter-gate').style.display !== 'flex') return 'the chapter list of Part 2 opens without a password'; G('closeChapterGate();chapterGateOpen=true;p2OpenChapters()'); const chap = frame.contentDocument.querySelectorAll('#p2-chapter-list button').length; frame.contentDocument.getElementById('p2-chapters').style.display = 'none';
  if (chap < 3) return 'chapter select shows ' + chap;
  const sea = G("audit.check(p23Blocked,P23_W,P23_H,{x:p23Lead().x,y:p23Lead().y},[[60,2850],[1500,2850],[4550,2850],[1000,2300],[3560,1060],[4120,600]].concat(P23_SHELLS).map((q,i)=>({name:'p'+i,x:q[0],y:q[1]-P21_FEET,r:60})),12)"); if (sea !== 'ok') return 'sea or the east quarter: ' + sea;
  G('godSet(false)'); const y0 = G('p23Lead().y'); G("localStorage.setItem('pgsn-admin','1');godSet(true);godFly=true;keys.w=true"); for (let i = 0; i < 10; i++) G('update(1/30)'); G('keys.w=false;godFly=false;godSet(false)');
  if (G('p23Lead().y') >= y0 - 50) return 'god flight does not move the chapter 3 hero';
  G('const n=p23.h.nikita,a=p23Lead();a.x=n.x-70;a.y=n.y'); A.tick(3); skip();
  if (G('p23.stage') !== 'town') return 'did not meet Nikita';
  const go = p => G('(()=>{const a=p23Lead(),P=P23_SPOTS.' + p + ';a.x=P.x;a.y=P.y-P21_FEET+10;p23Interact();})()');
  for (const s of ['hotel', 'tavern', 'passport']) { go(s); skip(); }
  if (G('p23.step') !== 'view') return 'town steps stuck at ' + G('p23.step');
  go('fisher'); skip(); for (let i = 0; i < 3; i++) G('p23.fish.x=p23.fish.zone;p23Interact()'); skip();
  if (G('p23.side.fish') < 3) return 'fishing broken';
  go('view'); skip(); A.tick(80); skip(); A.tick(60); skip(); A.tick(80); G('p2.fade=null'); A.tick(40); skip(); A.tick(80); skip(); A.tick(5);
  if (G('p23.stage') !== 'inn') return 'no evening in the hotel, stage=' + G('p23.stage');
  const at = p => G('(()=>{const a=p23Lead(),p=' + p + ';a.x=p.x;a.y=p.y-P21_FEET;p23Interact();})()');
  at('P23_SPOTS.hotel'); A.tick(80); if (G('p23.scene') !== 'inn') return 'did not enter the hotel';
  const inside = G("audit.check(p23hBlocked,P23H_W,P23H_H,{x:360,y:930},Object.entries({...P23H_SPOTS,...P23H_NOISE,back:P23H_BACK,key:P23H_KEY,bed:P23H_BED,ward:P23H_WARD,tea:P23H_TEA,desk:P23H_DESK,tvw:P23H_TV}).map(([n,p])=>({name:n,x:p.x,y:p.y-P21_FEET,r:50})))");
  if (inside !== 'ok') return 'hotel: unreachable ' + inside;
  for (const p of ['P23H_DESK', 'P23H_WARD', 'P23H_TEA', 'P23H_TV', 'P23H_BED']) { at(p); skip(); }
  A.tick(130); A.tick(30); skip(); A.tick(5);
  if (G('p23.stage') !== 'sf' || !G('p23.sf.on')) return 'stepfathers did not come';
  const p0 = G('p23.sf.men[1].y'); at('P23H_SPOTS.ward7'); if (!G('p23.sf.hidden')) return 'cannot hide';
  A.tick(150); if (G('p23.sf.men[1].y') === p0) return 'stepfathers stand still';
  G('p23.sf.men=[];p2GameOverShown=false'); G('if(p23.sf.hidden)p23Interact()'); at('P23H_KEY'); at('P23H_BACK'); A.tick(90); A.tick(30); skip();
  if (G('p23.step') !== 'city') return 'no escape to the town, step=' + G('p23.step');
  G('const s=p23.sf.men[0],a=p23Lead();s.x=a.x-150;s.y=a.y;s.look=0;s.path=null;s.next=null;s.wait=3;p23.sf.expo=0'); A.tick(10);
  if (!(G('p23.sf.expo') > .1)) return 'the stepfather does not see Nikita';
  G('p23.sf.men=[];p23.sf.expo=0;const a=p23Lead();a.x=P23_SPOTS.fisher.x+40;a.y=P23_SPOTS.fisher.y-P21_FEET'); A.tick(2); skip(); A.tick(150);
  if (G('p23.stage') !== 'dream') return 'no dream after the escape, stage=' + G('p23.stage');
  G('p2.fade=null'); A.tick(45); skip(); A.tick(3);
  // corridor: a wrong choice resets, the right ones lead to the pools
  const go2 = right => { G('(()=>{const d=p23.d,s=(!!d.odd===' + right + ')?d.entry:-d.entry;p23Lead().x=s>0?P23D_L+2:-2;})()'); A.tick(3); for (let k = 0; k < 2; k++) { A.tick(32); skip(); } };
  go2(true); if (G('p23.d.count') !== 1) return 'corridor: right choice not counted'; go2(false); if (G('p23.d.count') !== 0) return 'corridor: wrong choice not reset';
  for (let i = 0; i < 5 && G('p23.step') === 'corr' && !G('p23.d.lock'); i++) go2(true);
  G("if(p2.fade){const f=p2.fade.cb;p2.fade=null;f&&f();}"); if (G('p23.step') !== 'pools') return 'corridor does not end, step=' + G('p23.step');
  A.tick(45); skip(); A.tick(3);
  const pool = G("audit.check(p23dPoolBlocked,P23D_GC*P23D_T,P23D_GR*P23D_T,{x:p23Lead().x,y:p23Lead().y},[{name:'exit',x:P23D_MAZE.exit.x,y:P23D_MAZE.exit.y-P21_FEET,r:60}])"); if (pool !== 'ok') return 'pools: ' + pool;
  G("p23Enter('dream','mirrors')"); A.tick(45); skip(); A.tick(3); for (let i = 0; i < 3; i++) { G('p23Lead().x=P23D_MX[p23.d.oddMirror];p23Lead().y=325;p23Interact()'); A.tick(3); }
  if (!G('p23.d.lock')) return 'mirrors do not open';
  G("p2.fade=null;p23Enter('dream','chase')"); A.tick(45); skip(); A.tick(20); if (!(G('p23.d.nx') > -330)) return 'Nagrada does not walk';
  G('p23Lead().x=P23D_CL-100'); A.tick(140); A.tick(45); skip(); A.tick(75); skip(); A.tick(5);
  if (G('p23.stage') !== 'night' || G('p23.step') !== 'sea') return 'no night, ' + G("p23.stage+'/'+p23.step");
  go('clothes'); skip(); A.tick(170); A.tick(350);
  A.tick(80); const end = G('p2.chapter') === 'ch4';
  G('p2OpenMenu()'); frame.contentDocument.getElementById('p2-back').click();
  return end || 'chapter 4 did not start after the stare';
});
await test('part 2 chapter 4: quarrel, three memories, the debt, who believes, the end', async () => {
  const doc = frame.contentDocument, ask = yes => { const b = doc.getElementById(yes ? 'ui-ask-yes' : 'ui-ask-no'); if (doc.getElementById('ui-ask').style.display === 'flex') b.click(); };
  // plays the dialogue, taking option i at every choice
  const talk = i => G('(()=>{let k=0;while(dialogueOpen&&k++<99){const c=dialogueQueue[dialogueIndex];if(c&&c.choice)pickChoice(' + i + ');else nextDialogue();}})()');
  const run = async (route, opt) => {
    G("p2Begin({version:2,chapter:'ch4',route:'" + route + "',data:null})"); A.tick(100); talk(opt); A.tick(100); talk(opt); A.tick(130);
    if (G('p24.stage') !== 'rusya') return 'no search for Rusya, stage=' + G('p24.stage');
    const reach = G("(()=>{const X=P21_YARD.x0,Y=P21_YARD.y0;return audit.check((x,y)=>p24StreetBlocked(x+X,y+Y),P21_YARD.x1-X,P21_YARD.y1-Y,{x:P24_BENCH.x-X,y:P24_BENCH.y+30-Y},[...Object.entries(P24_WAIT),...Object.entries(P24_STASH),['gate',P24_GATE]].map(([name,p])=>({name,x:p.x-X,y:p.y-Y,r:60})),12)})()");
    if (reach !== 'ok') return 'street: ' + reach;
    for (const k of ['rusya', 'joni', 'flat', 'abdu']) {
      if (k === 'flat') { A.tick(110); talk(opt); A.tick(120); } else { G('const n=p24.npc.' + k + ',a=p24Lead();a.x=n.x-50;a.y=n.y;p24Interact()'); talk(opt); A.tick(110); }
      if (G('p24.scene') !== 'mem') return k + ': the memory did not start';
      const m = G("audit.check(p24mBlocked,W,H,p24.mem.D.start,[...Object.entries(p24.mem.D.spots).map(([name,p])=>({name,x:p.x,y:p.y,r:70})),{name:'exit',...p24.mem.D.exit,r:40}],4)"); if (m !== 'ok') return k + ' memory: ' + m;
      const spots = JSON.parse(G('JSON.stringify(p24.mem.D.spots)')), at = p => { G('p24.s.x=' + p.x + ';p24.s.y=' + p.y + ';p24Interact()'); talk(opt); };
      if (k === 'rusya') { at(spots.glass); ask(true); if (G('p24.mem.found.length') || !G('p24.mem.jerk')) return 'a wrong mark counts'; G('p24.s.x=p24.mem.D.exit.x;p24.s.y=p24.mem.D.exit.y;p24Interact()'); if (G('p24.mem.left')) return 'leaves without clues'; }
      for (const s in spots) { if (k !== 'abdu' && !spots[s].clue) continue; if (k === 'rusya' && opt && G('p24.mem.found.length') === 2) break; at(spots[s]); ask(k !== 'abdu'); A.tick(3); }
      if (k === 'abdu' || k === 'rusya' && opt) { A.tick(30); talk(opt); G('p24.s.x=p24.mem.D.exit.x;p24.s.y=p24.mem.D.exit.y;p24Interact()'); ask(true); }
      else { A.tick(220); if (!G('p24.mem.fin')) return k + ': the memory did not break'; }
      if (k === 'flat') { // behind the glass: look, talk to Nagrada, run back to the golden door
        for (let i = 0; i < 6 && G('p24.scene') !== 'edit'; i++) { talk(opt); A.tick(50); } if (G('p24.scene') !== 'edit') return 'nothing behind the glass'; A.tick(80); talk(opt);
        for (const p of ['P24E_SLEEP', 'P24E_FRAMES']) { G('p24.s.x=' + p + '.x;p24.s.y=' + p + '.y;p24Interact()'); talk(opt); } if (!G('p24.e.seen.sleep&&p24.e.seen.frames')) return 'cannot look at the dreams';
        G('p24.s.x=P24E_NAG+20;p24.s.y=380'); A.tick(4); talk(opt); if (G('p24.e.mode') !== 'run') return 'Nagrada does not notice, mode=' + G('p24.e.mode');
        const x0 = G('p24.s.x'); A.tick(330, 'a'); if (G('p24.e.mode') === 'run' && G('p24.s.x') > x0 - 500) return 'cannot run back'; G('p2.fade=null;p24.e.mode="run";p24.e.wave=2200;p24.s.x=P24E_DOOR.x+30'); A.tick(3);
      }
      for (let i = 0; i < 8 && G('p24.stage') === k; i++) { talk(opt); A.tick(60); }
    }
    if (G('p24.stage') !== 'stash') return 'no debt stage, ' + G('p24.stage'); A.tick(60); talk(opt);
    for (const s of ['garage', 'green']) { G('actors.nikita.x=P24_STASH.' + s + '.x;actors.nikita.y=P24_STASH.' + s + '.y;p24Interact()'); talk(opt); }
    if (G('p24.step') !== 'give') return 'money not found'; G('actors.nikita.x=P24_GATE.x;actors.nikita.y=P24_GATE.y-80;p24Interact()'); talk(opt); A.tick(130);
    if (G('p24.stage') !== 'dream') return 'no dream, ' + G('p24.stage');
    G("p24Enter('gather');p2.fade=null"); for (let i = 0; i < 9 && G('p24.stage') !== 'father'; i++) { A.tick(60); talk(opt); }
    if (G('p24.stage') !== 'father') return 'no father'; const trust = G('JSON.stringify(p24.trust)');
    for (let i = 0; i < 14 && G('p24.stage') !== 'end' && G('p2.chapter') === 'ch4'; i++) { A.tick(60); talk(opt); }
    return G('p2.chapter')==='ch5'||(A.tick(90),G('p2.chapter')==='ch5') ? trust : 'no end card, ' + G("p24.stage+'/'+p24.step");
  };
  const a = await run('good', 0), b = await run('bad', 1);
  G('p2OpenMenu()'); doc.getElementById('p2-back').click();
  return a === '{"joni":true,"rusya":true,"abdu":true}' && b === '{"joni":true,"rusya":false,"abdu":false}' || a + ' | ' + b;
});
await test('part 2 chapter 4: the winter forest (warmth, fires, hiding, Nagrada, the lake, the chase, the house)', async () => {
  G("p2Begin({version:2,chapter:'ch4',route:'good',data:{stage:'dream'}});p2.fade=null"); A.tick(260); skip(); A.tick(40); skip();
  if (G('p24.scene') !== 'forest') return 'no forest after the sky';
  const reach = G("audit.check(p24dBlocked,P24D_W,P24D_H,{x:P24D_START.x,y:P24D_START.y-P21_FEET},[...P24D_FIRES,...P24D_HIDE,...P24D_WOOD.map(w=>({x:w[0],y:w[1]})),{x:P24D_DOOR.x,y:P24D_DOOR.y+8}].map((p,i)=>({name:'p'+i,x:p.x,y:p.y-P21_FEET,r:44})))"); if (reach !== 'ok') return 'forest: ' + reach;
  const put = p => G('(()=>{const p=' + p + ',n=actors.nikita;n.x=p.x;n.y=p.y-P21_FEET+(p.dy||0);})()');
  G('p24.d.g.grace=1e6;p24.d.g.wait=1e6;p24.d.warm=80'); A.tick(30); if (!(G('p24.d.warm') < 80)) return 'the frost does not bite';
  put('P24D_HIDE[0]'); G('p24Interact()'); if (!G('p24.d.hidden')) return 'cannot hide'; G('p24Interact()'); if (G('p24.d.hidden')) return 'cannot leave the hiding place';
  for (let i = 0; i < 3; i++) { G('p24.d.wood=3'); put('({...P24D_FIRES[' + i + '],dy:40})'); G('p24Interact()'); skip(); const w = G('p24.d.warm=50'); A.tick(20); if (!(G('p24.d.warm') > w)) return 'fire ' + i + ' does not warm'; }
  A.tick(80); skip(); if (!G('p24.d.chase')) return 'no chase after the third fire'; G('p24.d.chase=null;p24dGhost(900,1500)');
  G('const g=p24.d.g,n=actors.nikita;n.x=P24D_FIRES[2].x+60;n.y=P24D_FIRES[2].y;p24.d.fires.forEach(f=>f.burn=20);g.x=n.x+90;g.y=n.y;g.look=Math.PI;g.grace=0;g.wait=0;g.alert=0'); A.tick(80);
  if (!G('p24.d.lock') && !G('p24.d.last===2&&p24.d.g.grace>0')) return 'Nagrada does not catch, mode=' + G('p24.d.g.mode'); A.tick(130); if (G('p24.d.lock')) return 'no respawn at the fire';
  G('p24.d.g.grace=1e6;p24.d.fires.forEach(f=>f.burn=0);p24.d.warm=.01'); A.tick(2); if (!G('p24.d.lock')) return 'does not freeze'; A.tick(130);
  // the lake: ice breaks under a standing hero, a strike makes a hole, then the bank again
  G('p24.timers=[];p24.d.lock=false;p24.d.warm=100;p24.d.chase=null;p24.d.lake=p24dLakeNew();p24.d.lake.c.fill(0);actors.nikita.visible=true'); put('({x:1200,y:3050})'); A.tick(4); skip(); if (!G('p24.d.lake.in') || !G('p24.d.lake.g')) return 'nobody under the ice';
  G('p24.d.lake.next=99'); A.tick(75); if (!G('p24.d.lock')) return 'the ice holds a standing hero'; A.tick(150); if (G('p24.d.lock') || !G('actors.nikita.visible')) return 'no respawn after the ice';
  G('p24.timers=[];p24.d.g.grace=1e6;p24.d.warm=100'); put('({x:900,y:2130})'); G('p24dChaseStart()'); skip(); A.tick(20, 'w'); if (!(G('p24.d.chase.lit') > 0)) return 'no lanterns in the chase';
  put('({...P24D_DOOR,dy:8})'); G('p24Interact()'); A.tick(130); skip(); if (G('p24.scene') !== 'izba') return 'the house is shut';
  const home = G("audit.check(p24iBlocked,W,H,{x:actors.nikita.x,y:actors.nikita.y},[{name:'table',x:495,y:300,r:110}],4)"); if (home !== 'ok') return home;
  G('actors.nikita.x=495;actors.nikita.y=330;p24Interact()'); skip(); A.tick(140);
  const ok = G('p24.stage') === 'gather'; G('p2OpenMenu()'); frame.contentDocument.getElementById('p2-back').click(); return ok || 'no gathering after the dream';
});
await test('part 2 chapter 5: the house, the battles, the walk, three endings', async () => {
  const doc = frame.contentDocument, talk = i => G('(()=>{let k=0;while(dialogueOpen&&k++<99){const c=dialogueQueue[dialogueIndex];if(c&&c.choice)pickChoice(' + i + ');else nextDialogue();}})()');
  const open = (st, trust) => G("p2Begin({version:2,chapter:'ch5',route:'good',data:{stage:'" + st + "',phase:0,trust:" + (trust || '{joni:true,rusya:true,abdu:true}') + '}});p2.fade=null');
  const until = (cond, n = 14, i = 0) => { for (let q = 0; q < n && !G(cond); q++) { talk(i); A.tick(40); } return G(cond); };
  open('door'); A.tick(5); const X = "(()=>{const X=P21_YARD.x0,Y=P21_YARD.y0;return audit.check((x,y)=>p21YardBlocked(x+X,y+Y),P21_YARD.x1-X,P21_YARD.y1-Y,{x:actors.nikita.x-X,y:actors.nikita.y-Y},[{name:'door',x:P21_DOOR_FRONT.x-X,y:P21_DOOR_FRONT.y-Y,r:80}],12)})()"; const r = G(X); if (r !== 'ok') return 'to the door: ' + r;
  G('actors.nikita.x=P21_DOOR_FRONT.x;actors.nikita.y=P21_DOOR_FRONT.y+20;p25Interact()'); if (!until("p25.stage==='home'", 20)) return 'did not get home, ' + G("p25.stage+'/'+p25.step");
  if (!until("p25.step==='look'")) return 'no search in the house';
  const h = G("audit.check(p21HouseBlocked,P21_HMAP.w,P21_HMAP.h,{x:actors.nikita.x,y:actors.nikita.y},[...Object.entries(P25_TR).map(([name,p])=>({name,x:p.x,y:p.y,r:78})),{name:'nagrada',...P25_NAG,r:120}])"); if (h !== 'ok') return 'house: ' + h;
  for (const k of ['brush', 'cup', 'bed', 'photo']) { G('actors.nikita.x=P25_TR.' + k + '.x;actors.nikita.y=P25_TR.' + k + '.y;p25Interact()'); talk(0); } if (!until("p25.step==='kitchen'")) return 'Nagrada does not come, seen ' + G('Object.keys(p25.seen).join()');
  G('actors.nikita.x=P25_NAG.x+70;actors.nikita.y=P25_NAG.y+20;p25Interact()'); if (!until("p25.stage==='b1'", 24)) return 'no battle, ' + G('p25.step');
  if (!until('p25b&&p25b.intro')) return 'no opening'; A.tick(380); // up to 2.5 s of waiting for the track
  if (!(G('p25b.intro.t') > 8.5)) return 'the opening stands still'; G('p25iSkip()'); if (!until('p25b.go')) return 'the battle does not start';
  // every attack runs and is drawn; the dash saves, a hit hurts, a shard hits Nagrada
  G('godOn=true;for(const k in P25B_ATK)if(!["menu","quit","finale"].includes(k)){P25B_ATK[k]();render();}'); A.tick(60); G('godOn=false;p25b.boss.hunt=null;p25b.H=[];p25b.queue=[[99,"ring"]];p25b.inv=0;p25b.dash.t=0;p25bView();const w=p25b.hp;p25bHurt(10)'); if (!(G('p25b.hp') < 100)) return 'a hit does not hurt';
  G('p25b.inv=0;p25b.hp=50;p25b.dash.t=.2;p25bHurt(10)'); if (G('p25b.hp') !== 50) return 'the dash does not save'; G('p25b.dash.t=0;p25b.held=1;p25bInteract()'); A.tick(40); if (!(G('p25b.hits') > 0)) return 'the shard does not hit';
  G('p25b.inv=0;p25b.hp=1;p25bHurt(10)'); if (!until('p25b.go&&p25b.deaths===1')) return 'no new try after a death';
  for (let i = 0; i < 3; i++) { G('p25b.talk=false;p25bNext()'); const n = i + 1; if (!until('p25b.go&&p25b.phase===' + n)) return 'no phase ' + n; } G('p25b.queue=[[0,"menu"]]'); A.tick(20); if (!(G('p25b.menu') > 0)) return 'no fake menu'; if (!G("p2ReadSlot('auto')")) return 'the real save is gone';
  G('p25b.menu=0;p25b.queue=[[0,"finale"]]'); if (!until("p25.stage==='forgive'", 20)) return 'battle one does not end'; if (!until("p25.stage==='b2'", 24)) return 'the friends do not come'; if (!until('p25b.go')) return 'battle two does not start'; if (G('p25b.friends.length') !== 4) return 'not all the friends came';
  for (let i = 0; i < 90 && G('p25.stage') === 'b2'; i++) { G('if(p25b.go){p25b.H=[];p25b.held=1;p25bInteract()}'); A.tick(18); talk(0); } if (G('p25.stage') !== 'repent') return 'battle two does not end, hp ' + G('p25b.boss.hp');
  const walk = async i => { until('p25b.go', 14, 1); for (let q = 0; q < 60 && G('p25.stage') === 'repent'; q++) { G('if(p25b){p25b.H=[];p25b.shT=9;if(p25b.go&&!p25b.talk)p25b.prog=p25b.ask+.99}'); A.tick(8, 'w'); talk(i); A.tick(22); } return G('p25.stage'); };
  const credits = async () => { if (!until("p25.scene==='credits'", 40)) return false; A.tick(140); for (let q = 0; q < 2; q++) { G("p25cKey({preventDefault(){},repeat:false},' ')"); A.tick(10); } return until("p25.stage==='end'", 10); };
  const good = await walk(0); if (good !== 'good') return 'all trust leads to ' + good; if (!until("p25.red>0&&p25.father", 30)) return 'no red sky and no father, ' + G('p25.step'); if (!await credits()) return 'no credits after the good ending, ' + G("p25.scene+'/'+p25.step"); if (doc.getElementById('p2-end').style.display !== 'flex') return 'no card of the good ending';
  open('repent', '{joni:true,rusya:false,abdu:true}'); const bad = await walk(0); if (bad !== 'bad') return 'no trust leads to ' + bad; if (!until("p25.step==='again'", 20)) return 'Nagrada does not wipe the memory, ' + G('p25.step'); if (!await credits()) return 'the bad ending does not finish, ' + G('p25.scene');
  open('repent'); A.tick(50); talk(0); if (!until("p25.stage==='weird'")) return 'Diana does not come'; if (!until('P25_EATEN.length>2', 60)) return 'Diana does not eat the panels, ' + G('p25.cut.said'); if (!await credits()) return 'the weird ending does not finish, ' + G('p25.cut.said'); if (G('P25_EATEN.length')) return 'the panels did not come back';
  const ends = G("localStorage.getItem('pgsn-p2-endings')"); G('p2OpenMenu()'); doc.getElementById('p2-back').click(); return /good/.test(ends) && /bad/.test(ends) && /weird/.test(ends) || 'endings are not kept: ' + ends;
});
await test('god mode: flight through walls, skip mission, nobody catches', async () => {
  G("localStorage.setItem('pgsn-admin','1');godSet(true)");
  G("p2Begin({version:2,chapter:'ch1',route:'good',data:{stage:'yard'}})"); A.tick(80);
  G('godFly=true;const b=P21_OSM.houses[5];actors.nikita.x=b.x+b.w/2;actors.nikita.y=b.y+b.h*.7-35;keys.d=true'); for (let i = 0; i < 10; i++) G('update(1/30)'); G('keys.d=false');
  const moved = G('actors.nikita.x') > G('P21_OSM.houses[5].x+P21_OSM.houses[5].w/2+100');
  G('godSkipMission()'); A.tick(3);
  const skipped = G('p21.stage') === 'home';
  G('p21Caught()'); const alive = !G('p2GameOverShown');
  G('godSet(false);p2OpenMenu()');
  return (moved && skipped && alive) || JSON.stringify({ moved, skipped, alive });
});
await test('part 2: Nikita swims in the park pond, the map has no trunks on lanes', async () => {
  G("p2Begin({version:2,chapter:'ch1',route:'good',data:{stage:'morning'}})"); A.tick(80); skip();
  const c = JSON.parse(G("JSON.stringify((()=>{const xs=P21_OSM.pond.map(p=>p[0]),ys=P21_OSM.pond.map(p=>p[1]);return [(Math.min(...xs)+Math.max(...xs))/2,(Math.min(...ys)+Math.max(...ys))/2];})())"));
  G('p21.step=\'chores\';actors.nikita.x=' + c[0] + ';actors.nikita.y=' + (c[1] - 35)); G('keys.d=true;for(let i=0;i<10;i++)update(1/30);keys.d=false');
  if (!G('p21InWater(actors.nikita.x,actors.nikita.y+35)')) return 'Nikita is not in the water';
  const bad = G("P21_OSM.trees.filter(t=>p21OnStreet(t.x,t.y,-8)).length");
  return bad === 0 || bad + ' tree trunks stand on lanes';
});
await test('part 1: Shift runs, Esc pauses and freezes the game', async () => {
  G("launchChapter('3')"); A.tick(30); skip();
  const x0 = G('actors.sergey.x'); G('keys.d=true;for(let i=0;i<15;i++)update(1/30);keys.d=false'); const walk = G('actors.sergey.x') - x0;
  const x1 = G('actors.sergey.x'); G('keys.d=true;keys.shift=true;for(let i=0;i<15;i++)update(1/30);keys.d=false;keys.shift=false'); const run = G('actors.sergey.x') - x1;
  if (!(run > walk * 1.4)) return 'running is not faster: ' + walk + ' vs ' + run;
  G('p1SetPause(true)'); const x2 = G('actors.sergey.x'); G('keys.a=true;for(let i=0;i<10;i++)update(1/30);keys.a=false');
  const frozen = G('actors.sergey.x') === x2; G('p1SetPause(false)');
  return frozen || 'the game moved during pause';
});
await test('part 1 save: chapter checkpoints, continue, load after a survival game over', async () => {
  const d = frame.contentDocument;
  G("localStorage.removeItem(SAVE_KEY);launchChapter('1')");
  if (G('saveRead()&&saveRead().chapter') !== '1') return 'no checkpoint at the start of chapter 1';
  G("hats.forEach(h=>h.got=true);hatsCollected=10;actors.nikita.visible=false;actors.abdu.visible=true;stage='meetAbdu'"); A.tick(2);
  if (G('saveRead().c1&&saveRead().c1.stage') !== 'meetAbdu') return 'no chapter 1 checkpoint after the hats';
  G("stage='walkToForest'"); G('saveContinue(false)'); A.tick(3);
  if (G('stage') !== 'meetAbdu' || !G('actors.abdu.visible')) return 'continue did not restore the chapter 1 checkpoint';
  G('c2EnterChapter2()'); if (G('saveRead().chapter') !== '2') return 'no checkpoint at chapter 2';
  G('c2IntroTimer=0;c2Hunger=0'); A.tick(3);
  if (d.getElementById('survival-gameover').style.display !== 'flex') return 'no game over';
  d.getElementById('survival-load').click(); A.tick(3);
  return (G('chapter2Active&&!c2SurvivalEnded&&c2Hunger>=60')) || 'loading after game over failed';
});
await test('part 2 menu: the background follows the newest save, the game starts after it', async () => {
  G('p2OpenMenu()'); for (const id of Object.keys(G('P2M_DRAW'))) G(`p2m.id='${id}';p2m.st=null;p2m.checked=1e9;p2DrawMenuBg(.02);p2DrawMenuBg(.02)`); const bad = JSON.stringify(G('p2m.bad')); if (bad !== '{}') return bad;
  for (const [c, st, want] of [['ch1', 'bench', 'night'], ['ch2', 'fest', 'fest'], ['ch3', 'town', 'miami'], ['ch3', 'night', 'miamiNight'], ['ch4', 'dream', 'forest'], ['ch5', 'b2', 'void'], ['ch5', 'good', 'sunny']]) if (G(`p2mScene({chapter:'${c}',data:{stage:'${st}'}})`) !== want) return c + ' ' + st + ' shows ' + G(`p2mScene({chapter:'${c}',data:{stage:'${st}'}})`);
  if (G('p2mScene(null)') !== 'night') return 'no save'; for (const c of ['ch2', 'ch3', 'ch4', 'ch5']) { A.p2(c); A.tick(5); if (G('p2' + c.slice(2) + '.menu')) return c + ' starts from the picture of the menu'; } G('p2m.checked=-9;p2OpenMenu()'); frame.contentDocument.getElementById('p2-back').click(); return true;
});
await test('phone: the run button, the arrows of the rhythm game, system lines take the whole window', async () => {
  const d = frame.contentDocument, tap = (k, t) => d.querySelector('#touch-ui [data-key="' + k + '"]').dispatchEvent(new w.PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 5 }));
  A.p2('ch2', 'rhythm'); tap('shift', 'pointerdown'); const run = G('keys.shift'); tap('shift', 'pointerup'); if (run || G('keys.shift')) return 'the rhythm game must take every key';
  for (const [i, k] of ['arrowleft', 'arrowdown', 'arrowup', 'arrowright'].entries()) { G('p22.rhythm.flash=[0,0,0,0]'); tap(k, 'pointerdown'); tap(k, 'pointerup'); if (!(G('p22.rhythm.flash[' + i + ']') > 0)) return k + ' does not play its lane'; }
  A.p2('ch4'); tap('shift', 'pointerdown'); const on = G('keys.shift'); tap('shift', 'pointerup'); if (!on || G('keys.shift')) return 'the run button does not run';
  G("beginDialogueQueue([{speaker:'Система',text:'x'}])"); const wide = d.getElementById('dialogue').classList.contains('no-portrait'); A.skip(); G('p2OpenMenu()'); d.getElementById('p2-back').click(); return wide || 'the system line is squeezed';
});
await test('accounts: a name before the first chapter, fair time, jumps are not counted, the table', async () => {
  const d = frame.contentDocument, $ = id => d.getElementById(id), keep = G('JSON.stringify(acc)');
  try {
    calm(); G('godSet(false);saveClear();markPart1Done();acc={current:"",list:{},run:{}};state="title"'); $('start').click(); if ($('acc-window').style.display !== 'flex') return 'no name window before chapter 1';
    for (const id of ['continue-save', 'open-part2', 'other-ending', 'final-chapter', 'open-chapter-gate', 'p2-new', 'p2-continue', 'p2-load-menu', 'p2-chapters-btn', 'start']) { $('acc-close').click(); $(id).click(); if ($('acc-window').style.display !== 'flex' || G('state') !== 'title') return id + ' lets in without a name'; }
    $('acc-name').value = 'a'; $('acc-ok').click(); await sleep(30); if (!$('acc-error').textContent) return 'a bad name is accepted'; $('acc-name').value = 'Тест_1'; $('acc-ok').click(); await sleep(60);
    if (G('state') !== 'intro') return 'the game does not start after the name, state ' + G('state'); if (!/^[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(G('accMe().code'))) return 'no code';
    G('state="playing";acc.run["1"]={t:100,bad:false};c2EnterChapter2()'); if (Math.abs(G('accMe().best["1"]') - 100) > 4) return 'chapter 1 is not counted: ' + G('JSON.stringify(accMe().best)');
    G('acc.run["2"].t=200;c3Start()'); if (!G('accMe().best["2"]>=200')) return 'chapter 2 is not counted'; G('launchChapter("4");acc.run["4"].t=5;accCur="4";c5Start("good");accDone("5")'); if (G('accMe().best["4"]>0||accMe().best["5"]>0')) return 'a chapter from the list is counted';
    G("p2Begin(null);acc.run.p1.t=50;accDone('p1');p2Begin({version:2,chapter:'ch2',route:'good',data:null})"); if (!(G('accMe().best.p1') >= 50)) return 'Part 2 is not counted'; if (G('acc.run.p2.bad') !== false) return 'the next chapter is not fair';
    G("accJumping=true;p2Begin({version:2,chapter:'ch4',route:'good',data:null});accJumping=false;accDone('p4')"); if (G('"p4" in accMe().best')) return 'a jump in Part 2 is counted'; G('p2OpenMenu()');
    G('ACC_CH.forEach((c,i)=>accMe().best[c]=60+i);accTab="all"'); await G('accOpenBoard()'); if (!/Тест_1/.test($('acc-table').textContent) || !/11:55/.test($('acc-table').textContent)) return 'wrong table: ' + $('acc-table').textContent;
    G('accTab="who";accDraw()'); if (!/11 \/ 11/.test($('acc-table').textContent)) return 'no players list'; const bad = G('JSON.stringify([accClean({n:"<img src=x>",b:{}}),accClean({n:"Аня",b:{1:"x",2:5,zz:1},e:"gzz"})])'); if (!/^\[null,\{"name":"Аня","best":\{"2":5\},"ends":"g"/.test(bad)) return 'data from the net is not checked: ' + bad;
    return true;
  } finally { $('acc-board').style.display = $('acc-window').style.display = 'none'; G('acc=JSON.parse(' + JSON.stringify(keep) + ');accSave()'); G('p2OpenMenu()'); $('p2-back').click(); }
});
await test('the common table: a name belongs to its code, an owner can come from another device', async () => {
  calm(); // a small stand-in for the database with the same rules as in docs/ONLINE_LEADERBOARD.md
  const db = { players: {}, secrets: {} }, reply = (status, body) => ({ ok: status < 300, status, json: async () => body === undefined ? null : JSON.parse(JSON.stringify(body)) }), real = w.fetch, d = frame.contentDocument, $ = id => d.getElementById(id), keep = G('JSON.stringify(acc)');
  w.fetch = async (url, o = {}) => {
    if (!String(url).startsWith('https://db.test')) return real.call(w, url, o); const p = decodeURIComponent(new URL(url).pathname).replace(/^\/|\.json$/g, '');
    if (!o.method) { const [a, b] = p.split('/'); return a === 'players' ? reply(200, b ? db.players[b] : db.players) : reply(401); }
    const now = Date.now(), set = JSON.parse(o.body, (k, v) => v && v['.sv'] ? now : v), names = [...new Set(Object.keys(set).map(k => k.split('/')[1]))];
    for (const n of names) { const s = set['secrets/' + n], q = set['players/' + n]; if (!s || s.k.length !== 9 || s.n !== now || db.secrets[n] && db.secrets[n].k !== s.k) return reply(401); if (q && (q.n.toLowerCase() !== n || q.l !== now)) return reply(401); }
    for (const k in set) { const [a, b] = k.split('/'); db[a][b] = set[k]; } return reply(200, {});
  };
  const enter = async (name, code) => { G('accAsk(null)'); $('acc-name').value = name; $('acc-code').value = code || ''; $('acc-ok').click(); for (let i = 0; i < 20 && ($('acc-window').style.display !== 'none' && (!$('acc-error').textContent || /Проверяю/.test($('acc-error').textContent))); i++) await sleep(10); await sleep(30); return $('acc-window').style.display === 'none' ? 'ok' : $('acc-error').textContent; };
  try {
    G('ONLINE_DB="https://db.test/";acc={current:"",list:{},run:{}}'); let r = await enter('Лёха'); if (r !== 'ok' || !db.players['лёха']) return 'a new name is not sent: ' + r; const code = G('accMe().code');
    if (JSON.stringify(db.players).includes(code)) return 'the code is visible to everybody'; G('acc.run.p1={t:77,bad:false};accDone("p1")'); await sleep(60); if (!(db.players['лёха'].b.p1 >= 77)) return 'the time is not sent';
    G('localStorage.setItem(PLAYER_ID_KEY,"another-device");acc={current:"",list:{},run:{}}'); r = await enter('лёха'); if (!/уже есть/.test(r)) return 'the name is given away: ' + r;
    r = await enter('лёха', 'AAAA-BBBB'); if (!/не подходит/.test(r)) return 'a wrong code works: ' + r; r = await enter('лёха', code); if (r !== 'ok' || !(G('accMe().best.p1') >= 77)) return 'the owner cannot come back: ' + r;
    r = await enter('Руся'); if (r !== 'ok') return 'a second player: ' + r; G('accTab="who"'); await G('accOpenBoard()'); return /Лёха/.test($('acc-table').textContent) && /Руся/.test($('acc-table').textContent) || 'the table: ' + $('acc-table').textContent;
  } finally { w.fetch = real; $('acc-board').style.display = $('acc-window').style.display = 'none'; G('ONLINE_DB="";acc=JSON.parse(' + JSON.stringify(keep) + ');accSave();accChip()'); }
});
await test('pause stops the music and the effects and lets them go on', async () => {
  calm(); G("unlockSound();p2Begin({version:2,chapter:'ch2',route:'good',data:null});p2.fade=null"); const till = Date.now() + 12000; for (let i = 0; i < 30 && Date.now() < till && !G('musicPlayer&&!musicPlayer.paused'); i++) { A.tick(2); await sleep(100); } if (!G('musicPlayer&&!musicPlayer.paused')) return 'note:no music in this browser';
  G('p2TogglePause(true)'); const quiet = G('musicPlayer.paused&&[...P2_LIVE].every(a=>a.paused||a.ended)'); G('p2TogglePause(false)'); await sleep(60); const back = G('!musicPlayer.paused'); G('p2OpenMenu()'); frame.contentDocument.getElementById('p2-back').click();
  return quiet && back || 'quiet ' + quiet + ', back ' + back;
});
await test('personal chapter code has the XXXX-XXXX form', async () => /^[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(G('personalCode()')) || G('personalCode()'));

// ---------- restore the player's saves ----------
for (const k of KEEP) { if (saved[k] === null) localStorage.removeItem(k); else localStorage.setItem(k, saved[k]); }
const failed = results.filter(r => !r.ok).length;
document.getElementById('status').textContent = failed ? `— ${failed} из ${results.length} не прошли` : `— все ${results.length} прошли`;
document.getElementById('status').className = failed ? 'bad' : 'ok';
document.getElementById('report').textContent = 'TEST-REPORT ' + JSON.stringify({ passed: results.length - failed, failed, results });
tell('/__report' + location.search, JSON.stringify({ passed: results.length - failed, failed, results }));
document.title = failed ? 'TESTS FAILED' : 'TESTS PASSED';
})();
