// main.js — "He told doctors to wash their hands. They hated him": Ignaz Semmelweis, Vienna, 1847.
import { makeStage } from './engine/world.js';
import { person, drawPerson, Actor, DRESS, EXPR } from './engine/stick.js';
import { timing, overlays, film, clamp, lerp, ease } from './engine/story.js';
import { buildSet, WARD, MORGUE, ASY } from './set.js';

const F = await timing(), { L, W, DUR } = F;
const S = makeStage(1080, 1920, {}); S.ticks = [];
S.dof.uniforms.aperture.value = .006; S.dof.uniforms.maxblur.value = .012;
const SET = buildSet(S); const ov = document.getElementById('ov').getContext('2d'), O = overlays(ov);
const P = c => new Actor(person(S), drawPerson, c);
const [wx, wz] = WARD, [mx, mz] = MORGUE, [ax, az] = ASY;

// ——— cast ———
const ig = P({ ...DRESS.doctor, tunic: '#3a3a44', coat: '#2a2a30', glasses: 0, tie: '#1b1714', hair: '#3a2a1c', moustache: '#3a2a1c' });
const doc1 = P({ ...DRESS.doctor, tunic: '#4a4a5a', coat: '#1b1b22', glasses: 1, tie: '#6a1a1a', hair: 'wild', hairCol: '#8a8478', shape: 'pear', wide: 170 });
const doc2 = P({ ...DRESS.doctor, tunic: '#5a4a3a', coat: '#2a2a2a', glasses: 0, monocle: 1, tie: '#1b1714', hair: '#c8a060', beard: '#c8a060' });
const doc3 = P({ ...DRESS.doctor, tunic: '#3a4a3a', coat: '#22282a', glasses: 0, tie: '#1b1714', hair: '#1b1714', moustache: '#1b1714' });
const mom = P({ ...DRESS.nurse, hat: null, hair: '#6a3a22', tunic: '#e8e4f0' });
const ALL = [ig, doc1, doc2, doc3, mom];

const WASH = W(1, 12), HATED = W(1, 16), VIENNA = W(2, 2), MOTH = W(2, 4), DIED = W(2, 8), NEXT = W(2, 17), DEADLY = W(3, 2), CUT = W(3, 8), BODIES = W(3, 10), DELIVER = W(3, 12),
  IGNAZ = W(4, 0), SCRUB = W(4, 4), CHLOR = W(4, 8), FELL = W(5, 4), TEN = W(5, 9), HUND = W(5, 15), NO = W(6, 0), INSULT = W(6, 3), REFUSED = W(6, 5), KILL = W(6, 11),
  LOST = W(7, 1), DIEDA = W(7, 5), ASYL = W(7, 8), ACCEPT = W(7, 12), OR = W(8, 2), FAIL = W(8, 6);
const walkX = t => lerp(wx - 4.5, wx + 1.1, ease(clamp((t - BODIES) / (L(4) - BODIES - .2), 0, 1)));

const SHOTS = [
  [0, [wx + .3, 1.8, wz + 4.8], [wx + .2, 1.75, wz + 4.1], [wx, 1.4, wz - 1], [wx, 1.45, wz - 1], 46],                          // 0 wash your hands
  [VIENNA, [wx, 2.5, wz + .8], [wx, 2.5, wz + .4], [wx, 2.55, wz - 3.75], [wx, 2.55, wz - 3.75], 42],                         // 1 the tally: ward 1 vs ward 2
  [L(3), [mx + .3, 1.8, mz + 3.6], [mx + .2, 1.75, mz + 3], [mx, 1.3, mz - 1.3], [mx, 1.35, mz - 1.3], 46],                      // 2 the dissection room
  [BODIES, [wx - 1.2, 1.8, wz + 4.4], [wx - .9, 1.75, wz + 3.8], [wx - 1.4, 1.3, wz - 2], [wx - .6, 1.3, wz - 2], 48],           // 3 straight to the mothers
  [L(4), [wx + .5, 1.8, wz + 4.8], [wx + .4, 1.75, wz + 4.2], [wx + .5, 1.3, wz - 1], [wx + .5, 1.35, wz - 1], 44],                          // 4 scrub in chlorine
  [FELL - .2, [wx - 3.2, 1.9, wz + .5], [wx - 3.4, 1.9, wz + .5], [wx - 5.8, 1.9, wz + .5], [wx - 5.8, 1.9, wz + .5], 42],        // 5 1 in 10 → 1 in 100
  [L(6), [wx - .2, 1.8, wz + 4.6], [wx - .2, 1.75, wz + 4], [wx - .2, 1.4, wz - 1.2], [wx - .2, 1.45, wz - 1.2], 46],            // 6 insulted
  [L(7), [wx + 1.4, 1.7, wz + 4.2], [wx + 1.2, 1.7, wz + 3.6], [wx + 1.2, 1.4, wz - 1], [wx + 1.2, 1.4, wz - 1], 44],             // 7 dismissed
  [W(7, 4), [ax + .4, 1.6, az + 3.4], [ax + .3, 1.55, az + 2.9], [ax - .6, 1, az - 1.2], [ax - .6, 1.05, az - 1.2], 44],          // 8 the asylum
  [L(8), [wx + .4, 1.7, wz + 3.4], [wx + .3, 1.65, wz + 2.9], [wx, 1.4, wz - 1], [wx, 1.45, wz - 1], 42],                        // 9 ignored or unconvincing?
];
const TRANS = [null, 'whip', 'dark', 'whip', 'whip', 'whip', 'whip', 'whip', 'dark', 'dark'];
const MOOD = ['interior', 'interior', 'night', 'interior', 'interior', 'interior', 'interior', 'interior', 'night', 'memory'];

const talk = t => ({ mouth: Math.sin(t * 13) > 0 ? 'o' : 'smile' });
const cross = { arms: [{ x: 60, y: -40, bend: 60 }, { x: -60, y: -40, bend: -60 }] };
const scrub = t => ({ arms: [{ x: 50 + Math.sin(t * 16) * 25, y: 10, bend: 30 }, { x: -50 - Math.sin(t * 16) * 25, y: 10, bend: -30 }] });
const walk = t => ({ legs: [{ x: -32 + Math.sin(t * 8) * 30, y: 140 }, { x: 32 - Math.sin(t * 8) * 30, y: 140 }] });
function stage(t, k) {
  ALL.forEach(a => a.hide()); mom.f.roll = 0;
  SET.t1.set(clamp((t - MOTH) / (NEXT + .4 - MOTH), 0, 1)); SET.chart.set(t > HUND - .1 ? 1 : 0); SET.chlorine(t > CHLOR || k === 0 || k >= 6);
  if (k === 0) { ig.at(wx, 0, wz - .45).set({ ...scrub(t), face: t > HATED ? EXPR.sad : { ...EXPR.determined, ...talk(t) }, look: 0 });
    doc1.at(wx - 1.25, 0, wz - 1.8).set({ ...cross, face: t > HATED ? EXPR.furious : EXPR.suspicious, look: .6 });
    doc2.at(wx + 1.25, 0, wz - 1.8).set({ arms: [{ x: -40, y: 150 }, { x: 40, y: -180, bend: 50 }], face: t > HATED ? EXPR.shouting : EXPR.deadpan, look: -.6 }); }
  if (k === 2) { doc1.at(mx - .9, 0, mz - .5).set({ arms: [{ x: -40, y: 150 }, { x: 110, y: 20, bend: 30 }], props: [null, 'dropper'], face: EXPR.neutral, look: .5 });
    doc3.at(mx + 1, 0, mz - .6).set({ arms: [{ x: -110, y: 20, bend: -30 }, { x: 40, y: 150 }], face: { ...EXPR.happy, ...talk(t) }, look: -.5 }); }
  if (k === 3) { mom.f.roll = -1.45; mom.at(wx - 2.2, .55, wz - 2.6).set({ arms: [{ x: -40, y: 150 }, { x: 40, y: 150 }], face: t > DELIVER ? EXPR.scared : EXPR.sleepy, look: 0 });
    doc1.at(walkX(t), 0, wz - .9).set({ ...walk(t), arms: [{ x: -60, y: 100 }, { x: 60, y: 100 }], face: EXPR.happy, look: -.8 });
    doc3.at(walkX(t) - 1.1, 0, wz - .5).set({ ...walk(t + .3), arms: [{ x: -40, y: 150 }, { x: 40, y: 150 }], face: EXPR.neutral, look: -.8 }); }
  if (k === 4) { ig.at(wx + 1.2, 0, wz - .6).set({ arms: [{ x: -150, y: -80 }, { x: 40, y: 150 }], face: { ...EXPR.determined, ...talk(t) }, look: -.6 });
    doc2.at(wx - .2, 0, wz - .4).set({ ...scrub(t), face: t > CHLOR ? { ...EXPR.dizzy, mouth: 'o' } : EXPR.suspicious, look: .2 }); }
  if (k === 6) { doc1.at(wx - 1.5, 0, wz - 1.6).set({ ...cross, face: EXPR.furious, look: .5 });
    doc2.at(wx + 1.1, 0, wz - 1.7).set({ arms: [{ x: -40, y: 150 }, { x: -150, y: -110 }], face: t > REFUSED ? { ...EXPR.shouting, ...talk(t) } : EXPR.furious, look: -.6 });
    ig.at(wx - .2, 0, wz - .5).set({ arms: [{ x: -150, y: -40 }, { x: 150, y: -40 }], face: t > KILL ? EXPR.sad : { ...EXPR.nervous, ...talk(t) }, look: 0 }); }
  if (k === 7) ig.at(wx + 1.2 + (t - L(7)) * .5, 0, wz - .6).set({ ...walk(t), arms: [{ x: -40, y: 150 }, { x: 60, y: 120 }], props: [null, 'case'], face: EXPR.sad, look: .8 });
  if (k === 8) ig.at(ax - .8, 0, az - 1.2).set({ sit: 1, arms: [{ x: -60, y: 60 }, { x: 60, y: 60 }], face: t > ACCEPT ? EXPR.crying : EXPR.sad, look: .2 });
  if (k === 9) ig.at(wx, 0, wz - .45).set({ ...scrub(t), face: t > OR ? EXPR.suspicious : EXPR.determined, look: 0 });
}

function overlay(t, k) {
  O.hook('WASH YOUR HANDS?', 'VIENNA · 1847', t, L(2) - .1);
  O.big('STRAIGHT TO BIRTHS', 470, BODIES + .1, t, { size: 96, col: '#ff8a4a', dur: 1.3 });
  O.label('IGNAZ SEMMELWEIS', 330, t, IGNAZ, CHLOR - .1, 64); O.tag('CHLORINE', 330, t, CHLOR, L(5), 100, '#b8e0a0');
  O.stamp('DISMISSED', 520, LOST + .1, t, { size: 130, col: '#d8302a', dur: W(7, 4) - LOST - .1 });
  O.tag('IGNORED GENIUS…', 300, t, L(8), DUR, 92, '#ffd36a'); O.tag('OR BAD AT CONVINCING?', 420, t, OR, DUR, 70, '#7ad0ff'); O.tag('COMMENT ↓', 540, t, FAIL, DUR, 66, '#ffffff');
}

film({ S, F, ov, SHOTS, TRANS, MOOD, stage, overlay, actors: ALL,
  events: ev => {
    ev(.3, 'drip', { d: WASH - .3 }); ev(WASH, 'drip', { d: 1.4 }); ev(HATED, 'crowd', { d: 1.2 }); ev(HATED + .1, 'sting');
    ev(VIENNA, 'paper'); ev(DIED, 'sting'); for (let x = MOTH; x < NEXT; x += .35) ev(x, 'tick', { d: .15 });
    ev(L(3), 'night', { d: BODIES - L(3) }); ev(CUT, 'creak', { d: .8 }); ev(BODIES, 'steps', { d: L(4) - BODIES }); ev(DELIVER, 'sting');
    ev(SCRUB, 'drip', { d: 1.8 }); ev(CHLOR, 'ding');
    ev(FELL, 'whoosh'); ev(HUND, 'ding'); ev(NO, 'boing'); ev(INSULT, 'crowd', { d: 1.5 }); ev(KILL, 'sting');
    ev(LOST, 'stamp'); ev(W(7, 4), 'night', { d: L(8) - W(7, 4) }); ev(ASYL, 'creak', { d: 1 }); ev(OR, 'pop'); ev(FAIL, 'pop');
  } });
