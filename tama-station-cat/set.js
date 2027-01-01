// set.js — Kishi Station, Wakayama: a small rural platform (top at y .8), a tiled-roof station hut, a ticket gate with an empty booth,
// the single track behind with a little two-car train, rice fields and green hills; a chart board; a memorial with flowers.
import * as THREE from 'three';
import * as TX from './engine/tex.js';
import { stdMat, block } from './engine/world.js';
import { atmos } from './engine/town.js';
import { trees, mountains, fields } from './engine/scenery.js';
import { board } from './engine/info.js';
import { drawCat } from './animals.js';

export const H = () => 0, PY = .8, TRACKZ = -5.2, GATE = [-2.6, PY, -1.2], CHART = [3.2, PY, -2.6], SHRINE = [6.5, PY, -2.2];
const INK = '#1b1714', font = n => `900 ${n}px "Inter Display"`;

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  atmos(S, 'noon', { fogD: .005 });
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), stdMat('grass', () => TX.ground({}), { repeat: [80, 80] })); gr.receiveShadow = true; S.scene.add(gr);
  fields(S, H, [[-40, -18, 30, 12], [-8, -21, 28, 18], [24, -18, 30, 12], [-40, 16, 30, 14], [30, 16, 30, 12]], { cols: ['#7ab84a', '#8ac454', '#6aa840', '#a8c860'] });
  mountains(S, { r0: 120, r1: 220, n: 24, h: [30, 60], snow: false, cols: ['#4a7a4a', '#5a8a58', '#3f6a40'], arc: [Math.PI * 1.05, Math.PI * 1.95] });
  const R = TX.rng(8), tr = [];
  for (let i = 0; i < 30; i++) tr.push([-70 + R() * 140, -32 - R() * 20, 1 + R()]);
  trees(S, H, tr, { kind: 'round', seed: 2 });
  // platform
  const conc = new THREE.MeshStandardMaterial({ color: '#c8c4b8', roughness: .95 });
  const pf = block(26, PY, 4, conc, 1); pf.position.set(0, PY / 2, -2); pf.receiveShadow = pf.castShadow = true; S.scene.add(pf);
  const edge = block(26, .02, .25, new THREE.MeshStandardMaterial({ color: '#f2c430' }), 1); edge.position.set(0, PY + .01, -3.8); S.scene.add(edge);
  // track: ballast, sleepers, rails
  const bal = block(300, .2, 3, new THREE.MeshStandardMaterial({ color: '#8a8278', roughness: 1 }), 1); bal.position.set(0, .1, TRACKZ); bal.receiveShadow = true; S.scene.add(bal);
  const slM = new THREE.MeshStandardMaterial({ color: '#5a4434' }), rlM = new THREE.MeshStandardMaterial({ color: '#9aa0a8', metalness: .7, roughness: .35 });
  for (let x = -60; x <= 60; x += .7) { const s = block(.25, .1, 2.2, slM, 1); s.position.set(x, .25, TRACKZ); S.scene.add(s); }
  for (const dz of [-.72, .72]) { const r = block(300, .12, .08, rlM, 1); r.position.set(0, .36, TRACKZ + dz); S.scene.add(r); }
  // station hut with a dark tiled roof and a name board
  const hut = new THREE.Group(); hut.position.set(-7, PY, -1.2); S.scene.add(hut);
  const wall = block(4.4, 2.6, 2.6, new THREE.MeshStandardMaterial({ color: '#efe6d2', roughness: .95 }), 1); wall.position.y = 1.3; hut.add(wall);
  const beamM = new THREE.MeshStandardMaterial({ color: '#5a3a22' });
  for (const x of [-2.15, 2.15]) { const b = block(.18, 2.6, 2.7, beamM, 1); b.position.set(x, 1.3, 0); hut.add(b); }
  const roof = new THREE.Mesh(new THREE.ConeGeometry(3.6, 1.4, 4), stdMat('tile', () => TX.tiles({ base: '#3a3e48' }))); roof.rotation.y = Math.PI / 4; roof.scale.set(1.05, 1, .75); roof.position.y = 3.3; hut.add(roof);
  const win = block(1.4, .9, .06, new THREE.MeshStandardMaterial({ color: '#30404c', roughness: .2, metalness: .3 }), 1); win.position.set(.6, 1.5, 1.32); hut.add(win);
  hut.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  const sign = board(S, { w: 2.2, h: .5, px: 900, paper: '#fbf8f0', glow: .25, draw: (g, W, Hh) => { g.fillStyle = INK; g.textAlign = 'center'; g.font = font(150); g.fillText('KISHI', W / 2, Hh * .82); } });
  sign.position.set(-7, PY + 3.0, .2); sign.set(1);
  // ticket gate: two low steel posts, and the empty booth beside it
  const [gx, , gz] = GATE, steel = new THREE.MeshStandardMaterial({ color: '#b8bcc4', metalness: .6, roughness: .35 });
  for (const dx of [-.5, .5]) { const p = block(.18, .9, 1.1, steel, 1); p.position.set(gx + dx, PY + .45, gz); p.castShadow = true; S.scene.add(p); }
  const booth = block(1.3, 2.2, 1.3, new THREE.MeshStandardMaterial({ color: '#efe6d2' }), 1); booth.position.set(gx - 1.8, PY + 1.1, gz - .2); booth.castShadow = true; S.scene.add(booth);
  const bw = block(1.0, .7, .05, new THREE.MeshStandardMaterial({ color: '#1a2228', roughness: .2 }), 1); bw.position.set(gx - 1.8, PY + 1.4, gz + .46); S.scene.add(bw);
  const stool = new THREE.Mesh(new THREE.CylinderGeometry(.28, .28, .4, 18), new THREE.MeshStandardMaterial({ color: '#8a5a32' })); stool.position.set(gx + 1.1, PY + .2, gz + .1); stool.castShadow = true; S.scene.add(stool);
  // chart board on legs: passengers falling, then the jump
  const [chx, , chz] = CHART, legs = stdMat('lg', () => TX.planks({ base: '#6a4428' }));
  for (const dx of [-.6, .6]) { const l = block(.08, 1.2, .08, legs, 1); l.position.set(chx + dx, PY + .6, chz - .05); S.scene.add(l); }
  const ch = board(S, { w: 1.6, h: 1.1, px: 900, paper: '#fbf8f0', draw: (g, W, Hh, p) => {
    g.fillStyle = INK; g.textAlign = 'left'; g.font = font(58); g.fillText('PASSENGERS', 50, 80);
    g.strokeStyle = '#ccc'; g.lineWidth = 3; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(50, 140 + i * 90); g.lineTo(W - 40, 140 + i * 90); g.stroke(); }
    const pts = [[0, .1], [.15, .2], [.3, .32], [.45, .45], [.6, .58], [.72, .7]], k = Math.min(1, p * 2), q = Math.max(0, p * 2 - 1);
    g.strokeStyle = '#d8302a'; g.lineWidth = 12; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => i / (pts.length - 1) <= k && g.lineTo(80 + x * (W - 160), 140 + y * 420)); g.stroke();
    if (q > 0) { g.strokeStyle = '#2a9a3a'; g.beginPath(); g.moveTo(80 + .72 * (W - 160), 140 + .7 * 420); g.lineTo(80 + (.72 + .26 * q) * (W - 160), 140 + (.7 - .55 * q) * 420); g.stroke(); } } });
  ch.position.set(chx, PY + 1.35, chz); ch.set(0);
  // memorial: a framed picture of the cat, flowers around it (shown only at the end)
  const [mx, , mz] = SHRINE, mem = new THREE.Group(); mem.position.set(mx, PY, mz); S.scene.add(mem);
  const tb = block(1.4, .7, .6, new THREE.MeshStandardMaterial({ color: '#f4f2ea' }), 1); tb.position.y = .35; mem.add(tb);
  const fl = ['#ffffff', '#f2c430', '#e88aa0', '#c8a0e8']; for (let i = 0; i < 26; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(.07 + R() * .04, 8, 6), new THREE.MeshStandardMaterial({ color: fl[i % 4], roughness: .8 })); f.position.set((R() - .5) * 1.4, .72 + R() * .12, (R() - .5) * .5 + .05); mem.add(f); }
  const pic = board(S, { w: .6, h: .7, px: 400, paper: '#2a2420', draw: (g, W, Hh) => { const c = TX.canvas(512, 512, cg => drawCat(cg, { cap: true, tag: true, happy: true })); g.drawImage(c, W / 2 - 230, Hh * .02, 460, 460); g.fillStyle = '#f2c430'; g.textAlign = 'center'; g.font = font(60); g.fillText('TAMA', W / 2, Hh * .95); } });
  pic.position.set(mx, PY + 1.15, mz - .1); pic.set(1); mem.add(pic); pic.position.set(0, 1.15, -.1);
  // the train: two short cars on the track; move(x) slides it
  const T = new THREE.Group(); T.position.set(-40, .36, TRACKZ); S.scene.add(T);
  const body = new THREE.MeshStandardMaterial({ color: '#f4f2ea', roughness: .5 }), red = new THREE.MeshStandardMaterial({ color: '#c8302a', roughness: .5 }), gl = new THREE.MeshStandardMaterial({ color: '#2a3a48', roughness: .15, metalness: .3 });
  for (const cxo of [0, -9.2]) { const c = block(9, 2.6, 2.6, body, 1); c.position.set(cxo, 1.6, 0); T.add(c); const st = block(9.02, .35, 2.62, red, 1); st.position.set(cxo, 1.0, 0); T.add(st);
    for (let i = 0; i < 5; i++) { const w = block(1.1, .8, 2.64, gl, 1); w.position.set(cxo - 3.6 + i * 1.8, 2.1, 0); T.add(w); }
    for (const wx of [-3, 3]) for (const s of [-1, 1]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, .2, 14), new THREE.MeshStandardMaterial({ color: '#2a2a2e' })); wh.rotation.x = Math.PI / 2; wh.position.set(cxo + wx, .35, s * .9); T.add(wh); } }
  T.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return { chart: p => ch.set(p), train: x => { T.visible = x != null; if (x != null) T.position.x = x; }, memorial: on => { mem.visible = on; } };
}
