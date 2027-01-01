// set.js — John Snow, Soho, London, Aug–Sept 1854. A street of shopfronts with the Broad Street pump (removable handle),
// the Lion Brewery further down, drifting "bad air" fog, and the parish board room with Snow's death map on the table.
import * as THREE from 'three';
import * as TX from './engine/tex.js';
import { stdMat, block } from './engine/world.js';
import { atmos, storefront, barrel, crate, lamp, room, dust } from './engine/town.js';
import { board, drawMap, newspaper } from './engine/info.js';
import { skyEnv } from './engine/elements.js';

export const H = () => 0, PUMP = [2, 0, 1.6], BREW = [18, 0], ROOM = [60, 0];

// the map: a street grid, BROAD ST, the pump at the centre and black death bars that pile up around it
const R = TX.rng(11), DOTS = [...Array(90)].map(() => { const a = R() * 7, r = Math.pow(R(), 1.6) * .42; return [.5 + Math.cos(a) * r * .9, .5 + Math.sin(a) * r * .7]; });
function soho(g, W, H, p) {
  g.strokeStyle = 'rgba(60,40,20,.55)'; g.lineWidth = 18;
  for (const v of [.18, .35, .5, .68, .84]) { g.beginPath(); g.moveTo(0, v * H + (v - .5) * 40); g.lineTo(W, v * H - (v - .5) * 30); g.stroke(); }
  for (const u of [.15, .33, .62, .82]) { g.beginPath(); g.moveTo(u * W, 0); g.lineTo(u * W + (u - .5) * 60, H); g.stroke(); }
  drawMap(g, W, H, 1, { labels: [['BROAD ST', .3, .47, 38], ['SOHO · 1854', .5, .06, 46]] });
  // brewery block (no bars)
  g.strokeStyle = '#1b1714'; g.lineWidth = 4; g.strokeRect(.64 * W, .37 * H, .14 * W, .1 * H); g.fillStyle = '#2a2018'; g.font = '900 24px "Inter Display"'; g.fillText('BREWERY', .71 * W, .43 * H);
  const n = Math.round(Math.min(1, p) * DOTS.length); g.fillStyle = '#1b1714';
  for (let i = 0; i < n; i++) { const [u, v] = DOTS[i]; if (u > .63 && u < .79 && v > .36 && v < .48) continue; g.fillRect(u * W - 9, v * H - 4, 18, 8); }
  g.fillStyle = '#2a6ac8'; g.beginPath(); g.arc(.5 * W, .5 * H, 16, 0, 7); g.fill(); g.fillStyle = '#1b1714'; g.font = '900 30px "Inter Display"'; g.fillText('PUMP', .5 * W, .5 * H + 50);
  if (p > 1) { g.strokeStyle = '#d8302a'; g.lineWidth = 10; g.beginPath(); g.arc(.5 * W, .5 * H, 60 + 140 * Math.min(1, p - 1), 0, 7 * Math.min(1, (p - 1) * 2)); g.stroke(); }
}

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  atmos(S, 'overcast', { fog: '#b8b0a0', fogD: .02 });
  const stone = stdMat('cobble', () => TX.canvas(256, 256, (c, W, Hh) => { c.fillStyle = '#6a645a'; c.fillRect(0, 0, W, Hh); for (let y = 0; y < Hh; y += 24) for (let x = (y / 24 % 2) * 16; x < W; x += 32) { c.fillStyle = ['#7a7468', '#827c70', '#726c62'][(x + y) % 3]; c.beginPath(); c.roundRect(x + 2, y + 2, 28, 20, 6); c.fill(); } }), { repeat: [40, 40] });
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(240, 240).rotateX(-Math.PI / 2), stone); gr.receiveShadow = true; S.scene.add(gr);
  const shops = [['BAKER', '#8a4a34'], ['TAILOR', '#4a5a6a'], ['CHEMIST', '#5a6a4a'], ['No. 40', '#7a6a54'], ['GROCER', '#6a3a3a'], ['LODGINGS', '#5a5048']];
  shops.forEach(([sign, wall], i) => storefront(S, H, -22 + i * 7.6, -6, { sign, wall, w: 7, seed: i + 2, lit: i % 2 === 0 }));
  storefront(S, H, BREW[0], BREW[1] - 6, { sign: 'LION BREWERY', wall: '#7a3a24', w: 9, seed: 9, lit: true });
  storefront(S, H, BREW[0] + 9, BREW[1] - 6, { sign: 'WORKHOUSE', wall: '#5a5a5a', w: 8, seed: 10 });
  for (const [x, z] of [[BREW[0] - 3, -1.8], [BREW[0] - 2.3, -2.2], [BREW[0] + 3, -1.9]]) barrel(S, x, 0, z, { col: '#6a4a2a' });
  crate(S, -9, 0, -1.8, { s: .6 }); crate(S, 9, 0, -1.6, { s: .7 });
  lamp(S, -2, 3.2, -2.4, { kind: 'lantern', intensity: 5 }); lamp(S, BREW[0], 3.2, -2.4, { kind: 'lantern', intensity: 6 });

  // the Broad Street pump: cast-iron column with a cap, spout and a swinging handle that can come off
  const iron = new THREE.MeshStandardMaterial({ color: '#2a3a44', metalness: .7, roughness: .35, envMap: skyEnv(S) });
  const pump = new THREE.Group(); pump.position.set(...PUMP); S.scene.add(pump);
  const base = block(.7, .2, .7, iron, 1); base.position.y = .1; pump.add(base);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(.16, .2, 1.7, 16), iron); col.position.y = 1.05; pump.add(col);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(.22, 16, 10, 0, 7, 0, Math.PI / 2), iron); cap.position.y = 1.9; pump.add(cap);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(.07, 10, 8), iron); knob.position.y = 2.15; pump.add(knob);
  const spout = new THREE.Mesh(new THREE.CylinderGeometry(.05, .06, .4, 10), iron); spout.rotation.x = Math.PI / 2.4; spout.position.set(0, .95, .3); pump.add(spout);
  const trough = block(.6, .18, .4, stdMat('stone2', () => TX.planks({ base: '#8a8478' })), 1); trough.position.set(0, .09, .6); pump.add(trough);
  const piv = new THREE.Group(); piv.position.set(.18, 1.55, 0); pump.add(piv);
  const hd = new THREE.Mesh(new THREE.CylinderGeometry(.03, .035, 1, 10), iron); hd.rotation.z = Math.PI / 2; hd.position.x = .5; piv.add(hd);
  const grip = new THREE.Mesh(new THREE.SphereGeometry(.06, 10, 8), iron); grip.position.x = 1; piv.add(grip);
  pump.traverse(o => { if (o.isMesh) o.castShadow = true; });

  // drifting "bad air": grey-green fog puffs low over the street
  const fT = TX.tex(TX.blob({ c0: 'rgba(255,255,255,.55)', c1: 'rgba(255,255,255,0)' }), { clamp: true }), FR = TX.rng(4);
  const fog = [...Array(16)].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: fT, color: '#a8b880', transparent: true, opacity: .42, depthWrite: false }));
    s.userData = [(FR() - .5) * 30, .6 + FR() * 1.4, -3 + FR() * 6, 3 + FR() * 3, FR() * 7]; s.visible = false; S.scene.add(s); return s; });

  // the board room: table, Snow's map lying on it, chairs
  const [rx, rz] = ROOM;
  room(S, { x: rx, z: rz, w: 9, d: 7, h: 3.8, paper: '#5a4a3a', paper2: '#4a3c30', wood: '#3a2a1c', floor: '#6a4a30', windows: 2 });
  const tw = stdMat('table', () => TX.planks({ base: '#5a3a24' }));
  const table = block(3, .08, 1.6, tw, 1); table.position.set(rx, .95, rz - 1); S.scene.add(table);
  for (const [dx, dz] of [[-1.4, -.7], [1.4, -.7], [-1.4, .7], [1.4, .7]]) { const l = block(.08, .95, .08, tw, 1); l.position.set(rx + dx, .47, rz - 1 + dz); S.scene.add(l); }
  const map = board(S, { w: .9, h: 1.2, px: 900, draw: soho }); map.rotation.x = -Math.PI / 2; map.position.set(rx, 1.0, rz - 1); 
  lamp(S, rx, 3.4, rz - 1, { kind: 'shade', intensity: 9, shadow: true });
  dust(S, [rx - 4, rx + 4, 0, 3.4, rz - 3, rz + 2], { n: 140, size: .03 });

  // slate by the brewery door: the number lives on the wall
  const slate = board(S, { w: 1.1, h: .85, paper: '#2a2e2c', glow: .25, draw: (g, W, Hh) => { g.fillStyle = '#f2ead8'; g.textAlign = 'center';
    g.font = '900 64px "Inter Display"'; g.fillText('WORKERS LOST', W / 2, Hh * .3); g.font = '900 300px "Inter Display"'; g.fillText('0', W / 2, Hh * .86); } });
  slate.position.set(BREW[0] + 1.75, 1.05, .5); slate.rotation.set(-.12, -.25, 0); slate.set(1);

  const paper1 = newspaper(S, { name: 'THE LONDON TIMES', headline: 'CHOLERA!', sub: 'HUNDREDS DEAD IN SOHO' });
  const paper2 = newspaper(S, { name: 'THE LONDON TIMES', headline: 'OUTBREAK OVER', sub: 'BOARD BLAMES “BAD AIR”' });
  paper1.visible = paper2.visible = false;

  return {
    map, paper1, paper2,
    handle(state, ang = 0) { piv.visible = state === 'on'; piv.rotation.z = ang; },
    fog(on, t = 0, cx = 0) { fog.forEach(s => { s.visible = on; if (!on) return; const [x, y, z, sz, ph] = s.userData; s.position.set(cx + x * .3 + Math.sin(t * .3 + ph) * 1.2, y + Math.sin(t * .5 + ph) * .2, z + 1); s.scale.setScalar(sz); }); },
  };
}
