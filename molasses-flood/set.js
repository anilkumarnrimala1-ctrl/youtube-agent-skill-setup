// set.js — Boston North End waterfront, 15 Jan 1919. Street along x (z −6…6), elevated railway at z = −4.5, the tank at TANK, harbour to −z.
// The molasses wave runs from the tank toward +x: wave(front, height) places it; flood(level) raises the brown floor behind it.
import * as THREE from 'three';
import * as TX from './engine/tex.js';
import { daySky, terrain, block, place, stdMat } from './engine/world.js';
import { signTex } from './engine/fx.js';
import { house, trees } from './engine/scenery.js';

export const TANK = [-30, -16], H = () => 0;

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  daySky(S, { fog: '#dfe7ee', fogD: .006, keyCol: '#fff4e0', key: 3.0, top: '#3a7ac8' });
  const ground = new THREE.MeshStandardMaterial({ map: TX.tex(TX.ground({ cols: ['#9a9488', '#8a857a', '#a8a296', '#7e786e'] }), { repeat: [60, 60] }), roughness: 1 });
  terrain(S, H, { size: 400, seg: 10, mat: ground });
  // cobbled street + snow-dusted kerbs
  const cob = new THREE.Mesh(new THREE.PlaneGeometry(120, 12), new THREE.MeshStandardMaterial({ map: TX.tex(TX.stone({ base: '#8a8478', rows: 30, cols: 60 }), { repeat: [10, 1] }), roughness: .9 }));
  cob.rotation.x = -Math.PI / 2; cob.position.set(10, .02, 0); cob.receiveShadow = true; S.scene.add(cob);
  for (const z of [-6.3, 6.3]) { const k = block(120, .25, .6, new THREE.MeshStandardMaterial({ color: '#c8c2b8' }), 1); place(k, 10, .12, z); S.scene.add(k); }
  // brick rows on both sides
  const bricks = ['#a5513a', '#9a4a36', '#b86a4a', '#8a3e2e', '#c47a56'];
  for (let i = 0; i < 9; i++) house(S, H, -8 + i * 8, -11, { w: 7.4, d: 6, h: 7 + (i % 3) * 1.5, wallCol: bricks[i % 5], roof: '#4a4a52', door: '#3a2a22', seed: 30 + i, chimney: i % 2 === 0 });
  for (let i = 0; i < 10; i++) house(S, H, -30 + i * 8, 12, { w: 7.4, d: 6, h: 6.5 + (i % 4), wallCol: bricks[(i + 2) % 5], roof: '#4a4a52', door: '#2a3a4a', ry: Math.PI, seed: 50 + i, chimney: i % 3 === 0 });
  // the elevated railway along the street
  const iron = new THREE.MeshStandardMaterial({ color: '#3a4048', roughness: .6, metalness: .4 });
  const el = new THREE.Group();
  for (let x = -50; x <= 60; x += 6) { const p = block(.35, 5.5, .35, iron, 1); place(p, x, 2.75, -4.6); el.add(p); const p2 = block(.35, 5.5, .35, iron, 1); place(p2, x, 2.75, -7.4); el.add(p2); }
  const deck = block(112, .6, 3.4, iron, 1); place(deck, 5, 5.7, -6); el.add(deck);
  for (let x = -50; x <= 60; x += 2) { const tr = block(.25, .5, 3.4, iron, 1); place(tr, x, 6.1, -6); el.add(tr); }
  el.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); S.scene.add(el);
  // harbour water + a ship
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(400, 160), new THREE.MeshStandardMaterial({ color: '#3a6a8a', roughness: .25, metalness: .3 }));
  sea.rotation.x = -Math.PI / 2; sea.position.set(0, .05, -110); S.scene.add(sea);
  const hull = block(30, 4, 6, new THREE.MeshStandardMaterial({ color: '#2a2a32' }), 1); place(hull, 20, 2, -48); S.scene.add(hull);
  for (const x of [10, 22, 32]) { const m = block(.4, 14, .4, new THREE.MeshStandardMaterial({ color: '#5a4a3a' }), 1); place(m, x, 10, -48); S.scene.add(m); }
  trees(S, H, [[40, 20, 1.2], [52, 20, 1.1], [-40, 20, 1.2]], { kind: 'round', greens: ['#5a6a4a', '#4a5a3a'] });   // bare-ish winter trees
  // the tank: two halves so it can split open; brown paint streaks hide the leaks
  const tankTex = TX.canvas(1024, 512, (g, w, h) => { g.fillStyle = '#7a5032'; g.fillRect(0, 0, w, h); const R = TX.rng(3);
    for (let i = 0; i < 70; i++) { const x = R() * w, y = R() * h * .5; g.fillStyle = `rgba(${40 + R() * 30},${20 + R() * 12},10,${.4 + R() * .4})`; g.fillRect(x, y, 6 + R() * 8, 40 + R() * 200); }
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 4; for (let y = 40; y < h; y += 80) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); for (let x = 0; x < w; x += 24) { g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); } } });
  const tankM = new THREE.MeshStandardMaterial({ map: TX.tex(tankTex), roughness: .6, metalness: .3, side: THREE.DoubleSide });
  const halves = [0, 1].map(i => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.CylinderGeometry(8, 8, 15, 32, 1, true, i * Math.PI, Math.PI), tankM); m.position.y = 7.5; m.castShadow = true; g.add(m);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(8.2, 8.2, .4, 32, 1, false, i * Math.PI, Math.PI), new THREE.MeshStandardMaterial({ color: '#5a3a24' })); lid.position.y = 15; g.add(lid);
    g.position.set(TANK[0], 0, TANK[1]); S.scene.add(g); return g; });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(6, 2), new THREE.MeshBasicMaterial({ map: TX.tex(signTex('MOLASSES', { sub: 'Purity Distilling Co.', style: 'board' })) }));
  sign.position.set(TANK[0], 9, TANK[1] + 8.3); S.scene.add(sign);
  // the molasses: a dark glossy wave (body + curling crest) and the flood floor behind it
  const molM = new THREE.MeshStandardMaterial({ color: '#5a3416', roughness: .12, metalness: .1 });
  const wv = new THREE.Group(), body = new THREE.Mesh(new THREE.BoxGeometry(10, 1, 13), molM); body.position.set(-5, .5, 0); wv.add(body);
  const crest = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, 13, 16, 1, false, 0, Math.PI * 1.5), molM); crest.rotation.x = Math.PI / 2; crest.position.set(-.3, 1, 0); wv.add(crest);
  wv.traverse(o => { if (o.isMesh) o.castShadow = true; }); S.scene.add(wv);
  const floodM = new THREE.MeshStandardMaterial({ color: '#4a2c14', roughness: .12, metalness: .1 });
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(1, 13), floodM); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; S.scene.add(fl);
  const drips = [...Array(12)].map((_, i) => { const d = new THREE.Mesh(new THREE.CylinderGeometry(.08, .12, 1, 6), molM); d.position.set(TANK[0] - 6 + i, .5, TANK[1] + 7.6); S.scene.add(d); return d; });
  return {
    halves, drips,
    wave(front, h) { wv.visible = h > .01; wv.position.set(front, 0, 0); body.scale.y = h * .75; body.position.y = h * .375; crest.scale.set(h * .7, 1, h * .7); crest.position.set(-.2, h * .7, 0); crest.rotation.z = -.4; },
    flood(x0, x1, level) { fl.visible = level > .01; fl.scale.x = Math.max(.01, x1 - x0); fl.position.set((x0 + x1) / 2, level, 0); },
    burst(u) { halves[0].rotation.z = -u * .5; halves[1].rotation.z = u * .5; halves[0].position.x = TANK[0] - u * 4; halves[1].position.x = TANK[0] + u * 4; },
  };
}
