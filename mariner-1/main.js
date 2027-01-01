// main.js — "How one missing symbol blew up a NASA rocket": Mariner 1, 22 July 1962.
import { makeStage } from './engine/world.js';
import { person, drawPerson, Actor, walk } from './engine/stick.js';
import { timing, overlays, film, clamp, lerp, ease } from './engine/story.js';
import { buildSet, ROOM, OFFICE } from './set.js';

const F = await timing(), { L, W, DUR } = F;
const S = makeStage(1080, 1920, { exposure: 1.05 }); S.ticks = [];
S.bloom.strength = .35; S.bloom.threshold = .9;
S.dof.uniforms.aperture.value = .003; S.dof.uniforms.maxblur.value = .015;
const SET = buildSet(S), ov = document.getElementById('ov').getContext('2d'), O = overlays(ov);
const P = c => new Actor(person(S), drawPerson, c);

// ——— cast ———
const officer = P({ tunic: '#f4f4ee', tie: '#2a3a6a', hair: 'short', hairCol: '#2a1a10', glasses: true, collar: '#ffffff', badge: '#d9b44a', eyes: 'big', brows: 'thick', persona: 'nervous', shape: 'box', leg: 210, tall: 210, wide: 140, head: 94, belt: '#2a2a2a' });
const flight = P({ tunic: '#c8d8e8', hair: 'short', hairCol: '#8a5a2a', ears: true, freckles: true, collar: '#ffffff', eyes: 'dot', brows: 'thin', persona: 'cheery', leg: 220, tall: 200, wide: 126, head: 96, belt: '#2a2a2a' });
const eng = [
  P({ tunic: '#f4f4ee', pattern: 'pockets', hair: 'bald', hairCol: '#5a5a5a', glasses: true, moustache: '#5a5a5a', eyes: 'beady', brows: 'bushy', browCol: '#7a7a7a', wrinkles: true, persona: 'grumpy', shape: 'pear', leg: 190, tall: 220, wide: 168, head: 92, belt: '#2a2a2a' }),
  P({ tunic: '#e8eef4', suspenders: '#2a3a6a', hair: 'side', hairCol: '#1b1714', glasses: true, eyes: 'big', brows: 'thin', persona: 'cool', leg: 240, tall: 205, wide: 120, head: 90, belt: '#2a2a2a' }),
];
const typist = P({ tunic: '#d86a8a', collar: '#ffffff', hair: 'long', hairCol: '#c88a3a', glasses: true, eyes: 'lash', brows: 'thin', cheeks: true, persona: 'smug', skirt: '#4a3a6a', leg: 200, tall: 200, wide: 124, head: 92 });
const ALL = [officer, flight, ...eng, typist];

// the flight: s = seconds of (scaled) flight; after VEER it swings off course and starts to wobble
const VEER = 4;
const path = s => { const v = Math.max(0, s - VEER); return [-v * v * 2.2 + Math.sin(v * 3) * v * .8, 2 + 3 * s + 1.4 * s * s, 0]; };
const tiltAt = s => { const v = Math.max(0, s - VEER); return v * .25 + Math.sin(v * 3) * v * .12; };
const CRASH_S = 9.5;
// story clock
const BLEW = W(1, 3), LIFT = W(2, 7), SWERVE = W(3, 5), PRESS = W(4, 10), DESTRUCT = W(4, 12), TYPED = W(6, 8), LEFT = W(6, 16), WOB = W(7, 6), GONE = W(7, 10), HYPHEN = W(7, 17);
const skyS = t => k => k === 0 ? 7 + t * 1.2 : 0;
const follow = (off, sOf) => t => { const q = path(sOf(t)); return [[q[0] + off[0], q[1] + off[1], q[2] + off[2]], [q[0], q[1] + 12, q[2]]]; };
const sOpen = t => 7.5 + t * .9, sClimb = t => clamp((t - L(3)) / (L(4) - L(3))) * 7.5, sEnd = t => 7.5 + (t - L(7)) * .9;
const SHOTS = [
  [0, 0, 0, 0, 0, 44, follow([34, -22, 80], sOpen)],                                                                 // 0 swerving rocket — it blows up
  [W(1, 10) - .2, [OFFICE[0] - 5.2, 3.9, -3.2], [OFFICE[0] - 5.5, 3.85, -4], [OFFICE[0] - 5.7, 3.9, -8], [OFFICE[0] - 5.8, 3.85, -8], 34],   // 1 the missing line
  [L(2), [20, 2.6, 46], [16, 3, 38], [0, 13, 0], [0, 15, 0], 48],                                                   // 2 on the pad, ignition
  [L(3), 0, 0, 0, 0, 46, t => { const q = path(sClimb(t)); return [[26, 3, 74], [q[0] * .6, q[1] * .8 + 6, 0]]; }],   // 3 launch… swerving
  [L(4), [ROOM[0] + 3.4, 2.1, 5], [ROOM[0] + 2.4, 2, 3.8], [ROOM[0] - .4, 2.6, -4], [ROOM[0] + .2, 2.2, -3], 46],   // 4 control room
  [DESTRUCT, 0, 0, 0, 0, 40, t => { const q = path(CRASH_S); return [[q[0] + 40, q[1] - 26, 90], [q[0], q[1] + 8, 0]]; }],   // 5 destruct
  [L(5), [OFFICE[0] + 3, 2.2, 6], [OFFICE[0] + 2, 2.2, 5], [OFFICE[0] - 2.5, 2.8, -6], [OFFICE[0] - 2.8, 2.9, -6], 48],    // 6 engineers trace it
  [L(6), [OFFICE[0] - 4.6, 3.8, -2.6], [OFFICE[0] - 5.2, 3.85, -3.6], [OFFICE[0] - 5.4, 3.85, -8], [OFFICE[0] - 5.8, 3.85, -8], 36],   // 7 a small bar
  [TYPED, [OFFICE[0] + 6, 2.1, 2.6], [OFFICE[0] + 5.4, 2, 1.8], [OFFICE[0] + 3.4, 1.4, -3], [OFFICE[0] + 3.6, 1.4, -3], 46],   // 8 typed into the computer
  [L(7), 0, 0, 0, 0, 42, follow([26, -14, 60], sEnd)],                                                             // 9 overreacts to wobbles
  [GONE, [30, 2, 70], [28, 2, 66], [0, 30, 0], [0, 18, 0], 50],                                                     // 10 $18.5 million, gone
  [HYPHEN, [OFFICE[0] + 6, 2.1, 2.6], [OFFICE[0] + 5.2, 2.1, 2.4], [OFFICE[0] + 3.4, 1.6, -3], [OFFICE[0] + 3.4, 1.6, -3], 44],  // 11 the most expensive hyphen
  [L(8), [OFFICE[0] + 4.5, 2, 7], [OFFICE[0] + 4.2, 2, 6.2], [OFFICE[0] + 3.6, 1.8, -2], [OFFICE[0] + 3.6, 1.8, -2], 48],  // 12 who's to blame?
];
const TRANS = [null, 'whip', 'dark', 'whip', 'whip', 'whip', 'dark', 'whip', 'whip', 'dark', 'whip', 'whip', 'pillar'];
const MOOD = ['dusk', 'interior', 'dusk', 'dusk', 'interior', 'dusk', 'interior', 'interior', 'interior', 'dusk', 'golden', 'interior', 'interior'];

function stage(t, k) {
  ALL.forEach(a => a.hide());
  SET.hideRocket(); SET.noTrail(); SET.boom([0, 0, 0], -1); SET.gantry.visible = true;
  SET.drawBoard(k === 7 ? clamp((t - W(6, 2)) / .8) : 1, k === 1 ? .6 + .4 * Math.sin(t * 8) : k === 7 && t > W(6, 5) ? 1 : 0);
  if (k === 0) { const s = sOpen(t); if (t < BLEW) { SET.fly(path(s), tiltAt(s) + Math.sin(t * 7) * .25, 1, t); SET.trail(path, Math.max(0, s - 7), s); } else { SET.trail(path, Math.max(0, sOpen(BLEW) - 7), sOpen(BLEW)); SET.boom(path(sOpen(BLEW)), t - BLEW); } }
  if (k === 2) { const b = clamp((t - LIFT) / .6); SET.fly([0, .6, 0], 0, b * .7, t); if (b > 0) SET.trail(s => [Math.sin(s * 9) * 3, .5 + s * .3, Math.cos(s * 7) * 3], 0, b * 6);
    flight.at(7, 0, 30).set({ arms: [{ x: -40, y: 150 }, { x: -170, y: -100 }], face: t > LIFT ? { eyes: 'wide', brows: 'up', mouth: 'bigteeth' } : { brows: 'up', mouth: 'smile' }, look: -.8 }); }
  if (k === 3) { const s = sClimb(t); SET.fly(path(s), tiltAt(s), 1, t); SET.trail(path, Math.max(0, s - 7), s); }
  if (k === 4) { SET.drawPlot(clamp((t - L(4) + 2) / (PRESS - L(4) + 2)));
    officer.at(ROOM[0] + 1.3, 0, -.8).set(t < PRESS ? { arms: [{ x: -40, y: 150 }, { x: 40, y: 150 }], face: { eyes: 'wide', brows: 'worried', mouth: 'wobble', sweat: true }, look: -.5 } : { arms: [{ x: -40, y: 150 }, { x: -150, y: 80 }], lean: -.1, face: { eyes: 'angry', brows: 'angry', mouth: 'teeth', sweat: true }, look: -.8 });
    flight.at(ROOM[0] - 2.6, 0, -.6).set({ arms: [{ x: -30, y: 150 }, { x: -150, y: -160 }], face: { eyes: 'wide', brows: 'worried', mouth: 'shout' }, look: -.9 }); }
  if (k === 5) { const at = path(CRASH_S); SET.trail(path, CRASH_S - 7, CRASH_S); if (t < DESTRUCT + .45) SET.fly(at, tiltAt(CRASH_S) + Math.sin(t * 7) * .3, 1, t); SET.boom(at, t - DESTRUCT - .45); }
  if (k === 6) { eng[0].at(OFFICE[0] - 1, 0, -4).set({ arms: [{ x: -40, y: 150 }, { x: -170, y: -150 }], face: { brows: 'angry', mouth: 'frown' }, look: -.9 });
    eng[1].at(OFFICE[0] + .8, 0, -3.4).set({ arms: [{ x: 50, y: 40, bend: 30 }, { x: -50, y: 40, bend: -30 }], face: { eyes: 'side', brows: 'raise', mouth: 'flat' }, look: -.6 }); }
  if (k === 8 || k === 11) { typist.at(OFFICE[0] + 3.4, 0, -1.6).set({ arms: [{ x: 90 + Math.sin(t * 30) * 12, y: 40 }, { x: -90 + Math.cos(t * 26) * 12, y: 40 }], face: k === 8 && t > LEFT ? { eyes: 'wide', brows: 'worried', mouth: 'o' } : { eyes: 'half', brows: 'flat', mouth: 'whistle' }, look: -.3 }); }
  if (k === 9) { const s = sEnd(t), wob = 1 + (t - L(7)) * .9; if (t < WOB + 1.4) { SET.fly(path(s), tiltAt(s) + Math.sin(t * 9) * .2 * wob, 1, t); } else SET.boom(path(sEnd(WOB + 1.4)), t - WOB - 1.4); SET.trail(path, Math.max(0, s - 7), Math.min(s, sEnd(WOB + 1.4))); }
  if (k === 10) { const u = t - GONE + 1.2; SET.boom([4, 34 - u * 4, -10], u); }
  if (k === 11) eng[1].at(OFFICE[0] + 5, 0, -1).set({ arms: [{ x: -40, y: 150 }, { x: -150, y: -60 }], props: [null, 'pipe'], face: { eyes: 'half', brows: 'raise', mouth: 'smirk' }, look: -.7 });
  if (k === 12) { typist.at(OFFICE[0] + 2.2, 0, -1.4).set({ arms: [{ x: -30, y: 150 }, { x: 190, y: -40 }], face: { brows: 'angry', mouth: 'shout' }, look: .8 });
    eng[0].at(OFFICE[0] + 4.6, 0, -1.8).set({ arms: [{ x: -190, y: -40 }, { x: 30, y: 150 }], face: { brows: 'angry', mouth: 'shout' }, look: -.8 });
    eng[1].at(OFFICE[0] + 5.6, 0, -3).set({ arms: [{ x: -60, y: -190 }, { x: 60, y: -190 }], face: { eyes: 'wide', brows: 'worried', mouth: 'wobble' }, look: -.4 }); }
}

// the handwritten symbol on a paper card: with the bar (right) and without it (wrong)
function card(t, t0, t1) {
  if (t < t0 || t >= t1) return; const a = clamp((t - t0) / .25) * clamp((t1 - t) / .25), s = 1 + .2 * Math.exp(-(t - t0) / .08);
  ov.save(); ov.globalAlpha = a; ov.translate(540, 620); ov.scale(s, s); ov.rotate(-.03);
  for (const [x, bar] of [[-230, true], [230, false]]) {
    ov.fillStyle = '#fbf6e6'; ov.strokeStyle = '#000'; ov.lineWidth = 8; ov.beginPath(); ov.roundRect(x - 190, -170, 380, 340, 24); ov.fill(); ov.stroke();
    ov.fillStyle = '#1b1714'; ov.font = 'italic 900 190px serif'; ov.textAlign = 'center'; ov.textBaseline = 'middle'; ov.fillText('R', x - 14, 20); ov.font = 'italic 700 90px serif'; ov.fillText('n', x + 72, 70);
    if (bar) { ov.lineWidth = 14; ov.lineCap = 'round'; ov.strokeStyle = '#1b1714'; ov.beginPath(); ov.moveTo(x - 70, -88); ov.lineTo(x + 50, -92); ov.stroke(); }
    ov.font = '900 64px "Inter Display"'; ov.lineWidth = 12; ov.strokeStyle = '#000'; ov.fillStyle = bar ? '#7adf6a' : '#ff4a3a'; const m = bar ? '✓ PAPER' : '✗ COMPUTER'; ov.strokeText(m, x, 225); ov.fillText(m, x, 225);
  }
  ov.restore();
}

function overlay(t, k) {
  O.hook('NASA BLEW UP ITS OWN ROCKET', 'OVER 1 MISSING LINE', t, W(1, 10) - .2);
  O.flash(t, BLEW, .6, '255,220,170'); O.big('BOOM!', 460, BLEW, t, { size: 180, col: '#ff8a4a' });
  O.tag('ONE TINY MISSING LINE', 300, t, W(1, 10), L(2), 78, '#ffd36a');
  O.tag('MARINER 1', 300, t, W(2, 3), W(2, 7), 110, '#ffffff'); O.tag('→ VENUS', 420, t, W(2, 7), L(3), 100, '#ffd36a');
  O.big('OFF COURSE!', 420, SWERVE, t, { size: 150, col: '#ff6a4a', dur: 1.3 });
  O.tag('SHIPPING LANES!', 300, t, W(4, 2), W(4, 7), 92, '#ff8a4a'); O.tag('RANGE SAFETY OFFICER', 300, t, W(4, 7), DESTRUCT, 72, '#ffffff');
  O.stamp('DESTRUCT', 420, DESTRUCT, t, { size: 150, dur: 1.2 }); O.flash(t, DESTRUCT + .45, .6, '255,220,170'); O.tag('293 SECONDS AFTER LAUNCH', 300, t, DESTRUCT + .6, L(5), 62, '#ffd36a');
  O.tag('ONE HANDWRITTEN EQUATION', 300, t, W(5, 5), L(6), 70, '#ffd36a');
  O.tag('A SMALL BAR ON TOP', 300, t, W(6, 4), TYPED, 84, '#ffd36a');
  O.tag('TYPED INTO THE COMPUTER…', 300, t, TYPED, LEFT, 70, '#ffffff'); card(t, LEFT - .2, L(7) - .1);
  O.big('OVERREACT', 420, WOB, t, { size: 150, col: '#ff8a4a', dur: 1.2 });
  O.tag('$18.5 MILLION', 300, t, GONE, HYPHEN, 120, '#7adf6a'); O.stamp('GONE', 470, W(7, 16), t, { size: 150, dur: HYPHEN - W(7, 16) + .1 });
  O.tag('“THE MOST EXPENSIVE', 280, t, HYPHEN, L(8), 76, '#ffffff'); O.tag('HYPHEN IN HISTORY”', 380, t, HYPHEN + .3, L(8), 92, '#ffd36a');
  O.tag('THE TYPIST?', 300, t, W(8, 3), DUR, 92, '#ff8a4a'); O.tag("OR THE CHECKERS?", 410, t, W(8, 9), DUR, 80, '#7ad0ff'); O.tag('COMMENT ↓', 520, t, W(8, 15), DUR, 66, '#7adf6a');
}

film({ S, F, ov, SHOTS, TRANS, MOOD, stage, overlay, actors: ALL,
  hot: /^(blew|missing|line\.?|venus\.?|swerving|destruct|bar|out\.?|overreact|eighteen|gone\.?|hyphen)$/i,
  shake: (t, k) => k === 0 && t > BLEW ? .12 * Math.exp(-(t - BLEW) * 3) : k === 5 && t > DESTRUCT + .45 ? .12 * Math.exp(-(t - DESTRUCT - .45) * 3) : k === 2 && t > LIFT ? .05 : k === 3 ? .03 : 0,
  events: ev => {
    ev(0, 'rocket', { d: BLEW }); ev(BLEW, 'boom'); ev(W(1, 10) - .2, 'sting'); ev(W(1, 10), 'paper');
    ev(L(2), 'wind', { d: LIFT - L(2) }); ev(LIFT, 'rocket', { d: L(4) - LIFT }); ev(SWERVE, 'sting');
    ev(L(4), 'alarm', { d: DESTRUCT - L(4) }); ev(L(4), 'beep', { d: DESTRUCT - L(4) }); ev(PRESS, 'stamp'); ev(DESTRUCT, 'whoosh'); ev(DESTRUCT + .45, 'boom');
    ev(L(5), 'tick', { d: TYPED - L(5) }); ev(TYPED, 'paper'); ev(TYPED, 'tick', { d: L(7) - TYPED }); ev(LEFT - .2, 'sting');
    ev(L(7), 'rocket', { d: WOB + 1.4 - L(7) }); ev(WOB + 1.4, 'boom'); ev(GONE, 'sea', { d: HYPHEN - GONE }); ev(W(7, 16), 'stamp'); ev(HYPHEN, 'ding');
    ev(L(8), 'tick', { d: DUR - L(8) });
  } });
