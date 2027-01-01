// main.js — "A neighbor asked for sand, he invented kitty litter": Ed Lowe and Kay Draper, 1947; clay; sold for ~$200M in 1990.
import { makeStage } from './engine/world.js';
import { person, drawPerson, Actor, EXPR, DRESS } from './engine/stick.js';
import { timing, overlays, film, clamp } from './engine/story.js';
import { pet, drawCat } from './animals.js';
import { buildSet, BENCH, BOARD, BOX } from './set.js';

const F = await timing(), { L, W, DUR } = F;
const S = makeStage(1080, 1920, {}); S.ticks = [];
S.dof.uniforms.aperture.value = .005; S.dof.uniforms.maxblur.value = .01;
const SET = buildSet(S); const ov = document.getElementById('ov').getContext('2d'), O = overlays(ov);
const P = c => new Actor(person(S), drawPerson, c);
const ed = P({ ...DRESS.worker, hair: 'short', hairCol: '#3a2a1a', persona: 'cheery' });
const kay = P({ tunic: '#6a9a6a', collar: 1, hair: 'curly', hairCol: '#8a4a2a', persona: 'nervous' });
const cat = new Actor(pet(S, 1.1), (g, c0, p) => drawCat(g, { ...c0, ...p }), {});
const ALL = [ed, kay, cat];
const [nx, , nz] = BENCH, [bx, by, bz] = BOARD, [cx, , cz] = BOX;

const Y47 = W(1, 1), NEIGH = W(1, 3), SAND1 = W(1, 6), LITTER = W(1, 10), CATS = W(2, 2), ASHES = W(2, 7), EVERY = W(2, 12), KAY = W(3, 5), ED = W(3, 10), SAND3 = W(3, 13),
  CLAY4 = W(4, 5), GREASE = W(4, 9), GAVE = W(5, 2), CLAY5 = W(5, 7), SOAK = W(6, 1), MESS = W(6, 5), SMELL = W(6, 7), MORE = W(6, 12), FILLED = W(7, 1), KITTY = W(7, 4), DROVE = W(7, 9),
  Y90 = W(8, 1), MILLION = W(8, 10), LUCKY = W(9, 0), SMART = W(9, 4), SOLD9 = W(9, 9);

const two = (t0, z, dz) => [t0, [nx, 1.6, nz + z], [nx, 1.58, nz + z - dz], [nx, 1.25, nz + .4], [nx, 1.28, nz + .4], 44];
const brd = t0 => [t0, [bx, by, bz + 3.1], [bx, by, bz + 2.85], [bx, by, bz], [bx, by, bz], 42];
const SHOTS = [two(0, 6.0, .6), [L(2), [cx + .2, 1.0, cz + 3.0], [cx + .2, .95, cz + 2.6], [cx, .45, cz], [cx, .45, cz], 42], two(L(3), 6.0, .5), brd(L(4)), two(L(5), 5.8, .5), brd(L(6)), brd(L(7)), brd(L(8)), two(L(9), 6.0, .6)];
const TRANS = [null, 'whip', 'dark', 'whip', 'whip', 'whip', 'whip', 'dark', 'whip'];
const MOOD = ['golden', 'interior', 'memory', 'interior', 'interior', 'interior', 'interior', 'golden', 'interior'];

const talk = t => ({ mouth: Math.sin(t * 13) > 0 ? 'o' : 'smile' });
function stage(t, k) {
  ALL.forEach(a => a.hide()); SET.mess(k === 1); SET.sand(k !== 1); SET.sacks(6);
  if (k === 3) SET.board('clay'); else if (k === 5) SET.board('test', clamp((t - SOAK) / (MORE - SOAK))); else if (k === 6) SET.board('brand'); else if (k === 7) SET.board('sold'); else SET.board('before', 1);
  if (k === 1) cat.at(cx, 0, cz).set({ look: t > EVERY - .4 ? -1 : 1, meow: t > ASHES ? 1 : 0 });
  else cat.at(cx + .15, 0, cz).set({ look: 1, happy: 1 });
  if (k === 0) { ed.at(nx + .35, 0, nz + .75).set({ arms: [{ x: -110, y: -120 }, { x: 110, y: -120 }], props: ['cash', 'cash'], face: t > LITTER - .3 ? EXPR.laugh : EXPR.happy, look: -.3 }); }
  if (k === 2) { kay.at(nx - .6, 0, nz + .75).set({ arms: [{ x: -40, y: 150 }, { x: 100, y: -20 }], face: { ...EXPR.nervous, ...talk(t) }, look: .4 }); ed.at(nx + .6, 0, nz + .75).set({ arms: [{ x: -40, y: 150 }, { x: 40, y: 150 }], face: t > SAND3 ? EXPR.suspicious : EXPR.happy, look: -.4, flip: true }); }
  if (k === 4) { kay.at(nx - .6, 0, nz + .75).set({ arms: [{ x: -40, y: 150 }, { x: 90, y: 20 }], face: t > CLAY5 ? EXPR.surprised : EXPR.nervous, look: .4 }); ed.at(nx + .6, 0, nz + .75).set({ arms: [{ x: -90, y: 20 }, { x: 40, y: 150 }], props: ['sack'], face: { ...EXPR.happy, ...talk(t) }, look: -.4, flip: true }); }
  if (k === 8) { kay.at(nx - .6, 0, nz + .75).set({ arms: [{ x: -40, y: 150 }, { x: 110, y: -100 }], face: EXPR.laugh, look: .4 }); ed.at(nx + .6, 0, nz + .75).set({ arms: [{ x: -120, y: -40 }, { x: 40, y: 150 }], props: ['sack'], face: t > SMART - .3 ? EXPR.proud : EXPR.happy, look: -.4, flip: true }); }
}
function overlay(t, k) {
  O.hook('A NEIGHBOR ASKED FOR SAND', 'HE INVENTED KITTY LITTER', t, L(2) - .2);
  O.label('1947', 560, t, Y47, L(2) - .2, 110);
  O.tag('SAND · ASHES · DIRT', 330, t, CATS, L(3) - .2, 74, '#ffffff'); O.big('EVERYWHERE!', 1500, EVERY - .1, t, { size: 120, col: '#ff8a6a', dur: L(3) - EVERY });
  O.label('KAY DRAPER', 330, t, KAY - .1, L(4) - .2, 80); O.label('ED LOWE', 440, t, ED - .1, L(4) - .2, 80); O.tag('(AS THE STORY GOES)', 1500, t, L(3), L(4) - .2, 54, '#ffffff');
  O.tag('CLAY, NOT SAND', 330, t, CLAY5 - .3, L(6) - .2, 80, '#ffd36a');
  O.tag('ED LOWE', 1500, t, Y90 - .1, L(9) - .2, 80, '#ffffff');
  O.tag('LUCKY NEIGHBOR…', 300, t, LUCKY - .1, DUR, 84, '#ffd36a'); O.tag('OR SMARTEST BAG OF DIRT?', 420, t, SMART - .4, DUR, 70, '#7ad0ff');
  O.tag('COMMENT ↓', 540, t, SOLD9, DUR, 62, '#ffffff'); O.tag('SEND THIS TO A CAT PERSON', 1560, t, SOLD9, DUR, 54, '#ffffff');
}
film({ S, F, ov, SHOTS, TRANS, MOOD, stage, overlay, actors: ALL, crowds: [],
  events: ev => {
    ev(0, 'ding'); ev(Y47, 'tick', { d: .6 }); ev(LITTER, 'sting'); ev(ASHES, 'rustle', { d: .8 }); ev(EVERY, 'boing'); ev(KAY, 'creak'); ev(GREASE, 'drip', { d: .6 });
    ev(GAVE, 'rustle', { d: .5 }); ev(MESS, 'ding'); ev(SMELL, 'ding'); ev(MORE, 'pop'); ev(KITTY, 'stamp'); ev(DROVE, 'motor', { d: 1.5 }); ev(Y90, 'tick', { d: .5 }); ev(MILLION, 'sting'); ev(LUCKY, 'pop'); ev(SMART, 'pop');
  } });
