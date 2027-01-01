// main.js — "A glue that failed became the Post-it Note": Spencer Silver (3M, 1968), Art Fry's choir bookmarks (1974), on sale across the US in 1980.
import { makeStage } from './engine/world.js';
import { person, drawPerson, Actor, DRESS, EXPR, walk } from './engine/stick.js';
import { timing, overlays, film, clamp } from './engine/story.js';
import { buildSet, BENCH, WALL, TEST, BOOK, SHELF, CAL } from './set.js';

const F = await timing(), { L, W, DUR } = F;
const S = makeStage(1080, 1920, {}); S.ticks = [];
S.dof.uniforms.aperture.value = .005; S.dof.uniforms.maxblur.value = .01;
const SET = buildSet(S); const ov = document.getElementById('ov').getContext('2d'), O = overlays(ov);
const P = c => new Actor(person(S), drawPerson, c);
const silver = P({ ...DRESS.scientist, hair: '#6a4a2a', glasses: 1, persona: 'dopey' });
const fry = P({ tunic: '#e8e2d0', tie: '#2a4a8a', vest: '#5a6a8a', hair: 'short', hairCol: '#3a2a1a', glasses: 1, persona: 'cheery' });
const boss = P({ tunic: '#2c2c3a', pattern: 'suit', tie: '#8a1f2a', hair: '#8a8478', moustache: '#8a8478', persona: 'grumpy' });
const ALL = [silver, fry, boss];
const [bx, , bz] = BENCH, [wx, wy, wz] = WALL, [tx, ty, tz] = TEST, [kx, ky, kz] = BOOK;

const Y68 = W(1, 1), STUCK = W(1, 9), POSTIT = W(1, 13), SPENCER = W(2, 0), M3 = W(2, 4), STRONG = W(2, 12), PEELED = W(3, 3), MARK = W(3, 9), NOBODY = W(4, 2),
  Y74 = W(5, 2), ART = W(5, 5), PROBLEM = W(5, 9), FALLING = W(6, 4), CHOIR = W(6, 8), WEAK = W(7, 4), STAYED = W(7, 10), PEEL7 = W(7, 12), CLEAN = W(7, 14),
  Y80 = W(8, 1), SALE = W(8, 6), AMERICA = W(8, 8), FAILED = W(9, 1), USEFUL = W(9, 6), MADE = W(9, 9);

const SHOTS = [
  [0, [wx + .45, 1.6, wz + 5.4], [wx + .4, 1.6, wz + 4.7], [wx + .3, 1.45, wz], [wx + .3, 1.48, wz], 42],          // 0 the wall of notes
  [L(2), [bx + .4, 1.7, bz + 3.6], [bx + .3, 1.66, bz + 3.0], [bx, 1.35, bz - .5], [bx, 1.38, bz - .5], 46],        // 1 Silver at the bench
  [PEELED - .3, [tx, ty, tz + 1.9], [tx, ty, tz + 1.6], [tx, ty, tz], [tx, ty, tz], 42],                            // 2 the peel test
  [L(4), [bx - .4, 1.8, bz + 3.8], [bx - .3, 1.8, bz + 3.3], [bx - .3, 1.75, bz - .8], [bx - .3, 1.8, bz - .8], 46],  // 3 years go by
  [L(5), [bx + 1.2, 1.7, bz + 3.6], [bx + 1.0, 1.66, bz + 3.1], [bx + .6, 1.4, bz], [bx + .5, 1.42, bz], 46],       // 4 Art Fry
  [L(6), [kx - 1.35, 1.85, kz + 2.45], [kx - 1.2, 1.85, kz + 2.2], [kx, 1.9, kz], [kx, 1.92, kz], 44],          // 5 the choir book
  [L(7), [kx - .85, 1.9, kz + 1.6], [kx - .8, 1.9, kz + 1.45], [kx, 1.9, kz], [kx, 1.92, kz], 42],                 // 6 the note stays
  [L(8), [wx + .1, 1.6, wz + 5.6], [wx + .1, 1.6, wz + 5.0], [wx, 1.45, wz], [wx, 1.48, wz], 44],          // 7 1980: on sale
  [L(9), [wx, 1.6, wz + 5.4], [wx, 1.6, wz + 4.6], [wx, 1.4, wz], [wx, 1.43, wz], 44],        // 8 failed glue or useful mistake?
];
const TRANS = [null, 'whip', 'whip', 'dark', 'whip', 'whip', 'whip', 'dark', 'whip'];
const MOOD = ['interior', 'interior', 'interior', 'memory', 'interior', 'golden', 'golden', 'sunny', 'interior'];

const talk = t => ({ mouth: Math.sin(t * 13) > 0 ? 'o' : 'smile' });
const reach = { arms: [{ x: -40, y: 150 }, { x: 120, y: -150 }] };
function stage(t, k) {
  ALL.forEach(a => a.hide());
  SET.shelf(k === 7); SET.cal(k === 3 || k === 4);
  SET.wall(k === 0 ? .35 + .65 * clamp(t / (L(2) - .3)) : k >= 8 ? 1 : .2);
  SET.test(k === 2 ? clamp((t - PEELED + .2) / (MARK - PEELED + .3)) : 0);
  SET.book(k === 5 ? clamp((t - L(6)) / (CHOIR - L(6) + .4)) * .49 : k === 6 ? .5 + .5 * clamp((t - STAYED + .3) / .8) : 0);
  if (k === 3) SET.year(1968, 1967, 1);
  if (k === 4) { const u = clamp((t - Y74 + .3) / .5); SET.year(u < 1 ? 1968 : 1974, 1968, u); }
  if (k === 0) fry.at(wx + .75, 0, wz + .6).set({ arms: [{ x: -40, y: 150 }, { x: -110, y: -150 }], face: EXPR.happy, look: -.6, flip: true });
  if (k === 8 || k === 7) { fry.at(wx - .55, 0, wz + .8).set({ ...reach, arms: [{ x: -40, y: 150 }, { x: -110, y: -150 }], props: [null, null], face: k === 8 && t > USEFUL ? EXPR.proud : EXPR.happy, look: .4 }); }
  if (k === 7 || k === 8) silver.at(wx + .6, 0, wz + .85).set({ arms: [{ x: -110, y: -140 }, { x: 40, y: 150 }], face: k === 8 && t > FAILED + .2 ? { ...EXPR.happy, ...talk(t) } : EXPR.laugh, look: -.5, flip: true });
  if (k === 1) silver.at(bx - .3, 0, bz - .7).set({ arms: [{ x: -40, y: 150 }, { x: 60, y: 30, bend: 30 }], face: t > STRONG ? EXPR.determined : { ...EXPR.happy, ...talk(t) }, look: .2 });
  if (k === 3) { silver.at(bx - .7, 0, bz - .7).set({ arms: [{ x: -110, y: -60, bend: 40 }, { x: 110, y: -60, bend: -40 }], face: EXPR.deadpan, look: .3 });
    boss.at(bx + .6, 0, bz - .7).set({ arms: [{ x: -100, y: -60, bend: 40 }, { x: 100, y: -60, bend: -40 }], face: EXPR.suspicious, look: -.4, flip: true }); }
  if (k === 4) { const u = clamp((t - L(5)) / 1.2); silver.at(bx - .5, 0, bz - .7).set({ arms: [{ x: -40, y: 150 }, { x: 40, y: 150 }], face: EXPR.happy, look: .4 });
    fry.at(bx + 2.6 - u * 1.6, 0, bz - .4).set(u < 1 ? walk(t * 8, 1, { face: EXPR.happy, flip: true }) : { arms: [{ x: -40, y: 150 }, { x: 40, y: 150 }], props: [null, 'book'], face: t > PROBLEM - .2 ? EXPR.nervous : EXPR.happy, look: -.4, flip: true }); }
}
function overlay(t, k) {
  O.hook('A GLUE THAT FAILED', 'BECAME THIS', t, L(2) - .2);
  O.label('1968', 520, t, Y68, POSTIT - .2, 110); O.tag('POST-IT NOTE', 520, t, POSTIT - .1, L(2) - .2, 100, '#ffe45a');
  O.label('SPENCER SILVER', 330, t, SPENCER - .1, L(3) - .2, 74); O.tag('3M', 440, t, M3 - .1, STRONG - .1, 80, '#ffd36a'); O.tag('GOAL: SUPER STRONG GLUE', 440, t, STRONG - .2, L(3) - .2, 62, '#ffffff');
  O.stamp('IT PEELED OFF', 1500, PEELED, t, { size: 110, dur: L(4) - PEELED - .2 });
  O.tag('NOBODY KNEW WHAT TO DO', 1480, t, NOBODY, L(5) - .2, 62, '#ffffff');
  O.label('ART FRY', 330, t, ART - .1, L(6) - .2, 84); O.tag('1974', 440, t, Y74, L(6) - .2, 80, '#ffd36a');
  O.tag('BOOKMARKS FALL OUT', 330, t, FALLING - .2, L(7) - .2, 72, '#ff8a6a');
  O.tag('WEAK GLUE + PAPER', 1700, t, WEAK - .1, L(8) - .2, 70, '#ffe45a'); O.big('IT STAYED', 520, STAYED, t, { size: 130, col: '#b8f08a', dur: CLEAN - STAYED + .4 });
  O.label('1980', 330, t, Y80 - .1, L(9) - .2, 110); O.tag('ON SALE ACROSS THE US', 460, t, SALE - .2, L(9) - .2, 66, '#ffe45a');
  O.tag('FAILED GLUE…', 300, t, FAILED - .1, DUR, 90, '#ffd36a'); O.tag('OR USEFUL MISTAKE?', 420, t, USEFUL - .3, DUR, 80, '#7ad0ff');
  O.tag('COMMENT ↓', 540, t, MADE, DUR, 62, '#ffffff'); O.tag('SEND THIS TO SOMEONE WITH A MESSY DESK', 1560, t, MADE, DUR, 46, '#ffffff');
}
film({ S, F, ov, SHOTS, TRANS, MOOD, stage, overlay, actors: ALL, crowds: [],
  events: ev => {
    for (let i = 0; i < 8; i++) ev(.3 + i * .55, 'paper', { d: .2 }); ev(Y68, 'tick', { d: .6 }); ev(POSTIT, 'sting'); ev(M3, 'ding'); ev(STRONG, 'whoosh'); ev(PEELED, 'paper', { d: .5 }); ev(MARK, 'boing');
    ev(NOBODY, 'tick', { d: 1.6 }); ev(Y74, 'tick', { d: .5 }); ev(ART, 'pop'); ev(FALLING, 'paper', { d: .8 }); ev(WEAK, 'pop'); ev(STAYED, 'ding'); ev(CLEAN, 'sting'); ev(Y80, 'sting'); ev(SALE, 'crowd', { d: 2 });
    ev(FAILED, 'pop'); ev(USEFUL, 'pop');
  } });
