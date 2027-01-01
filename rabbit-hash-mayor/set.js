// set.js — Rabbit Hash, Kentucky: the general store with its porch (deck at y .25), the little white church, the Ohio River behind,
// a voting table with a dollar jar, and the tally board (who won each election).
import * as THREE from 'three';
import * as TX from './engine/tex.js';
import { stdMat, block } from './engine/world.js';
import { atmos, storefront } from './engine/town.js';
import { trees, bushes, mountains } from './engine/scenery.js';
import { water } from './engine/elements.js';
import { board } from './engine/info.js';

export const H = () => 0, STORE = [0, 0, -8], CHURCH = [17, 0, -9], TABLE = [-3.2, 0, -.6], BOARD = [3.6, 0, -.8];
const INK = '#1b1714', font = n => `900 ${n}px "Inter Display"`;

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  atmos(S, 'golden', { fogD: .004 });
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), stdMat('grass', () => TX.ground({}), { repeat: [80, 80] })); gr.receiveShadow = true; S.scene.add(gr);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(80, 5).rotateX(-Math.PI / 2), stdMat('road', () => TX.ground({ cols: ['#b89a70', '#a88a60', '#c8aa80', '#9a7a58'] }), { repeat: [16, 1] })); road.position.set(0, .01, 1.2); road.receiveShadow = true; S.scene.add(road);
  water(S, { z: -60, w: 400, d: 70, y: .05, col: '#3a6a7a' });
  mountains(S, { r0: 160, r1: 260, n: 22, h: [18, 34], snow: false, cols: ['#6a8a70', '#5a7a62', '#7a9a80'], arc: [Math.PI * 1.1, Math.PI * 1.9] });
  const R = TX.rng(4), tr = [];
  for (let i = 0; i < 40; i++) { const x = -60 + R() * 120, z = -16 - R() * 18; if (Math.abs(x) > 7 && Math.abs(x - 17) > 6) tr.push([x, z, 1.1 + R()]); }
  for (let i = 0; i < 16; i++) tr.push([(R() < .5 ? -1 : 1) * (12 + R() * 30), 6 + R() * 20, 1 + R()]);
  trees(S, H, tr, { kind: 'round', seed: 6 }); bushes(S, H, [[-6, -3], [6.5, -3.5], [11, -2], [-11, -4]]);

  const [sx, , sz] = STORE;
  storefront(S, H, sx, sz, { w: 9, d: 7, h: 4, front: 1.5, wall: '#8a5a3a', trim: '#efe6d2', sign: 'GENERAL STORE', signStyle: 'board' });
  // the church: white box, gable roof, steeple with a cross
  const [cx, , cz] = CHURCH, white = new THREE.MeshStandardMaterial({ color: '#f4f2ea', roughness: .9 }), roofM = new THREE.MeshStandardMaterial({ color: '#4a4a52', roughness: .8 });
  const cb = block(6, 4.2, 9, white, 1); cb.position.set(cx, 2.1, cz); S.scene.add(cb);
  const rs = new THREE.Shape([new THREE.Vector2(-3.4, 0), new THREE.Vector2(0, 2.4), new THREE.Vector2(3.4, 0)]), rg = new THREE.ExtrudeGeometry(rs, { depth: 9.4, bevelEnabled: false }); rg.translate(0, 0, -4.7);
  const rf = new THREE.Mesh(rg, roofM); rf.position.set(cx, 4.2, cz); S.scene.add(rf);
  const tw = block(1.6, 3, 1.6, white, 1); tw.position.set(cx, 5.6, cz + 3.4); S.scene.add(tw);
  const sp = new THREE.Mesh(new THREE.ConeGeometry(1.15, 3, 4), roofM); sp.rotation.y = Math.PI / 4; sp.position.set(cx, 8.6, cz + 3.4); S.scene.add(sp);
  const gold = new THREE.MeshStandardMaterial({ color: '#e8c050', metalness: .6, roughness: .3 });
  for (const [w, h] of [[.08, .8], [.45, .08]]) { const c = block(w, h, .08, gold, 1); c.position.set(cx, 10.4 + (h > .5 ? 0 : .15), cz + 3.4); S.scene.add(c); }
  const door = block(1.2, 2.2, .1, new THREE.MeshStandardMaterial({ color: '#7a3a2a' }), 1); door.position.set(cx, 1.1, cz + 4.52); S.scene.add(door);
  for (const s of [-1, 1]) { const wdw = block(.8, 1.4, .06, new THREE.MeshStandardMaterial({ color: '#5a8ab0', roughness: .2, metalness: .3 }), 1); wdw.position.set(cx + s * 3.03, 2.4, cz); wdw.rotation.y = Math.PI / 2; S.scene.add(wdw); }
  [cb, rf, tw, sp].forEach(o => { o.castShadow = o.receiveShadow = true; });

  // voting table with a glass jar of dollars
  const [tx, , tz] = TABLE, wood = stdMat('vt', () => TX.planks({ base: '#7a5232' }));
  const top = block(1.4, .06, .7, wood, 1); top.position.set(tx, .8, tz); S.scene.add(top);
  for (const [a, b] of [[-.6, -.28], [.6, -.28], [-.6, .28], [.6, .28]]) { const l = block(.06, .8, .06, wood, 1); l.position.set(tx + a, .4, tz + b); S.scene.add(l); }
  const jar = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .36, 20, 1, true), new THREE.MeshPhysicalMaterial({ color: '#dff0f4', transparent: true, opacity: .35, roughness: .05, side: THREE.DoubleSide })); jar.position.set(tx + .2, 1.01, tz); S.scene.add(jar);
  const cash = new THREE.Mesh(new THREE.CylinderGeometry(.15, .15, .01, 20), new THREE.MeshStandardMaterial({ color: '#6a9a5a', roughness: .8 })); cash.position.set(tx + .2, .84, tz); S.scene.add(cash);
  const tag = board(S, { w: .9, h: .4, px: 600, paper: '#f6ecd2', draw: (g, W, Hh) => { g.fillStyle = INK; g.textAlign = 'center'; g.font = font(110); g.fillText('$1 = 1 VOTE', W / 2, Hh * .7); } });
  tag.position.set(tx - .25, 1.06, tz + .36); tag.rotation.x = -.35; tag.scale.setScalar(.6); tag.set(1);

  // tally board on a post: each election, who won
  const [bx, , bz] = BOARD, post = block(.12, 1.3, .12, wood, 1); post.position.set(bx, .65, bz - .05); S.scene.add(post);
  const ROWS = [['1998', 'GOOFY'], ['', 'JUNIOR'], ['2008', 'LUCY LOU'], ['2016', 'BRYNNETH'], ['2020', 'WILBUR']];
  const tb = board(S, { w: 1.5, h: 1.15, px: 900, paper: '#2a3a2e', glow: .25, draw: (g, W, Hh, p) => {
    g.fillStyle = '#f2ead0'; g.textAlign = 'center'; g.font = font(64); g.fillText('MAYOR OF RABBIT HASH', W / 2, 90);
    const n = Math.round(p * ROWS.length); g.textAlign = 'left';
    ROWS.slice(0, n).forEach(([y, nm], i) => { g.font = font(54); g.fillStyle = '#f2ead0'; g.fillText(y, 70, 190 + i * 100); g.fillText(nm, 260, 190 + i * 100); g.fillStyle = '#ffd84a'; g.fillText('DOG', W - 300, 190 + i * 100); }); } });
  tb.position.set(bx, 1.75, bz); tb.set(0);
  return { tally: p => tb.set(p) };
}
