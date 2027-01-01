// main.js — "The Soldier Who Fought for 29 Years" (Hiroo Onoda, Lubang 1944–1974). Built on the OPEN LOOP: every line answers the
// last question and opens a new one (see voice/lines.json "loop"); the red ring (loopRing) stays open, pulsing on each new
// question, and closes green only on the payoff ("…finally over"). Key words in the captions are red.
import * as THREE from 'three';
import { makeStage, shoot, shadowFocus, easeOut, cutKick } from './engine/world.js';
import { person, drawPerson, Actor, walk } from './engine/stick.js';
import { chunks, drawCaption } from './engine/caps.js';
import { wipe, whip, mood, loopRing } from './engine/fx.js';
import { buildSet, CAMP } from './set.js';

await document.fonts.load('900 40px "Inter Display"');
const [DURS, WORDS] = await Promise.all(['voice/dur.json', 'voice/words.json'].map(f => fetch(f).then(r => r.json())));
const GAP = .15, START = {}; { let t = .1; for (const k of Object.keys(DURS)) { START[k] = +t.toFixed(2); t += DURS[k] + GAP; } }
const VO = Object.entries(START).map(([id, t]) => ({ id, t, d: DURS[id] }));
const CAPS = chunks(VO, WORDS);
const L = k => START['l' + k];
const W = (k, i) => L(k) + WORDS['l' + k][i][1];    // time of word i of line k
const DUR = +(L(15) + DURS.l15 + .5).toFixed(2);
const TRICK = W(6, 8), FOUND = W(10, 1), NO = W(10, 5), READ = L(13), DOC = W(13, 9), OVER = L(14), CLOSE = W(14, 9);
const HOT = /^(29|refused|surrender|trick|orders|1974|panda|snowman|commander|bookseller|stop|over|loyalty|trapped)$/i;

const S = makeStage(1080, 1920, { exposure: 1.05 }); S.ticks = [];
S.bloom.strength = .25; S.bloom.threshold = .97;
const SET = buildSet(S);
const ov = document.getElementById('ov').getContext('2d');
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, u) => a + (b - a) * u;
const ease = u => (u = clamp(u), u * u * (3 - 2 * u));
const V = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
const P = c => new Actor(person(S), drawPerson, c);

// ——— cast ———
const UNI = { tunic: '#6a6a3a', pattern: 'pockets', belt: '#3a2a1a', hat: 'kepi', hatCol: '#5a5a32' };
const onoda = P({ ...UNI, head: 84 });
const tani44 = P({ ...UNI, tunic: '#5a5a30', moustache: '#2a2018', head: 88, wide: 150 });
const tani74 = P({ tunic: '#4a4f58', pattern: 'suit', tie: '#6a2a2a', hat: 'bowler', hatCol: '#3a3a40', moustache: '#b8b8b8', head: 88, wide: 150 });
const suzuki = P({ tunic: '#c8402a', hair: '#1b1714', head: 80 });
const flats = [onoda, tani44, tani74, suzuki].map(a => a.f);

const O = [.6, 0, .2], C = (dx, dz) => [CAMP[0] + dx, 0, CAMP[1] + dz];
const HOLD = { arms: [{ x: 40, y: 70, bend: -20 }, { x: 70, y: 40, bend: -20 }], props: [null, 'rifle'] };
const SALUTE = { arms: [{ x: -30, y: 150 }, { x: 40, y: -190, bend: -40 }] };
const POINT = { arms: [{ x: -40, y: 150 }, { x: 140, y: -40 }] };
const READING = { arms: [{ x: 70, y: 60, bend: -20 }, { x: -20, y: 40 }], props: ['scroll', null] };
const STERN = { eyes: 'half', brows: 'angry', mouth: 'flat' };

// ——— shots: [t0, camFrom, camTo, lookFrom, lookTo, fov, followFn] ———
const SHOTS = [
  [0, [1.4, .5, 4.5], [1.0, .7, 3.2], [.6, 1.2, .2], [.6, 1.25, .2], 50],                    // 0 the soldier, low hero
  [2.6, [.95, 1.5, 2.7], [.9, 1.5, 2.4], [.6, 1.5, .2], [.6, 1.5, .2], 34],                  // 1 his eyes
  [L(2), [-.6, 1.3, 3.6], [-.4, 1.3, 3.2], [.6, 1.2, .2], [.6, 1.2, .2], 44],                // 2 Hiroo Onoda (salutes)
  [L(3), [6.5, 1.9, 26.5], [5.6, 1.8, 27.6], [3, .9, 37], [3, .9, 33.5], 50],                             // 3 the boat lands, 1944
  [L(3) + 3.2, [1.8, 1.4, 31], [1.7, 1.4, 30.4], [1.7, 1.3, 27], [1.7, 1.3, 27], 44],        // 4 one order
  [L(4), [1.35, 1.5, 28.7], [1.3, 1.5, 28.4], [1.0, 1.5, 27.2], [1.0, 1.5, 27.2], 34],        // 5 NEVER SURRENDER
  [L(5), [3.5, .6, 6], [3, .8, 5], [0, 3.2, -1], [0, 2.4, -1], 60],                          // 6 leaflets fall
  [W(5, 6), [1.6, 1.75, 1.95], [1.6, 1.55, 1.85], [1.6, .05, 1.4], [1.6, .05, 1.4], 40],          // 7 THE WAR IS OVER
  [L(6), [-.4, 1.4, 2.6], [-.2, 1.4, 2.3], [.6, 1.35, .2], [.6, 1.35, .2], 42],              // 8 he reads
  [W(6, 3), [.85, 1.55, 2.2], [.8, 1.55, 1.95], [.6, 1.55, .2], [.6, 1.55, .2], 30],           // 9 a trick
  [L(7), 0, 0, 0, 0, 46, t => { const p = onoda.f.m.position; return [[p.x - 1.4, 1.3, p.z + 3], [p.x, 1.2, p.z]]; }],   // 10 the fifties
  [W(7, 6), [-.6, 1.1, 1.4], [-1.3, 1.05, .2], [-1.5, .9, -1.7], [-1.5, 1.2, -1.7], 44],     // 11 the sixties, night: slow push to his face (orders vs home)
  [L(8), 0, 0, 0, 0, 44, t => { const p = suzuki.f.m.position; return [[p.x + 2.5, 1.2, p.z + 3.2], [p.x, 1.2, p.z]]; }],   // 12 1974, a traveler
  [L(9), [12.6, 1.3, 11], [12.4, 1.3, 10.5], [11.2, 1.3, 7.8], [11.2, 1.3, 7.8], 46],        // 13 Norio Suzuki
  [W(9, 6), [11.9, 1.5, 10.6], [11.8, 1.5, 10.2], [11.2, 1.45, 7.8], [11.2, 1.45, 7.8], 38],   // 14 three things
  [L(10), [10.2, 1.4, 12], [10.4, 1.4, 11.4], [12.2, 1.2, 7.6], [12.2, 1.2, 7.6], 48],       // 15 found him
  [NO - .3, [12.4, 1.5, 9.0], [12.45, 1.5, 8.8], [13, 1.5, 7.3], [13, 1.5, 7.3], 32],        // 16 still refused
  [L(11), [0, 1.3, 30], [.3, 1.3, 29.6], [1.7, 1.3, 27.1], [1.7, 1.3, 27.1], 42],             // 17 memory: his commander
  [L(12), [-1.6, 1.4, 5.2], [-1.2, 1.4, 4.6], [1.2, 1.2, .6], [1.2, 1.2, .6], 50],            // 18 the bookseller arrives
  [READ, [-.3, 1.5, 3.6], [-.2, 1.5, 3.3], [0, 1.3, .5], [0, 1.3, .5], 46],               // 19 he reads the order
  [DOC, [-.4, 1.4, 4.1], [-.4, 1.4, 3.8], [-.4, 1.35, 1.2], [-.4, 1.35, 1.2], 46],          // 20 ORDER (insert)
  [OVER, [1.2, 1.45, 2.6], [1.1, 1.45, 2.3], [.6, 1.4, .2], [.6, 1.4, .2], 38],               // 21 war over: salute
  [L(15), [3, 1.5, 6], [4, 9, 10], [0, 1.4, 0], [0, 2, -10], 55],                             // 22 crane up: the question
];
const TRANS = [null, 'whip', 'whip', 'dark', 'whip', 'whip', 'trunk', 'whip', 'whip', 'whip', 'dark', 'dark', 'trunk', 'trunk', 'whip', 'trunk', 'whip', 'dark', 'trunk', 'whip', 'whip', 'whip', 'trunk'];
const MOOD = ['storm', 'storm', 'day', 'golden', 'golden', 'golden', 'day', 'day', 'day', 'storm', 'dusk', 'night', 'day', 'golden', 'golden', 'day', 'storm', 'memory', 'golden', 'golden', 'interior', 'golden', 'golden'];
const shotAt = t => { let k = 0; while (k + 1 < SHOTS.length && t >= SHOTS[k + 1][0]) k++; return k; };

function stage(t, k) {
  // boat: comes in during shot 3
  SET.boat.position.z = lerp(40, 33.2, ease((t - L(3)) / 3));
  SET.order.visible = k === 20; SET.order.position.set(-.4, 1.35, 1.2);
  SET.leaflet.visible = t > L(5) && t < L(7);
  for (const s of SET.slips) { const d = s.userData, u = t - L(5) - .3; s.visible = u > 0 && t < L(7);
    if (s.visible) { s.position.set(d.x + Math.sin(u * 2 + d.ph) * .6, Math.max(.05, d.y0 - u * d.sp * 2.2), d.z); s.rotation.set(Math.sin(u * 3 + d.ph) * 1.2, u * 2 + d.ph, Math.cos(u * 2.5 + d.ph) * .8); } }
  // —— Onoda ——
  const shake = Math.sin(t * 14) * .6;
  if (k <= 2) onoda.at(...O).set(k === 2 && t > L(2) + .4 ? { ...SALUTE, face: { brows: 'flat', mouth: 'flat' } } : { ...HOLD, face: STERN, look: k === 1 ? Math.sin(t * 2) * .7 : .3 });
  else if (k === 3) onoda.at(SET.boat.position.x - .3, .55, SET.boat.position.z - 1.2).set({ ...HOLD, face: { brows: 'flat', mouth: 'flat' }, look: -.3 });
  else if (k <= 5 || k === 17) onoda.at(2.4, 0, 27).set({ ...SALUTE, face: { eyes: k === 5 ? 'wide' : undefined, brows: 'up', mouth: 'flat' }, look: -.6 });
  else if (k <= 7) onoda.at(...O).set({ ...HOLD, face: { eyes: 'wide', brows: 'up', mouth: 'o' }, look: .2 });
  else if (k <= 9) onoda.at(...O).set({ ...READING, face: t >= TRICK - .6 ? { eyes: 'half', brows: 'angry', mouth: 'grin' } : { brows: 'up', mouth: 'flat' }, look: .4 });
  else if (k === 10) { const u = (t - L(7)) / (W(7, 6) - L(7)); onoda.at(lerp(1.5, 6, u), 0, lerp(.9, 3.6, u)).set(walk(t * 9, 1, { ...HOLD, face: STERN })); }
  else if (k === 11) onoda.at(-1.5, .25, -1.7).set({ sit: true, ...HOLD, face: t > W(7, 8) ? { eyes: 'half', brows: 'worried', mouth: 'frown' } : { eyes: 'half', brows: 'flat', mouth: 'flat' }, look: .3 });
  else if (k === 15) { const u = ease((t - L(10)) / 1.4); onoda.at(lerp(14.6, 12.9, u), 0, lerp(5.4, 7.2, u)).set(u < 1 ? walk(t * 10, 1, { ...HOLD, flip: true, face: STERN }) : { ...HOLD, face: STERN, look: -.6 }); }
  else if (k === 16) onoda.at(12.9, 0, 7.2).set({ ...HOLD, face: { eyes: 'half', brows: 'angry', mouth: 'frown' }, look: t > NO ? shake : -.6 });
  else if (k >= 18 && k <= 21) {
    const p = k === 21 ? { ...SALUTE, face: { eyes: t > CLOSE - .3 ? 'closed' : 'wide', brows: 'worried', mouth: t > CLOSE - .3 ? 'smile' : 'flat', sweat: false } }
      : { arms: [{ x: -30, y: 150 }, { x: 30, y: 150 }], face: { eyes: 'wide', brows: 'up', mouth: 'o' }, look: -.6 };
    onoda.at(...O).set(p);
  } else if (k === 22) onoda.at(...O).set({ ...SALUTE, face: { eyes: 'closed', brows: 'flat', mouth: 'smile' } });
  else onoda.hide();
  // —— Taniguchi, 1944 (beach, and the memory) ——
  if (k === 4 || k === 5 || k === 17) tani44.at(1.0, 0, 27.2).set(k === 4 ? { face: STERN, look: .6 } : { ...POINT, face: { brows: 'angry', mouth: 'shout' }, look: .6 });
  else tani44.hide();
  // —— Taniguchi, 1974 (the bookseller) ——
  if (k === 18) { const u = ease((t - L(12)) / 2.2); tani74.at(lerp(4.5, -.6, u), 0, lerp(3.4, .8, u)).set(u < 1 ? walk(t * 9, 1, { face: { brows: 'flat', mouth: 'flat' } }) : { face: { brows: 'flat', mouth: 'flat' }, look: .6 }); }
  else if (k === 19 || k === 21) tani74.at(-.6, 0, .8).set({ ...READING, face: { eyes: 'half', brows: 'flat', mouth: k === 21 ? 'smile' : 'flat' }, look: .6 });
  else tani74.hide();
  // —— Suzuki ——
  if (k === 12) { const u = (t - L(8)) / (L(9) - L(8)); suzuki.at(lerp(-7, -1, u), 0, 25).set(walk(t * 9, 1, { face: { brows: 'up', mouth: 'smile' } })); }
  else if (k === 13 || k === 14) suzuki.at(...C(.2, .8)).set({ arms: [{ x: -40, y: 150 }, { x: 60 + Math.sin(t * 7) * 20, y: -40 }], face: { brows: 'up', mouth: 'grin' }, look: .3 });
  else if (k === 15 || k === 16) suzuki.at(...C(.2, .8)).set({ arms: [{ x: -90, y: -150, bend: 20 }, { x: 90, y: -150, bend: -20 }], face: { eyes: 'wide', brows: 'up', mouth: 'o' }, look: .6 });
  else if (k === 18) { const u = ease((t - L(12) - .3) / 2.2); suzuki.at(lerp(5.6, -1.8, u), 0, lerp(4.4, 1.9, u)).set(u < 1 ? walk(t * 9, 1, { face: { brows: 'up', mouth: 'smile' } }) : { face: { brows: 'up', mouth: 'smile' }, look: .6 }); }
  else if (k === 21) suzuki.at(-1.9, 0, 1.9).set({ face: { brows: 'up', mouth: 'grin' }, look: .6 });
  else suzuki.hide();
  return k >= 13 && k <= 16;
}

// ——— overlay text ———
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
// the three things Suzuki was looking for: cards pop in on each word
function card(i, t0, t, t1, label) {
  if (t < t0 || t >= t1) return; const s = Math.min(1, .6 + (t - t0) / .15 * .4) * (1 + .12 * Math.exp(-(t - t0) / .1));
  const x = 200 + i * 340, y = 420; ov.save(); ov.translate(x, y); ov.rotate((i - 1) * .06); ov.scale(s, s);
  ov.fillStyle = '#f6efe0'; ov.strokeStyle = '#000'; ov.lineWidth = 10; ov.beginPath(); ov.roundRect(-150, -170, 300, 340, 24); ov.fill(); ov.stroke();
  ov.lineWidth = 7;
  if (i === 0) {   // Onoda: kepi + stern face
    ov.fillStyle = '#fff'; ov.beginPath(); ov.arc(0, -10, 70, 0, 7); ov.fill(); ov.stroke();
    ov.fillStyle = '#5a5a32'; ov.beginPath(); ov.moveTo(-64, -40); ov.lineTo(-52, -100); ov.quadraticCurveTo(10, -115, 60, -90); ov.lineTo(64, -40); ov.closePath(); ov.fill(); ov.stroke();
    ov.fillStyle = '#000'; ov.fillRect(-30, -12, 14, 6); ov.fillRect(16, -12, 14, 6); ov.fillRect(-14, 30, 28, 5);
  } else if (i === 1) {   // panda
    ov.fillStyle = '#111'; for (const s2 of [-1, 1]) { ov.beginPath(); ov.arc(s2 * 55, -70, 26, 0, 7); ov.fill(); }
    ov.fillStyle = '#fff'; ov.beginPath(); ov.arc(0, -10, 74, 0, 7); ov.fill(); ov.stroke();
    ov.fillStyle = '#111'; for (const s2 of [-1, 1]) { ov.beginPath(); ov.ellipse(s2 * 28, -16, 18, 24, s2 * -.5, 0, 7); ov.fill(); }
    ov.fillStyle = '#fff'; for (const s2 of [-1, 1]) { ov.beginPath(); ov.arc(s2 * 26, -18, 6, 0, 7); ov.fill(); }
    ov.fillStyle = '#111'; ov.beginPath(); ov.ellipse(0, 18, 12, 8, 0, 0, 7); ov.fill();
  } else {   // abominable snowman
    ov.fillStyle = '#eef4ff'; ov.beginPath(); for (let k = 0; k <= 24; k++) { const a = k / 24 * 6.283, r = k % 2 ? 70 : 86; ov.lineTo(Math.cos(a) * r, -10 + Math.sin(a) * r); } ov.closePath(); ov.fill(); ov.stroke();
    ov.fillStyle = '#7a8aa8'; ov.beginPath(); ov.ellipse(0, 0, 44, 40, 0, 0, 7); ov.fill(); ov.stroke();
    ov.fillStyle = '#fff'; for (const s2 of [-1, 1]) { ov.beginPath(); ov.arc(s2 * 16, -10, 10, 0, 7); ov.fill(); } ov.fillStyle = '#000'; for (const s2 of [-1, 1]) { ov.beginPath(); ov.arc(s2 * 16, -8, 5, 0, 7); ov.fill(); }
    ov.fillStyle = '#3a1410'; ov.beginPath(); ov.ellipse(0, 20, 16, 9, 0, 0, 7); ov.fill();
  }
  ov.font = '900 46px "Inter Display"'; ov.textAlign = 'center'; ov.fillStyle = '#000'; ov.fillText(label, 0, 130); ov.restore();
}
function counter(t, t0, t1, y0, y1, y = 480) {   // a year ticking over
  if (t < t0 || t >= t1) return; const yr = Math.round(lerp(y0, y1, ease((t - t0) / (t1 - t0 - .2))));
  ov.save(); ov.font = '900 190px "Inter Display"'; ov.textAlign = 'center'; ov.textBaseline = 'middle'; ov.lineJoin = 'round'; ov.lineWidth = 30; ov.strokeStyle = '#000';
  ov.globalAlpha = clamp((t - t0) / .2) * clamp((t1 - t) / .2); ov.strokeText(String(yr), 540, y); ov.fillStyle = '#fff'; ov.fillText(String(yr), 540, y); ov.restore();
}

const QS = new URLSearchParams(location.search), FROM = +(QS.get('from') ?? 0);
const OPENS = VO.slice(0, 13).map(v => v.t);   // l1–l13 each open a new question
let lastShot = -1;
window.DUR = +(QS.get('len') ?? DUR - FROM);
window.render = t => {
  t += FROM; Actor.now = t;
  const k = shotAt(t), [t0, c0, c1, l0, l1, fov, fn] = SHOTS[k], t1 = SHOTS[k + 1]?.[0] ?? DUR, u = easeOut((t - t0) / (t1 - t0));
  const near = stage(t, k);
  const hand = [Math.sin(t * 1.3) * .03, Math.sin(t * 1.7 + 1) * .02, 0];
  let [pos, look] = fn ? fn(t) : [V(c0, c1, u), V(l0, l1, u)]; pos = pos.map((v, i) => v + hand[i]);
  shoot(S, pos, look, { fov: fov * (k && TRANS[k] === 'whip' ? cutKick(t - t0, .04) : 1) });
  if (k !== lastShot) { shadowFocus(S, look[0], 0, look[2], near ? 16 : 30); lastShot = k; }
  for (const f of flats) f.face(S.camera);
  S.ticks.forEach(f => f(t, S.camera));
  S.composer.render();
  ov.clearRect(0, 0, 1080, 1920);
  SHOTS.forEach(([tc], j) => { const tr = TRANS[j]; if (tr === 'whip' && Math.abs(t - tc) <= .3) whip(ov, S.renderer.domElement, t, tc, { dir: j % 2 ? 1 : -1 }); });
  mood(ov, MOOD[k]);
  SHOTS.forEach(([tc], j) => { const tr = TRANS[j]; if (tr && tr !== 'whip') wipe(ov, t, tc, tr, { dir: j % 2 ? 1 : -1 }); });
  // the hook: the years roll from 1945 to 1974 while he keeps fighting
  counter(t, 0, L(2), 1945, 1974, 470); tag('THE WAR IS OVER?', 600, t, W(1, 6), W(1, 11), 70, '#7adf6a'); tag('…STILL FIGHTING', 600, t, W(1, 11), L(2), 76, '#ff8a7a');
  tag('HIS ORDERS  >  GOING HOME', 300, t, W(7, 8), L(8), 66, '#ffd36a');
  tag('HIROO ONODA', 260, t, L(2), L(3), 96, '#ffffff'); tag('IMPERIAL JAPANESE ARMY', 350, t, L(2) + .3, L(3), 56, '#ffd36a');
  tag('LUBANG ISLAND', 260, t, L(3) + .2, L(3) + 3.2, 90, '#ffffff'); tag('PHILIPPINES · 1944', 350, t, L(3) + .4, L(3) + 3.2, 64, '#ffd36a');
  tag('ONE ORDER:', 300, t, L(3) + 4.2, L(4), 90, '#ffffff');
  stamp('NEVER SURRENDER', 420, L(4) - .05, t, { size: 104, dur: 1.4 });
  tag('AUGUST 1945', 260, t, L(5), W(5, 5), 84, '#ffffff'); bigText('WAR OVER', 420, W(5, 3), t, { size: 140, col: '#7adf6a', dur: 1.0 });
  bigText('A TRICK!', 420, TRICK, t, { size: 170, col: '#ff4a4a', dur: 1.2 });
  counter(t, L(7), L(8), 1950, 1973, 440);
  tag('1974', 280, t, L(8) + .2, W(8, 3), 130, '#ffffff'); tag('A YOUNG TRAVELER', 300, t, W(8, 3), L(9), 76, '#ffd36a');
  tag('NORIO SUZUKI', 260, t, L(9), W(9, 6), 92, '#ffffff');
  card(0, W(9, 9), t, L(10), 'ONODA'); card(1, W(9, 11), t, L(10), 'A PANDA'); card(2, W(9, 14), t, L(10), 'THE YETI');
  stamp('FOUND HIM!', 420, W(10, 1), t, { size: 120, col: '#2a9a3a', dur: 1.3 }); tag('IN 4 DAYS', 560, t, W(10, 4), NO - .3, 80, '#ffffff');
  bigText('NO.', 420, NO + .3, t, { size: 220, col: '#ff4a4a', dur: 1.3 });
  tag('ONLY HIS COMMANDER', 280, t, L(11) + .2, L(12), 78, '#ffffff'); tag('COULD STOP HIM', 370, t, L(11) + .6, L(12), 64, '#ffd36a');
  tag('MAJOR TANIGUCHI', 260, t, L(12) + .3, W(12, 7), 84, '#ffffff'); tag('NOW A BOOKSELLER', 260, t, W(12, 7), READ, 78, '#ffd36a');
  tag('WOULD HE OBEY?', 280, t, READ + .2, DOC, 84, '#ffffff'); bigText('STOP FIGHTING.', 440, OVER, t, { size: 120, col: '#ffffff', dur: 1.3 });
  tag('MARCH 9, 1974', 260, t, OVER + .3, L(15), 84, '#ffffff'); stamp('WAR OVER', 440, CLOSE, t, { size: 140, col: '#2a9a3a', dur: 1.6 });
  tag('29 YEARS LATER', 360, t, CLOSE + .2, L(15), 64, '#ffd36a');
  tag('LOYAL HERO?', 300, t, W(15, 3), DUR, 100, '#ffd36a'); tag('OR TRAPPED BY ORDERS?', 410, t, W(15, 7), DUR, 76, '#ffffff'); tag('COMMENT ↓', 520, t, W(15, 12), DUR, 64, '#7adf6a');
  loopRing(ov, t, OPENS, CLOSE, { x: 540, y: 1172, r: 40 });
  drawCaption(ov, CAPS, t, { hot: HOT, size: 124 });
};
window.EV = (() => {
  const E = [], ev = (t, type, o = {}) => E.push({ t: +t.toFixed(3), type, ...o });
  for (const v of VO) ev(v.t, 'vo', { id: v.id, d: v.d });
  ev(0, 'jungle', { d: L(3) }); ev(0, 'sting'); ev(.1, 'tick', { d: L(2) - .1 });
  ev(L(3), 'sea', { d: L(5) - L(3) });
  ev(L(4) - .05, 'stamp');
  ev(L(5), 'jungle', { d: L(8) - L(5) }); ev(W(5, 5), 'plane', { d: 2.5 }); ev(W(5, 7), 'paper');
  ev(TRICK, 'sting'); ev(L(7), 'tick', { d: L(8) - L(7) }); ev(W(7, 6), 'night', { d: L(8) - W(7, 6) });
  ev(L(8), 'sea', { d: L(9) - L(8) }); ev(L(9), 'fire', { d: L(11) - L(9) });
  ev(W(9, 9), 'pop'); ev(W(9, 11), 'pop'); ev(W(9, 14), 'pop');
  ev(L(10) + .1, 'rustle'); ev(FOUND, 'stamp'); ev(NO + .3, 'sting');
  ev(L(11), 'whoosh'); ev(L(12), 'jungle', { d: DUR - L(12) }); ev(L(12) + .2, 'steps', { d: 2.2 }); ev(DOC, 'paper'); ev(OVER, 'sting');
  ev(CLOSE, 'ding'); ev(CLOSE, 'stamp');
  return E;
})();
for (const c of CAPS) c.id = 'cap' + c.t0;
window.TEXTS = t => { const c = CAPS.find(c => t >= c.t0 && t < c.t1); return c ? [{ id: c.id, text: c.text, x0: 90, y0: 1250, x1: 990, y1: 1410, pass: true }] : []; };
window.READY = true;
