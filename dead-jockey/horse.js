// horse.js — a galloping cartoon racehorse with an optional rider, drawn on one 1024×1024 canvas (4 m × 4 m, ground at y 1000).
// p: { run (gallop phase; null = standing), jump 0…1 (legs tucked, lifted), tilt (rad, nose up +), col, mane, cloth, num, head (0 = up, 1 = low), tongue,
//      rider: { c (person cfg), p (person pose), s (scale), dx, dy, roll } }
import { drawPerson, INK } from './engine/stick.js';
import * as TX from './engine/tex.js';

const RC = TX.canvas(512, 1024, () => {}), RG = RC.getContext('2d');
const seg = (g, pts, w, col) => { g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = w + 12; g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.stroke(); g.strokeStyle = col; g.lineWidth = w; g.stroke(); };

function leg(g, root, ph, fore, col, jump) {
  const s = Math.sin(ph), lift = Math.max(0, Math.cos(ph));
  let a1 = s * .6, bend = lift * 1.3;
  if (jump) { a1 = fore ? 1.25 * jump + a1 * (1 - jump) : -.9 * jump + a1 * (1 - jump); bend = fore ? 2.2 * jump + bend * (1 - jump) : .25 * jump + bend * (1 - jump); }
  const L1 = 135, L2 = 140, knee = [root[0] + Math.sin(a1) * L1, root[1] + Math.cos(a1) * L1];
  const a2 = a1 + (fore ? -bend : bend), hoof = [knee[0] + Math.sin(a2) * L2, knee[1] + Math.cos(a2) * L2];
  seg(g, [root, knee, hoof], 30, col);
  g.fillStyle = INK; g.beginPath(); g.ellipse(hoof[0] + 6, hoof[1] + 2, 20, 12, a2, 0, 7); g.fill();
}

export function drawHorse(g, p) {
  g.clearRect(0, 0, 1024, 1024); g.save(); g.translate(512, 1000); g.scale(p.flip ? -1 : 1, 1);
  const run = p.run, ph = run ?? 0, amp = run == null ? 0 : 1, jump = p.jump ?? 0, col = p.col ?? '#8a4a24', dark = p.dark ?? '#5e3016', mane = p.mane ?? '#1b1714';
  const bob = -Math.abs(Math.sin(ph)) * 16 * amp - jump * 270;
  g.translate(0, bob); g.rotate(-(p.tilt ?? 0) + Math.sin(ph * 2) * .02 * amp);
  const P = run == null ? [0, 0, 0, 0] : [0, .5, 2.4, 2.9];   // rotary gallop: hind pair, then fore pair
  const hip = [-150, -275], sho = [140, -270];
  // far legs (darker)
  leg(g, [hip[0] + 14, hip[1]], ph + P[1], false, dark, jump); leg(g, [sho[0] + 14, sho[1]], ph + P[3], true, dark, jump);
  // tail
  const tw = Math.sin(ph * 2) * 20 * amp;
  g.strokeStyle = INK; g.lineWidth = 34; g.lineCap = 'round'; g.beginPath(); g.moveTo(-228, -335); g.quadraticCurveTo(-310, -330 + tw, -335, -230 + tw); g.stroke();
  g.strokeStyle = mane; g.lineWidth = 22; g.stroke();
  // body
  g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 8;
  g.beginPath(); g.ellipse(-5, -320, 240, 92, 0, 0, 7); g.fill(); g.stroke();
  // neck + head (head lowers with p.head)
  const hd = p.head ?? 0, nb = Math.sin(ph * 2 + .6) * 12 * amp;
  const hx = 330 + hd * 40, hy = -500 + hd * 140 + nb;
  g.beginPath(); g.moveTo(130, -390); g.quadraticCurveTo(250, -470 + hd * 80, hx - 30, hy - 30); g.lineTo(hx + 20, hy + 40); g.quadraticCurveTo(250, -330 + hd * 60, 200, -260); g.closePath(); g.fill(); g.stroke();
  g.save(); g.translate(hx, hy); g.rotate(.55 + hd * .25);
  g.beginPath(); g.moveTo(-40, -36); g.quadraticCurveTo(40, -54, 120, -24); g.quadraticCurveTo(140, 4, 116, 30); g.quadraticCurveTo(40, 40, -40, 40); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.ellipse(112, -4, 8, 5, 0, 0, 7); g.fill();   // nostril
  g.fillStyle = '#fff'; g.beginPath(); g.ellipse(14, -16, 15, 13, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(19, -15, 7, 0, 7); g.fill();
  if (p.blaze) { g.fillStyle = '#f4efe6'; g.beginPath(); g.ellipse(70, -34, 40, 8, -.15, 0, 7); g.fill(); }
  if (p.tongue) { g.fillStyle = '#e86a7a'; g.beginPath(); g.ellipse(96, 44, 14, 22, .3, 0, 7); g.fill(); g.stroke(); }
  g.fillStyle = col; g.beginPath(); g.moveTo(-30, -30); g.lineTo(-44, -90); g.lineTo(-6, -40); g.closePath(); g.fill(); g.stroke();   // ear
  g.restore();
  // mane along the neck
  g.strokeStyle = mane; g.lineWidth = 14; for (let i = 0; i < 7; i++) { const u = i / 6, x = 150 + u * (hx - 175), y = -405 + u * (hy + 375) - 30 * Math.sin(u * 3) ; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 30 - tw * .5, y + 22); g.stroke(); }
  // saddle cloth with number, saddle
  if (p.cloth) { g.fillStyle = p.cloth; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.roundRect(-110, -395, 150, 120, 12); g.fill(); g.stroke();
    if (p.num != null) { g.fillStyle = '#fff'; g.font = '900 84px "Inter Display", sans-serif'; g.textAlign = 'center'; g.fillText(String(p.num), -35, -305); } }
  g.fillStyle = '#4a2a16'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.ellipse(-30, -405, 72, 20, 0, Math.PI, 0); g.fill(); g.stroke();
  // near legs
  leg(g, hip, ph + P[0], false, col, jump); leg(g, sho, ph + P[2], true, col, jump);
  // reins
  if (p.rider) { g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(hx + 50, hy + 10); g.lineTo(60, -470); g.stroke(); }
  // the rider, drawn on its own canvas and placed so the hip sits on the saddle
  if (p.rider) { const r = p.rider, s = r.s ?? .72; drawPerson(RG, r.c, r.p);
    g.save(); g.translate(-30 + (r.dx ?? 0), -400 + (r.dy ?? 0)); g.rotate(r.roll ?? 0); g.scale(s, s); g.drawImage(RC, -256, -990); g.restore(); }
  g.restore();
}
