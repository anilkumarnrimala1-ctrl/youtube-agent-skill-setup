// main.js — "The Great Emu War" (1932). 3D farm + flat stick actors, a cut every ~2 s, 1–2-word captions.
import * as THREE from 'three';
import { makeStage, shoot, shadowFocus } from './engine/world.js';
import { person, emu, drawPerson, drawEmu } from './engine/stick.js';
import { chunks, drawCaption } from './engine/caps.js';
import { buildSet, makeTruck, makeGun, makeCasings, H } from './set.js';

await document.fonts.load('900 40px "Inter Display"');
const [DURS, WORDS] = await Promise.all(['voice/dur.json', 'voice/words.json'].map(f => fetch(f).then(r => r.json())));
const START = { l1: .3, l2: 5.45, l3: 8.85, l4: 12.5, l5: 15.8, l6: 18.7, l7: 20.8, l8: 23.9, l9: 26.6, l10: 29.8, l11: 32.6 };
const VO = Object.entries(START).map(([id, t]) => ({ id, t, d: DURS[id] }));
const CAPS = chunks(VO, WORDS);
const DUR = 34.6, FIRE = 15.0, JAM = 24.55;

const S = makeStage(1080, 1920, { exposure: 1.05 }); S.ticks = [];
S.bloom.strength = .25; S.bloom.threshold = .97;   // daylight: only the muzzle flash and the sun should glow
buildSet(S);
const ov = document.getElementById('ov').getContext('2d');

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, u) => a + (b - a) * u;
const ease = u => (u = clamp(u), u * u * (3 - 2 * u));
const V = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
const walk = (ph, amp = 1, o = {}) => { const s = Math.sin(ph), c = Math.cos(ph);
  return { legs: [{ x: -20 + s * 45 * amp, y: 138 - Math.max(0, -c) * 16 * amp, bend: 14 }, { x: 20 - s * 45 * amp, y: 138 - Math.max(0, c) * 16 * amp, bend: -14 }],
    arms: [{ x: -30 - s * 45 * amp, y: 140 }, { x: 30 + s * 45 * amp, y: 140 }], bob: -Math.abs(c) * 9 * amp, ...o }; };
class Actor {   // redraws only when the pose changes
  constructor(flat, draw, look) { this.f = flat; this.draw = draw; this.look = look; this.key = ''; }
  set(p) { const k = JSON.stringify(p); if (k !== this.key) { this.key = k; this.f.redraw(g => this.draw(g, this.look, p)); } return this; }
  at(x, y, z, s) { this.f.at(x, y, z, s); this.f.m.visible = true; return this; }
  hide() { this.f.m.visible = false; return this; }
}
const P = c => new Actor(person(S), drawPerson, c);
const E = () => new Actor(emu(S), (g, _, p) => drawEmu(g, p));

// ——— cast ———
const DIGGER = { tunic: '#a8935e', pattern: 'pockets', belt: '#5a4022', hat: 'slouch', pinned: true, hatCol: '#7d6a45', head: 84 };
const soldiers = [0, 1, 2, 3].map(i => P({ ...DIGGER, tunic: ['#a8935e', '#9e8a57', '#b09a63', '#a38f5a'][i], head: 82 + (i % 2) * 6 }));
const gunner = soldiers[0], rider = soldiers[1];
const major = P({ ...DIGGER, tunic: '#97835a', wide: 168, moustache: '#4a3020', hatCol: '#6a5636' });
const farmer = P({ tunic: '#4a6fa5', pattern: 'plaid', p1: '#24395e', p2: '#c9d4e8', hat: 'slouch', hatCol: '#d9b86a', band: '#8a5a2a', moustache: '#9a9a9a' });
const hero = E();
const flockM = [E(), E(), E()], flock = [];
for (let i = 0; i < 18; i++) flock.push(i < 3 ? flockM[i].f : emu(S, { shared: flockM[i % 3].f }));
const truck = makeTruck(S), tgun = makeGun(S, false); truck.add(tgun.g); tgun.g.position.set(-1.6, .55, 0); tgun.g.rotation.y = -Math.PI / 2;
const GUN = [-4, -3.6], gun = makeGun(S); gun.g.position.set(GUN[0], H(...GUN), GUN[1]);
const casings = makeCasings(S, GUN[0] + .55, GUN[1] + .5);
const flats = [...soldiers, major, farmer, hero, ...flockM].map(a => a.f).concat(flock.slice(3));

// flock home spots in the wheat (seeded), the hero at the front edge
const R = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const HOME = flock.map(() => [(R() - .5) * 28, -9.5 - R() * 18]);
const ES = .7;   // emu scale: 1.7 m tall

function stage(t) {
  // —— emus ——
  const scatter = t >= FIRE + .5 && t < 18.7, chase = t >= 20.8 && t < 23.9;
  flock.forEach((f, i) => {
    let [x, z] = HOME[i];
    if (scatter) { const dx = x - GUN[0], dz = z - GUN[1], d = Math.hypot(dx, dz), u = t - FIRE - .5; x += dx / d * u * 9 + Math.sin(i * 3) * u * 4; z += dz / d * u * 9; }
    else if (chase && i < 5) { x = -6 + i * 2.6 + (t - 20.8) * 14; z = 1.2 + (i % 2) * 1.3; }
    else if (t >= 18.7 && t < 29.8) { f.m.visible = false; return; }
    f.m.visible = true; f.at(x, H(x, z), z, ES);
  });
  const running = scatter || chase;
  flockM.forEach((a, k) => a.set(running ? { run: Math.round((t * 16 + k * 2) % 6.283 * 4) / 4, flip: chase ? false : k === 1 } : { peck: .18 + .17 * Math.sin(t * 3 + k * 2), flip: k === 2, chew: t * 9 + k }));
  // the hero emu
  if (t < FIRE + .5 || t >= 29.8) {
    const p = t < 5.45 ? { smug: true, look: .6 } : t < 29.8 ? { peck: .2 + .15 * Math.sin(t * 3), chew: t * 9 } : t < 32.6 ? { peck: t < 31 ? .3 : 0, chew: t * 10, smug: t >= 31, look: .6 } : { smug: true, wink: t > 33.2 && t < 33.9, look: .6 };
    hero.at(2.2, H(2.2, -8), -8, ES).set(p);
  } else if (t >= 18.7 && t < 23.9) { const x = t < 20.8 ? -14 + (t - 18.7) * 14 : 10 + (t - 20.8) * 14; hero.at(x, H(x, 1.8), 1.8, ES).set({ run: Math.round((t * 18) % 6.283 * 4) / 4, look: .4 }); }
  else hero.hide();
  // —— truck ——
  let tx = -80;
  if (t >= 8.85 && t < 10.6) tx = lerp(-34, -9, ease((t - 8.85) / 1.7));
  else if (t >= 10.6 && t < 20.8) tx = -9;
  else if (t >= 20.8 && t < 22.3) tx = -25 + (t - 20.8) * 9;
  else if (t >= 22.3 && t < 23.9) tx = -11.5 + 2.5 * ease((t - 22.3) / .8);
  const bump = t >= 20.8 && t < 22.6 ? Math.sin(t * 19) * .07 : 0;
  truck.position.set(tx, bump, 2.2); truck.rotation.z = bump * .6; truck.rotation.x = bump * .4;
  tgun.flash(t >= 20.9 && t < 22.3 && Math.floor(t * 24) % 2 === 0);
  // —— soldiers ——
  soldiers.forEach(s => s.hide()); major.hide(); farmer.hide();
  if (t < 5.45) {   // the lineup: saluting
    soldiers.forEach((s, i) => { const x = -5.6 + i * 1.3; s.at(x, H(x, 1.4), 1.4).set({ arms: [{ x: -30, y: 150 }, { x: -25, y: -165, bend: -40 }], face: { brows: 'flat', mouth: 'smile' }, look: Math.sin(i) * .3, props: [i % 2 ? 'rifle' : null, null] }); });
    major.at(-.6, H(-.6, 1.9), 1.9).set({ arms: [{ x: -30, y: 150 }, { x: -25, y: -165, bend: -40 }], face: { brows: 'angry', mouth: 'grin' } });
  }
  if (t >= 7.2 && t < 8.85) {   // the farmer, furious
    const k = Math.sin(t * 14) > 0; farmer.at(-3.2, H(-3.2, -4.2), -4.2).set({ face: { brows: 'angry', mouth: 'shout' }, arms: [{ x: -30, y: 150 }, { x: 40, y: k ? -180 : -150, bend: -20 }], look: -.6, bob: k ? -6 : 0 });
  }
  if (t >= 8.85 && t < 10.6) { rider.at(tx - 1.6, 1.1, 2.6).set({ face: { brows: 'up', mouth: 'grin' }, arms: [{ x: -30, y: 150 }, { x: 60, y: -120, bend: -20 }], props: [null, null] });
    major.at(tx - 2.4, 1.1, 1.8).set({ props: [null, 'binoc'], arms: [{ x: -30, y: 150 }, { x: -60, y: -90, bend: -30 }], face: { brows: 'angry', mouth: 'flat' } }); }
  if (t >= 10.6 && t < 20.8 || t >= 23.9) {   // at the ground gun
    const firing = t >= FIRE && t < 18.7, jammed = t >= JAM && t < 26.6, tired = t >= 26.6;
    gunner.at(GUN[0] - .05, H(GUN[0], GUN[1] + .8), GUN[1] + .8).set({ sit: true, look: -.3,
      face: jammed ? { eyes: 'wide', brows: 'worried', mouth: 'o', sweat: true } : tired ? { eyes: 'half', brows: 'worried', mouth: 'frown' } : firing ? { brows: 'angry', mouth: 'shout' } : { brows: 'angry', mouth: 'grin' },
      arms: jammed ? [{ x: -80, y: -30, bend: -30 }, { x: 80, y: -30, bend: 30 }] : [{ x: 20, y: 60 }, { x: -10, y: 70 }], bob: firing ? Math.sin(t * 60) * 4 : 0 });
    major.at(-6.2, H(-6.2, -2.4), -2.4).set(t < 14.2 ? { props: [null, 'binoc'], arms: [{ x: -30, y: 150 }, { x: -60, y: -90, bend: -30 }], face: { brows: 'angry', mouth: 'flat' } }
      : jammed || tired ? { arms: [{ x: -30, y: 150 }, { x: -70, y: -120, bend: -40 }], face: { eyes: 'closed', brows: 'worried', mouth: 'frown' }, look: -.4 }
      : { arms: [{ x: -30, y: 150 }, { x: 90, y: -150, bend: -10 }], face: { brows: 'angry', mouth: 'shout' } });
    soldiers[2].at(-5.4, H(-5.4, -1.5), -1.5).set({ props: [null, 'rifle'], face: tired ? { eyes: 'half', mouth: 'frown' } : { brows: 'up', mouth: firing ? 'o' : 'smile' }, look: -.5 });
  }
  if (t >= 20.8 && t < 23.9) { const sad = t >= 22.3;
    rider.at(tx - 2.2, 1.1 + bump, 2.6).set({ sit: true, face: sad ? { eyes: 'half', brows: 'worried', mouth: 'frown' } : { brows: 'angry', mouth: 'shout' }, arms: [{ x: 60, y: 40 }, { x: 70, y: 30 }], look: .8, bob: Math.round(bump * 100) }); }
  gun.flash(t >= FIRE && t < 18.6 && Math.floor(t * 24) % 2 === 0);
  gun.smoke(t >= JAM ? (t - JAM) / 1.2 : 0);
  casings(t < FIRE ? 0 : t < 26.6 ? (t - FIRE) * 40 : 140 + ease((t - 26.6) / 2.6) * 760);
}

// ——— shots: [t0, camFrom, camTo, lookFrom, lookTo, fov, followFn] ———
const tpos = () => truck.position, hpos = () => hero.f.m.position;
const SHOTS = [
  [0, [-26, 7, 22], [-23, 6.6, 19], [0, 1, -25], [0, 1, -25], 50],                                      // the farm, 1932
  [1.6, [-3.4, .7, 6.2], [-3.4, .75, 5.6], [-3.4, 1.7, 1.5], [-3.4, 1.75, 1.5], 46],                    // soldiers salute
  [3.2, [2.75, 1.65, -5.4], [2.6, 1.65, -5.8], [2.45, 1.62, -8], [2.45, 1.62, -8], 36],                 // smug emu: "and lost"
  [5.45, [9, 2.4, -2], [7, 2.6, -3], [-1, .6, -20], [-1, .6, -21], 50],                                 // the flock eating
  [7.2, [-1.6, 1.3, -.6], [-1.8, 1.3, -1], [-3, 1.35, -4.8], [-3, 1.35, -4.8], 42],                    // the farmer
  [8.85, 0, 0, 0, 0, 46, () => { const p = tpos(); return [[p.x + 7, 1.5, -1.8], [p.x - .5, 1.3, 2.2]]; }],  // the army arrives
  [10.6, [.2, 1.3, -.8], [-.3, 1.25, -1.2], [-4.2, .8, -3.2], [-4.2, .8, -3.2], 40],                   // setting up the gun
  [12.5, [-2.7, 1.5, -1.8], [-2.8, 1.45, -2.2], [-5, .8, -18], [-5, .8, -18], 42],                    // over the gun at the flock
  [14.2, [.6, 1.1, -3.3], [.2, 1.1, -3.3], [-4, .85, -3.3], [-4, .85, -3.3], 48],                    // "and fire"
  [15.8, [-2, 13, 8], [-2, 15, 10], [0, 0, -20], [0, 0, -21], 50],                                     // they scatter
  [18.7, 0, 0, 0, 0, 42, () => { const p = hpos(); return [[p.x - 1.6, 1.2, 7], [p.x + 1, 1.1, 1.8]]; }], // 50 km/h
  [20.8, 0, 0, 0, 0, 48, () => { const p = tpos(); return [[p.x - 7, 2.6, 4], [p.x + 9, 1.2, 1.8]]; }],   // the truck chase
  [22.3, 0, 0, 0, 0, 42, () => { const p = tpos(); return [[p.x + 5.5, 1.5, 5], [p.x - .5, 1.4, 2.2]]; }], // couldn't keep up
  [23.9, [-1.4, .95, -3.3], [-1.6, .95, -3.3], [-4, .85, -3.3], [-4, .85, -3.3], 44],                 // the jam
  [26.6, [-1.2, 1.5, -2.9], [-1.3, 1.6, -2.8], [-3.6, .35, -3.1], [-3.6, .4, -3.1], 46],                      // ten thousand bullets
  [29.8, [6, 1.7, -3.6], [5, 1.7, -4], [0, .8, -14], [0, .8, -14], 44],                                // still eating the wheat
  [32.6, [2.75, 1.66, -5.5], [2.65, 1.66, -5.8], [2.45, 1.62, -8], [2.45, 1.62, -8], 34],              // the wink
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
const count = t => Math.round(ease((t - 26.8) / 2.2) * 9860).toLocaleString('en-US');

let lastShot = -1;
window.DUR = DUR;
window.render = t => {
  const k = shotAt(t), [t0, c0, c1, l0, l1, fov, fn] = SHOTS[k], t1 = SHOTS[k + 1]?.[0] ?? DUR, u = ease((t - t0) / (t1 - t0));
  stage(t);
  const hand = [Math.sin(t * 1.3) * .03, Math.sin(t * 1.7 + 1) * .02, 0];
  let [pos, look] = fn ? fn(t) : [V(c0, c1, u), V(l0, l1, u)]; pos = pos.map((v, i) => v + hand[i]);
  if (t >= FIRE && t < 18.6) { const s = .025; pos = pos.map((v, i) => v + Math.sin(t * 90 + i * 2) * s); }   // gunfire shake
  if (t >= JAM && t < JAM + .3) { const s = .05 * (1 - (t - JAM) / .3); pos = pos.map((v, i) => v + Math.sin(t * 70 + i) * s); }
  shoot(S, pos, look, { fov });
  if (k !== lastShot) { shadowFocus(S, look[0], 0, look[2], [0, 3, 9].includes(k) ? 50 : 16); lastShot = k; }
  for (const f of flats) f.face(S.camera);
  S.ticks.forEach(f => f(t, S.camera));
  S.composer.render();
  ov.clearRect(0, 0, 1080, 1920);
  tag('AUSTRALIA · 1932', 230, t, 0, 5.4);
  bigText('RAT-A-TAT!', 430, FIRE, t, { size: 140, dur: 1.2 }); bigText('RAT-A-TAT!', 430, 15.85, t, { size: 140, rot: .06, dur: 1.2 });
  if (t >= 18.8 && t < 20.7) {   // speed lines + the number
    ov.save(); ov.strokeStyle = 'rgba(255,255,255,.75)'; ov.lineCap = 'round';
    for (let i = 0; i < 14; i++) { const y = 500 + ((i * 137) % 900), x = ((i * 311 + t * 2600) % 1400) - 300, w = 4 + (i % 3) * 3; ov.lineWidth = w; ov.beginPath(); ov.moveTo(1080 - x, y); ov.lineTo(1080 - x - 160 - (i % 4) * 60, y); ov.stroke(); }
    ov.restore(); tag('50 KM/H', 430, t, 18.8, 20.7, 150, '#ffe14a'); }
  bigText('JAMMED!', 430, JAM, t, { size: 170, col: '#ff6a4a', dur: 1.1 });
  tag('*click*', 640, t, 25.35, 25.75, 70, '#ffffff'); tag('*click*', 700, t, 25.8, 26.3, 70, '#ffffff');
  if (t >= 26.8 && t < 29.8) tag(count(t) + ' BULLETS', 430, t, 26.8, 29.8, 110, '#ffe14a');
  drawCaption(ov, CAPS, t);
};
window.EV = (() => {
  const E = [], ev = (t, type, o = {}) => E.push({ t: +t.toFixed(3), type, ...o });
  for (const v of VO) ev(v.t, 'vo', { id: v.id, d: v.d });
  ev(0, 'day', { d: DUR });
  ev(3.4, 'squawk'); ev(7.3, 'grumble');
  ev(8.85, 'engine', { d: 1.75 }); ev(10.7, 'clank'); ev(11.4, 'clank');
  for (let t = FIRE; t < 18.6; t += .085) ev(t, 'shot');
  ev(FIRE + .4, 'squawk'); ev(16.3, 'squawk'); ev(15.9, 'stampede', { d: 2.8 });
  ev(18.7, 'whoosh'); ev(18.75, 'stampede', { d: 2.0 });
  ev(20.8, 'engine', { d: 1.6 }); for (let t = 20.9; t < 22.3; t += .1) ev(t, 'shot');
  ev(22.4, 'brake'); ev(23.0, 'squawk');
  for (let t = 23.9; t < JAM; t += .085) ev(t, 'shot');
  ev(JAM, 'clunk'); ev(25.4, 'click'); ev(25.85, 'click');
  for (let t = 26.8; t < 28.9; t += .12) ev(t, 'tink');
  ev(31.2, 'gulp'); ev(33.25, 'ding');
  return E;
})();
for (const c of CAPS) c.id = 'cap' + c.t0;
window.TEXTS = t => {
  const out = [], c = CAPS.find(c => t >= c.t0 && t < c.t1);
  if (c) out.push({ id: c.id, text: c.text, x0: 90, y0: 1260, x1: 990, y1: 1400, pass: true });
  if (t < 5.4) out.push({ id: 'tag', text: 'AUSTRALIA · 1932', x0: 160, y0: 180, x1: 920, y1: 250 });
  if (t >= 26.8 && t < 29.8) out.push({ id: 'count', text: '9,860 BULLETS', x0: 60, y0: 340, x1: 1020, y1: 460, pass: true });
  return out;
};
window.READY = true;
