// main.js — "They blew up a whale with half a ton of dynamite": Florence, Oregon, 12 November 1970.
import { makeStage } from './engine/world.js';
import { person, drawPerson, Actor, DRESS, EXPR, walk } from './engine/stick.js';
import { timing, overlays, film, clamp, lerp, ease } from './engine/story.js';
import { crowd } from './engine/extras.js';
import { buildSet, WHALE, DUNE, CAR, PLUNGER } from './set.js';

const F = await timing(), { L, W, DUR } = F;
const BOOM = W(4, 8), CRUSH = W(6, 2);
const S = makeStage(1080, 1920, {}); S.ticks = [];
S.dof.uniforms.aperture.value = .005; S.dof.uniforms.maxblur.value = .01;
const SET = buildSet(S, BOOM, CRUSH); const ov = document.getElementById('ov').getContext('2d'), O = overlays(ov);
const P = c => new Actor(person(S), drawPerson, c);
const [wx, , wz] = WHALE, [cx, , cz] = CAR, [px, , pz] = PLUNGER;

// ——— cast ———
const eng = P({ ...DRESS.worker, tunic: '#e8a830', hat: 'helmet', hatCol: '#f2f2ea', glasses: 1, moustache: '#5a3a22', hair: '#5a3a22' });
const dig1 = P({ ...DRESS.worker, tunic: '#3a6a9a', hat: 'helmet', hatCol: '#f2d040', beard: '#3a2a1c' });
const dig2 = P({ ...DRESS.worker, tunic: '#c8502a', hat: 'flatcap', hatCol: '#3a3a3a', shape: 'pear', wide: 170 });
const loc1 = P({ ...DRESS.farmer, tunic: '#6a8a3a', hat: 'cap', hatCol: '#c8302a', hair: '#c8742a' });
const loc2 = P({ tunic: '#b8508a', hair: 'long', hairCol: '#e8c060', glasses: 1 });
const owner = P({ tunic: '#e8e0c8', vest: '#7a2a2a', hat: 'bowler', hatCol: '#3a2a1a', moustache: '#3a2616', hair: '#3a2616' });
const run1 = P({ tunic: '#2a6aa8', hair: 'curly', hairCol: '#1b1714', scarf: '#e8c04a' });
const run2 = P({ tunic: '#c8742a', hat: 'beret', hatCol: '#5a5a5a', beard: '#6a4022' });
const run3 = P({ tunic: '#5a3a6a', hair: 'long', hairCol: '#c8742a' });
const ALL = [eng, dig1, dig2, loc1, loc2, owner, run1, run2, run3];
let showCrowd = false;
const CR = crowd(S, [...Array(22)].map((_, i) => [-8 + (i % 11) * 1.5 + (i > 10 ? .7 : 0), 0, DUNE - .6 + (i > 10 ? 1.3 : 0), i % 3 ? 'cheer' : 'point']), { seed: 70, pal: { hat: [undefined, 'cap', 'bowler', 'beret'] } });

const WHALEW = W(1, 10), HALF = W(1, 12), EIGHT = W(2, 1), STANK = W(2, 14), BURY = W(3, 0), ENGS = W(3, 6), BLOW = W(3, 9), GULLS = W(3, 16), CROWDS = W(4, 0), THEN = W(4, 7),
  HUGE = W(5, 0), RAINED = W(5, 4), QUARTER = W(5, 9), BRAND = W(6, 4), OWNER = W(6, 8), BOUGHT = W(6, 11), STILL = W(7, 5), BURYA = W(7, 15), OR = W(8, 2), EVER = W(8, 6);

const SHOTS = [
  [0, [-16, 14, 36], [-9, 7, 22], [wx, 1, wz], [wx, 1.6, wz], 46],                                                 // 0 the beach from the air
  [HALF - .2, [-1.4, 1.8, 5.6], [-1.3, 1.75, 4.9], [-2.1, 1.4, -.5], [-2.1, 1.45, -.5], 44],                        // 1 half a ton of dynamite
  [L(2), [14, 2.2, 7], [11, 1.8, 5], [wx + 2, 1.6, wz], [wx, 1.6, wz], 50],                                         // 2 eight tons, and it stank
  [L(3), [2.6, 2, 7.4], [2.2, 1.9, 6.6], [1.4, 1.3, -1.4], [1.2, 1.35, -1.4], 46],                                   // 3 too hard to bury → blow it up
  [CROWDS, [0, 2.2, DUNE - 8], [0, 2.4, DUNE - 6.5], [-.5, 1.8, DUNE + 1], [-.5, 1.9, DUNE + 1], 50],                   // 4 the crowd on the dunes
  [THEN - .1, [px + 1.6, 1.6, pz - 4.6], [px + 1.4, 1.55, pz - 4], [px + .3, 1.1, pz], [px + .3, 1.1, pz], 44],                    // 5 the plunger
  [BOOM, [-6, 7, 36], [-4, 8, 34], [wx, 4, wz], [wx, 8, wz], 54],                                                   // 6 BOOM
  [L(5), [1.5, 2, 12.5], [1.2, 2.2, 13.5], [0, 2.2, 20], [0, 3, 20], 52],                                                  // 7 blubber rain on the crowd
  [L(6), [cx - 1.2, 2.2, cz - 9.6], [cx - 1.1, 2.1, cz - 9], [cx - .8, 1.2, cz], [cx - .8, 1.2, cz], 46],               // 8 the brand-new car
  [L(7), [9, 2.6, 10], [7, 2.3, 8], [wx, 1.5, wz], [wx, 1.5, wz], 50],                                               // 9 most of the whale still there
  [L(8), [-1.4, 1.8, 6], [-1.3, 1.75, 5.3], [-2, 1.4, 0], [-2, 1.45, 0], 44],                                        // 10 smart, or the worst plan?
];
const TRANS = [null, 'whip', 'whip', 'whip', 'whip', 'whip', null, 'whip', 'whip', 'dark', 'whip'];
const MOOD = ['day', 'day', 'day', 'day', 'sunny', 'day', 'day', 'day', 'day', 'storm', 'memory'];

const talk = t => ({ mouth: Math.sin(t * 13) > 0 ? 'o' : 'smile' });
const nose = { arms: [{ x: 30, y: -175, bend: 50 }, { x: 40, y: 150 }] };
const dig = t => ({ arms: [{ x: -40, y: 40 + Math.sin(t * 5) * 40, bend: -20 }, { x: 60, y: 10 + Math.sin(t * 5) * 50, bend: 20 }], props: [null, 'shovel'] });
function stage(t, k) {
  ALL.forEach(a => { a.hide(); a.f.roll = 0; }); showCrowd = k === 4 || k === 6;
  SET.blast(t); SET.rodP.position.y = t > BOOM - .25 ? .15 : .4;
  if (k === 0) { eng.at(-2.4 + (t * .6) % 2, 0, -.2).set(walk(t * 7, 1, { props: [null, 'dynamite'], face: EXPR.happy, look: .6 }));
    dig1.at(1.6, 0, -2.6).set({ arms: [{ x: -70, y: 40, bend: -20 }, { x: 70, y: 40, bend: 20 }], props: [null, 'sack'], face: EXPR.determined, look: -.3 }); }
  if (k === 1) eng.at(-2.1, 0, -.5).set({ arms: [{ x: -40, y: 150 }, { x: 110, y: -90 + Math.sin(t * 4) * 15, bend: 30 }], props: [null, 'dynamite'], face: { ...EXPR.proud, ...talk(t) }, look: .3 });
  if (k === 2) { const u = t - L(2);
    loc1.at(8.5 - u * .9, 0, -.6).set(walk(t * 7, .8, { ...nose, face: { ...EXPR.horrified, sweat: 1 }, look: -.8 }));
    loc2.at(9.8 - u * .9, 0, .2).set(walk(t * 7 + 1, .8, { ...nose, face: t > STANK ? EXPR.dizzy : EXPR.suspicious, look: -.8 })); }
  if (k === 3) { dig1.at(.2, 0, -2.4).set({ ...dig(t), face: { ...EXPR.nervous, sweat: 1 }, look: .2 });
    dig2.at(2.1, 0, -2.2).set({ ...dig(t + 1), face: t > BLOW ? EXPR.shocked : { ...EXPR.sleepy, sweat: 1 }, look: -.2 });
    if (t > ENGS) eng.at(lerp(4.6, 3.2, ease(clamp((t - ENGS) / .6, 0, 1))), 0, -1).set({ arms: [{ x: -170, y: -60 }, { x: 70, y: -60, bend: 30 }], props: [null, 'dynamite'], face: { ...EXPR.proud, ...talk(t) }, look: -.7 }); }
  if (k === 5) eng.at(px + .55, 0, pz - .1).set({ arms: [{ x: -110, y: t > BOOM - .25 ? 40 : -10, bend: -20 }, { x: -60, y: t > BOOM - .25 ? 40 : -10, bend: 20 }], face: t > BOOM - .3 ? { ...EXPR.shouting } : EXPR.smug, look: -.4 });
  if (k === 7) { const u = t - L(5);
    [[run1, -1.5, 0], [run2, 1, .5], [run3, 3, 1]].forEach(([a, x, d]) => a.at(x * 1.1 - 2.6 + u * 1.5, 0, 18.5 + d * 1.2).set(walk(t * 13 + d * 2, 1.4, { arms: [{ x: -60, y: -190 }, { x: 60, y: -190 }], face: { ...EXPR.scared, sweat: 1 }, look: .9 })));
    eng.hide(); }
  if (k === 8) owner.at(cx - 1.8, 0, cz - 1.6).set(t < CRUSH ? { arms: [{ x: -40, y: 150 }, { x: 140, y: -120 }], props: [null, 'cash'], face: EXPR.proud, look: .5 }
    : t < OWNER ? { arms: [{ x: -150, y: -150 }, { x: 150, y: -150 }], face: EXPR.horrified, look: .7 } : { arms: [{ x: -80, y: -170, bend: 40 }, { x: 80, y: -170, bend: -40 }], face: EXPR.crying, look: .6 });
  if (k === 9) { const u = t - L(7);
    dig1.at(4 - u * .5, 0, -.2).set(walk(t * 6, .7, { props: [null, 'shovel'], face: EXPR.sad, look: -.8 }));
    dig2.at(5.6 - u * .5, 0, .6).set(walk(t * 6 + 2, .7, { props: [null, 'shovel'], face: t > BURYA ? EXPR.crying : EXPR.deadpan, look: -.8 })); }
  if (k === 10) eng.at(-2, 0, 0).set({ arms: [{ x: -40, y: 150 }, { x: -40, y: -180, bend: -50 }], face: t > OR ? { ...EXPR.embarrassed, sweat: 1 } : EXPR.proud, look: .1 });
}

function overlay(t, k) {
  O.hook('THEY BLEW UP A WHALE', 'OREGON · 1970', t, L(2) - .1);
  O.tag('8 TONS', 330, t, EIGHT, BURY, 110, '#ffd36a');
  if (t > BOOM && t < BOOM + .6) O.flash(t, BOOM, .6, '255,220,160');
  O.big('BOOM!', 560, BOOM, t, { size: 220, col: '#ffb040', dur: 1.2 });
  O.tag('¼ MILE AWAY', 330, t, QUARTER - .1, L(6), 100, '#ffffff');
  O.stamp('FLATTENED', 520, CRUSH + .1, t, { size: 140, col: '#d8302a', dur: OWNER - CRUSH });
  O.tag('SMART…', 300, t, L(8), DUR, 100, '#7ad0ff'); O.tag('OR WORST PLAN EVER?', 420, t, OR, DUR, 76, '#ff8a4a'); O.tag('COMMENT ↓', 540, t, EVER, DUR, 66, '#ffffff');
}

film({ S, F, ov, SHOTS, TRANS, MOOD, stage, overlay, actors: ALL,
  crowds: [{ update: (t, cam) => showCrowd ? CR.update(t, cam) : CR.people.forEach(p => p.a.hide()) }],
  shake: t => t > BOOM && t < BOOM + 1.4 ? .12 * (1 - (t - BOOM) / 1.4) : t > CRUSH && t < CRUSH + .4 ? .06 : 0,
  events: ev => {
    ev(0, 'sea', { d: BOOM }); ev(0, 'wind', { d: DUR }); ev(HALF, 'sting');
    ev(STANK, 'woozy', { d: 1.2 }); ev(BURY, 'steps', { d: 1.2 }); ev(BLOW, 'boing'); ev(GULLS, 'flap', { d: 1 });
    ev(CROWDS, 'crowd', { d: BOOM - CROWDS }); ev(THEN, 'tick', { d: BOOM - THEN }); ev(BOOM - .25, 'creak', { d: .2 });
    ev(BOOM, 'boom'); ev(BOOM + .05, 'rumble', { d: 2 }); ev(BOOM + .3, 'whoosh');
    for (let i = 0; i < 10; i++) ev(HUGE + i * .42, i % 2 ? 'stamp' : 'bang'); ev(HUGE, 'crowd', { d: 3.5 });
    ev(CRUSH, 'bang'); ev(CRUSH + .05, 'boom'); ev(BOUGHT, 'sting');
    ev(L(7), 'wind', { d: 4 }); ev(BURYA, 'steps', { d: 1 }); ev(OR, 'pop'); ev(EVER, 'pop');
  } });
