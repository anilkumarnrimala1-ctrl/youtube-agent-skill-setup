// scene.js — "Napoleon Was Not Short": 30 s vertical A5-style historical cartoon, drawn in code on ones (24 fps)
import * as T from './toon.js';
import { figure, NAPOLEON, GRENADIER, CARTOONIST } from './figures.js';
import { palace, board, studio, easel, EASEL, parade, FLOOR, cmY } from './sets.js';
import { DUR, shotAt, CAPS, END, K, buildEvents } from './timeline.js';
import { clamp, lerp, seg, eio, eo, back } from '/core/lib.js';

const cv = document.getElementById('c'); cv.width = 1080; cv.height = 1920;
await document.fonts.ready;
for (const f of ['78px Shrikhand', '40px Limelight', '40px "IM Fell English SC"']) await document.fonts.load(f);
const g = T.init(cv);
T.S.lw = 6;
const TAU = Math.PI * 2;
const mix = (a, b, u) => ({ ...(u < .5 ? a : b), x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), bend: lerp(a.bend ?? 0, b.bend ?? 0, u) });
function track(t, keys, ease = eio) {   // keyed pose track: [[t, pose, easeIn=.25, 'back'?], ...]
  if (t <= keys[0][0]) return keys[0][1];
  for (let k = 1; k < keys.length; k++) {
    const [tb, pb, d = .25, e] = keys[k];
    if (t < tb) { const u = seg(t, tb - d, tb); return u <= 0 ? keys[k - 1][1] : mix(keys[k - 1][1], pb, (e === 'back' ? back(u, 2) : ease(u))); }
  }
  return keys[keys.length - 1][1];
}
const P = {
  rest: [{ x: -92, y: -212, bend: -14 }, { x: 92, y: -212, bend: 14 }],
  hipL: { x: -74, y: -262, bend: 58 }, hipR: { x: 74, y: -262, bend: -58 },
  chest: { x: 16, y: -292, bend: 46 },                   // the famous hand in the waistcoat
  shrugL: { x: -160, y: -300, bend: -30 }, shrugR: { x: 160, y: -300, bend: 30 },
  thumb: { x: 120, y: -380, bend: 40 }, belly: { x: 10, y: -240, bend: 40 },
};
const toLocal = (o, wx, wy) => ({ x: (wx - o.x) / (o.k * (o.flip ? -1 : 1)), y: (wy - o.y) / o.k });
const toWorld = (o, p) => [o.x + p.x * o.k * (o.flip ? -1 : 1), o.y + p.y * o.k];
const cam = (z, cx, cy, t) => { T.BASE.splice(0, 6, z, 0, 0, z, 540 - cx * z, 960 - cy * z); T.frame(t, { amp: 0 }); };
function clipWorld(x0, y0, x1, y1) { const B = T.BASE; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(B[0] * x0 + B[4], B[3] * y0 + B[5], B[0] * (x1 - x0), B[3] * (y1 - y0)); g.clip(); }
function star(x, y, r, rot, col = '#FFD54A') {
  const p = []; for (let i = 0; i < 10; i++) { const a = rot + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; p.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
  T.shape(p, { fill: col, lw: 4 });
}
function badge(txt, x, y, u, { fill = '#FFD54A', ink = '#16120F', font = '54px Shrikhand', w = 260, h = 92, rot = -.05 } = {}) {
  if (u <= 0) return; T.push(); T.translate(x, y); T.rotate(rot); T.scale(u);
  T.shape(T.rr(-w / 2, -h / 2, w, h, 22), { fill, lw: 6 }); T.text(txt, 0, 4, { font, fill: ink }); T.pop();
}
function puff(x, y, u) { if (u <= 0 || u >= 1) return; for (let i = 0; i < 3; i++) { const r = 22 + u * 40 + i * 8; T.shape(T.ell(x + (i - 1) * 46 * (1 + u), y - u * 120 - i * 14, r, r * .8, 18), { fill: '#FFFFFF', lw: 4, alpha: 1 - u }); } }

// ——— 1 & 5: the palace height chart ———
function chartShot(t, busted) {
  const t0 = busted ? 23.8 : 0, z = lerp(1.0, 1.07, eio(seg(t - t0, 0, 6)));
  cam(z, 540, 1110, t);
  palace(g, t, { avg: busted ? eio(seg(t, K.avg, K.avg + .6)) : 0 });
  const o = { x: 640, y: FLOOR, k: 1.45, cost: NAPOLEON, hat: 'bicorne' };
  let A0, A1, face;
  if (!busted) {
    A1 = track(t, [[0, P.rest[1]], [.9, P.chest, .35], [K.shrug, P.chest], [K.shrug + .3, P.shrugR, .3, 'back']]);
    A0 = track(t, [[0, P.rest[0]], [.9, P.hipL, .35], [K.shrug, P.hipL], [K.shrug + .3, P.shrugL, .3, 'back']]);
    face = t < K.measure[0] ? { mouth: 'smile', brows: 'up', look: .2 } : t < K.shrug ? { mouth: 'grin', brows: 'up', look: -.8, lookY: -.6 } : { mouth: 'o', brows: 'worried', look: 0 };
    o.k *= 1 + .02 * Math.sin(seg(t, .8, 1.3) * Math.PI);   // chest puff
  } else {
    A0 = track(t, [[23.8, P.hipL], [K.avg, { x: -190, y: -330, bend: -20 }, .3, 'back'], [K.stamp - .1, { x: -190, y: -330, bend: -20 }], [K.stamp + .2, P.hipL, .3]]);
    A1 = track(t, [[23.8, P.chest], [K.wink - .2, P.chest], [K.wink + .1, P.thumb, .3, 'back']]);
    face = t < K.stamp ? { mouth: 'smile', brows: 'up', look: -.9 } : t < K.wink ? { mouth: 'grin', brows: 'up', look: 0 } : { mouth: 'grin', brows: 'up', wink: true };
  }
  o.arms = [A0, A1]; o.face = face; o.bob = Math.sin(t * Math.PI) * 2;
  // the slider on the chart rises to the top of his head (168 cm)
  const hcm = busted ? 168 : lerp(0, 168, eio(seg(t, K.measure[0], K.measure[1])));
  const sy = cmY(hcm);
  figure(o);
  if (busted || t >= K.measure[0]) {
    T.shape(T.rr(286, sy - 12, 138, 24, 8), { fill: '#C8352B', lw: 5 });
    if (hcm > 150) for (let x = 440; x < 600; x += 36) T.stroke([[x, sy], [x + 18, sy]], 5, { line: '#C8352B' });
  }
  badge('168 CM', 165, cmY(168) - 96, back(seg(t, busted ? 23.8 : K.tag1, (busted ? 23.8 : K.tag1) + .3), 2.4), { w: 230 });
  if (busted) {   // the stamp
    const u = seg(t, K.stamp - .12, K.stamp + .05), s = u < 1 ? lerp(2.4, 1, eio(u)) : 1 + .04 * Math.max(0, 1 - (t - K.stamp) * 4);
    if (u > 0) { T.push(); T.translate(540, 560); T.rotate(-.12); T.scale(s);
      T.shape(T.rr(-380, -96, 760, 192, 26), { fill: '#FFFDF8', lw: 0, stroke: false, alpha: .9 });
      T.shape(T.rr(-380, -96, 760, 192, 26), { fill: null, lw: 14, line: '#C8352B' });
      T.text('MYTH BUSTED!', 0, 8, { font: '92px Shrikhand', fill: '#C8352B' }); T.pop();
      if (t > K.stamp) for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .3, r = 430 + (t - K.stamp) * 120; if (t - K.stamp < .5) star(540 + Math.cos(a) * r, 560 + Math.sin(a) * r * .45, 20, t * 4 + i); }
    }
  }
}

// ——— 2: French inches on the chalkboard ———
function inchShot(t) {
  cam(lerp(1.0, 1.05, eio(seg(t, 6.1, 13.2))), 540, 1000, t);
  board(g, t);
  const chalk = { font: '64px Limelight', fill: '#F4F1EA' };
  const u1 = back(seg(t, K.sign, K.sign + .3), 2.2);
  if (u1 > 0) { T.push(); T.translate(690, 660); T.scale(u1); T.text(`RECORD: 5' 2"`, 0, 0, chalk); T.pop(); }
  // two inches, drawn to the same scale (200 px per cm)
  const bar = (y, cm, lab, col, u) => {
    if (u <= 0) return; const w = cm * 200 * u;
    T.shape(T.rr(400, y - 26, w, 52, 8), { fill: col, lw: 5 });
    for (let k = 1; k < 10; k++) if (k * 20 * cm < w) T.stroke([[400 + k * 20 * cm, y - 26], [400 + k * 20 * cm, y - 6]], 3);
    T.text(lab, 400, y - 64, { font: '34px Limelight', fill: '#F4F1EA', align: 'left' });
  };
  bar(830, 2.707, 'FRENCH INCH 2.71 cm', '#4F7FD0', eio(seg(t, K.bars, K.bars + .5)));
  bar(1000, 2.54, 'ENGLISH INCH 2.54 cm', '#D86A5A', eio(seg(t, K.bars + .35, K.bars + .85)));
  if (t >= K.longer) {   // the extra bit
    const p = .5 + .5 * Math.sin((t - K.longer) * 10), x0 = 400 + 2.54 * 200, x1 = 400 + 2.707 * 200;
    T.shape(T.rr(x0, 804, x1 - x0, 52, 4), { fill: '#FFD54A', lw: 5, alpha: .6 + .4 * p });
    T.stroke([[x0, 760], [x0, 1060]], 4, { line: '#FFD54A' });
    T.text('LONGER!', 975, 766, { font: '40px Limelight', fill: '#FFD54A', align: 'right' });
  }
  const u2 = back(seg(t, K.convert, K.convert + .3), 2.2);
  if (u2 > 0) { T.push(); T.translate(690, 1120); T.scale(u2); T.text(`= 5' 6" ENGLISH`, 0, 0, { ...chalk, fill: '#FFD54A' }); T.pop(); }
  // Napoleon with a pointer
  const o = { x: 200, y: FLOOR, k: 1.2, cost: NAPOLEON, hat: 'bicorne', bob: Math.sin(t * Math.PI) * 2 };
  const tgt = t < K.bars ? [560, 680] : t < K.convert - .2 ? [lerp(560, 900, eio(seg(t, K.longer - .3, K.longer))), 870] : [560, 1120];
  const handW = [o.x + 150 * o.k, o.y - 360 * o.k + (t < K.bars ? -40 : 0)];
  const A1 = track(t, [[6.1, P.rest[1]], [6.6, { ...toLocal(o, ...handW), bend: 30 }, .3], [K.bars, { ...toLocal(o, handW[0], handW[1] + 40), bend: 30 }, .3]]);
  o.arms = [P.hipL, A1];
  o.face = t < K.longer ? { mouth: 'smile', brows: 'up', look: .9, lookY: -.4 } : { mouth: 'grin', brows: 'up', look: .3 };
  figure(o);
  if (t >= 6.6) { const h = toWorld(o, A1), d = Math.hypot(tgt[0] - h[0], tgt[1] - h[1]), L = Math.min(d - 20, 330); T.stroke([h, [h[0] + (tgt[0] - h[0]) / d * L, h[1] + (tgt[1] - h[1]) / d * L]], 9, { line: '#7A4A26' }); }
}

// ——— 3: the London cartoonist draws "Little Boney" ———
function cartoonShot(t) {
  cam(lerp(1.0, 1.06, eio(seg(t, 13.2, 19.1))), 560, 1100, t);
  studio(g, t); easel(g, t);
  const E = EASEL;
  // the drawing appears top to bottom as he draws
  const rev = eio(seg(t, K.draw[0], K.draw[1]));
  if (rev > 0) {
    clipWorld(E.x0, E.y0, E.x1, E.y0 + (E.y1 - E.y0) * rev);
    const hop = t >= K.boney ? Math.abs(Math.sin((t - K.boney) * 9)) * 30 * Math.max(0, 1 - (t - K.boney) / 1.6) : 0;
    const fists = t >= K.boney ? [{ x: -120, y: -380, bend: 30 }, { x: 120, y: -380, bend: -30 }] : [P.hipL, P.hipR];
    figure({ x: 400, y: 1180 - hop, k: .55, cost: NAPOLEON, hat: 'bicorne', hatK: 1.9, arms: fists, face: { mouth: 'wavy', brows: 'cross' } });
    if (t >= K.boney + .2) puff(400, 800, ((t - K.boney - .2) % .8) / .8);
    g.restore();
  }
  if (t >= K.boney) { const u = back(seg(t, K.boney, K.boney + .3), 2); T.push(); T.translate(400, 1225); T.scale(u); T.text('LITTLE BONEY', 0, 0, { font: '50px "IM Fell English SC"', fill: '#2A1E14' }); T.pop(); }
  // the cartoonist
  const c = { x: 700, y: FLOOR, k: 1.35, flip: true, cost: CARTOONIST };
  const scrib = [400 + Math.sin(t * 17) * 70, lerp(880, 1200, rev) + Math.cos(t * 13) * 30];
  const drawing = t >= K.draw[0] - .3 && t < K.draw[1] + .1;
  const near = drawing ? { ...toLocal(c, ...scrib), bend: -30 } : t >= K.laugh[0] && t < K.storm + .3 ? P.belly : { x: 92, y: -212, bend: 14 };
  const A1 = track(t, [[13.2, P.rest[1]], [K.draw[0], { ...toLocal(c, 400, 880), bend: -30 }, .3], [K.draw[1] + .4, P.rest[1], .3]]);
  c.arms = [P.hipL, drawing ? near : t >= K.laugh[0] && t < K.storm + .3 ? P.belly : A1];
  const laughing = t >= K.laugh[0] && t < K.storm + .3;
  c.face = t >= K.storm + .3 ? { mouth: 'o', brows: 'worried', look: -1 } : laughing ? { mouth: 'grin', brows: 'up', eyes: 'closed' } : { mouth: 'smile', brows: 'up', look: 1, lookY: .4 };
  c.bob = laughing ? -Math.abs(Math.sin(t * 22)) * 8 : 0; c.lean = laughing ? -.05 : 0;
  figure(c);
  if (drawing) { const h = scrib; T.push(); T.translate(h[0], h[1]); T.rotate(-.7); T.shape(T.rr(-6, -60, 12, 64, 3), { fill: '#E2B33C', lw: 4 }); T.shape([[-6, 4], [6, 4], [0, 20]], { fill: '#2A1E14', lw: 3 }); T.pop(); }
  // the real Napoleon storms in
  if (t >= K.storm - .3) {
    const u = eo(seg(t, K.storm - .3, K.storm + .15));
    const n = { x: lerp(1300, 925, u), y: FLOOR, k: 1.35, flip: true, cost: NAPOLEON, hat: 'bicorne', arms: [{ x: -130, y: -400, bend: 30 }, P.hipR], face: { mouth: 'wavy', brows: 'cross', look: .3 }, lean: Math.sin(t * 30) * .02 * (t > K.storm + .2) };
    figure(n);
    puff(925, 760, ((t - K.storm - .5) % .9) / .9);
  }
}

// ——— 4: the Imperial Guard ———
function guardsShot(t) {
  const u = eio(seg(t, K.pull[0], K.pull[1]));
  cam(lerp(1.5, .95, u), 540, lerp(1240, 1090, u), t);
  parade(g, t);
  for (const [x, blink] of [[250, 21.0], [830, 22.9]]) {
    const o = { x, y: 1610, k: 1.75, cost: GRENADIER, hat: 'bearskin', face: { mouth: 'flat', brows: 'up', eyes: Math.abs(t - blink) < .08 ? 'closed' : undefined }, arms: [{ x: -96, y: -220, bend: -10 }, { x: 96, y: -220, bend: 10 }] };
    figure(o);
    const h = toWorld(o, { x: x < 540 ? -96 : 96, y: -220 }); T.stroke([[h[0], h[1] + 30], [h[0], h[1] - 520]], 12, { line: '#5C3519' }); T.stroke([[h[0], h[1] - 520], [h[0], h[1] - 600]], 6, { line: '#9AA3AB' });
  }
  const lk = t < K.lookL - .1 ? { look: .3, lookY: 0 } : t < K.lookR - .1 ? { look: -1, lookY: -1 } : { look: 1, lookY: -1 };
  const n = { x: 540, y: 1610, k: 1.3, cost: NAPOLEON, hat: 'bicorne', arms: [P.hipL, P.chest], face: { mouth: t < K.lookL ? 'smile' : 'o', brows: t < K.lookL ? 'up' : 'worried', ...lk } };
  figure(n);
  if (t > K.lookR + .4) { const d = seg(t, K.lookR + .4, K.lookR + 1.2); T.shape(T.spline([[620, 960 + d * 60], [632, 990 + d * 60], [620, 1004 + d * 60], [608, 990 + d * 60]], true, 4), { fill: '#8CC8F0', lw: 4 }); }
}

// ——— captions (burned in, auto-fit to the safe width) ———
function caption(lines, t, t0) {
  const pop = back(seg(t, t0, t0 + .25), 2.2);
  g.setTransform(1, 0, 0, 1, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle';
  let size = 76; g.font = `${size}px Shrikhand`;
  const wmax = Math.max(...lines.map(l => g.measureText(l).width)); if (wmax > 940) { size = Math.floor(76 * 940 / wmax); g.font = `${size}px Shrikhand`; }
  lines.forEach((l, i) => {
    const y = 250 + i * 76 * 1.18; g.save(); g.translate(540, y); g.scale(.6 + .4 * pop, .6 + .4 * pop);
    g.lineJoin = 'round'; g.lineWidth = 16; g.strokeStyle = '#16120F'; g.fillStyle = '#16120F'; g.fillText(l, 5, 7); g.strokeText(l, 0, 0);
    g.fillStyle = i === lines.length - 1 && lines.length > 1 ? '#FFD54A' : '#FFFDF8'; g.fillText(l, 0, 0); g.restore();
  });
}
function endPlate(t) {
  const u = back(seg(t, END[0], END[0] + .3), 2);
  g.setTransform(1, 0, 0, 1, 0, 0); g.save(); g.translate(540, 1660); g.scale(u, u);
  g.fillStyle = 'rgba(22,18,15,.88)'; g.beginPath(); g.roundRect(-430, -130, 860, 260, 36); g.fill();
  g.strokeStyle = '#FFD54A'; g.lineWidth = 6; g.beginPath(); g.roundRect(-414, -114, 828, 228, 28); g.stroke();
  g.font = '74px Shrikhand'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#FFFDF8'; g.fillText('FOLLOW FOR', 0, -44); g.fillStyle = '#FFD54A'; g.fillText('MORE FACTS!', 0, 46);
  g.restore();
}
const shownCaps = CAPS.filter(c => c[2][0] !== 'MYTH BUSTED!');   // the stamp says it

function drawFrame(t) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, 1080, 1920);
  const s = shotAt(t)[1];
  if (s === 'chart') chartShot(t, false); else if (s === 'inch') inchShot(t); else if (s === 'cartoon') cartoonShot(t); else if (s === 'guards') guardsShot(t); else chartShot(t, true);
  for (const [t0, t1, lines] of shownCaps) if (t >= t0 && t < t1) caption(lines, t, t0);
  if (t >= END[0]) endPlate(t);
}

window.DUR = DUR;
window.EV = buildEvents();
window.TEXTS = t => {
  const out = [];
  for (const [t0, t1, lines] of shownCaps) if (t >= t0 && t < t1) out.push({ id: lines.join(' '), text: lines.join(' '), x0: 40, y0: 180, x1: 1040, y1: 420, pass: true });   // spoken captions: timed by the voice, like subtitles
  if (t >= K.stamp && t < DUR) out.push({ id: 'stamp', text: 'MYTH BUSTED!', x0: 140, y0: 440, x1: 940, y1: 680 });
  if (t >= END[0]) out.push({ id: 'end', text: 'FOLLOW FOR MORE FACTS!', x0: 110, y0: 1530, x1: 970, y1: 1790 });
  return out;
};
window.render = t => drawFrame(Math.min(Math.max(0, t), DUR - 1e-4));
window.READY = true;
