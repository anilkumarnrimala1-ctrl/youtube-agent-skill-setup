// set.js — the Great Diamond Hoax, 1872. A western street at the origin (bank facade), the bank interior at BANK,
// the "diamond field" (desert mesa country) at FIELD. Gems: twinkling stones on the counter and in the dirt.
import * as THREE from 'three';
import * as TX from './engine/tex.js';
import { stdMat, block } from './engine/world.js';
import { mountains, rocks, bushes, scatter } from './engine/scenery.js';
import { atmos, storefront, room, lamp, dust, barrel, crate, glow } from './engine/town.js';

export const H = () => 0, BANK = [90, 0], FIELD = [-90, 0];
const GEM = ['#bfefff', '#ffffff', '#ff4a6a', '#6ad0ff', '#9aff9a'];

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  atmos(S, 'golden');
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(600, 600).rotateX(-Math.PI / 2), stdMat('dirt', () => TX.ground({ cols: ['#c09060', '#b08050', '#d0a070', '#a87848'], spk: ['#8a6038', '#e0c090', '#7a5030'] }), { repeat: [120, 120] }));
  gr.receiveShadow = true; S.scene.add(gr);
  mountains(S, { r0: 230, r1: 330, n: 30, h: [14, 40], snow: false, cols: ['#b0644a', '#c07a56', '#9a5a4a'] });
  // the street
  storefront(S, H, 0, -9, { sign: 'BANK OF CALIFORNIA', signStyle: 'board', wall: '#8a9aa0', trim: '#ece6d6', w: 9, seed: 2 });
  storefront(S, H, -10.5, -7, { sign: 'SALOON', ry: .35, seed: 1 });
  storefront(S, H, 10.5, -7, { sign: 'ASSAY OFFICE', wall: '#c09050', ry: -.35, seed: 3 });
  storefront(S, H, -17, 2, { sign: 'HOTEL', wall: '#a06a4a', w: 7, ry: 1.1, seed: 4 });
  storefront(S, H, 17, 2, { sign: 'GENERAL STORE', wall: '#b88a5a', w: 8, ry: -1.1, seed: 5 });
  barrel(S, -3, 0, 3); crate(S, 3.5, 0, 2.5, { ry: .5 }); crate(S, 4.2, 0, 3.1, { ry: .1, s: .6 });
  dust(S, [-10, 10, 0, 5, -6, 8], { n: 250, col: '#fff0d0', size: .05, op: .45 });

  // bank interior: green wallpaper, teller counter with brass grille, lamps
  const [bx, bz] = BANK;
  room(S, { x: bx, z: bz, w: 12, d: 9, h: 4.4, paper: '#3a5a44', paper2: '#2f4a38', windows: 2 });
  const counter = block(8, 1.15, .9, stdMat('ctr', () => TX.planks({ base: '#5a3420', n: 5 })), 1.2); counter.position.set(bx, .58, bz - 1.2); S.scene.add(counter);
  const top = block(8.2, .1, 1.1, new THREE.MeshStandardMaterial({ color: '#3a2010', roughness: .3 }), 1); top.position.set(bx, 1.2, bz - 1.2); S.scene.add(top);
  const brass = new THREE.MeshStandardMaterial({ color: '#d8b050', metalness: .8, roughness: .3 });
  for (let x = -3.9; x <= 3.9; x += .26) if (Math.abs(x) > .9) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, 1.1), brass); b.position.set(bx + x, 1.8, bz - 1.5); S.scene.add(b); }
  const rail = block(8, .08, .08, brass, 1); rail.position.set(bx, 2.36, bz - 1.5); S.scene.add(rail);
  const safe = block(1.6, 2, 1.2, new THREE.MeshStandardMaterial({ color: '#2a3a34', metalness: .5, roughness: .4 }), 1); safe.position.set(bx + 4.5, 1, bz - 3.6); S.scene.add(safe);
  lamp(S, bx - 2.2, 3.4, bz - .5, { kind: 'shade', intensity: 16, shadow: true }); lamp(S, bx + 2.4, 3.4, bz - .5, { kind: 'shade', intensity: 14 });
  dust(S, [bx - 5, bx + 5, 0, 4, bz - 4, bz + 3], { n: 300, size: .035 });

  // gems: one pile on the counter, a scatter in the field (+ the "fresh dirt" patches they sit in)
  const gemG = new THREE.OctahedronGeometry(.07, 0), gems = [];
  const gem = (x, y, z, s = 1, i = 0) => { const c = GEM[i % GEM.length], m = new THREE.Mesh(gemG, new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .6, roughness: .1, metalness: .3 }));
    m.position.set(x, y, z); m.scale.setScalar(s); m.rotation.set(i, i * 2, 0); S.scene.add(m); const g = glow(S, x, y + .02, z, .35 * s, c, 0); gems.push([m, g, i]); return m; };
  const R = TX.rng(8);
  for (let i = 0; i < 26; i++) gem(bx - .3 + (R() - .5) * .9, 1.29, bz - 1.05 + (R() - .5) * .4, 1, i);
  const [fx, fz] = FIELD, fresh = new THREE.MeshStandardMaterial({ color: '#6a4426', roughness: 1 });
  for (const [x, z, r] of [[0, 0, 1.3], [2.4, -1.5, .9], [-2, -2.2, 1.1], [1, 2.2, .8], [-3, 1, .7], [3.6, 1, .6]]) { const p = new THREE.Mesh(new THREE.CircleGeometry(r, 18), fresh); p.rotation.x = -Math.PI / 2; p.position.set(fx + x, .015, fz + z); S.scene.add(p);
    for (let k = 0; k < 7; k++) { const a = R() * 6.3, rr = R() * r * .8; gem(fx + x + Math.cos(a) * rr, .05, fz + z + Math.sin(a) * rr, 1.2, k + Math.round(x * 3)); } }
  bushes(S, H, scatter(40, [fx - 25, fx + 25, fz - 25, fz + 12], (x, z) => Math.hypot(x - fx, z - fz) > 6, 3).map(([x, z]) => [x, z, .8]), { greens: ['#8a9a5a', '#9aa86a', '#7a8a4a'], flowers: false });
  rocks(S, H, scatter(18, [fx - 25, fx + 25, fz - 25, fz + 10], (x, z) => Math.hypot(x - fx, z - fz) > 5, 4).map(([x, z, s]) => [x, z, s]), { col: '#a8744e' });
  S.ticks.push(t => gems.forEach(([m, g, i]) => { m.rotation.y = t * 1.5 + i; const tw = Math.max(0, Math.sin(t * 3 + i * 1.7)); g.material.opacity = tw ** 6 * .9; }));

  // money sacks (on the counter during the payout)
  const sackM = new THREE.MeshStandardMaterial({ color: '#8a6a40', roughness: 1 }), sacks = [];
  for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.24, 12, 10), sackM); s.scale.set(1, 1.15, 1); s.position.set(bx + .8 + i * .45, 1.48, bz - 1.1 + (i % 2) * .15); s.castShadow = true; s.visible = false; S.scene.add(s); sacks.push(s); }
  return { gems, sacks };
}
