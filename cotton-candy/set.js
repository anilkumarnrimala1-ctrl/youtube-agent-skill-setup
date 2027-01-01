// set.js — Nashville 1897 street (a dentist's office, a candy shop) and the 1904 St. Louis World's Fair beyond it: a white domed palace,
// bunting, a FAIRY FLOSS stand with the spinning machine (bowl, spinner head, a pink cloud that grows), a box counter board, a price board, a year calendar.
import * as THREE from 'three';
import * as TX from './engine/tex.js';
import { stdMat, block } from './engine/world.js';
import { atmos, storefront } from './engine/town.js';
import { board, calendar } from './engine/info.js';

export const H = () => 0, OFFICE = [-6, 0, -5], SHOP = [6, 0, -5], MACH = [0, 0, 2], COUNT = [3.0, 1.8, 2.6], PRICE = [-3.0, 1.8, 2.6], CAL = [.75, 1.2, 2.25];
const INK = '#1b1714', font = n => `900 ${n}px "Inter Display"`;
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .6, ...o });

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  atmos(S, 'golden', { fogD: .004 });
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(300, 300).rotateX(-Math.PI / 2), stdMat('dirt', () => TX.ground({ base: '#b89a6a' }), { repeat: [70, 70] })); gr.receiveShadow = true; S.scene.add(gr);
  storefront(S, H, OFFICE[0], OFFICE[2], { w: 7, d: 5, h: 4, front: 1.4, wall: '#f2ead8', trim: '#2a4a7a', sign: 'W. MORRISON · DENTIST', signStyle: 'board', seed: 3 });
  storefront(S, H, SHOP[0], SHOP[2], { w: 7, d: 5, h: 4, front: 1.4, wall: '#d86a8a', trim: '#f2ead8', sign: 'WHARTON CANDIES', signStyle: 'board', seed: 6 });
  // tooth sign hanging by the dentist's door
  const tooth = board(S, { w: .7, h: .7, px: 400, paper: '#2a4a7a', draw: (g, W, Hh) => { g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.moveTo(W * .25, Hh * .3);
    g.bezierCurveTo(W * .25, Hh * .1, W * .45, Hh * .15, W * .5, Hh * .22); g.bezierCurveTo(W * .55, Hh * .15, W * .75, Hh * .1, W * .75, Hh * .3); g.lineTo(W * .68, Hh * .8); g.lineTo(W * .56, Hh * .8); g.lineTo(W * .5, Hh * .55);
    g.lineTo(W * .44, Hh * .8); g.lineTo(W * .32, Hh * .8); g.closePath(); g.fill(); g.stroke(); } });
  tooth.position.set(OFFICE[0] + 2.4, 2.3, OFFICE[2] + 3.4); tooth.set(1);
  // the fair: white palace with a dome, pylons, bunting
  const white = M('#f4efe2', { roughness: .8 }), FZ = -34;
  const pal = block(40, 9, 8, white, 4); pal.position.set(0, 4.5, FZ); S.scene.add(pal);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(6, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), M('#e8d8a8', { metalness: .3 })); dome.position.set(0, 9, FZ); S.scene.add(dome);
  for (let i = -4; i <= 4; i++) { const c = block(.8, 8, .8, white, 1); c.position.set(i * 4.5, 4, FZ + 4.4); S.scene.add(c); }
  for (const x of [-14, 14]) { const t = block(2.4, 16, 2.4, white, 2); t.position.set(x, 8, FZ + 2); S.scene.add(t); const f = block(1.6, 1, .05, M(x < 0 ? '#c8302a' : '#2a4a8a'), 1); f.position.set(x + .9, 16.6, FZ + 2); S.scene.add(f); }
  const flagCols = ['#c8302a', '#f4efe2', '#2a4a8a', '#f2c430'];
  for (let i = 0; i < 40; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(.22, .4, 3), M(flagCols[i % 4])); f.rotation.x = Math.PI; f.position.set(-12 + i * .6, 4.6 - Math.sin(i / 39 * Math.PI) * .8, -9); S.scene.add(f); }
  // the stand + machine
  const [mx, , mz] = MACH, stand = new THREE.Group(); stand.position.set(mx, 0, mz); S.scene.add(stand);
  const cart = block(2.0, .9, .9, stdMat('cart', () => TX.planks({ base: '#c84a5a' })), 1); cart.position.y = .45; stand.add(cart);
  for (const x of [-.95, .95]) { const p = block(.08, 2.4, .08, M('#f4efe2'), 1); p.position.set(x, 1.2, -.4); stand.add(p); }
  const awn = block(2.3, .08, 1.1, stdMat('awn', () => TX.canvas(128, 64, (g, W, Hh) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#f4efe2' : '#e86a9a'; g.fillRect(i * 16, 0, 16, Hh); } })), 1);
  awn.position.set(0, 2.45, 0); awn.rotation.x = .2; stand.add(awn);
  const sign = board(S, { w: 1.9, h: .5, px: 900, paper: '#f2c430', draw: (g, W, Hh) => { g.fillStyle = INK; g.textAlign = 'center'; g.font = font(130); g.fillText('FAIRY FLOSS 25¢', W / 2, Hh * .76); } });
  sign.position.set(mx, 2.15, mz - .38); sign.set(1);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(.42, .3, .26, 28, 1, true), M('#c8ccd2', { metalness: .7, roughness: .3, side: THREE.DoubleSide })); bowl.position.set(0, 1.03, .05); stand.add(bowl);
  const head = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .12, 16), M('#8a8f96', { metalness: .8, roughness: .3 })); head.position.set(0, 1.0, .05); stand.add(head);
  const cloud = new THREE.Group(); cloud.position.set(0, 1.08, .05); stand.add(cloud); const pink = M('#f8a8d0', { roughness: 1, emissive: '#5a2040', emissiveIntensity: .3 });
  const R = TX.rng(5); for (let i = 0; i < 14; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.08 + R() * .06, 12, 8), pink); const a = R() * 7; b.position.set(Math.cos(a) * .26, R() * .1, Math.sin(a) * .26); cloud.add(b); }
  const threads = new THREE.Group(); threads.position.copy(head.position); stand.add(threads);
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(Math.cos(a) * .09, 0, Math.sin(a) * .09), new THREE.Vector3(Math.cos(a + .4) * .36, .03, Math.sin(a + .4) * .36)]), new THREE.LineBasicMaterial({ color: '#ffd0e8' })); threads.add(ln); }
  // stacked boxes
  const boxes = []; for (let i = 0; i < 12; i++) { const b = block(.18, .12, .18, M('#e8d6a8'), 1); b.position.set(.6 + (i % 3) * .2, .96 + Math.floor(i / 6) * .13, -.15 + (Math.floor(i / 3) % 2) * .2); stand.add(b); boxes.push(b); }
  // boards
  const count = board(S, { w: 1.4, h: .9, px: 900, paper: '#f2ead8', draw: (g, W, Hh, p) => { g.fillStyle = INK; g.textAlign = 'center'; g.font = font(64); g.fillText('BOXES SOLD', W / 2, 100);
    g.fillStyle = '#c83a6a'; g.font = font(170); g.fillText(Math.round(p * 68655).toLocaleString('en-US'), W / 2, Hh * .72); } });
  count.position.set(...COUNT); count.rotation.y = -.3;
  const price = board(S, { w: 1.4, h: .9, px: 900, paper: '#f2ead8', draw: (g, W, Hh, p) => { g.textAlign = 'left'; g.fillStyle = INK; g.font = font(70); g.fillText('FAIR TICKET', 60, 150); g.fillText('FAIRY FLOSS', 60, 330);
    g.textAlign = 'right'; g.fillText('50¢', W - 60, 150); g.fillStyle = '#c83a6a'; g.fillText('25¢', W - 60, 330); if (p > .5) { g.fillStyle = '#2a8a3a'; g.font = font(80); g.textAlign = 'center'; g.fillText('= HALF', W / 2, Hh - 70); } } });
  price.position.set(...PRICE); price.rotation.y = .3;
  const cal = calendar(S, { label: 'YEAR', w: .5, h: .56, col: '#c83a6a' }); cal.position.set(...CAL);
  const all = { count, price, cal, tooth }; for (const k of ['count', 'price', 'cal']) all[k].visible = false;
  return {
    show: (n, v) => (all[n].visible = v), count: p => count.set(p), price: p => price.set(p), year: (n, prev, u) => cal.show(n, prev, u),
    spin: (t, on, grow) => { head.rotation.y = on ? t * 30 : 0; threads.visible = on; threads.rotation.y = t * 12; cloud.visible = grow > 0; cloud.scale.setScalar(.2 + grow * .45); cloud.rotation.y = t * 2; },
    boxes: n => boxes.forEach((b, i) => (b.visible = i < n)),
  };
}
