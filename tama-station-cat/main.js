// main.js — "A cat saved a railway": Tama, stationmaster of Kishi Station, Wakayama, 2007–2015.
import { makeStage } from './engine/world.js';
import { person, drawPerson, Actor, DRESS, EXPR, walk } from './engine/stick.js';
import { timing, overlays, film, clamp } from './engine/story.js';
import { buildSet, PY, GATE, CHART, SHRINE } from './set.js';
import { pet, drawCat } from './animals.js';

const F = await timing(), { L, W, DUR } = F;
const S = makeStage(1080, 1920, {}); S.ticks = [];
S.dof.uniforms.aperture.value = .005; S.dof.uniforms.maxblur.value = .01;
const SET = buildSet(S); const ov = document.getElementById('ov').getContext('2d'), O = overlays(ov);
const P = c => new Actor(person(S), drawPerson, c), A = (c = {}) => new Actor(pet(S), (g, c0, p) => drawCat(g, { ...c0, ...p }), c);
const [gx, , gz] = GATE, [chx, , chz] = CHART, [mx, , mz] = SHRINE, SX = gx + 1.1, SY = PY + .4, SZ = gz + .1, CS = .72;   // the cat's stool

// ——— cast ———
const tama = A(), nitama = A();
const boss = P({ tunic: '#2c2c3a', pattern: 'suit', tie: '#2a4a8a', glasses: 1, hair: 'side', hairCol: '#1b1714', persona: 'cheery' });
const pal = [{ tunic: '#e8a0b0', hair: 'long', hairCol: '#1b1714', skirt: '#2c4a7a' }, { tunic: '#4a8a5a', hat: 'cap', hatCol: '#f2c430', hair: 'short', hairCol: '#1b1714' },
  { tunic: '#f4f2ea', tie: '#c8302a', hair: 'side', hairCol: '#1b1714', glasses: 1 }, { tunic: '#7a5ac8', hair: 'bob', hairCol: '#3a2a1a', skirt: '#2a2a2e' }];
const ppl = pal.map((c, i) => P({ ...c, persona: ['cheery', 'dopey', 'smug', 'cheery'][i] }));
const ALL = [tama, nitama, boss, ...ppl];

const CAT = W(1, 10), NOSTAFF = W(2, 12), TAMA = W(3, 8), STATION = W(4, 5), HAT = W(4, 6), TAG = W(4, 8), SALARY = W(4, 11), GREET = W(5, 4),
  TOUR = W(6, 0), RIDERS = W(6, 6), SEVENTEEN = W(6, 8), BILLION = W(7, 7), DIED = W(8, 2), FUNERAL = W(8, 9), ANOTHER = W(8, 10), BOSS = W(9, 8);

const SHOTS = [
  [0, [2.4, 2.0, 2.2], [2.0, 1.9, 1.6], [-5, 1.7, -5.2], [-5, 1.7, -5.2], 50],                                      // 0 the little station, a train pulls in
  [CAT - .2, [SX, 1.5, SZ + 1.9], [SX, 1.45, SZ + 1.5], [SX, 1.25, SZ], [SX, 1.25, SZ], 40],                       // 1 a cat saved it
  [L(2), [chx, 2.1, chz + 3.5], [chx, 2.1, chz + 3.0], [chx, 2.15, chz], [chx, 2.15, chz], 46],                   // 2 passengers falling
  [NOSTAFF - .4, [gx - 1, 1.9, 4.2], [gx - 1, 1.8, 3.4], [gx - 1, 1.5, gz], [gx - 1, 1.5, gz], 46],                // 3 no staff
  [L(3), [SX + .5, 1.5, SZ + 2.6], [SX + .4, 1.4, SZ + 2.0], [SX - .3, 1.2, SZ], [SX - .3, 1.2, SZ], 44],          // 4 a stray calico by the gate
  [L(4), [SX + .5, 1.6, SZ + 5.4], [SX + .5, 1.55, SZ + 4.6], [SX + .5, 1.3, SZ], [SX + .5, 1.3, SZ], 46],      // 5 made stationmaster
  [L(5), [SX - .4, 1.5, SZ + 4.8], [SX - .4, 1.45, SZ + 4.2], [SX - .4, 1.25, SZ], [SX - .4, 1.25, SZ], 44],       // 6 greeting passengers
  [L(6), [SX, 1.9, SZ + 6], [SX, 1.8, SZ + 5.2], [SX, 1.55, SZ], [SX, 1.55, SZ], 46],                               // 7 tourists
  [RIDERS - .2, [chx, 2.1, chz + 3.5], [chx, 2.1, chz + 3.0], [chx, 2.15, chz], [chx, 2.15, chz], 46],             // 8 +17%
  [L(7), [1, 4.2, 10], [1.5, 3.6, 8.4], [-3, 1, -4.5], [-2, 1, -4.5], 50],                                         // 9 a billion yen
  [L(8), [mx, 1.7, mz + 5.6], [mx, 1.6, mz + 4.7], [mx, 1.3, mz], [mx, 1.3, mz], 46],                             // 10 the funeral
  [ANOTHER - .2, [SX, 1.5, SZ + 1.9], [SX, 1.45, SZ + 1.5], [SX, 1.25, SZ], [SX, 1.25, SZ], 40],                  // 11 another cat took the job
  [L(9), [SX + .5, 1.6, SZ + 5.4], [SX + .5, 1.55, SZ + 4.7], [SX + .5, 1.3, SZ], [SX + .5, 1.3, SZ], 46],      // 12 cat or boss?
];
const TRANS = [null, 'whip', 'dark', 'whip', 'dark', 'whip', 'whip', 'dark', 'whip', 'dark', 'dark', 'whip', 'dark'];
const MOOD = ['day', 'day', 'day', 'day', 'day', 'day', 'day', 'day', 'day', 'golden', 'dusk', 'memory', 'day'];

const talk = t => ({ mouth: Math.sin(t * 13) > 0 ? 'o' : 'smile' });
function stage(t, k) {
  ALL.forEach(a => a.hide());
  SET.memorial(k === 10);
  SET.chart(k === 2 ? clamp((t - L(2)) / 3) * .5 : k === 8 ? .5 + clamp((t - RIDERS) / 1.2) * .5 : 0);
  SET.train(k === 0 ? -40 + clamp(t / 3.2) ** .5 * 31 : k === 9 ? -6 + (t - L(7)) * 3 : null);
  const capped = k === 1 || k >= 6 || (k === 5 && t > STATION);
  if ([1, 4, 5, 6, 7, 12].includes(k)) tama.at(SX, SY, SZ, CS).set({ cap: capped, tag: capped && (k !== 5 || t > TAG), tail: t, bow: k === 6 ? Math.max(0, Math.sin(t * 3)) : 0,
    meow: k === 7 && Math.sin(t * 4) > .7 ? .6 : 0, blink: k === 4 && t < TAMA, happy: k === 12 && t > BOSS });
  if (k === 0) tama.at(SX, SY, SZ, CS).set({ cap: true, tag: true, tail: t });
  if (k === 5 || k === 12) boss.at(SX + 1.0, PY, SZ + .1).set(k === 5
    ? { arms: [{ x: -40, y: 150 }, { x: -150, y: t < STATION ? -40 : 40, bend: -30 }], face: { ...EXPR.happy, ...talk(t) }, look: -.8, flip: true, lean: -.15 }
    : { arms: [{ x: -40, y: 150 }, { x: -100, y: -60, bend: -30 }], face: t > BOSS - .2 ? EXPR.embarrassed : EXPR.proud, look: -.6, flip: true });
  if (k === 6) ppl.slice(0, 3).forEach((a, i) => { const x = SX + 2.2 - ((t - L(5)) * 1.2 + i * 1.1) % 4.4; a.at(x, PY, SZ - .7 - i * .25).set(walk(t * 9 + i, 1, { face: x < SX + .6 && x > SX - .6 ? EXPR.happy : EXPR.neutral, look: -.6, flip: true })); });
  if (k === 7) [[-.75, 0], [.75, 1], [-1.3, 2], [1.3, 3]].forEach(([dx, i]) => ppl[i].at(SX + dx, PY, SZ + (i > 1 ? -.3 : .5)).set({ arms: [{ x: -40, y: 150 }, { x: dx > 0 ? -110 : 110, y: -100 + Math.sin(t * 5 + i) * 10, bend: 30 }], face: { ...EXPR.laugh }, look: dx > 0 ? -.6 : .6, flip: dx > 0 }));
  if (k === 9) ppl.forEach((a, i) => a.at(-3 + i * 1.3, PY, -2.4 + (i % 2) * .6).set({ arms: [{ x: -40, y: 150 }, { x: 60, y: -170 }], face: EXPR.happy, look: -.3 }));
  if (k === 10) [[-1.0, 0], [1.0, 2], [-1.5, 3], [1.5, 1]].forEach(([dx, i]) => ppl[i].at(mx + dx * 1.1, PY, mz - .3).set({ arms: [{ x: -30, y: 150 }, { x: 30, y: 150 }], face: { ...EXPR.sad, eyes: 'closed' }, lean: dx > 0 ? -.25 : .25, look: dx > 0 ? -.5 : .5, flip: dx > 0 }));
  if (k === 11) nitama.at(SX, SY, SZ, CS).set({ cap: true, tag: false, tail: t, blink: t > ANOTHER + .8 && t < ANOTHER + 1.0 });
}

function overlay(t, k) {
  O.hook('A RAILWAY WAS', 'ABOUT TO CLOSE', t, CAT - .2);
  O.tag('JAPAN · 2007', 480, t, W(1, 1), CAT - .2, 90, '#ffd36a');
  O.big('A CAT SAVED IT', 420, CAT, t, { size: 130, col: '#ffe14a', dur: L(2) - CAT });
  O.label('KISHI LINE · WAKAYAMA', 330, t, L(2) + .1, NOSTAFF - .5, 60);
  O.stamp('NO STAFF', 600, NOSTAFF, t, { size: 150, dur: L(3) - NOSTAFF });
  O.label('TAMA', 330, t, TAMA - .1, L(4) - .2, 90);
  O.label('STATIONMASTER', 330, t, STATION - .1, HAT - .1, 70);
  O.tag('✓ OFFICIAL HAT', 300, t, HAT, L(5), 76, '#ffffff'); O.tag('✓ GOLD NAME TAG', 400, t, TAG, L(5), 76, '#ffd36a'); O.tag('SALARY: CAT FOOD', 500, t, SALARY, L(5), 76, '#7ae07a');
  O.flash(t, TOUR + .3, .4); O.flash(t, TOUR + 1.1, .4); O.flash(t, TOUR + 1.7, .4);
  O.big('+17%', 520, SEVENTEEN - .05, t, { size: 260, col: '#7ae07a', dur: L(7) - SEVENTEEN });
  O.big('¥1,000,000,000+', 470, BILLION - .1, t, { size: 140, col: '#ffe14a', dur: L(8) - BILLION });
  O.tag('2015', 330, t, DIED, ANOTHER - .2, 110, '#ffffff');
  O.label('THE NEW STATIONMASTER', 330, t, ANOTHER, L(9) - .2, 58);
  O.tag('THE CAT…', 300, t, W(9, 4), DUR, 100, '#ffd36a'); O.tag('OR THE BOSS?', 420, t, W(9, 6), DUR, 100, '#7ad0ff'); O.tag('COMMENT ↓', 540, t, BOSS + .6, DUR, 66, '#ffffff');
}

film({ S, F, ov, SHOTS, TRANS, MOOD, stage, overlay, actors: ALL,
  events: ev => {
    ev(0, 'train', { d: 4.5 }); ev(CAT, 'sting'); ev(L(2), 'wind', { d: 5 }); ev(NOSTAFF, 'stamp'); ev(TAMA, 'ding'); ev(STATION, 'pop'); ev(HAT, 'pop'); ev(TAG, 'ding'); ev(SALARY, 'boing');
    ev(GREET, 'steps', { d: 2.4 }); ev(TOUR, 'crowd', { d: 3.5 }); ev(SEVENTEEN, 'sting'); ev(L(7), 'train', { d: 4 }); ev(BILLION, 'ding'); ev(DIED, 'wind', { d: 3 }); ev(ANOTHER, 'ding'); ev(W(9, 4), 'pop'); ev(W(9, 6), 'pop');
  } });
