// main.js — "He stopped an epidemic by taking a handle off a pump": John Snow, Broad Street, Soho, 1854.
import { makeStage } from './engine/world.js';
import { person, drawPerson, Actor, DRESS, EXPR } from './engine/stick.js';
import { timing, overlays, film, clamp, lerp, ease } from './engine/story.js';
import { buildSet, PUMP, BREW, ROOM } from './set.js';

const F = await timing(), { L, W, DUR } = F;
const S = makeStage(1080, 1920, {}); S.ticks = [];
S.dof.uniforms.aperture.value = .006; S.dof.uniforms.maxblur.value = .012;
const SET = buildSet(S); const ov = document.getElementById('ov').getContext('2d'), O = overlays(ov);
const P = c => new Actor(person(S), drawPerson, c);
const [px, , pz] = PUMP, [bx] = BREW, [rx, rz] = ROOM;

// ——— cast ———
const snow = P({ ...DRESS.doctor, tunic: '#e8e4da', coat: '#2a2a34', tie: '#1b1714', glasses: 0, hat: 'tall', hatCol: '#1b1714', hair: '#3a2a1c' });
const sick = P({ ...DRESS.worker, tunic: '#8a8a6a', hat: 'flatcap', hatCol: '#4a4a3a', hair: '#5a3a22' });
const boy = P({ ...DRESS.worker, tunic: '#6a3a2a', hat: 'flatcap', hatCol: '#3a3a3a', tall: 190, leg: 115, head: 92 });
const off1 = P({ ...DRESS.banker, hat: 'tall', hatCol: '#1b1714', monocle: 1, moustache: '#8a8478', hair: '#8a8478', shape: 'pear', wide: 170 });
const off2 = P({ ...DRESS.mayor, hat: 'bowler', hatCol: '#2a2a2a', cigar: 1, beard: '#6a5a4a' });
const brew1 = P({ ...DRESS.worker, tunic: '#c8b090', apron: '#e8e0d0', hat: null, hair: '#c8a060', moustache: '#c8a060', shape: 'pear', wide: 170 });
const brew2 = P({ ...DRESS.worker, tunic: '#8a5a3a', hat: 'flatcap', hatCol: '#5a4a3a', beard: '#3a2a1c' });
const work = P({ ...DRESS.worker, tunic: '#5a6a7a', hat: 'flatcap', hatCol: '#2a2a2a' });
const ALL = [snow, sick, boy, off1, off2, brew1, brew2, work];

const YANK = W(1, 11), CHOL = W(2, 0), EXPERTS = W(2, 7), AIR = W(2, 9), WENT = W(3, 9), DOOR = W(3, 10), MARK = W(3, 14), CLUST = W(4, 2), ONE = W(4, 4),
  BREWERY = W(5, 1), NOW = W(5, 7), DRANK = W(5, 10), BOARD = W(6, 4), TAKE = W(6, 6), OFF = W(6, 9), ENDED = W(7, 4), BUT = W(7, 5), CLUNG = W(7, 7), BADAIR = W(7, 9),
  OR = W(8, 6), TIMING = W(8, 9);
const walkX = t => -9 + (t - L(3)) * 1.5;

const SHOTS = [
  [0, [px + 1.4, 1.6, pz + 6.6], [px + 1.1, 1.55, pz + 5.7], [px + .5, 1.3, pz], [px + .5, 1.35, pz], 44],                                // 0 Snow at the pump — yank
  [L(2), [-7.3, 1.5, 6.2], [-7.5, 1.5, 5.6], [-7.7, 1.2, .4], [-7.7, 1.25, .4], 44],                                       // 1 sick man, newsboy + CHOLERA!
  [EXPERTS, [-12.3, 1.5, 5.9], [-12, 1.5, 5.3], [-12, 1.35, .5], [-12, 1.4, .5], 44],                                     // 2 experts: bad air
  [L(3), [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0], 46, t => [[walkX(Math.min(t, DOOR)) + 1, 1.6, 6], [walkX(Math.min(t, DOOR)) + .2, 1.3, 0]]],                // 3 door to door
  [MARK, [rx, 2.5, rz - .55], [rx, 2.2, rz - .6], [rx, 1, rz - 1], [rx, 1, rz - 1], 42],                                  // 4 the map fills with deaths
  [L(4), [rx, 2.1, rz - .6], [rx, 1.75, rz - .8], [rx, 1, rz - 1], [rx, 1, rz - 1], 40],                                   // 5 …around one pump
  [L(5), [bx + .7, 1.6, 7.2], [bx + .6, 1.6, 6.5], [bx + .6, 1.3, -.6], [bx + .6, 1.3, -.6], 48],                           // 6 the brewery
  [L(6), [rx + 1.1, 1.9, rz + 3.4], [rx + 1, 1.85, rz + 3], [rx + .7, 1.2, rz - 1], [rx + .7, 1.2, rz - 1], 48],                    // 7 the board room
  [TAKE, [px + .4, 1.6, pz + 6.6], [px + .2, 1.6, pz + 5.9], [px - .1, 1.3, pz], [px - .1, 1.35, pz], 44],              // 8 handle off
  [L(7), [-4.1, 1.5, 6.1], [-4.1, 1.5, 5.4], [-4.1, 1.3, .6], [-4.1, 1.35, .6], 44],                                       // 9 officials cling to bad air
  [L(8), [px + 1.2, 1.6, pz + 5], [px + .9, 1.55, pz + 4.3], [px, 1.35, pz], [px, 1.4, pz], 42],               // 10 map or timing?
];
const TRANS = [null, 'whip', null, 'whip', 'dark', null, 'whip', 'dark', 'whip', 'whip', 'dark'];
const MOOD = ['day', 'storm', 'storm', 'day', 'interior', 'interior', 'golden', 'interior', 'day', 'storm', 'memory'];

const talk = t => ({ mouth: Math.sin(t * 13) > 0 ? 'o' : 'smile' });
const nose = [{ x: -30, y: -175, bend: 50 }, { x: 120, y: -40 + 0 }];
function stage(t, k) {
  ALL.forEach(a => a.hide()); SET.paper1.visible = SET.paper2.visible = false; SET.fog(false);
  SET.handle('on', 0); SET.map.set(t < MARK ? 0 : t < L(4) + .01 && k === 4 ? clamp((t - MARK) / (L(4) - MARK), 0, 1) : k === 4 ? 1 : 0);
  if (k === 0) { const off = t > YANK; SET.handle(off ? 'off' : 'on', off ? 0 : Math.sin(t * 2.4) * .25);
    snow.at(px + .9, 0, pz + .4).set(off ? { arms: [{ x: -40, y: 150 }, { x: 60, y: -40 }], props: [null, 'rod'], face: EXPR.determined, look: .4 }
      : { arms: [{ x: -40, y: 150 }, { x: -120, y: -10 + Math.sin(t * 2.4) * 30 }], face: t > W(1, 9) ? EXPR.determined : EXPR.suspicious, look: -.5 }); }
  if (k === 1) { SET.fog(true, t, -7.7);
    sick.at(-8.6, 0, .3).set({ sit: 1, arms: [{ x: -60, y: 60 }, { x: 70, y: 40, bend: 30 }], face: { ...EXPR.dizzy, sweat: 1 }, look: .3 });
    boy.at(-6.9, 0, .5).set({ arms: [{ x: -70, y: -30 }, { x: 70, y: -30 }], face: { ...EXPR.shouting, ...talk(t) }, look: -.2 });
    SET.paper1.visible = true; SET.paper1.position.set(-6.9, 1.0, .85); SET.paper1.rotation.set(0, -.15, 0); }
  if (k === 2) { SET.fog(true, t, -12);
    off1.at(-12.7, 0, .4).set({ arms: [{ x: 40, y: -170, bend: 50 }, { x: 40, y: 150 }], face: { ...EXPR.suspicious, eyes: 'squint' }, look: .3 });
    off2.at(-11.3, 0, .6).set({ arms: [{ x: -40, y: 150 }, { x: -40, y: -170, bend: -50 }], face: t > AIR ? EXPR.smug : EXPR.deadpan, look: -.3 }); }
  if (k === 3) { const x = walkX(t), knock = t > DOOR && t < MARK;
    snow.at(knock ? walkX(DOOR) : x, 0, .7).set({ legs: knock ? undefined : [{ x: -32 + Math.sin(t * 8) * 30, y: 140 }, { x: 32 - Math.sin(t * 8) * 30, y: 140 }],
      arms: knock ? [{ x: -50, y: 140 }, { x: 70, y: -120 + Math.abs(Math.sin(t * 14)) * 40, bend: -30 }] : [{ x: -40, y: 150 }, { x: 50, y: 60 }], props: [null, knock ? null : 'scroll'], face: EXPR.determined, look: knock ? -.9 : .8 }); }
  if (k === 4 || k === 5) SET.map.set(k === 4 ? clamp((t - MARK) / (L(4) + .3 - MARK), 0, 1) : 1 + clamp((t - ONE) / .8, 0, 1));
  if (k === 6) { const up = t > DRANK ? -150 : -40;
    brew1.at(bx - .55, 0, .6).set({ arms: [{ x: -40, y: 150 }, { x: 90, y: up, bend: 40 }], props: [null, 'mug'], face: t > DRANK ? EXPR.laugh : EXPR.happy, look: .3 });
    brew2.at(bx + .55, 0, .8).set({ arms: [{ x: -90, y: up, bend: -40 }, { x: 40, y: 150 }], props: ['mug', null], face: t > DRANK ? EXPR.laugh : EXPR.proud, look: -.3 }); }
  if (k === 7) { SET.map.set(1.99);
    off1.at(rx - .7, 0, rz - 2.3).set({ sit: 1, arms: [{ x: -60, y: 40 }, { x: 60, y: 40 }], face: t > BOARD + .6 ? EXPR.surprised : EXPR.suspicious, look: .2 });
    off2.at(rx + .6, 0, rz - 2.3).set({ sit: 1, arms: [{ x: -60, y: 40 }, { x: 60, y: 40 }], face: EXPR.deadpan, look: -.2 });
    snow.at(rx + 1.9, 0, rz - .1).set({ arms: [{ x: -150, y: 40 }, { x: 40, y: 150 }], face: { ...EXPR.determined, ...talk(t) }, look: -.7 }); }
  if (k === 8) { const off = t > OFF; SET.handle(off ? 'off' : 'on', off ? 0 : -.3 + Math.sin(t * 9) * .1);
    work.at(px + .95, 0, pz + .3).set(off ? { arms: [{ x: -40, y: 150 }, { x: 70, y: -60 }], props: [null, 'rod'], face: EXPR.proud, look: .3 }
      : { arms: [{ x: -110, y: -10 }, { x: -130, y: 10 }], face: EXPR.determined, look: -.6 });
    snow.at(px - 1.1, 0, pz + .6).set({ arms: [{ x: -40, y: 150 }, { x: 40, y: 150 }], face: off ? EXPR.proud : EXPR.nervous, look: .5 }); }
  if (k === 9) { SET.fog(t > BUT, t, -4.1);
    off1.at(-4.9, 0, .6).set({ arms: [{ x: -70, y: -30 }, { x: 70, y: -30 }], face: t > CLUNG ? EXPR.smug : EXPR.proud, look: .1 });
    SET.paper2.visible = true; SET.paper2.position.set(-4.9, 1.05, .95); SET.paper2.rotation.set(0, .1, 0);
    off2.at(-3.3, 0, .8).set({ arms: [{ x: -40, y: 150 }, { x: -40, y: -170, bend: -50 }], face: EXPR.deadpan, look: -.4 }); }
  if (k === 10) { SET.handle('off');
    snow.at(px - .3, 0, pz + .5).set({ arms: [{ x: -60, y: 60, bend: -20 }, { x: 40, y: 150 }], props: ['rod', null], face: t > OR ? EXPR.suspicious : EXPR.proud, look: .2 }); }
}

function overlay(t, k) {
  O.hook('ONE PUMP HANDLE', 'LONDON · 1854', t, L(2) - .1);
  O.tag('“BAD AIR”', 330, t, AIR - .1, L(3), 100, '#b8d07a');
  O.label('DR JOHN SNOW', 330, t, L(3) + .1, MARK, 64);
  O.stamp('HANDLE OFF', 520, OFF + .1, t, { size: 120, col: '#d8302a', dur: L(7) - OFF - .1 });
  O.tag('MAP…', 300, t, W(8, 1), DUR, 100, '#ffd36a'); O.tag('OR LUCK?', 420, t, OR, DUR, 100, '#7ad0ff'); O.tag('COMMENT ↓', 540, t, TIMING, DUR, 66, '#ffffff');
}

film({ S, F, ov, SHOTS, TRANS, MOOD, stage, overlay, actors: ALL,
  events: ev => {
    ev(0, 'wind', { d: DUR }); ev(.2, 'creak', { d: YANK - .3 }); ev(YANK, 'bang'); ev(YANK + .05, 'whoosh');
    ev(CHOL, 'paper'); ev(W(2, 3), 'sting'); ev(EXPERTS, 'crowd', { d: 1.4 });
    ev(L(3), 'steps', { d: DOOR - L(3) }); ev(DOOR, 'stamp'); ev(DOOR + .2, 'stamp'); ev(MARK, 'paper');
    for (let x = MARK; x < L(4) + .3; x += .25) ev(x, 'tick', { d: .15 }); ev(ONE, 'ding');
    ev(L(5), 'crowd', { d: 3 }); ev(DRANK, 'gulp'); ev(NOW, 'pop');
    ev(L(6), 'paper'); ev(OFF, 'bang'); ev(OFF + .1, 'stamp');
    ev(L(7), 'paper'); ev(BADAIR, 'sting'); ev(OR, 'pop'); ev(TIMING, 'pop');
  } });
