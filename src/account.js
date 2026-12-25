// Player accounts, play time and the leaderboard (prefix acc). Loaded last, after boot.js.
// Account: a name (no password) plus the personal code of this device: with the code the same name can be used on another device.
// Time: only play is counted (no menus, pauses, end cards, hidden tab), for every chapter separately. A chapter counts when the player came to it by
// playing: chapters started from «ГЛАВЫ» and chapters played with god mode do not. The table shows the best time of every chapter, added up.
// The table is common for everybody when ONLINE_DB is set (src/online-config.js, docs/ONLINE_LEADERBOARD.md); without it only this device is shown.
'use strict';
const ACC_KEY='pgsn-acc-v1',ACC_CH=['1','2','3','4','5','6','p1','p2','p3','p4','p5'],ACC_NAME=/^[\p{L}\d_-]{3,16}$/u,ACC_CODE=/^[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/;
// {current:'key', list:{key:{name,code,first,last,best:{chapter:seconds},ends:'gbw'}}, run:{chapter:{t,bad}}}
let acc=(()=>{try{const a=JSON.parse(localStorage.getItem(ACC_KEY)||'null');if(a&&a.list)return {current:a.current||'',list:a.list,run:a.run||{}};}catch(e){}return {current:'',list:{},run:{}};})();
let accCur=null,accLast=performance.now(),accSaveT=0,accNatural=false,accLaunching=false,accTab='all',accRows=null,accOnlineState='';
function accSave(){try{localStorage.setItem(ACC_KEY,JSON.stringify(acc));}catch(e){}}
const accKey=n=>n.trim().toLowerCase(),accMe=()=>acc.list[acc.current]||null;
function accTime(s){if(!(s>0))return '—';s=Math.round(s);const h=Math.floor(s/3600),m=Math.floor(s/60)%60,p=v=>String(v).padStart(2,'0');return h?h+':'+p(m)+':'+p(s%60):m+':'+p(s%60);}

// ---------- the personal code follows the account ----------
{const own=personalCode;window.personalCode=function(){const m=accMe();return m&&m.code||own();};}

// ---------- time ----------
function accChapter(){
 if(state!=='playing')return null;if(part2Active)return p2&&P2_CHAPTERS[p2.chapter]?'p'+p2.chapter.slice(2):null;if(p2MenuOpen)return null;
 return chapter5Active?(c5Route==='final'?'6':'5'):chapter4Active?'4':chapter3Active?'3':chapter2Active?'2':'1';
}
function accStopped(){return document.hidden||p1Paused||p2Paused||p2GameOverShown||editorOpen||['ending-card','chapter2-ending','survival-gameover','p2-end','chapter-gate','ui-ask'].some(id=>{const e=$(id);return e&&e.style.display&&e.style.display!=='none';});}
function accTick(){
 const now=performance.now(),d=(now-accLast)/1000;accLast=now;const ch=accChapter();accCur=ch;if(!ch||!accMe())return;
 const r=acc.run[ch]||(acc.run[ch]={t:0,bad:'old'});if(godOn)r.bad='jump';if(!accStopped()&&d<3)r.t+=d;
 if((accSaveT+=d)>5){accSaveT=0;accSave();}
}
setInterval(accTick,250);
// a chapter begins: bad false - fair, 'old' - begun before the account (counted without time), 'jump' - started from «ГЛАВЫ» or with god mode
function accBegin(ch,bad){accTick();acc.run[ch]={t:0,bad:bad||false};accSave();}
function accDone(ch){
 accTick();const r=acc.run[ch],m=accMe();accNatural=true;if(!m||!r)return;if(r.bad==='jump')return;
 const was=m.best[ch];if(r.bad==='old')m.best[ch]=was||0;else m.best[ch]=was>0?Math.min(was,+r.t.toFixed(1)):+r.t.toFixed(1);accSave();accPublish();
}
const accNext=(prev,ch)=>accBegin(ch,acc.run[prev]&&acc.run[prev].bad==='jump'?'jump':false);
// Part 1: the chapter start functions are called by the game itself (fair) or by launchChapter (a save or «ГЛАВЫ»)
{const wrap=(name,before)=>{const orig=window[name];window[name]=function(...a){before(...a);return orig.apply(this,a);};};
 {const orig=window.launchChapter;window.launchChapter=function(ch,keep){accLaunching=true;if(!keep&&ch!=='p2')accBegin(ch==='5b'?'5':String(ch),'jump');try{return orig(ch,keep);}finally{accLaunching=false;}};}
 wrap('startGame',()=>{for(const c of ACC_CH.slice(0,6))delete acc.run[c];accBegin('1');});
 wrap('c2EnterChapter2',()=>{if(!accLaunching){accDone('1');accNext('1','2');}});
 wrap('c3Start',()=>{if(!accLaunching){accDone('2');accNext('2','3');}});
 wrap('c4Start',()=>{if(!accLaunching){accDone('3');accNext('3','4');}});
 wrap('c5Start',route=>{if(accLaunching)return;if(route==='final'){accNext('5','6');return;}if(accCur==='4'){accDone('4');accNext('4','5');}else accBegin('5',acc.run['5']&&acc.run['5'].bad);});
 {const orig=window.markEnding;window.markEnding=function(k){orig(k);accDone('5');};}
 {const orig=window.c6End;window.c6End=function(){orig();accDone('6');};}
 // Part 2: a chapter ends in pXXEnd, the next p2Begin is the natural continuation
 for(const [i,n] of ['p21End','p22End','p23End','p24End'].entries())wrap(n,()=>accDone('p'+(i+1)));
 {const orig=window.p25End;window.p25End=function(){const e=p25&&p25.ending,m=accMe(),r=acc.run.p5;if(m&&e&&(!r||r.bad!=='jump')){const k={good:'g',bad:'b',weird:'w'}[e];if(k&&!(m.ends||'').includes(k))m.ends=(m.ends||'')+k;}accDone('p5');accNatural=false;orig();};}
 {const orig=window.p2Begin;window.p2Begin=function(s){
  const ch='p'+(s&&s.chapter?s.chapter:'ch1').slice(2),i=ACC_CH.indexOf(ch);
  if(!s){for(const c of ACC_CH.slice(6))delete acc.run[c];accBegin('p1');}
  else if(accJumping){accBegin(ch,'jump');}
  else if(accNatural&&i>6)accNext(ACC_CH[i-1],ch);
  accNatural=false;return orig(s);};}
}
let accJumping=false; // set by the chapter list of Part 2

// ---------- the common table (Firebase Realtime Database, plain REST) ----------
const accOnline=()=>typeof ONLINE_DB==='string'&&/^https:\/\/[^\s]+$/.test(ONLINE_DB);
const accUrl=p=>ONLINE_DB.replace(/\/+$/,'')+'/'+p+'.json';
function accRecord(m){const b={};for(const c of ACC_CH)if(c in m.best)b[c]=m.best[c];return {n:m.name,b,e:m.ends||'',f:m.first,l:{'.sv':'timestamp'}};}
async function accSend(m){ // the secret part proves the owner of the name; it can be written but never read back
 const r=await fetch(ONLINE_DB.replace(/\/+$/,'')+'/.json',{method:'PATCH',body:JSON.stringify({['players/'+accKey(m.name)]:accRecord(m),['secrets/'+accKey(m.name)]:{k:m.code,n:{'.sv':'timestamp'}}})});
 if(r.status===401||r.status===403)return 'denied';return r.ok?'ok':'error';
}
async function accPublish(){const m=accMe();if(!m)return;m.last=Date.now();accSave();if(!accOnline())return;try{accOnlineState=await accSend(m);}catch(e){accOnlineState='offline';}}
// everything that came from the net is checked: only known fields of the right type get into the table
function accClean(o){
 if(!o||typeof o.n!=='string'||!ACC_NAME.test(o.n))return null;const best={};if(o.b&&typeof o.b==='object')for(const c of ACC_CH){const v=o.b[c];if(typeof v==='number'&&v>=0&&v<1e6)best[c]=v;}
 return {name:o.n,best,ends:String(o.e||'').replace(/[^gbw]/g,''),first:+o.f||0,last:+o.l||0};
}
async function accLoad(){
 const mine=Object.values(acc.list).map(m=>({name:m.name,best:m.best,ends:m.ends||'',first:m.first,last:m.last}));if(!accOnline())return {rows:mine,note:'Общая таблица ещё не подключена: видны только игроки этого устройства.'};
 try{const r=await fetch(accUrl('players'));if(!r.ok)throw new Error(r.status);const d=await r.json(),rows=Object.values(d||{}).map(accClean).filter(Boolean);return {rows,note:accOnlineState==='denied'?'Это имя занято другим игроком: ваш результат не отправлен. Смените имя или введите код.':''};}
 catch(e){return {rows:mine,note:'Нет связи с таблицей. Показаны игроки этого устройства, результат отправится позже.'};}
}
const accSum=(b,list)=>list.every(c=>b[c]>0)?list.reduce((s,c)=>s+b[c],0):0;

// ---------- windows ----------
const accEl=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
let accAfter=null;
function accAsk(after){
 accAfter=after||null;$('acc-name').value='';$('acc-code').value='';$('acc-error').textContent='';$('acc-code-row').style.display='none';$('acc-window').style.display='flex';$('acc-public').textContent=accOnline()?'Имя, пройденные главы и время увидят все игроки. Лучше взять ник, а не настоящее имя и фамилию.':'';setTimeout(()=>$('acc-name').focus(),50);
}
async function accEnter(){
 const name=$('acc-name').value.trim(),key=accKey(name),code=$('acc-code').value.trim().toUpperCase().replace(/\s/g,''),err=t=>{$('acc-error').textContent=t;};
 if(!ACC_NAME.test(name)){err('Имя: от 3 до 16 букв, цифр, _ или -');return;}if(code&&!ACC_CODE.test(code)){err('Код выглядит так: XXXX-XXXX');return;}
 let m=acc.list[key],best={},ends='',first=Date.now(),shown=name;
 if(!m){
  if(accOnline()){$('acc-ok').disabled=true;err('Проверяю имя…');
   try{const r=await fetch(accUrl('players/'+encodeURIComponent(key))),o=r.ok?accClean(await r.json()):null;
    if(o){if(!code){$('acc-code-row').style.display='';err('Это имя уже есть. Если это вы, введите код игрока. Если нет, выберите другое имя.');return;}
     const t=await accSend({name:o.name,best:o.best,ends:o.ends,first:o.first,code});if(t==='denied'){err('Код не подходит к этому имени.');return;}best=o.best;ends=o.ends;first=o.first||first;shown=o.name;}}
   catch(e){}finally{$('acc-ok').disabled=false;}}
  if(!Object.keys(acc.list).length&&part1Done())for(const c of ACC_CH.slice(0,6))if(!(c in best))best[c]=0; // Part 1 was finished before accounts: counted without time
  const own=!Object.values(acc.list).some(q=>q.code===personalCode());m=acc.list[key]={name:shown,code:code||(own?personalCode():accNewCode()),first,last:Date.now(),best,ends};
  if(ACC_CH.slice(0,6).every(c=>c in best))markPart1Done();if(best['5']!==undefined&&!personalCodeUnlocked())markEndingQuiet();
 }
 if(acc.current&&acc.current!==key)acc.run={};acc.current=key;accSave();updatePlayerMenu();accChip();accPublish();playSfx('confirm');
 err('');$('acc-window').style.display='none';showToast('Привет, '+m.name+'!',2.5);const f=accAfter;accAfter=null;if(f)f();
}
function accNewCode(){const abc='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',r=crypto.getRandomValues(new Uint8Array(8));return [...r].map((v,i)=>(i===4?'-':'')+abc[v%abc.length]).join('');}
function markEndingQuiet(){try{localStorage.setItem(ENDINGS_KEY,JSON.stringify({...endingsDone(),good:true}));}catch(e){}}
function accChip(){for(const id of ['acc-chip','acc-chip2']){const e=$(id);if(!e)continue;const m=accMe();e.textContent=m?'👤 '+m.name:'👤 ВОЙТИ';}const c=$('acc-mycode'),m=accMe();if(c)c.textContent=m?'Ваш код игрока: '+m.code+'. Запишите его: с ним можно войти под этим именем на другом устройстве.':'';}
// Nobody plays without a name: every button that leads into the game first opens the window, «НАЗАД» only returns to the menu.
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#start,#continue-save,#open-part2,#other-ending,#final-chapter,#open-chapter-gate,#p2-new,#p2-continue,#p2-load-menu,#p2-chapters-btn');if(!b||accMe())return;e.preventDefault();e.stopImmediatePropagation();unlockSound();accAsk(()=>b.click());},true);

async function accOpenBoard(){
 playSfx('click');$('acc-board').style.display='flex';accTabs();$('acc-table').replaceChildren(accEl('p','acc-empty','Загружаю…'));$('acc-note').textContent='';accChip();const r=await accLoad();accRows=r.rows;$('acc-note').textContent=r.note;accDraw();
}
const ACC_TABS={all:['ВСЯ ИГРА',ACC_CH],p1:['ЧАСТЬ 1',ACC_CH.slice(0,6)],p2:['ЧАСТЬ 2',ACC_CH.slice(6)],who:['ВСЕ ИГРОКИ',null]};
function accTabs(){$('acc-tabs').replaceChildren(...Object.entries(ACC_TABS).map(([k,[t]])=>{const b=accEl('button',accTab===k?'on':'',t);b.type='button';b.addEventListener('click',()=>{accTab=k;playSfx('click');accTabs();accDraw();});return b;}));}
function accDraw(){
 const list=ACC_TABS[accTab][1],me=acc.current,box=$('acc-table'),t=accEl('table'),head=accEl('tr'),done=r=>ACC_CH.filter(c=>c in r.best).length;let rows=(accRows||[]).slice(),cells;
 if(list){rows=rows.map(r=>({...r,sum:accSum(r.best,list)})).filter(r=>r.sum>0).sort((a,b)=>a.sum-b.sum);cells=['№','ИГРОК','ВРЕМЯ'];}
 else{rows.sort((a,b)=>done(b)-done(a)||(b.last||0)-(a.last||0));cells=['ИГРОК','ГЛАВЫ','ВРЕМЯ','КОНЦОВКИ','ЗАХОДИЛ'];}
 for(const c of cells)head.append(accEl('th','',c));t.append(head);
 rows.slice(0,200).forEach((r,i)=>{const tr=accEl('tr',accKey(r.name)===me?'me':'');
  if(list)tr.append(accEl('td','n',['🥇','🥈','🥉'][i]||String(i+1)),accEl('td','',r.name),accEl('td','t',accTime(r.sum)));
  else{const sum=Object.values(r.best).reduce((s,v)=>s+v,0),e=accEl('td','',['g','b','w'].map(k=>(r.ends||'').includes(k)?{g:'☀',b:'☾',w:'🍔'}[k]:'·').join(' '));e.title='Концовки части 2: хорошая, плохая, странная';tr.append(accEl('td','',r.name),accEl('td','n',done(r)+' / '+ACC_CH.length),accEl('td','t',accTime(sum)),e,accEl('td','',r.last?saveWhen(r.last):'—'));}
  t.append(tr);});
 box.replaceChildren(rows.length?t:accEl('p','acc-empty',list?'Пока никто не прошёл '+(accTab==='all'?'всю игру':accTab==='p1'?'всю часть 1':'всю часть 2')+' на время.':'Игроков пока нет.'));
}
$('acc-ok').addEventListener('click',accEnter);for(const id of ['acc-name','acc-code'])$(id).addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')accEnter();});
$('acc-have').addEventListener('click',()=>{$('acc-code-row').style.display='';$('acc-code').focus();});
$('acc-close').addEventListener('click',()=>{accAfter=null;$('acc-window').style.display='none';});
for(const id of ['acc-chip','acc-chip2'])$(id).addEventListener('click',()=>{unlockSound();accAsk(null);});
for(const id of ['open-board','p2-board'])$(id).addEventListener('click',()=>{unlockSound();accOpenBoard();});$('acc-board-close').addEventListener('click',()=>{$('acc-board').style.display='none';});
accChip();updatePlayerMenu();if(accMe())accPublish();
