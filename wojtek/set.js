// set.js — Wojtek. Units: metres. Army camp in Italy at the origin (tents, crates, truck, cypresses; the abbey of Monte Cassino on
// a mountain far to −z); the Iranian desert at DESERT; the harbour with a troop ship at PORT.
import * as THREE from 'three';
import * as TX from './engine/tex.js';
import { daySky, terrain, grass, block, place, stdMat, smoke } from './engine/world.js';
import { signTex } from './engine/fx.js';
import { mountains, trees, scatter, house, fields, rocks, bushes } from './engine/scenery.js';

export const DESERT = [300, 0], PORT = [-200, 0];
const nz = (x, z) => Math.sin(x * .05 + 1.3) * Math.cos(z * .045) + .5 * Math.sin(x * .13 + z * .11);
const MT = [0, -170];   // Monte Cassino
export const H = (x, z) => {
  const d = Math.hypot(x - MT[0], z - MT[1]), m = Math.max(0, 70 - d * .55);           // the mountain
  const near = Math.hypot(x, z) < 26 || Math.hypot(x - DESERT[0], z) < 30 || Math.hypot(x - PORT[0], z) < 30 ? 0 : 1;
  return m + near * (.6 * nz(x, z) + Math.max(0, -z - 40) * .04) + (Math.hypot(x - DESERT[0], z) < 120 ? 1.2 * Math.max(0, Math.hypot(x - DESERT[0], z) - 30) * .04 * (1 + Math.sin(x * .09)) : 0);
};
const OLIVE = '#5f6b45';
function truck(S, x, z, ry) {
  const g = new THREE.Group(), body = new THREE.MeshStandardMaterial({ color: OLIVE, roughness: .8 }), dark = new THREE.MeshStandardMaterial({ color: '#2a2a28' });
  const add = (m, px, py, pz) => { m.position.set(px, py, pz); m.castShadow = true; g.add(m); };
  add(new THREE.Mesh(new THREE.BoxGeometry(1.6, .9, 1.5), body), 2.1, 1.05, 0); add(new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.6, 1.9), body), .7, 1.45, 0);
  add(new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.6, 2.1), new THREE.MeshStandardMaterial({ color: '#6f7650', roughness: 1 })), -1.6, 1.6, 0);   // canvas tilt
  for (const [wx, wz] of [[2.2, .95], [2.2, -.95], [-1.2, .95], [-1.2, -.95], [-2.4, .95], [-2.4, -.95]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.45, .45, .3, 14), dark); w.rotation.x = Math.PI / 2; add(w, wx, .45, wz); }
  g.position.set(x, 0, z); g.rotation.y = ry; S.scene.add(g);
}
export function crateMesh(woodM) { const c = block(.8, .5, .55, woodM, 1); c.castShadow = true; return c; }

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  daySky(S, { fog: '#cfe4f2', fogD: .004 });
  const dirt = new THREE.MeshStandardMaterial({ map: TX.tex(TX.ground({ cols: ['#6a8a3a', '#5a7a32', '#7a9a44', '#8a8a50'] }), { repeat: [60, 60] }), roughness: 1 });
  terrain(S, H, { size: 900, seg: 180, mat: dirt });
  grass(S, H, { n: 16000, area: [-40, 40, -40, 30], h: .6, mask: (x, z) => Math.hypot(x, z) > 9 });
  // desert sand over the Iran area
  const sandM = new THREE.MeshStandardMaterial({ map: TX.tex(TX.ground({ cols: ['#e2c58a', '#d6b87a', '#ecd29a', '#c8a86a'] }), { repeat: [20, 20] }), roughness: 1 });
  const sg = new THREE.PlaneGeometry(240, 240, 60, 60).rotateX(-Math.PI / 2), sp = sg.attributes.position;
  for (let i = 0; i < sp.count; i++) { const x = sp.getX(i) + DESERT[0], z = sp.getZ(i); sp.setY(i, H(x, z) + .05); }
  sg.computeVertexNormals(); const sand = new THREE.Mesh(sg, sandM); sand.position.x = DESERT[0]; sand.receiveShadow = true; S.scene.add(sand);
  const woodM = stdMat('wood', () => TX.planks({ base: '#8a6a48' }));
  // camp: tents, crates, a truck, cypresses
  const tentM = new THREE.MeshStandardMaterial({ color: '#7a7a58', roughness: 1 });
  for (const [x, z] of [[-7, -6], [-2, -8], [4, -7.5], [9, -5]]) { const t = new THREE.Mesh(new THREE.ConeGeometry(2.2, 2.4, 4), tentM); t.position.set(x, 1.2, z); t.rotation.y = Math.PI / 4; t.castShadow = true; S.scene.add(t); }
  const R = TX.rng(31);
  for (let i = 0; i < 14; i++) { const c = crateMesh(woodM); place(c, 6 + (i % 4) * .85, .25 + Math.floor(i / 8) * .5, 1 + Math.floor((i % 8) / 4) * .6, (R() - .5) * .2); S.scene.add(c); }
  truck(S, 9, -1.5, .3);
  const cyM = new THREE.MeshStandardMaterial({ color: '#2f4a2a', roughness: 1, flatShading: true });
  // Italian countryside around the camp: village, olive trees and cypresses, fields, far mountains
  const camp = (x, z) => Math.hypot(x, z) > 13 && Math.abs(x - 7.5) + Math.abs(z) > 6;
  trees(S, H, scatter(70, [-70, 70, -90, 40], (x, z) => camp(x, z) && Math.hypot(x, z) < 75, 21, [.8, 1.3]), { kind: 'round', greens: ['#6a8a3a', '#7a9a44', '#5a7a32'] });
  trees(S, H, scatter(40, [-60, 60, -80, 30], (x, z) => camp(x, z) && Math.hypot(x, z) > 16, 22, [1, 1.5]), { kind: 'cypress', greens: ['#2f5a2a', '#3a6a30'] });
  for (const [hx, hz, ry, sd] of [[-19, -15, .3, 1], [-25, -6, 1.2, 2], [21, -17, -.4, 3], [27, -9, -1.1, 4], [-11, -25, .1, 5], [12, -27, -.2, 6]])
    house(S, H, hx, hz, { w: 5 + sd % 3, d: 4.5, h: 3 + (sd % 2) * 2.4, ry, wallCol: ['#efe2c8', '#f2d6aa', '#e8c8a0', '#f4ead6'][sd % 4], roof: '#b0533a', seed: sd });
  bushes(S, H, scatter(60, [-30, 30, -30, 25], (x, z) => Math.hypot(x, z) > 10 && Math.abs(x - 7.5) + Math.abs(z) > 6, 23, [.6, 1.2]));
  rocks(S, H, scatter(30, [-30, 30, -30, 25], (x, z) => Math.hypot(x, z) > 9, 24, [.5, 1.4]));
  fields(S, H, [[-60, -50, 40, 30, .3], [50, -45, 35, 28, -.2], [-70, 10, 30, 40, .1], [65, 5, 30, 34, .4], [0, -80, 50, 26, 0]]);
  mountains(S, { r0: 220, r1: 360, n: 30, h: [50, 130], cols: ['#7a9aa8', '#6f8fa0', '#86a2ae'] });
  // Iran: sandy hills, rocks, mud-brick houses, brown mountains
  mountains(S, { cx: DESERT[0], cz: 0, r0: 110, r1: 200, n: 22, h: [30, 80], cols: ['#c8a272', '#b8925f', '#d4b080'], snow: false, seed: 8 });
  rocks(S, H, scatter(40, [DESERT[0] - 30, DESERT[0] + 30, -30, 20], (x, z) => Math.hypot(x - DESERT[0], z) > 6, 25, [.6, 2]), { col: '#b8946a' });
  for (const [hx, hz, sd] of [[DESERT[0] - 14, -12, 7], [DESERT[0] + 12, -16, 8], [DESERT[0] + 20, -6, 9]]) house(S, H, hx, hz, { w: 5, d: 4, h: 3, wallCol: '#d8b888', roof: '#a8784a', chimney: false, seed: sd });
  trees(S, H, [[DESERT[0] - 8, -10, 1.2], [DESERT[0] + 9, -11, 1], [DESERT[0] + 16, -14, 1.1]], { kind: 'poplar', greens: ['#6a8a3a'] });
  // the abbey on the mountain top
  const ab = new THREE.Group(); ab.position.set(MT[0], H(MT[0], MT[1]) - 1, MT[1]);
  const stoneM = new THREE.MeshStandardMaterial({ color: '#e8e0cc', roughness: 1 });
  const b = block(40, 10, 24, stoneM, 1); b.position.y = 5; ab.add(b); const dome = new THREE.Mesh(new THREE.SphereGeometry(5, 16, 8, 0, 6.3, 0, 1.6), stoneM); dome.position.set(0, 12, 0); ab.add(dome);
  S.scene.add(ab);
  // shellfire over the slope (visible in the battle shots)
  const fires = [[-14, -30], [8, -38], [20, -26], [-4, -55]].map(([x, z]) => smoke(S, x, H(x, z), z, { color: '#5a5450', r: 3, h: 16 }));
  // the harbour: a quay, sea and a troop ship with a "no animals" board at the gangplank
  const [px] = PORT;
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ color: '#3a7a9a', roughness: .25, metalness: .3 }));
  sea.rotation.x = -Math.PI / 2; sea.position.set(px, .3, -210); S.scene.add(sea);
  const quay = block(60, 1.2, 14, new THREE.MeshStandardMaterial({ color: '#9a9488', roughness: 1 }), 1); place(quay, px, .6, -3); S.scene.add(quay);
  const hullM = new THREE.MeshStandardMaterial({ color: '#4a5058', roughness: .7 });
  const ship = new THREE.Group(); ship.position.set(px, 0, -20);
  const hull = block(46, 7, 10, hullM, 1); hull.position.y = 2.5; ship.add(hull);
  const deck = block(30, 4, 8, new THREE.MeshStandardMaterial({ color: '#e8e4d8' }), 1); deck.position.y = 8; ship.add(deck);
  const fun = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.8, 6, 12), new THREE.MeshStandardMaterial({ color: '#2a2a2a' })); fun.position.set(4, 13, 0); ship.add(fun);
  ship.traverse(o => { if (o.isMesh) o.castShadow = true; }); S.scene.add(ship);
  const plank = block(1.6, .1, 9, woodM, 1); plank.position.set(px + 2, 2.3, -9.5); plank.rotation.x = -.3; S.scene.add(plank);
  const board = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.2), new THREE.MeshBasicMaterial({ map: TX.tex(signTex('NO ANIMALS', { sub: 'on board this ship', style: 'board' })) }));
  board.position.set(px + 4.2, 2.6, -4.2); S.scene.add(board);
  const bp = block(.12, 2, .12, woodM, 1); place(bp, px + 4.2, 1.9, -4.3); S.scene.add(bp);
  // the enlistment paper (insert shot), hidden except in its shot
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(1.0, .72), new THREE.MeshBasicMaterial({ map: TX.tex(signTex('ENLISTED', { sub: 'Private Wojtek · 22nd Coy, II Polish Corps', style: 'paper', w: 512, h: 368 })) }));
  paper.position.set(-30, 1.3, 30); S.scene.add(paper);
  // harbour town: warehouses and houses along the quay, hills behind
  for (const [hx, sd] of [[-28, 11], [-18, 12], [18, 13], [28, 14]]) house(S, H, px + hx, 8, { w: 8, d: 6, h: 5, wall: sd % 2 ? 'stone' : 'plaster', wallCol: sd % 2 ? '#b8ac98' : '#e8dcc4', roof: '#8a4a32', seed: sd });
  trees(S, H, scatter(20, [px - 40, px + 40, 14, 40], () => true, 26, [.9, 1.3]), { kind: 'round' });
  return { paper, ship, woodM };
}
