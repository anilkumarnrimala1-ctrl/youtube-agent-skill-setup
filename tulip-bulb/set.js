// set.js — an Amsterdam/Haarlem canal street, 1637: gabled canal houses over a canal, a tavern ("DE GOUDEN TULP"), a trading table with a bulb on a
// velvet cushion, a potted red-and-white striped tulip (Semper Augustus), a balance with a bulb vs a little house, a price chart that rises then crashes.
import * as THREE from 'three';
import * as TX from './engine/tex.js';
import { stdMat, block } from './engine/world.js';
import { atmos, storefront, barrel } from './engine/town.js';
import { water } from './engine/elements.js';
import { board } from './engine/info.js';

export const H = () => 0, TABLE = [0, 0, 1.2], TULIP = [-1.2, 0, 1.0], BAL = [-3.4, 0, 1.6], CHART = [3.0, 1.75, 2.2], TAVERN = [7, 0, -1.5], GRAND = [-6.5, 0, -6.2];
const INK = '#1b1714', font = n => `900 ${n}px "Inter Display"`;
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .7, ...o });

const flameTex = () => { const c = TX.canvas(256, 256, (g, W, Hh) => { g.fillStyle = '#fbf6ee'; g.fillRect(0, 0, W, Hh); g.fillStyle = '#c8142a';
  for (let i = 0; i < 7; i++) { const x = i * 40 + 10; g.beginPath(); g.moveTo(x - 10, Hh); g.quadraticCurveTo(x + 18, Hh * .5, x + 4, 0); g.lineTo(x + 14, 0); g.quadraticCurveTo(x + 30, Hh * .5, x + 12, Hh); g.fill(); } });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

function tulip(S, parent, { s = 1, striped = true, col = '#e8402a' } = {}) {
  const G = new THREE.Group(); G.scale.setScalar(s); parent.add(G);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(.012, .016, .5, 8), M('#3a8a3a')); stem.position.y = .25; G.add(stem);
  for (const r of [-.5, .6]) { const lf = new THREE.Mesh(new THREE.SphereGeometry(.05, 10, 8).scale(.6, 4, .15), M('#4a9a3a')); lf.position.set(Math.sin(r) * .06, .16, 0); lf.rotation.z = r; G.add(lf); }
  const mat = striped ? new THREE.MeshStandardMaterial({ map: flameTex(), roughness: .6 }) : M(col);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, p = new THREE.Mesh(new THREE.SphereGeometry(.05, 14, 10).scale(1, 2, .45), mat); p.position.set(Math.cos(a) * .035, .55, Math.sin(a) * .035); p.rotation.set(Math.sin(a) * .25, -a, -Math.cos(a) * .25); G.add(p); }
  return G;
}
const bulbMesh = (s = 1) => { const G = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(.07 * s, 18, 14).scale(1, .9, 1), M('#b07a4a')); b.position.y = .06 * s; G.add(b);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(.03 * s, .07 * s, 10), M('#c89a5a')); tip.position.y = .15 * s; G.add(tip); return G; };

function canalHouse(S, x, z, w, h, col, seed) {
  const G = new THREE.Group(); G.position.set(x, 0, z); S.scene.add(G); const R = TX.rng(seed);
  const wall = block(w, h, 4, stdMat('brick' + col, () => TX.canvas(128, 128, (g, W, Hh) => { g.fillStyle = col; g.fillRect(0, 0, W, Hh); g.fillStyle = 'rgba(0,0,0,.12)'; for (let y = 0; y < Hh; y += 8) for (let xx = (y / 8 % 2) * 8; xx < W; xx += 16) g.fillRect(xx, y, 14, 6); })), 2);
  wall.position.y = h / 2; G.add(wall);
  for (let i = 1; i <= 3; i++) { const st = block(w * (1 - i * .24), .5, 4, wall.material, 2); st.position.y = h + i * .5 - .25; G.add(st); }   // stepped gable
  const trim = M('#f2ead8'), glass = new THREE.MeshStandardMaterial({ color: '#2a3a4a', emissive: R() > .5 ? '#ffb860' : '#000000', emissiveIntensity: .5 });
  for (let fl = 0; fl < Math.floor(h / 1.6); fl++) for (let c = 0; c < 2; c++) { const wx = (c - .5) * w * .45, wy = 1.6 + fl * 1.5;
    const fr = block(.7, 1.0, .05, trim, 1); fr.position.set(wx, wy, 2.01); G.add(fr); const gl = block(.56, .86, .05, glass, 1); gl.position.set(wx, wy, 2.03); G.add(gl); }
  const door = block(.8, 1.6, .05, M('#2a3a2a'), 1); door.position.set(0, .8, 2.02); G.add(door); return G;
}

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  atmos(S, 'golden', { fogD: .006 });
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), stdMat('cobble', () => TX.stone({ base: '#8a7a66' }), { repeat: [60, 60] })); gr.receiveShadow = true; S.scene.add(gr);
  // canal (sunk strip) with houses behind it
  const cw = new THREE.Mesh(new THREE.PlaneGeometry(60, 4).rotateX(-Math.PI / 2), M('#20384a')); cw.position.set(0, .01, -4.5); S.scene.add(cw);
  water(S, { x: 0, z: -4.5, w: 60, d: 3.6, y: .03, col: '#2a5a6a', tile: 4 });
  const quay = block(60, .15, .25, M('#6a5a4a'), 8); quay.position.set(0, .07, -2.5); S.scene.add(quay);
  const COLS = ['#7a3a2a', '#5a4a3a', '#8a5a3a', '#4a3a2e', '#6a2a22', '#7a6a5a'];
  for (let i = 0; i < 9; i++) canalHouse(S, -16 + i * 4, -8.6, 3.8, 6 + (i * 37 % 5) * .6, COLS[i % COLS.length], i + 2);
  canalHouse(S, GRAND[0], GRAND[2] - 2.4, 5.6, 8, '#9a4a32', 21);   // the grand house (wider)
  storefront(S, H, TAVERN[0], TAVERN[2], { w: 6, d: 5, h: 4, front: 1.4, ry: -.4, wall: '#5a3a28', trim: '#f2c430', sign: 'DE GOUDEN TULP', signStyle: 'board', seed: 4 });
  barrel(S, TAVERN[0] - 3.2, 0, TAVERN[2] + 2.2); barrel(S, TAVERN[0] - 3.8, 0, TAVERN[2] + 2.6, { s: .8 });
  // trading table: cushion + bulb, papers
  const [tx, , tz] = TABLE, top = block(1.4, .06, .8, stdMat('tbl', () => TX.planks({ base: '#5a3a22' })), 1); top.position.set(tx, .8, tz); S.scene.add(top);
  for (const [a, b] of [[-.62, -.32], [.62, -.32], [-.62, .32], [.62, .32]]) { const l = block(.06, .8, .06, M('#3a2a1c'), 1); l.position.set(tx + a, .4, tz + b); S.scene.add(l); }
  const cush = new THREE.Mesh(new THREE.BoxGeometry(.36, .08, .36), M('#6a1a3a', { roughness: .9 })); cush.position.set(tx, .87, tz); S.scene.add(cush);
  const bulb = bulbMesh(1); bulb.position.set(tx, .91, tz); S.scene.add(bulb);
  const papers = []; for (let i = 0; i < 3; i++) { const p = block(.24, .005, .32, M('#efe6d2'), 1); p.position.set(tx + .42, .835 + i * .006, tz - .1 + i * .04); p.rotation.y = .2 * i; S.scene.add(p); papers.push(p); }
  // the striped tulip in a pot on a stool
  const [ux, , uz] = TULIP, stool = block(.4, .7, .4, M('#4a3020'), 1); stool.position.set(ux, .35, uz); S.scene.add(stool);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(.13, .1, .2, 16), M('#3a5aa8')); pot.position.set(ux, .8, uz); S.scene.add(pot);
  const tg = new THREE.Group(); tg.position.set(ux, .88, uz); S.scene.add(tg); const tl = tulip(S, tg, { s: 1.1 });
  // balance: bulb vs a little house
  const [bx, , bz] = BAL, bal = new THREE.Group(); bal.position.set(bx, 0, bz); S.scene.add(bal); const brass = M('#c8a040', { metalness: .8, roughness: .3 });
  const post = block(.06, 1.2, .06, brass, 1); post.position.y = .6; bal.add(post); const foot = new THREE.Mesh(new THREE.CylinderGeometry(.25, .3, .06, 20), brass); foot.position.y = .03; bal.add(foot);
  const beam = new THREE.Group(); beam.position.y = 1.2; bal.add(beam); const bb = block(1.3, .04, .04, brass, 1); beam.add(bb);
  const pans = [-1, 1].map(sd => { const g = new THREE.Group(); g.position.x = sd * .62; beam.add(g); const pan = new THREE.Mesh(new THREE.CylinderGeometry(.2, .14, .04, 20), brass); pan.position.y = -.42; g.add(pan);
    for (const a of [0, 2.1, 4.2]) { const ch = block(.008, .42, .008, brass, 1); ch.position.set(Math.cos(a) * .14, -.21, Math.sin(a) * .14); g.add(ch); } return g; });
  const b2 = bulbMesh(1.2); b2.position.y = -.4; pans[0].add(b2);
  const hm = new THREE.Group(); hm.position.y = -.4; pans[1].add(hm); const hb = block(.22, .2, .18, M('#9a4a32'), 1); hb.position.y = .1; hm.add(hb);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(.17, .14, 4), M('#3a2a2a')); roof.position.y = .27; roof.rotation.y = Math.PI / 4; hm.add(roof);
  // price chart (p: 0…1 rise, 1…2 crash)
  const ch = board(S, { w: 1.4, h: 1.1, px: 900, paper: '#efe2c0', draw: (g, W, Hh, p) => {
    const v = p * 2, rise = Math.min(1, v), crash = Math.max(0, v - 1); g.fillStyle = INK; g.textAlign = 'left'; g.font = font(56); g.fillText('ONE BULB  ƒ', 50, 80);
    g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(60, 110); g.lineTo(60, Hh - 60); g.lineTo(W - 40, Hh - 60); g.stroke();
    const X0 = 60, X1 = W - 60, yAt = u => Hh - 70 - (Math.pow(2, u * 5) - 1) / 31 * (Hh - 200);
    g.strokeStyle = '#2a8a3a'; g.lineWidth = 14; g.beginPath(); const N = 40; for (let i = 0; i <= N * rise; i++) { const u = i / N, x = X0 + u * (X1 - X0) * .8; i ? g.lineTo(x, yAt(u)) : g.moveTo(x, yAt(u)); } g.stroke();
    if (crash > 0) { g.strokeStyle = '#d8202a'; g.beginPath(); g.moveTo(X0 + (X1 - X0) * .8, yAt(1)); g.lineTo(X0 + (X1 - X0) * (.8 + .15 * crash), yAt(1) + (Hh - 70 - yAt(1)) * Math.min(1, crash * 1.1)); g.stroke(); }
    g.fillStyle = crash > .5 ? '#d8202a' : '#2a6a2a'; g.textAlign = 'right'; g.font = font(70); g.fillText(crash > .5 ? '≈ 0' : rise > .95 ? '10,000' : String(Math.round((Math.pow(2, rise * 5) - 1) / 31 * 10000 / 100) * 100), W - 60, 180); } });
  ch.position.set(...CHART); ch.rotation.y = -.35;
  const all = { ch, bal }; ch.visible = false;
  return { show: (n, v) => (all[n].visible = v), chart: p => ch.set(p), tip: a => (beam.rotation.z = a), tulipSway: t => (tg.rotation.z = Math.sin(t * 1.4) * .05), papers };
}
