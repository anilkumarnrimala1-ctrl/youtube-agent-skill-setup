// main.js — "The spring that walked": Richard James, Philadelphia 1943; Betty names it from the dictionary; the 1945 store demo.
import { makeStage } from './engine/world.js';
import { person, drawPerson, Actor, EXPR, walk, dance } from './engine/stick.js';
import { timing, overlays, film, clamp, lerp, ease } from './engine/story.js';
import { crowd } from './engine/extras.js';
import { buildSet, OFFICE, HOME, STORE } from './set.js';

const F = await timing(), { L, W, DUR } = F;
const S = makeStage(1080, 1920, {}); S.ticks = [];
S.dof.uniforms.aperture.value = .006; S.dof.uniforms.maxblur.value = .012;
const SET = buildSet(S); S.bloom.strength = .3; const ov = document.getElementById('ov').getContext('2d'), O = overlays(ov);
const P = c => new Actor(person(S), drawPerson, c);
const [ox, oz] = OFFICE, [hx, hz] = HOME, [sx, sz] = STORE;

// ——— cast ———
const rj = P({ tunic: '#e8e4d8', tie: '#2a4a8a', pockets: 1, pencil: 1, glasses: 1, hair: 'side', hairCol: '#3a2a1c', persona: 'nervous', suspenders: '#5a4a3a', boot: '#2a1f18', leg: 170 });
const bj = P({ tunic: '#c8502a', pattern: 'dots', skirt: '#c8502a', collar: '#f4f1ea', hair: 'curly', hairCol: '#6a3a1c', persona: 'cheery', boot: '#3a2a1c' });
const ALL = [rj, bj];
const PAL = { pal: { hat: [undefined, 'bowler', 'boater', 'cap', 'beret'] } };
const FEW = crowd(S, [[sx - 2.4, 0, sz - .4, 'idle'], [sx + 2.6, 0, sz + .2, 'idle'], [sx + 1.4, 0, sz + 1.4, 'idle']], { seed: 41, ...PAL });
const RUSH = crowd(S, [...Array(16)].map((_, i) => [sx - 2.2 + (i % 8) * .62, 0, sz - 1.5 + Math.floor(i / 8) * .9 + (i % 2) * .2, i % 3 ? 'cheer' : 'point']), { seed: 43, ...PAL });
let crowdMode = 0;

const KNOCK = W(1, 5), WALKED = W(1, 13), RICH = W(2, 0), SHIP = W(2, 7), FELL = W(3, 1), STEPPED = W(3, 7), OVER = W(3, 8), HOMEW = W(4, 3), BETTY = W(4, 6), DICT = W(4, 9), SLINKY = W(4, 15),
  Y45 = W(5, 1), DEMO = W(5, 6), HOPING = W(5, 12), FOUR = W(6, 0), NINETY = W(6, 4), THREE = W(7, 4), SOLD7 = W(7, 10), OR = W(8, 2), WAY = W(8, 10);

// walk a spring down a list of steps: one step every `per` seconds from t0, stacked before and after
function stepper(sl, STEPS, t, t0, per, loop = false) {
  let q = (t - t0) / per; if (q < 0) return sl.stack(STEPS[0]);
  if (loop) q = q % (STEPS.length - 1 + 1.2);
  const k = Math.floor(q), u = q - k;
  if (k >= STEPS.length - 1) return sl.stack(STEPS[STEPS.length - 1]);
  sl.walk(STEPS[k], STEPS[k + 1], u);
}

// camera that follows the walking office spring (its centroid), from an offset
const follow = (off, fov) => t => { const c = [0, 0, 0]; SET.s1.children.forEach(r => { c[0] += r.position.x; c[1] += r.position.y; c[2] += r.position.z; }); const n = SET.s1.children.length;
  const look = [c[0] / n, c[1] / n - .05, c[2] / n]; return [[look[0] + off[0], look[1] + off[1], look[2] + off[2]], look]; };
const SHOTS = [
  [0, [ox + .3, 1.45, .9], [ox + .55, 1.4, .4], [ox + .6, 1.2, -2.3], [ox + .8, 1.15, -2.3], 44],                     // 0 knocks a spring off the shelf
  [KNOCK + .35, [ox + 1.5, 1.3, -.3], [ox + 1.8, 1.15, -.7], [ox + 1.6, .8, -2.3], [ox + 2.2, .5, -2.3], 46, follow([-.25, .35, 1.25])],         // 1 insert: it walks down the steps
  [L(2), [ox - .9, 1.7, 1.3], [ox - 1.0, 1.7, .8], [ox - 1.1, 1.6, -3], [ox - 1.2, 1.65, -3], 46],                      // 2 Richard James at the drafting board
  [SHIP - .2, [ox - 1.4, 2.08, .05], [ox - 1.4, 2.08, -.3], [ox - 1.4, 2.1, -3.3], [ox - 1.4, 2.1, -3.3], 44],           // 3 insert: springs for ship instruments
  [L(3), [ox + 3.0, 1.2, -.5], [ox + 2.8, 1.05, -.85], [ox + 1.5, .8, -2.3], [ox + 2.0, .6, -2.3], 46, follow([.75, .3, 1.0])],                   // 4 one fell… and stepped
  [OVER - .1, [ox + .35, 1.6, .25], [ox + .32, 1.55, -.15], [ox + .2, 1.5, -1.7], [ox + .2, 1.5, -1.7], 42],            // 5 Richard's face
  [L(4), [hx + .3, 1.55, 2.4], [hx + .2, 1.5, 1.8], [hx, 1.15, -1.8], [hx, 1.15, -1.8], 46],                             // 6 home, Betty
  [DICT - .3, [hx - .4, 1.45, .7], [hx - .45, 1.42, .35], [hx - .6, 1.25, -1.3], [hx - .6, 1.25, -1.3], 42],              // 7 Betty and the dictionary
  [L(5), [sx, 2.0, 4.6], [sx, 1.9, 3.7], [sx - .3, 1.35, -2.4], [sx - .3, 1.35, -2.4], 48],                             // 8 1945, the store demo
  [HOPING - .2, [sx - .3, 1.65, .4], [sx - .35, 1.6, 0], [sx - .4, 1.5, -3.1], [sx - .4, 1.5, -3.1], 44],              // 9 hoping to sell a few
  [L(6), [sx + .3, 1.9, 4.2], [sx + .3, 2.0, 3.4], [sx + .4, 1.8, -3], [sx + .4, 1.9, -3], 50],                          // 10 the rush
  [NINETY - .3, [sx + .8, 2.5, -1.4], [sx + .8, 2.5, -1.7], [sx + .8, 2.5, -4.3], [sx + .8, 2.5, -4.3], 44],             // 11 insert: 400 SOLD
  [L(7), [sx - .1, 1.7, 2.4], [sx - .1, 1.65, 1.8], [sx - .1, 1.45, -3], [sx - .1, 1.45, -3], 46],                     // 12 300 million
  [L(8), [ox + 1.2, 1.35, .1], [ox + 1.5, 1.2, -.3], [ox + 1.3, .8, -2.3], [ox + 1.9, .6, -2.3], 46, follow([-.7, .45, 1.3])],                 // 13 genius or luck?
];
const TRANS = [null, 'whip', 'whip', 'whip', 'whip', 'whip', 'dark', 'whip', 'dark', 'whip', 'whip', 'whip', 'whip', 'dark'];
const MOOD = ['interior', 'interior', 'interior', 'interior', 'interior', 'interior', 'golden', 'golden', 'interior', 'interior', 'interior', 'interior', 'golden', 'memory'];

const talk = t => ({ mouth: Math.sin(t * 13) > 0 ? 'o' : 'smile' });
function stage(t, k) {
  ALL.forEach(a => a.hide()); crowdMode = k === 8 || k === 9 ? 1 : k === 10 ? 2 : 0;
  // office spring: on the shelf, knocked at KNOCK, walks down; replayed for line 3 and line 8
  const OS = SET.OSTEPS;
  if (k <= 1) stepper(SET.s1, OS, t, KNOCK + .3, .5); else if (k === 4 || k === 5) stepper(SET.s1, OS, t, L(3) + .2, .5); else if (k === 13) stepper(SET.s1, OS, t, L(8), .45); else SET.s1.stack(OS[0]);
  stepper(SET.s3, SET.SSTEPS, t, L(5) + .3, .55, true);
  SET.sg.set(k >= 10 ? clamp((t - FOUR) / (NINETY - FOUR + .6)) : 0); SET.clock.set(k >= 10 ? lerp(0, 90, clamp((t - FOUR) / (NINETY - FOUR + .6))) : 0);
  SET.draft.set(((t * .25) % 1));
  if (k === 0) rj.at(ox + .25, 0, oz - 1.75).set(t < KNOCK - .1 ? { arms: [{ x: -40, y: 150 }, { x: 120, y: -150, bend: 30 }], props: [null, 'scroll'], face: EXPR.happy, look: .6 }
    : { arms: [{ x: -40, y: 150 }, { x: 170, y: -40, bend: -20 }], props: [null, 'scroll'], face: t > WALKED - .3 ? EXPR.shocked : EXPR.surprised, look: .8 });
  if (k === 2) rj.at(ox - .35, 0, oz - 2.0).set({ arms: [{ x: -150, y: -120 }, { x: 40, y: 150 }], props: [null, null], face: { ...EXPR.proud, ...talk(t) }, look: -.5 });
  if (k === 4 || k === 5 || k === 13) rj.at(ox + .2, 0, oz - 1.7).set(k === 4 ? { arms: [{ x: -40, y: 150 }, { x: 40, y: 150 }], face: t > STEPPED ? EXPR.shocked : EXPR.suspicious, look: .7 }
    : { arms: [{ x: -150, y: -150 }, { x: 150, y: -150 }], face: t > OVER + .9 ? EXPR.laugh : { ...EXPR.shocked }, look: .7 });
  if (k === 6) { rj.at(hx + .9, 0, hz - 1.3).set({ arms: [{ x: -40, y: 150 }, { x: -110, y: -60, bend: 30 }], props: [null, 'slinky'], face: { ...EXPR.happy, ...talk(t) }, look: -.6 });
    bj.at(hx - .8, 0, hz - 1.2).set({ arms: [{ x: -40, y: 150 }, { x: 100, y: -20, bend: 30 }], props: [null, t > BETTY ? 'book' : null], face: t > BETTY ? EXPR.suspicious : EXPR.surprised, look: .6 }); }
  if (k === 7) bj.at(hx - .6, 0, hz - 1.3).set({ arms: [{ x: -90, y: -30, bend: -30 }, { x: 90, y: -30, bend: 30 }], props: [null, 'book'], face: t > SLINKY - .2 ? { ...EXPR.laugh, eyes: 'happy' } : EXPR.suspicious, look: .1 });
  if (k === 8 || k === 9) rj.at(sx - .4, 0, sz - 3.1).set({ arms: [{ x: -40, y: 150 }, { x: 60, y: 40, bend: 30 }], face: k === 9 ? { ...EXPR.nervous, sweat: 1 } : EXPR.happy, look: .2 });
  if (k === 10 || k === 12) { const yay = k === 12;
    rj.at(sx - .6, 0, sz - 3.1).set(yay ? dance(t * 9, Math.floor(t * 2), { face: EXPR.laugh }) : { arms: [{ x: -150, y: -110 }, { x: 150, y: -40 }], props: [null, 'cash'], face: EXPR.shocked, look: .3 });
    bj.at(sx + .4, 0, sz - 3.1).set(yay ? dance(t * 9 + 1, Math.floor(t * 2) + 1, { face: { ...EXPR.laugh, eyes: 'happy' } }) : { arms: [{ x: -110, y: -40, bend: 30 }, { x: 150, y: -110 }], props: [null, 'slinky'], face: EXPR.surprised, look: -.2 }); }
}

function overlay(t, k) {
  O.hook('THE SPRING THAT WALKED', 'PHILADELPHIA · 1943', t, KNOCK + .3);
  O.label('RICHARD JAMES, NAVY ENGINEER', 330, t, RICH, SHIP - .3, 54);
  O.big('BOING!', 460, STEPPED - .1, t, { size: 160, col: '#ffe14a', dur: 1 });
  O.label('BETTY JAMES', 330, t, BETTY, DICT - .35, 64);
  O.bubble(t, SLINKY - .5, L(5) - .1, 790, 340, 170, (g) => { g.fillStyle = '#1b1714'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 70px "Inter Display"'; g.fillText('SLINKY', 0, -40); g.font = '900 34px "Inter Display"'; g.fillText('(adj.) sleek', 0, 24); g.fillText('and graceful', 0, 64); });
  O.label('1945', 330, t, Y45, DEMO + .4, 80);
  O.label('90 MINUTES', 330, t, NINETY, L(7) - .05, 72);
  O.big('300,000,000+', 440, THREE - .2, t, { size: 130, col: '#7ad0ff', dur: SOLD7 - THREE + .9 });
  O.tag('GENIUS INVENTION…', 300, t, L(8), DUR, 86, '#7ad0ff'); O.tag('OR A LUCKY FALL?', 420, t, OR, DUR, 86, '#ff8a4a'); O.tag('COMMENT ↓', 540, t, WAY + .2, DUR, 66, '#ffffff');
}

film({ S, F, ov, SHOTS, TRANS, MOOD, stage, overlay, actors: ALL,
  crowds: [{ update: (t, cam) => crowdMode === 1 ? FEW.update(t, cam) : FEW.people.forEach(p => p.a.hide()) }, { update: (t, cam) => crowdMode === 2 ? RUSH.update(t, cam) : RUSH.people.forEach(p => p.a.hide()) }],
  events: ev => {
    const boings = (t0, per, n) => { for (let i = 0; i < n; i++) ev(t0 + per * (i + .8), 'boing'); };
    ev(KNOCK, 'bang'); boings(KNOCK + .3, .5, 7); ev(WALKED, 'sting');
    ev(RICH, 'paper'); ev(SHIP, 'sea', { d: L(3) - SHIP });
    boings(L(3) + .2, .5, 7); ev(OVER, 'ding');
    ev(HOMEW, 'steps', { d: 1 }); ev(DICT, 'paper'); ev(SLINKY, 'ding');
    ev(L(5), 'crowd', { d: 2 }); ev(DEMO, 'boing'); ev(HOPING, 'tick', { d: L(6) - HOPING });
    ev(FOUR, 'crowd', { d: 3.2 }); for (let i = 0; i < 8; i++) ev(FOUR + i * .25, 'pop'); ev(NINETY, 'ding');
    ev(THREE - .2, 'sting'); ev(L(8), 'boing'); ev(OR, 'pop'); ev(WAY + .2, 'pop');
  } });
