// main.js — "It rained meat in Kentucky": the Kentucky meat shower, Bath County, 3 March 1876.
import { makeStage } from './engine/world.js';
import { person, drawPerson, pigeon, Actor, DRESS, EXPR } from './engine/stick.js';
import { timing, overlays, film, clamp, lerp, ease } from './engine/story.js';
import { buildSet, buildLab, drawVulture, LAB } from './set.js';

const F = await timing(), { L, W, DUR } = F;
const S = makeStage(1080, 1920, {}); S.ticks = [];
S.dof.uniforms.aperture.value = .007; S.dof.uniforms.maxblur.value = .014;
const SET = buildSet(S); buildLab(S); const ov = document.getElementById('ov').getContext('2d'), O = overlays(ov);
const P = c => new Actor(person(S), drawPerson, c);
const [lx, lz] = LAB;

// ——— cast ———
const crouch = P({ tunic: '#7a5a8a', pattern: 'check', p1: 'rgba(255,255,255,.2)', apron: '#f2ece0', skirt: '#7a5a8a', hair: 'long', hairCol: '#5a3a24', hat: 'coif', boot: '#3a2a1c', eyes: 'big', cheeks: 1 });
const man1 = P({ ...DRESS.farmer, moustache: '#5a3a22', hat: 'flatcap', hatCol: '#5a4a3a', tall: 230 });
const man2 = P({ ...DRESS.worker, hat: 'slouch', hatCol: '#7a5a3a', beard: '#8a6a4a', shape: 'pear', wide: 160 });
const doc = P({ ...DRESS.scientist, hair: '#d8d0c0', moustache: '#d8d0c0', glasses: 1 });
const V = () => new Actor(pigeon(S, { w: 2, h: 2, px: [512, 512] }), (g, _, q) => drawVulture(g, q), {});
const birds = [V(), V(), V(), V(), V()];
const ALL = [crouch, man1, man2, doc, ...birds];

const MEAT = W(1, 3), REAL = W(1, 7), FALL = W(2, 9), SKY = W(2, 14), INCH = W(3, 3), YARDS = W(3, 12), TASTE = W(4, 3), MUTTON = W(4, 7), VENISON = W(4, 9), LUNG = W(5, 8), FLOCK = W(6, 4), UP = W(7, 1), LIGHT = W(7, 8);
const SHOTS = [
  [0, [3.4, 1.4, 6.4], [2.8, 1.5, 5.6], [.4, 2.2, 0], [.4, 2.6, 0], 46],                         // 0 it rained meat
  [L(2), [3.2, 1.8, 6.4], [3, 1.75, 5.6], [1.3, 1.3, .2], [1.3, 1.35, .2], 46],                   // 1 making soap… chunks falling from a clear sky
  [SKY, [2.6, .5, 3.6], [2.4, .9, 3.4], [1.2, 3.5, -2], [1.2, 6, -3], 50],                          // 1b look up: clear sky, meat falling
  [L(3), [0, 7, 16], [0, 8, 18], [0, .5, 3], [0, .5, 3], 48],                                     // 2 a hundred yards of it
  [L(4), [-.6, 1.6, 6.2], [-.6, 1.6, 5.4], [-.6, 1.4, 1.5], [-.6, 1.5, 1.5], 46],                  // 3 two brave men tasted it
  [L(5), [lx + 1.2, 1.55, lz + 1.3], [lx + 1, 1.5, lz + .9], [lx - .15, 1.25, lz - 1.5], [lx - .1, 1.25, lz - 1.5], 44],   // 4 lung
  [L(6), [0, 3.2, 11], [0, 3.6, 10], [0, 8.6, -3], [.6, 9, -3], 50],                                // 5 vultures over the farm
  [L(7), [-2, 5.5, 8], [-1.8, 5.8, 7], [0, 8.5, -2], [.4, 8, -2], 48],                                 // 6 …and threw up
  [L(8), [2.2, 1.4, 4.2], [1.9, 1.4, 3.6], [.9, 1.3, .6], [.9, 1.35, .6], 40],                     // 7 vulture vomit or a storm?
];
const TRANS = [null, 'whip', null, 'whip', 'whip', 'dark', 'whip', 'whip', 'whip'];
const MOOD = ['sunny', 'sunny', 'sunny', 'sunny', 'sunny', 'interior', 'sunny', 'sunny', 'sunny'];

function stage(t, k) {
  ALL.forEach(a => a.hide());
  const raining = k === 0 || (k <= 2 && t > FALL) || k === 7, onGround = k === 0 || k === 3 || k === 4 || k === 8 || (k <= 2 && t > FALL + 1);
  SET.rain(t, raining, k === 7 ? [0, -2] : [0, 0]); SET.landed(onGround);
  if (k === 0) crouch.at(.6, 0, .6).set({ arms: [{ x: -90, y: -170 }, { x: 90, y: -170 }], face: t > REAL ? EXPR.horrified : EXPR.shocked, look: .2 });
  if (k === 1 || k === 2) crouch.at(1, 0, .4).set(t < FALL ? { arms: [{ x: -40, y: 150 }, { x: 150, y: 20 + Math.sin(t * 5) * 20 }], props: [null, 'torch'], face: { ...EXPR.happy, eyes: undefined, mouth: 'whistle' }, look: .6 }
    : { arms: [{ x: -110, y: -150 }, { x: 150, y: 20 }], props: [null, 'torch'], face: EXPR.surprised, look: .3 });
  if (k === 3) { crouch.at(.4, 0, 3).set({ arms: [{ x: -170, y: -40 }, { x: 40, y: 150 }], face: EXPR.shocked, look: -.5 }); }
  if (k === 4) { const chew = Math.sin(t * 14) > 0; man1.at(-1.05, 0, 1.4).set({ arms: [{ x: -40, y: 150 }, { x: 60, y: -40, bend: -30 }], face: t > MUTTON ? { ...EXPR.suspicious, mouth: chew ? 'o' : 'flat' } : { ...EXPR.scared, mouth: chew ? 'o' : 'grit' }, look: .4 });
    man2.at(-.1, 0, 1.6).set({ arms: [{ x: -40, y: 150 }, { x: 60, y: -40, bend: -30 }], face: t > VENISON ? { ...EXPR.proud, mouth: chew ? 'o' : 'smile' } : { ...EXPR.nervous }, look: -.4 }); }
  if (k === 5) doc.at(lx - .35, 0, lz - 1.25).set({ arms: [{ x: -40, y: 150 }, { x: 130, y: 20 }], face: t > LUNG ? EXPR.shocked : EXPR.suspicious, look: .6 });
  if (k === 6 || k === 7) birds.forEach((b, i) => { const a = t * .5 + i * 1.25, r = 4 + i * .7; b.at(Math.cos(a) * r * .7, 8.5 + (i % 3) * 1.2, -3 + Math.sin(a) * r * .4, 1.4).set({ flap: .5 + .5 * Math.sin(t * 6 + i), flip: Math.sin(a) > 0, sick: k === 7 && t > UP + i * .15 }); });
  if (k === 7) crouch.at(-1.5, 0, 2).set({ arms: [{ x: -100, y: -170 }, { x: 100, y: -170 }], face: EXPR.horrified, look: .4 });
  if (k === 8) crouch.at(.9, 0, .6).set({ arms: [{ x: -40, y: 150 }, { x: 110, y: -150 }], face: EXPR.suspicious, look: .5 });
}

// a ruler next to a chunk: "4 inches"
const ruler = (g, r) => { g.fillStyle = '#e8c860'; g.strokeStyle = '#1b1714'; g.lineWidth = 6; g.fillRect(-r * .7, -r * .14, r * 1.4, r * .28); g.strokeRect(-r * .7, -r * .14, r * 1.4, r * .28);
  g.lineWidth = 3; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(-r * .7 + i * r * .175, -r * .14); g.lineTo(-r * .7 + i * r * .175, -r * .14 + (i % 2 ? r * .08 : r * .14)); g.stroke(); }
  g.fillStyle = '#c8505a'; g.lineWidth = 6; g.beginPath(); g.moveTo(-r * .6, r * .25); g.lineTo(r * .5, r * .2); g.lineTo(r * .6, r * .55); g.lineTo(-r * .5, r * .6); g.closePath(); g.fill(); g.stroke(); };

function overlay(t, k) {
  O.hook('IT RAINED MEAT', 'KENTUCKY · 1876', t, L(2) - .1);
  O.big('MEAT?!', 470, MEAT, t, { size: 170, col: '#ff8a8a', dur: 1 }); O.stamp('REAL MEAT', 560, REAL, t, { size: 120, dur: L(2) - REAL });
  O.label('MRS. CROUCH · MAKING SOAP', 330, t, W(2, 0), FALL, 60); O.tag('FROM A CLEAR SKY', 330, t, SKY, L(3), 84, '#7ad0ff');
  O.bubble(t, INCH, YARDS, 760, 560, 160, ruler); O.label('UP TO 4 INCHES', 330, t, INCH, YARDS, 70); O.tag('~100 YARDS OF IT', 330, t, YARDS, L(4), 90, '#ffd36a');
  O.label('TWO BRAVE MEN TASTED IT', 330, t, W(4, 0), MUTTON, 58); O.tag('MUTTON?', 440, t, MUTTON, L(5), 100, '#ffd36a'); O.tag('VENISON?', 560, t, VENISON, L(5), 100, '#ff8a4a');
  O.label('LAB TEST', 330, t, W(5, 0), LUNG, 70); O.stamp('LUNG', 460, LUNG, t, { size: 170, dur: L(6) - LUNG });
  O.label('THE BEST THEORY', 330, t, W(6, 0), FLOCK, 70); O.tag('A FLOCK OF VULTURES', 450, t, FLOCK, L(7), 80, '#ffd36a');
  O.big('BLEURGH!', 460, UP, t, { size: 160, col: '#b8d050', dur: 1.1 }); O.label('TO GET LIGHTER + ESCAPE', 330, t, LIGHT - .4, L(8), 58);
  O.tag('VULTURE VOMIT?', 300, t, W(8, 0), DUR, 100, '#b8d050'); O.tag('OR THE STRANGEST STORM EVER?', 420, t, W(8, 2), DUR, 62, '#7ad0ff'); O.tag('COMMENT ↓', 540, t, W(8, 5), DUR, 66, '#ffffff');
}

film({ S, F, ov, SHOTS, TRANS, MOOD, stage, overlay, actors: ALL,
  shake: (t, k) => k === 7 ? .02 : 0,
  events: ev => {
    ev(0, 'drip', { d: L(2) }); ev(0, 'wind', { d: DUR }); ev(MEAT, 'sting'); ev(REAL, 'stamp'); ev(L(2), 'fire', { d: FALL - L(2) });
    ev(FALL, 'drip', { d: L(3) - FALL }); ev(FALL, 'sting'); ev(YARDS, 'ding'); ev(TASTE, 'gulp'); ev(MUTTON, 'pop'); ev(VENISON, 'pop'); ev(LUNG, 'stamp');
    ev(L(6), 'flap', { d: L(8) - L(6) }); ev(UP, 'boing'); ev(UP + .2, 'drip', { d: 2 }); ev(L(8), 'drip', { d: DUR - L(8) });
  } });
