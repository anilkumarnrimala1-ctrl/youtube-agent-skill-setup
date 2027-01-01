// main.js — "Two broke miners fooled America's richest bankers": the Great Diamond Hoax of 1872.
import { makeStage } from './engine/world.js';
import { person, drawPerson, Actor, DRESS, EXPR } from './engine/stick.js';
import { timing, overlays, film, clamp, lerp, ease } from './engine/story.js';
import { buildSet, BANK, FIELD } from './set.js';

const F = await timing(), { L, W, DUR } = F;
const S = makeStage(1080, 1920, {}); S.ticks = [];
S.dof.uniforms.aperture.value = .007; S.dof.uniforms.maxblur.value = .014;
const SET = buildSet(S), ov = document.getElementById('ov').getContext('2d'), O = overlays(ov);
S.bloom.strength = .4;
const P = c => new Actor(person(S), drawPerson, c);
const [bx, bz] = BANK, [fx, fz] = FIELD;

// ——— cast ———
const arnold = P({ tunic: '#7a5a3a', hat: 'slouch', hatCol: '#5a4030', suspenders: '#3a2a1c', beard: '#4a3020', boot: '#4a3020', bootTop: 1, patch: 1, eyes: 'beady', brows: 'bushy', shape: 'pear', wide: 158 });
const slack = P({ tunic: '#5a6a7a', hat: 'flatcap', hatCol: '#4a4038', moustache: '#3a2616', scarf: '#a33a2a', boot: '#3a2a1c', eyes: 'dot', tall: 230, wide: 128 });
const ralston = P({ ...DRESS.banker, moustache: '#2a2018', hat: null, hair: '#3a2a1c', brows: 'thick', persona: 'grumpy' });
const partner = P({ ...DRESS.mayor, sash: null, moustache: '#8a8a8a', shape: 'pear', wide: 165 });
const janin = P({ ...DRESS.banker, hat: 'bowler', glasses: 1, tie: '#2a4a8a', tunic: '#4a4038', boot: '#2a1f18' });
const king = P({ tunic: '#6a6a4a', hat: 'slouch', hatCol: '#8a7a5a', jacket: '#5a5a3a', glasses: 1, pockets: 1, scarf: '#d8c090', bootTop: 1, boot: '#5a3a22', eyes: 'big', tall: 230 });
const ALL = [arnold, slack, ralston, partner, janin, king];

const POUR = W(1, 11), CRAZY = W(3, 6), REAL = W(3, 8), BLIND = W(4, 9), FOUND = W(4, 10), PAID = W(5, 3), CUT = W(7, 8);
const SHOTS = [
  [0, [bx + .6, 1.55, bz + 1.6], [bx + .3, 1.5, bz + 1.1], [bx - .3, 1.25, bz - 1.1], [bx - .3, 1.25, bz - 1.1], 38],        // 0 the bag of diamonds on the counter (macro push)
  [L(1) + 2.4, [bx + 1.6, 1.8, bz + 3.6], [bx + 1.2, 1.7, bz + 3.2], [bx - .4, 1.7, bz - 1.2], [bx - .4, 1.8, bz - 1.2], 46],   // 0b the miners and the banker
  [L(2), [fx + 2, 1.4, fz + 6.5], [fx + 1, 1.5, fz + 5.4], [fx, .6, fz], [fx, .7, fz], 46],                                      // 1 the secret field
  [L(3), [bx - .8, 1.75, bz + 3.2], [bx - .4, 1.7, bz + 2.6], [bx - .4, 1.8, bz - 1.6], [bx - .4, 1.9, bz - 1.6], 42],          // 2 the bankers go crazy, Tiffany's
  [L(4), [fx + 7, 1.7, fz + 7], [fx + 5, 1.7, fz + 6], [fx + 1, 1.4, fz + 1], [fx, 1.2, fz], 46],                               // 3 the expert, blindfolded, finds gems
  [FOUND + .2, [fx + .2, .7, fz + 2.2], [fx + .1, .55, fz + 1.8], [fx, .1, fz], [fx, .1, fz], 40],                              // 3b gems everywhere (macro)
  [L(5), [bx + 1.2, 1.7, bz + 2.8], [bx + .9, 1.65, bz + 2.2], [bx + .6, 1.6, bz - 1.2], [bx + .8, 1.65, bz - 1.2], 44],        // 4 half a million dollars
  [L(6), [fx - 6, 1.6, fz + 6], [fx - 4.6, 1.6, fz + 5], [fx, 1.3, fz + .5], [fx, 1.2, fz + .5], 44],                           // 5 the young geologist
  [L(7), [fx + .4, .55, fz + 1.4], [fx + .25, .45, fz + 1.0], [fx, .05, fz], [fx, .05, fz], 34],                                // 6 fresh dirt only; one already cut
  [L(8), [fx + 3, 1.6, fz + 6], [fx + 2.4, 1.6, fz + 5.2], [fx, 1.1, fz], [fx, 1.1, fz], 46],                                   // 7 they scattered them on the ground
  [L(9), [0, 1.7, 13], [0, 1.8, 11], [0, 1.6, 2], [0, 1.7, 2], 44],                                                             // 8 they got away with the money
];
const TRANS = [null, null, 'whip', 'whip', 'whip', null, 'whip', 'dark', null, 'dark', 'dark'];
const MOOD = ['interior', 'interior', 'golden', 'interior', 'golden', 'golden', 'interior', 'golden', 'golden', 'memory', 'golden'];

const wave = (t, i = 0) => ({ arms: [{ x: -90, y: -160 + Math.sin(t * 9 + i) * 25 }, { x: 90, y: -160 - Math.sin(t * 9 + i) * 25 }] });
function stage(t, k) {
  ALL.forEach(a => a.hide()); SET.sacks.forEach(s => s.visible = false);
  if (k <= 1) { arnold.at(bx - .7, 0, bz - .1).set({ arms: [{ x: 40, y: 150 }, { x: 160, y: -30 }], props: [null, t < POUR + .6 ? 'sack' : null], face: EXPR.smug, look: .5 });
    slack.at(bx - 1.7, 0, bz + .2).set({ face: { ...EXPR.proud }, look: .6 });
    ralston.at(bx + .2, 0, bz - 2.2).set(t > POUR ? { arms: [{ x: -120, y: -150 }, { x: 120, y: -150 }], face: EXPR.shocked, look: -.4 } : { face: EXPR.deadpan, look: -.5 }); }
  if (k === 2) { arnold.at(fx + .5, 0, fz + 2).set({ arms: [{ x: -30, y: 150 }, { x: -170, y: 60 }], face: EXPR.proud, look: .5 });
    slack.at(fx + 2.2, 0, fz + 1.4).set({ face: EXPR.happy, look: -.4 }); }
  if (k === 3) { ralston.at(bx - .9, 0, bz - 2.2).set(t > CRAZY ? { ...wave(t), face: EXPR.laugh, look: .3 } : { face: EXPR.surprised, look: .3 });
    partner.at(bx + .4, 0, bz - 2.4).set(t > CRAZY ? { ...wave(t, 2), face: { ...EXPR.happy, mouth: 'gasp' }, look: -.3 } : { face: EXPR.shocked, look: -.3 }); }
  if (k === 5) { janin.at(fx + .6, 0, fz - 1.6).set({ sit: true, arms: [{ x: -40, y: 100 }, { x: -120, y: 30 }], props: [null, 'glass'], face: EXPR.shocked, look: -.5 }); }
  if (k === 4) { const u = clamp((t - L(4)) / (BLIND - L(4) + .4)), x = lerp(fx + 3.6, fx + 1, ease(u));
    janin.at(x, 0, fz + 1.2).set(t < FOUND ? { blindfold: true, arms: [{ x: -150, y: 0 }, { x: 40, y: 150 }], face: { mouth: 'wobble' }, look: -.4 } : { arms: [{ x: -40, y: 150 }, { x: -120, y: 30 }], props: [null, 'glass'], face: EXPR.shocked, look: -.5 });
    arnold.at(x - 1, 0, fz + .8).set({ arms: [{ x: 130, y: -10 }, { x: 40, y: 150 }], face: EXPR.smug, look: .3 }); }
  if (k === 6) { ralston.at(bx + .4, 0, bz - 2.2).set({ arms: [{ x: -40, y: 150 }, { x: 140, y: -30 }], props: [null, 'cash'], face: { ...EXPR.happy, mouth: 'grin' }, look: .2 });
    arnold.at(bx + .3, 0, bz).set({ arms: [{ x: -150, y: -60 }, { x: 40, y: 150 }], face: t > PAID ? EXPR.laugh : EXPR.smug, look: -.4 });
    slack.at(bx + 1.4, 0, bz + .2).set({ arms: [{ x: -40, y: 150 }, { x: 120, y: 60 }], props: [null, t > PAID ? 'sack' : null], face: t > PAID ? EXPR.proud : EXPR.nervous, look: -.6 }); }
  if (k === 7) { const u = clamp((t - L(6)) / 2.2); king.at(lerp(fx - 3, fx - .9, ease(u)), 0, fz + 1.1).set(t > W(6, 9) ? { arms: [{ x: -40, y: 150 }, { x: 110, y: 40 }], props: [null, 'glass'], face: EXPR.suspicious, look: .6 } : { face: EXPR.neutral, look: .5 }); }
  if (k === 8) king.at(fx - .5, 0, fz + .7, .95).set({ arms: [{ x: -40, y: 150 }, { x: 100, y: 60 }], props: [null, 'glass'], face: t > CUT ? EXPR.shocked : EXPR.suspicious, look: .7 });
  if (k === 9) { const tos = Math.sin(t * 6) > 0; arnold.at(fx - .8, 0, fz + .6).set({ arms: [{ x: -30, y: 140 }, { x: 150, y: tos ? -40 : 40 }], props: [null, 'sack'], face: EXPR.smug, look: .3 });
    slack.at(fx + 1.4, 0, fz - .2).set({ arms: [{ x: -150, y: tos ? 40 : -40 }, { x: 30, y: 140 }], face: { ...EXPR.nervous }, look: -.5 }); }
  if (k === 10) { const w = (t - L(9)) * .9; arnold.at(-.9, 0, 3 - w * .3).set({ arms: [{ x: -40, y: 140 }, { x: 40, y: 150 }], props: ['sack', 'sack'], legs: [{ x: -32 + 20 * Math.sin(t * 8), y: 140 }, { x: 32 - 20 * Math.sin(t * 8), y: 140 }], face: EXPR.laugh, look: .4 });
    slack.at(.9, 0, 3.2 - w * .3).set({ arms: [{ x: -40, y: 140 }, { x: 40, y: 150 }], props: ['sack', null], legs: [{ x: -32 - 20 * Math.sin(t * 8), y: 140 }, { x: 32 + 20 * Math.sin(t * 8), y: 140 }], face: EXPR.proud, look: -.4 }); }
}

// a cut diamond (facets) drawn inside a thought bubble
const cutGem = (g, r) => { g.fillStyle = '#d8f4ff'; g.strokeStyle = '#1b1714'; g.lineWidth = 6; g.beginPath(); g.moveTo(-r * .6, -r * .15); g.lineTo(-r * .3, -r * .45); g.lineTo(r * .3, -r * .45); g.lineTo(r * .6, -r * .15); g.lineTo(0, r * .55); g.closePath(); g.fill(); g.stroke();
  g.lineWidth = 3; g.beginPath(); g.moveTo(-r * .6, -r * .15); g.lineTo(r * .6, -r * .15); for (const x of [-.3, 0, .3]) { g.moveTo(r * x, -r * .45); g.lineTo(r * x * .6, -r * .15); g.lineTo(0, r * .55); } g.stroke(); };

function overlay(t, k) {
  O.hook('2 BROKE MINERS', 'VS. AMERICA\'S RICHEST BANKERS', t, L(2) - .1);
  O.big('DIAMONDS?!', 470, POUR, t, { size: 150, col: '#9ae4ff', dur: 1.1 }); O.tag('SAN FRANCISCO · 1872', 450, t, W(1, 5), L(2), 60, '#ffd36a');
  O.label('A "SECRET" DIAMOND FIELD', 330, t, W(2, 5), L(3), 66); O.arrow(t, W(2, 12), L(3), 300, 1150, .5);
  O.stamp('CRAZY', 420, CRAZY, t, { size: 150, col: '#7adf6a', dur: 1.1 }); O.label('TIFFANY\'S: "REAL" ✓', 330, t, REAL, L(4), 70);
  O.label('BLINDFOLDED', 330, t, W(4, 8), FOUND, 74); O.tag('DIAMONDS + RUBIES', 330, t, FOUND + .2, L(5), 84, '#ff6a8a');
  O.big('$500,000+', 430, PAID, t, { size: 160, col: '#7adf6a', dur: 1.4 }); O.tag('(≈ $10 MILLION TODAY)', 560, t, PAID + .4, L(6), 56, '#ffffff');
  O.label('GEOLOGIST CLARENCE KING', 330, t, W(6, 2), L(7), 60); O.big('SOMETHING STRANGE…', 470, W(6, 10), t, { size: 110, col: '#ffd36a', dur: 1.2 });
  O.label('ONLY IN FRESH DIRT', 330, t, W(7, 3), CUT, 72); O.arrow(t, W(7, 3), CUT, 560, 1000, 1.2, 200);
  O.bubble(t, CUT, L(8), 760, 560, 170, cutGem); O.stamp('ALREADY CUT', 820, W(7, 14), t, { size: 110, dur: L(8) - W(7, 14) });
  O.label('CHEAP GEMS FROM LONDON', 330, t, W(8, 3), L(9), 64); O.stamp('SALTED', 460, W(8, 9), t, { size: 150, dur: 1.2 });
  O.tag('GENIUS?', 300, t, W(9, 7), DUR, 120, '#7adf6a'); O.tag('OR JUST CROOKS?', 420, t, W(9, 8), DUR, 92, '#ff6a4a'); O.tag('COMMENT ↓', 540, t, W(9, 9), DUR, 66, '#ffffff');
}

film({ S, F, ov, SHOTS, TRANS, MOOD, stage, overlay, actors: ALL,
  shake: (t, k) => k === 3 && t > CRAZY ? .02 : 0,
  events: ev => {
    ev(0, 'crowd', { d: L(2) }); ev(POUR, 'ding'); ev(POUR + .15, 'ding'); ev(POUR, 'sting');
    ev(L(2), 'wind', { d: L(3) - L(2) }); ev(L(3), 'crowd', { d: L(4) - L(3) }); ev(CRAZY, 'stamp'); ev(REAL, 'ding');
    ev(L(4), 'steps', { d: BLIND - L(4) + .4 }); ev(L(4), 'wind', { d: L(5) - L(4) }); ev(FOUND, 'sting'); ev(FOUND + .3, 'ding');
    ev(PAID, 'stamp'); ev(PAID + .1, 'ding'); ev(L(6), 'wind', { d: L(8) - L(6) }); ev(L(6), 'steps', { d: 2.2 }); ev(W(6, 10), 'sting');
    ev(CUT, 'pop'); ev(W(7, 14), 'stamp'); ev(L(8), 'rustle'); ev(W(8, 9), 'stamp'); ev(L(9), 'steps', { d: DUR - L(9) }); ev(L(9), 'crowd', { d: DUR - L(9) });
  } });
