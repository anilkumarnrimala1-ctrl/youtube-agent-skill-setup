// set.js — Roy Sullivan, Shenandoah National Park, Virginia, 1942–1977. A ranger station with a LIGHTNING STRIKES
// counter by the door, a wooden fire-lookout tower, his pickup, a campground tent, a lake with a dock, Blue Ridge
// mountains and pines; storm rain, and lightning bolts that really strike (bolt + flash light + scorch smoke).
import * as THREE from 'three';
import * as TX from './engine/tex.js';
import { stdMat, block, flame } from './engine/world.js';
import { atmos, storefront, glow, barrel, crate } from './engine/town.js';
import { mountains, trees, rocks, bushes } from './engine/scenery.js';
import { board } from './engine/info.js';
import { water, skyEnv } from './engine/elements.js';

export const H = () => 0, TOWER = [-16, 0, -8], TRUCK = [12, 0, 6], TENT = [-6, 0, 16], DOCK = [22, 0, -2];

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  atmos(S, 'overcast', { top: '#4a5868', horizon: '#9aa8b4', fog: '#8a98a4', fogD: .009, hemi: 1.5, key: 1.4, exp: 1.1, cloudCol: '#6a7480' });
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(500, 500).rotateX(-Math.PI / 2), stdMat('grass', () => TX.ground({}), { repeat: [90, 90] })); gr.receiveShadow = true; S.scene.add(gr);
  mountains(S, { r0: 150, r1: 260, n: 34, h: [30, 60], snow: false, cols: ['#4a6a8a', '#5a7a9a', '#3a5a7a'] });
  const R = TX.rng(9), pines = [];
  for (let i = 0; i < 90; i++) { const a = R() * 7, r = 24 + R() * 40; pines.push([Math.cos(a) * r, Math.sin(a) * r - 10, 1.4 + R() * 1.2]); }
  trees(S, H, pines.filter(([x, z]) => !(x > 10 && x < 40 && z > -20 && z < 8)), { kind: 'pine', seed: 4 });
  trees(S, H, [[-9, -4, 1.5], [7, -6, 1.6], [-13, 11, 1.3], [13, 15, 1.4]], { kind: 'round', seed: 2 });
  bushes(S, H, [[-4, 3], [5, 2.5], [9, 9], [-10, 6]]); rocks(S, H, [[3, 8, .6], [-12, 2, .8]]);
  // the station: a log-brown cabin with its sign, and the counter board by the door
  storefront(S, H, 0, -6, { sign: 'RANGER STATION', wall: '#6a4a2e', trim: '#e8d8b0', w: 8, seed: 3, lit: true });
  const count = board(S, { w: 1, h: .8, paper: '#f2ead0', glow: .25, draw: (g, W, Hh, p) => { const n = Math.round(p * 10);
    g.fillStyle = '#1b1714'; g.textAlign = 'center'; g.font = '900 64px "Inter Display"'; g.fillText('LIGHTNING STRIKES', W / 2, 92); g.fillRect(40, 116, W - 80, 6);
    g.fillStyle = '#d8302a'; g.font = '900 300px "Inter Display"'; g.fillText(String(n), W / 2, Hh - 70); } });
  count.position.set(2.6, 1.6, -2.3);
  // fire lookout: four legs, braces, a cab on top
  const wood = stdMat('tw', () => TX.planks({ base: '#7a5a3a' })), [tx, , tz] = TOWER, TH = 9;
  for (const [dx, dz] of [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.14, .18, TH, 8), wood); l.position.set(tx + dx * (1 - .0), TH / 2, tz + dz); l.castShadow = true; S.scene.add(l); }
  for (let y = 2; y < TH; y += 2.4) for (const s of [-1, 1]) { const b = block(3.4, .12, .12, wood, 1); b.position.set(tx, y, tz + s * 1.6); b.rotation.z = s * .5; S.scene.add(b); const b2 = block(.12, .12, 3.4, wood, 1); b2.position.set(tx + s * 1.6, y + 1, tz); b2.rotation.x = s * .5; S.scene.add(b2); }
  const deck = block(4.4, .2, 4.4, wood, 1); deck.position.set(tx, TH, tz); S.scene.add(deck);
  const cab = block(3, 2.2, 3, stdMat('cab', () => TX.planks({ base: '#8a6a48' })), 1); cab.position.set(tx, TH + 1.2, tz - .4); S.scene.add(cab);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.6, 1.2, 4), new THREE.MeshStandardMaterial({ color: '#4a3a2a' })); roof.rotation.y = Math.PI / 4; roof.position.set(tx, TH + 2.9, tz - .4); S.scene.add(roof);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 1.4, 6), new THREE.MeshStandardMaterial({ color: '#c8c8c8', metalness: .8, envMap: skyEnv(S) })); rod.position.set(tx, TH + 4, tz - .4); S.scene.add(rod);
  // the pickup
  const [kx, , kz] = TRUCK, truck = new THREE.Group(); truck.position.set(kx, 0, kz); truck.rotation.y = -.5; S.scene.add(truck);
  const paint = new THREE.MeshPhysicalMaterial({ color: '#3a6a4a', metalness: .3, roughness: .35, clearcoat: .8, envMap: skyEnv(S) });
  const lo = block(5, .8, 2, paint, 1); lo.position.y = .8; truck.add(lo); const cb = block(1.8, 1, 1.9, paint, 1); cb.position.set(.9, 1.7, 0); truck.add(cb);
  const win = block(.02, .55, 1.6, new THREE.MeshStandardMaterial({ color: '#2a3a44', roughness: .1, envMap: skyEnv(S) }), 1); win.position.set(1.81, 1.8, 0); truck.add(win);
  for (const [x, z] of [[-1.6, 1], [1.6, 1], [-1.6, -1], [1.6, -1]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, .3, 18), new THREE.MeshStandardMaterial({ color: '#1b1714' })); w.rotation.x = Math.PI / 2; w.position.set(x, .42, z); truck.add(w); }
  const door = board(S, { w: 1.1, h: .4, paper: '#3a6a4a', glow: .1, draw: (g, W, Hh) => { g.fillStyle = '#f2d040'; g.font = '900 96px "Inter Display"'; g.textAlign = 'center'; g.fillText('PARK RANGER', W / 2, Hh * .72); } });
  door.set(1); truck.add(door); door.position.set(.9, 1.45, 1.0);
  truck.traverse(o => { if (o.isMesh) o.castShadow = true; });
  // campground: an orange tent and a fire ring
  const [ex, , ez] = TENT, tent = new THREE.Mesh(new THREE.ConeGeometry(1.6, 1.8, 4), new THREE.MeshStandardMaterial({ color: '#e8742a', roughness: .8 })); tent.position.set(ex - 2, .9, ez - 1); tent.rotation.y = Math.PI / 4; tent.castShadow = true; S.scene.add(tent);
  rocks(S, H, [[ex + 1.6, ez - .8, .3], [ex + 2.2, ez - .4, .3], [ex + 1.9, ez - 1.3, .3]], { col: '#7a7468' });
  // lake + dock
  const [dx0, , dz0] = DOCK; water(S, { x: dx0 + 14, z: dz0 - 10, w: 34, d: 34, y: .03, col: '#2a4a5a', speed: .03 });
  const dock = block(2, .15, 7, stdMat('dock', () => TX.planks({ base: '#8a6a48' })), 1); dock.position.set(dx0 + 2, .35, dz0 - 2); S.scene.add(dock);
  for (const z of [-5, -2, 1]) for (const s of [-1, 1]) { const p = block(.15, .8, .15, wood, 1); p.position.set(dx0 + 2 + s * .9, .2, dz0 + z); S.scene.add(p); }
  // the world-record certificate (held up at the end)
  const cert = board(S, { w: 1, h: .75, paper: '#fbf2d8', glow: .25, draw: (g, W, Hh) => { g.strokeStyle = '#c8a040'; g.lineWidth = 16; g.strokeRect(20, 20, W - 40, Hh - 40);
    g.fillStyle = '#1b1714'; g.textAlign = 'center'; g.font = '900 70px "Inter Display"'; g.fillText('WORLD RECORD', W / 2, 140); g.font = '700 40px "Inter Display"'; g.fillText('MOST LIGHTNING STRIKES SURVIVED', W / 2, 220);
    g.fillStyle = '#d8302a'; g.font = '900 220px "Inter Display"'; g.fillText('7', W / 2, Hh - 80); } }); cert.set(1); cert.visible = false;

  // rain: streaks around the camera
  const N = 900, rp = new Float32Array(N * 6), rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(rp, 3));
  const rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: '#c8d4e0', transparent: true, opacity: .45 })); rain.frustumCulled = false; S.scene.add(rain);
  const seeds = [...Array(N)].map(() => [R() * 30 - 15, R() * 20, R() * 30 - 15, .6 + R() * .4]);
  let raining = true;
  S.ticks.push((t, cam) => { rain.visible = raining; if (!raining) return; const c = cam.position;
    seeds.forEach(([x, y, z, s], i) => { const yy = ((y - t * 14 * s) % 20 + 20) % 20 - 6; rp.set([c.x + x, c.y + yy, c.z + z, c.x + x - .05, c.y + yy + .5, c.z + z], i * 6); }); rg.attributes.position.needsUpdate = true; });

  // lightning: a jagged tube from the clouds to the target, a white flash light and an impact glow; smoke afterwards
  const boltM = new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 3.2, 4), fog: false }), bolts = [];
  const flash = new THREE.PointLight('#cfe0ff', 0, 60, 1.2); S.scene.add(flash); const hit = glow(S, 0, 0, 0, 3, '#dfe8ff', 1); hit.visible = false;
  const puffT = TX.tex(TX.blob({ c0: 'rgba(255,255,255,.8)', c1: 'rgba(255,255,255,.2)' }), { clamp: true });
  const smoke = [...Array(6)].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffT, color: '#5a5a5a', transparent: true, depthWrite: false })); s.visible = false; S.scene.add(s); return s; });
  const mkBolt = (target, seed) => { const r = TX.rng(seed), pts = []; for (let i = 0; i <= 14; i++) { const u = i / 14; pts.push(new THREE.Vector3(target[0] + (i < 14 ? (r() - .5) * 3 * (1 - u * .7) : 0) + (1 - u) * 6, target[1] + (1 - u) * 45, target[2] + (i < 14 ? (r() - .5) * 2 : 0) - (1 - u) * 6)); }
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0), 80, .09, 5), boltM); m.visible = false; S.scene.add(m); return m; };
  // fire on the head
  const fire = flame(S, 0, 0, 0, .9, { intensity: 10, dist: 6 }); fire.mesh.visible = false; fire.light.visible = false;

  return {
    count, cert,
    rain(on) { raining = on; },
    // strike at world point p, starting at t0
    strike(t, t0, p, seed = 1) { const u = t - t0; let b = bolts[seed]; if (!b) b = bolts[seed] = { m: mkBolt(p, seed) };
      const on = u > 0 && u < .32 && Math.sin(u * 90) > -.4; b.m.visible = on;
      if (u > 0 && u < .5) { flash.position.set(p[0], p[1] + 4, p[2] + 2); flash.intensity = on ? 260 : 0; hit.visible = on; hit.position.set(p[0], p[1] + .8, p[2] + .2); }
      if (u > .1 && u < 3.5) smoke.forEach((s, i) => { s.visible = true; const e = u - .1; s.position.set(p[0] + Math.sin(i * 2.1) * .3, p[1] + 1.6 + e * .5 + i * .15, p[2] + .2); s.scale.setScalar(.5 + e * .35 + i * .08); s.material.opacity = Math.max(0, .7 * (1 - e / 3.4)); });
    },
    clear() { bolts.forEach(b => b && (b.m.visible = false)); flash.intensity = 0; hit.visible = false; smoke.forEach(s => s.visible = false); fire.mesh.visible = false; fire.light.visible = false; },
    hairFire(p) { fire.mesh.visible = fire.light.visible = true; fire.mesh.position.set(p[0], p[1] + 2.05, p[2] + .05); fire.light.position.set(p[0], p[1] + 2.5, p[2] + .5); },
  };
}
