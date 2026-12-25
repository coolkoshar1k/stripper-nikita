// Draws the festival costumes of Part 2 chapter 2 over the author's hero sprites, on the same pixel grid as those sprites.
// Runs in the browser: open http://localhost:8765/?dev and run  await import('/tools/make-ch2-costumes.js'); await CH2COSTUMES.make()
// The pictures go to .claude/shots/costume_*.png; copy them to assets/part2/characters/ without the prefix.
const load = s => new Promise((r, no) => { const i = new Image(); i.onload = () => r(i); i.onerror = no; i.src = '/assets/' + s + '.png?' + Date.now(); });
const PITCH = { nikita: [4.05, 4.05], sergey: [4.05, 4.05], abdu: [5.6, 5.95], joni: [3.2, 3.2] };
// a small picture: one cell = one pixel of the art
class Art {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Array(w * h).fill(null); }
  get(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? null : this.d[y * this.w + x]; }
  set(x, y, c) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; }
  canvas(k = 4) { const c = document.createElement('canvas'); c.width = this.w * k; c.height = this.h * k; const g = c.getContext('2d'); this.d.forEach((p, i) => { if (p) { g.fillStyle = 'rgb(' + p.map(v => Math.max(0, Math.min(255, Math.round(v)))).join() + ')'; g.fillRect(i % this.w * k, Math.floor(i / this.w) * k, k, k); } }); return c; }
}
async function sample(name, view, pad = [6, 10, 6, 2], dir = 'characters/') { // left, top, right, bottom
  const im = await load(dir + name + '_' + view), [px, py] = PITCH[name], c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
  const g = c.getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data, w = Math.round(im.width / px), h = Math.round(im.height / py), a = new Art(w + pad[0] + pad[2], h + pad[1] + pad[3]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { // the middle of every cell, averaged
    const s = [0, 0, 0], n0 = [0, 0]; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const X = Math.round((x + .5) * im.width / w + i), Y = Math.round((y + .5) * im.height / h + j); if (X < 0 || Y < 0 || X >= im.width || Y >= im.height) continue; const p = (Y * im.width + X) * 4; n0[1]++; if (d[p + 3] > 140) { n0[0]++; for (let k = 0; k < 3; k++) s[k] += d[p + k]; } }
    if (n0[0] > n0[1] / 2) a.set(x + pad[0], y + pad[1], s.map(v => v / n0[0]));
  }
  return a;
}
// a dialogue portrait: the head and the shoulders, big and crisp
function bust(a, x0, y0, w, h, k = 12) { const r = new Art(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) r.set(x, y, a.get(x + x0, y + y0)); return r.canvas(k); }
async function sampleFile(path, pitch) { const [n, v] = [path.replace(/_front$/, ''), 'front']; PITCH[n] = [pitch, pitch]; return sample(n, v, [0, 0, 0, 0], ''); }
async function save(name, canvas) { return (await fetch('/__shot?name=' + name, { method: 'POST', body: canvas.toDataURL() })).status; }
// all pictures on one sheet, with coordinates every 5 cells
function sheet(list, k, grid = true, cols = 4) {
  const cw = Math.max(...list.map(a => a.w)) * k + 26, ch = Math.max(...list.map(a => a.h)) * k + 18, c = document.createElement('canvas'); c.width = cw * Math.min(cols, list.length); c.height = ch * Math.ceil(list.length / cols); const g = c.getContext('2d'); g.fillStyle = '#6b8f5a'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingEnabled = false; g.font = '9px Arial';
  list.forEach((a, i) => { const X = i % cols * cw + 22, Y = Math.floor(i / cols) * ch + 14; g.drawImage(a.canvas(1), X, Y, a.w * k, a.h * k); if (grid) { g.fillStyle = '#fff'; g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; for (let x = 0; x <= a.w; x += 5) { g.fillText(x, X + x * k, Y - 3); g.beginPath(); g.moveTo(X + x * k + .5, Y); g.lineTo(X + x * k + .5, Y + a.h * k); g.stroke(); } for (let y = 0; y <= a.h; y += 5) { g.fillText(y, X - 16, Y + y * k + 4); g.beginPath(); g.moveTo(X, Y + y * k + .5); g.lineTo(X + a.w * k, Y + y * k + .5); g.stroke(); } } });
  return c;
}

// ---------- painting ----------
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), lum = c => c[0] * .3 + c[1] * .59 + c[2] * .11;
const noise = (x, y, s = 1) => { let h = (x * 374761393 + y * 668265263 + s * 1274126177) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const lerpTable = (t, y) => { if (y <= t[0][0]) return t[0][1]; for (let i = 1; i < t.length; i++) if (y <= t[i][0]) { const [a, p] = t[i - 1], [b, q] = t[i]; return p + (q - p) * (y - a) / (b - a); } return t[t.length - 1][1]; };
// a solid shape: inside(x,y) says where it is, color(x,y) paints it, the border cells get the outline colour
function shape(a, inside, color, line) {
  const hit = []; for (let y = 0; y < a.h; y++) for (let x = 0; x < a.w; x++) if (inside(x, y)) hit.push([x, y]);
  for (const [x, y] of hit) a.set(x, y, line && !(inside(x - 1, y) && inside(x + 1, y) && inside(x, y - 1) && inside(x, y + 1)) ? line : color(x, y));
}
const ellipse = (cx, cy, rx, ry, p = 2) => (x, y) => Math.abs((x - cx) / rx) ** p + Math.abs((y - cy) / ry) ** p <= 1;
// copies cells of another picture; cells next to nothing get an outline
function stamp(a, b, take, dx = 0, dy = 0, line = null) {
  const on = (x, y) => take(x, y) && b.get(x, y); for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) if (on(x, y)) a.set(x + dx, y + dy, b.get(x, y));
  if (line) for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) a.set(x + dx, y + dy, line);
}
function mirror(a) { const b = new Art(a.w, a.h); for (let y = 0; y < a.h; y++) for (let x = 0; x < a.w; x++) b.set(a.w - 1 - x, y, a.get(x, y)); return b; }
function bounds(a) { let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; a.d.forEach((p, i) => { if (!p) return; const x = i % a.w, y = Math.floor(i / a.w); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }); return { x0, y0, x1, y1 }; }
// every view is cut to the same multiple of the plain hero's height, so the hero does not change size when he turns
function crop(a, base, ratio) { const b = bounds(a), o = bounds(base), h = Math.round((o.y1 - o.y0 + 1) * ratio), y0 = o.y1 + 1 - h, r = new Art(b.x1 - b.x0 + 1, h); if (b.y0 < y0) console.warn('cut from above by', y0 - b.y0); for (let y = 0; y < h; y++) for (let x = 0; x < r.w; x++) r.set(x, y, a.get(x + b.x0, y + y0)); return r; }
const BLACK = [10, 8, 8];

// ---------- Nikita: a banana ----------
const BAN = { line: rgb('#4a2d0a'), light: rgb('#fff3a0'), main: rgb('#ffdc3e'), shade: rgb('#eeb422'), deep: rgb('#c98516'), tip: rgb('#5b3a1a'), green: rgb('#b9c43a') };
function banana(b, view) {
  const a = new Art(b.w, b.h), f = view === 'front', side = view === 'left', o = bounds(b), foot = o.y1, H = o.y1 - o.y0 + 1, top = foot + 1 - Math.round(H * 1.2), end = foot - Math.round(H * .19), mid = side ? 19.5 : f ? 21.5 : 18.5, k = side ? .8 : f ? 1 : .93;
  const span = end - top, W = [[0, 1.5], [.07, 1.6], [.1, 3], [.16, 6], [.25, 9.6], [.36, 12], [.5, 12.6], [.72, 12.2], [.86, 10.6], [.95, 7.6], [1, 5]], t = y => (y - top) / span;
  const cx = y => { const q = t(y); return side ? mid + 2.6 - 7 * (q - .5) ** 2 * 2.2 : mid + (q < .45 ? 9 * (.45 - q) ** 2 * 4 : 0); }, hw = y => lerpTable(W, t(y)) * k, inside = (x, y) => y >= top && y <= end && Math.abs(x - cx(y)) <= hw(y);
  stamp(a, b, (x, y) => y > end - 5); // legs
  shape(a, inside, (x, y) => {
    const u = (x - cx(y)) / hw(y), q = t(y); if (q < .085) return BAN.tip; if (q < .13) return mix(BAN.tip, BAN.green, .7); if (q > .965) return BAN.tip;
    let c = u < -.62 ? BAN.main : u < -.4 ? BAN.light : u < .3 ? BAN.main : u < .68 ? BAN.shade : BAN.deep; if (Math.abs(u + .3) < .55 / hw(y) || Math.abs(u - .42) < .55 / hw(y)) c = u < 0 ? BAN.shade : BAN.deep; if (q < .2) c = mix(c, BAN.green, .35);
    if (noise(x, y, 3) > .982) c = BAN.tip; else if (noise(x, y, 4) > .965) c = mix(c, BAN.deep, .5); return c;
  }, BAN.line);
  if (f) { const hole = ellipse(21.5, 28.7, 9.3, 9.6, 2.4); shape(a, ellipse(21.5, 28.7, 10.6, 10.9, 2.4), () => BAN.deep); shape(a, hole, (x, y) => { const c = b.get(x, y); return !c || y > 31 && !(c[0] > c[2] * 1.3 && c[0] > 90) ? BAN.line : c; }); }
  if (side) { const face = (x, y) => y > 18 && y < 33 && x < 20 && ellipse(13, 26, 7.6, 7.4, 2.6)(x, y); shape(a, (x, y) => ellipse(13.6, 26, 8.6, 8.6, 2.6)(x, y) && inside(x, y), () => BAN.deep); stamp(a, b, face); }
  const hands = f ? [[9, 14, 33, 54, -3], [29, 33, 33, 54, 3]] : side ? [[17, 23, 35, 48, 1]] : [[8, 12, 33, 48, -3], [25, 29, 33, 48, 3]];
  for (const [x0, x1, y0, y1, dx] of hands) { const arm = new Art(b.w, b.h); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const c = b.get(x, y); if (!c || lum(c) < 45) continue; const skin = c[0] > c[2] * 1.35; arm.set(x, y, skin ? c : mix(BAN.shade, BAN.light, Math.min(1, Math.max(0, (lum(c) - 130) / 90)))); } stamp(a, arm, () => true, dx, 0, BLACK); }
  return a;
}

// ---------- Sergey: rolls of glass wool ----------
const WOOL = { line: rgb('#5d3f1b'), light: rgb('#fff6cf'), main: rgb('#f3dc97'), shade: rgb('#dcb565'), deep: rgb('#b1843c'), pink: rgb('#eeb0b4'), foil: rgb('#c9d3dc'), foil2: rgb('#8a98a6') };
function wool(b, view) {
  const f = view === 'front', side = view === 'left', a = new Art(b.w, b.h), o = bounds(b), foot = o.y1, cx = f ? 22 : side ? 19 : 20, y0 = f ? 38 : 33.5, w = f ? 13 : side ? 10.5 : 12.6, step = f ? 6.6 : side ? 5.6 : 6.1;
  stamp(a, b, (x, y) => y > y0 + step * 2);
  const fluff = (px, py, rx, ry, s) => { const e = (x, y) => { const q = Math.abs((x - px) / rx) ** 2.7 + Math.abs((y - py) / ry) ** 2.3; return q <= 1 + (noise(x, y, s) - .5) * .42; }; shape(a, e, (x, y) => { const u = (x - px) / rx, v = (y - py) / ry, q = v * .75 + u * .4 + (noise(x, y, s + 7) - .5) * .75; let c = q < -.45 ? WOOL.light : q < .1 ? WOOL.main : q < .55 ? WOOL.shade : WOOL.deep; if (noise(x, y, s + 11) > .93) c = WOOL.pink; if (noise(x, y, s + 13) > .94) c = WOOL.light; return c; }, WOOL.line); };
  const arms = f ? [[9, 14, 45, 53, -4, 7.5, 40.5], [29, 36, 45, 52, 3, 36, 40.5]] : side ? [] : [[9, 13, 44, 49, -3, 7.5, 40], [27, 32, 44, 49, 2, 32.5, 40]];
  const drawArms = () => { for (const [x0, x1, ya, yb, dx, px, py] of arms) { const h = new Art(b.w, b.h); for (let y = ya; y <= yb; y++) for (let x = x0; x <= x1; x++) { const c = b.get(x, y); if (c && c[0] > c[2] * 1.3 && lum(c) > 70) h.set(x, y, c); } stamp(a, h, () => true, dx, f ? 0 : 1, BLACK); fluff(px, py, 4.4, f ? 7 : 6, 60 + dx); } };
  for (let i = 2; i >= 0; i--) fluff(cx, y0 + step * i + 1.5, w - Math.abs(i - 1) * .6, step * .78, 20 + i);
  for (const i of [0, 1]) { const y = Math.round(y0 + step * (i + .5) + 1.4); for (let x = Math.ceil(cx - w + 1.6); x <= cx + w - 1.6; x++) { a.set(x, y, noise(x, i, 5) > .75 ? [240, 246, 250] : x < cx + w * .3 ? WOOL.foil : WOOL.foil2); a.set(x, y + 1, WOOL.foil2.map(v => v * .75)); } }
  drawArms();
  if (side) { const h = new Art(b.w, b.h); for (let y = 44; y <= 49; y++) for (let x = 17; x <= 23; x++) { const c = b.get(x, y); if (c && c[0] > c[2] * 1.3 && lum(c) > 70) h.set(x, y, c); } stamp(a, h, () => true, 0, 2, BLACK); fluff(20.5, 41, 4.6, 6.6, 77); }
  stamp(a, b, (x, y) => y < (f ? 38 : side ? 33 : 31.5) && (side ? y < 32 && !(x > 21 && y > 29) : true)); // the head in front of the collar
  if (f) for (let y = 34; y < 39; y++) for (let x = 0; x < b.w; x++) if (Math.abs(x - 22) > 8 - (y - 34) * 1.2 && a.get(x, y) && y > 34) { const c = b.get(x, y); if (c === a.get(x, y)) a.set(x, y, null); }
  if (f) { stamp(a, b, (x, y) => y < 34); fluff(12.5, 37, 5, 3.4, 91); fluff(31.5, 37, 5, 3.4, 92); }
  const hx = f ? 22 : side ? 18 : 20; fluff(hx, 14.2, f ? 11.6 : side ? 10 : 10.6, 6.4, 40); // a hat of the same wool
  for (let x = Math.ceil(hx - (f ? 10 : 8.6)); x <= hx + (f ? 10 : 8.6); x++) { a.set(x, 18, x < hx + 3 ? WOOL.foil : WOOL.foil2); a.set(x, 19, WOOL.foil2.map(v => v * .7)); }
  return a;
}

// ---------- Abdugudbay: black hoodie, gold chain, cap ----------
const HOOD = { light: rgb('#565666'), main: rgb('#3b3b48'), shade: rgb('#292933'), deep: rgb('#1a1a21'), gold: rgb('#ffd23f'), gold2: rgb('#b9801a'), red: rgb('#d2282e'), red2: rgb('#9a1620'), red3: rgb('#f0605a'), white: rgb('#f3efe6') };
function gangster(b, view) {
  const f = view === 'front', side = view === 'right', a = new Art(b.w, b.h), y0 = 26, y1 = side ? 41 : 40, shirt = c => c && lum(c) > 70 && c[0] < c[2] * 1.45;
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) {
    let c = b.get(x, y); if (!c) continue; if (y < 27 && c[0] - c[2] < 25 && lum(c) > 55 && !(y > 20 && y < 25 && x > 13 && x < 25)) c = [40, 26, 20]; if (y > 44 && lum(c) < 150 && lum(c) > 60 && (!b.get(x - 1, y) || !b.get(x + 1, y))) c = BLACK; const edge = !b.get(x - 1, y) || !b.get(x + 1, y) || !b.get(x, y - 1) || !b.get(x, y + 1); if (edge && c[0] - c[2] < 60 && y < 47) c = BLACK; // clears the light specks of the old cut
    else if (y >= y0 && y <= y1 && shirt(c)) { const q = (x - 9) / 20 + (y - 26) / 26 + (noise(x, y, 2) - .5) * .2; c = q < .38 ? HOOD.light : q < .85 ? HOOD.main : q < 1.2 ? HOOD.shade : HOOD.deep; }
    a.set(x, y, c);
  }
  const put = (list, c) => { for (const [x, y] of list) a.set(x, y, c); };
  if (f) {
    for (let x = 10; x <= 27; x++) { const y = Math.round(27 + 4.6 * Math.sqrt(Math.max(0, 1 - ((x - 18.5) / 9) ** 2))); if (Math.abs(x - 18.5) > 3 || y > 30) { a.set(x, y, BLACK); a.set(x, y - 1, x < 20 ? HOOD.light : HOOD.main); if (Math.abs(x - 18.5) > 5) a.set(x, y - 2, HOOD.main); } } // the hood behind the neck
    for (let y = 35; y <= 39; y++) for (let x = 14; x <= 23; x++) if (Math.abs(x - 18.5) < 2.6 + (y - 34) * .55) a.set(x, y, y === 35 ? BLACK : HOOD.shade);
    put([[15, 33], [15, 34], [22, 33], [22, 34]], HOOD.white);
    for (let x = 12; x <= 25; x++) { const y = Math.round(28.5 + 5 * Math.sqrt(Math.max(0, 1 - ((x - 18.5) / 7) ** 2))); a.set(x, y, x % 2 ? HOOD.gold : HOOD.gold2); }
    put([[18, 34], [19, 34], [17, 35], [18, 35], [19, 35], [20, 35], [17, 36], [18, 36], [19, 36], [20, 36], [18, 37], [19, 37]], HOOD.gold); put([[20, 36], [19, 37], [20, 35]], HOOD.gold2); put([[18, 35]], HOOD.white);
  } else if (!side) { shape(a, ellipse(16, 29.5, 7.4, 4.2, 2.4), (x, y) => y < 28 ? HOOD.light : y < 31 ? HOOD.main : HOOD.shade, BLACK); }
  else { shape(a, ellipse(12.6, 28, 3.6, 3, 2.2), (x, y) => y < 28 ? HOOD.light : HOOD.main, BLACK); put([[17, 28], [18, 29], [19, 30], [19, 31]], HOOD.gold); put([[19, 32]], HOOD.gold2); }
  // the cap sits on the curls
  const cx = f ? 18.5 : side ? 16 : 16.5, rx = side ? 9.6 : 10.4, dome = (x, y) => y <= 14 && y > 3 && ellipse(cx, 14, rx, 11, 2.3)(x, y);
  shape(a, dome, (x, y) => { const u = (x - cx) / rx; return Math.abs(u) < .06 && !side ? HOOD.red2 : u < -.5 ? HOOD.red : u < -.15 && y < 10 ? HOOD.red3 : u < .45 ? HOOD.red : HOOD.red2; }, BLACK);
  if (f) { shape(a, (x, y) => y >= 13 && y <= 16 && Math.abs(x - 18.5) <= 12.6 - (y === 16 ? 1.5 : y === 13 ? 1 : 0), (x, y) => y === 14 ? HOOD.red3 : HOOD.red2, BLACK); put([[17, 8], [18, 8], [19, 8], [20, 8], [17, 9], [17, 10], [18, 10], [19, 10], [20, 10], [20, 9]], HOOD.gold); put([[18, 9], [19, 9]], HOOD.white); }
  else if (side) { shape(a, (x, y) => y >= 12 && y <= 15 && x >= 20 && x <= 32 - (y === 12 ? 2 : 0), (x, y) => y === 13 ? HOOD.red3 : HOOD.red2, BLACK); }
  else { shape(a, ellipse(16.5, 13.4, 4.4, 2.6, 2.2), () => [58, 38, 30], BLACK); for (let x = 12; x <= 21; x++) a.set(x, 15, HOOD.red2); }
  return a;
}

const COSTUMES = { nikita_banana: ['nikita', banana, 1.2], sergey_glasswool: ['sergey', wool, 1.12], abdu_gangster: ['abdu', gangster, 1.09] };
async function make() {
  const d = await draw(), done = []; for (const id in d) for (const v in d[id]) done.push(await save('costume_' + id + '_' + v, d[id][v].canvas(4)));
  const P = {}, c = id => d[id].front, mid = (a, w, h, y = 0, dx = 0) => bust(a, Math.round((a.w - w) / 2) + dx, y, w, h);
  P.nikita_banana = mid(c('nikita_banana'), 33, 37); P.sergey_glasswool = mid(c('sergey_glasswool'), 35, 37, 1); P.abdu_gangster = mid(c('abdu_gangster'), 31, 33);
  const file = async (id, p, h, w) => { const a = await sampleFile('part2/characters/' + id + '_front', p); P[id.replace('_front', '')] = mid(a, w || a.w, h); };
  await file('diana_burger', 2.7, 36); await file('local_waiter', 4.3, 32); await file('local_granny', 4.25, 32); await file('local_fisher', 3.85, 35); await file('local_seller', 4.2, 32); await file('nikita_summer', 3.65, 35); await file('sergey_summer', 4.25, 31);
  for (const id in P) done.push(await save('costume_' + id + '_portrait', P[id])); return done.every(s => s === 200) ? Object.keys(P) : 'error'; // sergey_summer etc. are the Miami portraits of chapter 3
}
async function draw() {
  const out = {}; for (const [id, [name, fn, ratio]] of Object.entries(COSTUMES)) { const pad = name === 'joni' ? [2, 2, 2, 2] : name === 'abdu' ? [4, 6, 6, 2] : [6, 10, 6, 2], from = name === 'abdu' ? 'right' : 'left', r = {}; for (const v of ['front', 'back', from]) { const b = await sample(name, v, pad); r[v] = crop(fn(b, v), b, ratio); } r[from === 'left' ? 'right' : 'left'] = mirror(r[from]); out[id] = r; } return out;
}
globalThis.CH2COSTUMES = { load, sample, sheet, save, bust, draw, make };
