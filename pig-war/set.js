// set.js — San Juan Island, 1859, a bright summer day. Units: metres. The farm sits on a grassy rise (y ≈ 2); the potato patch
// is around the origin, Cutlar's cabin behind it at (−9, 4); the slope runs down north to a beach at z ≈ −26 and the bay where
// the British warships anchor (z ≈ −70). The American camp is up the slope at (−18, 14).
import * as THREE from 'three';
import * as TX from './engine/tex.js';
import { daySky, terrain, grass, block, place, stdMat } from './engine/world.js';

const nz = (x, z) => Math.sin(x * .06 + 1.7) * Math.cos(z * .05) + .5 * Math.sin(x * .15 + z * .12);
const sm = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
export const H = (x, z) => 2.2 * sm(-30, -10, z) - .6 + .25 * nz(x, z) * sm(-26, -14, z) + Math.max(0, z - 30) * .08;
export const PATCH = [0, -1];
export const SHIPS = [[-34, -72, 1], [0, -80, 1.15], [34, -70, 1]];
export const CAMP = [-16, 12];

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  daySky(S, { fogD: .0035 });
  const grassM = new THREE.MeshStandardMaterial({ map: TX.tex(TX.ground({ blades: true }), { repeat: [1, 1] }), roughness: 1 });
  terrain(S, H, { size: 600, seg: 200, mat: grassM });
  const sand = new THREE.Mesh(new THREE.PlaneGeometry(400, 14).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#d8c79a', roughness: 1 }));
  sand.position.set(0, -.45, -27); sand.receiveShadow = true; S.scene.add(sand);
  // the sea: a big plane with a scrolling ripple texture
  const wt = TX.tex(TX.canvas(256, 256, (g, w, h) => { g.fillStyle = '#2d6f93'; g.fillRect(0, 0, w, h); const R = TX.rng(4);
    for (let i = 0; i < 140; i++) { g.strokeStyle = `rgba(255,255,255,${.08 + R() * .18})`; g.lineWidth = 2; const x = R() * w, y = R() * h; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 10, y - 4, x + 22, y); g.stroke(); } }), { repeat: [60, 30] });
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(1200, 600).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: wt, roughness: .25, metalness: .1 }));
  sea.position.set(0, -.3, -330); S.scene.add(sea); S.ticks.push(t => { wt.offset.set(t * .01, t * .02); });
  grass(S, H, { n: 14000, area: [-50, 50, -20, 40], h: .4, mask: (x, z) => !(Math.abs(x - PATCH[0]) < 5 && Math.abs(z - PATCH[1]) < 3.2) });

  // potato patch: dark soil with rows of green leafy tufts
  const soil = new THREE.Mesh(new THREE.PlaneGeometry(9, 5.6, 18, 12).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: TX.tex(TX.ground({ cols: ['#4a3626', '#5a4230', '#3a2a1c', '#6a4e36'], spk: ['#2a1e12', '#8a6a4a'] }), { repeat: [3, 2] }), roughness: 1 }));
  { const p = soil.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + PATCH[0], z = p.getZ(i) + PATCH[1]; p.setY(i, H(x, z) + .04 + .06 * Math.max(0, Math.cos(z * 3.4))); } soil.geometry.computeVertexNormals(); }
  soil.position.set(PATCH[0], 0, PATCH[1]); soil.receiveShadow = true; S.scene.add(soil);
  const leaf = new THREE.MeshStandardMaterial({ color: '#4f8a34', roughness: 1, flatShading: true });
  const R = TX.rng(9);
  for (let r = 0; r < 6; r++) for (let i = 0; i < 12; i++) { const x = PATCH[0] - 4 + i * .72 + R() * .1, z = PATCH[1] - 2.3 + r * .92;
    const t = new THREE.Mesh(new THREE.IcosahedronGeometry(.22 + R() * .08, 0), leaf); t.position.set(x, H(x, z) + .2, z); t.scale.y = .7; t.castShadow = true; S.scene.add(t); }
  const woodM = stdMat('wood', () => TX.planks({ base: '#8a6a48' }));
  // split-rail fence around the patch (open on the cabin side)
  const rail = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(z1 - z0, x1 - x0);
    for (const y of [.5, .9]) { const b = block(L, .09, .09, woodM, 2); b.position.set((x0 + x1) / 2, H((x0 + x1) / 2, (z0 + z1) / 2) + y, (z0 + z1) / 2); b.rotation.y = -a; S.scene.add(b); }
    for (let k = 0; k <= Math.round(L / 2.2); k++) { const u = k / Math.round(L / 2.2), x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u; const p = block(.12, 1.1, .12, woodM, 2); p.position.set(x, H(x, z) + .5, z); S.scene.add(p); } };
  rail(-5, -4.2, 5, -4.2); rail(5, -4.2, 5, 2.2); rail(-5, -4.2, -5, -.5);
  // Cutlar's log cabin
  const logM = stdMat('logs', () => TX.planks({ base: '#7a5634', n: 10 }), { repeat: [1, 1] });
  const cab = new THREE.Group(); cab.position.set(-9, H(-9, 4), 4); cab.rotation.y = .3;
  const walls = block(5, 2.6, 4, logM, 2); walls.position.y = 1.3; cab.add(walls);
  for (const s of [-1, 1]) { const r = block(5.6, .12, 2.8, woodM, 2); r.position.set(0, 3.2, s * 1.05); r.rotation.x = s * .62; cab.add(r); }
  const door = block(.9, 1.8, .06, new THREE.MeshStandardMaterial({ color: '#3a2618' }), 1); door.position.set(.8, .9, 2.03); cab.add(door);
  const chim = block(.6, 2, .6, stdMat('stone', () => TX.stone({ base: '#8a8478', rows: 6, cols: 3 })), 1); chim.position.set(-2, 3.3, 0); cab.add(chim);
  S.scene.add(cab);
  // the American camp: canvas tents and the stars and stripes
  const tentM = new THREE.MeshStandardMaterial({ color: '#e8e2d0', roughness: 1 });
  for (const [dx, dz] of [[0, 0], [4, 1], [-4, 1.5], [2, 5], [-3, 5.5]]) { const t = new THREE.Mesh(new THREE.ConeGeometry(1.7, 2.2, 4), tentM); t.position.set(CAMP[0] + dx, H(CAMP[0] + dx, CAMP[1] + dz) + 1.1, CAMP[1] + dz); t.rotation.y = Math.PI / 4; t.castShadow = true; S.scene.add(t); }
  const usFlag = TX.canvas(190, 100, (g, w, h) => { for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? '#f2f2f2' : '#b8302a'; g.fillRect(0, i * h / 13, w, h / 13 + 1); } g.fillStyle = '#2a3a7a'; g.fillRect(0, 0, 80, 54);
    g.fillStyle = '#fff'; for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { g.beginPath(); g.arc(8 + c * 13, 8 + r * 13, 2.5, 0, 7); g.fill(); } });
  const ukFlag = TX.canvas(190, 100, (g, w, h) => { g.fillStyle = '#2a3a7a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 18; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, h); g.moveTo(w, 0); g.lineTo(0, h); g.stroke();
    g.strokeStyle = '#c8302a'; g.lineWidth = 6; g.stroke(); g.fillStyle = '#fff'; g.fillRect(0, h / 2 - 16, w, 32); g.fillRect(w / 2 - 16, 0, 32, h); g.fillStyle = '#c8302a'; g.fillRect(0, h / 2 - 9, w, 18); g.fillRect(w / 2 - 9, 0, 18, h); });
  const flag = (cv, x, y, z, s = 1) => { const p = block(.08, 7 * s, .08, woodM, 1); p.position.set(x, y + 3.5 * s, z); S.scene.add(p);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(1.9 * s, 1 * s, 8, 1), new THREE.MeshStandardMaterial({ map: TX.tex(cv), side: THREE.DoubleSide, roughness: .9 }));
    f.position.set(x + .95 * s, y + 6.4 * s, z); S.scene.add(f); const pos = f.geometry.attributes.position, x0 = pos.array.slice();
    S.ticks.push(t => { for (let i = 0; i < pos.count; i++) { const u = (x0[i * 3] / (1.9 * s)) + .5; pos.setZ(i, Math.sin(t * 6 - u * 5) * .12 * u * s); } pos.needsUpdate = true; }); };
  flag(usFlag, CAMP[0] + 1, H(CAMP[0] + 1, CAMP[1] - 2), CAMP[1] - 2);
  // the British warships: broadside to the shore, gun ports, three masts with furled-and-set sails
  const hullM = new THREE.MeshStandardMaterial({ color: '#2a2622', roughness: .7 }), band = new THREE.MeshStandardMaterial({ color: '#e8dcae', roughness: .7 }), sailM = new THREE.MeshStandardMaterial({ color: '#f2ecdc', roughness: 1, side: THREE.DoubleSide });
  const ships = [];
  for (const [x, z, s] of SHIPS) { const g = new THREE.Group(); g.position.set(x, -.3, z); g.scale.setScalar(s);
    const hull = new THREE.Mesh(new THREE.BoxGeometry(28, 4.4, 7), hullM); hull.position.y = 1.4; g.add(hull);
    const bow = new THREE.Mesh(new THREE.ConeGeometry(3.5, 6, 4, 1), hullM); bow.rotation.set(0, Math.PI / 4, -Math.PI / 2); bow.scale.set(1, 1, .7); bow.position.set(17, 1.6, 0); g.add(bow);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(28.1, .8, 7.1), band); stripe.position.y = 2.2; g.add(stripe);
    for (let k = 0; k < 11; k++) { const port = new THREE.Mesh(new THREE.BoxGeometry(.7, .55, .1), new THREE.MeshStandardMaterial({ color: '#111' })); port.position.set(-12 + k * 2.4, 2.2, 3.58); g.add(port);
      const gun = new THREE.Mesh(new THREE.CylinderGeometry(.14, .16, 1, 8), new THREE.MeshStandardMaterial({ color: '#1a1a1a', metalness: .5 })); gun.rotation.x = Math.PI / 2; gun.position.set(-12 + k * 2.4, 2.2, 3.9); g.add(gun); }
    const deck = new THREE.Mesh(new THREE.BoxGeometry(28, .2, 6.6), woodM); deck.position.y = 3.6; g.add(deck);
    for (const [mx, mh] of [[-9, 20], [0, 24], [9, 19]]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.22, .3, mh, 8), woodM); m.position.set(mx, 3.6 + mh / 2, 0); g.add(m);
      for (let k = 0; k < 3; k++) { const w = 9 - k * 2, sail = new THREE.Mesh(new THREE.PlaneGeometry(w, 4.2), sailM); sail.position.set(mx, 7 + k * 5, .3); sail.rotation.y = .12; g.add(sail); } }
    const ens = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.8), new THREE.MeshStandardMaterial({ map: TX.tex(ukFlag), side: THREE.DoubleSide })); ens.position.set(-15, 7, 0); g.add(ens);
    g.traverse(o => { if (o.isMesh) o.castShadow = true; }); S.scene.add(g); ships.push(g); }
  S.ticks.push(t => ships.forEach((g, i) => { g.rotation.z = Math.sin(t * .8 + i) * .02; g.position.y = -.3 + Math.sin(t * .9 + i * 2) * .12; }));
  // the pig's grave (for the ending): a small wooden cross on a mound by the patch
  const grave = new THREE.Group(); grave.position.set(6.6, H(6.6, -1), -1);
  const mound = new THREE.Mesh(new THREE.SphereGeometry(.7, 12, 8, 0, 6.3, 0, 1.4), new THREE.MeshStandardMaterial({ color: '#5a4230', roughness: 1 })); mound.scale.set(1.2, .3, .7); grave.add(mound);
  const c1 = block(.1, 1, .1, woodM, 1); c1.position.y = .5; const c2 = block(.6, .1, .1, woodM, 1); c2.position.y = .75; grave.add(c1, c2);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(.7, .3), new THREE.MeshStandardMaterial({ map: TX.tex(TX.canvas(140, 60, (g, w, h) => { g.fillStyle = '#c8a878'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a1a0a'; g.font = '900 26px serif'; g.textAlign = 'center'; g.fillText('PIG', w / 2, 26); g.font = '700 18px serif'; g.fillText('1859', w / 2, 50); })) }));
  sign.position.set(0, .45, .08); grave.add(sign);
  grave.visible = false; grave.traverse(o => { if (o.isMesh) o.castShadow = true; }); S.scene.add(grave);
  // pine trees
  const pine = new THREE.MeshStandardMaterial({ color: '#2f5a32', roughness: 1, flatShading: true }), bark = new THREE.MeshStandardMaterial({ color: '#5a3a22' });
  const Q = TX.rng(41);
  for (let i = 0; i < 60; i++) { const x = (Q() - .5) * 160, z = -14 + Q() * 90; if (Math.abs(x) < 14 && z < 22) continue; if (Math.hypot(x - CAMP[0], z - CAMP[1]) < 9) continue;
    const t = new THREE.Group(); t.position.set(x, H(x, z), z); t.scale.setScalar(.9 + Q() * .8);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(.2, .3, 2.4, 6), bark); tr.position.y = 1.2; t.add(tr);
    for (let k = 0; k < 4; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry(2.2 - k * .45, 2.8, 7), pine); c.position.y = 2.8 + k * 1.5; t.add(c); }
    t.traverse(o => { if (o.isMesh) o.castShadow = true; }); S.scene.add(t); }
  return { grave, ships };
}
