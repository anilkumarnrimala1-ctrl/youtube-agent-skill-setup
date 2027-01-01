// main.js — "He sold rocks as pets and got rich": Gary Dahl, the Pet Rock, 1975.
import { makeStage } from './engine/world.js';
import { person, drawPerson, Actor, EXPR } from './engine/stick.js';
import { timing, overlays, film, clamp } from './engine/story.js';
import { buildSet, BAR, BOARD } from './set.js';

const F = await timing(), { L, W, DUR } = F;
const S = makeStage(1080, 1920, {}); S.ticks = [];
S.dof.uniforms.aperture.value = .005; S.dof.uniforms.maxblur.value = .01;
const SET = buildSet(S); const ov = document.getElementById('ov').getContext('2d'), O = overlays(ov);
const P = c => new Actor(person(S), drawPerson, c);
const gary = P({ tunic: '#c87a3a', collar: 1, hair: 'long', hairCol: '#5a3a1a', moustache: '#5a3a1a', beard: '#5a3a1a', persona: 'smug' });
const f1 = P({ tunic: '#3a6a9a', hair: 'wild', hairCol: '#2a1a12', persona: 'grumpy' });
const f2 = P({ tunic: '#8a3a6a', hair: 'long', hairCol: '#c8902a', persona: 'nervous' });
const ALL = [gary, f1, f2];
const [rx, ry, rz] = BAR, [bx, by, bz] = BOARD;

const Y75 = W(1, 1), ROCKS = W(1, 6), PETS = W(1, 8), RICH = W(1, 11), GARY = W(2, 0), BARw = W(2, 5), COMPLAIN = W(2, 9), DOGS = W(3, 0), CATS = W(3, 3), JOKED = W(3, 8), NOTHING = W(3, 12),
  DID = W(4, 3), BOX = W(4, 10), HOLES = W(4, 13), MANUAL = W(5, 4), SIT = W(5, 10), STAY = W(5, 12), SOLD = W(6, 1), THREE = W(6, 5), FIVE = W(6, 7), SIX = W(7, 2), MILLION = W(7, 8),
  CRAZE = W(8, 2), ENDED = W(8, 3), MILLIONAIRE = W(8, 10), SILLY = W(9, 0), SMART = W(9, 4), EVER = W(9, 7);

const SHOTS = [
  [0, [rx - .6, 1.6, rz + 5.6], [rx - .6, 1.58, rz + 5.0], [rx - .6, 1.35, rz], [rx - .6, 1.38, rz], 44],          // 0 the rock seller, rich
  [L(2), [rx, 1.7, rz + 6.4], [rx, 1.68, rz + 5.8], [rx + .15, 1.4, rz], [rx + .15, 1.42, rz], 46],                  // 1 the bar, pet complaints
  [L(3), [rx + .3, 1.55, rz + 5.6], [rx + .25, 1.53, rz + 5.0], [rx + .15, 1.3, rz], [rx + .15, 1.32, rz], 44],        // 2 "a rock needs nothing"
  [L(4), [bx, by, bz + 2.7], [bx, by, bz + 2.45], [bx, by, bz], [bx, by, bz], 42],                                // 3 the box
  [L(5), [bx, by, bz + 2.7], [bx, by, bz + 2.45], [bx, by, bz], [bx, by, bz], 42],                                // 4 the manual
  [L(6), [rx - .7, 1.55, rz + 5.6], [rx - .7, 1.53, rz + 5.0], [rx - .7, 1.3, rz], [rx - .7, 1.32, rz], 44],        // 5 $3.95
  [L(7), [bx, by, bz + 2.7], [bx, by, bz + 2.45], [bx, by, bz], [bx, by, bz], 42],                                // 6 a million sold
  [L(8), [rx - .6, 1.6, rz + 5.6], [rx - .6, 1.58, rz + 5.0], [rx - .6, 1.35, rz], [rx - .6, 1.38, rz], 44],          // 7 millionaire
  [L(9), [rx + .2, 1.6, rz + 5.6], [rx + .2, 1.58, rz + 5.0], [rx + .2, 1.35, rz], [rx + .2, 1.38, rz], 44],          // 8 silly joke?
];
const TRANS = [null, 'dark', 'whip', 'whip', 'whip', 'whip', 'whip', 'dark', 'whip'];
const MOOD = ['golden', 'interior', 'interior', 'interior', 'interior', 'golden', 'interior', 'golden', 'interior'];

const talk = t => ({ mouth: Math.sin(t * 13) > 0 ? 'o' : 'smile' });
const rich = (t, face) => gary.at(rx - .6, 0, rz + .55).set({ arms: [{ x: -110, y: -120 }, { x: 110, y: -120 }], props: ['cash', 'cash'], face, look: 0 });
function stage(t, k) {
  ALL.forEach(a => a.hide());
  SET.boxes(k === 0 || k === 7 ? 9 : k === 5 ? 3 : 0); SET.rock(k <= 2 || k === 8 || k === 5);
  if (k === 3) SET.board('box', clamp((t - DID) / (HOLES - DID + .3)));
  else if (k === 4) SET.board('manual', clamp((t - MANUAL) / (STAY - MANUAL + .4)));
  else if (k === 6) SET.board('count', clamp((t - L(7)) / (MILLION - L(7))));
  else SET.board('box', 1);
  if (k === 0) rich(t, t > RICH - .3 ? EXPR.laugh : EXPR.smug);
  if (k === 7) rich(t, t > MILLIONAIRE - .3 ? EXPR.laugh : EXPR.smug);
  if (k === 1) { f1.at(rx - .7, 0, rz + .6).set({ arms: [{ x: -110, y: -60 }, { x: 110, y: -60 }], face: { ...EXPR.grumpy, ...talk(t) }, look: .4 });
    f2.at(rx + .2, 0, rz + .6).set({ arms: [{ x: -40, y: 150 }, { x: 110, y: -80 }], face: t > COMPLAIN ? { ...EXPR.furious, ...talk(t) } : EXPR.nervous, look: -.2 });
    gary.at(rx + 1.0, 0, rz + .6).set({ arms: [{ x: -40, y: 150 }, { x: 40, y: 150 }], face: EXPR.deadpan, look: -.5, flip: true }); }
  if (k === 2) gary.at(rx + .15, 0, rz + .55).set({ arms: [{ x: -40, y: 150 }, { x: 120, y: -30 }], face: t > JOKED ? { ...EXPR.smug, ...talk(t) } : EXPR.happy, look: .4 });
  if (k === 5) gary.at(rx - .45, 0, rz + .55).set({ arms: [{ x: -110, y: -40 }, { x: 40, y: 150 }], face: { ...EXPR.happy, ...talk(t) }, look: -.3, flip: true });
  if (k === 8) gary.at(rx - .2, 0, rz + .55).set({ arms: [{ x: -40, y: 150 }, { x: 120, y: -40 }], face: t > SMART - .3 ? EXPR.smug : EXPR.happy, look: .5 });
}
function overlay(t, k) {
  O.hook('HE SOLD ROCKS AS PETS', 'AND GOT RICH', t, L(2) - .2);
  O.label('1975', 560, t, Y75, L(2) - .2, 110);
  O.label('GARY DAHL', 330, t, GARY - .1, L(3) - .2, 84); O.tag('"MY DOG NEEDS WALKS…"', 440, t, COMPLAIN - .2, L(3) - .2, 62, '#ffffff');
  O.tag('DOGS: WALKS', 330, t, DOGS - .1, L(4) - .2, 70, '#ffffff'); O.tag('CATS: FOOD', 430, t, CATS - .1, L(4) - .2, 70, '#ffffff'); O.tag('A ROCK: NOTHING', 530, t, NOTHING - .5, L(4) - .2, 80, '#ffd36a');
  O.big('SIT. STAY.', 1500, SIT - .1, t, { size: 120, col: '#7ad0ff', dur: L(6) - SIT });
  O.big('$3.95', 520, THREE - .1, t, { size: 200, col: '#b8f08a', dur: L(7) - THREE });
  O.stamp('MILLIONAIRE', 1500, MILLIONAIRE - .4, t, { size: 120, dur: L(9) - MILLIONAIRE + .3 }); O.tag('THE CRAZE ENDED…', 330, t, CRAZE - .2, MILLIONAIRE - .3, 70, '#ffffff');
  O.tag('SILLY JOKE…', 300, t, SILLY - .1, DUR, 90, '#ffd36a'); O.tag('OR SMARTEST IDEA EVER?', 420, t, SMART - .4, DUR, 76, '#7ad0ff');
  O.tag('COMMENT ↓', 540, t, EVER, DUR, 62, '#ffffff'); O.tag('SEND THIS TO YOUR LAZIEST FRIEND', 1560, t, EVER, DUR, 50, '#ffffff');
}
film({ S, F, ov, SHOTS, TRANS, MOOD, stage, overlay, actors: ALL, crowds: [],
  events: ev => {
    ev(0, 'ding'); ev(Y75, 'tick', { d: .6 }); ev(RICH, 'sting'); ev(L(2), 'crowd', { d: 3 }); ev(JOKED, 'boing'); ev(NOTHING, 'pop'); ev(BOX, 'paper', { d: .5 }); ev(HOLES, 'pop');
    ev(MANUAL, 'paper', { d: .4 }); ev(SIT, 'ding'); ev(STAY, 'ding'); ev(THREE, 'ding'); ev(L(7), 'tick', { d: 2 }); ev(MILLION, 'sting'); ev(ENDED, 'whoosh'); ev(MILLIONAIRE, 'stamp'); ev(SILLY, 'pop'); ev(SMART, 'pop');
  } });
