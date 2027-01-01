// set.js — Piazza dei Miracoli, Pisa. Tower at TOWER on a lawn; cathedral to −x, baptistery further. The tower leans toward +x.
// tower(floors, lean, sink): shows 1…8 storeys (base, 6 arcaded galleries, belfry); upper storeys bend back slightly (built taller on the low side).
import * as THREE from 'three';
import * as TX from './engine/tex.js';
import { daySky, terrain, block, place } from './engine/world.js';
import { house, trees, mountains } from './engine/scenery.js';

export const TOWER = [0, 0], H = () => 0, FLOOR_H = 5.6, R = 4.2;

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  daySky(S, { fog: '#e6eef4', fogD: .004, keyCol: '#fff2dc', key: 3.2, top: '#3a7ad0' });
  const lawn = new THREE.MeshStandardMaterial({ map: TX.tex(TX.ground({ cols: ['#5f9a3a', '#6aa844', '#558f34', '#74b04a'] }), { repeat: [80, 80] }), roughness: 1 });
  terrain(S, H, { size: 500, seg: 10, mat: lawn });
  mountains(S, { r0: 220, r1: 320, h: [30, 70], cols: ['#8aa0b0', '#94aabb', '#7e96a8'] });
  // paths
  const pathM = new THREE.MeshStandardMaterial({ color: '#d8ccb4', roughness: 1 });
  for (const [x, z, w, d] of [[-30, 9, 90, 3], [0, -14, 3, 30]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), pathM); p.rotation.x = -Math.PI / 2; p.position.set(x, .02, z); p.receiveShadow = true; S.scene.add(p); }
  // white marble with faint grey bands
  const marbleTex = TX.canvas(512, 512, (g, w, h) => { g.fillStyle = '#f2eee4'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(120,120,130,.18)'; for (let y = 0; y < h; y += 32) g.fillRect(0, y, w, 6); TX.speckle(g, w, h, ['rgba(0,0,0,.05)', 'rgba(255,255,255,.4)'], 900, 2); });
  const marble = new THREE.MeshStandardMaterial({ map: TX.tex(marbleTex, { repeat: [4, 2] }), roughness: .55 });
  const dark = new THREE.MeshStandardMaterial({ color: '#4a4a52', roughness: .8 });
  // cathedral (Duomo): long nave, transept, striped facade, dome
  const duomo = new THREE.Group();
  const nave = block(34, 14, 12, marble, 1); place(nave, 0, 7, 0); duomo.add(nave);
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(6.3, 6.3, 34, 3, 1), new THREE.MeshStandardMaterial({ color: '#8a6a5a' })); roof.rotation.z = Math.PI / 2; roof.rotation.x = Math.PI / 6; roof.position.set(0, 15.5, 0); roof.scale.set(1, 1, .45); duomo.add(roof);
  const tr = block(10, 12, 26, marble, 1); place(tr, 4, 6, 0); duomo.add(tr);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(4.5, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), marble); dome.position.set(4, 18, 0); duomo.add(dome);
  for (let i = 0; i < 4; i++) { const arc = block(.4, 1, 12.2, dark, 1); place(arc, -17.1, 3 + i * 3, 0); duomo.add(arc); }
  duomo.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); duomo.position.set(-40, 0, -6); S.scene.add(duomo);
  const bapt = new THREE.Group(); const bc = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 16, 32), marble); bc.position.y = 8; bapt.add(bc);
  const bd = new THREE.Mesh(new THREE.ConeGeometry(9.4, 9, 32), new THREE.MeshStandardMaterial({ color: '#b8b0a0' })); bd.position.y = 20.5; bapt.add(bd);
  bapt.traverse(o => { if (o.isMesh) o.castShadow = true; }); bapt.position.set(-90, 0, -8); S.scene.add(bapt);
  // town houses beyond the walls
  const cols = ['#e8c89a', '#d8a878', '#e8d8b8', '#c89070', '#f0d8a8'];
  for (let i = 0; i < 14; i++) house(S, H, -80 + i * 11, 75, { w: 9, d: 7, h: 9 + (i % 3) * 3, wallCol: cols[i % 5], roof: '#b0533a', ry: Math.PI, seed: 70 + i });
  const wallM = new THREE.MeshStandardMaterial({ color: '#c8a880', roughness: 1 }); const cw = block(220, 8, 2, wallM, 1); place(cw, -10, 4, 64); S.scene.add(cw);
  trees(S, H, [[30, 22, 1.4], [38, 20, 1.2], [46, 24, 1.5], [-120, 20, 1.3], [60, -30, 1.4]], { kind: 'cypress' });

  // ——— the tower: a chain of storeys, each a child of the one below so a lean carries up; a pivot at the base edge ———
  const pivot = new THREE.Group(); pivot.position.set(TOWER[0] + R, 0, TOWER[1]); S.scene.add(pivot);
  const floors = [];
  let parent = pivot;
  for (let i = 0; i < 8; i++) {
    const f = new THREE.Group(); f.position.set(i ? 0 : -R, i ? FLOOR_H : 0, 0);
    const bell = i === 7, rr = bell ? R * .62 : R * (i ? .82 : .9);
    const core = new THREE.Mesh(new THREE.CylinderGeometry(rr, rr, FLOOR_H * (bell ? .8 : 1), 28), marble); core.position.y = FLOOR_H * (bell ? .4 : .5); f.add(core);
    // dark arch openings + columns on the galleries
    const nCol = bell ? 12 : i ? 20 : 15;
    for (let c = 0; c < nCol; c++) { const a = c / nCol * Math.PI * 2;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, FLOOR_H * (bell ? .65 : .82), 6), marble); col.position.set(Math.cos(a) * (bell ? rr + .35 : R), FLOOR_H * (bell ? .36 : .45), Math.sin(a) * (bell ? rr + .35 : R)); f.add(col);
      const arch = new THREE.Mesh(new THREE.PlaneGeometry(.75, FLOOR_H * .55), dark); arch.position.set(Math.cos(a + Math.PI / nCol) * (rr + .02), FLOOR_H * .45, Math.sin(a + Math.PI / nCol) * (rr + .02)); arch.lookAt(arch.position.x * 2, arch.position.y, arch.position.z * 2); f.add(arch); }
    const corn = new THREE.Mesh(new THREE.CylinderGeometry(bell ? rr + .6 : R + .35, bell ? rr + .6 : R + .35, .45, 32), marble); corn.position.y = FLOOR_H * (bell ? .8 : 1) - .2; f.add(corn);
    f.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
    parent.add(f); floors.push(f); parent = f;
  }
  // scaffolding + a crane for the building years
  const wood = new THREE.MeshStandardMaterial({ color: '#8a6a44', roughness: 1 });
  const scaff = new THREE.Group();
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; for (let y = 0; y < 4; y++) { const p = block(.18, FLOOR_H, .18, wood, 1); place(p, Math.cos(a) * (R + 1.3), FLOOR_H * (y + .5), Math.sin(a) * (R + 1.3)); scaff.add(p); } }
  for (let y = 1; y <= 4; y++) { const ring = new THREE.Mesh(new THREE.TorusGeometry(R + 1.3, .1, 4, 24), wood); ring.rotation.x = Math.PI / 2; ring.position.y = y * FLOOR_H; scaff.add(ring); }
  scaff.traverse(o => { if (o.isMesh) o.castShadow = true; }); S.scene.add(scaff);
  // barrier + counterweights (1990s)
  const lead = new THREE.Group(); for (let k = 0; k < 6; k++) { const b = block(1.2, .8, 1.2, new THREE.MeshStandardMaterial({ color: '#5a5a62' }), 1); place(b, -R - .4, .4 + Math.floor(k / 3) * .8, -1.3 + (k % 3) * 1.3); lead.add(b); } S.scene.add(lead);
  const tape = new THREE.Group(); const tapeM = new THREE.MeshStandardMaterial({ color: '#e8322a' });
  for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; const p = block(.12, 1.1, .12, dark, 1); place(p, Math.cos(a) * 9, .55, Math.sin(a) * 9); tape.add(p); }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(9, .06, 4, 48), tapeM); ring.rotation.x = Math.PI / 2; ring.position.y = 1; tape.add(ring); S.scene.add(tape);
  // the soft ground: a muddy ring around the base when we show it sinking
  const mud = new THREE.Mesh(new THREE.CircleGeometry(7, 32), new THREE.MeshStandardMaterial({ color: '#7a6248', roughness: .4 })); mud.rotation.x = -Math.PI / 2; mud.position.y = .03; S.scene.add(mud);

  return {
    floors, scaff, lead, tape, mud,
    // n storeys showing (fractional: the top one rises), lean in degrees, sink metres (the low side sinks), bend: how much upper floors correct back
    tower(n, lean, sink = 0, bend = 1) {
      floors.forEach((f, i) => { f.visible = i < Math.ceil(n); f.scale.y = i === Math.ceil(n) - 1 ? Math.max(.05, n - i) : 1;
        f.rotation.z = i ? (i >= 3 ? .006 * bend : 0) : 0; });
      pivot.rotation.z = -lean * Math.PI / 180; pivot.position.y = -sink;
    },
  };
}
