// main.js — "A dog covered in burrs invented Velcro": George de Mestral, the Swiss Alps 1941; hooks and loops; patent 1955; NASA.
import { makeStage } from './engine/world.js';
import { person, drawPerson, Actor, EXPR, walk } from './engine/stick.js';
import { timing, overlays, film, clamp } from './engine/story.js';
import { pet, drawDog } from './animals.js';
import { buildSet, CHALET, WS, SCOPE, VIEW, STRIP, CAL } from './set.js';

const F = await timing(), { L, W, DUR } = F;
const S = makeStage(1080, 1920, {}); S.ticks = [];
S.dof.uniforms.aperture.value = .005; S.dof.uniforms.maxblur.value = .01;
const SET = buildSet(S); const ov = document.getElementById('ov').getContext('2d'), O = overlays(ov);
const P = c => new Actor(person(S), drawPerson, c);
const BURRS = [[150, 330], [200, 300], [250, 320], [300, 300], [340, 330], [180, 370], [280, 360], [360, 290], [120, 300], [230, 270], [310, 380], [390, 330]];
const burrDog = (g, c, p) => { drawDog(g, { ...c, ...p }); const n = p.burrs ?? 0; g.lineWidth = 5; g.strokeStyle = '#1b1714';
  for (let i = 0; i < n; i++) { const [x, y] = BURRS[i]; g.fillStyle = '#7a8a2a'; g.beginPath(); for (let k = 0; k < 16; k++) { const a = k / 16 * 6.28, r = k % 2 ? 14 : 24; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); } };
const dog = new Actor(pet(S, 1.8), burrDog, { col: '#e8e0d0', col2: '#a08a6a' });
const geo = P({ tunic: '#6a7a4a', hat: 'flatcap', hatCol: '#5a4a3a', moustache: '#4a3a2a', hair: 'short', hairCol: '#4a3a2a', persona: 'cheery', boot: '#4a2a1a', bootTop: 1 });
const ALL = [geo, dog];
const [hx, , hz] = CHALET, [wx, , wz] = WS, [vx, vy, vz] = VIEW, [sx, sy, sz] = STRIP;

const Y41 = W(1, 1), DOG = W(1, 3), BURRSw = W(1, 8), VELCRO = W(1, 13), GEORGE = W(2, 0), ALPS = W(2, 9), HOME = W(3, 1), SCOPEw = W(3, 9), HOOKS = W(4, 6), LOOPS = W(4, 10), CLOTH = W(4, 14),
  COPIED = W(5, 2), STRIPw = W(5, 7), OTHER = W(5, 11), YEARS = W(6, 3), RIGHT = W(6, 7), FRENCH = W(7, 5), VELOURS = W(7, 7), CROCHET = W(7, 9), VELVET = W(7, 10), HOOK = W(7, 12),
  Y55 = W(8, 1), PATENT = W(8, 5), NASA = W(8, 7), SPACE = W(8, 11), MESSY = W(9, 2), WALK = W(9, 7), TAKEN = W(9, 9);

const SHOTS = [
  [0, [hx + .2, 1.1, hz + 9.0], [hx + .15, 1.05, hz + 8.3], [hx + .15, .85, hz + 3.6], [hx + .15, .85, hz + 3.6], 44],              // 0 the burr-covered dog
  [L(2), [hx + .6, 1.3, hz + 12.5], [hx + .4, 1.3, hz + 12], [hx, 1.35, hz + 6], [hx + .2, 1.35, hz + 6], 48],                          // 1 a walk in the Alps
  [L(3), [wx + .5, 1.6, wz + 1.4], [wx + .45, 1.58, wz + 1.0], [wx + .4, 1.3, wz - 2.3], [wx + .4, 1.32, wz - 2.3], 44],         // 2 the microscope
  [L(4), [vx, vy, vz + 2.0], [vx, vy, vz + 1.75], [vx, vy, vz], [vx, vy, vz], 42],                                              // 3 hooks and loops
  [L(5), [sx, sy, sz + 2.0], [sx, sy, sz + 1.75], [sx, sy, sz], [sx, sy, sz], 42],                                              // 4 the strips
  [L(6), [wx + .2, 1.75, wz + 1.8], [wx + .2, 1.75, wz + 1.4], [wx + .3, 1.6, wz - 2.6], [wx + .3, 1.65, wz - 2.6], 46],         // 5 years
  [L(7), [vx, vy, vz + 2.0], [vx, vy, vz + 1.75], [vx, vy, vz], [vx, vy, vz], 42],                                              // 6 VELours + CROchet
  [L(8), [sx, sy, sz + 2.0], [sx, sy, sz + 1.75], [sx, sy, sz], [sx, sy, sz], 42],                                              // 7 patent → space
  [L(9), [hx + .2, 1.15, hz + 9.2], [hx + .15, 1.1, hz + 8.4], [hx + .15, .9, hz + 3.6], [hx + .15, .9, hz + 3.6], 44],          // 8 messy dog or best walk?
];
const TRANS = [null, 'whip', 'dark', 'whip', 'whip', 'dark', 'whip', 'whip', 'dark'];
const MOOD = ['sunny', 'sunny', 'interior', 'interior', 'interior', 'memory', 'interior', 'interior', 'sunny'];

const talk = t => ({ mouth: Math.sin(t * 13) > 0 ? 'o' : 'smile' });
function stage(t, k) {
  ALL.forEach(a => a.hide()); SET.cal(k === 5); SET.late(k >= 6);
  SET.view(k === 3 ? (t > HOOKS + .3 ? 1 : 0) : 1); SET.strip(k === 4 ? clamp((t - STRIPw) / (OTHER - STRIPw + .3)) : 1);
  SET.words(k === 6 ? (t > VELVET - .2 ? 1 : 0) : 1); SET.nasa(k === 7 ? (t > NASA - .1 ? 1 : 0) : 0);
  if (k === 5) { const u = clamp((t - L(6)) / 2.4); const y = Math.round(1941 + u * 14); SET.year(y, y - 1, 1); }
  if (k === 0) { dog.at(hx - .35, 0, hz + 3.9).set({ burrs: 12, wag: t, happy: 1, tongue: 1, look: 1 });
    geo.at(hx + .55, 0, hz + 3.3).set({ arms: [{ x: -110, y: 40, bend: 20 }, { x: 40, y: 150 }], face: t > VELCRO - .2 ? EXPR.surprised : EXPR.suspicious, look: -.6, flip: true }); }
  if (k === 1) { const x = hx - 1.2 + (t - L(2)) * .45; geo.at(x, 0, hz + 6).set(walk(t * 7, 1, { face: EXPR.happy, look: .3 })); dog.at(x + 1.0, 0, hz + 6.3).set({ walk: t * 9, wag: t, happy: 1, burrs: Math.min(12, Math.floor((t - L(2)) * 4)) }); }
  if (k === 2) geo.at(wx + .9, 0, wz - 2.9).set({ arms: [{ x: -110, y: -20, bend: 20 }, { x: 40, y: 150 }], face: t > SCOPEw - .3 ? EXPR.surprised : EXPR.suspicious, look: -.6, flip: true });
  if (k === 5) geo.at(wx + .2, 0, wz - 2.9).set({ arms: [{ x: -110, y: -150, bend: 30 }, { x: 110, y: -150, bend: -30 }], face: t > RIGHT - .4 ? EXPR.proud : EXPR.furious, look: .1 });
  if (k === 8) { dog.at(hx - .35, 0, hz + 3.9).set({ burrs: 12, wag: t, happy: 1, tongue: 1, look: 1 }); geo.at(hx + .55, 0, hz + 3.3).set({ arms: [{ x: -110, y: -120 }, { x: 40, y: 150 }], face: t > WALK - .3 ? EXPR.laugh : EXPR.happy, look: -.6, flip: true }); }
}
function overlay(t, k) {
  O.hook('A DOG FULL OF BURRS', 'INVENTED VELCRO', t, L(2) - .2);
  O.label('1941', 560, t, Y41, L(2) - .2, 110);
  O.label('GEORGE DE MESTRAL', 330, t, GEORGE - .1, L(3) - .2, 70); O.tag('SWISS ALPS', 440, t, ALPS - .3, L(3) - .2, 74, '#ffd36a');
  O.tag('UNDER THE MICROSCOPE', 1500, t, SCOPEw - .4, L(4) - .2, 60, '#ffffff');
  O.tag('TINY HOOKS', 330, t, HOOKS - .2, LOOPS, 80, '#b8f08a'); O.tag('GRAB TINY LOOPS', 330, t, LOOPS - .1, L(5) - .2, 76, '#ffd36a');
  O.tag('HE COPIED IT', 330, t, COPIED - .1, L(6) - .2, 76, '#ffffff');
  O.tag('YEARS OF TRYING', 330, t, YEARS - .2, L(7) - .2, 76, '#ff8a6a');
  O.tag('VELVET + HOOK', 330, t, VELVET - .1, L(8) - .2, 84, '#ffd36a');
  O.stamp('PATENTED', 1520, PATENT - .1, t, { size: 120, dur: NASA - PATENT });
  O.tag('JUST A MESSY DOG…', 300, t, MESSY - .4, DUR, 84, '#ffd36a'); O.tag('OR THE BEST WALK EVER?', 420, t, WALK - .4, DUR, 76, '#7ad0ff');
  O.tag('COMMENT ↓', 540, t, TAKEN, DUR, 62, '#ffffff'); O.tag('SEND THIS TO A DOG OWNER', 1560, t, TAKEN, DUR, 54, '#ffffff');
}
film({ S, F, ov, SHOTS, TRANS, MOOD, stage, overlay, actors: ALL, crowds: [],
  events: ev => {
    ev(0, 'boing'); ev(Y41, 'tick', { d: .6 }); ev(VELCRO, 'sting'); ev(L(2), 'wind', { d: 3.5 }); ev(L(2), 'steps', { d: 3 }); ev(SCOPEw, 'ding'); ev(HOOKS, 'pop'); ev(LOOPS, 'pop');
    ev(STRIPw, 'whoosh'); ev(OTHER, 'rustle', { d: .6 }); ev(L(6), 'tick', { d: 2.4 }); ev(RIGHT, 'ding'); ev(VELVET, 'sting'); ev(PATENT, 'stamp'); ev(NASA, 'rocket', { d: 1.5 }); ev(MESSY, 'pop'); ev(WALK, 'pop');
  } });
