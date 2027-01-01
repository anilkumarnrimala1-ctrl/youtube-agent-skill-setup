// main.js — "He cut off the chicken's head. It kept walking": Mike the Headless Chicken, Fruita, Colorado, 1945–47.
import { makeStage } from './engine/world.js';
import { person, drawPerson, pigeon, Actor, DRESS, EXPR } from './engine/stick.js';
import { crowd } from './engine/extras.js';
import { timing, overlays, film, clamp, lerp, ease } from './engine/story.js';
import { buildSet, drawChicken, KITCHEN, FAIR } from './set.js';

const F = await timing(), { L, W, DUR } = F;
const S = makeStage(1080, 1920, {}); S.ticks = [];
S.dof.uniforms.aperture.value = .007; S.dof.uniforms.maxblur.value = .014;
buildSet(S); const ov = document.getElementById('ov').getContext('2d'), O = overlays(ov);
const P = c => new Actor(person(S), drawPerson, c), CH = () => new Actor(pigeon(S), (g, _, q) => drawChicken(g, q), {});
const [kx, kz] = KITCHEN, [fx, fz] = FAIR;

// ——— cast ———
const lloyd = P({ ...DRESS.farmer, hat: 'slouch', hatCol: '#c8a060', moustache: 0, eyes: 'big', brows: 'thick', tall: 230 });
const clara = P({ tunic: '#6a8ac0', pattern: 'check', p1: 'rgba(255,255,255,.25)', apron: '#f4f0e8', hair: 'long', hairCol: '#8a5a2a', skirt: '#6a8ac0', boot: '#3a2a1c', cheeks: 1, eyes: 'big' });
const mike = CH(), hen1 = CH(), hen2 = CH();
const fans = crowd(S, [[fx - 2.6, 0, fz + 3.4, 'cheer'], [fx - 1.3, 0, fz + 4.2, 'cheer'], [fx + 1.4, 0, fz + 4, 'cheer'], [fx + 2.7, 0, fz + 3.3, 'wave'], [fx - .1, 0, fz + 5, 'arms']], { seed: 5 });
const ALL = [lloyd, clara, mike, hen1, hen2];

const CUT = W(1, 4), WALK = W(1, 9), MISS = W(2, 8), PECK = W(4, 7), PREEN = W(4, 8), CROW = W(4, 11), CENTS = W(6, 6), MONEY = W(7, 4), MONTHS = W(8, 3);
const SHOTS = [
  [0, [1.5, 1.1, 3.4], [1.2, 1.0, 2.9], [0, .8, 0], [0, .8, 0], 44],                                // 0 the chop
  [WALK - .3, [0, .45, 4.2], [0, .5, 3.4], [0, .45, 1], [0, .45, .6], 40],                          // 0b …and the chicken just keeps walking (low, toward camera)
  [L(2), [2.6, 1.7, 5.4], [2, 1.7, 4.6], [0, 1.4, 0], [0, 1.5, 0], 46],                              // 1 Lloyd Olsen wanted it for dinner
  [L(3), [.5, 1.45, 2.4], [.4, 1.4, 2], [0, 1.1, 0], [0, 1.1, 0], 34],                              // 2 brain stem / clot (macro)
  [L(4), [-.6, .8, 4.6], [-.3, .75, 4], [1.1, .55, 1.4], [1.1, .55, 1.4], 44],                         // 3 peck, preen, crow
  [L(5), [kx + .4, 1.9, kz + 3.4], [kx + .3, 1.8, kz + 2.8], [kx, 1.3, kz - .6], [kx, 1.3, kz - .6], 46],   // 4 eyedropper
  [L(6), [fx, 3.4, fz + 13], [fx, 3, fz + 11], [fx, 3, fz], [fx, 2.8, fz], 54],                     // 5 on tour, 25 cents
  [L(7), [fx + .5, 1.9, fz + 3.4], [fx + .4, 1.85, fz + 2.8], [fx + .4, 1.6, fz - 1], [fx + .4, 1.65, fz - 1], 44],   // 6 $4,500 a month
  [L(8), [fx - 1.4, 1.2, fz + 2.6], [fx - .9, 1.3, fz + 2], [fx, 1.3, fz - 1], [fx, 1.35, fz - 1], 38],   // 7 18 months, miracle?
];
const TRANS = [null, null, 'whip', 'dark', 'whip', 'dark', 'pillar', 'whip', 'whip'];
const MOOD = ['golden', 'golden', 'golden', 'golden', 'golden', 'interior', 'golden', 'interior', 'interior'];

const step = (t, sp = 12) => t * sp;
function stage(t, k) {
  ALL.forEach(a => a.hide());
  if (k <= 1) { const cut = t > CUT, u = Math.max(0, t - WALK);
    lloyd.at(-.9, 0, -.4).set(cut ? { arms: [{ x: -40, y: 150 }, { x: 110, y: 40 }], props: [null, 'axe'], face: t > WALK ? EXPR.horrified : EXPR.surprised, look: .6 }
      : { arms: [{ x: -40, y: 150 }, { x: 60, y: -190 }], props: [null, 'axe'], face: EXPR.determined, look: .6 });
    if (t < WALK) mike.at(.05, .6, 0, .75).set({ flip: false, sit: true, head: !cut });
    else mike.at(.1 + u * .05, 0, .7 + u * .38, .75).set({ head: false, step: step(t), bob: Math.round(Math.abs(Math.sin(t * 12)) * -8), flip: false });
    hen1.at(2.2, 0, -1.5, .45).set({ step: 0, flip: true }); }
  if (k === 2) { lloyd.at(-.3, 0, .2).set({ arms: [{ x: -110, y: -40 }, { x: 40, y: 150 }], props: [null, 'axe'], face: t > MISS ? EXPR.nervous : { ...EXPR.happy, mouth: 'smile' }, look: .6 });
    mike.at(.9, 0, 1.3, .75).set({ head: false, step: step(t, 8), flip: true }); hen1.at(2.4, 0, -1, .45).set({ peck: Math.max(0, Math.sin(t * 5)), flip: true }); }
  if (k === 3) mike.at(0, .6, 0, .8).set({ head: false, flip: false });
  if (k === 4) { const pk = t > PECK && t < PREEN ? Math.max(0, Math.sin((t - PECK) * 12)) : 0, pr = t > PREEN && t < CROW ? .6 + .4 * Math.sin(t * 14) : 0, cr = t > CROW ? clamp((t - CROW) * 4) : 0;
    mike.at(1.2, 0, 1.6, .8).set({ head: false, peck: pk, flap: pr, crow: cr });
    hen1.at(-.2, 0, .9, .6).set({ flip: false }); hen2.at(2.6, 0, .6, .6).set({ flip: true, peck: Math.max(0, Math.sin(t * 6)) }); }
  if (k === 5) { mike.at(kx, 1.0, kz - .6, .6).set({ head: false, sit: true });
    clara.at(kx - .9, 0, kz - .9).set({ arms: [{ x: -40, y: 150 }, { x: 150, y: -20 }], props: [null, 'dropper'], face: { ...EXPR.happy, eyes: undefined }, look: .7 });
    lloyd.at(kx + 1.2, 0, kz - 1.4).set({ face: EXPR.shocked, look: -.5 }); }
  if (k >= 6) { mike.at(fx, 1, fz - 1, .7).set({ head: false, crow: k === 8 ? .5 + .5 * Math.sin(t * 3) : 0, flap: k === 6 ? .3 + .3 * Math.sin(t * 8) : 0 });
    lloyd.at(fx + .8, 0, fz - .2).set(k === 7 ? { arms: [{ x: -40, y: 150 }, { x: 140, y: -60 }], props: [null, 'cash'], face: EXPR.laugh, look: -.4 } : { arms: [{ x: -170, y: -40 }, { x: 40, y: 150 }], face: EXPR.proud, look: -.6 }); }
}

// the neck, explained: a cartoon cross-section in a thought bubble
const neck = (g, r) => { g.fillStyle = '#f7f3ea'; g.strokeStyle = '#1b1714'; g.lineWidth = 7; g.beginPath(); g.roundRect(-r * .3, -r * .5, r * .6, r * 1.2, r * .2); g.fill(); g.stroke();
  g.fillStyle = '#f2b090'; g.beginPath(); g.roundRect(-r * .12, -r * .45, r * .24, r * .9, r * .1); g.fill(); g.stroke();
  g.fillStyle = '#8a2a2a'; g.beginPath(); g.ellipse(0, -r * .48, r * .3, r * .08, 0, 0, 7); g.fill(); g.stroke(); };

function overlay(t, k) {
  O.hook('HE CUT OFF ITS HEAD', 'IT KEPT WALKING', t, L(2) - .1);
  O.flash(t, CUT, .3); O.big('CHOP!', 520, CUT, t, { size: 170, col: '#ffffff', dur: .7 }); O.big('STILL WALKING?!', 470, WALK + .2, t, { size: 120, col: '#ffd36a', dur: 1.3 });
  O.label('LLOYD OLSEN · FRUITA, COLORADO', 330, t, W(2, 0), MISS, 58); O.tag('FOR DINNER', 450, t, W(2, 6), MISS, 80, '#ffd36a'); O.stamp('MISSED', 440, MISS + .3, t, { size: 140, dur: 1.2 });
  O.bubble(t, L(3) + .1, L(4), 760, 560, 160, neck); O.label('MOST OF THE BRAIN STEM: LEFT', 330, t, W(3, 0), W(3, 7), 56); O.label('BLOOD CLOT: STOPPED THE BLEEDING', 330, t, W(3, 8), L(4), 54);
  O.tag('PECK ✓', 360, t, PECK, PREEN, 100, '#7adf6a'); O.tag('PREEN ✓', 360, t, PREEN, CROW, 100, '#7adf6a'); O.tag('CROW?!', 360, t, CROW, L(5), 110, '#ffd36a'); O.tag('NO HEAD', 470, t, W(4, 12), L(5), 90, '#ff6a4a');
  O.label('EYEDROPPER', 330, t, W(5, 4), L(6), 80); O.arrow(t, W(5, 6), L(6), 640, 1060, 2.3, 180);
  O.label('ON TOUR ACROSS AMERICA', 330, t, W(6, 2), CENTS, 62); O.big('25¢', 520, CENTS + .2, t, { size: 220, col: '#ffd36a', dur: 1.3 });
  O.big('$4,500', 430, MONEY, t, { size: 180, col: '#7adf6a', dur: 1.6 }); O.tag('A MONTH (1940s MONEY)', 580, t, MONEY + .3, L(8), 58, '#ffffff');
  O.stamp('18 MONTHS', 420, MONTHS, t, { size: 130, col: '#7adf6a', dur: W(8, 8) - MONTHS }); O.tag('WITHOUT A HEAD', 540, t, W(8, 5), W(8, 8), 76, '#ffffff');
  O.tag('MIRACLE?', 300, t, W(8, 8), DUR, 120, '#7adf6a'); O.tag('OR THE LUCKIEST CHICKEN EVER?', 420, t, W(8, 10), DUR, 62, '#ffd36a'); O.tag('COMMENT ↓', 520, t, W(8, 12), DUR, 66, '#ffffff');
}

film({ S, F, ov, SHOTS, TRANS, MOOD, stage, overlay, actors: ALL, crowds: [fans],
  shake: (t, k) => k === 0 && Math.abs(t - CUT) < .25 ? .06 : 0,
  events: ev => {
    ev(0, 'wind', { d: L(5) }); ev(CUT - .15, 'whoosh'); ev(CUT, 'bang'); ev(CUT, 'sting'); ev(WALK, 'steps', { d: L(2) - WALK });
    ev(MISS + .3, 'stamp'); ev(L(3), 'pop'); ev(PECK, 'pop'); ev(PREEN, 'flap', { d: .8 }); ev(CROW, 'boing');
    ev(L(5), 'tick', { d: L(6) - L(5) }); ev(L(6), 'crowd', { d: DUR - L(6) }); ev(CENTS + .2, 'ding'); ev(MONEY, 'ding'); ev(MONEY + .12, 'ding'); ev(MONTHS, 'stamp');
  } });
