// main.js — "Napoleon vs the Rabbits" (1807). 3D meadow + flat stick actors, a cut every ~2 s, 1–2-word captions.
import * as THREE from 'three';
import { makeStage, shoot, shadowFocus, easeOut, cutKick } from './engine/world.js';
import { person, rabbit, drawPerson, drawRabbit, Actor, walk } from './engine/stick.js';
import { chunks, drawCaption } from './engine/caps.js';
import { buildSet, H, CAGES, CARRIAGE } from './set.js';

await document.fonts.load('900 40px "Inter Display"');
const [DURS, WORDS] = await Promise.all(['voice/dur.json', 'voice/words.json'].map(f => fetch(f).then(r => r.json())));
const START = {}; { let t = .3; for (const k of Object.keys(DURS)) { START[k] = +t.toFixed(2); t += DURS[k] + .3; } }
const VO = Object.entries(START).map(([id, t]) => ({ id, t, d: DURS[id] }));
const CAPS = chunks(VO, WORDS);
const L = k => START['l' + k];
const DUR = +(L(11) + DURS.l11 + .5).toFixed(2), OPEN = L(4) + .5, OUT = L(5), FLEE = L(9), INCAR = L(9) + 3.1;

const S = makeStage(1080, 1920, { exposure: 1.05 }); S.ticks = [];
S.bloom.strength = .25; S.bloom.threshold = .97;
const SET = buildSet(S);
const ov = document.getElementById('ov').getContext('2d');
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, u) => a + (b - a) * u;
const ease = u => (u = clamp(u), u * u * (3 - 2 * u));
const V = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
const P = c => new Actor(person(S), drawPerson, c);
const onH = (x, z, d = 0) => [x, H(x, z) + d, z];

// ——— cast ———
const nap = P({ tunic: '#8a8f96', belt: '#e8e4da', hat: 'bicorne', head: 86, wide: 160 });
const berthier = P({ tunic: '#24346e', belt: '#e8e4da', hat: 'bicorne', hatCol: '#2a2a32', moustache: '#4a3020', head: 82 });
const GUARD = { tunic: '#2a3a8a', belt: '#f2f2f2', hat: 'shako', plume: '#c8302a', moustache: '#2a2a2a' };
const guards = [0, 1, 2].map(i => P({ ...GUARD, head: 82 + i * 3, moustache: ['#2a2a2a', null, '#6a4a2a'][i] }));
const RM = [0, 1, 2].map(k => new Actor(rabbit(S), (g, _, p) => drawRabbit(g, p)));
const COLS = ['#c9b8a0', '#f2f0ea', '#8a6a4a'];
const bun = []; for (let i = 0; i < 96; i++) bun.push(i < 3 ? RM[i].f : rabbit(S, { shared: RM[i % 3].f }));
const flats = [nap, berthier, ...guards, ...RM].map(a => a.f).concat(bun.slice(3));

// rabbits: each starts in a cage, leaves at its own moment and runs to its own spot in a ring around Napoleon
const R = (() => { let s = 23; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const B = bun.map((_, i) => ({ sx: CAGES[0] + .8 + R() * 1.2, sz: CAGES[1] + R() * (CAGES[2] - CAGES[1]), t0: OUT + .1 + R() * 1.6 + (i % 3) * .15,
  a: R() * 6.283, r: .55 + Math.sqrt(R()) * 3.4, lag: .15 + R() * .7, ph: R() * 6.283 }));
// Napoleon's spot over time: centre of the meadow, then the dash to the carriage door
const DOORPT = [CARRIAGE[0] + .7, CARRIAGE[1] + 1.4];
const napAt = t => t < FLEE ? [0, 0] : V([0, 0], DOORPT, ease((t - FLEE) / 3.0));
const ringAt = (b, t, hook) => { const [nx, nz] = napAt(hook ? 0 : t - b.lag), w = Math.sin(t * 1.5 + b.ph) * .35;
  return [nx + Math.cos(b.a + w) * b.r, nz + Math.sin(b.a + w) * b.r * .8]; };

function stage(t) {
  const hook = t >= 2.4 && t < L(2);
  // —— rabbits ——
  bun.forEach((f, i) => {
    const b = B[i]; let p = null, y = 0;
    if (hook) p = ringAt(b, t, true);
    else if (t >= L(3) + 1.7 && t < b.t0) p = [b.sx, b.sz];
    else if (t >= b.t0 && t < INCAR + 2.3) {
      const g = ringAt(b, t), dx = g[0] - b.sx, dz = g[1] - b.sz, u = clamp((t - b.t0) * 6.5 / Math.hypot(dx, dz));
      p = [b.sx + dx * u, b.sz + dz * u];
      if (i < 7 && t >= L(10)) {   // the boldest seven hop into the carriage
        const v = clamp((t - L(10) - i * .22) / .5); if (v >= 1) return f.m.visible = false;
        const s = [DOORPT[0] + 1.2 + (i % 3) * .5, DOORPT[1] + .6 + (i % 2) * .5]; p = V(s, [CARRIAGE[0] + .45, CARRIAGE[1] + .95], v); y = Math.sin(Math.PI * v) * 1.1 + v * .7;
      }
    }
    if (t >= INCAR + 2.3 && i === 0) { f.m.visible = true; f.at(...onH(DOORPT[0] - .55, DOORPT[1], 2.42), .3); return; }   // the one on his hat
    if (!p) return f.m.visible = false;
    f.m.visible = true; f.at(p[0], H(p[0], p[1]) + y, p[1], .38);
  });
  const running = t >= OUT && t < L(6) || t >= FLEE;
  RM.forEach((a, k) => a.set(t >= INCAR + 2.3 && k === 0 ? { still: true, eat: false, flip: false, angry: false }
    : running || hook ? { hop: t * 11 + k * 2, flip: t < L(6) || (t >= FLEE && k !== 1), col: COLS[k], scared: false }
    : { hop: t * 6 + k * 2, flip: k === 1, col: COLS[k], eat: k === 2 && Math.sin(t * 2) > 0 }));
  // —— cage doors ——
  SET.doors.forEach((d, i) => { d.rotation.z = Math.PI / 2 * ease((t - OPEN - i * .08) / .35); });
  // —— Napoleon ——
  const [nx, nz] = napAt(t);
  const HAND = [{ x: -30, y: 150 }, { x: -55, y: 25, bend: -40 }];
  if (t < 2.4) nap.at(...onH(0, 0)).set({ arms: HAND, face: { brows: 'flat', mouth: 'smile' }, look: .3 });
  else if (hook) nap.at(...onH(0, 0)).set({ arms: [{ x: -90, y: -150, bend: 20 }, { x: 90, y: -150, bend: -20 }], face: { eyes: 'wide', brows: 'worried', mouth: 'shout', sweat: true }, bob: Math.round(Math.sin(t * 20)) * 6 });
  else if (t < L(2) + 2.2) nap.at(...onH(0, 0)).set({ arms: HAND, face: { brows: 'flat', mouth: 'smile' }, look: .3 });
  else if (t < L(3)) nap.at(...onH(0, 0)).set({ arms: t < L(2) + 4 ? [{ x: -90, y: -170, bend: 20 }, { x: 90, y: -170, bend: -20 }] : [{ x: -80, y: -160, bend: 20 }, { x: 40, y: 150 }], face: { brows: 'up', mouth: 'grin' }, props: [t >= L(2) + 4 ? 'rifle' : null, null], bob: t < L(2) + 4 ? Math.round(Math.sin(t * 12)) * 6 : 0 });
  else if (t < L(4) + 1.3) nap.at(...onH(0, 0)).set({ arms: [{ x: 40, y: 60 }, { x: -20, y: 150 }], props: ['rifle', null], face: { brows: 'flat', mouth: 'smile' }, look: .6 });
  else if (t < OUT + 1.6) nap.at(...onH(0, 0)).set({ arms: [{ x: 60, y: -40, bend: -10 }, { x: 10, y: -20 }], props: ['rifle', null], face: { eyes: 'angry', brows: 'angry', mouth: 'flat' }, look: .8 });
  else if (t < L(7)) nap.at(...onH(0, 0)).set({ arms: [{ x: 60, y: -40, bend: -10 }, { x: 10, y: -20 }], props: ['rifle', null], face: { eyes: 'wide', brows: 'up', mouth: 'o' }, look: .8 });
  else if (t < FLEE) nap.at(...onH(0, 0)).set({ arms: [{ x: -90, y: -150, bend: 20 }, { x: 90, y: -150, bend: -20 }], face: { eyes: 'wide', brows: 'worried', mouth: 'shout', sweat: true }, bob: Math.round(Math.sin(t * 20)) * 6 });
  else if (t < INCAR) nap.at(...onH(nx, nz)).set(walk(t * 16, 1.4, { face: { eyes: 'wide', brows: 'worried', mouth: 'shout', sweat: true }, lean: -.2, flip: true, arms: [{ x: -60, y: -150, bend: 20 }, { x: 70, y: -150, bend: -20 }] }));
  else if (t < L(11)) nap.hide();
  else nap.at(...onH(DOORPT[0] - .55, DOORPT[1] - .2, .9)).set({ sit: true, face: { eyes: 'half', brows: 'worried', mouth: 'frown' }, arms: [{ x: 20, y: 60 }, { x: -20, y: 60 }] });
  // —— Berthier ——
  if (t >= L(2) && t < FLEE) {
    const p = t < L(3) ? { face: { brows: 'up', mouth: 'smile' } } : t < L(4) ? { arms: [{ x: -30, y: 150 }, { x: 110, y: -60, bend: -10 }], face: { brows: 'up', mouth: 'grin' }, look: .7 }
      : t < L(6) ? { face: { brows: 'up', mouth: 'smile' }, look: .6 } : t < L(7) ? { face: { eyes: 'wide', brows: 'worried', mouth: 'frown', sweat: true }, arms: [{ x: -40, y: 20, bend: 30 }, { x: 40, y: 20, bend: -30 }], look: -.4 }
      : { face: { eyes: 'wide', brows: 'worried', mouth: 'o', sweat: true }, arms: [{ x: -90, y: -140 }, { x: 90, y: -140 }] };
    berthier.at(...(t >= L(3) && t < L(4) ? onH(5, -1.4) : onH(-1.6, -1.4))).set(p);
  } else berthier.hide();
  // —— guards ——
  const GP = [[1.5, -2.6], [2.2, 1.6], [-1.2, 2.4]];
  guards.forEach((g, i) => {
    if (t < L(2) || t >= FLEE + 1.2) return g.hide();
    const [x, z] = GP[i];
    if (t < L(4) + 1.3) return g.at(...onH(x, z)).set({ props: [null, 'rifle'], face: { brows: 'flat', mouth: 'flat' }, look: .4 });
    if (t < OUT) return g.at(...onH(x, z)).set({ arms: [{ x: 60, y: -40, bend: -10 }, { x: 10, y: -20 }], props: ['rifle', null], face: { eyes: 'angry', brows: 'angry', mouth: 'flat' }, look: .8 });
    if (t < L(8)) return g.at(...onH(x, z)).set({ face: { eyes: 'wide', brows: 'up', mouth: 'o' }, look: .6 });
    const swing = Math.sin(t * 14 + i), beaten = t >= L(8) + 1.5;
    g.at(...onH(x, z)).set(beaten && i === 1 ? { sit: true, face: { eyes: 'half', brows: 'worried', mouth: 'frown' }, arms: [{ x: -60, y: 20 }, { x: 60, y: 20 }] }
      : { arms: [{ x: -30, y: 150 }, { x: 60 + swing * 40, y: -140 + swing * 60, bend: -20 }], props: [null, 'torch'], face: { brows: 'angry', mouth: 'shout' }, lean: swing * .08 });
  });
}

// ——— shots: [t0, camFrom, camTo, lookFrom, lookTo, fov, followFn] ———
const NP = () => nap.f.m.position;
const SHOTS = [
  [0, [1.6, .9, 3.2], [1.4, .85, 2.7], [0, 1.6, 0], [0, 1.6, 0], 40],                                   // Napoleon, heroic, low angle
  [2.4, [2, 3.6, 5.5], [1.6, 3.2, 4.6], [0, .4, 0], [0, .4, 0], 46],                                     // …defeated by rabbits
  [L(2), [-14, 4, 14], [-12, 3.6, 12], [2, 1, -2], [2, 1, -2], 50],                                     // 1807, the meadow
  [L(2) + 2.2, [1.3, 1.5, 3.8], [1.1, 1.5, 3.4], [0, 1.4, 0], [0, 1.4, 0], 44],                         // celebrate!
  [L(2) + 4.0, [-1.4, 1.5, 5.2], [-1.2, 1.5, 4.7], [.6, 1.2, 0], [.6, 1.2, 0], 50],                          // a rabbit hunt
  [L(3), [4.2, 1.6, 2.2], [3.9, 1.6, 1.9], [5.3, 1.5, -1.4], [5.3, 1.5, -1.4], 42],                    // Berthier
  [L(3) + 1.7, [8, 2.8, 6], [8.4, 2.6, 5.5], [13, .3, 0], [13, .3, 0], 46],                // the cages
  [L(4), [8.2, 1.2, 4.6], [8.5, 1.1, 4.2], [12, .4, 0], [12, .4, 0], 48],                  // the cages open
  [L(4) + 1.5, [-2.4, 1.5, 2.2], [-2.6, 1.5, 2.0], [2, 1.3, -.5], [2, 1.3, -.5], 46],                 // guns up
  [OUT, [6, .45, 4], [5, .45, 3.6], [10, .3, 0], [8, .3, 0], 50],                                       // here they come
  [OUT + 1.6, [2.2, 1.55, 1.2], [1.8, 1.55, 1.0], [0, 1.5, 0], [0, 1.5, 0], 40],                     // …at Napoleon
  [L(6), [-.6, 1.6, .4], [-.8, 1.6, .2], [-1.6, 1.5, -1.4], [-1.6, 1.5, -1.4], 40],                  // Berthier: oops
  [L(6) + 2.2, [1.7, .35, 2.4], [1.5, .35, 2.1], [0, .8, 0], [0, 1.0, 0], 52],                          // "dinner?"
  [L(7), [0, 4.2, 5.5], [0, 4.6, 6.2], [0, .3, 0], [0, .3, 0], 50],                                            // swarmed
  [L(8), [3.6, 1.4, 4.2], [3.2, 1.4, 3.8], [2, 1.1, 1.6], [2, 1.1, 1.6], 46],                         // whips and sticks
  [L(8) + 1.5, [3.2, 1.0, 3.6], [3.0, 1.0, 3.3], [2.2, .7, 1.6], [2.2, .7, 1.6], 42],                // didn't work
  [FLEE, 0, 0, 0, 0, 50, () => { const p = NP(); return [[p.x + 3, H(p.x, p.z) + 2, p.z + 6.5], [p.x - 1.5, H(p.x, p.z) + 1, p.z]]; }],   // retreat!
  [L(10), [DOORPT[0] + 3.5, H(...DOORPT) + 1.5, DOORPT[1] + 4], [DOORPT[0] + 3.1, H(...DOORPT) + 1.5, DOORPT[1] + 3.6], [CARRIAGE[0] + .5, H(...CARRIAGE) + 1.3, CARRIAGE[1] + 1], [CARRIAGE[0] + .5, H(...CARRIAGE) + 1.3, CARRIAGE[1] + 1], 46],
  [L(11), [DOORPT[0] + .2, H(...DOORPT) + 2.0, DOORPT[1] + 3.2], [DOORPT[0] + .1, H(...DOORPT) + 2.0, DOORPT[1] + 2.9], [DOORPT[0] - .55, H(...DOORPT) + 2.0, DOORPT[1] - .2], [DOORPT[0] - .55, H(...DOORPT) + 2.0, DOORPT[1] - .2], 42],
];
const shotAt = t => { let k = 0; while (k + 1 < SHOTS.length && t >= SHOTS[k + 1][0]) k++; return k; };

function bigText(text, y, t0, t, { size = 150, col = '#ffe14a', rot = -.06, dur = .9 } = {}) {
  const u = (t - t0) / dur; if (u < 0 || u >= 1) return;
  ov.save(); ov.translate(540, y); ov.rotate(rot); ov.scale(1 + u * .3, 1 + u * .3); ov.globalAlpha = 1 - u * u;
  ov.font = `900 ${size}px "Inter Display"`; ov.textAlign = 'center'; ov.textBaseline = 'middle'; ov.lineJoin = 'round'; ov.lineWidth = size / 6; ov.strokeStyle = '#000';
  ov.strokeText(text, 0, 0); ov.fillStyle = col; ov.fillText(text, 0, 0); ov.restore();
}
function tag(text, y, t, t0, t1, size = 64, col = '#ffd36a') {
  if (t < t0 || t >= t1) return; ov.save(); ov.globalAlpha = clamp((t - t0) / .25) * clamp((t1 - t) / .25);
  ov.font = `900 ${size}px "Inter Display"`; ov.textAlign = 'center'; ov.lineJoin = 'round'; ov.lineWidth = size / 4.5; ov.strokeStyle = '#000';
  ov.strokeText(text, 540, y); ov.fillStyle = col; ov.fillText(text, 540, y); ov.restore();
}

const QS = new URLSearchParams(location.search), FROM = +(QS.get('from') ?? 0);   // ?from=8&len=6 renders a preview slice
let lastShot = -1;
window.DUR = +(QS.get('len') ?? DUR - FROM);
window.render = t => {
  t += FROM; Actor.now = t;
  const k = shotAt(t), [t0, c0, c1, l0, l1, fov, fn] = SHOTS[k], t1 = SHOTS[k + 1]?.[0] ?? DUR, u = easeOut((t - t0) / (t1 - t0));
  stage(t);
  const hand = [Math.sin(t * 1.3) * .03, Math.sin(t * 1.7 + 1) * .02, 0];
  let [pos, look] = fn ? fn(t) : [V(c0, c1, u), V(l0, l1, u)]; pos = pos.map((v, i) => v + hand[i]);
  if (t >= L(7) && t < FLEE) { const s = .02; pos = pos.map((v, i) => v + Math.sin(t * 45 + i * 2) * s); }
  shoot(S, pos, look, { fov: fov * (k ? cutKick(t - t0) : 1) });
  if (k !== lastShot) { shadowFocus(S, look[0], 0, look[2], [2, 13, 16].includes(k) ? 40 : 16); lastShot = k; }
  for (const f of flats) f.face(S.camera);
  S.ticks.forEach(f => f(t, S.camera));
  S.composer.render();
  ov.clearRect(0, 0, 1080, 1920);
  tag('NAPOLEON', 260, t, .2, 2.3, 90, '#ffffff');
  tag('1807 · TILSIT', 230, t, L(2), L(2) + 2.1);
  bigText('RABBIT HUNT!', 430, L(2) + 4.5, t, { size: 130, dur: 1.2 });
  tag('BERTHIER', 300, t, L(3) + .2, L(3) + 1.7, 80, '#ffffff');
  tag('HUNDREDS OF RABBITS', 300, t, L(3) + 1.8, L(4), 70, '#ffe14a');
  bigText('?!', 470, OUT + 1.9, t, { size: 220, col: '#ffffff', dur: 1.1 });
  tag('TAME RABBITS', 300, t, L(6) + .3, L(6) + 2.1, 80, '#ffe14a');
  bigText('DINNER?', 600, L(6) + 2.6, t, { size: 130, col: '#ffffff', rot: .05, dur: 1.8 });
  bigText('RETREAT!', 430, FLEE + .2, t, { size: 160, col: '#ff6a4a', dur: 1.3 });
  bigText('NON!', 430, L(10) + .5, t, { size: 170, col: '#ffe14a', dur: 1.0 });
  drawCaption(ov, CAPS, t);
};
window.EV = (() => {
  const E = [], ev = (t, type, o = {}) => E.push({ t: +t.toFixed(3), type, ...o });
  for (const v of VO) ev(v.t, 'vo', { id: v.id, d: v.d });
  ev(0, 'birds', { d: DUR });
  ev(2.4, 'patter', { d: 2.2 }); ev(2.5, 'yelp');
  ev(L(2) + 2.3, 'cheer'); ev(L(2) + 4.4, 'cock');
  for (let i = 0; i < SET.doors.length; i++) ev(OPEN + i * .08, 'clack');
  ev(L(4) + 1.6, 'cock'); ev(L(4) + 1.8, 'cock');
  ev(OUT + .1, 'patter', { d: L(7) - OUT + 4 }); ev(OUT + 1.9, 'gasp');
  ev(L(6) + 2.6, 'squeak'); ev(L(6) + 3.3, 'squeak');
  for (let k = 0; k < 6; k++) ev(L(8) + .2 + k * .4, 'swish');
  ev(L(8) + 1.6, 'thud');
  ev(FLEE, 'patter', { d: 4 }); ev(FLEE + .2, 'yelp');
  for (let i = 0; i < 7; i++) ev(L(10) + i * .22 + .4, 'boing');
  ev(L(10) + .5, 'yelp'); ev(L(11) + 1.2, 'squeak');
  return E;
})();
for (const c of CAPS) c.id = 'cap' + c.t0;
window.TEXTS = t => { const c = CAPS.find(c => t >= c.t0 && t < c.t1); return c ? [{ id: c.id, text: c.text, x0: 90, y0: 1260, x1: 990, y1: 1400, pass: true }] : []; };
window.READY = true;
