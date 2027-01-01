// main.js — "He traded a red paperclip for a house": Kyle MacDonald, 2006; 14 trades; a house in Kipling, Saskatchewan.
import { makeStage } from './engine/world.js';
import { person, drawPerson, Actor, EXPR } from './engine/stick.js';
import { timing, overlays, film } from './engine/story.js';
import { buildSet, HOUSE, BOARD } from './set.js';

const F = await timing(), { L, W, DUR } = F;
const S = makeStage(1080, 1920, {}); S.ticks = [];
S.dof.uniforms.aperture.value = .005; S.dof.uniforms.maxblur.value = .01;
const SET = buildSet(S); const ov = document.getElementById('ov').getContext('2d'), O = overlays(ov);
const P = c => new Actor(person(S), drawPerson, c);
const kyle = P({ tunic: '#c8302a', hood: 1, hair: 'messy', hairCol: '#6a4a2a', beard: '#6a4a2a', persona: 'cheery' });
const ALL = [kyle];
const [hx, , hz] = HOUSE, [bx, by, bz] = BOARD;

const Y06 = W(1, 1), TRADED1 = W(1, 4), CLIP1 = W(1, 7), HOUSE1 = W(1, 10), KYLE = W(2, 0), CANADA = W(2, 3), PEN = W(3, 5), KNOB = W(4, 4), STOVE = W(4, 10), GEN = W(5, 2), PARTY = W(5, 4),
  SNOW = W(5, 7), TRUCK = W(5, 9), RECORD = W(6, 1), RENT = W(6, 6), AFTER = W(6, 8), COOPER = W(6, 13), ROLE = W(7, 2), MOVIE = W(7, 5), TOWN = W(7, 9), HOUSE7 = W(7, 13),
  FOURTEEN = W(8, 0), YEAR = W(8, 4), KIPLING = W(8, 8), LUCKY = W(9, 0), BEST = W(9, 4), MADE = W(9, 7);

const front = (t0, z, dz = .6, fov = 46) => [t0, [hx, 1.7, hz + z], [hx, 1.65, hz + z - dz], [hx, 2.0, hz], [hx, 2.02, hz], fov];
const brd = (t0, d = 2.9) => [t0, [bx + 1.6, by, bz + d], [bx + 1.45, by, bz + d - .25], [bx, by, bz], [bx, by, bz], 42];
const SHOTS = [front(0, 13.5), [L(2), [hx, 1.5, hz + 7.5], [hx, 1.48, hz + 7.0], [hx, 1.25, hz + 3.2], [hx, 1.27, hz + 3.2], 44], brd(L(3)), brd(L(4)),
  brd(L(5), 3.3), brd(L(6)), brd(L(7)), front(L(8), 14, .8, 48), front(L(9), 13.5)];
const TRANS = [null, 'whip', 'whip', 'whip', 'whip', 'whip', 'whip', 'dark', 'whip'];
const MOOD = ['sunny', 'sunny', 'sunny', 'sunny', 'sunny', 'sunny', 'sunny', 'golden', 'golden'];

const n = t => [[PEN, 1], [KNOB, 2], [STOVE, 3], [GEN, 4], [PARTY, 5], [SNOW - .1, 6], [SNOW + .45, 7], [TRUCK, 8], [RECORD, 9], [RENT, 10], [AFTER, 11], [COOPER + .5, 12], [ROLE, 13], [HOUSE7 - .2, 14]].reduce((a, [tt, v]) => (t >= tt - .1 ? v : a), 0);
function stage(t, k) {
  ALL.forEach(a => a.hide()); SET.board(n(t));
  if (k === 0) kyle.at(hx + .1, 0, hz + 4.2).set({ arms: [{ x: -110, y: -130 }, { x: 110, y: -130 }], face: t > HOUSE1 - .3 ? EXPR.laugh : EXPR.happy, look: 0 });
  if (k === 1) kyle.at(hx, 0, hz + 3.2).set({ arms: [{ x: -40, y: 150 }, { x: 110, y: -90 }], props: [null, 'pockets'], face: EXPR.happy, look: .1 });
  if (false) kyle.at(bx + 1.75, 0, bz + .6).set({ arms: [{ x: -130, y: -40 }, { x: 40, y: 150 }], face: t > TRUCK - .3 ? EXPR.laugh : EXPR.happy, look: -.6, flip: true });
  if (k === 7) kyle.at(hx + .1, 0, hz + 4.2).set({ arms: [{ x: -110, y: -130 }, { x: 110, y: -130 }], face: EXPR.proud, look: 0 });
  if (k === 8) kyle.at(hx + .1, 0, hz + 4.2).set({ arms: [{ x: -40, y: 150 }, { x: 120, y: -40 }], face: t > BEST - .3 ? EXPR.laugh : EXPR.happy, look: .2 });
}
function overlay(t, k) {
  O.hook('ONE RED PAPERCLIP', '→ ONE HOUSE', t, L(2) - .2);
  O.label('2006', 560, t, Y06, L(2) - .2, 110);
  O.label('KYLE MACDONALD', 330, t, KYLE - .1, L(3) - .2, 76); O.tag('CANADA', 440, t, CANADA - .1, L(3) - .2, 70, '#ffd36a');
  O.tag('ALICE COOPER!', 1500, t, COOPER - .5, L(7) - .2, 80, '#ffd36a');
  O.big('A WHOLE TOWN SAID YES', 1500, TOWN - .2, t, { size: 76, col: '#b8f08a', dur: L(8) - TOWN });
  O.tag('14 TRADES', 330, t, FOURTEEN - .1, L(9) - .2, 96, '#ffd36a'); O.tag('~1 YEAR', 450, t, YEAR - .3, L(9) - .2, 80, '#ffffff'); O.tag('KIPLING, SASKATCHEWAN', 1500, t, KIPLING - .2, L(9) - .2, 62, '#ffffff');
  O.tag('LUCKY TRADER…', 300, t, LUCKY - .1, DUR, 90, '#ffd36a'); O.tag('OR THE BEST DEAL EVER?', 420, t, BEST - .4, DUR, 76, '#7ad0ff');
  O.tag('COMMENT ↓', 540, t, MADE, DUR, 62, '#ffffff'); O.tag('SEND THIS TO SOMEONE WHO NEEDS A HOUSE', 1560, t, MADE, DUR, 44, '#ffffff');
}
film({ S, F, ov, SHOTS, TRANS, MOOD, stage, overlay, actors: ALL, crowds: [],
  events: ev => {
    ev(0, 'ding'); ev(Y06, 'tick', { d: .6 }); ev(HOUSE1, 'sting');
    for (const tt of [PEN, KNOB, STOVE, GEN, PARTY, SNOW, TRUCK, RECORD, RENT, AFTER, ROLE]) ev(tt, 'pop');
    ev(COOPER, 'sting'); ev(TOWN, 'crowd', { d: 1.5 }); ev(HOUSE7, 'ding'); ev(FOURTEEN, 'stamp'); ev(LUCKY, 'pop'); ev(BEST, 'pop');
  } });
