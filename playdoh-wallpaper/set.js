// set.js — from wallpaper cleaner to toy. HOME (1930s): sooty wallpaper (cleaned as p grows) and a coal fireplace;
// OFFICE (Cincinnati): shelves of cleaner cans that turn into colourful toy cans, and the sales chart; SCHOOL: a
// nursery-school table where kids model the putty.
import * as THREE from 'three';
import * as TX from './engine/tex.js';
import { stdMat, block, flame, smoke } from './engine/world.js';
import { atmos, room, lamp, dust, crate } from './engine/town.js';
import { board } from './engine/info.js';

export const HOME = [0, 0], OFFICE = [40, 0], SCHOOL = [80, 0];
const INK = '#1b1714', font = n => `900 ${n}px "Inter Display"`;
const R = TX.rng(9), SOOT = [...Array(140)].map(() => [R(), R(), 20 + R() * 60, R() * .35 + .25]);
function wallpaper(g, W, H, p) {   // floral wallpaper under soot; the putty cleans bands from left to right
  g.fillStyle = '#e8d8b0'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#c8a070'; for (let x = 0; x < W; x += 90) g.fillRect(x + 30, 0, 18, H);
  for (let y = 40; y < H; y += 120) for (let x = 0; x < W; x += 120) { const xx = x + ((y / 120) % 2) * 60; g.fillStyle = '#c8604a'; g.beginPath(); for (let i = 0; i < 5; i++) { const a = i * 1.256; g.ellipse(xx + Math.cos(a) * 14, y + Math.sin(a) * 14, 10, 10, 0, 0, 7); } g.fill(); g.fillStyle = '#f2d040'; g.beginPath(); g.arc(xx, y, 7, 0, 7); g.fill(); }
  const clean = p * W * 1.05;
  g.save(); g.beginPath(); g.rect(clean, 0, W, H); g.clip();
  for (const [u, v, r, a] of SOOT) { g.fillStyle = `rgba(30,26,22,${a})`; g.beginPath(); g.arc(u * W, v * H, r, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(40,34,28,.35)'; g.fillRect(0, 0, W, H); g.restore();
}
function chart(g, W, H, p) {
  g.fillStyle = INK; g.textAlign = 'center'; g.font = font(70); g.fillText('CLEANER SALES', W / 2, 90);
  g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(90, 140); g.lineTo(90, H - 80); g.lineTo(W - 60, H - 80); g.stroke();
  const pts = [[0, .3], [.15, .5], [.3, .75], [.45, .8], [.6, .55], [.75, .3], [.9, .12], [1, .04]], n = Math.max(1, Math.round(p * (pts.length - 1)));
  g.strokeStyle = '#d8302a'; g.lineWidth = 14; g.lineJoin = 'round'; g.beginPath();
  for (let i = 0; i <= n; i++) { const [u, v] = pts[i]; g.lineTo(90 + u * (W - 170), H - 80 - v * (H - 260)); } g.stroke();
  g.fillStyle = INK; g.font = font(40); ['1930', '1940', '1950'].forEach((y, i) => g.fillText(y, 140 + i * (W - 230) / 2, H - 30));
}

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  atmos(S, 'interior', { exp: 1.1 });
  const [hx, hz] = HOME;
  room(S, { x: hx, z: hz, w: 9, d: 7, h: 3.4, paper: '#6a5a48', paper2: '#5a4a3a', wood: '#4a3424', floor: '#7a5a3a', windows: 1, sun: false });
  const wp = board(S, { w: 2.6, h: 1.7, px: 1000, paper: '#e8d8b0', draw: wallpaper }); wp.position.set(hx - .8, 2.05, hz - 3.32);
  // fireplace: brick surround, dark mouth, coal fire, mantel
  const brick = stdMat('brick', () => TX.stone({ base: '#8a4a3a' }));
  const fpL = block(.4, 1.3, .5, brick, 1); fpL.position.set(hx + 1.5, .65, hz - 3.2); S.scene.add(fpL);
  const fpR = block(.4, 1.3, .5, brick, 1); fpR.position.set(hx + 2.7, .65, hz - 3.2); S.scene.add(fpR);
  const fpT = block(1.6, .4, .5, brick, 1); fpT.position.set(hx + 2.1, 1.5, hz - 3.2); S.scene.add(fpT);
  const mouth = block(.8, 1.3, .1, new THREE.MeshStandardMaterial({ color: '#141010' }), 1); mouth.position.set(hx + 2.1, .65, hz - 3.4); S.scene.add(mouth);
  const mantel = block(2.0, .1, .7, stdMat('mantel', () => TX.planks({ base: '#5a3a22' })), 1); mantel.position.set(hx + 2.1, 1.75, hz - 3.1); S.scene.add(mantel);
  for (let i = 0; i < 9; i++) { const c = new THREE.Mesh(new THREE.DodecahedronGeometry(.07, 0), new THREE.MeshStandardMaterial({ color: '#1a1a1a', roughness: .6 })); c.position.set(hx + 1.85 + (i % 5) * .11, .08 + Math.floor(i / 5) * .08, hz - 3.15); S.scene.add(c); }
  flame(S, hx + 2.1, .25, hz - 3.12, .9, { intensity: 10, dist: 8 });
  smoke(S, hx + 2.1, 1.0, hz - 3.2, {});
  lamp(S, hx - .6, 3, hz - 1.6, { kind: 'lantern', intensity: 7 });

  const [ox, oz] = OFFICE;
  room(S, { x: ox, z: oz, w: 10, d: 7, h: 3.6, paper: '#a8b0a0', paper2: '#98a090', wood: '#4a3a2a', floor: '#7a6a5a', windows: 2 });
  const shelfM = stdMat('shelfo', () => TX.planks({ base: '#7a5232' }));
  const canGeo = new THREE.CylinderGeometry(.09, .09, .16, 18), lidGeo = new THREE.CylinderGeometry(.095, .095, .04, 18);
  const grey = new THREE.Group(), toy = new THREE.Group(); S.scene.add(grey, toy);
  const tin = new THREE.MeshStandardMaterial({ color: '#b8b4a8', metalness: .5, roughness: .4 }), lidG = new THREE.MeshStandardMaterial({ color: '#6a6a60', metalness: .5, roughness: .4 });
  const bright = ['#e8402a', '#f2c430', '#2a7ad8', '#3aa850'].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: .4 })), yel = new THREE.MeshStandardMaterial({ color: '#f2d040', roughness: .5 });
  for (const [sx0, n] of [[ox + 1.0, 3]]) for (let r = 0; r < n; r++) { const sh = block(2.8, .05, .45, shelfM, 1); sh.position.set(sx0 + .9, .6 + r * .55, oz - 3.2); S.scene.add(sh);
    for (let i = 0; i < 12; i++) { const x = sx0 - .4 + i * .23, y = .6 + r * .55 + .11;
      const a = new THREE.Mesh(canGeo, tin); a.position.set(x, y, oz - 3.15); grey.add(a); const al = new THREE.Mesh(lidGeo, lidG); al.position.set(x, y + .09, oz - 3.15); grey.add(al);
      const b = new THREE.Mesh(canGeo, yel); b.position.set(x, y, oz - 3.15); toy.add(b); const bl = new THREE.Mesh(lidGeo, bright[(i + r) % 4]); bl.position.set(x, y + .09, oz - 3.15); toy.add(bl); } }
  toy.visible = false;
  const ch = board(S, { w: 1.5, h: 1.1, px: 900, paper: '#f2ecd8', draw: chart }); ch.position.set(ox - 2.0, 2.1, oz - 3.32);
  const desk = block(1.8, .08, .9, stdMat('odesk', () => TX.planks({ base: '#6a4428' })), 1); desk.position.set(ox - 1.6, .95, oz - 2.2); S.scene.add(desk);
  const dk2 = block(1.7, .9, .8, stdMat('odesk2', () => TX.planks({ base: '#5a3a22' })), 1); dk2.position.set(ox - 1.6, .45, oz - 2.2); S.scene.add(dk2);
  lamp(S, ox, 3.4, oz - 1.6, { kind: 'shade', intensity: 10, shadow: true });
  crate(S, ox + 3.8, 0, oz - 2.4, { s: .7 });

  const [cx, cz] = SCHOOL;
  room(S, { x: cx, z: cz, w: 10, d: 8, h: 3.4, paper: '#f2d890', paper2: '#e8c878', wood: '#5a8ab8', floor: '#b88a5a', windows: 3 });
  const tab = block(2.4, .06, 1.0, new THREE.MeshStandardMaterial({ color: '#e8a040', roughness: .5 }), 1); tab.position.set(cx, .62, cz - 1.6); S.scene.add(tab);
  const tl = block(2.3, .6, .9, new THREE.MeshStandardMaterial({ color: '#c87a30', roughness: .7 }), 1); tl.position.set(cx, .3, cz - 1.6); S.scene.add(tl);
  const blobs = [['#e8402a', -.8], ['#2a7ad8', -.3], ['#f2c430', .3], ['#3aa850', .8]].map(([c, x]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.09, 16, 12), new THREE.MeshStandardMaterial({ color: c, roughness: .7 })); m.scale.y = .6; m.position.set(cx + x, .7, cz - 1.5); S.scene.add(m); return m; });
  const snow = new THREE.Group(); [[.1, 0], [.075, .15], [.05, .26]].forEach(([r, y]) => { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), new THREE.MeshStandardMaterial({ color: '#f2f2f8', roughness: .8 })); s.position.y = y; snow.add(s); }); snow.position.set(cx + .05, .75, cz - 1.7); S.scene.add(snow);
  const abc = board(S, { w: 2.2, h: .6, px: 900, paper: '#2a4a3a', glow: .2, draw: (g, W2, H2) => { g.fillStyle = '#f2ead8'; g.textAlign = 'center'; g.font = font(150); g.fillText('A B C', W2 / 2, H2 * .75); } }); abc.position.set(cx, 2.4, cz - 3.82); abc.set(1);
  lamp(S, cx, 3.1, cz - 1.4, { kind: 'shade', intensity: 9, shadow: true });
  dust(S, [cx - 4, cx + 4, 0, 3, cz - 3.5, cz + 2], { n: 100, size: .03 });
  return { wp, ch, toyCans(on) { toy.visible = on; grey.visible = !on; } };
}
