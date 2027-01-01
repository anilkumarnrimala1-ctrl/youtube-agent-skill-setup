// main.js — "Bubble wrap was supposed to be wallpaper": Al Fielding and Marc Chavannes, 1957; greenhouses flop; IBM ships its computer in it.
import { makeStage } from './engine/world.js';
import { person, drawPerson, Actor, EXPR, DRESS } from './engine/stick.js';
import { timing, overlays, film, clamp } from './engine/story.js';
import { buildSet, BWALL, BOARD, BENCH } from './set.js';

const F = await timing(), { L, W, DUR } = F;
const S = makeStage(1080, 1920, {}); S.ticks = [];
S.dof.uniforms.aperture.value = .005; S.dof.uniforms.maxblur.value = .01;
const SET = buildSet(S); const ov = document.getElementById('ov').getContext('2d'), O = overlays(ov);
const P = c => new Actor(person(S), drawPerson, c);
const al = P({ ...DRESS.scientist, hair: 'short', hairCol: '#3a2a1a', glasses: 1, persona: 'cheery' });
const marc = P({ tunic: '#4a6a9a', tie: '#e8c040', hair: 'wavy', hairCol: '#1a1210', moustache: '#1a1210', persona: 'smug' });
const ALL = [al, marc];
const [wx, wy, wz] = BWALL, [bx, by, bz] = BOARD, [nx, , nz] = BENCH;

const Y57 = W(1, 1), ENG = W(1, 3), BUBBLE = W(1, 5), WALLP = W(1, 8), AL = W(2, 0), MARC = W(2, 3), SEALED = W(2, 5), CURT = W(2, 8), TRAP = W(3, 1), SELL = W(3, 8), WALL3 = W(3, 13),
  NOBODY = W(4, 0), TRIED = W(5, 2), GREEN = W(5, 6), FLOP = W(5, 8), IBM = W(6, 1), SHIP = W(6, 7), COMP = W(6, 10), PERFECT = W(7, 3), OFF = W(7, 7), TODAY = W(8, 0), APPR = W(8, 6), MONDAY = W(8, 10),
  FAILED = W(9, 0), SATIS = W(9, 5), EVER = W(9, 7);

const pair = (z, dz, fov) => [[wx + .2, 1.55, wz + z], [wx + .2, 1.53, wz + z - dz], [wx + .2, 1.35, wz], [wx + .2, 1.38, wz], fov];
const brd = t0 => [t0, [bx, by, bz + 2.7], [bx, by, bz + 2.45], [bx, by, bz], [bx, by, bz], 42];
const SHOTS = [
  [0, ...pair(5.4, .6, 44)],                                                                          // 0 two proud men, a wall of bubble wallpaper
  [L(2), [nx + .2, 1.6, nz + 4.6], [nx + .2, 1.58, nz + 4.0], [nx, 1.25, nz], [nx, 1.27, nz], 44],   // 1 sealing two shower curtains
  brd(L(3)),                                                                                          // 2 trapped air → wallpaper pitch
  [L(4), ...pair(5.6, .5, 44)],                                                                       // 3 nobody wanted it
  brd(L(5)),                                                                                          // 4 greenhouses
  brd(L(6)),                                                                                          // 5 IBM
  [L(7), [nx + .2, 1.6, nz + 4.8], [nx + .2, 1.58, nz + 4.2], [nx, 1.35, nz], [nx, 1.38, nz], 44],   // 6 the company took off
  brd(L(8)),                                                                                          // 7 Appreciation Day
  [L(9), ...pair(5.4, .6, 44)],                                                                       // 8 popping the wall
];
const TRANS = [null, 'dark', 'whip', 'whip', 'whip', 'whip', 'whip', 'dark', 'whip'];
const MOOD = ['interior', 'interior', 'interior', 'memory', 'interior', 'interior', 'golden', 'interior', 'interior'];

const talk = t => ({ mouth: Math.sin(t * 13) > 0 ? 'o' : 'smile' });
function stage(t, k) {
  ALL.forEach(a => a.hide()); SET.wall(1); SET.curtains(k === 1 ? clamp(1 - (t - SEALED) / 1.2) : 0);
  if (k === 2) SET.board(t < SELL - .2 ? 'curtains' : 'wallpaper', t < SELL - .2 ? clamp((t - L(3)) / (TRAP - L(3) + .4)) : 0);
  else if (k === 4) SET.board('green', t > FLOP - .2 ? 1 : 0);
  else if (k === 5) SET.board('ibm', clamp((t - IBM) / (COMP - IBM + .4)));
  else if (k === 7) SET.board('day', 1);
  else SET.board('wallpaper', 0);
  if (k === 8) SET.wall(1 - clamp((t - SATIS + .5) / 3) * .35);
  const atWall = (fa, fm, armsA, armsM) => { al.at(wx - .2, 0, wz + .75).set({ arms: armsA, face: fa, look: .3 }); marc.at(wx + .6, 0, wz + .8).set({ arms: armsM, face: fm, look: -.3, flip: true }); };
  const ta = [{ x: -110, y: -120 }, { x: 110, y: -120 }], sh = [{ x: -100, y: -30, bend: 40 }, { x: 100, y: -30, bend: -40 }], pt = [{ x: -40, y: 150 }, { x: 120, y: -40 }];
  if (k === 0) atWall(t > WALLP - .3 ? EXPR.laugh : EXPR.proud, EXPR.smug, ta, [{ x: -120, y: -40 }, { x: 40, y: 150 }]);
  if (k === 3) atWall(EXPR.sad, t > NOBODY + .5 ? EXPR.horrified : EXPR.sad, sh, sh);
  if (k === 8) atWall(t > SATIS - .3 ? EXPR.laugh : EXPR.happy, EXPR.laugh, [{ x: -40, y: 150 }, { x: 140, y: -20 }], [{ x: -140, y: -20 }, { x: 40, y: 150 }]);
  if (k === 1) { al.at(nx - .7, 0, nz - .7).set({ arms: [{ x: 60, y: 60, bend: 20 }, { x: 110, y: 40, bend: 10 }], face: { ...EXPR.happy, ...talk(t) }, look: .3 });
    marc.at(nx + .8, 0, nz - .7).set({ arms: [{ x: -110, y: 40, bend: 10 }, { x: -60, y: 60, bend: 20 }], face: EXPR.suspicious, look: -.3, flip: true }); }
  if (k === 6) { al.at(nx - .6, 0, nz - .7).set({ arms: ta, props: ['cash', 'cash'], face: EXPR.laugh, look: .3 }); marc.at(nx + .7, 0, nz - .7).set({ arms: ta, props: ['cash', 'cash'], face: EXPR.laugh, look: -.3, flip: true }); }
}
function overlay(t, k) {
  O.hook('BUBBLE WRAP WAS', 'SUPPOSED TO BE WALLPAPER', t, L(2) - .2);
  O.label('1957', 560, t, Y57, L(2) - .2, 110);
  O.label('AL FIELDING', 330, t, AL - .1, L(3) - .2, 74); O.label('MARC CHAVANNES', 440, t, MARC - .1, L(3) - .2, 70);
  O.big('NOBODY WANTED IT', 1500, NOBODY - .05, t, { size: 104, col: '#ff8a6a', dur: L(5) - NOBODY });
  O.stamp('FLOPPED', 1520, FLOP - .1, t, { size: 120, dur: L(6) - FLOP - .1 });
  O.big('PERFECT!', 1500, PERFECT - .3, t, { size: 140, col: '#b8f08a', dur: L(8) - PERFECT });
  O.tag('TODAY', 330, t, TODAY - .1, APPR - .2, 90, '#ffd36a');
  O.tag('FAILED WALLPAPER…', 300, t, FAILED - .1, DUR, 82, '#ffd36a'); O.tag('OR MOST SATISFYING INVENTION?', 420, t, SATIS - .4, DUR, 64, '#7ad0ff');
  O.tag('COMMENT ↓', 540, t, EVER, DUR, 62, '#ffffff'); O.tag('SEND THIS TO SOMEONE WHO POPS IT ALL', 1560, t, EVER, DUR, 46, '#ffffff');
}
film({ S, F, ov, SHOTS, TRANS, MOOD, stage, overlay, actors: ALL, crowds: [],
  events: ev => {
    ev(0, 'pop'); ev(.3, 'pop'); ev(.6, 'pop'); ev(Y57, 'tick', { d: .6 }); ev(WALLP, 'sting'); ev(SEALED, 'steam', { d: 1 }); ev(TRAP, 'pop'); ev(SELL, 'ding'); ev(NOBODY, 'boing');
    ev(FLOP, 'stamp'); ev(IBM, 'beep'); ev(COMP, 'ding'); ev(PERFECT, 'sting'); ev(OFF, 'crowd', { d: 1.5 }); ev(APPR, 'ding'); ev(MONDAY, 'pop');
    for (let i = 0; i < 10; i++) ev(SATIS - .4 + i * .3, 'pop');
  } });
