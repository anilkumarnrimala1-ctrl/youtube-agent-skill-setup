// elements.js — world pieces for "how it works" stories: shiny animated water, pipes with flanges and clamps,
// bendy hoses with brass couplings, telegraph poles with sagging wires, and a tally scoreboard.
import * as THREE from 'three';
import { board } from './info.js';

// a soft sky reflection for shiny things (water, metal): top sky → horizon (the scene's fog colour) → ground. Built once per stage.
export function skyEnv(S, { top = '#5a8ad0', ground = '#5a4a3a' } = {}) {
  if (S._env) return S._env;
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'), hz = S.scene.fog ? '#' + S.scene.fog.color.getHexString() : '#d8e4ea';
  const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, top); gr.addColorStop(.47, hz); gr.addColorStop(.5, hz); gr.addColorStop(.56, ground); gr.addColorStop(1, ground);
  g.fillStyle = gr; g.fillRect(0, 0, 256, 128); const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace;
  const pm = new THREE.PMREMGenerator(S.renderer); S._env = pm.fromEquirectangular(t).texture; pm.dispose(); return S._env;
}

// a tileable normal map of soft ripples (canvas), shared
let _ripple;
function rippleMap() {
  if (_ripple) return _ripple;
  const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), img = g.createImageData(N, N), h = new Float32Array(N * N);
  const W = [[3, 1, .9, 0], [1, 4, .7, 1], [5, -2, .5, 2], [-3, 5, .45, 3], [7, 3, .3, 4], [-6, -5, .25, 5]];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let v = 0; for (const [a, b, amp, ph] of W) v += amp * Math.sin((a * x + b * y) / N * Math.PI * 2 + ph); h[y * N + x] = v; }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const dx = h[y * N + (x + 1) % N] - h[y * N + (x + N - 1) % N], dy = h[((y + 1) % N) * N + x] - h[((y + N - 1) % N) * N + x], i = (y * N + x) * 4;
    const nx = -dx * 2.2, ny = -dy * 2.2, l = Math.hypot(nx, ny, 1); img.data[i] = (nx / l * .5 + .5) * 255; img.data[i + 1] = (ny / l * .5 + .5) * 255; img.data[i + 2] = (1 / l * .5 + .5) * 255; img.data[i + 3] = 255; }
  g.putImageData(img, 0, 0); _ripple = new THREE.CanvasTexture(c); _ripple.wrapS = _ripple.wrapT = THREE.RepeatWrapping; return _ripple;
}

// water(S, { x, z, w, d, y, col, tile, speed }) — glossy rippling surface; sun/moon make moving glints on it
export function water(S, { x = 0, z = 0, w = 200, d = 200, y = 0, col = '#1e4a6a', tile = w / 16, speed = .02, rough = .12 } = {}) {
  const n = rippleMap().clone(); n.needsUpdate = true; n.anisotropy = 16; n.repeat.set(tile, tile * d / w);
  const n2 = n.clone(); n2.needsUpdate = true; n2.repeat.set(tile * 1.37, tile * 1.37 * d / w); n2.rotation = .6;
  const m = new THREE.MeshPhysicalMaterial({ color: col, roughness: rough, metalness: .1, envMap: skyEnv(S), envMapIntensity: 1.2, normalMap: n, normalScale: new THREE.Vector2(.35, .35), clearcoat: 1, clearcoatRoughness: .05, clearcoatNormalMap: n2, clearcoatNormalScale: new THREE.Vector2(.4, .4) });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), m); mesh.position.set(x, y, z); mesh.receiveShadow = true; S.scene.add(mesh);
  S.ticks.push(t => { n.offset.set(t * speed, t * speed * .6); n2.offset.set(-t * speed * .8, t * speed * .9); });
  return mesh;
}

// pipe(S, pts, { r, col, flange, clamp }) — a metal pipe along points [[x,y,z]…] (smooth bends), flange rings every
// `flange` metres, red clamp bands at the given fractions (0…1). Returns the mesh; mesh.userData.curve for placing things on it.
export function pipe(S, pts, { r = .18, col = '#c8ccd2', flange = 6, clamp = [], clampCol = '#c8302a', bends = .2 } = {}) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'catmullrom', bends), L = curve.getLength();
  const metal = new THREE.MeshStandardMaterial({ color: col, metalness: .7, roughness: .32, envMap: skyEnv(S) });
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, Math.max(24, Math.round(L * 6)), r, 16, false), metal); mesh.castShadow = mesh.receiveShadow = true; S.scene.add(mesh);
  const ring = (u, rr, wdt, mat) => { const p = curve.getPointAt(u), tg = curve.getTangentAt(u), m = new THREE.Mesh(new THREE.CylinderGeometry(rr, rr, wdt, 20), mat);
    m.position.copy(p); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tg); m.castShadow = true; S.scene.add(m); return m; };
  if (flange) for (let s = flange / 2; s < L; s += flange) ring(s / L, r * 1.35, r * .35, metal);
  const red = new THREE.MeshStandardMaterial({ color: clampCol, roughness: .5 }); clamp.forEach(u => ring(u, r * 1.12, r * 1.1, red));
  mesh.userData.curve = curve; return mesh;
}

// hose(S, pts, { r, col }) — soft rubber hose with brass couplings at both ends
export function hose(S, pts, { r = .05, col = '#3aa8c8', ends = true } = {}) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, r, 12, false), new THREE.MeshStandardMaterial({ color: col, roughness: .45, metalness: .05 })); mesh.castShadow = true; S.scene.add(mesh);
  if (ends) { const brass = new THREE.MeshStandardMaterial({ color: '#d8a838', metalness: .85, roughness: .25, envMap: skyEnv(S) });
    for (const u of [0, 1]) { const p = curve.getPointAt(u), tg = curve.getTangentAt(u), m = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.5, r * 1.9, r * 3.2, 14), brass);
      m.position.copy(p); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, u ? 1 : -1, 0), tg); m.castShadow = true; S.scene.add(m); } }
  return mesh;
}

// poles(S, pts, { h, wires, sag }) — wooden telegraph poles at [[x,z]…] with a crossbar and drooping wires between them
export function poles(S, pts, { h = 6, wires = 3, sag = .5, H = () => 0 } = {}) {
  const wood = new THREE.MeshStandardMaterial({ color: '#5a4030', roughness: .9 }), wireM = new THREE.MeshStandardMaterial({ color: '#222', roughness: .6 });
  const tops = pts.map(([x, z]) => { const y = H(x, z), p = new THREE.Mesh(new THREE.CylinderGeometry(.09, .13, h, 8), wood); p.position.set(x, y + h / 2, z); p.castShadow = true; S.scene.add(p);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.3, .1, .1), wood); bar.position.set(x, y + h - .4, z); S.scene.add(bar); return [x, y + h - .35, z]; });
  for (let i = 0; i + 1 < tops.length; i++) { const [a, b] = [tops[i], tops[i + 1]], dir = new THREE.Vector2(b[2] - a[2], -(b[0] - a[0])).normalize();
    const ang = Math.atan2(b[2] - a[2], b[0] - a[0]);
    for (let k = 0; k < wires; k++) { const off = (k - (wires - 1) / 2) * .5, P = [];
      for (let j = 0; j <= 12; j++) { const u = j / 12; P.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * u + Math.sin(ang) * off, a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u - Math.cos(ang) * off)); }
      const w = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 16, .012, 4, false), wireM); S.scene.add(w); } }
}

// tally(S, { title, rows: [[label, count, dotCol]…] }) — painted scoreboard; t.set(p) grows every row's marks (p 0…1)
export function tally(S, { title = 'SCORE', note = '', rows = [], w = 1.3, h = .9 } = {}) {
  return board(S, { w, h, paper: '#3a2a20', draw: (g, W, H, p) => {
    g.fillStyle = '#f2ead8'; g.font = '900 64px "Inter Display"'; g.textAlign = 'left'; g.fillText(title, 40, 80); g.font = '700 30px "Inter Display"'; g.textAlign = 'right'; g.fillText(note, W - 40, 76);
    g.fillRect(40, 100, W - 80, 4); const rh = (H - 140) / Math.max(1, rows.length);
    g.font = '900 56px "Inter Display"'; const x0 = 100 + Math.max(0, ...rows.map(([lab]) => g.measureText(lab).width)) + 50;   // marks start after the longest label
    rows.forEach(([lab, n, col], i) => { const y = 140 + rh * (i + .5); g.textAlign = 'left'; g.font = '900 56px "Inter Display"'; g.fillStyle = '#f2ead8'; g.fillText(lab, 100, y + 20);
      g.fillStyle = col ?? '#aaa'; g.beginPath(); g.arc(62, y, 16, 0, 7); g.fill(); g.strokeStyle = '#f2ead8'; g.lineWidth = 7; g.lineCap = 'round';
      const k = Math.round(n * p), step = Math.min(44, (W - x0 - 40) / Math.max(1, n));
      for (let j = 0; j < k; j++) { const x = x0 + j * step; g.beginPath(); g.moveTo(x, y - 22); g.lineTo(x, y + 22); g.moveTo(x - 12, y); g.lineTo(x + 12, y); g.stroke(); } });
  } });
}
