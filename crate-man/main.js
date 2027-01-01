// main.js — "He mailed himself home": Reg Spiers, London → Perth by air freight, October 1964.
import { makeStage } from './engine/world.js';
import { person, drawPerson, Actor, DRESS, EXPR, walk } from './engine/stick.js';
import { timing, overlays, film, clamp } from './engine/story.js';
import { buildSet, CRATE, PLANE, TICKET, MAP } from './set.js';

const F = await timing(), { L, W, DUR } = F;
const S = makeStage(1080, 1920, {}); S.ticks = [];
S.dof.uniforms.aperture.value = .005; S.dof.uniforms.maxblur.value = .01;
const SET = buildSet(S); const ov = document.getElementById('ov').getContext('2d'), O = overlays(ov);
const P = c => new Actor(person(S), drawPerson, c);
const reg = P({ tunic: '#2a6a3a', jacket: '#2a6a3a', stripe: '#f4f1ea', hair: 'short', hairCol: '#3a2a1c', persona: 'cheery', shape: 'egg' });
const pal = P({ ...DRESS.worker, persona: 'dopey' }), crew = [P({ tunic: '#3a5a8a', hat: 'cap', hatCol: '#22304a', persona: 'grumpy' }), P({ tunic: '#c88a2a', hat: 'flatcap', persona: 'dopey' })];
const ALL = [reg, pal, ...crew];
const [cx, , cz] = CRATE, [tx, ty, tz] = TICKET, [mx, my, mz] = MAP, TOP = SET.CH;

const MAILED = W(1, 4), BOX = W(1, 12), JAV = W(2, 4), BROKE = W(2, 6), BDAY = W(2, 12), TICK = W(3, 1), FRIEND = W(3, 7), CRATEW = W(3, 11), TORCH = W(4, 4), WATER = W(4, 6), FOOD = W(4, 8),
  FOG = W(5, 0), DAY = W(5, 14), PARIS = W(6, 1), BOMB = W(6, 3), HEAT = W(6, 11), HOURS = W(7, 0), PERTH = W(7, 4), CLIMB = W(7, 6), WALKED = W(7, 10), NOBODY = W(8, 0), HOME = W(8, 5), GENIUS = W(9, 0), CRAZY = W(9, 3);

const SHOTS = [
  [0, [2.2, 1.5, 5.4], [1.8, 1.4, 4.4], [0, 1.1, 0], [0, 1.15, 0], 46],                               // 0 the crate; a head pops out
  [L(2), [-.6, 1.4, 5.6], [-.5, 1.35, 4.8], [-.4, 1.1, 1.6], [-.4, 1.1, 1.6], 46],                     // 1 Reg, javelin thrower, broke
  [L(3), [tx + .3, ty, tz + 2.2], [tx + .3, ty, tz + 1.8], [tx + .3, ty - .1, tz], [tx + .3, ty - .1, tz], 44],   // 2 ticket: too much
  [FRIEND - .2, [cx + 2.6, 1.3, cz + 3.6], [cx + 2.2, 1.25, cz + 3.0], [cx, .9, cz], [cx, .9, cz], 46],   // 3 the friend builds the crate
  [L(4), [cx, 2.4, cz + 2.8], [cx, 2.3, cz + 2.4], [cx, .9, cz], [cx, .9, cz], 50],                    // 4 inside: torch, water, food
  [L(5), [cx - 3, 1.2, cz + 6], [cx - 2.4, 1.2, cz + 5], [cx + 2, 2, cz - 6], [cx + 2, 2, cz - 6], 52],   // 5 fog, the runway, a whole day
  [L(6), [mx, my, mz + 3.4], [mx, my, mz + 3.0], [mx, my, mz], [mx, my, mz], 44],                      // 6 the route map
  [HEAT - .4, [cx + .4, 1.4, cz + 2.2], [cx + .3, 1.35, cz + 1.8], [cx, 1.1, cz], [cx, 1.15, cz], 46],   // 7 Bombay heat inside the box
  [L(7), [cx + 2.4, 1.4, cz + 4.6], [cx + 2, 1.35, cz + 4], [cx, 1.0, cz], [cx - .6, 1.0, cz + .6], 48],   // 8 Perth: he climbs out and walks off
  [L(8), [cx - .5, 1.5, cz + 5], [cx - .4, 1.45, cz + 4.4], [cx - .6, 1.1, cz], [cx - .6, 1.1, cz], 48],   // 9 nobody noticed / home
  [L(9), [cx + .3, 1.3, cz + 3.4], [cx + .2, 1.3, cz + 2.6], [cx, 1.1, cz], [cx, 1.15, cz], 46],       // 10 genius or crazy
];
const TRANS = [null, 'dark', 'whip', 'whip', 'dark', 'dark', 'whip', 'whip', 'dark', 'whip', 'dark'];
const MOOD = ['day', 'memory', 'day', 'day', 'interior', 'storm', 'day', 'sunny', 'sunny', 'golden', 'dusk'];

const talk = t => ({ mouth: Math.sin(t * 13) > 0 ? 'o' : 'smile' });
const inBox = (o = {}) => reg.at(cx, TOP - .9 + (o.dy ?? 0), cz + .05).set({ sit: true, arms: [{ x: -60, y: -10, bend: 30 }, { x: 60, y: -10, bend: -30 }], ...o });
function stage(t, k) {
  ALL.forEach(a => a.hide()); SET.show('tk', k === 2); SET.show('mp', k === 6);
  SET.lid(k === 0 ? clamp((t - MAILED) / .5) * 1.3 : k === 4 || k === 7 ? 1.4 : k === 8 ? clamp((t - CLIMB + .3) / .4) * 1.8 : k === 10 ? 1.5 : 0);
  SET.map(k === 6 ? clamp((t - L(6)) / (HEAT - L(6))) : 1);
  if (k === 0 && t > MAILED) inBox({ face: t > BOX ? EXPR.proud : EXPR.surprised, look: .4, dy: -.2 + clamp((t - MAILED) / .5) * .2 });
  if (k === 1) { reg.at(-.4, 0, 1.6).set({ arms: [{ x: -40, y: 150 }, { x: 70, y: -120, bend: 40 }], props: [null, 'spear'], face: t > BROKE ? EXPR.sad : EXPR.proud, look: .4 });
    if (t > BDAY) reg.set({ arms: [{ x: -40, y: 150 }, { x: 40, y: 140 }], props: [null, 'spear'], face: EXPR.determined, look: .5 }); }
  if (k === 2) reg.at(tx + .9, 0, tz + .6).set({ arms: [{ x: -40, y: 150 }, { x: 40, y: 140 }], face: EXPR.shocked, look: -.7, flip: true });
  if (k === 3) { pal.at(cx + .9, 0, cz + .8).set({ arms: [{ x: -40, y: 150 }, { x: -90, y: -40 + Math.abs(Math.sin(t * 9)) * 60, bend: -30 }], props: [null, 'axe'], face: EXPR.determined, look: -.6, flip: true });
    reg.at(cx - 1.1, 0, cz + .7).set({ arms: [{ x: -40, y: 150 }, { x: 100, y: -60 }], face: { ...EXPR.happy, ...talk(t) }, look: .6 }); }
  if (k === 4) inBox({ props: t > WATER ? ['bottle', t > FOOD ? 'bread' : null] : [null, 'torch'], face: EXPR.happy, look: .2 });
  if (k === 5) crew[0].at(cx + 1.2, 0, cz + .4).set({ arms: [{ x: -40, y: 150 }, { x: 40, y: 140 }], face: EXPR.sleepy, look: .3 });
  if (k === 7) inBox({ face: { ...EXPR.scared, sweat: 1 }, look: .1, arms: [{ x: -80, y: -60, bend: 40 }, { x: 80, y: -60, bend: -40 }] });
  if (k === 8) { if (t < WALKED) inBox({ dy: clamp((t - CLIMB) / .6) * .5, face: EXPR.happy, look: .3 }); else { const u = clamp((t - WALKED) / 1.6); reg.at(cx - .2 - u * 1.4, 0, cz + .9).set(walk(t * 8, 1, { face: EXPR.proud, look: -.7, flip: true })); } }
  if (k === 9) { crew.forEach((a, i) => a.at(cx - 1.6 + i * 2.4, 0, cz + .8).set({ arms: [{ x: -40, y: 150 }, { x: 40, y: 140 }], face: EXPR.deadpan, look: i ? -.6 : .6, flip: !!i }));
    if (t > HOME - .3) reg.at(cx - .6, 0, cz + 1.4).set({ arms: [{ x: -60, y: -150 }, { x: 60, y: -150 }], face: EXPR.laugh, look: .1 }); }
  if (k === 10) inBox({ face: t > CRAZY ? EXPR.smug : EXPR.proud, look: .2, arms: [{ x: -40, y: -10, bend: 30 }, { x: 70, y: -150, bend: 30 }] });
}

function overlay(t, k) {
  O.hook('HE MAILED', 'HIMSELF', t, L(2) - .2);
  O.tag('LONDON → AUSTRALIA · 1964', 480, t, W(1, 1), L(2) - .2, 66, '#ffd36a');
  O.label('REG SPIERS', 330, t, L(2) + .1, BROKE - .2, 80); O.tag('JAVELIN THROWER', 440, t, JAV - .1, BROKE - .2, 70, '#ffd36a');
  O.stamp('BROKE', 560, BROKE, t, { size: 150, dur: BDAY - BROKE });
  O.bubble(t, BDAY - .1, L(3) - .2, 720, 520, 150, g => { g.fillStyle = '#f2b8c8'; g.strokeStyle = '#1b1714'; g.lineWidth = 6; g.fillRect(-70, -20, 140, 70); g.strokeRect(-70, -20, 140, 70); g.fillStyle = '#efe6cc'; g.fillRect(-70, -40, 140, 22); g.strokeRect(-70, -40, 140, 22);
    for (const x of [-35, 0, 35]) { g.fillStyle = '#e8c050'; g.fillRect(x - 5, -80, 10, 40); g.fillStyle = '#ff8a3a'; g.beginPath(); g.arc(x, -88, 9, 0, 7); g.fill(); } });
  O.label('HIS FRIEND JOHN', 330, t, FRIEND, L(4) - .2, 66);
  O.tag('TORCH', 330, t, TORCH - .1, L(5) - .2, 80, '#ffd36a'); O.tag('WATER', 430, t, WATER - .1, L(5) - .2, 80, '#7ad0ff'); O.tag('FOOD', 530, t, FOOD - .1, L(5) - .2, 80, '#ffffff');
  O.stamp('FOG', 560, FOG, t, { size: 170, col: '#8a8e94', dur: DAY - FOG });
  O.big('24 HOURS', 470, DAY - .1, t, { size: 170, col: '#ffe14a', dur: L(6) - DAY });
  O.tag('BOMBAY HEAT', 330, t, HEAT - .4, L(7) - .2, 80, '#ff8a4a');
  O.big('63 HOURS', 470, HOURS - .1, t, { size: 180, col: '#ffe14a', dur: PERTH - HOURS + .4 });
  O.tag('PERTH', 330, t, PERTH - .1, L(8) - .2, 100, '#ffffff');
  O.stamp('NOBODY NOTICED', 560, NOBODY, t, { size: 110, dur: HOME - NOBODY });
  O.tag('HOME FOR HER BIRTHDAY', 330, t, HOME - .1, L(9) - .2, 64, '#ffd36a');
  O.tag('GENIUS…', 300, t, GENIUS - .1, DUR, 110, '#7ad0ff'); O.tag('OR CRAZY?', 420, t, CRAZY - .1, DUR, 110, '#ff8a4a'); O.tag('COMMENT ↓', 540, t, CRAZY + .6, DUR, 66, '#ffffff');
}

film({ S, F, ov, SHOTS, TRANS, MOOD, stage, overlay, actors: ALL,
  events: ev => {
    ev(0, 'plane', { d: 4 }); ev(MAILED, 'creak'); ev(BOX, 'sting'); ev(BROKE, 'stamp'); ev(BDAY, 'pop'); ev(TICK, 'ding'); ev(FRIEND, 'bang'); ev(FRIEND + .4, 'bang'); ev(FRIEND + .8, 'bang');
    ev(TORCH, 'pop'); ev(WATER, 'pop'); ev(FOOD, 'pop'); ev(FOG, 'wind', { d: 3.5 }); ev(DAY, 'tick', { d: 1 }); ev(PARIS, 'plane', { d: 3 }); ev(HEAT, 'drip', { d: 1.2 }); ev(HOURS, 'tick', { d: 1 }); ev(PERTH, 'sting');
    ev(CLIMB, 'creak'); ev(WALKED, 'steps', { d: 1.6 }); ev(NOBODY, 'tick', { d: .8 }); ev(HOME, 'crowd', { d: 1.5 }); ev(GENIUS, 'pop'); ev(CRAZY, 'pop');
  } });
