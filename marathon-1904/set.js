// set.js — 1904 St. Louis Olympic marathon. Units: metres. The stadium finish is at the origin; the dusty road runs out along +x
// (runners come home toward −x). Mile 9 at MILE9, the car breaks down at STOP, the water well at WELL.
import * as THREE from 'three';
import * as TX from './engine/tex.js';
import { daySky, terrain, grass, block, place, stdMat, smoke } from './engine/world.js';
import { signTex } from './engine/fx.js';
import { mountains, trees, scatter, house, fields, rocks, bushes } from './engine/scenery.js';

export const MILE9 = 180, STOP = 70, WELL = 95;
const nz = (x, z) => Math.sin(x * .05 + 1.3) * Math.cos(z * .045) + .5 * Math.sin(x * .13 + z * .11);
export const H = (x, z) => { const a = Math.abs(z), flat = Math.hypot(x + 5, z) < 30 ? 0 : 1; return flat * Math.max(0, a - 7) * .05 * (2 + 1.5 * nz(x, z)); };

export function makeCar(S) {   // a 1904 open motor car, nose toward −x
  const g = new THREE.Group(), red = new THREE.MeshStandardMaterial({ color: '#9a2a22', roughness: .5 }), dark = new THREE.MeshStandardMaterial({ color: '#222' }),
    brass = new THREE.MeshStandardMaterial({ color: '#c9a24a', metalness: .6, roughness: .4 }), seat = new THREE.MeshStandardMaterial({ color: '#3a2418', roughness: 1 });
  const add = (m, x, y, z) => { m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
  add(new THREE.Mesh(new THREE.BoxGeometry(2.6, .45, 1.3), red), 0, .85, 0);
  add(new THREE.Mesh(new THREE.BoxGeometry(.8, .5, 1.0), red), -1.5, 1.05, 0);            // hood
  add(new THREE.Mesh(new THREE.BoxGeometry(.12, .55, .9), brass), -1.95, 1.05, 0);        // radiator
  add(new THREE.Mesh(new THREE.BoxGeometry(.5, .7, 1.3), seat), .6, 1.35, 0);              // seat back
  add(new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .8), dark), -.7, 1.4, -.3).rotation.z = .5;   // steering column
  add(new THREE.Mesh(new THREE.TorusGeometry(.18, .03, 6, 16), dark), -.9, 1.75, -.3).rotation.y = Math.PI / 2;
  for (const [x, z] of [[-1.2, .72], [-1.2, -.72], [1.0, .72], [1.0, -.72]]) {
    const w = add(new THREE.Mesh(new THREE.CylinderGeometry(.48, .48, .12, 18), dark), x, .48, z); w.rotation.x = Math.PI / 2;
    const h = add(new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, .14, 10), brass), x, .48, z); h.rotation.x = Math.PI / 2;
  }
  S.scene.add(g); return g;
}

function crowdTex() {
  return TX.canvas(1024, 256, (g, w, h) => {
    const R = TX.rng(5); g.fillStyle = '#5a4a3a'; g.fillRect(0, 0, w, h);
    for (let row = 0; row < 5; row++) for (let i = 0; i < 34; i++) {
      const x = i * 31 + (row % 2) * 15 + R() * 6, y = 230 - row * 48;
      g.fillStyle = ['#2a2a3a', '#4a3a2a', '#e8e0d0', '#3a4a5a', '#6a2a2a'][Math.floor(R() * 5)]; g.fillRect(x - 12, y - 18, 24, 30);
      g.fillStyle = '#e8c8a0'; g.beginPath(); g.arc(x, y - 26, 10, 0, 7); g.fill();
      g.fillStyle = R() < .5 ? '#1b1714' : '#d8c8a0'; g.fillRect(x - 12, y - 38, 24, 6); g.fillRect(x - 8, y - 46, 16, 9);
    }
  });
}

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  daySky(S, { fog: '#d4e8f4', fogD: .004, keyCol: '#fff0c8', key: 3.6 });
  const dirt = new THREE.MeshStandardMaterial({ map: TX.tex(TX.ground({ cols: ['#6a9a3a', '#5a8a32', '#7aa844', '#4e7a2c'] }), { repeat: [80, 80] }), roughness: 1 });
  terrain(S, H, { size: 900, seg: 200, mat: dirt });
  grass(S, H, { n: 22000, area: [-30, 220, -40, 40], h: .75, mask: (x, z) => Math.abs(z) > 3.2 && Math.hypot(x + 5, z) > 26 });
  const woodM = stdMat('wood', () => TX.planks({ base: '#7a5a3a' }));
  // the dusty road
  const road = new THREE.Mesh(new THREE.PlaneGeometry(240, 5), new THREE.MeshStandardMaterial({ map: TX.tex(TX.ground({ cols: ['#c8b080', '#b89f70', '#d4bc8c', '#a89060'] }), { repeat: [60, 1.2] }), roughness: 1 }));
  road.rotation.x = -Math.PI / 2; road.position.set(115, .03, 0); road.receiveShadow = true; S.scene.add(road);
  // fences and farm trees along the road
  for (let x = 24; x < 230; x += 3) for (const z of [-3.6, 3.6]) { const p = block(.1, 1.1, .1, woodM, 1); place(p, x, .55, z); S.scene.add(p); if (x % 6 < 3) { const r = block(3, .08, .06, woodM, 1); place(r, x + 1.5, .85, z); S.scene.add(r); } }
  const leafM = new THREE.MeshStandardMaterial({ color: '#5a7a3a', roughness: 1, flatShading: true }), barkM = new THREE.MeshStandardMaterial({ color: '#4a3424' });
  const R = TX.rng(19);
  // Missouri farmland: tree rows along the road, patchwork fields, farmhouses and red barns, rolling hills
  const off = (x, z) => Math.abs(z) > 6 && Math.hypot(x + 5, z) > 30;
  trees(S, H, [...Array(36)].map((_, k) => [26 + k * 6 + (k % 3), (k % 2 ? 1 : -1) * (7 + (k % 4)), 1.1]).filter(([x, z]) => Math.abs(x - 95) > 6), { kind: 'round' });
  trees(S, H, scatter(110, [-60, 240, -90, 90], (x, z) => off(x, z) && Math.abs(z) > 14, 31, [.9, 1.5]), { kind: 'round' });
  trees(S, H, scatter(30, [-60, 240, -90, 90], (x, z) => off(x, z) && Math.abs(z) > 20, 32, [1, 1.4]), { kind: 'poplar' });
  fields(S, H, [[60, -30, 40, 22, .05], [120, -40, 50, 28, -.08], [180, -28, 40, 20, 0], [70, 34, 44, 24, .1], [140, 40, 50, 26, -.05], [200, 30, 36, 22, .12], [30, -60, 40, 30, .2], [170, 70, 60, 30, 0]]);
  for (const [hx, hz, ry, sd, barn] of [[120, -16, .1, 1], [134, -19, .1, 2, 1], [62, 18, 3.1, 3], [74, 20, 3.0, 4, 1], [188, -15, -.1, 5], [160, 17, 3.2, 6, 1], [40, -20, .2, 7]])
    house(S, H, hx, hz, barn ? { w: 8, d: 6, h: 4.5, ry, wall: 'planks', wallCol: '#a8342a', roof: '#5a4a44', door: '#f2efe6', chimney: false, seed: sd } : { w: 6, d: 5, h: 5.4, ry, wallCol: ['#f4efe6', '#e8dcc0', '#d8e4ec'][sd % 3], roof: '#4a4a52', seed: sd });
  bushes(S, H, scatter(90, [20, 230, -14, 14], (x, z) => Math.abs(z) > 4.5, 33, [.5, 1.1]));
  rocks(S, H, scatter(30, [20, 230, -12, 12], (x, z) => Math.abs(z) > 4.2, 34, [.4, 1]));
  mountains(S, { cx: 100, cz: 0, r0: 230, r1: 380, n: 30, h: [25, 60], cols: ['#7a9a6a', '#6a8a6a', '#86a27a'], snow: false });
  // the World's Fair palace behind the stadium
  const pal = new THREE.Group(), white = new THREE.MeshStandardMaterial({ color: '#f4f0e6', roughness: .9 });
  const main = block(60, 14, 18, white, 1); main.position.set(0, 7, 0); pal.add(main);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(9, 24, 12, 0, 6.3, 0, 1.57), new THREE.MeshStandardMaterial({ color: '#c8a24a', metalness: .4, roughness: .4 })); dome.position.set(0, 14, 0); pal.add(dome);
  for (let k = -9; k <= 9; k++) { const col = new THREE.Mesh(new THREE.CylinderGeometry(.5, .55, 11, 10), white); col.position.set(k * 3, 5.5, 9.6); pal.add(col); }
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(.01, 16, 5, 3, 1).rotateZ(Math.PI / 2).rotateY(Math.PI / 2), white); ped.scale.set(1, 1, .5); ped.position.set(0, 13.5, 9.6); pal.add(ped);
  pal.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); pal.position.set(-10, 0, -60); S.scene.add(pal);
  trees(S, H, [...Array(14)].map((_, k) => [-50 + k * 6.5, -44, 1.2]), { kind: 'round' });
  // farmhouse
  // the one water stop: a well with a sign
  const well = new THREE.Mesh(new THREE.CylinderGeometry(.8, .8, .8, 16), new THREE.MeshStandardMaterial({ color: '#8a8478', roughness: 1 })); well.position.set(WELL, .4, -5); S.scene.add(well);
  const ws = new THREE.Mesh(new THREE.PlaneGeometry(1.8, .9), new THREE.MeshBasicMaterial({ map: TX.tex(signTex('WATER', { sub: 'the only stop', style: 'board' })) })); ws.position.set(WELL + 1.6, 1.6, -4.6); S.scene.add(ws);
  // dust haze over the road, and steam from the broken-down car at mile 19
  smoke(S, STOP - 2, 1.2, 0, { color: '#ffffff', r: .6, h: 4, drift: 1, n: 6 });
  // stadium: dirt track, grandstand with crowd, FINISH banner across the track at x = 0
  const trackM = new THREE.MeshStandardMaterial({ map: TX.tex(TX.ground({ cols: ['#b89a6a', '#a88a5a', '#c4a676'] }), { repeat: [12, 12] }), roughness: 1 });
  const track = new THREE.Mesh(new THREE.CircleGeometry(24, 48), trackM); track.rotation.x = -Math.PI / 2; track.position.set(-5, .02, 0); track.receiveShadow = true; S.scene.add(track);
  const standM = new THREE.MeshStandardMaterial({ color: '#e8e0cc', roughness: 1 }), crowdM = new THREE.MeshStandardMaterial({ map: TX.tex(crowdTex()), roughness: 1 });
  for (let k = 0; k < 5; k++) { const s = block(34, .6, 1.4, standM, 1); place(s, -5, .3 + k * .6, -8 - k * 1.4); S.scene.add(s); }
  const crowd = new THREE.Mesh(new THREE.PlaneGeometry(34, 4), crowdM); crowd.position.set(-5, 2.2, -10.2); crowd.rotation.x = -.7; S.scene.add(crowd);
  const roofS = block(36, .3, 8, new THREE.MeshStandardMaterial({ color: '#8a3a2a' }), 1); place(roofS, -5, 6, -11); S.scene.add(roofS);
  for (const z of [-3, 3]) { const p = block(.15, 3.4, .15, woodM, 1); place(p, 0, 1.7, z); S.scene.add(p); }
  const ban = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.1), new THREE.MeshBasicMaterial({ map: TX.tex(signTex('FINISH', { sub: 'Olympic Games · St. Louis 1904', style: 'banner' })), side: THREE.DoubleSide }));
  ban.position.set(0, 3, 0); ban.rotation.y = -Math.PI / 2; S.scene.add(ban);
  const tape = block(.03, .03, 6, new THREE.MeshStandardMaterial({ color: '#ffffff' }), 1); place(tape, 0, 1.1, 0); S.scene.add(tape);
  // flags on the stand roof
  for (let i = 0; i < 6; i++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .7), new THREE.MeshStandardMaterial({ color: ['#b22a2a', '#ffffff', '#2a3a8a'][i % 3], side: THREE.DoubleSide })); f.position.set(-20 + i * 6, 7, -8); S.scene.add(f); }
  return { car: makeCar(S), tape };
}
