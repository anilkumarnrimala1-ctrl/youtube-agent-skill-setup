// scene.js — the film: camera per shot, octopus acting on twos, living seabed, title cards, iris, end card
import * as T from './toon.js';
import { P, glove, ribbon } from './chars.js';
import { fatTitle } from './ui.js';
import { octo, IDLE, ROOTS, EYE, GLOVE_K, paddle, lemon, tag } from './octo.js';
import { makeFilm, post, FW, FH } from './film.js';
import { paintSea, camBase, drawBG, FLOOR_Y } from './bg.js';
import { DUR, BEAT, SHOTS, shotAt, CUTS, CARDS, K, buildEvents } from './timeline.js';
import { clamp, lerp, seg, ss, eio, eo, ei, back, spring, hash, TAU } from '/core/lib.js';

const Q = new URLSearchParams(location.search);
const cv = document.getElementById('c'); cv.width = FW; cv.height = FH;
await document.fonts.ready;
for (const f of ['62px "IM Fell English SC"', '150px Shrikhand', '64px Limelight']) await document.fonts.load(f);
const F = makeFilm(cv); T.init(F.scene);
const SEA = paintSea(); T.init(F.scene);

const O = [540, FLOOR_Y];                     // octopus origin in the world
const EYE_W = [O[0] + EYE.L[0], O[1] + EYE.L[1]];
const STAGE = { x: 540, y: 1150, z: 1 };

// ——— time helpers ———
const twos = t => Math.floor(t * 12 + 1e-6) / 12;            // characters on twos
const frozen = t => (t >= K.stop[0] && t < K.stop[1]) ? K.stop[0] : t;   // band stop: everything holds
const beats = t => t / BEAT;
const breath = t => Math.cos(TAU * beats(t));                 // +1 stretched on the beat, −1 squashed on the off-beat
const pulse = (t, off = 0) => { const f = ((beats(t) + off) % 1 + 1) % 1; return Math.exp(-f * 7); };
const lerpCam = (a, b, u) => ({ x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), z: lerp(a.z, b.z, u) });

// ——— camera (smooth, on ones) ———
function camAt(t) {
  t = frozen(t);
  const s = shotAt(t)[1];
  if (s === 'eye') { const eye = { x: EYE_W[0], y: EYE_W[1], z: 3.0 }; return lerpCam(eye, STAGE, eio(seg(t, K.pullBack[0], K.pullBack[1]))); }
  if (s === 'stage') return STAGE;
  if (s === 'face') return { x: 540, y: 1102, z: 2.3 };
  if (s === 'hearts') return t < 15.2 ? lerpCam({ x: 540, y: 1060, z: 1.5 }, { x: 540, y: 950, z: 2.3 }, eio(seg(t, 11.3, 14.8))) : lerpCam({ x: 540, y: 950, z: 2.3 }, { x: 540, y: 1180, z: 1.0 }, eio(seg(t, 15.2, 16.0)));
  if (s === 'blue') return { x: lerp(540, 572, eio(seg(t, 23.7, 24.6))), y: 1130, z: 1.05 };
  if (s === 'why') return lerpCam({ x: 560, y: 1060, z: 1.38 }, { x: 560, y: 1040, z: 1.48 }, ss(seg(t, 27.6, 31.6)));
  return { x: 540, y: 1100, z: 2.2 };
}

// ——— arm poses ———
const idleArm = (i, ct) => {
  const b = breath(ct), a = IDLE[i], s = i < 4 ? -1 : 1;
  return { ...a, x: a.x + Math.sin(ct * Math.PI + i * 1.3) * 7, y: a.y - Math.max(0, b) * 5, hand: 'open', rot: s < 0 ? Math.PI - .15 : .15 };
};
const mixArm = (a, b, u) => ({ ...(u < .5 ? a : b), x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), bend: lerp(a.bend ?? 0, b.bend ?? 0, u), rot: lerp(a.rot ?? 0, b.rot ?? 0, u) });
// track: [[t, pose|fn(i,ct)], ...] with ease per key ('back' for pops)
function track(i, ct, keys) {
  const P_ = k => typeof k[1] === 'function' ? k[1](i, ct) : k[1] === 'idle' ? idleArm(i, ct) : { ...k[1] };
  if (ct <= keys[0][0]) return P_(keys[0]);
  for (let k = 0; k < keys.length - 1; k++) {
    const a = keys[k], b = keys[k + 1];
    if (ct < b[0]) {
      const d = b[2] ?? .25, u = seg(ct, b[0] - d, b[0]);
      const e = (b[3] || 'eio') === 'back' ? back(u, 2.2) : eio(u);
      return u <= 0 ? P_(a) : mixArm(P_(a), P_(b), e);
    }
  }
  return P_(keys[keys.length - 1]);
}
const up = (x, y, rot, prop, bend = 0, hand = 'fist') => ({ x, y, rot, prop, bend, hand });
const pad = d => (x, y, a) => paddle(x + Math.cos(a) * 6, y + Math.sin(a) * 6 + 4, d, 1.55);
const bot = (x, y) => lemon(x + 2, y + 22, 1.5);
const cu = (x, y) => tag(x, y - 22, '2/3', 1.4);
const fe = (x, y) => tag(x, y - 18, '1/3', 1.15);

function armsAt(ct) {
  const arms = [];
  for (let i = 0; i < 8; i++) arms.push(idleArm(i, ct));
  // count 1-2-3 (arms 5, 6, 7 pop up with paddles), down again before the hearts
  const C = [[1, -322, -770, -1.75, -60], [6, 336, -730, -1.4, 60], [7, 456, -560, -1.1, 70]];
  C.forEach(([i, x, y, r, bend], n) => {
    const tU = K.count[n];
    arms[i] = track(i, ct, [[0, 'idle'], [tU, up(x, y, r, pad(['1', '+8', '=9'][n]), bend), .22, 'back'], [10.7, up(x, y, r, pad(['1', '+8', '=9'][n]), bend)], [11.0, 'idle', .3]]);
  });
  // hearts: "ta-da" with arm 1, then arm 7 points at the big heart
  if (ct >= 11.0) arms[1] = track(1, ct, [[11.0, 'idle'], [11.6, 'idle'], [12.0, { x: -312, y: -660, bend: -60, hand: 'open', rot: -2.3 }, .3, 'back'], [15.2, { x: -312, y: -660, bend: -60, hand: 'open', rot: -2.3 }], [15.5, 'idle', .3], [23.6, 'idle'],
    [23.8, { x: -452, y: -470, bend: -50, hand: 'open', rot: Math.PI - .3 }, .2, 'back'], [27.3, { x: -452, y: -470, bend: -50, hand: 'open', rot: Math.PI - .3 }], [27.6, 'idle', .3], [28.1, up(-300, -600, -1.8, fe, -60), .3, 'back'], [31.4, up(-300, -600, -1.8, fe, -60)], [31.6, 'idle', .2]]);
  // the bottle (arm 2): reaches out of frame, comes back holding it
  if (ct >= 20.2 && ct < 31.6) arms[0] = track(0, ct, [[20.2, 'idle'], [20.7, { x: -520, y: -300, bend: -40, hand: 'open', rot: Math.PI }, .35], [K.bottle, up(-300, -730, -1.65, bot, -60), .3, 'back'], [23.6, up(-300, -730, -1.65, bot, -60)],
    [23.8, up(-372, -660, -1.85, bot, -70), .2, 'back'], [27.3, up(-372, -660, -1.85, bot, -70)], [27.6, 'idle', .3]]);
  // the shrug: every arm out, palms open (23.8)
  const SHRUG = { 2: [-300, -330, -50, Math.PI - .3], 3: [-246, -210, -30, Math.PI - .2], 4: [246, -210, 30, .2], 5: [310, -330, 50, .3], 6: [372, -620, 60, -.5], 7: [452, -440, 70, -.15] };
  for (const [k, [x, y, bend, rot]] of Object.entries(SHRUG)) {
    const i = +k; if (ct < 23.4 || ct > 27.7) continue;
    const pose = { x, y, bend, rot, hand: 'open' };
    arms[i] = track(i, ct, [[23.4, 'idle'], [K.shrug, pose, .2 + i * .015, 'back'], [27.3, pose], [27.6, 'idle', .3]]);
  }
  // the why: arm 5 holds up Cu
  if (ct >= 27.6 && ct < 31.6) arms[6] = track(6, ct, [[27.6, 'idle'], [K.tag, up(300, -560, -1.35, cu, 60), .3, 'back']]);
  return arms;
}

// ——— face and body ———
function faceAt(ct) {
  let eyes = { lx: 0, ly: 0 }, mouth = { type: 'smile' }, brows = null;
  if (ct < 1.5) { if (ct >= K.blink && ct < K.blink + .17) eyes.lid = ct < K.blink + .083 ? 1 : .55; }
  else if (ct < 4.5) eyes = { lx: .1, ly: -.75 };
  else if (ct < 6.0) { brows = 'up'; mouth = { type: 'smile' }; }
  else if (ct < 9.0) { eyes = { lx: .75, ly: -.7 }; mouth = { type: 'grin' }; brows = 'up'; }
  else if (ct < 11.0) { eyes = { type: 'wide', lx: 0, ly: 0 }; mouth = { type: 'beam', open: .8 }; brows = 'up'; }
  else if (ct < 11.45) { eyes = { type: 'squeeze' }; mouth = { type: 'pucker' }; }
  else if (ct < 12.0) { eyes = { type: 'wide', ly: -1 }; mouth = { type: 'o' }; brows = 'up'; }
  else if (ct < K.point) { eyes = { lx: 0, ly: -1 }; mouth = { type: 'grin' }; brows = 'up'; }
  else if (ct < 20.0) { eyes = { lx: .55, ly: -1 }; mouth = { type: 'smile' }; brows = 'up'; }
  else if (ct < 20.3) { eyes = { type: 'squeeze' }; mouth = { type: 'wavy' }; }
  else if (ct < K.bottle) { eyes = { lx: -.8, ly: 0 }; mouth = { type: 'smile' }; }
  else if (ct < K.bottle + .5) { eyes = { lx: -.8, ly: -.75 }; mouth = { type: 'o' }; brows = 'up'; }
  else if (ct < 23.6) { eyes = { type: 'squeeze' }; mouth = { type: 'wavy' }; }
  else if (ct < 27.6) { eyes = { lx: 0, ly: .15, lid: .42 }; mouth = { type: 'flat' }; brows = 'flat'; }
  else if (ct < 31.6) { eyes = { lx: .8, ly: -.8 }; mouth = { type: 'grin' }; brows = 'up'; }
  else { eyes = { L: { lx: .1, ly: 0 }, R: ct >= K.wink ? { type: 'happy' } : { lx: .1 } }; mouth = { type: 'grin' }; brows = ct >= K.wink ? 'up' : null; }
  return { eyes, mouth, brows };
}
function bodyAt(ct) {
  const b = breath(ct);
  let sx = 1 - b * .06 * .6, sy = 1 + b * .06;
  const sp = (t0, amt) => { if (ct >= t0 && ct < t0 + 1.2) { const s = 1 - spring(ct - t0, 9, .32); sy += amt * s; sx -= amt * .6 * s; } };
  if (ct >= K.crouch && ct < K.doorOpen + .05) { const u = eo(seg(ct, K.crouch, K.crouch + .2)); sy = lerp(sy, .82, u); sx = lerp(sx, 1.12, u); }
  sp(K.doorOpen + .05, .14);    // snap up
  sp(K.facePop, .1);
  sp(K.slam, -.12);
  sp(K.shrug, .08);
  sp(K.bottle, .05);
  return { sx, sy };
}

// ——— living seabed: seaweed and bubbles (on twos, breathing) ———
const WEEDS = [[24, 430, 0], [96, 520, 1], [150, 360, 2], [930, 470, 3], [1000, 560, 4], [1060, 380, 5]];
function seaweed(ct) {
  for (const [x, h, i] of WEEDS) {
    const c = [];
    for (let k = 0; k <= 10; k++) { const u = k / 10; c.push([x + Math.sin(beats(ct) * Math.PI / 2 + i + u * 2.4) * 34 * u + Math.cos(i * 2) * 20 * u, FLOOR_Y + 30 - u * h * (1 + breath(ct) * .03)]); }
    T.shape(ribbon(T.spline(c, false, 4), 30, 9), { fill: i % 2 ? P.dmid : P.mid, lw: T.S.lw * .8 });
  }
}
function bubbles(ct, t) {
  if (t >= K.stop[0] && t < K.stop[1]) ct = K.stop[0];
  for (let i = 0; i < 16; i++) {
    const sp = 120 + hash(i * 3.7) * 130, ph = hash(i * 9.1) * 1800, y = FLOOR_Y + 40 - ((ct * sp + ph) % 1700), x = 40 + hash(i * 5.3) * 1000 + Math.sin(ct * 3 + i) * 12, r = 7 + hash(i * 1.9) * 10;
    T.shape(T.ell(x, y, r, r), { fill: P.white, lw: T.S.lw * .45, shade: () => T.shape(T.ell(x + r * .35, y + r * .35, r * .55, r * .55), { fill: P.pale, stroke: false, boil: 0 }) });
  }
}

// ——— title card (fact lines) ———
const CARD_SIZE = 62;
function card(g, lines, place) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  g.font = `${CARD_SIZE}px "IM Fell English SC"`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const lh = CARD_SIZE * 1.28, tw = Math.max(...lines.map(l => g.measureText(l).width));
  const w = Math.min(1010, tw + CARD_SIZE * 1.8), h = lines.length * lh + CARD_SIZE * 1.15;
  const cx = 540, cy = place === 'top' ? 300 : 1640, x0 = cx - w / 2, y0 = cy - h / 2;
  g.fillStyle = 'rgba(12,11,10,.93)'; g.beginPath(); g.roundRect(x0, y0, w, h, 14); g.fill();
  g.strokeStyle = P.paper; g.lineWidth = 3; g.beginPath(); g.roundRect(x0 + 10, y0 + 10, w - 20, h - 20, 10); g.stroke();
  g.lineWidth = 1.4; g.beginPath(); g.roundRect(x0 + 17, y0 + 17, w - 34, h - 34, 8); g.stroke();
  for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    const ax = sx > 0 ? x0 + 17 : x0 + w - 17, ay = sy > 0 ? y0 + 17 : y0 + h - 17;
    g.fillStyle = P.paper; g.beginPath(); g.arc(ax + sx * 10, ay + sy * 10, 4, 0, 7); g.fill();
    g.lineWidth = 1.8; g.beginPath(); g.arc(ax + sx * 10, ay + sy * 10, 9.5, 0, 7); g.stroke();
  }
  g.fillStyle = P.paper;
  lines.forEach((l, k) => g.fillText(l, cx, cy + (k - (lines.length - 1) / 2) * lh + 3));
  g.restore();
  return [x0, y0, x0 + w, y0 + h];
}
const hop = (t, n) => i => { const ct = twos(t), f = ((beats(ct) - i * .09) % 1 + 1) % 1; return -26 * Math.exp(-f * 9) * (n ? 1 : 0); };

// ——— iris: black outside a circle (screen space) ———
function iris(g, cx, cy, r) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.beginPath(); g.rect(0, 0, FW, FH); g.arc(cx, cy, Math.max(0, r), 0, TAU, true); g.fill('evenodd'); g.restore();
}
const toScreen = (cam, wx, wy) => [540 + (wx - cam.x) * cam.z, 960 + (wy - cam.y) * cam.z];

// ——— one frame ———
function drawScene(t) {
  const sg = F.sg; sg.setTransform(1, 0, 0, 1, 0, 0); sg.fillStyle = '#000'; sg.fillRect(0, 0, FW, FH);
  const ft = frozen(t), ct = twos(ft), shot = shotAt(t)[1];
  if (shot === 'card') { endCard(sg, t); return; }
  const cam = camAt(t);
  drawBG(sg, SEA, cam);
  T.BASE.splice(0, 6, ...camBase(cam)); T.frame(ct);
  seaweed(ct); bubbles(ct, t);
  const arms = armsAt(ct), face = faceAt(ct), body = bodyAt(ct);
  let door = 0;
  if (ct >= K.doorOpen && ct < K.slam) door = back(seg(ct, K.doorOpen, K.doorOpen + .25), 1.6);
  const pu = ct >= K.heartsOn && !(ct >= K.stop[0] && ct < K.stop[1]) ? { big: pulse(ct), small: pulse(ct, .5) } : { big: 0, small: 0 };
  // the end: arm 7 reaches for the iris edge
  let irisR = null, irisC = null, grabAt = null;
  if (shot === 'end') {
    irisC = toScreen(cam, EYE_W[0], EYE_W[1]);
    irisR = lerp(1050, 0, eio(seg(t, K.irisShut[0], K.irisShut[1])));
    if (ct >= K.grab - .2) {
      const a = -.62, ex = irisC[0] + Math.cos(a) * (irisR + 14), ey = irisC[1] + Math.sin(a) * (irisR + 14);
      const lx = (ex - 540) / cam.z + cam.x - O[0], ly = (ey - 960) / cam.z + cam.y - O[1];
      const reach = eo(seg(ct, K.grab - .2, K.grab));
      const tgt = { x: lerp(arms[7].x, lx, reach), y: lerp(arms[7].y, ly, reach), bend: 40, hand: 'grab', rot: a + Math.PI * .15, front: true };
      arms[7] = tgt; grabAt = tgt;
    }
  }
  const mini = Array(8).fill(0);
  [3, 4, 2, 5, 1, 6, 0, 7].forEach((a, n) => { mini[a] = back(seg(ct, 15.6 + n * .25, 15.8 + n * .25), 2.2); });
  octo({ x: O[0], y: O[1], ...body, t: ct, arms, eyes: face.eyes, mouth: face.mouth, brows: face.brows, door, pulse: pu, mini, miniPulse: pu.small });
  // iris in (start) / out (end)
  if (shot === 'eye' && t < K.irisOpen[1]) iris(sg, 540, 960, t < K.irisOpen[0] ? 0 : lerp(0, 1250, eo(seg(t, K.irisOpen[0], K.irisOpen[1]))));
  if (irisR != null) {
    iris(sg, irisC[0], irisC[1], irisR);
    if (grabAt) { T.BASE.splice(0, 6, ...camBase(cam)); T.frame(ct); T.translate(O[0], O[1]); T.scale(body.sx, body.sy); glove(grabAt.x, grabAt.y, grabAt.rot, 'grab', GLOVE_K, { flip: false }); }
  }
  // titles and cards
  if (t >= K.title[0] && t < K.title[1]) { fatTitle(sg, 'DID YOU', 540, 250, 150, { bounce: hop(t, 1) }); fatTitle(sg, 'KNOW?', 540, 420, 150, { bounce: hop(t, 1) }); }
  if (Q.get('nosub') !== '1') for (const [t0, t1, lines, place] of CARDS) if (t >= t0 && t < t1) card(sg, lines, place);
}
function endCard(sg, t) {
  sg.fillStyle = '#141311'; sg.fillRect(0, 0, FW, FH);
  sg.strokeStyle = P.paper; sg.lineWidth = 4; sg.beginPath(); sg.roundRect(90, 560, 900, 760, 24); sg.stroke();
  sg.lineWidth = 1.6; sg.beginPath(); sg.roundRect(104, 574, 872, 732, 18); sg.stroke();
  fatTitle(sg, 'THE END', 540, 860, 190, { bounce: hop(t, 1) });
  sg.save(); sg.fillStyle = P.paper; sg.font = '64px Limelight'; sg.textAlign = 'center'; sg.textBaseline = 'middle';
  sg.fillText('FOLLOW FOR', 540, 1100); sg.fillText('MORE FACTS', 540, 1190); sg.restore();
}

window.DUR = DUR;
window.EV = buildEvents();
window.TEXTS = t => {
  const out = [];
  if (t >= K.title[0] && t < K.title[1]) out.push({ id: 'title', text: 'DID YOU KNOW?', x0: 100, y0: 140, x1: 980, y1: 520 });
  for (const [t0, t1, lines, place] of CARDS) if (t >= t0 && t < t1) out.push({ id: lines.join(' '), text: lines.join(' '), x0: 40, y0: place === 'top' ? 180 : 1520, x1: 1040, y1: place === 'top' ? 420 : 1760 });
  if (t >= K.endCard[0]) out.push({ id: 'end', text: 'THE END FOLLOW FOR MORE FACTS', x0: 90, y0: 560, x1: 990, y1: 1320 });
  return out;
};
window.render = t => {
  t = Math.min(Math.max(0, t), DUR - 1e-4);
  drawScene(t);
  const f = Math.round(t * 24), jump = CUTS.some(c => Math.round(c * 24) === f) ? 3 : 0;
  post(F, t, { jump });
};
window.READY = true;
