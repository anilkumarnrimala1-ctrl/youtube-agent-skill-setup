// sets.js — painted backgrounds (world coords = 1080×1920 frame at camera zoom 1): fjord longship, 1876 opera backstage, longhouse door
import * as T from './toon.js';
import { C, helmet } from './viking.js';
const { shape, stroke, ell, arc, spline, rr, push, pop, translate, rotate, scale } = T;
const TAU = Math.PI * 2;

function grad(g, y0, y1, stops) {
  const m = T.getM(), gr = g.createLinearGradient(0, m[3] * y0 + m[5], 0, m[3] * y1 + m[5]);
  stops.forEach(([o, c]) => gr.addColorStop(o, c)); return gr;
}
const R = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];

// ——— fjord + longship prow ———
export function prow(g, t) {
  shape(R(-200, -200, 1480, 1400), { fill: grad(g, 0, 1160, [[0, '#7FB8E2'], [1, '#EAF3F4']]), stroke: false });
  shape(ell(860, 330, 90, 90, 30), { fill: '#FFF4D2', stroke: false, alpha: .9 });
  for (const [cx, w, a] of [[220, 300, .8], [700, 260, .6]]) shape(spline([[cx - w, 420], [cx - w * .4, 380], [cx, 400], [cx + w * .5, 370], [cx + w, 420], [cx + w * .3, 440], [cx - w * .5, 445]], true, 6), { fill: '#FFFFFF', stroke: false, alpha: a });
  // mountains, two layers, snow caps
  shape([[-200, 1160], [-60, 760], [120, 900], [300, 640], [520, 920], [700, 700], [920, 900], [1100, 690], [1280, 1160]], { fill: '#6E90AB', stroke: false });
  for (const [x, y] of [[300, 640], [700, 700], [1100, 690]]) shape([[x - 70, y + 90], [x, y], [x + 70, y + 90], [x + 30, y + 70], [x, y + 96], [x - 30, y + 74]], { fill: '#F3F6F8', stroke: false });
  shape([[-200, 1160], [0, 930], [200, 1060], [420, 900], [640, 1080], [860, 960], [1060, 1080], [1280, 1000], [1280, 1160]], { fill: '#4C7A68', stroke: false });
  // water
  shape(R(-200, 1150, 1480, 900), { fill: grad(g, 1150, 1920, [[0, '#3F7EA6'], [1, '#1E4D6B']]), stroke: false });
  for (let i = 0; i < 9; i++) { const y = 1190 + i * 80, ph = t * 1.6 + i; stroke(Array.from({ length: 13 }, (_, k) => [-100 + k * 110, y + Math.sin(ph + k * .9) * 8]), 3, { line: '#8CC0DE' }); }
  // sail and mast (left, behind)
  shape(R(150, 260, 26, 1240), { fill: C.brown, lw: 6 });
  const sail = [[-60, 360], [330, 340], [350, 720], [330, 1100], [-60, 1120]];
  shape(sail, { fill: '#F1E9DA', lw: 6, shade: () => { for (let x = -60; x < 360; x += 90) shape(R(x, 300, 45, 860), { fill: '#C2392C', stroke: false }); } });
  // hull with planks and shields
  const hull = [[-200, 1470], [930, 1470], [1040, 1420], [1020, 1560], [900, 1720], [-200, 1760]];
  shape(hull, { fill: C.brown, lw: 7, shade: () => { for (let k = 0; k < 5; k++) stroke([[-200, 1520 + k * 50], [1000, 1500 + k * 46]], 4, { line: C.brownS }); } });
  shape(R(-200, 1448, 1140, 30), { fill: '#9A6235', lw: 6 });
  for (let k = 0; k < 8; k++) { const x = -40 + k * 125; shape(ell(x, 1500, 46, 46, 24), { fill: k % 2 ? '#E2B33C' : '#B5362B', lw: 6 }); shape(ell(x, 1500, 12, 12, 12), { fill: C.ironL, lw: 4 }); }
  // dragon-head prow
  shape(spline([[900, 1480], [1000, 1380], [1030, 1200], [990, 1060], [1050, 960], [1150, 980], [1110, 1060], [1060, 1080], [1080, 1220], [1060, 1420], [980, 1500]], true, 6), { fill: '#9A6235', lw: 7, shade: () => { for (let k = 0; k < 5; k++) stroke([[1000 + k * 6, 1440 - k * 90], [1060 + k * 4, 1420 - k * 90]], 4, { line: C.brownS }); } });
  shape(ell(1078, 1000, 10, 12, 12), { fill: C.ink, stroke: false });
  stroke([[1110, 1040], [1150, 1040]], 5);
}

// ——— 1876 opera backstage ———
export function opera(g, t, o = {}) {
  shape(R(-200, -200, 1480, 1700), { fill: grad(g, 0, 1450, [[0, '#4A1420'], [1, '#2A0A12']]), stroke: false });
  for (let x = -40; x < 1120; x += 120) shape(spline([[x, 0], [x + 60, 0], [x + 70, 1450], [x - 10, 1450]], true, 4), { fill: '#6E1B2B', stroke: false, alpha: .55 });
  // gas lamps with warm glow
  for (const lx of [150, 930]) {
    const m = T.getM(), cx = m[0] * lx + m[4], cy = m[3] * 640 + m[5], gr = g.createRadialGradient(cx, cy, 10, cx, cy, 330 * m[0]);
    gr.addColorStop(0, 'rgba(255,214,140,.75)'); gr.addColorStop(1, 'rgba(255,190,110,0)');
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = gr; g.fillRect(cx - 400, cy - 400, 800, 800);
    shape(R(lx - 8, 660, 16, 70), { fill: '#C9A14A', lw: 5 }); shape(spline([[lx - 30, 600], [lx + 30, 600], [lx + 22, 660], [lx - 22, 660]], true, 4), { fill: '#FFE7A8', lw: 5 });
  }
  // framed poster: the clue
  shape(R(390, 380, 300, 400), { fill: '#C9A14A', lw: 6 });
  shape(R(412, 402, 256, 356), { fill: '#EFE3C5', lw: 4, shade: () => helmet('horn', 540, 590, 0, 1.05) });
  T.text('DER RING', 540, 470, { font: '38px Limelight', fill: '#5E1627' });
  T.text('1876', 540, 700, { font: '52px Limelight', fill: '#5E1627' });
  // floor
  shape(R(-200, 1450, 1480, 600), { fill: grad(g, 1450, 1920, [[0, '#8A5A33'], [1, '#5E3A1F']]), stroke: false });
  for (let k = 0; k < 6; k++) stroke([[-200, 1500 + k * 80], [1280, 1500 + k * 80]], 3, { line: '#5E3A1F' });
  // table and helmet stand
  shape(R(140, 1290, 640, 34), { fill: '#6B4123', lw: 6 }); shape(R(170, 1324, 26, 176), { fill: '#6B4123', lw: 5 }); shape(R(724, 1324, 26, 176), { fill: '#6B4123', lw: 5 });
  shape(R(392, 1190, 26, 100), { fill: '#9A6235', lw: 5 }); shape(ell(405, 1290, 50, 10, 16), { fill: '#9A6235', lw: 5 });
  // glue pot
  shape(rr(600, 1230, 70, 60, 10), { fill: '#B9B2A2', lw: 5 }); stroke([[640, 1230], [680, 1170]], 6, { line: C.brown });
}

// ——— longhouse with a low door ———
export const DOOR = { x0: 660, x1: 860, top: 900, base: 1500 };
export function longhouse(g, t) {
  shape(R(-200, -200, 1480, 900), { fill: grad(g, 0, 700, [[0, '#86BDE3'], [1, '#E8F2F3']]), stroke: false });
  shape([[-200, 700], [100, 560], [400, 640], [700, 540], [1000, 620], [1280, 560], [1280, 700]], { fill: '#6C9A74', stroke: false });
  // turf roof
  shape(spline([[-200, 720], [-200, 470], [200, 430], [540, 410], [880, 430], [1280, 470], [1280, 720]], true, 6), { fill: '#5C8F3F', lw: 7, shade: () => { for (let k = 0; k < 14; k++) stroke([[-160 + k * 100, 470], [-150 + k * 100, 440]], 4, { line: '#3F6E2A' }); } });
  // plank wall
  shape(R(-200, 700, 1480, 800), { fill: '#8B5A33', lw: 6, shade: () => { for (let x = -200; x < 1280; x += 70) stroke([[x, 700], [x, 1500]], 4, { line: C.brownS }); } });
  shape(R(-200, 700, 1480, 40), { fill: '#6B4123', lw: 6 });
  // door frame and dark opening
  const D = DOOR;
  shape(R(D.x0 - 28, D.top - 30, D.x1 - D.x0 + 56, D.base - D.top + 30), { fill: '#6B4123', lw: 6 });
  shape(R(D.x0, D.top, D.x1 - D.x0, D.base - D.top), { fill: '#1E140E', lw: 6 });
  // ground
  shape(R(-200, 1500, 1480, 600), { fill: grad(g, 1500, 1920, [[0, '#7DA84F'], [1, '#557C33']]), stroke: false });
  shape([[560, 1500], [960, 1500], [1100, 1920], [420, 1920]], { fill: '#B69469', stroke: false, alpha: .8 });
  for (let k = 0; k < 18; k++) { const x = hashx(k) * 1080, y = 1560 + hashx(k + 9) * 340; stroke([[x, y], [x - 6, y - 18]], 3, { line: '#3F6E2A' }); stroke([[x, y], [x + 7, y - 16]], 3, { line: '#3F6E2A' }); }
  // barrel
  shape(spline([[220, 1340], [380, 1340], [392, 1420], [380, 1500], [220, 1500], [208, 1420]], true, 5), { fill: '#9A6235', lw: 6, shade: () => { for (const y of [1370, 1470]) stroke([[200, y], [400, y]], 7, { line: C.ironS }); } });
}
// the wall in front of someone walking through the door (drawn over them)
export function wallFront(g) {
  const D = DOOR;
  push();
  shape([[-200, 700], [1280, 700], [1280, 1500], [D.x1, 1500], [D.x1, D.top], [D.x0, D.top], [D.x0, 1500], [-200, 1500]], { fill: '#8B5A33', lw: 6, shade: () => { for (let x = -200; x < 1280; x += 70) if (x < D.x0 || x > D.x1) stroke([[x, 700], [x, 1500]], 4, { line: C.brownS }); } });
  shape(R(-200, 700, 1480, 40), { fill: '#6B4123', lw: 6 });
  shape([[D.x0 - 28, D.top - 30], [D.x1 + 28, D.top - 30], [D.x1 + 28, 1500], [D.x1, 1500], [D.x1, D.top], [D.x0, D.top], [D.x0, 1500], [D.x0 - 28, 1500]], { fill: '#6B4123', lw: 6 });
  pop();
}
const hashx = k => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
