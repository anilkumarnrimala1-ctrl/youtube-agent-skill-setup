// set.js — the Swiss Alps, 1941 (meadow, pines, a chalet, snowy peaks) and de Mestral's workshop (WS, x 40): microscope, the hooks-and-loops
// view board, the strip board, a year calendar, the VELOURS + CROCHET board and the NASA board.
import * as THREE from 'three';
import * as TX from './engine/tex.js';
import { stdMat, block } from './engine/world.js';
import { atmos, room, lamp, dust } from './engine/town.js';
import { board, calendar } from './engine/info.js';
import { mountains, trees, house, scatter } from './engine/scenery.js';

export const H = () => 0, CHALET = [0, 0, -6], WS = [40, 0, 0], SCOPE = [40.4, 1.0, -2.2], VIEW = [39.0, 1.95, -3.3], STRIP = [41.6, 1.95, -3.3], CAL = [40.4, 2.35, -3.3], WORDS = [39.0, 1.95, -3.29], NASA = [41.6, 1.95, -3.29];
const INK = '#1b1714', font = n => `900 ${n}px "Inter Display"`, clamp = x => Math.max(0, Math.min(1, x)), GRN = '#6a8a2a';
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .7, ...o });
function hook(g, x, y, s, a = 0) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, s); g.lineTo(0, -s * .3); g.arc(s * .3, -s * .3, s * .3, Math.PI, 0); g.lineTo(s * .6, 0); g.stroke(); g.restore(); }
function loop(g, x, y, s) { g.beginPath(); g.ellipse(x, y, s * .35, s * .6, 0, 0, 7); g.stroke(); }

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  atmos(S, 'noon', { fog: '#d6e6ee', fogD: .004 });
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), stdMat('meadow', () => TX.ground({ base: '#7aa84a' }), { repeat: [80, 80] })); gr.receiveShadow = true; S.scene.add(gr);
  mountains(S, { cx: 0, cz: -20, r0: 90, r1: 160, arc: [Math.PI * 1.1, Math.PI * 1.9], n: 18, h: [40, 90], seed: 4 });
  trees(S, H, scatter(40, [-30, 30, -28, -8], (x) => Math.abs(x) > 5, 7), { kind: 'pine', seed: 3 });
  trees(S, H, [[-7, -3], [7.5, -2], [-9, 2], [9, 3]], { kind: 'pine', seed: 6 });
  house(S, H, CHALET[0], CHALET[2], { w: 6, d: 5, h: 3.2, wall: 'planks', wallCol: '#a8703a', roof: '#5a4034', door: '#3a2414', seed: 2 });
  // burr bushes along the path
  const bm = M('#7a7a30'); for (const [x, z] of [[-3, -1], [3.2, -1.5], [-2.2, 2], [2.6, 1.6]]) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(.6, 1), M('#5a7a2a')); b.position.set(x, .4, z); b.scale.y = .7; S.scene.add(b);
    for (let i = 0; i < 8; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), bm); const a = i * .8; s.position.set(x + Math.cos(a) * .5, .55 + Math.sin(i) * .15, z + Math.sin(a) * .4); S.scene.add(s); } }
  // workshop
  const [wx, , wz] = WS; room(S, { x: wx, z: wz, w: 9, d: 7, h: 3.4, paper: '#d8ccb0', paper2: '#c8bca0', wood: '#6a4a2a', floor: '#8a6a48', windows: 2 });
  const bench = block(3.0, .08, 1.0, stdMat('wb', () => TX.planks({ base: '#9a6a40' })), 1); bench.position.set(wx, .95, -2.2); S.scene.add(bench);
  const cab = block(3.0, .9, .95, M('#6a4a2a'), 1); cab.position.set(wx, .45, -2.2); S.scene.add(cab);
  const brass = M('#c8a040', { metalness: .8, roughness: .3 }), scope = new THREE.Group(); scope.position.set(...SCOPE); S.scene.add(scope);
  const base = block(.3, .04, .24, M('#2a2a30'), 1); base.position.y = .02; scope.add(base);
  const post = block(.05, .34, .05, brass, 1); post.position.set(-.08, .2, 0); scope.add(post);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(.035, .045, .3, 12), brass); tube.position.set(.02, .3, 0); tube.rotation.z = -.35; scope.add(tube);
  const view = board(S, { w: 1.2, h: 1.1, px: 900, paper: '#f2ead8', draw: (g, W, Hh, p) => { g.fillStyle = INK; g.textAlign = 'center'; g.font = font(58); g.fillText('UNDER THE MICROSCOPE', W / 2, 74);
    g.fillStyle = '#e8f0d0'; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.arc(W / 2, Hh * .55, Hh * .37, 0, 7); g.fill(); g.stroke(); g.save(); g.beginPath(); g.arc(W / 2, Hh * .55, Hh * .36, 0, 7); g.clip();
    g.strokeStyle = GRN; g.lineWidth = 12; g.lineCap = 'round'; for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) hook(g, W * .22 + i * W * .09, Hh * .36 + j * Hh * .12, 34, (i + j) % 2 ? .3 : -.3);
    if (p > .5) { g.strokeStyle = '#8a5a3a'; g.lineWidth = 8; for (let i = 0; i < 8; i++) loop(g, W * .2 + i * W * .085, Hh * .78, 40); } g.restore();
    if (p > .5) { g.fillStyle = GRN; g.font = font(52); g.fillText('HOOKS', W * .2, Hh * .2); g.fillStyle = '#8a5a3a'; g.fillText('LOOPS', W * .8, Hh * .98); } } });
  view.position.set(...VIEW);
  const strip = board(S, { w: 1.2, h: 1.1, px: 900, paper: '#f2ead8', draw: (g, W, Hh, p) => { const gap = (1 - clamp(p)) * Hh * .25;
    g.fillStyle = '#3a5a9a'; g.strokeStyle = INK; g.lineWidth = 8; g.fillRect(W * .1, Hh * .2, W * .8, Hh * .16); g.strokeRect(W * .1, Hh * .2, W * .8, Hh * .16);
    g.strokeStyle = '#cfe0ff'; g.lineWidth = 7; for (let i = 0; i < 12; i++) hook(g, W * .14 + i * W * .063, Hh * .36 + 18, 24, Math.PI);
    g.fillStyle = '#c8302a'; g.fillRect(W * .1, Hh * .44 + gap, W * .8, Hh * .16); g.strokeStyle = INK; g.lineWidth = 8; g.strokeRect(W * .1, Hh * .44 + gap, W * .8, Hh * .16);
    g.strokeStyle = '#ffd0c8'; g.lineWidth = 6; for (let i = 0; i < 14; i++) loop(g, W * .13 + i * W * .055, Hh * .44 + gap - 6, 22);
    g.fillStyle = INK; g.font = font(60); g.textAlign = 'center'; g.fillText('HOOKS', W / 2, Hh * .14); g.fillText('LOOPS', W / 2, Hh * .72 + gap); if (p > .95) { g.fillStyle = '#2a8a3a'; g.font = font(80); g.fillText('RIIIP!', W / 2, Hh * .93); } } });
  strip.position.set(...STRIP);
  const words = board(S, { w: 1.2, h: 1.1, px: 900, paper: '#2a3a30', glow: .22, draw: (g, W, Hh, p) => { g.textAlign = 'center'; g.fillStyle = '#f2ead8'; g.font = font(110);
    g.fillText('VELours', W / 2, Hh * .28); g.fillText('CROchet', W / 2, Hh * .52); if (p > .5) { g.fillStyle = '#ffd36a'; g.font = font(150); g.fillText('VELCRO', W / 2, Hh * .86); } } });
  words.position.set(...WORDS); words.visible = false;
  const nasa = board(S, { w: 1.2, h: 1.1, px: 900, paper: '#0e1a3a', glow: .25, draw: (g, W, Hh, p) => { g.fillStyle = '#fff'; for (let i = 0; i < 40; i++) g.fillRect((i * 97) % W, (i * 53) % Hh, 5, 5);
    g.textAlign = 'center'; g.font = font(90); g.fillText(p > .5 ? 'SPACE' : 'PATENT', W / 2, 130); g.fillStyle = p > .5 ? '#ffd36a' : '#9ad8ff'; g.font = font(170); g.fillText(p > .5 ? 'NASA' : '1955', W / 2, Hh * .65); } });
  nasa.position.set(...NASA); nasa.visible = false;
  const cal = calendar(S, { label: 'YEAR', w: .5, h: .56, col: '#2a6a3a' }); cal.position.set(...CAL);
  lamp(S, wx, 3.1, -1.4, { kind: 'shade', intensity: 9, shadow: true });
  dust(S, [wx - 4, wx + 4, 0, 3.2, -3, 2], { n: 90, size: .03 });
  return { view: p => view.set(p), strip: p => strip.set(p), year: (n, prev, u) => cal.show(n, prev, u), cal: v => (cal.visible = v),
    late: v => { words.visible = nasa.visible = v; view.visible = strip.visible = !v; }, words: p => words.set(p), nasa: p => nasa.set(p) };
}
