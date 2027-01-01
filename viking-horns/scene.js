// scene.js — "The Horned Helmet Myth": 30 s vertical A5-style historical cartoon, drawn in code on ones (24 fps)
import * as T from './toon.js';
import { figure, helmet, SVEN, DESIGNER, C } from './viking.js';
import { prow, opera, longhouse, wallFront, DOOR } from './sets.js';
import { DUR, shotAt, CAPS, END, K, buildEvents } from './timeline.js';
import { clamp, lerp, seg, eio, eo, back } from '/core/lib.js';

const cv = document.getElementById('c'); cv.width = 1080; cv.height = 1920;
await document.fonts.ready;
for (const f of ['78px Shrikhand', '40px Limelight']) await document.fonts.load(f);
const g = T.init(cv);
T.S.lw = 6;
const TAU = Math.PI * 2;
const mix = (a, b, u) => ({ ...(u < .5 ? a : b), x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), bend: lerp(a.bend ?? 0, b.bend ?? 0, u) });
// keyed pose track: [[t, pose], ...], each key eased in over its own duration (default .25 s)
function track(t, keys, ease = eio) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let k = 1; k < keys.length; k++) {
    const [tb, pb, d = .25, e] = keys[k];
    if (t < tb) { const u = seg(t, tb - d, tb); return u <= 0 ? keys[k - 1][1] : mix(keys[k - 1][1], pb, (e === 'back' ? back(u, 2) : ease(u))); }
  }
  return keys[keys.length - 1][1];
}
const P = {
  rest: [{ x: -92, y: -212, bend: -14 }, { x: 92, y: -212, bend: 14 }],
  hips: [{ x: -74, y: -262, bend: 58 }, { x: 74, y: -262, bend: -58 }],
  fistL: { x: -74, y: -262, bend: 58 }, fistUp: { x: 132, y: -560, bend: 34 },
  thumb: { x: 120, y: -380, bend: 40 },
};
const toLocal = (o, wx, wy) => ({ x: (wx - o.x) / (o.k * (o.flip ? -1 : 1)), y: (wy - o.y) / o.k });
const walkLegs = (ph, amp = 1) => [0, 1].map(i => { const s = Math.sin(ph + i * Math.PI) * amp; return { x: (i ? 28 : -28) + s * 34, y: -Math.max(0, Math.cos(ph + i * Math.PI)) * 16 * amp, bend: i ? 6 : -6 }; });
const walkArms = (ph, amp = 1) => [0, 1].map(i => { const s = Math.sin(ph + (1 - i) * Math.PI) * amp; return { x: (i ? 88 : -88) + s * 30, y: -214 - Math.abs(s) * 8, bend: i ? 14 : -14 }; });

function star(x, y, r, rot, col = '#FFD54A') {
  const p = []; for (let i = 0; i < 10; i++) { const a = rot + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; p.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
  T.shape(p, { fill: col, lw: 4 });
}

// ——— Sven on the longship (shots 1 and 5) ———
function prowShot(t, plain) {
  const t0 = plain ? 24 : 0, lt = t - t0, z = lerp(1.02, 1.1, eio(seg(lt, 0, 6)));
  T.BASE.splice(0, 6, z, 0, 0, z, 540 - 560 * z, 960 - 1080 * z); T.frame(t, { amp: 0 });
  prow(g, t);
  const poseT = plain ? K.pose2 : K.pose, wind = Math.sin(t * 3.1) * .02;
  const R = track(t, [[t0, P.hips[1]], [poseT, P.fistUp, .3, 'back']]);
  let face = { mouth: 'smile', brows: 'up', look: .4 };
  if (t >= poseT - .05) face = { mouth: 'grin', brows: plain ? 'up' : 'cross', look: .6, lookY: -.4 };
  if (plain && t >= K.wink) face = { mouth: 'grin', brows: 'up', look: 0, wink: true };
  const b = Math.sin(t * Math.PI * 2 * .5) * 3;
  figure({ x: 560, y: 1470, k: 1.75, bob: b, lean: wind, cost: SVEN, helmet: plain ? 'iron' : 'horn', face, arms: [P.hips[0], R] });
  if (t >= poseT && t < poseT + .5) { const u = seg(t, poseT, poseT + .5); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, r = 60 + u * 90; T.stroke([[560 + 132 * 1.75 + Math.cos(a) * r * .5, 1470 - 560 * 1.75 + Math.sin(a) * r * .5], [560 + 132 * 1.75 + Math.cos(a) * r, 1470 - 560 * 1.75 + Math.sin(a) * r]], 6 * (1 - u) + 1, { line: '#FFF4C0' }); } }
}

// ——— 1876: the costume designer adds the horns ———
function operaShot(t) {
  const z = lerp(1.1, 1.18, eio(seg(t, 6, 12)));
  T.BASE.splice(0, 6, z, 0, 0, z, 540 - 530 * z, 960 - 1090 * z); T.frame(t, { amp: 0 });
  opera(g, t);
  const hs = [back(seg(t, K.horn1 - .15, K.horn1 + .1), 2.4), back(seg(t, K.horn2 - .15, K.horn2 + .1), 2.4)];
  const lift = eio(seg(t, K.tada - .35, K.tada));
  const D = { x: 660, y: 1500, k: 1.35, flip: true, cost: DESIGNER };
  // helmet on the stand, or held up high at the "ta-da"
  const hx = lerp(405, 470, lift), hy = lerp(1140, 930, lift);
  // arms: near arm (index 1, world-left) dabs glue on each side, then both lift the helmet
  const dab1 = toLocal(D, 322, 1100), dab2 = toLocal(D, 488, 1100), up1 = toLocal(D, hx + 60, hy + 6), up0 = toLocal(D, hx - 60, hy + 6), brush = toLocal(D, 680, 1180);
  const A1 = track(t, [[6, { ...brush, bend: -10 }], [6.9, { x: brush.x, y: brush.y - 40, bend: -20 }, .3], [K.horn1, { ...dab1, bend: -30 }, .45], [8.0, { ...brush, bend: -10 }, .35], [K.horn2, { ...dab2, bend: -30 }, .4], [9.0, { ...brush, bend: -10 }, .3], [K.tada, { ...toLocal(D, hx, hy + 30), bend: -40 }, .35]]);
  const A0 = { x: 72, y: -262, bend: -58 };   // far hand stays on the hip; the near arm raises the helmet
  let face = { mouth: 'smile', brows: 'up', look: .8, lookY: .3 };
  if (t > 7.0 && t < 9.1) face = { mouth: 'o', brows: 'cross', look: 1, lookY: .4 };
  if (t >= K.tada - .2) face = { mouth: 'grin', brows: 'up', look: .7, lookY: -.6 };
  figure({ ...D, arms: [A0, A1], face, bob: Math.sin(t * Math.PI) * 2 });
  helmet('bare', hx, hy, 0, 1.0, hs);
  if (t >= K.tada - .1) for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + t * 2, r = 150 + Math.sin(t * 6 + i) * 16, s = 14 + 8 * Math.sin(t * 9 + i * 2); star(hx + Math.cos(a) * r, hy - 40 + Math.sin(a) * r * .7, s, t * 3 + i); }
}

// ——— the longhouse door (shots 3 and 4) ———
function doorShot(t) {
  const z = 1.25; T.BASE.splice(0, 6, z, 0, 0, z, 540 - 600 * z, 960 - 1180 * z); T.frame(t, { amp: 0 });
  longhouse(g, t);
  const D = DOOR, dc = (D.x0 + D.x1) / 2;
  let o = { x: 300, y: 1500, k: 1.35, cost: SVEN, helmet: 'horn', face: { mouth: 'smile', brows: 'up', look: .8 } };
  let ironOnBarrel = t < K.reach[1], held = null, inside = 0, flying = null, bonkFx = 0;
  if (t < K.walk[1]) {
    const u = seg(t, K.walk[0], K.walk[1]), ph = (t - K.walk[0]) * 2.5 * TAU;
    o = { ...o, x: lerp(300, dc, u), legs: walkLegs(ph), arms: walkArms(ph), bob: -Math.abs(Math.sin(ph)) * 6 };
  } else if (t < K.back[0]) {
    const u = eio(seg(t, K.stepIn[0], K.stepIn[1])), ph = (t - K.turn[0]) * 2.5 * TAU;
    o = { ...o, x: dc, view: t >= K.turn[0] + .15 ? 'back' : 'front', k: lerp(1.35, 1.15, u), y: lerp(1500, 1470, u), legs: walkLegs(ph, .6), arms: walkArms(ph, .6) };
  } else if (t < 18.0) {
    const u = eo(seg(t, K.back[0], K.back[1])), dz = t >= K.dizzy[0];
    o = { ...o, x: dc - 40 * u, view: t < K.back[0] + .25 ? 'back' : 'front', k: lerp(1.15, 1.38, u), y: lerp(1470, 1510, u), lean: dz ? Math.sin(t * 5) * .08 : -u * .1,
      face: dz ? { mouth: 'wavy', brows: 'worried', eyes: 'spiral' } : { mouth: 'o', brows: 'worried' }, arms: [{ x: -110, y: -250, bend: 30 }, { x: 110, y: -250, bend: -30 }] };
    bonkFx = 1 - seg(t, K.bonk, K.bonk + .45);
  } else {
    // shot 4: step left, swap helmets, walk in
    const sx = lerp(dc - 40, 560, eio(seg(t, 18.0, 18.3)));
    o = { ...o, x: sx, y: 1510, k: 1.38, face: { mouth: 'flat', brows: 'cross', look: -.3 } };
    const L = (wx, wy) => toLocal(o, wx, wy);
    let A = [P.rest[0], P.rest[1]];
    if (t < K.toss[0]) {   // grab the horned helmet and lift it off
      const u = eio(seg(t, K.liftOff[0], K.liftOff[1])), hy = lerp(-440, -580, u);
      A = [{ x: -66, y: hy + 6, bend: 40 }, { x: 66, y: hy + 6, bend: -40 }]; o.helmet = null; held = ['horn', 0, hy, 0];
      if (t < K.liftOff[0]) { A = [mix(P.rest[0], { x: -66, y: -434, bend: 40 }, eio(seg(t, 18.0, K.liftOff[0]))), mix(P.rest[1], { x: 66, y: -434, bend: -40 }, eio(seg(t, 18.0, K.liftOff[0])))]; o.helmet = 'horn'; held = null; }
    } else if (t < K.reach[0]) {   // toss it away to the left
      const u = seg(t, K.toss[0], K.toss[1]);
      A = [{ x: -96, y: -230, bend: -14 }, u < .35 ? { x: 40, y: -600, bend: -20 } : { x: -150, y: -470, bend: 30 }]; o.helmet = null;
      o.face = { mouth: 'grin', brows: 'cross', look: -.8 };
      if (u < .35) held = ['horn', 40, -650, 0];
      else flying = [lerp(o.x - 150 * 1.38, -260, (u - .35) / .65), lerp(1500 - 650 * 1.38, 1250, (u - .35) / .65) - Math.sin((u - .35) / .65 * Math.PI) * 260, (u - .35) * 14];
    } else if (t < K.putOn[1]) {   // reach for the iron helmet on the barrel, put it on
      const bar = L(300, 1300), u = eio(seg(t, K.reach[0], K.reach[1])), w = eio(seg(t, K.putOn[0], K.putOn[1]));
      o.lean = -.12 * u * (1 - w); o.helmet = null; o.face = { mouth: 'smile', brows: 'up', look: -1, lookY: .5 };
      const hand = t < K.reach[1] ? mix(P.rest[0], { ...bar, bend: -30 }, u) : mix({ ...bar, bend: -30 }, { x: -62, y: -440, bend: 40 }, w);
      A = [hand, t < K.reach[1] ? P.rest[1] : mix(P.rest[1], { x: 62, y: -440, bend: -40 }, w)];
      if (t >= K.reach[1]) held = ['iron', lerp(bar.x + 40, 0, w), lerp(bar.y - 30, -420, w), 0];
    } else {   // thumbs up, turn, walk in through the low door
      o.helmet = 'iron'; o.face = { mouth: 'grin', brows: 'up', look: .2 };
      A = [P.rest[0], track(t, [[K.putOn[1], P.rest[1]], [K.nod, P.thumb, .25, 'back'], [K.turn2[0], P.thumb], [K.turn2[1], P.rest[1], .3]])];
      if (t >= K.turn2[0]) {
        const u = eio(seg(t, K.turn2[0], K.walkIn[1])), ph = (t - K.turn2[0]) * 2.5 * TAU;
        o = { ...o, view: t >= K.turn2[0] + .15 ? 'back' : 'front', x: lerp(560, dc, eio(seg(t, K.turn2[0], K.walkIn[0] + .4))), k: lerp(1.38, .95, u), y: lerp(1510, 1440, u), legs: walkLegs(ph, .7) };
        A = walkArms(ph, .7); inside = seg(t, K.walkIn[0] + .5, K.walkIn[1]);
      }
    }
    o.arms = A;
    if (held) { const [ty, lx, ly, r] = held; const hw = [o.x + lx * o.k, o.y + ly * o.k]; o.after = () => helmet(ty, hw[0], hw[1], r, o.k); }
  }
  // the iron helmet waiting on the barrel
  if (ironOnBarrel) helmet('iron', 300, 1290, 0, 1.0);
  figure(o);
  if (o.after) o.after();
  if (inside > 0) { wallFront(g); T.shape([[D.x0, D.top], [D.x1, D.top], [D.x1, D.base], [D.x0, D.base]], { fill: '#1E140E', stroke: false, alpha: Math.min(1, inside * 1.2) }); }
  if (flying) helmet('horn', flying[0], flying[1], flying[2], 1.38);
  if (bonkFx > 0) for (const s of [-1, 1]) { const x = dc + s * 150, y = 1470 - 500 * 1.15; for (let i = 0; i < 5; i++) star(x + Math.cos(i * 1.26) * 50 * (1.2 - bonkFx), y + Math.sin(i * 1.26) * 50 * (1.2 - bonkFx), 16 * bonkFx + 4, i); }
  if (t >= K.dizzy[0] && t < 18.0) { const hx = o.x, hy = o.y - 470 * o.k - 110; for (let i = 0; i < 4; i++) { const a = t * 5 + i * TAU / 4; star(hx + Math.cos(a) * 110, hy + Math.sin(a) * 26, 18, a); } }
}

// ——— captions (burned in) ———
function caption(lines, t, t0) {
  const pop = back(seg(t, t0, t0 + .25), 2.2), size = 76;
  g.setTransform(1, 0, 0, 1, 0, 0); g.font = `${size}px Shrikhand`; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((l, i) => {
    const y = 250 + i * size * 1.18; g.save(); g.translate(540, y); g.scale(.6 + .4 * pop, .6 + .4 * pop);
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

function drawFrame(t) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, 1080, 1920);
  const s = shotAt(t)[1];
  if (s === 'prow') prowShot(t, false); else if (s === 'opera') operaShot(t); else if (s === 'door') doorShot(t); else prowShot(t, true);
  for (const [t0, t1, lines] of CAPS) if (t >= t0 && t < t1) caption(lines, t, t0);
  if (t >= END[0]) endPlate(t);
}

window.DUR = DUR;
window.EV = buildEvents();
window.TEXTS = t => {
  const out = [];
  for (const [t0, t1, lines] of CAPS) if (t >= t0 && t < t1) out.push({ id: lines.join(' '), text: lines.join(' '), x0: 40, y0: 180, x1: 1040, y1: 420 });
  if (t >= END[0]) out.push({ id: 'end', text: 'FOLLOW FOR MORE FACTS!', x0: 110, y0: 1530, x1: 970, y1: 1790 });
  return out;
};
window.render = t => drawFrame(Math.min(Math.max(0, t), DUR - 1e-4));
window.READY = true;
