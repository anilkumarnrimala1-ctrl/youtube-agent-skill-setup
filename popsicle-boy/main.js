// main.js — "An 11-year-old invented it by accident": Frank Epperson, the frozen soda on a stick (1905), patented 1923.
import { makeStage } from './engine/world.js';
import { person, drawPerson, Actor, EXPR, walk, dance } from './engine/stick.js';
import { timing, overlays, film, clamp, lerp, ease } from './engine/story.js';
import { crowd } from './engine/extras.js';
import { buildSet, PY, CUP } from './set.js';

const F = await timing(), { L, W, DUR } = F;
const S = makeStage(1080, 1920, {}); S.ticks = [];
S.dof.uniforms.aperture.value = .006; S.dof.uniforms.maxblur.value = .012;
const SET = buildSet(S); S.bloom.strength = .3; const ov = document.getElementById('ov').getContext('2d'), O = overlays(ov);
const P = c => new Actor(person(S), drawPerson, c);
const [cx, , cz] = CUP;

// ——— cast ———
const kid = { leg: 115, tall: 205, boot: '#3a2a1c' };
const fr = P({ ...kid, tunic: '#3a6aa8', pattern: 'stripes', p1: 'rgba(255,255,255,.35)', shorts: '#5a4a3a', suspenders: '#5a3a22', hat: 'flatcap', hatCol: '#7a6a5a', hair: 'side', hairCol: '#8a5a2a', persona: 'cheery', cheeks: 1 });
const big = P({ tunic: '#3a3a4a', pattern: 'suit', tie: '#c8302a', hat: 'boater', band: '#3a3a4a', moustache: '#8a5a2a', hair: 'side', hairCol: '#8a5a2a', persona: 'smug', boot: '#111' });
const k1 = P({ ...kid, tunic: '#c8302a', shorts: '#3a3a4a', hair: 'curly', hairCol: '#1b1714', persona: 'dopey', leg: 100 });
const k2 = P({ ...kid, tunic: '#f2d040', skirt: '#4a8a5a', hair: 'long', hairCol: '#c8742a', persona: 'cheery', leg: 100 });
const k3 = P({ ...kid, tunic: '#8a5ab8', shorts: '#3a4a6a', hat: 'cap', hatCol: '#3a8a5a', hair: 'short', hairCol: '#5a3a22', persona: 'nervous', leg: 95 });
const ALL = [fr, big, k1, k2, k3];
let showCrowd = false;
const CR = crowd(S, [[-2.6, 0, 3.2, 'cheer'], [-1.4, 0, 3.6, 'point'], [.2, 0, 3.9, 'cheer'], [1.6, 0, 3.5, 'point'], [2.8, 0, 3.1, 'cheer'], [-.6, 0, 4.6, 'idle']],
  { seed: 12, base: { leg: 105, tall: 200 }, pal: { hat: [undefined, 'cap', 'flatcap', 'boater'] } });

const POP = W(1, 5), WAITED = W(1, 9), EIGHT1 = W(1, 10), FRANK = W(2, 2), MIXED = W(2, 4), LEFT = W(2, 10), STIR = W(2, 16), DROPPED = W(3, 4), BELOW = W(3, 5),
  MORNING = W(4, 2), BLOCK = W(4, 7), STICK = W(4, 12), LICKED = W(5, 1), DELISH = W(5, 5), SHOWED = W(5, 7), EIGHT6 = W(6, 0), PATENTED = W(6, 5), EPSICLE = W(6, 9),
  KIDS = W(7, 3), POPS = W(7, 7), NAME = W(7, 11), POPSICLE = W(7, 13), OR = W(8, 2), EVER = W(8, 7);

const SHOTS = [
  [0, [cx - .4, PY + 1.2, cz + 2.4], [cx - .3, PY + 1.1, cz + 1.7], [cx - .5, PY + .85, cz - .2], [cx - .4, PY + .85, cz - .2], 44],    // 0 boy with an ice pop
  [WAITED - .2, [.6, PY + 1.6, .75], [.6, PY + 1.6, .5], [.6, PY + 1.6, -.95], [.6, PY + 1.6, -.95], 40],                                // 1 insert: years flip
  [L(2), [cx - .9, PY + 1.3, cz + 3.2], [cx - .7, PY + 1.2, cz + 2.5], [cx - .4, PY + .9, cz - .2], [cx - .3, PY + .9, cz - .2], 46],   // 2 mixing the soda
  [LEFT - .2, [cx + .35, PY + 1.1, cz + .75], [cx + .25, PY + 1.0, cz + .55], [cx, PY + .72, cz], [cx, PY + .72, cz], 40],              // 3 insert: cup with the stick, left outside
  [L(3), [-2, 2.6, 11], [-1.5, 2.3, 9.5], [0, 1.5, 0], [0, 1.5, 0], 50],                                                                 // 4 night falls on the house
  [DROPPED - .2, [1.6, PY + 1.75, 2.1], [1.6, PY + 1.72, 1.85], [1.6, PY + 1.7, 1.39], [1.6, PY + 1.7, 1.39], 40],                       // 5 insert: thermometer below freezing
  [L(4), [cx - .6, PY + 1.25, cz + 2.6], [cx - .5, PY + 1.15, cz + 2.0], [cx - .5, PY + .9, cz - .2], [cx - .4, PY + .9, cz - .2], 46],  // 6 morning: Frank finds it
  [BLOCK - .3, [cx + .3, PY + .95, cz + .6], [cx + .22, PY + .9, cz + .45], [cx, PY + .76, cz], [cx, PY + .78, cz], 38],                 // 7 insert: a block of ice on a stick
  [L(5), [cx - .7, PY + 1.05, cz + 1.7], [cx - .6, PY + 1.0, cz + 1.3], [cx - .7, PY + .85, cz - .2], [cx - .7, PY + .85, cz - .2], 42], // 8 he licks it
  [SHOWED - .2, [0, 1.6, 8.6], [0, 1.4, 7.4], [0, .8, 3.6], [0, .8, 3.6], 48],                                                           // 9 every kid on the street
  [L(6), [-1.4, PY + 1.5, 2.4], [-1.5, PY + 1.45, 1.8], [-1.8, PY + 1.3, -.8], [-1.8, PY + 1.35, -.8], 46],                            // 10 grown-up Frank, 1923
  [EPSICLE - .3, [-1.9, PY + 1.6, .55], [-1.9, PY + 1.6, .3], [-1.9, PY + 1.6, -.93], [-1.9, PY + 1.6, -.93], 44],                       // 11 insert: the patent
  [L(7), [.1, PY + 1.3, 2.9], [.1, PY + 1.25, 2.3], [-.4, PY + .9, -.2], [-.4, PY + .95, -.2], 48],                                      // 12 his kids: Pop's 'sicle!
  [L(8), [cx - .4, PY + 1.2, cz + 2.7], [cx - .35, PY + 1.15, cz + 2.2], [cx - .5, PY + .85, cz - .2], [cx - .45, PY + .85, cz - .2], 42], // 13 genius or lucky?
];
const TRANS = [null, 'whip', 'dark', 'whip', 'dark', 'whip', 'dark', 'whip', 'whip', 'whip', 'dark', 'whip', 'whip', 'dark'];
const MOOD = ['sunny', 'sunny', 'golden', 'golden', 'night', 'night', 'day', 'day', 'sunny', 'sunny', 'sunny', 'sunny', 'sunny', 'memory'];

const talk = t => ({ mouth: Math.sin(t * 13) > 0 ? 'o' : 'smile' });
const lick = (t, t0) => ({ arms: [{ x: -40, y: 150 }, { x: 95 + Math.sin((t - t0) * 9) * 8, y: -50, bend: 40 }], props: [null, 'popsicle'] });
function stage(t, k) {
  ALL.forEach(a => a.hide()); showCrowd = k === 9; SET.pat.visible = t > L(6) - .2;
  SET.freeze(t > L(4), (t > L(5) - .1 && t < L(7) + 99 && k !== 7) || k === 0 || k === 13 || k === 1);
  const yr = t < EIGHT6 ? 1905 : Math.round(lerp(1905, 1923, clamp((t - EIGHT6) / .9)));
  if (k === 1) { const y = Math.round(lerp(1905, 1923, clamp((t - WAITED) / 1.6))); SET.cal.show(y, y - 1, ((t - WAITED) * 11) % 1); } else SET.cal.show(yr);
  SET.th.set(k === 5 ? lerp(52, 24, ease(clamp((t - DROPPED + .1) / .7))) : 55);
  if (k === 0 || k === 13) fr.at(cx - .5, PY, cz - .2, .85).set({ ...lick(t, 0), face: k === 13 && t > OR ? EXPR.suspicious : { ...EXPR.happy, eyes: 'happy' }, look: .3 });
  if (k === 2) fr.at(cx - .5, PY, cz - .2, .85).set({ arms: [{ x: -40, y: 150 }, { x: 130 + Math.sin(t * 14) * 12, y: -10, bend: 30 }], props: [null, null], face: t > LEFT ? EXPR.sleepy : EXPR.happy, look: .5 });
  if (k === 3) fr.at(cx - 1.1, PY, cz - .6, .85).set(walk(t * 7, .8, { face: EXPR.sleepy, look: -.6, flip: true }));
  if (k === 6) fr.at(cx - .5 - Math.max(0, 1 - (t - L(4)) / .8) * 1.2, PY, cz - .2, .85).set(t < BLOCK ? walk(t * 7, .6, { face: EXPR.sleepy, look: .5 }) : { arms: [{ x: -150, y: -150 }, { x: 150, y: -150 }], face: EXPR.shocked, look: .5 });
  if (k === 8) fr.at(cx - .7, PY, cz - .2, .85).set(t < DELISH ? { ...lick(t, LICKED), face: { ...EXPR.surprised }, look: .2 } : { ...lick(t, LICKED), face: { ...EXPR.laugh, eyes: 'happy' }, look: .2 });
  if (k === 9) fr.at(.1, 0, 5.2, .85).set(dance(t * 9, Math.floor(t * 2), { props: [null, 'popsicle'], face: EXPR.laugh }));
  if (k === 10 || k === 12) big.at(-1.6, PY, -.4).set(k === 10 ? { arms: [{ x: -40, y: 150 }, { x: -150, y: -120 }], face: t > PATENTED ? { ...EXPR.proud, ...talk(t) } : EXPR.smug, look: -.4 }
    : { arms: [{ x: -40, y: 150 }, { x: 110, y: -40, bend: 40 }], props: [null, 'popsicle'], face: t > NAME ? EXPR.laugh : EXPR.suspicious, look: .5 });
  if (k === 12) { const ch = (a, x, ph) => a.at(x, PY, .5, .78).set({ arms: [{ x: -140, y: -150 + Math.sin(t * 12 + ph) * 20 }, { x: 140, y: -150 - Math.sin(t * 12 + ph) * 20 }], face: t > POPS - .3 ? { ...EXPR.laugh, ...talk(t + ph) } : EXPR.happy, look: -.5, bob: Math.round(Math.abs(Math.sin(t * 9 + ph)) * -14) });
    ch(k1, -.2, 0); ch(k2, .55, 1); ch(k3, 1.3, 2); }
}

function overlay(t, k) {
  O.hook('INVENTED BY A KID', 'AGE 11 · 1905', t, WAITED - .2);
  O.label('FRANK EPPERSON', 330, t, FRANK, LEFT - .2, 64);
  O.label('32°F', 230, t, BELOW, L(4) - .05, 80);
  O.big('YUM!', 460, DELISH, t, { size: 170, col: '#ff9a3a', dur: 1 });
  O.stamp('PATENTED', 520, EPSICLE + .1, t, { size: 140, col: '#d8302a', dur: L(7) - EPSICLE - .1 });
  O.bubble(t, POPS - .4, L(8) - .1, 720, 520, 170, (g, r) => { g.fillStyle = '#1b1714'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 64px "Inter Display"'; g.fillText("POP'S", 0, -34); g.fillStyle = '#e8502a'; g.font = '900 72px "Inter Display"'; g.fillText("'SICLE!", 0, 40); });
  O.big('POPSICLE', 360, POPSICLE, t, { size: 160, col: '#ffb040', dur: 1.3 });
  O.tag('GENIUS INVENTOR…', 300, t, L(8), DUR, 88, '#7ad0ff'); O.tag('OR LUCKIEST KID EVER?', 420, t, OR, DUR, 78, '#ff8a4a'); O.tag('COMMENT ↓', 540, t, EVER + .2, DUR, 66, '#ffffff');
}

film({ S, F, ov, SHOTS, TRANS, MOOD, stage, overlay, actors: ALL,
  crowds: [{ update: (t, cam) => showCrowd ? CR.update(t, cam) : CR.people.forEach(p => p.a.hide()) }],
  events: ev => {
    ev(0, 'wind', { d: L(3) }); ev(POP, 'ding'); ev(WAITED, 'paper'); for (let i = 1; i < 6; i++) ev(WAITED + i * .27, 'paper'); ev(EIGHT1, 'sting');
    ev(MIXED, 'drip', { d: .6 }); ev(STIR, 'tick', { d: 1 }); ev(L(3), 'night', { d: L(4) - L(3) }); ev(DROPPED, 'woozy', { d: .9 }); ev(BELOW, 'pop');
    ev(L(4), 'steps', { d: .8 }); ev(BLOCK, 'sting'); ev(LICKED, 'gulp'); ev(DELISH, 'ding'); ev(SHOWED, 'crowd', { d: 2.4 });
    ev(EIGHT6, 'whoosh'); ev(PATENTED, 'paper'); ev(EPSICLE + .1, 'stamp'); ev(KIDS, 'crowd', { d: 2.6 }); ev(POPSICLE, 'sting'); ev(OR, 'pop'); ev(EVER + .2, 'pop');
  } });
