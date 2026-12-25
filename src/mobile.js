// Phones and tablets: touch controls, fullscreen/landscape, and a "rotate the phone" hint.
// Loaded before boot.js. Everything here works through the same keys/handlers as the keyboard:
// the joystick sets keys.w/a/s/d, the buttons send the same keydown/keyup events as real keys.
// Add ?touch to the address to try the touch layout on a computer.
'use strict';
const IS_TOUCH = (window.matchMedia && matchMedia('(pointer:coarse)').matches) || 'ontouchstart' in window || /[?&]touch\b/.test(location.search);
if (IS_TOUCH) { document.body.classList.add('touch'); document.querySelectorAll('#hud button').forEach(b => { for (const n of b.childNodes) if (n.nodeType === 3) n.nodeValue = n.nodeValue.replace(/\s*\[[A-Z]+\]/, ''); }); } // «МЕНЮ [ESC]» -> «МЕНЮ»

// ---------- joystick: appears where the thumb touches the left half of the screen ----------
(function joystick() {
  const zone = $('stick-zone'), base = $('stick-base'), knob = $('stick-knob');
  if (!zone) return;
  let id = null, ox = 0, oy = 0;
  const R = 52, DEAD = 12;
  const setKeys = (dx, dy) => {
    const d = Math.hypot(dx, dy), on = d > DEAD, nx = on ? dx / d : 0, ny = on ? dy / d : 0;
    keys.a = nx < -.38; keys.d = nx > .38; keys.w = ny < -.38; keys.s = ny > .38; // 8 directions
  };
  const end = e => {
    if (e.pointerId !== id) return;
    id = null; setKeys(0, 0); base.classList.remove('active'); knob.style.transform = '';
  };
  zone.addEventListener('pointerdown', e => {
    if (id !== null) return;
    e.preventDefault(); id = e.pointerId; try { zone.setPointerCapture(id); } catch (err) { /* keep working without capture */ }
    const r = zone.getBoundingClientRect(); ox = e.clientX; oy = e.clientY;
    base.style.left = (ox - r.left) + 'px'; base.style.top = (oy - r.top) + 'px'; base.classList.add('active');
  });
  zone.addEventListener('pointermove', e => {
    if (e.pointerId !== id) return;
    e.preventDefault();
    let dx = e.clientX - ox, dy = e.clientY - oy; const d = Math.hypot(dx, dy);
    if (d > R) { dx *= R / d; dy *= R / d; }
    knob.style.transform = `translate(${dx}px,${dy}px)`; setKeys(dx, dy);
  });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) zone.addEventListener(ev, end);
})();

// ---------- buttons: E, Space, run, the arrows of the rhythm game, grill 1–4 ----------
const TOUCH_CODES = { ' ': 'Space', e: 'KeyE', shift: 'ShiftLeft', arrowleft: 'ArrowLeft', arrowright: 'ArrowRight', arrowup: 'ArrowUp', arrowdown: 'ArrowDown' };
// texts written for a keyboard name the button that is on the screen
function touchText(t) { return !IS_TOUCH || typeof t !== 'string' ? t : t.replace(/с Shift/g, 'с кнопкой «БЕГ»').replace(/Shift/gi, 'кнопка «БЕГ»').replace(/стрелки или W ?A ?S ?D/g, 'кнопки со стрелками').replace(/WASD/g, 'ДЖОЙСТИК').replace(/Нажмите Tab/g, 'Нажмите кнопку со сменой героя').replace(/ПРОБЕЛ/g, 'КНОПКА ␣').replace(/Пробел/g, 'Кнопка ␣').replace(/пробел/g, 'кнопка ␣'); }
function touchKey(type, k) {
  const code = TOUCH_CODES[k] || 'Digit' + k;
  document.dispatchEvent(new KeyboardEvent(type, { key: k, code, bubbles: true, cancelable: true }));
}
document.querySelectorAll('#touch-ui [data-key]').forEach(btn => {
  const k = btn.dataset.key;
  let held = false;
  const down = e => {
    e.preventDefault(); btn.classList.add('pressed');
    // in a dialogue the action button works like «Далее» / «Ответить» (confirms the highlighted choice)
    if (k === 'e' && dialogueOpen) { nextDialogue(); return; }
    held = true; touchKey('keydown', k);
  };
  const up = e => { btn.classList.remove('pressed'); if (held) { held = false; touchKey('keyup', k); } };
  btn.addEventListener('pointerdown', down);
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture', 'pointerleave']) btn.addEventListener(ev, up);
  btn.addEventListener('contextmenu', e => e.preventDefault());
});
// Tapping the dialogue box (not a button or a choice) shows the next line.
$('dialogue').addEventListener('click', e => {
  if (!IS_TOUCH || e.target.closest('button')) return;
  const cur = dialogueQueue[dialogueIndex]; if (dialogueOpen && !(cur && cur.choice)) nextDialogue();
});

// ---------- fullscreen + landscape when a game starts from a tap ----------
function goFullscreenLandscape() {
  if (!IS_TOUCH || document.fullscreenElement) return;
  const el = document.documentElement, req = el.requestFullscreen || el.webkitRequestFullscreen;
  if (!req) return;                                     // iPhone Safari: no fullscreen for pages
  Promise.resolve(req.call(el)).then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape')).catch(() => {});
}
document.addEventListener('click', e => {
  if (e.target.closest('#start,#continue-save,#acc-ok,#p2-new,#p2-continue,#p2-slot-list button,#p2-chapter-list button,#chapter-gate-start,#final-chapter,#other-ending,#continue-chapter2,#continue-chapter4,#continue-chapter5,#continue-other,#continue-final')) goFullscreenLandscape();
}, true);

// ---------- show the controls only while actually playing ----------
(function syncTouchUI() {
  const shown = id => { const el = $(id); return el && getComputedStyle(el).display !== 'none'; };
  const cls = document.body.classList;
  const playing = state === 'playing' && shown('hud') && !['title-screen', 'intro-ui', 'ending-card', 'chapter2-ending', 'survival-gameover', 'chapter-gate', 'part2-title', 'p2-pause', 'p2-saves', 'p2-gameover', 'p2-end', 'p2-chapters', 'pause'].some(shown);
  cls.toggle('in-game', playing);
  cls.toggle('dialogue-open', !!dialogueOpen);
  cls.toggle('grill', typeof c5Grill !== 'undefined' && !!c5Grill && !c5Grill.done && chapter5Active);
  const p25s = part2Active && typeof p25 !== 'undefined' && p25 && p2.chapter === 'ch5' ? p25.scene : '';
  cls.toggle('lanes', !!(part2Active && p2.chapter === 'ch2' && p22 && p22.stage === 'rhythm' && p22.rhythm && !p22.rhythm.done && !dialogueOpen));
  cls.toggle('no-space', !!part2Active && p25s !== 'battle' && p25s !== 'credits'); cls.toggle('no-run', p25s === 'battle' || p25s === 'credits'); // in Part 2 the space bar is only the dash and the credits
  if (IS_TOUCH && (!playing || dialogueOpen)) { keys.w = keys.a = keys.s = keys.d = keys.shift = false; }
  requestAnimationFrame(syncTouchUI);
})();
