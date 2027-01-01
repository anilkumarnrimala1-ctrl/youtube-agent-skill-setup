// main.js — "London smelled so bad Parliament finally paid": the Great Stink of 1858 and Bazalgette's sewers.
import { makeStage } from './engine/world.js';
import { person, drawPerson, Actor, DRESS, EXPR } from './engine/stick.js';
import { timing, overlays, film, clamp, lerp, ease } from './engine/story.js';
import { buildSet, ROOM, TUN } from './set.js';

const F = await timing(), { L, W, DUR } = F;
const S = makeStage(1080, 1920, {}); S.ticks = [];
S.dof.uniforms.aperture.value = .006; S.dof.uniforms.maxblur.value = .012;
const SET = buildSet(S); const ov = document.getElementById('ov').getContext('2d'), O = overlays(ov);
const P = c => new Actor(person(S), drawPerson, c);
const [rx, rz] = ROOM, [ux, uz] = TUN;

// ——— cast ———
const baz = P({ ...DRESS.banker, tunic: '#e8e4da', coat: '#2a2a30', hat: 'tall', hatCol: '#1b1714', moustache: '#2a1a10', hair: '#2a1a10', tie: '#6a1a1a' });
const mp1 = P({ ...DRESS.banker, hat: 'tall', hatCol: '#1b1714', monocle: 1, moustache: '#8a8478', hair: '#8a8478', shape: 'pear', wide: 175 });
const mp2 = P({ ...DRESS.mayor, hat: 'bowler', hatCol: '#2a2a2a', beard: '#6a5a4a', cigar: 1 });
const boy = P({ ...DRESS.worker, tunic: '#6a3a2a', hat: 'flatcap', hatCol: '#3a3a3a', tall: 190, leg: 115, head: 92 });
const nav = P({ ...DRESS.miner, tunic: '#6a5a4a', hat: 'flatcap', hatCol: '#3a3020', beard: '#3a2a1c' });
const ALL = [baz, mp1, mp2, boy, nav];

const SMELL = W(1, 3), PARL = W(1, 7), PAID = W(1, 9), OPEN = W(2, 5), HOT = W(2, 9), CALLED = W(2, 13), STINK = W(2, 17), SOAK = W(3, 1), LIME = W(3, 5), BLOCK = W(3, 7),
  JOB = W(4, 3), MILES = W(4, 6), AWAY = W(4, 14), DOUBLED = W(5, 2), SAYING = W(5, 8), ONCE = W(5, 16), POP = W(6, 1), MORE = W(6, 4), COPED = W(6, 7), TODAY = W(6, 11), OR = W(7, 2);

const SHOTS = [
  [0, [1.6, 1.5, 3.8], [1.3, 1.6, 2.8], [0, 2.4, -40], [0, 3, -40], 50],                                     // 0 the embankment, Parliament beyond
  [L(2), [9, .4, -5], [6, .8, -12], [2, -1, -40], [0, .5, -50], 48],                                            // 1 over the brown river
  [CALLED, [6.3, 1.5, 3.4], [6.2, 1.5, 3], [6, 1.25, -2], [6, 1.3, -2], 44],                                     // 2 PUNCH: THE GREAT STINK
  [L(3), [rx - 1, 1.8, rz + 5.4], [rx - 1.1, 1.75, rz + 4.8], [rx - 1, 1.6, rz - 2.5], [rx - 1, 1.6, rz - 2.5], 46],      // 3 curtains in lime
  [L(4), [rx + 1, 1.8, rz + 4.6], [rx + 1.2, 1.75, rz + 4.1], [rx + 1.4, 1.5, rz - 1.5], [rx + 1.5, 1.5, rz - 1.5], 46],   // 4 Bazalgette at the easel
  [MILES - .1, [rx + 2, 1.62, rz + 1.7], [rx + 2, 1.62, rz + 1.3], [rx + 2, 1.62, rz - 1.5], [rx + 2, 1.62, rz - 1.5], 40],   // 5 the map draws itself
  [L(5), [ux + .2, 2.2, uz + 8.5], [ux, 2.1, uz + 7.6], [ux - .1, 1.3, uz - 3], [ux - .1, 1.35, uz - 3], 48],                           // 6 small tunnel → double
  [L(6), [ux - 4.3, 2.1, uz - .5], [ux - 4.3, 2.1, uz - .8], [ux - 4.3, 2.05, uz - 3], [ux - 4.3, 2.05, uz - 3], 40],          // 7 the gauge: Londoners
  [COPED, [ux + 1.4, 1.6, uz + 2.4], [ux + 1.4, 1.5, uz + .6], [ux + 1.4, 1.2, uz - 12], [ux + 1.4, 1.2, uz - 12], 50],     // 8 inside: still working
  [L(7), [ux + 1.4, 1.7, uz + 5.6], [ux + 1.2, 1.7, uz + 5], [ux + .9, 1.5, uz - 2], [ux + .9, 1.5, uz - 2], 44],              // 9 genius or overkill?
];
const TRANS = [null, 'whip', 'whip', 'dark', null, 'whip', 'dark', 'whip', 'whip', 'dark'];
const MOOD = ['golden', 'golden', 'golden', 'interior', 'interior', 'interior', 'day', 'day', 'interior', 'memory'];

const talk = t => ({ mouth: Math.sin(t * 13) > 0 ? 'o' : 'smile' });
function stage(t, k) {
  ALL.forEach(a => a.hide()); SET.paper.visible = false;
  SET.lime(clamp((t - SOAK) / (BLOCK - SOAK), 0, 1)); SET.tunnels(k === 6 ? ease(clamp((t - DOUBLED) / .7, 0, 1)) : 1);
  SET.map.set(clamp((t - MILES) / (L(5) - MILES - .2), 0, 1)); SET.gauge.set(lerp(2.8, 6.6, ease(clamp((t - POP) / (MORE + .4 - POP), 0, 1))));
  if (k === 0) mp1.at(.7, 0, -2.6).set(t < PARL ? { arms: [{ x: 30, y: -175, bend: 50 }, { x: 40, y: 150 }], face: { ...EXPR.horrified, sweat: 1 }, look: .4 }
    : { arms: [{ x: 30, y: -175, bend: 50 }, { x: 150, y: -60 }], props: [null, 'cash'], face: { ...EXPR.nervous, sweat: 1 }, look: .4 });
  if (k === 2) { boy.at(6, 0, -2.3).set({ arms: [{ x: -70, y: -30 }, { x: 70, y: -30 }], face: { ...EXPR.shouting, ...talk(t) }, look: 0 });
    SET.paper.visible = true; SET.paper.position.set(6, 1.05, -1.85); }
  if (k === 3) { mp1.at(rx - 2.3, 0, rz - 2.2).set({ arms: [{ x: -120, y: -120 }, { x: 120, y: -120 + Math.sin(t * 6) * 30 }], face: EXPR.determined, look: -.8 });
    mp2.at(rx + .3, 0, rz - 1.4).set({ arms: [{ x: 30, y: -175, bend: 50 }, { x: 40, y: 150 }], face: t > LIME ? EXPR.suspicious : { ...EXPR.horrified, sweat: 1 }, look: -.4 }); }
  if (k === 4) { baz.at(rx + .7, 0, rz - 1).set({ arms: [{ x: -40, y: 150 }, { x: 150, y: -90 }], face: { ...EXPR.determined, ...(t > W(4, 6) ? talk(t) : {}) }, look: .6 });
    mp1.at(rx - 1.2, 0, rz - 1.8).set({ arms: [{ x: 30, y: -175, bend: 50 }, { x: 40, y: 150 }], face: t > JOB ? EXPR.surprised : EXPR.suspicious, look: .5 }); }
  if (k === 6) { baz.at(ux - 1.9, 0, uz).set({ arms: [{ x: -40, y: 150 }, { x: t > DOUBLED ? 150 : -150, y: -90 }], face: t > SAYING ? { ...EXPR.proud, ...talk(t) } : EXPR.determined, look: t > DOUBLED ? .6 : -.4 });
    nav.at(ux + 3.7, 0, uz - .6).set({ arms: [{ x: -60, y: -150 }, { x: 60, y: -150 }], props: ['axe', null], face: t > DOUBLED + .3 ? EXPR.shocked : EXPR.neutral, look: -.5 }); }
  if (k === 8) { const z = uz - 3 - (t - COPED) * 1.2; nav.at(ux + 1.4, .05, z - 2).set({ legs: [{ x: -32 + Math.sin(t * 7) * 25, y: 140 }, { x: 32 - Math.sin(t * 7) * 25, y: 140 }], arms: [{ x: -40, y: 150 }, { x: 100, y: -60 }], props: [null, 'torch'], face: EXPR.happy, look: 1 }); }
  if (k === 9) baz.at(ux + .5, 0, uz - .3).set({ arms: [{ x: -40, y: 150 }, { x: 150, y: -60 }], face: t > OR ? EXPR.suspicious : EXPR.proud, look: .3 });
}

function overlay(t, k) {
  O.hook('THE GREAT STINK', 'LONDON · 1858', t, L(2) - .1);
  O.tag('OPEN SEWER', 330, t, OPEN, CALLED, 100, '#c8c060');
  O.label('JOSEPH BAZALGETTE', 330, t, JOB - .3, MILES - .1, 60);
  O.stamp('×2', 480, DOUBLED + .1, t, { size: 220, col: '#d8302a', dur: SAYING - DOUBLED });
  O.tag('“ONLY ONCE”', 330, t, W(5, 11), L(6), 100, '#ffffff');
  O.tag('GENIUS…', 300, t, L(7), DUR, 100, '#ffd36a'); O.tag('OR OVERKILL?', 420, t, OR, DUR, 100, '#7ad0ff'); O.tag('COMMENT ↓', 540, t, W(7, 4), DUR, 66, '#ffffff');
}

film({ S, F, ov, SHOTS, TRANS, MOOD, stage, overlay, actors: ALL,
  events: ev => {
    ev(0, 'wind', { d: DUR }); ev(SMELL, 'woozy', { d: 1.2 }); ev(PAID, 'pop');
    ev(L(2), 'drip', { d: 2.5 }); ev(HOT, 'fire', { d: .8 }); ev(CALLED, 'paper'); ev(STINK, 'sting');
    ev(SOAK, 'drip', { d: 1.6 }); ev(BLOCK, 'gulp');
    ev(JOB, 'ding'); ev(MILES, 'paper'); for (let x = MILES; x < L(5) - .2; x += .3) ev(x, 'tick', { d: .15 });
    ev(DOUBLED, 'rumble', { d: 1 }); ev(DOUBLED + .3, 'boom'); ev(ONCE, 'stamp');
    ev(POP, 'crowd', { d: 2 }); ev(MORE, 'ding'); ev(COPED, 'drip', { d: 2.5 }); ev(COPED, 'steps', { d: 2.5 }); ev(TODAY, 'pop');
    ev(OR, 'pop'); ev(W(7, 4), 'pop');
  } });
