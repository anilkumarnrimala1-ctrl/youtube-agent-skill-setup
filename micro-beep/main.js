// main.js — meme story: "Me at 3 AM, stopping the microwave at 0:01" — silent mode, Mom, frozen-lava pizza, five beeps.
import { makeStage } from './engine/world.js';
import { person, drawPerson, Actor, EXPR } from './engine/stick.js';
import { timing, overlays, film, clamp } from './engine/story.js';
import { buildSet, MW, DOOR } from './set.js';

const F = await timing(), { L, W, DUR } = F;
const S = makeStage(1080, 1920, {}); S.ticks = [];
S.dof.uniforms.aperture.value = .005; S.dof.uniforms.maxblur.value = .01;
const SET = buildSet(S); const ov = document.getElementById('ov').getContext('2d'), O = overlays(ov);
const P = c => new Actor(person(S), drawPerson, c);
const me = P({ tunic: '#6a5a9a', hood: 1, hair: 'messy', hairCol: '#2a1a12', persona: 'dopey' });
const mom = P({ tunic: '#e86a8a', pattern: 'dots', hair: 'bun', hairCol: '#3a2418', persona: 'grumpy' });
const ALL = [me, mom];
const [mx, my, mz] = MW, [dx, , dz] = DOOR;

const AM = W(1, 3), MICRO = W(1, 6), ONE = W(1, 10), BEEP2 = W(2, 2), LOUD = W(2, 5), EARTH = W(2, 8), TWO = W(3, 0), PIZZA = W(3, 3), SILENT = W(3, 4), THREE = W(4, 0), TWOs = W(4, 1), OPEN = W(4, 3),
  NINJA = W(4, 8), LIGHT = W(5, 3), ON5 = W(5, 5), MOM = W(5, 7), WHY = W(6, 0), FINISH = W(6, 5), BITE = W(7, 3), FROZEN = W(7, 4), LAVA = W(7, 8), PUT = W(8, 2), BEEPS = W(8, 8), FIVE = W(8, 9),
  DO = W(9, 0), ONE9 = W(9, 5), OR = W(9, 7), BEEP9 = W(9, 10);
const mmss = s => `${Math.floor(s / 60)}:${String(Math.max(0, Math.floor(s % 60))).padStart(2, '0')}`;

const wide = (t0, z = 3.9) => [t0, [0, 1.6, z], [0, 1.58, z - .4], [0, 1.2, -2], [0, 1.22, -2], 46];
const SHOTS = [
  [0, [.55, 1.45, 1.7], [.5, 1.43, 1.35], [.55, 1.2, -2], [.55, 1.22, -2], 44],                                    // 0 me stopping it at 0:01
  [L(2), [mx + .3, my + .08, mz + 1.15], [mx + .28, my + .08, mz + 1.0], [mx + .2, my + .04, mz], [mx + .2, my + .04, mz], 40], // 1 the LED of doom
  [L(3), [.4, 1.5, 2.0], [.4, 1.48, 1.7], [.4, 1.2, -2], [.4, 1.22, -2], 44],                                       // 2 pizza in, silent mode
  [L(4), [.65, 1.4, 1.9], [.62, 1.38, 1.65], [.5, 1.2, -2], [.5, 1.22, -2], 42],                                    // 3 3…2… ninja
  wide(L(5)),                                                                                                       // 4 the light: Mom
  [L(6), [-.85, 1.55, 1.3], [-.85, 1.53, 1.05], [-.85, 1.42, -1.55], [-.85, 1.44, -1.55], 42],                      // 5 "why didn't you let it finish?"
  [L(7), [.85, 1.5, 2.0], [.85, 1.48, 1.75], [.85, 1.38, -1.6], [.85, 1.4, -1.6], 42],                              // 6 frozen + lava
  wide(L(8), 4.1), wide(L(9), 3.9),
];
const TRANS = [null, 'whip', 'whip', 'whip', null, 'whip', 'whip', 'whip', 'dark'];
const MOOD = ['night', 'night', 'night', 'night', 'interior', 'interior', 'interior', 'interior', 'interior'];

const talk = t => ({ mouth: Math.sin(t * 13) > 0 ? 'o' : 'smile' });
const atMW = (o) => me.at(.85, 0, -1.6).set({ look: -.6, flip: true, ...o });
function stage(t, k) {
  ALL.forEach(a => a.hide());
  const lit = k >= 5 || (k === 4 && t > ON5 - .15); SET.light(lit);
  let running = false, door = 0, led = '';
  if (k === 0) { running = t < ONE; led = t < ONE ? mmss(4 - t * (3 / ONE)) : '0:01'; atMW({ arms: [{ x: -100, y: 0, bend: 10 }, { x: 40, y: 150 }], face: t > ONE - .2 ? EXPR.smug : EXPR.suspicious }); }
  if (k === 1) { running = true; led = '0:01'; }
  if (k === 2) { const u = t - PIZZA; running = u > 0; led = u > 0 ? mmss(120 - u) : '2:00'; door = u > 0 ? 0 : 1; SET.slice(u <= 0);
    atMW({ arms: [{ x: -100, y: 10 }, { x: 40, y: 150 }], face: t > SILENT ? EXPR.smug : EXPR.happy }); }
  else SET.slice(k === 6);
  if (k === 3) { const n = t < TWOs ? 3 : t < OPEN ? 2 : 2; running = t < OPEN; led = '0:0' + n; door = clamp((t - OPEN) / .3);
    atMW({ arms: t < OPEN ? [{ x: -100, y: 0, bend: 10 }, { x: 60, y: -120, bend: -40 }] : [{ x: -120, y: 30 }, { x: 120, y: -140, bend: -60 }], face: t > NINJA - .3 ? EXPR.smug : EXPR.suspicious, legs: t > OPEN ? [{ x: -30 }, { x: 40 }] : undefined }); }
  if (k === 4) { led = '0:02'; door = 1; atMW({ arms: [{ x: -120, y: 30 }, { x: 40, y: 150 }], face: t > MOM - .3 ? EXPR.horrified : t > ON5 ? EXPR.shocked : EXPR.smug, look: t > ON5 ? -1 : -.6 });
    if (t > ON5 - .1) mom.at(dx, 0, dz).set({ arms: [{ x: -40, y: 150 }, { x: 110, y: 0 }], face: EXPR.grumpy, look: .6 }); }
  if (k === 5) mom.at(dx, 0, dz).set({ arms: [{ x: -110, y: -60, bend: 40 }, { x: 110, y: -60, bend: -40 }], face: { ...EXPR.furious, ...(t < FINISH + .3 ? talk(t) : {}) }, look: .2 });
  if (k === 6) { door = 1; led = '0:02'; me.at(.85, 0, -1.6).set({ arms: [{ x: -60, y: -80, bend: 80 }, { x: 40, y: 150 }], props: ['bread', null], face: t > LAVA ? { ...EXPR.shocked, mouth: 'gasp' } : t > FROZEN ? EXPR.nervous : EXPR.happy, look: 0 }); }
  if (k === 7) { const u = t - BEEPS; running = u < 0; led = u < 0 ? mmss(Math.max(0, 2 - (t - PUT) * 2)) : 'END'; atMW({ arms: [{ x: -110, y: -150, bend: 60 }, { x: 110, y: -150, bend: -60 }], face: u > 0 ? EXPR.horrified : EXPR.nervous, look: .3 });
    mom.at(dx, 0, dz).set({ arms: [{ x: -40, y: 150 }, { x: 60, y: -150, bend: 80 }], face: EXPR.deadpan, look: .6 }); }
  if (k === 8) { led = 'END'; atMW({ arms: [{ x: -40, y: 150 }, { x: 110, y: -40 }], face: EXPR.laugh, look: .1, flip: false });
    mom.at(dx, 0, dz).set({ arms: [{ x: -110, y: -60, bend: 40 }, { x: 110, y: -60, bend: -40 }], face: EXPR.deadpan, look: .6 }); }
  SET.run(running, t); SET.door(door); SET.led(led);
}
function overlay(t, k) {
  O.hook('ME AT 3 AM', 'STOPPING IT AT 0:01', t, L(2) - .2);
  O.big('LOUDEST SOUND ON EARTH', 1500, LOUD - .2, t, { size: 62, col: '#ff6a5a', dur: L(3) - LOUD });
  O.tag('SILENT MODE: ON', 330, t, SILENT - .1, L(4) - .2, 84, '#7ad0ff');
  O.big('NINJA', 520, NINJA - .2, t, { size: 150, col: '#ffffff', dur: L(5) - NINJA });
  O.big('MOM.', 520, MOM - .05, t, { size: 170, col: '#ff8a6a', dur: L(6) - MOM });
  O.tag('"WHY DIDN\'T YOU LET IT FINISH?"', 330, t, WHY - .1, L(7) - .2, 60, '#ffffff');
  O.tag('FROZEN MIDDLE', 330, t, FROZEN - .1, L(8) - .2, 80, '#9ad8ff'); O.tag('LAVA EDGES', 450, t, LAVA - .1, L(8) - .2, 80, '#ff6a3a');
  for (let i = 0; i < 5; i++) O.big('BEEP', 420 + i * 150, BEEPS + i * .35, t, { size: 110 - i * 4, col: '#4aff7a', dur: L(9) - BEEPS - i * .35 });
  O.tag('STOP IT AT 0:01…', 300, t, DO - .1, DUR, 84, '#ffd36a'); O.tag('OR LET IT BEEP?', 420, t, OR - .3, DUR, 84, '#7ad0ff');
  O.tag('COMMENT ↓', 540, t, BEEP9, DUR, 62, '#ffffff'); O.tag('SEND THIS TO SOMEONE WHO STOPS IT AT 0:01', 1560, t, BEEP9, DUR, 42, '#ffffff');
}
film({ S, F, ov, SHOTS, TRANS, MOOD, stage, overlay, actors: ALL, crowds: [],
  events: ev => {
    ev(0, 'motor', { d: ONE }); ev(ONE, 'pop'); ev(L(2), 'beep'); ev(LOUD, 'sting'); ev(PIZZA, 'creak'); ev(PIZZA + .3, 'motor', { d: 2 }); ev(THREE, 'tick', { d: .5 }); ev(TWOs, 'tick', { d: .5 }); ev(OPEN, 'whoosh');
    ev(ON5 - .1, 'stamp'); ev(MOM, 'sting'); ev(BITE, 'gulp'); ev(FROZEN, 'wind', { d: .8 }); ev(LAVA, 'fire', { d: .8 }); ev(PUT, 'motor', { d: .8 });
    for (let i = 0; i < 5; i++) ev(BEEPS + i * .35, 'beep'); ev(DO, 'pop'); ev(OR, 'pop');
  } });
