// set.js — a New Jersey garage-lab, 1957: a back wall covered in 3D bubble wallpaper (left), a mode board (right) and a bench.
import * as THREE from 'three';
import { block } from './engine/world.js';
import { atmos, room, lamp, dust } from './engine/town.js';
import { board } from './engine/info.js';

export const BWALL = [-1.9, 1.7, -3.3], BOARD = [1.7, 1.9, -3.25], BENCH = [0, 0, -2.2];
const INK = '#1b1714', font = n => `900 ${n}px "Inter Display"`;
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .7, ...o });
const bub = (g, x, y, r) => { g.fillStyle = 'rgba(200,230,255,.55)'; g.strokeStyle = 'rgba(40,80,120,.8)'; g.lineWidth = r * .12; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(x - r * .35, y - r * .35, r * .22, 0, 7); g.fill(); };
const sheet = (g, x, y, w, h, r) => { g.fillStyle = 'rgba(220,240,255,.35)'; g.fillRect(x, y, w, h); for (let yy = y + r * 1.2; yy < y + h - r; yy += r * 2.3) for (let xx = x + r * 1.2 + ((yy / (r * 2.3)) % 2) * r; xx < x + w - r; xx += r * 2.3) bub(g, xx, yy, r); };
const X = (g, W, H) => { g.strokeStyle = '#d02a2a'; g.lineWidth = 30; g.beginPath(); g.moveTo(W * .15, H * .25); g.lineTo(W * .85, H * .85); g.moveTo(W * .85, H * .25); g.lineTo(W * .15, H * .85); g.stroke(); };

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  atmos(S, 'interior', { exp: 1.15 });
  room(S, { w: 9, d: 7, h: 3.4, paper: '#c8d0c0', paper2: '#b8c0b0', wood: '#5a4a3a', floor: '#7a6a58', windows: 1 });
  // 3D bubble wallpaper: a panel of glossy half-spheres
  const wall = new THREE.Group(); wall.position.set(...BWALL); S.scene.add(wall);
  const back = block(2.6, 2.6, .03, M('#d8ecf8', { roughness: .3 }), 1); wall.add(back);
  const bm = new THREE.MeshPhysicalMaterial({ color: '#e8f6ff', roughness: .05, transmission: .6, transparent: true, opacity: .75, clearcoat: 1 });
  const geo = new THREE.SphereGeometry(.075, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2), bubs = [];
  for (let i = 0; i < 15; i++) for (let j = 0; j < 15; j++) { const m = new THREE.Mesh(geo, bm); m.position.set(-1.2 + i * .17 + (j % 2) * .085, -1.2 + j * .17, .02); wall.add(m); bubs.push(m); }
  // bench + two shower curtains being sealed
  const bench = block(2.6, .08, 1.0, M('#8a6a48'), 1); bench.position.set(BENCH[0], .95, BENCH[2]); S.scene.add(bench);
  const cab = block(2.6, .9, .95, M('#5a4a3a'), 1); cab.position.set(BENCH[0], .45, BENCH[2]); S.scene.add(cab);
  const cur = []; for (const [c, y] of [['#9ad0ff', 1.0], ['#c8e8ff', 1.02]]) { const p = block(1.6, .006, .7, M(c, { transparent: true, opacity: .8, roughness: .2 }), 1); p.position.set(BENCH[0], y, BENCH[2]); S.scene.add(p); cur.push(p); }
  const bd = board(S, { w: 1.3, h: 1.2, px: 900, paper: '#f2ead8', draw: (g, W, H, p) => { const m = p.mode ?? 'curtains', u = p.u ?? 1; g.textAlign = 'center'; g.fillStyle = INK; g.font = font(64);
    if (m === 'curtains') { g.fillText('2 SHOWER CURTAINS', W / 2, 90); g.fillStyle = '#9ad0ff'; g.fillRect(W * .15, H * .3, W * .7, 60); g.fillStyle = '#c8e8ff'; g.fillRect(W * .15, H * .3 + 70 + (1 - u) * 140, W * .7, 60);
      if (u > .9) { sheet(g, W * .15, H * .55, W * .7, H * .32, 34); g.fillStyle = INK; g.font = font(60); g.fillText('= TRAPPED AIR', W / 2, H * .96); } }
    if (m === 'wallpaper') { g.fillText('FANCY WALLPAPER!', W / 2, 90); sheet(g, W * .1, H * .14, W * .8, H * .62, 40); g.fillStyle = '#c8302a'; g.font = font(70); g.fillText('$ PER ROLL', W / 2, H * .9); if (u > .5) X(g, W, H); }
    if (m === 'green') { g.fillText('GREENHOUSE INSULATION?', W / 2, 90); g.fillStyle = '#7ac85a'; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(W * .2, H * .8); g.lineTo(W * .2, H * .45); g.lineTo(W * .5, H * .25); g.lineTo(W * .8, H * .45); g.lineTo(W * .8, H * .8); g.closePath(); g.fill(); g.stroke(); sheet(g, W * .25, H * .45, W * .5, H * .3, 26); if (u > .5) X(g, W, H); }
    if (m === 'ibm') { g.fillStyle = '#1a3a8a'; g.font = font(96); g.fillText('IBM', W / 2, 110); g.fillStyle = '#3a3a40'; g.fillRect(W * .25, H * .28, W * .5, H * .38); g.fillStyle = '#6ad0ff'; g.fillRect(W * .3, H * .33, W * .4, H * .2);
      if (u > .4) sheet(g, W * .18, H * .22, W * .64, H * .52, 30); if (u > .8) { g.fillStyle = '#2a8a3a'; g.font = font(80); g.fillText('SHIPPED SAFE ✓', W / 2, H * .88); } }
    if (m === 'day') { g.fillText('BUBBLE WRAP', W / 2, 90); g.fillText('APPRECIATION DAY', W / 2, 170); g.fillStyle = '#c8302a'; g.fillRect(W * .25, H * .32, W * .5, 100); g.fillStyle = '#fff'; g.font = font(64); g.fillText('JANUARY', W / 2, H * .32 + 72);
      g.fillStyle = INK; g.font = font(70); g.fillText('LAST MONDAY', W / 2, H * .6); sheet(g, W * .1, H * .82, W * .8, H * .14, 22); } } });
  bd.position.set(...BOARD);
  let key = ''; const show = (mode, u = 1) => { const q = mode + Math.round(u * 40); if (q !== key) { key = q; bd.set({ mode, u }); } };
  lamp(S, 0, 3.1, -1.4, { kind: 'shade', intensity: 9, shadow: true });
  dust(S, [-4, 4, 0, 3.2, -3, 2], { n: 80, size: .03 });
  return { board: show, wall: n => bubs.forEach((b, i) => (b.visible = i < n * bubs.length)), curtains: s => { cur[1].position.y = 1.02 + s * .25; } };
}
