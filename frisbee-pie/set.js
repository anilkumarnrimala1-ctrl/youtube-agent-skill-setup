// set.js — a college lawn (Connecticut): grass, trees, a brick hall; flying pie tins / a plastic disc; a mode board on an easel.
import * as THREE from 'three';
import * as TX from './engine/tex.js';
import { stdMat, block } from './engine/world.js';
import { atmos } from './engine/town.js';
import { board } from './engine/info.js';
import { trees, house, scatter } from './engine/scenery.js';

export const H = () => 0, LAWN = [0, 0, 0], BOARD = [-3.2, 1.6, -1.5];
const INK = '#1b1714', font = n => `900 ${n}px "Inter Display"`;
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .7, ...o });
const tin = (g, x, y, r, col = '#c8c8d0') => { g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = r * .07; g.beginPath(); g.ellipse(x, y, r, r * .35, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(x, y, r * .7, r * .22, 0, 0, 7); g.stroke(); };

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  atmos(S, 'noon', { fog: '#d6e6ee', fogD: .004 });
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), stdMat('lawn', () => TX.ground({ base: '#6aa83a' }), { repeat: [80, 80] })); gr.receiveShadow = true; S.scene.add(gr);
  house(S, H, 0, -14, { w: 16, d: 6, h: 7, wall: 'stone', wallCol: '#a8503a', roof: '#4a4a52', door: '#3a2414', chimney: false, seed: 4 });
  trees(S, H, scatter(30, [-30, 30, -30, -9], x => Math.abs(x) > 9, 4), { seed: 2 });
  trees(S, H, [[-6, -4], [6.5, -5], [-8, 3], [8, 2]], { seed: 7 });
  // flying object: pie tin (metal) or plastic disc
  const tinM = M('#c8c8d0', { metalness: .8, roughness: .3 }), plasM = M('#e84a2a', { roughness: .4 });
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(.22, .19, .04, 24), tinM); disc.castShadow = true; S.scene.add(disc);
  const bd = board(S, { w: 1.3, h: 1.2, px: 900, paper: '#f2ead8', draw: (g, W, Hh, p) => { const m = p.mode ?? 'pie', u = p.u ?? 1; g.textAlign = 'center'; g.fillStyle = INK; g.font = font(62);
    if (m === 'pie') { g.fillText('FRISBIE PIE CO.', W / 2, 100); g.font = font(46); g.fillText('BRIDGEPORT, CONNECTICUT', W / 2, 165); g.fillStyle = '#d8a050'; g.beginPath(); g.ellipse(W / 2, Hh * .5, W * .3, W * .1, 0, Math.PI, 0); g.fill();
      tin(g, W / 2, Hh * .55, W * .32); }
    if (m === 'plastic') { g.fillText('1948: PLASTIC DISC', W / 2, 100); tin(g, W / 2, Hh * .5, W * .34, '#e84a2a'); g.font = font(56); g.fillStyle = INK; g.fillText('FRED MORRISON', W / 2, Hh * .76); }
    if (m === 'wham') { g.fillStyle = '#c8302a'; g.font = font(110); g.fillText('WHAM-O', W / 2, 150); g.fillStyle = INK; g.font = font(60); g.fillText('1957', W / 2, 240);
      g.fillText(u > .5 ? 'FRISBIE → FRISBEE' : 'BUYS THE DESIGN', W / 2, Hh * .55); if (u > .5) { g.fillStyle = '#c8302a'; g.font = font(70); g.fillText('(TWO E’S)', W / 2, Hh * .72); } } } });
  bd.position.set(...BOARD); bd.rotation.y = .5;
  const leg = block(.05, 1.6, .05, M('#6a4a2a'), 1); leg.position.set(BOARD[0], .8, BOARD[2] - .1); S.scene.add(leg);
  let key = ''; const show = (mode, u = 1) => { const q = mode + Math.round(u * 40); if (q !== key) { key = q; bd.set({ mode, u }); } };
  return { board: show, fly: (x, y, z, rot, plastic) => { disc.visible = y > 0; disc.position.set(x, y, z); disc.rotation.set(.7, rot, .1); disc.material = plastic ? plasM : tinM; } };
}
