// main.js — "Rome was saved by geese" (390 BC). 3D sets + flat stick actors, cuts every ~2.5 s, 1–2-word captions.
import * as THREE from 'three';
import { makeStage, shoot, shadowFocus } from './engine/world.js';
import { person, goose, dog, drawPerson, drawGoose, drawDog, ROMAN, GAUL } from './engine/stick.js';
import { chunks, drawCaption } from './engine/caps.js';
import { buildSet, TOP, topH, lowH, PATH } from './set.js';

await document.fonts.load('900 40px "Inter Display"');
const [DURS, WORDS] = await Promise.all(['voice/dur.json', 'voice/words.json'].map(f => fetch(f).then(r => r.json())));
const START = { l1: .3, l2: 6.15, l3: 8.9, l4: 14.35, l5: 17.5, l6: 22.2, l7: 26.05, l8: 28.25, l9: 31.75, l10: 36.1, l11: 40.7 };
const VO = Object.entries(START).map(([id, t]) => ({ id, t, d: DURS[id] }));
const CAPS = chunks(VO, WORDS);
const DUR = 42.6, HONK = 27.9, BASH = 34.45;

const S = makeStage(1080, 1920, { exposure: 1.5 }); S.ticks = [];
buildSet(S);
const ov = document.getElementById('ov').getContext('2d');

// ——— helpers ———
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, u) => a + (b - a) * u;
const ease = u => (u = clamp(u), u * u * (3 - 2 * u));
const V = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
function pathAt(s) {   // point along the cliff ledge path, s ∈ [0,1]
  const n = PATH.length - 1, k = Math.min(n - 1, Math.floor(clamp(s) * n)), u = clamp(s) * n - k;
  return V(PATH[k], PATH[k + 1], u);
}
const walk = (ph, amp = 1, o = {}) => { const s = Math.sin(ph), c = Math.cos(ph);
  return { legs: [{ x: -20 + s * 45 * amp, y: 138 - Math.max(0, -c) * 16 * amp, bend: 14 }, { x: 20 - s * 45 * amp, y: 138 - Math.max(0, c) * 16 * amp, bend: -14 }],
    arms: [{ x: -30 - s * 45 * amp, y: 140 }, { x: 30 + s * 45 * amp, y: 140 }], bob: -Math.abs(c) * 9 * amp, ...o }; };

// an actor redraws only when its pose changes (canvas → texture upload is the slow part)
class Actor {
  constructor(flat, draw, look) { this.f = flat; this.draw = draw; this.look = look; this.key = ''; }
  set(p) { const k = JSON.stringify(p); if (k !== this.key) { this.key = k; this.f.redraw(g => this.draw(g, this.look, p)); } return this; }
  at(x, y, z, s) { this.f.at(x, y, z, s); return this; }
}
const P = (c, o) => new Actor(person(S, o), drawPerson, c);
const Gs = o => new Actor(goose(S, o), (g, _, p) => drawGoose(g, p));

// ——— cast ———
const MANLIUS = { ...ROMAN, cape: '#7a1f1a', crest: '#f0d36a' };
const romans = [0, 1, 2, 3, 4, 5].map(i => P({ ...ROMAN, tunic: ['#b53a2e', '#a8332a', '#bf4634'][i % 3], head: 84 + (i % 2) * 6 }));
const manlius = P(MANLIUS), guard = P(ROMAN);
const hound = new Actor(dog(S), (g, _, p) => drawDog(g, p));
const GV = [GAUL, { ...GAUL, tunic: '#6d4b8c', p1: '#3b2552', hair: '#c96a2a', moustache: '#c96a2a' }, { ...GAUL, tunic: '#2f5f86', p1: '#16334d', hair: '#e8d08a', moustache: '#e8d08a' }];
const lead = P({ ...GAUL, tunic: '#8c3f2a', p1: '#4a1d12', hair: '#e0582a', moustache: '#e0582a' });
const climbers = [0, 1, 2].map(i => P(GV[i]));
const army = [], armyM = GV.map(c => P(c));   // 3 masters; the rest share their canvases
for (let i = 0; i < 15; i++) army.push(i < 3 ? armyM[i].f : person(S, { shared: armyM[i % 3].f }));
const scouts = [P(GV[1]), P(GV[2])];
const geese = [0, 1, 2, 3, 4].map(() => Gs());
const ALL = [...romans, manlius, guard, hound, lead, ...climbers, ...armyM, ...scouts, ...geese];
const flats = [...ALL.map(a => a.f), ...army.slice(3)];

// ——— where everyone is, by story time ———
const ROM_HOME = [[-1, -8], [1.2, -9.2], [3.3, -8.3], [-2.4, -10.4], [0.4, -11.2], [2.6, -10.8]];
const PEN = [[9, -8.6], [10.6, -7.4], [12.2, -8.4], [10, -9.6], [12.6, -7]];
function stage(t) {
  const sleeping = t >= 14.35 && t < HONK + .25, cheer = t >= 36.1;
  // Romans
  romans.forEach((r, i) => {
    let [x, z] = ROM_HOME[i], p;
    const ph = t * 1.7 + i;
    if (t < 6.15) p = { face: { brows: 'flat', mouth: 'smile' }, props: [null, 'spear'], look: Math.sin(ph) * .3, arms: [{ x: -30, y: 150 }, { x: 20, y: 140 }] };
    else if (t < 14.35) p = { face: { brows: 'worried', mouth: 'frown', eyes: 'half', sweat: i === 0 }, props: [i % 2 ? 'bowl' : null, 'spear'], bob: Math.sin(ph) * 3, lean: .06 };
    else if (sleeping) p = { sit: true, face: { eyes: 'closed', mouth: 'o' }, zzz: [[90, -20 - (t * 30 + i * 20) % 60, .9, .8]] };
    else if (!cheer) p = { face: { eyes: 'wide', brows: 'up', mouth: 'o' }, props: [null, 'spear'], look: -.6 };
    else { x = -1 + i * 1.25; z = (t >= 38.3 ? -8.6 : -3.4) - (i % 2) * 1.1; const j = Math.abs(Math.sin(t * 7 + i * 1.3));
      p = { face: { eyes: 'closed', brows: 'up', mouth: 'grin' }, arms: [{ x: -40, y: -170 - j * 20, bend: 20 }, { x: 40, y: -170 - j * 20, bend: -20 }], props: [null, i % 2 ? null : 'spear'], bob: -j * 18 }; }
    r.at(x, topH(x, z), z).set(p);
  });
  // the guard by the edge, and the dog: asleep until the honk
  guard.at(-.2, topH(-.2, -3.4), -3.4).set(t < HONK + .3 ? { sit: true, props: [null, 'spear'], face: { eyes: 'closed', mouth: 'o' }, zzz: [[90, -20 - (t * 30) % 60, 1, .9], [140, -80 - (t * 30) % 60, .7, .6]] }
    : { face: { eyes: 'wide', brows: 'up', mouth: 'shout' }, props: [null, 'spear'], look: .8 });
  hound.at(1.1, topH(1.1, -2.9) + .02, -2.9, .75).set({ t: Math.round(t * 12) / 12 });
  // geese
  geese.forEach((G, i) => {
    let [x, z] = PEN[i], p;
    const honk = t >= HONK ? Math.abs(Math.sin((t - HONK) * 11 + i)) : 0, flap = t >= HONK ? .5 + .5 * Math.sin((t - HONK) * 18 + i * 2) : 0;
    if (t >= 38.3) { [x, z] = [[.6, -5.2], [1.3, -5.6], [2, -3.9], [2.7, -5.6], [3.4, -5.2]][i]; p = { neck: .4, honk: i === 2 ? Math.abs(Math.sin(t * 9)) : 0, flip: false, angry: true, bob: -Math.abs(Math.sin(t * 6 + i)) * 10 }; }
    else if (t >= 36.1) p = { neck: .3, honk, flap: flap * .5, angry: true };
    else if (t >= HONK) p = { neck: .6, honk, flap, angry: true, flip: i === 0, bob: -Math.abs(Math.sin(t * 9 + i)) * 14 };
    else if (i === 0 && t >= 25) p = { neck: ease((t - 25) / .4) * .7, angry: t >= 26.05, flip: true };
    else p = { neck: .1 * Math.sin(t * .8 + i), step: Math.sin(t * 3 + i) * .5, flip: i % 2 === 1, bob: Math.abs(Math.sin(t * 3 + i)) * -3 };
    G.at(x, TOP + .05, z, .6).set(p);
  });
  // Manlius: asleep by his fire → wakes at the honk → runs → shield-bash → thumbs up
  {
    let x = -14.8, z = -13.4, p;
    if (t < HONK + .4) p = { sit: true, face: { eyes: 'closed', mouth: 'o' }, zzz: [[90, -20 - (t * 30) % 60, 1, .9]] };
    else if (t < 31.75) { const u = t - HONK; p = { face: { eyes: 'wide', brows: 'up', mouth: u > 1.2 ? 'shout' : 'o' }, look: Math.sin(u * 3), arms: [{ x: -80, y: -20, bend: -30 }, { x: 80, y: -20, bend: 30 }], bob: u < .4 ? -40 * Math.sin(u / .4 * Math.PI) : 0 }; }
    else if (t < 33.7) { const u = ease((t - 31.75) / 1.95); x = lerp(-7, 0.6, u); z = lerp(-7, -2.4, u);
      p = { ...walk(t * 14, 1.4), lean: .18, face: { brows: 'angry', mouth: 'shout' }, shield: 'front', shieldS: 1.1, look: 1 }; }
    else if (t < 36.1) { const hit = clamp((t - (BASH - .25)) / .25); x = lerp(.6, 2.3, hit); z = lerp(-2.4, -1.7, hit);
      p = { lean: .25 * hit, face: { brows: 'angry', mouth: t > BASH ? 'grin' : 'shout' }, shield: 'front', shieldS: 1.15, legs: [{ x: -60, y: 125, bend: 20 }, { x: 50, y: 135 }], look: 1 }; }
    else if (t < 38.3) { x = 6.5; z = -1.9; p = { face: { brows: 'up', mouth: 'grin' }, shield: 'back', arms: [{ x: -30, y: 150 }, { x: 40, y: -175, bend: -20 }], props: [null, 'sword'] }; }
    else { x = 2; z = -5.9; p = { face: { brows: 'up', mouth: 'grin', eyes: 'half' }, shield: 'back', arms: [{ x: -30, y: 150 }, { x: 70, y: -70, bend: -50 }], look: .5 }; }
    manlius.at(x, topH(x, z), z).set(p);
  }
  // the lead Gaul: climbs, peeks over the edge, gets shoved off
  {
    let pos, p, roll = 0;
    if (t < 19.6) { pos = pathAt(t < 17.5 ? .02 + ease((t - 14.35) / 3) * .2 : .25 + ease((t - 17.5) / 2.1) * .15); p = { ...walk(t * 6, .6), lean: .22, face: { eyes: 'half', brows: 'angry', mouth: 'flat' }, props: [null, 'sword'], look: .7 }; }
    else if (t < 33.7) { const u = ease((t - 19.9) / 1.4); pos = [4, TOP - 1.45 + u * .7, -.55]; p = { face: { eyes: 'half', brows: 'angry', mouth: 'grin' }, look: -.6, arms: [{ x: -60, y: -120 }, { x: 60, y: -120 }] }; }
    else if (t < BASH) { pos = [4, TOP, -.9]; p = { face: { eyes: 'half', brows: 'angry', mouth: 'grin' }, props: [null, 'sword'], arms: [{ x: -30, y: 150 }, { x: 70, y: -90, bend: -30 }], look: -.8 }; }
    else { const u = t - BASH; pos = [4 + u * 2.2, TOP + 1.2 * u - 6 * u * u, -.9 + u * 3.2]; roll = -u * 6;
      p = { face: { eyes: 'wide', brows: 'up', mouth: 'o' }, arms: [{ x: -70, y: -150, bend: 30 }, { x: 70, y: -150, bend: -30 }], legs: [{ x: -50, y: 110 }, { x: 50, y: 110 }] }; }
    lead.at(...pos).set(p); lead.f.roll = roll;
  }
  // climbers behind him on the ledge
  climbers.forEach((c, i) => {
    const s = clamp((t < 17.5 ? .02 + ease((t - 14.35) / 3) * .2 : .25 + ease((t - 17.5) / 2.1) * .15) - (i + 1) * .028, 0, .78), [x, y, z] = pathAt(s);
    c.at(x, y, z).set({ ...walk(t * 6 + i * 2, .6), lean: .22, face: { eyes: 'half', brows: 'angry', mouth: 'flat' }, props: [null, i === 1 ? 'torch' : 'sword'], look: .7 });
    if (t >= BASH + .4) { c.f.m.visible = false; }
  });
  // the scout + friends at the foot of the cliff
  scouts.forEach((c, i) => { const x = -19.5 - i * 1.6, z = 6.5 + i * 1.3;
    c.at(x, lowH(x, z), z).set(i === 0 ? { face: { eyes: 'half', brows: 'angry', mouth: 'grin' }, arms: [{ x: -30, y: 150 }, { x: 70, y: -175, bend: -10 }], look: .6 } : { face: { brows: 'up', mouth: 'o' }, look: .4, props: [null, 'sword'] }); });
  // the army: marching toward the hill, then running back down at the end
  const back = t >= 36.1;
  armyM.forEach((a, k) => a.set({ ...walk(t * 7 + k * 2.1, 1), lean: back ? -.1 : .05, face: back ? { eyes: 'wide', brows: 'up', mouth: 'o' } : { brows: 'angry', mouth: 'shout' }, props: [null, k === 1 ? 'torch' : 'sword'], shield: k === 2 ? 'back' : null, flip: back }));
  army.forEach((f, i) => { const row = Math.floor(i / 5), col = i % 5, x = -6 + col * 3 + (row % 2) * 1.4 + Math.sin(i * 7) * .5, z = 18 + row * 2.4 - (back ? -1 : 1) * (t - 6) * .9;
    f.at(x, lowH(x, z), z, 1); });
}

// ——— the shots (one cut every ~2–2.5 s) ———
// [t0, cam from, cam to, look from, look to, fov, focus]
const SHOTS = [
  [0, [-38, 10, 72], [-32, 9.5, 64], [0, 13, -14], [0, 13.5, -14], 40],                                    // 1 wide: the Capitol at night
  [1.9, [1, TOP + .5, -4.2], [1, TOP + .45, -4.8], [1.5, TOP + 1.9, -9.5], [1.5, TOP + 1.8, -9.5], 44], // 2 low angle on the soldiers
  [3.9, [1.4, TOP + 1.7, -5.5], [1.3, TOP + 1.65, -5.9], [-1, TOP + 1.2, -8], [-1, TOP + 1.2, -8], 30], // 3 "not soldiers"
  [4.9, [10.6, TOP + .9, -5.8], [10.6, TOP + .8, -6.2], [10.6, TOP + .75, -7.4], [10.6, TOP + .75, -7.4], 34], // 4 goose
  [6.15, [2, 1.2, 9], [2, 1.6, 11], [4, 3.2, 40], [4, 3.6, 40], 50],                                  // 5 Gauls marching, city burning behind
  [8.9, [-22, 26, 34], [-19, 25, 30], [0, TOP + 2, -22], [0, TOP + 2, -24], 44],                                  // 6 the hill from below
  [11, [1.2, TOP + 1.5, -4.6], [1.2, TOP + 1.45, -5.4], [1, TOP + 1.1, -9.8], [1, TOP + 1.1, -9.8], 40], // 7 starving soldiers
  [14.35, [-17, 1.3, 14], [-17.4, 1.4, 13], [-21, 4, 4], [-20, 6, 3], 50],                             // 8 the scout points up the path
  [17.5, [-3, 7.5, 15], [-3.5, 8, 14], [-10.5, 5.8, 2.4], [-8.5, 6.8, 2.2], 44],                                     // 9 climbing in silence
  [19.6, [-3.6, TOP + 1.3, -7.8], [-3.3, TOP + 1.25, -7.4], [2.4, TOP + .5, -1.6], [2.6, TOP + .5, -1.6], 48], // 10 sleeping guard, dog; a head pops up
  [22.2, [10.5, TOP + 2.6, 1.5], [10.5, TOP + 2.3, -.5], [10.5, TOP, -20], [10.5, TOP + .3, -20], 46], // 11 the sacred geese, temple behind
  [25, [8.7, TOP + .75, -6.3], [8.75, TOP + .72, -6.7], [8.78, TOP + .6, -8.6], [8.78, TOP + .62, -8.6], 36],  // 12 one goose notices
  [26.05, [8.8, TOP + .7, -7.1], [8.78, TOP + .7, -7.4], [8.76, TOP + .68, -8.6], [8.76, TOP + .68, -8.6], 30], // 13 glare → HONK
  [28.25, [-12.6, TOP + 1.1, -9.8], [-13.2, TOP + 1.2, -10.6], [-14.8, TOP + 1, -13.4], [-14.8, TOP + 1.2, -13.4], 40], // 14 Manlius wakes
  [31.75, 0, 0, 0, 0, 46, t => { const m = manlius.f.m.position; return [[m.x + 2.6, TOP + 1.3, m.z - 4.4], [m.x, TOP + 1, m.z]]; }], // 15 grabs his shield, runs
  [33.7, [7.5, TOP + 2.6, 4.6], [7.8, TOP + 2.2, 5.4], [3.2, TOP + .6, -1.2], [4.8, TOP - 2.2, 1.4], 52],     // 16 the shove, off the cliff
  [36.1, [3.4, TOP + 1.4, 5], [3.4, TOP + 1.5, 4], [3.4, TOP + 1.3, -4], [3.4, TOP + 1.4, -4], 46],    // 17 Romans cheer
  [38.3, [2.1, TOP + 1.1, -1.4], [2.05, TOP + 1.05, -1.7], [2, TOP + .8, -5.6], [2, TOP + .8, -5.6], 56], // 18 geese lineup + Manlius
  [40.7, [2.15, TOP + 1, -1.9], [2.1, TOP + .98, -2.2], [2, TOP + .65, -3.9], [2, TOP + .65, -3.9], 40], // 19 goose honk, follow
];
const shotAt = t => { let k = 0; while (k + 1 < SHOTS.length && t >= SHOTS[k + 1][0]) k++; return k; };

let lastShot = -1;
window.DUR = DUR;
window.render = t => {
  const k = shotAt(t), [t0, c0, c1, l0, l1, fov, fn] = SHOTS[k], t1 = SHOTS[k + 1]?.[0] ?? DUR, u = ease((t - t0) / (t1 - t0));
  const hand = [Math.sin(t * 1.3) * .03, Math.sin(t * 1.7 + 1) * .02, 0];   // a little handheld drift
  stage(t);   // actors first: some shots follow them
  let [pos, look] = fn ? fn(t) : [V(c0, c1, u), V(l0, l1, u)]; pos = pos.map((v, i) => v + hand[i]);
  if (k === 12 && t >= HONK) { const s = Math.exp(-(t - HONK) * 4) * .06; pos = pos.map((v, i) => v + Math.sin(t * 60 + i) * s); }   // honk shake
  if (k === 15 && t >= BASH) { const s = Math.exp(-(t - BASH) * 5) * .08; pos = pos.map((v, i) => v + Math.sin(t * 70 + i * 2) * s); }
  shoot(S, pos, look, { fov });
  if (k !== lastShot) { shadowFocus(S, look[0], look[1], look[2], k === 0 || k === 4 || k === 5 ? 60 : 18); lastShot = k; }
  for (const f of flats) f.face(S.camera);
  S.ticks.forEach(f => f(t, S.camera));
  // focus on what the shot looks at
  S.composer.render();
  // overlay: date tag in the hook, captions, honk burst
  ov.clearRect(0, 0, 1080, 1920);
  if (t < 6) { const a = clamp(t / .3) * clamp((6 - t) / .3); ov.globalAlpha = a; ov.font = '900 54px "Inter Display"'; ov.textAlign = 'center'; ov.lineJoin = 'round';
    ov.lineWidth = 12; ov.strokeStyle = '#000'; ov.strokeText('ROME · 390 BC', 540, 230); ov.fillStyle = '#ffd36a'; ov.fillText('ROME · 390 BC', 540, 230); ov.globalAlpha = 1; }
  if (t >= HONK && t < HONK + .9) { const u2 = (t - HONK) / .9, s = 1 + u2 * .4; ov.save(); ov.translate(540, 430); ov.rotate(-.08); ov.scale(s, s); ov.globalAlpha = 1 - u2 * u2;
    ov.font = '900 190px "Inter Display"'; ov.textAlign = 'center'; ov.textBaseline = 'middle'; ov.lineJoin = 'round'; ov.lineWidth = 30; ov.strokeStyle = '#000'; ov.strokeText('HONK!', 0, 0); ov.fillStyle = '#ffe14a'; ov.fillText('HONK!', 0, 0); ov.restore(); }
  drawCaption(ov, CAPS, t);
};
window.EV = (() => {
  const E = [], ev = (t, type, o = {}) => E.push({ t: +t.toFixed(3), type, ...o });
  for (const v of VO) ev(v.t, 'vo', { id: v.id, d: v.d });
  ev(0, 'night', { d: DUR });
  ev(5.0, 'honk'); ev(5.45, 'honk');
  ev(6.15, 'march', { d: 2.75 }); ev(6.15, 'fire', { d: 2.75 });
  for (let t = 17.6; t < 19.5; t += .55) ev(t, 'step');
  ev(20.1, 'peek'); ev(25.1, 'tick');
  for (let k = 0; k < 9; k++) ev(HONK + k * .21 + (k % 2) * .05, 'honk');
  ev(HONK - .05, 'whoosh');
  ev(28.4, 'gasp'); for (let t = 31.8; t < 33.6; t += .2) ev(t, 'step');
  ev(BASH - .15, 'whoosh'); ev(BASH, 'bash'); ev(BASH + .15, 'yell'); ev(BASH + 1.1, 'thud');
  ev(36.1, 'crowd', { d: 2.2 }); ev(38.6, 'honk'); ev(41.0, 'honk'); ev(41.3, 'honk');
  return E;
})();
for (const c of CAPS) c.id = 'cap' + c.t0;
window.TEXTS = t => {
  const out = []; const c = CAPS.find(c => t >= c.t0 && t < c.t1);
  if (c) out.push({ id: c.id, text: c.text, x0: 90, y0: 1260, x1: 990, y1: 1400, pass: true });   // spoken captions follow the voice
  if (t < 6) out.push({ id: 'tag', text: 'ROME · 390 BC', x0: 200, y0: 190, x1: 880, y1: 260 });
  if (t >= HONK && t < HONK + .9) out.push({ id: 'honk', text: 'HONK!', x0: 120, y0: 320, x1: 960, y1: 540, pass: true });
  return out;
};
window.READY = true;
