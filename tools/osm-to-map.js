#!/usr/bin/env node
// Builds the Part 2 chapter 1 street map from OpenStreetMap data and lays out everything on it.
//   input:  assets/part2/osm/ch1-area.json  (ways in meters around the author's coordinates)
//           assets/part2/mahalla/*.png       (sprite sizes)
//   output: src/part2-ch1-map.js            (P21_OSM: lanes, the big road, woods, houses, walls, gates, trees …)
// Run: node tools/osm-to-map.js
// The map is turned by ROT so the mahalla lanes run along the screen axes, scaled by SCALE px per meter,
// and moved so the lane by Nikita's house (Mukimi street) passes under his gate at LANE_GAME.
// Where OpenStreetMap has no houses (the west half of the area is not mapped) the mahalla is continued with
// generated lanes and houses on the same grid. Everything random uses a fixed seed: the map is the same every run.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const src = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/part2/osm/ch1-area.json'), 'utf8'));
const ROT = 59 * Math.PI / 180, SCALE = 10;
const LANE_REAL = [115, 181], LANE_GAME = [1600, 1750];
const PLOT = { x: 1060, y: 960, w: 1080, h: 760 };          // Nikita's plot (+margin): nothing is generated there
const c = Math.cos(ROT), s = Math.sin(ROT);
const T = ([x, y]) => { const dx = x - LANE_REAL[0], dy = y - LANE_REAL[1]; return [Math.round((dx * c - dy * s) * SCALE + LANE_GAME[0]), Math.round((dx * s + dy * c) * SCALE + LANE_GAME[1])]; };
let seed = 7; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const pick = a => a[Math.floor(rnd() * a.length)];
const size = n => { const b = fs.readFileSync(path.join(ROOT, 'assets/part2/mahalla', n + '.png')); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };

// ---------- crop ----------
const stop = T(src.points.street);
const B = { x0: 120, y0: Math.min(stop[1], PLOT.y) - 700, x1: Math.max(stop[0], PLOT.x + PLOT.w) + 700, y1: PLOT.y + PLOT.h + 700 };
const inB = ([x, y], m = 0) => x > B.x0 - m && x < B.x1 + m && y > B.y0 - m && y < B.y1 + m;
const inPlot = (x, y, m = 0) => x > PLOT.x - m && x < PLOT.x + PLOT.w + m && y > PLOT.y - m && y < PLOT.y + PLOT.h + m;
const rectHitsPlot = r => r.x < PLOT.x + PLOT.w && r.x + r.w > PLOT.x && r.y < PLOT.y + PLOT.h && r.y + r.h > PLOT.y;

// ---------- OSM ways ----------
const HW = { secondary: 110, secondary_link: 60, tertiary: 70, residential: 55, living_street: 50, service: 38, footway: 22, path: 22, pedestrian: 30 };
const osmHouses = [], lanes = [], road = [], woods = [];
for (const w of src.ways) {
  const t = w.t, pts = w.p.map(T);
  if (t.building) {
    const X = pts.map(p => p[0]), Y = pts.map(p => p[1]);
    const x = Math.min(...X), y = Math.min(...Y), bw = Math.max(...X) - x, bh = Math.max(...Y) - y;
    if (!inB([x, y], 200) || bw < 40 || bh < 30) continue;
    osmHouses.push({ x, y, w: bw, h: bh, block: Number(t['building:levels'] || 1) >= 3 });
  } else if (t.highway && HW[t.highway]) {
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      if (!inB(a, 300) && !inB(b, 300)) continue;
      if (/^secondary/.test(t.highway)) road.push([a[0], a[1], b[0], b[1], HW[t.highway]]);
      else lanes.push([a[0], a[1], b[0], b[1], HW[t.highway], t.highway === 'footway' || t.highway === 'path' ? 1 : 0]);
    }
  } else if ((t.natural === 'wood' || t.leisure === 'park' || t.natural === 'scrub' || t.landuse === 'grass') && pts.some(p => inB(p, 300))) woods.push(pts);
}
// Lanes are cut where they cross Nikita's plot (Liang–Barsky clipping).
function clip(list) {
  const P2 = { x: PLOT.x, y: PLOT.y, w: PLOT.w, h: PLOT.h - 40 }, out = [];
  for (const l of list) {
    const [x1, y1, x2, y2] = l, dx = x2 - x1, dy = y2 - y1; let t0 = 0, t1 = 1, hit = true;
    for (const [p, q] of [[-dx, x1 - P2.x], [dx, P2.x + P2.w - x1], [-dy, y1 - P2.y], [dy, P2.y + P2.h - y1]]) { if (p === 0) { if (q < 0) { hit = false; break; } continue; } const t = q / p; if (p < 0) { if (t > t1) { hit = false; break; } if (t > t0) t0 = t; } else { if (t < t0) { hit = false; break; } if (t < t1) t1 = t; } }
    if (!hit) { out.push(l); continue; }
    const at = t => [Math.round(x1 + dx * t), Math.round(y1 + dy * t)];
    if (t0 > 0.02) out.push([x1, y1, ...at(t0), l[4], l[5]]);
    if (t1 < 0.98) out.push([...at(t1), x2, y2, l[4], l[5]]);
  }
  return out;
}
let allLanes = clip(lanes);

// ---------- geometry helpers ----------
const segDist = (px, py, x1, y1, x2, y2) => { const dx = x2 - x1, dy = y2 - y1, L = dx * dx + dy * dy; let t = L ? ((px - x1) * dx + (py - y1) * dy) / L : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(px - x1 - dx * t, py - y1 - dy * t); };
const onStreet = (x, y, m = 0) => allLanes.some(l => segDist(x, y, l[0], l[1], l[2], l[3]) < l[4] + m) || road.some(r => segDist(x, y, r[0], r[1], r[2], r[3]) < r[4] + 70 + m);
const inPoly = (x, y, poly) => { let ins = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins; } return ins; };
const inWoods = (x, y) => woods.some(w => inPoly(x, y, w));
const hit = (a, b, m = 0) => a.x < b.x + b.w + m && a.x + a.w + m > b.x && a.y < b.y + b.h + m && a.y + a.h + m > b.y;
const rectOnStreet = (r, m) => { for (let x = r.x; x <= r.x + r.w; x += 20) for (let y = r.y; y <= r.y + r.h; y += 20) if (onStreet(x, y, m)) return true; return onStreet(r.x + r.w, r.y + r.h, m); };

// ---------- the park where OpenStreetMap has no houses ----------
// On Yandex maps (screenshot from the author) this is a park with a pond, ring paths with round plazas and old
// plane trees («Yuz Chinor»), between Hurdiyor street and the road by Nikita's house. Laid out by hand on that picture.
const nearOsmHouse = (x, y, d) => osmHouses.some(h => x > h.x - d && x < h.x + h.w + d && y > h.y - d && y < h.y + h.h + d);
const PARK = { x: 720, y: -2560, w: 1980, h: 3220 };
const inPark = (x, y) => x > PARK.x && x < PARK.x + PARK.w && y > PARK.y && y < PARK.y + PARK.h && !nearOsmHouse(x, y, 200) && !onStreet(x, y, 80) && !inPlot(x, y, 150);
// pond centre: the author's coordinates 41.335594, 69.383873 (the park is a construction site in reality; in the game it is finished)
const POND_C = T([(69.383873 - 69.386) * Math.cos(41.3365 * Math.PI / 180) * 111320, -(41.335594 - 41.3365) * 110540]), pond = [];
// mini football pitch with a mesh fence beside house 19, next to Nikita's yard (author's panorama)
const PITCH = (() => { let best = null; for (let dy = 0; dy <= 600; dy += 20) for (let dx = -1200; dx <= 1200; dx += 20) { const r = { x: 1700 + dx, y: 1840 + dy, w: 340, h: 240 }; if (r.y + r.h > B.y1 - 60 || r.x < B.x0 + 40 || r.x + r.w > B.x1 - 40 || rectOnStreet(r, 24) || rectHitsPlot(r)) continue; const d = Math.hypot(dx, dy); if (!best || d < best.d) best = { ...r, d }; } const { d, ...r } = best; return r; })();
for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, r = 250 * (1 + .22 * Math.sin(3 * a + 1) + .14 * Math.sin(5 * a + .4) + .08 * Math.cos(2 * a)); pond.push([Math.round(POND_C[0] + Math.cos(a) * r * 1.05), Math.round(POND_C[1] + Math.sin(a) * r * 1.15)]); }
const plazas = [], benches = [];
// ring path around the pond with four round plazas, and paths from the plazas to the edges of the park
const ring = []; for (let i = 0; i <= 32; i++) { const a = i / 32 * Math.PI * 2; ring.push([Math.round(POND_C[0] + Math.cos(a) * 470), Math.round(POND_C[1] + Math.sin(a) * 520)]); }
const genLanes = [];
for (let i = 1; i < ring.length; i++) genLanes.push([...ring[i - 1], ...ring[i], 28, 1]);
for (const a of [-Math.PI / 2, 0, Math.PI / 2, Math.PI]) {
  const px = Math.round(POND_C[0] + Math.cos(a) * 470), py = Math.round(POND_C[1] + Math.sin(a) * 520); plazas.push({ x: px, y: py, r: 75 });
  // straight path outwards until it meets a street or leaves the park
  let ex = px, ey = py; const dx = Math.round(Math.cos(a)), dy = Math.round(Math.sin(a));
  for (let k = 0; k < 120; k++) { ex += dx * 20; ey += dy * 20; if (onStreet(ex, ey, -5) || !inB([ex, ey], -40)) break; }
  genLanes.push([px, py, ex, ey, 28, 1]);
}
// benches facing the pond along the ring
for (let i = 1; i < ring.length; i += 2) { const [x, y] = ring[i], a = Math.atan2(y - POND_C[1], x - POND_C[0]); benches.push({ x: Math.round(x + Math.cos(a) * 50), y: Math.round(y + Math.sin(a) * 50) }); }
const inPond = (x, y, m = 0) => inPoly(x, y, pond) || (m > 0 && pond.some(p => Math.hypot(p[0] - x, p[1] - y) < m));
allLanes = allLanes.concat(genLanes);

// ---------- houses ----------
const HOUSE = ['house_green', 'houses8_1', 'houses8_2', 'houses8_3', 'houses8_4', 'houses8_5', 'houses8_6', 'houses8_7', 'houses8_8'];
const MODERN = ['town_brick', 'town_beige', 'house_dark', 'house_modern'], RUINS = ['ruin_tile', 'ruin_wood', 'ruin_mansion'];
const SZ = {}; for (const n of [...HOUSE, ...MODERN, ...RUINS, 'trellis', 'tapchan']) SZ[n] = size(n);
SZ.block_warm = [171, 168]; SZ.block_blue = [171, 168];
const houses = [];
function placeHouse(cell, kind) {
  const n = kind === 'block' ? (rnd() < .5 ? 'block_warm' : 'block_blue') : (() => { const r = rnd(); return r < .05 ? pick(RUINS) : r < .25 && cell.w * cell.h > 150 * 150 ? pick(MODERN) : pick(HOUSE); })();
  const [iw, ih] = SZ[n], maxS = kind === 'block' ? 2.2 : 1.1;
  const sc = Math.min(cell.w / iw, (cell.h + 40) / ih, maxS); if (sc < .45) return false;
  const w = Math.round(iw * sc), h = Math.round(ih * sc), r = { x: Math.round(cell.x + cell.w / 2 - w / 2), y: cell.y + cell.h - h, w, h, n };
  const foot = { x: r.x, y: r.y + r.h * .35, w: r.w, h: r.h * .65 };
  if (houses.some(o => hit(r, o, 4)) || hit(r, PITCH, 20) || rectHitsPlot(r) || rectOnStreet(foot, 22)) return false; // whole sprites must not overlap (no stacked roofs)
  houses.push(r); return true;
}
// shrink a footprint away from the lanes (house fronts stop behind the lane walls)
function shrink(h) {
  const r = { ...h };
  for (let k = 0; k < 30 && r.h > 60 && rectOnStreet({ x: r.x, y: r.y + r.h - 10, w: r.w, h: 10 }, 28); k++) r.h -= 10;
  for (let k = 0; k < 30 && r.h > 60 && rectOnStreet({ x: r.x, y: r.y, w: r.w, h: 10 }, 28); k++) { r.y += 10; r.h -= 10; }
  for (let k = 0; k < 30 && r.w > 60 && rectOnStreet({ x: r.x, y: r.y, w: 10, h: r.h }, 28); k++) { r.x += 10; r.w -= 10; }
  for (let k = 0; k < 30 && r.w > 60 && rectOnStreet({ x: r.x + r.w - 10, y: r.y, w: 10, h: r.h }, 28); k++) r.w -= 10;
  return r;
}
osmHouses.sort((a, b) => b.w * b.h - a.w * a.h);
for (const h0 of osmHouses) {
  const h = shrink(h0); if (h.w < 60 || h.h < 50) continue;
  if (h0.block) { placeHouse(h, 'block'); continue; }
  const nx = Math.min(3, Math.max(1, Math.round(h.w / 270))), ny = Math.min(3, Math.max(1, Math.round(h.h / 250)));
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) placeHouse({ x: h.x + i * h.w / nx, y: h.y + j * h.h / ny, w: h.w / nx, h: h.h / ny }, 'house');
}
for (const l of allLanes) {                                         // a row of yards along both sides of every lane
  if (l[5]) continue; const horiz = Math.abs(l[2] - l[0]) > Math.abs(l[3] - l[1]) * 3, vert = Math.abs(l[3] - l[1]) > Math.abs(l[2] - l[0]) * 3; if (!horiz && !vert) continue;
  const sx = Math.min(l[0], l[2]), sy = Math.min(l[1], l[3]);
  for (let d = 20; d < Math.hypot(l[2] - l[0], l[3] - l[1]) - 180; d += 225 + rnd() * 40) for (const side of [-1, 1]) {
    if (rnd() < .08) continue;
    const cw = 210 + rnd() * 50, ch = 190 + rnd() * 50, gap = 34 + rnd() * 30;
    const ly = horiz ? (l[1] + l[3]) / 2 : 0, lx = horiz ? 0 : (l[0] + l[2]) / 2;
    const cell = horiz ? { x: sx + d, y: side < 0 ? ly - l[4] - gap - ch : ly + l[4] + gap + 40, w: cw, h: ch } : { x: side < 0 ? lx - l[4] - gap - cw : lx + l[4] + gap, y: sy + d, w: cw, h: ch };
    if (inPark(cell.x + cell.w / 2, cell.y + cell.h / 2)) continue; // the park side of the street has no yards
    placeHouse(cell, 'house');
  }
}
const houseFoot = h => ({ x: h.x, y: h.y + h.h * .35, w: h.w, h: h.h * .65 });
const inHouse = (x, y, m = 0) => houses.some(h => hit({ x, y, w: 0, h: 0 }, houseFoot(h), m));

// ---------- walls, gates, decoration ----------
const WALLS = ['wall_plain', 'wall_plain', 'walls3_1', 'walls3_1', 'walls3_2', 'wall_tiled', 'walls4_1', 'walls4_1', 'fences8_1', 'fences8_2', 'fences8_3', 'fences8_6', 'fences8_8', 'walls3_3', 'walls4_4', 'walls4_2'];
const GATES = ['gate', 'gate', 'gate_wood', 'gate_wood', 'gate_iron', 'gate_bars', 'gate_bars', 'gate_broken'];
const IVY = Array.from({ length: 17 }, (_, i) => 'veg_' + (i + 1)), GRASS = Array.from({ length: 19 }, (_, i) => 'veg_' + (i + 18));
const walls = [], gates = [], pipes = [], ivy = [], grass = [], trees = [], lamps = [], cars = [], trellis = [], tapchans = [];
for (const l of allLanes) {
  if (l[5]) continue; const [x1, y1, x2, y2, hw] = l, len = Math.hypot(x2 - x1, y2 - y1), horiz = Math.abs(x2 - x1) > Math.abs(y2 - y1) * 3, vert = Math.abs(y2 - y1) > Math.abs(x2 - x1) * 3;
  if (len < 40 || (!horiz && !vert)) continue;
  for (const side of [-1, 1]) {
    let start = null; const steps = Math.ceil(len / 12), runs = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, cx = x1 + (x2 - x1) * t, cy = y1 + (y2 - y1) * t, wx = horiz ? cx : cx + side * (hw + 4), wy = horiz ? cy + side * (hw + 4) : cy;
      const ok = !onStreet(horiz ? wx : wx + side * 10, horiz ? wy + side * 10 : wy, -2) && !inPlot(wx, wy, 30);
      if (ok && start === null) start = [wx, wy]; if ((!ok || i === steps) && start) { runs.push([start[0], start[1], wx, wy]); start = null; }
    }
    for (const r of runs) {
      const L = Math.hypot(r[2] - r[0], r[3] - r[1]); if (L < 30) continue;
      const w = { x1: Math.round(Math.min(r[0], r[2])), y1: Math.round(Math.min(r[1], r[3])), x2: Math.round(Math.max(r[0], r[2])), y2: Math.round(Math.max(r[1], r[3])), horiz, front: horiz && side < 0, kind: pick(WALLS) };
      if (!w.front) continue; // side walls and the far side of the lanes are left out: they got in the way (author)
      walls.push(w);
      if (w.front) {
        // a gate in front of each house standing behind this wall
        for (const h of houses) if (h.y + h.h > w.y1 - 130 && h.y + h.h <= w.y1 && h.x + h.w / 2 > w.x1 + 80 && h.x + h.w / 2 < w.x2 - 80) gates.push({ x: Math.round(h.x + h.w / 2 - 75), y: w.y1, k: pick(GATES) });
        if (L > 500 && rnd() < .35) pipes.push({ x: Math.round(w.x1 + 20 + rnd() * (L - 460)), y: w.y1 });
        if (rnd() < .4) for (let n = 1 + Math.floor(rnd() * 3); n > 0; n--) ivy.push({ x: Math.round(w.x1 + 10 + rnd() * (L - 60)), y: w.y1, k: pick(IVY) });
      }
      for (let g = 0; g < L; g += 40 + rnd() * 90) if (rnd() < .5) grass.push({ x: Math.round(horiz ? w.x1 + g : w.x1 + (side < 0 ? 10 : -10)), y: Math.round(horiz ? w.y1 + (side < 0 ? 10 : -10) : w.y1 + g), k: pick(GRASS) });
    }
  }
  for (let d = 200; d < len - 100; d += 480) { const t = d / len, cx = x1 + (x2 - x1) * t, cy = y1 + (y2 - y1) * t, lx = horiz ? cx : cx + (hw - 14), ly = horiz ? cy - (hw - 14) : cy; if (!inPlot(lx, ly, 40)) lamps.push({ x: Math.round(lx), y: Math.round(ly) }); }
  if (len > 420 && rnd() < .5) { const t = .3 + rnd() * .4, cx = x1 + (x2 - x1) * t, cy = y1 + (y2 - y1) * t; if (!inPlot(cx, cy, 120)) cars.push({ x: Math.round(horiz ? cx : cx + hw * .45), y: Math.round(horiz ? cy + hw * .45 : cy), horiz, k: rnd() < .5 ? 'volga' : 'sedan' }); }
}
// grape trellises (often with a tapchan under them) beside some houses
const solidRects = () => [...houses.map(houseFoot), ...trellis, ...tapchans];
for (const h of houses) {
  if (rnd() > .16) continue;
  const [tw, th] = SZ.trellis, sc = .75, r = { x: Math.round(h.x - tw * sc - 10), y: Math.round(h.y + h.h - th * sc), w: Math.round(tw * sc), h: Math.round(th * sc) };
  if (solidRects().some(o => hit(r, o, 8)) || rectOnStreet(r, 30) || rectHitsPlot(r) || r.x < B.x0) continue;
  trellis.push(r);
  if (rnd() < .6) { const [pw, ph] = SZ.tapchan, tp = { x: Math.round(r.x + r.w / 2 - pw * .45), y: Math.round(r.y + r.h - ph * .9 - 6), w: Math.round(pw * .9), h: Math.round(ph * .9) }; tapchans.push(tp); }
}
const treeKind = () => { const r = rnd(); return r < .22 ? 'chinar' : r < .36 ? 'apricot' : r < .5 ? 'mulberry' : r < .62 ? 'walnut' : r < .7 ? 'quince' : r < .78 ? 'cherry' : r < .85 ? 'pomegranate' : r < .91 ? 'poplar' : r < .94 ? 'willow' : 'world'; };
// trees: behind the lane walls and in the gardens, never on a house, a lane or the plot
const freeForTree = (x, y) => !inPond(x, y, 70) && !hit({ x, y, w: 0, h: 0 }, PITCH, 40) && Math.hypot(x - POND_C[0], y - POND_C[1]) > 640 && !plazas.some(p => Math.hypot(p.x - x, p.y - y) < p.r + 40) && !onStreet(x, y, 45) && !inPlot(x, y, 70) && !inHouse(x, y, 30) && !trellis.some(r => hit({ x, y, w: 0, h: 0 }, r, 20)) && inB([x, y], -30);
for (const l of allLanes) {
  if (l[5]) continue; const [x1, y1, x2, y2, hw] = l, len = Math.hypot(x2 - x1, y2 - y1), horiz = Math.abs(x2 - x1) > Math.abs(y2 - y1) * 3;
  for (let d = 60 + rnd() * 60; d < len - 40; d += 130 + rnd() * 90) { const t = d / len, cx = x1 + (x2 - x1) * t, cy = y1 + (y2 - y1) * t, side = rnd() < .5 ? -1 : 1, off = hw + 60 + rnd() * 50, tx = horiz ? cx : cx + side * off, ty = horiz ? cy + side * off : cy;
    if (freeForTree(tx, ty)) trees.push({ x: Math.round(tx), y: Math.round(ty), k: treeKind(), v: 1 + Math.floor(rnd() * 3), s: +(.8 + rnd() * .35).toFixed(2) }); }
}
for (let y = B.y0 + 80; y < B.y1; y += 160) for (let x = B.x0 + 60; x < B.x1; x += 160) { const tx = x + rnd() * 110, ty = y + rnd() * 110; if (rnd() < .4 && freeForTree(tx, ty)) trees.push({ x: Math.round(tx), y: Math.round(ty), k: treeKind(), v: 1 + Math.floor(rnd() * 3), s: +(.75 + rnd() * .35).toFixed(2) }); }
// flowerbeds and grass between the shore and the ring path (a tidy park)
const flowers = [], FL = ['wildflower_1', 'wildflower_2', 'wildflower_3', 'veg_33', 'veg_34', 'veg_35', 'veg_36', 'veg_31', 'veg_32', 'wildflower_1', 'wildflower_2', 'wildflower_3', 'veg_21', 'veg_22', 'veg_23', 'veg_24'];
for (let i = 0; i < 1100; i++) { const a = rnd() * Math.PI * 2, d = rnd(); const ex = Math.cos(a), ey = Math.sin(a);
  let x = POND_C[0] + ex * (300 + d * 140) * 1.05, y = POND_C[1] + ey * (330 + d * 150) * 1.15;
  if (inPond(x, y, 40) || allLanes.some(l => l[5] && segDist(x, y, l[0], l[1], l[2], l[3]) < 40) || plazas.some(p => Math.hypot(p.x - x, p.y - y) < p.r + 10)) continue;
  flowers.push({ x: Math.round(x), y: Math.round(y), k: pick(FL) }); }
// junipers in front of the houses next to Nikita's plot (as on the author's panoramas)
for (const h of houses) if (Math.hypot(h.x + h.w / 2 - 1600, h.y + h.h - 1500) < 1100) for (let x = h.x + 10; x < h.x + h.w - 10; x += 46) if (rnd() < .6 && !onStreet(x, h.y + h.h + 22, 10)) trees.push({ x: Math.round(x), y: h.y + h.h + 22, k: 'cypress', s: +(.42 + rnd() * .12).toFixed(2) });
// the park: «a hundred plane trees», willows on the pond shore
for (let y = PARK.y; y < PARK.y + PARK.h; y += 130) for (let x = PARK.x; x < PARK.x + PARK.w; x += 130) { const tx = x + rnd() * 90, ty = y + rnd() * 90;
  if (!inPark(tx, ty) || inPond(tx, ty, 60) || Math.hypot(tx - POND_C[0], ty - POND_C[1]) < 640 || allLanes.some(l => l[5] && segDist(tx, ty, l[0], l[1], l[2], l[3]) < 70) || plazas.some(p => Math.hypot(p.x - tx, p.y - ty) < p.r + 50) || rnd() > .62) continue;
  trees.push({ x: Math.round(tx), y: Math.round(ty), k: rnd() < .7 ? 'chinar' : rnd() < .5 ? 'walnut' : 'poplar', v: 1, s: +(.9 + rnd() * .35).toFixed(2) }); }
for (let i = 0; i < pond.length; i += 3) { const [x, y] = pond[i], a = Math.atan2(y - POND_C[1], x - POND_C[0]); if (rnd() < .35) trees.push({ x: Math.round(x + Math.cos(a) * 75), y: Math.round(y + Math.sin(a) * 75), k: 'willow', v: 1, s: +(.85 + rnd() * .3).toFixed(2) }); }
for (const w of woods) { const xs = w.map(p => p[0]), ys = w.map(p => p[1]); for (let y = Math.min(...ys); y < Math.max(...ys); y += 70) for (let x = Math.min(...xs); x < Math.max(...xs); x += 60) { const px = x + rnd() * 20, py = y + rnd() * 20; if (inB([px, py], 100) && inPoly(px, py, w) && !onStreet(px, py, -20)) trees.push({ x: Math.round(px), y: Math.round(py), k: 'cypress', s: +(.7 + rnd() * .2).toFixed(2) }); } }
for (const t of trees) if (t.k !== 'cypress' && rnd() < .5) grass.push({ x: Math.round(t.x + (rnd() - .5) * 80), y: Math.round(t.y + 10 + rnd() * 20), k: pick(GRASS) });

// final clean-up: no tree trunk on a lane or inside a house (a trunk is solid and would block the way)
const houseFootR = h => ({ x: h.x + 6, y: h.y + h.h * .42, w: h.w - 12, h: h.h * .58 });
for (let i = trees.length - 1; i >= 0; i--) { const t = trees[i]; if (onStreet(t.x, t.y, 12) || houses.some(h => hit({ x: t.x - 12, y: t.y - 6, w: 24, h: 12 }, houseFootR(h)))) trees.splice(i, 1); }
const data = { bounds: B, stop, scale: SCALE, lanes: allLanes, road, woods, pond, plazas, benches, flowers, pitch: PITCH, houses, walls, gates, pipes, ivy, grass, trees, lamps, cars, trellis, tapchans };
const out = `// GENERATED by tools/osm-to-map.js from OpenStreetMap data (© OpenStreetMap contributors, ODbL). Do not edit by hand.
// Part 2 chapter 1: the street from the bus stop to Nikita's plot. Game pixels (${SCALE} px = 1 m), the grid turned by 59°.
// lanes: [x1,y1,x2,y2,halfWidth,isFootway]; road: the big road; houses: {x,y,w,h,n=sprite}; walls/gates/trees/… decoration.
'use strict';
const P21_OSM=${JSON.stringify(data)};
`;
fs.writeFileSync(path.join(ROOT, 'src/part2-ch1-map.js'), out);
console.log('bounds', JSON.stringify(B), 'osm houses', osmHouses.length, 'placed', houses.length, 'lanes', allLanes.length, '(generated ' + genLanes.length + ')', 'walls', walls.length, 'gates', gates.length, 'trees', trees.length, 'trellis', trellis.length, (out.length / 1024).toFixed(0) + ' KB');
