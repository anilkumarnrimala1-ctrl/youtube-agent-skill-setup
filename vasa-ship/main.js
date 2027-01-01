// main.js — "The mightiest warship in the world sank before it left the harbour": the Vasa, Stockholm, 10 August 1628.
import { makeStage } from './engine/world.js';
import { person, drawPerson, Actor, DRESS, EXPR, walk } from './engine/stick.js';
import { timing, overlays, film, clamp, lerp, ease } from './engine/story.js';
import { crowd } from './engine/extras.js';
import { buildSet, LAND, QUAY, CAMP, MUSEUM, DECK } from './set.js';

const F = await timing(), { L, W, DUR } = F;
const S = makeStage(1080, 1920, {}); S.ticks = [];
S.dof.uniforms.aperture.value = .005; S.dof.uniforms.maxblur.value = .01;
const SET = buildSet(S); const ov = document.getElementById('ov').getContext('2d'), O = overlays(ov);
const P = c => new Actor(person(S), drawPerson, c);
const [cx, cy, cz] = CAMP, [mx, my, mz] = MUSEUM;

const LAUNCH = W(1, 3), SANK1 = W(1, 11), SIXTY = W(2, 3), KING = W(3, 1), BIGGER = W(3, 4), SO = W(3, 9), TALL = W(3, 14), TOPH = W(3, 16),
  THIRTY = W(4, 3), RAN = W(4, 5), ROCKED = W(4, 10), STOPPED = W(4, 14), AWAY = W(5, 3), NOBODY = W(5, 6), LAUNCHW = W(5, 10),
  GUST = W(6, 2), SHIP6 = W(6, 5), LEANED = W(6, 6), WATER = W(6, 8), SANK = W(6, 16), METRES = W(6, 19), LATER = W(7, 6), LIFTED = W(7, 9), WHOLE = W(7, 12), ITS = W(7, 13),
  KINGQ = W(8, 5), OR = W(8, 6), BUILDERS = W(8, 8);
const G2 = 1.25;   // after the King's order the ship is taller

// ——— cast ———
const king = P({ ...DRESS.king, beard: '#c89a4a', moustache: '#c89a4a', hair: '#c89a4a' });
const builder = P({ tunic: '#6a4a2e', apron: '#c8b48a', hat: 'beret', hatCol: '#1b1714', beard: '#8a8a8a', hair: '#8a8a8a', glasses: 1 });
const noble = P({ tunic: '#2a2a3a', collar: '#f4f0e4', hat: 'slouch', hatCol: '#1b1714', moustache: '#3a2616', hair: '#3a2616' });
const capt = P({ tunic: '#2a3a6a', sash: '#e8c040', collar: '#f4f0e4', hat: 'slouch', hatCol: '#1b1714', beard: '#5a3a22', hair: '#5a3a22', boot: '#3a2414', bootTop: 1 });
const SAILOR = (i) => ({ tunic: ['#e8dcc0', '#c8b48a', '#d8c8a8'][i % 3], pattern: i % 2 ? 'stripes' : null, p1: 'rgba(40,60,120,.35)', hat: ['beret', 'flatcap', null][i % 3], hatCol: ['#c8302a', '#3a3a3a', '#2a5ac8'][i % 3],
  hair: ['#3a2616', '#c8742a', '#1b1714', '#e8c060'][i % 4], beard: i % 3 === 1 ? '#5a3a22' : null, shorts: '#6a5a4a' });
const sailors = [...Array(8)].map((_, i) => P(SAILOR(i)));
const sold = [P({ ...DRESS.soldier, tunic: '#2a5ac8', hat: 'helmet', hatCol: '#8a8a8a' }), P({ ...DRESS.soldier, tunic: '#e8c040', hat: 'helmet', hatCol: '#8a8a8a' })];
const ALL = [king, builder, noble, capt, ...sailors, ...sold];
const QC = crowd(S, [...Array(22)].map((_, i) => [-12 + i * 1.3 + (i % 2) * .4, LAND, QUAY + 1.6 + (i % 3) * 1.1, ['cheer', 'wave', 'point', 'cheer', 'idle'][i % 5]]), { seed: 16, pal: { hat: [undefined, 'beret', 'slouch', 'coif'] } });
const MC = crowd(S, [...Array(12)].map((_, i) => [mx - 10 + i * 1.8, my, mz + 8 + (i % 3) * 1.2, ['point', 'idle', 'chat', 'idle'][i % 4]]), { seed: 61 });
let horror = false, showQ = true;   // quay crowd reacts when the ship goes down
const qcUpdate = (t, cam) => { if (!showQ) { QC.people.forEach(p => p.a.hide()); return; } QC.update(t, cam); if (horror) QC.people.forEach((p, i) => p.a.visible !== false && p.a.f.m.visible && p.a.set({ arms: [{ x: -150, y: -150 + (i % 2) * 40 }, { x: 150, y: -150 }], face: i % 3 ? EXPR.horrified : EXPR.shocked, look: -.3 })); };

// ship-local placement of a person on deck (rolls with the ship)
let shipRoll = 0, grow = 1, capW = [0, 0, 0];
const onDeck = (a, lx, lz, pose) => { const [x, y, z] = SET.at(lx, DECK * grow, lz); a.at(x, y, z).set(pose); a.f.roll = shipRoll; return [x, y, z]; };

const SHOTS = [
  [0, [13, 3.4, QUAY + 13], [11, 3.2, QUAY + 12], [0, 8, -6], [1, 9, -6], 56],                                                       // 0 the mightiest warship
  [SANK1 - .15, [22, 5, 8], [21, 4.6, 7.4], [4, 3, -10], [4, 2.6, -10], 50],                                                       // 1 flash-forward: it sank
  [L(2), [6, 2.8, 12.4], [4.6, 2.7, 11.6], [-.5, 2, 0], [-1.5, 2, 0], 50],                                                              // 2 sixty-four bronze cannons
  [L(3), [3.6, 2.4, QUAY + 9], [3.4, 2.5, QUAY + 8.4], [3, 2.2, QUAY + 1], [3, 2.8, QUAY + 1], 50],                                  // 3 the King wants it bigger
  [SO - .1, [16, 2, 18], [15, 2.2, 17], [0, 5, 0], [0, 22, 0], 58],                                                                  // 4 far too tall, top-heavy
  [L(4), [19, 10, 6], [18, 9.6, 5.6], [-2, 4.6, 0], [-2, 4.5, 0], 40],                                                                // 5 thirty sailors run across
  [STOPPED - .2, [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0], 46, () => [[capW[0] + 3, capW[1] + 1.6, capW[2] + 5.6], [capW[0], capW[1] + 1.3, capW[2]]]],   // 6 STOP!
  [L(5), [cx + 3, cy + 1.9, cz + 8], [cx + 2.6, cy + 1.85, cz + 7.4], [cx, cy + 1.6, cz], [cx, cy + 1.7, cz], 48],                     // 7 the King away at war
  [NOBODY - .1, [3.6, 2.4, QUAY + 9], [3.2, 2.3, QUAY + 8.2], [3, 2.2, QUAY + 1], [3, 2.3, QUAY + 1], 50],                            // 8 nobody dared stop it
  [L(6), [14, 2.8, QUAY + 14], [13, 2.6, QUAY + 13], [2, 7, -8], [3, 6, -8], 56],                                                     // 9 setting sail; the gust
  [SHIP6 - .1, [34, 6, 26], [32, 5.6, 25], [6, 4, -8], [6, 3, -8], 50],                                                               // 10 she leans over
  [WATER - .1, [24, 1.8, -17], [23, 1.7, -16.4], [7, .6, -9.5], [7, .5, -9.5], 50],                                                           // 11 water pours in
  [SANK - .1, [7, 4.4, QUAY + 15], [6.6, 4.2, QUAY + 14.4], [6, 1.6, -8], [6, .8, -8], 54],                                               // 12 and it sank
  [L(7), [17, 9.5, 22], [16, 9, 21], [0, 1, 0], [0, 1.6, 0], 54],                                                                     // 13 1961: lifted out
  [ITS - .1, [mx + 16, my + 3, mz + 22], [mx + 14, my + 2.6, mz + 20], [mx, my + 5, mz], [mx, my + 6, mz], 56],                         // 14 the museum
  [L(8), [3.6, 2.2, QUAY + 7.4], [3.4, 2.15, QUAY + 6.8], [3.2, 2, QUAY + 1], [3.2, 2.1, QUAY + 1], 48],                              // 15 whose fault?
];
const TRANS = [null, 'whip', 'dark', 'whip', 'whip', 'whip', 'whip', 'whip', 'whip', 'whip', 'whip', 'whip', 'whip', 'dark', 'whip', 'whip'];
const MOOD = ['sunny', 'storm', 'day', 'day', 'sunny', 'day', 'day', 'dusk', 'day', 'sunny', 'day', 'day', 'storm', 'memory', 'day', 'day'];

const talk = t => ({ mouth: Math.sin(t * 13) > 0 ? 'o' : 'smile' });
function stage(t, k) {
  ALL.forEach(a => { a.hide(); a.f.roll = 0; }); horror = k === 12; showQ = k === 0 || k === 9 || k === 12; SET.salvage.visible = k === 13; SET.hall.visible = k === 14;
  grow = k < 3 ? 1 : k === 3 ? lerp(1, G2, ease(clamp((t - BIGGER) / 1.2))) : G2; shipRoll = 0;
  let pose = { grow, t, port: k === 2 ? clamp((t - SIXTY + .1) / 1.2) : k >= 9 ? 1 : 0, sail: 1 };
  SET.gust(t, GUST, false); SET.flood(t, false); SET.swirl(t, false, 0, 0);
  if (k === 0) pose = { ...pose, x: -2 + t * .4, z: -6, roll: Math.sin(t) * .02 };
  if (k === 1) { pose = { ...pose, x: 4, z: -10, y: -3.5 - (t - SANK1) * .6, roll: -.95 }; SET.swirl(t, true, 4, -10); }
  if (k === 2 || k === 3 || k === 8 || k === 15) pose = { ...pose, roll: Math.sin(t * .8) * .015, sail: k === 2 ? 1 : .05 };
  if (k === 4) pose = { ...pose, sail: .05, roll: t > TOPH - .3 ? Math.sin(t * 4) * .07 : 0 };
  if (k === 5 || k === 6) { const a = k === 5 ? .3 * clamp((t - RAN) / 2) : .3 * Math.exp(-(t - STOPPED) * .6); shipRoll = Math.sin(t * 2.4) * a; pose = { ...pose, sail: .05, roll: shipRoll }; }
  if (k === 7) {}
  if (k >= 9 && k <= 12) { const lean = k === 9 ? (t > GUST + .3 ? .18 * clamp((t - GUST - .3) / .8) : 0) : k === 10 ? lerp(.2, .62, ease(clamp((t - LEANED) / .8))) : k === 11 ? .66 + (t - WATER) * .04 : .9;
    const sink = k === 12 ? -(t - SANK) * 2.4 : k === 11 ? -(t - WATER) * .25 : 0;
    pose = { ...pose, x: 4 + (t - L(6)) * .5, z: -8, roll: -lean, y: sink, sail: k === 9 && t > GUST && t < GUST + 1.4 ? 1.35 : 1 };
    SET.gust(t, GUST, k === 9 && t > GUST - .3); SET.flood(t, k >= 11); SET.swirl(t, k === 12 && t > SANK + 1.2, pose.x, -8, 8); }
  if (k === 13) pose = { ...pose, x: 0, z: 0, roll: .04, y: lerp(-5, -.3, ease(clamp((t - LIFTED) / 1.6))), masts: false, dark: 1, port: .2 };
  if (k === 14) pose = { ...pose, x: mx, y: my + 2.6, z: mz, masts: true, sail: 0, dark: .6, port: .3, grow: 1 };
  SET.pose(pose);

  if (k === 0) [[2, 2.7], [-3, 2.6], [5, 2.4], [-6, 2.6]].forEach(([lx, lz], i) => onDeck(sailors[i], lx, lz, { arms: [{ x: -30, y: 150 }, { x: 70, y: -170 + Math.sin(t * 9 + i) * 20 }], face: EXPR.happy, look: .4 }));
  if (k === 3 || k === 8) { if (k === 3) king.at(2, LAND, QUAY + 2).set(t < BIGGER ? { arms: [{ x: -40, y: 150 }, { x: 120, y: -40 }], face: { ...EXPR.smug, ...talk(t) }, look: -.6 }
      : { arms: [{ x: -130, y: -170 }, { x: 140, y: -190 }], face: { ...EXPR.shouting }, look: -.9 });
    builder.at(4.2, LAND, QUAY + 2.3).set(k === 3 ? { arms: [{ x: -40, y: 150 }, { x: 60, y: 20, bend: 30 }], props: [null, 'scroll'], face: t > BIGGER ? { ...EXPR.nervous } : EXPR.neutral, look: -.6 }
      : { arms: [{ x: -110, y: -60, bend: -40 }, { x: 110, y: -60, bend: 40 }], face: { ...EXPR.nervous, sweat: 1 }, look: t % 1.2 < .6 ? -.8 : .8 });
    if (k === 8) noble.at(2.2, LAND, QUAY + 2.1).set({ arms: [{ x: -110, y: -60, bend: -40 }, { x: 110, y: -60, bend: 40 }], face: { ...EXPR.nervous }, look: t % 1.4 < .7 ? .8 : -.4 }); }
  if (k === 5 || k === 6) { const zrun = Math.sin(t * 2.4 - .9) * 2.5;
    sailors.forEach((a, i) => { const lx = -6 + i * 1.7, lz = k === 5 && t > RAN ? zrun + (i % 2) * .3 : (i % 2 ? 1 : -1) * 1.4;
      onDeck(a, lx, lz, k === 5 && t > RAN ? walk(t * 13 + i, 1.2, { face: t > ROCKED ? { ...EXPR.scared } : EXPR.happy, look: Math.cos(t * 2.4 - .9) > 0 ? .9 : -.9 }) : { face: k === 6 ? EXPR.scared : EXPR.neutral, arms: [{ x: -60, y: 100 }, { x: 60, y: 100 }], look: .4 }); });
    capW = onDeck(capt, -3, .3, k === 6 ? { arms: [{ x: -150, y: -170 }, { x: 150, y: -170 }], face: { ...EXPR.shouting }, look: .3 } : { arms: [{ x: -40, y: 150 }, { x: 60, y: 150 }], face: t > ROCKED ? EXPR.nervous : EXPR.proud, look: .5 }); }
  if (k === 7) { king.at(cx, cy, cz).set({ arms: [{ x: -40, y: 150 }, { x: 130, y: -190 }], props: [null, 'sword'], face: { ...EXPR.shouting }, look: -.5 });
    sold.forEach((a, i) => a.at(cx - 2.2 + i * 4.2, cy, cz - 1.5).set({ arms: [{ x: -40, y: 150 }, { x: 60, y: -40 }], props: [null, 'spear'], face: EXPR.determined, look: i ? -.6 : .6 })); }
  if (k === 9 || k === 10 || k === 11) [[1, 1.8], [-2, 1.2], [4, 2], [-4, 2.4]].forEach(([lx, lz], i) => onDeck(sailors[i], lx, lz - 3 - (k === 11 ? clamp(t - WATER) * .6 : 0),
    k === 9 && t < GUST + .3 ? { arms: [{ x: -30, y: 150 }, { x: 70, y: -170 }], face: EXPR.happy, look: .4 } : { arms: [{ x: -150, y: -150 }, { x: 150, y: -150 }], face: EXPR.horrified, look: .2 }));
  if (k === 12 && t > SANK + 1) sailors.slice(0, 4).forEach((a, i) => { a.at(1 + i * 2.2, -1.45 + Math.sin(t * 3 + i) * .08, -4 + (i % 2) * 2).set({ arms: [{ x: -70, y: -150 + Math.sin(t * 8 + i) * 30 }, { x: 70, y: -150 - Math.sin(t * 8 + i) * 30 }], face: EXPR.scared, look: .3 }); });
  if (k === 15) { king.at(2.2, LAND, QUAY + 2).set({ arms: [{ x: -40, y: 150 }, { x: 170, y: -20 }], face: t > OR ? EXPR.furious : EXPR.suspicious, look: .8 });
    builder.at(4.4, LAND, QUAY + 2.2).set({ arms: [{ x: -170, y: -20 }, { x: 40, y: 150 }], face: t > OR ? EXPR.furious : EXPR.nervous, look: -.8 }); }
}

function overlay(t, k) {
  O.hook('THE MIGHTIEST WARSHIP', 'SANK ON DAY ONE', t, L(2) - .1);
  O.tag('64 CANNONS', 330, t, SIXTY, L(3), 110, '#ffd36a');
  O.tag('30 SAILORS', 330, t, THIRTY, STOPPED - .2, 100, '#ffd36a');
  O.tag('1,300 M', 330, t, METRES - .2, L(7), 120, '#ffffff');
  O.tag('1961', 330, t, LATER - .2, ITS - .1, 130, '#ffd36a');
  O.tag('THE KING…', 300, t, KINGQ - .2, DUR, 100, '#7ad0ff'); O.tag('OR THE BUILDERS?', 420, t, OR, DUR, 80, '#ff8a4a'); O.tag('COMMENT ↓', 540, t, BUILDERS + .4, DUR, 66, '#ffffff');
}

film({ S, F, ov, SHOTS, TRANS, MOOD, stage, overlay, actors: ALL,
  crowds: [{ update: qcUpdate }, MC],
  shake: (t, k) => k === 12 ? .03 : k === 10 && t > LEANED ? .02 : 0,
  events: ev => {
    ev(0, 'sea', { d: DUR }); ev(0, 'crowd', { d: L(2) - .3 }); ev(LAUNCH, 'boom'); ev(LAUNCH + .6, 'boom'); ev(SANK1, 'sting'); ev(SANK1, 'rumble', { d: 1.5 });
    for (let i = 0; i < 6; i++) ev(SIXTY + i * .2, 'creak'); ev(W(2, 5), 'stamp');
    ev(BIGGER, 'boing'); ev(TALL, 'whoosh'); ev(TOPH, 'creak');
    ev(RAN, 'steps', { d: 2.6 }); ev(ROCKED, 'creak'); ev(ROCKED + .7, 'creak'); ev(STOPPED, 'horn');
    ev(L(5), 'battle', { d: NOBODY - L(5) }); ev(LAUNCHW, 'pop');
    ev(L(6), 'crowd', { d: 1.5 }); ev(GUST, 'wind', { d: 1.8 }); ev(GUST, 'whoosh'); ev(LEANED, 'creak'); ev(LEANED + .4, 'crowd', { d: 1.5 });
    ev(WATER, 'drip', { d: 2.2 }); ev(SANK, 'rumble', { d: 2.5 }); ev(SANK, 'sting'); ev(METRES, 'stamp');
    ev(LIFTED, 'rumble', { d: 1.6 }); ev(WHOLE, 'ding'); ev(ITS, 'crowd', { d: 1.5 }); ev(OR, 'pop'); ev(BUILDERS, 'pop');
  } });
