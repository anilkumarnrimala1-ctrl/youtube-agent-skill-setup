// set.js — a wheat farm in Western Australia, 1932, at midday. Units: metres. The wheat field lies north of the road (z < -5),
// the red dirt road runs along x at z ≈ 0–3, the farmhouse and windmill stand behind the field.
import * as THREE from 'three';
import * as TX from './engine/tex.js';
import { daySky, terrain, grass, block, place, stdMat, smoke } from './engine/world.js';

const nz = (x, z) => Math.sin(x * .07 + 1.7) * Math.cos(z * .06) + .5 * Math.sin(x * .17 + z * .13);
export const H = (x, z) => .25 * nz(x, z) * Math.min(1, Math.abs(z - 1.5) / 6) + Math.max(0, -z - 90) * .05;   // flat road, gentle land, rising far hills
export const inField = (x, z) => x > -32 && x < 32 && z < -6 && z > -48;
const OLIVE = '#5f6b45';

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  daySky(S);
  const dirt = new THREE.MeshStandardMaterial({ map: TX.tex(TX.ground({ cols: ['#b5653a', '#a35a33', '#c4774a', '#8f4c2b'], spk: ['#6b3a20', '#d99a6a'] }), { repeat: [1, 1] }), roughness: 1 });
  terrain(S, H, { size: 700, seg: 160, mat: dirt });
  // the wheat, and dry scrub everywhere else
  const fg = new THREE.PlaneGeometry(64, 42, 64, 42).rotateX(-Math.PI / 2), fp = fg.attributes.position;
  for (let i = 0; i < fp.count; i++) { const x = fp.getX(i), z = fp.getZ(i) - 27; fp.setXYZ(i, x, H(x, z) + .03, z); }
  fg.computeVertexNormals();
  const field = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ map: TX.tex(TX.ground({ cols: ['#c9a04a', '#b8903e', '#d8b25a', '#a88438'], spk: ['#8a6a2a', '#ecd28a'], blades: true }), { repeat: [6, 4] }), roughness: 1 }));
  field.receiveShadow = true; S.scene.add(field);
  grass(S, H, { n: 18000, area: [-32, 32, -48, -6], h: .72, blade: { cols: ['#e2c062', '#c4983a', '#f0d684', '#a98232'], ears: '#f6e09a' } });
  grass(S, H, { n: 5000, area: [-90, 90, -120, 40], h: .45, blade: { cols: ['#9a9a4a', '#8a7f3e', '#b0a35a', '#6f6a35'] },
    mask: (x, z) => !inField(x, z) && Math.abs(z - 1.5) > 3.2 });
  const woodM = stdMat('wood', () => TX.planks({ base: '#8a6a48' }));
  // fence along the field (posts + two wires)
  for (let x = -32; x <= 32; x += 2.4) { const p = block(.12, 1.2, .12, woodM, 2); place(p, x, H(x, -5.2) + .55, -5.2); S.scene.add(p); }
  const wireM = new THREE.MeshStandardMaterial({ color: '#555', roughness: .6 });
  for (const y of [.55, 1.0]) { const w = new THREE.Mesh(new THREE.BoxGeometry(64, .02, .02), wireM); w.position.set(0, y, -5.2); S.scene.add(w); }
  // farmhouse: weatherboard walls, corrugated iron roof, veranda
  const wallM = stdMat('weather', () => TX.planks({ base: '#e8e0cc', n: 10 }));
  const ironM = stdMat('iron', () => TX.planks({ base: '#9aa1a6', n: 16 }), { rough: .6 });
  const house = new THREE.Group(); house.position.set(-20, H(-20, -60), -60);
  const walls = block(12, 3.2, 8, wallM, 3); walls.position.y = 1.6; house.add(walls);
  for (const s of [-1, 1]) { const r = block(13, .12, 5.2, ironM, 3); r.position.set(0, 4.1, s * 2.1); r.rotation.x = s * .42; house.add(r); }
  const ver = block(13, .1, 2.4, ironM, 3); ver.position.set(0, 2.9, 5.1); ver.rotation.x = .12; house.add(ver);
  for (let i = 0; i < 5; i++) { const p = block(.15, 2.9, .15, woodM, 2); p.position.set(-6 + i * 3, 1.45, 6.2); house.add(p); }
  const door = block(1.1, 2.1, .1, new THREE.MeshStandardMaterial({ color: '#4a6b8a' })); door.position.set(0, 1.05, 4.02); house.add(door);
  for (const x of [-3.5, 3.5]) { const w = block(1.3, 1.1, .1, new THREE.MeshStandardMaterial({ color: '#2a3442' })); w.position.set(x, 1.8, 4.02); house.add(w); }
  S.scene.add(house);
  // windmill (water pump): four legs, a vane that turns
  const mill = new THREE.Group(); mill.position.set(16, H(16, -56), -56);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = block(.12, 9, .12, ironM, 2); l.position.set(x * .7, 4.5, z * .7); l.rotation.set(-z * .08, 0, x * .08); mill.add(l); }
  const fan = new THREE.Group(); fan.position.set(0, 9.2, .5);
  for (let i = 0; i < 12; i++) { const b = block(.35, 1.8, .03, ironM, 1); b.position.y = 1; const a = new THREE.Group(); a.rotation.z = i / 12 * Math.PI * 2; a.add(b); fan.add(a); }
  mill.add(fan); const tail = block(.05, 1, 2.2, ironM, 1); tail.position.set(0, 9.2, -1.4); mill.add(tail); S.scene.add(mill);
  S.ticks.push(tt => { fan.rotation.z = tt * 1.4; });
  // gum trees: pale trunks, olive clumps
  const barkM = new THREE.MeshStandardMaterial({ color: '#d8d2c4', roughness: .9 }), leafM = new THREE.MeshStandardMaterial({ color: '#6f8a4a', roughness: 1, flatShading: true });
  const R = TX.rng(77);
  for (const [x, z, s] of [[-40, -20, 1.2], [-44, 8, 1], [38, -14, 1.3], [44, 10, 1.1], [-8, -66, 1.4], [30, -70, 1.2], [-60, -50, 1.5], [60, -40, 1.3], [-28, 16, .9], [24, 20, 1]]) {
    const t = new THREE.Group(); t.position.set(x, H(x, z), z); t.scale.setScalar(s);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(.25, .45, 7, 8), barkM); tr.position.y = 3.5; tr.rotation.z = (R() - .5) * .2; t.add(tr);
    for (let k = 0; k < 6; k++) { const c = new THREE.Mesh(new THREE.IcosahedronGeometry(1.6 + R() * 1.2, 0), leafM); c.position.set((R() - .5) * 4, 6.5 + R() * 2.5, (R() - .5) * 4); t.add(c); }
    t.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); S.scene.add(t); }
  // the soldiers' camp: a tent and supply crates by the road
  const tent = new THREE.Mesh(new THREE.ConeGeometry(2.4, 2.6, 4), new THREE.MeshStandardMaterial({ color: '#8a8460', roughness: 1 }));
  tent.position.set(-16, 1.3, 7); tent.rotation.y = Math.PI / 4; tent.castShadow = true; S.scene.add(tent);
  for (const [x, z] of [[-12, 6], [-11.2, 6.6], [-12.4, 7.4]]) { const c = block(.9, .6, .6, woodM, 2); place(c, x, .3, z, x); S.scene.add(c); }
}

// 1930s army truck (faces +x). Returns { g, bed } — add actors to the scene and place them at bed height ≈ 1.3.
export function makeTruck(S) {
  const g = new THREE.Group(), body = new THREE.MeshStandardMaterial({ color: OLIVE, roughness: .8 }), dark = new THREE.MeshStandardMaterial({ color: '#2a2a28', roughness: .9 });
  const woodM = stdMat('wood', () => TX.planks({ base: '#8a6a48' }));
  const add = (m, x, y, z) => { m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  add(new THREE.Mesh(new THREE.BoxGeometry(1.6, .9, 1.5), body), 2.1, 1.05, 0);    // bonnet
  add(new THREE.Mesh(new THREE.BoxGeometry(.2, .8, 1.3), dark), 2.95, 1.05, 0);    // grille
  add(new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.6, 1.9), body), .7, 1.45, 0);    // cab
  add(new THREE.Mesh(new THREE.BoxGeometry(.05, .6, 1.6), new THREE.MeshStandardMaterial({ color: '#9fc0d8', roughness: .2 })), 1.42, 1.75, 0);   // windscreen
  add(new THREE.Mesh(new THREE.BoxGeometry(3.2, .25, 2.1), woodM), -1.6, .95, 0);  // flatbed
  for (const s of [-1, 1]) add(new THREE.Mesh(new THREE.BoxGeometry(3.2, .45, .08), woodM), -1.6, 1.25, s * 1.03);
  add(new THREE.Mesh(new THREE.BoxGeometry(.08, .45, 2.1), woodM), -3.18, 1.25, 0);
  for (const [x, z] of [[2.2, .95], [2.2, -.95], [-1.2, .95], [-1.2, -.95], [-2.4, .95], [-2.4, -.95]]) {
    const w = add(new THREE.Mesh(new THREE.CylinderGeometry(.45, .45, .3, 16), dark), x, .45, z); w.rotation.x = Math.PI / 2; }
  for (const s of [-1, 1]) add(new THREE.Mesh(new THREE.SphereGeometry(.14, 10, 8), new THREE.MeshStandardMaterial({ color: '#fff6d0', emissive: '#fff0b0', emissiveIntensity: .6 })), 2.95, 1.35, s * .55);
  S.scene.add(g); return g;
}

// Lewis gun: cooling shroud, drum magazine on top, tripod. Faces −z. flash(true) shows the muzzle flash.
export function makeGun(S, onGround = true) {
  const g = new THREE.Group(), metal = new THREE.MeshStandardMaterial({ color: '#33363a', roughness: .5, metalness: .4 });
  const add = (m, x, y, z) => { m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
  const shroud = add(new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, 1.1, 14), metal), 0, .75, -.45); shroud.rotation.x = Math.PI / 2;
  const muzzle = add(new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, .25, 8), metal), 0, .75, -1.1); muzzle.rotation.x = Math.PI / 2;
  add(new THREE.Mesh(new THREE.BoxGeometry(.12, .16, .55), metal), 0, .75, .3);
  add(new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .07, 20), metal), 0, .87, .05);     // drum
  add(new THREE.Mesh(new THREE.BoxGeometry(.08, .18, .4), new THREE.MeshStandardMaterial({ color: '#6b4a2c' })), 0, .7, .75);   // stock
  if (onGround) for (const a of [0, 2.1, 4.2]) { const l = add(new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, .85, 6), metal), Math.sin(a) * .25, .34, Math.cos(a) * .25 - .1); l.rotation.set(Math.cos(a) * .4, 0, -Math.sin(a) * .4); }
  const fl = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.tex(TX.blob({ c0: 'rgba(255,250,200,1)', c1: 'rgba(255,170,40,.6)', mid: .3 }), { clamp: true }), color: new THREE.Color(3, 2.6, 1.6), transparent: true, depthWrite: false }));
  fl.position.set(0, .75, -1.35); fl.scale.setScalar(.35); fl.visible = false; g.add(fl);
  const puff = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.tex(TX.blob({ c0: 'rgba(255,255,255,.8)', c1: 'rgba(255,255,255,.3)' }), { clamp: true }), color: '#8a8a8a', transparent: true, depthWrite: false, opacity: 0 }));
  puff.position.set(0, .95, .2); g.add(puff);
  S.scene.add(g);
  return { g, flash: on => { fl.visible = on; fl.scale.setScalar(.28 + Math.random() * .2); }, smoke: (u) => { puff.material.opacity = .7 * Math.sin(Math.PI * Math.min(1, u)); puff.scale.setScalar(.3 + u * .9); puff.position.y = .95 + u * .6; } };
}

// spent cartridges piling up next to the gun: set(n) shows the first n of them
export function makeCasings(S, x, z) {
  const N = 900, m = new THREE.InstancedMesh(new THREE.CylinderGeometry(.028, .028, .14, 6), new THREE.MeshStandardMaterial({ color: '#c9a24a', metalness: .7, roughness: .35 }), N);
  const R = TX.rng(5), d = new THREE.Object3D();
  for (let i = 0; i < N; i++) { const r = Math.sqrt(R()) * (.3 + i / N * .7), a = R() * 7, hgt = Math.max(0, (1 - r) * .45 * (i / N)) + .03;
    d.position.set(x + Math.cos(a) * r, hgt, z + Math.sin(a) * r); d.rotation.set(R() * 3, R() * 3, Math.PI / 2); d.updateMatrix(); m.setMatrixAt(i, d.matrix); }
  m.count = 0; m.castShadow = true; S.scene.add(m);
  return n => { m.count = Math.max(0, Math.min(N, Math.round(n))); };
}
