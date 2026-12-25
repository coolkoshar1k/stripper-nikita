#!/usr/bin/env node
// Static tests: no browser and no npm packages needed.  Run:  node tests/run.js
// Checks: JavaScript syntax, index.html script order, every referenced image/sound exists,
// dialogue format (choices, effects, conditions) and that every dialogue key used in the code exists.
// Browser tests (hitboxes, textures, chapters, endings): node tests/run-browser.js
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
const rel = p => path.relative(ROOT, p).replace(/\\/g, '/');
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const exists = p => fs.existsSync(path.join(ROOT, p));

let failed = 0, passed = 0, warned = 0;
const groups = [];
function group(name, fn) {
  const errors = [], warnings = [];
  try { fn(msg => errors.push(msg), msg => warnings.push(msg)); } catch (e) { errors.push('crash: ' + (e.stack || e)); }
  groups.push({ name, errors, warnings });
  if (errors.length) failed++; else passed++;
  warned += warnings.length;
}
function walk(dir, out = []) {
  for (const e of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    const p = dir + '/' + e.name;
    if (e.isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
}

// ---------- 1. syntax ----------
const jsFiles = ['src', 'chapters', 'tools', 'tests'].filter(exists).flatMap(d => walk(d)).filter(f => f.endsWith('.js'));
group('JavaScript syntax (' + jsFiles.length + ' files)', fail => {
  for (const f of jsFiles) {
    let code = read(f);
    if (code.startsWith('#!')) code = '//' + code;
    try { new vm.Script(code, { filename: f }); } catch (e) { fail(f + ': ' + e.message); }
  }
});

// ---------- 2. index.html ----------
const html = read('index.html');
const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
group('index.html scripts exist and load in the right order', fail => {
  for (const s of scripts) if (!exists(s)) fail('missing script ' + s);
  const at = s => scripts.indexOf(s);
  if (at('src/assets.js') !== 0) fail('src/assets.js must load first');
  if (at('src/boot.js') !== scripts.length - 3 || at('src/account.js') !== scripts.length - 1) fail('src/boot.js must load last, only src/online-config.js and src/account.js come after it');
  for (const s of scripts.filter(s => /^src\/chapter/.test(s))) if (at(s) < at('src/core.js')) fail(s + ' loads before src/core.js');
  for (const s of scripts.filter(s => /^chapters\//.test(s))) if (at(s) > at('src/core.js')) fail(s + ' must load before src/core.js');
  for (const f of walk('src').filter(f => f.endsWith('.js'))) if (!scripts.includes(f)) fail(f + ' is not loaded by index.html');
});
group('version is the same everywhere', fail => {
  const v = read('VERSION.txt').trim();
  if (!html.includes('версия ' + v)) fail('index.html menu does not show version ' + v);
  if (!read('CHANGELOG.md').includes('## ' + v)) fail('CHANGELOG.md has no section for ' + v);
});

// ---------- 3. assets ----------
const win = {};
vm.runInNewContext(read('src/assets.js'), { window: win, console });
const assetPaths = [];
(function collect(o) { for (const v of Object.values(o || {})) { if (typeof v === 'string' && /\.(png|jpe?g|gif|webp|mp3|ogg|wav)$/i.test(v)) assetPaths.push(v); else if (v && typeof v === 'object') collect(v); } })(win);
// Single files listed in .gitignore are local-only (e.g. music that is not freely licensed): missing is fine.
const LOCAL_ONLY = new Set((exists('.gitignore') ? read('.gitignore') : '').split(/\r?\n/).map(s => s.trim()).filter(s => s && !s.startsWith('#') && !s.endsWith('/') && !/[*?]/.test(s)));
group('every file listed in src/assets.js exists (' + assetPaths.length + ')', (fail, warn) => {
  for (const p of new Set(assetPaths)) if (!exists(p)) (LOCAL_ONLY.has(p) ? warn : fail)('missing ' + p + (LOCAL_ONLY.has(p) ? ' (local-only, the game falls back)' : ''));
});
// Code without comments, so paths mentioned in comments are not treated as real references.
const stripComments = t => t.replace(/\/\*[\s\S]*?\*\//g, '').split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');
const srcText = walk('src').filter(f => f.endsWith('.js')).map(f => ({ f, t: stripComments(read(f)) }));
// Files the code looks for but works without (it falls back to something else).
const OPTIONAL_FILES = new Set(['assets/chapter2/easter_eggs/user_poster.png', 'assets/chapter3/dacha/dacha_house.png']);
group('image and sound paths written in the code exist', (fail, warn) => {
  for (const { f, t } of srcText) for (const m of t.matchAll(/['"`]((?:assets|audio)\/[^'"`+$]+\.(?:png|jpe?g|mp3|ogg|wav))['"`]/g)) if (!exists(m[1])) { const opt = OPTIONAL_FILES.has(m[1]) || LOCAL_ONLY.has(m[1]); (opt ? warn : fail)(f + ': missing ' + m[1] + (opt ? ' (optional)' : '')); }
  // sprites built from a name and a direction
  const looks = (read('src/chapter1.js').match(/TOWNSFOLK_LOOKS=\[([^\]]+)\]/) || [, ''])[1].match(/'([^']+)'/g) || [];
  for (const l of looks.map(s => s.slice(1, -1))) for (const d of ['front', 'back', 'left', 'right']) if (!exists(`assets/characters/townsfolk/${l}_${d}.png`)) fail('missing townsfolk ' + l + '_' + d);
  for (const n of ['nikita_demon', 'father']) for (const d of ['front', 'back', 'left', 'right']) if (!exists(`assets/characters/${n}_${d}.png`)) fail('missing ' + n + '_' + d);
  // optional author slots: only a warning when absent
  for (const s of ['audio/ch5_bad_song', 'audio/ch5_door_close', 'audio/ch5_basement', 'audio/ch5_door'])
    if (!exists(s + '.mp3') && !exists(s + '.ogg')) warn('optional sound slot is empty: ' + s + '.mp3|ogg');
});
group('atlas and sprite names used in drawing calls are registered', fail => {
  const c2 = new Set(Object.keys(win.CHAPTER2_ASSETS || {})), world = new Set(Object.keys(win.WORLD_ASSETS || {}));
  for (const { f, t } of srcText) {
    for (const m of t.matchAll(/c2Atlas\('([^']+)'/g)) if (!c2.has(m[1])) fail(f + ': unknown chapter 2 atlas ' + m[1]);
    for (const m of t.matchAll(/c2DrawC2Sprite\('([^']+)'/g)) if (!c2.has(m[1])) fail(f + ': unknown chapter 2 sprite ' + m[1]);
    for (const m of t.matchAll(/c2DrawSprite\('([^']+)'/g)) {
      const n = m[1], known = set => n.endsWith('_') ? [...set].some(k => k.startsWith(n)) : set.has(n); // 'wildflower_'+i is a name prefix
      if (!known(world) && !known(c2)) fail(f + ': unknown sprite ' + n);
    }
  }
});

// ---------- 4. dialogues ----------
const dlgWin = {};
for (const f of scripts.filter(s => /^chapters\/.*dialogues\.js$/.test(s))) vm.runInNewContext(read(f), { window: dlgWin, console });
const BOOKS = { 1: dlgWin.DEFAULT_DIALOGUES, 2: dlgWin.CHAPTER2_DIALOGUES, 3: dlgWin.CHAPTER3_DIALOGUES, 4: dlgWin.CHAPTER4_DIALOGUES, 5: dlgWin.CHAPTER5_DIALOGUES, 6: dlgWin.CHAPTER6_DIALOGUES, p2_1: dlgWin.PART2_CH1_DIALOGUES, p2_2: dlgWin.PART2_CH2_DIALOGUES, p2_3: dlgWin.PART2_CH3_DIALOGUES, p2_4: dlgWin.PART2_CH4_DIALOGUES, p2_5: dlgWin.PART2_CH5_DIALOGUES };
const EFFECT = /^!?[\p{L}\w]+([=+\-].*)?$/u, COND = /^!?[\p{L}\w]+(\s*(=|>=|<=|>|<)\s*[\p{L}\w.+-]+)?$/u;
group('dialogue format (lines, choices, effects, conditions)', (fail, warn) => {
  for (const [ch, book] of Object.entries(BOOKS)) {
    if (!book) { fail('chapter ' + ch + ': dialogue object not found'); continue; }
    for (const [key, text] of Object.entries(book)) {
      if (typeof text !== 'string') continue;
      const where = `ch${ch}.${key}`;
      const lines = text.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
      let run = 0;
      const endRun = () => { if (run && run !== 2) fail(`${where}: a choice must have exactly 2 options, found ${run}`); run = 0; };
      for (let line of lines) {
        const cond = line.match(/^\[if\s+([^\]]+)\]\s*(.*)$/i);
        if (cond) { for (const c of cond[1].split(/\s*,\s*/)) if (!COND.test(c.trim())) fail(`${where}: bad condition "[if ${cond[1]}]"`); line = cond[2]; if (!line) { warn(`${where}: empty [if] line`); continue; } }
        if (/^\?\s/.test(line)) {
          run++;
          const [opt, effects = '', replies = ''] = line.slice(1).split('|').map(s => s.trim());
          if (!opt) fail(`${where}: choice without text`);
          for (const e of effects.split(',').map(s => s.trim()).filter(Boolean)) if (!EFFECT.test(e)) fail(`${where}: bad effect "${e}"`);
          for (const r of replies.split(' / ').map(s => s.trim()).filter(Boolean)) if (!/^[^:]{1,40}:\s*\S/.test(r)) fail(`${where}: reply is not "Name: text": "${r}"`);
          continue;
        }
        endRun();
        if (/^\?/.test(line)) warn(`${where}: line starts with "?" but is not a choice (needs "? "): "${line.slice(0, 40)}"`);
        else if (!/^[^:]{1,40}:\s*\S/.test(line)) warn(`${where}: line has no "Name:" speaker: "${line.slice(0, 50)}"`);
      }
      endRun();
    }
  }
});
group('every dialogue key used in the code exists', fail => {
  const calls = [[/startDialogue\('(\w+)'/g, 1], [/c2StartScriptDialogue\('(\w+)'/g, 2], [/c3Dialogue\('(\w+)'/g, 3], [/c4Dialogue\('(\w+)'/g, 4], [/c5Say\('(\w+)'/g, 5], [/c6Say\('(\w+)'/g, 6], [/p21Say\('(\w+)'/g, 'p2_1'], [/p22Say\('(\w+)'/g, 'p2_2'], [/p23Say\('(\w+)'/g, 'p2_3'], [/p24Say\('(\w+)'(?!\+)/g, 'p2_4'], [/p25Say\('(\w+)'(?!\+)/g, 'p2_5']];
  for (const { f, t } of srcText) for (const [re, ch] of calls) for (const m of t.matchAll(re)) if (!BOOKS[ch] || !(m[1] in BOOKS[ch])) fail(`${f}: dialogue "${m[1]}" is not in chapter ${ch} dialogues`);
  // arrays of keys, e.g. c5Say(['badTalk1','badTalk2','badTalk3'][ph])
  for (const { f, t } of srcText) for (const m of t.matchAll(/c5Say\(\[([^\]]+)\]/g)) for (const k of m[1].match(/'(\w+)'/g) || []) if (!(k.slice(1, -1) in BOOKS[5])) fail(`${f}: dialogue ${k} is not in chapter 5 dialogues`);
});

// ---------- 5. repository hygiene ----------
group('nothing private or temporary is tracked', fail => {
  const ignore = exists('.gitignore') ? read('.gitignore') : '';
  for (const must of ['.claude/', 'assets/chapter3/farm_packs/', 'node_modules/']) if (!ignore.includes(must)) fail('.gitignore should contain ' + must);
  for (const f of walk('.').filter(f => !/^\.\/(\.git|\.claude|node_modules|assets\/chapter3\/farm_packs)\//.test(f)))
    if (/\.(zip|rar|7z|log|tmp|bak)$|(^|\/)(Thumbs\.db|desktop\.ini|\.DS_Store)$/i.test(f)) fail('temporary or archive file: ' + f);
});

// ---------- report ----------
for (const g of groups) {
  console.log((g.errors.length ? '✗ ' : '✓ ') + g.name);
  for (const e of g.errors.slice(0, 25)) console.log('    error: ' + e);
  if (g.errors.length > 25) console.log('    ... and ' + (g.errors.length - 25) + ' more');
  for (const w of g.warnings.slice(0, 10)) console.log('    note:  ' + w);
}
console.log(`\n${passed} passed, ${failed} failed, ${warned} notes`);
process.exit(failed ? 1 : 0);
