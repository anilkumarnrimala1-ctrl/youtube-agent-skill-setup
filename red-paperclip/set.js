// set.js — Kipling, Saskatchewan: a prairie street with a small house (the payoff) and an easel board that walks the 14-trade chain.
import * as THREE from 'three';
import * as TX from './engine/tex.js';
import { stdMat, block } from './engine/world.js';
import { atmos } from './engine/town.js';
import { board } from './engine/info.js';
import { trees, house } from './engine/scenery.js';

export const H = () => 0, HOUSE = [0, 0, -7], BOARD = [-2.6, 1.6, -1.2];
const INK = '#1b1714', font = n => `900 ${n}px "Inter Display"`;
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .7, ...o });
export const CHAIN = ['RED PAPERCLIP', 'FISH PEN', 'DOORKNOB', 'CAMPING STOVE', 'GENERATOR', 'PARTY KIT', 'SNOWMOBILE', 'TRIP TO YAHK, B.C.', 'TRUCK', 'RECORD DEAL', 'A YEAR OF RENT', 'AFTERNOON WITH ALICE COOPER', 'SNOW GLOBE', 'MOVIE ROLE', 'A HOUSE'];
const clip = (g, x, y, s) => { g.strokeStyle = '#d02a2a'; g.lineWidth = s * .12; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + s * .3, y + s * .9); g.lineTo(x + s * .3, y + s * .1); g.arc(x, y + s * .1, s * .3, 0, Math.PI, true);
  g.lineTo(x - s * .3, y + s * 1.1); g.arc(x, y + s * 1.1, s * .3, Math.PI, 0, true); g.lineTo(x + s * .3, y + s * .4); g.stroke(); };

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  atmos(S, 'noon', { fog: '#d8e4ea', fogD: .004 });
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), stdMat('prairie', () => TX.ground({ base: '#a8b860' }), { repeat: [80, 80] })); gr.receiveShadow = true; S.scene.add(gr);
  house(S, H, HOUSE[0], HOUSE[2], { w: 6, d: 5, h: 3.2, wallCol: '#f2e2b8', roof: '#4a6a8a', door: '#c8302a', seed: 3 });
  house(S, H, -10, -9, { w: 5, d: 5, h: 3, wallCol: '#d8e4f0', roof: '#6a4a3a', seed: 5 }); house(S, H, 10, -9, { w: 5, d: 5, h: 3, wallCol: '#e8d0c8', roof: '#3a4a3a', seed: 6 });
  trees(S, H, [[-5, -9], [5.5, -10], [-14, -14], [14, -13]], { seed: 8 });
  const sign = block(1.0, .5, .05, M('#f2ead8'), 1); sign.position.set(2.2, .8, -3.6); S.scene.add(sign); const post = block(.06, .8, .06, M('#6a4a2a'), 1); post.position.set(2.2, .4, -3.65); S.scene.add(post);
  const bd = board(S, { w: 1.3, h: 1.2, px: 900, paper: '#f2ead8', draw: (g, W, Hh, p) => { const n = p.n ?? 0; g.textAlign = 'center';
    g.fillStyle = '#c8302a'; g.font = font(60); g.fillText(n === 0 ? 'START' : `TRADE #${n}`, W / 2, 90);
    const item = CHAIN[n]; g.fillStyle = INK; const sz = Math.min(110, 1300 / item.length); g.font = font(sz); const words = item.split(' '); const lines = item.length > 14 ? [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')] : [item];
    lines.forEach((l, i) => g.fillText(l, W / 2, Hh * .3 + i * sz * 1.1)); if (n === 0) clip(g, W / 2, Hh * .37, 85);
    // chain of dots, filled up to n
    for (let i = 0; i < 15; i++) { const x = W * (.08 + i * .06), y = Hh * .72; g.fillStyle = i <= n ? (i === 14 ? '#2a8a3a' : '#c8302a') : '#d8d0c0'; g.beginPath(); g.arc(x, y, 18, 0, 7); g.fill(); }
    g.fillStyle = INK; g.font = font(44); g.fillText('RED PAPERCLIP → → → HOUSE', W / 2, Hh * .64); } });
  bd.position.set(...BOARD); bd.rotation.y = .5;
  const leg = block(.05, 1.6, .05, M('#6a4a2a'), 1); leg.position.set(BOARD[0], .8, BOARD[2] - .1); S.scene.add(leg);
  let key = -1; const show = n => { if (n !== key) { key = n; bd.set({ n }); } };
  return { board: show };
}
