// octo.js — the octopus: a balloon head that is the whole body, eight rubber-hose arms with white gloves,
// pie eyes, a hinged door in the dome with three hearts behind it; plus the props it holds.
// Character-local coordinates: origin = ground under the body, y down; about 705 units tall.
import * as T from './toon.js';
import { P, pieEye, brow, mouth, glove, hose, ribbon } from './chars.js';
import { lerp, TAU, clamp } from '/core/lib.js';
const { shape, stroke, ell, arc, spline, rr, rect, push, pop, translate, rotate, scale, S, tx } = T;

export const HEAD = { cx: 0, cy: -470 };
export const EYE = { L: [-54, -432], R: [54, -432], rx: 38, ry: 52 };
export const DOOR = { x: -70, y: -648, w: 140, h: 108 };
// arm roots: 0,1 back-left · 2,3 front-left · 4,5 front-right · 6,7 back-right
export const ROOTS = [[-150, -300], [-118, -276], [-78, -258], [-26, -250], [26, -250], [78, -258], [118, -276], [150, -300]];
export const FRONT = [false, false, true, true, true, true, false, false];
export const ARM_W = 28, GLOVE_K = 1.35;

// resting pose (glove targets on the sea floor)
export const IDLE = [
  { x: -372, y: -64, bend: -60 }, { x: -282, y: -14, bend: -40 }, { x: -178, y: -8, bend: -34 }, { x: -64, y: -4, bend: -18 },
  { x: 64, y: -4, bend: 18 }, { x: 178, y: -8, bend: 34 }, { x: 282, y: -14, bend: 40 }, { x: 372, y: -64, bend: 60 },
];

const bodyPts = () => [...arc(0, -478, 206, 230, Math.PI, Math.PI * 2, 40), ...spline([[206, -478], [196, -392], [168, -322], [120, -272], [52, -250], [0, -247], [-52, -250], [-120, -272], [-168, -322], [-196, -392], [-206, -478]], false, 6).slice(1, -1)];

function heartPts(cx, cy, s) {
  const p = []; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, x = 16 * Math.sin(a) ** 3, y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)); p.push([cx + x * s / 17, cy + y * s / 17]); } return p;
}
function brainPts(cx, cy, s) { const p = []; for (let i = 0; i < 36; i++) { const a = i / 36 * TAU, r = 1 + .07 * Math.sin(a * 9); p.push([cx + Math.cos(a) * s * 1.25 * r, cy + Math.sin(a) * s * r * (Math.sin(a) > 0 ? .8 : 1)]); } return p; }
export function brain(cx, cy, s, pulse = 0, lw = 1) {
  const k = 1 + .18 * pulse;
  shape(brainPts(cx, cy, s * k), { fill: P.white, lw: S.lw * lw, shade: () => shape(brainPts(cx + s * .3, cy + s * .25, s * k * .7), { fill: P.pale, stroke: false, boil: .3 }) });
  stroke([[cx, cy - s * k * .95], [cx - s * .1, cy - s * .3], [cx + s * .08, cy + s * .2], [cx, cy + s * k * .7]], S.lw * .5 * lw, { boil: .3 });
  for (const sd of [-1, 1]) stroke(arc(cx + sd * s * .6 * k, cy - s * .1, s * .3, s * .22, Math.PI * 1.1, Math.PI * 1.9, 6), S.lw * .45 * lw, { boil: .3 });
  if (pulse > .35) for (let j = 0; j < 4; j++) { const a = -Math.PI / 2 + (j - 1.5) * .55, r0 = s * 1.3 * k, r1 = r0 + s * .5 * pulse; stroke([[cx + Math.cos(a) * r0 * 1.2, cy + Math.sin(a) * r0], [cx + Math.cos(a) * r1 * 1.2, cy + Math.sin(a) * r1]], S.lw * .55 * lw); }
}
function heart(cx, cy, s, pulse) {
  const k = 1 + .2 * pulse;
  shape(heartPts(cx, cy, s * k), { fill: P.white, shade: () => { shape(heartPts(cx + s * .35, cy + s * .2, s * k * .78), { fill: P.light, stroke: false, boil: .3 }); } });
  stroke(arc(cx - s * .45 * k, cy - s * .35 * k, s * .22, s * .18, Math.PI * 1.1, Math.PI * 1.7, 6), S.lw * .55, { boil: .3 });
}

// ——— Props (local to the glove: origin = palm) ———
export function paddle(x, y, digit, k = 1) {
  push(); translate(x, y); scale(k);
  shape(rr(-6, -10, 12, 70, 5), { fill: P.dmid });
  shape(ell(0, -48, 40, 40, 36), { fill: P.white, shade: () => shape(ell(14, -40, 34, 34, 30), { fill: P.pale, stroke: false, boil: .2 }) });
  T.text(String(digit), 0, -44, { font: '52px Limelight', fill: P.ink });
  pop();
}
export function lemon(x, y, k = 1) {
  push(); translate(x, y); scale(k);
  const L = arc(0, -52, 46, 34, 0, TAU, 32); L[0] = [58, -52]; L[16] = [-58, -52];
  shape(L, { fill: P.pale, shade: () => shape(ell(14, -40, 30, 18, 20), { fill: P.light, stroke: false, boil: .2 }) });
  shape(spline([[4, -84], [22, -104], [40, -100], [22, -86]], true, 6), { fill: P.mid });
  T.text('LEMON', 0, -52, { font: '17px Limelight', fill: P.ink });
  pop();
}
export function bottle(x, y, k = 1) {
  push(); translate(x, y); scale(k);
  shape(rr(-34, -108, 68, 104, 18), { fill: P.dark, shade: () => { shape(rect(-24, -100, 10, 90), { fill: P.dmid, stroke: false, boil: 0 }); } });
  shape(rr(-14, -132, 28, 28, 6), { fill: P.dark });
  shape(rr(-12, -152, 24, 22, 6), { fill: P.mid });
  shape(rr(-30, -84, 60, 40, 6), { fill: P.paper });
  T.text('BLUE', 0, -63, { font: '20px Limelight', fill: P.ink });
  pop();
}
export function tag(x, y, label, k = 1, crossed = false) {
  push(); translate(x, y); scale(k);
  shape(ell(0, -46, 46, 46, 40), { fill: P.mid, shade: () => shape(ell(-12, -56, 30, 30, 28), { fill: P.light, stroke: false, boil: .2 }) });
  shape(ell(0, -46, 36, 36, 34), { fill: null, lw: S.lw * .5 });
  T.text(label, 0, -44, { font: `${label.length > 2 ? 30 : 40}px Limelight`, fill: P.white, outlineW: 5, outlineCol: P.ink });
  if (crossed) { stroke([[-40, -86], [40, -6]], S.lw * 1.6); stroke([[40, -86], [-40, -6]], S.lw * 1.6); }
  pop();
}

// p: { x, y, k, sx, sy, lean, t, arms:[8 × {x,y,bend,hand,rot,front,prop}], eyes:{L,R}, brows, mouth, door 0..1, pulse:{big,small}, blush }
export function octo(p) {
  push(); translate(p.x, p.y); scale(p.k || 1); scale(p.sx || 1, p.sy || 1); if (p.lean) rotate(p.lean);
  const arms = p.arms || IDLE;
  const drawArm = i => {
    const A = arms[i], r = ROOTS[i];
    hose(r, [A.x, A.y], A.bend ?? 0, ARM_W);
    // glove points along the hose's last direction unless told otherwise
    const ang = A.rot ?? Math.atan2(A.y - r[1], A.x - r[0]);
    // props sit in the palm (22 glove units along the glove's direction)
    const px = A.x + Math.cos(ang) * 22 * GLOVE_K, py = A.y + Math.sin(ang) * 22 * GLOVE_K;
    if (A.prop) A.prop(px, py, ang);
    glove(A.x, A.y, ang, A.hand || 'open', GLOVE_K, { flip: A.flip ?? (A.x < r[0]) });
    if (A.propFront) A.propFront(px, py, ang);
    const m = p.mini ? p.mini[i] : 0;
    if (m > .01) {
      const dx = A.x - r[0], dy = A.y - r[1], L = Math.hypot(dx, dy) || 1, b = (A.bend ?? 0) / 2;
      brain((r[0] + A.x) / 2 - dy / L * b, (r[1] + A.y) / 2 + dx / L * b, 21 * m, p.miniPulse || 0, .75);
    }
  };
  for (let i = 0; i < 8; i++) if (!(arms[i].front ?? FRONT[i])) drawArm(i);
  // body
  shape(bodyPts(), {
    fill: P.white, shade: () => {
      // hard-edged form shadow on the right (light from the upper left)
      shape(spline([[96, -720], [130, -600], [136, -470], [118, -360], [70, -270], [260, -240], [260, -720]], true, 6), { fill: P.light, stroke: false, boil: .4 });
      // spots on the dome
      for (const [sx, sy, r] of [[-120, -560, 13], [-92, -612, 9], [-140, -510, 8], [112, -640, 10]]) shape(ell(sx, sy, r, r * .8), { fill: P.pale, stroke: false, boil: .3 });
      // skirt line where the arms join
      stroke(arc(0, -300, 150, 40, Math.PI * .12, Math.PI * .88, 18), S.lw * .55, { boil: .5 });
    }
  });
  // door + cavity
  const d = clamp(p.door || 0, 0, 1), { x: dx, y: dy, w: dw, h: dh } = DOOR;
  if (d > 0.001) {
    shape(rr(dx, dy, dw, dh, 16), {
      fill: P.dark, shade: () => {
        shape(rr(dx, dy, dw, 18, 8), { fill: P.ink, stroke: false, boil: 0 });
        const pu = p.pulse || { big: 0, small: 0 };
        brain(0, -600, 30, pu.big);
        T.text('MAIN', 0, -556, { font: '14px Limelight', fill: P.white });
      }
    });
  }
  // the door panel swings on its left hinge
  const c = Math.cos(d * Math.PI * .64), pw = dw * c;
  if (Math.abs(pw) > 2) {
    const x1 = dx + pw, bulge = (1 - Math.abs(c)) * 18;
    const panel = d < .001 ? rr(dx, dy, dw, dh, 16) : [[dx, dy], [x1, dy - bulge], [x1, dy + dh + bulge], [dx, dy + dh]];
    shape(panel, { fill: c > 0 ? (d > .001 ? P.pale : P.white) : P.light, lw: S.lw * .8 });
    if (c > 0) {
      shape(ell(dx + pw * .82, dy + dh / 2, 8 * c + 2, 8, 12), { fill: P.dmid });
      stroke([[dx + pw * .12, dy + 18], [dx + pw * .12, dy + dh - 18]], S.lw * .5, { boil: .4 });
    }
  }
  stroke([[dx - 2, dy + 14], [dx - 2, dy + 30]], S.lw * 1.1); stroke([[dx - 2, dy + dh - 30], [dx - 2, dy + dh - 14]], S.lw * 1.1);
  // face
  const E = p.eyes || {}, EL = E.L || E, ER = E.R || E;
  pieEye(EYE.L[0], EYE.L[1], EYE.rx, EYE.ry, { lidCol: P.white, side: 1, ...EL });
  pieEye(EYE.R[0], EYE.R[1], EYE.rx, EYE.ry, { lidCol: P.white, side: -1, ...ER });
  if (p.brows) { brow(EYE.L[0], EYE.L[1] - EYE.ry - 16, 40, p.brows, -1); brow(EYE.R[0], EYE.R[1] - EYE.ry - 16, 40, p.brows, 1); }
  const M = p.mouth || { type: 'smile' };
  mouth(0, -338, M.w || 92, M.type, M);
  if (p.blush !== false) { shape(ell(-112, -360, 18, 10), { fill: P.light, stroke: false, boil: .3 }); shape(ell(112, -360, 18, 10), { fill: P.light, stroke: false, boil: .3 }); }
  for (let i = 0; i < 8; i++) if (arms[i].front ?? FRONT[i]) drawArm(i);
  pop();
}
