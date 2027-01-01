// town.js — buildings and atmosphere: time-of-day presets, hanging lamps with real light, light shafts, dust,
// a false-front shop/saloon building, a furnished interior, and small props (barrel, crate, bottle shelf).
import * as THREE from 'three';
import * as TX from './tex.js';
import { nightSky, stdMat, block } from './world.js';
import { signTex } from './fx.js';

// ——— atmosphere ———
// ATMOS: whole-scene looks. Each sets sky, fog, hemisphere fill, sun/moon key, exposure and bloom.
export const ATMOS = {
  noon:     { top: '#2f74c8', horizon: '#cfe6f5', stars: false, sun: true, cloudCol: '#ffffff', cloudOp: .85, fog: '#d6e3ea', fogD: .004, hemiSky: '#cfe4ff', hemiGround: '#8a5a38', hemi: 1.4, keyCol: '#fff1d6', key: 3.2, moon: [.5, .7, -.6], exp: 1.05, bloom: .25 },
  golden:   { top: '#4a78b8', horizon: '#ffc98a', stars: false, sun: true, cloudCol: '#ffd2a0', cloudOp: .8, fog: '#f0b878', fogD: .006, hemiSky: '#ffd9a8', hemiGround: '#6a3a22', hemi: 1.1, keyCol: '#ffb15a', key: 3.6, moon: [-.8, .22, -.55], exp: 1.1, bloom: .45 },
  dusk:     { top: '#2a2a5a', horizon: '#f08a5a', stars: true, sun: true, cloudCol: '#c07890', cloudOp: .7, fog: '#7a5a78', fogD: .008, hemiSky: '#8a7ab8', hemiGround: '#3a2228', hemi: .8, keyCol: '#ff8a50', key: 2.0, moon: [-.85, .1, -.5], exp: 1.05, bloom: .6 },
  night:    { top: '#060b22', horizon: '#26305a', stars: true, cloudCol: '#5a6a9a', cloudOp: .45, fog: '#141c3a', fogD: .012, hemiSky: '#4a5a9a', hemiGround: '#1a1414', hemi: .55, keyCol: '#9ab0ff', key: .9, moon: [-.35, .42, -1], exp: 1.0, bloom: .75 },
  overcast: { top: '#7a8494', horizon: '#c8ccd0', stars: false, cloudCol: '#9aa0a8', cloudOp: .9, fog: '#b8bcc0', fogD: .014, hemiSky: '#d0d4dc', hemiGround: '#4a463e', hemi: 1.3, keyCol: '#e8eaf0', key: 1.1, moon: [.3, .8, -.4], exp: 1.0, bloom: .2 },
  storm:    { top: '#1c2228', horizon: '#4a5258', stars: false, cloudCol: '#3a4048', cloudOp: .95, fog: '#3a4248', fogD: .02, hemiSky: '#6a7480', hemiGround: '#1a1a1a', hemi: .8, keyCol: '#b0c0d0', key: .7, moon: [.3, .8, -.4], exp: 1.0, bloom: .3 },
  interior: { top: '#1a120c', horizon: '#3a2618', stars: false, cloudOp: 0, fog: '#2a1a10', fogD: .02, hemiSky: '#ffc890', hemiGround: '#2a1810', hemi: .45, keyCol: '#ffd2a0', key: .5, moon: [.3, .8, .4], exp: 1.15, bloom: .7 },
};
export function atmos(S, name = 'golden', o = {}) {
  const a = { ...ATMOS[name], ...o }, r = nightSky(S, a);
  S.renderer.toneMappingExposure = a.exp; S.bloom.strength = a.bloom; S.bloom.threshold = .8;
  return r;
}

// soft glow sprite (reused)
let _glow;
const glowMap = () => _glow ??= TX.tex(TX.blob({ c0: 'rgba(255,255,255,1)', c1: 'rgba(255,255,255,.25)', mid: .25 }), { clamp: true });
export function glow(S, x, y, z, size = 1.5, col = '#ffc070', op = .9) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowMap(), color: col, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  s.position.set(x, y, z); s.scale.setScalar(size); S.scene.add(s); return s;
}

// lamp: hanging oil lamp / bulb with a real point light, a hot bulb and a glow halo. kind: 'lantern' | 'bulb' | 'shade'
export function lamp(S, x, y, z, { col = '#ffb860', intensity = 18, dist = 14, kind = 'lantern', cord = 1.2, shadow = false, flicker = true } = {}) {
  const g = new THREE.Group(), ink = new THREE.MeshStandardMaterial({ color: '#2a2018', roughness: .7, metalness: .4 });
  if (cord) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, cord), ink); c.position.y = cord / 2 + .2; g.add(c); }
  const hot = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 3 });
  if (kind === 'shade') { const sh = new THREE.Mesh(new THREE.ConeGeometry(.45, .35, 20, 1, true), new THREE.MeshStandardMaterial({ color: '#2f5a3a', side: THREE.DoubleSide, roughness: .6 })); sh.position.y = .12; g.add(sh); }
  if (kind === 'lantern') { g.add(new THREE.Mesh(new THREE.CylinderGeometry(.13, .16, .32, 10, 1, true), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 1.6, transparent: true, opacity: .85 })));
    const cap = new THREE.Mesh(new THREE.ConeGeometry(.17, .14, 10), ink); cap.position.y = .23; g.add(cap); const base = new THREE.Mesh(new THREE.CylinderGeometry(.17, .15, .06, 10), ink); base.position.y = -.18; g.add(base); }
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(kind === 'lantern' ? .07 : .1, 12, 8), hot); g.add(bulb);
  const L = new THREE.PointLight(col, intensity, dist, 1.6); L.castShadow = shadow; if (shadow) { L.shadow.mapSize.set(512, 512); L.shadow.bias = -.002; } g.add(L);
  g.position.set(x, y, z); S.scene.add(g);
  const halo = glow(S, x, y, z, kind === 'lantern' ? 1.6 : 2.2, col, .55);
  if (flicker) S.ticks.push(t => { const f = 1 + .06 * Math.sin(t * 17 + x) + .04 * Math.sin(t * 31 + z); L.intensity = intensity * f; halo.material.opacity = .55 * f; g.rotation.z = .03 * Math.sin(t * 1.3 + x); });
  return { g, light: L, halo };
}

// shaft: a beam of light (window / doorway / sun through trees) — an additive, soft-edged slab. Point it from src toward dst.
let _shaft;
export function shaft(S, src, dst, { w = 1.2, col = '#ffd9a0', op = .22 } = {}) {
  _shaft ??= TX.tex(TX.canvas(64, 256, (g, W, H) => { const gx = g.createLinearGradient(0, 0, W, 0); gx.addColorStop(0, 'rgba(255,255,255,0)'); gx.addColorStop(.5, 'rgba(255,255,255,1)'); gx.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gx; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'destination-in'; const gy = g.createLinearGradient(0, 0, 0, H); gy.addColorStop(0, 'rgba(0,0,0,1)'); gy.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gy; g.fillRect(0, 0, W, H); }), { clamp: true });
  const a = new THREE.Vector3(...src), b = new THREE.Vector3(...dst), len = a.distanceTo(b);
  const m = new THREE.MeshBasicMaterial({ map: _shaft, color: col, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
  const grp = new THREE.Group();
  for (const r of [0, Math.PI / 2]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, len).translate(0, -len / 2, 0), m); p.rotation.y = r; grp.add(p); }
  grp.position.copy(a); grp.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), b.clone().sub(a).normalize()); S.scene.add(grp); return grp;
}

// dust: slow floating motes in a box, catching the light (pass a warm col indoors, grey outdoors)
export function dust(S, [x0, x1, y0, y1, z0, z1], { n = 400, col = '#ffe2b0', size = .05, op = .7 } = {}) {
  const R = TX.rng(77), p = new Float32Array(n * 3), b = [];
  for (let i = 0; i < n; i++) { b.push([x0 + R() * (x1 - x0), y0 + R() * (y1 - y0), z0 + R() * (z1 - z0), R() * 6]); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: glowMap(), color: col, size, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending }));
  S.scene.add(pts);
  const step = t => { b.forEach(([x, y, z, s], i) => { p[i * 3] = x + .3 * Math.sin(t * .3 + s); p[i * 3 + 1] = y0 + ((y - y0 + t * .06) % (y1 - y0)); p[i * 3 + 2] = z + .3 * Math.cos(t * .25 + s * 2); }); geo.attributes.position.needsUpdate = true; };
  step(0); S.ticks.push(step); return pts;
}

// ——— props ———
const M = (col, o = {}) => new THREE.MeshStandardMaterial({ color: col, roughness: o.r ?? .9, metalness: o.m ?? 0, ...o.x });
export function barrel(S, x, y, z, { col = '#8a5a32', s = 1 } = {}) {
  const g = new THREE.Group(), body = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, 1.1, 16), stdMat('barrel' + col, () => TX.planks({ base: col, n: 8 })));
  body.scale.set(1, 1, 1); g.add(body); const mid = new THREE.Mesh(new THREE.CylinderGeometry(.47, .47, .5, 16), stdMat('barrel' + col, () => TX.planks({ base: col, n: 8 }))); g.add(mid);
  for (const yy of [-.42, -.18, .18, .42]) { const h = new THREE.Mesh(new THREE.TorusGeometry(Math.abs(yy) > .3 ? .43 : .475, .025, 6, 20), M('#3a3a3a', { m: .6, r: .5 })); h.rotation.x = Math.PI / 2; h.position.y = yy; g.add(h); }
  g.position.set(x, y + .55 * s, z); g.scale.setScalar(s); g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); S.scene.add(g); return g;
}
export function crate(S, x, y, z, { s = .8, ry = 0, col = '#a07444' } = {}) {
  const g = block(s, s, s, stdMat('crate' + col, () => TX.planks({ base: col, n: 4 })), s); g.position.set(x, y + s / 2, z); g.rotation.y = ry;
  const dm = M('#5a3a20'); for (const a of [1, -1]) { const d = new THREE.Mesh(new THREE.BoxGeometry(s * 1.36, .08, .03), dm); d.rotation.z = a * Math.PI / 4; d.position.z = s / 2 + .02; g.add(d); const e = d.clone(); e.position.z = -s / 2 - .02; g.add(e); }
  S.scene.add(g); return g;
}
// shelf of bottles (bar back wall): glassy, catching lamp light
export function bottles(S, x, y, z, { w = 3, rows = 3, ry = 0, seed = 3 } = {}) {
  const g = new THREE.Group(), R = TX.rng(seed), wood = stdMat('shelf', () => TX.planks({ base: '#6a4228' }));
  const cols = ['#3a6a3a', '#7a3a1a', '#c8a050', '#2a4a6a', '#9a2a2a', '#d8d0b0'];
  for (let r = 0; r < rows; r++) { const sh = block(w, .06, .35, wood, 1); sh.position.y = r * .62; g.add(sh);
    for (let x = -w / 2 + .15; x < w / 2 - .1; x += .16 + R() * .14) { const h = .25 + R() * .18, c = cols[Math.floor(R() * cols.length)];
      const b = new THREE.Mesh(new THREE.CylinderGeometry(.055, .06, h, 10), new THREE.MeshStandardMaterial({ color: c, roughness: .15, metalness: .1, transparent: true, opacity: .88, emissive: c, emissiveIntensity: .15 })); b.position.set(x, r * .62 + .03 + h / 2, 0); g.add(b);
      const n = new THREE.Mesh(new THREE.CylinderGeometry(.02, .03, .1, 8), b.material); n.position.set(x, r * .62 + .03 + h + .05, 0); g.add(n); } }
  g.position.set(x, y, z); g.rotation.y = ry; S.scene.add(g); return g;
}

// ——— buildings ———
// storefront: a timber false-front building (shop, saloon, bank, sheriff…) with a sign, porch, posts, awning,
// windows that glow warm when lit (night/dusk), a door, and barrels/crates on the porch. Front faces +z, then ry.
export function storefront(S, H, x, z, { w = 8, d = 7, h = 4.2, front = 1.6, ry = 0, wall = '#b07a48', trim = '#f2e6cc', sign = 'SALOON', signStyle = 'board', porch = true, lit = false, props = true, seed = 1 } = {}) {
  const g = new THREE.Group(), R = TX.rng(seed);
  const wm = stdMat('sf' + wall, () => TX.planks({ base: wall, n: 7, seed }), {}), tm = M(trim), dk = M('#3a2614');
  wm.map.rotation = Math.PI / 2; // horizontal siding
  const body = block(w, h, d, wm, 2.4); body.position.y = h / 2; g.add(body);
  const roof = block(w + .3, .2, d + .3, M('#5a4636'), 2); roof.position.y = h + .1; g.add(roof);
  const ff = block(w, front, .25, wm, 2.4); ff.position.set(0, h + front / 2, d / 2 - .1); g.add(ff);   // the tall false front
  for (const yy of [h + front, h]) { const c = block(w + .2, .18, .4, tm, 2); c.position.set(0, yy, d / 2); g.add(c); }   // cornices
  for (const sx of [-1, 1]) { const p = block(.22, h + front, .35, tm, 2); p.position.set(sx * (w / 2 - .05), (h + front) / 2, d / 2); g.add(p); }   // corner boards
  if (sign) { const st = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w * .78, 6.4), front * .78), new THREE.MeshStandardMaterial({ map: TX.tex(signTex(sign, { style: signStyle, w: 1024, h: 256 })), roughness: .8 })); st.position.set(0, h + front * .5, d / 2 + .06); g.add(st); }
  // windows + door
  const glass = lit ? new THREE.MeshStandardMaterial({ color: '#ffcf8a', emissive: '#ffae50', emissiveIntensity: 1.8 }) : new THREE.MeshStandardMaterial({ color: '#30404c', roughness: .15, metalness: .3 });
  const nW = Math.max(1, Math.floor((w - 2) / 2.6)), wy = h * .48;
  for (let k = 0; k < nW * 2; k++) { const side = k < nW ? -1 : 1, i = k % nW, wx = side * (1.1 + (i + .5) * (w / 2 - 1.3) / nW);
    const fr = block(1.5, 1.7, .1, tm, 1); fr.position.set(wx, wy, d / 2 + .04); g.add(fr);
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.45), glass); gl.position.set(wx, wy, d / 2 + .1); g.add(gl);
    for (const [mw, mh, oy, ox] of [[1.25, .06, 0, 0], [.06, 1.45, 0, 0]]) { const mu = new THREE.Mesh(new THREE.BoxGeometry(mw, mh, .04), tm); mu.position.set(wx + ox, wy + oy, d / 2 + .12); g.add(mu); } }
  const door = block(1.3, 2.3, .1, M('#5a3a22'), 1); door.position.set(0, 1.15, d / 2 + .04); g.add(door);
  if (sign === 'SALOON') for (const sx of [-1, 1]) { const sw = block(.6, .9, .06, M('#8a5a32'), 1); sw.position.set(sx * .32, 1.3, d / 2 + .2); sw.rotation.y = sx * .25; g.add(sw); }   // batwing doors
  if (lit) { const L = new THREE.PointLight('#ffb060', 10, 9, 1.6); L.position.set(0, 1.8, d / 2 + 1.2); g.add(L); }
  // porch: deck, posts, sloped awning
  if (porch) { const pd = 2.4, deck = block(w, .25, pd, stdMat('deck', () => TX.planks({ base: '#8a6440' })), 1.5); deck.position.set(0, .12, d / 2 + pd / 2); g.add(deck);
    const aw = block(w + .2, .2, pd + .3, stdMat('awn', () => TX.planks({ base: '#6a4a30' })), 1.5); aw.position.set(0, h * .74, d / 2 + pd / 2); aw.rotation.x = .3; g.add(aw);
    for (let px = -w / 2 + .2; px <= w / 2 - .1; px += (w - .4) / Math.max(2, Math.round(w / 3))) { const po = block(.18, h * .78, .18, tm, 2); po.position.set(px, h * .39, d / 2 + pd - .15); g.add(po); }
    const rail = block(w * .3, .08, .08, tm, 2); rail.position.set(-w * .32, .9, d / 2 + pd - .15); g.add(rail); }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.position.set(x, H(x, z), z); g.rotation.y = ry; S.scene.add(g);
  if (props && porch) { const c = Math.cos(ry), s = Math.sin(ry), P = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c];
    let [bx, bz] = P(w / 2 - .7, d / 2 + 1.2); barrel(S, bx, H(x, z) + .25, bz); [bx, bz] = P(-w / 2 + .7, d / 2 + 1.1); crate(S, bx, H(x, z) + .25, bz, { ry: R() }); }
  return g;
}

// room: an interior box open toward +z (the camera side): plank floor, wainscot + wallpaper walls, beams,
// windows on the back wall with light shafts falling in, optional bar with bottle shelf. Origin = floor centre.
export function room(S, { w = 12, d = 9, h = 4.2, x = 0, z = 0, paper = '#7a3a30', paper2 = '#6a2f28', wood = '#6a4228', floor = '#8a5a36', windows = 2, sun = true, bar = false, shaftCol = '#ffd9a0' } = {}) {
  const g = new THREE.Group();
  const paperT = stdMat('paper' + paper, () => TX.canvas(256, 256, (c, W, Hh) => { c.fillStyle = paper; c.fillRect(0, 0, W, Hh); c.fillStyle = paper2; for (let i = 0; i < 4; i++) c.fillRect(i * 64 + 22, 0, 20, Hh); c.fillStyle = 'rgba(255,220,160,.18)'; for (let y = 16; y < Hh; y += 64) for (let xx = 0; xx < W; xx += 64) { c.beginPath(); c.arc(xx + 32, y + (xx / 64 % 2) * 32, 7, 0, 7); c.fill(); } }));
  const wainT = stdMat('wain' + wood, () => TX.planks({ base: wood, n: 5 }));
  const fl = block(w, .1, d, stdMat('floor' + floor, () => TX.planks({ base: floor, n: 6 })), 2.2); fl.position.y = -.05; g.add(fl);
  const walls = [[w, 0, -d / 2, 0], [d, -w / 2, 0, Math.PI / 2], [d, w / 2, 0, -Math.PI / 2]];
  for (const [len, wx, wz, r] of walls) {
    const up = block(len, h - 1.2, .2, paperT, 1.6); up.position.set(wx, 1.2 + (h - 1.2) / 2, wz); up.rotation.y = r; g.add(up);
    const lo = block(len, 1.2, .26, wainT, 1.2); lo.position.set(wx, .6, wz); lo.rotation.y = r; g.add(lo);
    const rail = block(len, .1, .34, M('#3a2414'), 1); rail.position.set(wx, 1.22, wz); rail.rotation.y = r; g.add(rail); }
  for (let bx = -w / 2 + 1.5; bx < w / 2; bx += 3) { const b = block(.3, .3, d, M('#4a2e1a'), 1); b.position.set(bx, h - .15, 0); g.add(b); }
  const ceil = block(w, .1, d, M('#3a2616'), 2); ceil.position.y = h + .05; g.add(ceil);
  // windows on the back wall, light pouring in
  for (let k = 0; k < windows; k++) { const wx = -w / 2 + (k + .5) * w / windows, wy = h * .58;
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.6), new THREE.MeshBasicMaterial({ color: sun ? '#fff0c8' : '#3a4a7a' })); gl.position.set(wx, wy, -d / 2 + .12); g.add(gl);
    const fr = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.8, .08), M('#e8dcc0')); fr.position.set(wx, wy, -d / 2 + .09); g.add(fr); gl.position.z += .02;
    for (const [mw, mh] of [[1.3, .06], [.06, 1.6]]) { const mu = new THREE.Mesh(new THREE.BoxGeometry(mw, mh, .04), M('#e8dcc0')); mu.position.set(wx, wy, -d / 2 + .16); g.add(mu); }
    if (sun) { g.updateMatrixWorld(); shaft(S, [x + wx, wy + .4, z - d / 2 + .2], [x + wx + 1.2, 0, z - d / 2 + 4.2], { w: 1.3, col: shaftCol, op: .16 }); } }
  if (bar) { const counter = block(w * .5, 1.1, .8, stdMat('bar', () => TX.planks({ base: '#5a3420', n: 5 })), 1.2); counter.position.set(w * .18, .55, -d / 2 + 2.2); g.add(counter);
    const top = block(w * .5 + .2, .1, 1, M('#3a2010', { r: .3 }), 1); top.position.set(w * .18, 1.13, -d / 2 + 2.2); g.add(top); }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.position.set(x, 0, z); S.scene.add(g);
  if (bar) bottles(S, x + w * .18, 1.4, z - d / 2 + .35, { w: w * .45 });
  return g;
}
