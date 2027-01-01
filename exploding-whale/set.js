// set.js — Florence, Oregon, 12 Nov 1970. A grey beach with the surf behind, the beached sperm whale ringed with
// dynamite crates, dunes where the crowd stands, the brand-new car, and the blast: fireball, smoke, sand and
// hundreds of blubber chunks on real ballistic arcs (some reach the crowd, one lands on the car).
import * as THREE from 'three';
import * as TX from './engine/tex.js';
import { stdMat, block, flame } from './engine/world.js';
import { atmos, glow } from './engine/town.js';
import { board } from './engine/info.js';
import { water, skyEnv } from './engine/elements.js';
import { mountains } from './engine/scenery.js';

export const WHALE = [0, 0, -6], DUNE = 22, CAR = [6, 0, 15], PLUNGER = [-3, 0, 20];
const G = 6;   // gravity, slowed a little so the rain reads on screen

export function buildSet(S, BOOM, CRUSH) {
  S.ticks = S.ticks ?? [];
  atmos(S, 'noon', { fog: '#d8e4ea', fogD: .004 });
  const sandM = stdMat('sand', () => TX.ground({ cols: ['#c8b48a', '#d4c29a', '#bca880', '#d8c8a4'] }), { repeat: [60, 60] });
  const sand = new THREE.Mesh(new THREE.PlaneGeometry(300, 200).rotateX(-Math.PI / 2), sandM); sand.position.set(0, 0, 70); sand.receiveShadow = true; S.scene.add(sand);
  const wet = new THREE.Mesh(new THREE.PlaneGeometry(300, 12).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#8a8270', roughness: .35, envMap: skyEnv(S) })); wet.position.set(0, .005, -24); S.scene.add(wet);
  water(S, { x: 0, z: -130, w: 400, d: 200, y: -.05, col: '#3a5a6a', speed: .04 });
  const foam = new THREE.Mesh(new THREE.PlaneGeometry(300, 1.2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#f2f2ea', transparent: true, opacity: .8 })); S.scene.add(foam);
  S.ticks.push(t => { foam.position.set(0, .01, -29.5 + Math.sin(t * .8) * 1.2); });
  // dunes: long sandy mounds with dune grass, the crowd stands on their crest
  const duneM = new THREE.MeshStandardMaterial({ color: '#cbb68c', roughness: 1 });
  for (const [x, z, sx, sy] of [[-30, DUNE + 8, 24, 3], [0, DUNE + 8, 30, 2.6], [32, DUNE + 8, 26, 3.2], [-60, DUNE + 6, 30, 4], [62, DUNE + 7, 30, 4]]) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), duneM); d.scale.set(sx, sy, 6); d.position.set(x, 0, z); d.receiveShadow = true; S.scene.add(d); }
  const grassM = new THREE.MeshStandardMaterial({ color: '#7a8a4a', roughness: 1, side: THREE.DoubleSide }); const R0 = TX.rng(3);
  for (let i = 0; i < 160; i++) { const b = new THREE.Mesh(new THREE.ConeGeometry(.08, .6 + R0() * .5, 3), grassM); b.position.set((R0() - .5) * 90, .3, DUNE + 1 + R0() * 2); S.scene.add(b); }
  mountains(S, { r0: 160, r1: 260, n: 20, h: [20, 50], snow: false, cols: ['#4a6a5a', '#5a7a64', '#3a5a4a'], arc: [Math.PI * .1, Math.PI * .9] });

  // the whale: a sperm whale on its side — boxy head, long body, flukes
  const skin = new THREE.MeshStandardMaterial({ color: '#6e625c', roughness: .5, envMap: skyEnv(S), envMapIntensity: .5 }), belly = new THREE.MeshStandardMaterial({ color: '#8a8a90', roughness: .7 });
  const whale = new THREE.Group(); whale.position.set(...WHALE); S.scene.add(whale);
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(1.6, 7, 10, 20), skin); body.rotation.z = Math.PI / 2; body.scale.set(1, 1, .9); body.position.set(-1, 1.4, 0); whale.add(body);
  const head = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3, 2.9, 4, 4, 4), skin); head.position.set(5, 1.5, 0); whale.add(head);
  const hp = head.geometry.attributes.position; for (let i = 0; i < hp.count; i++) { const x = hp.getX(i), y = hp.getY(i), z = hp.getZ(i), k = 1 - .25 * Math.max(0, x / 2.2) ** 4; hp.setXYZ(i, x, y * k, z * k); } head.geometry.computeVertexNormals();
  const jaw = block(3.4, .3, .9, belly, 1); jaw.position.set(4.9, .2, .4); whale.add(jaw);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(.9, 4, 12), skin); tail.rotation.z = Math.PI / 2; tail.position.set(-7.6, 1, 0); whale.add(tail);
  for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.BoxGeometry(1.6, .14, 2.2), skin); f.position.set(-9.8, .5, s * 1); f.rotation.y = s * .5; whale.add(f); }
  const eye = new THREE.Mesh(new THREE.SphereGeometry(.12, 10, 8), new THREE.MeshStandardMaterial({ color: '#111' })); eye.position.set(3.2, 1.1, 1.3); whale.add(eye);
  whale.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  // a few deep pocks: what is left after the blast (shown with gone=true)
  const crater = new THREE.Mesh(new THREE.SphereGeometry(1.8, 16, 10), new THREE.MeshStandardMaterial({ color: '#8a2a2a', roughness: .8 })); crater.position.set(.5, 3, 1.2); crater.scale.set(1.6, .6, .6); crater.visible = false; whale.add(crater);

  // dynamite crates stacked against the leeward side
  const crateM = stdMat('tnt', () => TX.canvas(128, 128, (g, w, h) => { g.fillStyle = '#b8402a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#5a1a10'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8);
    g.fillStyle = '#f2e6c4'; g.font = '900 38px sans-serif'; g.textAlign = 'center'; g.fillText('TNT', w / 2, h / 2 + 14); }));
  const crates = new THREE.Group(); whale.add(crates);
  for (let i = 0; i < 20; i++) { const c = block(.55, .4, .4, crateM, 1); c.position.set(-6 + (i % 10) * 1.3, .2 + Math.floor(i / 10) * .4, 1.9 - Math.floor(i / 10) * .2); c.rotation.y = (i * .37) % .3; c.castShadow = true; crates.add(c); }
  // detonator: a box with a T-handle plunger on a cable
  const det = new THREE.Group(); det.position.set(...PLUNGER); S.scene.add(det);
  const dbox = block(.45, .4, .35, new THREE.MeshStandardMaterial({ color: '#6a4a2a' }), 1); dbox.position.y = .2; det.add(dbox);
  const rodP = new THREE.Group(); det.add(rodP); const rod = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .5, 8), new THREE.MeshStandardMaterial({ color: '#c8c8c8', metalness: .8, roughness: .3, envMap: skyEnv(S) })); rod.position.y = .25; rodP.add(rod);
  const th = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .5, 8), rod.material); th.rotation.z = Math.PI / 2; th.position.y = .5; rodP.add(th); rodP.position.y = .4;
  const cable = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(...PLUNGER), new THREE.Vector3(-3, .02, 10), new THREE.Vector3(-2, .02, 0), new THREE.Vector3(-1, .02, WHALE[2] + 2)]), 40, .02, 5), new THREE.MeshStandardMaterial({ color: '#1b1714' })); S.scene.add(cable);
  // warning sign on the dune
  const sign = board(S, { w: 1.2, h: .8, paper: '#f2d040', glow: .2, draw: (g, W, H) => { g.fillStyle = '#1b1714'; g.textAlign = 'center'; g.font = '900 120px "Inter Display"'; g.fillText('DANGER', W / 2, H * .45); g.font = '900 72px "Inter Display"'; g.fillText('BLASTING', W / 2, H * .8); } });
  sign.position.set(-6.2, 1.5, DUNE - 1.2); sign.rotation.y = .2; sign.set(1);
  const post = block(.1, 1.5, .1, new THREE.MeshStandardMaterial({ color: '#6a4a2a' }), 1); post.position.set(-6.2, .75, DUNE - 1.3); S.scene.add(post);

  // the new car: a pale-green 1970 sedan with a NEW sticker; flatten(u) crushes the cabin
  const car = new THREE.Group(); car.position.set(...CAR); car.rotation.y = -.35; S.scene.add(car);
  const paint = new THREE.MeshPhysicalMaterial({ color: '#9ac8b0', metalness: .4, roughness: .25, clearcoat: 1, envMap: skyEnv(S) });
  const lower = block(4.6, .7, 1.9, paint, 1); lower.position.y = .65; car.add(lower);
  const cabin = new THREE.Group(); cabin.position.y = 1; car.add(cabin);
  const roof = block(2.4, .6, 1.7, paint, 1); roof.position.set(-.2, .3, 0); cabin.add(roof);
  const glassM = new THREE.MeshStandardMaterial({ color: '#2a3a44', roughness: .1, metalness: .3, envMap: skyEnv(S) });
  for (const s of [-1, 1]) { const g2 = block(2.2, .45, .02, glassM, 1); g2.position.set(-.2, .32, s * .86); cabin.add(g2); }
  const ws = block(.02, .45, 1.5, glassM, 1); ws.position.set(1.01, .32, 0); cabin.add(ws);
  const chrome = new THREE.MeshStandardMaterial({ color: '#e8e8e8', metalness: .9, roughness: .2, envMap: skyEnv(S) });
  for (const x of [-2.32, 2.32]) { const b = block(.08, .25, 1.95, chrome, 1); b.position.set(x, .45, 0); car.add(b); }
  for (const [x, z] of [[-1.4, .95], [1.4, .95], [-1.4, -.95], [1.4, -.95]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.36, .36, .25, 18), new THREE.MeshStandardMaterial({ color: '#1b1714' })); w.rotation.x = Math.PI / 2; w.position.set(x, .36, z); car.add(w); }
  const tag = board(S, { w: .9, h: .4, paper: '#fff4c0', glow: .3, draw: (g, W, H) => { g.fillStyle = '#c8302a'; g.font = '900 150px "Inter Display"'; g.textAlign = 'center'; g.fillText('NEW!', W / 2, H * .78); } });
  tag.set(1); car.add(tag); tag.position.set(.2, 1.05, .9); tag.rotation.y = 0;
  car.traverse(o => { if (o.isMesh) o.castShadow = true; });

  // ——— the blast ———
  const puffT = TX.tex(TX.blob({ c0: 'rgba(255,255,255,.85)', c1: 'rgba(255,255,255,.25)' }), { clamp: true });
  const R = TX.rng(17);
  const smoke = [...Array(26)].map((_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffT, color: i < 8 ? '#ffb050' : i < 16 ? '#9a8a7a' : '#c8b490', transparent: true, depthWrite: false }));
    s.userData = [(R() - .5) * 10, 1 + R() * 6, (R() - .5) * 4, 3 + R() * 5]; s.visible = false; S.scene.add(s); return s; });
  const fire = glow(S, WHALE[0], 3, WHALE[2], 1, '#ffb040', 1); fire.visible = false;
  const blubM = [new THREE.MeshStandardMaterial({ color: '#7a3a34', roughness: .6 }), new THREE.MeshStandardMaterial({ color: '#4a4a50', roughness: .5 }), new THREE.MeshStandardMaterial({ color: '#c89a8a', roughness: .7 })];
  // chunk: [p0, v, size]; T = flight time; landing spread from whale to beyond the crowd
  const chunks = [...Array(230)].map((_, i) => { const T = .9 + R() * 4.6, far = i < 70 ? R() * 14 : 16 + R() * 16, ang = (R() - .5) * 2.2;
    const tx = WHALE[0] + Math.sin(ang) * far, tz = WHALE[2] + Math.abs(Math.cos(ang)) * far * (i % 5 ? 1 : -1);
    const p0 = [WHALE[0] + (R() - .5) * 8, 2.5, WHALE[2] + (R() - .5) * 2], sz = .12 + R() ** 2 * .6;
    return { p0, v: [(tx - p0[0]) / T, (G * T) / 2 - (p0[1] - sz) / T, (tz - p0[2]) / T], T, sz, rot: R() * 6 }; });
  // the one that finds the car
  { const T = CRUSH - BOOM, top = [CAR[0], 2.2, CAR[2]], p0 = [WHALE[0] + 1, 3, WHALE[2]]; chunks.push({ p0, v: [(top[0] - p0[0]) / T, (G * T) / 2 + (top[1] - p0[1]) / T, (top[2] - p0[2]) / T], T, sz: .9, rot: 0, car: 1 }); }
  const cg = new THREE.DodecahedronGeometry(1, 0), meshes = chunks.map((c, i) => { const m = new THREE.Mesh(cg, blubM[i % 3]); m.scale.set(c.sz * 1.3, c.sz * .8, c.sz); m.castShadow = true; m.visible = false; S.scene.add(m); return m; });

  return {
    whale, car, rodP,
    blast(t) {
      const u = t - BOOM, on = u > 0;
      smoke.forEach(s => { const [x, y, z, sz] = s.userData, e = 1 - Math.exp(-Math.max(0, u) * 1.6); s.visible = on && u < 9;
        if (s.visible) { s.position.set(WHALE[0] + x * e, y * e + 1 + u * .25, WHALE[2] + z * e); s.scale.setScalar(sz * (.4 + e * 1.2)); s.material.opacity = Math.max(0, .9 * (1 - u / 9)); } });
      fire.visible = on && u < .7; fire.scale.setScalar(4 + u * 30); fire.material.opacity = Math.max(0, 1 - u / .7);
       crates.visible = !on;
      chunks.forEach((c, i) => { const m = meshes[i], tt = Math.min(u, c.T); m.visible = on;
        if (!on) return; m.position.set(c.p0[0] + c.v[0] * tt, c.p0[1] + c.v[1] * tt - .5 * G * tt * tt, c.p0[2] + c.v[2] * tt);
        if (c.car && u >= c.T) m.position.y = 1.2 + c.sz * .4;
        m.rotation.set(c.rot + tt * 3, tt * 2, 0); });
      const k = Math.max(0, Math.min(1, (t - CRUSH) / .12)); cabin.scale.y = 1 - .72 * k; cabin.position.y = 1 - .05 * k; lower.scale.y = 1 - .25 * k;
    },
  };
}
