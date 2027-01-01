// main.js — "Play-Doh was invented to clean wallpaper": Kutol's wallpaper cleaner, Cincinnati; Kay Zufall's idea; the toy, 1956.
import { makeStage } from './engine/world.js';
import { person, drawPerson, Actor, EXPR, walk, dance } from './engine/stick.js';
import { timing, overlays, film, clamp, lerp, ease } from './engine/story.js';
import { buildSet, HOME, OFFICE, SCHOOL } from './set.js';

const F = await timing(), { L, W, DUR } = F;
const S = makeStage(1080, 1920, {}); S.ticks = [];
S.dof.uniforms.aperture.value = .006; S.dof.uniforms.maxblur.value = .012;
const SET = buildSet(S); S.bloom.strength = .3; const ov = document.getElementById('ov').getContext('2d'), O = overlays(ov);
const P = c => new Actor(person(S), drawPerson, c);
const [hx, hz] = HOME, [ox, oz] = OFFICE, [cx, cz] = SCHOOL;

// ——— cast ———
const wife = P({ tunic: '#6a8ab8', skirt: '#6a8ab8', apron: '#f4f1ea', hair: 'long', hairCol: '#5a3a22', persona: 'grumpy', scarf: '#c8302a', boot: '#3a2a1c' });
const boss = P({ tunic: '#4a4a5a', pattern: 'suit', tie: '#c8302a', glasses: 1, hair: 'side', hairCol: '#7a7a74', moustache: '#7a7a74', persona: 'nervous', shape: 'pear', wide: 165, boot: '#111' });
const kay = P({ tunic: '#d8a0b0', jacket: '#7a9a5a', skirt: '#5a6a8a', hair: 'curly', hairCol: '#e8c060', persona: 'cheery', boot: '#5a3a22', glasses: 1 });
const kid = { leg: 95, tall: 190, boot: '#3a2a1c' };
const k1 = P({ ...kid, tunic: '#e8402a', shorts: '#2a4a8a', hair: 'spiky', hairCol: '#c8742a', persona: 'dopey' });
const k2 = P({ ...kid, tunic: '#f2d040', skirt: '#3aa850', hair: 'long', hairCol: '#1b1714', persona: 'cheery', skin: '#a8724a' });
const k3 = P({ ...kid, tunic: '#3a8ad8', shorts: '#5a4a3a', hat: 'cap', hatCol: '#e8402a', hair: 'short', hairCol: '#5a3a22', persona: 'smug' });
const ALL = [wife, boss, kay, k1, k2, k3];

const CLEAN = W(1, 4), COAL = W(2, 0), BLACK = W(2, 3), COMPANY = W(2, 10), CINCI = W(2, 12), PUTTY = W(2, 16), SWITCH = W(3, 2), NOBODY = W(3, 9), BROKE = W(4, 6),
  KAY = W(5, 5), KIDS = W(5, 9), CLAY = W(5, 15), DETERG = W(6, 3), COLOURS = W(6, 5), TOY = W(6, 11), Y56 = W(7, 3), SHELVES = W(7, 7), BEST = W(7, 14), OR = W(8, 2), HIST = W(8, 8);

const streak = t => lerp(.3, .55, clamp((t - PUTTY + .3) / (L(3) - PUTTY + .3)));
const SHOTS = [
  [0, [hx - .3, 1.65, 1.5], [hx - .45, 1.7, .9], [hx - .7, 1.7, -3.2], [hx - .8, 1.8, -3.2], 46],                       // 0 rolling putty on the wallpaper
  [L(2), [hx + 2.1, 1.25, .5], [hx + 2.1, 1.1, -.2], [hx + 2.1, .75, -3.2], [hx + 2.1, .7, -3.2], 46],                 // 1 the coal fire and its soot
  [COMPANY - .2, [ox + 1.1, 1.6, 1.6], [ox + 1.1, 1.55, 1.0], [ox + 1.5, 1.3, -3], [ox + 1.6, 1.3, -3], 46],            // 2 the company, the cans
  [PUTTY - .3, [hx - .7, 2.0, -.95], [hx - .6, 2.0, -1.35], [hx - .7, 2.0, -3.3], [hx - .6, 2.0, -3.3], 44, t => { const x = hx - 2.1 + streak(t) * 2.73; return [[x + .2, 2.0, -1.25 - (t - PUTTY) * .1], [x, 1.95, -3.3]]; }],           // 3 insert: the clean streak
  [L(3), [ox - 1.5, 1.7, 1.4], [ox - 1.6, 1.7, .9], [ox - 1.8, 1.6, -3], [ox - 1.9, 1.65, -3], 46],                   // 4 sales fall
  [NOBODY - .2, [ox - 2, 2.1, .1], [ox - 2, 2.1, -.2], [ox - 2, 2.1, -3.3], [ox - 2, 2.1, -3.3], 44],                  // 5 insert: the chart crashes
  [L(4), [ox - .5, 1.5, .7], [ox - .55, 1.45, .3], [ox - .6, 1.3, -2], [ox - .6, 1.3, -2], 44],                        // 6 nearly broke
  [L(5), [cx, 1.5, 2.4], [cx, 1.4, 1.8], [cx, .95, -1.6], [cx, .95, -1.6], 46],                                        // 7 the nursery school
  [KIDS - .2, [cx - .3, 1.05, 1.2], [cx - .3, 1.0, .8], [cx - .3, .82, -1.0], [cx - .3, .82, -1.0], 44],                // 8 kids model it like clay
  [L(6), [ox, 1.6, 1.8], [ox, 1.55, 1.2], [ox, 1.4, -2], [ox, 1.4, -2], 46],                                           // 9 Kay's idea
  [L(7), [ox + 1.3, 1.5, 1.9], [ox + 1.3, 1.45, 1.3], [ox + 1.5, 1.2, -3], [ox + 1.6, 1.2, -3], 46],                  // 10 1956, on the shelves
  [BEST - .4, [cx, 1.3, 2.0], [cx, 1.25, 1.5], [cx, .8, -1.0], [cx, .8, -1.0], 46],                                     // 11 best-selling toy
  [L(8), [hx - .3, 1.6, 1.5], [hx - .4, 1.65, 1.0], [hx - .7, 1.6, -3.2], [hx - .8, 1.65, -3.2], 46],                   // 12 smart rescue or lucky flop?
];
const TRANS = [null, 'whip', 'dark', 'whip', 'dark', 'whip', 'whip', 'dark', 'whip', 'dark', 'whip', 'dark', 'dark'];
const MOOD = ['interior', 'interior', 'interior', 'interior', 'interior', 'storm', 'storm', 'golden', 'golden', 'interior', 'golden', 'sunny', 'memory'];

const talk = t => ({ mouth: Math.sin(t * 13) > 0 ? 'o' : 'smile' });
const roll = t => ({ arms: [{ x: -40, y: 150 }, { x: -200 + Math.sin(t * 3) * 30, y: -110 + Math.cos(t * 6) * 18, bend: -30 }], props: [null, 'putty'] });
const mold = (t, ph) => ({ arms: [{ x: -70, y: 20 + Math.sin(t * 12 + ph) * 18, bend: -30 }, { x: 70, y: 20 - Math.sin(t * 12 + ph) * 18, bend: 30 }], props: [null, 'dough'] });
function stage(t, k) {
  ALL.forEach(a => a.hide());
  SET.wp.set(k === 0 ? lerp(0, .3, clamp(t / L(2))) : k === 3 ? streak(t) : k === 12 ? .5 : 0);
  SET.ch.set(k === 4 || k === 5 ? clamp((t - SWITCH) / (NOBODY + .8 - SWITCH)) : k === 6 ? 1 : .55);
  SET.toyCans(t > L(7));
  if (k === 0) wife.at(hx - .1, 0, hz - 2.5).set({ ...roll(t), face: { ...EXPR.determined, sweat: 1 }, look: -.6 });
  if (k === 2) boss.at(ox + 1.0, 0, oz - 2.3).set({ arms: [{ x: -40, y: 150 }, { x: 120, y: -90, bend: 30 }], props: [null, 'putty'], face: { ...EXPR.proud, ...talk(t) }, look: .5 });
  if (k === 4) boss.at(ox - 1.0, 0, oz - 1.6).set({ arms: [{ x: -150, y: -130 }, { x: 40, y: 150 }], face: t > NOBODY ? EXPR.horrified : { ...EXPR.nervous, sweat: 1 }, look: -.6 });
  if (k === 6) boss.at(ox - .6, 0, oz - 1.9).set({ arms: [{ x: -60, y: -170, bend: 40 }, { x: 60, y: -170, bend: -40 }], face: EXPR.crying, look: 0, lean: .1 });
  if (k === 7 || k === 8 || k === 11) { const yay = k === 11;
    [[k1, -.7, 0], [k2, 0, 1.3], [k3, .7, 2.6]].forEach(([a, x, ph]) => a.at(cx + x - (k === 8 ? .3 : 0), 0, cz - 1.0, .8).set(yay ? dance(t * 9 + ph, Math.floor(t * 2 + ph), { props: [null, 'dough'], face: { ...EXPR.laugh, eyes: 'happy' } })
      : { ...mold(t, ph), face: t > CLAY - .3 || k === 8 ? { ...EXPR.laugh, eyes: ph > 2 ? 'happy' : undefined } : EXPR.happy, look: (x > 0 ? -.4 : .4) }));
    if (k === 7) kay.at(cx + 1.6, 0, cz - 2.2).set({ arms: [{ x: -40, y: 150 }, { x: -100, y: -100, bend: 30 }], face: t > KIDS ? EXPR.surprised : EXPR.happy, look: -.6 }); }
  if (k === 9) { kay.at(ox - .7, 0, oz - 1.6).set({ arms: [{ x: -40, y: 150 }, { x: 140, y: -120 + Math.sin(t * 6) * 20 }], props: [null, 'dough'], face: { ...EXPR.determined, ...talk(t) }, look: .6 });
    boss.at(ox + .7, 0, oz - 1.6).set({ arms: [{ x: 60, y: -40, bend: 60 }, { x: -60, y: -40, bend: -60 }], face: t > TOY ? EXPR.surprised : EXPR.suspicious, look: -.6 }); }
  if (k === 10) { boss.at(ox + .9, 0, oz - 2.1).set(dance(t * 9, Math.floor(t * 2), { props: [null, 'dough'], face: EXPR.laugh }));
    kay.at(ox + 2.1, 0, oz - 2.2).set({ arms: [{ x: -150, y: -150 }, { x: 150, y: -150 }], face: { ...EXPR.laugh, eyes: 'happy' }, look: -.3 }); }
  if (k === 12) wife.at(hx - .1, 0, hz - 2.5).set({ arms: [{ x: -40, y: 150 }, { x: 110, y: -60, bend: 40 }], props: [null, 'dough'], face: t > OR ? EXPR.suspicious : EXPR.surprised, look: .2 });
}

function overlay(t, k) {
  O.hook("PLAY-DOH'S FIRST JOB?", 'CLEANING WALLS', t, L(2) - .1);
  O.label('CINCINNATI, OHIO', 330, t, CINCI, PUTTY - .4, 64);
  O.stamp('NEARLY BROKE', 520, BROKE - .3, t, { size: 120, col: '#d8302a', dur: L(5) - BROKE + .2 });
  O.label('KAY ZUFALL, TEACHER', 330, t, KAY, KIDS - .3, 60);
  O.bubble(t, DETERG - .2, L(7) - .1, 780, 470, 170, (g, r) => { const C = ['#e8402a', '#f2c430', '#2a7ad8', '#3aa850']; C.forEach((c, i) => { const x = -95 + i * 63; g.fillStyle = '#f2d040'; g.strokeStyle = '#1b1714'; g.lineWidth = 5; g.fillRect(x - 26, -20, 52, 70); g.strokeRect(x - 26, -20, 52, 70); g.fillStyle = c; g.fillRect(x - 28, -36, 56, 18); g.strokeRect(x - 28, -36, 56, 18); });
    g.fillStyle = '#1b1714'; g.font = '900 40px "Inter Display"'; g.textAlign = 'center'; g.fillText('TOY!', 0, 100); });
  O.label('1956', 330, t, Y56, BEST - .4, 80);
  O.big('BEST-SELLING TOY', 440, BEST - .1, t, { size: 110, col: '#ffe14a', dur: L(8) - BEST + .1 });
  O.tag('SMART RESCUE…', 300, t, L(8), DUR, 92, '#7ad0ff'); O.tag('OR LUCKIEST FLOP?', 420, t, OR, DUR, 84, '#ff8a4a'); O.tag('COMMENT ↓', 540, t, HIST + .2, DUR, 66, '#ffffff');
}

film({ S, F, ov, SHOTS, TRANS, MOOD, stage, overlay, actors: ALL,
  events: ev => {
    ev(0, 'rustle'); ev(CLEAN, 'ding'); ev(COAL, 'fire', { d: COMPANY - COAL }); ev(BLACK, 'woozy', { d: 1 });
    ev(COMPANY, 'pop'); ev(PUTTY, 'paper'); ev(SWITCH, 'whoosh'); ev(NOBODY, 'boing'); ev(BROKE - .3, 'stamp');
    ev(L(5), 'crowd', { d: 2.6 }); ev(KAY, 'ding'); ev(CLAY, 'pop'); ev(DETERG, 'pop'); ev(COLOURS, 'ding'); ev(TOY, 'sting');
    ev(Y56, 'paper'); ev(SHELVES, 'crowd', { d: 3 }); ev(BEST - .1, 'sting'); ev(OR, 'pop'); ev(HIST + .2, 'pop');
  } });
