// bg.js — the seabed stage, painted once into a cached greyscale "watercolour" (backgrounds never boil)
// Contrast rule: water and rocks live in the middle greys; the octopus owns the whites and the ink.
import * as T from './toon.js';
import { mulberry } from '/core/lib.js';
const { shape, ell, rr, rect, spline } = T;

export function wash(pts, col, o = {}) {
  const g = T.g, Pth = shape(pts, { fill: col, stroke: false, boil: 0 });
  const rnd = mulberry(o.seed ?? 7);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clip(Pth);
  const bb = pts.map(p => T.tx(p[0], p[1])), xs = bb.map(p => p[0]), ys = bb.map(p => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const n = Math.min(110, Math.max(8, ((x1 - x0) * (y1 - y0)) / 9000 | 0));
  g.filter = 'blur(10px)';
  for (let i = 0; i < n; i++) { const r = 20 + rnd() * 90; g.fillStyle = rnd() > .5 ? `rgba(30,28,25,${.03 + rnd() * .05})` : `rgba(255,253,245,${.03 + rnd() * .05})`; g.beginPath(); g.ellipse(x0 + rnd() * (x1 - x0), y0 + rnd() * (y1 - y0), r, r * (.5 + rnd() * .6), rnd() * 3, 0, 7); g.fill(); }
  if ((o.edge ?? .16) > 0) { g.filter = 'blur(7px)'; g.strokeStyle = `rgba(20,18,16,${o.edge ?? .16})`; g.lineWidth = 26; g.stroke(Pth); }
  g.filter = 'none'; g.restore();
  if (o.line !== false) T.outline(Pth, o.lw ?? 3.2, o.lineCol ?? '#2A2927');
  return Pth;
}
function paperGrain(g, w, h, seed = 3) {
  const rnd = mulberry(seed); g.setTransform(1, 0, 0, 1, 0, 0);
  for (let i = 0; i < w * h / 900; i++) { g.fillStyle = rnd() > .5 ? 'rgba(20,18,15,.06)' : 'rgba(255,255,250,.05)'; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2); }
}
function makeBG(x0, y0, x1, y1, PS) { const cv = document.createElement('canvas'); cv.width = Math.round((x1 - x0) * PS); cv.height = Math.round((y1 - y0) * PS); return { cv, ox: x0, oy: y0, PS, w: x1 - x0, h: y1 - y0 }; }
function withCanvas(bg, fn) {
  const prev = T.g, oldB = T.BASE.slice(), oldL = T.S.lwScale, { PS, ox, oy } = bg;
  T.init(bg.cv); T.BASE.splice(0, 6, PS, 0, 0, PS, -ox * PS, -oy * PS); T.S.lwScale = PS; T.frame(0, { amp: 0 });
  const raw = () => T.g.setTransform(PS, 0, 0, PS, -ox * PS, -oy * PS);
  fn(T.g, raw); T.g.setTransform(1, 0, 0, 1, 0, 0);
  paperGrain(T.g, bg.cv.width, bg.cv.height, 11);
  T.BASE.splice(0, 6, ...oldB); T.S.lwScale = oldL; T.init(prev.canvas);
}
// cam = {x, y, z}: world point (x, y) at the frame centre, zoom z
export const camBase = cam => [cam.z, 0, 0, cam.z, 540 - cam.x * cam.z, 960 - cam.y * cam.z];
export function drawBG(sg, bg, cam) {
  const z = cam.z; sg.save(); sg.setTransform(z, 0, 0, z, 540 - cam.x * z, 960 - cam.y * z);
  sg.drawImage(bg.cv, bg.ox, bg.oy, bg.w, bg.h); sg.restore();
}

export const FLOOR_Y = 1500;
export function paintSea() {
  const X0 = -200, X1 = 1280, Y0 = 60, Y1 = 2260;
  const bg = makeBG(X0, Y0, X1, Y1, 1.4);
  withCanvas(bg, (g, raw) => {
    // water: mid grey, a touch lighter near the surface
    wash(rect(X0 - 10, Y0 - 10, X1 - X0 + 20, 1560), '#938F87', { line: false, seed: 1, edge: 0 });
    // the water darkens with depth (a soft wash, no seam)
    raw();
    const dg = g.createLinearGradient(0, Y0, 0, 1500); dg.addColorStop(0, 'rgba(255,253,245,.07)'); dg.addColorStop(1, 'rgba(20,18,16,.10)');
    g.fillStyle = dg; g.fillRect(X0, Y0, X1 - X0, 1500 - Y0);
    // light shafts from the surface (hard-edged bands, period-painted)
    for (const [x, w, a] of [[80, 110, .10], [330, 70, .08], [620, 150, .09], [900, 90, .07]]) {
      g.fillStyle = `rgba(255,253,245,${a})`; g.beginPath(); g.moveTo(x, Y0); g.lineTo(x + w, Y0); g.lineTo(x + w * 2.2 + 160, 1480); g.lineTo(x + 160, 1480); g.fill();
    }
    // wavy lines in the water (patterned, like wallpaper)
    g.strokeStyle = 'rgba(40,38,34,.16)'; g.lineWidth = 3;
    for (let y = 200; y < 1400; y += 140) for (let x = -160 + (y / 140 % 2) * 90; x < X1; x += 180) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 25, y - 14, x + 50, y); g.quadraticCurveTo(x + 75, y + 14, x + 100, y); g.stroke(); }
    // distant rocks (low contrast)
    wash(spline([[-210, 1480], [-120, 1260], [40, 1210], [170, 1330], [260, 1480]], true, 6), '#7C7972', { seed: 3, edge: .1 });
    wash(spline([[780, 1480], [880, 1300], [1040, 1250], [1180, 1330], [1290, 1480]], true, 6), '#7C7972', { seed: 4, edge: .1 });
    // sand floor
    wash(rect(X0 - 10, FLOOR_Y - 30, X1 - X0 + 20, Y1 - FLOOR_Y + 40), '#B3B0A8', { seed: 5, edge: .08 });
    raw();
    const rnd = mulberry(42);
    for (let i = 0; i < 140; i++) { const x = X0 + rnd() * (X1 - X0), y = FLOOR_Y + rnd() * (Y1 - FLOOR_Y); g.fillStyle = `rgba(40,38,34,${.12 + rnd() * .12})`; g.beginPath(); g.ellipse(x, y, 4 + rnd() * 9, 2 + rnd() * 4, 0, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(40,38,34,.18)'; g.lineWidth = 3;
    for (let y = FLOOR_Y + 90; y < Y1; y += 120) { g.beginPath(); g.moveTo(X0, y); for (let x = X0; x < X1; x += 60) g.quadraticCurveTo(x + 15, y - 10, x + 30, y); g.stroke(); }
    // near rocks framing the stage
    wash(spline([[-210, 1560], [-170, 1330], [-40, 1250], [90, 1300], [150, 1440], [130, 1560]], true, 6), '#4A4844', { seed: 6, edge: .2 });
    wash(spline([[-60, 1430], [-20, 1350], [50, 1340], [80, 1420]], true, 5), '#5E5C57', { seed: 7, edge: .1 });
    wash(spline([[960, 1560], [990, 1380], [1110, 1300], [1250, 1340], [1290, 1560]], true, 6), '#4A4844', { seed: 8, edge: .2 });
    // shells and a starfish on the sand
    wash(ell(250, 1620, 30, 18), '#C8C5BC', { seed: 9, edge: .05 });
    wash(spline([[820, 1640], [840, 1600], [860, 1640], [900, 1645], [866, 1665], [874, 1705], [840, 1680], [806, 1705], [814, 1665], [780, 1645]], true, 3), '#9A978F', { seed: 10, edge: .05 });
  });
  return bg;
}
