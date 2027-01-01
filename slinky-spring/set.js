// set.js — Richard James and the walking spring. OFFICE (Philadelphia, 1943): a desk, the shelf and a stair of books
// the spring walks down, a drafting board with the ship-instrument spring; HOME: Betty's kitchen table and the dictionary;
// STORE (1945): a toy counter with a demo staircase, the sales sign and a minutes dial.
import * as THREE from 'three';
import * as TX from './engine/tex.js';
import { stdMat, block } from './engine/world.js';
import { atmos, room, lamp, dust, crate } from './engine/town.js';
import { board, dial } from './engine/info.js';
import { skyEnv } from './engine/elements.js';

export const OFFICE = [0, 0], HOME = [40, 0], STORE = [80, 0];
const INK = '#1b1714', font = n => `900 ${n}px "Inter Display"`;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// a walking spring: N steel rings; walk(A, B, u) flips it end over end from step A to step B (u 0…1)
function slinky(S, N = 34) {
  const m = new THREE.MeshStandardMaterial({ color: '#d8dce2', metalness: .9, roughness: .22, envMap: skyEnv(S) });
  const geo = new THREE.TorusGeometry(.07, .006, 6, 28), G = new THREE.Group(); S.scene.add(G);
  const rings = [...Array(N)].map(() => { const r = new THREE.Mesh(geo, m); r.castShadow = true; G.add(r); return r; });
  const T = .0065;   // ring pitch when stacked
  const Z = new THREE.Vector3(0, 0, 1), up = new THREE.Vector3(0, 1, 0), tv = new THREE.Vector3();
  G.walk = (A, B, u) => {
    const h = .12 + Math.abs(B[0] - A[0]) * .35;
    rings.forEach((r, i) => {
      const f = i / (N - 1), a = clamp(u * 1.6 - (1 - f) * .6);   // the top rings leave first
      let x, y;
      if (a <= 0) { x = A[0]; y = A[1] + (N - 1 - i) * T; tv.copy(up); }
      else if (a >= 1) { x = B[0]; y = B[1] + i * T; tv.copy(up); }
      else { const e = (1 - Math.cos(Math.PI * a)) / 2; x = A[0] + (B[0] - A[0]) * e; y = A[1] + (B[1] - A[1]) * a + Math.sin(Math.PI * a) * h + (N - 1 - i) * T * (1 - a) + i * T * a;
        tv.set((B[0] - A[0]) * Math.PI / 2 * Math.sin(Math.PI * a), (B[1] - A[1]) + h * Math.PI * Math.cos(Math.PI * a), 0).normalize(); }
      r.position.set(x, y + .006, A[2]); r.quaternion.setFromUnitVectors(Z, tv);
    });
  };
  G.stack = P => G.walk(P, P, 0);
  return G;
}
// a little stair of steps; returns the top centre of each step, top first
function stair(S, x, y, z, n, mat, { w = .36, rise = .16, depth = .5 } = {}) {
  const tops = [];
  for (let i = 0; i < n; i++) { const hgt = y - i * rise; if (hgt <= .02) break; const b = block(w, hgt, depth, mat, 1); b.position.set(x + i * w, hgt / 2, z); b.castShadow = b.receiveShadow = true; S.scene.add(b); tops.push([x + i * w, hgt, z]); }
  tops.push([x + tops.length * w, 0, z]); return tops;
}
function drafting(g, W, H, p) {
  g.strokeStyle = '#2a4a8a'; g.lineWidth = 6; g.fillStyle = '#2a4a8a'; g.textAlign = 'center'; g.font = font(58); g.fillText('SHIP INSTRUMENT MOUNT', W / 2, 80);
  g.save(); g.translate(W / 2, H * .55); g.rotate(Math.sin(p * 20) * .12);
  g.beginPath(); g.moveTo(-300, 40); g.lineTo(300, 40); g.lineTo(240, 150); g.lineTo(-240, 150); g.closePath(); g.stroke();   // hull
  g.strokeRect(-80, -160, 160, 110); g.font = font(40); g.fillText('METER', 0, -95);
  for (const sx of [-1, 1]) { g.beginPath(); for (let i = 0; i <= 40; i++) { const yy = -50 + i * 2.2; g.lineTo(sx * 60 + Math.sin(i * 1.4) * 16, yy); } g.stroke(); }   // springs
  g.restore(); g.fillStyle = '#c8302a'; g.font = font(48); g.fillText('TENSION SPRINGS', W / 2, H - 60);
}
function sign(g, W, H, p) {
  const n = Math.round(p * 400);
  g.fillStyle = '#c8302a'; g.fillRect(0, 0, W, H * .3); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = font(96); g.fillText('NEW TOY!', W / 2, H * .2);
  g.fillStyle = INK; g.font = font(220); g.fillText(String(n), W / 2, H * .66); g.font = font(90); g.fillText('SOLD', W / 2, H * .88);
}

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  atmos(S, 'interior', { exp: 1.1 });
  const steel = new THREE.MeshStandardMaterial({ color: '#b8bcc0', metalness: .7, roughness: .3, envMap: skyEnv(S) });
  const [ox, oz] = OFFICE;
  room(S, { x: ox, z: oz, w: 9, d: 7, h: 3.6, paper: '#8a9a8a', paper2: '#7a8a7a', wood: '#4a3a2a', floor: '#7a5a3a', windows: 2 });
  const desk = block(2.2, .08, 1, stdMat('desk', () => TX.planks({ base: '#6a4428' })), 1); desk.position.set(ox - 1.4, .95, oz - 2.4); S.scene.add(desk);
  const dl = block(2.1, .9, .9, stdMat('desk2', () => TX.planks({ base: '#5a3a22' })), 1); dl.position.set(ox - 1.4, .45, oz - 2.4); S.scene.add(dl);
  const shelf = block(1.1, .06, .5, stdMat('shelf', () => TX.planks({ base: '#7a5232' })), 1); shelf.position.set(ox + .55, 1.24, oz - 2.4); S.scene.add(shelf);
  const sl = block(.06, 1.24, .5, shelf.material, 1); sl.position.set(ox + .05, .62, oz - 2.4); S.scene.add(sl);
  const bookM = new THREE.MeshStandardMaterial({ color: '#c0583e', roughness: .8 });
  const OSTEPS = [[ox + .9, 1.27, oz - 2.3], ...stair(S, ox + 1.3, 1.0, oz - 2.3, 7, bookM, { w: .34, rise: .2 })];
  for (let i = 0; i < 6; i++) { const b = block(.08, .26, .2, new THREE.MeshStandardMaterial({ color: ['#2a4a8a', '#8a2a2a', '#2a6a3a', '#c8a040'][i % 4] }), 1); b.position.set(ox + .2 + i * .09, 1.4, oz - 2.5); S.scene.add(b); }
  const draft = board(S, { w: 1.4, h: 1.0, px: 900, paper: '#e8eef2', draw: drafting }); draft.position.set(ox - 1.4, 2.1, oz - 3.32);
  for (let i = 0; i < 5; i++) { const c = new THREE.Mesh(new THREE.TorusGeometry(.04, .006, 6, 18), steel); c.position.set(ox - 2 + i * .12, 1.0, oz - 2.2); c.rotation.x = Math.PI / 2; S.scene.add(c); }
  lamp(S, ox - .4, 3.2, oz - 1.6, { kind: 'shade', intensity: 10, shadow: true });
  dust(S, [ox - 4, ox + 4, 0, 3, oz - 3, oz + 2], { n: 100, size: .03 });
  const s1 = slinky(S);

  const [hx, hz] = HOME;
  room(S, { x: hx, z: hz, w: 9, d: 7, h: 3.4, paper: '#e8c8a0', paper2: '#d8b890', wood: '#6a8a9a', floor: '#9a7a5a', windows: 2 });
  const tab = new THREE.Mesh(new THREE.CylinderGeometry(.8, .8, .06, 30), new THREE.MeshStandardMaterial({ color: '#c8a070', roughness: .6 })); tab.position.set(hx, .8, hz - 1.8); S.scene.add(tab);
  const tl = new THREE.Mesh(new THREE.CylinderGeometry(.08, .12, .8, 12), tab.material); tl.position.set(hx, .4, hz - 1.8); S.scene.add(tl);
  const s2 = slinky(S, 26); s2.stack([hx + .2, .84, hz - 1.6]);
  lamp(S, hx, 3, hz - 1.6, { kind: 'shade', intensity: 9, shadow: true });

  const [sx, sz] = STORE;
  room(S, { x: sx, z: sz, w: 12, d: 9, h: 4.2, paper: '#d8d0b8', paper2: '#c8c0a8', wood: '#7a3a2a', floor: '#a07a52', windows: 3 });
  const counter = block(4.4, 1.0, .9, stdMat('ctr', () => TX.planks({ base: '#6a3a22' })), 1); counter.position.set(sx, .5, sz - 2.4); S.scene.add(counter);
  const ctop = block(4.6, .06, 1.0, new THREE.MeshStandardMaterial({ color: '#2a1a10', roughness: .3 }), 1); ctop.position.set(sx, 1.03, sz - 2.4); S.scene.add(ctop);
  const glassM = new THREE.MeshStandardMaterial({ color: '#f2ece0', roughness: .8 });
  const SSTEPS = stair(S, sx - .9, 1.66, sz - 2.3, 4, glassM, { w: .3, rise: .15, depth: .4 }).slice(0, 4).map(p => [p[0], Math.max(p[1], 1.06), p[2]]);
  const s3 = slinky(S);
  for (let i = 0; i < 14; i++) { const st = slinky(S, 16); st.stack([sx + .5 + (i % 7) * .18, 1.07 + Math.floor(i / 7) * .11, sz - 2.25 - Math.floor(i / 7) * .15]); }
  const sg = board(S, { w: 1.3, h: 1.3, px: 800, paper: '#f8f2e0', glow: .2, draw: sign }); sg.position.set(sx + .8, 2.5, sz - 4.3);
  const clock = dial(S, { min: 0, max: 90, unit: 'MIN', label: 'TIME', r: .32 }); clock.position.set(sx - 1.2, 2.5, sz - 4.36);
  for (const x of [-3, 0, 3]) lamp(S, sx + x, 3.9, sz - 1.5, { kind: 'bulb', intensity: 8 });
  crate(S, sx + 4.2, 0, sz - 3, { s: .8 });
  return { s1, s2, s3, OSTEPS, SSTEPS, draft, sg, clock };
}
