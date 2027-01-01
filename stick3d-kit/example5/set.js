// set.js — Lubang Island, the Philippines. Units: metres. Onoda's jungle clearing (lean-to hut) is at the origin; the jungle
// fills x −45..45, z −60..20; a sand beach runs from z 22 and the sea starts at z 32. Suzuki's tent camp is at CAMP.
// Trunks and leaves are merged into a few meshes so software GL stays fast.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as TX from './engine/tex.js';
import { daySky, terrain, grass, block, place, campfire } from './engine/world.js';
import { signTex } from './engine/fx.js';

export const H = () => 0;
export const CAMP = [11, 7], BEACH = 26;

function jungle(S) {
  const R = TX.rng(44), trunks = [], fronds = [], crowns = [], bush = [];
  const clear = (x, z) => Math.hypot(x, z) < 6 || Math.hypot(x - CAMP[0], z - CAMP[1]) < 5 || (Math.abs(z - x * .6) < 1.6 && x > 0 && x < 11) || z > 19;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  const put = (arr, g, x, y, z, rx, ry, rz, s = 1) => { e.set(rx, ry, rz); q.setFromEuler(e); m4.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(s, s, s)); arr.push(g.clone().applyMatrix4(m4)); };
  for (let i = 0; i < 420; i++) {
    const x = (R() - .5) * 90, z = -60 + R() * 80; if (clear(x, z)) continue;
    if (R() < .45) {   // coconut palm: leaning trunk, drooping fronds
      const h = 5 + R() * 4, lean = (R() - .5) * .35, ry = R() * 6.28;
      put(trunks, new THREE.CylinderGeometry(.13, .2, h, 6).translate(0, h / 2, 0), x, 0, z, lean, ry, 0);
      const top = new THREE.Vector3(0, h, 0).applyEuler(new THREE.Euler(lean, ry, 0));
      for (let k = 0; k < 7; k++) put(fronds, new THREE.ConeGeometry(.45, 3.2, 3).rotateZ(-Math.PI / 2).translate(1.5, 0, 0).scale(1, .25, 1), x + top.x, top.y, z + top.z, (R() - .5) * .3, k * .9 + R() * .3, -.35 - R() * .3);
    } else {           // broadleaf tree: short trunk, lumpy crown
      const h = 2.5 + R() * 3;
      put(trunks, new THREE.CylinderGeometry(.16, .28, h, 6).translate(0, h / 2, 0), x, 0, z, 0, 0, 0);
      for (let k = 0; k < 4; k++) put(crowns, new THREE.IcosahedronGeometry(1.4 + R() * .9, 0), x + (R() - .5) * 2, h + .6 + R() * 1.6, z + (R() - .5) * 2, R(), R(), R());
    }
    for (let k = 0; k < 2; k++) put(bush, new THREE.IcosahedronGeometry(.6 + R() * .5, 0).scale(1, .6, 1), x + (R() - .5) * 3, .3, z + (R() - .5) * 3, R(), R(), R());
  }
  // bushes along the clearing edge, so it reads as cut out of the jungle
  for (let i = 0; i < 40; i++) { const a = R() * 6.28, r = 6 + R() * 1.5; put(bush, new THREE.IcosahedronGeometry(.7 + R() * .5, 0).scale(1, .7, 1), Math.cos(a) * r, .35, Math.sin(a) * r, R(), R(), R()); }
  const mk = (arr, mat) => { const m = new THREE.Mesh(mergeGeometries(arr.map(g => g.toNonIndexed())), mat); m.castShadow = m.receiveShadow = true; S.scene.add(m); };
  mk(trunks, new THREE.MeshStandardMaterial({ color: '#6a5238', roughness: 1 }));
  mk(fronds, new THREE.MeshStandardMaterial({ color: '#3f7a2e', roughness: 1, flatShading: true, side: THREE.DoubleSide }));
  mk(crowns, new THREE.MeshStandardMaterial({ color: '#2f6a2a', roughness: 1, flatShading: true }));
  mk(bush, new THREE.MeshStandardMaterial({ color: '#3a7a30', roughness: 1, flatShading: true }));
}

function hut(S) {   // lean-to: four posts, sloping palm-thatch roof, a bamboo bed
  const wood = new THREE.MeshStandardMaterial({ color: '#7a5a38', roughness: 1 });
  const thatch = new THREE.MeshStandardMaterial({ map: TX.tex(TX.canvas(128, 128, (g, w, h) => { g.fillStyle = '#9a8a4a'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { g.strokeStyle = ['#7a6a32', '#b8a860', '#5a4a22'][i % 3]; g.lineWidth = 2; const x = (i * 37) % w; g.beginPath(); g.moveTo(x, (i * 13) % h); g.lineTo(x + 4, (i * 13) % h + 30); g.stroke(); } }), { repeat: [3, 2] }), roughness: 1, side: THREE.DoubleSide });
  const [hx, hz] = [-1.5, -3.6];
  for (const [x, z, h] of [[-1.6, -1.2, 2.2], [1.6, -1.2, 2.2], [-1.6, 1.2, 1.3], [1.6, 1.2, 1.3]]) { const p = block(.12, h, .12, wood, 1); place(p, hx + x, h / 2, hz + z); p.castShadow = true; S.scene.add(p); }
  const roof = new THREE.Mesh(new THREE.PlaneGeometry(4, 3), thatch); roof.rotation.x = -Math.PI / 2 + .33; roof.position.set(hx, 1.8, hz); roof.castShadow = true; S.scene.add(roof);
  const bed = block(2.6, .1, 1, new THREE.MeshStandardMaterial({ color: '#b89a5a' }), 1); place(bed, hx, .5, hz - .3); S.scene.add(bed);
}

function camp(S) {   // Suzuki's little tent and fire
  const [cx, cz] = CAMP;
  const tent = new THREE.Mesh(new THREE.ConeGeometry(1.4, 1.6, 4, 1, true), new THREE.MeshStandardMaterial({ color: '#d0a040', roughness: .9, side: THREE.DoubleSide }));
  tent.position.set(cx - 1.8, .8, cz - 1.4); tent.rotation.y = Math.PI / 4; tent.castShadow = true; S.scene.add(tent);
  const pack = block(.4, .55, .3, new THREE.MeshStandardMaterial({ color: '#2a5a9a' }), 1); place(pack, cx - .6, .28, cz - .4, .4); S.scene.add(pack);
  return campfire(S, cx + .9, 0, cz + .2, { size: 1.1, intensity: 16, dist: 10 });
}

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  daySky(S, { fog: '#c6dcc8', fogD: .012, hemiGround: '#3a5a2a', key: 3.4, moon: [.4, .8, .45] });
  const groundM = new THREE.MeshStandardMaterial({ map: TX.tex(TX.ground({ cols: ['#4a5a2a', '#5a6a32', '#3e4a24', '#6a5a38'] }), { repeat: [30, 30] }), roughness: 1 });
  terrain(S, H, { size: 400, seg: 40, mat: groundM });
  grass(S, H, { n: 7000, area: [-20, 20, -24, 19], h: .45, mask: (x, z) => Math.hypot(x, z) > 2 && Math.hypot(x - CAMP[0], z - CAMP[1]) > 2.5 });
  const sand = block(200, .04, 14, new THREE.MeshStandardMaterial({ map: TX.tex(TX.ground({ cols: ['#e8d8a8', '#dccb98', '#f0e2b8', '#d0bc88'] }), { repeat: [30, 2] }), roughness: 1 }), 1);
  place(sand, 0, .02, BEACH); sand.receiveShadow = true; S.scene.add(sand);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(1200, 600), new THREE.MeshStandardMaterial({ color: '#2a8aa8', roughness: .25, metalness: .3 }));
  sea.rotation.x = -Math.PI / 2; sea.position.set(0, .06, 330); S.scene.add(sea);
  const foam = new THREE.Mesh(new THREE.PlaneGeometry(200, .6), new THREE.MeshBasicMaterial({ color: '#f4fbff', transparent: true, opacity: .7 }));
  foam.rotation.x = -Math.PI / 2; foam.position.set(0, .07, 30.3); S.scene.add(foam);
  S.ticks.push(t => { foam.position.z = 30.3 + Math.sin(t * 1.3) * .35; });
  jungle(S); hut(S); const fire = camp(S);
  // landing boat (1944)
  const boat = new THREE.Group(), bw = new THREE.MeshStandardMaterial({ color: '#5a4a3a', roughness: .9 });
  const hull = block(1.8, .6, 5, bw, 1); hull.position.y = .3; boat.add(hull); boat.position.set(3, 0, 36); S.scene.add(boat);
  // leaflets: ~60 paper slips that flutter down over the clearing (shown by main.js between drop times)
  const leafTex = TX.tex(signTex('THE WAR IS OVER', { sub: 'Come down from the mountains!', style: 'paper', w: 512, h: 340 }));
  const slipM = new THREE.MeshStandardMaterial({ map: leafTex, side: THREE.DoubleSide, roughness: 1 });
  const R = TX.rng(8), slips = [];
  for (let i = 0; i < 60; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.5, .34), slipM); m.userData = { x: (R() - .5) * 12, z: (R() - .5) * 10 + 1, y0: 5 + R() * 7, ph: R() * 6.28, sp: .9 + R() * .5 }; m.visible = false; S.scene.add(m); slips.push(m); }
  // the one on the ground, readable, for the insert shot
  const leaflet = new THREE.Mesh(new THREE.PlaneGeometry(.75, .5), new THREE.MeshStandardMaterial({ map: leafTex, roughness: 1 }));
  leaflet.rotation.set(-Math.PI / 2, 0, .15); leaflet.position.set(1.6, .05, 1.4); S.scene.add(leaflet);
  // the commander's written order (insert shot), standing on a little easel of light so it reads; hidden except in its shot
  const order = new THREE.Mesh(new THREE.PlaneGeometry(1.0, .7), new THREE.MeshBasicMaterial({ map: TX.tex(signTex('ORDER', { sub: 'Cease all combat', style: 'paper', w: 512, h: 360 })) }));
  order.position.set(-30, 1.4, 12); S.scene.add(order);
  return { slips, leaflet, order, boat, fire };
}
