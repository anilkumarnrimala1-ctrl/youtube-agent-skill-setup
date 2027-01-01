// set.js — Phineas Gage, 13 Sept 1848, a railroad cut near Cavendish, Vermont. The rock cut at the origin (rock walls, rails,
// the blasting hole), the 3D tamping iron (rodAt), a blast puff (blast), an ox-cart road, and the town of Cavendish at TOWN.
import * as THREE from 'three';
import * as TX from './engine/tex.js';
import { stdMat, block, flame } from './engine/world.js';
import { mountains, trees, rocks, bushes } from './engine/scenery.js';
import { atmos, storefront, barrel, crate, lamp } from './engine/town.js';

export const H = () => 0, HOLE = [.35, 0, .3], TOWN = [80, 0], LANDING = [0, 0, -25];

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  atmos(S, 'golden', { fog: '#e8d4b0', fogD: .005 });
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(600, 600).rotateX(-Math.PI / 2), stdMat('grass', () => TX.ground({}), { repeat: [100, 100] }));
  gr.receiveShadow = true; S.scene.add(gr);
  const dirt = new THREE.Mesh(new THREE.PlaneGeometry(9, 120).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#a08a6a', roughness: 1 }));
  dirt.position.set(0, .01, -20); dirt.receiveShadow = true; S.scene.add(dirt);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(90, 3.4).rotateX(-Math.PI / 2), dirt.material); road.position.set(60, .012, 0); road.receiveShadow = true; S.scene.add(road);
  mountains(S, { r0: 200, r1: 320, n: 30, h: [30, 70], snow: false, cols: ['#5a7a5a', '#6a8a64', '#4a6a50'] });

  // the cut: two walls of grey rock either side of the track bed
  const pts = [];
  for (let z = -60; z <= 14; z += 2.2) for (const s of [-1, 1]) { pts.push([s * (5 + Math.sin(z) * .6), z, 4 + (z * 7 % 3)]); pts.push([s * (6.8 + Math.cos(z) * .5), z + 1.1, 5.5]); }
  rocks(S, H, pts, { col: '#8a8478' }); rocks(S, H, pts.map(([x, z, s]) => [x * 1.25, z + .5, s * 1.2]), { col: '#7a7468' });
  // rails + sleepers being laid behind the crew
  const wood = stdMat('sleeper', () => TX.planks({ base: '#6a5038' })), iron = new THREE.MeshStandardMaterial({ color: '#4a4e54', metalness: .7, roughness: .4 });
  for (let z = -60; z <= -3; z += .9) { const s = block(2.4, .12, .3, wood, 1); s.position.set(-1.2, .06, z); S.scene.add(s); }
  for (const x of [-1.95, -.45]) { const r = block(.08, .12, 57, iron, 1); r.position.set(x, .16, -31.5); S.scene.add(r); }
  // the blasting hole: a dark ring in the rock floor
  const hole = new THREE.Mesh(new THREE.RingGeometry(.03, .09, 18).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#2a2622' }));
  hole.position.set(HOLE[0], .02, HOLE[2]); S.scene.add(hole);
  const hd = new THREE.Mesh(new THREE.CircleGeometry(.035, 14).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#0a0806' })); hd.position.set(HOLE[0], .021, HOLE[2]); S.scene.add(hd);
  rocks(S, H, [[1.6, -1.2, .8], [-1.8, 1.4, .6], [2.4, 1.5, .5], [1, -3, .9]], { col: '#9a9488' });
  crate(S, -2.6, 0, -1.5, { s: .7 }); barrel(S, -3.1, 0, -.4, { col: '#6a4a2a' });
  trees(S, H, [[-12, -8, 1.6], [12, -10, 1.8], [-14, 8, 1.4], [13, 6, 1.5], [-10, -30, 1.8], [11, -34, 1.6]], { kind: 'pine', seed: 7 });

  // a spark at the hole, and a blast puff (sprites that swell and fade)
  const sp = flame(S, HOLE[0], 0, HOLE[2], .5, { intensity: 20, dist: 6 });
  const puffT = TX.tex(TX.blob({ c0: 'rgba(255,255,255,.8)', c1: 'rgba(255,255,255,.3)' }), { clamp: true });
  const puffs = [...Array(9)].map((_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffT, color: i < 3 ? '#ffd080' : '#8a8478', transparent: true, depthWrite: false })); s.visible = false; S.scene.add(s); return s; });
  const R = TX.rng(5), dirs = puffs.map(() => [(R() - .5) * 2, .6 + R() * 1.6, (R() - .5) * 2]);

  // the tamping iron: 1.1 m, ~3 cm thick, tapered at the top
  const rod = new THREE.Group(), rm = new THREE.Mesh(new THREE.CylinderGeometry(.018, .03, 1.1, 10), new THREE.MeshStandardMaterial({ color: '#3a3e44', metalness: .8, roughness: .35 }));
  rm.castShadow = true; rod.add(rm); rod.visible = false; S.scene.add(rod);
  const UP = new THREE.Vector3(0, 1, 0), _d = new THREE.Vector3();

  // the ox cart: a plank box on two wheels
  const cart = new THREE.Group(), cw = stdMat('cart', () => TX.planks({ base: '#8a6440' }));
  const bed = block(1.8, .1, 1.1, cw, 1); bed.position.y = .55; cart.add(bed);
  for (const [w, h, d, x, z] of [[1.8, .45, .08, 0, .55], [1.8, .45, .08, 0, -.55], [.08, .45, 1.1, -.9, 0], [.08, .45, 1.1, .9, 0]]) { const b = block(w, h, d, cw, 1); b.position.set(x, .8, z); cart.add(b); }
  for (const z of [.65, -.65]) { const wh = new THREE.Mesh(new THREE.TorusGeometry(.42, .06, 6, 16), new THREE.MeshStandardMaterial({ color: '#5a3a22' })); wh.position.set(0, .45, z); cart.add(wh);
    for (let i = 0; i < 4; i++) { const sp2 = block(.05, .8, .04, cw, 1); sp2.rotation.z = i * Math.PI / 4; wh.add(sp2); } cart.userData[z > 0 ? 'w1' : 'w2'] = wh; }
  const pole = block(1.6, .08, .08, cw, 1); pole.position.set(1.6, .5, 0); cart.add(pole);
  cart.traverse(o => { if (o.isMesh) o.castShadow = true; }); cart.visible = false; S.scene.add(cart);
  trees(S, H, [[30, -6, 1.6], [42, 6, 1.4], [52, -7, 1.8], [64, 7, 1.5]], { kind: 'round', seed: 4 });
  bushes(S, H, [[28, 3], [36, -3.5], [46, 3.5], [58, -3.8]]);

  // Cavendish: a short main street, the doctor's porch at TOWN
  const [tx, tz] = TOWN;
  storefront(S, H, tx, tz - 6, { sign: 'DOCTOR', wall: '#c8b490', trim: '#f2e6cc', w: 7, seed: 2 });
  storefront(S, H, tx - 8, tz - 6, { sign: 'TAVERN', wall: '#8a4a34', w: 7, lit: true, seed: 3 });
  storefront(S, H, tx + 8, tz - 6, { sign: 'GENERAL STORE', wall: '#6a7a8a', w: 7, seed: 4 });
  barrel(S, tx - 3.4, 0, tz - 1.8); crate(S, tx + 3.2, 0, tz - 1.6, { s: .6 });
  lamp(S, tx - 1.5, 3, tz - 2.2, { kind: 'lantern', intensity: 6 });

  return {
    // the rod, centred at c, pointing along dir
    rodAt(on, c = [0, 0, 0], dir = [0, 1, 0]) { rod.visible = on; if (!on) return; rod.position.set(...c); rod.quaternion.setFromUnitVectors(UP, _d.set(...dir).normalize()); },
    spark(on) { sp.mesh.visible = on; sp.light.visible = on; },
    blast(t, t0, [x, y, z] = HOLE, sz = 1) { const u = t - t0; puffs.forEach((p, i) => { p.visible = u > 0 && u < 2.2; if (!p.visible) return; const e = 1 - Math.exp(-u * 3), [a, b, c] = dirs[i];
      p.position.set(x + a * e, y + .3 + b * e, z + c * e); p.scale.setScalar(sz * (.6 + i * .12) * (.5 + e * 1.6)); p.material.opacity = Math.max(0, .85 * (1 - u / 2.2)); }); },
    cartAt(on, x = 0, z = 0, t = 0) { cart.visible = on; if (!on) return; cart.position.set(x, 0, z); cart.userData.w1.rotation.z = -x / .42; cart.userData.w2.rotation.z = -x / .42; },
  };
}
