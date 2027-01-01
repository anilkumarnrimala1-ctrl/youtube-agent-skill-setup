// main.js — "Struck by lightning seven times, and survived": park ranger Roy Sullivan, Shenandoah, 1942–1977.
import { makeStage } from './engine/world.js';
import { person, drawPerson, Actor, DRESS, EXPR, walk } from './engine/stick.js';
import { timing, overlays, film, clamp, lerp, ease } from './engine/story.js';
import { buildSet, TOWER, TRUCK, TENT, DOCK } from './set.js';

const F = await timing(), { L, W, DUR } = F;
const S = makeStage(1080, 1920, {}); S.ticks = [];
S.dof.uniforms.aperture.value = .005; S.dof.uniforms.maxblur.value = .01;
const SET = buildSet(S); const ov = document.getElementById('ov').getContext('2d'), O = overlays(ov);
const P = c => new Actor(person(S), drawPerson, c);
const [tx, , tz] = TOWER, [kx, , kz] = TRUCK, [ex, , ez] = TENT, [dx, , dz] = DOCK, TH = 9.1;

// ——— cast ——— (royB: the same ranger, eyebrows burned off)
const RANGER = { tunic: '#8a7a4a', collar: '#6a5a34', pockets: 1, belt: '#4a3420', hat: 'slouch', hatCol: '#7a5a34', hair: '#5a3a22', boot: '#3a2414', strap: '#4a3420', ears: 1 };
const roy = P(RANGER), royB = P({ ...RANGER, brows: 'none' });
const ALL = [roy, royB];

const H1 = [W(1, 4), W(1, 6), W(1, 7)], SURV = W(1, 10), S42 = W(3, 3), TOE = W(3, 14), S69 = W(4, 3), BROWS = W(4, 6), Y70 = W(4, 7), S70 = W(4, 10), S72 = W(5, 3), CAN = W(5, 8),
  NO = W(6, 0), S73 = W(6, 5), POUR = W(6, 7) + .2, Y76 = W(6, 10), S76 = W(6, 12), S77 = W(7, 5), FISH = W(7, 8), GUIN = W(7, 9), OR = W(8, 4), LUCK = W(8, 6);
const HEAD = (x, y, z) => [x, y + 2, z];

const SHOTS = [
  [0, [.9, 1.9, 7.8], [.8, 1.85, 7], [.9, 1.5, -1], [.9, 1.55, -1], 46],                                          // 0 strike, strike, strike — survived
  [L(2), [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0], 50, t => { const x = -6 + (t - L(2)) * 1.1; return [[x + 1.5, 1.7, 12], [x + .3, 1.8, 4]]; }],   // 1 Shenandoah
  [L(3), [tx + 7, 5, tz + 17], [tx + 5, 6, tz + 14], [tx, 8, tz], [tx, 9.5, tz], 50],                               // 2 the lookout tower, 1942
  [TOE - .5, [tx + 1.2, TH + 1.7, tz + 6.2], [tx + 1, TH + 1.6, tz + 5.6], [tx + .6, TH + 1.1, tz + 1.6], [tx + .6, TH + 1, tz + 1.6], 44],   // 3 the toenail
  [L(4), [kx - .4, 1.9, kz + 8.6], [kx - .6, 1.85, kz + 8], [kx - .9, 1.4, kz + 2], [kx - .9, 1.45, kz + 2], 46],     // 4 1969: eyebrows
  [Y70, [1.6, 1.9, 7.4], [1.4, 1.85, 6.8], [1.2, 1.5, -1], [1.2, 1.55, -1], 46],                                    // 5 1970: shoulder
  [L(5), [.6, 2, 8.4], [.5, 1.9, 7.6], [.4, 1.5, 0], [.4, 1.55, 0], 48],                                            // 6 1972: hair on fire
  [CAN, [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0], 46, t => { const x = -5 + (t - CAN) * .9; return [[x + 1, 1.7, 9.8], [x + .2, 1.5, 4]]; }],   // 7 the can of water
  [L(6), [-3.4, 1.9, 11.6], [-3.6, 1.85, 11], [-4, 1.4, 5], [-4, 1.45, 5], 46],                                     // 8 1973: again → bucket
  [Y76, [ex + 1, 1.8, ez + 6.4], [ex + .9, 1.75, ez + 5.8], [ex + .3, 1.3, ez], [ex + .3, 1.35, ez], 46],              // 9 1976: ankle
  [L(7), [dx + 2.4, 1.8, dz + 4.6], [dx + 2.2, 1.85, dz + 4], [dx + 2, 1.6, dz - 3.5], [dx + 2, 1.7, dz - 3.5], 46],    // 10 1977: fishing
  [GUIN, [1.3, 1.8, 6.2], [1.2, 1.75, 5.6], [1.2, 1.5, -1], [1.2, 1.5, -1], 44],                                   // 11 world record
  [L(8), [.6, 1.6, 5.4], [.5, 1.4, 4.8], [.5, 1.7, 0], [.5, 2.1, 0], 44],                                           // 12 unluckiest, or luckiest?
];
const TRANS = [null, 'whip', 'dark', 'whip', 'whip', 'whip', 'whip', 'whip', 'whip', 'whip', 'whip', 'whip', 'dark'];
const MOOD = ['storm', 'day', 'storm', 'storm', 'storm', 'storm', 'storm', 'storm', 'storm', 'storm', 'storm', 'day', 'memory'];

const zap = (t, t0) => t > t0 && t < t0 + .6;
const jolt = (t, a) => { a.f.roll = Math.sin(t * 70) * .12; return { arms: [{ x: -170, y: -120 + Math.sin(t * 60) * 40 }, { x: 170, y: -120 - Math.sin(t * 60) * 40 }], legs: [{ x: -60, y: 130 }, { x: 60, y: 130 }], face: { ...EXPR.shocked, eyes: 'wide' }, squash: Math.sin(t * 50) * .06, still: 1 }; };
const sooty = { ...EXPR.dizzy, sweat: 1 };
function stage(t, k) {
  ALL.forEach(a => { a.hide(); a.f.roll = 0; }); SET.clear(); SET.cert.visible = false; SET.rain(MOOD[k] === 'storm');
  const n = t < S70 ? (k === 0 && t > W(1, 7) ? 7 : 2) : t < S72 ? 3 : t < GUIN ? 4 : 7; SET.count.set(n / 10);
  const hitAt = (t0, p, seed, a = roy) => { SET.strike(t, t0, HEAD(...p), seed); return zap(t, t0) ? jolt(t, a) : null; };
  if (k === 0) { const p = [.6, 0, .4]; let j = null; H1.forEach((h, i) => j = hitAt(h, p, i + 1) ?? j);
    roy.at(...p).set(j ?? (t > SURV ? { arms: [{ x: -40, y: 150 }, { x: 120, y: -170 }], face: { ...EXPR.proud, sweat: 1 }, look: .2 } : { arms: [{ x: -40, y: 150 }, { x: 40, y: 150 }], face: sooty, look: 0 })); }
  if (k === 1) roy.at(-6 + (t - L(2)) * 1.1, 0, 4).set(walk(t * 7, 1, { face: EXPR.happy, look: .9 }));
  if (k === 2 || k === 3) { const p = [tx + .6, TH, tz + 1.6], j = hitAt(S42, p, 4);
    roy.at(...p).set(j ?? (t < S42 ? { arms: [{ x: -50, y: -40, bend: -30 }, { x: 50, y: -40, bend: 30 }], props: ['binoc', null], face: EXPR.neutral, look: .5 }
      : { legs: [{ x: -30, y: 140 }, { x: 70, y: 40, bend: 40 }], arms: [{ x: 90, y: 110 }, { x: -150, y: -100 }], bob: -Math.abs(Math.sin(t * 9)) * 30, face: { ...EXPR.shouting, sweat: 1 }, look: .3 })); }
  if (k === 4) { const p = [kx - .9, 0, kz + 2], j = hitAt(S69, p, 5, t < S69 ? roy : royB);
    (t < S69 ? roy : royB).at(...p).set(j ?? (t < S69 ? { arms: [{ x: -40, y: 150 }, { x: 130, y: -40 }], face: EXPR.happy, look: .4 } : { arms: [{ x: -60, y: -190, bend: 40 }, { x: 40, y: 150 }], face: { ...EXPR.surprised, sweat: 1 }, look: 0 })); }
  if (k === 5) { const p = [1, 0, .4], j = hitAt(S70, p, 6); roy.at(...p).set(j ?? (t < S70 ? { arms: [{ x: -40, y: 150 }, { x: 40, y: 150 }], face: EXPR.nervous, look: .3 } : { arms: [{ x: 60, y: -150, bend: 60 }, { x: 40, y: 150 }], face: { ...EXPR.crying }, look: 0 })); }
  if (k === 6) { const run = t > S72 + .6, x = run ? .4 + Math.sin((t - S72) * 2.2) * 1.0 : .4, p = [x, 0, .6], j = hitAt(S72, [.4, 0, .6], 7);
    if (t > S72) SET.hairFire(p); roy.at(...p).set(j ?? (run ? walk(t * 14, 1.5, { arms: [{ x: -60, y: -200 }, { x: 60, y: -200 }], face: { ...EXPR.shouting, sweat: 1 }, look: Math.cos((t - S72) * 2.2) > 0 ? .9 : -.9 }) : { arms: [{ x: -40, y: 150 }, { x: 40, y: 150 }], face: EXPR.neutral, look: 0 })); }
  if (k === 7) roy.at(-5 + (t - CAN) * .9, 0, 4).set(walk(t * 6, .7, { arms: [{ x: -30, y: 140 }, { x: 60, y: 60 }], props: [null, 'bucket'], face: { ...EXPR.nervous, eyes: 'up' }, look: .4 }));
  if (k === 8) { const p = [-4, 0, 5], j = hitAt(S73, p, 8); if (t > S73 && t < POUR) SET.hairFire(p);
    roy.at(...p).set(j ?? (t < S73 ? { arms: [{ x: -30, y: 140 }, { x: 60, y: 60 }], props: [null, 'bucket'], face: t > NO ? EXPR.suspicious : EXPR.nervous, look: .3 }
      : t < POUR ? { arms: [{ x: -60, y: -200 }, { x: 90, y: -60 }], props: [null, 'bucket'], face: { ...EXPR.shouting, sweat: 1 }, look: .3 }
      : { arms: [{ x: -40, y: 150 }, { x: 20, y: -240, bend: 20 }], props: [null, 'bucket'], face: { ...EXPR.deadpan, sweat: 1 }, look: 0 })); }
  if (k === 9) { const p = [ex + .3, 0, ez], j = hitAt(S76, p, 9);
    roy.at(...p).set(j ?? (t < S76 ? { arms: [{ x: -40, y: 150 }, { x: 120, y: -30 }], props: [null, 'bowl'], face: EXPR.happy, look: .3 }
      : { legs: [{ x: -30, y: 140 }, { x: 70, y: 40, bend: 40 }], arms: [{ x: 90, y: 110 }, { x: -150, y: -100 }], bob: -Math.abs(Math.sin(t * 9)) * 30, face: { ...EXPR.crying }, look: .3 })); }
  if (k === 10) { const p = [dx + 2, .43, dz - 3.6], j = hitAt(S77, p, 10);
    roy.at(...p).set(j ?? (t < S77 ? { sit: 1, arms: [{ x: -40, y: 60 }, { x: 90, y: -30 }], props: [null, 'rod'], face: EXPR.happy, look: -.2 } : { arms: [{ x: -150, y: -150 }, { x: 150, y: -150 }], face: { ...EXPR.furious, sweat: 1 }, look: 0 })); }
  if (k === 11) { roy.at(1.2, 0, .4).set({ arms: [{ x: -80, y: -20 }, { x: 80, y: -20 }], face: { ...EXPR.proud, sweat: 1 }, look: 0 });
    SET.cert.visible = true; SET.cert.position.set(1.2, 1.25, .85); }
  if (k === 12) { roy.at(.5, 0, 0).set({ arms: [{ x: -40, y: 150 }, { x: 40, y: 150 }], face: t > OR ? { ...EXPR.suspicious, eyes: 'up' } : EXPR.nervous, look: 0 }); SET.strike(t, DUR - .7, [30, 0, -60], 11); }
}

function overlay(t, k) {
  O.hook('STRUCK 7 TIMES', 'AND SURVIVED', t, L(2) - .1);
  for (const h of [...H1, S42, S69, S70, S72, S73, S76, S77]) if (t > h && t < h + .15) O.flash(t, h, .15, '230,240,255');
  O.label('ROY SULLIVAN · PARK RANGER', 330, t, L(2) + .2, L(3), 56);
  const yr = [[L(3), '1942'], [L(4), '1969'], [Y70, '1970'], [L(5), '1972'], [W(6, 1), '1973'], [Y76, '1976'], [L(7), '1977']];
  yr.forEach(([t0, y], i) => O.tag(y, 300, t, t0, (yr[i + 1]?.[0] ?? GUIN) - .05, 120, '#ffd36a'));
  O.tag('UNLUCKIEST…', 300, t, L(8), DUR, 100, '#ff8a4a'); O.tag('OR LUCKIEST?', 420, t, OR, DUR, 100, '#7ad0ff'); O.tag('COMMENT ↓', 540, t, LUCK, DUR, 66, '#ffffff');
}

film({ S, F, ov, SHOTS, TRANS, MOOD, stage, overlay, actors: ALL,
  shake: t => [...H1, S42, S69, S70, S72, S73, S76, S77].some(h => t > h && t < h + .35) ? .06 : 0,
  events: ev => {
    ev(0, 'wind', { d: L(2) }); ev(0, 'drip', { d: L(2) });
    for (const h of [...H1, S42, S69, S70, S72, S73, S76, S77]) { ev(h, 'boom'); ev(h + .05, 'rumble', { d: 1.2 }); }
    ev(SURV, 'ding'); ev(L(2), 'jungle', { d: L(3) - L(2) }); ev(L(3), 'wind', { d: DUR - L(3) }); ev(TOE, 'boing'); ev(BROWS, 'pop');
    ev(S72 + .1, 'fire', { d: CAN - S72 - .2 }); ev(CAN, 'steps', { d: L(6) - CAN }); ev(NO, 'sting'); ev(S73 + .1, 'fire', { d: POUR - S73 - .1 }); ev(POUR, 'drip', { d: .8 }); ev(POUR, 'gulp');
    ev(S76 + .5, 'boing'); ev(L(7), 'sea', { d: GUIN - L(7) }); ev(GUIN, 'sting'); ev(OR, 'pop'); ev(LUCK, 'pop'); ev(DUR - .7, 'rumble', { d: .7 });
  } });
