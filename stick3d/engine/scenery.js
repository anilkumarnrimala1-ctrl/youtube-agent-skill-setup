// scenery.js — reusable 3D background dressing: distant mountain ranges, leafy trees (instanced), houses with
// windows/doors/tiled roofs, farm-field patches, rocks and bushes. All take a height function H(x, z) for the ground.
import * as THREE from 'three';
import * as TX from './tex.js';
import { block, stdMat } from './world.js';

const R0 = TX.rng(77);
const pick = (a, R) => a[Math.floor(R() * a.length)];

// a ring of jagged mountains around (cx, cz), between r0 and r1 metres away; optional snow caps
export function mountains(S, { cx = 0, cz = 0, r0 = 180, r1 = 320, n = 26, h = [40, 110], cols = ['#6f8fa0', '#7a98a8', '#5f8290'], snow = true, arc = [0, Math.PI * 2], seed = 3 } = {}) {
  const R = TX.rng(seed), g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const a = arc[0] + (arc[1] - arc[0]) * (i + R() * .6) / n, r = r0 + R() * (r1 - r0), hh = h[0] + R() * (h[1] - h[0]), w = hh * (1.2 + R() * .9);
    const geo = new THREE.ConeGeometry(w, hh, 7 + Math.floor(R() * 4), 3), p = geo.attributes.position;
    for (let k = 0; k < p.count; k++) { const y = p.getY(k); if (y < hh / 2 - .1) { p.setX(k, p.getX(k) * (1 + (R() - .5) * .35)); p.setZ(k, p.getZ(k) * (1 + (R() - .5) * .35)); p.setY(k, y + (R() - .5) * hh * .08); } }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: pick(cols, R), roughness: 1, flatShading: true }));
    m.position.set(cx + Math.cos(a) * r, hh / 2 - 4, cz + Math.sin(a) * r); m.rotation.y = R() * 6; g.add(m);
    if (snow && hh > (h[0] + h[1]) * .55) { const cap = new THREE.Mesh(new THREE.ConeGeometry(w * .28, hh * .25, 7), new THREE.MeshStandardMaterial({ color: '#f4f6f8', roughness: 1, flatShading: true }));
      cap.position.set(m.position.x, hh - 4 - hh * .125 + .5, m.position.z); cap.rotation.y = m.rotation.y; g.add(cap); }
  }
  S.scene.add(g); return g;
}

// instanced trees. kind: round (leafy, 3 blobs) | pine | cypress | poplar. pts: [[x, z, scale], …]
export function trees(S, H, pts, { kind = 'round', greens = ['#4f8a2e', '#5f9a34', '#3f7a28', '#6aa83a'], seed = 5 } = {}) {
  const R = TX.rng(seed), N = pts.length; if (!N) return;
  const bark = new THREE.MeshStandardMaterial({ color: '#5a3e26', roughness: 1 });
  const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(.14, .22, 1, 6).translate(0, .5, 0), bark, N); trunk.castShadow = true;
  const leafGeo = kind === 'round' ? new THREE.IcosahedronGeometry(1, 1) : kind === 'pine' ? new THREE.ConeGeometry(1, 2.2, 8) : new THREE.SphereGeometry(1, 8, 6);
  const blobs = kind === 'round' ? 3 : kind === 'pine' ? 3 : 1;
  const leaf = new THREE.InstancedMesh(leafGeo, new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true }), N * blobs); leaf.castShadow = true;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color();
  pts.forEach(([x, z, s = 1], i) => {
    s *= .8 + R() * .45; const y = H(x, z), th = kind === 'cypress' ? 1.2 * s : kind === 'pine' ? 1.4 * s : 2.2 * s;
    m.compose(new THREE.Vector3(x, y, z), q.identity(), new THREE.Vector3(s, th, s)); trunk.setMatrixAt(i, m);
    const gcol = pick(greens, R);
    for (let b = 0; b < blobs; b++) {
      let p, sc;
      if (kind === 'round') { const a = b * 2.1 + R(); p = [x + Math.cos(a) * .7 * s * (b ? 1 : 0), y + th + (b ? .5 : 1.3) * s, z + Math.sin(a) * .7 * s * (b ? 1 : 0)]; sc = [1.4 * s, 1.2 * s, 1.4 * s].map(v => v * (b ? .85 : 1.05)); }
      else if (kind === 'pine') { p = [x, y + th + (.4 + b * 1.0) * s, z]; sc = [(1.5 - b * .4) * s, 1.1 * s, (1.5 - b * .4) * s]; }
      else if (kind === 'cypress') { p = [x, y + th + 2.6 * s, z]; sc = [.75 * s, 3.2 * s, .75 * s]; }
      else { p = [x, y + th + 2.4 * s, z]; sc = [1.1 * s, 3 * s, 1.1 * s]; }
      e.set(0, R() * 6, 0); m.compose(new THREE.Vector3(...p), q.setFromEuler(e), new THREE.Vector3(...sc)); leaf.setMatrixAt(i * blobs + b, m);
      leaf.setColorAt(i * blobs + b, c.set(gcol).multiplyScalar(.85 + b * .12));
    }
  });
  S.scene.add(trunk, leaf); return { trunk, leaf };
}
// scatter points in a box, avoiding mask(x, z) === false
export function scatter(n, [x0, x1, z0, z1], mask = () => true, seed = 9, s = [1, 1]) {
  const R = TX.rng(seed), out = []; let tries = 0;
  while (out.length < n && tries++ < n * 20) { const x = x0 + R() * (x1 - x0), z = z0 + R() * (z1 - z0); if (mask(x, z)) out.push([x, z, s[0] + R() * (s[1] - s[0])]); }
  return out;
}

// a house: walls (plaster | stone | planks), windows with frames, a door, gabled tiled roof, optional chimney
export function house(S, H, x, z, { w = 6, d = 5, h = 3.2, ry = 0, wall = 'plaster', wallCol = '#efe2c8', roof = '#b0533a', door = '#6a3e22', chimney = true, seed = 1 } = {}) {
  const g = new THREE.Group(), R = TX.rng(seed);
  const wm = wall === 'stone' ? stdMat('st' + wallCol, () => TX.stone({ base: wallCol })) : wall === 'planks' ? stdMat('pl' + wallCol, () => TX.planks({ base: wallCol })) : new THREE.MeshStandardMaterial({ color: wallCol, roughness: 1 });
  const body = block(w, h, d, wm, 3); body.position.y = h / 2; g.add(body);
  const rm = stdMat('roof' + roof, () => TX.tiles({ base: roof }));
  const rh = Math.min(w, d) * .42, shape = new THREE.Shape([new THREE.Vector2(-d / 2 - .35, 0), new THREE.Vector2(0, rh), new THREE.Vector2(d / 2 + .35, 0)]);
  const roofG = new THREE.ExtrudeGeometry(shape, { depth: w + .6, bevelEnabled: false }); roofG.translate(0, 0, -(w + .6) / 2); roofG.rotateY(Math.PI / 2);
  const uv = roofG.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 3, uv.getY(i) / 3);
  const rf = new THREE.Mesh(roofG, rm); rf.position.y = h; rf.castShadow = true; g.add(rf);
  const winM = new THREE.MeshStandardMaterial({ color: '#2a3a4a', roughness: .3, metalness: .2 }), frameM = new THREE.MeshStandardMaterial({ color: '#f4efe6' });
  const shutM = new THREE.MeshStandardMaterial({ color: pick(['#3a6a4a', '#2a4a7a', '#7a3a2a', '#5a7a8a'], R) });
  for (const side of [1, -1]) for (let k = 0; k < Math.max(1, Math.floor(w / 2.6)); k++) {
    const wx = -w / 2 + (k + .5) * w / Math.max(1, Math.floor(w / 2.6)); if (side === 1 && Math.abs(wx) < .9) continue;
    const fr = new THREE.Mesh(new THREE.BoxGeometry(.95, 1.15, .06), frameM); fr.position.set(wx, h * .58, side * (d / 2 + .02)); g.add(fr);
    const gl = new THREE.Mesh(new THREE.BoxGeometry(.75, .95, .07), winM); gl.position.copy(fr.position); gl.position.z += side * .01; g.add(gl);
    for (const sx of [-1, 1]) { const sh = new THREE.Mesh(new THREE.BoxGeometry(.38, 1.1, .05), shutM); sh.position.set(wx + sx * .68, h * .58, side * (d / 2 + .03)); g.add(sh); }
  }
  const dr = new THREE.Mesh(new THREE.BoxGeometry(1.0, 2.0, .08), new THREE.MeshStandardMaterial({ color: door })); dr.position.set(0, 1.0, d / 2 + .03); g.add(dr);
  if (chimney) { const ch = block(.6, 1.6, .6, stdMat('chim', () => TX.stone({ base: '#9a8a7a' })), 1); ch.position.set(w * .3, h + rh * .7, 0); g.add(ch); }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.position.set(x, H(x, z), z); g.rotation.y = ry; S.scene.add(g); return g;
}

// coloured farm-field patches lying on the terrain (seen from afar like a patchwork)
export function fields(S, H, rects, { cols = ['#8ab84a', '#b8c860', '#6a9a3a', '#d8c070', '#9ac050'], seed = 4 } = {}) {
  const R = TX.rng(seed);
  for (const [x, z, w, d, ry = 0] of rects) {
    const geo = new THREE.PlaneGeometry(w, d, 8, 8).rotateX(-Math.PI / 2), p = geo.attributes.position, cr = Math.cos(ry), sr = Math.sin(ry);
    for (let i = 0; i < p.count; i++) { const lx = p.getX(i), lz = p.getZ(i), wx = x + lx * cr + lz * sr, wz = z - lx * sr + lz * cr; p.setY(i, H(wx, wz) + .08); }
    geo.computeVertexNormals();
    const col = pick(cols, R), tex = TX.tex(TX.canvas(128, 128, (g, w2, h2) => { g.fillStyle = col; g.fillRect(0, 0, w2, h2); g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 3; for (let y = 0; y < h2; y += 10) { g.beginPath(); g.moveTo(0, y); g.lineTo(w2, y); g.stroke(); } }), { repeat: [w / 6, d / 6] });
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 1 })); m.position.set(x, 0, z); m.rotation.y = ry; m.receiveShadow = true; S.scene.add(m);
  }
}

// rocks and bushes for foreground interest
export function rocks(S, H, pts, { col = '#8a8478' } = {}) {
  const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 1, flatShading: true }), R = TX.rng(13);
  for (const [x, z, s = 1] of pts) { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(.5 * s, 0), mat); m.position.set(x, H(x, z) + .15 * s, z); m.rotation.set(R() * 3, R() * 3, 0); m.scale.y = .6; m.castShadow = m.receiveShadow = true; S.scene.add(m); }
}
export function bushes(S, H, pts, { greens = ['#4f8a2e', '#3f7a28', '#5f9a34'], flowers = true } = {}) {
  const R = TX.rng(17), N = pts.length; if (!N) return;
  const b = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.6, 1), new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true }), N * 2), m = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
  pts.forEach(([x, z, s = 1], i) => { for (let k = 0; k < 2; k++) { m.compose(new THREE.Vector3(x + k * .5 * s, H(x, z) + .35 * s, z + k * .2), q, new THREE.Vector3(s, s * .75, s)); b.setMatrixAt(i * 2 + k, m); b.setColorAt(i * 2 + k, c.set(pick(greens, R))); } });
  b.castShadow = true; S.scene.add(b);
  if (flowers) { const f = new THREE.InstancedMesh(new THREE.SphereGeometry(.07, 5, 4), new THREE.MeshStandardMaterial({ roughness: 1, emissive: '#222' }), N * 6);
    pts.forEach(([x, z, s = 1], i) => { for (let k = 0; k < 6; k++) { m.compose(new THREE.Vector3(x + (R() - .3) * s, H(x, z) + .55 * s + R() * .2, z + (R() - .5) * s * .8), q, new THREE.Vector3(1, 1, 1)); f.setMatrixAt(i * 6 + k, m); f.setColorAt(i * 6 + k, c.set(pick(['#f4e04a', '#ffffff', '#e85a8a', '#f08a3a'], R))); } });
    S.scene.add(f); }
}
