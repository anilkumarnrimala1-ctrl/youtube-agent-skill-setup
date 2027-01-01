// set.js — Stockholm harbour, 10 August 1628. The Vasa: a tall galleon with two rows of red gun-port lids and bronze
// cannons, a gilded stern, three masts with sails and Swedish flags. pose() moves, heels, sinks, grows or blackens it;
// the quay with the town behind, the King's war camp, the 1961 salvage pontoons, and the museum hall.
import * as THREE from 'three';
import * as TX from './engine/tex.js';
import { stdMat, block } from './engine/world.js';
import { atmos, glow } from './engine/town.js';
import { mountains, house } from './engine/scenery.js';
import { board } from './engine/info.js';
import { water, skyEnv } from './engine/elements.js';

export const LAND = .8, QUAY = 9, CAMP = [-140, LAND, 60], MUSEUM = [0, LAND, 140], DECK = 3.6;
export const H = () => LAND;
const FONT = '"Inter Display", sans-serif', L = 26, HW = 3.5;
// half-width of the hull at x (ship-local): sharp bow at +x, fuller stern
export const hw = x => { const u = x / (L / 2); return HW * (u > 0 ? Math.max(0, 1 - u ** 2.4) ** .6 : Math.max(0, 1 - (-u) ** 5) ** .5); };

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  atmos(S, 'noon', { fog: '#d6e4ec', fogD: .004 });
  water(S, { x: 0, z: -120, w: 700, d: 260, y: 0, col: '#163e58', speed: .03, rough: .3 });
  mountains(S, { r0: 150, r1: 240, n: 22, h: [10, 26], snow: false, cols: ['#4a7a4a', '#5a8a54', '#3a6a40'], arc: [Math.PI * 1.05, Math.PI * 1.95] });
  // land + stone quay
  const land = new THREE.Mesh(new THREE.PlaneGeometry(700, 300).rotateX(-Math.PI / 2), stdMat('cob', () => TX.stone({ base: '#a89a88' }), { repeat: [120, 50] })); land.position.set(0, LAND, QUAY + 150); land.receiveShadow = true; S.scene.add(land);
  const wall = block(700, LAND + 2, 1, stdMat('qw', () => TX.stone({ base: '#7a7064' }), { repeat: [80, 1] }), 1); wall.position.set(0, LAND / 2 - 1, QUAY + .5); S.scene.add(wall);
  for (let x = -60; x <= 60; x += 7) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.2, .25, .6, 10), new THREE.MeshStandardMaterial({ color: '#3a3430' })); b.position.set(x, LAND + .3, QUAY + 1); S.scene.add(b); }
  const cols = ['#d89a3a', '#c8503a', '#e8c870', '#b86a3a', '#e0d0a8', '#9a4a2a', '#d8a860'];
  for (let i = 0; i < 16; i++) house(S, H, -70 + i * 9.2, QUAY + 20 + (i % 3) * 1.5, { w: 8, d: 6, h: 6 + (i % 4) * 1.4, wallCol: cols[i % cols.length], roof: i % 2 ? '#7a3a2a' : '#4a4a4a', chimney: i % 3 === 0, seed: i + 2 });
  const spire = new THREE.Mesh(new THREE.ConeGeometry(2, 14, 8), new THREE.MeshStandardMaterial({ color: '#3a6a5a', roughness: .5 })); spire.position.set(18, LAND + 19, QUAY + 30); S.scene.add(spire);
  const tower = block(5, 12, 5, stdMat('tw', () => TX.stone({ base: '#c8b49a' })), 1); tower.position.set(18, LAND + 6, QUAY + 30); S.scene.add(tower);

  // ——— the ship (local: long axis x, bow +x, waterline y 0) ———
  const ship = new THREE.Group(), body = new THREE.Group(); ship.add(body); S.scene.add(ship);
  const wood = stdMat('hullv', () => TX.planks({ base: '#5a3a22', n: 10 }), { repeat: [4, 1] }), dark = new THREE.MeshStandardMaterial({ color: '#3a2414', roughness: .8 });
  const gold = new THREE.MeshStandardMaterial({ color: '#e0b040', metalness: .7, roughness: .3, envMap: skyEnv(S) }), red = new THREE.MeshStandardMaterial({ color: '#b8302a', roughness: .6 });
  const hg = new THREE.BoxGeometry(L, 5.6, 2 * HW, 40, 8, 8), hp = hg.attributes.position;
  for (let i = 0; i < hp.count; i++) { const x = hp.getX(i), y = hp.getY(i), z = hp.getZ(i), yy = y + .8, k = .45 + .55 * Math.min(1, Math.max(0, (yy + 2) / 3));
    hp.setXYZ(i, x, yy + (x < -8 ? (-8 - x) * .12 : x > 9 ? (x - 9) * .18 : 0), z / HW * Math.max(.05, hw(x)) * k); }
  hg.computeVertexNormals(); const hull = new THREE.Mesh(hg, wood); body.add(hull);
  const deck = new THREE.Mesh(new THREE.PlaneGeometry(L - 2, 2 * HW - .6).rotateX(-Math.PI / 2), stdMat('deckv', () => TX.planks({ base: '#a07a50', n: 6 }), { repeat: [6, 1] })); deck.position.y = DECK + .02; body.add(deck);
  const castle = block(5.5, 3.4, 6, wood, 1); castle.position.set(-10.2, DECK + 1.7 + .8, 0); body.add(castle);
  const castleTop = block(5.9, .3, 6.3, red, 1); castleTop.position.set(-10.2, DECK + 3.5 + .8, 0); body.add(castleTop);
  const transom = board(S, { w: 5.6, h: 4, paper: '#3a2414', glow: .35, draw: (g, W, Hh) => {
    g.strokeStyle = '#e8b840'; g.lineWidth = 18; g.strokeRect(20, 20, W - 40, Hh - 40);
    g.fillStyle = '#2a5ac8'; g.fillRect(W * .32, Hh * .16, W * .36, Hh * .42); g.fillStyle = '#f2d040'; g.fillRect(W * .32, Hh * .33, W * .36, Hh * .07); g.fillRect(W * .44, Hh * .16, W * .06, Hh * .42);
    g.fillStyle = '#e8b840'; for (const x of [.16, .84]) { g.beginPath(); g.ellipse(W * x, Hh * .42, W * .07, Hh * .2, 0, 0, 7); g.fill(); }
    g.beginPath(); g.moveTo(W * .3, Hh * .14); for (let i = 0; i <= 5; i++) g.lineTo(W * (.3 + i * .08), Hh * (i % 2 ? .02 : .12)); g.lineTo(W * .7, Hh * .14); g.fill();
    for (let i = 0; i < 5; i++) { g.fillRect(W * (.12 + i * .17), Hh * .72, W * .1, Hh * .16); } } });
  transom.set(1); transom.rotation.y = -Math.PI / 2; transom.position.set(-12.98 - .02, DECK + 1.6, 0); body.add(transom);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(.8, 4, 6), wood); beak.rotation.z = -Math.PI / 2; beak.position.set(14, DECK - .4, 0); body.add(beak);
  const lion = new THREE.Mesh(new THREE.SphereGeometry(.7, 12, 10), gold); lion.scale.set(1.2, 1, .8); lion.position.set(15.6, DECK + .2, 0); body.add(lion);
  // gun ports: two rows per side, lids hinge open and the cannons run out
  const ports = [], blackM = new THREE.MeshBasicMaterial({ color: '#120c08' }), bronze = new THREE.MeshStandardMaterial({ color: '#b08a3a', metalness: .8, roughness: .35, envMap: skyEnv(S) });
  for (const side of [-1, 1]) for (const [y, n] of [[1, 12], [2.4, 12]]) for (let i = 0; i < n; i++) {
    const x = -8.4 + i * 1.5 + (y > 2 ? .5 : 0), zs = side * (hw(x) * (.45 + .55 * Math.min(1, (y + 2) / 3)) + .03);
    const hole = new THREE.Mesh(new THREE.PlaneGeometry(.62, .62), blackM); hole.position.set(x, y, zs); hole.rotation.y = side > 0 ? 0 : Math.PI; body.add(hole);
    const hinge = new THREE.Group(); hinge.position.set(x, y + .36, zs + side * .02); body.add(hinge);
    const lid = block(.72, .72, .06, red, 1); lid.position.y = -.36; hinge.add(lid);
    const gun = new THREE.Mesh(new THREE.CylinderGeometry(.11, .15, 1.6, 10), bronze); gun.rotation.x = Math.PI / 2; gun.position.set(x, y, zs - side * .6); body.add(gun);
    ports.push({ hinge, gun, side, z0: zs - side * .6, i, row: y < 2 ? 0 : 1, local: new THREE.Vector3(x, y, zs) }); }
  // masts, yards, sails, flags, rigging
  const rig = new THREE.Group(); body.add(rig); const sails = [], flags = [];
  const sailM = new THREE.MeshStandardMaterial({ color: '#f2ead6', roughness: .9, side: THREE.DoubleSide });
  for (const [x, h, list] of [[6, 18, [[7, 6, 5], [14, 4.6, 3.6]]], [-1, 22, [[8, 7, 6], [16, 5.4, 4.4]]], [-8, 14, [[8, 4.4, 3.6]]]]) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(.2, .32, h, 10), dark); m.position.set(x, DECK + h / 2, 0); rig.add(m);
    for (const [y, w, hh] of list) { const yard = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, w + 1, 6), dark); yard.rotation.x = Math.PI / 2; yard.position.set(x, DECK + y + hh / 2, 0); rig.add(yard);
      const sg = new THREE.PlaneGeometry(w, hh, 10, 6).rotateY(Math.PI / 2), sp = sg.attributes.position;
      for (let i = 0; i < sp.count; i++) { const z = sp.getZ(i) / (w / 2), yy = sp.getY(i) / (hh / 2); sp.setX(i, (1 - z * z) * (1 - .3 * yy * yy) * .6); } sg.computeVertexNormals();
      const s = new THREE.Mesh(sg, sailM); s.position.set(x + .15, DECK + y, 0); rig.add(s); sails.push(s); }
    const fl = board(S, { w: 2.4, h: 1.5, paper: '#2a5ac8', glow: .3, draw: (g, W, Hh) => { g.fillStyle = '#f2d040'; g.fillRect(0, Hh * .4, W, Hh * .2); g.fillRect(W * .3, 0, W * .14, Hh); } });
    fl.set(1); fl.position.set(x - 1.3, DECK + h + .6, 0); rig.add(fl); flags.push(fl);
    const pts = []; for (const s of [-1, 1]) for (const dx of [-2, 2]) pts.push(x, DECK + h * .92, 0, x + dx, DECK + .3, s * (hw(x + dx) - .1));
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); rig.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: '#2a1a10' }))); }
  ship.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  const hullMats = [wood, dark, red];

  // wind gust streaks, port splashes, the swirl where she went down
  const puffT = TX.tex(TX.blob({ c0: 'rgba(255,255,255,.95)', c1: 'rgba(255,255,255,.2)' }), { clamp: true });
  const streaks = [...Array(14)].map((_, i) => { const s = new THREE.Mesh(new THREE.PlaneGeometry(6, .08), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .7, side: THREE.DoubleSide, depthWrite: false })); s.visible = false; s.userData = [i * 7.3 % 1, 4 + (i * 3.1 % 10), -6 + (i * 5.7 % 14)]; S.scene.add(s); return s; });
  const splash = [...Array(24)].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffT, color: '#e8f4f8', transparent: true, depthWrite: false })); s.visible = false; S.scene.add(s); return s; });
  const foam = [...Array(18)].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffT, color: '#f2f8fa', transparent: true, depthWrite: false, opacity: .8 })); s.visible = false; S.scene.add(s); return s; });

  // the King's war camp in Prussia: tents, a cannon, battle smoke
  const camp = new THREE.Group(); camp.position.set(...CAMP); S.scene.add(camp);
  const field = new THREE.Mesh(new THREE.CircleGeometry(40, 32).rotateX(-Math.PI / 2), stdMat('grass', () => TX.ground({}), { repeat: [16, 16] })); field.position.y = .02; field.receiveShadow = true; camp.add(field);
  for (const [x, z, c] of [[-4, -3, '#e8dcc0'], [3, -5, '#c8b48a'], [-8, -8, '#e8dcc0']]) { const t = new THREE.Mesh(new THREE.ConeGeometry(2.2, 3, 4), new THREE.MeshStandardMaterial({ color: c, roughness: .9 })); t.position.set(x, 1.5, z); t.rotation.y = .4; camp.add(t); }
  const can = new THREE.Mesh(new THREE.CylinderGeometry(.18, .26, 2, 10), new THREE.MeshStandardMaterial({ color: '#2a2a2a', metalness: .6 })); can.rotation.z = Math.PI / 2 - .2; can.position.set(4, .7, -1); camp.add(can);
  for (const dz of [-.5, .5]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .12, 14), new THREE.MeshStandardMaterial({ color: '#5a3a22' })); w.rotation.x = Math.PI / 2; w.position.set(4.3, .5, -1 + dz); camp.add(w); }
  const war = [...Array(10)].map((_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffT, color: i % 2 ? '#8a8078' : '#b8aca0', transparent: true, depthWrite: false, opacity: .7 })); s.position.set(CAMP[0] + 6 + i * 2 - 10, CAMP[1] + 2 + (i % 3), CAMP[2] - 14 - (i % 4) * 2); s.scale.setScalar(5 + i % 3 * 2); S.scene.add(s); return s; });
  const cflag = board(S, { w: 1.6, h: 1, paper: '#2a5ac8', glow: .3, draw: (g, W, Hh) => { g.fillStyle = '#f2d040'; g.fillRect(0, Hh * .4, W, Hh * .2); g.fillRect(W * .3, 0, W * .14, Hh); } });
  cflag.set(1); cflag.position.set(CAMP[0] - 4, CAMP[1] + 4.2, CAMP[2] - 3); const cp = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 4.6, 6), dark); cp.position.set(CAMP[0] - 4.8, CAMP[1] + 2.3, CAMP[2] - 3); S.scene.add(cp);

  // 1961 salvage: yellow pontoons and lifting cables
  const salvage = new THREE.Group(); S.scene.add(salvage); salvage.visible = false;
  const yel = new THREE.MeshStandardMaterial({ color: '#e8b820', roughness: .5 });
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 22, 16), yel); p.rotation.z = Math.PI / 2; p.position.set(0, .4, s * 7.5); salvage.add(p);
    for (let x = -8; x <= 8; x += 4) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, 6, 4), new THREE.MeshStandardMaterial({ color: '#1b1714' })); c.position.set(x, -1, s * 5.4); c.rotation.x = s * .55; salvage.add(c); } }

  // the museum hall: a dark high room, spotlights, a sign
  const hall = new THREE.Group(); hall.position.set(...MUSEUM); S.scene.add(hall);
  const room = new THREE.Mesh(new THREE.BoxGeometry(70, 40, 44), new THREE.MeshStandardMaterial({ color: '#3a3a40', roughness: .9, side: THREE.BackSide })); room.position.y = 20; hall.add(room);
  const floor = block(70, .1, 44, stdMat('mfl', () => TX.planks({ base: '#5a4a3a', n: 12 })), 4); floor.position.y = .05; hall.add(floor);
  for (const x of [-14, 0, 14]) { const sp = new THREE.SpotLight('#ffe8c0', 900, 60, .5, .6, 1.4); sp.position.set(x, 30, 16); sp.target.position.set(MUSEUM[0] + x, 4, MUSEUM[2]); hall.add(sp); S.scene.add(sp.target); }
  for (const x of [-9, -3, 3, 9]) { const c = block(.5, 3, 5, new THREE.MeshStandardMaterial({ color: '#2a2a2a' }), 1); c.position.set(x, 1.5, 0); hall.add(c); }
  const msign = board(S, { w: 10, h: 1.6, paper: '#1b1714', glow: .5, px: 1200, draw: (g, W, Hh) => { g.fillStyle = '#e8c870'; g.textAlign = 'center'; g.font = `900 ${Hh * .5}px ${FONT}`; g.fillText('VASA · 1628', W / 2, Hh * .66); } });
  msign.set(1); msign.position.set(MUSEUM[0], MUSEUM[1] + 24, MUSEUM[2] - 21.8); hall.visible = false;

  const _v = new THREE.Vector3(), _w = new THREE.Vector3();
  let lastDark = -1;
  return {
    ship, ports, sails, flags, salvage, hall,
    // pose: { x, y, z, roll (+ = top toward +z), pitch, grow (stretch tall), sail (0 furled … 1 set, >1 gust), masts, port (0…1 open), dark (0…1 waterlogged black), t }
    pose({ x = 0, y = 0, z = 0, roll = 0, pitch = 0, grow = 1, sail = 1, masts = true, port = 0, dark: dk = 0, t = 0 } = {}) {
      ship.position.set(x, y, z); ship.rotation.set(roll, 0, pitch); body.scale.set(1, grow, 1);
      rig.visible = masts; sails.forEach(s => { s.visible = sail > .05; s.scale.set(Math.min(sail, 1.6), Math.max(.05, Math.min(sail, 1)), 1); });
      flags.forEach((f, i) => { f.rotation.y = Math.sin(t * 4 + i) * .3; });
      ports.forEach(p => { const o = Math.min(1, Math.max(0, port * 1.3 - (p.i / 12) * .3)); p.hinge.rotation.x = -p.side * o * 1.6; p.gun.position.z = p.z0 + p.side * o * .9; });
      if (dk !== lastDark) { lastDark = dk; const c = new THREE.Color('#5a3a22').lerp(new THREE.Color('#231a14'), dk); hullMats[0].color.set(dk ? c : '#ffffff'); }
      ship.updateMatrixWorld();
    },
    // ship-local point → world [x, y, z]
    at: (x, y, z) => ship.localToWorld(_v.set(x, y, z)).toArray(),
    gust(t, t0, on) { streaks.forEach(s => { const [ph, y, z] = s.userData, u = ((t - t0) * .5 + ph) % 1; s.visible = on; s.position.set(-30 + u * 60, y, z); s.material.opacity = .7 * Math.sin(u * Math.PI); }); },
    // water pouring into the low-side ports once they reach the sea
    flood(t, on) { let k = 0; splash.forEach(s => s.visible = false); if (!on) return;
      for (const p of ports) { if (k >= splash.length) break; p.hinge.getWorldPosition(_w); if (_w.y > .6 || _w.y < -.6) continue;
        const s = splash[k++]; s.visible = true; s.position.set(_w.x, Math.max(.1, _w.y), _w.z + (Math.sin(t * 9 + p.i) * .1)); s.scale.setScalar(.8 + Math.abs(Math.sin(t * 7 + p.i)) * .7); s.material.opacity = .9; } },
    swirl(t, on, x, z, r = 9) { foam.forEach((s, i) => { s.visible = on; const a = i / foam.length * 7 + t * .6; s.position.set(x + Math.cos(a) * r * (.5 + (i % 3) * .25), .15, z + Math.sin(a) * r * .4); s.scale.setScalar(1.6 + (i % 4) * .5); }); },
  };
}
