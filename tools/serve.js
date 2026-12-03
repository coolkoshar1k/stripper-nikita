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
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.md': 'text/plain; charset=utf-8' };

function start(port = Number(process.env.PORT) || 8765) {
  const server = http.createServer((req, res) => {
    if (req.method === 'POST' && req.url.startsWith('/__shot')) {
      let body = ''; req.on('data', c => body += c);
      req.on('end', () => {
        const name = (new URL(req.url, 'http://x').searchParams.get('name') || 'shot').replace(/[^a-z0-9_-]/gi, '');
        fs.mkdirSync(SHOTS, { recursive: true }); fs.writeFileSync(path.join(SHOTS, name + '.png'), Buffer.from(body.split(',')[1] || '', 'base64')); res.end('ok');
      });
      return;
    }
    let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html';
    const file = path.join(ROOT, p);
    if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
    fs.readFile(file, (err, data) => {
      if (err) { res.writeHead(404); return res.end('404'); }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      res.end(data);
    });
  });
  return new Promise(resolve => server.listen(port, () => resolve(server)));
}
module.exports = { start, ROOT };
if (require.main === module) start().then(s => console.log('http://localhost:' + s.address().port));
