// main.js — "He froze hot milk and everyone laughed": Erasto Mpemba, Magamba Secondary School, Tanganyika, 1963.
import { makeStage } from './engine/world.js';
import { person, drawPerson, Actor, DRESS, EXPR, walk } from './engine/stick.js';
import { timing, overlays, film, clamp, lerp, ease } from './engine/story.js';
import { buildSet, KIT, LAB, FRZ } from './set.js';

const F = await timing(), { L, W, DUR } = F;
const S = makeStage(1080, 1920, {}); S.ticks = [];
S.dof.uniforms.aperture.value = .006; S.dof.uniforms.maxblur.value = .012;
const SET = buildSet(S); S.bloom.strength = .3; S.renderer.toneMappingExposure = 1.05; const ov = document.getElementById('ov').getContext('2d'), O = overlays(ov);
const P = c => new Actor(person(S), drawPerson, c);
const [lx, lz] = LAB, [fx, , fz] = FRZ;

// ——— cast ———
const kid = { shorts: '#7a6a44', boot: '#2a1f18', leg: 120, tall: 210 };
const mp = P({ ...kid, tunic: '#f4f1ea', collar: '#f4f1ea', skin: '#7a4a2a', hair: 'curly', hairCol: '#1b1714', persona: 'nervous', pockets: 1 });
const c1 = P({ ...kid, tunic: '#e8dcc0', skin: '#5e3a20', hair: 'short', hairCol: '#1b1714', persona: 'smug', shorts: '#3a4a6a', scarf: '#c8302a' });
const c2 = P({ ...kid, tunic: '#f4f1ea', skin: '#8a5a36', hair: 'long', hairCol: '#1b1714', persona: 'cheery', skirt: '#2a5a8a', shorts: null, glasses: 1 });
const tch = P({ tunic: '#5a4a3a', pattern: 'suit', tie: '#2a5a3a', skin: '#4e3220', hair: 'bald', moustache: '#1b1714', glasses: 1, persona: 'grumpy', shape: 'pear', wide: 170, boot: '#111' });
const prof = P({ ...DRESS.scientist, hair: 'side', hairCol: '#c8a060', glasses: 1, persona: 'cool', tie: '#2a4a8a' });
const ALL = [mp, c1, c2, tch, prof];

const IN1 = W(1, 11), STILL = W(1, 17), COOL = W(2, 4), ERASTO = W(2, 7), SPACE = W(2, 15), LAUGH = W(3, 1), TEACHER = W(3, 7), PHYS = W(3, 11),
  OPENED = W(4, 7), FROZEN = W(5, 4), THEIRS = W(5, 5), LIQUID = W(5, 10), PROF = W(6, 3), TESTED = W(6, 5), HOTW = W(6, 12), FIRST = W(6, 15),
  EFFECT = W(7, 4), ARGUE = W(7, 9), OR = W(8, 5), LUCKY = W(8, 8);

const SHOTS = [
  [0, [-.4, 1.15, 1.9], [.2, 1.1, 1.3], [-.4, .85, -.5], [.4, .85, -1.2], 46],                                   // 0 hot milk, walking to the freezer
  [IN1 - .2, [fx + .1, 1.55, -1.0], [fx + .15, 1.45, -1.3], [fx + .15, .6, fz], [fx + .2, .6, fz], 42],                                 // 1 insert: into the freezer
  [L(2), [-1.3, 1.6, 2.6], [-1.1, 1.5, 2.0], [-1.6, 1.15, -2], [-1.5, 1.15, -2], 46],                               // 2 classmates wait for theirs to cool
  [ERASTO - .2, [.75, 1.15, 1.0], [.7, 1.12, .6], [.6, .95, -1.3], [.6, .95, -1.3], 42],                          // 3 Erasto close-up
  [L(3), [-1.9, 1.25, 1.5], [-1.9, 1.2, 1.0], [-1.9, .95, -1.7], [-1.9, .95, -1.7], 44],                            // 4 they laugh
  [TEACHER - .2, [-.6, 1.6, 1.9], [-.7, 1.65, 1.3], [-.9, 1.5, -3], [-1.0, 1.55, -3], 48],                         // 5 the teacher + chalkboard
  [L(4), [fx, 1.4, 2.8], [fx, 1.35, 2.0], [fx, .95, -2], [fx, .95, -2], 46],                                         // 6 an hour and a half later
  [L(5), [fx + .1, 1.55, -1.0], [fx + .15, 1.4, -1.3], [fx + .15, .6, fz], [fx + .2, .6, fz], 42],                  // 7 insert: frozen vs liquid
  [THEIRS - .1, [.2, 1.2, 1.6], [.35, 1.2, 1.1], [.9, .95, -1.4], [.9, .95, -1.4], 44],                           // 8 classmates' faces
  [L(6), [lx + .4, 1.8, 3.6], [lx + .3, 1.75, 3.0], [lx, 1.5, -2], [lx, 1.5, -2], 46],                               // 9 the professor's lab
  [HOTW - .4, [lx, 2.1, .7], [lx, 2.1, .3], [lx, 2.1, -3.3], [lx, 2.1, -3.3], 44],                         // 10 insert: hot freezes first
  [L(7), [-1.9, 1.75, 1.8], [-1.9, 1.7, 1.2], [-1.9, 1.55, -3], [-1.9, 1.6, -3], 46],                              // 11 the Mpemba effect
  [L(8), [.4, 1.2, 1.8], [.4, 1.15, 1.3], [.35, .95, -1], [.35, .95, -1], 42],                                     // 12 law of nature or lucky freezer?
];
const TRANS = [null, 'whip', 'whip', 'whip', 'whip', 'whip', 'dark', 'whip', 'whip', 'dark', 'whip', 'dark', 'whip'];
const MOOD = ['interior', 'interior', 'interior', 'interior', 'interior', 'interior', 'interior', 'interior', 'interior', 'interior', 'interior', 'golden', 'memory'];

const talk = t => ({ mouth: Math.sin(t * 13) > 0 ? 'o' : 'smile' });
const hold = (k = 'icemix') => ({ arms: [{ x: -40, y: 150 }, { x: 90, y: -30, bend: 40 }], props: [null, k] });
const fan = t => ({ arms: [{ x: -60, y: -20, bend: -30 }, { x: 110, y: -110 + Math.sin(t * 16) * 40, bend: 30 }], props: ['icemix', null] });
const laugh = t => ({ arms: [{ x: -60, y: 60 + Math.sin(t * 18) * 10, bend: -40 }, { x: 140, y: -60 }], face: EXPR.laugh, bob: Math.round(Math.sin(t * 20) * 6) });
function stage(t, k) {
  ALL.forEach(a => a.hide());
  const open = (k === 1) || (k === 6 && t > OPENED) || k === 7 || k === 8;
  SET.lid(k === 6 ? ease(clamp((t - OPENED) / .4)) : open ? 1 : 0);
  SET.frozen(t > L(4)); SET.cups[2].visible = t > IN1 + .1; SET.cups[0].visible = SET.cups[1].visible = t > L(3);
  SET.cb.set(t > L(7) ? 1 : t > PHYS ? .3 : .1);
  SET.lb.set(clamp((t - TESTED) / (FIRST - TESTED + .3)));
  if (k === 0) { const u = clamp(t / (IN1 - .3)); mp.at(lerp(-.5, .5, u), 0, lerp(-.4, -1.3, u), .82).set(walk(t * 8, .8, { ...hold('hotmix'), face: { ...EXPR.determined, sweat: 1 }, look: .6 })); }
  if (k === 1) mp.at(fx + .95, 0, fz + .9, .82).set({ arms: [{ x: -40, y: 150 }, { x: -150, y: 40, bend: 30 }], props: [null, t < IN1 + .1 ? 'hotmix' : null], face: EXPR.determined, look: -.7 });
  if (k === 2) { c1.at(-2.4, 0, -1.6, .82).set({ ...fan(t), face: { ...EXPR.sleepy }, look: .3 });
    c2.at(-1.4, 0, -1.7, .82).set({ ...fan(t + .4), face: t > COOL ? EXPR.suspicious : EXPR.happy, look: .6 });
    mp.at(.4, 0, -1.4, .82).set({ arms: [{ x: -40, y: 150 }, { x: 40, y: 150 }], face: { ...EXPR.nervous, sweat: 1 }, look: -.6 }); }
  if (k === 3) mp.at(.6, 0, -1.3, .82).set({ arms: [{ x: -60, y: -40, bend: -40 }, { x: 150, y: -90 }], face: t > SPACE - .4 ? { ...EXPR.determined, ...talk(t) } : EXPR.determined, look: .2 });
  if (k === 4) { c1.at(-2.4, 0, -1.6, .82).set({ ...laugh(t), look: .4 }); c2.at(-1.4, 0, -1.7, .82).set({ ...laugh(t + .3), props: ['icemix', null], look: .5 }); }
  if (k === 5) tch.at(-.4, 0, -2.4).set({ arms: [{ x: -150, y: -140 }, { x: 40, y: 150 }], face: t > PHYS - .3 ? { ...EXPR.smug, ...talk(t) } : { ...EXPR.suspicious }, look: -.5 });
  if (k === 6 || k === 8) { const after = k === 8;
    c1.at(fx - .9, 0, fz + 1.1, .82).set(after ? { arms: [{ x: -150, y: -150 }, { x: 150, y: -150 }], face: t > LIQUID ? EXPR.horrified : EXPR.shocked, look: .5 } : { arms: [{ x: -40, y: 150 }, { x: 90, y: 20 }], face: EXPR.smug, look: .6 });
    c2.at(fx - .2, 0, fz + 1.5, .82).set(after ? { arms: [{ x: -60, y: -170, bend: 40 }, { x: 60, y: -170, bend: -40 }], face: EXPR.shocked, look: .3 } : { arms: [{ x: -40, y: 150 }, { x: 40, y: 150 }], face: EXPR.happy, look: .4 });
    mp.at(fx + .8, 0, fz + 1.1, .82).set(after ? { arms: [{ x: -150, y: -150 }, { x: 150, y: -150 }], face: EXPR.laugh, look: -.5 } : { arms: [{ x: -100, y: 20, bend: -30 }, { x: 40, y: 150 }], face: { ...EXPR.nervous, sweat: 1 }, look: -.6 }); }
  if (k === 9) prof.at(lx - .9, 0, lz - 1.3).set({ arms: [{ x: -40, y: 150 }, { x: 130, y: -50, bend: 30 }], props: [null, 'dropper'], face: t > TESTED ? EXPR.suspicious : EXPR.cool ?? EXPR.neutral, look: .5 });
  if (k === 11) { mp.at(-1.2, 0, -1.8, .82).set({ arms: [{ x: -150, y: -150 }, { x: 40, y: 150 }], face: EXPR.proud, look: -.4 });
    prof.at(-2.7, 0, -1.9).set({ arms: [{ x: -40, y: 150 }, { x: 40, y: -180, bend: 50 }], face: t > ARGUE ? { ...EXPR.nervous, ...talk(t) } : EXPR.happy, look: .4 }); }
  if (k === 12) mp.at(.35, 0, -.9, .82).set({ ...hold(t > OR ? 'icemix' : 'hotmix'), face: t > OR ? EXPR.suspicious : EXPR.smug, look: .1 });
}

function overlay(t, k) {
  O.hook('HE FROZE HOT MILK', 'TANZANIA · 1963', t, IN1 - .2);
  O.label('ERASTO MPEMBA, AGE 13', 330, t, ERASTO, L(3) - .1, 54);
  O.big('HA HA HA!', 460, LAUGH, t, { size: 150, col: '#ffe14a', dur: 1.2 });
  O.label('1½ HOURS LATER', 330, t, L(4) + .1, L(5) - .1, 64);
  O.stamp('FROZEN', 520, FROZEN + .05, t, { size: 150, col: '#3a9ad8', dur: THEIRS - FROZEN });
  O.tag('LIQUID', 330, t, LIQUID - .1, L(6), 110, '#ffd36a');
  O.tag('LAW OF NATURE…', 300, t, L(8), DUR, 92, '#7ad0ff'); O.tag('OR LUCKY FREEZER?', 420, t, OR, DUR, 84, '#ff8a4a'); O.tag('COMMENT ↓', 540, t, LUCKY + .2, DUR, 66, '#ffffff');
}

film({ S, F, ov, SHOTS, TRANS, MOOD, stage, overlay, actors: ALL,
  events: ev => {
    ev(0, 'steam', { d: 1.4 }); ev(0, 'steps', { d: IN1 - .4 }); ev(IN1, 'creak'); ev(STILL, 'sting');
    ev(L(2), 'tick', { d: 2.4 }); ev(ERASTO, 'ding');
    ev(LAUGH, 'crowd', { d: 1.6 }); ev(LAUGH + .1, 'boing'); ev(PHYS, 'pop');
    ev(L(4), 'tick', { d: OPENED - L(4) }); ev(OPENED, 'creak'); ev(FROZEN, 'stamp'); ev(LIQUID, 'drip', { d: .8 }); ev(THEIRS, 'woozy', { d: 1 });
    ev(L(6), 'paper'); ev(TESTED, 'tick', { d: FIRST - TESTED }); ev(FIRST, 'ding');
    ev(L(7), 'whoosh'); ev(EFFECT, 'sting'); ev(OR, 'pop'); ev(LUCKY + .2, 'pop');
  } });
