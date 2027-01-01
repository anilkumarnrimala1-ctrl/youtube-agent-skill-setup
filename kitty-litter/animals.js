// animals.js — a standing dog and a sitting calico cat, flat cartoon cut-outs like the people (512×512 canvas, feet at y 500, facing right unless flip).
// dog p: { col, col2 (ear/spots), ears 'flop'|'bat', snout 'long'|'flat', walk (phase), wag (phase), bark 0…1, tongue, sash (colour), happy, look, flip, bob }
// cat p: { cap, tag, bow 0…1, meow 0…1, blink, tail (phase), happy, flip, bob }
import { Flat, PPM } from './engine/stick.js';
const INK = '#1b1714';
const fillStroke = (g, col, w = 6) => { g.fillStyle = col; g.fill(); g.lineWidth = w; g.strokeStyle = INK; g.stroke(); };
export const pet = (S, s = 1.4) => new Flat(S, { w: s, h: s, px: [512, 512], foot: 12 / 512 * s });

export function drawDog(g, p) {
  g.clearRect(0, 0, 512, 512); g.save(); g.translate(256, 500 + (p.bob ?? 0)); g.scale(p.flip ? -1 : 1, 1); g.lineJoin = 'round'; g.lineCap = 'round';
  const col = p.col ?? '#c08850', c2 = p.col2 ?? '#7a4a28', wk = p.walk, by = -150, flat = p.snout === 'flat';
  // legs (back pair darker)
  for (const [x, ph, back] of [[-70, 0, 1], [60, Math.PI, 1], [-50, Math.PI, 0], [80, 0, 0]]) {
    const s = wk != null ? Math.sin(wk + ph) * 22 : 0; g.lineWidth = 30; g.strokeStyle = INK; g.beginPath(); g.moveTo(x, by + 20); g.lineTo(x + s, -10); g.stroke();
    g.lineWidth = 19; g.strokeStyle = back ? c2 : col; g.stroke(); }
  // tail
  const wag = p.wag != null ? Math.sin(p.wag * 14) * .5 : 0; g.save(); g.translate(-105, by - 20); g.rotate(-.9 + wag);
  g.lineWidth = 20; g.strokeStyle = INK; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-30, -40, -20, flat ? -40 : -80); g.stroke(); g.lineWidth = 10; g.strokeStyle = col; g.stroke(); g.restore();
  // body
  g.beginPath(); g.ellipse(0, by, 125, flat ? 66 : 58, 0, 0, 7); fillStroke(g, col);
  if (!flat) { g.beginPath(); g.ellipse(-30, by - 25, 40, 22, .2, 0, 7); g.fillStyle = c2; g.fill(); }
  if (p.sash) { g.save(); g.beginPath(); g.ellipse(0, by, 125, flat ? 66 : 58, 0, 0, 7); g.clip(); g.fillStyle = p.sash; g.beginPath(); g.moveTo(40, by - 80); g.lineTo(80, by - 80); g.lineTo(10, by + 80); g.lineTo(-30, by + 80); g.closePath(); g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
    g.fillStyle = '#ffd84a'; g.beginPath(); g.arc(30, by + 6, 15, 0, 7); g.fill(); g.stroke(); g.restore(); }
  // head
  const hx = 120, hy = by - 70 + (p.bark ? -p.bark * 8 : 0), hr = flat ? 62 : 52;
  if (p.ears === 'bat') for (const [dx, a] of [[-30, -.35], [10, .15]]) { g.save(); g.translate(hx + dx, hy - hr + 14); g.rotate(a); g.beginPath(); g.moveTo(-22, 10); g.lineTo(0, -58); g.lineTo(22, 10); g.closePath(); fillStroke(g, col); g.beginPath(); g.moveTo(-10, 4); g.lineTo(0, -38); g.lineTo(10, 4); g.closePath(); g.fillStyle = '#e8a0a0'; g.fill(); g.restore(); }
  g.beginPath(); g.arc(hx, hy, hr, 0, 7); fillStroke(g, col);
  // snout + nose + mouth
  if (flat) { g.beginPath(); g.ellipse(hx + 42, hy + 18, 30, 24, 0, 0, 7); fillStroke(g, '#e8d8c0', 5); g.fillStyle = INK; g.beginPath(); g.ellipse(hx + 58, hy + 6, 12, 9, 0, 0, 7); g.fill(); }
  else { g.beginPath(); g.ellipse(hx + 52, hy + 14, 42, 24, .1, 0, 7); fillStroke(g, col); g.fillStyle = INK; g.beginPath(); g.ellipse(hx + 92, hy + 6, 13, 10, 0, 0, 7); g.fill(); }
  const mx = hx + (flat ? 46 : 60), my = hy + (flat ? 34 : 32);
  if (p.bark) { g.fillStyle = '#7a1a1a'; g.beginPath(); g.ellipse(mx, my + 6, 18, 8 + p.bark * 14, 0, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); }
  else { g.lineWidth = 5; g.strokeStyle = INK; g.beginPath(); g.arc(mx, my - 4, 14, .3, 2.6); g.stroke(); }
  if (p.tongue) { g.fillStyle = '#e86a7a'; g.beginPath(); g.ellipse(mx + 2, my + 20, 11, 18, 0, 0, 7); g.fill(); g.lineWidth = 4; g.stroke(); }
  // eye
  if (p.happy) { g.lineWidth = 6; g.beginPath(); g.arc(hx + 14, hy - 8, 11, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
  else { g.fillStyle = INK; g.beginPath(); g.ellipse(hx + 16 + (p.look ?? 0) * 4, hy - 10, 9, 12, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(hx + 19, hy - 14, 3, 0, 7); g.fill(); }
  if (p.ears !== 'bat') { g.save(); g.translate(hx - 22, hy - 30); g.rotate(.35 + (p.bark ? -.3 : 0)); g.beginPath(); g.ellipse(0, 30, 20, 44, 0, 0, 7); fillStroke(g, c2); g.restore(); }
  g.restore();
}

export function drawCat(g, p) {
  g.clearRect(0, 0, 512, 512); g.save(); g.translate(256, 500 + (p.bob ?? 0)); g.scale(p.flip ? -1 : 1, 1); g.lineJoin = 'round'; g.lineCap = 'round';
  const W = '#fbf8f0', O = '#e89040', B = '#2a2420', bow = p.bow ?? 0;
  // tail curling round the feet
  const tw = Math.sin((p.tail ?? 0) * 2) * 18; g.lineWidth = 26; g.strokeStyle = INK; g.beginPath(); g.moveTo(-60, -30); g.quadraticCurveTo(-130, -20 + tw, -110, -110 + tw); g.stroke(); g.lineWidth = 14; g.strokeStyle = O; g.stroke();
  // sitting body (pear) with calico patches
  const body = () => { g.beginPath(); g.moveTo(-70, 0); g.bezierCurveTo(-100, -80, -60, -190, 0, -200); g.bezierCurveTo(60, -190, 90, -80, 70, 0); g.closePath(); };
  body(); fillStroke(g, W); g.save(); body(); g.clip(); g.fillStyle = O; g.beginPath(); g.ellipse(-60, -110, 50, 60, .3, 0, 7); g.fill(); g.fillStyle = B; g.beginPath(); g.ellipse(-50, -30, 40, 30, 0, 0, 7); g.fill(); g.restore(); body(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  // front paws
  for (const x of [10, 45]) { g.beginPath(); g.ellipse(x, -8, 20, 12, 0, 0, 7); fillStroke(g, W, 5); }
  // gold name tag on a collar
  if (p.tag) { g.lineWidth = 8; g.strokeStyle = '#c8302a'; g.beginPath(); g.moveTo(-20, -190); g.quadraticCurveTo(20, -170, 55, -188); g.stroke(); g.beginPath(); g.roundRect(4, -182, 40, 30, 5); fillStroke(g, '#f2c43a', 4); g.fillStyle = INK; g.font = '900 16px "Inter Display"'; g.textAlign = 'center'; g.fillText('TAMA', 24, -162); }
  // head
  g.save(); g.translate(14, -230); g.rotate(bow * .45); g.translate(bow * 20, bow * 20);
  for (const [x, col] of [[-42, O], [40, B]]) { g.beginPath(); g.moveTo(x - 22, -30); g.lineTo(x, -86); g.lineTo(x + 22, -30); g.closePath(); fillStroke(g, col); g.fillStyle = '#e8a0a0'; g.beginPath(); g.moveTo(x - 10, -36); g.lineTo(x, -66); g.lineTo(x + 10, -36); g.closePath(); g.fill(); }
  const head = () => { g.beginPath(); g.ellipse(0, 0, 70, 58, 0, 0, 7); };
  head(); fillStroke(g, W); g.save(); head(); g.clip(); g.fillStyle = O; g.beginPath(); g.ellipse(-50, -30, 40, 40, 0, 0, 7); g.fill(); g.fillStyle = B; g.beginPath(); g.ellipse(52, -34, 36, 34, 0, 0, 7); g.fill(); g.restore(); head(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  // eyes
  g.fillStyle = INK; g.strokeStyle = INK; g.lineWidth = 6;
  for (const x of [-24, 28]) { if (p.blink || p.happy) { g.beginPath(); g.arc(x, 2, 11, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } else { g.beginPath(); g.ellipse(x, -2, 9, 13, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 3, -6, 3, 0, 7); g.fill(); g.fillStyle = INK; } }
  g.fillStyle = '#e8808a'; g.beginPath(); g.moveTo(-6, 14); g.lineTo(6, 14); g.lineTo(0, 22); g.closePath(); g.fill();
  if (p.meow) { g.fillStyle = '#7a1a1a'; g.beginPath(); g.ellipse(0, 34, 10, 4 + p.meow * 10, 0, 0, 7); g.fill(); g.lineWidth = 4; g.stroke(); }
  else { g.lineWidth = 4; g.beginPath(); g.arc(-7, 24, 7, .2, 2.8); g.arc(7, 24, 7, .3, 2.9); g.stroke(); }
  g.lineWidth = 3; for (const s of [-1, 1]) for (const k of [-1, 0, 1]) { g.beginPath(); g.moveTo(s * 30, 22 + k * 6); g.lineTo(s * 78, 16 + k * 12); g.stroke(); }
  // stationmaster cap: navy, gold band and badge, black peak
  if (p.cap) { g.save(); g.translate(0, -52); g.rotate(-.08);
    g.beginPath(); g.moveTo(-58, 6); g.lineTo(-66, -34); g.quadraticCurveTo(0, -60, 66, -34); g.lineTo(58, 6); g.closePath(); fillStroke(g, '#1f2e5a');
    g.fillStyle = '#e8b830'; g.fillRect(-58, -8, 116, 12); g.beginPath(); g.arc(0, -26, 11, 0, 7); g.fill(); g.lineWidth = 4; g.stroke();
    g.beginPath(); g.ellipse(14, 10, 52, 10, .05, 0, Math.PI); fillStroke(g, '#111', 4); g.restore(); }
  g.restore(); g.restore();
}
