// main.js — "The Man Who Sold the Eiffel Tower" (Victor Lustig, 1925). 3D Paris + flat stick actors, a cut every ~2 s, 1–2-word captions.
import * as THREE from 'three';
import { makeStage, shoot, shadowFocus, easeOut, cutKick } from './engine/world.js';
import { person, drawPerson, Actor, walk } from './engine/stick.js';
import { chunks, drawCaption } from './engine/caps.js';
import { wipe, whip, mood } from './engine/fx.js';
import { buildSet, TOWER, ROOM } from './set.js';

await document.fonts.load('900 40px "Inter Display"');
const [DURS, WORDS] = await Promise.all(['voice/dur.json', 'voice/words.json'].map(f => fetch(f).then(r => r.json())));
const START = {}; { let t = .3; for (const k of Object.keys(DURS)) { START[k] = +t.toFixed(2); t += DURS[k] + .3; } }
const VO = Object.entries(START).map(([id, t]) => ({ id, t, d: DURS[id] }));
const CAPS = chunks(VO, WORDS);
const L = k => START['l' + k];
const DUR = +(L(11) + DURS.l11 + .5).toFixed(2);
const PAY = L(8) + .2, BRIBE = L(8) + 1.5, RUN = L(9), SHAME = L(9) + 2.5, COPS = L(10) + 2.4, ESC = L(10) + 3.4;

const S = makeStage(1080, 1920, { exposure: 1.05 }); S.ticks = [];
S.bloom.strength = .25; S.bloom.threshold = .97;
const SET = buildSet(S);
const ov = document.getElementById('ov').getContext('2d');
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, u) => a + (b - a) * u;
const ease = u => (u = clamp(u), u * u * (3 - 2 * u));
const V = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
const P = c => new Actor(person(S), drawPerson, c);
const [CX, CZ] = ROOM, at = (x, z, y = 0) => [CX + x, y, CZ + z];   // salon-local coordinates

// ——— cast ———
const lustig = P({ tunic: '#2a2a35', pattern: 'suit', tie: '#8a1f2a', hat: 'bowler', moustache: '#2a2018', head: 84, wide: 140 });
const poisson = P({ tunic: '#6a5a48', pattern: 'suit', tie: '#2a4a8a', hat: 'bowler', hatCol: '#5a4a3a', band: '#2a1f18', moustache: '#6a4a2a', head: 92, wide: 175 });
const DL = [
  { tunic: '#4a4f58', pattern: 'suit', tie: '#2a5a3a', hat: 'tall', moustache: '#c8c8c8', head: 82 },
  { tunic: '#5a4a32', pattern: 'suit', tie: '#c9a24a', hat: 'cap', hatCol: '#4a3a2a', head: 88, wide: 160 },
  { tunic: '#3a4a3a', pattern: 'suit', tie: '#6a2a5a', hat: 'bowler', hatCol: '#3a3a40', moustache: '#2a2a2a', head: 80 },
  { tunic: '#6a6a70', pattern: 'suit', tie: '#1f2a4a', hat: 'bowler', hatCol: '#6a5040', head: 86, wide: 150 },
].map(P);
const COP = { tunic: '#1f2a4a', pattern: 'pockets', belt: '#2a2a2a', hat: 'kepi', moustache: '#2a2a2a' };
const cops = [0, 1].map(i => P({ ...COP, head: 84 + i * 4, moustache: i ? null : '#2a2a2a' }));
const flats = [lustig, poisson, ...DL, ...cops].map(a => a.f);

// dealers stand behind the table (−z side), Poisson in the middle; Lustig at the head (−x end)
const SPOT = [[-2.3, -1.3], [-1.1, -1.3], [1.3, -1.3], [2.4, -1.25]], PSPOT = [.1, -1.35], HEAD = [-3.4, -.1];
const PRESENT = [{ x: -40, y: 150 }, { x: 120, y: -110, bend: -10 }];
const POINT = [{ x: -40, y: 150 }, { x: 140, y: -40 }];
const TIP = [{ x: -40, y: 150 }, { x: 40, y: -190, bend: -40 }];
const WIDE = { eyes: 'wide', brows: 'up', mouth: 'o' };

function stage(t) {
  SET.rustM.opacity = clamp((t - L(3) - 1.8) / .6) * (t < L(4) ? 1 : 0);
  SET.door.rotation.y = -1.5 * ease((t - COPS) / .25);
  const inRoom = t >= L(4) && t < L(4) + 2.4 || t >= L(5) && t < RUN || t >= SHAME && t < L(11);
  // —— Lustig ——
  if (t < L(3)) {   // at the tower
    const p = t < 2.9 ? { arms: PRESENT, face: { brows: 'up', mouth: 'grin' }, look: -.3 }
      : t < L(2) ? { arms: [{ x: -40, y: 150 }, { x: 70, y: -60, bend: -20 }], props: [null, 'cash'], face: { eyes: 'half', brows: 'angry', mouth: 'grin' }, look: .2 }
      : { arms: TIP, face: { eyes: 'half', brows: 'flat', mouth: 'smile' }, look: .2 };
    lustig.at(1.0, 0, 25.5).set(p);
  } else if (t < L(3) + 1.8) lustig.at(5.4, .42, 10.8).set({ sit: true, arms: [{ x: 50, y: -20, bend: -20 }, { x: -20, y: -30 }], props: ['scroll', null], face: { eyes: 'half', brows: 'up', mouth: 'flat' }, look: .4 });
  else if (t < L(4)) lustig.at(5.4, .42, 10.8).set({ sit: true, arms: [{ x: 50, y: -20, bend: -20 }, { x: -20, y: -30 }], props: ['scroll', null], face: { eyes: 'half', brows: 'angry', mouth: 'grin' }, look: .4 });
  else if (t < L(4) + 2.4) lustig.at(...at(-.6, .9)).set({ arms: [{ x: -40, y: 40, bend: 30 }, { x: 60 + Math.sin(t * 18) * 14, y: 40 }], props: [null, 'scroll'], face: { eyes: 'half', brows: 'angry', mouth: 'grin' }, look: .5 });
  else if (t < L(5)) { const u = ease((t - L(4) - 2.4) / 1.8); lustig.at(lerp(203.4, 200.2, u), 0, lerp(18, 14.2, u)).set(u < 1 ? walk(t * 9, 1, { props: [null, 'case'], face: { brows: 'up', mouth: 'smile' }, flip: true }) : { props: [null, 'case'], face: { brows: 'up', mouth: 'smile' } }); }
  else if (t < L(6)) lustig.at(...at(...HEAD)).set(t < L(5) + 1.6 ? { arms: TIP, face: { brows: 'up', mouth: 'smile' }, look: .6 } : { arms: [{ x: -40, y: 150 }, { x: 30, y: -170, bend: -40 }], face: { eyes: 'half', brows: 'up', mouth: 'flat' }, look: .6 });
  else if (t < L(7)) lustig.at(...at(...HEAD)).set({ arms: POINT, face: { brows: 'up', mouth: 'grin' }, look: .7 });
  else if (t < PAY) lustig.at(...at(...HEAD)).set({ face: { eyes: 'half', brows: 'angry', mouth: 'smile' }, look: .7 });
  else if (t < RUN) lustig.at(...at(-3.4, .5)).set({ arms: [{ x: -40, y: 150 }, { x: 70, y: -40, bend: -20 }], props: [null, 'cash'], face: { eyes: t >= BRIBE ? 'half' : undefined, brows: 'angry', mouth: 'grin' }, look: .6 });
  else if (t < SHAME) { const u = (t - RUN) / (SHAME - RUN); lustig.at(.4, 0, lerp(-6, 21, u)).set(walk(t * 15, 1.5, { props: [null, 'case'], face: { brows: 'angry', mouth: 'grin' }, lean: .12 })); }
  else if (t < L(10)) lustig.hide();
  else if (t < ESC) lustig.at(...at(...HEAD)).set(t < COPS ? { arms: POINT, face: { brows: 'up', mouth: 'grin' }, look: .7 } : { arms: [{ x: -90, y: -150, bend: 20 }, { x: 90, y: -150, bend: -20 }], face: { eyes: 'wide', brows: 'worried', mouth: 'o', sweat: true }, look: .9 });
  else if (t < L(11)) { const u = (t - ESC) / 2.3; if (u >= 1) lustig.hide(); else lustig.at(lerp(200.6, 198.8, u), 0, lerp(12.9, 21, u)).set(walk(t * 16, 1.5, { face: { eyes: 'wide', brows: 'worried', mouth: 'grin', sweat: true }, arms: [{ x: -60, y: -150, bend: 20 }, { x: 70, y: -150, bend: -20 }] })); }
  else lustig.at(1.0, 0, 25.5).set({ arms: TIP, face: { eyes: 'half', brows: 'up', mouth: 'grin' }, look: .2 });
  // —— the dealers ——
  const firstMeet = t >= L(5) && t < RUN, second = t >= L(10) && t < L(11);
  DL.forEach((d, i) => {
    if (!(firstMeet || (second && i !== 0))) return d.hide();
    const [x, z] = SPOT[i], greedy = t >= L(6) + 2.4 && t < L(7);
    d.at(...at(x, z)).set(t >= COPS && second ? { face: { ...WIDE, sweat: true }, arms: [{ x: -90, y: -150, bend: 20 }, { x: 90, y: -150, bend: -20 }], look: .6 }
      : greedy ? { face: { eyes: 'wide', brows: 'up', mouth: 'grin' }, look: -.6 } : t < L(6) ? { face: { brows: 'flat', mouth: 'flat' }, look: -.6 } : { face: WIDE, look: -.6 });
  });
  // —— Poisson ——
  if (firstMeet || (t >= SHAME && t < L(10))) {
    if (t >= SHAME) poisson.at(...at(.1, -.6)).set({ arms: [{ x: 50, y: -200, bend: 50 }, { x: -20, y: 150 }], face: { eyes: 'closed', brows: 'worried', mouth: 'frown', sweat: true } });
    else if (t < L(7)) poisson.at(...at(...PSPOT)).set(t >= L(6) + 2.4 ? { face: { eyes: 'wide', brows: 'up', mouth: 'grin' }, look: -.6 } : { face: { brows: 'flat', mouth: 'flat' }, look: -.6 });
    else if (t < PAY) poisson.at(...at(...PSPOT)).set({ arms: [{ x: -90, y: -150, bend: 20 }, { x: 90, y: -150, bend: -20 }], face: { eyes: 'wide', brows: 'up', mouth: 'grin', sweat: true }, bob: Math.round(Math.sin(t * 18)) * 5 });
    else poisson.at(...at(-1.6, .5)).set({ arms: [{ x: -100, y: 0 }, { x: 40, y: 150 }], props: [t < PAY + .7 || (t >= BRIBE && t < BRIBE + .7) ? 'cash' : null, null], face: { brows: 'up', mouth: 'smile', sweat: t >= BRIBE }, look: -.7 });
  } else poisson.hide();
  // —— police ——
  cops.forEach((c, i) => {
    if (t < COPS || t >= L(11)) return c.hide();
    const u = ease((t - COPS - i * .25) / 1.0);
    c.at(...at(lerp(6.6, 2.1 - i * 1.0, u), lerp(1.9, 1.5 + i * .5, u))).set(u < 1 ? walk(t * 14, 1.3, { flip: true, face: { brows: 'angry', mouth: 'shout' } })
      : { arms: [{ x: -40, y: 150 }, { x: -130, y: -60 }], face: { brows: 'angry', mouth: 'shout' }, look: -.8 });
  });
  return inRoom;
}

// ——— shots: [t0, camFrom, camTo, lookFrom, lookTo, fov, followFn] ———
const TW = [TOWER[0], 24, TOWER[1]];
const SHOTS = [
  [0, [2.6, 1.0, 31.5], [2.3, 1.1, 30], TW, [0, 22, TOWER[1]], 62],                                       // the tower, Lustig presents it
  [2.9, [1.7, 1.5, 28.8], [1.6, 1.5, 28.4], [1.0, 1.35, 25.5], [1.0, 1.35, 25.5], 40],                    // …sold. Then again?!
  [L(2), [-.2, 1.6, 28.4], [-.1, 1.6, 28.1], [1.0, 1.5, 25.5], [1.0, 1.5, 25.5], 36],                    // Victor Lustig
  [L(3), [4.4, 1.15, 14.2], [4.6, 1.1, 13.6], [5.4, .95, 10.8], [5.4, .95, 10.8], 44],                            // reading the paper
  [L(3) + 1.8, [4, 1.6, 4], [3.6, 1.7, 2], [0, 9, -40], [0, 10, -40], 44],                                // rust
  [L(4), at(.8, 4.4, 1.7), at(.7, 4.0, 1.6), at(-.6, 1.3, 1.1), at(-.6, 1.3, 1.1), 44],                    // forging papers
  [L(4) + 2.4, [201.8, 1.9, 24.5], [201.5, 1.8, 23.2], [200.4, 3.6, 12.5], [200.4, 3.0, 12.5], 50],           // the grand hotel
  [L(5), at(0, 5.6, 2.1), at(0, 5.1, 2.0), at(0, -1, 1.3), at(0, -1, 1.3), 54],                         // five dealers
  [L(5) + 1.6, at(-2.2, 3.4, 1.6), at(-2.1, 3.1, 1.6), at(-3.4, -.1, 1.5), at(-3.4, -.1, 1.5), 42],    // secret meeting
  [L(6), at(-.8, 3.2, 1.7), at(-1, 3.0, 1.7), at(-3.2, -.4, 1.5), at(-3.2, -.4, 1.5), 46],             // the city will sell it
  [L(6) + 1.4, [6, 1.6, -6], [5, 1.4, -9], [0, 14, -40], [0, 18, -40], 60],                               // for scrap
  [L(6) + 2.4, at(.2, 4.4, 1.6), at(.2, 4.0, 1.6), at(.2, -1.3, 1.4), at(.2, -1.3, 1.4), 52],           // greed
  [L(7), at(.6, 2.6, 1.7), at(.5, 2.3, 1.7), at(.1, -1.35, 1.5), at(.1, -1.35, 1.5), 40],             // André Poisson
  [L(8), at(-2.3, 5.8, 1.6), at(-2.4, 5.4, 1.6), at(-2.6, .4, 1.3), at(-2.6, .4, 1.3), 54],              // he paid
  [RUN, 0, 0, 0, 0, 50, () => { const z = lustig.f.m.position.z; return [[1.6, 1.3, z + 6], [.4, 1.2, z]]; }],   // to Austria
  [SHAME, at(.6, 3.4, 1.4), at(.5, 3.1, 1.4), at(.1, -.6, 1.4), at(.1, -.6, 1.4), 42],                 // too embarrassed
  [L(10), at(-2.4, 6.6, 2.2), at(-2.3, 6.2, 2.1), at(-2.0, -.8, 1.3), at(-2.0, -.8, 1.3), 58],                        // a month later
  [COPS, at(1.2, 7.4, 2.3), at(1.4, 7.0, 2.2), at(1.2, .3, 1.3), at(1.2, .3, 1.3), 62],                  // police!
  [ESC, [199.2, 1.4, 25.5], [199.4, 1.4, 25], [200, 1.8, 13], [199.4, 1.4, 16], 52],                   // escaped
  [L(11), [1.8, 1.3, 31.2], [1.6, 1.3, 30.4], [1.0, 7, 10], [1.0, 9, 0], 58],                                // tips his hat
];
// how each shot is entered (no hard cuts) and its light
const TRANS = [null, 'whip', 'whip', 'trunk', 'whip', 'dark', 'pillar', 'pillar', 'whip', 'whip', 'pillar', 'pillar', 'whip', 'whip', 'trunk', 'dark', 'dark', 'whip', 'pillar', 'trunk'];
const MOOD = ['golden', 'golden', 'golden', 'day', 'storm', 'night', 'dusk', 'interior', 'interior', 'interior', 'golden', 'golden', 'interior', 'interior', 'day', 'night', 'interior', 'interior', 'dusk', 'golden'];
const shotAt = t => { let k = 0; while (k + 1 < SHOTS.length && t >= SHOTS[k + 1][0]) k++; return k; };

function bigText(text, y, t0, t, { size = 150, col = '#ffe14a', rot = -.06, dur = .9 } = {}) {
  const u = (t - t0) / dur; if (u < 0 || u >= 1) return;
  ov.save(); ov.translate(540, y); ov.rotate(rot); ov.scale(1 + u * .3, 1 + u * .3); ov.globalAlpha = 1 - u * u;
  ov.font = `900 ${size}px "Inter Display"`; ov.textAlign = 'center'; ov.textBaseline = 'middle'; ov.lineJoin = 'round'; ov.lineWidth = size / 6; ov.strokeStyle = '#000';
  ov.strokeText(text, 0, 0); ov.fillStyle = col; ov.fillText(text, 0, 0); ov.restore();
}
function stamp(text, y, t0, t, { size = 140, col = '#e8322a', rot = -.18, dur = 1.6 } = {}) {   // rubber stamp: slams in, stays
  const u = (t - t0) / dur; if (u < 0 || u >= 1) return; const s = 1 + 1.2 * Math.exp(-u * dur / .07);
  ov.save(); ov.translate(540, y); ov.rotate(rot); ov.scale(s, s); ov.globalAlpha = clamp((1 - u) * 4);
  ov.font = `900 ${size}px "Inter Display"`; ov.textAlign = 'center'; ov.textBaseline = 'middle'; const w = ov.measureText(text).width;
  ov.lineWidth = size / 10; ov.strokeStyle = col; ov.strokeRect(-w / 2 - 30, -size * .62, w + 60, size * 1.24);
  ov.fillStyle = col; ov.fillText(text, 0, 4); ov.restore();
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
  const inRoom = stage(t);
  const hand = [Math.sin(t * 1.3) * .03, Math.sin(t * 1.7 + 1) * .02, 0];
  let [pos, look] = fn ? fn(t) : [V(c0, c1, u), V(l0, l1, u)]; pos = pos.map((v, i) => v + hand[i]);
  if (t >= COPS && t < L(11)) pos = pos.map((v, i) => v + Math.sin(t * 45 + i * 2) * .02);
  shoot(S, pos, look, { fov: fov * (k && TRANS[k] === 'whip' ? cutKick(t - t0, .04) : 1) });
  if (k !== lastShot) { shadowFocus(S, look[0], 0, look[2], inRoom ? 14 : 40); lastShot = k; }
  for (const f of flats) f.face(S.camera);
  S.ticks.forEach(f => f(t, S.camera));
  S.composer.render();
  ov.clearRect(0, 0, 1080, 1920);
  SHOTS.forEach(([tc], j) => { const tr = TRANS[j]; if (!tr || Math.abs(t - tc) > .3) return; if (tr === 'whip') whip(ov, S.renderer.domElement, t, tc, { dir: j % 2 ? 1 : -1 }); });
  mood(ov, MOOD[k]);
  SHOTS.forEach(([tc], j) => { const tr = TRANS[j]; if (tr && tr !== 'whip') wipe(ov, t, tc, tr, { dir: j % 2 ? 1 : -1 }); });
  tag('PARIS · 1925', 230, t, .2, 2.8, 70, '#ffffff');
  bigText('FOR SALE', 430, .9, t, { size: 150, dur: 1.6 });
  stamp('SOLD!', 520, 2.9, t, { dur: 1.3 });
  bigText('AGAIN?!', 470, 4.4, t, { size: 160, col: '#ff6a4a', dur: 1.4 });
  tag('VICTOR LUSTIG', 250, t, L(2), L(3), 90, '#ffffff'); tag('CON MAN', 340, t, L(2) + .5, L(3), 70, '#ff8a7a');
  tag('RUSTING…', 300, t, L(3) + 1.9, L(4), 90, '#ff9a5a'); tag('COSTLY REPAIRS', 400, t, L(3) + 2.4, L(4), 66, '#ffe14a');
  stamp("OFFICIAL", 860, L(4) + 1.0, t, { size: 120, dur: 1.3, rot: .12 });
  tag('FORGED PAPERS', 300, t, L(4) + .2, L(4) + 2.4, 76, '#ffe14a');
  tag('5 SCRAP DEALERS', 260, t, L(5) + .2, L(5) + 1.6, 80, '#ffffff');
  tag('SECRET MEETING', 300, t, L(5) + 1.6, L(6), 76, '#ffe14a'); bigText('SHH…', 520, L(5) + 1.9, t, { size: 120, col: '#ffffff', dur: 1.1 });
  tag('7,000 TONS OF IRON', 300, t, L(6) + 1.6, L(6) + 2.4, 74, '#ffe14a');
  bigText('$$$', 520, L(6) + 2.6, t, { size: 200, col: '#7adf6a', dur: 1.4 });
  tag('ANDRÉ POISSON', 250, t, L(7) + .1, L(8), 86, '#ffffff');
  stamp('PAID', 470, PAY + .3, t, { size: 130, col: '#2a9a3a', dur: 1.1 }); bigText('+ BRIBE', 470, BRIBE, t, { size: 140, col: '#7adf6a', dur: 1.3 });
  tag('→ AUSTRIA', 300, t, RUN + .3, SHAME, 90, '#ffe14a');
  tag('TOO EMBARRASSED', 300, t, SHAME + .3, L(10), 76, '#ff8a7a');
  tag('6 MONTHS LATER…', 250, t, L(10), COPS, 80, '#ffffff');
  bigText('POLICE!', 470, COPS + .1, t, { size: 160, col: '#6ab0ff', dur: 1.1 });
  bigText('ESCAPED!', 470, ESC + .5, t, { size: 150, col: '#ffe14a', dur: 1.3 });
  drawCaption(ov, CAPS, t);
};
window.EV = (() => {
  const E = [], ev = (t, type, o = {}) => E.push({ t: +t.toFixed(3), type, ...o });
  for (const v of VO) ev(v.t, 'vo', { id: v.id, d: v.d });
  ev(0, 'street', { d: L(4) }); ev(2.9, 'stamp'); ev(4.4, 'boing');
  ev(L(3), 'paper'); ev(L(3) + 1.9, 'creak');
  ev(L(4) + .3, 'scribble', { d: 1.2 }); ev(L(4) + 1.0, 'stamp');
  ev(L(4) + 2.4, 'street', { d: 1.8 }); ev(L(5), 'murmur', { d: L(6) - L(5) }); ev(L(5) + 1.9, 'shh');
  ev(L(6) + 2.6, 'kaching');
  ev(PAY + .3, 'kaching'); ev(BRIBE, 'kaching');
  ev(RUN, 'steps', { d: SHAME - RUN }); ev(RUN + .2, 'whoosh');
  ev(SHAME + .2, 'sigh');
  ev(L(10), 'murmur', { d: COPS - L(10) }); ev(COPS, 'door'); ev(COPS + .15, 'whistle'); ev(COPS + .9, 'whistle');
  ev(ESC, 'steps', { d: 1.2 }); ev(ESC + .5, 'whoosh');
  ev(L(11) + .2, 'ding');
  return E;
})();
for (const c of CAPS) c.id = 'cap' + c.t0;
window.TEXTS = t => { const c = CAPS.find(c => t >= c.t0 && t < c.t1); return c ? [{ id: c.id, text: c.text, x0: 90, y0: 1260, x1: 990, y1: 1400, pass: true }] : []; };
window.READY = true;
