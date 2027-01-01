// sets.js — painted backgrounds (world coords = 1080×1920 frame at camera zoom 1)
import * as T from './toon.js';
import { C } from './figures.js';
const { shape, stroke, ell, arc, spline, rr } = T;

function grad(g, y0, y1, stops) {
  const m = T.getM(), gr = g.createLinearGradient(0, m[3] * y0 + m[5], 0, m[3] * y1 + m[5]);
  stops.forEach(([o, c]) => gr.addColorStop(o, c)); return gr;
}
const R = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
export const FLOOR = 1560, PXCM = 4.125;            // chart scale: the 1.45-scale figure's head top sits at 168 cm
export const cmY = cm => FLOOR - cm * PXCM;

function parquet(g, y0) {
  shape(R(-300, y0, 1680, 800), { fill: grad(g, y0, 1920, [[0, '#A8703F'], [1, '#6E4222']]), stroke: false });
  for (let k = 0; k < 7; k++) stroke([[-300, y0 + 40 + k * 70], [1380, y0 + 40 + k * 70]], 3, { line: '#6E4222' });
}

// ——— palace room with a height chart ———
export function palace(g, t, o = {}) {
  shape(R(-300, -300, 1680, 1900), { fill: grad(g, 0, FLOOR, [[0, '#E9D9B4'], [1, '#D6BE8C']]), stroke: false });
  for (let x = -260; x < 1400; x += 180) stroke([[x, -300], [x, FLOOR - 260]], 3, { line: '#CDB27C' });
  // wainscot
  shape(R(-300, FLOOR - 260, 1680, 260), { fill: '#7B2B33', lw: 6, shade: () => { for (let x = -240; x < 1400; x += 220) shape(rr(x, FLOOR - 225, 170, 190, 10), { fill: null, lw: 4, line: '#5A1B22' }); } });
  // red curtain on the right, gilt frame with a laurel on the left
  shape(spline([[880, -300], [1400, -300], [1400, FLOOR], [990, FLOOR], [1040, 1000], [930, 500]], true, 6), { fill: '#A3222E', lw: 6, shade: () => { for (const x of [1000, 1080, 1160]) stroke([[x, 0], [x + 20, FLOOR]], 5, { line: '#7A1520' }); } });
  parquet(g, FLOOR);
  // the height chart
  const x0 = 300, x1 = 410;
  shape(R(x0, cmY(195), x1 - x0, 195 * PXCM), { fill: '#FFF8E6', lw: 6 });
  for (let cm = 0; cm <= 195; cm += 5) { const y = cmY(cm), big = cm % 10 === 0; stroke([[x1 - (big ? 44 : 24), y], [x1, y]], big ? 4 : 3); }
  for (const [cm, lab] of [[152.4, `5'0"`], [167.6, `5'6"`], [182.9, `6'0"`]]) { stroke([[x0, cmY(cm)], [x0 + 40, cmY(cm)]], 5, { line: '#C8352B' }); T.text(lab, x0 - 64, cmY(cm), { font: '40px Limelight', fill: '#7B2B33' }); }
  if (o.avg > 0) {   // average man c. 1800
    const y = cmY(165), w = 700 * o.avg;
    for (let x = x0; x < x0 + w; x += 40) stroke([[x, y], [x + 22, y]], 6, { line: '#2B4FA2' });
    if (o.avg > .9) { shape(rr(800, y + 30, 230, 92, 18), { fill: '#2B4FA2', lw: 5 }); T.text('AVERAGE MAN', 915, y + 60, { font: '30px Limelight', fill: '#FFFDF8' }); T.text('IN 1800', 915, y + 96, { font: '30px Limelight', fill: '#FFFDF8' }); }
  }
}

// ——— a schoolroom chalkboard for the two inches ———
export function board(g, t) {
  shape(R(-300, -300, 1680, 1900), { fill: grad(g, 0, FLOOR, [[0, '#C9D9D3'], [1, '#AFC4BC']]), stroke: false });
  shape(R(-300, FLOOR - 200, 1680, 200), { fill: '#6B4123', lw: 6 });
  shape(rr(60, 520, 960, 700, 16), { fill: '#8A5A33', lw: 7 });
  shape(rr(86, 546, 908, 648, 8), { fill: '#2F4A3E', lw: 4, shade: () => { for (let k = 0; k < 6; k++) stroke([[120 + k * 150, 600 + (k % 3) * 160], [210 + k * 150, 590 + (k % 3) * 160]], 3, { line: '#3D5C4E', alpha: .6 }); } });
  shape(R(80, 1200, 920, 24), { fill: '#6B4123', lw: 5 });
  shape(rr(300, 1186, 60, 16, 4), { fill: '#FFFDF8', lw: 3 });
  parquet(g, FLOOR);
}

// ——— a London print shop, 1803 ———
export function studio(g, t) {
  shape(R(-300, -300, 1680, 1900), { fill: grad(g, 0, FLOOR, [[0, '#9FB7A0'], [1, '#7E9C82']]), stroke: false });
  // window with rainy London
  shape(rr(620, 300, 360, 420, 10), { fill: '#6B4123', lw: 6 });
  shape(R(644, 324, 312, 372), { fill: grad(g, 324, 696, [[0, '#9AA8B5'], [1, '#C9D2D8']]), lw: 4, shade: () => {
    for (const [x, w, h] of [[660, 60, 160], [730, 80, 220], [820, 50, 140], [880, 70, 260]]) shape(R(x, 696 - h, w, h), { fill: '#6F7A86', stroke: false });
    shape(R(744, 696 - 260, 10, 40), { fill: '#6F7A86', stroke: false });
    for (let k = 0; k < 10; k++) { const x = 650 + ((k * 73 + t * 260) % 300), y = 330 + ((k * 131 + t * 520) % 360); stroke([[x, y], [x - 6, y + 22]], 2, { line: '#E6ECEF' }); }
  } });
  stroke([[800, 324], [800, 696]], 6, { line: '#6B4123' }); stroke([[644, 510], [956, 510]], 6, { line: '#6B4123' });
  T.text('LONDON 1803', 800, 260, { font: '46px Limelight', fill: '#2E3A30' });
  // prints pinned on the wall
  for (const [x, y, r] of [[120, 420, -.06], [300, 470, .05]]) { T.push(); T.translate(x, y); T.rotate(r); shape(R(-70, -90, 140, 180), { fill: '#F2E8D0', lw: 4, shade: () => { stroke([[-40, -30], [40, -30]], 3); stroke([[-40, 10], [30, 10]], 3); stroke([[-40, 50], [36, 50]], 3); } }); T.pop(); T.dot(x, y - 80, 7, '#C8352B'); }
  parquet(g, FLOOR);
}
export const EASEL = { x0: 150, x1: 650, y0: 760, y1: 1260 };
export function easel(g, t) {
  const E = EASEL;
  for (const [a, b] of [[[250, 700], [160, FLOOR]], [[550, 700], [640, FLOOR]], [[400, 700], [400, FLOOR - 20]]]) stroke([a, b], 14, { line: '#7A4A26' });
  shape(R(E.x0 - 14, E.y0 - 14, E.x1 - E.x0 + 28, E.y1 - E.y0 + 28), { fill: '#9A6235', lw: 6 });
  shape(R(E.x0, E.y0, E.x1 - E.x0, E.y1 - E.y0), { fill: '#FBF3DE', lw: 4 });
  shape(R(E.x0 - 30, E.y1 + 10, E.x1 - E.x0 + 60, 26), { fill: '#7A4A26', lw: 5 });
}

// ——— the Imperial Guard on parade ———
export function parade(g, t) {
  shape(R(-400, -600, 1880, 2000), { fill: grad(g, -200, 1300, [[0, '#7FB2E0'], [1, '#E6F0F2']]), stroke: false });
  for (const [cx, w, a] of [[200, 260, .85], [800, 220, .7]]) shape(spline([[cx - w, 300], [cx - w * .4, 260], [cx, 280], [cx + w * .5, 250], [cx + w, 300], [cx + w * .3, 320], [cx - w * .5, 325]], true, 6), { fill: '#FFFFFF', stroke: false, alpha: a });
  // tents and flags in the distance
  for (const x of [-200, 80, 380, 700, 1000, 1280]) shape([[x - 90, 1250], [x, 1110], [x + 90, 1250]], { fill: '#EFE6D2', lw: 5, shade: () => shape([[x, 1110], [x + 12, 1250], [x - 12, 1250]], { fill: '#C9BFA8', stroke: false }) });
  for (const x of [-60, 560, 1150]) { stroke([[x, 1250], [x, 980]], 6, { line: '#5C3519' }); const w = Math.sin(t * 4 + x) * 8;
    [['#2B4FA2', 0], ['#FFFDF8', 1], ['#C8352B', 2]].forEach(([c, i]) => shape([[x + i * 40, 986 + w * i / 3], [x + (i + 1) * 40, 986 + w * (i + 1) / 3], [x + (i + 1) * 40, 1066 + w * (i + 1) / 3], [x + i * 40, 1066 + w * i / 3]], { fill: c, lw: 4 })); }
  shape(R(-400, 1250, 1880, 900), { fill: grad(g, 1250, 2100, [[0, '#9BB463'], [1, '#6E8C3F']]), stroke: false });
  shape(R(-400, 1430, 1880, 300), { fill: '#C9B48A', stroke: false, alpha: .85 });
}
