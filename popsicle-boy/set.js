// set.js — Frank Epperson's porch, San Francisco Bay Area, 1905: a clapboard house with a porch, the little table
// where the soda cup stands overnight (cup → frozen block on a stick), a porch thermometer, the street with
// neighbours' houses, and the 1923 patent sheet.
import * as THREE from 'three';
import * as TX from './engine/tex.js';
import { stdMat, block } from './engine/world.js';
import { mountains, trees, house, bushes } from './engine/scenery.js';
import { atmos, lamp } from './engine/town.js';
import { board, dial, calendar } from './engine/info.js';
import { skyEnv } from './engine/elements.js';

export const H = () => 0, PY = .4, CUP = [1.2, PY + .62, .2];
const INK = '#1b1714', font = n => `900 ${n}px "Inter Display"`;
function patent(g, W, H2) {
  g.fillStyle = INK; g.textAlign = 'center'; g.font = font(70); g.fillText('UNITED STATES', W / 2, 110); g.fillText('PATENT', W / 2, 190);
  g.fillStyle = '#c8302a'; g.font = font(150); g.fillText('EPSICLE', W / 2, H2 * .5);
  g.fillStyle = INK; g.font = font(54); g.fillText('FROZEN CONFECTION ON A STICK', W / 2, H2 * .64);
  g.font = font(80); g.fillText('1923', W / 2, H2 * .82); g.strokeStyle = '#c8302a'; g.lineWidth = 10; g.beginPath(); g.arc(W * .82, H2 * .82, 70, 0, 7); g.stroke();
}

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  atmos(S, 'golden', { fog: '#e8c8a0', fogD: .006 });
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), stdMat('grass', () => TX.ground({}), { repeat: [80, 80] })); gr.receiveShadow = true; S.scene.add(gr);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(300, 6).rotateX(-Math.PI / 2), stdMat('road', () => TX.ground({ cols: ['#a8906a', '#b8a078', '#9a8460', '#c0a880'] }), { repeat: [60, 2] })); road.position.set(0, .01, 9); road.receiveShadow = true; S.scene.add(road);
  mountains(S, { r0: 200, r1: 320, n: 26, h: [16, 40], snow: false, cols: ['#7a9a7a', '#8aa884', '#6a8a6a'] });
  house(S, H, 0, -4, { w: 8, d: 6, h: 3.8, wall: 'planks', wallCol: '#e8dcc0', roof: '#5a6a8a', seed: 4 });
  house(S, H, -11, -5, { w: 7, d: 6, h: 3.6, wall: 'planks', wallCol: '#c8a0a0', roof: '#6a4a3a', seed: 5 });
  house(S, H, 11, -5, { w: 7, d: 6, h: 4.2, wall: 'planks', wallCol: '#a8c0a8', roof: '#7a3a2a', seed: 6 });
  house(S, H, -6, 17, { w: 7, d: 6, h: 3.8, wall: 'planks', wallCol: '#e8d090', roof: '#5a4a3a', ry: Math.PI, seed: 7 });
  house(S, H, 7, 17, { w: 7, d: 6, h: 3.6, wall: 'planks', wallCol: '#b8c8d8', roof: '#6a3a3a', ry: Math.PI, seed: 8 });
  trees(S, H, [[-5.5, 4, 1.2], [5.5, 4.5, 1.3], [-16, 2, 1.5], [16, 3, 1.4], [0, 22, 1.6]], { kind: 'round', seed: 4 });
  bushes(S, H, [[-3, 1.8], [3.6, 1.8], [-8, 2], [8, 2]]);
  // porch: deck, steps, posts, rail, roof
  const wood = stdMat('porch', () => TX.planks({ base: '#9a7048' })), white = new THREE.MeshStandardMaterial({ color: '#f2ece0', roughness: .8 });
  const deck = block(7, PY, 2.4, wood, 2); deck.position.set(0, PY / 2, .2); S.scene.add(deck);
  for (let i = 0; i < 2; i++) { const st = block(1.4, PY / 2, .35, wood, 1); st.position.set(-2.2, PY / 4 + i * 0, 1.55 + .35 * (1 - i)); st.scale.y = (i + 1) / 2 * 2; st.position.y = (i + 1) * PY / 4; S.scene.add(st); }
  for (const x of [-3.4, -1.4, 1.6, 3.4]) { const p = block(.14, 2.6, .14, white, 1); p.position.set(x, PY + 1.3, 1.3); S.scene.add(p); }
  const rail = block(4.8, .08, .08, white, 1); rail.position.set(1, PY + .85, 1.32); S.scene.add(rail);
  for (let x = -1.3; x < 3.4; x += .25) { const b = block(.04, .8, .04, white, 1); b.position.set(x, PY + .45, 1.32); S.scene.add(b); }
  const proof = block(7.4, .12, 2.8, new THREE.MeshStandardMaterial({ color: '#5a6a8a', roughness: .8 }), 1); proof.position.set(0, PY + 2.66, .3); S.scene.add(proof);
  const door = block(1, 2.1, .06, new THREE.MeshStandardMaterial({ color: '#6a3e22', roughness: .7 }), 1); door.position.set(-.4, PY + 1.05, -.99); S.scene.add(door);
  for (const x of [-2.4, 1.8]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.2), new THREE.MeshBasicMaterial({ color: '#ffe2a0' })); w.position.set(x, PY + 1.5, -.98); S.scene.add(w);
    const f = block(1.26, 1.36, .05, white, 1); f.position.set(x, PY + 1.5, -1.0); S.scene.add(f); }
  // the little table and the cup
  const table = new THREE.Group(); table.position.set(CUP[0], PY, CUP[2]); S.scene.add(table);
  const tt = new THREE.Mesh(new THREE.CylinderGeometry(.32, .32, .05, 24), new THREE.MeshStandardMaterial({ color: '#7a4a2a', roughness: .5 })); tt.position.y = .6; table.add(tt);
  const tl = new THREE.Mesh(new THREE.CylinderGeometry(.04, .06, .6, 10), tt.material); tl.position.y = .3; table.add(tl);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(.075, .065, .2, 20, 1, true), new THREE.MeshStandardMaterial({ color: '#dff0f8', transparent: true, opacity: .4, roughness: .05, side: THREE.DoubleSide, envMap: skyEnv(S) }));
  glass.position.y = .73; table.add(glass);
  const soda = new THREE.Mesh(new THREE.CylinderGeometry(.068, .06, .15, 20), new THREE.MeshStandardMaterial({ color: '#f07a2a', transparent: true, opacity: .8, roughness: .1 })); soda.position.y = .71; table.add(soda);
  const ice = new THREE.Mesh(new THREE.CylinderGeometry(.07, .062, .17, 20), new THREE.MeshStandardMaterial({ color: '#f39a5a', roughness: .5, emissive: '#ffd0a0', emissiveIntensity: .25 })); ice.position.y = .72; table.add(ice);
  const frost = []; for (let i = 0; i < 10; i++) { const f = new THREE.Mesh(new THREE.OctahedronGeometry(.018), new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#dff', emissiveIntensity: .4 })); f.position.set(Math.cos(i * 2.4) * .07, .66 + (i % 5) * .03, Math.sin(i * 2.4) * .07); table.add(f); frost.push(f); }
  const stick = block(.02, .26, .008, new THREE.MeshStandardMaterial({ color: '#d8b07a', roughness: .8 }), 1); stick.position.set(.015, .88, 0); stick.rotation.z = -.12; table.add(stick);
  table.traverse(o => { if (o.isMesh) o.castShadow = true; });
  // thermometer on the porch post, the year calendar by the door, the patent sheet
  const th = dial(S, { min: 20, max: 70, unit: '°F', red: [20, 32], label: 'TEMP' }); th.position.set(1.6, PY + 1.7, 1.39);
  const cal = calendar(S, { label: 'YEAR', w: .5, h: .5 }); cal.position.set(.6, PY + 1.6, -.95); cal.show(1905);
  const pat = board(S, { w: 1.1, h: 1.4, px: 900, paper: '#f2ead2', draw: patent }); pat.position.set(-1.9, PY + 1.6, -.93); pat.set(1);
  lamp(S, .2, PY + 2.5, .6, { kind: 'lantern', intensity: 8 });
  return { pat, th, cal, freeze(on, gone = false) { soda.visible = glass.visible = !on && !gone; ice.visible = on && !gone; stick.visible = !gone; frost.forEach(f => f.visible = on && !gone); }, table };
}
