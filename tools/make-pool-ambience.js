#!/usr/bin/env node
// Generates audio/new_pool_ambience.wav (calm mix): an indoor swimming pool for chapter 4 (music set "Мои оригинальные треки").
// Lapping water, swimmers' strokes, splashes, a distant murmur of voices and the echo of a big tiled hall.
// No samples are used, so there is no third-party license. Seamless 40 s loop.  Run:  node tools/make-pool-ambience.js
'use strict';
const fs = require('fs'), path = require('path');
const SR = 22050, LEN = 40, N = SR * LEN, dry = new Float32Array(N);
let seed = 20240614; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
const at = i => ((i % N) + N) % N;                       // circular index: everything wraps, so the loop has no seam

// One-pole low-pass over a circular buffer (two passes so the filter state is continuous across the loop point).
function lowpass(src, cut) { const a = Math.exp(-2 * Math.PI * cut / SR), out = new Float32Array(N); let y = 0;
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < N; i++) { y = (1 - a) * src[i] + a * y; out[i] = y; } return out; }
const noise = () => { const b = new Float32Array(N); for (let i = 0; i < N; i++) b[i] = rnd() * 2 - 1; return b; };

// 1) water lapping against the pool edge: low noise that swells slowly
{ const w = lowpass(noise(), 380), h = lowpass(noise(), 1400);
  for (let i = 0; i < N; i++) { const t = i / SR, k = 2 * Math.PI / LEN;
    const swell = .8 + .12 * Math.sin(k * 3 * t) + .08 * Math.sin(k * 7 * t + 1.3);
    dry[i] += w[i] * 1.6 * swell + (h[i] - w[i]) * .18 * swell; } }
// 2) a splash: band-passed noise burst with a fast attack and a watery tail
function splash(start, amp, dec, bright) {
  const len = Math.floor((dec * 4) * SR), lo = Math.exp(-2 * Math.PI * 250 / SR), hi = Math.exp(-2 * Math.PI * bright / SR);
  let a = 0, b = 0;
  for (let i = 0; i < len; i++) { const n = rnd() * 2 - 1; a = (1 - hi) * n + hi * a; b = (1 - lo) * a + lo * b;
    const t = i / SR, env = Math.min(1, t / .012) * Math.exp(-t / dec) * (1 + .35 * Math.sin(t * 38));
    dry[at(Math.floor(start * SR) + i)] += (a - b) * amp * env * 3; } }
for (let s = 0; s < 2; s++) { let t = rnd() * LEN; const strokes = 4 + Math.floor(rnd() * 3), gap = .6 + rnd() * .25, amp = .03 + rnd() * .025;
  for (let k = 0; k < strokes; k++) { splash(t, amp * (.8 + rnd() * .4), .12 + rnd() * .08, 2600); t += gap; } }   // swimmers doing laps
for (let k = 0; k < 3; k++) splash(rnd() * LEN, .06 + rnd() * .06, .25 + rnd() * .35, 1400 + rnd() * 900);     // bigger splashes, a jump
// 3) distant voices: murmur in the speech band, modulated at syllable rate
{ const v = lowpass(noise(), 900), vl = lowpass(v, 260);
  for (let g = 0; g < 4; g++) { const start = rnd() * LEN, dur = 1.5 + rnd() * 3, amp = .015 + rnd() * .015, rate = 3 + rnd() * 2.5;
    for (let i = 0; i < dur * SR; i++) { const t = i / SR, env = Math.sin(Math.PI * t / dur) * (.5 + .5 * Math.sin(2 * Math.PI * rate * t + g)) ** 2;
      const j = at(Math.floor(start * SR) + i); dry[j] += (v[j] - vl[j]) * amp * env * 6; } } }
// 4) the hall: a few long feedback echoes (tiles and water reflect a lot)
const wet = new Float32Array(N);
for (const [d, g] of [[.083, .45], [.131, .42], [.197, .38], [.281, .34], [.433, .28]]) { const D = Math.floor(d * SR);
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < N; i++) wet[i] += (dry[at(i - D)] + wet[at(i - D)] * g) * .09; }
const out = new Float32Array(N); let peak = 0;
for (let i = 0; i < N; i++) { out[i] = dry[i] * .8 + wet[i] * .9; peak = Math.max(peak, Math.abs(out[i])); }
const gain = .5 / (peak || 1);
const buf = Buffer.alloc(44 + N * 2);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 2, 4); buf.write('WAVE', 8); buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 2, 40);
for (let i = 0; i < N; i++) buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(out[i] * gain * 32767))), 44 + i * 2);
const file = path.join(__dirname, '..', 'audio', 'new_pool_ambience.wav');
fs.writeFileSync(file, buf); console.log('audio/new_pool_ambience.wav', (buf.length / 1e6).toFixed(1) + ' MB');
