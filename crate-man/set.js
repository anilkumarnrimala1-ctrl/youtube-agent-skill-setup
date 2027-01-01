// set.js — an airport cargo apron, 1964: tarmac, a hangar with an AIR CARGO sign, a parked airliner, a luggage cart carrying THE crate
// (plank box with a hinged lid), a ticket-price board, and a route map London → Paris → Bombay → Perth that draws itself.
import * as THREE from 'three';
import * as TX from './engine/tex.js';
import { stdMat, block } from './engine/world.js';
import { atmos, crate } from './engine/town.js';
import { board, drawMap } from './engine/info.js';

export const CRATE = [0, 0, 0], PLANE = [8, 0, -14], TICKET = [-3, 1.6, -2.5], MAP = [3.2, 1.6, 3];
const INK = '#1b1714', font = n => `900 ${n}px "Inter Display"`;

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  atmos(S, 'overcast', { fogD: .01 });
  const tar = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), stdMat('tarmac', () => TX.ground({ cols: ['#6a6a68', '#5e5e5c', '#727270', '#666664'] }), { repeat: [80, 80] })); tar.receiveShadow = true; S.scene.add(tar);
  const yel = new THREE.MeshBasicMaterial({ color: '#d8b830' }); for (let z = -40; z < 20; z += 3) { const l = block(.15, .01, 1.6, yel, 1); l.position.set(-1.8, .01, z); S.scene.add(l); }
  // hangar
  const wallM = new THREE.MeshStandardMaterial({ color: '#8a9298', roughness: .8 }), hg = block(30, 9, 14, wallM, 1); hg.position.set(-14, 4.5, -16); hg.castShadow = hg.receiveShadow = true; S.scene.add(hg);
  const door = block(12, 7, .2, new THREE.MeshStandardMaterial({ color: '#2a2e34' }), 1); door.position.set(-12, 3.5, -8.9); S.scene.add(door);
  const sign = board(S, { w: 6, h: 1, px: 1200, paper: '#1f2a3a', glow: .3, draw: (g, W, H) => { g.fillStyle = '#f2c430'; g.textAlign = 'center'; g.font = font(140); g.fillText('AIR CARGO', W / 2, H * .75); } }); sign.position.set(-12, 7.9, -8.8); sign.set(1);
  // airliner
  const jet = new THREE.Group(); jet.position.set(...PLANE); jet.rotation.y = -.6; S.scene.add(jet);
  const wht = new THREE.MeshStandardMaterial({ color: '#f4f4f4', roughness: .5 }), red = new THREE.MeshStandardMaterial({ color: '#c8302a', roughness: .5 });
  const fus = new THREE.Mesh(new THREE.CapsuleGeometry(1.8, 24, 6, 16), wht); fus.rotation.z = Math.PI / 2; fus.position.y = 3.2; fus.castShadow = true; jet.add(fus);
  const wing = block(5, .3, 28, wht, 1); wing.position.set(1, 2.6, 0); jet.add(wing); const fin = block(3, 5, .3, red, 1); fin.position.set(-12, 6.6, 0); fin.rotation.z = -.4; jet.add(fin);
  const st = block(24, .4, 3.65, red, 1); st.position.set(0, 3.0, 0); jet.add(st);
  // the cart and the crate (lid hinged at the back edge)
  const [cx, , cz] = CRATE, cart = block(1.8, .12, 1.3, new THREE.MeshStandardMaterial({ color: '#3a5a8a', roughness: .6 }), 1); cart.position.set(cx, .4, cz); cart.castShadow = true; S.scene.add(cart);
  for (const [a, b] of [[-.7, -.5], [.7, -.5], [-.7, .5], [.7, .5]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, .1, 16), new THREE.MeshStandardMaterial({ color: '#1b1714' })); w.rotation.x = Math.PI / 2; w.position.set(cx + a, .17, cz + b); S.scene.add(w); }
  const pl = stdMat('crateplank', () => TX.planks({ base: '#b08a5a' })), Y0 = .46, CW = 1.5, CH = .9, CD = .8, T = .05, box = new THREE.Group(); box.position.set(cx, Y0, cz); S.scene.add(box);
  for (const [w, h, d, x, y, z] of [[CW, T, CD, 0, T / 2, 0], [CW, CH, T, 0, CH / 2, -CD / 2], [CW, CH, T, 0, CH / 2, CD / 2], [T, CH, CD, -CW / 2, CH / 2, 0], [T, CH, CD, CW / 2, CH / 2, 0]]) { const p = block(w, h, d, pl, 1); p.position.set(x, y, z); p.castShadow = p.receiveShadow = true; box.add(p); }
  const lbl = board(S, { w: .9, h: .4, px: 700, paper: '#efe6cc', draw: (g, W, H) => { g.fillStyle = INK; g.textAlign = 'center'; g.font = font(64); g.fillText('FRAGILE', W / 2, H * .45); g.font = font(36); g.fillText('LONDON → PERTH', W / 2, H * .82); } });
  lbl.set(1); lbl.position.set(0, CH * .5, CD / 2 + .04); box.add(lbl);
  const hinge = new THREE.Group(); hinge.position.set(0, CH, -CD / 2); box.add(hinge); const lid = block(CW + .04, T, CD + .02, pl, 1); lid.position.set(0, T / 2, CD / 2); lid.castShadow = true; hinge.add(lid);
  crate(S, cx - 2.2, 0, cz - 1.5, { s: .8 }); crate(S, cx + 2.4, 0, cz - 1.8, { s: .7, ry: .4 });
  // ticket board, route map
  const tk = board(S, { w: 1.2, h: 1.0, px: 800, paper: '#f4efe0', draw: (g, W, H) => { g.fillStyle = '#c8302a'; g.fillRect(0, 0, W, 130); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = font(70); g.fillText('AIR TICKETS', W / 2, 95);
    g.fillStyle = INK; g.font = font(60); g.fillText('LONDON → PERTH', W / 2, 280); g.fillStyle = '#c8302a'; g.font = font(110); g.fillText('TOO MUCH', W / 2, 460); } }); tk.position.set(...TICKET); tk.set(1);
  const CITY = [['LONDON', .22, .2], ['PARIS', .28, .3], ['BOMBAY', .55, .55], ['PERTH', .82, .85]];
  const mp = board(S, { w: 1.4, h: 1.4, px: 1000, draw: (g, W, H, p) => drawMap(g, W, H, p, { labels: CITY.map(([n, u, v]) => [n, u, v, 46]), paths: [{ pts: CITY.map(([, u, v]) => [u, v]), col: '#c8302a', w: 10, dash: true }] }) });
  mp.position.set(...MAP); mp.set(0);
  const all = { tk, mp }; for (const b of Object.values(all)) b.visible = false;
  return { show: (n, v) => (all[n].visible = v), map: p => mp.set(p), lid: a => (hinge.rotation.x = -a), CH: Y0 + CH };
}
