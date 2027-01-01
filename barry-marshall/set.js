// set.js — Barry Marshall, Perth, 1984. The lab (LAB): bench, brass microscope, petri dishes, a DAY calendar and the
// stomach diagram board; the lecture hall (HALL) with the chalkboard that changes its mind; the Nobel newspaper.
import * as THREE from 'three';
import * as TX from './engine/tex.js';
import { stdMat, block } from './engine/world.js';
import { atmos, room, lamp, dust, crate } from './engine/town.js';
import { board, calendar, newspaper } from './engine/info.js';
import { skyEnv } from './engine/elements.js';

export const LAB = [0, 0], HALL = [40, 0];
const INK = '#1b1714';

// a stomach in section: acid pool, and spiral bacteria that appear (p 0…1) and wriggle (time from p's fraction)
const R = TX.rng(21), BUGS = [...Array(26)].map(() => [.28 + R() * .46, .4 + R() * .32, R() * 6]);
function stomach(g, W, H, p) {
  g.fillStyle = '#2a2018'; g.font = '900 64px "Inter Display"'; g.textAlign = 'center'; g.fillText('STOMACH', W / 2, 90);
  g.lineJoin = 'round'; g.fillStyle = '#e8a0a0'; g.strokeStyle = INK; g.lineWidth = 12;
  g.beginPath(); g.moveTo(W * .3, H * .14); g.bezierCurveTo(W * .32, H * .3, W * .12, H * .38, W * .2, H * .62); g.bezierCurveTo(W * .3, H * .86, W * .72, H * .9, W * .84, H * .7);
  g.bezierCurveTo(W * .92, H * .56, W * .82, H * .5, W * .74, H * .56); g.bezierCurveTo(W * .6, H * .66, W * .44, H * .56, W * .46, H * .4); g.bezierCurveTo(W * .48, H * .28, W * .44, H * .2, W * .42, H * .14); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = 'rgba(200,220,60,.55)'; g.beginPath(); g.ellipse(W * .48, H * .7, W * .26, H * .1, -.2, 0, 7); g.fill();
  g.fillStyle = '#5a6a10'; g.font = '900 42px "Inter Display"'; g.fillText('ACID', W * .45, H * .72);
  const n = Math.round(clamp01(p) * BUGS.length), tt = p * 40; g.strokeStyle = '#2a6a2a'; g.lineWidth = 8; g.lineCap = 'round';
  for (let i = 0; i < n; i++) { const [u, v, ph] = BUGS[i]; g.beginPath(); for (let s = 0; s <= 1; s += .1) g.lineTo(W * u + s * 46, H * v + Math.sin(s * 12 + tt + ph) * 9); g.stroke(); }
  if (p > .99) { g.fillStyle = '#2a6a2a'; g.font = '900 54px "Inter Display"'; g.fillText('H. PYLORI', W / 2, H * .96); }
}
const clamp01 = x => Math.max(0, Math.min(1, x));
function chalk(g, W, H, p) {
  g.fillStyle = '#f2ead8'; g.textAlign = 'center'; g.font = '900 96px "Inter Display"'; g.fillText('ULCERS =', W / 2, H * .3);
  g.font = '900 78px "Inter Display"'; g.fillText('STRESS + SPICY FOOD', W / 2, H * .5);
  if (p > .5) { g.strokeStyle = '#e8402a'; g.lineWidth = 14; g.beginPath(); g.moveTo(W * .08, H * .48); g.lineTo(W * .92, H * .44); g.stroke();
    g.fillStyle = '#ffd36a'; g.font = '900 110px "Inter Display"'; g.fillText('BACTERIA!', W / 2, H * .8); }
}

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  atmos(S, 'interior');
  const [lx, lz] = LAB;
  room(S, { x: lx, z: lz, w: 9, d: 7, h: 3.4, paper: '#d8dcd0', paper2: '#c8ccc0', wood: '#5a6a6a', floor: '#8a8a80', windows: 2 });
  const top = new THREE.MeshStandardMaterial({ color: '#e8e8e0', roughness: .5 }), steel = new THREE.MeshStandardMaterial({ color: '#b8bcc0', metalness: .7, roughness: .3, envMap: skyEnv(S) });
  const bench = block(3.4, .08, 1.1, top, 1); bench.position.set(lx, .95, lz - 2.2); S.scene.add(bench);
  const cab = block(3.4, .9, 1, new THREE.MeshStandardMaterial({ color: '#6a8a8a', roughness: .7 }), 1); cab.position.set(lx, .45, lz - 2.2); S.scene.add(cab);
  const scope = new THREE.Group(); const base = block(.36, .05, .28, steel, 1); scope.add(base);
  const arm = new THREE.Mesh(new THREE.TorusGeometry(.18, .035, 8, 16, Math.PI), new THREE.MeshStandardMaterial({ color: '#2a2a30', roughness: .4 })); arm.rotation.z = Math.PI / 2; arm.position.set(-.08, .25, 0); scope.add(arm);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(.04, .05, .36, 12), steel); tube.position.set(.04, .36, 0); tube.rotation.z = -.3; scope.add(tube);
  scope.position.set(lx + .9, 1.0, lz - 2.2); S.scene.add(scope);
  const agar = new THREE.MeshStandardMaterial({ color: '#d8c060', roughness: .4, transparent: true, opacity: .85 });
  for (let i = 0; i < 5; i++) { const d = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .025, 20), agar); d.position.set(lx - 1.3 + i * .22, 1.005, lz - 1.95); S.scene.add(d); }
  const flask = new THREE.Mesh(new THREE.SphereGeometry(.12, 16, 12), new THREE.MeshStandardMaterial({ color: '#9aa860', transparent: true, opacity: .7, roughness: .1 })); flask.position.set(lx - .2, 1.1, lz - 2.3); S.scene.add(flask);
  const cal = calendar(S, { label: 'DAY', w: .44, h: .5 }); cal.position.set(lx - 1.4, 2, lz - 3.3);
  const diag = board(S, { w: 1.1, h: 1.4, px: 900, draw: stomach }); diag.position.set(lx + 1.6, 2.05, lz - 3.3);
  lamp(S, lx, 3.1, lz - 1.6, { kind: 'shade', intensity: 9, shadow: true });
  dust(S, [lx - 4, lx + 4, 0, 3.2, lz - 3, lz + 2], { n: 120, size: .03 });
  crate(S, lx + 3.4, 0, lz - 2.5, { s: .6 });

  const [hx, hz] = HALL;
  room(S, { x: hx, z: hz, w: 11, d: 8, h: 4.4, paper: '#6a5a4a', paper2: '#5a4a3c', wood: '#3a2a1c', floor: '#6a4a30', windows: 2 });
  const cb = board(S, { w: 2.6, h: 1.4, px: 1100, paper: '#2a3a30', glow: .22, draw: chalk }); cb.position.set(hx, 2.4, hz - 3.75);
  const desk = block(2, 1, .7, stdMat('lect', () => TX.planks({ base: '#5a3a24' })), 1); desk.position.set(hx + 2.6, .5, hz - 2); S.scene.add(desk);
  lamp(S, hx, 4, hz - 1.5, { kind: 'shade', intensity: 9, shadow: true });

  const nobel = newspaper(S, { name: 'THE WEST AUSTRALIAN', headline: 'NOBEL PRIZE', sub: 'MARSHALL & WARREN · 2005' }); nobel.visible = false;
  return { cal, diag, cb, nobel };
}
