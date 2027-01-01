// main.js — Tsutomu Yamaguchi: survived Hiroshima (6 Aug 1945) and Nagasaki (9 Aug 1945). Told plainly, no gore.
import { makeStage } from './engine/world.js';
import { person, drawPerson, Actor, walk } from './engine/stick.js';
import { timing, overlays, film, clamp, lerp, ease } from './engine/story.js';
import { crowd } from './engine/extras.js';
import { buildSet, RAIL, OFFICE } from './set.js';

const F = await timing(), { L, W, DUR } = F;
const S = makeStage(1080, 1920, { exposure: 1.05 }); S.ticks = [];
S.bloom.strength = .3; S.bloom.threshold = .92;
S.dof.uniforms.aperture.value = .003; S.dof.uniforms.maxblur.value = .015;
const SET = buildSet(S), ov = document.getElementById('ov').getContext('2d'), O = overlays(ov);
const P = c => new Actor(person(S), drawPerson, c);
const HALL = [-120, 0];

// ——— cast ———
const YAM = { tunic: '#f4f2ea', collar: '#ffffff', hair: 'side', hairCol: '#1b1714', eyes: 'big', brows: 'thick', ears: true, belt: '#2a2a2a', leg: 225, tall: 205, wide: 130, head: 94 };
const yam = P(YAM);
const yamOld = P({ ...YAM, tunic: '#3a3a44', jacket: '#3a3a44', hairCol: '#e8e8e8', browCol: '#d8d8d8', glasses: true, wrinkles: true, bags: true, tall: 200 });
const boss = P({ tunic: '#4a4a52', pattern: 'suit', hair: 'bald', glasses: true, moustache: '#3a3a3a', eyes: 'beady', brows: 'bushy', shape: 'pear', leg: 195, tall: 225, wide: 168, head: 92, badge: '#d9b44a' });
const ALL = [yam, yamOld, boss];
const AUD = crowd(S, [-4, -2, 0, 2, 4, -3, -1, 1, 3].map((x, i) => [HALL[0] + x * 1.1, 0, 3 + (i > 4 ? 1.4 : 0), 'sit']), { pal: { tunic: ['#3a3a44', '#5a4a3a', '#f4f2ea', '#2a3a6a'], hair: ['short', 'side', 'long'], glasses: [true, false] }, seed: 5 });

// story clock
const BOMB1 = W(3, 14), ALIVE = W(4, 10), BOMB2 = W(6, 14), AGAIN = W(7, 1), OLD = W(7, 3);
const SHOTS = [
  [0, [6, 1.1, 2.4], [4.5, 1.2, 2], [-40, 9, -2], [-40, 12, -2], 54],                    // 0 a man watches the cloud rise at the end of the street
  [L(2), [9, 1.6, 4], [7, 1.6, 3.4], [2, 1.8, 0], [1, 1.8, 0], 44],                     // 1 Yamaguchi, engineer, business trip
  [L(3), [14, 1.6, 3], [12, 1.7, 2.6], [-30, 6, -1], [-30, 7, -1], 52],                 // 2 3 km away… the first bomb
  [L(4), [4, 1.1, 3.2], [3.4, 1, 2.8], [1, .6, 0], [1, .9, 0], 44],                     // 3 burned, deafened — alive
  [L(5), [26, 2.4, RAIL[1] + 26], [16, 2.6, RAIL[1] + 22], [0, 2, RAIL[1]], [-6, 2, RAIL[1]], 46],   // 4 train to Nagasaki
  [L(6), [OFFICE[0] + 4, 2, 6], [OFFICE[0] + 3.4, 2, 5.4], [OFFICE[0] + .4, 2.4, -3], [OFFICE[0] + .2, 2.6, -3], 50],   // 5 telling the boss… another flash
  [AGAIN, [5, 1.2, 4], [4.4, 1.2, 3.4], [1, 1, 0], [1, 1.2, 0], 44],                    // 6 he survived again
  [OLD, [HALL[0] + 3, 2.2, 8], [HALL[0] + 2.4, 2.2, 7], [HALL[0] + .4, 2.6, -2], [HALL[0] + .4, 2.8, -2], 46],   // 7 lived to 93, spoke out
  [L(8), [HALL[0] - 2, 2.4, 5], [HALL[0] - 1.6, 2.4, 4.4], [HALL[0] + .4, 2.6, -2], [HALL[0] + .4, 2.6, -2], 40],   // 8 luckiest or unluckiest?
];
const TRANS = [null, 'dark', 'whip', 'dark', 'dark', 'dark', 'dark', 'dark', 'pillar'];
const MOOD = ['storm', 'sunny', 'sunny', 'storm', 'golden', 'interior', 'storm', 'interior', 'golden'];

function stage(t, k) {
  ALL.forEach(a => a.hide()); SET.noSteam(); SET.cloud(0, 0); SET.cloud(1, 0); SET.flash(0);
  if (k === 0) { SET.cloud(0, .55 + t * .08); yam.at(-1.5, 0, 2.7).set({ view: 'back', arms: [{ x: -30, y: 150 }, { x: 30, y: 150 }], bob: Math.round(Math.sin(t * 2) * 2), still: true }); }
  if (k === 1) yam.at(3 - (t - L(2)) * 1.1, 0, .2).set(walk(t * 6, .7, { props: [null, 'scroll'], face: { brows: 'flat', mouth: 'smile' }, look: -.6, flip: true }));
  if (k === 2) { const u = t - BOMB1; if (u > 0) { SET.cloud(0, u * .25); }
    yam.at(6, 0, 1).set(u > 0 ? { arms: [{ x: -120, y: -120, bend: -40 }, { x: 120, y: -120, bend: 40 }], lean: .2, face: { eyes: 'closed', brows: 'worried', mouth: 'shout' }, look: -.8 } : walk(t * 6, .6, { look: -.8, face: { brows: 'flat', mouth: 'flat' }, flip: true }));
    if (u < 0) yam.at(8 - (t - L(3)) * .9, 0, 1); }
  if (k === 3) { SET.cloud(0, 1.6 + (t - L(4)) * .1); const up = ease((t - ALIVE) / 1.2);
    yam.at(1, 0, 0).set(up < .5 ? { sit: true, bandage: true, arms: [{ x: -60, y: 60 }, { x: 70, y: -40, bend: 40 }], face: { eyes: 'half', brows: 'worried', mouth: 'wobble' }, look: -.4 } : { bandage: true, arms: [{ x: -40, y: 140 }, { x: 40, y: 140 }], face: { eyes: 'big', brows: 'worried', mouth: 'flat' }, look: -.4 }); }
  if (k === 4) SET.trainAt(-8 + (t - L(5)) * 6, t);
  if (k === 5) { const f = t - BOMB2; SET.flash(f < 0 ? 0 : f < .15 ? f / .15 : Math.max(0, 1 - (f - .15) / 1.2)); if (f > 0) SET.cloud(1, f * .3);
    yam.at(OFFICE[0] - .6, 0, -2.2).set(f > 0 ? { bandage: true, arms: [{ x: -120, y: -120, bend: -40 }, { x: 120, y: -120, bend: 40 }], lean: .2, face: { eyes: 'closed', brows: 'worried', mouth: 'shout' }, look: -.8 } : { bandage: true, arms: [{ x: -150, y: -60 + Math.sin(t * 4) * 20 }, { x: 150, y: -60 - Math.sin(t * 4) * 20 }], face: { eyes: 'wide', brows: 'worried', mouth: Math.sin(t * 9) > 0 ? 'o' : 'flat' }, look: .6 });
    boss.at(OFFICE[0] + 1.6, 0, -2.4).set(f > 0 ? { arms: [{ x: -120, y: -120, bend: -40 }, { x: 120, y: -120, bend: 40 }], lean: .2, face: { eyes: 'closed', brows: 'worried', mouth: 'shout' }, look: -.8 } : { arms: [{ x: 50, y: 40, bend: 30 }, { x: -50, y: 40, bend: -30 }], face: { eyes: 'half', brows: 'raise', mouth: 'flat' }, look: -.7 }); }
  if (k === 6) { SET.cloud(0, 2); yam.at(1, 0, 0).set({ bandage: true, arms: [{ x: -40, y: 140 }, { x: 40, y: 140 }], face: { eyes: 'big', brows: 'worried', mouth: 'flat' }, look: -.3 }); }
  if (k === 7) { yamOld.at(HALL[0] + .4, .8, -2.4).set({ arms: [{ x: -40, y: 150 }, { x: 120 + Math.sin(t * 2) * 30, y: -80 }], face: { brows: 'worried', mouth: Math.sin(t * 7) > 0 ? 'o' : 'flat' }, look: .3 }); AUD.update(t, S.camera); }
  else AUD.people.forEach(p => p.a.hide());
  if (k === 8) { yamOld.at(HALL[0] + .4, .8, -2.4).set({ arms: [{ x: -40, y: 150 }, { x: 40, y: 150 }], face: { eyes: 'half', brows: 'flat', mouth: 'smile' }, look: .2, still: true }); AUD.update(t, S.camera); }
}

function overlay(t, k) {
  O.hook('ONE MAN SURVIVED', 'TWO ATOMIC BOMBS', t, L(2) - .1);
  O.tag('3 DAYS APART', 470, t, W(1, 6), L(2), 80, '#ffd36a');
  O.tag('TSUTOMU YAMAGUCHI', 300, t, W(2, 1) - .1, W(2, 4), 84, '#ffffff'); O.tag('ENGINEER · AGE 29', 300, t, W(2, 4), W(2, 10), 80, '#ffd36a'); O.tag('HIROSHIMA', 300, t, W(2, 10), L(3), 110, '#ffffff');
  O.tag('AUGUST 6, 1945', 300, t, W(3, 1), W(3, 6), 96, '#ffffff'); O.tag('~3 KM AWAY', 300, t, W(3, 6), BOMB1, 110, '#ffd36a'); O.flash(t, BOMB1, 1.4);
  O.tag('BURNS · BURST EARDRUMS', 300, t, W(4, 1), ALIVE, 76, '#ff8a4a'); O.tag('BUT ALIVE', 300, t, ALIVE, L(5), 120, '#ffffff');
  O.tag('→ NAGASAKI', 300, t, W(5, 5), L(6), 120, '#ffd36a');
  O.tag('AUGUST 9, 1945', 300, t, W(6, 0), W(6, 10), 96, '#ffffff'); O.flash(t, BOMB2, 1.4);
  O.big('AGAIN', 420, AGAIN, t, { size: 170, col: '#ffffff', dur: 1.2 });
  O.tag('LIVED TO 93', 300, t, W(7, 5), W(7, 8), 110, '#ffd36a'); O.tag('SPOKE OUT AGAINST', 290, t, W(7, 8), L(8), 76, '#ffffff'); O.tag('NUCLEAR WEAPONS', 390, t, W(7, 11), L(8), 92, '#7ad0ff');
  O.tag('LUCKIEST MAN ALIVE?', 300, t, W(8, 0), DUR, 80, '#ffd36a'); O.tag('OR THE UNLUCKIEST?', 410, t, W(8, 6), DUR, 76, '#7ad0ff'); O.tag('COMMENT ↓', 520, t, W(8, 9), DUR, 66, '#7adf6a');
}

film({ S, F, ov, SHOTS, TRANS, MOOD, stage, overlay, actors: ALL,
  hot: /^(two|survived|hiroshima\.?|exploded\.?|alive\.?|nagasaki\.?|flash|again\.?|93,)$/i,
  shake: (t, k) => k === 2 && t > BOMB1 + .3 ? .1 * Math.exp(-(t - BOMB1 - .3) * 2) : k === 5 && t > BOMB2 + .3 ? .1 * Math.exp(-(t - BOMB2 - .3) * 2) : 0,
  events: ev => {
    ev(0, 'wind', { d: L(2) }); ev(0, 'rumble', { d: L(2) }); ev(L(2), 'steps', { d: L(3) - L(2) });
    ev(L(3), 'tick', { d: BOMB1 - L(3) }); ev(BOMB1, 'sting'); ev(BOMB1 + .3, 'boom'); ev(BOMB1 + .5, 'wind', { d: L(5) - BOMB1 - .5 });
    ev(L(5), 'train', { d: L(6) - L(5) }); ev(L(6), 'tick', { d: BOMB2 - L(6) }); ev(BOMB2, 'sting'); ev(BOMB2 + .3, 'boom');
    ev(AGAIN, 'wind', { d: OLD - AGAIN + 1 }); ev(OLD, 'crowd', { d: DUR - OLD });
  } });
