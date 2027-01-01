// main.js — "America had an emperor": Joshua Norton, San Francisco, 1859–1880.
import { makeStage } from './engine/world.js';
import { person, drawPerson, Actor, DRESS, EXPR, walk } from './engine/stick.js';
import { timing, overlays, film, clamp } from './engine/story.js';
import { buildSet, PAPER, CAFE, DOCK, NOTE, DECREE, BRIDGE, CAL } from './set.js';

const F = await timing(), { L, W, DUR } = F;
const S = makeStage(1080, 1920, {}); S.ticks = [];
S.dof.uniforms.aperture.value = .005; S.dof.uniforms.maxblur.value = .01;
const SET = buildSet(S); const ov = document.getElementById('ov').getContext('2d'), O = overlays(ov);
const P = c => new Actor(person(S), drawPerson, c);
const UNI = { tunic: '#2a3a7a', jacket: '#2a3a7a', hat: 'bicorne', hatCol: '#1b1714', crest: '#c8302a', medals: 2, belt: '#e2b33c', buckle: '#e2b33c', bootTop: 1, boot: '#1e1612', beard: '#5a4030', moustache: '#5a4030', persona: 'smug', shape: 'egg' };
const PLAIN = { ...DRESS.banker, beard: '#5a4030', moustache: '#5a4030', persona: 'grumpy', shape: 'egg' };
const nort = P(UNI), poor = P(PLAIN), editor = P({ tunic: '#efe6d2', suspenders: '#3a2a1c', hat: 'flatcap', hatCol: '#3a2a1c', glasses: 1, persona: 'dopey' });
const chef = P({ ...DRESS.chef, persona: 'cheery' }), cops = P({ ...DRESS.police, persona: 'cheery' });
const town = [P({ tunic: '#c8302a', hair: 'long', hairCol: '#2a1a10', skirt: '#3a2a5a', persona: 'cheery' }), P({ ...DRESS.worker, persona: 'dopey' }), P({ ...DRESS.cowboy, persona: 'cheery' }), P({ tunic: '#3b8a6a', hat: 'boater', persona: 'smug' })];
const ALL = [nort, poor, editor, chef, cops, ...town];
const [px, , pz] = PAPER, [cx, , cz] = CAFE, [dx, , dz] = DOCK, [nx, ny, nz] = NOTE, [ex, ey, ez] = DECREE, [bx, by, bz] = BRIDGE, [kx, ky, kz] = CAL;

const EMP = W(1, 7), SAID = W(1, 12), RICE = W(2, 7), WROTE = W(2, 12), READ = W(3, 1), PRINTED = W(3, 13), UNIFORM = W(4, 6), HAT = W(4, 13), MONEY = W(5, 1), REST = W(5, 5), FREE = W(5, 9),
  CONG = W(6, 1), IGN = W(6, 7), BRIDGEW = W(7, 3), DECADES = W(7, 7), BUILT = W(7, 11), YEARS = W(8, 1), ALONG = W(8, 7), MAD = W(9, 4), BEST = W(9, 7);

const SHOTS = [
  [0, [0, 1.5, 9], [0, 1.4, 7.2], [0, 1.3, 0], [0, 1.35, 0], 46],                                    // 0 the emperor walks down the street
  [SAID - .3, [0, 2.4, 9], [0, 2.0, 8], [0, 1.2, 0], [0, 1.2, 0], 52],                                // 1 the city bows
  [L(2), [dx + .6, 1.4, dz + 4.4], [dx + .4, 1.35, dz + 3.6], [dx, 1.1, dz], [dx, 1.1, dz], 46],       // 2 broke on the rice dock
  [WROTE - .2, [px + .5, 1.6, pz + 11], [px + .4, 1.55, pz + 10], [px, 1.3, pz + 5], [px, 1.3, pz + 5], 44],   // 3 to the newspaper
  [L(3), [0, 1.62, 2.1], [0, 1.6, 1.6], [0, 1.6, 0], [0, 1.6, 0], 40],                                 // 4 the headline
  [L(4), [.4, .7, 4], [.3, .75, 3.2], [0, 1.4, 0], [0, 1.6, 0], 46],                                   // 5 low angle: the uniform
  [L(5), [nx, ny, nz + 1.9], [nx, ny, nz + 1.4], [nx, ny, nz], [nx, ny, nz], 42],                      // 6 his money
  [REST - .2, [cx - .5, 1.5, cz + 11], [cx - .4, 1.45, cz + 10], [cx, 1.2, cz + 4.9], [cx, 1.2, cz + 4.9], 44],  // 7 the restaurant
  [L(6), [ex + .2, 1.5, ez + 3.4], [ex + .2, 1.5, ez + 2.8], [ex + .45, 1.3, ez], [ex + .45, 1.3, ez], 50],      // 8 the decree
  [L(7), [bx, by, bz + 2.4], [bx, by, bz + 1.9], [bx, by, bz], [bx, by, bz], 44],                      // 9 the bridge
  [L(8), [kx - 1.2, 1.7, kz + 3.6], [kx - 1, 1.65, kz + 3], [kx - 1.2, 1.3, kz], [kx - 1.2, 1.3, kz], 48],     // 10 21 years, the city plays along
  [L(9), [0, 1.3, 5.2], [0, 1.3, 4.2], [0, 1.4, 0], [0, 1.45, 0], 46],                                 // 11 madman or emperor?
];
const TRANS = [null, 'whip', 'dark', 'whip', 'whip', 'dark', 'whip', 'whip', 'dark', 'whip', 'dark', 'dark'];
const MOOD = ['golden', 'golden', 'memory', 'memory', 'golden', 'golden', 'golden', 'golden', 'golden', 'golden', 'golden', 'dusk'];

const talk = t => ({ mouth: Math.sin(t * 13) > 0 ? 'o' : 'smile' });
const salute = { arms: [{ x: -40, y: 150 }, { x: 70, y: -150, bend: 60 }] }, cheer = t => ({ arms: [{ x: -60, y: -150 + Math.sin(t * 9) * 20 }, { x: 60, y: -150 + Math.cos(t * 9) * 20 }] });
const bow = { lean: .35, arms: [{ x: -20, y: 150 }, { x: 20, y: 150 }] };
function stage(t, k) {
  ALL.forEach(a => a.hide()); SET.paper(false); SET.show('note', k === 6); SET.show('dec', k === 8); SET.show('br', k === 9); SET.show('cal', k === 10);
  SET.bridge(k === 9 ? clamp((t - DECADES) / 1.4) : k > 9 ? 1 : 0);
  if (k === 10) { const y = 1859 + Math.min(21, Math.floor(clamp((t - YEARS) / 1.6) * 21)), u = ((t - YEARS) / 1.6 * 21) % 1; SET.year(y, y - 1, y < 1880 ? u : 1); } else SET.year(k > 10 ? 1880 : 1859);
  if (k === 0) { const u = clamp(t / (SAID - .3)); nort.at(-1.2 + u * 1.2, 0, .5).set(walk(t * 7, .9, { face: EXPR.proud, look: .6 })); town.forEach((a, i) => a.at([-2.6, -1.6, 1.8, 2.8][i], 0, -1 - (i % 2) * .6).set({ face: EXPR.surprised, look: i < 2 ? .5 : -.5, flip: i >= 2 })); }
  if (k === 1) { nort.at(0, 0, .5).set({ ...salute, face: EXPR.proud }); town.forEach((a, i) => a.at([-2.2, -1.2, 1.2, 2.2][i], 0, -.8 - (i % 2) * .5).set(i % 2 ? { ...bow, face: EXPR.happy, flip: i >= 2 } : { ...cheer(t + i), face: EXPR.laugh, flip: i >= 2 })); }
  if (k === 2) poor.at(dx, .2, dz + .2).set({ arms: [{ x: -40, y: 150 }, { x: 40, y: 150 }], props: [null, 'sack'], face: t > RICE ? EXPR.crying : EXPR.sad, look: .1 });
  if (k === 3) { const u = clamp((t - WROTE + .2) / 1.4); poor.at(px + 1.6 - u * 1.2, 0, pz + 5.2).set(u < 1 ? walk(t * 7, .8, { props: [null, 'scroll'], face: EXPR.determined, look: -.6, flip: true }) : { arms: [{ x: -40, y: 150 }, { x: -120, y: -40 }], props: [null, 'scroll'], face: EXPR.smug, flip: true });
    editor.at(px - .8, 0, pz + 5).set({ arms: [{ x: -40, y: 150 }, { x: 40, y: 140 }], face: t > WROTE + 1 ? EXPR.surprised : EXPR.deadpan, look: .6 }); }
  if (k === 4) { SET.paper(true, 0, 1.6, 0); }
  if (k === 5) nort.at(0, 0, 0).set({ ...salute, face: t > HAT ? EXPR.proud : EXPR.smug, look: .3 });
  if (k === 7) { nort.at(cx - .7, 0, cz + 5).set({ arms: [{ x: -40, y: 150 }, { x: 110, y: -30 }], props: [null, 'cash'], face: EXPR.smug, look: .6 }); chef.at(cx + .7, 0, cz + 4.8).set(t > FREE - .3 ? { ...bow, face: EXPR.happy, flip: true } : { arms: [{ x: -40, y: 150 }, { x: -100, y: -40 }], face: { ...EXPR.happy, ...talk(t) }, flip: true }); }
  if (k === 8) { nort.at(ex + .95, 0, ez + .4).set({ arms: [{ x: -40, y: 150 }, { x: -150, y: -60 }], face: { ...EXPR.shouting, ...talk(t) }, look: -.6, flip: true }); if (t > IGN) cops.at(ex - .5, 0, ez + .5).set({ arms: [{ x: -40, y: 150 }, { x: 40, y: 150 }], face: EXPR.deadpan, look: -.8, flip: true }); }
  if (k === 10) town.forEach((a, i) => a.at(kx - 3.2 + i * .9, 0, kz - .4).set(i % 2 ? { ...cheer(t + i), face: EXPR.laugh } : { ...bow, face: EXPR.happy }));
  if (k === 11) nort.at(0, 0, 0).set({ ...salute, face: t > BEST ? EXPR.proud : EXPR.smug, look: .2 });
}

function overlay(t, k) {
  O.hook('EMPEROR OF', 'THE USA', t, SAID - .3);
  O.tag('SAN FRANCISCO · 1859', 480, t, W(1, 1), SAID - .3, 80, '#ffd36a');
  O.big('THE CITY SAID YES', 560, SAID, t, { size: 110, col: '#ffe14a', dur: L(2) - SAID });
  O.label('JOSHUA NORTON', 330, t, L(2) + .1, WROTE - .3, 70); O.stamp('BROKE', 560, RICE + .2, t, { size: 150, dur: WROTE - RICE - .4 });
  O.stamp('PRINTED', 1500, PRINTED - .1, t, { size: 120, col: '#2a6a2a', dur: L(4) - PRINTED });
  O.label('NORTON I', 330, t, UNIFORM - .2, L(5) - .2, 90);
  O.tag('HIS OWN MONEY', 330, t, MONEY, REST - .3, 90, '#ffd36a');
  O.stamp('FREE MEAL', 560, FREE - .1, t, { size: 120, col: '#2a6a2a', dur: L(6) - FREE });
  O.stamp('IGNORED', 560, IGN - .1, t, { size: 150, dur: L(7) - IGN });
  O.tag('BAY BRIDGE · 1936', 330, t, BUILT - .2, L(8) - .2, 80, '#7ad0ff');
  O.big('21 YEARS', 470, YEARS - .1, t, { size: 190, col: '#ffe14a', dur: L(9) - YEARS });
  O.tag('MADMAN…', 300, t, MAD - .1, DUR, 110, '#ff8a4a'); O.tag('OR EMPEROR?', 420, t, BEST - .1, DUR, 100, '#7ad0ff'); O.tag('COMMENT ↓', 540, t, BEST + .6, DUR, 66, '#ffffff');
}

film({ S, F, ov, SHOTS, TRANS, MOOD, stage, overlay, actors: ALL,
  events: ev => {
    ev(0, 'steps', { d: 3 }); ev(EMP, 'sting'); ev(SAID, 'crowd', { d: 2.4 }); ev(RICE, 'woozy', { d: 1.4 }); ev(WROTE, 'paper'); ev(READ, 'paper'); ev(PRINTED, 'stamp');
    ev(UNIFORM, 'horn'); ev(MONEY, 'paper'); ev(FREE, 'ding'); ev(CONG, 'stamp'); ev(IGN, 'tick', { d: 1 }); ev(BRIDGEW, 'creak'); ev(BUILT, 'sting'); ev(YEARS, 'tick', { d: 1.6 }); ev(ALONG, 'crowd', { d: 1.6 }); ev(MAD, 'pop'); ev(BEST, 'pop');
  } });
