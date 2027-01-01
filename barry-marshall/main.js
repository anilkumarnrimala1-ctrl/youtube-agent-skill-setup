// main.js — "He drank bacteria to prove everyone wrong": Barry Marshall, Helicobacter pylori and ulcers (Perth, 1984).
import { makeStage } from './engine/world.js';
import { person, drawPerson, Actor, DRESS, EXPR } from './engine/stick.js';
import { timing, overlays, film, clamp, lerp, ease } from './engine/story.js';
import { buildSet, LAB, HALL } from './set.js';

const F = await timing(), { L, W, DUR } = F;
const S = makeStage(1080, 1920, {}); S.ticks = [];
S.dof.uniforms.aperture.value = .006; S.dof.uniforms.maxblur.value = .012;
const SET = buildSet(S); const ov = document.getElementById('ov').getContext('2d'), O = overlays(ov);
const P = c => new Actor(person(S), drawPerson, c);
const [lx, lz] = LAB, [hx, hz] = HALL;

// ——— cast ———
const bm = P({ ...DRESS.doctor, tunic: '#7aa6c2', glasses: 0, hair: '#5a3a22', tie: '#c8302a' });
const rw = P({ ...DRESS.doctor, tunic: '#a0a8b0', hair: '#c8c4bc', beard: '#c8c4bc', glasses: 1, tie: '#2a6a3a' });
const d1 = P({ ...DRESS.doctor, tunic: '#c8b090', hair: 'wild', hairCol: '#8a8478', glasses: 1, shape: 'pear', wide: 170 });
const d2 = P({ ...DRESS.doctor, tunic: '#8a9aaa', hair: '#3a2a1c', moustache: '#3a2a1c', monocle: 1 });
const d3 = P({ ...DRESS.doctor, tunic: '#b8a8c8', hair: '#c8a060', glasses: 1 });
const ALL = [bm, rw, d1, d2, d3];

const DRANK1 = W(1, 4), PROVE = W(1, 10), STRESS = W(2, 6), SPICY = W(2, 8), BARRY = W(3, 0), FOUND = W(3, 5), BUG = W(3, 7), NOBODY = W(4, 0), NOTHING = W(4, 2), ACID = W(4, 6),
  DRANK = W(5, 2), HIMSELF = W(5, 5), DAYS = W(6, 0), VOMIT = W(6, 4), ANTI = W(6, 9), CURED = W(6, 10), CURABLE = W(7, 5), Y2005 = W(7, 7), NOBEL = W(7, 12), OR = W(8, 2), DOC = W(8, 4);

const SHOTS = [
  [0, [lx + .6, 1.8, lz + 4.4], [lx + .4, 1.75, lz + 3.7], [lx, 1.5, lz - 1.4], [lx, 1.55, lz - 1.4], 44],                      // 0 a cup of bacteria
  [L(2), [hx - .3, 2.1, hz + 6.4], [hx - .3, 2.05, hz + 5.8], [hx, 1.9, hz - 3], [hx, 1.95, hz - 3], 48],                         // 1 the textbook view
  [L(3), [lx - .2, 1.8, lz + 4.8], [lx - .1, 1.75, lz + 4.2], [lx + .3, 1.4, lz - 1.8], [lx + .3, 1.45, lz - 1.8], 46],           // 2 Marshall + Warren at the microscope
  [BUG - .1, [lx + 1.6, 2.05, lz - .5], [lx + 1.6, 2.05, lz - .75], [lx + 1.6, 2.05, lz - 3.3], [lx + 1.6, 2.05, lz - 3.3], 40],   // 3 the stomach board
  [L(4), [hx + .2, 1.8, hz + 5.4], [hx + .1, 1.8, hz + 4.8], [hx - .3, 1.5, hz - 1], [hx - .3, 1.55, hz - 1], 48],                // 4 nobody believed
  [L(5), [lx + .2, 1.7, lz + 3.4], [lx + .1, 1.68, lz + 2.8], [lx - .2, 1.55, lz - 1.2], [lx - .2, 1.6, lz - 1.2], 40],          // 5 he drinks it
  [L(6), [lx - .9, 1.8, lz + 4.4], [lx - .9, 1.75, lz + 3.9], [lx - 1, 1.6, lz - 2], [lx - 1, 1.65, lz - 2], 46],                 // 6 DAY 1…5, sick
  [ANTI, [lx + .3, 1.75, lz + 4], [lx + .2, 1.7, lz + 3.5], [lx, 1.45, lz - 1.2], [lx, 1.5, lz - 1.2], 44],                       // 7 antibiotics
  [L(7), [hx, 2.1, hz + 6.4], [hx, 2.05, hz + 5.8], [hx, 1.9, hz - 3], [hx, 1.95, hz - 3], 48],                                     // 8 the board changes its mind
  [Y2005 - .1, [hx + .3, 1.7, hz + 4.6], [hx + .3, 1.65, hz + 4], [hx + .2, 1.35, hz - 1], [hx + .2, 1.4, hz - 1], 44],         // 9 NOBEL PRIZE
  [L(8), [lx + .5, 1.75, lz + 4], [lx + .4, 1.7, lz + 3.5], [lx, 1.5, lz - 1.4], [lx, 1.55, lz - 1.4], 42],                     // 10 brave or reckless?
];
const TRANS = [null, 'whip', 'whip', 'whip', 'whip', 'whip', 'dark', 'whip', 'whip', 'whip', 'dark'];
const MOOD = ['interior', 'interior', 'interior', 'interior', 'interior', 'interior', 'storm', 'interior', 'interior', 'golden', 'memory'];

const talk = t => ({ mouth: Math.sin(t * 13) > 0 ? 'o' : 'smile' });
const cross = { arms: [{ x: 60, y: -40, bend: 60 }, { x: -60, y: -40, bend: -60 }] };
const sip = (t, t0) => { const u = clamp((t - t0) / .9, 0, 1); return { x: lerp(110, 30, ease(u)), y: lerp(-40, -150, ease(u)), bend: 40 }; };
function stage(t, k) {
  ALL.forEach(a => a.hide()); SET.nobel.visible = false;
  SET.diag.set(clamp((t - BUG) / (L(4) - BUG - .3), 0, 1) * .999 + (t > L(4) - .3 ? .001 : 0));
  SET.cb.set(t > L(7) ? 1 : 0);
  const day = clamp(Math.floor((t - DAYS) / .45) + 1, 1, 5), du = ((t - DAYS) / .45) % 1;
  SET.cal.show(day, day - 1, day === 1 ? 1 : clamp(du * 2.5, 0, 1));
  if (k === 0) bm.at(lx, 0, lz - 1.1).set({ arms: [{ x: -40, y: 150 }, t > DRANK1 ? sip(t, DRANK1) : { x: 110, y: -40, bend: 40 }], props: [null, 'cup'], face: t > PROVE ? EXPR.smug : EXPR.determined, look: .2 });
  if (k === 1 || k === 8) { const after = k === 8;
    d1.at(hx - 1, 0, hz - .9).set(after ? { arms: [{ x: -150, y: -110 }, { x: 150, y: -110 }], face: EXPR.shocked, look: .5 } : { ...cross, face: { ...EXPR.smug, ...(t > STRESS ? talk(t) : {}) }, look: .4 });
    d2.at(hx + 1, 0, hz - 1.1).set(after ? { arms: [{ x: -40, y: 150 }, { x: 40, y: -180, bend: 50 }], face: EXPR.embarrassed, look: -.5 } : { arms: [{ x: -40, y: 150 }, { x: -150, y: -100 }], face: EXPR.proud, look: -.7 }); }
  if (k === 2) { bm.at(lx + .9, 0, lz - 1.3).set({ arms: [{ x: -90, y: -20 }, { x: -60, y: 20 }], face: t > FOUND ? EXPR.surprised : EXPR.suspicious, look: -.2 });
    rw.at(lx - .6, 0, lz - 1.2).set({ arms: [{ x: -40, y: 150 }, { x: 140, y: -60 }], face: { ...EXPR.determined, ...talk(t) }, look: .5 }); }
  if (k === 4) { d1.at(hx - 1.9, 0, hz - 1.3).set({ arms: [{ x: -100, y: 60 }, { x: 100, y: 60 }], face: EXPR.laugh, look: .3 });
    d3.at(hx - .5, 0, hz - 1.7).set({ arms: [{ x: -40, y: 150 }, { x: 150, y: -110 }], face: t > NOTHING ? { ...EXPR.smug, ...talk(t) } : EXPR.laugh, look: .5 });
    bm.at(hx + 1.1, 0, hz - .8).set({ arms: [{ x: -40, y: 150 }, { x: 40, y: 150 }], face: EXPR.furious, look: -.6 }); }
  if (k === 5) bm.at(lx - .2, 0, lz - .9).set({ arms: [{ x: -40, y: 150 }, t > DRANK - .2 ? sip(t, DRANK - .2) : { x: 110, y: -40, bend: 40 }], props: [null, 'cup'],
    face: t > HIMSELF ? { ...EXPR.deadpan, sweat: 1 } : EXPR.determined, look: 0 });
  if (k === 6) bm.at(lx - .5, 0, lz - 1.1).set({ arms: [{ x: -40, y: 60, bend: -30 }, { x: 40, y: 60, bend: 30 }], props: [null, 'bowl'], face: { ...EXPR.dizzy, sweat: 1, ...(t > VOMIT && t < VOMIT + 1 ? { mouth: 'o' } : {}) }, look: .1 });
  if (k === 7) bm.at(lx, 0, lz - 1).set({ arms: [{ x: -40, y: 150 }, { x: 110, y: -80, bend: 40 }], props: [null, 'bottle'], face: t > CURED ? EXPR.laugh : EXPR.nervous, look: .2 });
  if (k === 9) { bm.at(hx - .4, 0, hz - 1).set({ arms: [{ x: -70, y: -30 }, { x: 70, y: -30 }], face: EXPR.proud, look: .1 });
    SET.nobel.visible = true; SET.nobel.position.set(hx - .4, 1.0, hz - .62);
    rw.at(hx + 1.1, 0, hz - 1.2).set({ arms: [{ x: -150, y: -150 }, { x: 150, y: -150 }], face: EXPR.laugh, look: -.4 }); }
  if (k === 10) bm.at(lx, 0, lz - 1.1).set({ arms: [{ x: -40, y: 150 }, { x: 110, y: -40, bend: 40 }], props: [null, 'cup'], face: t > OR ? EXPR.suspicious : EXPR.smug, look: .2 });
}

function overlay(t, k) {
  O.hook('HE DRANK BACTERIA', 'PERTH · 1984', t, L(2) - .1);
  O.label('BARRY MARSHALL & ROBIN WARREN', 330, t, BARRY, BUG - .1, 50);
  O.big('“IMPOSSIBLE!”', 480, NOTHING, t, { size: 120, col: '#ff8a4a', dur: 1.2 });
  O.big('GULP', 480, DRANK + .4, t, { size: 170, col: '#b8d07a', dur: .9 });
  O.stamp('CURED', 520, CURED + .1, t, { size: 150, col: '#3aa860', dur: L(7) - CURED - .1 });
  O.tag('BRAVE…', 300, t, L(8), DUR, 100, '#ffd36a'); O.tag('OR RECKLESS?', 420, t, OR, DUR, 100, '#ff8a4a'); O.tag('COMMENT ↓', 540, t, DOC, DUR, 66, '#ffffff');
}

film({ S, F, ov, SHOTS, TRANS, MOOD, stage, overlay, actors: ALL,
  events: ev => {
    ev(.3, 'drip', { d: .8 }); ev(DRANK1 + .2, 'gulp'); ev(PROVE, 'sting');
    ev(L(2), 'crowd', { d: 2.5 }); ev(SPICY, 'pop'); ev(FOUND, 'ding'); ev(BUG, 'woozy', { d: 1.8 });
    ev(NOBODY, 'crowd', { d: 1.5 }); ev(NOTHING, 'boing'); ev(ACID, 'pop');
    ev(DRANK, 'gulp'); ev(DRANK + .4, 'gulp'); ev(HIMSELF, 'sting');
    for (let i = 1; i < 5; i++) ev(DAYS + i * .45, 'paper'); ev(VOMIT, 'woozy', { d: 1.2 }); ev(ANTI, 'pop'); ev(CURED, 'ding');
    ev(L(7), 'stamp'); ev(Y2005, 'paper'); ev(NOBEL, 'sting'); ev(NOBEL + .2, 'crowd', { d: 1.2 }); ev(OR, 'pop'); ev(DOC, 'pop');
  } });
