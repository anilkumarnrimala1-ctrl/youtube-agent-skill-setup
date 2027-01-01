// stick.js — flat paper stick-people in a 3D world: each actor is drawn in 2D on its own canvas every frame
// (round white head, bold ink outline, textured tunic, thin ink limbs) and shown on a camera-facing plane that takes
// the scene's light and casts a real shadow.
import * as THREE from 'three';
import * as TX from './tex.js';

export const PPM = 256;                 // canvas pixels per metre
const CW = 512, CH = 1024, FOOT = 1000; // canvas: 2 m × 4 m, feet at y = 1000
export const INK = '#1b1714';

// fabric grain, shared
let _grain = null;
function grain(g) { if (!_grain) _grain = g.createPattern(TX.canvas(128, 128, (c, w, h) => { TX.speckle(c, w, h, ['#000', '#fff'], 700, 1.6, TX.rng(3)); for (let i = 0; i < 40; i++) { c.strokeStyle = 'rgba(0,0,0,.08)'; c.lineWidth = 1; c.beginPath(); const y = i * 3.2; c.moveTo(0, y); c.lineTo(w, y + 4); c.stroke(); } }), 'repeat'); return _grain; }

function limb(g, a, b, bend, w = 9) { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  g.lineWidth = w; g.lineCap = 'round'; g.strokeStyle = INK; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(mx - dy / L * bend, my + dx / L * bend, ...b); g.stroke(); }
function outlined(g, path, fill, w = 7) { g.fillStyle = fill; path(); g.fill(); g.save(); path(); g.clip(); g.globalCompositeOperation = 'multiply'; g.fillStyle = grain(g); g.globalAlpha = .35; g.fillRect(0, 0, CW, CH); g.restore(); g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = 'round'; path(); g.stroke(); }

// costume pattern inside the tunic
function pattern(g, kind, c, x0, y0, w, h) {
  g.save();
  if (kind === 'plaid') { g.globalAlpha = .45; g.strokeStyle = c.p1 ?? '#173a1c'; g.lineWidth = 10; for (let x = x0 - 20; x < x0 + w; x += 34) { g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y0 + h); g.stroke(); } for (let y = y0; y < y0 + h; y += 34) { g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + w, y); g.stroke(); }
    g.globalAlpha = .55; g.strokeStyle = c.p2 ?? '#e0b84a'; g.lineWidth = 3; for (let x = x0 - 3; x < x0 + w; x += 34) { g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y0 + h); g.stroke(); } for (let y = y0 + 17; y < y0 + h; y += 34) { g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + w, y); g.stroke(); } }
  if (kind === 'bands') {   // segmented iron bands over the chest
    for (let y = y0 + 20, i = 0; i < 6; y += 26, i++) { g.fillStyle = i % 2 ? '#9aa3ab' : '#b9c1c8'; g.fillRect(x0, y, w, 22); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x0, y + 18, w, 4); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x0, y + 1, w, 3); }
    g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(x0 + w / 2, y0 + 20); g.lineTo(x0 + w / 2, y0 + 172); g.stroke(); }
  if (kind === 'pockets') {   // uniform: two chest pockets with flaps, buttons
    g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 4; g.fillStyle = 'rgba(0,0,0,.12)';
    for (const s of [-1, 1]) { const px = x0 + w / 2 + s * w * .22 - 24; g.fillRect(px, y0 + 70, 48, 46); g.strokeRect(px, y0 + 70, 48, 46); g.beginPath(); g.moveTo(px, y0 + 84); g.lineTo(px + 48, y0 + 84); g.stroke(); }
    g.fillStyle = '#c9a24a'; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(x0 + w / 2, y0 + 60 + k * 38, 6, 0, 7); g.fill(); } }
  if (kind === 'suit') {   // jacket with white shirt V, tie (c.tie) and lapels
    const cx = x0 + w / 2, top = y0 + 8;
    g.fillStyle = '#f4f1ea'; g.beginPath(); g.moveTo(cx - 34, top); g.lineTo(cx + 34, top); g.lineTo(cx, top + 110); g.closePath(); g.fill();
    g.fillStyle = c.tie ?? '#8a1f2a'; g.beginPath(); g.moveTo(cx - 9, top + 6); g.lineTo(cx + 9, top + 6); g.lineTo(cx + 12, top + 80); g.lineTo(cx, top + 100); g.lineTo(cx - 12, top + 80); g.closePath(); g.fill();
    g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
    g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 5; for (const s2 of [-1, 1]) { g.beginPath(); g.moveTo(cx + s2 * 36, top); g.lineTo(cx + s2 * 4, top + 118); g.stroke(); }
    g.fillStyle = 'rgba(0,0,0,.5)'; for (let k = 0; k < 2; k++) { g.beginPath(); g.arc(cx + 10, top + 140 + k * 34, 5, 0, 7); g.fill(); } }
  if (kind === 'stripes') { g.fillStyle = c.p1 ?? 'rgba(0,0,0,.18)'; for (let x = x0; x < x0 + w; x += 26) g.fillRect(x, y0, 9, h); }
  if (kind === 'check') { g.fillStyle = c.p1 ?? 'rgba(0,0,0,.2)'; for (let y = y0; y < y0 + h; y += 18) for (let x = x0 + ((y - y0) / 18 % 2) * 18; x < x0 + w; x += 36) g.fillRect(x, y, 18, 18); }
  if (kind === 'scale') { g.fillStyle = 'rgba(0,0,0,.25)'; for (let y = y0; y < y0 + h; y += 16) for (let x = x0 + ((y / 16) % 2) * 8; x < x0 + w; x += 16) { g.beginPath(); g.arc(x, y, 7, 0, Math.PI); g.fill(); } }
  g.restore();
}

// ——— hats and hair (head centre hx,hy, radius r) ———
function headwear(g, c, hx, hy, r, back) {
  if (c.hair?.[0] === '#') { g.fillStyle = c.hair; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath();
    for (let i = 0; i <= 14; i++) { const a = Math.PI * (1.05 + i / 14 * .9), rr = r * (1.04 + (i % 2) * .1); g.lineTo(hx + Math.cos(a) * rr, hy + Math.sin(a) * rr); }
    g.quadraticCurveTo(hx, hy - r * .45, hx - r * .96, hy - r * .1); g.closePath(); g.fill(); g.stroke();
    if (c.long) { for (const s of [-1, 1]) { g.beginPath(); g.moveTo(hx + s * r * .9, hy - r * .3); g.quadraticCurveTo(hx + s * r * 1.15, hy + r * .3, hx + s * r * .95, hy + r * .85); g.lineTo(hx + s * r * .75, hy + r * .5); g.closePath(); g.fill(); g.stroke(); } } }
  if (c.hat === 'galea') {   // Roman helmet: iron bowl, brim, cheek guards, crest
    g.lineWidth = 7; g.strokeStyle = INK;
    if (c.crest) { g.fillStyle = c.crest; g.beginPath(); g.moveTo(hx - r * .9, hy - r * .78); g.quadraticCurveTo(hx - r * .2, hy - r * 1.75, hx + r * .95, hy - r * 1.05); g.quadraticCurveTo(hx + r * .2, hy - r * 1.15, hx - r * .9, hy - r * .78); g.fill(); g.stroke();
      g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 3; for (let i = 0; i < 7; i++) { const u = i / 7; g.beginPath(); g.moveTo(hx - r * .7 + u * r * 1.4, hy - r * 1.0 - Math.sin(u * 3.1) * r * .45); g.lineTo(hx - r * .65 + u * r * 1.4, hy - r * .85); g.stroke(); } g.strokeStyle = INK; g.lineWidth = 7; }
    g.fillStyle = c.metal ?? '#a7aeb5'; g.beginPath(); g.arc(hx, hy - r * .12, r * 1.02, Math.PI * 1.02, Math.PI * 1.98); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(hx - r * .35, hy - r * .62, r * .25, r * .1, -.4, 0, 7); g.fill();
    g.fillStyle = c.metal2 ?? '#878e95'; g.beginPath(); g.roundRect(hx - r * 1.12, hy - r * .22, r * 2.24, r * .2, 8); g.fill(); g.stroke();
    if (!back) for (const s of [-1, 1]) { g.fillStyle = c.metal ?? '#a7aeb5'; g.beginPath(); g.moveTo(hx + s * r * .98, hy - r * .1); g.quadraticCurveTo(hx + s * r * 1.08, hy + r * .45, hx + s * r * .78, hy + r * .58); g.lineTo(hx + s * r * .72, hy - r * .05); g.closePath(); g.fill(); g.stroke(); }
  }
  if (c.hat === 'slouch') {   // Australian slouch hat (pinned = one side turned up) / farmer's wide hat
    g.lineWidth = 7; g.strokeStyle = INK; g.fillStyle = c.hatCol ?? '#8a6a3e';
    g.beginPath(); g.ellipse(hx, hy - r * .55, r * 1.55, r * .28, 0, 0, 7); g.fill(); g.stroke();
    if (c.pinned) { g.beginPath(); g.moveTo(hx - r * .5, hy - r * .6); g.quadraticCurveTo(hx - r * 1.5, hy - r * .9, hx - r * 1.2, hy - r * 1.45); g.quadraticCurveTo(hx - r * .7, hy - r * 1.1, hx - r * .3, hy - r * .8); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#d9b44a'; g.beginPath(); g.arc(hx - r * .85, hy - r * 1.05, r * .12, 0, 7); g.fill(); g.stroke(); g.fillStyle = c.hatCol ?? '#8a6a3e'; }
    g.beginPath(); g.moveTo(hx - r * .82, hy - r * .6); g.quadraticCurveTo(hx - r * .85, hy - r * 1.45, hx, hy - r * 1.4); g.quadraticCurveTo(hx + r * .85, hy - r * 1.45, hx + r * .82, hy - r * .6); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = c.band ?? '#3b2a1a'; g.beginPath(); g.roundRect(hx - r * .84, hy - r * .82, r * 1.68, r * .2, 4); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 3; g.beginPath(); g.moveTo(hx, hy - r * 1.38); g.lineTo(hx, hy - r * .85); g.stroke();
  }
  if (c.hat === 'coif') {   // linen coif (women, 1500s): white cloth over the crown, framing the face
    g.lineWidth = 7; g.strokeStyle = INK; g.fillStyle = c.hatCol ?? '#f2ede0';
    g.beginPath(); g.moveTo(hx - r * 1.08, hy + r * .55); g.quadraticCurveTo(hx - r * 1.25, hy - r * 1.3, hx, hy - r * 1.22); g.quadraticCurveTo(hx + r * 1.25, hy - r * 1.3, hx + r * 1.08, hy + r * .55);
    g.lineTo(hx + r * .86, hy + r * .5); g.quadraticCurveTo(hx + r * .95, hy - r * .55, hx, hy - r * .62); g.quadraticCurveTo(hx - r * .95, hy - r * .55, hx - r * .86, hy + r * .5); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 3; for (const k of [-.5, 0, .5]) { g.beginPath(); g.moveTo(hx + k * r, hy - r * 1.15); g.lineTo(hx + k * r * 1.4, hy - r * .7); g.stroke(); }
  }
  if (c.hat === 'beret') {   // flat Renaissance cap, tilted, optional feather
    g.lineWidth = 7; g.strokeStyle = INK; g.fillStyle = c.hatCol ?? '#2b2b3a';
    g.save(); g.translate(hx, hy - r * .78); g.rotate(-.18);
    if (c.feather) { g.fillStyle = c.feather; g.beginPath(); g.moveTo(r * .4, -r * .1); g.quadraticCurveTo(r * 1.4, -r * .9, r * 1.1, -r * 1.5); g.quadraticCurveTo(r * .9, -r * .7, r * .2, -r * .2); g.closePath(); g.fill(); g.stroke(); g.fillStyle = c.hatCol ?? '#2b2b3a'; }
    g.beginPath(); g.ellipse(0, 0, r * 1.3, r * .36, 0, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(0, r * .12, r * .92, r * .14, 0, 0, Math.PI); g.stroke(); g.restore();
  }
  if (c.hat === 'bowler') {   // round-crowned 1920s bowler, optional band colour
    g.lineWidth = 7; g.strokeStyle = INK; g.fillStyle = c.hatCol ?? '#2a2622';
    g.beginPath(); g.ellipse(hx, hy - r * .66, r * 1.12, r * .17, 0, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(hx - r * .72, hy - r * .68); g.quadraticCurveTo(hx - r * .78, hy - r * 1.55, hx, hy - r * 1.58); g.quadraticCurveTo(hx + r * .78, hy - r * 1.55, hx + r * .72, hy - r * .68); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = c.band ?? '#111'; g.fillRect(hx - r * .73, hy - r * .9, r * 1.46, r * .16);
  }
  if (c.hat === 'chef') {   // puffy white toque
    g.lineWidth = 7; g.strokeStyle = INK; g.fillStyle = c.hatCol ?? '#fbfbf5';
    g.beginPath(); g.roundRect(hx - r * .72, hy - r * 1.2, r * 1.44, r * .6, 6); g.fill(); g.stroke();
    g.beginPath(); for (const [dx, rr] of [[-.5, .48], [.5, .48], [0, .6]]) { g.moveTo(hx + r * (dx + rr), hy - r * 1.55); g.arc(hx + r * dx, hy - r * 1.55, r * rr, 0, 7); } g.fill(); g.stroke();
    g.fillRect(hx - r * .66, hy - r * 1.55, r * 1.32, r * .5);
  }
  if (c.hat === 'crown') {   // gold crown with jewels
    g.lineWidth = 6; g.strokeStyle = INK; g.fillStyle = c.hatCol ?? '#e2b33c';
    g.beginPath(); g.moveTo(hx - r * .8, hy - r * .6); g.lineTo(hx - r * .9, hy - r * 1.45); g.lineTo(hx - r * .45, hy - r * 1.05); g.lineTo(hx, hy - r * 1.6); g.lineTo(hx + r * .45, hy - r * 1.05); g.lineTo(hx + r * .9, hy - r * 1.45); g.lineTo(hx + r * .8, hy - r * .6); g.closePath(); g.fill(); g.stroke();
    for (const [dx, col] of [[-.45, '#c8302a'], [0, '#2a6ac8'], [.45, '#2f9a4a']]) { g.fillStyle = col; g.beginPath(); g.arc(hx + r * dx, hy - r * .8, r * .1, 0, 7); g.fill(); g.stroke(); }
  }
  if (c.hat === 'aviator') {   // leather flying helmet with ear flaps; goggles up on the forehead (c.goggles: false hides them)
    g.fillStyle = c.hatCol ?? '#7a4a28'; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.arc(hx, hy - r * .02, r * 1.07, Math.PI * .97, Math.PI * 2.03);
    g.lineTo(hx + r * 1.02, hy + r * .5); g.quadraticCurveTo(hx + r * .86, hy + r * .62, hx + r * .74, hy + r * .42); g.lineTo(hx + r * .78, hy - r * .1);
    g.quadraticCurveTo(hx, hy - r * .5, hx - r * .78, hy - r * .1); g.lineTo(hx - r * .74, hy + r * .42); g.quadraticCurveTo(hx - r * .86, hy + r * .62, hx - r * 1.02, hy + r * .5); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 3; g.beginPath(); g.moveTo(hx, hy - r * 1.05); g.lineTo(hx, hy - r * .5); g.stroke();
    if (c.goggles !== false) { g.strokeStyle = INK; g.lineWidth = 6; g.fillStyle = '#5a4a3a'; g.fillRect(hx - r * .95, hy - r * .7, r * 1.9, r * .14);
      for (const s2 of [-1, 1]) { g.fillStyle = '#c8a040'; g.beginPath(); g.arc(hx + s2 * r * .32, hy - r * .63, r * .24, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#9fd4ff'; g.beginPath(); g.arc(hx + s2 * r * .32, hy - r * .63, r * .15, 0, 7); g.fill(); g.stroke();
        g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(hx + s2 * r * .32 - r * .05, hy - r * .68, r * .04, 0, 7); g.fill(); } }
  }
  if (c.hat === 'boater') {   // flat straw boater with a ribbon band
    g.strokeStyle = INK; g.lineWidth = 7; g.fillStyle = c.hatCol ?? '#e8c878';
    g.beginPath(); g.ellipse(hx, hy - r * .66, r * 1.3, r * .2, 0, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.rect(hx - r * .72, hy - r * 1.12, r * 1.44, r * .46); g.fill(); g.stroke();
    g.fillStyle = c.band ?? '#c8302a'; g.fillRect(hx - r * .72, hy - r * .86, r * 1.44, r * .18); g.strokeRect(hx - r * .72, hy - r * .86, r * 1.44, r * .18);
    g.strokeStyle = 'rgba(120,80,20,.45)'; g.lineWidth = 2.5; for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(hx - r * .7, hy - r * (1.12 - k * .06)); g.lineTo(hx + r * .7, hy - r * (1.12 - k * .06)); g.stroke(); }
  }
  if (c.pencil && !back) { g.save(); g.translate(hx + r * .9, hy - r * .35); g.rotate(-.9); g.strokeStyle = INK; g.lineWidth = 4; g.fillStyle = '#f2c230';
    g.beginPath(); g.rect(-r * .3, -r * .06, r * .6, r * .12); g.fill(); g.stroke(); g.fillStyle = '#f0c8a0'; g.beginPath(); g.moveTo(r * .3, -r * .06); g.lineTo(r * .44, 0); g.lineTo(r * .3, r * .06); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#e89aa0'; g.fillRect(-r * .38, -r * .06, r * .08, r * .12); g.restore(); }
  if (c.hat === 'tall') {   // physician's tall black hat
    g.lineWidth = 7; g.strokeStyle = INK; g.fillStyle = c.hatCol ?? '#1f1f26';
    g.beginPath(); g.moveTo(hx - r * .78, hy - r * .62); g.lineTo(hx - r * .62, hy - r * 2.0); g.quadraticCurveTo(hx, hy - r * 2.2, hx + r * .62, hy - r * 2.0); g.lineTo(hx + r * .78, hy - r * .62); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(hx, hy - r * .62, r * 1.2, r * .2, 0, 0, 7); g.fill(); g.stroke();
  }
  if (c.hat === 'bicorne') {   // Napoleon's sideways two-cornered hat, cockade on the front
    g.lineWidth = 7; g.strokeStyle = INK; g.fillStyle = c.hatCol ?? '#1c1c22';
    g.beginPath(); g.moveTo(hx - r * 1.75, hy - r * .55); g.quadraticCurveTo(hx - r * 1.2, hy - r * 1.05, hx - r * .6, hy - r * 1.55); g.quadraticCurveTo(hx, hy - r * 1.75, hx + r * .6, hy - r * 1.55);
    g.quadraticCurveTo(hx + r * 1.2, hy - r * 1.05, hx + r * 1.75, hy - r * .55); g.quadraticCurveTo(hx, hy - r * .9, hx - r * 1.75, hy - r * .55); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = '#c9a24a'; g.lineWidth = 4; g.beginPath(); g.moveTo(hx - r * 1.6, hy - r * .62); g.quadraticCurveTo(hx, hy - r * .95, hx + r * 1.6, hy - r * .62); g.stroke();
    if (!back) { const cx = hx + r * .35, cy = hy - r * 1.05; for (const [rr, col] of [[r * .22, '#1f3f8a'], [r * .15, '#f2f2f2'], [r * .08, '#c8302a']]) { g.fillStyle = col; g.beginPath(); g.arc(cx, cy, rr, 0, 7); g.fill(); } }
  }
  if (c.hat === 'flatcap') {   // 1910s newsboy / worker cap: soft puffy crown, short peak
    g.lineWidth = 7; g.strokeStyle = INK; g.fillStyle = c.hatCol ?? '#5a5048';
    g.beginPath(); g.moveTo(hx - r * 1.02, hy - r * .45); g.quadraticCurveTo(hx - r * 1.05, hy - r * 1.25, hx, hy - r * 1.22); g.quadraticCurveTo(hx + r * 1.0, hy - r * 1.2, hx + r * 1.0, hy - r * .55); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(hx + r * .65, hy - r * .5, r * .62, r * .13, .05, 0, 7); g.fill(); g.fillStyle = c.hatCol ?? '#5a5048'; g.beginPath(); g.ellipse(hx + r * .6, hy - r * .55, r * .62, r * .13, .05, 0, 7); g.fill(); g.stroke();
    g.fillStyle = INK; g.beginPath(); g.arc(hx - r * .05, hy - r * 1.2, r * .07, 0, 7); g.fill();
  }
  if (c.hat === 'jockey') {   // silk skull cap in two colours (hatCol, hatCol2) with a short peak and a pom
    g.lineWidth = 7; g.strokeStyle = INK; const dome = () => { g.beginPath(); g.moveTo(hx - r * 1.02, hy - r * .35); g.quadraticCurveTo(hx - r * 1.05, hy - r * 1.22, hx, hy - r * 1.2); g.quadraticCurveTo(hx + r * 1.05, hy - r * 1.22, hx + r * 1.02, hy - r * .35); g.closePath(); };
    g.fillStyle = c.hatCol ?? '#e8c020'; dome(); g.fill(); g.save(); dome(); g.clip(); g.fillStyle = c.hatCol2 ?? '#c8302a'; g.fillRect(hx - r * .25, hy - r * 1.3, r * .5, r); g.restore(); dome(); g.stroke();
    g.fillStyle = c.hatCol2 ?? '#c8302a'; g.beginPath(); g.ellipse(hx + r * .75, hy - r * .4, r * .55, r * .12, .1, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.arc(hx, hy - r * 1.22, r * .12, 0, 7); g.fill(); g.stroke();
  }
  if (c.hat === 'helmet') {   // WWI soldier's flat steel helmet (wide brim, shallow bowl)
    g.lineWidth = 7; g.strokeStyle = INK; g.fillStyle = c.hatCol ?? '#5a6a48';
    g.beginPath(); g.ellipse(hx, hy - r * .62, r * 1.45, r * .2, 0, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(hx - r * .85, hy - r * .66); g.quadraticCurveTo(hx - r * .8, hy - r * 1.45, hx, hy - r * 1.42); g.quadraticCurveTo(hx + r * .8, hy - r * 1.45, hx + r * .85, hy - r * .66); g.closePath(); g.fill(); g.stroke();
  }
  if (c.hat === 'sailor') {   // white sailor cap
    g.lineWidth = 6; g.strokeStyle = INK; g.fillStyle = '#f8f8f4';
    g.beginPath(); g.moveTo(hx - r * .85, hy - r * .6); g.quadraticCurveTo(hx - r * .9, hy - r * 1.3, hx, hy - r * 1.32); g.quadraticCurveTo(hx + r * .9, hy - r * 1.3, hx + r * .85, hy - r * .6); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.roundRect(hx - r * 1.0, hy - r * .78, r * 2.0, r * .26, r * .12); g.fill(); g.stroke();
  }
  if (c.hat === 'kepi') {   // soft forage cap with a visor (US Army 1850s)
    g.lineWidth = 7; g.strokeStyle = INK; g.fillStyle = c.hatCol ?? '#2a3a6a';
    g.beginPath(); g.moveTo(hx - r * .9, hy - r * .55); g.lineTo(hx - r * .7, hy - r * 1.35); g.quadraticCurveTo(hx + r * .2, hy - r * 1.55, hx + r * .85, hy - r * 1.25); g.lineTo(hx + r * .9, hy - r * .55); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = INK; g.beginPath(); g.ellipse(hx + r * .55, hy - r * .52, r * .65, r * .14, .1, 0, 7); g.fill();
    g.fillStyle = '#d9b44a'; g.beginPath(); g.arc(hx + r * .1, hy - r * .9, r * .12, 0, 7); g.fill(); g.stroke();
  }
  if (c.hat === 'shako') {   // tall stiff cylinder cap with a plume (British line infantry)
    g.lineWidth = 7; g.strokeStyle = INK; g.fillStyle = c.hatCol ?? '#1c1c22';
    g.beginPath(); g.moveTo(hx - r * .85, hy - r * .55); g.lineTo(hx - r * .75, hy - r * 1.75); g.lineTo(hx + r * .75, hy - r * 1.75); g.lineTo(hx + r * .85, hy - r * .55); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = INK; g.beginPath(); g.ellipse(hx + r * .35, hy - r * .55, r * .75, r * .13, 0, 0, 7); g.fill();
    g.fillStyle = '#d9b44a'; g.beginPath(); g.arc(hx, hy - r * 1.15, r * .2, 0, 7); g.fill(); g.stroke();
    g.fillStyle = c.plume ?? '#f2f2f2'; g.beginPath(); g.ellipse(hx, hy - r * 1.98, r * .16, r * .3, 0, 0, 7); g.fill(); g.stroke();
  }
  if (c.hat === 'cap') {   // Gaulish round iron cap with a knob
    g.lineWidth = 7; g.strokeStyle = INK; g.fillStyle = c.metal ?? '#8d8a80';
    g.beginPath(); g.arc(hx, hy - r * .2, r * .98, Math.PI * 1.05, Math.PI * 1.95); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.arc(hx, hy - r * 1.16, r * .13, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#c9a24a'; g.beginPath(); g.roundRect(hx - r * 1.02, hy - r * .3, r * 2.04, r * .16, 6); g.fill(); g.stroke();
  }
}

function hairTop(g, c, hx, hy, r, back) {   // c.hair: short | side | curly | spiky | bald | wild (bald + big side tufts) | long ; c.hairCol
  const h = c.hair; if (!h || h[0] === '#') return; g.save(); g.fillStyle = c.hairCol ?? '#3a2616'; g.strokeStyle = INK; g.lineWidth = 6;
  if (h === 'wild') { for (const s2 of [-1, 1]) { g.beginPath(); const cx = hx + s2 * r * .95, cy = hy - r * .15; for (let i = 0; i <= 9; i++) { const a2 = i / 9 * Math.PI * 2, rr = r * (i % 2 ? .22 : .36); g.lineTo(cx + Math.cos(a2) * rr * (1 + .25 * s2 * Math.cos(a2)), cy + Math.sin(a2) * rr * 1.2); } g.closePath(); g.fill(); g.stroke(); } g.restore(); return; }
  if (h === 'bald') { for (const s of [-1, 1]) { g.beginPath(); g.ellipse(hx + s * r * .88, hy - r * .05, r * .2, r * .32, 0, 0, 7); g.fill(); g.stroke(); } g.restore(); return; }
  if (h === 'curly') { for (let i = 0; i <= 8; i++) { const a = Math.PI * (1.05 + i * .9 / 8); g.beginPath(); g.arc(hx + Math.cos(a) * r * .92, hy + Math.sin(a) * r * .92, r * .26, 0, 7); g.fill(); g.stroke(); } g.restore(); return; }
  g.beginPath(); g.arc(hx, hy, r * 1.04, Math.PI * 1.02, Math.PI * 1.98);
  if (h === 'spiky') { for (let i = 6; i >= 0; i--) { const a = Math.PI * (1.0 + i / 6), b = Math.PI * (1.0 + (i - .5) / 6); g.lineTo(hx + Math.cos(a) * r * .9, hy + Math.sin(a) * r * .5); if (i) g.lineTo(hx + Math.cos(b) * r * 1.45, hy + Math.sin(b) * r * 1.4); } }
  else if (h === 'side' && !back) { g.quadraticCurveTo(hx + r * .6, hy - r * .55, hx - r * .1, hy - r * .45); g.quadraticCurveTo(hx - r * .6, hy - r * .4, hx - r * 1.0, hy - r * .05); }
  else g.quadraticCurveTo(hx, hy - r * .62, hx - r * 1.03, hy - r * .1);
  g.closePath(); g.fill(); g.stroke(); g.restore();
}

// persona: how a character's neutral / smile / grin faces look; worried and angry beats stay as scripted
const PERSONA = {
  smug: { flat: { eyes: 'half', brows: 'raise', mouth: 'whistle' }, smile: { eyes: 'side', brows: 'raise', mouth: 'smirk' }, grin: { eyes: 'happy', brows: 'up', mouth: 'bigteeth' } },
  cheery: { flat: { brows: 'up', mouth: 'smile' }, smile: { eyes: 'happy', brows: 'up', mouth: 'bigteeth' }, grin: { eyes: 'happy', mouth: 'bigteeth' } },
  grumpy: { flat: { eyes: 'half', brows: 'angry', mouth: 'frown' }, smile: { eyes: 'half', brows: 'raise', mouth: 'smirk' } },
  cool: { flat: { eyes: 'side', brows: 'raise', mouth: 'flat' }, smile: { eyes: 'half', brows: 'raise', mouth: 'smirk' }, grin: { eyes: 'half', mouth: 'bigteeth' } },
  nervous: { flat: { eyes: 'wide', brows: 'worried', mouth: 'wobble' }, smile: { brows: 'worried', mouth: 'bigteeth' } },
  dopey: { flat: { eyes: 'half', brows: 'up', mouth: 'o' }, smile: { eyes: 'happy', mouth: 'smile' }, grin: { eyes: 'happy', mouth: 'bigteeth' } },
};
function face(g, f, hx, hy, r, look) {
  const pm = PERSONA[f.persona]?.[f.mouth ?? f.rest ?? 'flat'];
  if (pm && !['worried', 'angry'].includes(f.brows) && !f.eyes) f = { ...f, ...pm };
  const lx = look * r * .3, ex = r * .26 * (f.eyeGap ?? 1), ey = hy - r * .02 + r * (f.eyeY ?? 0), es = f.eyeSize ?? 1, st = f.eyeStyle;
  g.fillStyle = INK; g.strokeStyle = INK;
  for (const s of [-1, 1]) {
    const x = hx + lx + s * ex;
    if (f.eyes === 'happy') { g.lineWidth = 7; g.beginPath(); g.arc(x, ey + r * .06, r * .12, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); continue; }
    if (f.eyes === 'closed') { g.lineWidth = 6; g.beginPath(); g.arc(x, ey, r * .12, Math.PI * .15, Math.PI * .85); g.stroke(); continue; }
    if (f.eyes === 'wide') { g.fillStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.ellipse(x, ey, r * .17, r * .2, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(x + look * r * .05, ey, r * .07, 0, 7); g.fill(); continue; }
    if (f.eyes === 'deadpan' || f.eyes === 'glare') { const gl = f.eyes === 'glare'; g.fillStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.ellipse(x, ey, r * .15, r * .17, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(x + look * r * .05, ey + r * .05, r * .065, 0, 7); g.fill();
      g.fillStyle = f.skin ?? '#fbfbf7'; g.beginPath(); g.moveTo(x - r * .2, ey - r * .22); g.lineTo(x + r * .2, ey - r * .22); g.lineTo(x + r * .2, gl ? ey - s * r * .07 : ey); g.lineTo(x - r * .2, gl ? ey + s * r * .07 : ey); g.closePath(); g.fill();
      g.lineWidth = 6; g.beginPath(); g.moveTo(x - r * .16, gl ? ey + s * r * .07 : ey); g.lineTo(x + r * .16, gl ? ey - s * r * .07 : ey); g.stroke(); continue; }
    if (f.eyes === 'tiny') { g.fillStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.ellipse(x, ey, r * .17, r * .2, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(x, ey, r * .03, 0, 7); g.fill(); continue; }   // terror: pinprick pupils
    if (f.eyes === 'x') { g.lineWidth = 6; const q = r * .16; g.beginPath(); g.moveTo(x - q, ey - q); g.lineTo(x + q, ey + q); g.moveTo(x + q, ey - q); g.lineTo(x - q, ey + q); g.stroke(); continue; }
    if (f.eyes === 'spiral') { g.lineWidth = 4; g.beginPath(); for (let k = 0; k < 40; k++) { const a = k * .45, rr = r * .004 * k; g.lineTo(x + Math.cos(a) * rr, ey + Math.sin(a) * rr); } g.stroke(); continue; }
    if (st === 'big' && !f.eyes) { g.fillStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.ellipse(x, ey, r * .15 * es, r * .18 * es, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(x + look * r * .05, ey + r * .03, r * .065 * es, 0, 7); g.fill(); continue; }
    if (f.eyes === 'side') { g.beginPath(); g.ellipse(x + r * .07, ey, r * .09, r * .14, 0, 0, 7); g.fill(); }
    else if (st === 'dot') { g.beginPath(); g.arc(x, ey, r * .07 * es, 0, 7); g.fill(); }
    else if (st === 'beady') { g.beginPath(); g.arc(x, ey, r * .045 * es, 0, 7); g.fill(); }
    else if (st === 'line' && !f.eyes) { g.lineWidth = 7; g.beginPath(); g.moveTo(x - r * .1, ey); g.lineTo(x + r * .1, ey); g.stroke(); continue; }
    else { g.beginPath(); g.ellipse(x, ey, r * .1 * es, r * .155 * es, 0, 0, 7); g.fill(); }
    if (st === 'lash') { g.lineWidth = 4; for (const k of [0, 1, 2]) { const a = -Math.PI / 2 + s * (.5 + k * .35); g.beginPath(); g.moveTo(x + Math.cos(a) * r * .11, ey + Math.sin(a) * r * .16); g.lineTo(x + Math.cos(a) * r * .2, ey + Math.sin(a) * r * .25); g.stroke(); } }
    if (st === 'sleepy' && !f.eyes) { g.fillStyle = f.skin ?? '#fbfbf7'; g.fillRect(x - r * .13, ey - r * .18, r * .26, r * .14); g.fillStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(x - r * .13, ey - r * .04); g.lineTo(x + r * .13, ey - r * .04); g.stroke(); }
    if (f.bags) { g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 3; g.beginPath(); g.arc(x, ey + r * .1, r * .1, Math.PI * .2, Math.PI * .8); g.stroke(); g.strokeStyle = INK; }
    if (f.eyes === 'half' || f.eyes === 'angry' || f.eyes === 'side') { g.fillStyle = f.skin ?? '#fbfbf7'; g.fillRect(x - r * .12, ey - r * .16, r * .24, r * (f.eyes === 'angry' ? .09 : .13)); g.fillStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(x - r * .12, ey - r * (f.eyes === 'angry' ? .07 : .03)); g.lineTo(x + r * .12, ey - r * (f.eyes === 'angry' ? .07 : .03)); g.stroke();
      g.beginPath(); g.ellipse(x + (f.eyes === 'side' ? r * .06 : 0), ey - r * (f.eyes === 'angry' ? .07 : .03), r * .085, r * .11, 0, 0, Math.PI); g.fill(); }
  }
  // brows
  const bs = f.browStyle; g.lineWidth = { thin: 6, bushy: 17, thick: 12 }[bs] ?? 12; g.lineCap = 'round'; g.strokeStyle = f.browCol ?? INK;
  if (bs === 'uni') { const y = ey - r * .33 + r * ({ angry: .06, worried: -.04, up: -.08 }[f.brows] ?? 0); g.lineWidth = 13; g.beginPath(); g.moveTo(hx + lx - ex - r * .2, y - r * .03); g.quadraticCurveTo(hx + lx, y + (f.brows === 'angry' ? r * .1 : -r * .04), hx + lx + ex + r * .2, y - r * .03); g.stroke(); }
  if (bs !== 'uni' && bs !== 'none') for (const s of [-1, 1]) { const x = hx + lx + s * ex, rs = f.brows === 'raise', y = ey - r * (rs && s < 0 ? .45 : .33), t = rs ? (s < 0 ? -.12 : .2) : { angry: .22, worried: -.2, up: -.05, flat: 0 }[f.brows ?? 'flat'] * -s;   // canvas y grows down: angry = inner ends low
    g.beginPath(); g.moveTo(x - r * .19, y + r * (f.brows === 'up' ? -.06 : 0) - t * r * .5); g.lineTo(x + r * .19, y + r * (f.brows === 'up' ? -.06 : 0) + t * r * .5); g.stroke(); }
  g.strokeStyle = INK;
  if (f.freckles) { g.fillStyle = 'rgba(150,80,40,.55)'; for (const s of [-1, 1]) for (const [dx, dy] of [[0, 0], [.09, .06], [-.07, .08], [.05, -.05]]) { g.beginPath(); g.arc(hx + lx + s * r * (.45 + dx), hy + r * (.22 + dy), r * .025, 0, 7); g.fill(); } }
  if (f.wrinkles) { g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 3; for (const k of [0, 1]) { g.beginPath(); g.moveTo(hx + lx - r * .25, hy - r * (.62 + k * .1)); g.quadraticCurveTo(hx + lx, hy - r * (.66 + k * .1), hx + lx + r * .25, hy - r * (.62 + k * .1)); g.stroke(); } g.strokeStyle = INK; }
  if (f.mole) { g.fillStyle = '#5a3a2a'; g.beginPath(); g.arc(hx + lx + r * .4, hy + r * .42, r * .04, 0, 7); g.fill(); }
  if (f.scar) { g.strokeStyle = '#b05a5a'; g.lineWidth = 4; g.beginPath(); g.moveTo(hx + lx - r * .5, hy - r * .35); g.lineTo(hx + lx - r * .25, hy + r * .05); for (const k of [.3, .55, .8]) { const px = hx + lx - r * (.5 - .25 * k), py = hy - r * (.35 - .4 * k); g.moveTo(px - r * .06, py + r * .02); g.lineTo(px + r * .06, py - r * .02); } g.stroke(); g.strokeStyle = INK; }
  if (f.cheeks) { g.fillStyle = 'rgba(230,90,80,.35)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(hx + lx + s * r * .5, hy + r * .28, r * .14, r * .09, 0, 0, 7); g.fill(); } }
  if (f.glasses) { g.strokeStyle = INK; g.lineWidth = 5; for (const s of [-1, 1]) { g.beginPath(); g.arc(hx + lx + s * ex, ey, r * .2, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(hx + lx - ex + r * .2, ey); g.lineTo(hx + lx + ex - r * .2, ey); g.stroke(); }
  if (f.monocle) { const mx0 = hx + lx + ex; g.strokeStyle = '#c8a040'; g.lineWidth = 7; g.beginPath(); g.arc(mx0, ey, r * .23, 0, 7); g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5; g.stroke();
    g.fillStyle = 'rgba(220,240,255,.28)'; g.fill(); g.strokeStyle = '#c8a040'; g.lineWidth = 3; g.beginPath(); g.moveTo(mx0 + r * .1, ey + r * .22); g.quadraticCurveTo(mx0 + r * .3, ey + r * .9, mx0 + r * .05, ey + r * 1.3); g.stroke(); }
  if (f.nose) { g.strokeStyle = INK; g.fillStyle = f.skin ?? '#fbfbf7'; g.lineWidth = 5; const nx = hx + lx * 1.2, ny = hy + r * .2;
    if (f.nose === 'round') { g.beginPath(); g.arc(nx, ny, r * .13, 0, 7); g.fill(); g.stroke(); }
    else if (f.nose === 'long') { g.beginPath(); g.moveTo(nx - r * .02, ny - r * .25); g.quadraticCurveTo(nx + r * .22, ny + r * .1, nx - r * .06, ny + r * .1); g.stroke(); }
    else { g.fillStyle = INK; g.beginPath(); g.ellipse(nx, ny, r * .06, r * .04, 0, 0, 7); g.fill(); } }
  // moustache
  if (f.moustache) { g.fillStyle = f.moustache; g.lineWidth = 4; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(hx + lx, hy + r * .3); g.quadraticCurveTo(hx + lx + s * r * .35, hy + r * .2, hx + lx + s * r * .5, hy + r * .62); g.quadraticCurveTo(hx + lx + s * r * .25, hy + r * .42, hx + lx, hy + r * .42); g.closePath(); g.fill(); g.stroke(); } }
  // mouth
  const mx = hx + lx * 1.1, my = hy + r * .5; g.lineWidth = 6;
  const m = f.mouth ?? f.rest ?? 'flat';
  if (m === 'smirk') { g.beginPath(); g.moveTo(mx - r * .14, my + r * .02); g.quadraticCurveTo(mx + r * .05, my + r * .06, mx + r * .17, my - r * .07); g.stroke(); }
  else if (m === 'clench') { g.fillStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.roundRect(mx - r * .2, my - r * .07, r * .4, r * .15, r * .05); g.fill(); g.stroke(); g.beginPath(); g.moveTo(mx - r * .2, my); g.lineTo(mx + r * .2, my); for (const k of [-.1, 0, .1]) { g.moveTo(mx + r * k, my - r * .07); g.lineTo(mx + r * k, my + r * .08); } g.lineWidth = 2.5; g.stroke(); }
  else if (m === 'whistle') { g.fillStyle = '#3a1410'; g.lineWidth = 5; g.beginPath(); g.ellipse(mx + r * .08, my, r * .06, r * .07, 0, 0, 7); g.fill(); g.stroke(); }
  else if (m === 'bigteeth' || m === 'grin' || m === 'teeth') { const w = r * (m === 'teeth' ? .22 : .32), d = r * (m === 'teeth' ? .2 : .3), ty = my - r * .08;   // white crescent grin, tooth lines
    g.fillStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.moveTo(mx - w, ty); g.quadraticCurveTo(mx, ty + r * .05, mx + w, ty); g.bezierCurveTo(mx + w * .8, ty + d * 1.1, mx - w * .8, ty + d * 1.1, mx - w, ty); g.closePath(); g.fill(); g.stroke();
    g.save(); g.clip(); g.lineWidth = 3; g.beginPath(); g.moveTo(mx - w, ty + d * .42); g.quadraticCurveTo(mx, ty + d * .52, mx + w, ty + d * .42); const n = m === 'teeth' ? 3 : 5; for (let k = 1; k < n + 1; k++) { const x = mx - w + k * 2 * w / (n + 1); g.moveTo(x, ty); g.lineTo(x, ty + d); } g.stroke(); g.restore(); }
  else if (m === 'wobble') { g.beginPath(); g.moveTo(mx - r * .16, my); for (let k = 1; k <= 4; k++) g.lineTo(mx - r * .16 + k * r * .08, my + (k % 2 ? -1 : 1) * r * .035); g.stroke(); }
  else if (m === 'flat') { g.beginPath(); g.moveTo(mx - r * .12, my); g.lineTo(mx + r * .12, my); g.stroke(); }
  else if (m === 'smile') { g.beginPath(); g.arc(mx, my - r * .12, r * .16, Math.PI * .2, Math.PI * .8); g.stroke(); }
  else if (m === 'frown') { g.beginPath(); g.arc(mx, my + r * .14, r * .14, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); }
  else if (m === 'o') { g.fillStyle = '#3a1410'; g.beginPath(); g.ellipse(mx, my, r * .09, r * .13, 0, 0, 7); g.fill(); g.save(); g.clip(); g.fillStyle = '#e8737a'; g.beginPath(); g.ellipse(mx, my + r * .11, r * .08, r * .07, 0, 0, 7); g.fill(); g.restore(); g.beginPath(); g.ellipse(mx, my, r * .09, r * .13, 0, 0, 7); g.stroke(); }
  else if (m === 'gasp') { g.fillStyle = '#3a1410'; g.lineWidth = 6; const o = () => { g.beginPath(); g.moveTo(mx - r * .15, my - r * .06); g.quadraticCurveTo(mx, my - r * .12, mx + r * .15, my - r * .06); g.quadraticCurveTo(mx + r * .17, my + r * .26, mx, my + r * .27); g.quadraticCurveTo(mx - r * .17, my + r * .26, mx - r * .15, my - r * .06); };
    o(); g.fill(); g.save(); o(); g.clip(); g.fillStyle = '#e8737a'; g.beginPath(); g.ellipse(mx, my + r * .24, r * .13, r * .1, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(mx - r * .15, my - r * .12, r * .3, r * .07); g.restore(); o(); g.stroke(); }
  else if (m === 'grit') { const w = r * .3, h2 = r * .1; g.fillStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.roundRect(mx - w, my - h2, w * 2, h2 * 2, r * .05); g.fill(); g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(mx - w, my); g.lineTo(mx + w, my); for (let k = 1; k < 6; k++) { g.moveTo(mx - w + k * w / 3, my - h2); g.lineTo(mx - w + k * w / 3, my + h2); } g.stroke(); }
  else if (m === 'shout') { g.fillStyle = '#3a1410'; g.beginPath(); if (m === 'shout') g.ellipse(mx, my, r * .2, r * .17, 0, 0, 7); else { g.moveTo(mx - r * .24, my - r * .06); g.quadraticCurveTo(mx, my + r * .3, mx + r * .24, my - r * .06); g.closePath(); } g.fill(); g.stroke();
    g.fillStyle = '#fff'; g.fillRect(mx - r * .14, my - (m === 'shout' ? r * .14 : r * .05), r * .28, r * .07); }
  if (f.tears) { g.fillStyle = '#7cc4ff'; g.strokeStyle = INK; g.lineWidth = 3; for (const sd of [-1, 1]) { const tx = hx + lx + sd * ex, ty = ey + r * .14; g.beginPath(); g.moveTo(tx - r * .05, ty); g.quadraticCurveTo(tx - r * .07, ty + r * .3, tx, ty + r * .36); g.quadraticCurveTo(tx + r * .07, ty + r * .3, tx + r * .05, ty); g.closePath(); g.fill(); g.stroke(); } }
  if (f.gloom) { g.strokeStyle = 'rgba(70,60,140,.55)'; g.lineWidth = 4; for (let k = -3; k <= 3; k++) { const gx = hx + lx + k * r * .12; g.beginPath(); g.moveTo(gx, hy - r * .9 + Math.abs(k) * r * .05); g.lineTo(gx, hy - r * .48); g.stroke(); } g.strokeStyle = INK; }   // horror lines on the forehead
  if (f.anger) { g.strokeStyle = '#d8332a'; g.lineWidth = 6; const ax = hx + r * .62, ay = hy - r * .62; for (const [a1, a2] of [[0, 1], [1, 2], [2, 3], [3, 0]]) { const p1 = [[-1, -1], [1, -1], [1, 1], [-1, 1]][a1]; g.beginPath(); g.moveTo(ax + p1[0] * r * .05, ay + p1[1] * r * .05); g.quadraticCurveTo(ax + p1[0] * r * .05, ay + p1[1] * r * .05, ax + p1[0] * r * .17, ay + p1[1] * r * .02 * (a2 % 2 ? 1 : 5)); g.stroke(); } g.strokeStyle = INK; }   // cross-popping vein
  if (f.blush) { g.fillStyle = 'rgba(235,90,90,.45)'; for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(hx + lx + sd * r * .48, hy + r * .3, r * .15, r * .08, 0, 0, 7); g.fill(); } }
  if (f.sweat) { g.fillStyle = '#9fd4ff'; g.lineWidth = 4; g.beginPath(); const sx = hx + r * .78, sy = hy - r * .35; g.moveTo(sx, sy - r * .2); g.quadraticCurveTo(sx + r * .12, sy, sx, sy + r * .06); g.quadraticCurveTo(sx - r * .12, sy, sx, sy - r * .2); g.fill(); g.stroke(); }
  if (f.cigar) { const cx = hx + lx * 1.1 + r * .22, cy = hy + r * .5; g.save(); g.translate(cx, cy); g.rotate(.18); g.fillStyle = '#7a4a24'; g.strokeStyle = INK; g.lineWidth = 4;
    g.beginPath(); g.roundRect(0, -r * .055, r * .5, r * .11, r * .05); g.fill(); g.stroke(); g.fillStyle = '#c8302a'; g.fillRect(r * .08, -r * .055, r * .06, r * .11);
    g.fillStyle = '#ff8a3a'; g.beginPath(); g.arc(r * .5, 0, r * .05, 0, 7); g.fill(); g.strokeStyle = 'rgba(200,200,200,.6)'; g.lineWidth = 4; g.beginPath(); g.moveTo(r * .52, -r * .06);
    g.bezierCurveTo(r * .62, -r * .3, r * .42, -r * .45, r * .58, -r * .7); g.stroke(); g.restore(); }
}

// ——— props in hand ———
function prop(g, kind, hand, other, flip) {
  g.save(); g.strokeStyle = INK; g.lineWidth = 6;
  if (kind === 'spear') { g.lineWidth = 8; g.strokeStyle = '#6b4a2c'; g.beginPath(); g.moveTo(hand[0], hand[1] + 180); g.lineTo(hand[0], hand[1] - 330); g.stroke(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke();
    g.fillStyle = '#c3cad0'; g.beginPath(); g.moveTo(hand[0], hand[1] - 400); g.lineTo(hand[0] + 14, hand[1] - 335); g.lineTo(hand[0] - 14, hand[1] - 335); g.closePath(); g.fill(); g.lineWidth = 5; g.stroke(); }
  if (kind === 'sword') { g.fillStyle = '#d1d7dc'; g.beginPath(); g.moveTo(hand[0] - 6, hand[1]); g.lineTo(hand[0] - 6, hand[1] - 120); g.lineTo(hand[0], hand[1] - 140); g.lineTo(hand[0] + 6, hand[1] - 120); g.lineTo(hand[0] + 6, hand[1]); g.closePath(); g.fill(); g.lineWidth = 4; g.stroke(); g.fillStyle = '#7a5a2a'; g.fillRect(hand[0] - 18, hand[1] - 4, 36, 10); g.strokeRect(hand[0] - 18, hand[1] - 4, 36, 10); }
  if (kind === 'torch') { g.lineWidth = 10; g.strokeStyle = '#5a3a22'; g.beginPath(); g.moveTo(hand[0] - 10, hand[1] + 40); g.lineTo(hand[0] + 14, hand[1] - 110); g.stroke(); }
  if (kind === 'rifle') { g.lineWidth = 12; g.strokeStyle = '#6b4a2c'; g.beginPath(); g.moveTo(hand[0] - 30, hand[1] + 70); g.lineTo(hand[0] + 40, hand[1] - 60); g.stroke();
    g.lineWidth = 7; g.strokeStyle = '#3c3f44'; g.beginPath(); g.moveTo(hand[0] + 40, hand[1] - 60); g.lineTo(hand[0] + 90, hand[1] - 150); g.stroke(); }
  if (kind === 'binoc') { g.fillStyle = '#2d2f33'; g.fillRect(hand[0] - 26, hand[1] - 20, 22, 34); g.fillRect(hand[0] + 4, hand[1] - 20, 22, 34); g.lineWidth = 4; g.strokeRect(hand[0] - 26, hand[1] - 20, 22, 34); g.strokeRect(hand[0] + 4, hand[1] - 20, 22, 34); }
  if (kind === 'pipe') { g.lineWidth = 12; g.strokeStyle = '#a0703a'; g.beginPath(); g.moveTo(hand[0] - 14, hand[1] + 8); g.lineTo(other[0] + 60, other[1] - 36); g.stroke(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); }
  if (kind === 'drum') { g.fillStyle = '#b8402e'; g.lineWidth = 6; g.beginPath(); g.roundRect(hand[0] - 70, hand[1] + 10, 120, 90, 10); g.fill(); g.stroke();
    g.strokeStyle = '#e8d6a8'; g.lineWidth = 4; g.beginPath(); for (let i = 0; i <= 4; i++) { g.moveTo(hand[0] - 70 + i * 30, hand[1] + 12); g.lineTo(hand[0] - 55 + i * 30, hand[1] + 98); } g.stroke();
    g.fillStyle = '#f2e6c8'; g.strokeStyle = INK; g.beginPath(); g.ellipse(hand[0] - 10, hand[1] + 12, 60, 12, 0, 0, 7); g.fill(); g.stroke();
    g.lineWidth = 6; g.beginPath(); g.moveTo(other[0], other[1]); g.lineTo(other[0] - 50, other[1] - 50); g.stroke(); }
  if (kind === 'sack') { g.fillStyle = '#c8a870'; g.lineWidth = 6; g.beginPath(); g.moveTo(hand[0] - 14, hand[1]); g.bezierCurveTo(hand[0] - 80, hand[1] + 30, hand[0] - 70, hand[1] + 130, hand[0], hand[1] + 130); g.bezierCurveTo(hand[0] + 70, hand[1] + 130, hand[0] + 80, hand[1] + 30, hand[0] + 14, hand[1]); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#2a6a2a'; g.font = '900 64px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', hand[0], hand[1] + 78); }
  if (kind === 'glass') { g.lineWidth = 10; g.strokeStyle = '#5a3a22'; g.beginPath(); g.moveTo(hand[0], hand[1]); g.lineTo(hand[0] + 40, hand[1] - 40); g.stroke(); g.fillStyle = 'rgba(200,230,255,.55)'; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.arc(hand[0] + 66, hand[1] - 66, 38, 0, 7); g.fill(); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.arc(hand[0] + 66, hand[1] - 66, 24, 3.6, 4.4); g.stroke(); }
  if (kind === 'bread') { g.fillStyle = '#d8a050'; g.lineWidth = 6; g.beginPath(); g.ellipse(hand[0], hand[1] - 10, 62, 30, -.1, 0, 7); g.fill(); g.stroke(); g.strokeStyle = '#8a5a24'; g.lineWidth = 4; for (const k of [-30, 0, 30]) { g.beginPath(); g.moveTo(hand[0] + k - 8, hand[1] - 30); g.lineTo(hand[0] + k + 8, hand[1] + 6); g.stroke(); } }
  if (kind === 'bottle') { g.fillStyle = '#7a4a1a'; g.lineWidth = 5; g.beginPath(); g.roundRect(hand[0] - 16, hand[1] - 60, 32, 76, 8); g.fill(); g.stroke(); g.fillRect(hand[0] - 7, hand[1] - 92, 14, 34); g.strokeRect(hand[0] - 7, hand[1] - 92, 14, 34); g.fillStyle = '#f2e6c4'; g.fillRect(hand[0] - 14, hand[1] - 40, 28, 26); }
  if (kind === 'mug') { g.lineWidth = 6; g.strokeStyle = INK; g.fillStyle = '#e8a830'; g.beginPath(); g.roundRect(hand[0] - 26, hand[1] - 70, 52, 82, 6); g.fill(); g.stroke();   // beer tankard with foam
    g.fillStyle = '#fbf6ea'; g.beginPath(); g.arc(hand[0] - 14, hand[1] - 72, 16, 0, 7); g.arc(hand[0] + 4, hand[1] - 78, 18, 0, 7); g.arc(hand[0] + 20, hand[1] - 72, 14, 0, 7); g.fill();
    g.beginPath(); g.arc(hand[0] + 30, hand[1] - 30, 20, -1.2, 1.2); g.stroke(); }
  if (kind === 'cup') { g.lineWidth = 6; g.strokeStyle = INK; g.fillStyle = 'rgba(220,235,240,.6)'; g.beginPath(); g.moveTo(hand[0] - 28, hand[1] - 80); g.lineTo(hand[0] - 22, hand[1] + 10); g.lineTo(hand[0] + 22, hand[1] + 10); g.lineTo(hand[0] + 28, hand[1] - 80); g.fill(); g.stroke();   // glass of murky broth
    g.fillStyle = '#8a9a3a'; g.beginPath(); g.moveTo(hand[0] - 25, hand[1] - 40); g.lineTo(hand[0] - 22, hand[1] + 7); g.lineTo(hand[0] + 22, hand[1] + 7); g.lineTo(hand[0] + 25, hand[1] - 40); g.fill(); }
  if (kind === 'dynamite') { g.lineWidth = 5; g.strokeStyle = INK; for (const dx of [-20, 0, 20]) { g.fillStyle = '#c8302a'; g.beginPath(); g.roundRect(hand[0] + dx - 10, hand[1] - 70, 20, 80, 4); g.fill(); g.stroke(); }   // three red sticks, a fuse
    g.fillStyle = '#e8d8a0'; g.fillRect(hand[0] - 30, hand[1] - 34, 60, 12); g.strokeStyle = '#3a2a1a'; g.lineWidth = 4; g.beginPath(); g.moveTo(hand[0], hand[1] - 70); g.quadraticCurveTo(hand[0] + 20, hand[1] - 100, hand[0] + 6, hand[1] - 120); g.stroke(); }
  if (kind === 'shovel') { g.lineWidth = 10; g.strokeStyle = '#8a5a30'; g.beginPath(); g.moveTo(hand[0], hand[1] - 60); g.lineTo(hand[0] + 10, hand[1] + 150); g.stroke();
    g.fillStyle = '#9aa0a8'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(hand[0] - 22, hand[1] + 150); g.lineTo(hand[0] + 42, hand[1] + 150); g.lineTo(hand[0] + 30, hand[1] + 215); g.quadraticCurveTo(hand[0] + 10, hand[1] + 232, hand[0] - 10, hand[1] + 215); g.closePath(); g.fill(); g.stroke(); }
  if (kind === 'wbucket') { g.lineWidth = 6; g.strokeStyle = INK; g.fillStyle = '#a8703a'; g.beginPath(); g.moveTo(hand[0] - 38, hand[1] + 40); g.lineTo(hand[0] - 30, hand[1] + 120); g.lineTo(hand[0] + 30, hand[1] + 120); g.lineTo(hand[0] + 38, hand[1] + 40); g.closePath(); g.fill(); g.stroke();   // wooden stave bucket with iron bands, hanging from its handle
    g.strokeStyle = 'rgba(60,30,10,.6)'; g.lineWidth = 3; for (const dx of [-18, 0, 18]) { g.beginPath(); g.moveTo(hand[0] + dx * 1.05, hand[1] + 42); g.lineTo(hand[0] + dx * .85, hand[1] + 118); g.stroke(); }
    g.strokeStyle = '#3a3a3a'; g.lineWidth = 7; for (const y of [56, 104]) { g.beginPath(); g.moveTo(hand[0] - 37 + (y - 40) * .1, hand[1] + y); g.lineTo(hand[0] + 37 - (y - 40) * .1, hand[1] + y); g.stroke(); }
    g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(hand[0] - 36, hand[1] + 44); g.quadraticCurveTo(hand[0], hand[1] - 30, hand[0] + 36, hand[1] + 44); g.stroke(); }
  if (kind === 'bucket') { g.lineWidth = 6; g.strokeStyle = INK; g.fillStyle = '#9aa4b0'; g.beginPath(); g.moveTo(hand[0] - 34, hand[1] + 20); g.lineTo(hand[0] - 26, hand[1] + 100); g.lineTo(hand[0] + 26, hand[1] + 100); g.lineTo(hand[0] + 34, hand[1] + 20); g.closePath(); g.fill(); g.stroke();   // pail hanging from the hand
    g.fillStyle = '#5ab0e0'; g.beginPath(); g.ellipse(hand[0], hand[1] + 22, 32, 8, 0, 0, 7); g.fill(); g.stroke(); g.lineWidth = 4; g.beginPath(); g.arc(hand[0], hand[1] + 22, 34, Math.PI, 0); g.stroke(); }
  if (kind === 'axe') { g.lineWidth = 10; g.strokeStyle = '#8a5a30'; g.beginPath(); g.moveTo(hand[0], hand[1] + 40); g.lineTo(hand[0] + 10, hand[1] - 150); g.stroke(); g.fillStyle = '#a8b0b8'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(hand[0] + 8, hand[1] - 150); g.lineTo(hand[0] + 70, hand[1] - 175); g.quadraticCurveTo(hand[0] + 82, hand[1] - 135, hand[0] + 70, hand[1] - 100); g.lineTo(hand[0] + 8, hand[1] - 115); g.closePath(); g.fill(); g.stroke(); }
  if (kind === 'rod') { g.lineWidth = 12; g.strokeStyle = '#4a4e54'; g.beginPath(); g.moveTo(hand[0] - 10, hand[1] + 160); g.lineTo(hand[0] + 20, hand[1] - 260); g.stroke(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); }
  if (kind === 'dropper') { g.fillStyle = 'rgba(200,230,255,.7)'; g.lineWidth = 4; g.fillRect(hand[0] - 7, hand[1] - 10, 14, 60); g.strokeRect(hand[0] - 7, hand[1] - 10, 14, 60); g.fillStyle = '#c8302a'; g.beginPath(); g.ellipse(hand[0], hand[1] - 22, 12, 16, 0, 0, 7); g.fill(); g.stroke(); }
  if (kind === 'chair') { g.strokeStyle = '#8a5a30'; g.lineWidth = 10; g.beginPath(); g.moveTo(hand[0] - 60, hand[1] - 80); g.lineTo(hand[0] + 50, hand[1] + 60); g.moveTo(hand[0] + 50, hand[1] - 70); g.lineTo(hand[0] - 50, hand[1] + 60); g.stroke(); g.fillStyle = '#e8dcc0'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(hand[0] - 60, hand[1] - 80); g.lineTo(hand[0] + 50, hand[1] - 70); g.lineTo(hand[0] + 30, hand[1] + 10); g.lineTo(hand[0] - 40, hand[1] + 6); g.closePath(); g.fill(); g.stroke(); }
  if (kind === 'scroll') { g.fillStyle = '#efe2bc'; g.lineWidth = 4; g.beginPath(); g.roundRect(hand[0] - 10, hand[1] - 70, 26, 110, 6); g.fill(); g.stroke(); }
  if (kind === 'cash') { for (let i = 0; i < 3; i++) { g.fillStyle = i % 2 ? '#9fc48a' : '#b8d8a0'; g.lineWidth = 4; g.beginPath(); g.roundRect(hand[0] - 40, hand[1] - 34 - i * 12, 80, 40, 4); g.fill(); g.stroke(); }
    g.fillStyle = '#e8d6a8'; g.fillRect(hand[0] - 8, hand[1] - 58, 16, 42); g.strokeRect(hand[0] - 8, hand[1] - 58, 16, 42); }
  if (kind === 'case') { g.fillStyle = '#6a3e22'; g.lineWidth = 6; g.beginPath(); g.roundRect(hand[0] - 60, hand[1] + 14, 120, 84, 8); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(hand[0] - 18, hand[1] + 14); g.lineTo(hand[0] - 18, hand[1]); g.lineTo(hand[0] + 18, hand[1]); g.lineTo(hand[0] + 18, hand[1] + 14); g.stroke();
    g.fillStyle = '#c9a24a'; g.fillRect(hand[0] - 50, hand[1] + 30, 12, 10); g.fillRect(hand[0] + 38, hand[1] + 30, 12, 10); }
  if (kind === 'icemix' || kind === 'hotmix') { g.lineWidth = 6; g.fillStyle = '#c8ccd2'; g.beginPath(); g.moveTo(hand[0] - 34, hand[1] - 70); g.lineTo(hand[0] - 28, hand[1] + 10); g.lineTo(hand[0] + 28, hand[1] + 10); g.lineTo(hand[0] + 34, hand[1] - 70); g.closePath(); g.fill(); g.stroke();   // steel cup of milky ice-cream mix
    g.fillStyle = '#fbf3dc'; g.beginPath(); g.ellipse(hand[0], hand[1] - 70, 34, 9, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(hand[0] - 26, hand[1] - 60, 8, 60); }
  if (kind === 'hotmix') { g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 6; g.lineCap = 'round'; for (const dx of [-16, 4, 22]) { g.beginPath(); g.moveTo(hand[0] + dx, hand[1] - 84); g.bezierCurveTo(hand[0] + dx - 14, hand[1] - 110, hand[0] + dx + 14, hand[1] - 130, hand[0] + dx, hand[1] - 156); g.stroke(); } g.strokeStyle = INK; }
  if (kind === 'floss') { g.lineWidth = 6; g.strokeStyle = '#1b1714'; g.fillStyle = '#f2e6cc'; g.beginPath(); g.moveTo(hand[0] - 5, hand[1] + 14); g.lineTo(hand[0] + 5, hand[1] + 14); g.lineTo(hand[0] + 2, hand[1] - 50); g.lineTo(hand[0] - 2, hand[1] - 50); g.closePath(); g.fill(); g.stroke();   // paper cone + pink cloud
    g.fillStyle = '#f8a8d0'; g.beginPath(); for (const [dx, dy, r] of [[0, -78, 34], [-24, -64, 24], [24, -64, 24], [-14, -100, 24], [14, -100, 24]]) { g.moveTo(hand[0] + dx + r, hand[1] + dy); g.arc(hand[0] + dx, hand[1] + dy, r, 0, 7); } g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(hand[0] - 10, hand[1] - 90, 9, 0, 7); g.fill(); }
  if (kind === 'popsicle') { g.lineWidth = 6; g.fillStyle = '#e8c890'; g.beginPath(); g.roundRect(hand[0] - 8, hand[1] - 60, 16, 80, 6); g.fill(); g.stroke();   // ice block on a wooden stick
    g.fillStyle = '#f07a2a'; g.beginPath(); g.roundRect(hand[0] - 32, hand[1] - 170, 64, 120, [30, 30, 8, 8]); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(hand[0] - 20, hand[1] - 150, 9, 80); }
  if (kind === 'soda') { g.lineWidth = 6; g.strokeStyle = '#8a5a30'; g.lineWidth = 7; g.beginPath(); g.moveTo(hand[0] + 6, hand[1] - 40); g.lineTo(hand[0] + 22, hand[1] - 120); g.stroke();   // glass of orange soda with the stirring stick
    g.strokeStyle = INK; g.lineWidth = 6; g.fillStyle = 'rgba(220,235,240,.6)'; g.beginPath(); g.moveTo(hand[0] - 30, hand[1] - 80); g.lineTo(hand[0] - 24, hand[1] + 10); g.lineTo(hand[0] + 24, hand[1] + 10); g.lineTo(hand[0] + 30, hand[1] - 80); g.fill(); g.stroke();
    g.fillStyle = '#f07a2a'; g.beginPath(); g.moveTo(hand[0] - 27, hand[1] - 50); g.lineTo(hand[0] - 23, hand[1] + 7); g.lineTo(hand[0] + 23, hand[1] + 7); g.lineTo(hand[0] + 27, hand[1] - 50); g.fill(); }
  if (kind === 'slinky') { g.lineWidth = 5; for (let i = 0; i < 9; i++) { const y = hand[1] - 20 + i * 9; g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.ellipse(hand[0], y, 44, 13, 0, 0, 7); g.stroke(); g.strokeStyle = '#d8dce2'; g.lineWidth = 5; g.stroke(); } }
  if (kind === 'dough') { g.lineWidth = 6; for (const [dx, dy, r, c] of [[-22, -18, 30, '#e8402a'], [20, -22, 28, '#3a8ad8'], [0, -48, 26, '#f2d040']]) { g.fillStyle = c; g.beginPath(); g.ellipse(hand[0] + dx, hand[1] + dy, r, r * .85, 0, 0, 7); g.fill(); g.stroke(); } }
  if (kind === 'putty') { g.lineWidth = 6; g.fillStyle = '#d8cfb8'; g.beginPath(); g.ellipse(hand[0], hand[1] - 24, 40, 32, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#2a2622'; for (const [dx, dy] of [[-14, -30], [10, -14], [16, -38], [-4, -20]]) { g.beginPath(); g.arc(hand[0] + dx, hand[1] + dy, 5, 0, 7); g.fill(); } }
  if (kind === 'flakes') { g.lineWidth = 6; g.fillStyle = '#f0e6cc'; g.beginPath(); g.arc(hand[0], hand[1] - 20, 52, 0, Math.PI); g.closePath(); g.fill(); g.stroke();   // bowl heaped with golden flakes
    g.fillStyle = '#e0a83a'; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(hand[0] - 40 + i * 10, hand[1] - 26 - Math.sin(i * .35) * 14 - (i % 2) * 6, 12, 7, i, 0, 7); g.fill(); g.lineWidth = 3; g.stroke(); } }
  if (kind === 'book') { g.lineWidth = 6; g.fillStyle = '#8a2a2a'; g.beginPath(); g.roundRect(hand[0] - 50, hand[1] - 70, 100, 76, 6); g.fill(); g.stroke(); g.fillStyle = '#f4ecd6'; g.fillRect(hand[0] - 44, hand[1] - 64, 88, 8); g.fillStyle = '#e2b648'; g.fillRect(hand[0] - 20, hand[1] - 44, 40, 8); }
  if (kind === 'bowl') { g.fillStyle = '#8a5a34'; g.beginPath(); g.arc(hand[0], hand[1] - 6, 30, 0, Math.PI); g.closePath(); g.fill(); g.lineWidth = 5; g.stroke(); }
  g.restore();
}
function shield(g, x, y, s = 1) {   // tall curved Roman scutum, seen from the front
  g.save(); g.translate(x, y); g.scale(s, s); g.lineWidth = 7; g.strokeStyle = INK;
  g.fillStyle = '#a32a22'; g.beginPath(); g.roundRect(-62, -115, 124, 230, 22); g.fill(); g.stroke();
  g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(20, -110, 38, 222);
  g.strokeStyle = '#e2b648'; g.lineWidth = 6; g.strokeRect(-48, -100, 96, 200); g.beginPath(); g.moveTo(0, -100); g.lineTo(0, 100); g.stroke();
  for (const sy of [-1, 1]) { g.beginPath(); g.moveTo(-40, sy * 60); g.quadraticCurveTo(0, sy * 20, 40, sy * 60); g.stroke(); }
  g.fillStyle = '#cfd5da'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 24, 0, 7); g.fill(); g.stroke();
  g.restore();
}

// ——— the stick person ———
// p: { legs:[{x,y,bend}x2] (px from hip), arms:[{x,y,bend}x2] (px from shoulder), lean, bob, look, face, props:[left,right], shield:'front'|'side'|null, sit, lie }
// boot: rounded shoe with a sole, toe toward d (±1); c.boot colour, c.bootTop draws a shaft up the shin
function boot(g, c, [x, y], d) {
  g.save(); g.translate(x, y); g.scale(d * 1.7, 1.7); g.fillStyle = c.boot ?? '#2a1f18'; g.strokeStyle = INK; g.lineWidth = 3;
  if (c.bootTop) { g.beginPath(); g.roundRect(-11, -46, 22, 40, 5); g.fill(); g.stroke(); }
  g.beginPath(); g.moveTo(-12, -16); g.lineTo(6, -16); g.quadraticCurveTo(26, -14, 28, 0); g.lineTo(-14, 0); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.ellipse(10, -11, 7, 3, -.2, 0, 7); g.fill(); g.restore();
}
// hand: dark mitten, or a white cartoon glove with c.gloves
function hand(g, c, [x, y]) {
  g.strokeStyle = INK; g.lineWidth = 5; g.fillStyle = c.gloves ? '#fbfbf7' : INK;
  if (c.gloves) { g.beginPath(); g.ellipse(x, y - 14, 13, 7, 0, 0, 7); g.fill(); g.stroke(); }   // cuff
  g.beginPath(); g.ellipse(x, y + 2, 18, 17, 0, 0, 7); g.fill(); if (c.gloves) g.stroke();
  g.beginPath(); g.ellipse(x + (x < 0 ? 16 : -16), y - 4, 7, 10, x < 0 ? .6 : -.6, 0, 7); g.fill(); if (c.gloves) g.stroke();   // thumb toward the body
}
export function drawPerson(g, c, p) {
  if (c.coat && !c.jacket) c = { ...c, jacket: c.coat, lapel: c.lapel ?? 'rgba(0,0,0,.08)' };   // long coat = open jacket + tails
  g.clearRect(0, 0, CW, CH);
  g.save();
  const flip = p.flip ? -1 : 1;
  g.translate(CW / 2, FOOT + (p.bob ?? 0)); g.scale(flip, 1); g.rotate(p.lean ?? 0);
  // body coordinates now: feet at 0, x right
  const LK = (c.leg ?? 140) / 140, sit = p.sit ? 130 * LK : 0;   // c.leg: leg length in px (140 default; 200+ = long stick legs)
  const hipY = -140 * LK + sit, bodyH = c.tall ?? 240, bodyW = c.wide ?? 150, by = hipY - bodyH * .5 + 22, hr = c.head ?? 86, hy = by - bodyH * .5 - hr * .72;
  const hips = [[-26, hipY], [26, hipY]], sh = [[-bodyW * .42, by - bodyH * .26], [bodyW * .42, by - bodyH * .26]];
  const dir = (p.look ?? 0) + (c.turn ?? ((String(c.tunic) + c.hair + c.eyes + c.hat).length % 2 ? .35 : -.35)) >= 0 ? 1 : -1;   // which way the toes point (same side the face turns)
  const legs = p.legs ?? [{ x: -32, y: 140 - 130 * !!p.sit }, { x: 32, y: 140 - 130 * !!p.sit }];
  legs.forEach((L, i) => { const a = hips[i], b = [a[0] + L.x * (LK > 1 ? .7 + .3 * LK : LK), a[1] + L.y * LK]; limb(g, a, b, L.bend ?? (i ? -6 : 6), 8);
    boot(g, c, b, L.fx !== undefined ? Math.sign(L.fx) || dir : dir); });
  // back arm (behind body)
  const arms = p.arms ?? [{ x: -30, y: 150 }, { x: 30, y: 150 }], hands = arms.map((A, i) => [sh[i][0] + A.x, sh[i][1] + A.y]);
  const back = p.backArm ?? -1;
  if (back >= 0) { limb(g, sh[back], hands[back], arms[back].bend ?? 0, 9); hand(g, c, hands[back]); }
  if (p.shield === 'back') shield(g, 30, by, .9);
  if (c.shorts) { g.fillStyle = c.shorts; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(-bodyW * .36, hipY - 10); g.lineTo(-bodyW * .42, hipY + 58); g.lineTo(-6, hipY + 58); g.lineTo(0, hipY + 34); g.lineTo(6, hipY + 58); g.lineTo(bodyW * .42, hipY + 58); g.lineTo(bodyW * .36, hipY - 10); g.closePath(); g.fill(); g.stroke(); }
  // tunic: c.shape egg (default) | pear (narrow shoulders, round belly) | box | broad (wide shoulders, narrow waist)
  const W2 = bodyW * .5, H2 = bodyH * .5, top = by - H2, bot = by + H2;
  const tunic = () => { g.beginPath();
    if (c.shape === 'box') g.roundRect(-W2 * .92, top + 8, W2 * 1.84, bodyH - 8, 34);
    else if (c.shape === 'pear') { g.moveTo(0, top); g.bezierCurveTo(W2 * .7, top, W2 * .95, by - H2 * .2, W2 * 1.08, by + H2 * .45); g.bezierCurveTo(W2 * 1.1, bot, -W2 * 1.1, bot, -W2 * 1.08, by + H2 * .45); g.bezierCurveTo(-W2 * .95, by - H2 * .2, -W2 * .7, top, 0, top); }
    else if (c.shape === 'broad') { g.moveTo(-W2 * 1.1, top + 22); g.quadraticCurveTo(0, top - 14, W2 * 1.1, top + 22); g.quadraticCurveTo(W2 * .95, by + H2 * .6, W2 * .55, bot); g.lineTo(-W2 * .55, bot); g.quadraticCurveTo(-W2 * .95, by + H2 * .6, -W2 * 1.1, top + 22); }
    else if (c.shape === 'egg') g.ellipse(0, by, W2, H2, 0, 0, 7);
    else g.roundRect(-W2, top, W2 * 2, bodyH, W2 * .92); };   // default: soft capsule
  if (c.coat) { g.fillStyle = c.coat; g.strokeStyle = INK; g.lineWidth = 6; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * W2 * .15, by); g.lineTo(sd * W2 * 1.02, by); g.lineTo(sd * W2 * 1.12, bot + 70 * LK); g.lineTo(sd * W2 * .1, bot + 62 * LK); g.closePath(); g.fill(); g.stroke(); } }   // long coat tails over the thighs
  outlined(g, tunic, c.tunic ?? '#b63a30');
  g.save(); tunic(); g.clip(); pattern(g, c.pattern, c, -bodyW / 2, by - bodyH / 2, bodyW, bodyH);
  if (c.quilt) { g.strokeStyle = 'rgba(0,0,0,.10)'; g.lineWidth = 2; g.beginPath(); for (let d = -bodyH; d < bodyH * 2; d += 22) { g.moveTo(-W2, top + d); g.lineTo(W2, top + d - bodyW * .7); g.moveTo(-W2, top + d - bodyW * .7); g.lineTo(W2, top + d); } g.stroke(); }
  if (!c.vest && c.placket !== false && !c.pattern) { g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 3; g.setLineDash([7, 6]); g.beginPath(); g.moveTo(4, top + 18); g.lineTo(4, bot - 12); g.stroke(); g.setLineDash([]); }
  g.fillStyle = 'rgba(0,0,0,.14)'; g.beginPath(); g.ellipse(bodyW * .32, by + 10, bodyW * .32, bodyH * .58, 0, 0, 7); g.fill();   // form shadow
  if (c.pockets) pattern(g, 'pockets', c, -bodyW / 2, by - bodyH / 2, bodyW, bodyH);
  if (c.belt) { g.fillStyle = c.belt; g.fillRect(-bodyW, by + bodyH * .18, bodyW * 2, 20); g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(-bodyW, by + bodyH * .18, bodyW * 2, 20); g.fillStyle = '#d9b44a'; g.fillRect(-12, by + bodyH * .18 - 3, 24, 26); }
  if (c.skirt) { g.fillStyle = c.skirt; g.fillRect(-bodyW, by + bodyH * .3, bodyW * 2, bodyH); g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 4; for (let x = -bodyW; x < bodyW; x += 22) { g.beginPath(); g.moveTo(x, by + bodyH * .3); g.lineTo(x, by + bodyH); g.stroke(); } }
  if (c.vest) { g.fillStyle = c.vest; g.strokeStyle = INK; g.lineWidth = 5; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * W2 * 1.2, top - 10); g.lineTo(s * W2 * .22, top - 10); g.lineTo(s * W2 * .3, by + H2 * .2); g.lineTo(s * W2 * .26, bot + 10); g.lineTo(s * W2 * 1.2, bot + 10); g.closePath(); g.fill(); g.stroke(); }
    g.fillStyle = c.button ?? '#d9b44a'; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(W2 * .38, by - H2 * .35 + k * H2 * .32, 7, 0, 7); g.fill(); } }
  // layered outfit pieces (all optional): suspenders, sash, strap, open jacket, collar, bib, fringe, big buckle, badge
  g.strokeStyle = INK;
  if (c.suspenders) for (const s of [-1, 1]) { g.fillStyle = c.suspenders; g.lineWidth = 3; g.beginPath(); g.rect(s * W2 * .42 - 8, top - 4, 16, bodyH); g.fill(); g.stroke(); g.fillStyle = '#d9b44a'; g.beginPath(); g.arc(s * W2 * .42, by + H2 * .1, 6, 0, 7); g.fill(); }
  if (c.sash || c.strap) { g.fillStyle = c.sash ?? c.strap; g.lineWidth = 4; const sw = c.sash ? 30 : 14; g.beginPath(); g.moveTo(-W2 * 1.1, top + 10); g.lineTo(-W2 * 1.1 + sw, top + 10); g.lineTo(W2 * 1.1, bot - 30 + sw); g.lineTo(W2 * 1.1 - sw, bot - 30 + sw); g.closePath(); g.fill(); g.stroke();
    if (c.strap) { g.fillStyle = '#d9b44a'; g.fillRect(-10, by - 14, 16, 16); g.strokeRect(-10, by - 14, 16, 16); } }
  if (c.jacket) { const lap = c.lapel ?? 'rgba(0,0,0,.22)'; for (const s of [-1, 1]) { g.fillStyle = c.jacket; g.lineWidth = 5; g.beginPath(); g.moveTo(s * W2 * 1.2, top - 10); g.lineTo(s * W2 * .3, top - 10); g.lineTo(s * W2 * .18, by + H2 * .1); g.lineTo(s * W2 * .3, bot + 10); g.lineTo(s * W2 * 1.2, bot + 10); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = lap; g.beginPath(); g.moveTo(s * W2 * .3, top - 6); g.lineTo(s * W2 * .62, top - 6); g.lineTo(s * W2 * .22, by - H2 * .15); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 3; g.strokeRect(s * W2 * .62 - 20, by + H2 * .25, 40, 6); g.strokeStyle = INK; }
    g.fillStyle = c.button ?? '#d9b44a'; for (let k = 0; k < 2; k++) { g.beginPath(); g.arc(W2 * .3, by + H2 * (.05 + k * .3), 6, 0, 7); g.fill(); } }
  if (c.apron) { g.fillStyle = c.apron; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(-W2 * .5, top + 30); g.lineTo(W2 * .5, top + 30); g.lineTo(W2 * .58, by - H2 * .05); g.lineTo(W2 * .75, bot + 10); g.lineTo(-W2 * .75, bot + 10); g.lineTo(-W2 * .58, by - H2 * .05); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-W2 * .45, top + 30); g.lineTo(-W2 * .2, top - 5); g.moveTo(W2 * .45, top + 30); g.lineTo(W2 * .2, top - 5); g.stroke();
    g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 3; g.strokeRect(-W2 * .32, by + H2 * .25, W2 * .64, H2 * .3); g.beginPath(); g.moveTo(0, by + H2 * .25); g.lineTo(0, by + H2 * .55); g.stroke(); }
  if (c.bib) { g.fillStyle = '#fbfbf5'; g.lineWidth = 4; g.beginPath(); g.rect(-W2 * .5, by - H2 * .35, W2, H2 * .55); g.fill(); g.stroke(); g.fillStyle = INK; g.font = `bold ${Math.round(H2 * .38)}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(c.bib), 0, by - H2 * .07); }
  if (c.fringe) { g.fillStyle = c.fringe; g.beginPath(); g.moveTo(-W2, top + 30); g.quadraticCurveTo(0, top + 70, W2, top + 30); g.lineTo(W2, top); g.lineTo(-W2, top); g.closePath(); g.fill(); g.strokeStyle = '#fbfbf5'; g.lineWidth = 3; for (let x = -W2 * .8; x <= W2 * .8; x += 12) { const yy = top + 30 + 40 * (1 - (x / W2) ** 2); g.beginPath(); g.moveTo(x, yy - 4); g.lineTo(x, yy + 12); g.stroke(); } g.strokeStyle = INK; }
  if (c.buckle && c.belt) { g.fillStyle = c.buckle; g.lineWidth = 4; g.beginPath(); g.ellipse(0, by + bodyH * .18 + 10, 26, 18, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(0, by + bodyH * .18 + 10, 12, 8, 0, 0, 7); g.stroke(); }
  if (c.medals) for (let k = 0; k < (+c.medals || 3); k++) { const mx = -W2 * .62 + k * 22, my = by - H2 * .38; g.strokeStyle = INK; g.lineWidth = 3; g.fillStyle = ['#c8302a', '#2a6ac8', '#2f9a4a', '#e2b33c'][k % 4]; g.fillRect(mx - 8, my - 14, 16, 18); g.strokeRect(mx - 8, my - 14, 16, 18); g.fillStyle = '#e2b33c'; g.beginPath(); g.arc(mx, my + 14, 9, 0, 7); g.fill(); g.stroke(); }
  if (c.badge) { g.fillStyle = c.badge; g.lineWidth = 3; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? 8 : 18; g.lineTo(-W2 * .45 + Math.cos(a) * rr, by - H2 * .3 + Math.sin(a) * rr); } g.closePath(); g.fill(); g.stroke(); }
  g.restore(); g.lineWidth = 7; g.strokeStyle = INK; tunic(); g.stroke();
  if (c.collar) { g.fillStyle = c.collar; g.lineWidth = 4; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, top + 6); g.lineTo(s * W2 * .5, top - 2); g.lineTo(s * W2 * .2, top + 34); g.closePath(); g.fill(); g.stroke(); } }
  if (c.scarf) { g.fillStyle = c.scarf; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(-W2 * .55, top + 6); g.quadraticCurveTo(0, top + 30, W2 * .55, top + 6); g.lineTo(0, top + 70); g.closePath(); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.7)'; for (const [dx, dy] of [[-14, 22], [12, 26], [0, 44]]) { g.beginPath(); g.arc(dx, top + dy, 4, 0, 7); g.fill(); } }
  if (c.cape) { g.fillStyle = c.cape; g.lineWidth = 6; g.beginPath(); g.moveTo(-bodyW * .45, by - bodyH * .35); g.quadraticCurveTo(-bodyW * .7, by + bodyH * .2, -bodyW * .55 - (p.capeWave ?? 0), by + bodyH * .55); g.lineTo(-bodyW * .3, by + bodyH * .45); g.quadraticCurveTo(-bodyW * .35, by, -bodyW * .25, by - bodyH * .4); g.closePath(); g.fill(); g.stroke(); }
  // head
  const hx = (p.look ?? 0) * 6, back3 = p.view === 'back';
  const skin = c.skin ?? '#ffffff';
  if (c.hair === 'long' && !back3) { g.fillStyle = c.hairCol ?? '#3a2616'; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.roundRect(hx - hr * 1.12, hy - hr * .6, hr * 2.24, hr * 1.75, hr * .5); g.fill(); g.stroke(); }
  if (c.ears) { g.fillStyle = skin; g.strokeStyle = INK; g.lineWidth = 6; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(hx + s * hr * .98, hy + hr * .05, hr * .2, hr * .26, 0, 0, 7); g.fill(); g.stroke(); } }
  const [hsx, hsy] = { oval: [.97, 1.03], wide: [1.04, .97], long: [.96, 1.04], round: [1, 1] }[c.headShape] ?? [1, 1], headP = () => { g.beginPath(); g.ellipse(hx, hy, hr * hsx, hr * hsy, 0, 0, 7); };
  g.fillStyle = skin; headP(); g.fill();
  g.save(); headP(); g.clip(); g.fillStyle = 'rgba(120,135,185,.20)'; g.beginPath(); g.ellipse(hx + hr * .25, hy + hr * 1.05, hr * 1.35, hr * .75, 0, 0, 7); g.fill(); g.restore();
  g.lineWidth = 9; g.strokeStyle = INK; headP(); g.stroke();
  g.lineWidth = 3; g.beginPath(); g.ellipse(hx + 2, hy - 1, hr * hsx * 1.015, hr * hsy * .99, .3, .2, 5.9); g.stroke();   // second pen pass: hand-drawn edge
  if (c.beard && !back3) { g.fillStyle = c.beard; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(hx - hr * .92, hy + hr * .1); g.quadraticCurveTo(hx - hr * .8, hy + hr * 1.35, hx, hy + hr * 1.4); g.quadraticCurveTo(hx + hr * .8, hy + hr * 1.35, hx + hr * .92, hy + hr * .1); g.quadraticCurveTo(hx + hr * .5, hy + hr * .75, hx, hy + hr * .72); g.quadraticCurveTo(hx - hr * .5, hy + hr * .75, hx - hr * .92, hy + hr * .1); g.fill(); g.stroke(); }
  hairTop(g, c, hx, hy, hr, back3);
  if (!back3) face(g, { ...(p.face ?? {}), moustache: c.moustache, skin, nose: c.nose, glasses: c.glasses, monocle: c.monocle, cigar: c.cigar, cheeks: c.cheeks, eyeStyle: c.eyes, eyeGap: c.eyeGap, eyeSize: c.eyeSize, eyeY: c.eyeY, browStyle: c.brows, browCol: c.browCol, freckles: c.freckles, wrinkles: c.wrinkles, mole: c.mole, scar: c.scar, bags: c.bags, rest: c.mouth, persona: c.persona }, hx, hy, hr, Math.max(-1, Math.min(1, (p.look ?? 0) + (c.turn ?? ((String(c.tunic) + c.hair + c.eyes + c.hat).length % 2 ? .35 : -.35)))));
  headwear(g, c, hx, hy, hr, back3);
  if (c.bandage || p.bandage) { g.save(); headP(); g.clip(); g.fillStyle = '#f6f4ee'; g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(hx - hr * 1.1, hy - hr * .62); g.lineTo(hx + hr * 1.1, hy - hr * .78); g.lineTo(hx + hr * 1.1, hy - hr * .42); g.lineTo(hx - hr * 1.1, hy - hr * .3); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(hx - hr * .98, hy - hr * .6); g.lineTo(hx + hr * .98, hy - hr * .74); g.moveTo(hx - hr * 1.0, hy - hr * .33); g.lineTo(hx + hr * 1.0, hy - hr * .45); g.stroke(); g.restore(); headP(); g.lineWidth = 7; g.stroke(); }
  if (c.blindfold || p.blindfold) { g.save(); headP(); g.clip(); g.fillStyle = '#2a2a3a'; g.fillRect(hx - hr * 1.1, hy - hr * .28, hr * 2.2, hr * .34); g.restore(); g.strokeStyle = INK; g.lineWidth = 7; headP(); g.stroke(); }
  // front arm(s)
  arms.forEach((A, i) => { if (i === back) return; limb(g, sh[i], hands[i], A.bend ?? (i ? -12 : 12), 9); });
  (p.props ?? []).forEach((k, i) => k && prop(g, k, hands[i], hands[1 - i], flip));
  arms.forEach((A, i) => { if (i === back) return; hand(g, c, hands[i]); });
  if (p.shield === 'front') shield(g, hands[0][0] + 20, hands[0][1] - 30, p.shieldS ?? 1);
  if (p.zzz) { g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 5; g.font = '900 54px "Inter Display"'; g.textAlign = 'center';
    p.zzz.forEach(([x, y, s, a]) => { g.globalAlpha = a; g.save(); g.translate(hx + x, hy - hr + y); g.scale(s, s); g.strokeText('Z', 0, 0); g.fillText('Z', 0, 0); g.restore(); }); g.globalAlpha = 1; }
  g.restore();
}

// ——— animals ———
export function drawGoose(g, p) {   // 512×512 canvas (2 m), feet at y 500
  g.clearRect(0, 0, 512, 512); g.save(); g.translate(256, 500 + (p.bob ?? 0)); g.scale(p.flip ? -1 : 1, 1);
  const neck = p.neck ?? 0, honk = p.honk ?? 0, flap = p.flap ?? 0;
  g.lineWidth = 6; g.strokeStyle = INK; g.lineJoin = 'round';
  for (const s of [-1, 1]) { g.strokeStyle = '#e07a1c'; g.lineWidth = 7; g.beginPath(); g.moveTo(s * 18, -70); g.lineTo(s * 22 + (p.step ?? 0) * s * 10, -4); g.stroke(); g.fillStyle = '#e88a2a'; g.beginPath(); g.ellipse(s * 22 + 14 + (p.step ?? 0) * s * 10, -4, 20, 7, 0, 0, 7); g.fill(); }
  g.strokeStyle = INK; g.lineWidth = 6;
  const body = () => { g.beginPath(); g.ellipse(0, -130, 105, 66, -.1, 0, 7); };
  outlined(g, body, '#f7f6f1', 6);
  g.beginPath(); g.moveTo(-100, -140); g.lineTo(-150, -175); g.lineTo(-95, -118); g.closePath(); g.fillStyle = '#f7f6f1'; g.fill(); g.stroke();   // tail
  // wing
  g.save(); g.translate(-10, -150); g.rotate(-flap * 1.1); g.fillStyle = '#e6e3da'; g.beginPath(); g.ellipse(-20, 10, 70, 34 + flap * 10, -.2, 0, 7); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 3; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(-70 + k * 22, 20); g.lineTo(-40 + k * 22, 34); g.stroke(); } g.restore();
  // neck + head
  const nx = 72 + neck * 30, ny = -250 - neck * 60;
  g.strokeStyle = INK; g.lineWidth = 46; g.lineCap = 'round'; g.beginPath(); g.moveTo(60, -150); g.quadraticCurveTo(90 + neck * 10, -190, nx, ny); g.stroke();
  g.strokeStyle = '#f7f6f1'; g.lineWidth = 34; g.stroke();
  g.fillStyle = '#f7f6f1'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.arc(nx, ny, 34, 0, 7); g.fill(); g.stroke();
  // beak (opens on honk)
  g.fillStyle = '#f08a22'; g.save(); g.translate(nx + 26, ny + 4);
  g.beginPath(); g.moveTo(0, -12); g.lineTo(58, -6 - honk * 14); g.lineTo(4, 4); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(0, 2); g.lineTo(52, 8 + honk * 22); g.lineTo(0, 14); g.closePath(); g.fill(); g.stroke(); g.restore();
  // eye: angry brow when honking
  g.fillStyle = INK; g.beginPath(); g.ellipse(nx + 8, ny - 8, 6, 9, 0, 0, 7); g.fill();
  if (p.angry) { g.lineWidth = 7; g.beginPath(); g.moveTo(nx - 10, ny - 30); g.lineTo(nx + 22, ny - 18); g.stroke(); }
  g.restore();
  if (honk > .3) { g.save(); g.strokeStyle = '#fff'; g.lineWidth = 6; const cx = 256 + (p.flip ? -1 : 1) * (nx + 100); for (let k = 0; k < 3; k++) { g.globalAlpha = .9 - k * .25; g.beginPath(); g.arc(cx, 500 + ny + 4, 26 + k * 22 + honk * 10, -.6, .6); g.stroke(); } g.restore(); }
}
export function drawDog(g, p) {   // sleeping dog, 512×256 canvas (2 m × 1 m), ground at 246
  g.clearRect(0, 0, 512, 256); g.save(); g.translate(256, 246); g.lineWidth = 6; g.strokeStyle = INK; g.lineJoin = 'round';
  const br = 1 + Math.sin((p.t ?? 0) * 2.2) * .03;
  const body = () => { g.beginPath(); g.ellipse(0, -48, 120 * br, 46 * br, 0, Math.PI, 0); g.lineTo(120, -4); g.lineTo(-120, -4); g.closePath(); };
  outlined(g, body, '#b07a48', 6);
  g.fillStyle = '#b07a48'; g.beginPath(); g.ellipse(110, -36, 52, 38, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#6e4628'; g.beginPath(); g.ellipse(92, -70, 18, 30, -.5, 0, 7); g.fill(); g.stroke();
  g.lineWidth = 5; g.beginPath(); g.arc(120, -38, 10, Math.PI * .15, Math.PI * .85); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.arc(160, -34, 8, 0, 7); g.fill();
  g.beginPath(); g.moveTo(-118, -30); g.quadraticCurveTo(-160, -20, -150, -6); g.stroke();
  g.restore();
}

// the emu: 512×1024 canvas like a person (2 m × 4 m), feet at y 1000. p: { run (phase, 0 = standing), peck 0..1, look, flip, smug, wink, chew, bob }
export function drawEmu(g, p) {
  g.clearRect(0, 0, CW, CH); g.save(); g.translate(CW / 2, FOOT + (p.bob ?? 0)); g.scale(p.flip ? -1 : 1, 1); g.lineJoin = 'round'; g.lineCap = 'round';
  const run = p.run, ph = run ?? 0, amp = run == null ? 0 : 1, peck = p.peck ?? 0;
  // legs (two-jointed, backwards knees)
  for (const k of [0, 1]) { const s = Math.sin(ph + k * Math.PI) * amp, lift = Math.max(0, -Math.cos(ph + k * Math.PI)) * amp;
    const hip = [-10 + k * 14, -330], knee = [hip[0] - 40 + s * 30, -190 - lift * 30], foot = [hip[0] + s * 95, -lift * 50];
    g.strokeStyle = INK; g.lineWidth = 20; g.beginPath(); g.moveTo(...hip); g.lineTo(...knee); g.lineTo(...foot); g.stroke();
    g.strokeStyle = '#7d6a58'; g.lineWidth = 11; g.stroke();
    g.strokeStyle = INK; g.lineWidth = 7; for (const a of [-.5, 0, .5]) { g.beginPath(); g.moveTo(...foot); g.lineTo(foot[0] + 34 * Math.cos(a), foot[1] + 8 * Math.sin(a) + 4); g.stroke(); } }
  // shaggy body
  const body = () => { g.beginPath(); for (let i = 0; i <= 36; i++) { const a = i / 36 * Math.PI * 2, rr = 1 + (i % 2) * .07; g.lineTo(-10 + Math.cos(a) * 150 * rr, -390 + Math.sin(a) * 105 * rr); } g.closePath(); };
  outlined(g, body, '#6a4f3a', 7);
  g.strokeStyle = 'rgba(30,20,12,.45)'; g.lineWidth = 4; for (let i = 0; i < 16; i++) { const x = -130 + i * 17, y = -420 + Math.sin(i * 2.3) * 30; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - 10, y + 40, x - 22, y + 70); g.stroke(); }
  // neck + head: up (proud) → down (pecking)
  const hx = 95 + peck * 100, hy = -680 + peck * 520 + Math.sin(ph * 2) * 10 * amp;
  g.strokeStyle = INK; g.lineWidth = 44; g.beginPath(); g.moveTo(90, -420); g.quadraticCurveTo(130 + peck * 60, -520 + peck * 200, hx, hy); g.stroke();
  g.strokeStyle = '#8fa0b8'; g.lineWidth = 31; g.stroke();   // blue-grey bare neck
  g.fillStyle = '#8fa0b8'; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.ellipse(hx, hy, 50, 42, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#5a4433'; g.beginPath(); g.ellipse(hx - 14, hy - 30, 38, 16, -.2, Math.PI, 0); g.fill();   // head fluff
  // beak (chewing opens it a little)
  const ch = p.chew ? Math.abs(Math.sin(p.chew)) * 10 : 0;
  g.fillStyle = '#3c3530'; g.beginPath(); g.moveTo(hx + 38, hy - 4); g.lineTo(hx + 92, hy + 6); g.lineTo(hx + 40, hy + 14 + ch); g.closePath(); g.fill(); g.stroke();
  // eye: big, with a smug lid / a wink
  const ex = hx + 10, ey = hy - 8;
  if (p.wink) { g.lineWidth = 7; g.beginPath(); g.arc(ex, ey + 4, 16, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
  else { g.fillStyle = '#fff'; g.beginPath(); g.arc(ex, ey, 19, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(ex + 4 + (p.look ?? 0) * 6, ey + 2, 8, 0, 7); g.fill();
    if (p.smug) { g.fillStyle = '#8fa0b8'; g.beginPath(); g.arc(ex, ey, 19, Math.PI * 1.05, Math.PI * 1.95); g.closePath(); g.fill(); g.lineWidth = 6; g.beginPath(); g.moveTo(ex - 22, ey - 2); g.lineTo(ex + 22, ey - 6); g.stroke(); } }
  g.restore();
}

// ——— a flat actor in the world ———
// small animals on a 512×512 canvas (2 m), feet at y 500, facing right unless flip. p: hop/run (phase), bob, eat, scared, flip
export function drawRabbit(g, p) {
  g.clearRect(0, 0, 512, 512); g.save(); g.translate(256, 500 + (p.bob ?? 0)); g.scale(p.flip ? -1 : 1, 1); g.lineJoin = 'round'; g.lineCap = 'round';
  const h = p.hop != null ? Math.abs(Math.sin(p.hop)) : 0, col = p.col ?? '#c9b8a0', y0 = -h * 50, st = 1 + h * .15;
  g.strokeStyle = INK; g.lineWidth = 6;
  const body = () => { g.beginPath(); g.ellipse(0, y0 - 52, 62 * st, 44 / st, -.15, 0, 7); };
  outlined(g, body, col, 6);
  g.fillStyle = '#f7f6f1'; g.beginPath(); g.arc(-60, y0 - 62, 16, 0, 7); g.fill(); g.stroke();                     // tail
  g.fillStyle = col; g.beginPath(); g.ellipse(-24, y0 - 14 + h * 10, 30, 12, 0, 0, 7); g.fill(); g.stroke();      // back foot
  const hx = 56, hy = y0 - 96 + (p.eat ? 30 : 0);
  for (const [dx, a] of [[-10, -.35], [10, -.1]]) { g.save(); g.translate(hx + dx, hy - 20); g.rotate(a - (p.scared ? .5 : 0) + h * .3); g.fillStyle = col; g.beginPath(); g.ellipse(0, -46, 13, 46, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#e8a8a8'; g.beginPath(); g.ellipse(0, -44, 6, 34, 0, 0, 7); g.fill(); g.restore(); }
  g.fillStyle = col; g.beginPath(); g.arc(hx, hy, 34, 0, 7); g.fill(); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.ellipse(hx + 12, hy - 6, p.scared ? 9 : 6, p.scared ? 11 : 9, 0, 0, 7); g.fill();
  if (p.angry) { g.lineWidth = 6; g.beginPath(); g.moveTo(hx - 2, hy - 26); g.lineTo(hx + 24, hy - 16); g.stroke(); }
  g.fillStyle = '#e88a8a'; g.beginPath(); g.arc(hx + 32, hy + 4, 6, 0, 7); g.fill();
  g.strokeStyle = INK; g.lineWidth = 3; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(hx + 30, hy + 8); g.lineTo(hx + 58, hy + 4 + k * 8); g.stroke(); }
  g.lineWidth = 6; g.fillStyle = col; g.beginPath(); g.ellipse(36 + h * 16, y0 - 8, 18, 9, 0, 0, 7); g.fill(); g.stroke();   // front paw
  g.restore();
}
export function drawPig(g, p) {
  g.clearRect(0, 0, 512, 512); g.save(); g.translate(256, 500 + (p.bob ?? 0)); g.scale(p.flip ? -1 : 1, 1); g.lineJoin = 'round'; g.lineCap = 'round';
  const col = p.col ?? '#f0b2b0', run = p.run ?? 0, by = -120;
  g.strokeStyle = INK; g.lineWidth = 12;
  for (const [x, ph] of [[-60, 0], [-30, Math.PI], [50, Math.PI], [80, 0]]) { const s = Math.sin(run + ph) * (p.run != null ? 22 : 0); g.beginPath(); g.moveTo(x, by + 30); g.lineTo(x + s, -6); g.stroke(); }
  const body = () => { g.beginPath(); g.ellipse(0, by, 120, 70, 0, 0, 7); };
  outlined(g, body, col, 7);
  g.lineWidth = 5; g.beginPath(); g.moveTo(-118, by - 10); g.bezierCurveTo(-150, by - 30, -130, by - 60, -150, by - 50); g.stroke();   // curly tail
  const hx = 120, hy = by - 30 + (p.eat ? 60 : 0);
  g.lineWidth = 6; g.fillStyle = col; g.beginPath(); g.moveTo(hx - 30, hy - 40); g.lineTo(hx - 50, hy - 80); g.lineTo(hx - 6, hy - 52); g.closePath(); g.fill(); g.stroke();   // ear
  g.beginPath(); g.arc(hx, hy, 52, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#e8908e'; g.beginPath(); g.ellipse(hx + 48, hy + 10, 20, 26, 0, 0, 7); g.fill(); g.stroke();   // snout
  g.fillStyle = INK; for (const k of [-1, 1]) { g.beginPath(); g.ellipse(hx + 50, hy + 10 + k * 9, 4, 6, 0, 0, 7); g.fill(); }
  if (p.dead) { g.strokeStyle = INK; g.lineWidth = 5; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(hx - 2, hy - 26 + d * 10); g.lineTo(hx + 18, hy - 6 - d * 10); g.stroke(); } }
  else if (p.wink) { g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.arc(hx + 8, hy - 14, 9, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
  else { g.beginPath(); g.ellipse(hx + 8, hy - 16, p.scared ? 9 : 6, p.scared ? 12 : 9, 0, 0, 7); g.fill(); }
  if (p.halo) { g.strokeStyle = '#ffd84a'; g.lineWidth = 9; g.beginPath(); g.ellipse(hx - 10, hy - 92, 46, 13, 0, 0, 7); g.stroke(); }
  if (p.happy) { g.lineWidth = 5; g.beginPath(); g.arc(hx + 20, hy + 26, 14, .3, 2.2); g.stroke(); }
  g.restore();
}

export function drawPigeon(g, p) {   // 512×512 canvas (2 m), feet at y 500. p.flap 0…1 (wings up), p.fly (wings out, legs tucked), p.hurt (bandage + drooping leg), p.tube (message capsule)
  g.clearRect(0, 0, 512, 512); g.save(); g.translate(256, 470 + (p.bob ?? 0)); g.scale(p.flip ? -1 : 1, 1); g.lineJoin = 'round'; g.lineCap = 'round';
  const fl = p.flap ?? 0, grey = '#9aa3b0', dark = '#6a7380', by = p.fly ? -190 : -120;
  g.strokeStyle = INK; g.lineWidth = 6;
  // legs
  if (!p.fly) for (const s of [-1, 1]) { g.strokeStyle = '#d0505a'; g.lineWidth = 8; g.beginPath(); g.moveTo(s * 16, by + 50); g.lineTo(s * 18, -4); g.stroke(); }
  else { g.strokeStyle = '#d0505a'; g.lineWidth = 8; g.beginPath(); g.moveTo(-20, by + 46); g.lineTo(-44, by + 70); g.stroke(); if (p.hurt) { g.beginPath(); g.moveTo(10, by + 46); g.lineTo(18, by + 110); g.stroke(); } else { g.beginPath(); g.moveTo(6, by + 46); g.lineTo(-18, by + 72); g.stroke(); } }
  if (p.tube) { g.fillStyle = '#c9a24a'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.roundRect(p.fly ? -52 : -30, p.fly ? by + 58 : by + 62, 26, 14, 5); g.fill(); g.stroke(); }
  g.strokeStyle = INK; g.lineWidth = 6;
  // back wing
  const wing = (dy, col, ang) => { g.save(); g.translate(-10, by - 20 + dy); g.rotate(ang); g.fillStyle = col; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-90, -40, -175, -10); g.quadraticCurveTo(-120, 30, 0, 34); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 3; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(-60 - k * 28, -2); g.lineTo(-48 - k * 28, 22); g.stroke(); } g.restore(); };
  if (p.fly) wing(-4, dark, -1.2 + fl * 1.6);
  // tail + body
  g.fillStyle = dark; g.beginPath(); g.moveTo(-70, by + 6); g.lineTo(-160, by + 30); g.lineTo(-150, by - 8); g.closePath(); g.fill(); g.stroke();
  outlined(g, () => { g.beginPath(); g.ellipse(0, by, 92, 58, -.15, 0, 7); }, grey, 6);
  // neck sheen + head
  g.fillStyle = '#5f9a8a'; g.beginPath(); g.ellipse(58, by - 42, 30, 34, .4, 0, 7); g.fill(); g.fillStyle = '#9a6aa8'; g.globalAlpha = .6; g.beginPath(); g.ellipse(48, by - 30, 22, 22, 0, 0, 7); g.fill(); g.globalAlpha = 1;
  g.fillStyle = grey; g.beginPath(); g.arc(78, by - 82, 40, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#e8b04a'; g.beginPath(); g.moveTo(112, by - 90); g.lineTo(150, by - 80); g.lineTo(112, by - 72); g.closePath(); g.fill(); g.stroke();   // beak
  g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(112, by - 94, 8, 5, 0, 0, 7); g.fill();   // cere
  if (p.hurt) { g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(80, by - 102); g.lineTo(100, by - 82); g.moveTo(100, by - 102); g.lineTo(80, by - 82); g.stroke();
    g.fillStyle = '#f4efe6'; g.save(); g.translate(8, by + 4); g.rotate(-.3); g.fillRect(-40, -10, 80, 20); g.strokeRect(-40, -10, 80, 20); g.fillStyle = '#c83a3a'; g.beginPath(); g.arc(0, 0, 6, 0, 7); g.fill(); g.restore(); }
  else { g.fillStyle = '#e86a2a'; g.beginPath(); g.arc(90, by - 92, 11, 0, 7); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(92, by - 92, 6, 0, 7); g.fill(); if (p.brave) { g.lineWidth = 6; g.beginPath(); g.moveTo(70, by - 116); g.lineTo(106, by - 106); g.stroke(); } }
  // front wing
  wing(0, '#b4bcc8', p.fly ? -1.0 + fl * 1.5 : .25);
  g.restore();
}
export const pigeon = (S, o = {}) => new Flat(S, { w: 1.2, h: 1.2, px: [512, 512], foot: 12 / PPM * .6, ...o });

export class Flat {
  constructor(S, { w = 2, h = 4, px = [CW, CH], foot = (CH - FOOT) / PPM, shared = null, emissive = .32 } = {}) {
    this.c = shared?.c ?? TX.canvas(px[0], px[1], () => {}); this.g = this.c.getContext('2d');
    this.t = shared?.t ?? new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4;
    const geo = new THREE.PlaneGeometry(w, h).translate(0, h / 2 - foot, 0);
    this.m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: this.t, alphaTest: .5, side: THREE.DoubleSide, roughness: 1, emissive: '#ffffff', emissiveMap: this.t, emissiveIntensity: emissive }));
    this.m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: .5 });
    this.m.castShadow = true; this.m.receiveShadow = false; S.scene.add(this.m); this.S = S; this.roll = 0;
  }
  at(x, y, z, s = 1) { this.m.position.set(x, y, z); this.m.scale.setScalar(s); return this; }
  face(cam) { const p = this.m.position; this.m.rotation.set(0, Math.atan2(cam.position.x - p.x, cam.position.z - p.z), 0); this.m.rotateZ(this.roll); }
  redraw(fn) { fn(this.g); this.t.needsUpdate = true; }
}
export const person = (S, o) => new Flat(S, o);
export const goose = (S, o = {}) => new Flat(S, { w: 2, h: 2, px: [512, 512], foot: 12 / PPM, ...o });
export const emu = (S, o = {}) => new Flat(S, o);
export const rabbit = (S, o = {}) => new Flat(S, { w: 2, h: 2, px: [512, 512], foot: 12 / PPM, ...o });
export const pig = (S, o = {}) => new Flat(S, { w: 2, h: 2, px: [512, 512], foot: 12 / PPM, ...o });
export const dog = (S, o = {}) => new Flat(S, { w: 2, h: 1, px: [512, 256], foot: 10 / PPM, ...o });

// costumes
// EXPR: one-word moods for pose.face — { face: EXPR.shocked } or { face: { ...EXPR.smug, sweat: 1 } }
export const EXPR = {
  neutral:    { mouth: 'flat' },
  happy:      { eyes: 'happy', mouth: 'smile', blush: 1 },
  laugh:      { eyes: 'happy', mouth: 'gasp', brows: 'up' },
  proud:      { mouth: 'grin', brows: 'up' },
  smug:       { eyes: 'deadpan', mouth: 'smirk', brows: 'raise' },
  deadpan:    { eyes: 'deadpan', mouth: 'flat' },
  suspicious: { eyes: 'glare', mouth: 'wobble', brows: 'raise' },
  shocked:    { eyes: 'wide', mouth: 'gasp', brows: 'up' },
  surprised:  { eyes: 'wide', mouth: 'o', brows: 'up' },
  scared:     { eyes: 'tiny', mouth: 'grit', brows: 'worried', sweat: 1 },
  horrified:  { eyes: 'tiny', mouth: 'gasp', brows: 'worried', gloom: 1, sweat: 1 },
  furious:    { eyes: 'glare', mouth: 'grit', brows: 'angry', anger: 1 },
  shouting:   { eyes: 'angry', mouth: 'shout', brows: 'angry', anger: 1 },
  sad:        { mouth: 'frown', brows: 'worried' },
  crying:     { eyes: 'closed', mouth: 'wobble', brows: 'worried', tears: 1 },
  nervous:    { eyes: 'side', mouth: 'wobble', brows: 'worried', sweat: 1 },
  determined: { eyes: 'glare', mouth: 'clench', brows: 'angry' },
  dizzy:      { eyes: 'spiral', mouth: 'wobble' },
  dead:       { eyes: 'x', mouth: 'flat' },
  sleepy:     { eyes: 'closed', mouth: 'o' },
  embarrassed:{ eyes: 'closed', mouth: 'wobble', blush: 1, sweat: 1 },
};
// DRESS: one-word outfits by job — spread then override: person(S, { ...DRESS.chef, tunic: '#fff' })
export const DRESS = {
  soldier:  { tunic: '#6b7a3a', hat: 'helmet', pockets: 1, belt: '#4a3a22', strap: '#4a3a22', bootTop: 1, boot: '#3a2a1c' },
  officer:  { tunic: '#4f5a33', hat: 'kepi', hatCol: '#4f5a33', pockets: 1, belt: '#5a3a22', sash: '#5a3a22', medals: 3, gloves: 1, bootTop: 1, boot: '#1e1612', moustache: 1 },
  doctor:   { tunic: '#7aa6c2', coat: '#fbfbf5', glasses: 1, tie: '#2a6ac8', boot: '#2a1f18' },
  nurse:    { tunic: '#6fa6c8', apron: '#fbfbf5', hair: 'long', skirt: '#6fa6c8', boot: '#fbfbf5', collar: '#fbfbf5' },
  chef:     { tunic: '#fbfbf5', hat: 'chef', apron: '#e8e4da', scarf: '#c8302a', placket: false, boot: '#2a1f18' },
  farmer:   { tunic: '#c8302a', pattern: 'check', p1: 'rgba(0,0,0,.22)', suspenders: '#3b5c8a', hat: 'slouch', hatCol: '#d9b465', boot: '#5a3a22', bootTop: 1 },
  sailor:   { tunic: '#f4f1ea', hat: 'sailor', collar: '#2c4a7a', scarf: '#c8302a', shorts: '#2c4a7a', boot: '#111' },
  police:   { tunic: '#22304a', hat: 'kepi', hatCol: '#22304a', badge: '#e2b33c', belt: '#111', buckle: '#d9b44a', pockets: 1, boot: '#111' },
  cowboy:   { tunic: '#b5652f', hat: 'slouch', hatCol: '#7a4a24', fringe: '#8a5a30', belt: '#3a2614', buckle: '#d9b44a', scarf: '#c8302a', bootTop: 1, boot: '#6a3e1e', moustache: 1 },
  banker:   { tunic: '#2c2c3a', pattern: 'suit', tie: '#8a1f2a', hat: 'bowler', boot: '#111' },
  mayor:    { tunic: '#2c2c3a', jacket: '#2c2c3a', tie: '#8a1f2a', hat: 'tall', gloves: 1, moustache: 1, boot: '#111', sash: '#c8302a' },
  worker:   { tunic: '#3b5c8a', hat: 'flatcap', suspenders: '#5a3a22', pockets: 1, boot: '#5a3a22', bootTop: 1 },
  miner:    { tunic: '#5a5448', hat: 'helmet', hatCol: '#e2b33c', strap: '#3a2a1c', boot: '#2a1f18', bootTop: 1, cheeks: 0 },
  scientist:{ tunic: '#4a6a4a', coat: '#fbfbf5', glasses: 1, tie: '#1b1714', hair: '#ececec', boot: '#2a1f18' },
  king:     { tunic: '#7a2a8a', hat: 'crown', cape: '#c8302a', belt: '#e2b33c', medals: 2, gloves: 1, beard: '#d9d4c8', boot: '#2a1f18' },
  priest:   { tunic: '#1f1f26', collar: '#fbfbf5', placket: false, boot: '#111' },
  pilot:    { tunic: '#6a4a2c', jacket: '#5a3a22', scarf: '#fbfbf5', hat: 'cap', hatCol: '#5a3a22', gloves: 1, bootTop: 1, boot: '#3a2a1c' },
};
export const ROMAN = { tunic: '#b53a2e', pattern: 'bands', belt: '#5a3a22', skirt: null, hat: 'galea', crest: '#c8302a', metal: '#a7aeb5' };
export const GAUL = { tunic: '#3f7a46', pattern: 'plaid', p1: '#1d3b22', p2: '#e6c252', belt: '#6b4a2a', hair: '#d9a441', long: true, moustache: '#d9a441' };


// ——— animation layer: Actor wraps a Flat, redraws only when the pose changes, and adds life on top of every pose ———
// Set Actor.now = t once per frame. Extra pose keys (not drawn): squash (−.1….1: + stretches tall, − squashes wide), still (no blink/breath).
export class Actor {
  static now = 0; static n = 0;
  constructor(flat, draw, look) { this.f = flat; this.draw = draw; this.look = look; this.key = ''; this.seed = (Actor.n++ * .618) % 1; this.s = 1; }
  set(p) {
    const t = Actor.now, sd = this.seed, { squash = 0, still, ...q } = p;
    if (!still) {
      const per = 2.6 + sd * 1.8;   // blink: eyes shut ~0.1 s every few seconds, out of step between actors
      if (((t + sd * 9) % per) < .1 && q.face?.eyes !== 'closed') q.face = { ...(q.face ?? {}), eyes: 'closed' };
      if (!q.legs && !q.sit) q.bob = (q.bob ?? 0) + Math.round(Math.sin(t * 2.3 + sd * 6) * 3);   // breathing
    }
    const k = JSON.stringify(q); if (k !== this.key) { this.key = k; this.f.redraw(g => this.draw(g, this.look, q)); }
    const m = this.f.m.scale; m.set(this.s * (1 - squash * .5), this.s * (1 + squash), this.s);
    return this;
  }
  at(x, y, z, s = 1) { this.f.at(x, y, z, s); this.s = s; this.f.m.visible = true; return this; }
  hide() { this.f.m.visible = false; return this; }
}
// walk cycle with overlapping action (arms trail the legs) and a little squash on each step
export const walk = (ph, amp = 1, o = {}) => { const s = Math.sin(ph), c = Math.cos(ph), a = Math.sin(ph - .5);
  return { legs: [{ x: -20 + s * 45 * amp, y: 138 - Math.max(0, -c) * 16 * amp, bend: 14 }, { x: 20 - s * 45 * amp, y: 138 - Math.max(0, c) * 16 * amp, bend: -14 }],
    arms: [{ x: -30 - a * 45 * amp, y: 140, bend: 10 + a * 12 }, { x: 30 + a * 45 * amp, y: 140, bend: -10 + a * 12 }], bob: -Math.abs(c) * 9 * amp,
    squash: (Math.abs(c) - .6) * .05 * amp, ...o }; };
// a wild jig: legs kick on the beat, the body bounces (stretch going up, squash landing), arms follow a beat late, the head later still
export const dance = (ph, k = 0, o = {}) => { const s = Math.sin(ph), c = Math.cos(ph), a = Math.sin(ph - .8), b = Math.cos(ph - .8), up = k % 2 ? 1 : -1;
  return { legs: [{ x: -26 + Math.max(0, s) * 55, y: 138 - Math.max(0, s) * 50, bend: 30 }, { x: 26 - Math.max(0, -s) * 55, y: 138 - Math.max(0, -s) * 50, bend: -30 }],
    arms: [{ x: -70 + b * 30, y: up * 120 - 40 + a * 40, bend: 25 + a * 15 }, { x: 70 + b * 30, y: -160 - a * 30, bend: -25 + a * 15 }],
    bob: -Math.abs(c) * 22, lean: Math.sin(ph - .3) * .14, look: Math.sin(ph - 1.2) * .5, squash: (Math.abs(c) - .55) * .14, ...o }; };
