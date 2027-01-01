// main.js — "How a pigeon saved 194 soldiers": Cher Ami and the Lost Battalion, Argonne Forest, 4 October 1918.
import { makeStage } from './engine/world.js';
import { person, drawPerson, pigeon, drawPigeon, Actor } from './engine/stick.js';
import { timing, overlays, film, clamp, lerp, ease } from './engine/story.js';
import { buildSet, H, LOFT } from './set.js';

const F = await timing(), { L, W, DUR } = F;
const S = makeStage(1080, 1920, { exposure: 1.05 }); S.ticks = [];
S.bloom.strength = .3; S.bloom.threshold = .92;
S.dof.uniforms.aperture.value = .004; S.dof.uniforms.maxblur.value = .02;
const SET = buildSet(S), ov = document.getElementById('ov').getContext('2d'), O = overlays(ov);
const P = c => new Actor(person(S), drawPerson, c);

// ——— cast ———
const DOUGH = { tunic: '#6a6a3a', hat: 'helmet', hatCol: '#5a6a48', belt: '#4a3a24', strap: '#4a3a24', leg: 215, tall: 205, wide: 132, head: 92 };
const major = P({ ...DOUGH, glasses: true, nose: 'long', eyes: 'big', brows: 'thick', jacket: '#5a5a32', collar: '#d8d0b0', badge: '#d9b44a', persona: 'nervous', tall: 215, wide: 124 });
const handler = P({ ...DOUGH, hat: 'cap', hatCol: '#5a5a32', freckles: true, ears: true, eyes: 'dot', brows: 'thin', persona: 'cheery' });
const doughs = [
  P({ ...DOUGH, moustache: '#3a2616', eyes: 'beady', brows: 'bushy', persona: 'grumpy', shape: 'pear', wide: 160 }),
  P({ ...DOUGH, eyes: 'big', brows: 'thin', cheeks: true, persona: 'dopey', scarf: '#8a6a4a' }),
  P({ ...DOUGH, eyes: 'half', brows: 'thick', scar: true, persona: 'cool', tall: 215 }),
];
const hq = P({ tunic: '#6a6a3a', hat: 'cap', hatCol: '#5a5a32', moustache: '#5a3a22', eyes: 'beady', brows: 'bushy', belt: '#4a3a24', persona: 'grumpy', leg: 200, tall: 215, wide: 150, head: 94, shape: 'pear' });
const bird = new Actor(pigeon(S), (g, _, q) => drawPigeon(g, q), {}), fallen = new Actor(pigeon(S), (g, _, q) => drawPigeon(g, q), {});
const PEOPLE = [major, handler, ...doughs, hq], ALL = [...PEOPLE, bird, fallen];

// story clock
const PIGEON = W(1, 11), SHELL = W(3, 5), SHOT = W(6, 2), BUT = W(6, 18), ARRIVE = L(7), STOP = W(7, 7), SAVED = W(7, 11);
// Cher Ami's flight out of the ravine: s seconds in the air, rising east (+x) away from the woods
const fly = s => [-2 + s * 6, H(0, 0) + 1.6 + Math.min(6, s * 2.2) - (SHOT_DIP(s)), -2 - s * 1.5];
const SHOT_DIP = s => { const u = s - (SHOT - L(6)); return u > 0 && u < 2 ? Math.sin(u / 2 * Math.PI) * 3 : 0; };
const flap = t => .5 + .5 * Math.sin(t * 22);
const followBird = (off, sOf) => t => { const q = fly(sOf(t)); return [[q[0] + off[0], q[1] + off[1], q[2] + off[2]], [q[0] + .1, q[1] + .2, q[2]]]; };
const sOpen = t => 3.2 + t * .9, s6 = t => Math.max(0, t - L(6) + .4);
const SHOTS = [
  [0, 0, 0, 0, 0, 50, followBird([-2.2, .7, 3.4], sOpen)],                                  // 0 a wounded pigeon flies through shellfire
  [L(2), [5.6, 1.6, 8.6], [4.6, 1.5, 8], [0, 1, 0], [0, 1.2, 0], 50],                          // 1 the battalion, surrounded
  [L(3), [7, 2.2, 8], [6, 2, 7.5], [0, 1.4, -2], [0, 1.6, -2], 54],                      // 2 their own army shelling them
  [L(4), [2.6, 1.6, 5.6], [2.2, 1.6, 4.8], [0, 1.6, 1], [0, 1.9, 1], 40],                   // 3 no radio, only pigeons; others shot down
  [L(5), [-1.2, 1.7, 4.4], [-1, 1.7, 3.8], [-1.4, 1.6, 1.4], [-1.4, 1.6, 1.4], 36],         // 4 the last bird: Cher Ami
  [L(6), 0, 0, 0, 0, 48, followBird([-2.4, .6, 3.6], s6)],                                  // 5 shot, blinded, leg hanging… kept flying
  [ARRIVE, [LOFT[0] + 5, 2.4, 6], [LOFT[0] + 4, 2.6, 5], [LOFT[0], 2.8, -1], [LOFT[0], 2.8, -1], 46],   // 6 headquarters loft, the message
  [STOP, [-6, 1.8, 9], [-5, 1.8, 8], [0, 1.2, 0], [0, 1.4, 0], 52],                         // 7 the shelling stops; 194 survive
  [L(8), [1.6, 1.7, 4.4], [1.4, 1.7, 3.8], [0, 1.7, 1], [0, 1.8, 1], 40],                   // 8 hero, or just a bird flying home?
];
const TRANS = [null, 'dark', 'whip', 'whip', 'whip', 'whip', 'dark', 'dark', 'pillar'];
const MOOD = ['storm', 'storm', 'storm', 'storm', 'day', 'storm', 'golden', 'golden', 'golden'];

const BL = [[-6, -6], [5, -8], [-9, 2], [8, 3], [0, -12], [-3, 7]];
function shelling(t, t0, rate = .55, near) { if (t < t0) return; for (let i = 0; i < 6; i++) { const ph = (t - t0 + i * rate * 1.7) % (6 * rate); SET.blast(i, near ? [near[0] + 7 - i * 2.6 - Math.floor((t - t0 + i * rate * 1.7) / (6 * rate)) * 1.3, near[2] - 5 - (i % 3) * 2] : BL[i], ph); } }
const duck = (i, t) => ({ arms: [{ x: -90, y: -170, bend: -30 }, { x: 90, y: -170, bend: 30 }], sit: true, face: { eyes: 'closed', brows: 'worried', mouth: i % 2 ? 'shout' : 'wobble' }, bob: Math.round(Math.sin(t * 20 + i) * 3) });

function stage(t, k) {
  ALL.forEach(a => a.hide()); for (let i = 0; i < 6; i++) SET.blast(i, BL[i], -1);
  const camp = (pose) => { doughs.forEach((d, i) => d.at([-3.6, 3.4, -1.4][i], H(0, 0), [.6, 1.2, -3.2][i]).set(pose(i))); };
  if (k === 0) { const q = fly(sOpen(t)); bird.at(...q, .7).set({ fly: true, flap: flap(t), tube: true, hurt: true, brave: true }); shelling(t, -.3, .45, q); }
  if (k === 1) { camp(i => ({ sit: true, face: { brows: 'worried', mouth: ['frown', 'wobble', 'flat'][i] }, look: [-.6, .4, .1][i] }));
    major.at(.4, H(0, 0), 1).set({ arms: [{ x: -40, y: 140 }, { x: -170, y: -110 }], props: [null, 'binoc'], face: { eyes: 'side', brows: 'worried', mouth: 'flat' }, look: -.8 }); }
  if (k === 2) { shelling(t, SHELL - .4); camp(i => t > SHELL - .2 ? duck(i, t) : { sit: true, face: { brows: 'up', mouth: 'o' }, look: .6 });
    major.at(.4, H(0, 0), 1).set(t > SHELL - .2 ? { arms: [{ x: -170, y: -60 }, { x: 170, y: -60 }], face: { eyes: 'wide', brows: 'angry', mouth: 'shout' }, look: .2 } : { face: { eyes: 'wide', brows: 'up', mouth: 'o' }, look: .5 }); }
  if (k === 3) { shelling(t, L(3), .8); major.at(-.6, H(0, 0), 1.4).set({ arms: [{ x: -40, y: 150 }, { x: 130, y: -40 }], face: { brows: 'worried', mouth: 'wobble', sweat: true }, look: .5 });
    handler.at(1.4, H(0, 0), 1).set({ arms: [{ x: -110, y: -60 }, { x: 40, y: 150 }], face: { brows: 'worried', mouth: 'flat' }, look: -.4 });
    const u = t - W(4, 6); if (u > 0) fallen.at(1 + u * 1.5, H(0, 0) + 1.2 + (u < .8 ? u * 4 : 3.2 - (u - .8) ** 2 * 9), .4, .55).set(u < .8 ? { fly: true, flap: flap(t) } : { fly: true, flap: .3, hurt: true });
    else bird.at(.25, H(0, 0) + .55, 1.3, .35).set({ flip: true }); }
  if (k === 4) { handler.at(-1.4, H(0, 0), 1.4).set({ arms: [{ x: -120, y: -30 }, { x: 120, y: -30 }], face: { eyes: 'happy', brows: 'up', mouth: 'smile' }, look: -.2 });
    bird.at(-1.35, H(0, 0) + 1.15, 1.5, .5).set({ tube: true, flip: Math.sin(t * 1.5) > .3 }); }
  if (k === 5) { const s = s6(t), q = fly(s); shelling(t, L(6) - .4, .4, q); const hurt = t > SHOT;
    bird.at(...q, .7).set({ fly: true, flap: hurt && t < BUT ? .2 + .3 * flap(t) : flap(t), tube: true, hurt, brave: t > BUT }); }
  if (k === 6) { const u = clamp((t - ARRIVE) / 1.4); bird.at(lerp(LOFT[0] - 6, LOFT[0] - .4, ease(u)), lerp(6, 2.75, ease(u)), -.6, .6).set(u < 1 ? { fly: true, flap: flap(t), tube: true, hurt: true } : { tube: false, hurt: true, flip: true });
    hq.at(LOFT[0] + 1.8, 0, 0).set(u < 1 ? { arms: [{ x: -150, y: -120 }, { x: 40, y: 150 }], face: { eyes: 'wide', brows: 'up', mouth: 'o' }, look: -.8 } : { arms: [{ x: -60, y: 30, bend: 30 }, { x: 60, y: 30, bend: -30 }], props: ['scroll', null], face: { eyes: 'wide', brows: 'worried', mouth: 'shout' }, look: -.4 }); }
  if (k === 7) { const up = t > SAVED; camp(i => up ? { arms: [{ x: -80, y: -170 + Math.sin(t * 9 + i) * 20 }, { x: 80, y: -170 - Math.sin(t * 9 + i) * 20 }], face: { eyes: 'happy', brows: 'up', mouth: 'bigteeth' }, look: [-.4, .4, 0][i] } : { sit: true, face: { eyes: 'side', brows: 'up', mouth: 'o' }, look: .2 });
    major.at(.4, H(0, 0), 1).set(up ? { arms: [{ x: -40, y: 140 }, { x: 120, y: -170 }], face: { brows: 'up', mouth: 'grin' }, look: .3 } : { face: { brows: 'raise', mouth: 'flat' }, look: -.5 }); }
  if (k === 8) { major.at(.4, H(0, 0), 1.6).set({ arms: [{ x: -40, y: 140 }, { x: -110, y: -30 }], face: { eyes: 'happy', brows: 'up', mouth: 'smile' }, look: -.6 });
    bird.at(-.05, H(0, 0) + 1.25, 1.75, .45).set({ hurt: true, brave: true, flip: true }); }
}

// the message Cher Ami carried (Major Whittlesey's note), as a paper slip
function note(t, t0, t1) {
  if (t < t0 || t >= t1) return; const a = clamp((t - t0) / .25) * clamp((t1 - t) / .25), s = 1 + .2 * Math.exp(-(t - t0) / .08);
  ov.save(); ov.globalAlpha = a; ov.translate(540, 560); ov.scale(s, s); ov.rotate(-.04);
  ov.fillStyle = '#f4ecd6'; ov.strokeStyle = '#000'; ov.lineWidth = 8; ov.beginPath(); ov.roundRect(-430, -190, 860, 380, 20); ov.fill(); ov.stroke();
  ov.fillStyle = '#1b1714'; ov.font = 'italic 700 50px serif'; ov.textAlign = 'center'; ov.textBaseline = 'middle';
  ['"Our own artillery is dropping', 'a barrage directly on us.', 'For heaven\'s sake', 'stop it."'].forEach((l, i) => ov.fillText(l, 0, -120 + i * 72));
  ov.font = '900 34px "Inter Display"'; ov.fillStyle = '#6a5a3a'; ov.fillText('— MAJ. WHITTLESEY, 4 OCT 1918', 0, 168); ov.restore();
}

function overlay(t, k) {
  O.hook('A PIGEON SAVED', '194 SOLDIERS', t, PIGEON - .1);
  O.big('A PIGEON?!', 440, PIGEON, t, { size: 160, col: '#ffd36a', dur: 1.1 });
  O.tag('THE "LOST BATTALION"', 300, t, W(2, 1), W(2, 4), 84, '#ffffff'); O.stamp('SURROUNDED', 420, W(2, 4), t, { size: 140, dur: 1.4 }); O.tag('ARGONNE FOREST · FRANCE · 1918', 300, t, W(2, 8), L(3), 60, '#ffd36a');
  O.flash(t, SHELL, .35, '255,220,170'); O.tag('THEIR OWN ARTILLERY!', 300, t, SHELL, L(4), 90, '#ff6a4a');
  O.tag('NO RADIO ✗', 300, t, W(4, 1), W(4, 4), 110, '#ff6a4a'); O.tag('ONLY PIGEONS', 300, t, W(4, 4), W(4, 6), 100, '#ffd36a'); O.tag('THE OTHERS: SHOT DOWN', 300, t, W(4, 6), L(5), 76, '#ffffff');
  O.tag('THE LAST BIRD', 290, t, W(5, 0), W(5, 5), 80, '#ffffff'); O.tag('"CHER AMI"', 300, t, W(5, 5), L(6), 120, '#ffd36a'); O.tag('= "DEAR FRIEND"', 410, t, W(5, 5) + .3, L(6), 64, '#ffffff');
  O.flash(t, SHOT, .4, '255,80,60'); O.tag('SHOT THROUGH THE CHEST', 300, t, SHOT, W(6, 6), 76, '#ff6a4a'); O.tag('BLIND IN ONE EYE', 300, t, W(6, 6), W(6, 10), 90, '#ff8a4a'); O.tag('LEG HANGING BY A THREAD', 300, t, W(6, 10), BUT, 70, '#ff8a4a');
  O.big('KEPT FLYING', 440, BUT, t, { size: 150, col: '#7adf6a', dur: 1.4 });
  O.tag('~25 MINUTES', 300, t, W(7, 3), STOP, 110, '#ffd36a'); note(t, W(7, 1) + .2, STOP);
  O.stamp('SHELLING STOPPED', 420, STOP + .3, t, { size: 110, col: '#7adf6a', dur: SAVED - STOP }); O.tag('194 MEN SURVIVED', 300, t, SAVED, L(8), 100, '#ffffff');
  O.tag('A HERO?', 300, t, W(8, 1), DUR, 110, '#ffd36a'); O.tag('OR JUST A BIRD FLYING HOME?', 410, t, W(8, 5), DUR, 62, '#7ad0ff'); O.tag('COMMENT ↓', 520, t, W(8, 11), DUR, 66, '#7adf6a');
}

film({ S, F, ov, SHOTS, TRANS, MOOD, stage, overlay, actors: ALL,
  hot: /^(pigeon\.?|surrounded|shelling|radio\.?|pigeons\.?|cher|ami\.?|shot|thread…|flying\.?|stopped,|194)$/i,
  shake: (t, k) => k === 0 || k === 5 ? .05 : k === 2 && t > SHELL - .4 ? .07 : k === 3 ? .03 : 0,
  events: ev => {
    ev(0, 'battle', { d: L(2) }); ev(0, 'flap', { d: PIGEON }); ev(PIGEON, 'sting');
    ev(L(2), 'battle', { d: SHELL - L(2) }); ev(W(2, 4), 'stamp'); ev(SHELL - .4, 'boom'); ev(SHELL + .3, 'battle', { d: L(5) - SHELL });
    ev(W(4, 6), 'flap', { d: .8 }); ev(W(4, 6) + .8, 'bang'); ev(L(5), 'rustle');
    ev(L(6), 'flap', { d: ARRIVE - L(6) }); ev(L(6), 'battle', { d: ARRIVE - L(6) }); ev(SHOT, 'bang'); ev(SHOT, 'sting');
    ev(ARRIVE, 'flap', { d: 1.4 }); ev(W(7, 1), 'paper'); ev(STOP + .3, 'stamp'); ev(SAVED, 'crowd', { d: L(8) - SAVED }); ev(L(8), 'wind', { d: DUR - L(8) });
  } });
