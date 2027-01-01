// main.js — "Why the Boston Molasses Flood was so deadly" (15 Jan 1919).
import { makeStage } from './engine/world.js';
import { person, drawPerson, Actor, walk } from './engine/stick.js';
import { timing, overlays, film, clamp, lerp, ease } from './engine/story.js';
import { crowd } from './engine/extras.js';
import { buildSet, TANK } from './set.js';

const F = await timing(), { L, W, DUR } = F;
const S = makeStage(1080, 1920, { exposure: 1.05 }); S.ticks = [];
S.bloom.strength = .25; S.bloom.threshold = .97;
S.dof.uniforms.aperture.value = .004; S.dof.uniforms.maxblur.value = .02;
const SET = buildSet(S), ov = document.getElementById('ov').getContext('2d'), O = overlays(ov);
const P = c => new Actor(person(S), drawPerson, c);

// ——— cast ———
const worker = P({ tunic: '#4a5a7a', hat: 'flatcap', hatCol: '#4a4038', suspenders: '#6a4a2a', collar: '#e8e0d0', hair: 'short', hairCol: '#3a2616', moustache: '#3a2616', eyes: 'big', brows: 'thick', persona: 'nervous', leg: 230, tall: 210, wide: 136, head: 94, belt: '#3a2a1a' });
const boss = P({ tunic: '#2a2a34', pattern: 'suit', hat: 'bowler', hatCol: '#1b1714', moustache: '#5a4a3a', nose: 'round', eyes: 'beady', brows: 'bushy', persona: 'smug', shape: 'pear', leg: 190, tall: 230, wide: 170, head: 92, badge: '#d9b44a' });
const kid = P({ tunic: '#8a3a2a', hat: 'flatcap', hatCol: '#6a5a48', freckles: true, eyes: 'big', brows: 'thin', persona: 'cheery', leg: 150, tall: 150, wide: 110, head: 90, scarf: '#d8c050' });
const lady = P({ tunic: '#5a3a6a', skirt: '#4a2a5a', hair: 'long', hairCol: '#6a3a1a', eyes: 'lash', brows: 'thin', persona: 'cheery', leg: 200, tall: 210, wide: 128, head: 90, collar: '#f4efe6' });
const sailors = [0, 1].map(i => P({ tunic: '#f4f4f0', hat: 'sailor', scarf: '#2a3a6a', eyes: i ? 'dot' : 'big', brows: i ? 'thick' : 'thin', persona: i ? 'cool' : 'cheery', leg: 230, tall: 200, wide: 126, head: 92, belt: '#2a3a6a' }));
const ALL = [worker, boss, kid, lady, ...sailors];
const FOLK = { pal: { hat: ['flatcap', 'bowler', undefined, 'flatcap'], tunic: ['#4a4a5a', '#6a4a3a', '#3a4a6a', '#7a3a2a', '#5a5a4a'], suspenders: [undefined, '#6a4a2a'], collar: [undefined, '#f4efe6'], jacket: [undefined, '#3a3a44'] } };
const CROWDS = [crowd(S, [[16, 0, 8.6, 'idle'], [21, 0, 8.4, 'chat'], [22.2, 0, 8.8, 'chat'], [30, 0, 8.5, 'wave'], [8, 0, 8.7, 'arms'], [-4, 0, 8.6]], { ...FOLK, seed: 41 })];
const run = (t, k = 0, o = {}) => walk(t * 13 + k, 1.3, { lean: .14, ...o });
const scared = { face: { eyes: 'wide', brows: 'worried', mouth: 'shout' } };

// story clock
const BURST = W(4, 7), RUSH = L(5);
const front = t => lerp(-14, 40, clamp((t - BURST) / (L(6) - BURST)));   // wave front, street x
const SHOTS = [
  [0, [17, 1.3, 3.2], [15, 1.4, 3.0], [-6, 2.4, 0], [-6, 2.6, 0], 52],                      // 0 a brown wave rolls down the street toward us
  [W(1, 10), [9.6, 1.5, 2.6], [9.2, 1.5, 2.3], [7.2, 1.5, .6], [7.2, 1.6, .6], 40],         // 1 the worker looks back — not water
  [L(2), [TANK[0] + 17, 2.2, 4], [TANK[0] + 14, 3, 3.5], [TANK[0], 7, TANK[1]], [TANK[0], 8, TANK[1]], 50],   // 2 the molasses tank
  [L(3), [TANK[0] + 4.4, 1.6, -3.4], [TANK[0] + 3.8, 1.8, -3.0], [TANK[0] + 1, 2.2, TANK[1] + 8], [TANK[0] + 1, 2.6, TANK[1] + 8], 46],   // 3 painted brown to hide leaks
  [L(4), [TANK[0] + 20, 1.2, 10], [TANK[0] + 18, 1.4, 9], [TANK[0], 6, TANK[1]], [TANK[0], 6, TANK[1]], 52],   // 4 the tank bursts
  [RUSH, [22, 1.5, 3.4], [21, 1.7, 3], [4, 2.6, -.5], [6, 2.4, -.5], 50],                 // 5 the wave tears down the street
  [L(6), [6, 1.4, 5], [5.4, 1.4, 4.4], [2, 1, 0], [2, 1, 0], 46],                           // 6 aftermath: stuck
  [L(7), [3.6, 1.2, 3.2], [3.3, 1.1, 2.8], [2, .9, .2], [2, .8, .2], 42],                   // 7 evening, thick as cement
  [L(8), [TANK[0] + 12, 1.6, 4], [TANK[0] + 10, 1.8, 3.4], [TANK[0] + 2, 1.6, -4], [TANK[0] + 2, 1.8, -4], 48],   // 8 freak accident or foreseen?
];
const TRANS = [null, 'whip', 'dark', 'whip', 'whip', 'whip', 'dark', 'dark', 'pillar'];
const MOOD = ['sunny', 'sunny', 'memory', 'memory', 'sunny', 'sunny', 'day', 'dusk', 'dusk'];

function stage(t, k) {
  ALL.forEach(a => a.hide());
  const burst = clamp((t - BURST) / .6), before = k >= 2 && k <= 4 && t < BURST;
  SET.burst(k === 2 || k === 3 ? 0 : k === 4 ? ease(burst) : 1);
  SET.drips.forEach((d, i) => { d.visible = k === 3; d.scale.y = .6 + .5 * Math.sin(t * 2 + i); });
  // the wave / flood state per shot
  if (k <= 1) { const fx = lerp(-6, 4.5, ease(t / W(1, 13))); SET.wave(fx, 5); SET.flood(-60, fx - 2, .5); }
  else if (before) { SET.wave(0, 0); SET.flood(0, 0, 0); }
  else if (k === 4) { const fx = TANK[0] + 6 + (t - BURST) * 9; SET.wave(t > BURST ? fx : 0, t > BURST ? 1 + 3.5 * burst : 0); SET.flood(TANK[0], t > BURST ? fx - 1 : TANK[0], .5 * burst); }
  else if (k === 5) { const fx = lerp(-10, 14, (t - RUSH) / (L(6) - RUSH)); SET.wave(fx, 5); SET.flood(-60, fx - 2, .55); }
  else { SET.wave(0, 0); SET.flood(-60, 60, k === 8 ? .35 : .6); }
  if (k === 0 || k === 1) {
    const u = t; worker.at(7.2 + u * .9, 0, .6).set(k === 1 ? { ...scared, look: -1, lean: .05 } : run(t, 0, scared));
    kid.at(9 + u * 1.1, 0, -1.4).set(run(t, 3, scared)); lady.at(4.2 + u * 1.0, 0, 1.6).set(run(t, 6, scared));
  }
  if (k === 2) { worker.at(TANK[0] + 9, 0, -6).set({ look: -.4 }); boss.at(TANK[0] + 11, 0, -5.6).set({ arms: [{ x: -40, y: 150 }, { x: -150, y: -80 }], face: { brows: 'up', mouth: 'smile' }, look: -.6 }); }
  if (k === 3) { worker.at(TANK[0] + 1, 0, TANK[1] + 8.8).set({ arms: [{ x: -40, y: 120 }, { x: -80, y: -200, bend: 20 }], props: ['bowl', null], face: { brows: 'worried', mouth: 'wobble', sweat: true }, look: -.4 });
    boss.at(TANK[0] + 3.2, 0, TANK[1] + 9.4).set({ arms: [{ x: 60, y: 40, bend: -30 }, { x: -60, y: 40, bend: 30 }], face: { brows: 'up', mouth: 'smirk' }, look: -.8 }); }
  if (k === 4) { worker.at(TANK[0] + 12, 0, -2).set(t > BURST ? run(t, 0, { ...scared, flip: true }) : { look: -.5 }); kid.at(TANK[0] + 14, 0, -3).set(t > BURST ? run(t, 2, scared) : { face: { brows: 'up', mouth: 'smile' } });
    if (t > BURST) { worker.at(TANK[0] + 12 + (t - BURST) * 3, 0, -2); kid.at(TANK[0] + 14 + (t - BURST) * 3.4, 0, -3); } }
  if (k === 5) { const fx = lerp(-10, 14, (t - RUSH) / (L(6) - RUSH)); lady.at(Math.max(fx + 1.2, 6 + (t - RUSH) * 1.2), 0, -1).set(run(t, 2, scared)); worker.at(Math.max(fx + 2, 9 + (t - RUSH)), 0, .4).set(run(t, 4, scared)); }
  if (k === 6) { worker.at(2, -.7, 0).set({ arms: [{ x: -90, y: -60 }, { x: 110, y: -150 }], face: { brows: 'worried', mouth: 'shout', sweat: true }, still: true });
    kid.at(4.4, -.4, -1.2).set({ arms: [{ x: -80, y: -120 }, { x: 80, y: -120 }], face: { brows: 'worried', mouth: 'o' }, still: true }); lady.at(-.6, -.6, -1).set({ arms: [{ x: -60, y: -30 }, { x: 60, y: -30 }], face: { brows: 'worried', mouth: 'wobble' }, still: true }); }
  if (k === 7) { const pull = clamp((t - W(7, 11)) / 3);
    worker.at(2, -.9 + pull * .3, .2).set({ arms: [{ x: -60, y: -40 }, { x: 140, y: -60 }], face: { eyes: 'half', brows: 'worried', mouth: 'wobble', sweat: true }, still: true });
    sailors[0].at(3.3, 0, .1).set({ arms: [{ x: -140, y: -20 }, { x: -60, y: 100 }], lean: -.2, face: { brows: 'worried', mouth: 'shout' }, look: -.8 });
    sailors[1].at(4.2, 0, -.4).set({ arms: [{ x: -120, y: 0 }, { x: -60, y: 120 }], lean: -.15, face: { brows: 'worried', mouth: 'flat' }, look: -.8 }); }
  if (k === 8) { worker.at(TANK[0] + 1, 0, -3.4).set({ face: { brows: 'worried', mouth: 'frown' }, look: .4 }); boss.at(TANK[0] + 3, 0, -4).set({ arms: [{ x: 60, y: 40, bend: -30 }, { x: -60, y: 40, bend: 30 }], face: { brows: 'flat', mouth: 'flat' }, look: -.6 }); }
}

function overlay(t, k) {
  O.hook('A WAVE KILLED 21 PEOPLE', "…AND IT WASN'T WATER", t, W(1, 10));
  O.big("NOT WATER!", 460, W(1, 12), t, { size: 150, col: '#ff8a4a' });
  O.tag('BOSTON · 1919', 280, t, W(1, 10), L(2), 90, '#ffffff');
  O.big('MOLASSES', 380, W(2, 2), t, { size: 170, col: '#c8803a', dur: 1.2 }); O.tag('2.3 MILLION GALLONS', 300, t, W(2, 5), L(3), 92, '#ffd36a'); O.tag('8.7 MILLION LITRES', 410, t, W(2, 5), L(3), 64, '#ffffff');
  O.tag('LEAKING', 300, t, W(3, 8), W(3, 11), 110, '#ff6a4a'); O.stamp('PAINTED BROWN', 420, W(3, 12), t, { size: 110, col: '#b0602a', dur: L(4) - W(3, 12) });
  O.tag('JANUARY 15, 1919', 280, t, W(4, 2), BURST, 90, '#ffffff'); O.flash(t, BURST, .5, '255,230,200'); O.big('BOOM!', 440, BURST, t, { size: 190, col: '#ff6a4a' });
  O.tag('UP TO 25 FT · 8 M HIGH', 300, t, W(5, 5), W(5, 13), 82, '#ffd36a'); O.tag('35 MPH · 56 KM/H', 300, t, W(5, 13), L(6), 96, '#ff8a4a');
  O.big('THE REAL KILLER?', 420, W(6, 5), t, { size: 120, col: '#ffffff', dur: 1.2 });
  O.tag('COLD = THICKER', 300, t, W(7, 4), W(7, 9), 96, '#7ad0ff'); O.big('LIKE CEMENT', 420, W(7, 9), t, { size: 140, col: '#c8803a', dur: 1.3 });
  O.tag('21 PEOPLE DIED', 320, t, W(7, 17), L(8), 100, '#ffffff');
  O.tag('FREAK ACCIDENT?', 300, t, W(8, 3), DUR, 84, '#ffd36a'); O.tag('OR SOMEONE SAW IT COMING?', 410, t, W(8, 6), DUR, 64, '#ff8a4a'); O.tag('COMMENT ↓', 520, t, W(8, 11), DUR, 66, '#7adf6a');
}

film({ S, F, ov, SHOTS, TRANS, MOOD, stage, overlay, actors: ALL, crowds: CROWDS,
  hot: /^(water\.?|molasses\.?|brown|burst|25|35|killer\.?|cement,|21)$/i,
  shake: (t, k) => k === 4 && t > BURST ? .12 * Math.exp(-(t - BURST) * 2.5) : k <= 1 ? .02 : k === 5 ? .04 : 0,
  events: ev => {
    ev(0, 'rumble', { d: L(2) }); ev(0, 'sting'); ev(W(1, 12), 'sting');
    ev(L(2), 'sea', { d: L(4) - L(2) }); ev(W(2, 2), 'pop'); ev(W(3, 8), 'drip', { d: L(4) - W(3, 8) });
    ev(BURST - .1, 'creak'); ev(BURST, 'bang'); ev(BURST + .05, 'rumble', { d: L(6) - BURST }); ev(RUSH, 'crowd', { d: L(6) - RUSH });
    ev(L(6), 'wind', { d: L(8) - L(6) }); ev(W(7, 9), 'stamp'); ev(L(8), 'sea', { d: DUR - L(8) });
  } });
