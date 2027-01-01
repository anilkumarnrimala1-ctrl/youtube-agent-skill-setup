// set.js — the Toll House Inn kitchen, ~1938: a bench with a cookie tray and a chocolate bar, a mode board on the back wall.
import * as THREE from 'three';
import { block } from './engine/world.js';
import { atmos, room, lamp, dust } from './engine/town.js';
import { board } from './engine/info.js';

export const BENCH = [0, 0, -2.2], BOARD = [.7, 2.05, -3.25], TRAY = [-.3, 1.0, -2.2];
const INK = '#1b1714', font = n => `900 ${n}px "Inter Display"`;
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .7, ...o });
const cookie = (g, x, y, r) => { g.fillStyle = '#d8a050'; g.strokeStyle = INK; g.lineWidth = r * .08; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#3a2010';
  for (let i = 0; i < 6; i++) { const a = i * 1.7, d = r * (.25 + (i % 3) * .2); g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, r * .12, 0, 7); g.fill(); } };
const bar = (g, x, y, w, h, label) => { g.fillStyle = '#5a2a14'; g.strokeStyle = INK; g.lineWidth = 8; g.fillRect(x, y, w, h); g.strokeRect(x, y, w, h); g.fillStyle = '#c8302a'; g.fillRect(x, y + h * .3, w, h * .4);
  g.fillStyle = '#fff'; g.font = font(h * .28); g.textAlign = 'center'; g.fillText(label, x + w / 2, y + h * .6); };

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  atmos(S, 'interior', { exp: 1.15 });
  room(S, { w: 9, d: 7, h: 3.4, paper: '#e8d8b8', paper2: '#d8c8a0', wood: '#6a4a2a', floor: '#8a6a48', windows: 2 });
  const bench = block(2.8, .08, 1.0, M('#c8b090'), 1); bench.position.set(BENCH[0], .95, BENCH[2]); S.scene.add(bench);
  const cab = block(2.8, .9, .95, M('#6a8a9a'), 1); cab.position.set(BENCH[0], .45, BENCH[2]); S.scene.add(cab);
  const tray = block(.7, .02, .45, M('#a0a0a8', { metalness: .6, roughness: .3 }), 1); tray.position.set(...TRAY); S.scene.add(tray);
  const cm = M('#d8a050', { roughness: .9 }), chip = M('#3a2010'), cookies = [];
  for (let i = 0; i < 6; i++) { const c = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(.08, .085, .025, 18), cm); c.add(b);
    for (let j = 0; j < 5; j++) { const d = new THREE.Mesh(new THREE.SphereGeometry(.013, 6, 5), chip); const a = j * 1.3; d.position.set(Math.cos(a) * .045, .014, Math.sin(a) * .045); c.add(d); }
    c.position.set(TRAY[0] - .22 + (i % 3) * .22, TRAY[1] + .025, TRAY[2] - .1 + Math.floor(i / 3) * .2); S.scene.add(c); cookies.push(c); }
  const choc = block(.3, .03, .14, M('#c8302a'), 1); choc.position.set(.6, 1.0, -2.1); S.scene.add(choc);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(.2, .13, .16, 20, 1, true), M('#e8e0d0', { side: THREE.DoubleSide })); bowl.position.set(.95, 1.07, -2.25); S.scene.add(bowl);
  const bd = board(S, { w: 1.3, h: 1.2, px: 900, paper: '#f2ead8', draw: (g, W, H, p) => { const m = p.mode ?? 'chop', u = p.u ?? 1; g.textAlign = 'center'; g.fillStyle = INK; g.font = font(64);
    if (m === 'inn') { g.fillText('TOLL HOUSE INN', W / 2, 100); g.font = font(48); g.fillText('WHITMAN, MASSACHUSETTS', W / 2, 170); g.fillStyle = '#c8302a'; g.beginPath(); g.moveTo(W * .2, H * .5); g.lineTo(W / 2, H * .28); g.lineTo(W * .8, H * .5); g.fill();
      g.fillStyle = '#f8f0e0'; g.strokeStyle = INK; g.lineWidth = 8; g.fillRect(W * .25, H * .5, W * .5, H * .35); g.strokeRect(W * .25, H * .5, W * .5, H * .35); g.fillStyle = '#6a4a2a'; g.fillRect(W * .45, H * .65, W * .1, H * .2); }
    if (m === 'chop') { g.fillText('CHOPPED CHOCOLATE', W / 2, 90); bar(g, W * .2, H * .2, W * .6, H * .16, 'NESTLÉ'); g.fillStyle = '#5a2a14'; for (let i = 0; i < 18; i++) g.fillRect(W * (.15 + (i % 6) * .12), H * (.48 + Math.floor(i / 6) * .08), 34, 34);
      g.fillStyle = INK; g.font = font(64); g.fillText('+ COOKIE DOUGH', W / 2, H * .88); }
    if (m === 'sales') { g.fillText('NESTLÉ BAR SALES', W / 2, 90); g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.moveTo(W * .12, H * .15); g.lineTo(W * .12, H * .85); g.lineTo(W * .9, H * .85); g.stroke();
      g.strokeStyle = '#2a8a3a'; g.lineWidth = 18; g.beginPath(); g.moveTo(W * .15, H * .78); const n = Math.max(2, Math.round(u * 20)); for (let i = 1; i <= n; i++) { const x = i / 20; g.lineTo(W * (.15 + x * .72), H * (.78 - Math.pow(x, 2.2) * .58)); } g.stroke(); }
    if (m === 'deal') { g.fillText('THE DEAL', W / 2, 90); g.font = font(54); g.textAlign = 'left'; g.fillText('HER RECIPE →', W * .08, H * .32); bar(g, W * .58, H * .22, W * .34, H * .14, 'NESTLÉ');
      g.fillText('ON THE BACK', W * .08, H * .45); if (u > .5) { g.fillText('SHE GETS →', W * .08, H * .56); g.fillStyle = '#c8302a'; g.font = font(64); g.textAlign = 'center'; g.fillText('FREE CHOCOLATE', W / 2, H * .66); g.fillText('FOR LIFE', W / 2, H * .75); } }
    if (m === 'chips') { g.fillText('NEW: CHOCOLATE CHIPS', W / 2, 90); g.fillStyle = '#c8302a'; g.strokeStyle = INK; g.lineWidth = 8; g.fillRect(W * .3, H * .2, W * .4, H * .5); g.strokeRect(W * .3, H * .2, W * .4, H * .5);
      g.fillStyle = '#fff'; g.font = font(50); g.fillText('MORSELS', W / 2, H * .36); g.fillStyle = '#3a2010'; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(W * (.38 + (i % 3) * .12), H * (.45 + Math.floor(i / 3) * .07)); g.lineTo(W * (.41 + (i % 3) * .12), H * (.39 + Math.floor(i / 3) * .07)); g.lineTo(W * (.44 + (i % 3) * .12), H * (.45 + Math.floor(i / 3) * .07)); g.fill(); }
      cookie(g, W * .2, H * .84, 60); cookie(g, W * .5, H * .84, 60); cookie(g, W * .8, H * .84, 60); } } });
  bd.position.set(...BOARD);
  let key = ''; const show = (mode, u = 1) => { const q = mode + Math.round(u * 40); if (q !== key) { key = q; bd.set({ mode, u }); } };
  lamp(S, 0, 3.1, -1.4, { kind: 'shade', intensity: 9, shadow: true });
  dust(S, [-4, 4, 0, 3.2, -3, 2], { n: 80, size: .03 });
  return { board: show, cookies: n => cookies.forEach((c, i) => (c.visible = i < n)), choc: v => (choc.visible = v) };
}
