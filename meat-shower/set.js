// set.js — the Kentucky meat shower, Bath County, 3 March 1876. The Crouch farm at the origin (house, fence, soap kettle on a fire),
// falling meat (rain(t, on)) and meat on the ground (landed(on)); a lab at LAB; drawVulture for the flock.
import * as THREE from 'three';
import * as TX from './engine/tex.js';
import { stdMat, block, campfire } from './engine/world.js';
import { mountains, trees, house, fields, scatter, bushes } from './engine/scenery.js';
import { atmos, room, lamp, dust } from './engine/town.js';
import { INK } from './engine/stick.js';

export const H = () => 0, LAB = [90, 0];

// cartoon turkey vulture on a 512×512 canvas: black wings out (flap 0…1), bald red head, pale beak; p.sick: mouth open, green drops
export function drawVulture(g, p) {
  g.clearRect(0, 0, 512, 512); g.save(); g.translate(256, 300); g.scale(p.flip ? -1 : 1, 1); g.lineJoin = g.lineCap = 'round';
  const fl = p.flap ?? 0, up = (fl - .5) * 120;
  g.strokeStyle = INK; g.lineWidth = 7;
  for (const s of [-1, 1]) { g.fillStyle = '#2a2624'; g.beginPath(); g.moveTo(s * 20, -10); g.quadraticCurveTo(s * 120, -40 - up, s * 230, -20 - up * 1.4); g.lineTo(s * 220, 0 - up * 1.2); g.lineTo(s * 200, 10 - up); g.lineTo(s * 185, 20 - up * .9); g.quadraticCurveTo(s * 110, 30 - up * .5, s * 20, 30); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = '#8a8480'; g.lineWidth = 4; for (const k of [130, 170]) { g.beginPath(); g.moveTo(s * k, 5 - up * (k / 200)); g.lineTo(s * (k + 20), 22 - up * (k / 200)); g.stroke(); } g.strokeStyle = INK; g.lineWidth = 7; }
  g.fillStyle = '#2a2624'; g.beginPath(); g.ellipse(0, 10, 50, 36, 0, 0, 7); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(-26, 34); g.lineTo(0, 80); g.lineTo(26, 34); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#d84a3a'; g.beginPath(); g.arc(0, -44, 30, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(-9, -50, 9, 0, 7); g.arc(11, -50, 9, 0, 7); g.fill(); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.arc(-8, -48, 4, 0, 7); g.arc(12, -48, 4, 0, 7); g.fill();
  g.fillStyle = '#f2e6c4'; g.beginPath(); g.moveTo(-8, -32); g.lineTo(8, -32); g.lineTo(0, -10); g.closePath(); g.fill(); g.stroke();
  if (p.sick) { g.fillStyle = '#9aaa4a'; for (const [x, y, r] of [[0, 0, 12], [-6, 26, 10], [5, 50, 9], [-3, 74, 8]]) { g.beginPath(); g.arc(x, y + 4, r, 0, 7); g.fill(); g.stroke(); } }
  g.restore();
}

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  atmos(S, 'noon', { fog: '#d8e4ea', fogD: .004 });
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(600, 600).rotateX(-Math.PI / 2), stdMat('grass', () => TX.ground({}), { repeat: [100, 100] }));
  gr.receiveShadow = true; S.scene.add(gr);
  mountains(S, { r0: 200, r1: 320, n: 30, h: [20, 50], snow: false, cols: ['#5a8a6a', '#6a9a70', '#4a7a5a'] });
  fields(S, H, [[-40, -40, 30, 20], [40, -40, 30, 20], [-45, 35, 26, 22]], {});
  house(S, H, -5, -9, { w: 8, d: 6, h: 3.6, wall: 'planks', wallCol: '#d8ccb0', roof: '#6a4a3a', seed: 2 });
  house(S, H, 10, -14, { w: 7, d: 7, h: 4.6, wall: 'planks', wallCol: '#8a3a2a', roof: '#4a4038', chimney: false, seed: 3 });
  trees(S, H, [[-14, -4, 1.6], [16, -4, 1.4], [-18, 10, 1.4], [20, 9, 1.6], [2, -24, 1.8], [-9, -20, 1.4]], { kind: 'round', seed: 3 });
  const wood = stdMat('fence', () => TX.planks({ base: '#8a6a48' }));
  for (let x = -14; x <= 14; x += 2.2) { const p = block(.14, 1.1, .14, wood, 1); p.position.set(x, .55, 7); S.scene.add(p); if (x < 14) for (const y of [.4, .85]) { const r = block(2.2, .1, .06, wood, 1); r.position.set(x + 1.1, y, 7); S.scene.add(r); } }
  // the soap kettle: black cauldron on a fire
  campfire(S, 2, 0, 0, { intensity: 6 });
  const pot = new THREE.Mesh(new THREE.SphereGeometry(.55, 18, 12, 0, Math.PI * 2, Math.PI * .3, Math.PI * .7), new THREE.MeshStandardMaterial({ color: '#1e1e1e', metalness: .5, roughness: .5, side: THREE.DoubleSide }));
  pot.position.set(2, .75, 0); pot.castShadow = true; S.scene.add(pot);
  const soap = new THREE.Mesh(new THREE.CircleGeometry(.47, 18).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#e8dcb0' })); soap.position.set(2, .9, 0); S.scene.add(soap);
  for (const s of [-1, 1]) { const st = block(.08, 1.6, .08, wood, 1); st.position.set(2 + s * .8, .8, 0); S.scene.add(st); } const bar = block(1.8, .07, .07, wood, 1); bar.position.set(2, 1.6, 0); S.scene.add(bar);

  // meat: raw pink flakes, irregular. Ground scatter over ~100 yards; and a falling batch that cycles
  const meatM = new THREE.MeshStandardMaterial({ color: '#c8505a', roughness: .6 }), fatM = new THREE.MeshStandardMaterial({ color: '#e89a9a', roughness: .6 });
  const geo = [new THREE.DodecahedronGeometry(.09, 0), new THREE.TetrahedronGeometry(.11, 0), new THREE.IcosahedronGeometry(.08, 0)];
  const R = TX.rng(13), mk = () => { const m = new THREE.Mesh(geo[Math.floor(R() * 3)], R() < .3 ? fatM : meatM); m.scale.set(1 + R(), .5 + R() * .4, 1 + R()); m.castShadow = true; S.scene.add(m); return m; };
  const ground = [...Array(260)].map(() => { const m = mk(); const a = R() * 6.3, r = Math.sqrt(R()) * 30; m.position.set(Math.cos(a) * r * 1.6, .04, Math.sin(a) * r * .7 + 4); m.rotation.set(R() * 3, R() * 3, 0); m.visible = false; return m; });
  const falling = [...Array(320)].map(() => { const m = mk(); m.scale.multiplyScalar(1.8); return { m, x: (R() - .5) * 16, z: (R() - .5) * 10 + 2, ph: R(), sp: .35 + R() * .2, spin: R() * 4 }; });
  return {
    landed: on => ground.forEach(m => m.visible = on),
    rain(t, on, [cx, cz] = [0, 0]) { for (const f of falling) { f.m.visible = on; if (!on) continue; const u = (t * f.sp + f.ph) % 1; f.m.position.set(cx + f.x, 22 * (1 - u) + .05, cz + f.z); f.m.rotation.set(t * f.spin, t * f.spin * .7, 0); } },
  };
}

// the lab (samples under a microscope) — built separately so its lamp doesn't light the farm
export function buildLab(S) {
  const [lx, lz] = LAB;
  room(S, { x: lx, z: lz, w: 9, d: 7, h: 3.6, paper: '#c8d0c0', paper2: '#b8c0b0', wood: '#4a3a2a', floor: '#7a5a3a', windows: 2 });
  const table = block(3.2, .08, 1.2, stdMat('lab', () => TX.planks({ base: '#6a4a30' })), 1); table.position.set(lx, .95, lz - 1.5); S.scene.add(table);
  for (const [dx, dz] of [[-1.5, -.5], [1.5, -.5], [-1.5, .5], [1.5, .5]]) { const l = block(.08, .95, .08, table.material, 1); l.position.set(lx + dx, .47, lz - 1.5 + dz); S.scene.add(l); }
  const brass = new THREE.MeshStandardMaterial({ color: '#c8a040', metalness: .8, roughness: .3 });
  const scope = new THREE.Group(); const base = block(.4, .06, .3, brass, 1); scope.add(base); const arm = block(.08, .55, .08, brass, 1); arm.position.set(-.1, .3, 0); scope.add(arm);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(.05, .06, .45, 12), brass); tube.position.set(.02, .45, 0); tube.rotation.z = -.35; scope.add(tube); scope.position.set(lx + .4, 1.0, lz - 1.5); S.scene.add(scope);
  const glass = new THREE.MeshStandardMaterial({ color: '#cfe8f0', transparent: true, opacity: .5, roughness: .1 });
  for (let i = 0; i < 5; i++) { const j = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .3, 12), glass); j.position.set(lx - 1.2 + i * .22, 1.14, lz - 1.6); S.scene.add(j);
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(.05, 0), new THREE.MeshStandardMaterial({ color: '#c8505a' })); m.position.set(lx - 1.2 + i * .22, 1.06, lz - 1.6); S.scene.add(m); }
  lamp(S, lx - .5, 3, lz - 1, { kind: 'shade', intensity: 9, shadow: true });
  dust(S, [lx - 4, lx + 4, 0, 3.4, lz - 3, lz + 2], { n: 180, size: .03 });
}
