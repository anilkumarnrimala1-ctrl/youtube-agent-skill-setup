// main.js — "Why the Leaning Tower of Pisa never fell": a war stopped the building for ~100 years and the soil had time to settle.
import { makeStage } from './engine/world.js';
import { person, drawPerson, Actor, walk } from './engine/stick.js';
import { timing, overlays, film, clamp, lerp, ease } from './engine/story.js';
import { crowd } from './engine/extras.js';
import { buildSet } from './set.js';

const F = await timing(), { L, W, DUR } = F;
const S = makeStage(1080, 1920, { exposure: 1.05 }); S.ticks = [];
S.bloom.strength = .25; S.bloom.threshold = .97;
S.dof.uniforms.aperture.value = .003; S.dof.uniforms.maxblur.value = .015;
const SET = buildSet(S), ov = document.getElementById('ov').getContext('2d'), O = overlays(ov);
const P = c => new Actor(person(S), drawPerson, c);

// ——— cast ———
const mason = P({ tunic: '#8a5a3a', hat: 'coif', hatCol: '#e8e0d0', beard: '#6a4a2a', belt: '#4a3020', nose: 'round', eyes: 'big', brows: 'bushy', cheeks: true, persona: 'cheery', shape: 'pear', leg: 200, tall: 210, wide: 150, head: 94 });
const helper = P({ tunic: '#5a6a3a', hat: 'cap', hatCol: '#8a3a2a', hair: 'short', hairCol: '#2a1a10', eyes: 'dot', brows: 'thin', freckles: true, ears: true, persona: 'dopey', leg: 220, tall: 200, wide: 120, head: 96 });
const soldiers = [0, 1, 2, 3].map(i => P({ tunic: ['#7a2a2a', '#2a3a6a'][i % 2], pattern: 'bands', hat: 'helmet', hatCol: '#9aa2aa', belt: '#3a2a1a', moustache: i % 2 ? '#3a2616' : undefined, eyes: ['beady', 'dot', 'half', 'big'][i], brows: 'angry', persona: 'grumpy', leg: 220, tall: 210, wide: 136, head: 90 }));
const engineer = P({ tunic: '#e86a2a', hat: 'helmet', hatCol: '#f2c830', glasses: true, hair: 'short', hairCol: '#5a5a5a', moustache: '#5a5a5a', collar: '#ffffff', badge: '#2a6ad8', eyes: 'big', brows: 'thick', persona: 'nervous', leg: 220, tall: 210, wide: 136, head: 92 });
const tourists = [
  P({ tunic: '#2a9ad8', shorts: '#3a3a4a', hat: 'cap', hatCol: '#e8322a', glasses: true, eyes: 'happy', brows: 'up', persona: 'cheery', leg: 220, tall: 200, wide: 130, head: 94 }),
  P({ tunic: '#f2c830', skirt: '#2a6a5a', hair: 'long', hairCol: '#2a1a10', eyes: 'lash', brows: 'thin', persona: 'smug', leg: 210, tall: 200, wide: 124, head: 92 }),
];
const ALL = [mason, helper, ...soldiers, engineer, ...tourists];
const CROWDS = [crowd(S, [[-9, 0, 8, 'point'], [-11, 0, 9.5, 'chat'], [12, 0, 9, 'wave'], [14, 0, 7.5, 'chat'], [-6, 0, 12, 'idle']], { base: { shorts: '#3a3a4a' }, pal: { tunic: ['#e8322a', '#2a9ad8', '#f2f2ea', '#7adf6a', '#f2c830'], hat: ['cap', undefined, undefined], glasses: [true, false] }, seed: 9 })];
const push = { arms: [{ x: -170, y: -60 }, { x: -150, y: -120 }], lean: -.18, face: { eyes: 'closed', brows: 'worried', mouth: 'teeth' }, look: -1 };

// story clock
const WAR = W(1, 12), LEAN = W(2, 13), PAUSE = L(4), WHATIF = W(7, 14), FALL = W(7, 21);
const SHOTS = [
  [0, [7, 1.1, 17], [5.5, 1.3, 15], [2, 11, 0], [2, 14, 0], 66],                   // 0 under the tower: it creaks and tips
  [WAR - .25, [6, 1.6, 25], [7, 1.6, 24], [0, 5, 0], [2, 5, 0], 50],           // 1 soldiers — a war?
  [L(2), [10, 2, 34], [9, 2, 30], [0, 5, 0], [0, 7, 0], 48],                      // 2 1173: building, then the lean
  [L(3), [10, 1, 12], [9, .9, 11], [3, 1, 2], [3, .8, 2], 50],                  // 3 soft clay & sand
  [L(4), [10, 1.8, 27], [9, 1.8, 25], [0, 5, 0], [1, 5, 0], 50],                  // 4 war: building stops ~100 years
  [L(5), [22, 4, 42], [18, 6, 38], [2, 14, 0], [2, 18, 0], 48],                    // 5 taller on one side
  [L(6), [15, 1.8, 33], [14, 2, 30], [3, 9, 0], [4, 14, 0], 56],                  // 6 1990: closed, soil pulled out
  [L(7), [12, 2, 20], [10, 2.2, 18], [1, 5, 0], [1, 5, 0], 46],                    // 7 the pause let the soil harden
  [WHATIF, [26, 3, 52], [24, 3, 50], [8, 15, 0], [12, 12, 0], 54],                 // 8 without it: collapse
  [L(8), [9, 1.4, 19], [8, 1.5, 17], [2, 6, 0], [2, 7, 0], 54],                    // 9 lucky or genius?
];
const TRANS = [null, 'whip', 'dark', 'whip', 'whip', 'dark', 'whip', 'dark', 'whip', 'pillar'];
const MOOD = ['sunny', 'memory', 'memory', 'memory', 'memory', 'memory', 'sunny', 'golden', 'storm', 'sunny'];

function stage(t, k) {
  ALL.forEach(a => a.hide());
  const show = (s, l, sink = 0) => SET.tower(s, l, sink);
  SET.scaff.visible = k >= 2 && k <= 5 || k === 7; SET.lead.visible = SET.tape.visible = k === 6; SET.mud.visible = k === 3 || k === 7;
  if (k === 0) show(8, 5.5 + 1.6 * ease(t / 2) + .4 * Math.sin(t * 9) * Math.exp(-t));
  if (k === 0) tourists.forEach((p, i) => p.at(3.5 + i * 2, 0, 11.5 - i * .6).set(t < 1.6 ? push : { ...push, arms: [{ x: -60, y: -190 }, { x: 60, y: -190 }], lean: .1, face: { eyes: 'wide', brows: 'worried', mouth: 'shout' } }));
  if (k === 1 || k === 4) { // soldiers march across the piazza
    if (k === 1) show(3, 1.5, .1); else show(3, 1.5, .2);
    soldiers.forEach((s, i) => s.at(2 + (t - WAR) * 1.6 + i * 1.6, 0, 19 + (i % 2) * .9).set(walk(t * 9 + i, 1, { props: [null, 'spear'], face: { brows: 'angry', mouth: i % 2 ? 'frown' : 'shout' } })));
    if (k === 4) { const go = clamp((t - W(4, 6)) / 2); mason.at(6.4 - go * 6, 0, 20).set(go > 0 ? walk(t * 8, 1, { face: { brows: 'worried', mouth: 'wobble' } }) : { face: { eyes: 'wide', brows: 'worried', mouth: 'o' }, look: .6 });
      helper.at(8 - go * 6.5, 0, 20.6).set(go > 0 ? walk(t * 8 + 1, 1, { face: { brows: 'worried', mouth: 'o' } }) : { arms: [{ x: -80, y: -150 }, { x: 80, y: -150 }], face: { eyes: 'wide', brows: 'worried', mouth: 'shout' } });
      soldiers.forEach((s, i) => s.at(-1 + (t - L(4)) * 2.2 + i * 1.7, 0, 18.5 + (i % 2) * .9)); }
  }
  if (k === 2) { const u = clamp((t - L(2)) / (W(2, 11) - L(2))); show(lerp(.3, 3, u), 2.2 * ease((t - LEAN) / 1.2));
    mason.at(6.2, 0, 24).set({ arms: [{ x: -40, y: 140 }, { x: -150, y: -120 }], props: [null, 'scroll'], face: t > LEAN ? { eyes: 'wide', brows: 'worried', mouth: 'o' } : { brows: 'up', mouth: 'grin' }, look: -.8 });
    helper.at(8.4, 0, 24.6).set(t > LEAN ? { arms: [{ x: -80, y: -150 }, { x: 80, y: -150 }], face: { eyes: 'wide', brows: 'worried', mouth: 'shout' }, look: -1 } : walk(t * 6, .4, { look: -1 })); }
  if (k === 3) { show(3, 2.2, .15 + .2 * ease((t - L(3)) / 2)); mason.at(6, 0, 6.5).set({ arms: [{ x: -40, y: 160 }, { x: 40, y: 160 }], lean: .25, face: { brows: 'worried', mouth: 'wobble', sweat: true }, look: -1 }); }
  if (k === 5) { const u = clamp((t - L(5)) / (W(5, 9) - L(5))); show(lerp(3, 7, u), 2.6, .2);
    mason.at(13, 0, 32).set({ arms: [{ x: -40, y: 140 }, { x: -170, y: -100 }], face: { brows: 'raise', mouth: 'smirk' }, look: -.9 }); }
  if (k === 6) { const fix = ease((t - W(6, 12)) / 3); show(8, lerp(6, 4, fix), .3);
    engineer.at(9.8, 0, 25.5).set(t < W(6, 9) ? { arms: [{ x: -40, y: 140 }, { x: -150, y: -140 }], face: { eyes: 'wide', brows: 'worried', mouth: 'shout' }, look: -1 } : { arms: [{ x: -60, y: 100 }, { x: 80, y: 40, bend: -30 }], props: ['scroll', null], face: { brows: 'raise', mouth: 'smirk' }, look: -.6 }); }
  if (k === 7) { const u = clamp((t - W(7, 3)) / (WHATIF - W(7, 3))); show(3, 2.4, .2 + u * .35);
    mason.at(5.4, 0, 7).set({ sit: true, face: { eyes: Math.sin(t * 2) > .7 ? 'closed' : 'half', brows: 'flat', mouth: 'whistle' }, look: -.6 }); }
  if (k === 8) { const u = clamp((t - WHATIF - .6) / (FALL - WHATIF - .6)); show(8, 6 + 84 * u * u, .3); }
  if (k === 9) { show(8, 4, .3); tourists.forEach((p, i) => p.at(3.6 + i * 2.2, 0, 12 - i * .4).set(i ? { arms: [{ x: 60, y: 120 }, { x: 150, y: -200 }], face: { brows: 'up', mouth: 'grin' }, look: .6 } : { ...push, face: { eyes: 'happy', brows: 'up', mouth: 'bigteeth' } })); }
}

function overlay(t, k) {
  O.hook('THIS TOWER SHOULD HAVE FALLEN', 'A WAR SAVED IT', t, WAR - .25);
  O.big('A WAR?!', 440, WAR, t, { size: 170, col: '#ff6a4a', dur: 1.1 });
  O.tag('1173', 300, t, W(2, 4), W(2, 5), 130, '#ffd36a'); O.tag('5 YEARS LATER · 3 FLOORS', 300, t, W(2, 5), LEAN, 72, '#ffffff'); O.big('IT LEANS!', 420, LEAN, t, { size: 150, col: '#ff8a4a', dur: 1.2 });
  O.tag('SOFT CLAY + SAND', 300, t, W(3, 4), L(4), 96, '#c8a06a');
  O.stamp('WAR', 400, W(4, 1), t, { size: 170, dur: 1.4 }); O.tag('BUILDING STOPPED', 300, t, W(4, 5), W(4, 8), 84, '#ffffff'); O.tag('~100 YEARS', 300, t, W(4, 8), L(5), 110, '#ffd36a');
  O.tag('UPPER FLOORS: TALLER ON THE LOW SIDE', 300, t, W(5, 5), L(6), 54, '#ffd36a');
  O.stamp("IT DIDN'T", 420, W(6, 0), t, { size: 140, dur: 1.2 }); O.tag('1990 · CLOSED', 300, t, W(6, 3), W(6, 12), 100, '#ff8a4a'); O.tag('SOIL PULLED OUT FROM THE HIGH SIDE', 300, t, W(6, 12), L(7), 56, '#ffd36a');
  O.tag('THE LONG PAUSE', 300, t, W(7, 3), W(7, 8), 96, '#ffd36a'); O.tag('SOIL SQUEEZED + HARDENED', 300, t, W(7, 8), WHATIF, 70, '#c8a06a');
  O.tag('WITHOUT THE PAUSE…', 300, t, WHATIF, FALL, 80, '#ffffff'); O.flash(t, FALL, .5, '255,240,220'); O.big('COLLAPSE', 440, FALL, t, { size: 160, col: '#ff6a4a', dur: 1 });
  O.tag('LUCKY ACCIDENT?', 300, t, W(8, 0), DUR, 84, '#ffd36a'); O.tag('OR GENIUS BUILDERS?', 410, t, W(8, 2), DUR, 70, '#7ad0ff'); O.tag('COMMENT ↓', 520, t, W(8, 5), DUR, 66, '#7adf6a');
}

film({ S, F, ov, SHOTS, TRANS, MOOD, stage, overlay, actors: ALL, crowds: CROWDS,
  hot: /^(fallen|war\.?|war|1173\.?|lean\.?|soft|taller|didn't\.?|1990|pause|harden\.?|collapsed\.?)$/i,
  shake: (t, k) => k === 0 ? .03 * Math.exp(-t) : k === 8 && t > FALL - .3 ? .15 * Math.exp(-(t - FALL) * 3) : 0,
  events: ev => {
    ev(0, 'creak'); ev(.9, 'creak'); ev(0, 'crowd', { d: WAR }); ev(WAR - .2, 'sting'); ev(WAR, 'steps', { d: 2 });
    ev(L(2), 'tick', { d: LEAN - L(2) }); ev(LEAN, 'creak');
    ev(L(3), 'rumble', { d: 2 }); ev(W(4, 1), 'stamp'); ev(L(4), 'steps', { d: 3 }); ev(L(4), 'battle', { d: L(5) - L(4) });
    ev(L(5), 'tick', { d: L(6) - L(5) }); ev(W(6, 0), 'stamp'); ev(L(6), 'crowd', { d: 2 }); ev(W(6, 12), 'rumble', { d: 2.5 });
    ev(L(7), 'wind', { d: WHATIF - L(7) }); ev(WHATIF, 'creak'); ev(FALL - .9, 'whoosh'); ev(FALL, 'boom');
    ev(L(8), 'crowd', { d: DUR - L(8) });
  } });
