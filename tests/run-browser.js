#!/usr/bin/env node
// Runs tests/browser.html in headless Chrome or Edge (no npm packages):  node tests/run-browser.js
// The browser is found automatically; set CHROME_PATH to use a specific one.
'use strict';
const { execFile } = require('child_process'), fs = require('fs'), path = require('path');
const { start } = require('../tools/serve.js');

function findBrowser() {
  const c = [process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser'];
  return c.find(p => p && fs.existsSync(p));
}

(async () => {
  const browser = findBrowser();
  if (!browser) { console.error('Chrome/Edge not found. Set CHROME_PATH, or open http://localhost:8765/tests/browser.html after `node tools/serve.js`.'); process.exit(2); }
  const server = await start(0), url = `http://localhost:${server.address().port}/tests/browser.html`;
  const profile = fs.mkdtempSync(path.join(require('os').tmpdir(), 'game-tests-'));
  const args = ['--headless=new', '--disable-gpu', '--no-sandbox', '--mute-audio', '--autoplay-policy=no-user-gesture-required',
    '--user-data-dir=' + profile, '--virtual-time-budget=240000', '--dump-dom', url];
  execFile(browser, args, { maxBuffer: 32 * 1024 * 1024, timeout: 10 * 60 * 1000 }, (err, stdout) => {
    server.close(); try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) {}
    const m = stdout && stdout.match(/TEST-REPORT (\{[\s\S]*?\})\s*<\/pre>/);
    if (!m) { console.error('No test report from the browser.' + (err ? ' ' + err.message : '')); process.exit(2); }
    const r = JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'));
    for (const t of r.results) console.log((t.ok ? '✓ ' : '✗ ') + t.name + (t.detail ? ' — ' + t.detail : ''));
    console.log(`\n${r.passed} passed, ${r.failed} failed`);
    process.exit(r.failed ? 1 : 0);
  });
})();
