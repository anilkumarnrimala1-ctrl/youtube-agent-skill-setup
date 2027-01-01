// set.js — Emilia, 1325. Green hills with cypresses and vineyards; Modena (west) with its wall and the Ghirlandina
// bell tower; Bologna (east) with a brick wall, a gate, the two leaning towers and the city well with its wooden
// bucket; a border stone in between; and Modena's town hall where the bucket sits in a glass case today.
import * as THREE from 'three';
import * as TX from './engine/tex.js';
import { stdMat, block } from './engine/world.js';
import { atmos, lamp } from './engine/town.js';
import { mountains, trees, fields, house, bushes } from './engine/scenery.js';
import { board } from './engine/info.js';

export const H = () => 0, MOD = -60, BOL = 60, WELL = [53, 0, 5], HALL = [0, 0, 160], STONE = [0, 0, 26];
const FONT = '"Inter Display", sans-serif';

function wall(S, x, face, col, { len = 70, h = 7 } = {}) {   // a crenellated city wall along z at x, gate gap at z 0; face = +1 looks toward +x
  const m = stdMat('w' + col, () => TX.stone({ base: col }), { repeat: [4, 1] });
  for (const s of [-1, 1]) { const w = block(2, h, len / 2 - 3, m, 1); w.position.set(x, h / 2, s * (len / 4 + 1.5)); w.castShadow = w.receiveShadow = true; S.scene.add(w);
    for (let z = 3.6; z < len / 2; z += 1.6) { const c = block(2.1, .9, .8, m, 1); c.position.set(x, h + .45, s * z); S.scene.add(c); }
    const gt = block(4, h + 3, 4, m, 1); gt.position.set(x, (h + 3) / 2, s * 4.2); gt.castShadow = true; S.scene.add(gt); }
  const arch = block(2.2, 2.2, 4.6, m, 1); arch.position.set(x, h - 1.1, 0); S.scene.add(arch);
  const door = block(.2, h - 2.2, 4.4, new THREE.MeshStandardMaterial({ color: '#1b120c' }), 1); door.position.set(x - face * .9, (h - 2.2) / 2, 0); S.scene.add(door);
  // a walkway behind the battlements for people on the wall
  const walk = block(2, .2, len, m, 1); walk.position.set(x - face * 1.6, h - .1, 0); S.scene.add(walk);
}
const flag = (S, x, y, z, draw) => { const b = board(S, { w: 1.8, h: 1.2, paper: '#ffffff', glow: .35, draw }); b.set(1); b.position.set(x, y, z);
  const p = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 3, 6), new THREE.MeshStandardMaterial({ color: '#4a3a2a' })); p.position.set(x, y - .9, z - .95); S.scene.add(p); return b; };
export const MODF = (g, W, Hh) => { g.fillStyle = '#2a5ac8'; g.fillRect(0, 0, W, Hh / 2); g.fillStyle = '#f2d040'; g.fillRect(0, Hh / 2, W, Hh / 2); };
export const BOLF = (g, W, Hh) => { g.fillStyle = '#f4f0e4'; g.fillRect(0, 0, W, Hh); g.fillStyle = '#c8202a'; g.fillRect(W * .42, 0, W * .16, Hh); g.fillRect(0, Hh * .4, W, Hh * .2); };

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  atmos(S, 'noon', { fog: '#e0e8ea', fogD: .004 });
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(700, 500).rotateX(-Math.PI / 2), stdMat('grass', () => TX.ground({}), { repeat: [120, 90] })); gr.receiveShadow = true; S.scene.add(gr);
  mountains(S, { r0: 170, r1: 280, n: 30, h: [16, 40], snow: false, cols: ['#6a8a5a', '#7a9a64', '#5a7a4a'] });
  fields(S, H, [[-40, -60, 30, 20], [10, -70, 26, 22], [-20, 40, 30, 18], [20, 45, 24, 16]]);
  const R = TX.rng(7), cy = [];
  for (let i = 0; i < 70; i++) { const x = -130 + R() * 260, z = (R() < .5 ? -1 : 1) * (22 + R() * 50); cy.push([x, z, 1 + R() * .6]); }
  trees(S, H, cy, { kind: 'cypress', seed: 2 });
  trees(S, H, [[-20, -14, 1.3], [24, -16, 1.4], [-30, 16, 1.2], [36, 18, 1.3]], { kind: 'round', seed: 4 });
  bushes(S, H, [[-8, -8], [10, -6], [6, 14], [-12, 13]]);
  // hills around Zappolino
  const hillM = new THREE.MeshStandardMaterial({ color: '#6a9a3e', roughness: 1 });
  for (const [x, z, sx, sy] of [[-10, -40, 30, 6], [26, -46, 34, 8], [0, 60, 40, 7]]) { const h = new THREE.Mesh(new THREE.SphereGeometry(1, 30, 12, 0, Math.PI * 2, 0, Math.PI / 2), hillM); h.scale.set(sx, sy, 14); h.position.set(x, 0, z); h.receiveShadow = true; S.scene.add(h); }

  // Bologna: red-brick wall facing west, the two towers (one leaning), roofs behind
  wall(S, BOL, -1, '#b8603a');
  const brick = stdMat('brk', () => TX.stone({ base: '#a8502e' }), { repeat: [2, 12] });
  const t1 = block(3.4, 34, 3.4, brick, 1); t1.position.set(BOL + 12, 17, -6); t1.castShadow = true; S.scene.add(t1);
  const t2 = block(3, 22, 3, brick, 1); t2.position.set(BOL + 8, 11, -1); t2.rotation.z = .07; t2.castShadow = true; S.scene.add(t2);
  for (const t of [t1, t2]) { const cap = block(3.8, .6, 3.8, stdMat('tcap', () => TX.stone({ base: '#8a4026' })), 1); cap.position.copy(t.position); cap.position.y = t.position.y * 2 + .3; cap.rotation.z = t.rotation.z; if (t === t2) cap.position.x += .8; S.scene.add(cap); }
  for (let i = 0; i < 10; i++) house(S, H, BOL + 8 + (i % 3) * 7, -26 + Math.floor(i / 3) * 14 + (i % 2) * 3, { w: 6, d: 5, h: 5 + (i % 3), wallCol: ['#d88a4a', '#c8603a', '#e8b070'][i % 3], roof: '#a8442a', chimney: false, seed: i });
  flag(S, BOL + .2, 10.6, -4.2, BOLF); flag(S, BOL + .2, 10.6, 4.2, BOLF);
  // the city well outside the gate: stone ring, two posts, a crossbar, the rope
  const [wx, , wz] = WELL, stoneM = stdMat('wellst', () => TX.stone({ base: '#b8ac98' }));
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 1, 20, 1, true), stoneM); ring.material.side = THREE.DoubleSide; ring.position.set(wx, .5, wz); ring.castShadow = true; S.scene.add(ring);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.1, .14, 8, 24), stoneM); rim.rotation.x = Math.PI / 2; rim.position.set(wx, 1, wz); S.scene.add(rim);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#0a1418' })); hole.position.set(wx, .6, wz); S.scene.add(hole);
  const woodM = new THREE.MeshStandardMaterial({ color: '#6a4a2a', roughness: .8 });
  for (const s of [-1, 1]) { const p = block(.18, 2.4, .18, woodM, 1); p.position.set(wx, 1.2, wz + s * 1.1); S.scene.add(p); }
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, 2.4, 8), woodM); bar.rotation.x = Math.PI / 2; bar.position.set(wx, 2.3, wz); S.scene.add(bar);
  const rope = block(.03, 1.2, .03, new THREE.MeshStandardMaterial({ color: '#c8a870' }), 1); rope.position.set(wx, 1.7, wz); S.scene.add(rope);
  // the bucket hanging on the rope (hidden once taken)
  const bucket = bucketMesh(); bucket.position.set(wx, 1.05, wz); bucket.scale.setScalar(.9); S.scene.add(bucket);

  // Modena: grey-ochre wall facing east, the Ghirlandina bell tower with its spire
  wall(S, MOD, 1, '#c8b48a');
  const mst = stdMat('mst', () => TX.stone({ base: '#e0d4b8' }), { repeat: [2, 10] });
  const gh = block(4, 26, 4, mst, 1); gh.position.set(MOD - 12, 13, -6); gh.castShadow = true; S.scene.add(gh);
  const oct = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.9, 5, 8), mst); oct.position.set(MOD - 12, 28.5, -6); S.scene.add(oct);
  const sp = new THREE.Mesh(new THREE.ConeGeometry(1.6, 8, 8), new THREE.MeshStandardMaterial({ color: '#d8ccb0' })); sp.position.set(MOD - 12, 35, -6); S.scene.add(sp);
  for (let i = 0; i < 10; i++) house(S, H, MOD - 8 - (i % 3) * 7, -26 + Math.floor(i / 3) * 14 + (i % 2) * 3, { w: 6, d: 5, h: 5 + (i % 3), wallCol: ['#e8c878', '#d8a060', '#f0dca8'][i % 3], roof: '#b85a32', chimney: false, seed: i + 20 });
  flag(S, MOD - .2, 10.6, -4.2, MODF); flag(S, MOD - .2, 10.6, 4.2, MODF);
  // the border stone
  const bs = board(S, { w: 1.6, h: 1.2, paper: '#d8d0bc', glow: .3, draw: (g, W, Hh) => { g.fillStyle = '#3a3026'; g.textAlign = 'center'; g.font = `900 ${Hh * .2}px ${FONT}`;
    g.fillText('← MODENA', W / 2, Hh * .38); g.fillText('BOLOGNA →', W / 2, Hh * .72); } });
  bs.set(1); bs.position.set(STONE[0], 1.1, STONE[2] + .26);
  const bst = block(1.8, 1.8, .5, stoneM, 1); bst.position.set(STONE[0], .9, STONE[2]); bst.castShadow = true; S.scene.add(bst);

  // battlefield litter: dropped shields, helmets and spears (shown after the battle)
  const litter = new THREE.Group(); litter.visible = false; S.scene.add(litter);
  const shieldMs = [new THREE.MeshStandardMaterial({ color: '#c8202a' }), new THREE.MeshStandardMaterial({ color: '#f4f0e4' })], metal = new THREE.MeshStandardMaterial({ color: '#8a8a8a', metalness: .6, roughness: .4 });
  for (let i = 0; i < 40; i++) { const x = -6 + R() * 22, z = -8 + R() * 16;
    const o = i % 3 === 0 ? new THREE.Mesh(new THREE.CylinderGeometry(.4, .4, .06, 12), shieldMs[i % 2]) : i % 3 === 1 ? new THREE.Mesh(new THREE.SphereGeometry(.25, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), metal) : block(.05, .05, 2.4, new THREE.MeshStandardMaterial({ color: '#6b4a2c' }), 1);
    o.position.set(x, .05, z); o.rotation.y = R() * 6; if (i % 3 === 0) o.rotation.x = .1; litter.add(o); }
  // dust of the clash
  const puffT = TX.tex(TX.blob({ c0: 'rgba(255,255,255,.9)', c1: 'rgba(255,255,255,.2)' }), { clamp: true });
  const dust = [...Array(18)].map((_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffT, color: '#d8c8a0', transparent: true, depthWrite: false })); s.visible = false; s.userData = [(R() - .5) * 14, (R() - .5) * 10, 2 + R() * 3]; S.scene.add(s); return s; });

  // Modena's town hall: warm plaster room, a glass case with the bucket, a label, a lamp
  const [hx, , hz] = HALL, hall = new THREE.Group(); hall.position.set(...HALL); S.scene.add(hall);
  const room = new THREE.Mesh(new THREE.BoxGeometry(24, 10, 24), new THREE.MeshStandardMaterial({ color: "#e8d4b0", roughness: .9, side: THREE.BackSide })); room.position.y = 5; hall.add(room);
  const floor = block(24, .4, 24, stdMat('hfl', () => TX.tiles({ base: '#b8603a' })), 6); floor.position.y = -.1; hall.add(floor);
  const plinth = block(1.4, 1.1, 1.4, new THREE.MeshStandardMaterial({ color: '#4a2a1a' }), 1); plinth.position.set(0, .55, -3); hall.add(plinth);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.5, 1.3), new THREE.MeshPhysicalMaterial({ color: '#ffffff', transmission: .9, roughness: .05, transparent: true, opacity: .25 })); glass.position.set(0, 1.85, -3); hall.add(glass);
  const relic = bucketMesh(); relic.position.set(0, 1.45, -3); relic.scale.setScalar(1.1); hall.add(relic);
  const label = board(S, { w: 1.3, h: .5, paper: '#f2e6c4', glow: .3, draw: (g, W, Hh) => { g.fillStyle = '#3a2614'; g.textAlign = 'center'; g.font = `900 ${Hh * .34}px ${FONT}`; g.fillText('LA SECCHIA RAPITA', W / 2, Hh * .45); g.font = `700 ${Hh * .26}px ${FONT}`; g.fillText('1325', W / 2, Hh * .82); } });
  label.set(1); label.position.set(hx, .9, hz - 2.28); label.rotation.x = -.3;
  const ban = board(S, { w: 2.4, h: 3.2, paper: '#2a5ac8', glow: .3, draw: MODF }); ban.set(1); ban.position.set(hx - 3.4, 4.4, hz - 7.95);
  const ban2 = board(S, { w: 2.4, h: 3.2, paper: '#2a5ac8', glow: .3, draw: MODF }); ban2.set(1); ban2.position.set(hx + 3.4, 4.4, hz - 7.95);
  lamp(S, hx, 5.6, hz - 3, { kind: 'shade', intensity: 26, dist: 12, col: '#ffd8a0' });
  hall.visible = false; label.visible = ban.visible = ban2.visible = false;

  return {
    bucket, litter, hall,
    hallOn(on) { hall.visible = label.visible = ban.visible = ban2.visible = on; },
    dust(t, t0, on, cx = 4, cz = 0) { dust.forEach(s => { const [x, z, sz] = s.userData, u = t - t0; s.visible = on && u > 0; if (!s.visible) return; const e = 1 - Math.exp(-u * 1.5);
      s.position.set(cx + x * e, .8 + e * 1.4, cz + z * e); s.scale.setScalar(sz * (.6 + e)); s.material.opacity = Math.max(0, .85 - u * .25); }); },
  };
}

function bucketMesh() {   // wooden stave bucket with two iron bands and a handle
  const g = new THREE.Group(), wood = new THREE.MeshStandardMaterial({ color: '#a8703a', roughness: .7 }), iron = new THREE.MeshStandardMaterial({ color: '#3a3a3a', metalness: .5, roughness: .5 });
  const b = new THREE.Mesh(new THREE.CylinderGeometry(.3, .24, .5, 14), wood); g.add(b);
  for (const y of [-.15, .15]) { const r = new THREE.Mesh(new THREE.TorusGeometry(y > 0 ? .3 : .26, .025, 6, 20), iron); r.rotation.x = Math.PI / 2; r.position.y = y; g.add(r); }
  const h = new THREE.Mesh(new THREE.TorusGeometry(.3, .02, 6, 20, Math.PI), iron); h.position.y = .25; g.add(h);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
}
