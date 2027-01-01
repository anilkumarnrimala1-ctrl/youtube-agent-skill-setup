// set.js — The Great Stink, London, summer 1858. The Thames (brown water, rising fumes) below a stone embankment with
// Parliament across the river; a committee room with lime-soaked curtains and Bazalgette's sewer map on an easel;
// a brick trench where a small sewer tunnel is replaced by one twice the size; a pumping-station gauge.
import * as THREE from 'three';
import * as TX from './engine/tex.js';
import { stdMat, block } from './engine/world.js';
import { atmos, room, lamp, dust, barrel, crate } from './engine/town.js';
import { board, drawMap, dial, newspaper } from './engine/info.js';
import { water } from './engine/elements.js';
import { mountains } from './engine/scenery.js';

export const ROOM = [60, 30], TUN = [-60, 30];

// Bazalgette's map: the river across the middle, three intercepting sewers each side drawing themselves toward the outfalls
function sewers(g, W, H, p) {
  g.fillStyle = 'rgba(90,120,130,.45)'; g.beginPath(); g.moveTo(0, H * .5); for (let x = 0; x <= W; x += 20) g.lineTo(x, H * (.5 + Math.sin(x / W * 6) * .05)); for (let x = W; x >= 0; x -= 20) g.lineTo(x, H * (.56 + Math.sin(x / W * 6) * .05)); g.fill();
  const lines = [.18, .3, .42].map((v, i) => ({ pts: [[.08, v], [.5, v + .04], [.94, v + .1]], col: '#8a3a22', w: 12 - i * 2, from: i * .12, to: .6 + i * .12 }))
    .concat([.68, .8].map((v, i) => ({ pts: [[.06, v], [.5, v - .03], [.94, v - .14]], col: '#8a3a22', w: 10 - i * 2, from: .2 + i * .12, to: .7 + i * .12 })));
  drawMap(g, W, H, p, { paths: lines, labels: [['RIVER THAMES', .5, .535, 34], ['82 MILES', .5, .08, 72], ['OUTFALL', .88, .94, 30]] });
}

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  atmos(S, 'golden', { fog: '#c8b878', fogD: .008, horizon: '#e8c890' });
  const pave = stdMat('pave', () => TX.stone({ base: '#a09a8a', rows: 10, cols: 6 }), { repeat: [80, 80] });
  // the river: z −4 … −64, sunk 2.5 m below the embankment
  water(S, { x: 0, z: -34, w: 200, d: 60, y: -2.5, col: '#5a5a2a', rough: .25, speed: .01 });
  // paving on both banks; the river runs between z −4 and −64
  const near = block(200, 1, 200, pave, 40); near.position.set(0, -.5, 96); near.receiveShadow = true; S.scene.add(near);
  const far = block(200, 1, 80, pave, 16); far.position.set(0, -.5, -104); S.scene.add(far);
  const wallM = stdMat('emb', () => TX.stone({ base: '#b0a890', rows: 6, cols: 4 }), { repeat: [40, 1] });
  const wall = block(200, 2.6, .6, wallM, 1); wall.position.set(0, -1.3, -4.2); S.scene.add(wall);
  const wall2 = block(200, 2.6, .6, wallM, 1); wall2.position.set(0, -1.3, -63.8); S.scene.add(wall2);
  const rail = block(200, .12, .12, new THREE.MeshStandardMaterial({ color: '#2a2a2a' }), 1); rail.position.set(0, 1, -3.95); S.scene.add(rail);
  for (let x = -40; x <= 40; x += 2) { const b = block(.06, 1, .06, rail.material, 1); b.position.set(x, .5, -3.95); S.scene.add(b); }
  // Parliament on the far bank: long gothic block, pinnacles, the clock tower
  const sand = stdMat('parl', () => TX.stone({ base: '#d0b880', rows: 14, cols: 10, mortar: '#9a8458' }), { repeat: [6, 2] });
  const P = new THREE.Group(); P.position.set(0, 0, -72); S.scene.add(P);
  const body = block(70, 14, 10, sand, 1); body.position.y = 7; P.add(body);
  for (let x = -34; x <= 34; x += 4) { const pn = new THREE.Mesh(new THREE.ConeGeometry(.6, 4, 4), sand); pn.position.set(x, 16, 5); P.add(pn);
    const win = block(1.2, 6, .2, new THREE.MeshStandardMaterial({ color: '#3a3020' }), 1); win.position.set(x + 2, 7, 5.05); P.add(win); }
  const ct = block(7, 50, 7, sand, 1); ct.position.set(40, 25, 0); P.add(ct);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(5.4, 12, 4), new THREE.MeshStandardMaterial({ color: '#3a4a4a' })); roof.position.set(40, 56, 0); roof.rotation.y = Math.PI / 4; P.add(roof);
  const clk = new THREE.Mesh(new THREE.CircleGeometry(2.6, 32), new THREE.MeshStandardMaterial({ color: '#f2ead0', emissive: '#f2ead0', emissiveIntensity: .3 })); clk.position.set(40, 42, 3.55); P.add(clk);
  const vt = block(9, 60, 9, sand, 1); vt.position.set(-38, 30, 0); P.add(vt);
  mountains(S, { r0: 220, r1: 300, n: 24, h: [15, 30], snow: false, cols: ['#8a8a6a', '#9a9070', '#7a7a60'] });

  // fumes: yellow-green puffs rising off the water
  const fT = TX.tex(TX.blob({ c0: 'rgba(255,255,255,.6)', c1: 'rgba(255,255,255,0)' }), { clamp: true }), R = TX.rng(8);
  const fumes = [...Array(26)].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: fT, color: '#b0b850', transparent: true, opacity: .45, depthWrite: false }));
    s.userData = [(R() - .5) * 40, -6 - R() * 40, R() * 6, 3 + R() * 5]; S.scene.add(s); return s; });
  S.ticks.push(t => fumes.forEach(s => { const [x, z, ph, sz] = s.userData, u = ((t * .12 + ph / 6) % 1); s.position.set(x + Math.sin(t * .3 + ph) * 2, -2 + u * 9, z); s.scale.setScalar(sz * (.6 + u)); s.material.opacity = .5 * Math.sin(u * Math.PI); }));

  // the committee room: curtains on the back wall (they whiten as they are soaked in lime), the map on an easel
  const [rx, rz] = ROOM;
  room(S, { x: rx, z: rz, w: 10, d: 7, h: 4.4, paper: '#3a4a3a', paper2: '#2e3e2e', wood: '#4a2e1a', floor: '#5a3a24', windows: 2 });
  const curtM = new THREE.MeshStandardMaterial({ color: '#8a2a2a', roughness: .9, side: THREE.DoubleSide });
  const curts = [];
  for (const wx of [-2.5, 2.5]) for (const s of [-1, 1]) { const g = new THREE.PlaneGeometry(.9, 2.6, 12, 1), pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(pos.getX(i) * 18) * .05); g.computeVertexNormals();
    const c = new THREE.Mesh(g, curtM); c.position.set(rx + wx + s * .85, 2.6, rz - 3.25); S.scene.add(c); curts.push(c); }
  const bucket = barrel(S, rx - 3.6, 0, rz - 2.2, { col: '#8a8a8a', s: .6 });
  const easelW = stdMat('easel', () => TX.planks({ base: '#6a4a2a' }));
  for (const s of [-1, 1]) { const l = block(.06, 2.2, .06, easelW, 1); l.position.set(rx + 2 + s * .55, 1.1, rz - 1.6); l.rotation.z = -s * .12; S.scene.add(l); }
  const map = board(S, { w: 1.2, h: 1.5, px: 900, draw: sewers }); map.position.set(rx + 2, 1.65, rz - 1.5); map.rotation.x = -.08;
  lamp(S, rx, 3.8, rz - .5, { kind: 'shade', intensity: 8, shadow: true });
  dust(S, [rx - 4, rx + 4, 0, 4, rz - 3, rz + 2], { n: 140, size: .03 });

  // the trench: brick-lined, with the small tunnel mouth and the giant one (grows with set)
  const [ux, uz] = TUN, brick = stdMat('brick', () => TX.stone({ base: '#9a4a32', rows: 18, cols: 9, mortar: '#5a4a3a' }), { repeat: [6, 3] });
  const tube = (r) => { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 14, 32, 1, true), new THREE.MeshStandardMaterial({ map: brick.map, roughness: .95, side: THREE.DoubleSide }));
    m.rotation.x = Math.PI / 2; m.position.z = -7; g.add(m); const rim = new THREE.Mesh(new THREE.TorusGeometry(r, .12, 8, 32), brick); g.add(rim);
    const flow = new THREE.Mesh(new THREE.PlaneGeometry(r * 1.4, 14).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#4a4a2a', roughness: .3 })); flow.position.set(0, -r * .72, -7); g.add(flow); g.userData.flow = flow;
    g.traverse(o => { if (o.isMesh) o.receiveShadow = true; }); S.scene.add(g); return g; };
  const small = tube(.7), big = tube(1.4); small.position.set(ux - 2.1, .7, uz - 3); big.position.set(ux + 1.4, 1.4, uz - 3);
  const mud = new THREE.Mesh(new THREE.PlaneGeometry(16, 22).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#6a5034', roughness: 1 })); mud.position.set(ux, .01, uz - 8); mud.receiveShadow = true; S.scene.add(mud);
  const post = block(.5, 3, .5, brick, 1); post.position.set(ux - 4.3, 1.5, uz - 3.25); S.scene.add(post);
  crate(S, ux - 4.5, 0, uz - 1.6, { s: .7 }); barrel(S, ux + 4.4, 0, uz - 2);
  const gauge = dial(S, { min: 0, max: 8, unit: 'MILLION', label: 'LONDONERS', r: .32, ticks: 4 }); gauge.position.set(ux - 4.3, 2.4, uz - 2.95);
  lamp(S, ux - 1, 3.6, uz - 1.5, { kind: 'lantern', intensity: 8 });

  const paper = newspaper(S, { name: 'PUNCH', headline: 'THE GREAT STINK', sub: 'FATHER THAMES IS ILL' }); paper.visible = false; paper.scale.setScalar(1.5);

  return {
    map, gauge, paper,
    lime(u) { curtM.color.set('#8a2a2a').lerp(new THREE.Color('#e8e4d4'), u); },
    tunnels(u) { big.scale.setScalar(Math.max(.001, u)); big.visible = u > 0; },
  };
}
