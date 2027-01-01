// set.js — Raytheon lab, 1945–47: the bench with a humming magnetron, a kernel pile that bursts into popcorn, an egg that bursts, the
// melting-candy-bar close-up board, the 1947 Radarange (a fridge-sized cabinet) with a size board, a year calendar, and today's counter microwave.
import * as THREE from 'three';
import * as TX from './engine/tex.js';
import { block } from './engine/world.js';
import { atmos, room, lamp, dust } from './engine/town.js';
import { board, calendar } from './engine/info.js';

export const BENCH = [0, 0, -2.2], MAG = [.55, 1.0, -2.3], CHOC = [-1.1, 1.95, -3.3], RADAR = [-2.7, 0, -2.6], SIZE = [-1.55, 2.25, -3.3], CAL = [1.7, 2.3, -3.3], KITCH = [2.9, 0, -2.6];
const INK = '#1b1714', font = n => `900 ${n}px "Inter Display"`, clamp = x => Math.max(0, Math.min(1, x));
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .6, ...o });

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  atmos(S, 'interior');
  room(S, { w: 9, d: 7, h: 3.4, paper: '#c8d4c8', paper2: '#b8c4b8', wood: '#4a5a5a', floor: '#7a7a72', windows: 2 });
  const bench = block(3.0, .08, 1.0, M('#e6e4dc', { roughness: .5 }), 1); bench.position.set(BENCH[0], .95, BENCH[2]); S.scene.add(bench);
  const cab = block(3.0, .9, .95, M('#5a6a6a', { roughness: .7 }), 1); cab.position.set(BENCH[0], .45, BENCH[2]); S.scene.add(cab);
  // the magnetron: a dark box, cooling fins, a horn, an orange glow that pulses when on
  const mag = new THREE.Group(); mag.position.set(...MAG); S.scene.add(mag);
  const metal = M('#4a4e56', { metalness: .7, roughness: .35 });
  const body = block(.5, .34, .36, metal, 1); body.position.y = .17; mag.add(body);
  for (let i = 0; i < 6; i++) { const f = block(.02, .3, .4, M('#8a8e96', { metalness: .8, roughness: .3 }), 1); f.position.set(-.2 + i * .08, .19, 0); mag.add(f); }
  const horn = new THREE.Mesh(new THREE.CylinderGeometry(.06, .13, .22, 4, 1, true), M('#b07040', { metalness: .8, roughness: .3, side: THREE.DoubleSide })); horn.rotation.z = Math.PI / 2; horn.position.set(-.36, .2, 0); mag.add(horn);
  const glowM = new THREE.MeshBasicMaterial({ color: '#ff9a40', transparent: true, opacity: 0 }); const gl = new THREE.Mesh(new THREE.SphereGeometry(.09, 12, 8), glowM); gl.position.set(-.48, .2, 0); mag.add(gl);
  // kernels → popcorn
  const R = TX.rng(8), pops = [], pm = M('#fff6dc', { roughness: 1 });
  for (let i = 0; i < 44; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(.028 + R() * .014, 0), pm); b.userData = { a: R() * 6.28, v: .6 + R() * .9, up: 1.6 + R() * 1.6, d: R() * .5 }; S.scene.add(b); pops.push(b); }
  const PX = MAG[0] - .75, PY = 1.0, PZ = MAG[2] + .15;
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(.12, .08, .08, 20, 1, true), M('#c8302a', { side: THREE.DoubleSide })); bowl.position.set(PX, 1.03, PZ); S.scene.add(bowl);
  // the egg and its splat
  const egg = new THREE.Mesh(new THREE.SphereGeometry(.05, 16, 12), M('#f4ead8')); egg.scale.y = 1.3; egg.position.set(MAG[0] - .45, 1.06, MAG[2] + .25); S.scene.add(egg);
  const splat = new THREE.Group(); splat.position.copy(egg.position); S.scene.add(splat);
  for (let i = 0; i < 9; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.04 + R() * .04, 10, 8), M(i < 2 ? '#f2b020' : '#fbf6ea', { roughness: .3 })); s.userData = { a: R() * 6.28, r: .05 + R() * .2, h: R() * .25 }; splat.add(s); }
  // the candy bar close-up: wrapper, then a drip
  const choc = board(S, { w: 1.0, h: 1.0, px: 800, paper: '#f2ead8', draw: (g, W, H, p) => { g.fillStyle = INK; g.textAlign = 'center'; g.font = font(60); g.fillText('HIS POCKET', W / 2, 80);
    g.fillStyle = '#5a6a8a'; g.strokeStyle = INK; g.lineWidth = 10; g.fillRect(W * .15, H * .2, W * .7, H * .5); g.strokeRect(W * .15, H * .2, W * .7, H * .5);
    const m = clamp(p); g.fillStyle = '#6a3a1a'; g.beginPath(); g.roundRect(W * .3, H * (.15 + m * .1), W * .4, H * (.22 - m * .08), 10); g.fill(); g.stroke();
    g.fillStyle = '#c8302a'; g.fillRect(W * .3, H * (.15 + m * .1), W * .4, H * .06);
    if (m > .2) { g.fillStyle = '#5a2e14'; for (const [x, l] of [[.36, .5], [.47, .7], [.6, .45]]) { const L = H * l * (m - .2) / .8 * .5; g.beginPath(); g.roundRect(W * x, H * .4, 28, L + 20, 14); g.fill(); g.beginPath(); g.arc(W * x + 14, H * .4 + L + 20, 22, 0, 7); g.fill(); } }
    if (m > .9) { g.fillStyle = '#c8302a'; g.font = font(80); g.fillText('GOO!', W / 2, H * .92); } } });
  choc.position.set(...CHOC);
  // the 1947 Radarange: a fridge-sized cabinet
  const rr = new THREE.Group(); rr.position.set(...RADAR); S.scene.add(rr);
  const cabM = M('#d8d8d0', { metalness: .3, roughness: .4 }), cb = block(.95, 1.8, .7, cabM, 1); cb.position.y = .9; rr.add(cb);
  const door = block(.6, .42, .02, M('#2a2a30', { metalness: .5, roughness: .2 }), 1); door.position.set(0, 1.15, .36); rr.add(door);
  for (let i = 0; i < 3; i++) { const k = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, .03, 14), M('#2a2a30')); k.rotation.x = Math.PI / 2; k.position.set(-.2 + i * .2, 1.55, .36); rr.add(k); }
  const plate = board(S, { w: .7, h: .16, px: 600, paper: '#c8302a', draw: (g, W, H) => { g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = font(100); g.fillText('RADARANGE', W / 2, H * .78); } });
  plate.position.set(RADAR[0], 1.7, RADAR[2] + .37); plate.set(1);
  const size = board(S, { w: .9, h: .7, px: 800, paper: '#f2ead8', draw: (g, W, H, p) => { g.fillStyle = INK; g.textAlign = 'center'; g.font = font(110); g.fillText('≈ 6 FT', W / 2, H * .38);
    if (p > .5) { g.fillStyle = '#c8302a'; g.fillText('750 LB', W / 2, H * .8); } } });
  size.position.set(...SIZE);
  const cal = calendar(S, { label: 'YEAR', w: .5, h: .56, col: '#c8302a' }); cal.position.set(...CAL);
  // today: a counter with a small microwave
  const kit = new THREE.Group(); kit.position.set(...KITCH); S.scene.add(kit);
  const ctr = block(1.4, .9, .65, M('#8a5a3a'), 1); ctr.position.y = .45; kit.add(ctr); const tp = block(1.45, .05, .7, M('#e8e4dc', { roughness: .3 }), 1); tp.position.y = .92; kit.add(tp);
  const mw = block(.55, .32, .38, M('#2a2a30', { metalness: .4, roughness: .3 }), 1); mw.position.set(.1, 1.11, 0); kit.add(mw);
  const win = block(.32, .22, .01, M('#ffcf70', { emissive: '#ff9a30', emissiveIntensity: .6 }), 1); win.position.set(.02, 1.11, .195); kit.add(win);
  lamp(S, 0, 3.1, -1.4, { kind: 'shade', intensity: 9, shadow: true });
  dust(S, [-4, 4, 0, 3.2, -3, 2], { n: 100, size: .03 });
  return {
    hum: (t, on) => { glowM.opacity = on ? .55 + .35 * Math.sin(t * 20) : 0; },
    pop: u => pops.forEach(b => { const { a, v, up, d } = b.userData, q = clamp((u - d) / (1 - d)); b.visible = u > 0;
      const tt = q * .9; b.position.set(PX + Math.cos(a) * v * tt, PY + .05 + (q > 0 ? up * tt - 4.9 * tt * tt * .7 : 0), PZ + Math.sin(a) * v * tt * .5); if (b.position.y < .99) b.position.y = .99 + (b.position.y < .5 ? 0 : 0); }),
    egg: u => { egg.visible = u < .5; splat.visible = u >= .5; const q = clamp((u - .5) * 3); splat.children.forEach(s => { const { a, r, h } = s.userData; s.position.set(Math.cos(a) * r * q, h * Math.sin(q * Math.PI) * .6, Math.sin(a) * r * q * .6); }); },
    choc: p => choc.set(p), size: p => size.set(p), year: (n, prev, u) => cal.show(n, prev, u), cal: v => (cal.visible = v),
  };
}
