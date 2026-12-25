#!/usr/bin/env node
// Runs tests/browser.html in headless Chrome or Edge (no npm packages):  node tests/run-browser.js
// The tests are shared between 3 browsers running at once (--jobs=N changes it; a filter uses one).
// Only some tests: node tests/run-browser.js "part 2,hitboxes" (names containing any of the words).
// Prints failures and the total; --all prints every test. CHROME_PATH chooses the browser.
'use strict';
const { execFile } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
const { start } = require('../tools/serve.js');
const browser = [process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find(p => p && fs.existsSync(p));
const argv = process.argv.slice(2), only = argv.filter(a => !a.startsWith('--')).join(','), jobs = only ? 1 : Number((argv.find(a => a.startsWith('--jobs=')) || '=3').split('=')[1]) || 1;
// Headless Chrome sometimes stalls (its virtual clock stops): the page sends its report itself, and a browser that says nothing for 45 s is started once more.
const LIMIT = 45000;
async function one(server, i) { return await attempt(server, i, 1) || await attempt(server, i, 2) || { results: [{ name: 'browser ' + (i + 1) + ' gave no report twice', ok: false, detail: '' }], passed: 0, failed: 1 }; }
function attempt(server, i, n) {
  const port = server.address().port, run = i + '-' + n;
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'game-tests-')), q = ['run=' + run, only && 'only=' + encodeURIComponent(only), jobs > 1 && 'shard=' + i + '/' + jobs].filter(Boolean).join('&');
  const args = ['--headless=new', '--disable-gpu', '--no-sandbox', '--mute-audio', '--autoplay-policy=no-user-gesture-required', '--user-data-dir=' + profile, '--virtual-time-budget=240000', '--dump-dom', `http://localhost:${port}/tests/browser.html` + '?' + q];
  return new Promise(done => {
    let result = null, timer = null, last = 'loading the page', since = Date.now();
    const at = (id, name) => { if (id === run) { last = name; since = Date.now(); } }; server.on('at', at);
    const child = execFile(browser, args, { maxBuffer: 32 * 1024 * 1024 }, () => {
      clearTimeout(timer); server.off('report', got); server.off('at', at); try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) {}
      if (!result) console.log('browser ' + (i + 1) + ' stalled in «' + last + '» after ' + Math.round((Date.now() - since) / 1000) + ' s there' + (n === 1 ? ', starting it again' : ''));
      done(result);
    });
    const got = (id, body) => { if (id === run) { result = JSON.parse(body); child.kill(); } };
    server.on('report', got); timer = setTimeout(() => child.kill(), LIMIT);
  });
}
(async () => {
  if (!browser) { console.error('Chrome/Edge not found. Set CHROME_PATH, or open http://localhost:8765/tests/browser.html after `node tools/serve.js`.'); process.exit(2); }
  const t0 = Date.now(), server = await start(0, true), rs = await Promise.all(Array.from({ length: jobs }, (_, i) => one(server, i)));
  server.close(); let passed = 0, failed = 0;
  for (const r of rs) { passed += r.passed; failed += r.failed; for (const t of r.results) if (argv.includes('--all') || !t.ok) console.log((t.ok ? '✓ ' : '✗ ') + t.name + (t.detail ? ' — ' + t.detail : '')); }
  console.log(`\n${passed} passed, ${failed} failed · ${Math.round((Date.now() - t0) / 1000)} s`);
  process.exit(failed ? 1 : 0);
})();
