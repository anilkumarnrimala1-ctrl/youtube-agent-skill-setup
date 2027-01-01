// main.js — "He ate a plane": Michel Lotito (Monsieur Mangetout) eats a Cessna 150, 1978–1980.
import * as THREE from 'three';
import { makeStage } from './engine/world.js';
import { person, drawPerson, Actor, DRESS, EXPR, walk } from './engine/stick.js';
import { timing, overlays, film, clamp } from './engine/story.js';
import { buildSet, STAGE, PLANE, TABLE, XRAY, PLAQUE, CAL } from './set.js';

const F = await timing(), { L, W, DUR } = F;
const S = makeStage(1080, 1920, {}); S.ticks = [];
S.dof.uniforms.aperture.value = .005; S.dof.uniforms.maxblur.value = .01;
const SET = buildSet(S); const ov = document.getElementById('ov').getContext('2d'), O = overlays(ov);
const Pp = c => new Actor(person(S), drawPerson, c);
const mich = Pp({ tunic: '#f4f1ea', pattern: 'stripes', p1: '#2a3a7a', hat: 'beret', hatCol: '#1b1714', moustache: '#2a1a10', hair: 'short', hairCol: '#2a1a10', persona: 'smug', shape: 'egg' });
const doc = Pp({ ...DRESS.doctor, persona: 'dopey' }), judge = Pp({ ...DRESS.banker, persona: 'cheery' });
const fans = [Pp({ tunic: '#c8302a', hair: 'long', hairCol: '#2a1a10', skirt: '#3a2a5a', persona: 'cheery' }), Pp({ ...DRESS.worker, persona: 'dopey' })];
const ALL = [mich, doc, judge, ...fans];
const [sx, , sz] = STAGE, [px, , pz] = PLANE, [tx, , tz] = TABLE, [xx, xy, xz] = XRAY, [qx, qy, qz] = PLAQUE, [kx, ky, kz] = CAL;

const ATE = W(1, 2), PLANEW = W(1, 5), PIECE = W(1, 6), YEARS1 = W(1, 12), PERF = W(2, 4), NOBODY = W(2, 9), BIKES = W(3, 0), CARTS = W(3, 1), TVS = W(3, 3), Y78 = W(4, 2), MEAL = W(4, 6), CESSNA = W(4, 9),
  CUT = W(5, 1), TINY = W(5, 4), SWAL = W(5, 7), WATER = W(5, 12), DOCS = W(6, 0), TWICE = W(6, 8), Y80 = W(7, 1), GONE = W(7, 5), WHEELS = W(7, 6), GUIN = W(8, 0), PLAQ = W(8, 5), ATE8 = W(8, 12), GEN = W(9, 0), WORST = W(9, 4);

const SHOTS = [
  [0, [tx - 1.2, 1.5, tz + 4.4], [tx - .9, 1.45, tz + 3.8], [tx + 1.2, 1.3, tz - 1.6], [tx + 1.2, 1.3, tz - 1.6], 50],   // 0 he eats; the plane behind
  [L(2), [sx, 2.0, sz + 7], [sx, 1.9, sz + 6], [sx, 2.0, sz], [sx, 2.0, sz], 48],                                 // 1 the stage show
  [L(3), [sx + .5, 1.65, sz + 2.6], [sx + .5, 1.62, sz + 2.2], [sx + .5, 1.6, sz], [sx + .5, 1.6, sz], 42],          // 2 bicycles, carts, TVs
  [L(4), [px + 4, 1.5, pz + 7], [px + 3.4, 1.55, pz + 6.4], [px + .4, 1.3, pz + 1], [px + .4, 1.35, pz + 1], 52],                     // 3 1978: a Cessna 150
  [L(5), [tx - .4, 1.5, tz + 3.8], [tx - .3, 1.45, tz + 3.3], [tx, 1.0, tz], [tx, 1.05, tz], 46],                  // 4 tiny pieces, water
  [L(6), [xx + .25, xy, xz + 3.4], [xx + .25, xy, xz + 3.0], [xx + .25, xy - .2, xz], [xx + .25, xy - .2, xz], 46],         // 5 the doctor and the X-ray
  [L(7), [px - 2, 1.6, pz + 8], [px - 1.6, 1.6, pz + 7], [px, 1.2, pz], [px, 1.2, pz], 50],                       // 6 1980: the plane is gone
  [L(8), [qx, 1.6, qz + 4.2], [qx, 1.55, qz + 3.6], [qx, 1.3, qz], [qx, 1.3, qz], 52],            // 7 the plaque (eaten)
  [L(9), [tx + .5, 1.3, tz + 4.2], [tx + .4, 1.3, tz + 3.5], [tx + .3, 1.2, tz], [tx + .3, 1.25, tz], 46],             // 8 showman or worst diet
];
const TRANS = [null, 'dark', 'whip', 'dark', 'whip', 'whip', 'dark', 'whip', 'dark'];
const MOOD = ['sunny', 'golden', 'golden', 'sunny', 'day', 'interior', 'sunny', 'golden', 'dusk'];

const talk = t => ({ mouth: Math.sin(t * 13) > 0 ? 'o' : 'smile' });
const chew = t => ({ ...EXPR.happy, mouth: Math.sin(t * 14) > 0 ? 'o' : 'flat' });
const seatAt = (t, o = {}) => mich.at(tx - .1, 0, tz + .55).set({ arms: [{ x: -60, y: -20, bend: 30 }, { x: 70, y: -40, bend: -40 }], props: [null, 'cup'], face: chew(t), look: .1, ...o });
function stage(t, k) {
  ALL.forEach(a => a.hide()); SET.show('xr', k === 5); SET.show('pq', k === 7 && t < ATE8); SET.show('cal', k === 3 || k === 6);
  SET.eaten(k === 0 ? .25 : k === 3 ? 0 : k === 4 ? .5 : k === 6 ? clamp(.75 + (t - L(7)) / (GONE - L(7)) * .25) : 1);
  SET.menu(k === 2 ? (t > L(4) - .4 ? 3 : t > TVS ? 2 : t > CARTS ? 1 : 0) : k === 1 ? 0 : 3);
  if (k === 3) SET.year(1978); if (k === 6) { const u = clamp((t - Y80 + .3) / .5); SET.year(u < 1 ? 1979 : 1980, 1979, u); }
  if (k === 0 || k === 4 || k === 8) seatAt(t, k === 4 && t > SWAL ? { arms: [{ x: -60, y: -20, bend: 30 }, { x: 40, y: -150, bend: -20 }] } : k === 8 ? { face: t > WORST ? EXPR.proud : chew(t) } : {});
  if (k === 1) { mich.at(sx, .5, sz + .4).set({ arms: [{ x: -100, y: -100 }, { x: 100, y: -100 }], face: { ...EXPR.proud, ...talk(t) } }); fans.forEach((a, i) => a.at(sx - 1 + i * 2, 0, sz + 2.6).set({ arms: [{ x: -60, y: -150 + Math.sin(t * 9 + i) * 20 }, { x: 60, y: -150 }], face: t > NOBODY ? EXPR.shocked : EXPR.laugh, look: .1 })); }
  if (k === 2) mich.at(sx - .2, .5, sz + .7).set({ arms: [{ x: -40, y: 150 }, { x: 90, y: -40 }], face: chew(t), look: .6 });
  if (k === 3) { const u = clamp((t - L(4)) / 2.6); mich.at(px + 3.2 - u * 1.6, 0, pz + 2.6).set(u < 1 ? walk(t * 8, 1, { face: EXPR.happy, look: -.6, flip: true }) : { arms: [{ x: -40, y: 150 }, { x: -110, y: -60 }], face: t > CESSNA ? EXPR.laugh : EXPR.happy, look: -.6, flip: true }); }
  if (k === 5) { doc.at(xx + .95, 0, xz + .6).set({ arms: [{ x: -40, y: 150 }, { x: -140, y: -40 }], face: t > TWICE - .2 ? EXPR.shocked : { ...EXPR.neutral, ...talk(t) }, look: -.7, flip: true }); }
  if (k === 6) mich.at(px - 1.4, 0, pz + 2.2).set({ arms: [{ x: -60, y: 40, bend: 30 }, { x: 60, y: 40, bend: -30 }], face: t > WHEELS ? EXPR.proud : chew(t), look: .4 });
  if (k === 7) { judge.at(qx - .9, 0, qz + .5).set({ arms: [{ x: -40, y: 150 }, { x: 120, y: -40 }], face: { ...EXPR.happy, ...talk(t) }, look: .7 });
    mich.at(qx + 1.0, 0, qz + .5).set({ arms: [{ x: -100, y: -40 }, { x: 40, y: 150 }], face: t > ATE8 ? chew(t) : EXPR.proud, look: -.6, flip: true }); if (t > ATE8 + .4) judge.set({ arms: [{ x: -40, y: 150 }, { x: 40, y: 150 }], face: EXPR.horrified, look: .7 }); }
}

function overlay(t, k) {
  O.hook('HE ATE', 'A PLANE', t, L(2) - .2);
  O.tag('ONE PIECE AT A TIME', 480, t, PIECE - .1, L(2) - .2, 72, '#ffd36a');
  O.big('2 YEARS', 470, YEARS1 - .1, t, { size: 180, col: '#ffe14a', dur: L(2) - YEARS1 });
  O.label('MICHEL LOTITO', 330, t, L(2) + .1, L(3) - .2, 70); O.tag('PERFORMER', 440, t, PERF - .1, L(3) - .2, 70, '#ffd36a');
  O.tag('BICYCLES', 330, t, BIKES, L(4) - .2, 80, '#ffffff'); O.tag('SHOPPING CARTS', 420, t, CARTS, L(4) - .2, 72, '#ffd36a'); O.tag('TV SETS', 510, t, TVS, L(4) - .2, 80, '#7ad0ff');
  O.label('CESSNA 150', 330, t, CESSNA - .1, L(5) - .2, 90);
  O.tag('WITH LOTS OF WATER', 330, t, WATER - .4, L(6) - .2, 64, '#7ad0ff');
  O.big('×2 THICK', 560, TWICE - .1, t, { size: 160, col: '#ffe14a', dur: L(7) - TWICE });
  O.stamp('GONE', 560, GONE - .1, t, { size: 170, dur: L(8) - GONE });
  O.tag('REPORTEDLY', 330, t, ATE8 - .5, L(9) - .2, 60, '#ffffff');
  O.tag('SHOWMAN…', 300, t, GEN - .1, DUR, 110, '#7ad0ff'); O.tag('OR WORST DIET?', 420, t, WORST - .1, DUR, 90, '#ff8a4a'); O.tag('COMMENT ↓', 540, t, WORST + .6, DUR, 66, '#ffffff');
}

film({ S, F, ov, SHOTS, TRANS, MOOD, stage, overlay, actors: ALL,
  events: ev => {
    ev(ATE, 'gulp'); ev(PLANEW, 'sting'); ev(PERF, 'crowd', { d: 2 }); ev(BIKES, 'pop'); ev(CARTS, 'pop'); ev(TVS, 'pop'); ev(Y78, 'tick', { d: .6 }); ev(CESSNA, 'plane', { d: 2.5 });
    ev(CUT, 'bang'); ev(TINY, 'bang'); ev(SWAL, 'gulp'); ev(WATER, 'drip', { d: 1 }); ev(DOCS, 'beep'); ev(TWICE, 'sting'); ev(Y80, 'tick', { d: .6 }); ev(GONE, 'boing'); ev(GUIN, 'ding'); ev(ATE8, 'gulp'); ev(GEN, 'pop'); ev(WORST, 'pop');
  } });
