// set.js — San Francisco, 1859–1880: a muddy main street with the Bulletin newspaper office and a restaurant, the bay and hills behind,
// rice sacks on the dock, a pinned imperial banknote, a decree board, a bay-bridge board (the bridge draws itself) and a year calendar.
import * as THREE from 'three';
import * as TX from './engine/tex.js';
import { stdMat, block } from './engine/world.js';
import { atmos, storefront, crate, barrel } from './engine/town.js';
import { mountains } from './engine/scenery.js';
import { water } from './engine/elements.js';
import { board, calendar, newspaper } from './engine/info.js';

export const H = () => 0, PAPER = [-5, 0, -7], CAFE = [6, 0, -7], DOCK = [-1, 0, 6], NOTE = [2.2, 1.6, -.4], DECREE = [-2.4, 1.6, -.4], BRIDGE = [0, 1.7, 3.2], CAL = [4.2, 1.6, 3.2];
const INK = '#1b1714', font = n => `900 ${n}px "Inter Display"`;

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  atmos(S, 'golden', { fogD: .004 });
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), stdMat('mud', () => TX.ground({ cols: ['#9a7a58', '#8a6a48', '#a88a68', '#7a5a40'] }), { repeat: [60, 60] })); gr.receiveShadow = true; S.scene.add(gr);
  water(S, { z: 40, w: 400, d: 60, y: .05, col: '#3a6a8a' }); water(S, { z: -70, w: 400, d: 60, y: .05, col: '#3a6a8a' });
  mountains(S, { r0: 120, r1: 220, n: 22, h: [14, 30], snow: false, cols: ['#7a8a5a', '#8a9a6a', '#6a7a52'] });
  storefront(S, H, PAPER[0], PAPER[2], { w: 8, d: 6, h: 4.4, front: 1.5, wall: '#7a5a42', trim: '#efe6d2', sign: 'DAILY BULLETIN', signStyle: 'board', seed: 2 });
  storefront(S, H, CAFE[0], CAFE[2], { w: 8, d: 6, h: 4, front: 1.5, wall: '#8a3a2a', trim: '#f2e6cc', sign: 'RESTAURANT', signStyle: 'board', seed: 5 });
  storefront(S, H, -15, -7, { w: 8, d: 6, h: 3.8, wall: '#5a6a7a', sign: 'BANK', seed: 7 }); storefront(S, H, 16, -7, { w: 8, d: 6, h: 3.8, wall: '#6a7a4a', sign: 'HOTEL', seed: 9 });
  // the dock: planks, rice sacks
  const pl = block(8, .2, 3, stdMat('dock', () => TX.planks({ base: '#7a5232' })), 1); pl.position.set(DOCK[0], .1, DOCK[2] + .6); pl.receiveShadow = true; S.scene.add(pl);
  const sackM = new THREE.MeshStandardMaterial({ color: '#d8c8a0', roughness: 1 });
  for (const [x, y, z] of [[-2.4, .45, 6.4], [-1.7, .45, 6.6], [-2.05, .95, 6.5], [1.6, .45, 6.4], [2.3, .45, 6.5]]) { const s = new THREE.Mesh(new THREE.CapsuleGeometry(.32, .35, 6, 12), sackM); s.rotation.z = Math.PI / 2; s.position.set(x, y, z); s.castShadow = true; S.scene.add(s); }
  crate(S, 3.4, .2, 6.6); barrel(S, -3.6, .2, 6.6);
  // the newspaper (its headline)
  const np = newspaper(S, { name: 'DAILY EVENING BULLETIN', headline: 'NORTON I, EMPEROR', sub: 'OF THESE UNITED STATES · SEPT 17, 1859' }); np.visible = false; np.scale.setScalar(1.3);
  // the imperial banknote
  const note = board(S, { w: 1.3, h: .66, px: 900, paper: '#e6dcb8', draw: (g, W, H) => { g.strokeStyle = '#3a5a3a'; g.lineWidth = 14; g.strokeRect(24, 24, W - 48, H - 48); g.fillStyle = '#2a4a2a'; g.textAlign = 'center';
    g.font = font(54); g.fillText('IMPERIAL GOVERNMENT', W / 2, 110); g.font = font(170); g.fillText('50¢', W / 2, 300); g.font = font(40); g.fillText('NORTON I · EMPEROR', W / 2, 400); } });
  note.position.set(...NOTE); note.set(1);
  // the decree
  const dec = board(S, { w: 1.1, h: 1.3, px: 800, paper: '#efe2bc', draw: (g, W, H) => { g.fillStyle = INK; g.textAlign = 'center'; g.font = font(70); g.fillText('DECREE', W / 2, 120); g.font = font(44);
    ['CONGRESS', 'IS HEREBY', 'DISSOLVED'].forEach((s, i) => g.fillText(s, W / 2, 300 + i * 90)); g.font = font(36); g.fillText('— NORTON I', W / 2, H - 120); } });
  dec.position.set(...DECREE); dec.set(1);
  // the bay: Oakland on the right, San Francisco on the left; p draws the bridge across
  const br = board(S, { w: 1.7, h: 1.1, px: 1000, paper: '#e8dcb8', draw: (g, W, H, p) => { g.fillStyle = '#7ab0d0'; g.fillRect(0, H * .3, W, H * .7); g.fillStyle = '#b8a070'; g.fillRect(0, H * .3, W * .18, H * .7); g.fillRect(W * .82, H * .3, W * .18, H * .7);
    g.fillStyle = INK; g.textAlign = 'center'; g.font = font(48); g.fillText('SAN FRANCISCO', W * .2, H * .2); g.fillText('OAKLAND', W * .82, H * .2);
    if (p > 0) { const x1 = W * .18 + (W * .64) * p; g.strokeStyle = '#8a8e94'; g.lineWidth = 14; g.beginPath(); g.moveTo(W * .18, H * .55); g.lineTo(x1, H * .55); g.stroke(); g.lineWidth = 6;
      for (let x = W * .18; x < x1; x += 60) { g.beginPath(); g.moveTo(x, H * .55); g.lineTo(x + 30, H * .4); g.lineTo(x + 60, H * .55); g.stroke(); } } } });
  br.position.set(...BRIDGE); br.set(0);
  const cal = calendar(S, { label: 'YEAR', w: .5, h: .56, col: '#2a4a8a' }); cal.position.set(...CAL);
  const boards = { note, dec, br, cal }; for (const b of Object.values(boards)) b.visible = false;
  return { show: (name, v) => (boards[name].visible = v), paper: (v, x, y, z, ry = 0) => { np.visible = v; if (v) { np.position.set(x, y, z); np.rotation.y = ry; } }, bridge: p => br.set(p), year: (n, prev, u) => cal.show(n, prev, u) };
}
