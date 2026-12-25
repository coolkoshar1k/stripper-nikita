#!/usr/bin/env node
// Cheap code lookup for long, minified-looking files.
//   node tools/fn.js c3Start            -> file:line and the function's source (long lines cut at 220 chars)
//   node tools/fn.js c3Start --full     -> the same without cutting
//   node tools/fn.js --list part2       -> every top-level function/const in files whose path contains "part2"
//   node tools/fn.js --find "p21.hidden" -> file:line of each match, the line cut to 160 chars
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const files = ['src', 'chapters'].flatMap(d => walk(path.join(ROOT, d))).filter(f => f.endsWith('.js'));
function walk(d) { return fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]); }
const rel = f => path.relative(ROOT, f).replace(/\\/g, '/');
const cut = (s, n) => s.length > n ? s.slice(0, n) + ' …[+' + (s.length - n) + ']' : s;
const [arg, opt] = process.argv.slice(2);
if (!arg) { console.log('usage: node tools/fn.js <name> [--full] | --list [path part] | --find <text>'); process.exit(0); }
if (arg === '--list') {
  for (const f of files) {
    if (opt && !rel(f).includes(opt)) continue;
    const names = [];
    fs.readFileSync(f, 'utf8').split('\n').forEach((l, i) => { const m = l.match(/^(?:async\s+)?function\s+(\w+)|^(?:const|let|var)\s+(\w+)/); if (m) names.push((m[1] || m[2]) + ':' + (i + 1)); });
    if (names.length) console.log(rel(f) + '\n  ' + names.join(' '));
  }
} else if (arg === '--find') {
  for (const f of files) fs.readFileSync(f, 'utf8').split('\n').forEach((l, i) => { if (l.includes(opt)) console.log(rel(f) + ':' + (i + 1) + '  ' + cut(l.trim(), 160)); });
} else {
  let found = false;
  for (const f of files) {
    const lines = fs.readFileSync(f, 'utf8').split('\n');
    const start = lines.findIndex(l => new RegExp('^\\s*(?:async\\s+)?function\\s+' + arg + '\\s*\\(').test(l) || new RegExp('^(?:const|let|var)\\s+' + arg + '\\b').test(l));
    if (start < 0) continue;
    found = true;
    // the body ends at the first line that starts with "}" (top-level close) or the same line when it is one-liner
    let end = start;
    if (!/^(?:async\s+)?function[^{]*\{.*\}\s*$/.test(lines[start]) || /^(const|let|var)/.test(lines[start])) {
      for (let i = start + 1; i < lines.length; i++) { if (/^\}/.test(lines[i]) || /^\S/.test(lines[i]) && !/^\}/.test(lines[i]) && i > start + 0 && /^(function|const|let|var|\/\/)/.test(lines[i])) { end = /^\}/.test(lines[i]) ? i : i - 1; break; } end = i; }
    }
    console.log(rel(f) + ':' + (start + 1) + '-' + (end + 1));
    for (let i = start; i <= end; i++) console.log(opt === '--full' ? lines[i] : cut(lines[i], 220));
  }
  if (!found) { console.log('not found: ' + arg + ' (try --find)'); process.exit(1); }
}
