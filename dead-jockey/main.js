// main.js — "The dead jockey who won": Frank Hayes and Sweet Kiss, Belmont Park, 4 June 1923.
import { makeStage } from './engine/world.js';
import { person, drawPerson, Actor, Flat, PPM, DRESS, EXPR, walk } from './engine/stick.js';
import { timing, overlays, film, clamp, lerp, ease } from './engine/story.js';
import { crowd } from './engine/extras.js';
import { drawHorse } from './horse.js';
import { buildSet, JUMP, FINISH, STAND, TOTE, BARN } from './set.js';

const F = await timing(), { L, W, DUR } = F;
const S = makeStage(1080, 1920, {}); S.ticks = [];
S.dof.uniforms.aperture.value = .005; S.dof.uniforms.maxblur.value = .01;
const SET = buildSet(S); const ov = document.getElementById('ov').getContext('2d'), O = overlays(ov);
const P = c => new Actor(person(S), drawPerson, c);
const HORSE = () => new Actor(new Flat(S, { w: 4, h: 4, px: [1024, 1024], foot: 24 / PPM }), (g, _, p) => drawHorse(g, p), {});
const [bx, , bz] = BARN, [tx, , tz] = TOTE;

const DEAD = W(1, 13), NEVER = W(2, 8), RODE = W(3, 7), KISS = W(3, 11), ODDS = W(3, 14), HEART = W(4, 5), GAVE = W(4, 6), BUT = W(4, 8),
  CLEARED = W(5, 4), CROSSED = W(5, 9), FIRST = W(5, 12), CONGR = W(6, 4), FOUND = W(6, 7), ITDID = W(7, 0), HORSE7 = W(7, 2), NICK = W(7, 11), OFDEATH = W(7, 14), OR = W(8, 3), COUNT = W(8, 8);
const LEAP = CLEARED + .45;   // the horse is over the last fence

// ——— cast ———
const SILKS = { ...DRESS.sailor, collar: null, scarf: null, tunic: '#2a8a4a', pattern: 'stripes', p1: 'rgba(255,255,255,.55)', hat: 'jockey', hatCol: '#2a8a4a', hatCol2: '#f4f0e4', shorts: '#f4efe6', boot: '#1b1714', bootTop: 1 };
const FRANK = { ...SILKS, hair: '#5a3a22' };
const frank = P({ ...DRESS.worker, tunic: '#8a6a4a', hat: 'flatcap', hatCol: '#5a4a3a', hair: '#5a3a22' });   // stable hand
const frankL = P(FRANK);                                                                                       // fallen
const ghost = P({ ...FRANK }); ghost.f.m.material.transparent = true; ghost.f.m.material.opacity = .55;
const off1 = P({ ...DRESS.banker, hat: 'bowler', moustache: '#3a2616' }), off2 = P({ ...DRESS.banker, tunic: '#4a4a3a', hat: 'boater', hatCol: '#e8d8a0', glasses: 1 }), off3 = P({ ...DRESS.banker, tunic: '#3a3a4a', hat: 'bowler', hatCol: '#5a4a3a', beard: '#6a4a2a' });
const pun1 = P({ tunic: '#c8742a', hat: 'boater', hatCol: '#f0e0a8', moustache: '#3a2616' }), pun2 = P({ tunic: '#8a3a6a', hair: 'long', hairCol: '#e8c060', hat: 'beret', hatCol: '#c8302a' });
const kiss = HORSE();
const RIV = [['#3a2a22', '#1b1714', '#c8302a', { tunic: '#c8302a', hatCol: '#c8302a', hatCol2: '#f2d040' }],
  ['#c8a070', '#f4efe6', '#2a5ac8', { tunic: '#2a5ac8', hatCol: '#2a5ac8', hatCol2: '#f4efe6' }],
  ['#6a6460', '#2a2622', '#e8c020', { tunic: '#e8c020', hatCol: '#e8c020', hatCol2: '#1b1714' }]].map(([col, mane, cloth, silk]) => ({ h: HORSE(), col, mane, cloth, c: { ...SILKS, pattern: null, ...silk } }));
const ALL = [frank, frankL, ghost, off1, off2, off3, pun1, pun2, kiss, ...RIV.map(r => r.h)];
const CR = crowd(S, [
  ...[...Array(36)].map((_, i) => { const tier = i % 6, col = Math.floor(i / 6); return [-14 + col * 8 + (tier % 2) * 4 + (i * 1.7 % 2), .6 + tier * .6, STAND + 3.4 - tier * 1.2, ['wave', 'idle', 'cheer', 'chat', 'cheer', 'arms'][(i * 5) % 6]]; }),
  ...[...Array(10)].map((_, i) => [FINISH - 6 + i * 1.4, 0, -5.4 - (i % 2) * .7, i % 3 ? 'cheer' : 'wave'])], { seed: 23, pal: { hat: [undefined, 'bowler', 'boater', 'flatcap'] } });

// ——— the race ———
const SKIN = { col: '#8a4a24', dark: '#5e3016', mane: '#1b1714', cloth: '#2a8a4a', blaze: 1 };
const fences = [-70, -35, JUMP];
const jumpAt = x => { for (const j of fences) { const d = x - j; if (d > -2.6 && d < 2.6) { const u = (d + 2.6) / 5.2; return [Math.sin(Math.PI * u), .22 * Math.cos(Math.PI * u)]; } } return [0, 0]; };
const SP = 9;   // gallop speed, m/s
const raceX = t => t < L(2) ? -160 + SP * t : t < L(5) ? -118 + SP * (t - L(4)) : t < CROSSED - .2 ? JUMP + SP * (t - LEAP) : FINISH + SP * (t - FIRST);
const ride = (t, alive) => alive ? { c: FRANK, p: { sit: true, lean: .32, arms: [{ x: 120, y: 30, bend: 20 }, { x: 135, y: 40, bend: 20 }], face: EXPR.determined, look: .6 } }
  : { c: FRANK, p: { sit: true, lean: .95, arms: [{ x: 30, y: 160 }, { x: 50, y: 160 }], face: EXPR.dead, look: .3 }, dy: 30 + Math.abs(Math.sin(t * 11)) * 14, roll: Math.sin(t * 11) * .06 };
function field(t, alive, { rivals = true, lead = 0 } = {}) {
  const x = raceX(t), [j, tilt] = jumpAt(x);
  kiss.at(x, 0, .9).set({ ...SKIN, run: t * 11, jump: j, tilt, rider: ride(t, alive), tongue: !alive });
  if (rivals) RIV.forEach((r, i) => { const rx = x - lead - [3, 5.5, 8][i] - Math.sin(t * 1.3 + i) * .6, [rj, rt] = jumpAt(rx);
    r.h.at(rx, 0, [-1.6, -.4, -2.6][i]).set({ col: r.col, mane: r.mane, cloth: r.cloth, run: t * 11 + i * 1.7, jump: rj, tilt: rt, rider: { c: r.c, p: { sit: true, lean: .32, arms: [{ x: 120, y: 30, bend: 20 }, { x: 135, y: 40, bend: 20 }], face: EXPR.determined, look: .6 } } }); });
  return x;
}
const follow = (dz, dy, lx = 0, ahead = 0) => t => { const x = raceX(t); return [[x + ahead, dy, .9 + dz], [x + lx, 1.5, .9]]; };

const SHOTS = [
  [0, [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0], 50, t => { const x = raceX(t); return [[x + 6 - t * .4, 2.4, 13], [x - 2.5, 1.5, -.5]]; }],   // 0 the field thunders past
  [DEAD - .9, [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0], 44, follow(8.4, 1.8, .2, .6)],                                             // 1 …while already dead
  [L(2), [bx + .2, 1.9, bz + 10.4], [bx + .4, 1.85, bz + 9.6], [bx + 1, 1.5, bz + .5], [bx + 1, 1.55, bz + .5], 50],                  // 2 stable hand, 0 wins
  [L(3), [4, 1.6, 6], [6, 2, 5], [10, 4.5, STAND], [10, 5, STAND], 56],                                                                // 3 Belmont Park
  [RODE - .2, [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0], 44, t => { const x = -22 + (t - RODE) * 1.2; return [[x + .4, 1.9, 7.6], [x, 1.5, .9]]; }],   // 4 Frank on Sweet Kiss
  [ODDS - .1, [tx + .6, 2.1, tz + 9], [tx + .4, 2.15, tz + 8.2], [tx + .2, 2, tz], [tx + .2, 2.1, tz], 46],                         // 5 twenty to one
  [L(4), [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0], 50, t => { const x = raceX(t); return [[x - 2 + (t - L(4)) * .6, 2.4, 12], [x - 1.6, 1.4, -.5]]; }],   // 6 the race
  [HEART - .2, [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0], 40, follow(6.6, 2.1, .3, .4)],                                               // 7 his heart gave out
  [BUT - .1, [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0], 50, t => { const x = raceX(t); return [[x + 7, 1.6, 9], [x - 1, 1.5, .3]]; }],   // 8 still in the saddle
  [L(5), [JUMP - 6, 2.9, 10.5], [JUMP - 4.5, 2.8, 10], [JUMP - 3, 1, 0], [JUMP - .5, 1.1, 0], 50],                                            // 9 kept running → the last jump
  [CROSSED - .2, [FINISH + .4, 1.8, 10.4], [FINISH + 1, 1.8, 10], [FINISH, 1.7, -1], [FINISH + 1, 1.7, -1], 52],                         // 10 first past the post
  [L(6), [57.6, 2.5, 4], [57.4, 2.45, 3.8], [57.2, 1.1, -1.6], [57.2, 1.15, -1.6], 64],                                                       // 11 officials → he was dead
  [ITDID - .1, [tx + .6, 2.4, tz + 7.6], [tx + .4, 2.5, tz + 6.8], [tx + .2, 2.6, tz], [tx + .2, 2.7, tz], 46],                          // 12 the result stood
  [HORSE7 - .1, [bx + 1.8, 1.9, bz + 9.4], [bx + 1.7, 1.95, bz + 8.6], [bx + 1.8, 1.8, bz + .5], [bx + 1.8, 1.9, bz + .5], 48],                     // 13 never raced again: SWEET KISS OF DEATH
  [L(8), [12.7, 1.8, 4.1], [12.6, 1.75, 3.8], [12.4, 1.5, -2], [12.4, 1.6, -2], 56],                                                              // 14 a true winner?
];
const TRANS = [null, 'whip', 'dark', 'whip', 'whip', 'whip', 'whip', 'whip', 'whip', 'whip', 'whip', 'whip', 'whip', 'dark', 'whip'];
const MOOD = ['sunny', 'day', 'day', 'sunny', 'day', 'day', 'sunny', 'day', 'day', 'day', 'sunny', 'day', 'day', 'day', 'memory'];

function stage(t, k) {
  ALL.forEach(a => { a.hide(); a.f.roll = 0; });
  SET.tote.set(k >= 12 ? 1 : .25); SET.plaque.set(t > OFDEATH - .1 ? 1 : .25);
  if (k === 0 || k === 6) field(t, true);
  if (k === 1) field(t, false, { lead: 3 });
  if (k === 2) { frank.at(bx - .4, 0, bz + 1.6).set(t < NEVER ? walk(t * 6, .6, { props: ['bucket', 'shovel'], face: EXPR.happy, look: .3 }) : { props: ['bucket', 'shovel'], arms: [{ x: -40, y: 150 }, { x: 40, y: 150 }], face: EXPR.sad, look: -.3 });
    if (t < NEVER) frank.f.m.position.x += (t - L(2)) * .2;
    kiss.at(bx + 2, 0, bz + .62).set({ ...SKIN, head: .2 }); }
  if (k === 4) { const x = -22 + (t - RODE) * 1.2; kiss.at(x, 0, .9).set({ ...SKIN, run: t * 4, rider: { c: FRANK, p: { sit: true, lean: .1, arms: [{ x: 60, y: 60, bend: 20 }, { x: 70, y: -170 + Math.sin(t * 9) * 20 }], face: EXPR.proud, look: .9 } } }); }
  if (k === 5) { pun1.at(tx - .9, 0, tz + 2.2).set({ arms: [{ x: -30, y: 150 }, { x: 160, y: -120 }], props: [null, 'cash'], face: EXPR.laugh, look: -.6 });
    pun2.at(tx + 1.4, 0, tz + 2.4).set({ arms: [{ x: -170, y: -60 }, { x: 40, y: 40, bend: -30 }], face: EXPR.laugh, look: -.8 }); }
  if (k === 7) field(t, t < GAVE + .1, { rivals: false });
  if (k === 7 && t > HEART && t < GAVE + .1) kiss.set({ ...SKIN, run: t * 11, rider: { c: FRANK, p: { sit: true, lean: .2, arms: [{ x: -40, y: -150 }, { x: 150, y: 20 }], face: EXPR.horrified, look: .4 } } });
  if (k === 8) field(t, false, { lead: 4 });
  if (k === 9) field(t, false, { lead: 5 });
  if (k === 10) field(t, false, { lead: 6 });
  if (k === 11) { const x = 56, slip = clamp((t - FOUND) / .5);
    kiss.at(x, 0, -2).set({ ...SKIN, head: .5, rider: slip < 1 ? { c: FRANK, p: { sit: true, lean: .95, arms: [{ x: 30, y: 160 }, { x: 50, y: 160 }], face: EXPR.dead, look: .3 }, dy: 30 + slip * 160, roll: slip * 1.4 } : null });
    if (slip >= 1) { frankL.at(x + .1, .05, .2).set({ face: EXPR.dead, arms: [{ x: -60, y: -150 }, { x: 60, y: -150 }], still: 1 }); frankL.f.roll = -Math.PI / 2; }
    [[off1, 0], [off2, 1], [off3, 2]].forEach(([a, i]) => { const u = t - L(6), ax = Math.max(x + 1.5 + i * .8, 64 + i * 1.5 - u * 4);
      const there = ax <= x + 1.5 + i * .8 + .01;
      a.at(ax, 0, -1.7 + i * .45).set(!there ? walk(t * 12 + i, 1.3, { face: EXPR.happy, look: -.9 })
        : t < FOUND ? { arms: [{ x: -150, y: -60 }, { x: 60, y: -170 }], face: EXPR.laugh, look: -.8 } : { arms: [{ x: -150, y: -150 }, { x: 150, y: -150 }], face: EXPR.horrified, look: -.8 }); }); }
  if (k === 13) kiss.at(bx + 1.4, 0, bz + 1.5).set({ ...SKIN, head: t > NICK ? 0 : .25 });
  if (k === 14) { kiss.at(11.9, 0, -2.2).set({ ...SKIN, head: 0 });
    ghost.at(13.4, Math.sin(t * 2) * .06 + .15, -1.2).set({ face: t > OR ? { ...EXPR.suspicious } : EXPR.proud, arms: [{ x: -40, y: 150 }, { x: 80, y: -170, bend: -30 }], look: -.4, still: 1 }); }
}

function overlay(t, k) {
  O.hook('A DEAD MAN', 'WON THIS RACE', t, L(2) - .1);
  O.tag('1923', 330, t, L(3), RODE - .2, 120, '#ffd36a');
  O.stamp('WINNER!', 520, FIRST, t, { size: 150, col: '#2a8a4a', dur: L(6) - FIRST });
  if (t > GAVE && t < GAVE + .2) O.flash(t, GAVE, .2, '200,30,30');
  O.tag('THE WIN COUNTED', 330, t, ITDID, HORSE7 - .1, 90, '#ffd36a');
  O.tag('A TRUE WINNER…', 300, t, L(8), DUR, 92, '#7ad0ff'); O.tag('OR SHOULDN\'T IT COUNT?', 420, t, OR, DUR, 70, '#ff8a4a'); O.tag('COMMENT ↓', 540, t, COUNT, DUR, 66, '#ffffff');
}

film({ S, F, ov, SHOTS, TRANS, MOOD, stage, overlay, actors: ALL,
  crowds: [CR],
  shake: (t, k) => (k === 0 || k === 6) ? .02 : k === 10 && t > FIRST && t < FIRST + .4 ? .05 : 0,
  events: ev => {
    ev(0, 'crowd', { d: L(2) }); ev(0, 'steps', { d: L(2) }); ev(DEAD, 'sting');
    ev(L(2), 'drip', { d: 1.5 }); ev(NEVER, 'pop');
    ev(L(3), 'crowd', { d: L(4) - L(3) }); ev(RODE, 'steps', { d: 1.6 }); ev(ODDS, 'paper'); ev(ODDS + .3, 'pop');
    ev(L(4), 'steps', { d: CROSSED + .8 - L(4) }); ev(L(4), 'crowd', { d: L(6) - L(4) }); ev(GAVE, 'sting'); ev(BUT, 'boing');
    ev(CLEARED + .2, 'whoosh'); ev(LEAP + .3, 'bang'); ev(FIRST, 'horn'); ev(FIRST, 'crowd', { d: 2 });
    ev(L(6), 'steps', { d: 1.2 }); ev(FOUND + .5, 'bang'); ev(W(6, 10), 'sting');
    ev(ITDID, 'stamp'); ev(OFDEATH, 'stamp'); ev(OR, 'pop'); ev(COUNT, 'pop');
  } });
