// set.js — Cassopolis, Michigan, 1947: Ed Lowe's family shed (sacks of clay, a box of sand), a mode board, a 1940s car outside.
import * as THREE from 'three';
import { block } from './engine/world.js';
import { atmos, room, lamp, dust } from './engine/town.js';
import { board } from './engine/info.js';

export const BENCH = [0, 0, -2.2], BOARD = [.7, 2.05, -3.25], BOX = [-.45, 0, -.6];
const INK = '#1b1714', font = n => `900 ${n}px "Inter Display"`;
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .8, ...o });
const sack = (g, x, y, w, h, label, col = '#c8a870') => { g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x + w * .08, y + h * .15); g.lineTo(x + w * .3, y); g.lineTo(x + w * .7, y); g.lineTo(x + w * .92, y + h * .15); g.lineTo(x + w, y + h); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#c8302a'; g.font = font(Math.min(w * .16, w * 1.6 / label.length)); g.textAlign = 'center'; g.fillText(label, x + w / 2, y + h * .6); };

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  atmos(S, 'interior', { exp: 1.15 });
  room(S, { w: 9, d: 7, h: 3.4, paper: '#b8a888', paper2: '#a89878', wood: '#5a4030', floor: '#7a6448', windows: 2 });
  const bench = block(2.8, .08, 1.0, M('#9a7a50'), 1); bench.position.set(BENCH[0], .95, BENCH[2]); S.scene.add(bench);
  const cab = block(2.8, .9, .95, M('#5a4030'), 1); cab.position.set(BENCH[0], .45, BENCH[2]); S.scene.add(cab);
  const sm = M('#c8a870'); const sacks = []; for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(.16, .2, .45, 10), sm); s.position.set(-.9 + (i % 3) * .4, 1.2, -2.3 + Math.floor(i / 3) * .1); s.scale.z = .6; S.scene.add(s); sacks.push(s); }
  // litter box on the floor: sand (messy) or clay
  const box = new THREE.Group(); box.position.set(...BOX); S.scene.add(box);
  const bm = M('#6a8aa0'); for (const [w, d, x, z] of [[.7, .04, 0, -.25], [.7, .04, 0, .25], [.04, .5, -.35, 0], [.04, .5, .35, 0]]) { const b = block(w, .16, d, bm, 1); b.position.set(x, .08, z); box.add(b); }
  const fill = block(.66, .1, .46, M('#e8d098'), 1); fill.position.y = .06; box.add(fill);
  const mess = []; for (let i = 0; i < 24; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.03, 6, 5), M('#d8c088')); const a = i * 2.4, r = .5 + (i % 5) * .12; m.position.set(Math.cos(a) * r, .015, Math.sin(a) * r * .7); m.scale.y = .4; box.add(m); mess.push(m); }
  const bd = board(S, { w: 1.3, h: 1.2, px: 900, paper: '#f2ead8', draw: (g, W, H, p) => { const m = p.mode ?? 'before', u = p.u ?? 1; g.textAlign = 'center'; g.fillStyle = INK; g.font = font(62);
    if (m === 'before') { g.fillText('BEFORE 1947', W / 2, 100); g.font = font(70); ['SAND', 'ASHES', 'DIRT'].forEach((s, i) => g.fillText(s, W / 2, H * (.3 + i * .14))); if (u > .5) { g.fillStyle = '#c8302a'; g.font = font(80); g.fillText('EVERYWHERE!', W / 2, H * .82); } }
    if (m === 'clay') { g.fillText('DRY CLAY', W / 2, 100); g.font = font(50); g.fillText('SOAKS UP FACTORY GREASE', W / 2, 170); sack(g, W * .28, H * .3, W * .44, H * .42, 'CLAY'); }
    if (m === 'test') { g.fillText('CLAY vs SAND', W / 2, 100); g.font = font(64); g.textAlign = 'left'; const rows = [['MESS', 'LESS'], ['SMELL', 'LESS'], ['CUSTOMER', 'BACK FOR MORE']];
      rows.slice(0, Math.max(1, Math.round(u * 3))).forEach(([a, b], i) => { g.fillStyle = INK; g.fillText(a + ':', W * .08, H * (.32 + i * .18)); g.fillStyle = '#2a8a3a'; g.fillText(b, W * .45, H * (.32 + i * .18)); }); }
    if (m === 'brand') { sack(g, W * .2, H * .1, W * .6, H * .6, 'KITTY LITTER', '#e8d098'); g.fillStyle = INK; g.font = font(60); g.fillText('ED’S OWN BRAND', W / 2, H * .77); }
    if (m === 'sold') { g.fillText('1990: COMPANY SOLD', W / 2, 100); g.fillStyle = '#2a8a3a'; g.font = font(150); g.fillText('~$200', W / 2, H * .5); g.font = font(110); g.fillText('MILLION', W / 2, H * .68); } } });
  bd.position.set(...BOARD);
  let key = ''; const show = (mode, u = 1) => { const q = mode + Math.round(u * 40); if (q !== key) { key = q; bd.set({ mode, u }); } };
  lamp(S, 0, 3.1, -1.4, { kind: 'shade', intensity: 9, shadow: true });
  dust(S, [-4, 4, 0, 3.2, -3, 2], { n: 80, size: .03 });
  return { board: show, mess: v => mess.forEach(m => (m.visible = v)), sand: clay => fill.material.color.set(clay ? '#b8a8a0' : '#e8d098'), sacks: n => sacks.forEach((s, i) => (s.visible = i < n)) };
}
