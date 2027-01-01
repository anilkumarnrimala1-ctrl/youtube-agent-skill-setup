// main.js — "The octopus that called the World Cup": Paul, Oberhausen aquarium, 2010.
import * as THREE from 'three';
import { makeStage } from './engine/world.js';
import { person, drawPerson, Actor, DRESS, EXPR } from './engine/stick.js';
import { timing, overlays, film, clamp } from './engine/story.js';
import { buildSet, TANK, SCORE, TROPHY } from './set.js';

const F = await timing(), { L, W, DUR } = F;
const S = makeStage(1080, 1920, {}); S.ticks = [];
S.dof.uniforms.aperture.value = .004; S.dof.uniforms.maxblur.value = .008;
const SET = buildSet(S); const ov = document.getElementById('ov').getContext('2d'), O = overlays(ov);
const Pp = c => new Actor(person(S), drawPerson, c);
const keeper = Pp({ ...DRESS.worker, tunic: '#2a7a8a', persona: 'cheery' });
const fans = [Pp({ tunic: '#1b1714', pattern: 'hstripes', p1: '#d8202a', hat: 'cap', hatCol: '#f2c430', persona: 'dopey' }),
  Pp({ tunic: '#d8202a', hair: 'long', hairCol: '#c89a3a', skirt: '#1b1714', persona: 'cheery' }), Pp({ tunic: '#f2c430', moustache: '#3a2a1a', hair: 'short', hairCol: '#3a2a1a', persona: 'smug' })];
const ALL = [keeper, ...fans];
const [x0, , z0] = TANK, Y = SET.Y0, BX = SET.BOXX, [sx, sy, sz] = SCORE, [qx, qy, qz] = TROPHY;

const OCTO = W(1, 3), CUP = W(1, 6), EIGHT1 = W(1, 8), EIGHT2 = W(1, 10), AQUA = W(2, 4), OBER = W(2, 6), KEEP = W(3, 3), TWO = W(3, 5), FLAG = W(3, 13), MUSSEL = W(3, 16),
  BOX = W(4, 1), OPENED = W(4, 3), TEAM = W(4, 6), WIN = W(4, 8), GER = W(5, 0), ENG = W(5, 2), ARG = W(5, 4), CALLED = W(5, 6), PICKED = W(6, 2), SPAIN6 = W(6, 3), GFANS = W(6, 6), FURIOUS = W(6, 9),
  SPWON = W(7, 0), FINAL = W(7, 5), PICK7 = W(7, 7), SPAIN7 = W(7, 8), SPWC = W(8, 0), GOT = W(8, 6), TROPH = W(8, 11), LUCKY = W(9, 0), SMART = W(9, 4);

const ty = Y + .45;   // tank-centre height
const SHOTS = [
  [0, [x0, ty + .1, 3.4], [x0, ty + .05, 2.8], [x0, ty, 0], [x0, ty, 0], 48],                              // 0 Paul picks: the hook
  [L(2), [x0 + 2.4, 2.1, 7.2], [x0 + 1.8, 2.0, 6.4], [x0, 1.4, -1], [x0, 1.4, -1], 50],                        // 1 the aquarium
  [L(3), [x0 - 1.2, 1.9, 4.6], [x0 - 1.0, 1.85, 4.1], [x0 - .6, 1.5, 0], [x0 - .6, 1.45, 0], 50],                 // 2 keeper lowers two boxes
  [L(4), [x0 - .35, ty - .05, 2.2], [x0 - .35, ty - .05, 1.8], [x0 - .3, Y + .3, 0], [x0 - .3, Y + .3, 0], 46],     // 3 first box opened = winner
  [L(5), [sx - 1.44, sy, sz + 2.64], [sx - 1.3, sy, sz + 2.4], [sx, sy, sz], [sx, sy, sz], 50],      // 4 GER 4–1 ENG, 4–0 ARG
  [L(6), [x0 - .15, ty + .05, 2.9], [x0 - .2, ty, 2.5], [x0 - .25, Y + .38, 0], [x0 - .25, Y + .38, 0], 46],               // 5 he picks Spain over Germany
  [GFANS - .15, [x0, 1.6, 7.4], [x0, 1.55, 6.8], [x0, 1.3, 1.6], [x0, 1.3, 1.6], 50],                          // 6 German fans furious
  [L(7), [sx - 1.44, sy, sz + 2.64], [sx - 1.3, sy, sz + 2.4], [sx, sy, sz], [sx, sy, sz], 50],      // 7 Spain won
  [FINAL - .2, [x0 + .2, ty, 3.0], [x0 + .2, ty, 2.5], [x0, Y + .35, 0], [x0, Y + .35, 0], 48],                   // 8 the final: Spain again
  [L(8), [x0 + 1.0, 1.6, 3.6], [x0 + .8, 1.5, 3.0], [x0 + .3, 1.3, 0], [x0 + .3, 1.3, 0], 50],         // 9 the trophy
  [L(9), [x0, ty + .05, 2.6], [x0, ty, 2.0], [x0, ty - .05, 0], [x0, ty - .05, 0], 44],                         // 10 lucky or smart?
];
const TRANS = [null, 'dark', 'whip', 'whip', 'dark', 'whip', 'whip', 'dark', 'whip', 'dark', 'whip'];
const MOOD = ['interior', 'interior', 'interior', 'interior', 'interior', 'interior', 'interior', 'interior', 'interior', 'golden', 'interior'];

const talk = t => ({ mouth: Math.sin(t * 13) > 0 ? 'o' : 'smile' });
const pick = (t, tStart, side, o = {}) => { const u = clamp((t - tStart) / .6); SET.paul(t, { x: side * u * .28, reach: u > .2 ? side : 0, ...o }); return clamp((t - tStart - .5) / .5); };
function stage(t, k) {
  ALL.forEach(a => a.hide()); SET.show('sb', k === 4 || k === 7); SET.show('tro', k === 9);
  SET.boxes('GER', 'ENG');
  if (k === 0) { const o = pick(t, CUP - .2, -1, { happy: t > EIGHT1 }); SET.boxes('GER', 'ENG', o); }
  if (k === 1) { SET.paul(t, { look: .5 }); SET.boxes('GER', 'ENG', 0, 0, 1); }
  if (k === 2) { const u = clamp((t - TWO + .2) / (MUSSEL - TWO + .4)); SET.boxes('GER', 'ENG', 0, 0, 1 - u); SET.paul(t, { look: -1 });
    keeper.at(x0 - 1.6, 0, z0 + 1.1).set({ arms: [{ x: 60, y: -170, bend: -10 }, { x: 110, y: -150 + u * 40 }], face: { ...EXPR.happy, ...talk(t) }, look: .7 }); }
  if (k === 3) { const o = pick(t, OPENED - .4, -1, { happy: t > WIN }); SET.boxes('GER', 'ENG', o); }
  if (k === 4) { SET.score(t > ARG ? 2 : t > ENG - .2 ? 1 : 0); SET.paul(t, { happy: t > CALLED, look: 1 }); }
  if (k === 5) { SET.boxes('ESP', 'GER'); pick(t, SPAIN6 - .3, -1); SET.boxes('ESP', 'GER', clamp((t - SPAIN6 - .1) / .5)); }
  if (k === 6) { SET.boxes('ESP', 'GER', 1); SET.paul(t, { x: -.28, reach: -1, look: .3 });
    fans.forEach((f, i) => f.at(x0 - 1.1 + i * 1.1, 0, 2.2 + (i % 2) * .4).set({ arms: [{ x: -80, y: -160 + Math.sin(t * 10 + i) * 25 }, { x: 80, y: -160 + Math.cos(t * 10 + i) * 25 }],
      face: t > FURIOUS - .3 ? { ...EXPR.furious, mouth: Math.sin(t * 12 + i) > 0 ? 'o' : 'frown' } : EXPR.shocked, look: (i - 1) * -.3 })); }
  if (k === 7) { SET.score(t > SPWON ? 3 : 2); SET.paul(t, { happy: true }); }
  if (k === 8) { SET.boxes('ESP', 'NED'); const o = pick(t, PICK7 - .2, -1, { happy: t > SPAIN7 + .3 }); SET.boxes('ESP', 'NED', o); }
  if (k === 9) { SET.score(4); SET.paul(t, { x: -.2, happy: true, look: 1 }); SET.boxes('ESP', 'NED', 1);
    keeper.at(x0 + 1.75, 0, z0 + 1.0).set({ arms: [{ x: -110, y: -40 }, { x: 60, y: 140 }], face: { ...EXPR.proud, ...talk(t) }, look: -.7, flip: true }); }
  if (k === 10) { SET.paul(t, { happy: t > SMART, look: t > SMART ? 0 : 1 }); SET.boxes('ESP', 'NED'); }
}

function overlay(t, k) {
  O.hook('AN OCTOPUS PREDICTED', 'THE WORLD CUP', t, L(2) - .2);
  O.big('8 / 8', 520, EIGHT2 - .1, t, { size: 220, col: '#5adc6a', dur: L(2) - EIGHT2 });
  O.label('PAUL', 330, t, L(2) + .1, L(3) - .2, 100); O.tag('OBERHAUSEN, GERMANY', 450, t, OBER - .1, L(3) - .2, 64, '#7ad0ff');
  O.tag('TWO BOXES', 330, t, TWO - .1, L(4) - .2, 80, '#ffffff'); O.tag('FLAG + MUSSEL', 430, t, FLAG - .1, L(4) - .2, 72, '#ffd36a');
  O.tag('FIRST BOX OPENED', 330, t, OPENED - .1, L(5) - .2, 72, '#ffffff'); O.tag('= WINNER', 430, t, WIN - .2, L(5) - .2, 90, '#5adc6a');
  O.tag('2 / 2 RIGHT', 330, t, CALLED - .1, L(6) - .2, 90, '#5adc6a');
  O.tag('SPAIN', 330, t, SPAIN6 - .1, GFANS - .2, 110, '#ffd36a');
  O.stamp('FURIOUS', 560, FURIOUS - .1, t, { size: 160, dur: L(7) - FURIOUS });
  O.tag('RIGHT AGAIN', 330, t, SPWON + .2, FINAL - .3, 90, '#5adc6a');
  O.label('THE FINAL', 330, t, FINAL - .1, L(8) - .2, 90);
  O.big('8 / 8', 470, TROPH - .3, t, { size: 200, col: '#ffe14a', dur: L(9) - TROPH + .3 });
  O.tag('LUCKY…', 300, t, LUCKY - .1, DUR, 110, '#7ad0ff'); O.tag('OR A GENIUS?', 420, t, SMART - .1, DUR, 90, '#ff8a4a'); O.tag('COMMENT ↓', 540, t, SMART + .6, DUR, 66, '#ffffff');
}

film({ S, F, ov, SHOTS, TRANS, MOOD, stage, overlay, actors: ALL,
  events: ev => {
    ev(OCTO, 'drip', { d: 1 }); ev(CUP, 'crowd', { d: 1.5 }); ev(EIGHT1, 'ding'); ev(EIGHT2, 'ding'); ev(AQUA, 'drip', { d: 2 }); ev(TWO, 'creak'); ev(MUSSEL, 'pop');
    ev(OPENED, 'pop'); ev(WIN, 'sting'); ev(ENG, 'crowd', { d: 1.2 }); ev(ARG, 'crowd', { d: 1.2 }); ev(CALLED, 'ding'); ev(SPAIN6, 'pop'); ev(GFANS, 'crowd', { d: 2 }); ev(FURIOUS, 'stamp');
    ev(SPWON, 'crowd', { d: 1.5 }); ev(FINAL, 'tick', { d: .6 }); ev(SPAIN7, 'pop'); ev(SPWC, 'horn'); ev(TROPH, 'ding'); ev(LUCKY, 'pop'); ev(SMART, 'pop');
  } });
