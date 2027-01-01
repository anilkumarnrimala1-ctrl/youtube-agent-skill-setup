// world.js — renderer + post (depth of field, bloom), night sky, terrain, instanced grass, props, flames and firelight
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import * as TX from './tex.js';

export function makeStage(W = 1080, H = 1920, o = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = o.exposure ?? 1.1;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  document.getElementById('stage').appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(o.fov ?? 42, W / H, .1, 3000);
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const dof = new BokehPass(scene, camera, { focus: 10, aperture: .0002, maxblur: .008 });
  composer.addPass(dof);
  const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), .55, .6, .82); composer.addPass(bloom);
  composer.addPass(new OutputPass());
  return { renderer, scene, camera, composer, dof, bloom, W, H };
}

// camera helper: position, look-at target, focus on target distance
const _v = new THREE.Vector3();
export function shoot(S, pos, look, { fov, aperture } = {}) {
  S.camera.position.set(...pos); S.camera.lookAt(...look); if (fov) { S.camera.fov = fov; S.camera.updateProjectionMatrix(); }
  S.dof.uniforms.focus.value = _v.set(...look).distanceTo(S.camera.position);
  if (aperture != null) S.dof.uniforms.aperture.value = aperture;
}

// camera helpers: easeOut makes each shot's move start with energy and settle; cutKick(dt) is a fov multiplier for
// the first moments after a cut (starts ~8% wider and snaps in), a punch that makes hard cuts feel deliberate.
export const easeOut = u => (u = Math.min(1, Math.max(0, u)), 1 - (1 - u) ** 3);
export const cutKick = (dt, amt = .08) => 1 + amt * Math.exp(-Math.max(0, dt) / .12);

export function nightSky(S, o = {}) {
  const top = new THREE.Color(o.top ?? '#08112b'), hor = new THREE.Color(o.horizon ?? '#3a4f86');
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: top }, hor: { value: hor } },
    vertexShader: 'varying vec3 vp; void main(){ vp = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 hor; varying vec3 vp; void main(){ float h = clamp(vp.y*1.6, 0., 1.); gl_FragColor = vec4(mix(hor, top, pow(h,.6)), 1.); }' }));
  S.scene.add(sky);
  // stars
  const R = TX.rng(21), pts = [];
  for (let i = 0; i < 1400; i++) { const a = R() * Math.PI * 2, y = .12 + R() * .88, r = Math.sqrt(1 - y * y); pts.push(Math.cos(a) * r * 1400, y * 1400, Math.sin(a) * r * 1400); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  if (o.stars !== false) S.scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: '#dfe6ff', size: 2.2, sizeAttenuation: false, fog: false, transparent: true, opacity: .8 })));
  // moon with glow
  const moonDir = new THREE.Vector3(...(o.moon ?? [-.35, .42, -1])).normalize();
  const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.tex(TX.blob({ c0: 'rgba(255,253,240,1)', c1: 'rgba(255,250,225,1)', mid: .42 }), { clamp: true }), fog: false, color: new THREE.Color(3, 3, 2.8) })); if (o.sun) moon.material.color.set(4, 3.6, 2.6);
  moon.position.copy(moonDir).multiplyScalar(1300); moon.scale.setScalar(110); S.scene.add(moon);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.tex(TX.blob({ c0: 'rgba(200,215,255,.5)', c1: 'rgba(160,180,255,.12)', mid: .35 }), { clamp: true }), fog: false, transparent: true, depthWrite: false }));
  halo.position.copy(moon.position); halo.scale.setScalar(520); S.scene.add(halo);
  // clouds
  const clouds = [];
  for (let i = 0; i < 9; i++) { const c = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.tex(TX.cloud(i + 3), { clamp: true }), fog: false, transparent: true, depthWrite: false, color: o.cloudCol ?? '#7d8fbf', opacity: o.cloudOp ?? .55 }));
    const a = -1.9 + i * .45, y = 260 + (i % 3) * 90; c.position.set(Math.sin(a) * 1250, y, -Math.cos(a) * 1250); c.scale.set(700, 300, 1); S.scene.add(c); clouds.push(c); }
  S.scene.fog = new THREE.FogExp2(o.fog ?? '#24335e', o.fogD ?? .0065);
  S.scene.add(new THREE.HemisphereLight(o.hemiSky ?? '#6f86c4', o.hemiGround ?? '#2e2622', o.hemi ?? .9));
  const key = new THREE.DirectionalLight(o.keyCol ?? '#a9bcff', o.key ?? 1.5);
  key.position.copy(moonDir).multiplyScalar(120); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0005; key.shadow.normalBias = .04;
  const sc = key.shadow.camera; sc.left = -60; sc.right = 60; sc.top = 60; sc.bottom = -60; sc.near = 1; sc.far = 400;
  S.scene.add(key, key.target);
  S.key = key; S.clouds = clouds;
  return { key, moon };
}
// aim the moon's shadow box at the area a shot looks at
export function shadowFocus(S, x, y, z, r = 40) { const k = S.key; const d = k.position.clone().sub(k.target.position).normalize(); k.target.position.set(x, y, z); k.position.set(x, y, z).addScaledVector(d, 150); const c = k.shadow.camera; c.left = c.bottom = -r; c.right = c.top = r; c.updateProjectionMatrix(); }

const _matCache = {};
export function stdMat(key, mk, o = {}) { return _matCache[key] ??= new THREE.MeshStandardMaterial({ map: TX.tex(mk(), { repeat: o.repeat ?? [1, 1] }), roughness: o.rough ?? .95, metalness: 0, color: o.color ?? '#ffffff' }); }
// box with UVs scaled to metres (tile = metres per texture repeat)
export function block(w, h, d, mat, tile = 4) {
  const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, n = g.attributes.normal;
  for (let i = 0; i < uv.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)); const [a, b] = ax > .5 ? [d, h] : ay > .5 ? [w, d] : [w, h]; uv.setXY(i, uv.getX(i) * a / tile, uv.getY(i) * b / tile); }
  const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m;
}
export function place(o, x, y, z, ry = 0) { o.position.set(x, y, z); o.rotation.y = ry; return o; }

// heightfield ground: f(x,z) → y
export function terrain(S, f, { size = 400, seg = 200, mat, cx = 0, cz = 0 } = {}) {
  const g = new THREE.PlaneGeometry(size, size, seg, seg); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) + cx, z = p.getZ(i) + cz; p.setXYZ(i, x, f(x, z), z); uv.setXY(i, x / 8, z / 8); }
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.receiveShadow = true; S.scene.add(m); return m;
}

// instanced grass clumps that sway (shader time uniform)
export function grass(S, f, { n = 6000, area = [-40, 40, -40, 40], h = .7, mask = () => true, color = '#ffffff', blade } = {}) {
  // colour and cut-out kept apart: an opaque colour map + a white-on-black mask, so filtering never pulls black into the blades
  const bc = TX.bladeTex(blade), bw = bc.width, bh = bc.height;
  const col = TX.canvas(bw, bh, g => { g.fillStyle = blade?.cols?.[1] ?? '#4f822f'; g.fillRect(0, 0, bw, bh); g.drawImage(bc, 0, 0); });
  const msk = TX.canvas(bw, bh, g => { g.drawImage(bc, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, bw, bh); g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#000'; g.fillRect(0, 0, bw, bh); });
  const mat = new THREE.MeshStandardMaterial({ map: TX.tex(col, { clamp: true }), alphaMap: TX.tex(msk, { clamp: true, srgb: false }), alphaTest: .45, roughness: 1, color });
  const uT = { value: 0 };
  mat.onBeforeCompile = sh => { sh.uniforms.uT = uT; sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n float sw = sin(uT*1.7 + instanceMatrix[3].x*.35 + instanceMatrix[3].z*.27) * .12 * uv.y;\n transformed.x += sw; transformed.z += sw*.6;'); };
  const geo = new THREE.PlaneGeometry(1, 1); geo.translate(0, .5, 0);
  const g2 = geo.clone().rotateY(Math.PI / 2), merged = new THREE.BufferGeometry();
  // two crossed quads per clump
  const pos = [...geo.attributes.position.array, ...g2.attributes.position.array], uv = [...geo.attributes.uv.array, ...g2.attributes.uv.array], nrm = [];
  for (let i = 0; i < 8; i++) nrm.push(0, 1, 0);   // up-normals: lit like the ground
  merged.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); merged.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); merged.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  merged.setIndex([0, 2, 1, 2, 3, 1, 4, 6, 5, 6, 7, 5, 0, 1, 2, 2, 1, 3, 4, 5, 6, 6, 5, 7]);   // both windings, FrontSide: back faces keep up-normals (DoubleSide flips them dark)
  const im = new THREE.InstancedMesh(merged, mat, n), R = TX.rng(77), M = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
  let k = 0;
  for (let i = 0; i < n * 3 && k < n; i++) { const x = area[0] + R() * (area[1] - area[0]), z = area[2] + R() * (area[3] - area[2]); if (!mask(x, z)) continue;
    const sc = h * (.6 + R() * .8); q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), R() * 6.28); s.set(sc * 1.2, sc, sc * 1.2); p.set(x, f(x, z) - .05, z); M.compose(p, q, s); im.setMatrixAt(k++, M); }
  im.count = k; im.receiveShadow = true; S.scene.add(im);
  S.ticks.push(tt => { uT.value = tt; });
  return im;
}

// —— flames: painted frames on a camera-facing plane + flickering warm point light ——
let _fireFrames = null;
function fireFrames() {
  if (_fireFrames) return _fireFrames;
  const n = 8, fw = 128, fh = 192, R = TX.rng(5);
  const c = TX.canvas(fw * n, fh, (g) => { for (let f = 0; f < n; f++) { for (const [col, k] of [['#ff5a1c', 1], ['#ffa024', .72], ['#ffe27a', .45]]) {
    g.fillStyle = col; g.beginPath(); const cx = f * fw + fw / 2, base = fh - 10, top = 20 + R() * 30, w = 44 * k;
    g.moveTo(cx - w, base); g.bezierCurveTo(cx - w * 1.1, base - 60 * k, cx - 10 + (R() - .5) * 30, top + (1 - k) * 60, cx + (R() - .5) * 20, top + (1 - k) * 70);
    g.bezierCurveTo(cx + 12 + (R() - .5) * 30, top + (1 - k) * 60 + 20, cx + w * 1.1, base - 60 * k, cx + w, base); g.closePath(); g.fill(); } } });
  const t = TX.tex(c, { clamp: true }); t.repeat.set(1 / n, 1); _fireFrames = { t, n }; return _fireFrames;
}
export function flame(S, x, y, z, size = 1, { light = true, intensity = 14, dist = 14, shadow = false, seed = 0 } = {}) {
  const F = fireFrames(), t = F.t.clone(); t.needsUpdate = true; t.repeat.set(1 / F.n, 1);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size * .66, size).translate(0, size / 2, 0), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, color: new THREE.Color(2.4, 2.2, 2), fog: false }));
  m.position.set(x, y, z); S.scene.add(m);
  let L = null; if (light) { L = new THREE.PointLight('#ff9a4a', intensity, dist, 1.6); L.position.set(x, y + size * .6, z); L.castShadow = shadow; if (shadow) { L.shadow.mapSize.set(512, 512); L.shadow.bias = -.002; } S.scene.add(L); }
  S.ticks.push((tt, cam) => { t.offset.x = (Math.floor(tt * 12 + seed) % F.n) / F.n; m.rotation.y = Math.atan2(cam.position.x - x, cam.position.z - z);
    if (L) L.intensity = intensity * (.85 + .15 * Math.sin(tt * 23 + seed) * Math.sin(tt * 7.3 + seed * 2)); });
  return { mesh: m, light: L };
}
export function torch(S, x, y, z, h = 2.2, o = {}) {
  const pole = block(.12, h, .12, stdMat('wood', () => TX.planks({ n: 2 }))); place(pole, x, y + h / 2, z); S.scene.add(pole);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(.18, .1, .25, 8), new THREE.MeshStandardMaterial({ color: '#3a3330', roughness: .6, metalness: .4 })); cup.position.set(x, y + h, z); S.scene.add(cup);
  return flame(S, x, y + h + .05, z, .9, { intensity: o.intensity ?? 10, dist: o.dist ?? 12, shadow: o.shadow, seed: x * 3 + z });
}
export function campfire(S, x, y, z, o = {}) {
  const logM = new THREE.MeshStandardMaterial({ color: '#3b2516', roughness: 1 });
  for (let i = 0; i < 5; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, 1.1, 6), logM); l.rotation.z = Math.PI / 2 - .35; l.rotation.y = i * 1.25; l.position.set(x, y + .2, z); l.castShadow = true; S.scene.add(l); }
  const ringM = new THREE.MeshStandardMaterial({ color: '#555', roughness: 1 });
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28, s = new THREE.Mesh(new THREE.DodecahedronGeometry(.2), ringM); s.position.set(x + Math.cos(a) * .75, y + .1, z + Math.sin(a) * .75); S.scene.add(s); }
  return flame(S, x, y + .1, z, o.size ?? 1.6, { intensity: o.intensity ?? 30, dist: o.dist ?? 18, shadow: o.shadow ?? false, seed: x + z });
}
// smoke column: a few soft sprites rising and fading
export function smoke(S, x, y, z, o = {}) {
  const t = TX.tex(TX.blob({ c0: 'rgba(255,255,255,.7)', c1: 'rgba(255,255,255,.25)' }), { clamp: true }), sp = [];
  for (let i = 0; i < (o.n ?? 6); i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color: o.color ?? '#5a5560', transparent: true, depthWrite: false, opacity: .5 })); S.scene.add(s); sp.push(s); }
  S.ticks.push(tt => sp.forEach((s, i) => { const u = ((tt * .12 + i / sp.length) % 1); s.position.set(x + u * (o.drift ?? 6), y + u * (o.h ?? 18), z); s.scale.setScalar((o.r ?? 4) * (1 + u * 2)); s.material.opacity = .45 * Math.sin(u * Math.PI); }));
}

// daylight version of the same sky: sun instead of moon, no stars, white clouds
export const daySky = (S, o = {}) => nightSky(S, { top: '#2f74c8', horizon: '#cfe6f5', stars: false, sun: true, cloudCol: '#ffffff', cloudOp: .85,
  fog: '#d6e3ea', fogD: .004, hemiSky: '#cfe4ff', hemiGround: '#8a5a38', hemi: 1.4, keyCol: '#fff1d6', key: 3.2, moon: [.5, .7, -.6], ...o });
