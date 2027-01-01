// set.js — Hiroshima street (origin, road along x), a country railway (RAIL, train runs along x), Nagasaki office (OFFICE) with a window to −z.
// cloud(i, u): mushroom cloud i grows with u (0…1); flash(i, a): white blast light. Both far beyond the fog, drawn without fog.
import * as THREE from 'three';
import * as TX from './engine/tex.js';
import { daySky, terrain, block, place } from './engine/world.js';
import { house, trees, mountains } from './engine/scenery.js';

export const H = () => 0, RAIL = [0, 200], OFFICE = [400, 0];

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  daySky(S, { fog: '#e8eef2', fogD: .003, keyCol: '#fff4e0', key: 3.0, top: '#3a7ad0' });
  const dirt = new THREE.MeshStandardMaterial({ map: TX.tex(TX.ground({ cols: ['#b8a888', '#a89878', '#c4b494', '#9a8a6a'] }), { repeat: [80, 80] }), roughness: 1 });
  terrain(S, H, { size: 1200, seg: 10, mat: dirt });
  mountains(S, { r0: 260, r1: 380, h: [40, 110], cols: ['#6a8a7a', '#7a9a88', '#5a7a6a'] });
  // Hiroshima street: wooden houses with dark tile roofs, a few pines, poles + wires
  const walls = ['#e8dcc0', '#d8c8a4', '#c8b48e', '#efe4cc'];
  for (let i = 0; i < 10; i++) house(S, H, -40 + i * 8, -9, { w: 7, d: 5.5, h: 4.4 + (i % 3) * .6, wallCol: walls[i % 4], roof: '#3a3c44', door: '#5a3a22', seed: 90 + i });
  for (let i = 0; i < 10; i++) house(S, H, -36 + i * 8, 9, { w: 7, d: 5.5, h: 4 + (i % 2) * .8, wallCol: walls[(i + 1) % 4], roof: '#44464e', door: '#4a3020', ry: Math.PI, seed: 110 + i });
  const pole = new THREE.MeshStandardMaterial({ color: '#5a4a3a', roughness: 1 });
  for (let x = -40; x <= 40; x += 12) { const p = block(.25, 8, .25, pole, 1); place(p, x, 4, -5.2); S.scene.add(p); const bar = block(.12, .12, 1.6, pole, 1); place(bar, x, 7.6, -5.2); S.scene.add(bar); }
  trees(S, H, [[-50, -4, 1.2], [48, 4, 1.1], [60, -20, 1.4], [-60, 20, 1.3]], { kind: 'pine', greens: ['#3a6a3a', '#4a7a40'] });

  // countryside railway: rails along x at z = RAIL[1], rice fields, a small steam train
  const rail = new THREE.MeshStandardMaterial({ color: '#6a6a70', metalness: .6, roughness: .4 });
  for (const dz of [-.75, .75]) { const r = block(600, .15, .12, rail, 1); place(r, 0, .2, RAIL[1] + dz); S.scene.add(r); }
  const tie = new THREE.MeshStandardMaterial({ color: '#4a3a2a' }); for (let x = -120; x <= 120; x += 1.2) { const s = block(.3, .1, 2.4, tie, 1); place(s, x, .1, RAIL[1]); S.scene.add(s); }
  const paddy = new THREE.MeshStandardMaterial({ color: '#7ab04a', roughness: .9 }); for (const [x, z] of [[-40, 220], [10, 225], [60, 218], [-30, 180], [30, 178]]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(36, 14), paddy); f.rotation.x = -Math.PI / 2; f.position.set(x, .05, z); S.scene.add(f); }
  const train = new THREE.Group();
  const black = new THREE.MeshStandardMaterial({ color: '#2a2a30', roughness: .5, metalness: .3 }), brown = new THREE.MeshStandardMaterial({ color: '#6a3a2a', roughness: .7 });
  const boiler = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 6, 20), black); boiler.rotation.z = Math.PI / 2; boiler.position.set(3, 2.2, 0); train.add(boiler);
  const cab = block(2.6, 3, 2.6, black, 1); place(cab, -1, 2.2, 0); train.add(cab);
  const stack = new THREE.Mesh(new THREE.CylinderGeometry(.4, .3, 1.4, 12), black); stack.position.set(5, 3.8, 0); train.add(stack);
  for (const x of [-.5, 1.5, 3.5, 5]) for (const z of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.6, .6, .2, 16), black); w.rotation.x = Math.PI / 2; w.position.set(x, .7, z); train.add(w); }
  for (let c = 0; c < 3; c++) { const car = block(9, 2.8, 2.7, brown, 1); place(car, -8 - c * 10, 2.1, 0); train.add(car);
    for (let k = 0; k < 6; k++) { const win = new THREE.Mesh(new THREE.PlaneGeometry(.9, .8), new THREE.MeshBasicMaterial({ color: '#f2e2b0' })); win.position.set(-11.6 - c * 10 + k * 1.4, 2.6, 1.37); train.add(win); } }
  train.traverse(o => { if (o.isMesh) o.castShadow = true; }); train.position.set(0, .3, RAIL[1]); S.scene.add(train);
  const puffTex = TX.tex(TX.blob({}));
  const steam = [...Array(14)].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: '#f4f4f0', transparent: true, depthWrite: false })); S.scene.add(s); return s; });

  // Nagasaki office: a room with a big window on the far wall, hills and sky outside
  const office = new THREE.Group(); office.position.set(OFFICE[0], 0, OFFICE[1]); S.scene.add(office);
  const wallM = new THREE.MeshStandardMaterial({ color: '#d8ccb0', roughness: .9 });
  const back = new THREE.Shape([[-10, 0], [10, 0], [10, 7], [-10, 7]].map(([x, y]) => new THREE.Vector2(x, y))); back.holes.push(new THREE.Path([[-3.5, 2], [3.5, 2], [3.5, 5.6], [-3.5, 5.6]].map(([x, y]) => new THREE.Vector2(x, y))));
  const bw = new THREE.Mesh(new THREE.ShapeGeometry(back), wallM); bw.position.z = -6; office.add(bw);
  for (const [x, ry] of [[-10, Math.PI / 2], [10, -Math.PI / 2]]) { const sw = new THREE.Mesh(new THREE.PlaneGeometry(14, 7), wallM); sw.position.set(x, 3.5, 1); sw.rotation.y = ry; office.add(sw); }
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(20, 14), wallM); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 7, 1); office.add(ceil);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(20, 14), new THREE.MeshStandardMaterial({ color: '#8a6a4a', roughness: .8 })); fl.rotation.x = -Math.PI / 2; fl.position.set(0, .01, 1); fl.receiveShadow = true; office.add(fl);
  for (const x of [-1.2, 1.2]) { const m = block(.15, 3.6, .15, new THREE.MeshStandardMaterial({ color: '#5a4030' }), 1); place(m, x, 3.8, -6); office.add(m); }
  const outside = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), new THREE.MeshBasicMaterial({ fog: false, map: TX.tex(TX.canvas(512, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5a9ad8'); gr.addColorStop(.7, '#cfe2ee'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#5a7a62'; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 16) g.lineTo(x, h * .62 - Math.sin(x * .02) * 30 - Math.sin(x * .05) * 12); g.lineTo(w, h); g.fill(); g.fillStyle = '#8a8478'; for (let i = 0; i < 40; i++) g.fillRect((i * 53) % w, h * .78 + (i % 4) * 10, 14, 10); })) }));
  outside.position.set(0, 6, -30); office.add(outside);
  const glare = new THREE.Mesh(new THREE.PlaneGeometry(7, 3.6), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, fog: false })); glare.position.set(0, 3.8, -5.98); office.add(glare);
  const lamp = new THREE.PointLight('#fff0d8', 26, 30, 1.4); lamp.position.set(0, 6, 2); office.add(lamp);
  const blastL = new THREE.PointLight('#ffffff', 0, 40, 1); blastL.position.set(0, 4, -4); office.add(blastL);
  const desk = block(5, 1.1, 2.2, new THREE.MeshStandardMaterial({ color: '#6a4a2a' }), 1); place(desk, 2.8, .55, -3); office.add(desk);
  const papers = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .8), new THREE.MeshStandardMaterial({ color: '#f4f0e4' })); papers.rotation.x = -Math.PI / 2; papers.position.set(2.4, 1.12, -3); office.add(papers);

  // peace hall for the ending: a stage, a banner, paper cranes
  const hall = new THREE.Group(); hall.position.set(-120, 0, 0); S.scene.add(hall);
  const hwall = new THREE.Mesh(new THREE.PlaneGeometry(30, 10), new THREE.MeshStandardMaterial({ color: '#e8e0d0' })); hwall.position.set(0, 5, -6); hall.add(hwall);
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(12, 2.4), new THREE.MeshBasicMaterial({ map: TX.tex(TX.canvas(1024, 205, (g, w, h) => { g.fillStyle = '#f8f6f0'; g.fillRect(0, 0, w, h); g.fillStyle = '#1a3a7a'; g.font = '900 120px "Inter Display"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('NO MORE NUCLEAR WEAPONS', w / 2, h / 2 + 6, w - 60); })) }));
  banner.position.set(0, 6.4, -5.9); hall.add(banner);
  const stageB = block(14, .8, 5, new THREE.MeshStandardMaterial({ color: '#7a5a3a' }), 1); place(stageB, 0, .4, -3.5); hall.add(stageB);
  const podium = block(1.4, 1.4, .9, new THREE.MeshStandardMaterial({ color: '#5a3a24' }), 1); place(podium, .9, 1.5, -2.2); hall.add(podium);
  const mic = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .7, 6), new THREE.MeshStandardMaterial({ color: '#2a2a2a' })); mic.position.set(.7, 2.5, -2); mic.rotation.z = .4; hall.add(mic);
  const craneCols = ['#e8322a', '#f2c830', '#2a9ad8', '#7adf6a', '#d86a8a', '#f28a2a'];
  for (let i = 0; i < 60; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(.12, .3, 3), new THREE.MeshStandardMaterial({ color: craneCols[i % 6] })); c.position.set(-6 + (i % 12) * 1.1, 6.5 - Math.floor(i / 12) * .5 - 1.6 * (i % 2 ? 0 : 0), -5.6); c.rotation.z = Math.PI / 2; hall.add(c); }
  const hlamp = new THREE.PointLight('#fff0d8', 30, 30, 1.4); hlamp.position.set(0, 7, 3); hall.add(hlamp);

  // mushroom clouds, far away and without fog. 0: Hiroshima (seen from the street, −z), 1: Nagasaki (seen through the office window)
  const mk = (pos, s) => { const g = new THREE.Group(); g.position.set(...pos); g.scale.setScalar(s);
    const M = c => new THREE.MeshBasicMaterial({ color: c, fog: false, transparent: true });
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(.35, .7, 6, 16), M('#8a7a70')); stem.position.y = 3; g.add(stem);
    const cap = []; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, b = new THREE.Mesh(new THREE.SphereGeometry(1.2, 16, 12), M(['#a89080', '#b8a090', '#8a7468'][i % 3])); b.position.set(Math.cos(a) * 1.6, 6.4 + Math.sin(i * 2) * .3, Math.sin(a) * 1.6); g.add(b); cap.push(b); }
    const top = new THREE.Mesh(new THREE.SphereGeometry(1.8, 16, 12), M('#c8b0a0')); top.position.y = 7.2; g.add(top);
    const fire = new THREE.Mesh(new THREE.SphereGeometry(1.3, 16, 12), M('#ffb05a')); fire.position.y = 6.6; g.add(fire);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.6, .35, 8, 32), M('#b8a898')); ring.rotation.x = Math.PI / 2; ring.position.y = 4.4; g.add(ring);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(2.4, 20, 16), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false, transparent: true })); ball.position.y = 2; g.add(ball);
    g.visible = false; S.scene.add(g); return { g, stem, cap, top, fire, ring, ball }; };
  const clouds = [mk([-520, 0, -30], 30), mk([OFFICE[0] - 6, -4, -28], 2.6)];

  return {
    train, office, hall, glare, blastL,
    cloud(i, u) { const c = clouds[i]; c.g.visible = u > 0; if (u <= 0) return; const e = 1 - Math.exp(-u * 3);
      c.ball.visible = u < .35; c.ball.scale.setScalar(.3 + u * 3); c.ball.material.opacity = Math.max(0, 1 - u / .35);
      c.stem.scale.set(1, Math.max(.05, e), 1); c.stem.position.y = 3 * e;
      const lift = e; [...c.cap, c.top, c.fire].forEach(b => { b.visible = u > .12; }); c.cap.forEach(b => { b.scale.setScalar(.4 + e * .8); });
      c.g.children.forEach(b => { if (b !== c.stem && b !== c.ball && b.userData.y0 === undefined) b.userData.y0 = b.position.y; if (b.userData.y0 !== undefined) b.position.y = b.userData.y0 * (.3 + .7 * lift); });
      c.fire.material.opacity = Math.max(0, 1 - u * 1.5); c.ring.scale.setScalar(.5 + e); },
    trainAt(x, t) { train.position.x = x; steam.forEach(s => s.visible = true); steam.forEach((s, i) => { const age = ((t * 2 + i / steam.length * 3) % 3); s.position.set(x + 5 - age * 6, 4.4 + age * 2, RAIL[1] + Math.sin(i) * .5); const sz = 1.2 + age * 1.6; s.scale.set(sz, sz, 1); s.material.opacity = .8 * (1 - age / 3); }); },
    noSteam() { steam.forEach(s => s.visible = false); },
    flash(a) { glare.material.opacity = a; blastL.intensity = a * 400; },
  };
}
