// set.js — Argonne Forest, October 1918: a ravine clearing with foxholes at the origin, dense woods around; the pigeon loft at HQ (LOFT).
// blast(i, [x,z], u): shell burst i at a spot, u seconds since impact.
import * as THREE from 'three';
import * as TX from './engine/tex.js';
import { daySky, terrain, block, place } from './engine/world.js';
import { house, trees, scatter } from './engine/scenery.js';
import { signTex } from './engine/fx.js';

export const H = (x, z) => .6 * Math.sin(x * .08) * Math.cos(z * .07) + Math.max(0, -z - 12) * .25, LOFT = [260, 0];

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  daySky(S, { fog: '#c8ccc0', fogD: .012, keyCol: '#f2e6d0', key: 2.4, top: '#7a8aa0', horizon: '#d8d8cc' });
  const mud = new THREE.MeshStandardMaterial({ map: TX.tex(TX.ground({ cols: ['#5a5a3a', '#6a5a3a', '#4a4a30', '#7a6a48'] }), { repeat: [60, 60] }), roughness: 1 });
  terrain(S, H, { size: 800, seg: 120, mat: mud });
  // autumn woods all around the clearing, thick behind it
  const pts = scatter(260, [-70, 70, -70, 50], (x, z) => Math.hypot(x, z * 1.3) > 14, 12, [.9, 1.6]).map(([x, z, s]) => [x, z, s]);
  trees(S, H, pts.filter((_, i) => i % 2), { kind: 'round', greens: ['#8a7a2a', '#a8742a', '#6a6a2a', '#8a5a24', '#5a6a30'], seed: 3 });
  trees(S, H, pts.filter((_, i) => !(i % 2)), { kind: 'pine', greens: ['#3a4a2a', '#4a5a30'], seed: 4 });
  // broken stumps, logs, foxholes, barbed wire
  const bark = new THREE.MeshStandardMaterial({ color: '#4a3a2a', roughness: 1 });
  for (const [x, z, h] of [[-6, -4, 3], [7, -5, 2], [-9, 3, 1.6], [10, 0, 3.4]]) { const s = new THREE.Mesh(new THREE.CylinderGeometry(.25, .35, h, 7), bark); s.position.set(x, H(x, z) + h / 2, z); s.rotation.z = (x % 3) * .08; s.castShadow = true; S.scene.add(s); }
  for (const [x, z, r] of [[-3, -1, .4], [2, -2, -.3], [-1, 3.5, .1]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, 4, 8), bark); l.rotation.z = Math.PI / 2; l.rotation.y = r; l.position.set(x, H(x, z) + .3, z); l.castShadow = true; S.scene.add(l); }
  const holeM = new THREE.MeshStandardMaterial({ color: '#2a2418', roughness: 1 });
  for (const [x, z] of [[-4, 1], [0, -.5], [3.5, 1.5], [-1.5, -3.5], [5, -2]]) { const h = new THREE.Mesh(new THREE.CircleGeometry(1.2, 16), holeM); h.rotation.x = -Math.PI / 2; h.position.set(x, H(x, z) + .03, z); S.scene.add(h); }
  const wireM = new THREE.MeshStandardMaterial({ color: '#3a3a3a' });
  for (let k = 0; k < 8; k++) { const x = -14 + k * 4, z = -9 + Math.sin(k) * 1.2; const p = block(.12, 1.3, .12, bark, 1); place(p, x, H(x, z) + .65, z); S.scene.add(p);
    if (k) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, 4.2, 4), wireM); w.rotation.z = Math.PI / 2; w.position.set(x - 2, H(x, z) + 1, z); S.scene.add(w); } }
  // drifting battle smoke
  const smokeT = TX.tex(TX.blob({}));
  const haze = [...Array(16)].map((_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeT, color: '#b8b4a8', transparent: true, opacity: .35, depthWrite: false })); const a = i * 2.4; s.position.set(Math.cos(a) * (14 + i), 3 + (i % 3), Math.sin(a) * (14 + i) - 6); s.scale.set(14, 8, 1); S.scene.add(s); return s; });
  S.ticks.push(t => haze.forEach((s, i) => { s.position.x += Math.sin(t * .2 + i) * .01; }));
  // shell bursts: dirt fountain + flash + smoke
  const dirtM = new THREE.MeshStandardMaterial({ color: '#4a3a24', roughness: 1 }), fireM = new THREE.MeshBasicMaterial({ color: '#ffc06a', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const blasts = [...Array(6)].map(() => { const g = new THREE.Group();
    const clods = [...Array(14)].map((_, i) => { const c = new THREE.Mesh(new THREE.IcosahedronGeometry(.25 + (i % 3) * .12, 0), dirtM); g.add(c); return [c, new THREE.Vector3(Math.sin(i * 2.3) * 3, 8 + (i % 4) * 3, Math.cos(i * 1.7) * 3)]; });
    const fire = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), fireM.clone()); g.add(fire);
    const puff = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeT, color: '#5a544a', transparent: true, depthWrite: false })); g.add(puff);
    const light = new THREE.PointLight('#ffb060', 0, 40, 1.2); light.position.y = 2; g.add(light);
    g.visible = false; S.scene.add(g); return { g, clods, fire, puff, light }; });

  // division HQ: the pigeon loft (a wooden hut on posts with a landing board), a tent, a field telephone table
  const loft = new THREE.Group(); loft.position.set(LOFT[0], 0, LOFT[1]); S.scene.add(loft);
  const wood = new THREE.MeshStandardMaterial({ map: TX.tex(TX.planks({ base: '#8a6a44' })), roughness: 1 });
  for (const [x, z] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) { const p = block(.3, 2.6, .3, wood, 1); place(p, x, 1.3, z - 4); loft.add(p); }
  const hut = block(5, 3, 5, wood, 1); place(hut, 0, 4, -4); loft.add(hut);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(4.2, 2, 4), new THREE.MeshStandardMaterial({ color: '#4a3a30' })); roof.rotation.y = Math.PI / 4; roof.position.set(0, 6.5, -4); loft.add(roof);
  const board = block(5.4, .15, 1.2, wood, 1); place(board, 0, 2.7, -.9); loft.add(board);
  const hole = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1), new THREE.MeshBasicMaterial({ color: '#1a1410' })); hole.position.set(0, 3.4, -1.48); loft.add(hole);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.1), new THREE.MeshBasicMaterial({ map: TX.tex(signTex('PIGEON LOFT', { sub: 'U.S. Signal Corps · Rampont', style: 'board' })) })); sign.position.set(0, 4.6, -1.47); loft.add(sign);
  const tent = new THREE.Mesh(new THREE.ConeGeometry(4, 4, 4), new THREE.MeshStandardMaterial({ color: '#7a7a5a', roughness: 1 })); tent.rotation.y = Math.PI / 4; tent.position.set(-9, 2, -6); loft.add(tent);
  const table = block(2.4, .9, 1.2, wood, 1); place(table, 6, .45, -2); loft.add(table);
  const phone = block(.4, .5, .3, new THREE.MeshStandardMaterial({ color: '#2a2a2a' }), 1); place(phone, 6.4, 1.15, -2); loft.add(phone);
  loft.traverse(o => { if (o.isMesh) o.castShadow = true; });
  trees(S, H, [[LOFT[0] - 14, -12, 1.4], [LOFT[0] + 12, -14, 1.2], [LOFT[0] - 20, 4, 1.3], [LOFT[0] + 18, 6, 1.5]], { kind: 'round', greens: ['#8a7a2a', '#a8742a'] });

  return {
    blast(i, [x, z], u) { const b = blasts[i]; b.g.visible = u >= 0 && u < 3; if (!b.g.visible) return; b.g.position.set(x, H(x, z), z);
      b.clods.forEach(([c, v]) => c.position.set(v.x * u, Math.max(0, v.y * u - 9.8 * u * u), v.z * u));
      b.fire.scale.setScalar(.5 + u * 4); b.fire.material.opacity = Math.max(0, 1 - u * 3); b.fire.position.y = 1;
      b.puff.position.y = 1.5 + u * 1.5; const s = 3 + u * 5; b.puff.scale.set(s, s, 1); b.puff.material.opacity = Math.min(.9, u * 4) * Math.max(0, 1 - u / 3); b.light.intensity = 300 * Math.max(0, 1 - u * 3); },
  };
}
