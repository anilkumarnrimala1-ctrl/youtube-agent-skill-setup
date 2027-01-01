// figures.js — A5-style stick figure (from viking-horns/viking.js) + Napoleonic hats and costumes: round white head on a short white neck, expressive face, thin black limbs,
// compact black mitten palms, cel-shaded period costume. Local coordinates: origin = ground between the feet, y down.
import * as T from './toon.js';
const { shape, stroke, ell, arc, spline, noodle, rr, push, pop, translate, rotate, scale } = T;
const TAU = Math.PI * 2;

export const C = {
  ink: '#16120F', white: '#FFFDF8', shadeW: '#E6E1D8',
  blue: '#3E6FB8', blueS: '#2F5795', brown: '#7A4A26', brownS: '#5C3519', grey: '#8B8F94', greyS: '#6C7075',
  beard: '#D9672B', beardS: '#B24F1C', iron: '#7D858D', ironS: '#5D646B', ironL: '#AAB2B9', horn: '#F1E7CE', hornS: '#D3C3A0',
  boot: '#5A3A22', shirt: '#F4EFE6', vest: '#7E2135', vestS: '#5E1627', pants: '#2E2B33', hair: '#1E1A18',
};
export const HEAD = { x: 0, y: -420, r: 58 };
const SH = [[-56, -338], [56, -338]], HIP = [[-26, -196], [26, -196]];

// ——— limbs ———
const qmid = (a, b, bend) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [(a[0] + b[0]) / 2 - dy / L * bend, (a[1] + b[1]) / 2 + dx / L * bend]; };
const qpt = (a, c, b, t) => { const u = 1 - t; return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]; };
function limb(a, b, bend, w) { shape(noodle(a, b, bend, w, w), { fill: C.ink, stroke: false }); }
function sleeveOf(a, b, bend, upto, w, col, colS) {
  const c = qmid(a, b, bend), m = qpt(a, c, b, upto), bb = bend * upto * upto;   // sub-curve a→m bends by about bend·u²
  shape(noodle(a, m, bb, w, w * .86), { fill: col, lw: 5, shade: () => shape(noodle([a[0] + 8, a[1]], [m[0] + 8, m[1]], bb, w * .5, w * .4), { fill: colS, stroke: false }) });
}
// compact solid black mitten palm (~18% of head diameter) with an integrated thumb bump
function palm(b, ang, s = 1) {
  push(); translate(b[0], b[1]); rotate(ang); scale(s);
  shape(ell(8, 0, 12, 8, 18), { fill: C.ink, stroke: false });
  shape(ell(4, -7, 4.5, 3.5, 10), { fill: C.ink, stroke: false });
  pop();
}
function arm(i, A, cost) {
  const a = SH[i], b = [A.x, A.y], bend = A.bend ?? 0, c = qmid(a, b, bend);
  if (A.prop && A.propBehind) A.prop(b, Math.atan2(b[1] - c[1], b[0] - c[0]));
  limb(a, b, bend, 11);
  sleeveOf(a, b, bend, cost.sleeve ?? .38, 34, cost.top, cost.topS);
  palm(b, Math.atan2(b[1] - c[1], b[0] - c[0]));
  if (A.prop && !A.propBehind) A.prop(b, Math.atan2(b[1] - c[1], b[0] - c[0]));
}
function leg(i, L, cost) {
  const a = HIP[i], b = [L.x, L.y], bend = L.bend ?? 0;
  limb(a, b, bend, 12);
  sleeveOf(a, b, bend, cost.pantLen ?? .55, 44, cost.pants, cost.pantsS);
  if (cost.wraps) { const c = qmid(a, b, bend); for (const u of [.66, .76, .86]) { const p = qpt(a, c, b, u), q = qpt(a, c, b, u + .05); stroke([[p[0] - 9, p[1]], [q[0] + 9, q[1]]], 3, { line: C.hornS }); } }
  const dir = L.dir ?? (i ? 1 : -1);
  push(); translate(b[0], b[1]); scale(dir, 1);
  shape(spline([[-12, -16], [14, -18], [34, -8], [36, 4], [-14, 4]], true, 5), { fill: cost.boot ?? C.boot, lw: 5 });
  pop();
}

// ——— helmets (origin = head centre) ———
export function helmet(type, x = 0, y = 0, rot = 0, k = 1, hs = [1, 1]) {
  push(); translate(x, y); rotate(rot); scale(k);
  if (type === 'horn' || type === 'bare') {
    for (const s of [-1, 1]) { const sc = type === 'horn' ? 1 : hs[s < 0 ? 0 : 1]; if (sc < .02) continue; push(); translate(s * 52, -30); scale(sc); translate(-s * 52, 30); shape(spline([[s * 50, -22], [s * 96, -30], [s * 128, -58], [s * 140, -112], [s * 124, -70], [s * 92, -46], [s * 56, -40]], true, 6),
      { fill: C.horn, lw: 5, shade: () => { for (const u of [0, 1, 2]) stroke([[s * (84 + u * 16), -26 - u * 10], [s * (78 + u * 16), -46 - u * 12]], 3, { line: C.hornS }); } }); pop(); }
  }
  const iron = type === 'iron';
  shape([...arc(0, -6, 64, 66, Math.PI, TAU, 30)], { fill: iron ? C.iron : C.grey, lw: 6, shade: () => {
    shape(arc(28, -10, 40, 60, Math.PI * 1.3, TAU, 16).concat([[60, 0]]), { fill: iron ? C.ironS : C.greyS, stroke: false });
    shape(ell(-30, -40, 12, 18, 12), { fill: C.ironL, stroke: false, alpha: .7 });
  } });
  if (iron) stroke([[0, -72], [0, -6]], 4);     // the ridge
  shape(rr(-68, -14, 136, 18, 8), { fill: iron ? C.ironS : C.greyS, lw: 5 });
  for (const rx of [-48, -16, 16, 48]) T.dot(rx, -5, 3, C.ironL);
  if (iron) { // the spectacle guard of the Gjermundbu helmet: rings round the eyes, joined at the nose
    for (const s of [-1, 1]) shape(arc(s * 21, 32, 20, 22, Math.PI * 1.08, Math.PI * 1.92, 14), { closed: false, fill: null, lw: 6, line: C.ironS });
    stroke([[0, 4], [0, 44]], 7, { line: C.ironS });
  }
  pop();
}

// ——— hats (figure-local coords, drawn over the head) ———
export function hat(type, k = 1) {
  push(); translate(0, -462); scale(k); translate(0, 462);
  if (type === 'bicorne') {   // worn sideways, 'en bataille'
    shape(spline([[-132, -470], [-90, -500], [-40, -556], [0, -566], [40, -556], [90, -500], [132, -470], [70, -478], [0, -486], [-70, -478]], true, 6),
      { fill: '#1B1A1E', lw: 6, shade: () => shape([[0, -570], [140, -570], [140, -470], [0, -470]], { fill: '#0C0B0E', stroke: false, alpha: .7 }) });
    stroke([[-120, -474], [-70, -483], [0, -490], [70, -483], [120, -474]], 4, { line: '#C9A14A' });
    for (const [r, c] of [[19, '#2B4FA2'], [13, '#FFFDF8'], [7, '#C8352B']]) shape(ell(46, -516, r, r, 16), { fill: c, lw: r === 19 ? 4 : 0, stroke: r === 19 });
  } else if (type === 'bearskin') {
    shape(spline([[-62, -452], [-74, -540], [-58, -630], [0, -668], [58, -630], [74, -540], [62, -452]], true, 6),
      { fill: '#1B1A1E', lw: 6, shade: () => { for (let i = 0; i < 14; i++) { const x = -54 + (i % 7) * 18, y = -480 - Math.floor(i / 7) * 70 - (i % 3) * 18; stroke([[x, y], [x + 4, y - 22]], 3, { line: '#3A3840' }); } } });
    shape(spline([[-34, -470], [34, -470], [26, -520], [0, -536], [-26, -520]], true, 4), { fill: '#D9B65A', lw: 4 });
    shape(spline([[56, -560], [74, -610], [92, -660], [80, -600], [68, -556]], true, 4), { fill: '#C8352B', lw: 4 });
  }
  pop();
}

// ——— the figure ———
// o: { x, y, k, flip, view:'front'|'back', lean, bob, arms:[L,R], legs:[L,R], face:{mouth,brows,look,wink,eyes}, helmet, cost }
export function figure(o) {
  const cost = o.cost;
  push(); translate(o.x, o.y + (o.bob || 0)); scale((o.k || 1) * (o.flip ? -1 : 1), o.k || 1); if (o.lean) rotate(o.lean);
  const back = o.view === 'back';
  const legs = o.legs || [{ x: -30, y: 0 }, { x: 30, y: 0 }];
  leg(0, legs[0], cost); leg(1, legs[1], cost);
  // torso
  shape(spline([[-54, -350], [54, -350], [64, -300], [74, -196], [-74, -196], [-64, -300]], true, 5), { fill: cost.top, lw: 6, shade: () => {
    shape([[22, -360], [90, -360], [90, -180], [34, -180]], { fill: cost.topS, stroke: false });
    if (cost.vest) { shape([[-56, -346], [-12, -346], [0, -280], [12, -346], [56, -346], [72, -200], [-72, -200]], { fill: cost.vest, lw: 4 }); for (const yy of [-300, -265, -230]) T.dot(8, yy, 4, '#E9C46A'); }
  } });
  if (cost.belt) { shape(rr(-70, -262, 140, 18, 6), { fill: C.brown, lw: 4 }); shape(rr(-12, -266, 24, 26, 4), { fill: '#D9B65A', lw: 4 }); }
    if (cost.shield && back) { shape(ell(0, -268, 76, 76, 30), { fill: '#B5362B', lw: 6, shade: () => shape([[-6, -350], [6, -350], [6, -190], [-6, -190]], { fill: '#E9C46A', stroke: false }) }); shape(ell(0, -268, 16, 16, 14), { fill: C.ironL, lw: 4 }); }
  // neck: short white connection, outlined on its two sides only
  shape([[-17, -376], [17, -376], [19, -346], [-19, -346]], { fill: C.white, stroke: false });
  stroke([[-17, -376], [-19, -346]], 5); stroke([[17, -376], [19, -346]], 5);
  // head
  const H = HEAD, f = o.face || {};
  shape(ell(H.x, H.y, H.r, H.r, 40), { fill: C.white, lw: 6, shade: () => shape(ell(H.x + 30, H.y + 18, 46, 52, 24), { fill: C.shadeW, stroke: false }) });
  if (cost.hair === 'nap') { shape([...arc(0, -430, 60, 52, Math.PI * 1.02, Math.PI * 1.98, 20), [40, -452], [6, -448], [-14, -458], [-44, -444]], { fill: C.hair, lw: 5 });
    shape(spline([[-6, -470], [10, -462], [4, -446], [-8, -452]], true, 4), { fill: C.hair, lw: 4 }); }
  if (cost.hair === 'wig') { for (const s of [-1, 1]) for (const yy of [-432, -404]) shape(ell(s * 58, yy, 16, 14, 14), { fill: '#E4E1DA', lw: 4 }); shape([...arc(0, -432, 60, 50, Math.PI * 1.02, Math.PI * 1.98, 20)], { fill: '#E4E1DA', lw: 5 }); }
  if (cost.hair === 'slick') shape([...arc(0, -432, 60, 50, Math.PI * 1.02, Math.PI * 1.98, 20), [44, -440], [10, -452], [-40, -440]], { fill: C.hair, lw: 5 });
  if (back) {
    if (cost.beard) { shape(spline([[-50, -440], [-64, -400], [-56, -360], [-30, -372], [-40, -420]], true, 4), { fill: C.beard, lw: 5 }); shape(spline([[50, -440], [64, -400], [56, -360], [30, -372], [40, -420]], true, 4), { fill: C.beard, lw: 5 });
      shape(spline([[-26, -380], [0, -352], [26, -380], [0, -366]], true, 4), { fill: C.beard, lw: 5 }); }
  } else face(f, cost);
  if (o.helmet) helmet(o.helmet, H.x, H.y - 44);
  if (o.hat) hat(o.hat, o.hatK || 1);
  // arms (in front of the body)
  const arms = o.arms || [{ x: -92, y: -212, bend: -14 }, { x: 92, y: -212, bend: 14 }];
  arm(0, arms[0], cost); arm(1, arms[1], cost);
  if (cost.epaul) for (const s of [-1, 1]) { const ex = SH[s < 0 ? 0 : 1][0] + s * 4;
    for (let k = -2; k <= 2; k++) stroke([[ex + k * 7, -340], [ex + k * 8, -316]], 4, { line: cost.epaulS || cost.epaul });
    shape(ell(ex, -344, 30, 13, 16), { fill: cost.epaul, lw: 4 }); }
  pop();
}

function face(f, cost) {
  const lx = (f.look || 0) * 8, ly = (f.lookY || 0) * 6, H = HEAD;
  if (cost.beard) {
    shape(spline([[-56, -420], [-60, -380], [-44, -346], [-22, -326], [0, -316], [22, -326], [44, -346], [60, -380], [56, -420], [38, -404], [20, -396], [0, -394], [-20, -396], [-38, -404]], true, 5),
      { fill: C.beard, lw: 5, shade: () => { shape([[0, -400], [70, -420], [70, -300], [0, -300]], { fill: C.beardS, stroke: false }); for (const [x0, y0] of [[-30, -370], [-10, -352], [14, -360], [34, -376]]) stroke([[x0, y0], [x0 + 4, y0 + 16]], 3, { line: C.beardS }); } });
    for (const s of [-1, 1]) shape(spline([[s * 44, -460], [s * 64, -440], [s * 62, -404], [s * 52, -420]], true, 4), { fill: C.beard, lw: 5 });
  }
  // eyes: solid black vertical ovals
  const eye = (s) => {
    const ex = s * 21 + lx, ey = -430 + ly;
    if (f.eyes === 'closed' || (f.wink && s > 0)) { stroke(arc(ex, ey + 4, 10, 7, Math.PI * 1.1, Math.PI * 1.9, 8), 5); return; }
    if (f.eyes === 'spiral') { stroke(arc(ex, ey, 9, 9, 0, TAU * 1.6, 20).map((p, i) => [ex + (p[0] - ex) * (.3 + i / 30), ey + (p[1] - ey) * (.3 + i / 30)]), 3.5); return; }
    shape(ell(ex, ey, 7, 12, 16), { fill: C.ink, stroke: false });
  };
  eye(-1); eye(1);
  // brows
  const br = f.brows || 'up', bc = cost.beard ? C.beardS : C.hair;
  for (const s of [-1, 1]) {
    const bx = s * 21 + lx * .6, by = -452 + (br === 'up' ? -4 : 0);
    const tilt = br === 'cross' ? s * 6 : br === 'worried' ? -s * 6 : 0;
    shape(noodle([bx - 13, by + tilt], [bx + 13, by - tilt], br === 'up' ? -4 : 0, 7, 5), { fill: bc, stroke: false });
  }
  // nose: one short shallow curve
  stroke(arc(lx * .6, -414, 6, 5, Math.PI * .15, Math.PI * .85, 6), 4);
  // mouth
  const m = f.mouth || 'smile', my = cost.beard ? -392 : -394;
  if (cost.beard) { for (const s of [-1, 1]) shape(spline([[0, my - 8], [s * 22, my - 10], [s * 36, my], [s * 26, my - 2], [s * 4, my - 2]], true, 4), { fill: C.beard, lw: 4 }); }
  if (cost.moustache) for (const s of [-1, 1]) shape(spline([[0, -404], [s * 18, -408], [s * 30, -414], [s * 26, -402], [s * 6, -398]], true, 4), { fill: C.hair, stroke: false });
  if (m === 'smile') stroke(arc(0, my - 4, 16, 10, Math.PI * .15, Math.PI * .85, 10), 5);
  else if (m === 'grin') shape([...arc(0, my - 4, 20, 16, 0, Math.PI, 14)], { fill: '#3A1712', lw: 5, shade: () => shape(ell(0, my + 12, 10, 6, 10), { fill: '#C6534A', stroke: false }) });
  else if (m === 'o') shape(ell(0, my + 2, 8, 10, 14), { fill: '#3A1712', lw: 4 });
  else if (m === 'wavy') stroke([[-16, my + 2], [-8, my - 3], [0, my + 2], [8, my - 3], [16, my + 2]], 4.5);
  else if (m === 'flat') stroke([[-14, my], [14, my]], 5);
}

export const NAPOLEON = { top: '#2C4A8C', topS: '#203A6E', vest: '#FFFDF8', pants: '#F4F1EA', pantsS: '#D8D2C6', pantLen: .55, boot: '#141216', hair: 'nap', sleeve: .62, epaul: '#E2B33C', epaulS: '#B88A1E' };
export const GRENADIER = { top: '#2C4A8C', topS: '#203A6E', vest: '#FFFDF8', pants: '#F4F1EA', pantsS: '#D8D2C6', pantLen: .55, boot: '#141216', hair: 'slick', moustache: true, sleeve: .62, epaul: '#C8352B', epaulS: '#8E2219' };
export const CARTOONIST = { top: '#4E7A52', topS: '#3A5E3E', vest: '#E8D9B5', pants: '#E8E0CC', pantsS: '#CFC4AA', pantLen: .62, boot: '#5A3A22', hair: 'wig', sleeve: .6 };
export const SVEN = { top: C.blue, topS: C.blueS, pants: C.grey, pantsS: C.greyS, wraps: true, belt: true, beard: true, shield: true, sleeve: .4, pantLen: .52 };
export const DESIGNER = { top: C.shirt, topS: '#D8D1C4', vest: C.vest, pants: C.pants, pantsS: '#1E1C22', pantLen: .98, hair: 'slick', moustache: true, sleeve: .55, boot: '#1A1714' };
