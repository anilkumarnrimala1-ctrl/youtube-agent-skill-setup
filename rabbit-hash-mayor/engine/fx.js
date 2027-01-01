// fx.js — transitions, mood grading and in-world signs, drawn on the 2D overlay canvas (ov) after S.composer.render().
// Lessons from top history Shorts: never hard-cut (a foreground object wipes past, or the frame whip-blurs), give each beat
// its own light (golden, night, storm, neon), and put the facts on signs and papers inside the world.
import * as TX from './tex.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// wipe: a foreground object sweeps across the frame, fully covering it at tc (put the cut at tc). kind: trunk | planks | pillar | dark
export function wipe(g, t, tc, kind = 'trunk', { dur = .5, dir = 1, W = 1080, H = 1920 } = {}) {
  const u = (t - tc) / dur + .5; if (u <= 0 || u >= 1) return;
  const w = W * 1.35, x = dir > 0 ? W - u * (W + w) : -w + u * (W + w);   // at u = .5 it spans [-.175W, 1.175W]
  g.save(); g.translate(x, 0);
  if (kind === 'dark') { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.25, '#000'); gr.addColorStop(.75, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, H); }
  else {
    const P = { trunk: ['#6a4a2e', '#4a321e', '#8a6a44'], planks: ['#9a6a3a', '#6e4826', '#b8844a'], pillar: ['#cfc6b4', '#9c9484', '#e8e0d0'] }[kind] ?? ['#555', '#333', '#777'];
    const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, P[1]); gr.addColorStop(.35, P[2]); gr.addColorStop(.7, P[0]); gr.addColorStop(1, P[1]);
    g.fillStyle = gr; g.fillRect(0, 0, w, H);
    g.globalAlpha = .35; g.strokeStyle = P[1]; g.lineWidth = 10;
    if (kind === 'planks') for (let k = 1; k < 9; k++) { g.beginPath(); g.moveTo(0, k * H / 9); g.lineTo(w, k * H / 9); g.stroke(); }
    else for (let k = 0; k < 14; k++) { const sx = (k * 97) % w; g.beginPath(); g.moveTo(sx, 0); g.bezierCurveTo(sx + 30, H * .3, sx - 30, H * .6, sx + 10, H); g.stroke(); }
    g.globalAlpha = 1;
    if (kind === 'trunk') { g.fillStyle = '#5f8a3a'; g.strokeStyle = '#2f4a1e'; g.lineWidth = 6; for (let k = 0; k < 7; k++) { g.beginPath(); g.ellipse(w * (k % 2 ? .08 : .92), 200 + k * 250, 70, 48, k, 0, 7); g.fill(); g.stroke(); } }
    g.lineWidth = 14; g.strokeStyle = '#1b1714'; g.beginPath(); g.moveTo(4, 0); g.lineTo(4, H); g.moveTo(w - 4, 0); g.lineTo(w - 4, H); g.stroke();
  }
  g.restore();
}

// whip: smear the rendered frame sideways around tc (a whip pan). src = S.renderer.domElement.
export function whip(g, src, t, tc, { dur = .3, dir = 1 } = {}) {
  const u = 1 - Math.abs((t - tc) / (dur / 2)); if (u <= 0) return;
  const d = u * u * 160 * dir; g.save();
  for (let k = 1; k <= 6; k++) { g.globalAlpha = .22 * u; g.drawImage(src, d * k / 6, 0); g.drawImage(src, -d * k / 6, 0); }
  g.restore();
}

// mood grade + vignette over the whole frame. name: day | golden | dusk | night | storm | neon | interior | memory. k fades it in (0..1).
const MOODS = {   // kept light: a grade should warm or cool the frame, never wash out its contrast
  day: { tint: null, vig: .22 },
  sunny: { tint: null, vig: .12 },   // bright, saturated cartoon daylight
  golden: { tint: ['#ff9a40', 'soft-light', .3], glow: ['#ffc070', .07], vig: .35 },
  dusk: { tint: ['#c05a8a', 'soft-light', .25], glow: ['#ff8a5a', .06], vig: .4 },
  night: { tint: ['#3a4aa0', 'multiply', .38], vig: .55 },
  storm: { tint: ['#4a6a9a', 'multiply', .3], vig: .5 },
  neon: { tint: ['#8a3ac0', 'soft-light', .35], glow: ['#ff4ab0', .06], vig: .45 },
  interior: { tint: ['#ffb060', 'soft-light', .2], vig: .42 },
  memory: { tint: ['#f2d8a0', 'color', .3], vig: .6 },
};
export function mood(g, name, k = 1, { W = 1080, H = 1920 } = {}) {
  const m = MOODS[name] ?? MOODS.day; k = clamp(k); if (!k) return;
  g.save();
  if (m.tint) { g.globalCompositeOperation = m.tint[1]; g.globalAlpha = m.tint[2] * k; g.fillStyle = m.tint[0]; g.fillRect(0, 0, W, H); }
  if (m.glow) { g.globalCompositeOperation = 'screen'; g.globalAlpha = m.glow[1] * k; const gr = g.createLinearGradient(0, 0, 0, H * .6); gr.addColorStop(0, m.glow[0]); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  const gr = g.createRadialGradient(W / 2, H * .45, H * .3, W / 2, H * .45, H * .75); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${m.vig * k})`);
  g.fillStyle = gr; g.fillRect(0, 0, W, H); g.restore();
}

// signTex: a readable sign or document for the 3D set (use with TX.tex on a plane). style: board | paper | banner
export function signTex(title, { sub = '', style = 'board', w = 512, h = 256, col } = {}) {
  return TX.canvas(w, h, (g) => {
    const S = { board: ['#7a4e2a', '#f2d48a', '#3a2412'], paper: ['#f2e6c4', '#2a1f18', '#8a6a44'], banner: ['#8a1f2a', '#f2e6c4', '#3a0e14'] }[style];
    g.fillStyle = col ?? S[0]; g.strokeStyle = S[2]; g.lineWidth = 12; g.beginPath(); g.roundRect(8, 8, w - 16, h - 16, style === 'paper' ? 6 : 22); g.fill(); g.stroke();
    if (style === 'board') { g.globalAlpha = .18; g.fillStyle = '#000'; for (let y = 40; y < h; y += 46) g.fillRect(14, y, w - 28, 4); g.globalAlpha = 1; }
    if (style === 'paper') { g.strokeStyle = S[2]; g.lineWidth = 3; g.strokeRect(24, 24, w - 48, h - 48); }
    g.fillStyle = S[1]; g.textAlign = 'center'; g.textBaseline = 'middle';
    let fs = sub ? h * .3 : h * .42; g.font = `900 ${fs}px "Inter Display", serif`; const mw = g.measureText(title).width; if (mw > w - 60) { fs *= (w - 60) / mw; g.font = `900 ${fs}px "Inter Display", serif`; }
    g.fillText(title, w / 2, sub ? h * .38 : h / 2);
    if (sub) { g.font = `italic 700 ${h * .17}px serif`; g.fillText(sub, w / 2, h * .7); }
  });
}

// loopRing: the open-loop meter. A red ring with a "?" that stays open (and pulses on each new loop) until tClose, then closes into a tick.
// opens: times a new question is opened (line starts). Put it top-right, out of the captions' way.
export function loopRing(g, t, opens, tClose, { x = 960, y = 200, r = 52 } = {}) {
  if (t < opens[0]) return;
  const last = opens.filter(o => o <= t).pop(), pulse = 1 + .25 * Math.exp(-(t - last) / .15), c = clamp((t - tClose) / .5);
  g.save(); g.translate(x, y); g.scale(pulse, pulse); g.lineCap = 'round';
  g.lineWidth = 14; g.strokeStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke();
  const gap = (1 - c) * 1.1, a0 = -Math.PI / 2 + gap / 2 + t * (1 - c) * 1.2;
  g.lineWidth = 10; g.strokeStyle = c >= 1 ? '#3ad070' : '#ff3b4a'; g.beginPath(); g.arc(0, 0, r, a0, a0 + Math.PI * 2 - gap); g.stroke();
  g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.lineWidth = 8; g.font = `900 ${r * 1.1}px "Inter Display"`; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (c < 1) { g.strokeText('?', 0, 3); g.fillText('?', 0, 3); }
  else { g.strokeStyle = '#3ad070'; g.lineWidth = 12; g.beginPath(); g.moveTo(-r * .4, 0); g.lineTo(-r * .1, r * .3); g.lineTo(r * .45, -r * .35); g.stroke(); }
  g.restore();
}
