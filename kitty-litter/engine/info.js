// info.js — numbers and headlines that live IN the scene instead of floating over it: a newspaper someone holds up,
// a tear-off calendar that flips (MONTH 5 → 6), a gauge with a moving needle, a pinned map/diagram board.
// Each is a THREE.Group you place yourself (g.position / rotation / visible) with a canvas face drawn in the
// film's font, so it is lit, shadowed and focused like any prop. Shoot them close (fov 30–40) as insert shots.
import * as THREE from 'three';
import * as TX from './tex.js';
import { stdMat, block } from './world.js';
import { skyEnv } from './elements.js';

const INK = '#1b1714', FONT = '"Inter Display", Inter, sans-serif';
// a canvas-textured plane w×h metres (slightly self-lit so print reads in any mood); redraw(fn(g, W, H)) repaints it
function face(w, h, px = 512, glow = .3) {
  const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * h / w);
  const g = c.getContext('2d'), map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 12, 1), new THREE.MeshStandardMaterial({ map, roughness: .9, emissiveMap: map, emissive: '#ffffff', emissiveIntensity: glow }));
  mesh.castShadow = mesh.receiveShadow = true;
  let key = null;
  return { mesh, c, g, redraw(fn, k = Math.random()) { if (k === key && document.fonts.status === 'loaded') return; key = k; g.save(); fn(g, c.width, c.height); g.restore(); map.needsUpdate = true; } };
}
const fit = (g, text, max, size, weight = 900) => { let s = size; do g.font = `${weight} ${s}px ${FONT}`; while (g.measureText(text).width > max && (s -= 2) > 10); return s; };

// newspaper(S, { name, headline, sub, draw }) — a front page; draw(g, x, y, w, h) fills the picture box (optional)
export function newspaper(S, { name = 'THE DAILY HERALD', headline = 'EXTRA!', sub = '', draw, w = .62, h = .86, curl = .035 } = {}) {
  const G = new THREE.Group(), F = face(w, h, 640);
  const pos = F.mesh.geometry.attributes.position; for (let i = 0; i < pos.count; i++) pos.setZ(i, curl * Math.cos(pos.getX(i) / w * Math.PI));   // soft paper bend
  F.mesh.geometry.computeVertexNormals(); G.add(F.mesh); S.scene.add(G);
  F.redraw((g, W, H) => {
    g.fillStyle = '#efe6cc'; g.fillRect(0, 0, W, H); g.globalAlpha = .08; g.fillStyle = '#7a5a2a'; for (let i = 0; i < 900; i++) g.fillRect(Math.random() * W, Math.random() * H, 2, 2); g.globalAlpha = 1;
    g.fillStyle = INK; g.textAlign = 'center'; fit(g, name, W * .86, 58, 900); g.fillText(name, W / 2, 80);
    g.fillRect(30, 98, W - 60, 5); g.fillRect(30, 108, W - 60, 2);
    fit(g, headline, W * .88, 92); g.fillText(headline, W / 2, 205);
    if (sub) { fit(g, sub, W * .8, 30, 700); g.fillText(sub, W / 2, 250); }
    const py = 275, ph = H * .36; g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(40, py, W - 80, ph);
    if (draw) { g.save(); g.beginPath(); g.rect(40, py, W - 80, ph); g.clip(); draw(g, 40, py, W - 80, ph); g.restore(); }
    else { g.fillStyle = '#cfc4a6'; g.fillRect(42, py + 2, W - 84, ph - 4); }
    g.fillStyle = 'rgba(27,23,20,.55)'; const cols = 3, cw = (W - 80 - (cols - 1) * 20) / cols;
    for (let k = 0; k < cols; k++) for (let y = py + ph + 30; y < H - 30; y += 16) g.fillRect(40 + k * (cw + 20), y, cw * (y % 64 === 0 ? .6 : 1), 6);
  });
  return G;
}

// calendar(S, { label }) — tear-off page on a wooden block. cal.show(n, prev, u): page n, with the old page `prev`
// flipping up and away over u 0→1 (u ≥ 1: just n). Label: 'MONTH', 'DAY', 'WEEK', 'YEAR'…
export function calendar(S, { label = 'DAY', w = .34, h = .4, col = '#d8302a' } = {}) {
  const G = new THREE.Group(), base = block(w + .06, h + .08, .06, stdMat('calwood', () => TX.planks({ base: '#7a5232' })), 1);
  base.position.set(0, 0, -.04); base.castShadow = true; G.add(base);
  const A = face(w, h, 360), B = face(w, h, 360), hinge = new THREE.Group(); hinge.position.y = h / 2; G.add(A.mesh, hinge);
  B.mesh.position.y = -h / 2; B.mesh.position.z = .004; hinge.add(B.mesh); S.scene.add(G);
  for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(.018, .005, 6, 12), new THREE.MeshStandardMaterial({ color: '#8a8e94', metalness: .8, roughness: .3 })); r.position.set(s * w * .25, h / 2, .005); G.add(r); }
  const page = n => (g, W, H) => { g.fillStyle = '#fbf8f0'; g.fillRect(0, 0, W, H); g.fillStyle = col; g.fillRect(0, 0, W, H * .24);
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; fit(g, label, W * .8, 56); g.fillText(label, W / 2, H * .13);
    g.fillStyle = INK; fit(g, String(n), W * .82, 260); g.fillText(String(n), W / 2, H * .62); g.strokeStyle = 'rgba(0,0,0,.15)'; g.lineWidth = 3; g.strokeRect(1, 1, W - 2, H - 2); };
  G.show = (n, prev = n, u = 1) => { A.redraw(page(n), 'a' + n); const f = u < 1 && prev !== n; B.mesh.visible = f;
    if (f) { B.redraw(page(prev), 'b' + prev); hinge.rotation.x = -Math.PI * .95 * u * u; } };
  G.show(1); return G;
}

// dial(S, { min, max, unit, red: [a, b], label }) — round gauge; g.set(v) swings the needle (no repaint)
export function dial(S, { min = 0, max = 100, unit = '', red = null, label = '', r = .2, ticks = 4 } = {}) {
  const G = new THREE.Group(), brass = new THREE.MeshStandardMaterial({ color: '#c8a040', metalness: .85, roughness: .28, envMap: skyEnv(S) });
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r, r * .09, 10, 40), brass); G.add(rim);
  const back = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.02, r * 1.02, r * .25, 32), brass); back.rotation.x = Math.PI / 2; back.position.z = -r * .14; G.add(back);
  const F = face(r * 2, r * 2, 512); F.mesh.geometry = new THREE.CircleGeometry(r, 48); G.add(F.mesh);
  const A0 = Math.PI * .75, SW = Math.PI * 1.5, ang = v => A0 + SW * (v - min) / (max - min);   // 7:30 → 4:30 o'clock, canvas angles
  F.redraw((g, W) => { const c = W / 2, R = W * .46; g.fillStyle = '#f7f3e8'; g.beginPath(); g.arc(c, c, W / 2, 0, 7); g.fill();
    if (red) { g.strokeStyle = '#d8302a'; g.lineWidth = R * .14; g.beginPath(); g.arc(c, c, R * .86, ang(red[0]), ang(red[1])); g.stroke(); }
    g.strokeStyle = INK; g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 0; i <= ticks * 4; i++) { const a = A0 + SW * i / (ticks * 4), big = i % 4 === 0; g.lineWidth = big ? 7 : 3; g.beginPath();
      g.moveTo(c + Math.cos(a) * R * (big ? .72 : .8), c + Math.sin(a) * R * (big ? .72 : .8)); g.lineTo(c + Math.cos(a) * R * .93, c + Math.sin(a) * R * .93); g.stroke();
      if (big) { const v = Math.round(min + (max - min) * i / (ticks * 4)); g.font = `900 ${R * .17}px ${FONT}`; g.fillText(v, c + Math.cos(a) * R * .55, c + Math.sin(a) * R * .55); } }
    g.font = `900 ${R * .16}px ${FONT}`; if (unit) g.fillText(unit, c, c + R * .62); if (label) { g.font = `700 ${R * .12}px ${FONT}`; g.fillText(label, c, c - R * .3); } });
  F.mesh.position.z = .002;
  const needle = new THREE.Group(), nm = new THREE.MeshStandardMaterial({ color: '#c8302a', roughness: .5 });
  const n = new THREE.Mesh(new THREE.BoxGeometry(r * .8, r * .045, .006), nm); n.position.x = r * .32; needle.add(n);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * .08, r * .08, .02, 16), new THREE.MeshStandardMaterial({ color: INK })); hub.rotation.x = Math.PI / 2; needle.add(hub);
  needle.position.z = .012; G.add(needle);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(r, 40), new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: .08, roughness: .05, metalness: .2 }));
  glass.position.z = .02; G.add(glass);
  G.traverse(o => { if (o.isMesh) o.castShadow = true; }); S.scene.add(G);
  G.set = v => { needle.rotation.z = -ang(Math.min(max, Math.max(min, v))); };   // canvas y is down, so negate
  G.set(min); return G;
}

// board(S, { w, h, draw, cork }) — a pinned paper sheet on a wooden board; b.set(p) repaints draw(g, W, H, p)
// when p changes (p: 0…1 progress for a route drawing itself, a bar filling, a tally growing…)
export function board(S, { w = 1, h = .7, draw = () => {}, paper = '#e2cc98', px = 768, glow = .1 } = {}) {
  const G = new THREE.Group(), frame = block(w + .1, h + .1, .05, stdMat('boardwood', () => TX.planks({ base: '#6a4628' })), 1);
  frame.position.z = -.03; frame.castShadow = true; G.add(frame);
  const F = face(w, h, px, glow); G.add(F.mesh);
  for (const [x, y] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const p = new THREE.Mesh(new THREE.SphereGeometry(.014, 10, 8), new THREE.MeshStandardMaterial({ color: '#c8302a', roughness: .4 })); p.position.set(x * (w / 2 - .04), y * (h / 2 - .04), .01); G.add(p); }
  S.scene.add(G);
  G.set = p => F.redraw((g, W, H) => { g.fillStyle = paper; g.fillRect(0, 0, W, H); g.globalAlpha = .07; g.fillStyle = '#5a3a1a';
    for (let i = 0; i < 1200; i++) g.fillRect((i * 97.3) % W, (i * 57.1) % H, 3, 3); g.globalAlpha = 1;
    const vg = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .3, W / 2, H / 2, Math.max(W, H) * .75); vg.addColorStop(0, 'rgba(120,80,30,0)'); vg.addColorStop(1, 'rgba(120,80,30,.35)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
    draw(g, W, H, p); }, Math.round(p * 200));
  G.set(0); return G;
}

// ——— table-map drawing kit (use inside board({ draw }) or any canvas) ———
// drawMap(g, W, H, p, { contours, labels, paths, scale, coast }) — parchment map: contour rings, a coast/border edge,
// stencil labels, dashed or solid routes that draw themselves with p (0…1) and end in a pin, and a scale bar.
// paths: [{ pts: [[u,v]…] (0…1 of the sheet), col, w, dash, zig (zig-zag amplitude, the "wiggly" route), from: 0, to: 1 }]
// labels: [[text, u, v, size]], contours: [[u, v, r]], scale: { u, v0, v1, text } (vertical bar), coast: v (bottom land edge)
export function drawMap(g, W, H, p = 1, { contours = [], labels = [], paths = [], scale, coast } = {}) {
  g.strokeStyle = 'rgba(90,60,30,.35)'; g.lineWidth = 3;
  for (const [u, v, r] of contours) for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(u * W, v * H, r * W * (1 - k * .3), r * W * .7 * (1 - k * .3), .3, 0, 7); g.stroke(); }
  if (coast != null) { g.fillStyle = 'rgba(140,170,170,.5)'; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 20) g.lineTo(x, coast * H + Math.sin(x * .03) * 10 + Math.sin(x * .011) * 16); g.lineTo(W, H); g.closePath(); g.fill(); g.strokeStyle = 'rgba(60,50,40,.6)'; g.stroke(); }
  for (const P of paths) {
    const pts = P.pts.map(([u, v]) => [u * W, v * H]), seg = [], L = [0];
    for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L.push(L[i - 1] + d); }
    const tot = L[L.length - 1], upto = tot * Math.max(0, Math.min(1, ((P.to ?? 1) === (P.from ?? 0) ? 1 : (p - (P.from ?? 0)) / ((P.to ?? 1) - (P.from ?? 0)))));
    g.strokeStyle = P.col ?? '#1b1714'; g.lineWidth = P.w ?? 6; g.lineCap = g.lineJoin = 'round'; g.setLineDash(P.dash ? [P.dash, P.dash * .8] : []);
    g.beginPath(); let end = pts[0]; g.moveTo(...pts[0]);
    for (let s = 0; s <= upto; s += 4) { let i = 1; while (i < L.length - 1 && L[i] < s) i++; const a = pts[i - 1], b = pts[i], u = (s - L[i - 1]) / (seg[i - 1] || 1);
      const nx = -(b[1] - a[1]) / (seg[i - 1] || 1), ny = (b[0] - a[0]) / (seg[i - 1] || 1), z = P.zig ? Math.sin(s * .12) * P.zig * W : 0;
      end = [a[0] + (b[0] - a[0]) * u + nx * z, a[1] + (b[1] - a[1]) * u + ny * z]; g.lineTo(...end); }
    g.stroke(); g.setLineDash([]);
    if (upto > 0 && P.pin !== false) { g.fillStyle = P.col ?? '#1b1714'; g.strokeStyle = '#1b1714'; g.lineWidth = 3; g.beginPath(); g.arc(...end, (P.w ?? 6) * 1.6, 0, 7); g.fill(); g.stroke(); }
  }
  if (scale) { const x = scale.u * W, y0 = scale.v0 * H, y1 = scale.v1 * H; g.strokeStyle = '#1b1714'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y1); g.moveTo(x - 12, y0); g.lineTo(x + 12, y0); g.moveTo(x - 12, y1); g.lineTo(x + 12, y1); g.stroke();
    g.save(); g.translate(x + 34, (y0 + y1) / 2); g.rotate(-Math.PI / 2); g.fillStyle = '#1b1714'; g.font = `900 40px ${FONT}`; g.textAlign = 'center'; g.fillText(scale.text, 0, 0); g.restore(); }
  g.fillStyle = '#2a2018'; g.textAlign = 'center'; for (const [t, u, v, s = 40] of labels) { g.font = `900 ${s}px ${FONT}`; g.fillText(t, u * W, v * H); }
}

// checkgrid(S, { title, days }) — a "30 DAYS" sheet: red header, numbered grid; g.set(n) ticks the first n days with red checks
export function checkgrid(S, { title = '30 DAYS', days = 30, cols = 6, w = .42, h = .52, col = '#d8302a' } = {}) {
  const G = new THREE.Group(), F = face(w, h, 480); G.add(F.mesh); S.scene.add(G);
  G.set = n => F.redraw((g, W, H) => { g.fillStyle = '#fbf8f0'; g.fillRect(0, 0, W, H); g.fillStyle = col; g.fillRect(0, 0, W, H * .17);
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; fit(g, title, W * .85, 70); g.fillText(title, W / 2, H * .09);
    const rows = Math.ceil(days / cols), cw = (W - 40) / cols, ch = (H * .8 - 20) / rows; g.strokeStyle = INK; g.lineWidth = 3;
    for (let d = 0; d < days; d++) { const x = 20 + (d % cols) * cw, y = H * .2 + Math.floor(d / cols) * ch; g.strokeRect(x, y, cw, ch);
      g.fillStyle = INK; g.textAlign = 'left'; g.textBaseline = 'top'; g.font = `700 ${ch * .26}px ${FONT}`; g.fillText(d + 1, x + 5, y + 4);
      if (d < n) { g.strokeStyle = col; g.lineWidth = ch * .12; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + cw * .28, y + ch * .55); g.lineTo(x + cw * .45, y + ch * .78); g.lineTo(x + cw * .82, y + ch * .3); g.stroke(); g.strokeStyle = INK; g.lineWidth = 3; } }
    g.strokeStyle = 'rgba(0,0,0,.2)'; g.strokeRect(1, 1, W - 2, H - 2); }, 'n' + n);
  G.set(0); return G;
}
