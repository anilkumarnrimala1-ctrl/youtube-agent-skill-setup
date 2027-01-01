// main.js — "The Frisbee is named after a pie company": Frisbie Pie Co. tins, Fred Morrison's 1948 plastic disc, Wham-O 1957.
import { makeStage } from './engine/world.js';
import { person, drawPerson, Actor, EXPR } from './engine/stick.js';
import { timing, overlays, film, clamp } from './engine/story.js';
import { buildSet, BOARD } from './set.js';

const F = await timing(), { L, W, DUR } = F;
const S = makeStage(1080, 1920, {}); S.ticks = [];
S.dof.uniforms.aperture.value = .005; S.dof.uniforms.maxblur.value = .01;
const SET = buildSet(S); const ov = document.getElementById('ov').getContext('2d'), O = overlays(ov);
const P = c => new Actor(person(S), drawPerson, c);
const s1 = P({ tunic: '#2a4a8a', stripes: '#e8e0d0', hair: 'short', hairCol: '#c8902a', persona: 'cheery' });
const s2 = P({ tunic: '#8a2a2a', collar: 1, hair: 'wavy', hairCol: '#2a1a12', glasses: 1, persona: 'dopey' });
const fred = P({ tunic: '#6a6a5a', tie: '#3a5a8a', hat: 'fedora', hatCol: '#4a3a2a', persona: 'smug' });
const ALL = [s1, s2, fred];
const [bx, by, bz] = BOARD;

const FRIS = W(1, 1), PIE = W(1, 6), COMPANY = W(1, 7), CONN = W(2, 1), TINS2 = W(2, 10), ATE = W(3, 2), THREW = W(3, 6), YELLED = W(4, 4), FRISBIE = W(4, 5), WARN = W(4, 7),
  Y48 = W(5, 1), FRED = W(5, 2), PLASTIC = W(5, 10), Y57 = W(6, 1), WHAMO = W(6, 10), RENAMED = W(7, 7), FRISBEE = W(7, 10), TWO = W(7, 12), MORRISON = W(8, 0), MILLIONS = W(8, 3),
  PIEw = W(9, 0), GREAT = W(9, 4), EVER = W(9, 6);

const lawn = (t0, z, fov = 46) => [t0, [0, 1.5, z - 1], [0, 1.45, z - 1.5], [0, 1.2, 0], [0, 1.22, 0], fov];
const brd = t0 => [t0, [bx + 1.5, by, bz + 2.6], [bx + 1.4, by, bz + 2.4], [bx, by, bz], [bx, by, bz], 42];
const SHOTS = [lawn(0, 6.4), brd(L(2)), lawn(L(3), 6.2), lawn(L(4), 6.4), brd(L(5)), brd(L(6)), [L(8), [0, 1.5, 5.4], [0, 1.45, 4.8], [0, 1.25, 0], [0, 1.27, 0], 44], lawn(L(9), 6.4)];
const TRANS = [null, 'whip', 'whip', 'whip', 'dark', 'whip', 'whip', 'dark'];
const MOOD = ['sunny', 'sunny', 'sunny', 'sunny', 'sunny', 'sunny', 'golden', 'sunny'];

const throwArc = (u, plastic, dir = 1) => { if (u <= 0 || u >= 1) { SET.fly(0, -1, 0); return; } const x = -.6 + 1.2 * u; SET.fly(dir * x, 1.3 + Math.sin(u * Math.PI) * .45, .1, u * 30, plastic); };
const pose = { throw: [{ x: -40, y: 150 }, { x: 150, y: -20 }], catch: [{ x: -140, y: -60 }, { x: -110, y: -100 }], duck: [{ x: -110, y: -150, bend: 50 }, { x: 110, y: -150, bend: -50 }], cheer: [{ x: -110, y: -120 }, { x: 110, y: -120 }] };
function stage(t, k) {
  ALL.forEach(a => a.hide()); SET.fly(0, -1, 0);
  if (k === 1) SET.board('pie'); else if (k === 4) SET.board('plastic'); else if (k === 5) SET.board('wham', t > RENAMED - .2 ? 1 : 0); else SET.board('pie');
  const lr = (f1, f2, a1, a2) => { s1.at(-.85, 0, 0).set({ arms: a1, face: f1, look: .5 }); s2.at(.85, 0, 0).set({ arms: a2, face: f2, look: -.5, flip: true }); };
  if (k === 0) { const u = ((t + .3) % 1.6) / 1.2; lr(EXPR.happy, t > COMPANY - .2 ? EXPR.surprised : EXPR.happy, pose.throw, pose.catch); throwArc(u, false); }
  if (k === 2) { lr(t < THREW ? EXPR.happy : EXPR.laugh, EXPR.happy, t < THREW - .2 ? [{ x: -40, y: 150 }, { x: 80, y: 50, bend: 60 }] : pose.throw, pose.catch); throwArc((t - THREW) / 1.0, false); }
  if (k === 3) { lr({ ...EXPR.shocked, mouth: 'o' }, t > FRISBIE + .4 ? EXPR.horrified : EXPR.happy, pose.throw, t > FRISBIE + .4 ? pose.duck : pose.catch); throwArc((t - YELLED + .3) / 1.4, false); }
  if (k === 6) { fred.at(0, 0, 0).set({ arms: pose.cheer, props: ['cash', 'cash'], face: t > MILLIONS - .3 ? EXPR.laugh : EXPR.smug, look: 0 }); }
  if (k === 7) { lr(EXPR.happy, t > GREAT - .3 ? EXPR.laugh : EXPR.happy, pose.throw, pose.catch); throwArc(((t - L(9)) % 1.5) / 1.2, true); }
}
function overlay(t, k) {
  O.hook('THE FRISBEE IS NAMED', 'AFTER A PIE COMPANY', t, L(2) - .2);
  O.tag('THEY ATE THE PIE…', 330, t, ATE - .2, THREW - .1, 74, '#ffffff'); O.tag('…THEN THREW THE TIN', 330, t, THREW - .1, L(4) - .2, 74, '#ffd36a');
  O.big('"FRISBIE!"', 520, FRISBIE - .1, t, { size: 150, col: '#ffd36a', dur: L(5) - FRISBIE }); O.tag('(AS THE STORY GOES)', 1500, t, YELLED - .5, L(5) - .2, 54, '#ffffff');
  O.tag('FRISBEE', 1500, t, FRISBEE - .1, L(8) - .2, 120, '#ff8a6a');
  O.label('FRED MORRISON', 330, t, MORRISON - .1, L(9) - .2, 76); O.big('$ MILLIONS', 520, MILLIONS - .1, t, { size: 130, col: '#b8f08a', dur: L(9) - MILLIONS }); O.tag('(REPORTEDLY)', 1500, t, MILLIONS - .2, L(9) - .2, 54, '#ffffff');
  O.tag('PIE TRASH…', 300, t, PIEw - .1, DUR, 90, '#ffd36a'); O.tag('OR THE GREATEST TOY EVER?', 420, t, GREAT - .4, DUR, 70, '#7ad0ff');
  O.tag('COMMENT ↓', 540, t, EVER, DUR, 62, '#ffffff'); O.tag('SEND THIS TO YOUR FRISBEE BUDDY', 1560, t, EVER, DUR, 50, '#ffffff');
}
film({ S, F, ov, SHOTS, TRANS, MOOD, stage, overlay, actors: ALL, crowds: [],
  events: ev => {
    ev(.1, 'whoosh'); ev(1.7, 'whoosh'); ev(COMPANY, 'sting'); ev(CONN, 'ding'); ev(THREW, 'whoosh'); ev(FRISBIE, 'horn'); ev(WARN, 'boing');
    ev(Y48, 'tick', { d: .6 }); ev(PLASTIC, 'pop'); ev(Y57, 'tick', { d: .5 }); ev(WHAMO, 'sting'); ev(RENAMED, 'stamp'); ev(TWO, 'ding'); ev(MILLIONS, 'ding'); ev(L(9), 'whoosh'); ev(GREAT, 'whoosh');
  } });
