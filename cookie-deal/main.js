// main.js — "She traded the chocolate chip cookie for chocolate": Ruth Wakefield, Toll House Inn (~1938); Nestlé's recipe-for-chocolate deal.
import { makeStage } from './engine/world.js';
import { person, drawPerson, Actor, EXPR, DRESS } from './engine/stick.js';
import { timing, overlays, film, clamp } from './engine/story.js';
import { buildSet, BENCH, BOARD } from './set.js';

const F = await timing(), { L, W, DUR } = F;
const S = makeStage(1080, 1920, {}); S.ticks = [];
S.dof.uniforms.aperture.value = .005; S.dof.uniforms.maxblur.value = .01;
const SET = buildSet(S); const ov = document.getElementById('ov').getContext('2d'), O = overlays(ov);
const P = c => new Actor(person(S), drawPerson, c);
const ruth = P({ ...DRESS.chef, tunic: '#e8a0b0', hair: 'bun', hairCol: '#5a3a24', persona: 'cheery' });
const exec = P({ ...DRESS.banker, persona: 'smug' });
const ALL = [ruth, exec];
const [nx, , nz] = BENCH, [bx, by, bz] = BOARD;

const Y38 = W(1, 1), COOKIE = W(1, 8), TRADED = W(1, 10), CHOC1 = W(1, 14), RUTH = W(2, 0), TOLL = W(2, 4), WHIT = W(2, 8), CHOP = W(3, 1), NESTLE3 = W(3, 6), MIXED = W(3, 9),
  LOVED = W(4, 1), SPREAD = W(4, 5), SALES = W(4, 9), JUMPED = W(4, 10), NESTLE5 = W(5, 1), DEAL = W(5, 5), BACK = W(6, 6), FREE = W(7, 5), LIFE = W(7, 12), CHIPS = W(8, 5), COOKIES = W(8, 9),
  GREAT = W(9, 0), WORST = W(9, 4), HIST = W(9, 8);

const two = (t0, z, dz) => [t0, [nx, 1.75, nz + z], [nx, 1.73, nz + z - dz], [nx, 1.3, nz - .3], [nx, 1.33, nz - .3], 44];
const brd = t0 => [t0, [bx, by, bz + 3.1], [bx, by, bz + 2.85], [bx, by, bz], [bx, by, bz], 42];
const SHOTS = [two(0, 5.4, .6), brd(L(2)), [L(3), [nx - .2, 1.7, nz + 3.4], [nx - .2, 1.68, nz + 3.0], [nx - .2, 1.3, nz - .4], [nx - .2, 1.32, nz - .4], 44], brd(L(4)),
  two(L(5), 5.6, .5), brd(L(6)), brd(L(8)), two(L(9), 5.4, .6)];
const TRANS = [null, 'whip', 'whip', 'whip', 'dark', 'whip', 'whip', 'whip'];
const MOOD = ['golden', 'interior', 'interior', 'interior', 'interior', 'interior', 'interior', 'golden'];

const talk = t => ({ mouth: Math.sin(t * 13) > 0 ? 'o' : 'smile' });
function stage(t, k) {
  ALL.forEach(a => a.hide()); SET.cookies(k === 2 ? 0 : 6); SET.choc(true);
  if (k === 1) SET.board('inn'); else if (k === 2) SET.board('chop'); else if (k === 3) SET.board('sales', clamp((t - SPREAD) / (JUMPED - SPREAD + .3)));
  else if (k === 5) SET.board('deal', t > FREE - .3 ? 1 : 0); else if (k === 6) SET.board('chips'); else SET.board('inn');
  const pairUp = (fr, fe, ar, ae, pr = [], pe = []) => { ruth.at(nx - .4, 0, nz - .75).set({ arms: ar, props: pr, face: fr, look: .3 }); exec.at(nx + .45, 0, nz - .75).set({ arms: ae, props: pe, face: fe, look: -.3, flip: true }); };
  if (k === 0) pairUp(t > CHOC1 - .3 ? EXPR.laugh : EXPR.happy, EXPR.smug, [{ x: -110, y: -120 }, { x: 110, y: -120 }], [{ x: -120, y: -40 }, { x: 40, y: 150 }], ['book', 'book'], ['scroll']);
  if (k === 2) ruth.at(nx - .2, 0, nz - .75).set({ arms: [{ x: 60, y: 60, bend: 30 + Math.sin(t * 18) * 25 }, { x: 110, y: 40, bend: 10 }], face: t > MIXED ? EXPR.proud : EXPR.happy, look: .1 });
  if (k === 4) pairUp({ ...EXPR.happy, ...(t > DEAL ? {} : talk(t)) }, { ...EXPR.smug, ...talk(t) }, [{ x: -40, y: 150 }, { x: 90, y: 20 }], [{ x: -90, y: 20 }, { x: 40, y: 150 }]);
  if (k === 7) pairUp(t > WORST - .3 ? EXPR.suspicious : EXPR.happy, EXPR.laugh, [{ x: -40, y: 150 }, { x: 120, y: -40 }], [{ x: -120, y: -100 }, { x: 40, y: 150 }]);
}
function overlay(t, k) {
  O.hook('SHE TRADED THE COOKIE', 'FOR CHOCOLATE', t, L(2) - .2);
  O.label('~1938', 560, t, Y38, L(2) - .2, 100);
  O.label('RUTH WAKEFIELD', 1500, t, RUTH - .1, L(3) - .2, 76);
  O.tag('NESTLÉ CHOCOLATE', 330, t, NESTLE3 - .2, L(4) - .2, 74, '#ffd36a');
  O.big('SALES JUMPED', 1500, JUMPED - .1, t, { size: 110, col: '#b8f08a', dur: L(5) - JUMPED });
  O.stamp('DEAL', 1500, DEAL - .1, t, { size: 150, dur: L(6) - DEAL });
  O.tag('(REPORTEDLY)', 1500, t, FREE - .3, L(8) - .2, 54, '#ffffff');
  O.tag('GREAT DEAL…', 300, t, GREAT - .1, DUR, 90, '#ffd36a'); O.tag('OR WORST IN BAKING HISTORY?', 420, t, WORST - .4, DUR, 66, '#7ad0ff');
  O.tag('COMMENT ↓', 540, t, HIST, DUR, 62, '#ffffff'); O.tag('SEND THIS TO THE BAKER YOU KNOW', 1560, t, HIST, DUR, 50, '#ffffff');
}
film({ S, F, ov, SHOTS, TRANS, MOOD, stage, overlay, actors: ALL, crowds: [],
  events: ev => {
    ev(0, 'ding'); ev(Y38, 'tick', { d: .6 }); ev(CHOC1, 'sting'); ev(TOLL, 'creak'); ev(CHOP, 'tick', { d: 1.2 }); ev(MIXED, 'rustle', { d: .6 }); ev(LOVED, 'crowd', { d: 1.2 });
    ev(JUMPED, 'ding'); ev(DEAL, 'stamp'); ev(BACK, 'paper', { d: .4 }); ev(FREE, 'sting'); ev(CHIPS, 'pop'); ev(COOKIES, 'ding'); ev(GREAT, 'pop'); ev(WORST, 'pop');
  } });
