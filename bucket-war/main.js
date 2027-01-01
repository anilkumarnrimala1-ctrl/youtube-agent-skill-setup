// main.js — "The War of the Bucket": Modena vs Bologna, Battle of Zappolino, 15 November 1325.
import { makeStage } from './engine/world.js';
import { person, drawPerson, Actor, Flat, DRESS, EXPR, walk, dance } from './engine/stick.js';
import { timing, overlays, film, clamp, lerp, ease } from './engine/story.js';
import { crowd } from './engine/extras.js';
import { buildSet, MOD, BOL, WELL, HALL, STONE } from './set.js';

const F = await timing(), { L, W, DUR } = F;
const S = makeStage(1080, 1920, {}); S.ticks = [];
S.dof.uniforms.aperture.value = .005; S.dof.uniforms.maxblur.value = .01;
const SET = buildSet(S); const ov = document.getElementById('ov').getContext('2d'), O = overlays(ov);
const P = c => new Actor(person(S), drawPerson, c);
const [wx, , wz] = WELL, [hx, , hz] = HALL, [sx, , sz] = STONE;

const WINNERS = W(1, 10), CLASH0 = 3.4, RIVALS = W(2, 5), GATHERED = W(2, 7), THIRTY = W(2, 12), SEVEN = W(3, 3), SMALL = W(4, 3), CRUSHED = W(4, 5), AROUND = W(4, 9),
  CHASED = W(5, 2), TOOK = W(5, 9), BUCKET5 = W(5, 12), HUMIL = W(6, 1), DEMANDED = W(6, 4), MODNO = W(6, 7), NO = W(6, 9), LATER7 = W(7, 3), KEEPS = W(7, 6),
  SILLY = W(8, 1), OR = W(8, 5), INSULT = W(8, 8);

// ——— cast ———
const MODC = { ...DRESS.soldier, tunic: '#2a5ac8', pattern: 'bands', p1: '#f2d040', hat: 'helmet', hatCol: '#9a9a9a', belt: '#5a3a22', boot: '#3a2a1c' };
const BOLC = { ...DRESS.soldier, tunic: '#c8202a', pattern: 'bands', p1: '#f4f0e4', hat: 'helmet', hatCol: '#9a9a9a', belt: '#5a3a22', boot: '#3a2a1c' };
const hero = P({ ...MODC, hat: 'helmet', moustache: '#3a2616', hair: '#3a2616' });
const modA = P({ ...MODC, beard: '#5a3a22' }), bolA = P({ ...BOLC, moustache: '#1b1714' });
const bolW1 = P({ ...BOLC, beard: '#3a2a1c' }), bolW2 = P({ ...BOLC, hat: 'beret', hatCol: '#c8202a' });
const msg = P({ tunic: '#c8202a', pattern: 'bands', p1: '#f4f0e4', hat: 'beret', hatCol: '#f4f0e4', hair: '#5a3a22' });
const guard = P({ ...MODC, moustache: '#5a3a22', hair: '#5a3a22' });
const ALL = [hero, modA, bolA, bolW1, bolW2, msg, guard];
const TOUR = crowd(S, [[hx + 2.2, 0, hz - 1.6, 'point'], [hx - 2.2, 0, hz - 1.6, 'chat'], [hx + 3.2, 0, hz - .6, 'idle'], [hx + 1.4, 0, hz - 2.6, 'point']], { seed: 33 });

// armies: three posed masters per side, the ranks are flats sharing their canvases (cheap to draw)
function army(n, cfgs) {
  const masters = cfgs.map(c => P(c)), ranks = [...Array(n)].map((_, i) => new Flat(S, { shared: masters[i % masters.length].f }));
  return { masters, ranks,
    update(t, cam, place, pose) { masters.forEach((m, j) => { m.set(pose ? pose(t, j) : {}); m.hide(); });
      ranks.forEach((f, i) => { const p = place ? place(i, t) : null; if (!p) { f.m.visible = false; return; } f.m.visible = true; f.at(p[0], p[1] ?? 0, p[2]); f.face(cam); }); } };
}
const BA = army(64, [BOLC, { ...BOLC, beard: '#3a2a1c' }, { ...BOLC, hat: 'kepi', hatCol: '#c8202a' }]);
const MA = army(16, [MODC, { ...MODC, moustache: '#3a2616' }, { ...MODC, hat: 'kepi', hatCol: '#2a5ac8' }]);
const grid = (i, cols, dx, dz) => [(i % cols) * dx + (Math.floor(i / cols) % 2) * dx * .5, Math.floor(i / cols) * dz];
const spear = (o = {}) => ({ arms: [{ x: -40, y: 150 }, { x: 60, y: -40 }], props: [null, 'spear'], ...o });
const charge = (t, j, dir = 1, o = {}) => walk(t * 13 + j * 2, 1.4, { arms: [{ x: -50, y: 60 }, { x: 150, y: -40 }], props: [null, 'spear'], face: { ...EXPR.shouting }, look: dir, flip: dir < 0, ...o });
const flee = (t, j) => walk(t * 14 + j * 2, 1.5, { arms: [{ x: -80, y: -180 }, { x: 80, y: -180 }], face: { ...EXPR.scared }, look: .9 });
let armyShot = -1;

const SHOTS = [
  [0, [-21, 3.4, 4.5], [-19, 3.1, 4], [6, 1.2, -1], [6, 1.3, -1], 50],                                                       // 0 war!
  [WINNERS - .2, [wx - 3.6, 1.6, wz + 4.4], [wx - 3.2, 1.6, wz + 3.9], [wx - .4, 1.8, wz], [wx - .4, 2, wz], 46],          // 1 …and stole a bucket
  [L(2), [sx, 1.7, sz + 6], [sx, 1.65, sz + 5.4], [sx, 1.4, sz], [sx, 1.4, sz], 46],                                     // 2 bitter rivals
  [GATHERED - .3, [BOL - 21, 3.4, 11], [BOL - 20, 3.2, 10.4], [BOL - 8, 1.4, -1], [BOL - 9, 1.4, -1], 52],                    // 3 thirty thousand
  [L(3), [MOD + 13, 2.4, 9], [MOD + 12, 2.3, 8.4], [MOD + 5, 1.4, 0], [MOD + 5, 1.5, 0], 48],                             // 4 seven thousand
  [L(4), [-1, 5.6, 15], [0, 5.2, 14], [-.5, .8, -1], [.5, .9, -1], 56],                                                      // 5 the small army crushed the big one
  [AROUND - .2, [1, 1.3, 10], [1.5, 1.4, 9.4], [4, .4, 0], [4, .5, 0], 50],                                               // 6 two thousand dead
  [L(5), [BOL - 27, 3.2, 14], [BOL - 25, 3.1, 13], [BOL - 9, 2.4, 0], [BOL - 7, 2.6, 0], 52],                                   // 7 chased to Bologna's walls
  [TOOK - .3, [wx - 4.4, 1.8, wz + 5], [wx - 4, 1.75, wz + 4.5], [wx - .6, 1.4, wz], [wx - .6, 1.6, wz], 46],                // 8 took the bucket from the well
  [L(6), [BOL - 10.4, 2.3, 6.4], [BOL - 10, 2.4, 6], [BOL - 3.6, 3.3, 0], [BOL - 3.6, 3.5, 0], 54],                        // 9 to humiliate them
  [DEMANDED - .5, [MOD + 12, 4.4, 10], [MOD + 11.4, 4.5, 9.4], [MOD + 2.6, 4.6, 1], [MOD + 2.6, 4.8, 1], 50],                       // 10 demanded it back; Modena said no
  [L(7), [hx - 2.2, 2.4, hz + 5], [hx - .9, 2.1, hz + 2], [hx, 1.6, hz - 3], [hx, 1.6, hz - 3], 50],                       // 11 700 years later, the town hall
  [L(8), [sx, 1.8, sz + 9], [sx, 1.75, sz + 8.4], [sx, 1.4, sz], [sx, 1.45, sz], 50],                                     // 12 silliest trophy, or perfect insult?
];
const TRANS = [null, 'whip', 'whip', 'whip', 'whip', 'whip', 'dark', 'whip', 'whip', 'whip', 'whip', 'dark', 'whip'];
const MOOD = ['sunny', 'sunny', 'day', 'sunny', 'day', 'sunny', 'dusk', 'day', 'day', 'sunny', 'day', 'day', 'day'];
const talk = t => ({ mouth: Math.sin(t * 13) > 0 ? 'o' : 'smile' });

function stage(t, k) {
  ALL.forEach(a => { a.hide(); a.f.roll = 0; }); armyShot = k;
  SET.litter.visible = k === 6; SET.hallOn(k === 11); SET.bucket.visible = k === 8 && t < TOOK + .15 || k === 7 || k === 2;
  SET.dust(t, k === 0 ? CLASH0 : CRUSHED, k === 0 || k === 5 || k === 6, k === 6 ? 4 : 0, 0);
  if (k === 1 || k === 8 || k === 9 || k === 12) {
    const has = k !== 8 || t > TOOK + .15, up = k === 1 || (k === 8 && t > BUCKET5);
    if (k === 9) hero.at(BOL - 5, 0, .6).set(dance(t * 9, Math.floor(t * 2), { props: [null, 'wbucket'], face: { ...EXPR.laugh } }));
    else if (k === 12) hero.at(sx - 1.7, 0, sz + 1.8).set({ arms: [{ x: -40, y: 150 }, { x: 110, y: -170 }], props: [null, 'wbucket'], face: t > OR ? EXPR.smug : EXPR.proud, look: .6 });
    else hero.at(wx - 1.2, 0, wz + .5).set(up ? { arms: [{ x: -110, y: -170 }, { x: 60, y: -200 }], props: [null, 'wbucket'], face: EXPR.laugh, look: -.4 }
      : has ? { arms: [{ x: -40, y: 150 }, { x: 70, y: 60, bend: 20 }], props: [null, 'wbucket'], face: EXPR.smug, look: .3 }
      : { arms: [{ x: -40, y: 150 }, { x: 150, y: -30 }], face: { ...EXPR.suspicious }, look: .8 }); }
  if (k === 2) { modA.at(sx - 1.2, 0, sz + 1).set({ ...spear(), face: t > RIVALS ? EXPR.furious : EXPR.suspicious, look: .8 });
    bolA.at(sx + 1.2, 0, sz + 1).set({ ...spear(), flip: true, face: t > RIVALS ? EXPR.furious : EXPR.suspicious, look: -.8 }); }
  if (k === 9) { bolW1.at(BOL + .6, 7, -1.4).set({ arms: [{ x: -150, y: -170 + Math.sin(t * 14) * 25 }, { x: 150, y: -170 - Math.sin(t * 14) * 25 }], face: { ...EXPR.furious }, look: -.4 });
    bolW2.at(BOL + .6, 7, 1.8).set({ arms: [{ x: -80, y: -170, bend: 40 }, { x: 80, y: -170, bend: -40 }], face: EXPR.crying, look: -.4 }); }
  if (k === 10) { msg.at(MOD + 5, 0, 2).set({ arms: [{ x: -40, y: 150 }, { x: -120, y: -120 }], props: [null, 'scroll'], flip: true, face: { ...EXPR.shouting, ...talk(t) }, look: -.6 });
    guard.at(MOD + .6, 7, .9).set(t < NO - .3 ? { arms: [{ x: -40, y: 150 }, { x: 40, y: 150 }], face: EXPR.deadpan, look: .6 }
      : { arms: [{ x: 50, y: 40, bend: 30 }, { x: -50, y: 40, bend: -30 }], face: { ...EXPR.smug }, look: Math.sin(t * 12) * .8 }); }
  if (k === 12) bolA.at(sx + 1.7, 0, sz + 1.8).set({ arms: [{ x: -150, y: -40 }, { x: 40, y: 150 }], flip: true, face: t > OR ? EXPR.furious : EXPR.suspicious, look: -.8 });
}

// where every rank stands in each shot
function bologna(i, t) {
  const k = armyShot;
  if (k === 0) { const [gx, gz] = grid(i, 8, 1.4, 1.2), x = Math.max(3.6 + gx * .2, 12 - t * 2.5) + gx * .6; return [x, 0, -4 + gz * .9 - gx * .3]; }
  if (k === 3) { const u = t - (GATHERED - .3), [gx, gz] = grid(i, 6, 1.5, 1.4), x = BOL - 3 - u * 2.2 + gz * 1.1; return x > BOL - 2 ? null : [x - gx * .2, 0, -4 + gx * 1.5]; }
  if (k === 5) { if (i > 40) return null; const [gx, gz] = grid(i, 8, 1.3, 1.2), fl = t > CRUSHED + .2 ? (t - CRUSHED - .2) * 5 : 0; return [2.6 + gz * .9 + fl, 0, -5 + gx]; }
  if (k === 7) { if (i > 24) return null; const [gx, gz] = grid(i, 5, 1.2, 1.3), u = t - L(5), x = BOL - 14 + u * 4 + gz * 1.2 - gx * .2; return x > BOL - 1.2 ? null : [x, 0, -2.4 + gx * 1.2 * Math.max(.2, 1 - (x - (BOL - 14)) / 13)]; }
  return null;
}
function modena(i, t) {
  const k = armyShot;
  if (k === 0) { const [gx, gz] = grid(i, 4, 1.4, 1.3), x = Math.min(-3 - gx * .2, -12 + t * 2.5) - gx * .6; return [x, 0, -2 + gz * .9 + gx * .3]; }
  if (k === 4) { const [gx, gz] = grid(i, 4, 1.4, 1.4); return [MOD + 3.4 + gx * .9, 0, -3 + gx * .6 + gz * 1.4]; }
  if (k === 5) { const [gx, gz] = grid(i, 4, 1.4, 1.3); return [Math.min(1.4 - gz * .5, -10 + (t - L(4)) * 7) - gx * .4, 0, -3 + gx * 1.2 + gz * .6]; }
  if (k === 7) { if (i > 9) return null; const [gx, gz] = grid(i, 3, 1.3, 1.3), u = t - L(5); return [BOL - 20 + u * 4 - gz * 1.3, 0, -1.5 + gx * 1.4]; }
  return null;
}
const bolPose = (t, j) => armyShot === 3 ? walk(t * 7 + j * 2, .9, spear({ face: EXPR.proud, look: -.8, flip: true })) : armyShot === 0 ? (t < CLASH0 ? charge(t, j, -1) : spear({ flip: true, face: EXPR.furious, arms: [{ x: -40, y: 150 }, { x: -150, y: -60 + Math.sin(t * 9 + j) * 40 }] }))
  : armyShot === 5 ? (t < CRUSHED + .2 ? spear({ flip: true, face: t > SMALL ? EXPR.laugh : EXPR.smug, look: -.6 }) : flee(t, j)) : flee(t, j);
const modPose = (t, j) => armyShot === 4 ? (j === 1 ? { arms: [{ x: -40, y: 150 }, { x: 70, y: -170 + Math.sin(t * 9) * 20 }], props: ['spear', null], face: EXPR.nervous, look: .4 } : spear({ face: { ...EXPR.nervous, sweat: 1 }, look: .3 }))
  : armyShot === 0 ? (t < CLASH0 ? charge(t, j, 1) : spear({ face: EXPR.furious, arms: [{ x: -40, y: 150 }, { x: 150, y: -60 + Math.sin(t * 9 + j) * 40 }] })) : charge(t, j, 1, { face: { ...EXPR.determined } });

function overlay(t, k) {
  O.hook('THE WAR TROPHY?', 'A WOODEN BUCKET', t, L(2) - .1);
  O.tag('30,000', 330, t, THIRTY - .2, L(3), 130, '#ff6a5a');
  O.tag('7,000', 330, t, SEVEN - .2, L(4), 130, '#7ad0ff');
  O.tag('700 YEARS LATER', 330, t, L(7), KEEPS, 90, '#ffd36a');
  O.tag('SILLIEST TROPHY…', 300, t, SILLY - .1, DUR, 86, '#7ad0ff'); O.tag('OR PERFECT INSULT?', 420, t, OR, DUR, 76, '#ff8a4a'); O.tag('COMMENT ↓', 540, t, INSULT + .3, DUR, 66, '#ffffff');
}

film({ S, F, ov, SHOTS, TRANS, MOOD, stage, overlay, actors: ALL,
  crowds: [{ update: (t, cam) => { BA.update(t, cam, bologna, bolPose); MA.update(t, cam, modena, modPose); } }, { update: (t, cam) => armyShot === 11 ? TOUR.update(t, cam) : TOUR.people.forEach(p => p.a.hide()) }],
  shake: (t, k) => (k === 0 && t > CLASH0 && t < CLASH0 + .5) || (k === 5 && t > CRUSHED && t < CRUSHED + .5) ? .05 : 0,
  events: ev => {
    ev(0, 'battle', { d: WINNERS - .2 }); ev(0, 'steps', { d: CLASH0 }); ev(CLASH0, 'bang'); ev(CLASH0 + .1, 'boom');
    ev(WINNERS, 'ding'); ev(W(1, 13), 'sting');
    ev(RIVALS, 'stamp'); ev(GATHERED, 'steps', { d: L(3) - GATHERED }); ev(GATHERED, 'horn'); ev(THIRTY, 'pop');
    ev(SEVEN, 'boing'); ev(L(4), 'steps', { d: CRUSHED - L(4) }); ev(L(4), 'battle', { d: AROUND - L(4) }); ev(CRUSHED, 'bang'); ev(CRUSHED + .05, 'boom');
    ev(AROUND, 'wind', { d: 1.8 }); ev(L(5), 'steps', { d: TOOK - L(5) - .3 }); ev(L(5), 'crowd', { d: 2.4 }); ev(TOOK, 'gulp'); ev(BUCKET5, 'ding');
    ev(L(6), 'crowd', { d: 1.6 }); ev(HUMIL, 'boing'); ev(DEMANDED, 'paper'); ev(NO, 'pop'); ev(NO + .3, 'boing');
    ev(L(7), 'whoosh'); ev(KEEPS, 'ding'); ev(OR, 'pop'); ev(INSULT, 'pop');
  } });
