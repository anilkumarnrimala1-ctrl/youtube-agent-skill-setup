// main.js — "A carpenter solved the problem astronomers couldn't": John Harrison and the Longitude Prize (1714–1773).
import { makeStage } from './engine/world.js';
import { person, drawPerson, Actor, DRESS, EXPR } from './engine/stick.js';
import { timing, overlays, film, clamp, lerp, ease } from './engine/story.js';
import { buildSet, WS, BR } from './set.js';

const F = await timing(), { L, W, DUR } = F;
const S = makeStage(1080, 1920, {}); S.ticks = [];
S.dof.uniforms.aperture.value = .006; S.dof.uniforms.maxblur.value = .012;
const SET = buildSet(S); const ov = document.getElementById('ov').getContext('2d'), O = overlays(ov);
const P = c => new Actor(person(S), drawPerson, c);
const [wx, wz] = WS, [bx, bz] = BR;

// ——— cast ———
const capt = P({ ...DRESS.sailor, hat: 'bicorne', hatCol: '#1b2a4a', tunic: '#1b2a4a', moustache: '#5a3a22' });
const tar = P({ ...DRESS.sailor, beard: '#3a2a1c' });
const ast1 = P({ ...DRESS.scientist, hat: 'tall', hatCol: '#2a2a3a', hair: '#8a8478', glasses: 1 });
const ast2 = P({ ...DRESS.scientist, hat: null, hair: 'wild', hairCol: '#e8e4da', monocle: 1 });
const harY = P({ ...DRESS.worker, tunic: '#d8cba8', apron: '#8a6a4a', hat: null, hair: '#5a3a22' });
const harO = P({ ...DRESS.worker, tunic: '#d8cba8', coat: '#5a4a3a', hat: null, hair: '#e8e4da', glasses: 1 });
const lord1 = P({ ...DRESS.banker, hat: 'tall', hatCol: '#1b1714', monocle: 1, hair: '#e8e4da', shape: 'pear', wide: 170 });
const lord2 = P({ ...DRESS.priest, hair: '#8a8478', glasses: 1 });
const lord3 = P({ ...DRESS.mayor, hat: 'bicorne', hatCol: '#1b1714', beard: '#6a5a4a' });
const king = P({ ...DRESS.king });
const ALL = [capt, tar, ast1, ast2, harY, harO, lord1, lord2, lord3, king];

const SEA = W(1, 8), BRIT = W(1, 10), FORT = W(1, 13), Y1714 = W(2, 1), PRIZE = W(2, 3), TWENTY = W(2, 6), STARS = W(3, 7), CARP = W(3, 9), CLOCK = W(3, 15),
  COMPARE = W(4, 5), NOON = W(4, 8), GAP = W(4, 13), ROLL = W(5, 8), HARR = W(5, 10), FORTY = W(5, 13), COULD = W(5, 18), Y1761 = W(6, 1), SAILED = W(6, 4),
  LOST = W(6, 8), FIVE = W(6, 10), REFUSED = W(7, 3), KING = W(7, 7), MONEY = W(7, 13), EIGHTY = W(7, 17), OR = W(8, 3), JOB = W(8, 10);
const YEARS = [1730, 1735, 1740, 1745, 1750, 1755, 1759];

const SHOTS = [
  [0, [-1.5, 3.4, 19], [-1, 3, 16], [0, 4.6, 0], [0, 3.6, 0], 54],                                          // 0 a ship lost at sea
  [L(2), [bx, 2.3, bz + 2.6], [bx, 2.4, bz + 1.6], [bx, 2.4, bz - 3.3], [bx, 2.5, bz - 3.3], 44],                  // 1 the £20,000 notice
  [L(3), [3.2, 2.6, 5], [2.8, 2.4, 4.4], [-.3, 2.6, .2], [-.3, 2.8, .2], 48],                                    // 2 astronomers: the stars
  [CARP, [wx + .2, 1.8, wz + 3.2], [wx + .1, 1.75, wz + 2.6], [wx - .4, 1.4, wz - 2], [wx - .4, 1.45, wz - 2], 46],      // 3 a carpenter: a clock
  [L(4), [wx - .5, 1.7, wz + 1.5], [wx - .7, 1.7, wz + 1.5], [wx - 3.4, 1.7, wz + 1.5], [wx - 3.4, 1.7, wz + 1.5], 42],   // 4 two clocks = longitude
  [L(5), [2, 2.6, 7.5], [1.4, 2.4, 6.6], [0, 2.2, 0], [0, 2.2, 0], 50],                                           // 5 a rolling ship
  [HARR, [wx + .7, 1.8, wz + 3.4], [wx + .6, 1.75, wz + 2.8], [wx + .6, 1.6, wz - 2.5], [wx + .6, 1.6, wz - 2.5], 48],   // 6 forty years (YEAR flips)
  [L(6), [wx + .5, 1.7, wz + 1.5], [wx + .7, 1.7, wz + 1.5], [wx + 3.4, 1.7, wz + 1.5], [wx + 3.4, 1.7, wz + 1.5], 42],   // 7 the voyage to Jamaica
  [LOST - .1, [wx - 1.6, 1.95, wz - 1.6], [wx - 1.6, 1.95, wz - 1.9], [wx - 1.6, 1.9, wz - 3.25], [wx - 1.6, 1.9, wz - 3.25], 40],   // 8 SECONDS LOST: 5
  [L(7), [bx + .4, 1.9, bz + 4.6], [bx + .3, 1.85, bz + 4], [bx, 1.4, bz - 1.6], [bx, 1.45, bz - 1.6], 48],              // 9 the Board refuses
  [KING, [bx - 1, 1.8, bz + 4.4], [bx - 1, 1.75, bz + 3.8], [bx - 1, 1.4, bz], [bx - 1, 1.45, bz], 46],                  // 10 the King steps in
  [L(8), [wx - .2, 1.7, wz + 2.6], [wx - .3, 1.65, wz + 2.1], [wx - .6, 1.4, wz - 2], [wx - .6, 1.45, wz - 2], 44],      // 11 robbed or fair?
];
const TRANS = [null, 'whip', 'dark', 'whip', 'whip', 'whip', 'dark', 'whip', 'whip', 'dark', 'whip', 'dark'];
const MOOD = ['day', 'interior', 'night', 'interior', 'interior', 'storm', 'interior', 'interior', 'interior', 'interior', 'interior', 'memory'];

const talk = t => ({ mouth: Math.sin(t * 13) > 0 ? 'o' : 'smile' });
const cross = { arms: [{ x: 60, y: -40, bend: 60 }, { x: -60, y: -40, bend: -60 }] };
function stage(t, k) {
  ALL.forEach(a => a.hide());
  const deck = SET.shipAt(t, k === 5 ? .16 : .04);
  const pIdea = t < COMPARE ? .2 : t < GAP ? .5 : .9;
  SET.idea.set(k === 4 ? pIdea : 1); SET.route.set(clamp((t - SAILED) / (LOST - SAILED), 0, 1)); SET.lost.set(lerp(0, 5, ease(clamp((t - FIVE) / .5, 0, 1))));
  const yi = clamp(Math.floor((t - HARR) / ((L(6) - HARR) / YEARS.length)), 0, YEARS.length - 1), yu = ((t - HARR) / ((L(6) - HARR) / YEARS.length)) % 1;
  SET.cal.show(t < HARR ? YEARS[0] : YEARS[yi], YEARS[Math.max(0, yi - 1)], yi === 0 ? 1 : clamp(yu * 3, 0, 1));
  if (k === 0) { capt.at(...deck(-.6, .6)).set({ arms: [{ x: -60, y: -60, bend: -30 }, { x: 60, y: -60, bend: 30 }], props: ['binoc', null], face: t > SEA ? EXPR.nervous : EXPR.suspicious, look: .8 });
    tar.at(...deck(1.4, .7)).set({ arms: [{ x: -150, y: -90 }, { x: 150, y: -90 }], face: { ...EXPR.surprised, sweat: 1 }, look: -.4 }); }
  if (k === 1) lord1.at(bx - 1.1, 0, bz - 1.9).set({ arms: [{ x: -40, y: 150 }, { x: 140, y: -140 }], face: t > TWENTY ? { ...EXPR.proud, ...talk(t) } : EXPR.smug, look: .7 });
  if (k === 2) { ast1.at(...deck(-1, .4)).set({ arms: [{ x: -50, y: -130, bend: -30 }, { x: 50, y: -130, bend: 30 }], props: ['binoc', null], face: EXPR.proud, look: .5 });
    ast2.at(...deck(.6, .6)).set({ arms: [{ x: -40, y: 150 }, { x: 140, y: -170 }], face: { ...EXPR.smug, ...talk(t) }, look: -.4 }); }
  if (k === 3) harY.at(wx - .1, 0, wz - 1.3).set({ arms: [{ x: -40, y: 150 }, { x: -140, y: -90 }], face: t > CLOCK - .2 ? { ...EXPR.determined, ...talk(t) } : EXPR.suspicious, look: -.6 });
  if (k === 5) { tar.f.roll = Math.sin(t * .9) * .25; tar.at(...deck(.4, .6)).set({ arms: [{ x: -150, y: -60 }, { x: 150, y: -110 }], face: { ...EXPR.dizzy, sweat: 1 }, look: 0 }); }
  else tar.f.roll = 0;
  if (k === 6) harY.at(wx - .2, 0, wz - 1.3).set({ arms: [{ x: -110, y: -10 }, { x: 110, y: -80 + Math.abs(Math.sin(t * 7)) * 90 }], props: [null, 'axe'], face: t > COULD ? EXPR.proud : EXPR.determined, look: -.3, still: 0 });
  if (k === 9) { [[lord1, -1.4], [lord2, 0], [lord3, 1.4]].forEach(([a, x]) => a.at(bx + x, 0, bz - 2.3).set({ ...cross, face: x ? EXPR.deadpan : EXPR.suspicious, look: 0 }));
    harO.at(bx + .1, 0, bz - .3).set({ arms: [{ x: -150, y: -50 }, { x: 150, y: -50 }], face: t > REFUSED ? EXPR.sad : { ...EXPR.nervous, ...talk(t) }, look: 0 }); }
  if (k === 10) { king.at(bx - 2.2, 0, bz - .6).set({ arms: [{ x: -40, y: 150 }, { x: 160, y: -60 }], face: { ...EXPR.determined, ...talk(t) }, look: .5 });
    harO.at(bx - .2, 0, bz - .2).set(t > MONEY ? { arms: [{ x: -150, y: -150 }, { x: 150, y: -150 }], props: [null, 'cash'], face: EXPR.laugh, look: -.3 }
      : { arms: [{ x: -40, y: 150 }, { x: 40, y: 150 }], face: EXPR.surprised, look: -.5 }); }
  if (k === 11) harO.at(wx - .2, 0, wz - 1.2).set({ arms: [{ x: -40, y: 150 }, { x: -120, y: -40 }], face: t > OR ? EXPR.suspicious : EXPR.sad, look: -.4 });
}

function overlay(t, k) {
  O.hook('LOST AT SEA', 'THE £20,000 PROBLEM', t, L(2) - .1);
  O.tag('“THE STARS”', 330, t, STARS - .1, CARP, 100, '#9fd4ff');
  O.label('JOHN HARRISON · CARPENTER', 330, t, W(3, 11), L(4), 56);
  O.tag('40+ YEARS', 330, t, FORTY, L(6), 100, '#ffd36a');
  O.stamp('REFUSED', 520, REFUSED + .1, t, { size: 140, col: '#d8302a', dur: KING - REFUSED - .1 });
  O.tag('AGE 80', 330, t, EIGHTY - .1, L(8), 100, '#ffd36a');
  O.tag('ROBBED…', 300, t, W(8, 2), DUR, 100, '#ff8a4a'); O.tag('OR FAIR?', 420, t, OR, DUR, 100, '#7ad0ff'); O.tag('COMMENT ↓', 540, t, JOB, DUR, 66, '#ffffff');
}

film({ S, F, ov, SHOTS, TRANS, MOOD, stage, overlay, actors: ALL,
  events: ev => {
    ev(0, 'sea', { d: L(2) }); ev(SEA, 'creak', { d: 1.5 }); ev(FORT, 'ding');
    ev(L(2), 'paper'); ev(TWENTY, 'sting'); ev(L(3), 'night', { d: CARP - L(3) }); ev(CARP, 'tick', { d: L(4) - CARP });
    ev(L(4), 'paper'); ev(COMPARE, 'pop'); ev(GAP, 'ding');
    ev(L(5), 'sea', { d: HARR - L(5) }); ev(ROLL, 'creak', { d: 1.2 }); for (let x = HARR; x < L(6) - .2; x += .45) ev(x, 'stamp');
    ev(L(6), 'paper'); ev(SAILED, 'sea', { d: 1.5 }); ev(FIVE, 'ding'); ev(LOST, 'tick', { d: 1.4 });
    ev(REFUSED, 'stamp'); ev(KING, 'horn'); ev(MONEY, 'pop'); ev(EIGHTY, 'sting'); ev(OR, 'pop'); ev(JOB, 'pop');
  } });
