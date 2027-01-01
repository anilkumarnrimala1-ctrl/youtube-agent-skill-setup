// main.js — "Titanic's baker survived 2 hours in the freezing sea": Charles Joughin, 14–15 April 1912.
import { makeStage } from './engine/world.js';
import { person, drawPerson, Actor, DRESS, EXPR } from './engine/stick.js';
import { timing, overlays, film, clamp, lerp, ease } from './engine/story.js';
import { buildSet, GALLEY, CABIN } from './set.js';

const F = await timing(), { L, W, DUR } = F;
const S = makeStage(1080, 1920, {}); S.ticks = [];
S.dof.uniforms.aperture.value = .006; S.dof.uniforms.maxblur.value = .014;
const SHIP = buildSet(S), ov = document.getElementById('ov').getContext('2d'), O = overlays(ov);
const P = c => new Actor(person(S), drawPerson, c);
const [gx, gz] = GALLEY, [cx, cz] = CABIN;

// ——— cast ———
const joughin = P({ ...DRESS.chef, scarf: null, moustache: '#4a3020', brows: 'thick', eyes: 'big', shape: 'pear', wide: 165, tall: 230 });
const baker1 = P({ ...DRESS.chef, hat: 'chef', tunic: '#f4f0e8', eyes: 'dot', tall: 215, wide: 130 });
const baker2 = P({ ...DRESS.chef, hat: 'chef', tunic: '#f4f0e8', freckles: 1, moustache: '#8a5a2a', tall: 225 });
const rower1 = P({ ...DRESS.sailor, shorts: null, tunic: '#2c3a5a', scarf: '#d8d0c0' }), rower2 = P({ ...DRESS.sailor, shorts: null, tunic: '#3a4a6a', moustache: '#3a2616' });
const ALL = [joughin, baker1, baker2, rower1, rower2];

const SECRET = W(1, 14), WHISKEY = W(1, 19), HIT = W(2, 8), BREAD = W(3, 7), DRINK = W(4, 9), CHAIRS = W(5, 6), RIDE = W(6, 10), WET = W(7, 3), HOURS = W(7, 16), DAWN = W(8, 1), OUT = W(8, 4);
const ride = t => clamp((t - L(6)) / (L(7) - L(6) + .2));
const shipPose = (t, k) => k === 0 ? SHIP.pose(.95, 13, .2) : k === 4 ? SHIP.pose(.12, .6, 1) : k === 5 ? (u => SHIP.pose(lerp(.3, .85, u), lerp(2, 19, ease(u)), 1 - u * .6))(ride(t)) : SHIP.pose(.9, 60, 0);
const jRide = t => { shipPose(t, 5); return SHIP.at(12.6, 0, 0); };
const SHOTS = [
  [0, [1.2, .7, 5.2], [1, .6, 4.4], [-1, .6, -6], [-1.2, .8, -6], 40],                                                    // 0 freezing sea at night, the baker afloat; whiskey
  [L(2), [cx + .9, 1.5, cz + 2.4], [cx + .7, 1.45, cz + 2], [cx - .8, 1.1, cz - 1.3], [cx - .8, 1.1, cz - 1.3], 48],          // 1 asleep, the iceberg hit
  [L(3), [gx + 1, 1.8, gz + 4.2], [gx + .8, 1.7, gz + 3.4], [gx + .6, 1.4, gz - 1], [gx + .4, 1.45, gz - 1], 48],           // 2 bread to the lifeboats
  [L(4), [cx - .1, 1.45, cz + 2.2], [cx - .3, 1.4, cz + 1.8], [cx - .8, 1.2, cz - 1.1], [cx - .8, 1.2, cz - 1.1], 46],       // 3 a drink in his cabin
  [L(5), [-2, 9, 16], [-1, 8.6, 14], [2, 6.4, 4], [3, 6.2, 5], 46],                                                         // 4 deck chairs over the side
  [L(6), 0, 0, 0, 0, 48, t => { const p = jRide(t); return [[p[0] + 4.5, p[1] + 1.2, p[2] + 7], [p[0] - .3, p[1] + 1, p[2]]]; }],   // 5 the stern rises; he rides it down
  [L(7), [1.4, .55, 3.6], [1.2, .5, 3], [0, .3, 0], [0, .35, 0], 36],                                                        // 6 head barely wet; two hours
  [L(8), [-6, 2.2, 16], [-5, 2, 14.5], [3, .5, 9.6], [3.5, .5, 10], 44],                                                     // 7 dawn: pulled into a lifeboat
];
const TRANS = [null, 'dark', 'whip', 'whip', 'dark', 'whip', 'dark', 'dark'];
const MOOD = ['night', 'interior', 'interior', 'interior', 'storm', 'storm', 'night', 'dusk'];

function stage(t, k) {
  ALL.forEach(a => a.hide()); shipPose(t, k); SHIP.ship.visible = k === 0 || k === 4 || k === 5;
  SHIP.floats(k === 0 || k >= 6); SHIP.boat.visible = k === 7;
  if (k === 0) joughin.at(0, -1.15, 0, 1).set({ arms: [{ x: -120, y: -40 }, { x: 120, y: -40 }], face: t > WHISKEY ? EXPR.smug : EXPR.deadpan, look: .3, bob: Math.round(Math.sin(t * 2) * 6) });
  if (k === 1) joughin.at(cx - .8, .3, cz - 1.2).set(t < HIT ? { sit: true, face: { eyes: 'closed', mouth: 'o' }, zzz: [[60, -20, 1, 1], [100, -70, 1.3, .8], [140, -130, 1.6, .6]].map(([x, y, s, a]) => [x, y - (t * 30 % 30), s, a]), look: .3 } : { sit: true, arms: [{ x: -90, y: -150 }, { x: 90, y: -150 }], face: EXPR.shocked, look: .4 });
  if (k === 2) { joughin.at(gx - .3, 0, gz + .3).set({ arms: [{ x: -40, y: 150 }, { x: 170, y: -30 }], face: EXPR.determined, look: .6 });
    const u = Math.max(0, t - BREAD + .6); baker1.at(gx + 1.2 + u * .9, 0, gz - .2 + u * .6).set({ arms: [{ x: -60, y: 40, bend: 30 }, { x: 60, y: 40 }], props: ['bread', null], face: EXPR.nervous, look: .5 });
    baker2.at(gx + 2.6 + u * .9, 0, gz - .6 + u * .6).set({ arms: [{ x: -60, y: 40 }, { x: 60, y: 40 }], props: [null, 'bread'], face: EXPR.surprised, look: .6 }); }
  if (k === 3) joughin.at(cx - .9, .3, cz - 1.1).set({ sit: true, arms: [{ x: -40, y: 100 }, { x: 70, y: t > DRINK ? -120 : 40 }], props: [null, 'bottle'], face: t > DRINK ? { ...EXPR.happy, blush: 1 } : EXPR.smug, look: .4 });
  if (k === 4) { const p = SHIP.at(3, 0, 5); joughin.at(p[0], p[1], p[2]).set({ arms: [{ x: -110, y: -140 }, { x: 110, y: -150 }], props: [null, 'chair'], face: EXPR.determined, look: .5 }); }
  if (k === 5) { const p = jRide(t); joughin.at(p[0], p[1], p[2]).set({ arms: [{ x: 120, y: -40 }, { x: 150, y: -20 }], face: t > RIDE ? EXPR.deadpan : EXPR.scared, look: .6 }); }
  if (k === 6) joughin.at(0, -1.1, 0, 1).set({ arms: [{ x: -130, y: -20 }, { x: 130, y: -20 }], face: t > HOURS ? { ...EXPR.sleepy, mouth: 'flat' } : EXPR.smug, look: .2, bob: Math.round(Math.sin(t * 2) * 5) });
  if (k === 7) { const u = clamp((t - OUT) / .8); rower1.at(2.2, -.6, 9.8).set({ sit: true, arms: [{ x: 120, y: 30 }, { x: 160, y: 20 }], face: EXPR.determined, look: .4 });
    rower2.at(4.6, -.6, 10.2).set({ sit: true, arms: [{ x: -160, y: 20 }, { x: -120, y: 40 }], face: EXPR.surprised, look: -.4 });
    joughin.at(3.4 + u * .2, lerp(-1.7, -.5, ease(u)), 8.8 + u * .9).set({ arms: [{ x: -130, y: -130 }, { x: 130, y: -130 }], face: u > .5 ? EXPR.proud : EXPR.sleepy, look: -.3 }); }
}

const bottle = (g, r) => { g.save(); g.rotate(-.3); g.fillStyle = '#9a5a1a'; g.strokeStyle = '#1b1714'; g.lineWidth = 7; g.beginPath(); g.roundRect(-r * .22, -r * .25, r * .44, r * .8, r * .1); g.fill(); g.stroke(); g.fillRect(-r * .08, -r * .6, r * .16, r * .38); g.strokeRect(-r * .08, -r * .6, r * .16, r * .38);
  g.fillStyle = '#f2e6c4'; g.fillRect(-r * .2, -r * .02, r * .4, r * .28); g.fillStyle = '#1b1714'; g.font = `900 ${r * .14}px sans-serif`; g.textAlign = 'center'; g.fillText('WHISKEY', 0, r * .16); g.restore(); };

function overlay(t, k) {
  O.hook('TITANIC\'S BAKER SURVIVED', '2 HOURS IN THE FREEZING SEA', t, SECRET);
  O.bubble(t, SECRET, L(2), 760, 560, 160, bottle); O.big('WHISKEY?!', 430, WHISKEY, t, { size: 150, col: '#ffb84a', dur: 1 });
  O.label('CHIEF BAKER CHARLES JOUGHIN', 330, t, W(2, 0), HIT, 56); O.flash(t, HIT, .3, '200,230,255'); O.stamp('ICEBERG!', 440, HIT, t, { size: 140, dur: L(3) - HIT });
  O.label('BREAD → LIFEBOATS', 330, t, W(3, 2), L(4), 70); O.arrow(t, BREAD, L(4), 760, 1080, .3, 200);
  O.label('BACK TO HIS CABIN…', 330, t, W(4, 2), DRINK, 66); O.big('A DRINK.', 470, DRINK, t, { size: 140, col: '#ffb84a', dur: .9 });
  O.label('DECK CHAIRS → THE SEA', 330, t, CHAIRS, L(6), 64); O.tag('SO PEOPLE COULD FLOAT', 450, t, W(5, 12), L(6), 64, '#7ad0ff');
  O.label('THE VERY BACK OF THE SHIP', 330, t, W(6, 3), RIDE, 60); O.big('LIKE AN ELEVATOR', 470, RIDE + .2, t, { size: 110, col: '#ffd36a', dur: 1.4 });
  O.label('"HEAD BARELY WET"', 330, t, W(7, 3), W(7, 7), 70); O.tag('WATER: −2 °C', 450, t, W(7, 11), L(8), 90, '#7ad0ff'); O.stamp('~2 HOURS', 600, HOURS, t, { size: 140, col: '#ffd36a', dur: L(8) - HOURS });
  O.label('DAWN · RESCUED', 330, t, DAWN, W(8, 7), 66);
  O.tag('THE WHISKEY?', 300, t, W(8, 7), DUR, 110, '#ffb84a'); O.tag('OR JUST LUCK?', 420, t, W(8, 11), DUR, 100, '#7adf6a'); O.tag('COMMENT ↓', 540, t, W(8, 12), DUR, 66, '#ffffff');
}

film({ S, F, ov, SHOTS, TRANS, MOOD, stage, overlay, actors: ALL,
  shake: (t, k) => k === 1 && t > HIT && t < HIT + .6 ? .06 : k === 5 ? .02 : 0,
  events: ev => {
    ev(0, 'sea', { d: L(2) }); ev(WHISKEY, 'sting'); ev(L(2), 'creak'); ev(HIT, 'boom'); ev(HIT, 'stamp');
    ev(L(3), 'steps', { d: L(4) - L(3) }); ev(L(3), 'alarm', { d: 1.2 }); ev(DRINK, 'gulp'); ev(L(5), 'sea', { d: DUR - L(5) }); ev(CHAIRS, 'whoosh'); ev(CHAIRS + .4, 'drip', { d: 1.2 });
    ev(L(6), 'creak'); ev(L(6), 'rumble', { d: L(7) - L(6) }); ev(RIDE, 'sting'); ev(HOURS, 'stamp'); ev(HOURS, 'tick', { d: L(8) - HOURS }); ev(OUT, 'drip', { d: 1.5 });
  } });
