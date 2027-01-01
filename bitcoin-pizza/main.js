// main.js — "He paid 10,000 bitcoin for 2 pizzas": Laszlo Hanyecz, Florida, May 2010; Bitcoin Pizza Day.
import { makeStage } from './engine/world.js';
import { person, drawPerson, Actor, EXPR } from './engine/stick.js';
import { timing, overlays, film, clamp } from './engine/story.js';
import { buildSet, DESK, BOARD, SCREEN } from './set.js';

const F = await timing(), { L, W, DUR } = F;
const S = makeStage(1080, 1920, {}); S.ticks = [];
S.dof.uniforms.aperture.value = .005; S.dof.uniforms.maxblur.value = .01;
const SET = buildSet(S); const ov = document.getElementById('ov').getContext('2d'), O = overlays(ov);
const P = c => new Actor(person(S), drawPerson, c);
const lz = P({ tunic: '#4a6a3a', collar: 1, hair: 'short', hairCol: '#5a3a24', glasses: 1, persona: 'cheery' });
const dlv = P({ tunic: '#c8302a', hat: 'cap', hatCol: '#c8302a', hair: 'short', hairCol: '#2a1a12', persona: 'dopey' });
const ALL = [lz, dlv];
const [dx, , dz] = DESK, [bx, by, bz] = BOARD, [sx, sy, sz] = SCREEN;

const Y10 = W(1, 1), PAID = W(1, 4), TEN = W(1, 5), PIZZAS1 = W(1, 10), LASZLO = W(2, 0), PROG = W(2, 4), FLORIDA = W(2, 6), NEW = W(3, 3), NOBODY = W(3, 5), POSTED = W(4, 2), PIZZAS4 = W(4, 10),
  FOUR = W(5, 0), TOOK = W(5, 4), WORTH5 = W(5, 11), FORTY = W(5, 13), FIRST = W(6, 3), REAL6 = W(6, 8), YEARS = W(7, 0), HUNDREDS = W(7, 6), MILLIONS = W(7, 8), MAY = W(8, 1), DAY = W(8, 8),
  WORST = W(9, 0), PIZZA9 = W(9, 5), REAL9 = W(9, 9);

const room = (t0, z, dz2 = .6) => [t0, [dx, 1.6, dz + z], [dx, 1.58, dz + z - dz2], [dx, 1.25, dz - .3], [dx, 1.28, dz - .3], 44];
const brd = t0 => [t0, [bx, by, bz + 3.1], [bx, by, bz + 2.85], [bx, by, bz], [bx, by, bz], 42];
const SHOTS = [room(0, 5.4), room(L(2), 5.0, .5), brd(L(3)), [L(4), [sx, sy + .02, sz + 1.35], [sx, sy + .02, sz + 1.2], [sx, sy, sz], [sx, sy, sz], 40], brd(L(5)), room(L(6), 5.6, .5), brd(L(7)), brd(L(8)), room(L(9), 5.4)];
const TRANS = [null, 'whip', 'whip', 'whip', 'whip', 'dark', 'whip', 'whip', 'whip'];
const MOOD = ['golden', 'interior', 'interior', 'interior', 'interior', 'interior', 'golden', 'interior', 'golden'];

const talk = t => ({ mouth: Math.sin(t * 13) > 0 ? 'o' : 'smile' });
function stage(t, k) {
  ALL.forEach(a => a.hide()); SET.boxes(k === 0 || k >= 5); SET.screen(k === 3 ? 0 : 1);
  if (k === 2) SET.board('new'); else if (k === 4) SET.board('trade', t > WORTH5 - .2 ? 1 : 0); else if (k === 6) SET.board('later'); else if (k === 7) SET.board('day'); else SET.board('new');
  const behind = (x, o) => lz.at(x, 0, dz - .75).set(o);
  if (k === 0) behind(dx + .1, { arms: [{ x: -110, y: -120 }, { x: 110, y: -120 }], face: t > PIZZAS1 - .3 ? EXPR.laugh : EXPR.happy, look: 0 });
  if (k === 1) behind(dx - .4, { arms: [{ x: 60, y: 70, bend: 30 + Math.sin(t * 22) * 15 }, { x: 110, y: 50, bend: 20 - Math.sin(t * 20) * 15 }], face: EXPR.happy, look: -.3 });
  if (k === 5) { behind(dx - .3, { arms: [{ x: -40, y: 150 }, { x: 90, y: 20 }], face: t > REAL6 - .4 ? EXPR.laugh : EXPR.surprised, look: .5 });
    dlv.at(dx + .9, 0, dz - .6).set({ arms: [{ x: -90, y: 20 }, { x: 40, y: 150 }], face: EXPR.happy, look: -.5, flip: true }); }
  if (k === 8) behind(dx + .1, { arms: [{ x: -40, y: 150 }, { x: 70, y: -60, bend: 60 }], face: t > PIZZA9 - .3 ? EXPR.smug : EXPR.happy, look: .2 });
}
function overlay(t, k) {
  O.hook('HE PAID 10,000 BITCOIN', 'FOR 2 PIZZAS', t, L(2) - .2);
  O.label('2010', 560, t, Y10, L(2) - .2, 110);
  O.label('LASZLO HANYECZ', 330, t, LASZLO - .1, L(3) - .2, 74); O.tag('PROGRAMMER · FLORIDA', 440, t, PROG - .2, L(3) - .2, 62, '#ffd36a');
  O.tag('HIS POST', 330, t, POSTED - .2, L(5) - .2, 80, '#ffffff');
  O.big('4 DAYS LATER', 520, FOUR - .1, t, { size: 110, col: '#ffd36a', dur: TOOK - FOUR + .6 });
  O.big('FIRST REAL PURCHASE', 1500, FIRST - .1, t, { size: 66, col: '#b8f08a', dur: L(7) - FIRST });
  O.tag('WORST PURCHASE EVER…', 300, t, WORST - .1, DUR, 76, '#ffd36a'); O.tag('OR THE PIZZA THAT MADE IT REAL?', 420, t, PIZZA9 - .4, DUR, 62, '#7ad0ff');
  O.tag('COMMENT ↓', 540, t, REAL9, DUR, 62, '#ffffff'); O.tag('SEND THIS TO YOUR CRYPTO FRIEND', 1560, t, REAL9, DUR, 50, '#ffffff');
}
film({ S, F, ov, SHOTS, TRANS, MOOD, stage, overlay, actors: ALL, crowds: [],
  events: ev => {
    ev(0, 'ding'); ev(Y10, 'tick', { d: .6 }); ev(PIZZAS1, 'sting'); ev(L(2), 'tick', { d: 2 }); ev(NOBODY, 'boing'); ev(POSTED, 'beep'); ev(PIZZAS4, 'pop'); ev(FOUR, 'tick', { d: .8 }); ev(TOOK, 'ding');
    ev(WORTH5, 'pop'); ev(FIRST, 'ding'); ev(REAL6, 'sting'); ev(YEARS, 'whoosh'); ev(HUNDREDS, 'boom', { d: .4 }); ev(MILLIONS, 'sting'); ev(MAY, 'ding'); ev(DAY, 'crowd', { d: 1.2 }); ev(WORST, 'pop'); ev(PIZZA9, 'pop');
  } });
