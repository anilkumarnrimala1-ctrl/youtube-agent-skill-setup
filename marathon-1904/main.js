// main.js — "The Craziest Olympic Marathon" (St. Louis 1904). Open-loop script (voice/lines.json "loop"),
// red loop ring that closes on "Hicks won", red key words in big captions.
import * as THREE from 'three';
import { makeStage, shoot, shadowFocus, easeOut, cutKick } from './engine/world.js';
import { person, drawPerson, Actor, walk } from './engine/stick.js';
import { chunks, drawCaption } from './engine/caps.js';
import { wipe, whip, mood, loopRing } from './engine/fx.js';
import { buildSet, H, MILE9, STOP, WELL } from './set.js';
import { crowd, motes } from './engine/extras.js';

await document.fonts.load('900 40px "Inter Display"');
const [DURS, WORDS] = await Promise.all(['voice/dur.json', 'voice/words.json'].map(f => fetch(f).then(r => r.json())));
const GAP = .15, START = {}; { let t = .1; for (const k of Object.keys(DURS)) { START[k] = +t.toFixed(2); t += DURS[k] + GAP; } }
const VO = Object.entries(START).map(([id, t]) => ({ id, t, d: DURS[id] }));
const CAPS = chunks(VO, WORDS);
const L = k => START['l' + k], W = (k, i) => L(k) + WORDS['l' + k][i][1];
const LAST = VO.length, DUR = +(L(LAST) + DURS['l' + LAST] + .5).toFixed(2);
const CLOSE = W(12, 1);
const HOT = /^(rat|poison|car|first|champion|joke|banned|collapsing|strychnine|brandy|fourth|slowest|gold)$/i;

const S = makeStage(1080, 1920, { exposure: 1.05 }); S.ticks = [];
S.bloom.strength = .25; S.bloom.threshold = .97;
S.dof.uniforms.aperture.value = .004; S.dof.uniforms.maxblur.value = .02;   // soft background, characters pop
const SET = buildSet(S), car = SET.car;
const ov = document.getElementById('ov').getContext('2d');
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, u) => a + (b - a) * u;
const ease = u => (u = clamp(u), u * u * (3 - 2 * u)), V = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
const P = c => new Actor(person(S), drawPerson, c);

// ——— cast ———
const VEST = { tunic: '#f2efe6', belt: '#2a2a3a', leg: 240, tall: 200, wide: 124 };
const lorz = P({ ...VEST, head: 94, shape: 'box', hair: 'side', hairCol: '#2a1a10', nose: 'long', shorts: '#2a2a3a', leg: 255, eyes: 'sleepy', brows: 'thin', headShape: 'long', mouth: 'smirk', mole: true, pattern: 'stripes', p1: 'rgba(30,30,60,.3)', collar: '#2a2a3a', persona: 'smug' });                 // tall, slick, smug
const hicks = P({ ...VEST, head: 98, hair: 'short', hairCol: '#9a5a2a', moustache: '#7a4a22', ears: true, shorts: '#8a1f2a', eyes: 'big', brows: 'bushy', browCol: '#9a5a2a', freckles: true, headShape: 'wide', bags: true, sash: '#8a1f2a', persona: 'nervous', belt: '#8a1f2a', tall: 190 });   // gingery, moustache
const carv = P({ tunic: '#e8e0d0', pattern: 'pockets', belt: '#3a2a1a', hat: 'beret', hatCol: '#2a2a2a', hair: 'curly', hairCol: '#1b1714', moustache: '#1b1714', skin: '#e8c8a8', nose: 'round', eyes: 'lash', brows: 'uni', mouth: 'smile', headShape: 'oval', pattern: undefined, suspenders: '#6a4a2a', collar: '#fbfbf5', persona: 'cheery', shorts: '#4a4a5a', shape: 'pear', leg: 210, tall: 210, wide: 140, head: 92 });
const trainers = [
  P({ tunic: '#3a3a44', pattern: 'suit', hat: 'bowler', hatCol: '#1b1714', beard: '#8a8a8a', glasses: true, nose: 'round', eyes: 'beady', brows: 'thin', wrinkles: true, headShape: 'long', buckle: '#d9b44a', persona: 'cool', shape: 'broad', leg: 220, tall: 220, wide: 150, head: 90 }),   // the doctor
  P({ tunic: '#4a3a2e', pattern: 'suit', hat: 'bowler', hatCol: '#5a3a22', moustache: '#5a3a2a', cheeks: true, eyes: 'dot', brows: 'thick', headShape: 'wide', eyeGap: .75, mouth: 'teeth', pattern: 'check', p1: 'rgba(120,60,30,.35)', jacket: '#4a3a2e', collar: '#f4f1ea', persona: 'dopey', shape: 'pear', leg: 185, tall: 230, wide: 172, head: 92, vest: '#8a6a3a' }),   // the round one
];
const driver = P({ tunic: '#4a4a3a', pattern: 'plaid', p1: '#2a2a22', p2: '#8a7a4a', hat: 'bowler', hatCol: '#3a3a2a', moustache: '#2a2a2a', glasses: true, scarf: '#c8a24a', eyes: 'line', brows: 'bushy', scar: true, jacket: '#6a4a2a', belt: '#2a1a10', buckle: '#c0c0c0', persona: 'grumpy', leg: 210, tall: 210, wide: 140, head: 92 });
const official = P({ tunic: '#2a2a34', pattern: 'suit', hat: 'tall', hatCol: '#1b1714', beard: '#d8d8d8', nose: 'long', eyes: 'sleepy', brows: 'bushy', browCol: '#d8d8d8', wrinkles: true, bags: true, headShape: 'oval', badge: '#e2b648', sash: '#8a1f2a', persona: 'grumpy', leg: 260, tall: 220, wide: 120, head: 88 });
const accuser = P({ tunic: '#5a4a3a', pattern: 'suit', hat: 'bowler', hatCol: '#2a2018', hair: 'bald', hairCol: '#5a3a22', cheeks: true, nose: 'round', eyes: 'beady', brows: 'uni', headShape: 'wide', mole: true, pattern: 'stripes', jacket: '#5a4a3a', collar: '#fbfbf5', persona: 'smug', shape: 'pear', leg: 190, tall: 225, wide: 170, head: 94, vest: '#8a2a2a' });
const pack = [
  P({ tunic: '#e8e8f0', belt: '#2a4a8a', shorts: '#2a4a8a', hair: 'curly', hairCol: '#2a1a10', skin: '#c89a74', eyes: 'big', brows: 'thick', mouth: 'teeth', collar: '#2a4a8a', persona: 'cheery', leg: 245, tall: 195, wide: 120, head: 92 }),
  P({ tunic: '#f0e6d6', belt: '#2a6a3a', shorts: '#2a6a3a', hair: 'spiky', hairCol: '#e8c060', ears: true, eyes: 'dot', brows: 'thin', freckles: true, headShape: 'oval', sash: '#2a6a3a', persona: 'dopey', leg: 230, tall: 200, wide: 126, head: 96 }),
  P({ tunic: '#e6efe6', belt: '#6a2a6a', shorts: '#6a2a6a', hair: 'long', hairCol: '#3a2a1a', beard: '#3a2a1a', eyes: 'sleepy', brows: 'thick', headShape: 'long', pattern: 'stripes', p1: 'rgba(106,42,106,.3)', persona: 'cool', leg: 240, tall: 205, wide: 122, head: 90 }),
];
// background life: spectators along the far side of the road at every stretch we film, and at the finish
const FANS = { pal: { pattern: ['suit', 'plaid', 'stripes', 'check', undefined], jacket: [undefined, '#5a4a3a', '#2a2a34', undefined], collar: [undefined, '#fbfbf5'], suspenders: [undefined, undefined, '#6a4a2a'], hat: ['bowler', 'tall', undefined, 'bowler'], tunic: ['#2a2a34', '#5a4a3a', '#3a4a6a', '#6a2a2a', '#4a5a3a', '#8a7a6a'] } };
const ROADX = [66, 72, 99, 103, 108, 112, 117, 121, 126, 130, 135, 140, 145, 176, 181, 186];
const CROWDS = [
  ...[0, 1, 2, 3].map(g => crowd(S, ROADX.filter((_, i) => i % 4 === g).map((x, i) => [x + (i % 2) * 1.3, H(x, -5), -4.8 - (i % 3) * .5, ['wave', 'cheer', 'idle', 'chat'][(i + g) % 4]]), { ...FANS, seed: 20 + g })),
  crowd(S, [[-7, 0, -4.6, 'cheer'], [-5.8, 0, -5, 'cheer'], [-4.4, 0, -4.4, 'wave'], [-3, 0, -5.2, 'chat'], [1.8, 0, -4.8, 'cheer'], [3.2, 0, -5.1, 'wave'], [4.6, 0, -4.5, 'chat'], [-8.5, 0, -5.3]], { ...FANS, seed: 30 }),
];
const ALL = [lorz, hicks, carv, ...trainers, driver, official, accuser, ...pack];
const run = (t, k = 0, o = {}) => walk(t * 13 + k, 1.3, { lean: .14, ...o });
const SIT = { sit: true, arms: [{ x: -50, y: 60 }, { x: 60, y: 40 }] };
const WAVE = { sit: true, arms: [{ x: -50, y: 60 }, { x: 60, y: -200, bend: -30 }] };

// ——— shots: [t0, camFrom, camTo, lookFrom, lookTo, fov, followFn] ———
const SHOTS = [
  [0, 0, 0, 0, 0, 48, t => { const x = 121 - t * 1.3; return [[x - .6, 1.5, 6.5], [x - .6, 1.1, 0]]; }],                         // 0 runners on the dusty road… a car passes
  [L(2), [-14, 7, 16], [-10, 6, 14], [-5, 1.5, -6], [-5, 1.5, -6], 52],                        // 1 the stadium, St. Louis
  [W(2, 2), [150, 1.3, 5], [146, 1.3, 5], [140, .9, 0], [136, .9, 0], 50],                    // 2 heat and dust
  [W(2, 7), [WELL + 4, 1.6, 2], [WELL + 3.6, 1.5, 1.4], [WELL + 1.4, 1.4, -4.6], [WELL + 1.4, 1.4, -4.6], 44],   // 3 one water stop
  [L(3), 0, 0, 0, 0, 44, t => { const x = lorz.f.m.position.x; return [[x - 2.6, 1.3, 4.0], [x, 1.1, 0]]; }],      // 4 Lorz cramps
  [W(3, 9), 0, 0, 0, 0, 48, t => { const x = car.position.x; return [[x - 5, 1.8, 5.5], [x, 1.2, 0]]; }],         // 5 into the car
  [L(4), [STOP - 3, 1.6, 5.4], [STOP - 2.6, 1.6, 4.8], [STOP, 1.3, 0], [STOP - .6, 1.3, 0], 46],                      // 6 broke down at mile 19
  [L(5), [-4.5, 1.5, 4.4], [-4, 1.5, 3.8], [.6, 1.4, 0], [-.4, 1.5, 0], 50],                         // 7 first across the line
  [L(6), [-3, 1.5, 4.6], [-2.6, 1.5, 4.0], [-1.4, 1.3, -.5], [-1.4, 1.3, -.5], 44],             // 8 "he rode in a car!"
  [L(7), [-.6, 1.5, 4.2], [-.4, 1.5, 3.7], [-.4, 1.3, 0], [-.4, 1.3, 0], 46],                   // 9 banned
  [W(7, 3), 0, 0, 0, 0, 46, t => { const x = hicks.f.m.position.x; return [[x - 2.4, 1.3, 3.8], [x, 1.1, 0]]; }],  // 10 Hicks collapsing
  [L(8), [127.8, 1.4, 5.2], [127.6, 1.4, 4.6], [127.4, 1.3, 0], [127.4, 1.3, 0], 48],                // 11 strychnine
  [L(9), [127.6, 1.2, 4.8], [127, 1.2, 5.2], [127.1, 1.4, 0], [126.9, 1.3, 0], 50],          // 12 brandy (dizzy)
  [L(10), [-1.5, .9, 4.5], [-1.3, .9, 3.8], [3, 1.3, 0], [2.6, 1.3, 0], 48],                    // 13 held up near the end
  [L(11), 0, 0, 0, 0, 46, t => { const x = carv.f.m.position.x; return [[x - 2.4, 1.4, 4.0], [x, 1.1, 0]]; }],     // 14 the Cuban mailman
  [L(12), [-3, 1.5, 5.6], [-2.6, 1.6, 4.6], [0, 1.4, 0], [0, 1.6, 0], 46],                      // 15 Hicks wins
  [L(13), 0, 0, 0, 0, 50, t => { const x = lerp(-3.4, 1.4, ease((t - W(13, 9)) / .8)); return [[x, 1.6, 5.2 + (t - L(13)) * .2], [x, 1.3, 0]]; }],                    // 16 who deserved gold?
];
const TRANS = [null, 'whip', 'whip', 'whip', 'dark', 'whip', 'whip', 'pillar', 'whip', 'whip', 'dark', 'whip', 'whip', 'trunk', 'whip', 'dark', 'trunk'];
const MOOD = ['sunny', 'sunny', 'sunny', 'sunny', 'sunny', 'sunny', 'sunny', 'sunny', 'sunny', 'interior', 'sunny', 'sunny', 'memory', 'dusk', 'sunny', 'sunny', 'dusk'];
const shotAt = t => { let k = 0; while (k + 1 < SHOTS.length && t >= SHOTS[k + 1][0]) k++; return k; };

function stage(t, k) {
  ALL.forEach(a => a.hide()); car.position.set(400, 0, 0);
  const tired = { face: { brows: 'worried', mouth: 'o', sweat: true } };
  if (k === 0) {
    pack.forEach((r, i) => r.at(121 - t * 1.3 + [-1.4, 1.2, 2.2][i], 0, -.8 + i * .5).set(run(t, i * 2, tired)));
    lorz.at(121 - t * 1.3, 0, .9).set(run(t, 5, tired));
    if (t > W(1, 12)) { const u = (t - W(1, 12)) / (W(1, 17) - W(1, 12)), x0 = 121 - t * 1.3; car.position.set(lerp(x0 + 9, x0 - .3, ease(u)), 0, 1.4); driver.at(car.position.x + .2, 1.05, 1.1).set({ ...SIT, face: { brows: 'flat', mouth: 'flat' } });
      lorz.at(car.position.x + .25, 1.05, 1.75).set({ ...WAVE, face: { brows: 'up', mouth: 'grin' } }); }
  }
  if (k === 1) { pack.forEach((r, i) => r.at(-1 + i * .9, 0, -1 + i * .6).set({ face: { brows: 'up', mouth: 'smile' }, look: .7 })); lorz.at(-.2, 0, 1.4).set({ look: .7 }); hicks.at(1.6, 0, .4).set({ look: .7 }); carv.at(2.6, 0, 1.2).set({ look: .7 }); official.at(-3, 0, 1).set({ arms: [{ x: -40, y: 150 }, { x: 70, y: -190 }] }); }
  if (k === 2) pack.concat([hicks]).forEach((r, i) => r.at(146 - (t - W(2, 2)) * 1.1 - i * 1.4, 0, -.8 + i * .45).set(run(t * .8, i, tired)));
  if (k === 4) { const tc = W(3, 2), x = MILE9 - Math.min(t - L(3), tc - L(3)) * 1.3 - Math.max(0, t - tc) * .3;
    lorz.at(x, 0, 0).set(t < tc ? run(t, 0, tired) : { arms: [{ x: 30, y: 120 }, { x: -60, y: -20 }], lean: .3, face: { brows: 'worried', mouth: 'frown', sweat: true } }); }
  if (k === 5) { const t0 = W(3, 9), u = Math.max(0, t - t0 - .4); car.position.set(MILE9 - 6 - u * u * 2.5, 0, .2); driver.at(car.position.x + .2, 1.05, -.1).set(SIT);
    lorz.at(car.position.x + .25, 1.05, .55).set({ ...WAVE, face: { brows: 'up', mouth: 'grin' } }); }
  if (k === 6) { const hop = W(4, 5); car.position.set(STOP, 0, .2); driver.at(STOP + .2, 1.05, -.1).set({ ...SIT, face: { brows: 'angry', mouth: 'frown' } });
    if (t < hop) lorz.at(STOP + .25, 1.05, .55).set({ ...SIT, face: { brows: 'up', mouth: 'o' } });
    else { const u = t - hop; lorz.at(STOP - .5 - u * 2.2, Math.max(0, 1.05 - u * 4), -1.3).set(run(t, 0, { face: { brows: 'up', mouth: 'grin' } })); } }
  if (k === 7) { const x = lerp(5, -1.6, ease((t - L(5)) / 2.2)); lorz.at(x, 0, .3).set(x > -1.5 ? run(t, 0, { face: { brows: 'up', mouth: 'grin' } }) : { arms: [{ x: -70, y: -190 }, { x: 70, y: -190 }], face: { brows: 'up', mouth: 'grin' } });
    SET.tape.visible = x > 0; official.at(-2.6, 0, -1).set(t > W(5, 6) ? { arms: [{ x: -40, y: 150 }, { x: 90, y: -120 }], props: [null, 'scroll'], face: { brows: 'up', mouth: 'smile' } } : { look: .6 }); }
  else SET.tape.visible = true;
  if (k === 8) { lorz.at(-1.6, 0, -.3).set(t > W(6, 9) ? { arms: [{ x: -60, y: 120 }, { x: 60, y: 120 }], face: { eyes: 'closed', brows: 'up', mouth: 'grin' } } : { face: { brows: 'worried', mouth: 'o' }, look: .5 });
    accuser.at(-.5, 0, .2).set(t > W(6, 1) ? { arms: [{ x: 30, y: 150 }, { x: -200, y: -40 }], face: { brows: 'angry', mouth: 'shout' }, look: -.8 } : { look: -.5 });
    official.at(-2.5, 0, -1).set({ face: { brows: 'angry', mouth: 'frown' }, look: .5 }); }
  if (k === 9) { lorz.at(-1, 0, 0).set({ face: { brows: 'worried', mouth: 'frown' }, lean: -.05 }); official.at(.4, 0, -.3).set({ arms: [{ x: -40, y: 150 }, { x: -170, y: -60 }], face: { brows: 'angry', mouth: 'shout' }, look: -.8 }); }
  if (k === 10) { const u = t - W(7, 3); hicks.at(140 - u * .8, 0, 0).set(walk(t * 7, .7, { lean: .25, face: { eyes: 'half', brows: 'worried', mouth: 'o', sweat: true } })); }
  if (k === 11 || k === 12) { const dizzy = k === 12;
    hicks.at(127, 0, 0).set({ arms: [{ x: -40, y: 140 }, { x: 60, y: 100 }], lean: dizzy ? Math.sin(t * 3) * .12 : .1, face: { eyes: dizzy ? 'half' : 'wide', brows: 'worried', mouth: dizzy ? 'o' : 'frown', sweat: true } });
    trainers[0].at(128.0, 0, -.3).set({ arms: [{ x: -40, y: 150 }, { x: -110, y: -60 }], props: [null, 'bowl'], face: { brows: 'up', mouth: 'smile' }, look: -.6 });
    if (dizzy) trainers[1].at(126.0, 0, -.3).set({ arms: [{ x: 110, y: -60 }, { x: 40, y: 150 }], props: ['bowl', null], face: { brows: 'up', mouth: 'grin' }, look: .6 }); }
  if (k === 13 || k === 15) { const x = k === 13 ? lerp(4.5, 3, (t - L(10)) / 2.8) : lerp(1.6, -.8, ease((t - L(12)) / 2.0));
    hicks.at(x, .08, 0).set({ arms: [{ x: -90, y: -40 }, { x: 90, y: -40 }], lean: .2, legs: [{ x: -20, y: 150 }, { x: 40, y: 140 }], face: { eyes: 'half', brows: 'worried', mouth: 'o', sweat: true }, still: true });
    trainers[0].at(x - .75, 0, -.1).set(walk(t * 5, .6, { arms: [{ x: 120, y: -60 }, { x: 40, y: 140 }], face: { brows: 'worried', mouth: 'flat' } }));
    trainers[1].at(x + .75, 0, -.1).set(walk(t * 5 + 3, .6, { arms: [{ x: -40, y: 140 }, { x: -120, y: -60 }], face: { brows: 'worried', mouth: 'flat' } }));
    if (k === 15) { SET.tape.visible = x > 0; official.at(-2.8, 0, -1).set(t > CLOSE ? { arms: [{ x: -40, y: 150 }, { x: 90, y: -150 }], face: { brows: 'up', mouth: 'o' } } : { look: .6 }); } }
  if (k === 14) { const x = 112 - (t - L(11)) * 1.3; carv.at(x, 0, 0).set(run(t, 0, { face: { brows: 'up', mouth: 'smile' }, legs: undefined })); }
  if (k === 16) { car.position.set(-3.6, 0, .5); driver.at(-3.4, 1.05, .2).set(SIT); lorz.at(-3.35, 1.05, .85).set({ ...WAVE, face: { brows: 'up', mouth: 'grin' } });
    hicks.at(1.4, 0, 0).set({ arms: [{ x: -90, y: -40 }, { x: 90, y: -40 }], lean: .15, face: { eyes: 'half', brows: 'worried', mouth: 'o', sweat: true } });
    trainers[0].at(.65, 0, -.1).set({ arms: [{ x: 120, y: -60 }, { x: 40, y: 140 }], props: [null, 'bowl'] }); trainers[1].at(2.15, 0, -.1).set({ arms: [{ x: -40, y: 140 }, { x: -120, y: -60 }] }); }
}

// ——— overlay ———
function bigText(text, y, t0, t, { size = 150, col = '#ffe14a', rot = -.06, dur = .9 } = {}) {
  const u = (t - t0) / dur; if (u < 0 || u >= 1) return;
  ov.save(); ov.translate(540, y); ov.rotate(rot); ov.scale(1 + u * .3, 1 + u * .3); ov.globalAlpha = 1 - u * u;
  ov.font = `900 ${size}px "Inter Display"`; ov.textAlign = 'center'; ov.textBaseline = 'middle'; ov.lineJoin = 'round'; ov.lineWidth = size / 6; ov.strokeStyle = '#000';
  ov.strokeText(text, 0, 0); ov.fillStyle = col; ov.fillText(text, 0, 0); ov.restore();
}
function stamp(text, y, t0, t, { size = 140, col = '#e8322a', rot = -.18, dur = 1.6 } = {}) {
  const u = (t - t0) / dur; if (u < 0 || u >= 1) return; const s = 1 + 1.2 * Math.exp(-u * dur / .07);
  ov.save(); ov.translate(540, y); ov.rotate(rot); ov.scale(s, s); ov.globalAlpha = clamp((1 - u) * 4);
  ov.font = `900 ${size}px "Inter Display"`; ov.textAlign = 'center'; ov.textBaseline = 'middle'; const w = ov.measureText(text).width;
  ov.lineWidth = size / 10; ov.strokeStyle = col; ov.strokeRect(-w / 2 - 30, -size * .62, w + 60, size * 1.24);
  ov.fillStyle = col; ov.fillText(text, 0, 4); ov.restore();
}
function tag(text, y, t, t0, t1, size = 64, col = '#ffd36a', x = 540) {
  if (t < t0 || t >= t1) return; ov.save(); ov.globalAlpha = clamp((t - t0) / .25) * clamp((t1 - t) / .25);
  ov.font = `900 ${size}px "Inter Display"`; ov.textAlign = 'center'; ov.lineJoin = 'round'; ov.lineWidth = size / 4.5; ov.strokeStyle = '#000';
  ov.strokeText(text, x, y); ov.fillStyle = col; ov.fillText(text, x, y); ov.restore();
}

function hook(l1, l2, t, t1, y = 250) {   // opening hook headline: pops in on frame 1, holds until t1
  if (t >= t1) return; const a = clamp((t1 - t) / .2), s = 1 + .35 * Math.exp(-t / .08);
  ov.save(); ov.translate(540, y); ov.rotate(-.03); ov.scale(s, s); ov.globalAlpha = a; ov.textAlign = 'center'; ov.textBaseline = 'middle'; ov.lineJoin = 'round';
  ov.font = '900 84px "Inter Display"'; const w = Math.max(ov.measureText(l1).width, (ov.font = '900 118px "Inter Display"', ov.measureText(l2).width)) + 70, f = Math.min(1, 1000 / w); ov.scale(f, f);
  ov.fillStyle = 'rgba(0,0,0,.55)'; ov.beginPath(); ov.roundRect(-w / 2, -80, w, 250, 28); ov.fill();
  for (const [txt, sz, col, dy] of [[l1, 84, '#ffffff', -8], [l2, 118, '#ffe14a', 92]]) { ov.font = `900 ${sz}px "Inter Display"`; ov.lineWidth = sz / 5; ov.strokeStyle = '#000'; ov.strokeText(txt, 0, dy); ov.fillStyle = col; ov.fillText(txt, 0, dy); }
  ov.restore();
}
const QS = new URLSearchParams(location.search), FROM = +(QS.get('from') ?? 0);
const OPENS = VO.slice(0, LAST - 2).map(v => v.t);
let lastShot = -1;
window.DUR = +(QS.get('len') ?? DUR - FROM);
window.render = t => {
  t += FROM; Actor.now = t;
  const k = shotAt(t), [t0, c0, c1, l0, l1, fov, fn] = SHOTS[k], t1 = SHOTS[k + 1]?.[0] ?? DUR, u = easeOut((t - t0) / (t1 - t0));
  stage(t, k);
  const hand = [Math.sin(t * 1.3) * .03, Math.sin(t * 1.7 + 1) * .02, 0];
  let [pos, look] = fn ? fn(t) : [V(c0, c1, u), V(l0, l1, u)]; pos = pos.map((v, i) => v + hand[i]);
  if (k === 12) look = look.map((v, i) => v + Math.sin(t * 2.2 + i) * .12);   // the poison makes the world swim
  shoot(S, pos, look, { fov: fov * (k && TRANS[k] === 'whip' ? cutKick(t - t0, .04) : 1) });
  if (k !== lastShot) { shadowFocus(S, look[0], 0, look[2], 24); lastShot = k; }
  for (const a of ALL) a.f.face(S.camera);
  for (const c of CROWDS) c.update(t, S.camera);
  S.ticks.forEach(f => f(t, S.camera));
  S.composer.render();
  ov.clearRect(0, 0, 1080, 1920);
  SHOTS.forEach(([tc], j) => { if (TRANS[j] === 'whip' && Math.abs(t - tc) <= .3) whip(ov, S.renderer.domElement, t, tc, { dir: j % 2 ? 1 : -1 }); });
  mood(ov, MOOD[k]);
  if (MOOD[k] === 'sunny') motes(ov, t);
  SHOTS.forEach(([tc], j) => { const tr = TRANS[j]; if (tr && tr !== 'whip') wipe(ov, t, tc, tr, { dir: j % 2 ? 1 : -1 }); });
  hook('THE CRAZIEST RACE', 'IN OLYMPIC HISTORY', t, W(1, 9)); bigText('RAT POISON?!', 440, W(1, 9), t, { size: 140, col: '#7adf6a', dur: 1.2 });
  bigText('IN A CAR?!', 440, W(1, 17), t, { size: 160, col: '#ff6a4a', dur: 1.4 });
  tag('ST. LOUIS · 1904', 260, t, L(2) + .1, W(2, 2), 90, '#ffffff'); tag('32 RUNNERS', 360, t, L(2) + .5, W(2, 2), 80, '#ffd36a');
  tag('90°F · 32°C', 300, t, W(2, 2), W(2, 7), 110, '#ff8a4a'); tag('1 WATER STOP', 300, t, W(2, 7), L(3), 96, '#7ad0ff');
  tag('FRED LORZ', 260, t, L(3) + .1, W(3, 9), 96, '#ffffff'); tag('MILE 9', 360, t, L(3) + .4, W(3, 9), 72, '#ffd36a'); bigText('CRAMP!', 480, W(3, 2), t, { size: 150, col: '#ff6a4a' });
  tag('MILE 19', 300, t, L(4), L(5), 96, '#ffffff'); bigText('BROKE DOWN', 440, W(4, 2), t, { size: 120, col: '#ff8a4a', dur: 1.0 });
  stamp('1ST?', 420, W(5, 4), t, { size: 150, col: '#2a9a3a', dur: 1.4 }); tag('CHAMPION?', 300, t, W(5, 8), L(6), 100, '#ffd36a');
  tag('HE RODE IN A CAR!', 300, t, W(6, 4), W(6, 9), 84, '#ff6a4a'); tag('"JUST A JOKE"', 300, t, W(6, 10), L(7), 100, '#ffffff');
  stamp('BANNED', 420, W(7, 1), t, { size: 170, dur: 1.2 }); tag('THOMAS HICKS', 260, t, W(7, 7), L(8), 96, '#ffffff'); tag('THE REAL LEADER', 360, t, W(7, 7), L(8), 66, '#ffd36a');
  tag('STRYCHNINE', 280, t, W(8, 3), L(9), 110, '#7adf6a'); tag('= RAT POISON', 400, t, W(8, 4), L(9), 84, '#ffffff'); tag('+ RAW EGG WHITES', 500, t, W(8, 6), L(9), 66, '#ffd36a');
  tag('DOSE #2', 280, t, W(9, 2), L(10), 110, '#7adf6a'); tag('+ BRANDY', 400, t, W(9, 6), L(10), 96, '#ffb04a');
  tag('HELD UP BY TRAINERS', 300, t, W(10, 3), L(11), 76, '#ffffff');
  tag('FÉLIX CARVAJAL', 260, t, W(11, 2), L(12), 90, '#ffffff'); tag('CUBA · MAILMAN', 350, t, W(11, 2), W(11, 4), 66, '#ffd36a');
  tag('LOST HIS MONEY GAMBLING', 350, t, W(11, 4), W(11, 7), 60, '#ff8a4a'); tag('CUT-OFF TROUSERS', 350, t, W(11, 7), W(11, 13), 66, '#ffd36a'); stamp('4TH!', 470, W(11, 14), t, { size: 150, col: '#2a9a3a', dur: Math.min(1.2, L(12) - W(11, 14)) });
  stamp('WINNER', 300, CLOSE, t, { size: 150, col: '#2a9a3a', dur: W(12, 5) - CLOSE }); stamp('3:28:53', 420, W(12, 5), t, { size: 150, col: '#e8322a', dur: W(12, 7) - W(12, 5) + .2 });
  tag('SLOWEST OLYMPIC', 300, t, W(12, 7), L(13), 84, '#ffffff'); tag('MARATHON EVER', 400, t, W(12, 7), L(13), 84, '#ff6a4a');
  tag('WHO DESERVED GOLD?', 280, t, W(13, 3), DUR, 84, '#ffd36a'); tag('THE CAR?', 400, t, W(13, 6), DUR, 72, '#ffffff', 300); tag('THE POISON?', 400, t, W(13, 12), DUR, 72, '#7adf6a', 780); tag('COMMENT ↓', 520, t, W(13, 15), DUR, 64, '#7adf6a');
  // loop ring removed at the owner's request
  drawCaption(ov, CAPS, t, { hot: HOT, size: 124 });
};
window.EV = (() => {
  const E = [], ev = (t, type, o = {}) => E.push({ t: +t.toFixed(3), type, ...o });
  for (const v of VO) ev(v.t, 'vo', { id: v.id, d: v.d });
  ev(0, 'steps', { d: L(2) }); ev(W(1, 12), 'motor', { d: L(2) - W(1, 12) }); ev(W(1, 17), 'horn'); ev(W(1, 9), 'sting');
  ev(L(2), 'crowd', { d: W(2, 2) - L(2) }); ev(W(2, 2), 'wind', { d: L(3) - W(2, 2) }); ev(W(2, 7), 'pop');
  ev(W(3, 2), 'sting'); ev(W(3, 9), 'motor', { d: L(4) - W(3, 9) }); ev(L(4), 'bang'); ev(L(4) + .1, 'steam', { d: 2.5 }); ev(W(4, 5), 'whoosh');
  ev(L(5), 'crowd', { d: L(7) - L(5) }); ev(W(5, 4), 'ding'); ev(W(6, 1), 'sting'); ev(W(7, 1), 'stamp');
  ev(W(7, 3), 'wind', { d: L(10) - W(7, 3) }); ev(W(8, 3), 'gulp'); ev(W(9, 2), 'gulp'); ev(L(9), 'woozy', { d: L(10) - L(9) });
  ev(L(10), 'crowd', { d: L(11) - L(10) }); ev(L(11), 'steps', { d: L(12) - L(11) }); ev(W(11, 14), 'stamp');
  ev(L(12), 'crowd', { d: DUR - L(12) }); ev(CLOSE, 'stamp'); ev(CLOSE, 'ding'); ev(W(12, 5), 'stamp');
  return E;
})();
for (const c of CAPS) c.id = 'cap' + c.t0;
window.TEXTS = t => { const c = CAPS.find(c => t >= c.t0 && t < c.t1); return c ? [{ id: c.id, text: c.text, x0: 90, y0: 1250, x1: 990, y1: 1410, pass: true }] : []; };
window.READY = true;
