// main.js — "The Bear Who Became a Soldier" (Wojtek, Polish II Corps, 1942–1944). Open-loop script (voice/lines.json "loop"),
// red loop ring that closes on "corporal", red key words in big captions.
import * as THREE from 'three';
import { makeStage, shoot, shadowFocus, easeOut, cutKick } from './engine/world.js';
import { person, drawPerson, Actor, walk, INK, Flat, PPM } from './engine/stick.js';
import { chunks, drawCaption } from './engine/caps.js';
import { wipe, whip, mood, loopRing } from './engine/fx.js';
import { buildSet, H, DESERT, PORT, crateMesh } from './set.js';
import { crowd, motes } from './engine/extras.js';

await document.fonts.load('900 40px "Inter Display"');
const [DURS, WORDS] = await Promise.all(['voice/dur.json', 'voice/words.json'].map(f => fetch(f).then(r => r.json())));
const GAP = .15, START = {}; { let t = .1; for (const k of Object.keys(DURS)) { START[k] = +t.toFixed(2); t += DURS[k] + GAP; } }
const VO = Object.entries(START).map(([id, t]) => ({ id, t, d: DURS[id] }));
const CAPS = chunks(VO, WORDS);
const L = k => START['l' + k], W = (k, i) => L(k) + WORDS['l' + k][i][1];
const LAST = VO.length, DUR = +(L(LAST) + DURS['l' + LAST] + .5).toFixed(2);
const STAND = W(11, 5), CLOSE = W(13, 5), BADGE = W(13, 9);
const HOT = /^(legs|bear|cub|vodka|beer|cigarettes|allowed|refused|private|bloodiest|shells|stood|dropped|corporal|soldier|family)$/i;

const S = makeStage(1080, 1920, { exposure: 1.05 }); S.ticks = [];
S.bloom.strength = .25; S.bloom.threshold = .97;
S.dof.uniforms.aperture.value = .004; S.dof.uniforms.maxblur.value = .02;   // soft background, characters pop
const SET = buildSet(S);
const ov = document.getElementById('ov').getContext('2d');
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, u) => a + (b - a) * u;
const ease = u => (u = clamp(u), u * u * (3 - 2 * u)), V = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
const P = c => new Actor(person(S), drawPerson, c);
const G = (x, z) => H(x, z);

// ——— Wojtek: a flat brown bear, on four legs or standing; props: bottle | beer | cig | crate ———
function drawBear(g, c, p) {
  g.clearRect(0, 0, 512, 512); g.save(); g.translate(256, 500 + (p.bob ?? 0)); g.scale(p.flip ? -1 : 1, 1); g.lineJoin = g.lineCap = 'round';
  const col = '#7a5434', light = '#c9a27a', step = p.step ?? 0;
  const fill = (path, f) => { g.fillStyle = f; path(); g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); };
  const leg = (x0, y0, x1, y1) => { g.strokeStyle = INK; g.lineWidth = 44; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = col; g.lineWidth = 30; g.stroke(); };
  const eyes = (pts) => { for (const [x, y] of pts) { if (p.closed) { g.lineWidth = 5; g.strokeStyle = INK; g.beginPath(); g.arc(x, y, 8, .2, 2.9); g.stroke(); } else { g.fillStyle = INK; g.beginPath(); g.ellipse(x, y, p.wide ? 9 : 6, p.wide ? 11 : 9, 0, 0, 7); g.fill(); } } };
  let mx, my;
  if (!p.stand) {
    for (const [x, ph] of [[-80, 0], [-45, 3.1], [55, 3.1], [90, 0]]) leg(x, -130, x + Math.sin(step + ph) * 18, -14);
    fill(() => { g.beginPath(); g.ellipse(0, -150, 135, 85, 0, 0, 7); }, col);
    const hx = 130, hy = -190;
    for (const ex of [-22, 26]) fill(() => { g.beginPath(); g.arc(hx + ex, hy - 50, 20, 0, 7); }, col);
    fill(() => { g.beginPath(); g.arc(hx, hy, 62, 0, 7); }, col);
    fill(() => { g.beginPath(); g.ellipse(hx + 48, hy + 12, 32, 24, 0, 0, 7); }, light);
    g.fillStyle = INK; g.beginPath(); g.ellipse(hx + 74, hy + 4, 11, 8, 0, 0, 7); g.fill();
    eyes([[hx + 18, hy - 18]]); mx = hx + 60; my = hy + 28;
  } else {
    leg(-42, -170, -48 + step * 14, -14); leg(42, -170, 48 - step * 14, -14);
    fill(() => { g.beginPath(); g.ellipse(0, -260, 100, 135, 0, 0, 7); }, col);
    fill(() => { g.beginPath(); g.ellipse(0, -235, 60, 85, 0, 0, 7); }, light);
    const hx = 0, hy = -420;
    for (const ex of [-48, 48]) fill(() => { g.beginPath(); g.arc(hx + ex, hy - 46, 20, 0, 7); }, col);
    fill(() => { g.beginPath(); g.arc(hx, hy, 64, 0, 7); }, col);
    fill(() => { g.beginPath(); g.ellipse(hx, hy + 22, 34, 26, 0, 0, 7); }, light);
    g.fillStyle = INK; g.beginPath(); g.ellipse(hx, hy + 12, 12, 9, 0, 0, 7); g.fill();
    eyes([[hx - 24, hy - 14], [hx + 24, hy - 14]]); mx = hx; my = hy + 40;
    if (p.crate) { leg(-80, -330, -70, -290); leg(80, -330, 70, -290);
      fill(() => { g.beginPath(); g.rect(-95, -330, 190, 110); }, '#9a7448'); g.fillStyle = '#2a2a22'; g.font = '900 34px sans-serif'; g.textAlign = 'center'; g.fillText('25 PDR', 0, -262); }
    else if (p.salute) { leg(-80, -330, -95, -230); leg(80, -330, 60, -440); }
    else if (p.wrestle) { leg(-80, -330, -150, -380); leg(80, -330, 150, -380); }
    else { leg(-80, -330, -95, -230); leg(80, -330, 95, -230); }
  }
  if (p.happy) { g.lineWidth = 5; g.strokeStyle = INK; g.beginPath(); g.arc(mx, my - 14, 14, .3, 2.8); g.stroke(); }
  if (p.bottle) { g.save(); g.translate(mx + 10, my - 6); g.rotate(-.9); g.fillStyle = 'rgba(220,235,240,.85)'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.roundRect(0, -14, 80, 28, 8); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.fillRect(14, -9, 46, 18); g.restore(); }
  if (p.beer) { g.fillStyle = '#e0a83a'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.roundRect(mx - 2, my - 30, 48, 62, 6); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.fillRect(mx, my - 34, 44, 14); }
  if (p.cig) { g.strokeStyle = '#f4f0e6'; g.lineWidth = 9; g.beginPath(); g.moveTo(mx, my); g.lineTo(mx + 44, my - 6); g.stroke(); g.fillStyle = '#e8502a'; g.beginPath(); g.arc(mx + 46, my - 6, 6, 0, 7); g.fill(); }
  g.restore();
}
const bearF = new Flat(S, { w: 2, h: 2, px: [512, 512], foot: 12 / PPM });
const bear = new Actor(bearF, drawBear, {});

// ——— cast: Polish soldiers in khaki battledress and berets ———
const KH = { tunic: '#8a7a52', pattern: 'pockets', belt: '#5a4a2a', hat: 'beret', hatCol: '#4a4030' };
const MEN = [
  { leg: 235, tall: 205, wide: 128, head: 96, hair: 'side', hairCol: '#3a2616', nose: 'long', eyes: 'big', brows: 'thin', headShape: 'oval', freckles: true, mouth: 'smile', persona: 'cheery', pattern: undefined, tunic: '#6f8a54', jacket: '#8a7a52', collar: '#6f8a54', buckle: '#d9b44a' },                                   // tall, thin, young
  { shape: 'pear', leg: 185, tall: 235, wide: 168, head: 92, beard: '#4a3020', hair: 'short', hairCol: '#4a3020', cheeks: true, eyes: 'dot', brows: 'bushy', headShape: 'wide', eyeGap: .8, persona: 'dopey', pattern: 'stripes', tunic: '#efe6d0', p1: 'rgba(90,110,160,.35)', suspenders: '#6a4a2a', belt: undefined },   // stout cook, big beard
  { shape: 'broad', leg: 240, tall: 220, wide: 162, head: 90, moustache: '#2a1a10', hair: 'short', hairCol: '#1b1714', scarf: '#8a1f2a', eyes: 'sleepy', brows: 'uni', headShape: 'long', scar: true, mouth: 'smirk', persona: 'grumpy', tunic: '#8f8058', strap: '#4a3a22', badge: '#e2b648' },  // sergeant
  { shape: 'box', leg: 215, tall: 200, wide: 132, head: 98, hair: 'spiky', hairCol: '#c8742a', ears: true, glasses: true, eyes: 'beady', brows: 'thin', browCol: '#c8742a', eyeGap: 1.15, mouth: 'teeth', persona: 'nervous', pattern: 'check', tunic: '#a08a5a', p1: 'rgba(80,50,20,.25)', collar: '#f4f1ea', sash: '#8a1f2a' },  // ginger with glasses
  { leg: 250, tall: 220, wide: 124, head: 88, moustache: '#9a9a9a', hair: 'bald', hairCol: '#9a9a9a', nose: 'round', eyes: 'line', brows: 'bushy', browCol: '#9a9a9a', wrinkles: true, bags: true, headShape: 'oval', persona: 'cool', vest: '#5a4a2a', pattern: undefined, tunic: '#d8cfb0', collar: '#d8cfb0', buckle: '#c0c0c0' },  // old corporal
];
const men = MEN.map(o => P({ ...KH, ...o }));
const flats = [bearF, ...men.map(m => m.f)];
const SALUTE = { arms: [{ x: -30, y: 150 }, { x: 40, y: -190, bend: -40 }] };
const CARRY = { arms: [{ x: -60, y: -40, bend: 20 }, { x: 60, y: -40, bend: -20 }] };
// background life: soldiers idling around the camp, in the Iranian camp, and dockworkers at the harbour
const KHX = { tunic: '#8a7a52', pattern: 'pockets', belt: '#5a4a2a', hat: 'beret', hatCol: '#4a4030' };
const CROWDS = [
  crowd(S, [[-6, 0, -4.5, 'sit'], [-4.8, 0, -5.2, 'chat'], [-3.6, 0, -5, 'chat'], [4.5, 0, -4.6, 'arms'], [6, 0, -3.4], [12, 0, -6], [-9, 0, -2, 'wave'], [2, 0, -6.5], [-1, 0, -7.5, 'sit'], [12, 0, -3, 'chat']], { base: KHX, pal: { skin: ['#ffffff'], strap: [undefined, '#4a3a22', undefined], collar: [undefined, '#6f8a54'], buckle: [undefined, '#d9b44a'] }, seed: 11 }),
  crowd(S, [[DESERT[0] - 4, H(DESERT[0] - 4, -4), -4, 'sit'], [DESERT[0] + 4, H(DESERT[0] + 4, -5), -5, 'chat'], [DESERT[0] + 5.2, H(DESERT[0] + 5.2, -5.4), -5.4, 'chat'], [DESERT[0] - 6, H(DESERT[0] - 6, -6), -6], [DESERT[0] + 1.5, H(DESERT[0] + 1.5, -7), -7, 'wave']], { base: KHX, pal: { skin: ['#ffffff'], strap: [undefined, '#4a3a22', undefined], collar: [undefined, '#6f8a54'], buckle: [undefined, '#d9b44a'] }, seed: 12 }),
  crowd(S, [[PORT[0] - 4, 1.2, -6], [PORT[0] + 7, 1.2, -5, 'arms'], [PORT[0] + 8.2, 1.2, -5.5, 'chat'], [PORT[0] - 6, 1.2, -2, 'wave'], [PORT[0] + 10, 1.2, -1]], { pal: { suspenders: [undefined, '#6a4a2a', '#3a3a5a'], collar: [undefined, '#fbfbf5'], jacket: [undefined, undefined, '#3a4a6a'], hat: [undefined, 'bowler'], tunic: ['#3a4a6a', '#5a4a3a', '#6a6a6a', '#2a3a4a'] }, seed: 13 }),
];
const crates = [0, 1, 2].map(() => { const c = crateMesh(SET.woodM); c.scale.setScalar(.7); S.scene.add(c); return c; });

// ——— shots: [t0, camFrom, camTo, lookFrom, lookTo, fov, followFn] ———
const DX = DESERT[0], PX = PORT[0];
const SHOTS = [
  [0, [-4, 1.0, 6], [3, 1.0, 6], [-3, 1.1, 0], [3, 1.0, 0], 50],                                   // 0 the line of soldiers… and four legs
  [L(2), [2.5, 1.0, 3.4], [2.6, 1.0, 2.9], [2.7, .75, .2], [2.7, .8, .2], 42],                    // 1 he was a bear
  [L(3), [DX + 4, 1.4, 6], [DX + 3, 1.3, 5], [DX, .8, 0], [DX, .8, 0], 46],                     // 2 Iran 1942, the cub
  [L(4), [DX + 1.0, .8, 3.0], [DX + .9, .75, 2.6], [DX + .3, .45, .2], [DX + .3, .45, .2], 40], // 3 milk from a vodka bottle
  [W(4, 8), [-1.5, 1.2, 6.5], [-1.8, 1.4, 7.5], [-.5, 1.0, 0], [-.5, 1.2, 0], 46],              // 4 he grew and grew
  [L(5), [1.2, 1.3, 4.5], [.9, 1.3, 4.0], [-.2, 1.2, .2], [-.2, 1.2, .2], 46],                  // 5 wrestling, beer, cigarettes
  [L(6), [PX + 13, 3.2, 15], [PX + 12, 3, 13], [PX + 1, 6, -16], [PX + 2, 3, -8], 52],          // 6 the ship
  [W(6, 9), [PX + 5.4, 2.6, -1.2], [PX + 5.2, 2.6, -1.6], [PX + 4.2, 2.6, -4.2], [PX + 4.2, 2.6, -4.2], 40],   // 7 NO ANIMALS board
  [L(7), [PX - 1, 2.4, 3.6], [PX - .8, 2.4, 3.2], [PX + 1, 2.2, 0], [PX + 1, 2.2, 0], 44],     // 8 the men refuse
  [L(8), [-30, 1.35, 32.4], [-30, 1.35, 32.0], [-30, 1.3, 30], [-30, 1.3, 30], 46],             // 9 ENLISTED paper
  [W(8, 4), [-2.4, 1.1, 4.4], [-2.2, 1.1, 3.9], [-1.6, 1.1, .2], [-1.6, 1.1, .2], 42],              // 10 Private Wojtek salutes
  [L(9), [4, 3, 8], [3, 6, 10], [0, 30, -150], [0, 40, -170], 50],                              // 11 Monte Cassino
  [L(10), 0, 0, 0, 0, 48, t => { const x = lerp(-2, 3, (t - L(10)) / 3.4); return [[x + 1.5, 1.3, 4.6], [x, 1.0, -.5]]; }],  // 12 hauling shells under fire
  [L(11), [-3.2, 1.0, 3.8], [-3.1, 1.0, 3.4], [-4.6, .8, -.2], [-4.6, .8, -.2], 40],             // 13 Wojtek watches
  [STAND, [-4.0, .4, 2.2], [-4.1, .35, 2.0], [-4.6, 1.5, -.2], [-4.6, 2.0, -.2], 50],           // 14 …stood up on two legs (low angle)
  [L(12), 0, 0, 0, 0, 46, t => { const x = bear.f.m.position.x; return [[x + 2.2, 1.4, 3.6], [x, 1.2, -.4]]; }],  // 15 carrying crates
  [W(12, 9), [1.8, 1.5, 3.2], [1.6, 1.5, 2.8], [1.2, 1.4, -.6], [1.2, 1.4, -.6], 40],          // 16 never dropped one: the men stare
  [L(13), [0, 1.3, 5], [0, 1.4, 4.2], [0, 1.2, 0], [0, 1.3, 0], 46],                           // 17 corporal
  [L(14), [0, 1.4, 6], [0, 2.6, 9], [0, 1.2, 0], [0, 1.5, 0], 55],                             // 18 the question, crane up
];
const TRANS = [null, 'whip', 'dark', 'whip', 'trunk', 'whip', 'pillar', 'whip', 'whip', 'whip', 'trunk', 'dark', 'whip', 'whip', 'whip', 'whip', 'whip', 'trunk', 'whip'];
const MOOD = ['sunny', 'sunny', 'sunny', 'sunny', 'sunny', 'sunny', 'sunny', 'sunny', 'dusk', 'interior', 'sunny', 'storm', 'storm', 'dusk', 'dusk', 'dusk', 'dusk', 'sunny', 'sunny'];
const shotAt = t => { let k = 0; while (k + 1 < SHOTS.length && t >= SHOTS[k + 1][0]) k++; return k; };

function stage(t, k) {
  SET.paper.visible = k === 9;
  crates.forEach(c => c.visible = false);
  const bat = k >= 12 && k <= 16;
  // —— men ——
  men.forEach((m, i) => {
    if (k <= 1) { m.at(-3 + i * 1.2, G(0, 0), 0).set({ ...(i === 2 && k === 1 ? {} : {}), face: { brows: 'flat', mouth: 'flat' }, look: .1 }); return; }
    if (k <= 3) { if (i > 1) return m.hide(); m.at(DX - .9 + i * 1.8, G(DX, 0), -.2).set({ face: { brows: 'up', mouth: 'smile' }, look: i ? -.6 : .6 }); return; }
    if (k === 4) { if (i > 2) return m.hide(); m.at(-2.6 + i * .5, 0, -1 - i * .3).set({ face: { eyes: 'wide', brows: 'up', mouth: 'o' }, look: .7 }); return; }
    if (k === 5) { if (i) return m.hide(); m.at(-.9, 0, .25).set({ arms: [{ x: 140, y: -60 }, { x: 140, y: -100 }], face: { brows: 'angry', mouth: 'grin' }, look: .8, lean: .15 }); return; }
    if (k <= 8) { if (i > 3) return m.hide(); m.at(PX - .6 + i * .9, 1.2, -1 - (i % 2) * .4).set(k === 8 ? { arms: [{ x: -40, y: 150 }, { x: -120, y: -10 }], face: { brows: i % 2 ? 'angry' : 'worried', mouth: i % 2 ? 'frown' : 'flat' }, look: .4 } : { face: { brows: 'up', mouth: 'flat' }, look: .4 }); return; }
    if (k === 10) { if (i > 2) return m.hide(); m.at(-.6 + i * 1.1, 0, -.4).set({ ...SALUTE, face: { brows: 'up', mouth: 'smile' } }); return; }
    if (k === 12) { const x = lerp(-3, 4, ((t - L(10)) / 3.6 + i * .25) % 1); if (i < 3) { crates[i].visible = true; crates[i].position.set(x + .1, .85, -.3 - i * .5); m.at(x, 0, -.5 - i * .5).set(walk(t * 9 + i, 1, { ...CARRY, face: { brows: 'worried', mouth: 'flat', sweat: true }, lean: .1 })); } else m.hide(); return; }
    if (k === 13 || k === 14) { if (i > 1) return m.hide(); m.at(-2.6 + i * 1.1, 0, -.9).set({ ...CARRY, face: { brows: 'worried', mouth: 'flat', sweat: true }, look: .3 }); crates[i].visible = true; crates[i].position.set(-2.5 + i * 1.1, .85, -.65); return; }
    if (k === 15 || k === 16) { if (i > 2) return m.hide(); m.at(.6 + i * .9, 0, -.9 - (i % 2) * .4).set({ face: { eyes: 'wide', brows: 'up', mouth: 'o' }, look: -.7 }); return; }
    if (k === 17) { if (i > 3) return m.hide(); m.at([-2.4, -1.3, 1.3, 2.4][i], 0, -.4).set({ ...SALUTE, face: { brows: 'up', mouth: 'smile' } }); return; }
    if (k === 18) { if (i > 3) return m.hide(); m.at([-2.4, -1.2, 1.2, 2.4][i], 0, -.6).set({ face: { brows: 'up', mouth: 'smile' }, look: 0 }); return; }
    m.hide();
  });
  // —— Wojtek ——
  if (k === 0) { const u = ease((t - W(1, 12) + .3) / 1.0); if (t < W(1, 12) - .3) bear.hide(); else bear.at(lerp(6, 3.2, u), 0, .2).set({ step: t * 9, flip: true, look: 0 }); }
  else if (k === 1) bear.at(3.2, 0, .2).set({ flip: true, happy: t > W(2, 7) });
  else if (k === 2) bear.at(DX + .1, G(DX, 0), .3, .42).set({ happy: true, flip: true });
  else if (k === 3) bear.at(DX + .3, G(DX, 0), .2, .45).set({ bottle: true, happy: true, flip: true, closed: true });
  else if (k === 4) { const s = lerp(.45, 1.0, ease((t - W(4, 8)) / (L(5) - W(4, 8) - .2))); bear.at(-.5, 0, 0, s).set({ happy: true, flip: true }); }
  else if (k === 5) { const ph = t < W(5, 4) ? 'wrestle' : t < W(5, 7) ? 'beer' : 'cig'; bear.at(.1, 0, .2).set({ stand: true, wrestle: ph === 'wrestle', beer: ph === 'beer', cig: ph === 'cig', happy: true, flip: true }); }
  else if (k <= 8) bear.at(PX + 2.6, 1.2, -.6).set({ flip: true, wide: k === 7 });
  else if (k === 10) bear.at(-1.6, 0, .2).set({ stand: true, salute: true, happy: true });
  else if (k === 13) bear.at(-4.6, 0, -.2).set({ flip: true, look: 0 });
  else if (k === 14) { const u = ease((t - STAND) / .6); bear.at(-4.6, 0, -.2).set(u < .5 ? { flip: true } : { stand: true, wide: true }); }
  else if (k === 15) { const x = lerp(-4.5, 2.5, (t - L(12)) / (W(12, 9) - L(12))); bear.at(x, 0, -.3).set({ stand: true, crate: true, step: Math.sin(t * 9), happy: true }); }
  else if (k === 16) bear.at(-1.2, 0, -.3).set({ stand: true, crate: true, happy: true });
  else if (k === 17 || k === 18) bear.at(0, 0, 0).set({ stand: true, salute: k === 17, happy: true });
  else bear.hide();
  return bat;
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
function tag(text, y, t, t0, t1, size = 64, col = '#ffd36a') {
  if (t < t0 || t >= t1) return; ov.save(); ov.globalAlpha = clamp((t - t0) / .25) * clamp((t1 - t) / .25);
  ov.font = `900 ${size}px "Inter Display"`; ov.textAlign = 'center'; ov.lineJoin = 'round'; ov.lineWidth = size / 4.5; ov.strokeStyle = '#000';
  ov.strokeText(text, 540, y); ov.fillStyle = col; ov.fillText(text, 540, y); ov.restore();
}
function badge(t, t0) {   // the 22nd Company badge: a bear carrying a shell, in a ring
  if (t < t0) return; const s = Math.min(1, (t - t0) / .2) * (1 + .15 * Math.exp(-(t - t0) / .12));
  ov.save(); ov.translate(540, 520); ov.scale(s, s); ov.lineWidth = 12; ov.strokeStyle = '#000';
  ov.fillStyle = '#f2e6c4'; ov.beginPath(); ov.arc(0, 0, 170, 0, 7); ov.fill(); ov.stroke(); ov.lineWidth = 6; ov.strokeStyle = '#8a1f2a'; ov.beginPath(); ov.arc(0, 0, 150, 0, 7); ov.stroke();
  ov.fillStyle = '#3a2416';
  ov.beginPath(); ov.ellipse(-10, 30, 50, 75, 0, 0, 7); ov.fill(); ov.beginPath(); ov.arc(-10, -60, 36, 0, 7); ov.fill();
  for (const e of [-34, 14]) { ov.beginPath(); ov.arc(e, -88, 12, 0, 7); ov.fill(); }
  ov.fillRect(-50, 95, 26, 40); ov.fillRect(6, 95, 26, 40);
  ov.save(); ov.translate(50, -10); ov.rotate(-.5); ov.fillStyle = '#c9a24a'; ov.beginPath(); ov.roundRect(-14, -60, 28, 100, 10); ov.fill(); ov.beginPath(); ov.arc(0, -60, 14, Math.PI, 0); ov.fill(); ov.restore();
  ov.lineWidth = 22; ov.strokeStyle = '#3a2416'; ov.beginPath(); ov.moveTo(20, -10); ov.lineTo(55, -20); ov.stroke();
  ov.restore();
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
  const bat = stage(t, k);
  const hand = [Math.sin(t * 1.3) * .03, Math.sin(t * 1.7 + 1) * .02, 0];
  let [pos, look] = fn ? fn(t) : [V(c0, c1, u), V(l0, l1, u)]; pos = pos.map((v, i) => v + hand[i]);
  if (bat) pos = pos.map((v, i) => v + Math.sin(t * 37 + i * 2) * .015 * (1 + 3 * Math.exp(-((t * 1.3) % 1) * 6)));   // shell shocks
  shoot(S, pos, look, { fov: fov * (k && TRANS[k] === 'whip' ? cutKick(t - t0, .04) : 1) });
  if (k !== lastShot) { shadowFocus(S, look[0], 0, look[2], 24); lastShot = k; }
  for (const f of flats) f.face(S.camera);
  for (const c of CROWDS) c.update(t, S.camera);
  S.ticks.forEach(f => f(t, S.camera));
  S.composer.render();
  ov.clearRect(0, 0, 1080, 1920);
  SHOTS.forEach(([tc], j) => { if (TRANS[j] === 'whip' && Math.abs(t - tc) <= .3) whip(ov, S.renderer.domElement, t, tc, { dir: j % 2 ? 1 : -1 }); });
  mood(ov, MOOD[k]);
  if (bat && (t * 1.3) % 1 < .08) { ov.fillStyle = 'rgba(255,220,160,.25)'; ov.fillRect(0, 0, 1080, 1920); }   // distant shell flash
  if (MOOD[k] === 'sunny') motes(ov, t);
  SHOTS.forEach(([tc], j) => { const tr = TRANS[j]; if (tr && tr !== 'whip') wipe(ov, t, tc, tr, { dir: j % 2 ? 1 : -1 }); });
  hook('THE STRANGEST SOLDIER', 'OF WORLD WAR II', t, W(1, 8));
  tag('NO GUN ✗', 300, t, W(1, 8), L(2), 80, '#ffffff'); tag('NO BOOTS ✗', 400, t, W(1, 10), L(2), 80, '#ffffff'); bigText('4 LEGS?!', 540, W(1, 14), t, { size: 150, col: '#ff6a4a', dur: 1.0 });
  bigText('A BEAR?!', 420, W(2, 8), t, { size: 170, col: '#ffe14a', dur: 1.2 });
  tag('IRAN · 1942', 260, t, L(3) + .1, L(4), 90, '#ffffff'); tag('POLISH II CORPS', 350, t, L(3) + .5, L(4), 60, '#ffd36a');
  bigText('GREW…', 420, W(4, 10), t, { size: 130, dur: .9 }); bigText('…AND GREW!', 420, W(4, 12), t, { size: 150, col: '#ff8a4a', dur: 1.1 });
  bigText('🍺', 440, W(5, 4), t, { size: 1, dur: .01 });
  tag('BEER', 330, t, W(5, 4), W(5, 7), 110, '#ffd36a'); tag('CIGARETTES', 330, t, W(5, 8), L(6), 96, '#ffffff');
  tag('ORDERS: ITALY', 260, t, L(6) + .2, W(6, 9), 84, '#ffffff');
  tag('LEAVE HIM?', 280, t, L(7), W(7, 4), 96, '#ffffff'); stamp('NEVER', 440, W(7, 6), t, { size: 140, dur: 1.2 });
  stamp('PRIVATE WOJTEK', 420, W(8, 4), t, { size: 100, col: '#2a6a3a', dur: 1.8 }); tag('SERIAL No. & RANK', 560, t, W(8, 8), L(9), 60, '#ffffff');
  tag('MONTE CASSINO', 260, t, L(9) + .2, L(10), 90, '#ffffff'); tag('ITALY · 1944', 350, t, L(9) + .5, L(10), 66, '#ffd36a');
  tag('45 KG CRATES', 280, t, W(10, 5), L(11), 84, '#ffffff');
  bigText('…!', 420, STAND, t, { size: 200, col: '#ffffff', dur: .9 });
  tag('CRATE AFTER CRATE', 280, t, W(12, 3), W(12, 9), 80, '#ffffff'); stamp('NEVER DROPPED ONE', 420, W(12, 10), t, { size: 84, col: '#2a9a3a', dur: 1.6 });
  stamp('CORPORAL', 300, CLOSE, t, { size: 140, col: '#2a9a3a', dur: BADGE - CLOSE + .1 }); badge(t < L(14) ? t : -1, BADGE);
  tag('A REAL SOLDIER?', 300, t, W(14, 4), DUR, 92, '#ffd36a'); tag('OR A BEAR WHO LOVED HIS FAMILY?', 400, t, W(14, 8), DUR, 56, '#ffffff'); tag('COMMENT ↓', 500, t, W(14, 13), DUR, 64, '#7adf6a');
  // loop ring removed at the owner's request
  drawCaption(ov, CAPS, t, { hot: HOT, size: 124 });
};
window.EV = (() => {
  const E = [], ev = (t, type, o = {}) => E.push({ t: +t.toFixed(3), type, ...o });
  for (const v of VO) ev(v.t, 'vo', { id: v.id, d: v.d });
  ev(0, 'camp', { d: L(3) }); ev(W(1, 8), 'pop'); ev(W(1, 10), 'pop'); ev(W(1, 14), 'steps', { d: 1 }); ev(W(2, 8), 'growl');
  ev(L(3), 'wind', { d: L(5) - L(3) }); ev(W(4, 12), 'boing');
  ev(L(5), 'camp', { d: L(6) - L(5) }); ev(W(5, 1), 'growl');
  ev(L(6), 'sea', { d: L(9) - L(6) }); ev(L(6) + .2, 'horn'); ev(W(7, 6), 'stamp'); ev(W(8, 4), 'stamp'); ev(L(8), 'paper');
  ev(L(9), 'battle', { d: L(13) - L(9) }); ev(STAND - .1, 'growl'); ev(L(12), 'steps', { d: 4 }); ev(W(12, 10), 'stamp');
  ev(CLOSE, 'stamp'); ev(CLOSE, 'ding'); ev(BADGE, 'pop'); ev(L(13), 'camp', { d: DUR - L(13) });
  return E;
})();
for (const c of CAPS) c.id = 'cap' + c.t0;
window.TEXTS = t => { const c = CAPS.find(c => t >= c.t0 && t < c.t1); return c ? [{ id: c.id, text: c.text, x0: 90, y0: 1250, x1: 990, y1: 1410, pass: true }] : []; };
window.READY = true;
