// tex.js — painted canvas textures for the 3D sets (stone, grass, dirt, rock, planks, roof tiles, soft blobs)
import * as THREE from 'three';
export function rng(seed = 1) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }
export function canvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; }
export function tex(c, { repeat = [1, 1], srgb = true, clamp = false } = {}) {
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  t.repeat.set(...repeat); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); const f = v => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };
export function speckle(g, w, h, cols, n, r, R = rng(7)) { for (let i = 0; i < n; i++) { g.fillStyle = cols[Math.floor(R() * cols.length)]; g.globalAlpha = .25 + R() * .35; g.beginPath(); g.arc(R() * w, R() * h, r * (.4 + R()), 0, 7); g.fill(); } g.globalAlpha = 1; }

export function stone(o = {}) {   // staggered cut-stone blocks
  const base = o.base ?? '#9a948a', R = rng(o.seed ?? 3), rows = o.rows ?? 8, cols = o.cols ?? 4;
  return canvas(512, 512, (g, w, h) => {
    g.fillStyle = o.mortar ?? '#4b4740'; g.fillRect(0, 0, w, h);
    const bh = h / rows;
    for (let r = 0; r < rows; r++) { const off = (r % 2) * .5, bw = w / cols;
      for (let c = -1; c <= cols; c++) {
        const x = (c + off) * bw + 4, y = r * bh + 4, ww = bw - 8, hh = bh - 8, k = .82 + R() * .3;
        g.fillStyle = shade(base, k); g.fillRect(x, y, ww, hh);
        g.fillStyle = shade(base, k * 1.18); g.fillRect(x, y, ww, 6);                 // lit top bevel
        g.fillStyle = shade(base, k * .68); g.fillRect(x, y + hh - 7, ww, 7);          // shadowed bottom
        g.fillStyle = shade(base, k * .8); g.fillRect(x + ww - 5, y, 5, hh);
        if (R() < .25) { g.strokeStyle = shade(base, .5); g.lineWidth = 2; g.beginPath(); let px = x + R() * ww, py = y; g.moveTo(px, py); for (let i = 0; i < 4; i++) { px += (R() - .5) * 30; py += hh / 4; g.lineTo(px, py); } g.stroke(); }
      } }
    speckle(g, w, h, ['#000', '#fff'], 900, 2, R);
  });
}
export function ground(o = {}) {   // grass or dirt, painterly patches
  const R = rng(o.seed ?? 5), cols = o.cols ?? ['#3f6b2a', '#4f7f31', '#5d8f38', '#2f5421'];
  return canvas(512, 512, (g, w, h) => {
    g.fillStyle = cols[1]; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) { g.fillStyle = cols[Math.floor(R() * cols.length)]; g.globalAlpha = .35; const x = R() * w, y = R() * h, r = 20 + R() * 60; for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { g.beginPath(); g.ellipse(x + dx, y + dy, r, r * .7, R() * 3, 0, 7); g.fill(); } }
    g.globalAlpha = 1; speckle(g, w, h, o.spk ?? ['#26401a', '#7aa84a', '#1d3313'], 2500, 2.2, R);
    if (o.blades) { g.lineWidth = 2; for (let i = 0; i < 1400; i++) { const x = R() * w, y = R() * h; g.strokeStyle = cols[Math.floor(R() * cols.length)]; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - .5) * 6, y - 8 - R() * 10); g.stroke(); } }
  });
}
export function rock(o = {}) {   // layered cliff rock
  const R = rng(o.seed ?? 9), base = o.base ?? '#8a7f70';
  return canvas(512, 512, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h;) { const bh = 18 + R() * 40; g.fillStyle = shade(base, .75 + R() * .45); g.fillRect(0, y, w, bh);
      g.fillStyle = shade(base, .55); g.fillRect(0, y + bh - 4, w, 4); y += bh; }
    g.strokeStyle = shade(base, .45); g.lineWidth = 3;
    for (let i = 0; i < 30; i++) { let x = R() * w, y = R() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (R() - .5) * 40; y += 15 + R() * 20; g.lineTo(x, y); } g.stroke(); }
    speckle(g, w, h, ['#000', '#fff', shade(base, 1.3)], 1800, 2.5, R);
  });
}
export function planks(o = {}) {
  const R = rng(o.seed ?? 4), base = o.base ?? '#7a5233';
  return canvas(256, 256, (g, w, h) => {
    const n = o.n ?? 6, pw = w / n;
    for (let i = 0; i < n; i++) { g.fillStyle = shade(base, .8 + R() * .35); g.fillRect(i * pw, 0, pw, h); g.fillStyle = shade(base, .5); g.fillRect(i * pw, 0, 3, h);
      g.strokeStyle = shade(base, .65); g.lineWidth = 1.5; for (let k = 0; k < 5; k++) { const x = i * pw + 8 + R() * (pw - 16); g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 6, h * .3, x - 6, h * .6, x + 3, h); g.stroke(); } }
    speckle(g, w, h, ['#000'], 300, 1.5, R);
  });
}
export function tiles(o = {}) {   // terracotta roof
  const R = rng(o.seed ?? 6), base = o.base ?? '#a4513a';
  return canvas(256, 256, (g, w, h) => {
    g.fillStyle = shade(base, .5); g.fillRect(0, 0, w, h);
    const rows = 8, cols = 8, th = h / rows, tw = w / cols;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const x = c * tw + (r % 2) * tw / 2, y = r * th, k = .8 + R() * .35;
      const gr = g.createLinearGradient(x, 0, x + tw, 0); gr.addColorStop(0, shade(base, k * .7)); gr.addColorStop(.45, shade(base, k * 1.15)); gr.addColorStop(1, shade(base, k * .75));
      g.fillStyle = gr; g.beginPath(); g.roundRect(x + 2, y + 2, tw - 4, th, 8); g.fill(); }
  });
}
export function blob(o = {}) {   // soft round sprite (clouds, smoke, glow)
  return canvas(256, 256, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, o.c0 ?? 'rgba(255,255,255,1)'); gr.addColorStop(o.mid ?? .5, o.c1 ?? 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
}
export function cloud(seed = 1) {
  const R = rng(seed);
  return canvas(512, 256, (g, w, h) => { for (let i = 0; i < 26; i++) { const x = w * (.15 + R() * .7), y = h * (.45 + (R() - .5) * .35), r = 30 + R() * 70; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } });
}
export function bladeTex(o = {}) {   // one grass clump with alpha; o.cols recolours it, o.ears adds wheat heads
  const cols = o.cols ?? ['#3d6a26', '#4f822f', '#66983a', '#2e521c'];
  return canvas(128, 128, (g, w, h) => { const R = rng(11);
    for (let i = 0; i < 26; i++) { const x = 20 + R() * 88, bend = (R() - .5) * 40, top = (o.ears ? 22 : 10) + R() * 50; const c = cols[Math.floor(R() * cols.length)];
    g.fillStyle = c; g.beginPath(); g.moveTo(x - 4, h); g.quadraticCurveTo(x + bend * .3, (h + top) / 2, x + bend, top); g.quadraticCurveTo(x + bend * .3 + 2, (h + top) / 2, x + 4, h); g.fill();
    if (o.ears) { g.fillStyle = o.ears; g.beginPath(); g.ellipse(x + bend, top - 8, 4, 12, bend * .01, 0, 7); g.fill(); } } });
}
