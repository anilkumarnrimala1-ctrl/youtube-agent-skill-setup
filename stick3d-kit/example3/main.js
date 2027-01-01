// main.js — "The Dancing Plague of 1518". 3D Strasbourg + flat stick actors, a cut every ~2 s, 1–2-word captions.
import * as THREE from 'three';
import { makeStage, shoot, shadowFocus, easeOut, cutKick } from './engine/world.js';
import { person, drawPerson, Actor, walk, dance } from './engine/stick.js';
import { chunks, drawCaption } from './engine/caps.js';
import { buildSet, H, SHRINE } from './set.js';

await document.fonts.load('900 40px "Inter Display"');
const [DURS, WORDS] = await Promise.all(['voice/dur.json', 'voice/words.json'].map(f => fetch(f).then(r => r.json())));
const START = { l1: .3, l2: 4.65, l3: 8.29, l4: 11.41, l5: 14.04, l6: 17.09, l7: 20.66, l8: 23.6, l9: 27.28, l10: 31.8, l11: 34.02 };
const VO = Object.entries(START).map(([id, t]) => ({ id, t, d: DURS[id] }));
const CAPS = chunks(VO, WORDS);
const DUR = 35.9, BAND = 20.66, DROP = 25.3, HILL = 27.28;

const S = makeStage(1080, 1920, { exposure: 1.05 }); S.ticks = [];
S.bloom.strength = .25; S.bloom.threshold = .97;
const SET = buildSet(S);
const ov = document.getElementById('ov').getContext('2d');

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, u) => a + (b - a) * u;
const ease = u => (u = clamp(u), u * u * (3 - 2 * u));
const V = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
const P = c => new Actor(person(S), drawPerson, c);

// ——— cast ———
const troffea = P({ tunic: '#b0423a', skirt: '#7a2e2a', hat: 'coif', belt: '#5a3a22', head: 84 });
const LOOKS = [
  { tunic: '#2f6a9a', skirt: '#1f4a6a', hat: 'coif', belt: '#5a3a22' },
  { tunic: '#6a8a3a', pattern: 'plaid', p1: '#3a4a1a', p2: '#e6c252', hat: 'beret', hatCol: '#3a2a1a', moustache: '#5a3a22' },
  { tunic: '#c9a24a', skirt: '#8a5a2a', hat: 'coif', hatCol: '#f6f0e0' },
  { tunic: '#7a3a6a', hat: 'beret', hatCol: '#b8402e', feather: '#f2e6c8' },
  { tunic: '#e8dcc0', skirt: '#4a5a7a', hat: 'coif', belt: '#3a2a1a' },
  { tunic: '#8a4a2a', pattern: 'plaid', p1: '#4a2a1a', p2: '#c8302a', hat: 'beret', hatCol: '#2b2b3a', moustache: '#2a2a2a' },
];
const masters = LOOKS.map(P), downM = [P(LOOKS[0]), P(LOOKS[1])];
const crowd = [];
for (let i = 0; i < 100; i++) crowd.push(i < 6 ? masters[i].f : person(S, { shared: masters[i % 6].f }));
const down = []; for (let i = 0; i < 14; i++) down.push(i < 2 ? downM[i].f : person(S, { shared: downM[i % 2].f }));
const DOC = { tunic: '#25252f', skirt: '#25252f', hat: 'tall', belt: '#6a4a2a', head: 82 };
const docA = P({ ...DOC, moustache: '#8a8a8a' }), docB = P({ ...DOC, tunic: '#3a2a3a', skirt: '#3a2a3a', wide: 170 });
const piper = P({ tunic: '#c8302a', pattern: 'plaid', p1: '#7a1a1a', p2: '#f2e6c8', hat: 'beret', hatCol: '#2f6a9a', feather: '#ffe14a' });
const drummer = P({ tunic: '#2f6a9a', hat: 'beret', hatCol: '#c8302a', moustache: '#6a4a2a' });
const flats = [troffea, docA, docB, piper, drummer, ...masters, ...downM].map(a => a.f).concat(crowd.slice(6), down.slice(2));

// crowd spots (seeded). SQ: the whole square in August; RING: thirty around Frau Troffea in week one.
const R = (() => { let s = 11; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const ok = (x, z) => Math.hypot(x - 6.6, z - .2) > 2.4 && Math.hypot(x - 8, z + 4) > 1.7 && Math.hypot(x + 10.4, z + 8.6) > 2 && Math.hypot(x - .1, z + .1) > 1.9 && Math.hypot(x - 2.6, z - 3.6) > 1.6 && Math.hypot(x - 4.2, z - 2.8) > 1.4;
const SQ = crowd.map(() => { let x, z; do { x = (R() - .5) * 26; z = -9.5 + R() * 16.5; } while (!ok(x, z)); return [x, z]; });
const HOME = [-7, -12];
const RING = crowd.slice(0, 30).map((_, i) => { const a = i * 2.4, r = 1.4 + (i % 5) * .75; return [HOME[0] + Math.cos(a) * r, HOME[1] + Math.sin(a) * r * .8 + .6]; });
const DOWNAT = [[2.6, -.6], [1.2, -2.2], [3.6, -2.4], [.2, -4.2], [2.2, -4.6], [-.8, -1.4], [3.2, -6.2], [-1.6, -5.6], [4.4, -4.4], [.9, -6.8], [-2.6, -3.2], [5.2, -1.2], [-.2, -8.4], [2.8, -8.8]];
const TS = [0, -2];   // Frau Troffea in the hook

// the procession to the shrine: a line along z ≈ −12 climbing east
const sx = SHRINE[0], DOOR = [sx - 7.2, -13];
const lineAt = (i, t) => { const x = Math.min(DOOR[0] - 1.6 - i * .95, 90 + (t - HILL) * 5 - i * 1.6); return [x, -12.6 + Math.sin(i * 2.3) * 1.1]; };
const onH = ([x, z]) => [x, H(x, z), z];

function stage(t) {
  const band = t >= BAND && t < HILL;
  SET.stage.visible = t >= BAND;
  // —— the crowd ——
  crowd.forEach((f, i) => {
    let p = null;
    if (t < 4.65 || (t >= 14.04 && t < HILL)) p = SQ[i];
    else if (t >= 11.41 && t < 14.04 && i < 30) p = RING[i];
    else if (t >= 8.29 && t < 11.41 && i < 4) p = [[-3.6, -9.4], [-10.4, -9.2], [-9.8, -7.2], [-3.0, -11.4]][i];   // neighbours, staring
    else if (t >= HILL && t < 31.8 && i < 14) p = lineAt(i + 1, t);
    if (t >= DROP && t < HILL && p && DOWNAT.some(([x, z]) => Math.hypot(p[0] - x, p[1] - z) < 1.3)) p = null;
    if (!p) { f.m.visible = false; return; }
    f.m.visible = true; f.at(p[0], H(p[0], p[1]), p[1]);
  });
  const fast = t >= 23.6 ? 1.5 : 1, tired = t >= 23.6;
  masters.forEach((a, k) => {
    if (t >= 8.29 && t < 11.41) return a.set({ face: { eyes: 'wide', brows: 'up', mouth: k % 2 ? 'o' : 'flat' }, look: -.6 + k * .2, arms: k === 1 ? [{ x: -30, y: 150 }, { x: -40, y: -70, bend: -30 }] : undefined });
    if (t >= HILL) return a.set(walk(t * 6 + k * 2, .7, { face: { eyes: 'half', brows: 'worried', mouth: 'frown' }, lean: .08 }));
    a.set(dance(t * 9 * fast + k * 1.7, k, { face: tired ? { eyes: k % 2 ? 'half' : 'wide', brows: 'worried', mouth: k % 3 ? 'o' : 'frown', sweat: true }
      : { eyes: 'wide', brows: k % 2 ? 'worried' : 'up', mouth: k % 2 ? 'o' : 'grin', sweat: t < 4.65 || t >= 14 } }));
  });
  down.forEach((f, i) => { if (t >= DROP && t < HILL) { const [x, z] = DOWNAT[i]; f.m.visible = true; f.at(x, .32, z); f.roll = i % 2 ? Math.PI / 2 : -Math.PI / 2; } else f.m.visible = false; });
  downM.forEach((a, k) => a.set({ face: { eyes: 'closed', brows: 'worried', mouth: 'o', sweat: true }, arms: [{ x: -90, y: -40, bend: 20 }, { x: 90, y: 20, bend: -10 }], legs: [{ x: -40, y: 130 }, { x: 50, y: 120, bend: -30 }] }));
  // —— Frau Troffea ——
  if (t < 4.65) troffea.at(TS[0], 0, TS[1]).set(dance(t * 12, 1, { face: { eyes: 'wide', brows: 'worried', mouth: 'o', sweat: true } }));
  else if (t < 8.29) troffea.at(-7.8, 0, -16.5 + ease((t - 7.4) / .8) * 1.4).set(t < 7.4 ? { face: { brows: 'flat', mouth: 'smile' }, look: .3 }
    : { ...walk(t * 7, .6), face: { brows: 'up', mouth: 'smile' } });
  else if (t < 14.04) troffea.at(...onH(HOME).map((v, i) => v + (i === 0 ? Math.sin(t * 1.3) * .4 : 0))).set(dance(t * 9, 1, { face: t < 9.9 ? { brows: 'up', mouth: 'grin' } : { eyes: 'wide', brows: 'worried', mouth: 'grin', sweat: true } }));
  else if (t < HILL) troffea.hide();
  else if (t < 31.8) { const p = lineAt(0, t), arrived = p[0] >= DOOR[0] - 1.65; troffea.at(...onH(p)).set(arrived ? { face: { eyes: 'closed', brows: 'up', mouth: 'smile' }, arms: [{ x: 30, y: 60 }, { x: -30, y: 60 }] } : walk(t * 6, .7, { face: { eyes: 'half', brows: 'worried', mouth: 'frown' } })); }
  else if (t < 34.02) troffea.at(...onH([DOOR[0] - 1.6, -12.6])).set({ face: { brows: 'worried', mouth: 'flat' }, look: .4, arms: [{ x: -100, y: -10, bend: 30 }, { x: 100, y: -10, bend: -30 }], bob: t > 32.4 && t < 32.8 ? -10 : 0 });
  else { const u = t - 34.02; troffea.at(...onH([DOOR[0] - 1.6, -12.6])).set(u < .6 ? { face: { eyes: 'wide', brows: 'up', mouth: 'o' }, legs: [{ x: -32, y: 140 }, { x: 60, y: Math.round(100 + 30 * Math.sin(t * 30)), bend: -30 }] }
    : dance(t * 11, 1, { face: { eyes: 'wide', brows: 'worried', mouth: 'o' } })); }
  // —— doctors (by the well) ——
  if (t >= 17.09 && t < 20.66) {
    docA.at(6.7, 0, -1.6).set(t < 18.7 ? { props: ['scroll', null], arms: [{ x: 50, y: 30, bend: 20 }, { x: -20, y: 120 }], face: { brows: 'worried', mouth: 'flat' }, look: .5 }
      : { face: { eyes: 'wide', brows: 'up', mouth: 'o' }, look: .6 });
    docB.at(8.4, 0, -1.2).set(t < 18.7 ? { arms: [{ x: -30, y: 150 }, { x: -60, y: -60, bend: -40 }], face: { brows: 'angry', mouth: 'frown' }, look: -.5 }
      : { arms: [{ x: -80, y: -170, bend: 20 }, { x: 80, y: -170, bend: -20 }], face: { brows: 'up', mouth: 'shout' }, bob: Math.round(Math.sin(t * 14)) * 8 });
  } else { docA.hide(); docB.hide(); }
  // —— the band on the stage ——
  if (band) { const beat = Math.floor(t * 4) % 2;
    piper.at(-1.3, 1.2, -12.3).set({ props: ['pipe', null], arms: [{ x: 70, y: -40, bend: -20 }, { x: 20, y: -70, bend: 20 }], face: { eyes: 'closed', brows: 'up', mouth: 'flat' }, bob: beat * -8, look: .5 });
    drummer.at(1.3, 1.2, -12.3).set({ props: ['drum', null], arms: [{ x: 50, y: 70, bend: -10 }, { x: -10, y: beat ? -60 : 30, bend: 20 }], face: { brows: 'up', mouth: 'grin' }, bob: beat * -6 });
  } else { piper.hide(); drummer.hide(); }
}

// ——— shots: [t0, camFrom, camTo, lookFrom, lookTo, fov, followFn] ———
const tp = () => troffea.f.m.position.toArray();
const hy = (x, z, d) => H(x, z) + d;
const SHOTS = [
  [0, [0, 10, 12], [0, 9, 10.5], [0, 1, -4], [0, 1, -4.5], 50],                                          // the whole square dancing
  [2.3, [.35, 1.75, 1.7], [.3, 1.7, 1.3], [0, 1.6, -2], [0, 1.6, -2], 40],                             // a sweating dancer: "couldn't stop"
  [4.65, [11, 2, 8], [9.5, 2.3, 7], [-5, 7, -40], [-5, 8, -40], 50],                                   // Strasbourg, quiet morning
  [6.3, [-6.9, 1.6, -11.9], [-7.1, 1.6, -12.3], [-7.8, 1.45, -16.5], [-7.8, 1.45, -16.5], 40],         // Frau Troffea at her door
  [8.29, [-4.2, 1.5, -7.4], [-4.6, 1.5, -7.8], [-7, 1.1, -12], [-7, 1.1, -12], 44],                   // she dances
  [9.9, [-6.0, 1.55, -5.6], [-6.2, 1.55, -6.0], [-7, 1.15, -12], [-7, 1.15, -12], 46],                    // for days (the neighbours stare)
  [11.41, [-1, 5.5, -2], [-2, 5.2, -3], [-7, .6, -11.5], [-7, .6, -11.5], 50],                        // thirty join her
  [12.75, [-3.6, .5, -5.2], [-3.9, .5, -5.5], [-7, .8, -11], [-7, .8, -11], 48],                      // feet, low
  [14.04, [0, 9, 10.5], [0, 10, 12], [0, 0, -3], [0, 0, -3.5], 52],                                    // hundreds
  [15.6, [2.7, 1.6, 3.6], [2.2, 1.6, 3.2], [-2, 1.4, -6], [-2.5, 1.4, -6], 48],                       // in the crowd
  [17.09, [5.1, 1.6, 1.9], [5.3, 1.6, 1.7], [7.5, 1.5, -1.4], [7.5, 1.5, -1.4], 40],                  // doctors confer
  [18.7, [7.9, 1.8, 1.4], [8.0, 1.8, 1.1], [8.3, 1.7, -1.2], [8.3, 1.7, -1.2], 40],                   // "more dancing!"
  [20.66, [3.2, 2.6, -3.6], [2.4, 2.5, -4.6], [0, 2.2, -12.3], [0, 2.2, -12.3], 46],                  // a stage, a band
  [22.0, [-.2, 2.3, -7.4], [0, 2.3, -7.9], [0, 2.1, -12.3], [0, 2.1, -12.3], 58],                   // band close
  [23.6, [0, 4.5, 9], [0, 4, 7], [0, 1.5, -8], [0, 1.5, -8], 50],                                      // faster, worse
  [25.3, [4.5, .9, 3.4], [4.3, .85, 3.1], [1, .35, -2.5], [1, .35, -2.5], 46],                        // collapsed in the heat
  [HILL, 0, 0, 0, 0, 46, () => { const [x, , z] = tp(); return [[x - 6, hy(x - 6, z + 9, 3.2), z + 9], [x + 2, H(x, z) + 1, z]]; }],   // up the hill
  [29.4, [DOOR[0] - 7, hy(DOOR[0] - 7, -6, 2.2), -6], [DOOR[0] - 6.6, hy(DOOR[0] - 6.6, -6.4, 2.2), -6.4], [DOOR[0], hy(DOOR[0], -13, 1.8), -13], [DOOR[0], hy(DOOR[0], -13, 1.8), -13], 46],   // the shrine
  [31.8, [DOOR[0] - 4.6, hy(DOOR[0] - 4.6, -11.5, 1.65), -11.5], [DOOR[0] - 4.9, hy(DOOR[0] - 4.9, -11.5, 1.65), -11.5], [DOOR[0] - 1.6, hy(DOOR[0] - 1.6, -12.6, 1.5), -12.6], [DOOR[0] - 1.6, hy(DOOR[0] - 1.6, -12.6, 1.5), -12.6], 40],   // why?
  [34.02, [DOOR[0] - 4.8, hy(DOOR[0] - 4.8, -11.3, 1.6), -11.3], [DOOR[0] - 5.2, hy(DOOR[0] - 5.2, -11.2, 1.6), -11.2], [DOOR[0] - 1.6, hy(DOOR[0] - 1.6, -12.6, 1.2), -12.6], [DOOR[0] - 1.6, hy(DOOR[0] - 1.6, -12.6, 1.2), -12.6], 46],  // ...oh no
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
const day = t => 'DAY ' + (1 + Math.min(3, Math.floor((t - 9.9) / .38)));
const notes = t => { if (t < BAND + .4 || t >= HILL) return; ov.save(); ov.font = '900 90px "Inter Display"'; ov.fillStyle = '#fff'; ov.strokeStyle = '#000'; ov.lineWidth = 12; ov.lineJoin = 'round';
  for (let i = 0; i < 3; i++) { const u = ((t - BAND) * .7 + i / 3) % 1, x = 380 + i * 160 + Math.sin(t * 3 + i) * 30, y = 700 - u * 380; ov.globalAlpha = Math.sin(Math.PI * u); ov.strokeText(i % 2 ? '♫' : '♪', x, y); ov.fillText(i % 2 ? '♫' : '♪', x, y); } ov.restore(); };

let lastShot = -1;
const QS = new URLSearchParams(location.search), FROM = +(QS.get('from') ?? 0);   // ?from=8&len=6 renders a preview slice
window.DUR = +(QS.get('len') ?? DUR - FROM);
window.render = t => {
  t += FROM; Actor.now = t;
  const k = shotAt(t), [t0, c0, c1, l0, l1, fov, fn] = SHOTS[k], t1 = SHOTS[k + 1]?.[0] ?? DUR, u = easeOut((t - t0) / (t1 - t0));
  stage(t);
  const hand = [Math.sin(t * 1.3) * .03, Math.sin(t * 1.7 + 1) * .02, 0];
  let [pos, look] = fn ? fn(t) : [V(c0, c1, u), V(l0, l1, u)]; pos = pos.map((v, i) => v + hand[i]);
  if (t >= 23.6 && t < DROP) { const s = .02; pos = pos.map((v, i) => v + Math.sin(t * 40 + i * 2) * s); }   // stomping shake
  shoot(S, pos, look, { fov: fov * (k ? cutKick(t - t0) : 1) });
  if (k !== lastShot) { shadowFocus(S, look[0], 0, look[2], [0, 2, 8, 14, 16].includes(k) ? 50 : 18); lastShot = k; }
  for (const f of flats) f.face(S.camera);
  S.ticks.forEach(f => f(t, S.camera));
  S.composer.render();
  ov.clearRect(0, 0, 1080, 1920);
  tag('STRASBOURG · 1518', 230, t, 0, 4.6);
  tag('FRAU TROFFEA', 300, t, 6.5, 8.2, 80, '#ffffff');
  if (t >= 9.9 && t < 11.4) tag(day(t), 330, t, 9.9, 11.4, 120, '#ffe14a');
  tag('WEEK 1: 30 DANCERS', 300, t, 11.7, 14.0, 72, '#ffe14a');
  bigText('HUNDREDS!', 430, 14.3, t, { size: 160, dur: 1.4 });
  bigText('MORE DANCING!', 430, 18.75, t, { size: 120, col: '#ff6a4a', dur: 1.5 });
  notes(t);
  tag('*thud*', 700, t, 25.5, 26.2, 80, '#ffffff'); tag('*thud*', 820, t, 26.1, 26.8, 70, '#ffffff');
  bigText('?', 330, 32.3, t, { size: 260, col: '#ffffff', rot: .1, dur: 1.4 });
  bigText('OH NO.', 520, 34.7, t, { size: 140, col: '#ffe14a', dur: 1.1 });
  drawCaption(ov, CAPS, t);
};
window.EV = (() => {
  const E = [], ev = (t, type, o = {}) => E.push({ t: +t.toFixed(3), type, ...o });
  for (const v of VO) ev(v.t, 'vo', { id: v.id, d: v.d });
  ev(0, 'town', { d: 4.6 }); ev(0, 'stomp', { d: 4.6, n: 1 });
  ev(4.65, 'birds', { d: 3.6 }); ev(6.35, 'creak');
  ev(8.29, 'stomp', { d: 3.1, n: .25 }); ev(11.41, 'stomp', { d: 2.6, n: .6 });
  ev(14.04, 'town', { d: 13.2 }); ev(14.04, 'stomp', { d: 13.2, n: 1 });
  ev(18.75, 'gasp'); ev(20.66, 'hammer');
  ev(25.45, 'thud'); ev(26.05, 'thud'); ev(26.5, 'thud');
  ev(HILL, 'birds', { d: 8.6 }); ev(29.6, 'bell'); ev(30.8, 'bell');
  ev(34.05, 'boing');
  return E;
})();
for (const c of CAPS) c.id = 'cap' + c.t0;
window.TEXTS = t => {
  const out = [], c = CAPS.find(c => t >= c.t0 && t < c.t1);
  if (c) out.push({ id: c.id, text: c.text, x0: 90, y0: 1260, x1: 990, y1: 1400, pass: true });
  return out;
};
window.READY = true;
