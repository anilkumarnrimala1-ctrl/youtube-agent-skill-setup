// set.js — Strasbourg, July 1518, a hot summer day. Units: metres. The cobbled square spans |x| < 14, −14 < z < 10;
// half-timbered houses close it on three sides (back row at z = −17), the cathedral's pink spire rises behind,
// the band's stage stands at the back of the square. Outside town, east (x ≈ 110), a hill with the shrine of St Vitus.
import * as THREE from 'three';
import * as TX from './engine/tex.js';
import { daySky, terrain, grass, block, place, stdMat } from './engine/world.js';

const nz = (x, z) => Math.sin(x * .07 + 1.7) * Math.cos(z * .06) + .5 * Math.sin(x * .17 + z * .13);
export const SHRINE = [110, -10];
const town = (x, z) => Math.max(0, Math.min(1, (Math.max(Math.abs(x) - 45, z - 40, -z - 60, 0)) / 20));   // 0 in town, 1 outside
export const H = (x, z) => town(x, z) * (.4 * nz(x, z) + 10 * Math.exp(-((x - SHRINE[0]) ** 2 + (z - SHRINE[1]) ** 2) / 1300));

// half-timbered façade: plaster, dark beams in squares and crosses, windows with small panes, a door on the ground floor
const facade = (plaster, beam, seed) => TX.canvas(512, 512, (g, w, h) => {
  const R = TX.rng(seed); g.fillStyle = plaster; g.fillRect(0, 0, w, h); TX.speckle(g, w, h, ['#000', '#fff'], 700, 2, R);
  g.fillStyle = beam; const B = 16;
  for (const y of [0, 250, 496]) g.fillRect(0, y, w, B);
  for (let x = 0; x <= w; x += 128) g.fillRect(x - B / 2, 0, B, h);
  g.strokeStyle = beam; g.lineWidth = 12;
  for (let x = 0; x < w; x += 128) { const fl = R() < .5; g.beginPath(); g.moveTo(x, fl ? 250 : 16); g.lineTo(x + 128, fl ? 16 : 250); g.stroke(); }
  for (let x = 0; x < w; x += 128) { if (x === 128) continue; g.fillStyle = '#3d4a58'; g.fillRect(x + 34, 300, 60, 80); g.strokeStyle = beam; g.lineWidth = 6; g.strokeRect(x + 34, 300, 60, 80);
    g.beginPath(); g.moveTo(x + 64, 300); g.lineTo(x + 64, 380); g.moveTo(x + 34, 340); g.lineTo(x + 94, 340); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x + 38, 304, 22, 30); }
  g.fillStyle = '#5a3a22'; g.beginPath(); g.roundRect(150, 380, 84, 116, [40, 40, 0, 0]); g.fill(); g.strokeStyle = beam; g.lineWidth = 8; g.stroke();
  for (let x = 0; x < w; x += 128) { g.fillStyle = '#3d4a58'; g.fillRect(x + 40, 90, 48, 70); g.strokeStyle = beam; g.lineWidth = 6; g.strokeRect(x + 40, 90, 48, 70); }
  g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, h - 30, w, 30);
});

// one house: two storeys, steep roof; front at local +z, width w
function house(S, x, z, ry, w, d, col, seed) {
  const hgt = 6.5, g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry;
  const fm = new THREE.MeshStandardMaterial({ map: TX.tex(facade(col, '#3a2618', seed), { repeat: [1, 1] }), roughness: .95 });
  const side = stdMat('plaster' + col, () => TX.canvas(64, 64, (c, a, b) => { c.fillStyle = col; c.fillRect(0, 0, a, b); }));
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, hgt, d), [side, side, side, side, fm, side]);
  body.position.y = hgt / 2; body.castShadow = body.receiveShadow = true; g.add(body);
  const roofM = stdMat('roofT', () => TX.tiles({ base: '#9c4a34' }), { repeat: [3, 3] });
  const rh = w * .75, shp = new THREE.Shape([new THREE.Vector2(-w / 2 - .3, 0), new THREE.Vector2(w / 2 + .3, 0), new THREE.Vector2(0, rh)]);
  const gable = new THREE.Mesh(new THREE.ExtrudeGeometry(shp, { depth: d + .6, bevelEnabled: false }), [roofM, roofM]);
  gable.position.set(0, hgt, -d / 2 - .3); gable.castShadow = gable.receiveShadow = true; g.add(gable);
  // gable end plaster triangle on the front, with one small window
  const tri = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-w / 2 + .1, 0), new THREE.Vector2(w / 2 - .1, 0), new THREE.Vector2(0, rh - .35)])), new THREE.MeshStandardMaterial({ color: col, roughness: 1 }));
  tri.position.set(0, hgt, d / 2 + .31); g.add(tri);
  const win = block(.9, 1.1, .05, new THREE.MeshStandardMaterial({ color: '#3d4a58' }), 1); win.position.set(0, hgt + rh * .32, d / 2 + .33); g.add(win);
  S.scene.add(g); return g;
}

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  daySky(S, { fogD: .006, key: 3.4 });
  const grassM = new THREE.MeshStandardMaterial({ map: TX.tex(TX.ground({}), { repeat: [1, 1] }), roughness: 1 });
  terrain(S, H, { size: 700, seg: 200, mat: grassM, cx: 60 });
  // cobbles: a big plane over the whole town
  const cob = new THREE.Mesh(new THREE.PlaneGeometry(92, 102).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: TX.tex(TX.stone({ base: '#a59a8a', mortar: '#5a5248', rows: 10, cols: 7, seed: 4 }), { repeat: [24, 26] }), roughness: .9 }));
  cob.position.set(0, .02, -10); cob.receiveShadow = true; S.scene.add(cob);
  grass(S, H, { n: 9000, area: [50, 170, -70, 50], h: .5, mask: (x, z) => Math.hypot(x - SHRINE[0], z - SHRINE[1]) > 6 });

  // the houses around the square
  const cols = ['#efe3c4', '#e8c9a8', '#f2ead8', '#dfd0b0', '#ead8b8', '#f0dcc0', '#e2cfa6'];
  let k = 0;
  for (let x = -21; x <= 21; x += 7) house(S, x, -20, 0, 6.6, 6, cols[k++ % 7], k);                 // back row
  for (let z = -13; z <= 8; z += 7) { house(S, -18, z, Math.PI / 2, 6.6, 6, cols[k++ % 7], k); house(S, 18, z, -Math.PI / 2, 6.6, 6, cols[k++ % 7], k); }
  for (let x = -21; x <= 21; x += 7) house(S, x, 16, Math.PI, 6.6, 6, cols[k++ % 7], k);             // front row (behind cameras)
  // houses beyond, so gaps show town not void
  for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, r = 34 + (i % 3) * 5; house(S, Math.cos(a) * r, Math.sin(a) * r - 6, -a + Math.PI / 2, 7, 7, cols[i % 7], 40 + i); }

  // the cathedral: pink sandstone west front + one tall spire, far behind the back row
  const pink = stdMat('pink', () => TX.stone({ base: '#c98b7a', mortar: '#8a5648', rows: 10, cols: 4, seed: 9 }));
  const cat = new THREE.Group(); cat.position.set(-6, 0, -62);
  const front = block(28, 34, 10, pink, 6); front.position.y = 17; cat.add(front);
  const tower = block(9, 30, 9, pink, 6); tower.position.set(-7, 49, 0); cat.add(tower);
  const spire = new THREE.Mesh(new THREE.ConeGeometry(4.8, 26, 8), pink); spire.position.set(-7, 77, 0); spire.castShadow = true; cat.add(spire);
  const rose = new THREE.Mesh(new THREE.CircleGeometry(4, 24), new THREE.MeshStandardMaterial({ color: '#4a3a5a', roughness: .5 })); rose.position.set(0, 22, 5.05); cat.add(rose);
  S.scene.add(cat);

  // well in the square
  const stoneM = stdMat('stone', () => TX.stone({ base: '#b3aa9a', rows: 4, cols: 6 }));
  const well = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, .9, 20, 1, true), stoneM); well.position.set(8, .45, -4); well.castShadow = true; S.scene.add(well);
  const water = new THREE.Mesh(new THREE.CircleGeometry(1.05, 20).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#2a4a5a', roughness: .2 })); water.position.set(8, .6, -4); S.scene.add(water);
  const woodM = stdMat('wood', () => TX.planks({ base: '#8a6a48' }));
  for (const s of [-1, 1]) { const p = block(.15, 2.2, .15, woodM, 2); p.position.set(8 + s * 1, 1.1, -4); S.scene.add(p); }
  const bar = block(2.3, .15, .15, woodM, 2); bar.position.set(8, 2.2, -4); S.scene.add(bar);

  // the stage (built in the story at t ≈ 20.7): planks on trestles, at the back of the square
  const stage = new THREE.Group(); stage.position.set(0, 0, -12.5);
  const deck = block(7, .2, 3.6, woodM, 2); deck.position.y = 1.1; stage.add(deck);
  for (const [x, z] of [[-3.3, -1.6], [3.3, -1.6], [-3.3, 1.6], [3.3, 1.6], [0, 1.6], [0, -1.6]]) { const l = block(.2, 1.1, .2, woodM, 2); l.position.set(x, .55, z); stage.add(l); }
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(7.2, .6), new THREE.MeshStandardMaterial({ map: TX.tex(TX.canvas(256, 32, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#c8302a' : '#f2e6c8'; g.fillRect(i * 16, 0, 16, h); } })), side: THREE.DoubleSide }));
  flag.position.set(0, .85, 1.82); stage.add(flag);
  S.scene.add(stage);

  // market stall + barrels for life
  const awn = new THREE.Mesh(new THREE.PlaneGeometry(3, 2), new THREE.MeshStandardMaterial({ map: TX.tex(TX.canvas(128, 64, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#2f6a9a' : '#f2e6c8'; g.fillRect(i * 16, 0, 16, h); } })), side: THREE.DoubleSide }));
  awn.position.set(-10, 2.4, -8); awn.rotation.set(-1.1, .5, 0); S.scene.add(awn);
  const tbl = block(3, .9, 1.2, woodM, 2); place(tbl, -10.4, .45, -8.6, .5); S.scene.add(tbl);
  for (const [x, z] of [[-12.5, -10], [-11.6, -10.6], [11.8, 4], [12.4, 3.2]]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, 1, 12), woodM); b.position.set(x, .5, z); b.castShadow = true; S.scene.add(b); }

  // the shrine of St Vitus on the hill: a small stone chapel with a bell-cote
  const sx = SHRINE[0], sz = SHRINE[1], sy = H(sx, sz);
  const ch = new THREE.Group(); ch.position.set(sx, sy - .2, sz - 3); ch.rotation.y = -Math.PI / 2;
  const nave = block(5, 4, 8, stoneM, 3); nave.position.y = 2; ch.add(nave);
  for (const s of [-1, 1]) { const r = block(3.4, .2, 8.6, stdMat('roofT', () => TX.tiles({ base: '#9c4a34' })), 3); r.position.set(s * 1.3, 5, 0); r.rotation.z = -s * .75; ch.add(r); }
  const cote = block(1.2, 2.2, 1.2, stoneM, 2); cote.position.set(0, 6.4, 3.6); ch.add(cote);
  const dr = block(1.4, 2.4, .1, new THREE.MeshStandardMaterial({ color: '#4a2e1a' }), 1); dr.position.set(0, 1.2, 4.03); ch.add(dr);
  const cross = new THREE.Group(); const c1 = block(.15, 1, .15, woodM, 1), c2 = block(.6, .15, .15, woodM, 1); c2.position.y = .15; cross.add(c1, c2); cross.position.set(0, 8, 3.6); ch.add(cross);
  S.scene.add(ch);
  // pine trees on the hill
  const leafM = new THREE.MeshStandardMaterial({ color: '#3f6a3a', roughness: 1, flatShading: true }), barkM = new THREE.MeshStandardMaterial({ color: '#5a3a22' });
  const R = TX.rng(31);
  for (let i = 0; i < 40; i++) { const x = 70 + R() * 90, z = -60 + R() * 100; if (Math.hypot(x - sx, z - sz) < 14 || (z > -16 && z < -4 && x < sx)) continue;
    const t = new THREE.Group(); t.position.set(x, H(x, z), z); const s = .8 + R() * .6; t.scale.setScalar(s);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(.2, .3, 2, 6), barkM); tr.position.y = 1; t.add(tr);
    for (let j = 0; j < 3; j++) { const c = new THREE.Mesh(new THREE.ConeGeometry(2 - j * .5, 2.6, 7), leafM); c.position.y = 2.4 + j * 1.4; t.add(c); }
    t.traverse(o => { if (o.isMesh) o.castShadow = true; }); S.scene.add(t); }
  return { stage };
}
