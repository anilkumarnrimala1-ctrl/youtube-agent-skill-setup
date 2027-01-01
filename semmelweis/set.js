// set.js — Ignaz Semmelweis, Vienna General Hospital, 1847. The maternity ward (WARD) with iron beds, the chlorine
// basin and the deaths tally on the wall; the dissection room (MORGUE); the asylum cell (ASY); the 100-mothers chart.
import * as THREE from 'three';
import * as TX from './engine/tex.js';
import { stdMat, block } from './engine/world.js';
import { atmos, room, lamp, dust } from './engine/town.js';
import { board } from './engine/info.js';
import { skyEnv, tally } from './engine/elements.js';

export const WARD = [0, 0], MORGUE = [40, 0], ASY = [-40, 0];
const INK = '#1b1714';

// 100 mothers: p < .5 → 10 of them red (1 in 10), p ≥ .5 → 1 red (1 in 100)
function hundred(g, W, H, p) {
  g.fillStyle = '#2a2018'; g.textAlign = 'center'; g.font = '900 60px "Inter Display"'; g.fillText('100 MOTHERS', W / 2, 90);
  const red = p < .5 ? new Set([3, 17, 25, 38, 44, 52, 61, 77, 86, 93]) : new Set([52]), cs = (W - 120) / 10;
  for (let i = 0; i < 100; i++) { const x = 60 + (i % 10 + .5) * cs, y = 150 + (Math.floor(i / 10) + .5) * cs; g.fillStyle = red.has(i) ? '#d8302a' : '#5a6a7a';
    g.beginPath(); g.arc(x, y - cs * .16, cs * .16, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - cs * .26, y + cs * .32); g.quadraticCurveTo(x, y - cs * .14, x + cs * .26, y + cs * .32); g.fill(); }
  g.fillStyle = '#d8302a'; g.font = '900 96px "Inter Display"'; g.fillText(p < .5 ? '1 IN 10' : '1 IN 100', W / 2, H - 60);
}

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  atmos(S, 'interior');
  const sheet = new THREE.MeshStandardMaterial({ color: '#e8ecf0', roughness: .9 }), ironM = new THREE.MeshStandardMaterial({ color: '#3a3e44', metalness: .6, roughness: .4 });
  const bed = (x, z) => { const m = block(1, .25, 2, sheet, 1); m.position.set(x, .6, z); S.scene.add(m); const pil = block(.7, .14, .35, sheet, 1); pil.position.set(x, .78, z - .75); S.scene.add(pil);
    for (const [dx, dz, h] of [[-.5, -1, 1.2], [.5, -1, 1.2], [-.5, 1, .8], [.5, 1, .8]]) { const l = block(.05, h, .05, ironM, 1); l.position.set(x + dx, h / 2, z + dz); S.scene.add(l); }
    const hb = block(1.05, .05, .05, ironM, 1); hb.position.set(x, 1.18, z - 1); S.scene.add(hb); };

  // maternity ward: beds along the back, the basin by the door, tally on the wall
  const [wx, wz] = WARD;
  room(S, { x: wx, z: wz, w: 12, d: 8, h: 4.2, paper: '#d8d0b8', paper2: '#c8c0a8', wood: '#6a5a4a', floor: '#8a7a64', windows: 2 });
  for (const x of [-4.4, -2.2, 2.2, 4.4]) bed(wx + x, wz - 2.6);
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(.06, .08, .9, 10), ironM); stand.position.set(wx, .45, wz - 1); S.scene.add(stand);
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(.42, .3, .22, 24, 1, true), new THREE.MeshStandardMaterial({ color: '#f2f0ea', roughness: .3, side: THREE.DoubleSide, envMap: skyEnv(S) }));
  basin.position.set(wx, 1, wz - 1); S.scene.add(basin);
  const liquid = new THREE.Mesh(new THREE.CircleGeometry(.38, 24).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#c8e0d8', roughness: .05, metalness: .1, envMap: skyEnv(S) })); liquid.position.set(wx, 1.06, wz - 1); S.scene.add(liquid);
  const t1 = tally(S, { title: 'MOTHERS LOST', note: '1846', rows: [['DOCTORS', 11, '#d8302a'], ['MIDWIVES', 4, '#2a6ac8']], w: 1.8, h: 1.1 });
  t1.position.set(wx, 2.6, wz - 3.75);
  lamp(S, wx - 2, 3.9, wz - 1, { kind: 'lantern', intensity: 6 }); lamp(S, wx + 2.5, 3.9, wz - 1, { kind: 'lantern', intensity: 6 });
  dust(S, [wx - 5, wx + 5, 0, 4, wz - 3.5, wz + 2], { n: 160, size: .03 });
  const chart = board(S, { w: 1.1, h: 1.45, px: 900, draw: hundred }); chart.position.set(wx - 5.8, 1.9, wz + .5); chart.rotation.y = Math.PI / 2;

  // dissection room: dark stone, a slab with a sheeted body under a single lamp
  const [mx, mz] = MORGUE;
  room(S, { x: mx, z: mz, w: 8, d: 6, h: 3.6, paper: '#5a5a54', paper2: '#4a4a46', wood: '#3a3a36', floor: '#5a5a5a', windows: 1, sun: false });
  const slab = block(2.2, .9, 1, new THREE.MeshStandardMaterial({ color: '#8a8a84', roughness: .6 }), 1); slab.position.set(mx, .45, mz - 1.3); S.scene.add(slab);
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(.28, 1.4, 6, 12), sheet); body.rotation.z = Math.PI / 2; body.position.set(mx, 1.1, mz - 1.3); body.scale.set(1, 1, .7); S.scene.add(body);
  lamp(S, mx, 3.2, mz - 1.2, { kind: 'shade', intensity: 10, shadow: true });

  // asylum cell: bare walls, barred window, straw
  const [ax, az] = ASY;
  room(S, { x: ax, z: az, w: 6, d: 5, h: 3.4, paper: '#6a6a60', paper2: '#5e5e56', wood: '#4a4a44', floor: '#5a5048', windows: 1, sun: true, shaftCol: '#a0b8ff' });
  for (let i = -2; i <= 2; i++) { const bar = block(.05, 1.6, .05, ironM, 1); bar.position.set(ax + i * .25, 2, az - 2.3); S.scene.add(bar); }
  const straw = new THREE.Mesh(new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#b89a50', roughness: 1 })); straw.position.set(ax - .8, .02, az - 1.2); S.scene.add(straw);

  return { t1, chart, chlorine(on) { liquid.material.color.set(on ? '#b8e0a0' : '#c8e0d8'); } };
}
