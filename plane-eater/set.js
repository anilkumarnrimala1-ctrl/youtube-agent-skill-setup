// set.js — a French fairground stage and the airfield beside it, 1966–1980: the MONSIEUR MANGETOUT stage (red curtain, a table with a bicycle,
// a shopping cart and a TV set), a Cessna 150 that disappears piece by piece, a plate of metal bits, an X-ray board, a brass plaque, a year calendar.
import * as THREE from 'three';
import * as TX from './engine/tex.js';
import { stdMat, block } from './engine/world.js';
import { atmos } from './engine/town.js';
import { trees } from './engine/scenery.js';
import { board, calendar } from './engine/info.js';

export const H = () => 0, STAGE = [-6, 0, -2], PLANE = [5, 0, -3], TABLE = [1.2, 0, 3.2], XRAY = [-1.5, 1.6, 2.5], PLAQUE = [0, 1.6, 4], CAL = [4.2, 1.5, -.4];
const INK = '#1b1714', font = n => `900 ${n}px "Inter Display"`;
const M = c => new THREE.MeshStandardMaterial({ color: c, roughness: .5, metalness: .2 });

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  atmos(S, 'noon', { fogD: .003 });
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), stdMat('grass', () => TX.ground({}), { repeat: [80, 80] })); gr.receiveShadow = true; S.scene.add(gr);
  const R = TX.rng(3), tr = []; for (let i = 0; i < 30; i++) tr.push([-40 + R() * 80, -14 - R() * 16, 1 + R()]); trees(S, H, tr, { kind: 'round', seed: 3 });
  // the stage
  const [sx, , sz] = STAGE, deck = block(6, .5, 3.5, stdMat('stg', () => TX.planks({ base: '#8a5a32' })), 1); deck.position.set(sx, .25, sz); deck.receiveShadow = deck.castShadow = true; S.scene.add(deck);
  const cur = block(6.4, 4.5, .2, new THREE.MeshStandardMaterial({ color: '#a8202a', roughness: .9 }), 1); cur.position.set(sx, 2.5, sz - 1.8); S.scene.add(cur);
  const sg = board(S, { w: 4.6, h: .8, px: 1200, paper: '#f2c430', draw: (g, W, H) => { g.fillStyle = INK; g.textAlign = 'center'; g.font = font(110); g.fillText('MONSIEUR MANGETOUT', W / 2, H * .72); } }); sg.position.set(sx, 4.4, sz - 1.65); sg.set(1);
  const tb = block(2.4, .06, .8, stdMat('tbl', () => TX.planks({ base: '#5a3a22' })), 1); tb.position.set(sx + .6, 1.3, sz); S.scene.add(tb);
  for (const [a, b] of [[-1.1, -.35], [1.1, -.35], [-1.1, .35], [1.1, .35]]) { const l = block(.06, .8, .06, M('#3a2a1c'), 1); l.position.set(sx + .6 + a, .9, sz + b); S.scene.add(l); }
  const Y = 1.33, menu = new THREE.Group(); menu.position.set(sx + .6, Y, sz + .1); menu.scale.setScalar(1.5); S.scene.add(menu);
  const bike = new THREE.Group(); bike.position.x = -.8; menu.add(bike); for (const x of [-.25, .25]) { const w = new THREE.Mesh(new THREE.TorusGeometry(.17, .02, 8, 24), M('#1b1714')); w.position.set(x, .19, 0); bike.add(w); }
  const fr = block(.5, .03, .03, M('#c8302a'), 1); fr.position.y = .3; bike.add(fr); const sp = block(.03, .2, .03, M('#c8302a'), 1); sp.position.set(-.05, .4, 0); bike.add(sp);
  const cart = new THREE.Group(); menu.add(cart); const wire = new THREE.MeshBasicMaterial({ color: '#e8eef4', wireframe: true }); const cb = new THREE.Mesh(new THREE.BoxGeometry(.45, .3, .35, 4, 3, 3), wire); cb.position.y = .25; cart.add(cb);
  const tv = new THREE.Group(); tv.position.x = .8; menu.add(tv); const tvb = block(.45, .38, .35, M('#c88a3a'), 1); tvb.position.y = .19; tv.add(tvb); const scr = block(.32, .26, .01, new THREE.MeshBasicMaterial({ color: '#7ab0c8' }), 1); scr.position.set(-.04, .2, .18); tv.add(scr);
  // Cessna 150: pieces in the order he eats them
  const pln = new THREE.Group(); pln.position.set(...PLANE); pln.rotation.y = -2.3; S.scene.add(pln); const wht = M('#f4f4f2'), red = M('#c8302a'), blk = M('#2a2a2e');
  const part = (geo, mat, x, y, z, rx = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); m.castShadow = true; pln.add(m); return m; };
  const P = [
    part(new THREE.BoxGeometry(.08, 1.6, .14), blk, 2.05, 1.05, 0),                                  // propeller
    part(new THREE.BoxGeometry(.9, 1.0, .06), red, -3.1, 1.6, 0),                                    // fin
    part(new THREE.BoxGeometry(.8, .05, 2.4), wht, -3.1, 1.15, 0),                                   // tailplane
    part(new THREE.BoxGeometry(1.1, .1, 4.6), wht, .3, 1.95, -2.5),                                  // left wing
    part(new THREE.BoxGeometry(1.1, .1, 4.6), wht, .3, 1.95, 2.5),                                   // right wing
    part(new THREE.CylinderGeometry(.18, .42, 3.2, 12), wht, -1.6, 1.15, 0, 0, Math.PI / 2),          // tail boom
    part(new THREE.BoxGeometry(2.6, 1.15, 1.1), wht, .7, 1.35, 0),                                   // cabin
    part(new THREE.BoxGeometry(2.62, .2, 1.12), red, .7, 1.05, 0),                                   // stripe
    ...[[1.6, 0], [0, -.7], [0, .7]].map(([x, z]) => part(new THREE.CylinderGeometry(.22, .22, .12, 16), blk, x, .22, z, Math.PI / 2)),   // wheels
  ];
  const win = block(.9, .45, 1.12, new THREE.MeshStandardMaterial({ color: '#4a7aa8', roughness: .1, metalness: .5 }), 1); win.position.set(1.0, 1.65, 0); P[6].attach(win);
  // the plate of bits and a jug of water
  const [tx, , tz] = TABLE, tt = block(1.2, .05, .7, stdMat('tbl', () => TX.planks({ base: '#5a3a22' })), 1); tt.position.set(tx, .78, tz); S.scene.add(tt);
  for (const [a, b] of [[-.55, -.3], [.55, -.3], [-.55, .3], [.55, .3]]) { const l = block(.05, .78, .05, M('#3a2a1c'), 1); l.position.set(tx + a, .39, tz + b); S.scene.add(l); }
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(.24, .2, .03, 24), M('#ffffff')); plate.position.set(tx - .15, .82, tz); S.scene.add(plate);
  const R2 = TX.rng(8); for (let i = 0; i < 30; i++) { const b = block(.03 + R2() * .04, .01, .03 + R2() * .03, i % 3 ? wht : red, 1); b.position.set(tx - .15 + (R2() - .5) * .3, .845, tz + (R2() - .5) * .3); b.rotation.y = R2() * 3; S.scene.add(b); }
  const jug = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, .26, 16), new THREE.MeshPhysicalMaterial({ color: '#cfe8f4', transparent: true, opacity: .5 })); jug.position.set(tx + .3, .94, tz); S.scene.add(jug);
  // X-ray, plaque, calendar
  const xr = board(S, { w: 1.1, h: 1.3, px: 800, paper: '#10161c', glow: .4, draw: (g, W, H) => { g.strokeStyle = '#cfe8f4'; g.lineWidth = 10; g.beginPath(); g.ellipse(W / 2, H * .5, W * .26, H * .2, -.4, 0, 7); g.stroke();
    g.lineWidth = 34; g.strokeStyle = '#7ad0ff'; g.beginPath(); g.ellipse(W / 2, H * .5, W * .2, H * .15, -.4, 0, 7); g.stroke(); g.fillStyle = '#ffe14a'; g.textAlign = 'center'; g.font = font(90); g.fillText('×2 THICK', W / 2, H * .88); g.fillStyle = '#cfe8f4'; g.font = font(54); g.fillText('STOMACH', W / 2, H * .13); } });
  xr.position.set(...XRAY); xr.set(1);
  const pq = board(S, { w: .9, h: .6, px: 700, paper: '#c8a040', glow: .2, draw: (g, W, H) => { g.strokeStyle = '#6a4a12'; g.lineWidth = 10; g.strokeRect(20, 20, W - 40, H - 40); g.fillStyle = '#3a2808'; g.textAlign = 'center'; g.font = font(64); g.fillText('GUINNESS', W / 2, H * .38); g.font = font(44); g.fillText('STRANGEST DIET', W / 2, H * .62); g.fillText('M. LOTITO', W / 2, H * .82); } });
  pq.position.set(...PLAQUE); pq.set(1);
  const cal = calendar(S, { label: 'YEAR', w: .5, h: .56, col: '#2a4a8a' }); cal.position.set(...CAL);
  const all = { xr, pq, cal }; for (const b of Object.values(all)) b.visible = false;
  return { show: (n, v) => (all[n].visible = v), eaten: p => P.forEach((m, i) => (m.visible = i >= Math.floor(p * P.length))), menu: n => [bike, cart, tv].forEach((m, i) => (m.visible = i >= n)), plaque: g => pq.position.copy(g), year: (n, prev, u) => cal.show(n, prev, u) };
}
