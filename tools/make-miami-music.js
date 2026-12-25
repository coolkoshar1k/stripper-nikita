#!/usr/bin/env node
// Day music for Miami (Part 2, chapter 3), own, no licence questions. Two seamless stereo loops:
//   own_miami_beach.wav — steel pan, marimba, soft guitar, shaker and congas; own_miami_neon.wav — an eighties drive: saw chords, octave bass, gated snare.
// Run: node tools/make-miami-music.js
'use strict';
const fs = require('fs'), path = require('path'), SR = 22050, TAU = Math.PI * 2, f = m => 440 * Math.pow(2, (m - 69) / 12);
let seed = 5; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
function track(bpm, bars, file, compose) {
  const BEAT = 60 / bpm * SR, N = Math.round(bars * 4 * BEAT), L = new Float32Array(N), R = new Float32Array(N), W = new Float32Array(N), duck = new Float32Array(N).fill(1);
  // every sound wraps round the end of the loop, so there is no seam; pan -1..1, send = how much goes to the room
  const put = (beat, len, v, pan, send, fn, ducked) => { const s = Math.round(beat * BEAT), n = Math.floor(len * SR), l = Math.cos((pan + 1) * Math.PI / 4), r = Math.sin((pan + 1) * Math.PI / 4); for (let i = 0; i < n; i++) { const j = (s + i) % N, e = fn(i / SR, i, n) * v * Math.min(1, (n - i) / 300) * (ducked ? duck[j] : 1); L[j] += e * l * 1.3; R[j] += e * r * 1.3; W[j] += e * send; } };
  const at = (bar, q) => bar * 4 + q;
  const I = {
    at, duckAt(b, depth, len) { const s = Math.round(b * BEAT), n = Math.floor(len * SR); for (let i = 0; i < n; i++) { const j = (s + i) % N; duck[j] = Math.min(duck[j], 1 - depth * Math.pow(1 - i / n, 1.6)); } },
    pan(b, m, v, len = .9, p = .1) { const w = f(m); put(b, len + .5, v, p, .5, t => (Math.sin(TAU * w * t + .7 * Math.sin(TAU * w * 2 * t) * Math.exp(-t * 9)) + .42 * Math.sin(TAU * w * 2.003 * t) * Math.exp(-t * 3.2) + .2 * Math.sin(TAU * w * 3.01 * t) * Math.exp(-t * 7)) * Math.min(1, t * 260) * Math.exp(-t * (2.6 / Math.max(.4, len)))); },
    marimba(b, m, v, p = -.35) { const w = f(m); put(b, .6, v, p, .3, t => (Math.sin(TAU * w * t) + .38 * Math.sin(TAU * w * 3.93 * t) * Math.exp(-t * 26)) * Math.min(1, t * 500) * Math.exp(-t * 8.5)); },
    guitar(b, m, v, len = 1.1, p = .35) { const w = f(m); put(b, len, v, p, .35, t => { let s = 0; for (let k = 1; k <= 7 && w * k < 9000; k++) s += Math.sin(TAU * w * k * t + k) / k * Math.exp(-t * (1.8 + k * 1.5)) * (k % 4 ? 1 : .3); return s * Math.min(1, t * 350); }); },
    bass(b, m, v, len, bright = .3) { const w = f(m); put(b, len, v, 0, 0, t => (Math.sin(TAU * w * t) + bright * Math.sin(TAU * w * 2 * t) + bright * .55 * Math.sin(TAU * w * 3 * t) * Math.exp(-t * 7) + bright * .3 * Math.sin(TAU * w * 5 * t) * Math.exp(-t * 14)) * Math.min(1, t * 180) * Math.exp(-t * 1.3), true); },
    // chord of detuned saws made of partials, the filter closes slowly
    saw(b, m, v, len, p, cut0, cut1, att = .03) { for (const d of [-.09, .08]) { const w = f(m + d), K = Math.min(22, Math.floor(9500 / w)), ph = rnd() * TAU; put(b, len, v * .5, p + d * 4, .4, t => { const c = cut1 + (cut0 - cut1) * Math.exp(-t * 2.2); let s = 0; for (let k = 1; k <= K; k++) { const x = w * k / c; s += Math.sin(TAU * w * k * t + ph * k) / k / (1 + x * x * x * x); } return s * Math.min(1, t / att) * Math.min(1, (len - t) / .12); }, true); } },
    lead(b, m, v, len) { const w = f(m); let ph = 0; put(b, len + .12, v, .08, .6, t => { ph += TAU * w * (1 + .005 * Math.sin(TAU * 5.4 * t) * Math.min(1, t * 2.4) - .012 * Math.exp(-t * 28)) / SR; return (Math.sin(ph) + .34 * Math.sin(3 * ph) / 1.5 + .2 * Math.sin(2 * ph) + .1 * Math.sin(5 * ph)) * Math.min(1, t * 70) * (t > len ? Math.exp(-(t - len) * 40) : 1); }); },
    kick(b, v) { let ph = 0; put(b, .3, v, 0, .02, t => { ph += TAU * (47 + 105 * Math.exp(-t * 38)) / SR; return Math.sin(ph) * Math.exp(-t * 11) + (rnd() - .5) * .25 * Math.exp(-t * 260); }); },
    conga(b, v, m, p) { let ph = 0; put(b, .35, v, p, .3, t => { ph += TAU * f(m) * (1 + .22 * Math.exp(-t * 60)) / SR; return Math.sin(ph) * Math.exp(-t * 15) + (rnd() - .5) * .5 * Math.exp(-t * 90); }); },
    noise(b, v, dec, p, send = .05, hp = .75, att = 0) { let y = 0, x0 = 0; put(b, Math.min(.5, 6 / dec), v, p, send, t => { const x = rnd() * 2 - 1; y = hp * (y + x - x0); x0 = x; return y * Math.exp(-t * dec) * (att ? Math.min(1, t / att) : 1); }); },
    snare(b, v) { let y = 0; put(b, .26, v, 0, .75, t => { y += ((rnd() * 2 - 1) - y) * .75; return y * (t < .15 ? Math.exp(-t * 5) : Math.exp(-.75 - (t - .15) * 45)) + Math.sin(TAU * 188 * t) * .6 * Math.exp(-t * 26); }); },
  };
  compose(I);
  // a stereo room that also goes round the loop
  for (const [out, D] of [[L, [1187, 1601, 1867, 2053, 2399]], [R, [1249, 1523, 1931, 2111, 2339]]]) { const b = D.map(d => new Float32Array(d)), p = D.map(() => 0), lp = D.map(() => 0); for (let pass = 0; pass < 2; pass++) for (let i = 0; i < N; i++) { let s = 0; const o = D.map((d, k) => b[k][p[k]]); for (const v of o) s += v; for (let k = 0; k < D.length; k++) { const y = (o[k] - s * .4) * .78 + W[i] * .32; lp[k] += (y - lp[k]) * .5; b[k][p[k]] = lp[k]; p[k] = (p[k] + 1) % D[k]; } if (pass) out[i] += s * .3; } }
  let pk = 0, rms = 0; for (const c of [L, R]) for (let i = 0; i < N; i++) { c[i] = Math.tanh(c[i] * 1.1); pk = Math.max(pk, Math.abs(c[i])); }
  const b = Buffer.alloc(44 + N * 4); b.write('RIFF', 0); b.writeUInt32LE(36 + N * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(N * 4, 40);
  for (let i = 0; i < N; i++) { const l = L[i] / pk * .75, r = R[i] / pk * .75; rms += (l * l + r * r) / 2; b.writeInt16LE(Math.round(l * 32767), 44 + i * 4); b.writeInt16LE(Math.round(r * 32767), 46 + i * 4); }
  fs.writeFileSync(path.join(__dirname, '../audio/part2/' + file), b); let jump = Math.abs(L[0] - L[N - 1]) / pk; console.log(file, (N / SR).toFixed(1) + ' s', (b.length / 1e6).toFixed(1) + ' MB', 'rms ' + Math.sqrt(rms / N).toFixed(3), 'seam ' + jump.toFixed(3));
}

// ---------- the beach: D major, A A' B B' A A' ----------
track(108, 24, 'own_miami_beach.wav', I => {
  const { at } = I, C = { D: [38, 66, 69, 73, 76], Bm: [35, 66, 69, 71, 74], Em: [40, 67, 71, 74, 78], A: [33, 67, 69, 73, 76], G: [43, 66, 67, 71, 74], Fm: [42, 64, 69, 73, 76] };
  const A = ['D', 'Bm', 'Em', 'A', 'D', 'Bm', 'Em', 'A'], B = ['G', 'Fm', 'Em', 'A', 'G', 'Fm', 'Em', 'A'];
  [...A, ...B, ...A].forEach((c, b) => { const [r, ...n] = C[c], mid = b >= 8 && b < 16;
    I.bass(at(b, 0), r + (r < 36 ? 12 : 0), .34, .5); I.bass(at(b, 1.5), r + (r < 36 ? 12 : 0), .26, .28); I.bass(at(b, 2.5), r + (r < 36 ? 19 : 7), .28, .45); I.bass(at(b, 3.5), r + (r < 36 ? 12 : 0) + (b % 2 ? 2 : -1), .2, .25);
    for (const q of [.5, 1.5, 2, 3, 3.5]) n.forEach((m, i) => I.guitar(at(b, q) + i * .018, m - (i > 1 ? 12 : 0), q === 2 ? .075 : .058, .55));
    [0, 1, 2, 3, 2, 1, 3, 2].forEach((k, i) => { if (mid || i % 4 !== 0) I.marimba(at(b, i * .5 + (i % 2 ? .03 : 0)), n[k], (mid ? .13 : .085) * (i % 3 ? .8 : 1)); });
    I.kick(at(b, 0), .5); I.kick(at(b, 2), .42); I.kick(at(b, 1.5), .2); for (const q of [1, 3]) I.noise(at(b, q), .1, 34, .1, .25, .6);
    for (let i = 0; i < 16; i++) I.noise(at(b, i / 4), [.05, .022, .036, .026][i % 4], 42, -.4, .03, .55, .012);
    for (const [q, m, v] of [[.75, 57, .13], [1.75, 57, .09], [2.5, 52, .15], [3, 57, .1], [3.25, 57, .13]]) I.conga(at(b, q), v, m, .45); if (b % 4 === 3) for (const q of [3.5, 3.75]) I.conga(at(b, q), .16, 60, .45); });
  const a = [[0, 0, 78, .75], [0, .75, 81, .75], [0, 1.5, 78, .5], [0, 2, 76, .5], [0, 2.5, 74, 1.5], [1, .5, 74, .5], [1, 1, 76, .5], [1, 1.5, 78, 1], [1, 2.5, 74, 1.5], [2, 0, 79, .75], [2, .75, 83, .75], [2, 1.5, 79, .5], [2, 2, 78, .5], [2, 2.5, 76, 1.5], [3, .5, 76, .5], [3, 1, 78, .5], [3, 1.5, 79, .5], [3, 2, 81, .5], [3, 2.5, 76, 1.5],
    [4, 0, 78, .75], [4, .75, 81, .75], [4, 1.5, 78, .5], [4, 2, 76, .5], [4, 2.5, 74, 1.5], [5, .5, 74, .5], [5, 1, 78, .5], [5, 1.5, 81, 1], [5, 2.5, 78, 1.5], [6, 0, 83, .75], [6, .75, 81, .75], [6, 1.5, 79, .5], [6, 2, 78, .5], [6, 2.5, 79, 1.2], [7, 0, 78, .5], [7, .5, 76, .5], [7, 1, 73, 1], [7, 2, 76, 1.8]];
  const m = [[8, 0, 83, 1.5], [8, 1.5, 81, .5], [8, 2, 79, 1.8], [9, 0, 81, 1.5], [9, 1.5, 78, .5], [9, 2, 73, 1.8], [10, 0, 79, 1], [10, 1, 78, .5], [10, 1.5, 76, 1], [10, 2.5, 74, 1.4], [11, 0, 76, 1], [11, 1, 81, 2.6], [12, 0, 83, 1.5], [12, 1.5, 86, .5], [12, 2, 83, 1.8], [13, 0, 81, 1.5], [13, 1.5, 83, .5], [13, 2, 81, 1.8], [14, 0, 79, .75], [14, .75, 78, .75], [14, 1.5, 76, .5], [14, 2, 79, 1.8], [15, 0, 76, .5], [15, .5, 78, .5], [15, 1, 79, .5], [15, 1.5, 81, .5], [15, 2, 85, 1.8]];
  for (const [b, q, n, l] of [...a, ...m, ...a.map(([b, ...x]) => [b + 16, ...x])]) { I.pan(at(b, q), n, .2, l * .6 + .15); if (b >= 16) I.marimba(at(b, q), n - 12, .15, -.2); }
});

// ---------- neon: A minor, F G Em Am, the middle on Dm ----------
track(104, 24, 'own_miami_neon.wav', I => {
  const { at } = I, C = { F: [29, 57, 60, 64, 67], G: [31, 59, 62, 67, 69], Em: [28, 59, 62, 64, 67], Am: [33, 57, 60, 64, 67], Dm: [26, 57, 60, 62, 65] };
  const A = ['F', 'G', 'Em', 'Am', 'F', 'G', 'Em', 'Am'], B = ['Dm', 'Em', 'F', 'G', 'Dm', 'Em', 'F', 'G'], all = [...A, ...B, ...A];
  for (let b = 0; b < 24; b++) for (let q = 0; q < 4; q++) I.duckAt(at(b, q), .5, .26);
  all.forEach((c, b) => { const [r, ...n] = C[c], mid = b >= 8 && b < 16;
    for (let i = 0; i < 8; i++) I.bass(at(b, i / 2), r + 12 + (i % 2 ? 12 : 0), i % 2 ? .19 : .27, .27, .7);
    n.forEach((m, i) => I.saw(at(b, 0), m, .055, 4 * 60 / 104, -.5 + i * .33, mid ? 1500 : 2600, mid ? 700 : 1100, mid ? .25 : .03));
    if (!mid) for (const q of [1.5, 2.5]) n.forEach((m, i) => I.saw(at(b, q), m + 12, .035, .2, .4 - i * .25, 4200, 1500, .005));
    const arp = [0, 1, 2, 3, 2, 1, 3, 1, 0, 2, 1, 3, 2, 3, 1, 2]; for (let i = 0; i < 16; i++) if (mid || i % 2) I.marimba(at(b, i / 4), n[arp[i]] + 12, mid ? .1 : .055, i % 4 < 2 ? -.6 : .6);
    for (let q = 0; q < 4; q++) I.kick(at(b, q), .52); I.snare(at(b, 1), .26); I.snare(at(b, 3), .28); if (b % 8 === 7) for (const q of [3.5, 3.75]) I.snare(at(b, q), .2);
    for (let i = 0; i < 8; i++) I.noise(at(b, i / 2), i % 2 ? .1 : .045, i % 2 ? 26 : 70, .25, .04, .85); });
  const a = [[0, 0, 76, 1.4], [0, 1.5, 79, .45], [0, 2, 81, 1.9], [1, 0, 79, .95], [1, 1, 74, .95], [1, 2, 74, .45], [1, 2.5, 76, 1.4], [2, 0, 71, 1.4], [2, 1.5, 74, .45], [2, 2, 76, 1.9], [3, 0, 72, .95], [3, 1, 71, .45], [3, 1.5, 69, 2.3], [4, 0, 76, 1.4], [4, 1.5, 79, .45], [4, 2, 84, 1.9], [5, 0, 83, .95], [5, 1, 79, .95], [5, 2, 79, .45], [5, 2.5, 81, 1.4], [6, 0, 79, 1.4], [6, 1.5, 76, .45], [6, 2, 74, 1.9], [7, 0, 76, 3.2]];
  const m = [[8, 0, 77, 1.9], [8, 2, 81, 1.9], [9, 0, 79, 3.4], [10, 0, 76, 1.9], [10, 2, 81, 1.9], [11, 0, 83, 3.4], [12, 0, 77, 1.4], [12, 1.5, 76, .45], [12, 2, 77, 1.9], [13, 0, 79, 1.4], [13, 1.5, 76, .45], [13, 2, 79, 1.9], [14, 0, 81, 1.4], [14, 1.5, 84, .45], [14, 2, 81, 1.9], [15, 0, 83, 2.9]];
  for (const [b, q, n, l] of [...a, ...m, ...a.map(([b, ...x]) => [b + 16, ...x])]) I.lead(at(b, q), n, b >= 8 && b < 16 ? .1 : .135, l * 60 / 104);
});
