// main.js — "Corn flakes were an accident": the Kellogg brothers, Battle Creek Sanitarium, 1894 → the sugar split and the court fight.
import { makeStage } from './engine/world.js';
import { person, drawPerson, Actor, DRESS, EXPR, walk, dance } from './engine/stick.js';
import { timing, overlays, film, clamp, lerp, ease } from './engine/story.js';
import { buildSet, KIT, DIN, COURT, POT, ROLL } from './set.js';

const F = await timing(), { L, W, DUR } = F;
const S = makeStage(1080, 1920, {}); S.ticks = [];
S.dof.uniforms.aperture.value = .006; S.dof.uniforms.maxblur.value = .012;
const SET = buildSet(S); S.bloom.strength = .3; const ov = document.getElementById('ov').getContext('2d'), O = overlays(ov);
const P = c => new Actor(person(S), drawPerson, c);
const [kx, kz] = KIT, [dx, dz] = DIN, [cx, cz] = COURT, [px, , pz] = POT, [rx, , rz] = ROLL;

// ——— cast ———
const jhk = P({ ...DRESS.doctor, tunic: '#f4f2ea', coat: '#fbfbf5', tie: '#1b1714', hair: 'side', hairCol: '#d8d8d0', beard: '#d8d8d0', glasses: 1, persona: 'grumpy', shape: 'egg' });
const wkk = P({ tunic: '#3a3a4a', pattern: 'suit', tie: '#2a6a3a', hat: 'bowler', hatCol: '#2a2a2a', hair: 'side', hairCol: '#5a4a3a', glasses: 1, persona: 'smug', leg: 175, boot: '#111' });
const pat = c => P({ tunic: '#f4f2ea', collar: '#dfe6ee', boot: '#f4f2ea', ...c });
const p1 = pat({ hair: 'wild', hairCol: '#c8c4bc', persona: 'dopey' }), p2 = pat({ hair: 'long', hairCol: '#8a5a2a', persona: 'cheery', skirt: '#f4f2ea' }), p3 = pat({ hair: 'bald', moustache: '#5a3a22', persona: 'grumpy', shape: 'pear', wide: 170 });
const judge = P({ tunic: '#1b1714', collar: '#f4f2ea', hair: 'bald', glasses: 1, moustache: '#c8c4bc', persona: 'grumpy', shape: 'broad' });
const ALL = [jhk, wkk, p1, p2, p3, judge];

const FORGOT = W(1, 6), POTW = W(1, 9), KELL = W(2, 3), SPA = W(2, 8), BLAND = W(2, 15), CALLED = W(3, 4), SAT = W(3, 9), STALE = W(3, 14), ROLLED = W(4, 6),
  BROKE = W(5, 1), FLK5 = W(5, 4), TOAST = W(5, 6), LOVED = W(5, 11), CORN = W(6, 3), SUGAR = W(6, 8), REFUSED = W(6, 10), OWN = W(7, 4), FOUGHT = W(7, 9), NAME = W(7, 15), OR = W(8, 2), WAR = W(8, 8);

const SHOTS = [
  [0, [px - .1, 1.6, 1.4], [px - .15, 1.5, .9], [px - .1, 1.15, pz], [px - .15, 1.1, pz], 48],                         // 0 two brothers and a pot
  [POTW - .2, [px - .2, 1.85, pz + 1.0], [px - .2, 1.75, pz + .75], [px - .2, 1.15, pz], [px - .2, 1.15, pz], 42],      // 1 insert: the boiled wheat
  [L(2), [dx, 1.9, 3.0], [dx, 1.8, 2.2], [dx, 1.3, -2], [dx, 1.3, -2], 48],                                             // 2 the sanitarium dining hall
  [SPA - .2, [dx + 1.7, 1.55, 2.0], [dx + 1.8, 1.5, 1.5], [dx + 2.0, 1.3, -1], [dx + 2.0, 1.3, -1], 46],                // 3 the Kellogg brothers
  [BLAND - .3, [dx - .8, 1.35, .4], [dx - .8, 1.3, .05], [dx - .8, 1.1, -2.6], [dx - .8, 1.1, -2.6], 42],               // 4 bland food
  [L(3), [kx - 1.0, 1.5, 1.6], [kx - 1.1, 1.45, 1.1], [px, 1.1, pz], [px, 1.1, pz], 46],                                // 5 called away
  [SAT - .2, [px - .2, 1.8, pz + .95], [px - .2, 1.72, pz + .7], [px - .2, 1.15, pz], [px - .2, 1.15, pz], 42],         // 6 insert: it sat out, stale
  [L(4), [rx - .2, 1.6, .9], [rx - .15, 1.55, .5], [rx, 1.2, rz], [rx, 1.2, rz], 46],                                   // 7 rolled anyway
  [L(5), [rx, 1.5, -1.25], [rx, 1.45, -1.5], [rx, 1.05, rz + .1], [rx, 1.05, rz + .1], 42],                             // 8 insert: flakes!
  [TOAST - .2, [dx, 1.6, 1.6], [dx, 1.55, 1.0], [dx, 1.15, -2.4], [dx, 1.15, -2.4], 46],                                // 9 patients love them
  [L(6), [kx - .4, 1.6, 1.4], [kx - .4, 1.55, .9], [kx - .4, 1.3, -2], [kx - .4, 1.3, -2], 46],                         // 10 corn, sugar, NO
  [L(7), [cx, 2.1, 3.6], [cx, 2.0, 2.8], [cx, 1.6, -2], [cx, 1.6, -2], 48],                                             // 11 the court
  [FOUGHT - .2, [cx, 1.45, 1.8], [cx, 1.4, 1.5], [cx, 1.15, -.3], [cx, 1.15, -.3], 52],                                     // 12 brother vs brother
  [L(8), [px - .05, 1.45, 1.2], [px - .05, 1.42, .8], [px - .05, 1.2, pz], [px - .05, 1.2, pz], 48],                    // 13 accident or family war?
];
const TRANS = [null, 'whip', 'dark', 'whip', 'whip', 'dark', 'whip', 'dark', 'whip', 'dark', 'dark', 'dark', 'whip', 'dark'];
const MOOD = ['interior', 'interior', 'interior', 'interior', 'interior', 'interior', 'dusk', 'interior', 'interior', 'golden', 'interior', 'interior', 'storm', 'memory'];

const talk = t => ({ mouth: Math.sin(t * 13) > 0 ? 'o' : 'smile' });
const cross = { arms: [{ x: 60, y: -40, bend: 60 }, { x: -60, y: -40, bend: -60 }] };
const shout = (t, dir) => ({ arms: [{ x: -40, y: 150 }, { x: dir * 160, y: -90 + Math.sin(t * 14) * 25 }], face: { ...EXPR.shouting, ...talk(t) }, look: dir, flip: dir < 0 });
function stage(t, k) {
  ALL.forEach(a => a.hide());
  SET.stale(t > STALE - .3); SET.roll(t, ROLLED, t > ROLLED - .1); SET.toasted(t > TOAST); SET.flakeBowls(t > TOAST - .2);
  if (k === 0 || k === 13) { const end = k === 13;
    jhk.at(px - .62, 0, pz + .95).set(end ? { arms: [{ x: -40, y: 150 }, { x: 100, y: -20, bend: 30 }], props: [null, 'flakes'], face: t > OR ? EXPR.furious : EXPR.suspicious, look: .7 } : { ...cross, face: EXPR.suspicious, look: .6 });
    wkk.at(px + .55, 0, pz + 1.05).set(end ? { arms: [{ x: -40, y: 150 }, { x: -100, y: -20, bend: -30 }], props: [null, 'flakes'], face: t > OR ? EXPR.smug : EXPR.suspicious, look: -.7, flip: true }
      : { arms: [{ x: -40, y: 150 }, { x: -60, y: -170, bend: -50 }], face: t > FORGOT ? EXPR.embarrassed : EXPR.surprised, look: -.6, flip: true }); }
  if (k === 2 || k === 4 || k === 9) { const yum = k === 9;
    [[p1, -1.6, 0], [p2, -.8, 1], [p3, 0, 2]].forEach(([a, x, ph]) => a.at(dx + x, 0, dz - 2.6).set(yum ? { arms: [{ x: -150, y: -150 + Math.sin(t * 10 + ph) * 20 }, { x: 150, y: -150 - Math.sin(t * 10 + ph) * 20 }], face: t > LOVED - .3 ? { ...EXPR.laugh, eyes: 'happy' } : EXPR.surprised, look: 0 }
      : { arms: [{ x: -40, y: 150 }, { x: 60, y: 20 + Math.sin(t * 2 + ph) * 10, bend: 30 }], face: ph === 1 && k === 4 ? { ...EXPR.sad, ...talk(t * .3) } : { ...EXPR.sleepy }, look: .1 })); }
  if (k === 3) { jhk.at(dx + 1.5, 0, dz - .8).set({ arms: [{ x: -40, y: 150 }, { x: -150, y: -110 }], face: { ...EXPR.proud, ...talk(t) }, look: -.4 });
    wkk.at(dx + 2.6, 0, dz - 1.0).set({ arms: [{ x: -40, y: 150 }, { x: 40, y: 150 }], face: EXPR.smug, look: -.3 }); }
  if (k === 5) { const u = clamp((t - CALLED) / 1.6);
    jhk.at(px - .6 + u * 3.6, 0, pz + 1.2).set(t < CALLED ? { arms: [{ x: -40, y: 150 }, { x: 140, y: -40 }], face: EXPR.surprised, look: .8 } : walk(t * 12, 1.3, { face: { ...EXPR.nervous, sweat: 1 }, look: .9 }));
    wkk.at(px + .7 + u * 3.2, 0, pz + 1.0).set(t < CALLED ? { arms: [{ x: -40, y: 150 }, { x: 40, y: 150 }], face: EXPR.surprised, look: .8 } : walk(t * 12 + 1, 1.3, { face: { ...EXPR.nervous }, look: .9 })); }
  if (k === 7) { wkk.at(rx + .75, 0, rz + .65).set({ arms: [{ x: -110 + Math.sin(t * 6) * 30, y: -40 + Math.cos(t * 6) * 30, bend: -20 }, { x: 40, y: 150 }], face: t > ROLLED ? EXPR.determined : EXPR.suspicious, look: -.5, flip: true });
    jhk.at(rx - .8, 0, rz + .7).set({ ...cross, face: { ...EXPR.suspicious }, look: .6 }); }
  if (k === 10) { jhk.at(kx - .85, 0, kz - 1.6).set(t > REFUSED - .2 ? { arms: [{ x: -40, y: 150 }, { x: 170, y: -60 }], face: { ...EXPR.furious, ...talk(t) }, look: .7 } : { ...cross, face: EXPR.suspicious, look: .6 });
    wkk.at(kx + .1, 0, kz - 1.6).set({ arms: [{ x: -40, y: 150 }, { x: -110, y: -90, bend: -30 }], props: [null, 'sack'], face: t > REFUSED ? EXPR.shocked : { ...EXPR.smug, ...talk(t) }, look: -.6, flip: true }); }
  if (k === 11 || k === 12) {
    if (k === 11) judge.at(cx, .5, cz - 3.4).set({ arms: [{ x: -40, y: 150 }, { x: 120, y: t > NAME - .2 ? -30 : -140, bend: 30 }], face: { ...EXPR.deadpan }, look: 0 });
    jhk.at(cx - (k === 11 ? .7 : .45), 0, cz + (k === 11 ? .5 : -.3)).set(shout(t, 1));
    wkk.at(cx + (k === 11 ? .7 : .45), 0, cz + (k === 11 ? .5 : -.3)).set(shout(t + .3, -1)); }
}

function overlay(t, k) {
  O.hook('CORN FLAKES WERE', 'AN ACCIDENT', t, POTW - .2);
  O.label('THE KELLOGG BROTHERS · 1894', 330, t, KELL, BLAND - .4, 54);
  O.stamp('STALE', 520, STALE - .1, t, { size: 150, col: '#8a7a4a', dur: L(4) - STALE + .1 });
  O.big('FLAKES!', 460, FLK5 - .1, t, { size: 170, col: '#ffc040', dur: 1.1 });
  O.bubble(t, CORN - .3, REFUSED - .3, 760, 470, 160, (g) => { g.fillStyle = '#f2c430'; g.strokeStyle = '#1b1714'; g.lineWidth = 6; g.beginPath(); g.ellipse(-50, 0, 34, 80, -.3, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#4a8a3a'; g.beginPath(); g.moveTo(-60, 70); g.quadraticCurveTo(-110, 10, -84, -60); g.quadraticCurveTo(-74, 20, -40, 76); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#ffffff'; g.fillRect(20, -50, 80, 100); g.strokeRect(20, -50, 80, 100); g.fillStyle = '#1b1714'; g.font = '900 30px "Inter Display"'; g.textAlign = 'center'; g.fillText('SUGAR', 60, 10); });
  O.big('NO!', 470, REFUSED, t, { size: 220, col: '#ff5a3a', dur: 1.1 });
  O.big('BANG!', 460, NAME - .1, t, { size: 140, col: '#ffe14a', dur: .8 });
  O.tag('HAPPY ACCIDENT…', 300, t, L(8), DUR, 90, '#7ad0ff'); O.tag('OR A FAMILY WAR?', 420, t, OR, DUR, 90, '#ff8a4a'); O.tag('COMMENT ↓', 540, t, WAR + .2, DUR, 66, '#ffffff');
}

film({ S, F, ov, SHOTS, TRANS, MOOD, stage, overlay, actors: ALL,
  events: ev => {
    ev(0, 'fire', { d: L(2) }); ev(FORGOT, 'boing'); ev(POTW, 'drip', { d: .8 }); ev(L(2), 'crowd', { d: 2.4 }); ev(KELL, 'ding'); ev(BLAND, 'woozy', { d: 1 });
    ev(CALLED, 'steps', { d: 1.4 }); ev(CALLED + .2, 'creak'); ev(SAT, 'tick', { d: STALE - SAT + .4 }); ev(STALE - .1, 'stamp');
    ev(ROLLED, 'creak'); ev(ROLLED + .3, 'rustle'); ev(BROKE, 'paper'); ev(FLK5, 'sting'); ev(TOAST, 'fire', { d: 1 }); ev(LOVED - .3, 'crowd', { d: 1.6 }); ev(LOVED, 'ding');
    ev(CORN, 'pop'); ev(SUGAR, 'pop'); ev(REFUSED, 'bang'); ev(OWN, 'whoosh'); ev(FOUGHT, 'crowd', { d: 2.4 }); ev(NAME - .1, 'stamp'); ev(OR, 'pop'); ev(WAR + .2, 'pop');
  } });
