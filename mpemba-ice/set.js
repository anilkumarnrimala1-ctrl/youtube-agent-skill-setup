// set.js — Magamba Secondary School, Tanganyika (now Tanzania), 1963: the school kitchen with its chest freezer, the
// steel cups of ice-cream mix and the chalkboard; and the university lab (LAB) where the professor tests hot vs cold.
import * as THREE from 'three';
import * as TX from './engine/tex.js';
import { stdMat, block } from './engine/world.js';
import { atmos, room, lamp, dust, crate } from './engine/town.js';
import { board } from './engine/info.js';
import { skyEnv } from './engine/elements.js';

export const KIT = [0, 0], LAB = [40, 0], FRZ = [1.3, 0, -2.3];
const INK = '#1b1714', F = '900 %dpx "Inter Display"'.replace('%d', '');
const font = n => `900 ${n}px "Inter Display"`;
function chalk(g, W, H, p) {
  g.fillStyle = '#f2ead8'; g.textAlign = 'center';
  if (p < .5) { g.font = font(78); g.fillText('ICE CREAM:', W / 2, H * .24); g.font = font(64); g.fillText('1. BOIL MILK + SUGAR', W / 2, H * .44); g.fillText('2. LET IT COOL', W / 2, H * .6); g.fillText('3. FREEZE', W / 2, H * .76);
    if (p > .2) { g.fillStyle = '#ffd36a'; g.font = font(70); g.save(); g.translate(W * .5, H * .92); g.rotate(-.04); g.fillText("MPEMBA'S PHYSICS?", 0, 0); g.restore(); } return; }
  g.font = font(84); g.fillText('THE', W / 2, H * .3); g.fillStyle = '#ffd36a'; g.font = font(150); g.fillText('MPEMBA', W / 2, H * .58); g.fillStyle = '#f2ead8'; g.font = font(110); g.fillText('EFFECT', W / 2, H * .84);
}
function beakers(g, W, H, p) {   // hot vs cold beaker race: ice grows from the top, the hot one wins
  g.fillStyle = INK; g.textAlign = 'center'; g.font = font(64); g.fillText('WHICH FREEZES FIRST?', W / 2, 80);
  for (const [cx, lab, col, speed] of [[W * .28, 'HOT 70°', '#e8502a', 1], [W * .72, 'COLD 35°', '#3a8ad8', .62]]) {
    const x0 = cx - 120, y0 = H * .22, bw = 240, bh = H * .58, ice = Math.min(1, p * speed * 1.05);
    g.fillStyle = 'rgba(120,180,230,.35)'; g.fillRect(x0, y0 + bh * .1, bw, bh * .9);
    g.fillStyle = '#eef6ff'; g.fillRect(x0, y0 + bh * .1, bw, bh * .9 * ice);
    g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0, y0 + bh); g.lineTo(x0 + bw, y0 + bh); g.lineTo(x0 + bw, y0); g.stroke();
    g.fillStyle = col; g.font = font(58); g.fillText(lab, cx, y0 + bh + 74);
    if (ice >= 1) { g.fillStyle = '#2a8a3a'; g.font = font(64); g.fillText('FROZEN!', cx, y0 + bh * .55); }
  }
}

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  atmos(S, 'interior', { exp: 1.25, hemi: .7 });
  const [kx, kz] = KIT;
  room(S, { x: kx, z: kz, w: 9, d: 7, h: 3.4, paper: '#d8c890', paper2: '#cbb980', wood: '#4a6a5a', floor: '#9a6a44', windows: 2 });
  // the chest freezer: white enamel box with a hinged lid and two cups inside
  const enamel = new THREE.MeshStandardMaterial({ color: '#f2f0ea', roughness: .35, envMap: skyEnv(S), envMapIntensity: .4 });
  const frz = new THREE.Group(); frz.position.set(...FRZ); S.scene.add(frz);
  const wall = (w, h, d, x, y, z) => { const b = block(w, h, d, enamel, 1); b.position.set(x, y, z); frz.add(b); };
  wall(1.6, .85, .06, 0, .425, .4); wall(1.6, .85, .06, 0, .425, -.4); wall(.06, .85, .86, -.8, .425, 0); wall(.06, .85, .86, .8, .425, 0); wall(1.6, .06, .86, 0, .05, 0);
  const inner = block(1.5, .02, .76, new THREE.MeshStandardMaterial({ color: '#cfe4ee', roughness: .6 }), 1); inner.position.set(0, .55, 0); frz.add(inner);
  const lid = new THREE.Group(); lid.position.set(0, .86, -.43); frz.add(lid);
  const lp = block(1.66, .08, .9, enamel, 1); lp.position.set(0, 0, .45); lid.add(lp);
  const handle = block(.5, .05, .05, new THREE.MeshStandardMaterial({ color: '#a8acb0', metalness: .8, roughness: .3, envMap: skyEnv(S) }), 1); handle.position.set(0, -.04, .92); lid.add(handle);
  const brand = block(.4, .1, .01, new THREE.MeshStandardMaterial({ color: '#c8302a' }), 1); brand.position.set(0, .7, .435); frz.add(brand);
  // cups in the freezer: [x, frozen?]
  const steel = new THREE.MeshStandardMaterial({ color: '#c8ccd2', metalness: .8, roughness: .25, envMap: skyEnv(S) });
  const liquid = new THREE.MeshStandardMaterial({ color: '#f4ead0', roughness: .15 }), solid = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .9, emissive: '#cfe4ff', emissiveIntensity: .25 });
  const cups = [[-.45, 0], [-.1, 0], [.35, 1]].map(([x, fz]) => { const c = new THREE.Group(); c.position.set(x, .56, 0); frz.add(c);
    c.add(new THREE.Mesh(new THREE.CylinderGeometry(.1, .08, .2, 20, 1, true), steel)); c.children[0].position.y = .1; c.children[0].material.side = THREE.DoubleSide;
    const top = new THREE.Mesh(new THREE.CylinderGeometry(.095, .095, .02, 20), fz ? solid : liquid); top.position.y = fz ? .2 : .17; c.add(top);
    if (fz) for (let i = 0; i < 7; i++) { const f = new THREE.Mesh(new THREE.OctahedronGeometry(.025), solid); f.position.set(Math.cos(i) * .06, .22, Math.sin(i * 2) * .06); c.add(f); }
    c.userData = { top, fz }; return c; });
  frz.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  // bench with the classmates' cups cooling, a stove, the chalkboard
  const bench = block(2.6, .08, .9, new THREE.MeshStandardMaterial({ color: '#8a6040', roughness: .6 }), 1); bench.position.set(kx - 1.9, .95, kz - 2.4); S.scene.add(bench);
  const legs = block(2.5, .9, .8, stdMat('kitwood', () => TX.planks({ base: '#6a4a30' })), 1); legs.position.set(kx - 1.9, .45, kz - 2.4); S.scene.add(legs);
  for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.08, .065, .17, 16), steel); c.position.set(kx - 2.9 + i * .3, 1.08, kz - 2.2); S.scene.add(c); }
  const stove = block(.9, .9, .7, new THREE.MeshStandardMaterial({ color: '#2a2a2e', roughness: .5, metalness: .3 }), 1); stove.position.set(kx + 3.2, .45, kz - 2.7); S.scene.add(stove);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(.25, .22, .3, 20), steel); pot.position.set(kx + 3.2, 1.05, kz - 2.7); S.scene.add(pot);
  const cb = board(S, { w: 1.9, h: 1.1, px: 1000, paper: '#2a3a30', glow: .2, draw: chalk }); cb.position.set(kx - 1.9, 2.25, kz - 3.32);
  lamp(S, kx, 3.1, kz - 1.4, { kind: 'shade', intensity: 10, shadow: true });
  lamp(S, kx - 2.2, 3.1, kz - 1.6, { kind: 'bulb', intensity: 6 });
  dust(S, [kx - 4, kx + 4, 0, 3.2, kz - 3, kz + 2], { n: 120, size: .03 });
  crate(S, kx + 3.6, 0, kz - 1.4, { s: .6 });

  const [lx, lz] = LAB;
  room(S, { x: lx, z: lz, w: 9, d: 7, h: 3.6, paper: '#c8d4d8', paper2: '#b8c4c8', wood: '#4a5a6a', floor: '#7a7a74', windows: 2 });
  const top2 = block(3.2, .08, 1, new THREE.MeshStandardMaterial({ color: '#e8e8e0', roughness: .5 }), 1); top2.position.set(lx, .95, lz - 2.2); S.scene.add(top2);
  const cab = block(3.2, .9, .9, new THREE.MeshStandardMaterial({ color: '#5a7a8a', roughness: .7 }), 1); cab.position.set(lx, .45, lz - 2.2); S.scene.add(cab);
  const glass = new THREE.MeshStandardMaterial({ color: '#cfe8f4', transparent: true, opacity: .45, roughness: .05 });
  for (const [x, c] of [[-.3, '#e8a88a'], [.3, '#8ac0e8']]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.11, .11, .26, 20, 1, true), glass); b.position.set(lx + x, 1.12, lz - 2.1); S.scene.add(b);
    const w = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, .18, 20), new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: .7 })); w.position.set(lx + x, 1.08, lz - 2.1); S.scene.add(w); }
  const lb = board(S, { w: 1.7, h: 1.3, px: 900, draw: beakers }); lb.position.set(lx, 2.15, lz - 3.3);
  lamp(S, lx, 3.3, lz - 1.5, { kind: 'shade', intensity: 9, shadow: true });
  const frost = cups[2].children.slice(2);
  return { frozen(on) { const c = cups[2].userData; c.top.material = on ? solid : liquid; c.top.position.y = on ? .2 : .17; frost.forEach(f => f.visible = on); },
    lid: u => { lid.rotation.x = -u * 1.75; }, cups, cb, lb };
}
