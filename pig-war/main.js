// main.js — "The Pig War" (1859). 3D island farm + bay + flat stick actors, a cut every ~2 s, 1–2-word captions.
import * as THREE from 'three';
import { makeStage, shoot, shadowFocus, easeOut, cutKick } from './engine/world.js';
import { person, pig, drawPerson, drawPig, Actor, walk } from './engine/stick.js';
import { chunks, drawCaption } from './engine/caps.js';
import { buildSet, H, PATCH, SHIPS, CAMP } from './set.js';

await document.fonts.load('900 40px "Inter Display"');
const [DURS, WORDS] = await Promise.all(['voice/dur.json', 'voice/words.json'].map(f => fetch(f).then(r => r.json())));
const START = {}; { let t = .3; for (const k of Object.keys(DURS)) { START[k] = +t.toFixed(2); t += DURS[k] + .3; } }
const VO = Object.entries(START).map(([id, t]) => ({ id, t, d: DURS[id] }));
const CAPS = chunks(VO, WORDS);
const L = k => START['l' + k];
const DUR = +(L(11) + DURS.l11 + .5).toFixed(2), BANG = L(3) + .55;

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
const cutlar = P({ tunic: '#8a3a2a', pattern: 'plaid', p1: '#4a1a12', p2: '#e6c252', hat: 'slouch', hatCol: '#7a6040', moustache: '#6a4a2a', belt: '#3a2a1a' });
const griffin = P({ tunic: '#2e2a30', hat: 'tall', belt: '#6a4a2a', moustache: '#d8d0c0', head: 84 });
const pickett = P({ tunic: '#2a3a6a', belt: '#e8e4da', hat: 'kepi', hair: '#8a5a2a', long: true, moustache: '#8a5a2a' });
const USM = [0, 1, 2].map(i => P({ tunic: ['#2a3a6a', '#26355f', '#2f4072'][i], belt: '#e8e4da', hat: 'kepi', moustache: [null, '#3a2a1a', '#8a6a3a'][i] }));
const UKM = [0, 1].map(i => P({ tunic: '#b8302a', belt: '#f2f2f2', hat: 'shako', plume: '#f2f2f2', moustache: [null, '#5a3a22'][i] }));
const piggy = new Actor(pig(S), (g, _, p) => drawPig(g, p));
const us = []; for (let i = 0; i < 27; i++) us.push(i < 3 ? USM[i].f : person(S, { shared: USM[i % 3].f }));
const uk = []; for (let i = 0; i < 30; i++) uk.push(i < 2 ? UKM[i].f : person(S, { shared: UKM[i % 2].f }));
const flats = [cutlar, griffin, pickett, piggy, ...USM, ...UKM].map(a => a.f).concat(us.slice(3), uk.slice(2));

// the American line across the slope, facing the bay (they arrive marching from the camp)
const LINE = us.map((_, i) => [-12 + (i % 9) * 3 + (i / 9 | 0) * 1.4, -9 - (i / 9 | 0) * 1.8]);
const marchAt = (i, t) => { const [x, z] = LINE[i], u = clamp((t - L(5) - 1.8 - (i % 9) * .05) / 3.5); return [lerp(CAMP[0] + (i % 5), x, u), lerp(CAMP[1] - (i / 5 | 0), z, u)]; };
// redcoats on the ships' decks (ten per ship)
const shipY = (i, t) => -.3 + Math.sin(t * .9 + i * 2) * .12;
const deckAt = (i, t) => { const k = i / 10 | 0, [x, z, s] = SHIPS[k]; return [x + (-12 + (i % 10) * 2.6) * s, shipY(k, t) + 3.7 * s, z + 2.4 * s]; };

function stage(t) {
  const standoff = t < L(2) || t >= L(7);
  SET.grave.visible = t >= L(10) + 1.6;
  // —— American soldiers ——
  us.forEach((f, i) => {
    let p = null;
    if (standoff && t < L(10)) p = LINE[i];
    else if (t >= L(5) + 1.8 && t < L(7)) p = marchAt(i, t);
    else if (t >= L(10) && t < L(10) + 1.6 && i < 4) p = [6.6 - 3 + i * 1.1, 1.6];
    if (!p) return f.m.visible = false; f.m.visible = true; f.at(...onH(...p));
  });
  const marching = t >= L(5) + 1.8 && t < L(7) && t < L(5) + 5.5, waiting = t >= L(9) && t < L(10);
  USM.forEach((a, k) => a.set(marching ? walk(t * 8 + k, .9, { props: [null, 'rifle'], face: { brows: 'angry', mouth: 'flat' } })
    : waiting ? { sit: true, face: { eyes: 'closed', brows: 'flat', mouth: k % 2 ? 'o' : 'flat' }, zzz: [[40, -10 - ((t * 40 + k * 20) % 60), .7, .9]], props: [null, null], arms: [{ x: 20, y: 60 }, { x: -20, y: 60 }] }
    : t >= L(10) ? { arms: [{ x: -30, y: 150 }, { x: -25, y: -165, bend: -40 }], face: { eyes: 'half', brows: 'worried', mouth: 'frown' } }
    : t >= L(8) ? { arms: [{ x: 60, y: -40, bend: -10 }, { x: 10, y: -20 }], props: ['rifle', null], face: { eyes: 'wide', brows: 'worried', mouth: 'flat', sweat: k === 1 }, look: -.2 }
    : { props: [null, 'rifle'], face: { brows: 'angry', mouth: 'flat' }, look: -.3 }));
  // —— redcoats on deck ——
  uk.forEach((f, i) => { if (!(t < L(2) || (t >= L(6) && t < L(9)))) return f.m.visible = false; f.m.visible = true; f.at(...deckAt(i, t), 1.15); });
  UKM.forEach((a, k) => a.set(t >= L(8) ? { arms: [{ x: 60, y: -40, bend: -10 }, { x: 10, y: -20 }], props: ['rifle', null], face: { eyes: 'wide', brows: 'worried', mouth: 'flat' } } : { props: [null, 'rifle'], face: { brows: 'angry', mouth: 'flat' } }));
  // —— the pig ——
  const PG = [PATCH[0] + 1.2, PATCH[1] - .4];
  if (t < L(2)) piggy.at(...onH(...PG), .7).set({ eat: Math.sin(t * 7) > 0, happy: true });
  else if (t < BANG) piggy.at(...onH(...PG), .7).set({ eat: Math.sin(t * 7) > 0, happy: true });
  else if (t < BANG + .25) piggy.at(...onH(...PG, .35 * Math.sin(Math.PI * (t - BANG) / .25)), .7).set({ scared: true });
  else if (t < L(5)) { piggy.at(...onH(...PG, .3), .7).set({ dead: true, still: true }); piggy.f.roll = Math.PI; }
  else if (t >= L(10) + 1.6) { piggy.f.roll = 0; const u = t - L(10) - 1.6; piggy.at(6.6, H(6.6, -1) + 1.2 + u * .35 + Math.sin(t * 3) * .08, -1, .6).set({ halo: true, happy: true, wink: t > DUR - 1.1 && t < DUR - .6, still: true }); }
  else piggy.hide();
  if (t < BANG + .25 || t >= L(10) + 1.6) piggy.f.roll = 0;
  piggy.f.m.material.opacity = 1;
  // —— Cutlar ——
  if (t >= L(2) + 2.0 && t < L(5) + 1.8) {
    const p = t < L(3) ? { face: { eyes: 'angry', brows: 'angry', mouth: 'shout' }, arms: [{ x: -30, y: 150 }, { x: 90, y: -120, bend: -20 }], look: .7, bob: Math.round(Math.sin(t * 14)) * 5 }
      : t < BANG + .4 ? { arms: [{ x: 60, y: -40, bend: -10 }, { x: 10, y: -20 }], props: ['rifle', null], face: { eyes: 'angry', brows: 'angry', mouth: 'flat' }, look: .8 }
      : t < L(5) ? { props: [null, 'rifle'], face: { eyes: 'wide', brows: 'up', mouth: 'o' }, look: .5 } : { props: [null, 'rifle'], face: { eyes: 'wide', brows: 'worried', mouth: 'frown', sweat: true }, arms: [{ x: -30, y: 150 }, { x: -40, y: -60, bend: -30 }] };
    cutlar.at(...onH(-2.0, .8)).set(p);
  } else cutlar.hide();
  // —— Griffin (Hudson's Bay Company) ——
  if (t >= L(4) && t < L(5) + 1.8) griffin.at(...onH(.6, 1.6)).set(t < L(5) ? { face: { brows: 'angry', mouth: 'shout' }, arms: [{ x: -30, y: 150 }, { x: -110, y: -60, bend: 10 }], look: -.7 }
    : { props: ['scroll', null], face: { brows: 'angry', mouth: 'shout' }, arms: [{ x: 50, y: -60, bend: 20 }, { x: -110, y: -80 }], look: -.7, bob: Math.round(Math.sin(t * 12)) * 5 });
  else griffin.hide();
  // —— Captain Pickett ——
  if (t >= L(7) && t < L(9)) pickett.at(...onH(-4, -5.6)).set(t < L(8) ? { face: { brows: 'angry', mouth: 'grin' }, arms: [{ x: -30, y: 150 }, { x: 60, y: -150, bend: -10 }], look: -.3 }
    : { face: { brows: 'up', mouth: 'shout' }, arms: [{ x: -30, y: 150 }, { x: 70, y: -170 }], look: .3 });
  else if (t >= L(10) && t < L(10) + 1.6) pickett.at(...onH(5.2, 1.6)).set({ props: [null, null], face: { brows: 'up', mouth: 'grin' }, arms: [{ x: -30, y: 150 }, { x: 70, y: -20, bend: -20 }] });
  else pickett.hide();
  // a redcoat joins him for the friendly handshake
  if (t >= L(10) && t < L(10) + 1.6) { UKM[0].at(...onH(6.4, 1.6)).set({ face: { brows: 'up', mouth: 'grin' }, arms: [{ x: -70, y: -20, bend: 20 }, { x: 30, y: 150 }] }); }
}

// ——— shots: [t0, camFrom, camTo, lookFrom, lookTo, fov, followFn] ———
const SHIP = k => { const [x, z, s] = SHIPS[k]; return [x, 4 * s, z]; };
const SHOTS = [
  [0, [-2, 5, 2], [-2, 5.4, 3], [0, 3, -60], [0, 3, -60], 50],                                           // standoff: the line and the bay
  [2.4, [SHIP(1)[0] - 14, 6, SHIP(1)[2] + 22], [SHIP(1)[0] - 12, 6, SHIP(1)[2] + 20], SHIP(1), SHIP(1), 44],   // a warship
  [3.9, [PATCH[0] + 2.9, H(...PATCH) + 1.1, PATCH[1] + 1.5], [PATCH[0] + 2.8, H(...PATCH) + 1.05, PATCH[1] + 1.3], [PATCH[0] + 1.3, H(...PATCH) + .45, PATCH[1] - .4], [PATCH[0] + 1.3, H(...PATCH) + .45, PATCH[1] - .4], 42],   // …a pig
  [L(2), [8, 5.5, 12], [7, 5, 11], [-3, 1.5, -1], [-3, 1.5, -1], 50],                                    // the farm
  [L(2) + 2.0, [-1.0, H(-2, .8) + 1.6, 3.4], [-1.2, H(-2, .8) + 1.6, 3.1], [-2, H(-2, .8) + 1.5, .8], [-2, H(-2, .8) + 1.5, .8], 42],   // Cutlar
  [L(2) + 3.5, [PATCH[0] + 3.0, H(...PATCH) + 1.2, PATCH[1] + 1.4], [PATCH[0] + 2.8, H(...PATCH) + 1.1, PATCH[1] + 1.2], [PATCH[0] + 1.2, H(...PATCH) + .4, PATCH[1] - .4], [PATCH[0] + 1.2, H(...PATCH) + .4, PATCH[1] - .4], 40],   // munch
  [L(3), [-4.6, H(0, 0) + 1.7, 2.8], [-4.4, H(0, 0) + 1.7, 2.6], [0, H(0, 0) + .9, -.4], [0, H(0, 0) + .9, -.4], 46],   // so he shot it
  [L(4), [-.8, H(0, 0) + 1.6, 4.6], [-1, H(0, 0) + 1.6, 4.2], [.6, H(.6, 1.6) + 1.5, 1.6], [.6, H(.6, 1.6) + 1.5, 1.6], 42],   // the company man
  [L(5), [-.7, H(0, 0) + 1.6, 6.6], [-.7, H(0, 0) + 1.6, 6.0], [-.7, H(0, 0) + 1.4, 1.1], [-.7, H(0, 0) + 1.4, 1.1], 50],   // "arrest him!"
  [L(5) + 1.8, [-6, 3.2, -5], [-6.5, 3.2, -5.5], [-11, 2.2, 6], [-10, 2, 4], 50],                                  // the Americans march in
  [L(6), [0, 1.6, -25], [0, 1.8, -27], [0, 6, -75], [0, 6, -75], 46],                                    // warships
  [L(7), [-14, 2.2, -3], [-14, 2.4, -4], [4, 1.2, -11], [4, 1.2, -11], 48],                              // the American line
  [L(7) + 2.0, [SHIP(0)[0] + 18, 7, SHIP(0)[2] + 24], [SHIP(0)[0] + 16, 7, SHIP(0)[2] + 22], SHIP(0), SHIP(0), 44],   // 2,140 British
  [L(8), [-2.6, H(-4, -5.6) + 1.7, -3.2], [-2.8, H(-4, -5.6) + 1.7, -3.5], [-4, H(-4, -5.6) + 1.6, -5.6], [-4, H(-4, -5.6) + 1.6, -5.6], 42],   // don't fire first
  [L(8) + 1.6, [-4.4, H(-6, -9) + 1.7, -6.8], [-4.6, H(-6, -9) + 1.7, -7.1], [-6, H(-6, -9) + 1.5, -9], [-6, H(-6, -9) + 1.5, -9], 40],   // nervous finger
  [L(9), [3.2, H(3,-5) + 2.0, -4.8], [2.4, H(2,-5.4) + 2.1, -5.4], [-.5, H(0,-10) + 1.5, -11], [-.5, H(0,-10) + 1.5, -11], 52],   // waiting… for years
  [L(10), [5.4, H(5.8, 1.6) + 1.6, 5.0], [5.6, H(5.8, 1.6) + 1.6, 4.6], [5.8, H(5.8, 1.6) + 1.4, 1.6], [5.8, H(5.8, 1.6) + 1.4, 1.6], 44],   // friends, zero dead
  [L(10) + 1.6, [6.4, H(6.6, -1) + 1.4, 3.2], [6.5, H(6.6, -1) + 1.6, 2.8], [6.6, H(6.6, -1) + .9, -1], [6.6, H(6.6, -1) + 1.6, -1], 44],   // the grave
  [L(11), [6.6, H(6.6, -1) + 2.6, 1.6], [6.6, H(6.6, -1) + 2.8, 1.4], [6.6, H(6.6, -1) + 2.4, -1], [6.6, H(6.6, -1) + 2.6, -1], 40],   // pig angel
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
  if (t >= BANG && t < BANG + .3) { const s = .06 * (1 - (t - BANG) / .3); pos = pos.map((v, i) => v + Math.sin(t * 80 + i) * s); }
  shoot(S, pos, look, { fov: fov * (k ? cutKick(t - t0) : 1) });
  if (k !== lastShot) { shadowFocus(S, look[0], look[1], look[2], [0, 1, 3, 9, 10, 11, 12, 15].includes(k) ? 50 : 16); lastShot = k; }
  for (const f of flats) f.face(S.camera);
  S.ticks.forEach(f => f(t, S.camera));
  S.composer.render();
  ov.clearRect(0, 0, 1080, 1920);
  if (t >= BANG && t < BANG + .07) { ov.fillStyle = 'rgba(255,255,255,.85)'; ov.fillRect(0, 0, 1080, 1920); }
  tag('SAN JUAN ISLAND · 1859', 230, t, 0, 5.2);
  tag('LYMAN CUTLAR', 300, t, L(2) + 2.1, L(2) + 3.5, 80, '#ffffff');
  bigText('BANG!', 450, BANG, t, { size: 200, col: '#ff6a4a', dur: 1.0 });
  tag('HUDSON\'S BAY COMPANY', 300, t, L(4) + .1, L(5), 64, '#ffffff');
  bigText('ARREST HIM!', 450, L(5) + .4, t, { size: 120, col: '#ff6a4a', dur: 1.3 });
  tag('U.S. ARMY', 300, t, L(5) + 2.0, L(6), 90, '#ffffff');
  bigText('WARSHIPS!', 450, L(6) + .1, t, { size: 150, dur: 1.2 });
  tag('461 AMERICANS', 300, t, L(7) + .3, L(7) + 2.0, 84, '#9fc4ff');
  tag('2,140 BRITISH', 300, t, L(7) + 2.1, L(8), 84, '#ff8a7a');
  bigText('DON\'T FIRE FIRST!', 450, L(8) + .3, t, { size: 104, col: '#ffe14a', dur: 1.6 });
  if (t >= L(9) + .8 && t < L(10)) { const y = Math.min(1872, 1859 + Math.floor((t - L(9) - .8) / ((L(10) - L(9) - 1.1) / 13))); tag(String(y), 360, t, L(9) + .8, L(10), 190, '#ffe14a'); }
  tag('SOLDIERS KILLED: 0', 300, t, L(10) + .2, L(10) + 1.6, 76, '#ffffff');
  tag('PIGS KILLED: 1', 300, t, L(10) + 1.7, L(11), 84, '#ff8a7a');
  drawCaption(ov, CAPS, t);
};
window.EV = (() => {
  const E = [], ev = (t, type, o = {}) => E.push({ t: +t.toFixed(3), type, ...o });
  for (const v of VO) ev(v.t, 'vo', { id: v.id, d: v.d });
  ev(0, 'sea', { d: L(2) }); ev(L(6), 'sea', { d: L(9) - L(6) });
  ev(3.95, 'oink'); ev(L(2) + .3, 'birds', { d: L(5) - L(2) }); ev(L(2) + 3.6, 'munch', { d: 1.2 }); ev(L(2) + 4.4, 'oink');
  ev(BANG, 'gun'); ev(BANG + .05, 'squeal');
  ev(L(4) + .2, 'grumble'); ev(L(5) + .4, 'grumble');
  ev(L(5) + 1.8, 'march', { d: 3.6 }); ev(L(6) + .1, 'horn'); ev(L(7) + 2.1, 'horn');
  ev(L(8) + .3, 'shout'); ev(L(9), 'snore', { d: L(10) - L(9) });
  ev(L(10) + 1.7, 'harp'); ev(DUR - 1.0, 'oink');
  return E;
})();
for (const c of CAPS) c.id = 'cap' + c.t0;
window.TEXTS = t => { const c = CAPS.find(c => t >= c.t0 && t < c.t1); return c ? [{ id: c.id, text: c.text, x0: 90, y0: 1260, x1: 990, y1: 1400, pass: true }] : []; };
window.READY = true;
