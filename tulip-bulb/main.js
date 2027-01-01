// main.js — "A flower that cost a house": tulip mania, Amsterdam/Haarlem, 1637.
import * as THREE from 'three';
import { makeStage } from './engine/world.js';
import { person, drawPerson, Actor, EXPR, walk } from './engine/stick.js';
import { timing, overlays, film, clamp } from './engine/story.js';
import { buildSet, TABLE, TULIP, BAL, CHART, TAVERN, GRAND } from './set.js';

const F = await timing(), { L, W, DUR } = F;
const S = makeStage(1080, 1920, {}); S.ticks = [];
S.dof.uniforms.aperture.value = .005; S.dof.uniforms.maxblur.value = .01;
const SET = buildSet(S); const ov = document.getElementById('ov').getContext('2d'), O = overlays(ov);
const Pp = c => new Actor(person(S), drawPerson, c);
const DUTCH = { tunic: '#1f1f26', collar: '#fbfbf5', placket: false, hat: 'tall', hatCol: '#1b1714', boot: '#111' };
const seller = Pp({ ...DUTCH, moustache: '#6a4a2a', beard: '#6a4a2a', persona: 'smug' });
const buyers = [Pp({ ...DUTCH, tunic: '#5a2a3a', persona: 'cheery' }), Pp({ tunic: '#2a4a3a', collar: '#fbfbf5', hair: 'long', hairCol: '#8a5a2a', skirt: '#1f1f26', persona: 'cheery' }),
  Pp({ ...DUTCH, tunic: '#3a3a5a', hat: 'boater', hatCol: '#1b1714', moustache: '#2a1a10', persona: 'dopey' }), Pp({ ...DUTCH, tunic: '#6a4a2a', glasses: 1, persona: 'smug' })];
const ALL = [seller, ...buyers];
const [tx, , tz] = TABLE, [ux, , uz] = TULIP, [bx, , bz] = BAL, [cx, cy, cz] = CHART, [vx, , vz] = TAVERN, [gx, , gz] = GRAND;

const Y1637 = W(1, 1), FLOWER = W(1, 3), BULB = W(1, 4), HOUSE1 = W(1, 10), AMS = W(1, 12), TULIPS = W(2, 0), HOLL = W(2, 4), EVERY = W(2, 6), RARE = W(2, 9), STRIPED = W(2, 10),
  SEMPER = W(3, 4), RED = W(3, 6), WHITE = W(3, 8), FLAMES = W(3, 10), TRADED = W(4, 1), TAVERNS = W(4, 4), PROM = W(4, 9), PAPER = W(4, 11), DBL1 = W(5, 1), DBL2 = W(5, 3), TEN = W(5, 10), GUILD = W(5, 12),
  REP = W(6, 0), GHOUSE = W(6, 6), CANAL = W(6, 9), FEB = W(7, 2), HAAR = W(7, 5), NOBODY = W(7, 6), BUY = W(7, 10), CRASH = W(8, 1), DAYS = W(8, 3), NOTHING = W(8, 8), PAID = W(9, 3), SOLD = W(9, 10), TIME = W(9, 14);

const SHOTS = [
  [0, [tx + .3, 1.25, tz + 1.5], [tx + .2, 1.15, tz + 1.15], [tx, .95, tz], [tx, .95, tz], 40],                  // 0 one bulb
  [HOUSE1 - .25, [bx, 1.15, bz + 4.4], [bx, 1.1, bz + 4.0], [bx, .95, bz], [bx, .95, bz], 48],          // 1 = a house (balance level)
  [L(2), [ux + 2.2, 1.9, uz + 5.2], [ux + 1.8, 1.8, uz + 4.6], [ux, 1.1, uz], [ux, 1.1, uz], 50],                  // 2 everyone wants a striped one
  [L(3), [ux + .15, 1.55, uz + 1.1], [ux + .1, 1.5, uz + .85], [ux, 1.48, uz], [ux, 1.5, uz], 36],                 // 3 Semper Augustus
  [L(4), [vx - 2.4, 2.0, vz + 9.2], [vx - 2.2, 1.9, vz + 8.4], [vx - .9, 1.8, vz + 1.5], [vx - .9, 1.8, vz + 1.5], 50],   // 4 traded in taverns
  [L(5), [cx - 1.1, cy, cz + 2.9], [cx - 1.0, cy, cz + 2.6], [cx, cy, cz], [cx, cy, cz], 50],                      // 5 prices double
  [L(6), [gx + 2.5, 1.6, gz + 9], [gx + 2.2, 1.8, gz + 8.2], [gx, 4.2, gz - 2.4], [gx, 4.4, gz - 2.4], 52],           // 6 a grand canal house
  [L(7), [tx + 2.4, 1.8, tz + 5.4], [tx + 2.0, 1.7, tz + 4.8], [tx, 1.0, tz], [tx, 1.0, tz], 50],                  // 7 Haarlem: nobody came
  [L(8), [cx - 1.1, cy, cz + 2.9], [cx - 1.0, cy, cz + 2.6], [cx, cy, cz], [cx, cy, cz], 50],                      // 8 the crash
  [L(9), [tx + .45, 1.5, tz + 3.0], [tx + .4, 1.45, tz + 2.5], [tx + .4, 1.3, tz], [tx + .4, 1.3, tz], 44],                // 9 would you?
];
const TRANS = [null, 'whip', 'dark', 'whip', 'dark', 'whip', 'whip', 'dark', 'whip', 'dark'];
const MOOD = ['golden', 'golden', 'sunny', 'golden', 'golden', 'day', 'golden', 'dusk', 'dusk', 'dusk'];

const talk = t => ({ mouth: Math.sin(t * 13) > 0 ? 'o' : 'smile' });
function stage(t, k) {
  ALL.forEach(a => a.hide()); SET.show('ch', k === 5 || k === 8); SET.tulipSway(t); SET.tip(0);
  if (k === 5) SET.chart(clamp((t - L(5)) / (GUILD - L(5) + .3)) * .5);
  if (k === 8) SET.chart(.5 + clamp((t - CRASH + .2) / (DAYS - CRASH + .6)) * .5);
  if (k === 1) SET.tip(.35 * Math.max(0, 1 - (t - HOUSE1 + .1) / .8) * Math.cos((t - HOUSE1) * 9) * (t > HOUSE1 - .1 ? 1 : 0));
  if (k === 0) seller.at(tx + .95, 0, tz - .2).set({ arms: [{ x: -110, y: -40 }, { x: 40, y: 150 }], face: { ...EXPR.smug, ...talk(t) }, look: -.7, flip: true });
  if (k === 2) { buyers.forEach((b, i) => { const u = clamp((t - EVERY + .3 - i * .15) / 1.2), x0 = ux + 4 + i * .8, x1 = ux + .9 + i * .55;
      b.at(x0 + (x1 - x0) * u, 0, uz + .3 + (i % 2) * .5).set(u < 1 ? walk(t * 9 + i, 1, { face: EXPR.happy, flip: true }) : { arms: [{ x: -120, y: -60 }, { x: 40, y: 150 }], face: t > STRIPED ? EXPR.surprised : EXPR.happy, look: -.7, flip: true }); });
    seller.at(ux - .9, 0, uz + .3).set({ arms: [{ x: -40, y: 150 }, { x: 100, y: -40 }], face: EXPR.proud, look: .6 }); }
  if (k === 4) { const swap = t > PROM - .2; [[seller, vx - 2.6, 1], [buyers[0], vx - 1.2, -1], [buyers[2], vx - .2, 1], [buyers[3], vx + 1.1, -1]].forEach(([a, x, sd], i) =>
      a.at(x, 0, vz + 2.4 + (i % 2) * .4).set({ arms: [{ x: -50, y: 150 }, { x: 100 * sd * (sd > 0 ? 1 : -1), y: -50 + Math.sin(t * 3 + i) * 10 }], props: [null, (i + (swap ? 1 : 0)) % 2 ? 'scroll' : 'cash'], face: { ...(i % 2 ? EXPR.happy : EXPR.smug), ...talk(t + i) }, look: sd * .6, flip: sd < 0 })); }
  if (k === 6) { const u = clamp((t - L(6)) / 2.4); buyers[0].at(gx + 1.6 - u * 1.4, 0, gz + 2.2).set(u < 1 ? walk(t * 8, 1, { face: EXPR.happy, look: -.4, flip: true, props: [null, 'sack'] }) : { arms: [{ x: -100, y: -150 }, { x: 40, y: 150 }], props: [null, 'sack'], face: EXPR.laugh, look: -.3, flip: true }); }
  if (k === 7) seller.at(tx + .95, 0, tz - .2).set({ arms: [{ x: -60, y: 60, bend: 20 }, { x: 40, y: 150 }], face: t > NOBODY + .3 ? EXPR.nervous : EXPR.smug, look: t > NOBODY ? Math.sin(t * 2) : -.5, flip: true });
  if (k === 9) seller.at(tx + .55, 0, tz - .1).set({ arms: [{ x: -100, y: -60 }, { x: 40, y: 150 }], face: t > SOLD ? EXPR.sad : EXPR.crying, look: -.4, flip: true });
}

function overlay(t, k) {
  O.hook('ONE FLOWER BULB', '= ONE HOUSE', t, L(2) - .2);
  O.label('1637', 520, t, Y1637, HOUSE1 - .3, 110);
  O.label('AMSTERDAM', 330, t, AMS - .1, L(2) - .2, 90);
  O.tag('EVERYONE WANTED ONE', 330, t, EVERY - .1, L(3) - .2, 72, '#ffffff'); O.tag('THE STRIPED ONES', 430, t, STRIPED - .1, L(3) - .2, 72, '#ff6a7a');
  O.label('SEMPER AUGUSTUS', 330, t, SEMPER - .1, L(4) - .2, 80);
  O.tag('TRADED IN TAVERNS', 330, t, TAVERNS - .2, L(5) - .2, 72, '#ffd36a'); O.tag('JUST PROMISES ON PAPER', 430, t, PROM - .1, L(5) - .2, 64, '#ffffff');
  O.big('×2', 520, DBL1 - .05, t, { size: 200, col: '#5adc6a', dur: DBL2 - DBL1 }); O.big('×2', 520, DBL2 - .05, t, { size: 240, col: '#5adc6a', dur: TEN - DBL2 - .1 });
  O.big('ƒ10,000', 520, TEN - .1, t, { size: 180, col: '#ffe14a', dur: L(6) - TEN });
  O.tag('REPORTEDLY', 330, t, REP - .1, L(7) - .2, 64, '#ffffff'); O.tag('= A CANAL HOUSE', 430, t, GHOUSE - .1, L(7) - .2, 80, '#ffd36a');
  O.label('HAARLEM · FEB 1637', 330, t, FEB - .1, L(8) - .2, 72); O.tag('NOBODY CAME', 450, t, NOBODY, L(8) - .2, 90, '#ff8a4a');
  O.stamp('WORTHLESS', 560, NOTHING - .1, t, { size: 150, dur: L(9) - NOTHING });
  O.tag('PAY A HOUSE…', 300, t, PAID - .1, DUR, 96, '#ffd36a'); O.tag('OR SELL IN TIME?', 420, t, SOLD - .1, DUR, 90, '#7ad0ff'); O.tag('COMMENT ↓', 540, t, SOLD + .6, DUR, 66, '#ffffff');
}

film({ S, F, ov, SHOTS, TRANS, MOOD, stage, overlay, actors: ALL,
  events: ev => {
    ev(Y1637, 'tick', { d: .6 }); ev(BULB, 'pop'); ev(HOUSE1, 'creak'); ev(AMS, 'sting'); ev(EVERY, 'crowd', { d: 2 }); ev(STRIPED, 'ding'); ev(SEMPER, 'sting'); ev(TAVERNS, 'crowd', { d: 2.5 });
    ev(PAPER, 'paper'); ev(DBL1, 'ding'); ev(DBL2, 'ding'); ev(TEN, 'stamp'); ev(GHOUSE, 'pop'); ev(HAAR, 'wind', { d: 2.5 }); ev(NOBODY, 'tick', { d: 1.5 }); ev(CRASH, 'boom'); ev(NOTHING, 'stamp'); ev(PAID, 'pop'); ev(SOLD, 'pop');
  } });
