// set.js — John Harrison and the longitude problem, 1714–1773. A sailing ship rolling on open sea (origin), Harrison's
// workshop (WS) with his brass sea clock, a YEAR calendar and a SECONDS LOST gauge, and the Board of Longitude room (BR)
// with the £20,000 prize notice. Two insert boards: the two-clocks idea, and the 1761 voyage to Jamaica.
import * as THREE from 'three';
import * as TX from './engine/tex.js';
import { stdMat, block } from './engine/world.js';
import { atmos, room, lamp, dust, barrel, crate } from './engine/town.js';
import { board, drawMap, dial, calendar } from './engine/info.js';
import { water, skyEnv } from './engine/elements.js';

export const WS = [220, 0], BR = [-220, 0];
const INK = '#1b1714';

function clockFace(g, cx, cy, r, h, m, label, col) {
  g.fillStyle = '#fbf8f0'; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.lineWidth = 6; g.beginPath(); g.moveTo(cx + Math.sin(a) * r * .8, cy - Math.cos(a) * r * .8); g.lineTo(cx + Math.sin(a) * r * .92, cy - Math.cos(a) * r * .92); g.stroke(); }
  const hand = (a, len, w) => { g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(a) * len, cy - Math.cos(a) * len); g.stroke(); };
  hand((h % 12 + m / 60) / 12 * Math.PI * 2, r * .5, 14); hand(m / 60 * Math.PI * 2, r * .75, 8);
  g.fillStyle = col; g.font = '900 64px "Inter Display"'; g.textAlign = 'center'; g.fillText(label, cx, cy + r + 80);
}
// the idea on one sheet: home clock (London 3:00), ship's noon, the gap = 45° west
function twoClocks(g, W, H, p) {
  g.fillStyle = '#2a2018'; g.font = '900 60px "Inter Display"'; g.textAlign = 'center'; g.fillText('TIME = LONGITUDE', W / 2, 90);
  if (p > 0) clockFace(g, W * .28, H * .27, 170, 3, 0, 'LONDON', '#2a6ac8');
  if (p > .35) clockFace(g, W * .72, H * .27, 170, 12, 0, 'SHIP NOON', '#d8302a');
  if (p > .7) { g.strokeStyle = '#d8302a'; g.lineWidth = 10; g.setLineDash([24, 16]); g.beginPath(); g.moveTo(W * .28, H * .45); g.lineTo(W * .72, H * .45); g.stroke(); g.setLineDash([]);
    g.fillStyle = INK; g.font = '900 72px "Inter Display"'; g.fillText('3 HOURS', W / 2, H * .7); g.fillText('= 45° WEST', W / 2, H * .79); }
}
// the 1761 voyage: Portsmouth → Jamaica, dashed route drawing itself
function voyage(g, W, H, p) {
  g.fillStyle = 'rgba(70,120,140,.35)'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#d8c490'; g.strokeStyle = 'rgba(60,40,20,.7)'; g.lineWidth = 4;
  const land = pts => { g.beginPath(); pts.forEach(([u, v], i) => i ? g.lineTo(u * W, v * H) : g.moveTo(u * W, v * H)); g.closePath(); g.fill(); g.stroke(); };
  land([[.78, .05], [.95, .08], [.98, .3], [.86, .34], [.8, .22]]);            // Britain/Europe
  land([[.0, .5], [.22, .42], [.3, .55], [.2, .7], [.05, .9], [0, .9]]);          // the Americas
  land([[.14, .74], [.24, .72], [.22, .77], [.13, .78]]);                         // Jamaica
  drawMap(g, W, H, p, { paths: [{ pts: [[.86, .25], [.6, .45], [.35, .68], [.2, .75]], dash: 16, w: 8, col: '#d8302a' }],
    labels: [['ATLANTIC', .55, .55, 56], ['ENGLAND', .86, .4, 36], ['JAMAICA', .2, .86, 40], ['1761', .5, .1, 72]] });
}

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  atmos(S, 'noon', { fog: '#a8c0d0', fogD: .006 });
  water(S, { x: 0, z: 0, w: 260, d: 260, y: 0, col: '#1e4a6a', speed: .03 });

  // the ship: long axis along x, bow at +x; the group rolls (rotation.x) and heaves
  const ship = new THREE.Group(); S.scene.add(ship);
  const wood = stdMat('hull', () => TX.planks({ base: '#5a3a22', n: 8 })), dark = stdMat('hull2', () => TX.planks({ base: '#3a2414', n: 8 }));
  const hull = block(12, 1.8, 3.4, wood, 2); hull.position.y = .3; ship.add(hull);
  const bow = new THREE.Mesh(new THREE.CylinderGeometry(0, 1.7, 3, 4, 1), wood); bow.rotation.z = -Math.PI / 2; bow.rotation.x = Math.PI / 4; bow.scale.set(1, 1, .75); bow.position.set(7.5, .5, 0); ship.add(bow);
  const stern = block(2.4, 1.4, 3.4, dark, 1); stern.position.set(-5, 1.9, 0); ship.add(stern);
  const deck = block(12, .1, 3.2, stdMat('deck', () => TX.planks({ base: '#a07a50', n: 6 })), 3); deck.position.y = 1.22; ship.add(deck);
  for (const z of [-1.65, 1.65]) { const r = block(12, .5, .12, dark, 1); r.position.set(0, 1.5, z); ship.add(r); }
  const sailM = new THREE.MeshStandardMaterial({ color: '#efe6cc', roughness: .9, side: THREE.DoubleSide });
  for (const [x, h] of [[-1.8, 10], [2.8, 11]]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.12, .16, h, 8), dark); m.position.set(x, 1.2 + h / 2, 0); ship.add(m);
    for (const [y, w, hh] of [[4.2, 4.4, 3], [7.6, 3.4, 2.4]]) { const sg = new THREE.PlaneGeometry(w, hh, 10, 1).rotateY(Math.PI / 2), pos = sg.attributes.position;
      for (let i = 0; i < pos.count; i++) pos.setX(i, .45 * Math.cos(pos.getZ(i) / w * Math.PI)); sg.computeVertexNormals();
      const s = new THREE.Mesh(sg, sailM); s.position.set(x + .1, 1.2 + y, 0); ship.add(s); const yard = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, w + .4, 6), dark); yard.rotation.x = Math.PI / 2; yard.position.set(x, 1.2 + y + hh / 2, 0); ship.add(yard); } }
  ship.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  const _v = new THREE.Vector3();

  // workshop
  const [wx, wz] = WS;
  room(S, { x: wx, z: wz, w: 9, d: 7, h: 3.6, paper: '#8a7a5a', paper2: '#7a6a4a', wood: '#4a3420', floor: '#7a5a3a', windows: 2 });
  const bw = stdMat('bench', () => TX.planks({ base: '#7a5434' }));
  const bench = block(3, .1, 1.1, bw, 1); bench.position.set(wx, .95, wz - 2.2); S.scene.add(bench);
  for (const [dx, dz] of [[-1.4, -.45], [1.4, -.45], [-1.4, .45], [1.4, .45]]) { const l = block(.1, .95, .1, bw, 1); l.position.set(wx + dx, .47, wz - 2.2 + dz); S.scene.add(l); }
  const brass = new THREE.MeshStandardMaterial({ color: '#c8a040', metalness: .85, roughness: .28, envMap: skyEnv(S) });
  const H1 = new THREE.Group(); const box = block(.6, .6, .5, brass, 1); H1.add(box);
  for (const s of [-1, 1]) { const ball = new THREE.Mesh(new THREE.SphereGeometry(.09, 14, 10), brass); ball.position.set(s * .2, .42, 0); H1.add(ball); }
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, .5, 8), brass); bar.rotation.z = Math.PI / 2; bar.position.y = .42; H1.add(bar);
  H1.position.set(wx - .7, 1.3, wz - 2.2); S.scene.add(H1); H1.traverse(o => { if (o.isMesh) o.castShadow = true; });
  const cal = calendar(S, { label: 'YEAR', w: .5, h: .56 }); cal.position.set(wx + 1.6, 2.1, wz - 3.3);
  const lost = dial(S, { min: 0, max: 60, unit: 'SECONDS', label: 'LOST AT SEA', r: .3, ticks: 4 }); lost.position.set(wx - 1.6, 2.15, wz - 3.25);
  lamp(S, wx, 3.3, wz - 1.6, { kind: 'shade', intensity: 9, shadow: true });
  dust(S, [wx - 4, wx + 4, 0, 3.4, wz - 3, wz + 2], { n: 160, size: .03 });
  crate(S, wx + 3.3, 0, wz - 2.6, { s: .7 });

  // Board of Longitude
  const [bx, bz] = BR;
  room(S, { x: bx, z: bz, w: 10, d: 7, h: 4.2, paper: '#3a4a6a', paper2: '#2e3e5a', wood: '#3a2414', floor: '#5a3a24', windows: 2 });
  const tw = stdMat('btable', () => TX.planks({ base: '#4a2a18' }));
  const table = block(4.2, .9, 1, tw, 1); table.position.set(bx, .45, bz - 1.6); S.scene.add(table);
  const prize = board(S, { w: 1.3, h: .9, px: 820, paper: '#efe2c0', draw: (g, W, H) => { g.fillStyle = INK; g.textAlign = 'center';
    g.font = '900 64px "Inter Display"'; g.fillText('LONGITUDE ACT', W / 2, 110); g.font = '700 40px "Inter Display"'; g.fillText('A REWARD OF', W / 2, 190);
    g.fillStyle = '#b8282a'; g.font = '900 210px "Inter Display"'; g.fillText('£20,000', W / 2, 400); g.fillStyle = INK; g.font = '900 56px "Inter Display"'; g.fillText('1714', W / 2, 500); } });
  prize.position.set(bx, 2.55, bz - 3.3); prize.set(1);
  lamp(S, bx, 3.8, bz - 1, { kind: 'shade', intensity: 8, shadow: true });

  // the two insert boards live on easels in the workshop corner, out of the other shots
  const idea = board(S, { w: 1.1, h: 1.5, px: 900, draw: twoClocks }); idea.position.set(wx - 3.4, 1.7, wz + 1.5); idea.rotation.y = Math.PI / 2;
  const route = board(S, { w: 1.1, h: 1.5, px: 900, draw: voyage }); route.position.set(wx + 3.4, 1.7, wz + 1.5); route.rotation.y = -Math.PI / 2;

  return { ship, H1, cal, lost, idea, route,
    // pose the ship for time t with roll amplitude a; returns deck(x, z) → world [x, y, z] of that deck spot
    shipAt(t, a = .04) { ship.rotation.x = Math.sin(t * .9) * a; ship.rotation.z = Math.sin(t * .6) * a * .3; ship.position.y = Math.sin(t * .7) * .12; ship.updateMatrixWorld();
      return (x, z) => ship.localToWorld(_v.set(x, 1.27, z)).toArray(); } };
}
