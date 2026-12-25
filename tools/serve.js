#!/usr/bin/env node
// Minimal static server for local testing (no npm packages):  node tools/serve.js  →  http://localhost:8765
// The game itself also runs by opening index.html directly; the server is only needed for the browser tests
// and for the developer helpers (?dev, screenshots).
// POST /__shot?name=x with a canvas.toDataURL() body saves .claude/shots/x.png (developer screenshots).
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const SHOTS = process.env.SHOTS_DIR || path.join(ROOT, '.claude', 'shots');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.m4a': 'audio/mp4', '.md': 'text/plain; charset=utf-8' };

// stubAudio: every sound is answered with one short file. The tests use it: headless Chrome leaves big sounds half loaded and hangs.
function start(port = Number(process.env.PORT) || 8765, stubAudio = false) {
  const server = http.createServer((req, res) => {
    if (req.method === 'POST' && req.url.startsWith('/__shot')) {
      let body = ''; req.on('data', c => body += c);
      req.on('end', () => {
        const name = (new URL(req.url, 'http://x').searchParams.get('name') || 'shot').replace(/[^a-z0-9_-]/gi, '');
        fs.mkdirSync(SHOTS, { recursive: true }); fs.writeFileSync(path.join(SHOTS, name + '.png'), Buffer.from(body.split(',')[1] || '', 'base64')); res.end('ok');
      });
      return;
    }
    if (req.method === 'POST' && req.url.startsWith('/__at')) { server.emit('at', new URL(req.url, 'http://x').searchParams.get('run'), decodeURIComponent(new URL(req.url, 'http://x').searchParams.get('name') || '')); res.writeHead(204); res.end(); return; } // the test that has just begun
    if (req.method === 'POST' && req.url.startsWith('/__report')) { // the browser tests hand over their result, see tests/run-browser.js
      let body = ''; req.on('data', c => body += c); req.on('end', () => { res.end('ok'); server.emit('report', new URL(req.url, 'http://x').searchParams.get('run'), body); });
      return;
    }
    let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html';
    let file = path.join(ROOT, p);
    if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
    if (stubAudio && /\.(mp3|ogg|wav|m4a)$/i.test(file) && fs.existsSync(file)) file = path.join(ROOT, 'audio/p2_message.wav');
    fs.readFile(file, (err, data) => {
      if (err) { res.writeHead(404); return res.end('404'); }
      // length and ranges: without them the browser does not know how long a sound is and loops it with a gap
      const head = { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store', 'Accept-Ranges': 'bytes' }, m = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '');
      if (m && +m[1] < data.length) { const a = +m[1], b = Math.min(m[2] ? +m[2] : data.length - 1, data.length - 1); res.writeHead(206, { ...head, 'Content-Range': `bytes ${a}-${b}/${data.length}`, 'Content-Length': b - a + 1 }); return res.end(data.subarray(a, b + 1)); }
      res.writeHead(200, { ...head, 'Content-Length': data.length });
      res.end(data);
    });
  });
  return new Promise(resolve => server.listen(port, () => resolve(server)));
}
module.exports = { start, ROOT };
if (require.main === module) start().then(s => console.log('http://localhost:' + s.address().port));
