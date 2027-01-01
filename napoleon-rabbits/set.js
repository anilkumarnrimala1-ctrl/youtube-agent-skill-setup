// set.js — a meadow near Tilsit, July 1807, a summer afternoon. Units: metres. Napoleon's hunting party stands around
// the origin facing +x; the row of rabbit cages is at x ≈ 12; the imperial carriage waits at x ≈ −13; a striped tent behind.
import * as THREE from 'three';
import * as TX from './engine/tex.js';
import { daySky, terrain, grass, block, place, stdMat } from './engine/world.js';

const nz = (x, z) => Math.sin(x * .05 + 1.7) * Math.cos(z * .045) + .5 * Math.sin(x * .13 + z * .11);
export const H = (x, z) => .35 * nz(x, z) * Math.min(1, Math.hypot(x, z) / 25) + Math.max(0, Math.hypot(x, z) - 70) * .08;
export const CAGES = [12, -4, 4];   // x, z from, z to
export const CARRIAGE = [-13, 2];

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  daySky(S, { fogD: .005 });
  const grassM = new THREE.MeshStandardMaterial({ map: TX.tex(TX.ground({ blades: true }), { repeat: [1, 1] }), roughness: 1 });
  terrain(S, H, { size: 600, seg: 180, mat: grassM });
  grass(S, H, { n: 16000, area: [-45, 45, -40, 40], h: .32 });
  const woodM = stdMat('wood', () => TX.planks({ base: '#8a6a48' }));

  // rabbit cages: wicker-brown crates with slatted fronts (doors fall open toward −x)
  const doors = [];
  for (let z = CAGES[1]; z <= CAGES[2]; z += 1.6) {
    const c = block(1.2, .8, 1.2, woodM, 1); place(c, CAGES[0], H(CAGES[0], z) + .4, z); S.scene.add(c);
    const d = new THREE.Group(); d.position.set(CAGES[0] - .62, H(CAGES[0], z) + .02, z);
    const slats = new THREE.Group();
    for (let k = -2; k <= 2; k++) { const s = block(.05, .76, .1, woodM, 1); s.position.set(0, .38, k * .24); slats.add(s); }
    const bar = block(.06, .08, 1.15, woodM, 1); bar.position.set(0, .72, 0); slats.add(bar);
    d.add(slats); S.scene.add(d); doors.push(d);
  }
  // the imperial carriage: dark green body, gold trim, big wheels, an open door on the +x side
  const car = new THREE.Group(); car.position.set(CARRIAGE[0], H(...CARRIAGE), CARRIAGE[1]);
  const green = new THREE.MeshStandardMaterial({ color: '#1f3a2a', roughness: .5 }), gold = new THREE.MeshStandardMaterial({ color: '#c9a24a', roughness: .35, metalness: .6 });
  const add = (m, x, y, z) => { m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; car.add(m); return m; };
  add(new THREE.Mesh(new THREE.BoxGeometry(3, 1.7, 1.8), green), 0, 1.75, 0);
  add(new THREE.Mesh(new THREE.BoxGeometry(3.2, .12, 2), gold), 0, 2.66, 0);
  add(new THREE.Mesh(new THREE.BoxGeometry(3.1, .1, 1.9), gold), 0, .92, 0);
  add(new THREE.Mesh(new THREE.BoxGeometry(.7, 1.2, .05), new THREE.MeshStandardMaterial({ color: '#2a2018' })), .4, 1.6, .92);     // the open doorway (dark)
  add(new THREE.Mesh(new THREE.BoxGeometry(.6, .5, .05), new THREE.MeshStandardMaterial({ color: '#9fc0d8', roughness: .2 })), -.8, 2.0, .92);
  const door = add(new THREE.Mesh(new THREE.BoxGeometry(.7, 1.2, .06), green), .4 + .35, 1.6, 1.3); door.rotation.y = -1.1;
  for (const [x, z, r] of [[-1.1, .95, .75], [-1.1, -.95, .75], [1.1, .95, .55], [1.1, -.95, .55]]) {
    const w = add(new THREE.Mesh(new THREE.TorusGeometry(r, .06, 6, 20), new THREE.MeshStandardMaterial({ color: '#3a2618' })), x, r, z);
    for (let k = 0; k < 6; k++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(.04, r * 2, .04), gold); sp.rotation.z = k * Math.PI / 6; w.add(sp); } }
  const N = new THREE.Mesh(new THREE.SphereGeometry(.18, 12, 10), gold); add(N, 0, 2.85, 0);
  S.scene.add(car);
  // the imperial tent: blue and white stripes, a flag
  const tentTex = TX.canvas(256, 64, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#2a4a9a' : '#f2efe6'; g.fillRect(i * 16, 0, 16, h); } });
  const tent = new THREE.Mesh(new THREE.ConeGeometry(3.4, 4, 16, 1, true), new THREE.MeshStandardMaterial({ map: TX.tex(tentTex, { repeat: [2, 1] }), side: THREE.DoubleSide, roughness: 1 }));
  tent.position.set(-6, H(-6, -11) + 2, -11); tent.castShadow = true; S.scene.add(tent);
  const pole = block(.06, 2.2, .06, gold, 1); pole.position.set(-6, H(-6, -11) + 5, -11); S.scene.add(pole);
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .8), new THREE.MeshStandardMaterial({ map: TX.tex(TX.canvas(96, 64, (g) => { [['#1f3f8a', 0], ['#f2f2f2', 32], ['#c8302a', 64]].forEach(([c, x]) => { g.fillStyle = c; g.fillRect(x, 0, 32, 64); }); })), side: THREE.DoubleSide }));
  flag.position.set(-5.4, H(-6, -11) + 5.7, -11); S.scene.add(flag); S.ticks.push(t => { flag.rotation.y = Math.sin(t * 3) * .25; });
  // a picnic table with a white cloth, wine, a cake
  const cloth = new THREE.MeshStandardMaterial({ color: '#f4f1e8', roughness: .9 });
  const tbl = block(2.4, .08, 1.1, cloth, 1); place(tbl, -4, H(-4, -5) + .8, -5); S.scene.add(tbl);
  for (const [x, z] of [[-5.1, -5.45], [-2.9, -5.45], [-5.1, -4.55], [-2.9, -4.55]]) { const l = block(.08, .8, .08, woodM, 1); place(l, x, H(x, z) + .4, z); S.scene.add(l); }
  for (const [x, c] of [[-4.6, '#5a1a2a'], [-4.4, '#5a1a2a']]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.05, .06, .32, 10), new THREE.MeshStandardMaterial({ color: c, roughness: .2 })); b.position.set(x, H(-4, -5) + 1, -5.1); S.scene.add(b); }
  const cake = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, .16, 16), new THREE.MeshStandardMaterial({ color: '#f2d8b0' })); cake.position.set(-3.4, H(-4, -5) + .92, -5); S.scene.add(cake);
  // birch and oak trees around the meadow
  const bark = new THREE.MeshStandardMaterial({ color: '#e8e4da', roughness: .9 }), dark = new THREE.MeshStandardMaterial({ color: '#5a3a22' });
  const leaf = new THREE.MeshStandardMaterial({ color: '#5f8a3a', roughness: 1, flatShading: true });
  const R = TX.rng(17);
  for (let i = 0; i < 46; i++) { const a = R() * 6.283, r = 22 + R() * 40, x = Math.cos(a) * r, z = Math.sin(a) * r;
    const t = new THREE.Group(); t.position.set(x, H(x, z), z); t.scale.setScalar(.9 + R() * .7);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(.2, .35, 5, 7), i % 3 ? dark : bark); tr.position.y = 2.5; t.add(tr);
    for (let k = 0; k < 5; k++) { const c = new THREE.Mesh(new THREE.IcosahedronGeometry(1.4 + R(), 0), leaf); c.position.set((R() - .5) * 3, 5 + R() * 2, (R() - .5) * 3); t.add(c); }
    t.traverse(o => { if (o.isMesh) o.castShadow = true; }); S.scene.add(t); }
  return { doors, carDoor: door };
}
