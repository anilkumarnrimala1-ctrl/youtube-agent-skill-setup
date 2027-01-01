// set.js — the 3M lab, 1968–1980: a bench with a glue pot, the peel-test board, the wall of yellow notes, the choir book board, a year calendar and the 1980 shop shelf.
import * as THREE from 'three';
import * as TX from './engine/tex.js';
import { block } from './engine/world.js';
import { atmos, room, lamp, dust } from './engine/town.js';
import { board, calendar } from './engine/info.js';

export const BENCH = [0, 0, -2.2], WALL = [-2.6, 1.9, -3.25], TEST = [1.5, 1.95, -3.25], BOOK = [2.6, 1.95, -1.2], SHELF = [-2.6, 1.9, -3.24], CAL = [-.4, 2.3, -3.3];
const INK = '#1b1714', font = n => `900 ${n}px "Inter Display"`, YEL = '#ffe45a';
const clamp = x => Math.max(0, Math.min(1, x));
function note(g, x, y, s, rot, col = YEL) { g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = s * .06; g.fillRect(-s / 2, -s / 2, s, s); g.strokeRect(-s / 2, -s / 2, s, s);
  g.strokeStyle = 'rgba(40,40,80,.5)'; g.lineWidth = s * .04; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-s * .35, -s * .2 + i * s * .2); g.lineTo(s * (.2 + .1 * (i % 2)), -s * .2 + i * s * .2); g.stroke(); } g.restore(); }
const R = TX.rng(4), SPOTS = [...Array(40)].map(() => [.08 + R() * .84, .1 + R() * .8, (R() - .5) * .5, ['#ffe45a', '#ff9ac0', '#9ad8ff', '#b8f08a'][Math.floor(R() * 4)]]);

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  atmos(S, 'interior');
  room(S, { w: 9, d: 7, h: 3.4, paper: '#dcd8c8', paper2: '#ccc8b8', wood: '#5a6a7a', floor: '#8a8478', windows: 2 });
  const top = new THREE.MeshStandardMaterial({ color: '#eceae0', roughness: .5 });
  const bench = block(3.2, .08, 1.0, top, 1); bench.position.set(BENCH[0], .95, BENCH[2]); S.scene.add(bench);
  const cab = block(3.2, .9, .95, new THREE.MeshStandardMaterial({ color: '#7a8a9a', roughness: .7 }), 1); cab.position.set(BENCH[0], .45, BENCH[2]); S.scene.add(cab);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, .16, 20), new THREE.MeshStandardMaterial({ color: '#c8ccd2', metalness: .6, roughness: .3 })); pot.position.set(BENCH[0] - .3, 1.07, BENCH[2] + .1); S.scene.add(pot);
  const goo = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .02, 20), new THREE.MeshStandardMaterial({ color: '#f4f0d8', roughness: .2 })); goo.position.set(BENCH[0] - .3, 1.15, BENCH[2] + .1); S.scene.add(goo);
  for (let i = 0; i < 4; i++) { const j = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .14, 12), new THREE.MeshStandardMaterial({ color: ['#c8a060', '#a0c0d0', '#d0a0a0', '#b0d0a0'][i], transparent: true, opacity: .8 })); j.position.set(BENCH[0] + .4 + i * .18, 1.06, BENCH[2] - .2); S.scene.add(j); }
  // the wall of notes (p = share of notes stuck)
  const wall = board(S, { w: 1.5, h: 1.2, px: 900, paper: '#f2ead8', draw: (g, W, H, p) => { const n = Math.round(clamp(p) * SPOTS.length); for (let i = 0; i < n; i++) { const [u, v, r, c] = SPOTS[i]; note(g, u * W, v * H, 120, r, c); } } });
  wall.position.set(...WALL);
  // peel test: a sheet of paper on a strip of glue; p 0….5 stuck, .5…1 lifts off, the board stays clean
  const test = board(S, { w: 1.2, h: 1.0, px: 900, paper: '#f2ead8', draw: (g, W, H, p) => { g.fillStyle = INK; g.textAlign = 'center'; g.font = font(64); g.fillText('GLUE TEST', W / 2, 90);
    const lift = clamp((p - .3) / .5); g.save(); g.translate(W * .3, H * .3); g.transform(1, 0, 0, 1 - lift * .7, 0, 0); g.rotate(-lift * .5);
    g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 8; g.fillRect(0, 0, W * .4, H * .5); g.strokeRect(0, 0, W * .4, H * .5); g.restore();
    if (p > .85) { g.fillStyle = '#2a8a3a'; g.font = font(70); g.fillText('NO MARK ✓', W / 2, H * .92); } } });
  test.position.set(...TEST);
  // the choir book (p 0….5 slips fall out, .5…1 a yellow note stays put)
  const book = board(S, { w: .9, h: 1.0, px: 800, paper: '#e8dcc0', draw: (g, W, H, p) => { g.fillStyle = '#5a1f2a'; g.strokeStyle = INK; g.lineWidth = 10; g.fillRect(W * .15, H * .2, W * .7, H * .6); g.strokeRect(W * .15, H * .2, W * .7, H * .6);
    g.fillStyle = '#f2c430'; g.font = font(46); g.textAlign = 'center'; g.fillText('HYMNS', W / 2, H * .52);
    if (p < .5) { for (let i = 0; i < 3; i++) { const f = clamp(p * 2 * 1.4 - i * .2); g.save(); g.translate(W * (.35 + i * .15), H * .2 + f * H * .7); g.rotate(f * (i - 1) * 1.2); g.fillStyle = '#fff'; g.fillRect(-14, -60, 28, 120); g.strokeRect(-14, -60, 28, 120); g.restore(); } }
    else { g.save(); g.translate(W * .5, H * .16); note(g, 0, 0, 110, -.08); g.restore(); if (p > .8) { g.fillStyle = '#2a8a3a'; g.font = font(60); g.fillText('IT STAYS', W / 2, H * .93); } } } });
  book.position.set(...BOOK); book.rotation.y = -.5;
  // 1980 shelf of packs
  const shelf = board(S, { w: 1.5, h: 1.2, px: 900, paper: '#2a4a7a', glow: .2, draw: (g, W, H, p) => { g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = font(76); g.fillText('NEW! POST-IT NOTES', W / 2, 100);
    for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) note(g, W * (.17 + i * .22), H * (.42 + r * .32), 150, 0, ['#ffe45a', '#ff9ac0', '#9ad8ff', '#b8f08a'][(i + r) % 4]); } });
  shelf.position.set(...SHELF); shelf.visible = false;
  const cal = calendar(S, { label: 'YEAR', w: .5, h: .56, col: '#2a4a7a' }); cal.position.set(...CAL);
  lamp(S, 0, 3.1, -1.4, { kind: 'shade', intensity: 9, shadow: true });
  dust(S, [-4, 4, 0, 3.2, -3, 2], { n: 100, size: .03 });
  return { wall: p => wall.set(p), test: p => test.set(p), book: p => book.set(p), year: (n, prev, u) => cal.show(n, prev, u),
    shelf: v => { shelf.visible = v; wall.visible = !v; if (v) shelf.set(1); }, cal: v => (cal.visible = v) };
}
