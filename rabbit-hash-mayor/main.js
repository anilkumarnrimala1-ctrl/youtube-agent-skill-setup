// main.js — "A dog was elected mayor": Rabbit Hash, Kentucky, 1998 → Wilbur the French bulldog, 2020.
import { makeStage } from './engine/world.js';
import { person, drawPerson, Actor, DRESS, EXPR, walk } from './engine/stick.js';
import { timing, overlays, film, clamp } from './engine/story.js';
import { buildSet, STORE, CHURCH, TABLE, BOARD } from './set.js';
import { pet, drawDog, drawCat } from './animals.js';

const F = await timing(), { L, W, DUR } = F;
const S = makeStage(1080, 1920, {}); S.ticks = [];
S.dof.uniforms.aperture.value = .005; S.dof.uniforms.maxblur.value = .01;
const SET = buildSet(S); const ov = document.getElementById('ov').getContext('2d'), O = overlays(ov);
const P = c => new Actor(person(S), drawPerson, c), A = (d, c = {}) => new Actor(pet(S), (g, c0, p) => d(g, { ...c0, ...p }), c);
const [, , sz] = STORE, [cx, , cz] = CHURCH, [tx, , tz] = TABLE, [bx, , bz] = BOARD, PZ = sz + 5.2, DECK = .25;

// ——— cast ———
const goofy = A(drawDog), wilbur = A(drawDog), cat = A(drawCat);
const GOOF = { col: '#c08850', col2: '#6e4628' }, WILB = { col: '#d8b890', col2: '#a88a60', ears: 'bat', snout: 'flat' };
const cand = P({ ...DRESS.mayor, sash: null, persona: 'smug' });
const f1 = P({ ...DRESS.farmer, persona: 'cheery' }), f2 = P({ tunic: '#e8a0b0', hair: 'long', hairCol: '#a05a2a', skirt: '#5a6aa8', persona: 'cheery' });
const f3 = P({ tunic: '#4a8a5a', hat: 'cap', hatCol: '#c8302a', hair: 'short', hairCol: '#2a1a10', persona: 'dopey', shape: 'pear', wide: 160 });
const tour = P({ tunic: '#f2c430', pattern: 'check', p1: 'rgba(0,0,0,.15)', hat: 'boater', hatCol: '#e8d8a8', glasses: 1, shorts: '#3b5c8a', persona: 'cheery' });
const ALL = [goofy, wilbur, cat, cand, f1, f2, f3, tour];

const DOG1 = W(1, 3), AND = W(1, 9), TINY = W(2, 4), NOGOV = W(2, 7), STORE1 = W(2, 12), CHUR = W(3, 5), ONE$ = W(3, 13), PETS = W(4, 3), GOOFY = W(4, 8), WON = W(4, 9),
  EVERY = W(5, 2), WILBUR = W(6, 6), THIRT = W(6, 10), RECORD = W(6, 14), TOUR = W(7, 5), WORSE = W(8, 5), BETTER = W(8, 10);

const SHOTS = [
  [0, [0, 1.05, PZ + 5.4], [0, .95, PZ + 4.4], [0, .7, PZ], [0, .7, PZ], 44],                                    // 0 the dog mayor on the porch, people cheering
  [AND - .2, [bx, 1.8, bz + 3.6], [bx, 1.76, bz + 3.1], [bx, 1.72, bz], [bx, 1.72, bz], 46],                     // 1 tally board: every winner a dog
  [L(2), [-8, 6, 16], [-5, 4.5, 12], [4, 2, -8], [4, 2.2, -8], 50],                                             // 2 the town by the river
  [NOGOV - .2, [0, 1.8, PZ + 6], [0, 2.2, PZ + 4], [0, 3.4, sz + 3.5], [0, 3.8, sz + 3.5], 46],                  // 3 just one general store
  [L(3), [cx - 8, 1.6, cz + 22], [cx - 6.5, 2.6, cz + 19], [cx, 4, cz + 2], [cx, 5, cz + 2], 46],                  // 4 the old church
  [ONE$ - .3, [tx, 1.5, tz + 1.7], [tx, 1.4, tz + 1.1], [tx, 1, tz], [tx, 1, tz], 44],                           // 5 one dollar, one vote
  [L(4), [0, 1.3, 6.4], [0, 1.2, 5.5], [0, 1.0, 1], [0, .95, 1], 46],                                          // 6 candidates: a man, a cat, a dog
  [L(5), [bx, 1.8, bz + 3.8], [bx, 1.76, bz + 3.2], [bx, 1.72, bz], [bx, 1.72, bz], 46],                         // 7 every mayor since: a dog
  [L(6), [.6, .62, PZ + 2.2], [.35, .6, PZ + 1.6], [0, .62, PZ - .2], [0, .62, PZ - .2], 44],                     // 8 Wilbur, a record
  [L(7), [2.6, 1.5, PZ + 3.6], [2.1, 1.4, PZ + 2.8], [0, .9, PZ], [0, .9, PZ], 46],                              // 9 greeting tourists on the porch
  [L(8), [0, 1.35, 6.0], [0, 1.25, 5.2], [0, 1.05, 1], [0, 1.0, 1], 46],                                           // 10 dog or human?
];
const TRANS = [null, 'whip', 'dark', 'whip', 'dark', 'whip', 'dark', 'whip', 'dark', 'whip', 'dark'];
const MOOD = ['golden', 'golden', 'golden', 'golden', 'golden', 'golden', 'golden', 'golden', 'golden', 'golden', 'golden'];

const talk = t => ({ mouth: Math.sin(t * 13) > 0 ? 'o' : 'smile' });
const cheer = (t, ph) => ({ arms: [{ x: -80, y: -170 + Math.sin(t * 9 + ph) * 20 }, { x: 80, y: -170 - Math.sin(t * 9 + ph) * 20 }], face: { ...EXPR.laugh }, look: 0 });
function stage(t, k) {
  ALL.forEach(a => a.hide());
  SET.tally(k === 1 ? clamp((t - AND + .1) / .8) : k === 7 ? clamp((t - L(5)) / 1.8) : 0);
  if (k === 0 || k === 8 || k === 9) { const d = k === 8 ? wilbur : goofy, c = k === 8 ? WILB : GOOF;
    d.at(0, DECK, PZ - .3).set({ ...c, sash: '#c8302a', wag: t, bark: k === 0 && t > DOG1 && t < DOG1 + .5 ? .8 : 0, tongue: k !== 0, happy: k === 9 && Math.sin(t * 3) > 0 });
    if (k === 0 || k === 8) [[f1, -.85, 0], [f2, .9, 1]].forEach(([a, x, ph]) => a.at(x, 0, PZ + 1.2).set(cheer(t, ph)));
    if (k === 9) { tour.at(.9, DECK, PZ - .1).set({ arms: [{ x: -40, y: 150 }, { x: -110, y: 110 + Math.sin(t * 6) * 15, bend: -20 }], face: { ...EXPR.happy }, look: -.8, flip: true });
      f2.at(-1.2, DECK, PZ - .8).set({ arms: [{ x: -40, y: 150 }, { x: 40, y: 150 }], face: { ...EXPR.happy }, look: .4 }); } }
  if (k === 2) goofy.at(0, DECK, PZ - .3).set({ ...GOOF, sash: '#c8302a' });
  if (k === 3) { f1.at(-2.6, DECK, PZ - .6).set({ sit: true, face: { ...EXPR.sleepy }, look: .3 }); goofy.at(.8, DECK, PZ - .2).set({ ...GOOF, wag: t }); }
  if (k === 4) { f2.at(cx - 1.8, 0, cz + 6).set(walk(t * 9, 1, { face: EXPR.happy, look: .8 })); f1.at(cx - 2.8, 0, cz + 6.3).set(walk(t * 9 + 1, 1, { face: EXPR.neutral, look: .8 })); }
  if (k === 5) { const drop = Math.sin(t * 5) > 0;
    f3.at(tx - .5, 0, tz + .55).set({ arms: [{ x: -40, y: 150 }, { x: 120, y: drop ? -40 : 20, bend: 30 }], props: [null, 'cash'], face: { ...EXPR.proud }, look: .6 });
    f2.at(tx + .9, 0, tz + .45).set({ arms: [{ x: -40, y: 150 }, { x: -60, y: 40, bend: -30 }], props: [null, 'cash'], face: EXPR.happy, look: -.6, flip: true }); }
  if (k === 6 || k === 10) { const fin = k === 10, won = t > WON;
    cand.at(fin ? -.6 : -.8, 0, 1).set(fin ? { arms: [{ x: -40, y: 150 }, { x: 90, y: -40, bend: 30 }], face: t > BETTER - .3 ? EXPR.nervous : { ...EXPR.smug, ...talk(t) }, look: .7 }
      : won ? { arms: [{ x: -40, y: 150 }, { x: 60, y: -170 }], face: EXPR.shocked, look: .8 } : { arms: [{ x: -40, y: 150 }, { x: 140, y: -120 }], face: { ...EXPR.proud, ...talk(t) }, look: .3 });
    if (!fin) cat.at(0, 0, 1.1).set({ meow: t > PETS && t < PETS + .5 ? .7 : 0, tail: t, blink: won });
    goofy.at(fin ? .55 : .8, 0, 1.1).set({ ...GOOF, flip: true, sash: won || fin ? '#c8302a' : null, bark: !fin && won && t < WON + .6 ? .9 : 0, wag: t, tongue: won, happy: fin && t > BETTER }); }
}

function overlay(t, k) {
  O.hook('A DOG WON AN', 'ELECTION', t, AND - .2);
  O.tag('1998', 470, t, W(1, 1), AND - .2, 120, '#ffd36a');
  O.label('RABBIT HASH, KENTUCKY', 330, t, L(2) + .2, NOGOV - .3, 60);
  O.stamp('NO GOVERNMENT', 760, NOGOV - .05, t, { size: 110, dur: STORE1 - NOGOV + .4 });
  O.label('THE OLD CHURCH', 330, t, CHUR - .2, ONE$ - .4, 64);
  O.big('$1 = 1 VOTE', 460, ONE$ - .05, t, { size: 140, col: '#7ae07a', dur: 1.3 });
  O.tag('EVEN PETS', 330, t, PETS, GOOFY - .1, 100, '#ffffff');
  O.label('GOOFY', 330, t, GOOFY - .1, L(5) - .2, 80);
  O.stamp('WINNER', 600, WON, t, { size: 150, col: '#2a9a3a', dur: 1.2 });
  O.stamp('ALL DOGS', 560, EVERY + .6, t, { size: 140, col: '#c8302a', dur: L(6) - EVERY - .4 });
  O.label('WILBUR · 2020', 330, t, WILBUR - .2, THIRT - .2, 70);
  O.big('13,143 VOTES', 470, THIRT - .1, t, { size: 140, col: '#ffe14a', dur: RECORD - THIRT + .2 });
  O.stamp('RECORD', 600, RECORD - .05, t, { size: 140, dur: 1.2 });
  O.tag('WORSE…', 300, t, WORSE - .1, DUR, 100, '#ff8a4a'); O.tag('OR BETTER?', 420, t, BETTER - .1, DUR, 100, '#7ad0ff'); O.tag('COMMENT ↓', 540, t, BETTER + .5, DUR, 66, '#ffffff');
}

film({ S, F, ov, SHOTS, TRANS, MOOD, stage, overlay, actors: ALL,
  events: ev => {
    ev(0, 'crowd', { d: AND }); ev(DOG1, 'pop'); ev(AND, 'ding'); ev(L(2), 'wind', { d: 3 }); ev(NOGOV, 'stamp'); ev(CHUR, 'ding'); ev(ONE$, 'paper'); ev(PETS, 'pop');
    ev(GOOFY, 'boing'); ev(WON, 'stamp'); ev(WON + .1, 'crowd', { d: 1.4 }); ev(EVERY + .6, 'stamp'); ev(WILBUR, 'ding'); ev(THIRT, 'crowd', { d: 2 }); ev(RECORD, 'stamp');
    ev(TOUR, 'pop'); ev(WORSE, 'pop'); ev(BETTER, 'pop');
  } });
