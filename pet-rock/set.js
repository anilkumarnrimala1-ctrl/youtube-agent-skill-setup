// set.js — a California bar, 1975: the counter with a grey rock and a stack of PET ROCK boxes; one wall board that changes per shot
// (the box with air holes, the training manual, the sales counter).
import * as THREE from 'three';
import * as TX from './engine/tex.js';
import { block } from './engine/world.js';
import { atmos, room, lamp, dust } from './engine/town.js';
import { board } from './engine/info.js';

export const BAR = [1.6, 1.18, -1.3], BOARD = [-.95, 1.9, -3.0];
const INK = '#1b1714', font = n => `900 ${n}px "Inter Display"`, clamp = x => Math.max(0, Math.min(1, x));
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .7, ...o });
function rock(g, x, y, s) { g.fillStyle = '#9a9690'; g.strokeStyle = INK; g.lineWidth = s * .06; g.beginPath(); g.ellipse(x, y, s, s * .7, .1, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#b8b4ae'; g.beginPath(); g.ellipse(x - s * .3, y - s * .25, s * .3, s * .15, -.3, 0, 7); g.fill(); }
function boxArt(g, W, H, open) { g.fillStyle = '#e8c890'; g.strokeStyle = INK; g.lineWidth = 10; g.fillRect(W * .18, H * .3, W * .64, H * .5); g.strokeRect(W * .18, H * .3, W * .64, H * .5);
  g.fillStyle = INK; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(W * (.28 + i * .11), H * .4, 14, 0, 7); g.fill(); }
  g.fillStyle = '#c8302a'; g.font = font(70); g.textAlign = 'center'; g.fillText('THE PET ROCK', W / 2, H * .62); if (open) rock(g, W / 2, H * .24, 90); }

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  atmos(S, 'interior', { exp: 1.1 });
  room(S, { w: 9, d: 7, h: 3.4, paper: '#5a3a2a', paper2: '#4a2e22', wood: '#3a2414', floor: '#5a3a24', windows: 2, bar: true, shaftCol: '#ffcf90' });
  const rk = new THREE.Mesh(new THREE.DodecahedronGeometry(.09, 0), M('#9a9690', { roughness: 1 })); rk.scale.set(1.3, .8, 1); rk.position.set(BAR[0] + .5, BAR[1] + .07, BAR[2] + .1); S.scene.add(rk);
  const boxT = TX.canvas(128, 128, (g, W, H) => { g.fillStyle = '#e8c890'; g.fillRect(0, 0, W, H); g.fillStyle = '#1b1714'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(20 + i * 29, 30, 6, 0, 7); g.fill(); } g.fillStyle = '#c8302a'; g.font = '900 22px sans-serif'; g.textAlign = 'center'; g.fillText('PET ROCK', 64, 80); });
  const bm = new THREE.MeshStandardMaterial({ map: TX.tex ? TX.tex(boxT) : new THREE.CanvasTexture(boxT), roughness: .8 });
  const boxes = []; for (let i = 0; i < 9; i++) { const b = block(.22, .16, .16, bm, 1); b.position.set(BAR[0] - 1.1 + (i % 3) * .24, BAR[1] + .08 + Math.floor(i / 3) * .165, BAR[2] + .1); S.scene.add(b); boxes.push(b); }
  const bd = board(S, { w: 1.3, h: 1.1, px: 900, paper: '#f2ead8', draw: (g, W, H, p) => { const m = p.mode ?? 'box';
    if (m === 'box') { g.fillStyle = INK; g.textAlign = 'center'; g.font = font(60); g.fillText('A ROCK. IN A BOX.', W / 2, 80); boxArt(g, W, H, (p.u ?? 0) > .5); if ((p.u ?? 0) > .8) { g.fillStyle = '#2a6a3a'; g.font = font(56); g.fillText('WITH AIR HOLES', W / 2, H * .93); } }
    if (m === 'manual') { g.fillStyle = '#2a4a8a'; g.textAlign = 'center'; g.font = font(64); g.fillText('TRAINING MANUAL', W / 2, 90); g.fillStyle = INK; g.font = font(70); g.textAlign = 'left';
      const n = Math.round((p.u ?? 0) * 3); ['SIT', 'STAY', 'PLAY DEAD'].slice(0, n).forEach((s, i) => { g.fillText((i < 2 ? '✓ ' : '✓ ') + s, W * .14, H * (.36 + i * .2)); }); rock(g, W * .78, H * .7, 70); }
    if (m === 'count') { g.fillStyle = INK; g.textAlign = 'center'; g.font = font(64); g.fillText('ROCKS SOLD', W / 2, 100); g.fillStyle = '#c8302a'; g.font = font(150);
      const n = Math.round(clamp(p.u ?? 0) * 1000000); g.fillText(n.toLocaleString('en-US') + ((p.u ?? 0) >= 1 ? '+' : ''), W / 2, H * .6); if ((p.u ?? 0) >= 1) { g.fillStyle = '#2a6a3a'; g.font = font(64); g.fillText('IN ~6 MONTHS', W / 2, H * .86); } } } });
  bd.position.set(...BOARD);
  let key = ''; const show = (mode, u) => { const q = mode + Math.round(u * 60); if (q !== key) { key = q; bd.set({ mode, u }); } };
  lamp(S, 1.6, 3.1, -1.2, { kind: 'shade', intensity: 9, shadow: true });
  dust(S, [-4, 4, 0, 3.2, -3, 2], { n: 100, size: .03 });
  return { board: show, boxes: n => boxes.forEach((b, i) => (b.visible = i < n)), rock: v => (rk.visible = v) };
}
