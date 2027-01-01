// set.js — the Capitol at night, 390 BC: a cliff-sided hill with the temple of Juno and the sacred geese on top,
// the Gaulish camp and the burning city below. Units: metres. Hilltop at y = 16, cliff face along z = 0 (facing +z).
import * as THREE from 'three';
import * as TX from './engine/tex.js';
import { nightSky, terrain, grass, block, place, stdMat, torch, campfire, flame, smoke } from './engine/world.js';

export const TOP = 16;
const nz = (x, z, s = 1) => Math.sin(x * .13 * s + 1.7) * Math.cos(z * .11 * s) + .5 * Math.sin(x * .31 * s + z * .23 * s);
export const lowH = (x, z) => (z > 0 ? .25 * nz(x, z) + Math.max(0, z - 160) * .18 + Math.max(0, Math.abs(x) - 120) * .1 : 0);
export const topH = (x, z) => TOP + .18 * nz(x, z, 2);
// the hidden path: a ledge climbing the cliff from lower left to the gap in the wall
export const PATH = [[-22, .2, 3.2], [-12, 5, 2.4], [-2, 9, 2.0], [6, 13, 1.6], [4, TOP, -.8]];

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  nightSky(S, { moon: [-.45, .38, -1], hemi: 1.7, key: 2.6, hemiSky: '#8fa4e0', fogD: .005 });
  const grassM = new THREE.MeshStandardMaterial({ map: TX.tex(TX.ground({ blades: true }), { repeat: [1, 1] }), roughness: 1 });
  const dirtM = new THREE.MeshStandardMaterial({ map: TX.tex(TX.ground({ cols: ['#5a4630', '#6b5438', '#4a3926', '#7a6142'], spk: ['#2a2016', '#9a8466'] })), roughness: 1 });
  const rockM = stdMat('rock', () => TX.rock({}));
  const stoneM = stdMat('stone', () => TX.stone({ base: '#b3aa9a' }));
  const marbleM = stdMat('marble', () => TX.stone({ base: '#e4ddcf', mortar: '#a59d8f', rows: 4, cols: 2, seed: 8 }));
  const woodM = stdMat('wood', () => TX.planks({}));
  const roofM = stdMat('roof', () => TX.tiles({}));

  // lowland + hilltop
  terrain(S, lowH, { size: 700, seg: 180, mat: grassM, cz: 200 });
  const top = terrain(S, topH, { size: 120, seg: 90, mat: grassM, cz: -60 }); top.position.y = 0;
  // clip hilltop to the cliff edge: a rock body under it, cliff face in front
  const body = block(120, TOP - .4, 120, rockM, 10); place(body, 0, (TOP - .4) / 2, -60.6); S.scene.add(body);
  const cg = new THREE.PlaneGeometry(120, TOP + 2, 120, 30), cp = cg.attributes.position, cuv = cg.attributes.uv;
  for (let i = 0; i < cp.count; i++) { const x = cp.getX(i), y = cp.getY(i) + (TOP + 2) / 2 - 1; cp.setXYZ(i, x, y, 1.2 * nz(x * 2, y * 3) + .8 * Math.sin(x * .9 + y * .7) + (y < 1 ? 2 : 0)); cuv.setXY(i, x / 9, y / 9); }
  cg.computeVertexNormals(); const cliff = new THREE.Mesh(cg, rockM); cliff.receiveShadow = cliff.castShadow = true; cliff.position.z = -.4; S.scene.add(cliff);
  // the path: rough ledge boxes up the face
  for (let k = 0; k < PATH.length - 2; k++) { const a = PATH[k], b = PATH[k + 1], n = 6;
    for (let i = 0; i < n; i++) { const u = i / n, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u, z = a[2] + (b[2] - a[2]) * u;
      const st = block(2.2, .5, 1.6, rockM, 4); place(st, x, y - .25, z - .3, .1 * Math.sin(i)); S.scene.add(st); } }
  // ground grass (low + top), not on the path
  grass(S, lowH, { n: 9000, area: [-60, 60, 2, 70], h: .8, mask: (x, z) => !(z < 6 && x > -26 && x < 0) });
  grass(S, topH, { n: 7000, area: [-50, 50, -60, -1.5], h: .6, mask: (x, z) => !(Math.abs(x - 2) < 1.2 && z > -3.2) && !(Math.abs(x) < 11 && z < -26 && z > -46) && !(x > 6 && x < 15 && z > -11 && z < -5) });

  // parapet along the edge with a gap where the path comes up
  for (const [x0, x1] of [[-50, -2], [10, 50]]) { const w = block(x1 - x0, 1.1, .8, stoneM, 3); place(w, (x0 + x1) / 2, TOP + .5, -1.4); S.scene.add(w);
    for (let x = x0 + .6; x < x1; x += 1.8) { const m = block(.8, .6, .8, stoneM, 3); place(m, x, TOP + 1.35, -1.4); S.scene.add(m); } }

  // temple of Juno
  const T = new THREE.Group(); T.position.set(0, TOP, -36);
  const pod = block(20, 1.6, 16, marbleM, 4); pod.position.y = .8; T.add(pod);
  for (let i = 0; i < 3; i++) { const s = block(20, .4, 1.2, marbleM, 4); s.position.set(0, .2 + i * .4, 8.6 - i * .4 + .4); T.add(s); }
  const colM = new THREE.MeshStandardMaterial({ color: '#efe8da', roughness: .85 });
  for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.55, .65, 7, 16), colM); c.position.set(-8 + i * 3.2, 1.6 + 3.5, 6.6); c.castShadow = c.receiveShadow = true; T.add(c);
    const cap = block(1.6, .4, 1.6, marbleM, 4); cap.position.set(-8 + i * 3.2, 8.6 + .2, 6.6); T.add(cap); }
  const cella = block(14, 7, 10, marbleM, 4); cella.position.set(0, 1.6 + 3.5, -1); T.add(cella);
  const door = block(2.6, 4.2, .2, new THREE.MeshStandardMaterial({ color: '#ffb35c', emissive: '#ff9a3a', emissiveIntensity: 1.6 })); door.position.set(0, 1.6 + 2.1, 4.05); T.add(door);
  const ent = block(20.5, 1.2, 15, marbleM, 4); ent.position.set(0, 9.4, 0); T.add(ent);
  const ped = new THREE.Shape([new THREE.Vector2(-10.25, 0), new THREE.Vector2(10.25, 0), new THREE.Vector2(0, 3.2)]);
  const pg = new THREE.ExtrudeGeometry(ped, { depth: 15, bevelEnabled: false }); pg.translate(0, 10, -7.5);
  const pm = new THREE.Mesh(pg, marbleM); pm.castShadow = true; T.add(pm);
  for (const s of [-1, 1]) { const r = block(11.5, .3, 16, roofM, 3); r.position.set(s * 5.1, 11.6, 0); r.rotation.z = -s * Math.atan2(3.2, 10.25); T.add(r); }
  S.scene.add(T);
  torch(S, -7, TOP + 1.6, -27, 2.4, { intensity: 16, dist: 16 }); torch(S, 7, TOP + 1.6, -27, 2.4, { intensity: 16, dist: 16 });

  // goose pen: fence, straw, little coop
  const pen = { x: 10.5, z: -8, w: 7, d: 5 };
  const straw = new THREE.Mesh(new THREE.CircleGeometry(3.6, 24), new THREE.MeshStandardMaterial({ map: TX.tex(TX.ground({ cols: ['#c9a75a', '#b38f45', '#dbbb6c', '#9a7a3a'], spk: ['#7a5a2a', '#f0d890'], blades: true })), roughness: 1 }));
  straw.rotation.x = -Math.PI / 2; straw.position.set(pen.x, TOP + .22, pen.z); straw.scale.set(1, .75, 1); straw.receiveShadow = true; S.scene.add(straw);
  for (let i = 0; i <= 10; i++) { const u = i / 10; for (const [x, z] of [[pen.x - pen.w / 2 + u * pen.w, pen.z - pen.d / 2], [pen.x - pen.w / 2 + u * pen.w, pen.z + pen.d / 2]]) { const p = block(.14, 1.1, .14, woodM, 2); place(p, x, topH(x, z) + .5, z); S.scene.add(p); } }
  for (let i = 0; i <= 7; i++) { const u = i / 7; for (const x of [pen.x - pen.w / 2, pen.x + pen.w / 2]) { const z = pen.z - pen.d / 2 + u * pen.d; const p = block(.14, 1.1, .14, woodM, 2); place(p, x, topH(x, z) + .5, z); S.scene.add(p); } }
  for (const y of [.45, .9]) { for (const z of [pen.z - pen.d / 2, pen.z + pen.d / 2]) { const r = block(pen.w, .1, .08, woodM, 2); place(r, pen.x, TOP + y + .1, z); S.scene.add(r); }
    for (const x of [pen.x - pen.w / 2, pen.x + pen.w / 2]) { const r = block(.08, .1, pen.d, woodM, 2); place(r, x, TOP + y + .1, pen.z); S.scene.add(r); } }
  const coop = block(2.2, 1.6, 1.8, woodM, 2); place(coop, pen.x + 2, TOP + .8, pen.z - 1.4); S.scene.add(coop);
  const croof = block(2.6, .15, 2.2, roofM, 2); place(croof, pen.x + 2, TOP + 1.7, pen.z - 1.4); croof.rotation.z = .15; S.scene.add(croof);

  // guard post: torch, a low wall to lean on, a campfire where Manlius sleeps
  torch(S, -6.5, topH(-6.5, -3.2), -3.2, 2.2, { intensity: 14, dist: 14 });
  campfire(S, -12, topH(-12, -13), -13, { size: 1.3, intensity: 22, dist: 16 });
  const bed = block(2.2, .15, 1.1, new THREE.MeshStandardMaterial({ color: '#7a5a3a', roughness: 1 }), 2); place(bed, -14.8, TOP + .1, -13.4); S.scene.add(bed);
  for (const [x, z] of [[-20, -10], [-24, -16], [18, -20], [-30, -30]]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.4, .4, .9, 10), woodM); b.position.set(x, TOP + .45, z); b.castShadow = true; S.scene.add(b); }

  // the Gaulish camp below: tents and fires
  const tentM = new THREE.MeshStandardMaterial({ map: TX.tex(TX.planks({ base: '#bfae8a', n: 8 })), roughness: 1 });
  const tents = [[-30, 22], [-16, 28], [-2, 24], [12, 30], [26, 22], [-38, 40], [-8, 44], [20, 46], [36, 38]];
  for (const [x, z] of tents) { const t = new THREE.Mesh(new THREE.ConeGeometry(3, 4.2, 7), tentM); t.position.set(x, lowH(x, z) + 2.1, z); t.castShadow = t.receiveShadow = true; S.scene.add(t); }
  for (const [x, z] of [[-24, 30], [6, 34], [30, 30]]) campfire(S, x, lowH(x, z), z, { size: 2, intensity: 40, dist: 24 });
  // the burning city far away
  for (let i = 0; i < 26; i++) { const R = TX.rng(i + 40), x = 50 + R() * 140 - 70 * (i % 2), z = 90 + R() * 120, w = 6 + R() * 6, h = 4 + R() * 5;
    const hs = block(w, h, w * .8, stoneM, 4); place(hs, x, lowH(x, z) + h / 2, z, R() * 3); S.scene.add(hs);
    const rf = block(w * 1.1, .4, w * .9, roofM, 3); place(rf, x, lowH(x, z) + h + .2, z, hs.rotation.y); S.scene.add(rf);
    if (i % 3 === 0) { flame(S, x, lowH(x, z) + h, z, 6 + R() * 4, { light: i % 9 === 0, intensity: 120, dist: 60, seed: i }); smoke(S, x, lowH(x, z) + h + 4, z, { r: 6, h: 40, drift: 18 }); } }
  return { pen };
}
