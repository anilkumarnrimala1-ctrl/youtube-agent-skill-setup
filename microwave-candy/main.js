// main.js — "A melted candy bar invented the microwave": Percy Spencer at Raytheon, 1945; popcorn and an egg; the 1947 Radarange.
import { makeStage } from './engine/world.js';
import { person, drawPerson, Actor, DRESS, EXPR } from './engine/stick.js';
import { timing, overlays, film, clamp } from './engine/story.js';
import { buildSet, BENCH, MAG, CHOC, RADAR, KITCH } from './set.js';

const F = await timing(), { L, W, DUR } = F;
const S = makeStage(1080, 1920, {}); S.ticks = [];
S.dof.uniforms.aperture.value = .005; S.dof.uniforms.maxblur.value = .01;
const SET = buildSet(S); const ov = document.getElementById('ov').getContext('2d'), O = overlays(ov);
const P = c => new Actor(person(S), drawPerson, c);
const perc = P({ tunic: '#7a8090', pattern: 'suit', tie: '#c8302a', hair: 'short', hairCol: '#c8c4bc', glasses: 1, persona: 'cheery' });
const mate = P({ ...DRESS.scientist, hair: '#3a2a1a', glasses: 0, persona: 'dopey' });
const mom = P({ tunic: '#e86a7a', hair: 'long', hairCol: '#2a1a12', persona: 'cheery' });
const ALL = [perc, mate, mom];
const [bx, , bz] = BENCH, [mx, my, mz] = MAG, [cx, cy, cz] = CHOC, [rx, , rz] = RADAR, [kx, , kz] = KITCH, PX = mx - .75, PZ = mz + .15;

const Y45 = W(1, 1), MELTED = W(1, 5), POCKET = W(1, 9), MICRO = W(1, 15), PERCY = W(2, 0), RAY = W(2, 4), MAGN = W(2, 10), STOOD = W(3, 1), CANDY = W(3, 7), GOO = W(3, 14),
  POPCORN = W(4, 3), POPPED = W(4, 5), LAB = W(4, 9), EGG = W(5, 2), BURST = W(5, 8), Y47 = W(6, 1), SALE = W(6, 8), RADARANGE = W(6, 10), SIX = W(7, 3), POUNDS = W(7, 12), WEIGHED = W(7, 7),
  TODAY = W(8, 0), COUNTER = W(8, 6), LUCKY = W(9, 0), SNACK = W(9, 5), HIST = W(9, 8);

const SHOTS = [
  [0, [bx + .3, 1.6, bz + 4.2], [bx + .25, 1.58, bz + 3.6], [bx + .2, 1.3, bz - .3], [bx + .2, 1.32, bz - .3], 44],       // 0 popcorn everywhere
  [L(2), [mx + .45, 1.5, mz + 3.2], [mx + .4, 1.48, mz + 2.8], [mx + .1, 1.25, mz - .4], [mx + .1, 1.27, mz - .4], 44],  // 1 Percy + the magnetron
  [L(3), [bx + .1, 1.65, bz + 3.4], [bx + .1, 1.62, bz + 3.0], [bx + .3, 1.4, bz - .6], [bx + .3, 1.42, bz - .6], 44],      // 2 he stood next to it
  [CANDY - .2, [cx, cy, cz + 1.9], [cx, cy, cz + 1.65], [cx, cy, cz], [cx, cy, cz], 42],                                   // 3 the candy bar melts
  [L(4), [PX + .15, 1.45, PZ + 1.4], [PX + .1, 1.4, PZ + 1.2], [PX, 1.15, PZ], [PX, 1.17, PZ], 40],                          // 4 popcorn
  [L(5), [mx - .1, 1.5, mz + 3.0], [mx - .1, 1.47, mz + 2.6], [mx - .2, 1.2, mz], [mx - .2, 1.22, mz], 44],    // 5 the egg bursts
  [L(6), [rx + .9, 1.45, rz + 4.2], [rx + .8, 1.42, rz + 3.7], [rx + .4, 1.2, rz], [rx + .4, 1.22, rz], 46],                 // 6 1947: the Radarange
  [L(7), [rx + 1.2, 1.45, rz + 4.8], [rx + 1.1, 1.42, rz + 4.4], [rx + .6, 1.4, rz - .3], [rx + .6, 1.45, rz - .3], 48],     // 7 six feet, 750 lb
  [L(8), [kx + .3, 1.45, kz + 5.0], [kx + .3, 1.43, kz + 4.5], [kx + .3, 1.2, kz], [kx + .3, 1.22, kz], 46],                 // 8 today, on your counter
  [L(9), [bx + .2, 1.6, bz + 4.0], [bx + .2, 1.58, bz + 3.4], [bx + .1, 1.35, bz - .5], [bx + .1, 1.37, bz - .5], 44],      // 9 lucky accident?
];
const TRANS = [null, 'whip', 'whip', 'whip', 'whip', 'whip', 'dark', 'whip', 'dark', 'whip'];
const MOOD = ['interior', 'interior', 'interior', 'interior', 'interior', 'interior', 'interior', 'interior', 'sunny', 'interior'];

const talk = t => ({ mouth: Math.sin(t * 13) > 0 ? 'o' : 'smile' });
function stage(t, k) {
  ALL.forEach(a => a.hide()); SET.cal(false);
  SET.hum(t, k <= 5 || k === 9);
  SET.pop(k === 0 ? clamp((t + .4) / 2.2) : k === 4 ? clamp((t - POPPED + .3) / 1.4) : k === 5 || k === 9 ? 1 : 0);
  SET.egg(k === 5 ? clamp((t - EGG) / (BURST - EGG + .3)) : 0);
  SET.choc(k === 3 ? clamp((t - CANDY) / (GOO - CANDY + .2)) : 0); SET.size(k === 7 ? (t > WEIGHED ? 1 : 0) : 0);
  if (k === 0) perc.at(bx + .1, 0, bz - .8).set({ arms: [{ x: -110, y: -150 }, { x: 110, y: -150 }], face: EXPR.shocked, look: -.3 });
  if (k === 1) perc.at(mx + .5, 0, mz - .55).set({ arms: [{ x: -110, y: -20 }, { x: 40, y: 150 }], face: t > MAGN ? EXPR.proud : { ...EXPR.happy, ...talk(t) }, look: -.5, flip: true });
  if (k === 2) perc.at(bx + .3, 0, bz - .8).set({ arms: [{ x: -40, y: 150 }, { x: 60, y: 60, bend: 30 }], face: t > GOO - .3 ? EXPR.horrified : EXPR.happy, look: .3 });
  if (k === 5) perc.at(mx + .1, 0, mz - .6).set({ arms: [{ x: -110, y: -150 }, { x: 40, y: 150 }], face: t > BURST - .1 ? EXPR.shocked : EXPR.suspicious, look: -.6, flip: true });
  if (k === 6 || k === 7) perc.at(rx + 1.0, 0, rz + .3).set({ arms: [{ x: -120, y: -100 }, { x: 40, y: 150 }], face: k === 7 ? EXPR.surprised : EXPR.proud, look: -.5, flip: true });
  if (k === 8) mom.at(kx + .6, 0, kz - .5).set({ arms: [{ x: -110, y: -60 }, { x: 40, y: 150 }], face: { ...EXPR.happy, ...(t < COUNTER ? talk(t) : {}) }, look: -.5, flip: true });
  if (k === 9) { perc.at(bx - .4, 0, bz - .8).set({ arms: [{ x: -40, y: 150 }, { x: 70, y: -80 }], face: t > SNACK - .3 ? EXPR.laugh : EXPR.happy, look: .4 });
    mate.at(bx + .7, 0, bz - .8).set({ arms: [{ x: -70, y: -80 }, { x: 40, y: 150 }], face: EXPR.laugh, look: -.4, flip: true }); }
}
function overlay(t, k) {
  O.hook('A MELTED CANDY BAR', 'INVENTED THE MICROWAVE', t, L(2) - .2);
  O.label('1945', 560, t, Y45, L(2) - .2, 110);
  O.label('PERCY SPENCER', 330, t, PERCY - .1, L(3) - .2, 80); O.tag('RAYTHEON', 440, t, RAY - .1, L(3) - .2, 70, '#ffd36a'); O.tag('MAGNETRON', 1500, t, MAGN - .2, L(3) - .2, 74, '#ff9a40');
  O.big('GOO!', 1500, GOO - .05, t, { size: 160, col: '#c87a3a', dur: L(4) - GOO });
  O.tag('TEST #2: POPCORN', 330, t, POPCORN - .3, L(5) - .2, 70, '#ffffff'); O.big('POP!', 520, POPPED, t, { size: 150, dur: .8 });
  O.tag('TEST #3: AN EGG', 330, t, EGG - .3, L(6) - .2, 70, '#ffffff'); O.stamp('SPLAT', 520, BURST, t, { size: 140, dur: L(6) - BURST - .2 });
  O.label('1947', 330, t, Y47 - .1, L(7) - .2, 110); O.tag('THE RADARANGE', 440, t, RADARANGE - .2, L(7) - .2, 80, '#ff8a6a');
  O.tag('TODAY', 330, t, TODAY - .1, L(9) - .2, 90, '#ffd36a');
  O.tag('LUCKY ACCIDENT…', 300, t, LUCKY - .1, DUR, 88, '#ffd36a'); O.tag('OR BEST SNACK BREAK?', 420, t, SNACK - .4, DUR, 78, '#7ad0ff');
  O.tag('COMMENT ↓', 540, t, HIST, DUR, 62, '#ffffff'); O.tag('SEND THIS TO A FRIEND WHO MICROWAVES EVERYTHING', 1560, t, HIST, DUR, 42, '#ffffff');
}
film({ S, F, ov, SHOTS, TRANS, MOOD, stage, overlay, actors: ALL, crowds: [],
  events: ev => {
    ev(0, 'pop'); ev(.4, 'pop'); ev(.7, 'pop'); ev(1.0, 'pop'); ev(1.3, 'pop'); ev(Y45, 'tick', { d: .6 }); ev(MICRO, 'sting'); ev(L(2), 'motor', { d: 4 }); ev(MAGN, 'beep'); ev(CANDY, 'drip', { d: 1 }); ev(GOO, 'boing');
    for (let i = 0; i < 6; i++) ev(POPPED + i * .2, 'pop'); ev(EGG, 'beep'); ev(BURST, 'boom', { d: .5 }); ev(Y47, 'tick', { d: .5 }); ev(RADARANGE, 'sting'); ev(POUNDS, 'stamp'); ev(TODAY, 'whoosh'); ev(COUNTER, 'ding');
    ev(LUCKY, 'pop'); ev(SNACK, 'pop');
  } });
