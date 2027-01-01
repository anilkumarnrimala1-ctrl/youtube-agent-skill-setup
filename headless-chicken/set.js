// set.js — Mike the Headless Chicken, Fruita, Colorado, 1945. Farmyard at the origin (red barn, chopping stump, fence, hens),
// the farmhouse kitchen at KITCHEN, the sideshow tent at FAIR. drawChicken: a cartoon hen/rooster, with or without a head.
import * as THREE from 'three';
import * as TX from './engine/tex.js';
import { stdMat, block } from './engine/world.js';
import { mountains, trees, house, fields, scatter, bushes } from './engine/scenery.js';
import { atmos, room, lamp, dust, crate, barrel, glow } from './engine/town.js';
import { signTex } from './engine/fx.js';
import { INK } from './engine/stick.js';

export const H = () => 0, KITCHEN = [80, 0], FAIR = [-80, 0];

// cartoon chicken on a 512×512 canvas, feet at y 470. p: head (default true), peck 0…1, crow 0…1, flap 0…1, step (walk phase), flip, sit
export function drawChicken(g, p) {
  g.clearRect(0, 0, 512, 512); g.save(); g.translate(256, 470 + (p.bob ?? 0)); g.scale(p.flip ? -1 : 1, 1); g.lineJoin = g.lineCap = 'round';
  const white = p.col ?? '#f7f3ea', st = p.step ?? 0, crow = p.crow ?? 0, head = p.head !== false;
  g.strokeStyle = INK; g.lineWidth = 7;
  // legs
  if (!p.sit) for (const s of [-1, 1]) { const sw = Math.sin(st + (s > 0 ? Math.PI : 0)) * 22, lift = Math.max(0, Math.cos(st + (s > 0 ? Math.PI : 0))) * 14;
    g.strokeStyle = '#e8a020'; g.lineWidth = 9; g.beginPath(); g.moveTo(s * 22, -100); g.lineTo(s * 22 + sw, -lift); g.stroke();
    g.lineWidth = 7; for (const a of [-.5, 0, .5]) { g.beginPath(); g.moveTo(s * 22 + sw, -lift); g.lineTo(s * 22 + sw + 30 * Math.cos(a), -lift + 10 * Math.sin(a)); g.stroke(); } }
  g.rotate(-(p.peck ?? 0) * .55 + crow * .15);
  const by = p.sit ? -90 : -170 - crow * 15;
  // tail feathers
  g.strokeStyle = INK; g.lineWidth = 6;
  for (const [a, c] of [[-.9, white], [-1.2, '#e8e0d0'], [-.6, white]]) { g.fillStyle = c; g.save(); g.translate(-95, by - 20); g.rotate(a); g.beginPath(); g.ellipse(0, -40, 24, 58, 0, 0, 7); g.fill(); g.stroke(); g.restore(); }
  // body
  g.fillStyle = white; g.lineWidth = 7; g.beginPath(); g.ellipse(0, by, 118, 88, -.08, 0, 7); g.fill(); g.stroke();
  g.fillStyle = 'rgba(0,0,0,.08)'; g.beginPath(); g.ellipse(10, by + 36, 100, 46, 0, 0, Math.PI); g.fill();
  // neck + head (or the stump)
  const nx = 72, ny = by - 50, hx = 108 + crow * 10, hy = by - 175 - crow * 40;
  g.fillStyle = white; g.lineWidth = 7; g.beginPath(); g.moveTo(nx - 34, ny + 20); g.quadraticCurveTo(nx - 10, head ? hy + 40 : by - 140, (head ? hx : 96) - 26, head ? hy + 20 : by - 150); g.lineTo((head ? hx : 96) + 28, head ? hy + 24 : by - 146); g.quadraticCurveTo(nx + 40, ny - 10, nx + 50, ny + 30); g.closePath(); g.fill(); g.stroke();
  if (head) {
    g.fillStyle = '#e0352a'; g.lineWidth = 5; for (const [dx, r] of [[-22, 16], [-2, 20], [18, 16]]) { g.beginPath(); g.arc(hx + dx, hy - 46, r, 0, 7); g.fill(); g.stroke(); }
    g.fillStyle = white; g.lineWidth = 7; g.beginPath(); g.arc(hx, hy, 46, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#f0a020'; g.lineWidth = 5; const o = crow * 14; g.beginPath(); g.moveTo(hx + 40, hy - 6); g.lineTo(hx + 82, hy + 2 - o * .3); g.lineTo(hx + 40, hy + 10); g.closePath(); g.fill(); g.stroke();
    if (o) { g.beginPath(); g.moveTo(hx + 40, hy + 12); g.lineTo(hx + 76, hy + 20 + o); g.lineTo(hx + 40, hy + 20); g.closePath(); g.fill(); g.stroke(); }
    g.fillStyle = '#e0352a'; g.beginPath(); g.ellipse(hx + 38, hy + 36, 11, 18, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = INK; g.beginPath(); g.arc(hx + 14, hy - 8, 8, 0, 7); g.fill();
  } else {   // the neck ends in a little capped stump (cartoon: a pink top and a dark clot ring)
    g.fillStyle = '#f2a0a0'; g.lineWidth = 6; g.beginPath(); g.ellipse(96, by - 150, 30, 12, -.1, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#8a2a2a'; g.beginPath(); g.ellipse(100, by - 151, 10, 5, 0, 0, 7); g.fill();
  }
  // wing
  const fl = p.flap ?? 0; g.fillStyle = '#ece6da'; g.lineWidth = 6; g.save(); g.translate(-6, by - 8); g.rotate(-fl * 1.1); g.beginPath(); g.ellipse(-10, 0, 72, 44, -.2, 0, 7); g.fill(); g.stroke();
  g.lineWidth = 4; for (const k of [-20, 0, 20]) { g.beginPath(); g.moveTo(-60, k * .6); g.lineTo(30, k); g.stroke(); } g.restore();
  g.restore();
}

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  atmos(S, 'golden', { fog: '#e8c898', fogD: .005 });
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(600, 600).rotateX(-Math.PI / 2), stdMat('yard', () => TX.ground({ cols: ['#8a9a4a', '#a0a85a', '#7a8a40', '#b0a060'], spk: ['#5a6a2a', '#c8c080', '#6a5a30'] }), { repeat: [100, 100] }));
  gr.receiveShadow = true; S.scene.add(gr);
  const dirt = new THREE.Mesh(new THREE.CircleGeometry(9, 32).rotateX(-Math.PI / 2), stdMat('dirt', () => TX.ground({ cols: ['#a07a50', '#b08a5a', '#8a6a44'], spk: ['#6a4a2a', '#d0b080'] }), { repeat: [4, 4] })); dirt.position.y = .01; S.scene.add(dirt);
  mountains(S, { r0: 230, r1: 330, n: 30, h: [20, 60], cols: ['#8a7aa0', '#9a8aa8', '#7a6a90'] });
  fields(S, H, [[-45, -40, 30, 20], [40, -42, 30, 18], [-42, 40, 30, 22]], {});
  // the farm: red barn, farmhouse, fence, chopping stump, hay
  house(S, H, -6, -10, { w: 9, d: 7, h: 4.6, wall: 'planks', wallCol: '#a83a2a', roof: '#5a4a3a', door: '#f2e6d0', chimney: false, seed: 2 });
  house(S, H, 8, -9, { w: 7, d: 6, h: 3.4, wall: 'planks', wallCol: '#e8e0c8', roof: '#4a5a6a', seed: 3 });
  trees(S, H, [[-16, -6, 1.4], [16, -14, 1.6], [-20, 6, 1.3], [21, 2, 1.2], [3, -22, 1.5]], { kind: 'round', seed: 2 });
  const wood = stdMat('fence', () => TX.planks({ base: '#8a6a48' }));
  for (let x = -12; x <= 12; x += 2) { const p = block(.15, 1.1, .15, wood, 1); p.position.set(x, .55, 6); S.scene.add(p); if (x < 12) for (const y of [.4, .85]) { const r = block(2, .1, .06, wood, 1); r.position.set(x + 1, y, 6); S.scene.add(r); } }
  const stump = new THREE.Mesh(new THREE.CylinderGeometry(.45, .55, .6, 14), stdMat('stump', () => TX.planks({ base: '#7a5a3a', n: 9 }))); stump.position.set(0, .3, 0); stump.castShadow = stump.receiveShadow = true; S.scene.add(stump);
  const ring = new THREE.Mesh(new THREE.CircleGeometry(.44, 20).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#c8a070' })); ring.position.set(0, .61, 0); S.scene.add(ring);
  const hay = new THREE.MeshStandardMaterial({ color: '#d8b860', roughness: 1 });
  for (const [x, z] of [[-3.5, -4], [-2.3, -4.3], [-3, -4, 1]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(1.1, .55, .6), hay); b.position.set(x, z === -4 && x === -3 ? .82 : .28, z); b.castShadow = true; S.scene.add(b); }
  barrel(S, 3.2, 0, -3.5); crate(S, 4, 0, -2.8, { ry: .3 });

  // kitchen: yellow wallpaper, table, stove, lamp
  const [kx, kz] = KITCHEN;
  room(S, { x: kx, z: kz, w: 10, d: 8, h: 3.6, paper: '#d8c070', paper2: '#c8b060', wood: '#7a8a9a', floor: '#9a7048', windows: 2 });
  const table = block(2.4, .08, 1.3, stdMat('tbl', () => TX.planks({ base: '#9a6a40' })), 1); table.position.set(kx, .95, kz - .6); S.scene.add(table);
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.1).rotateX(-Math.PI / 2), stdMat('cloth', () => TX.canvas(128, 128, (c) => { c.fillStyle = '#f4f0e8'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#c8302a'; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) c.fillRect(i * 16, j * 16, 16, 16); }))); cloth.position.set(kx, 1.0, kz - .6); S.scene.add(cloth);
  for (const [dx, dz] of [[-1.1, -.55], [1.1, -.55], [-1.1, .55], [1.1, .55]]) { const l = block(.08, .95, .08, stdMat('tbl', () => TX.planks({ base: '#9a6a40' })), 1); l.position.set(kx + dx, .47, kz - .6 + dz); S.scene.add(l); }
  const stove = block(1.2, 1.1, .8, new THREE.MeshStandardMaterial({ color: '#2a2a2a', metalness: .5, roughness: .5 }), 1); stove.position.set(kx + 3.6, .55, kz - 3.4); S.scene.add(stove);
  lamp(S, kx - 1.5, 3.1, kz - .2, { kind: 'bulb', intensity: 7, shadow: true });
  dust(S, [kx - 4, kx + 4, 0, 3.4, kz - 3.5, kz + 2], { n: 220, size: .03 });

  // the fair: striped sideshow tent, banner, bunting, lights, a pedestal with a spotlight
  const [fx, fz] = FAIR;
  const stripes = TX.tex(TX.canvas(256, 64, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#f4efe4' : '#c8302a'; c.fillRect(i * 32, 0, 32, h); } }), { repeat: [3, 1] });
  const tm = new THREE.MeshStandardMaterial({ map: stripes, roughness: .9, side: THREE.DoubleSide });
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 3.4, 32, 1, true, Math.PI * .3, Math.PI * 1.4), tm); wall.position.set(fx, 1.7, fz - 4); S.scene.add(wall);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(6.6, 3.4, 32, 1, true), tm); roof.position.set(fx, 5.1, fz - 4); S.scene.add(roof);
  const flag = new THREE.Mesh(new THREE.ConeGeometry(.3, .6, 3), new THREE.MeshStandardMaterial({ color: '#e8c030' })); flag.rotation.z = -Math.PI / 2; flag.position.set(fx + .3, 7.3, fz - 4); S.scene.add(flag);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.6), new THREE.MeshStandardMaterial({ map: TX.tex(signTex('MIKE THE HEADLESS CHICKEN', { sub: 'SEE HIM LIVE!  ·  25¢', style: 'banner', w: 1024, h: 256 })), roughness: .8 }));
  sign.position.set(fx, 3.9, fz + 2.1); S.scene.add(sign);
  for (const sx of [-1, 1]) { const p = block(.18, 4.6, .18, stdMat('pole', () => TX.planks({ base: '#e8d8a0' })), 1); p.position.set(fx + sx * 3.3, 2.3, fz + 2); S.scene.add(p); }
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(.5, .6, 1, 18), new THREE.MeshStandardMaterial({ color: '#8a2a5a', roughness: .5 })); ped.position.set(fx, .5, fz - 1); ped.castShadow = ped.receiveShadow = true; S.scene.add(ped);
  const spot = new THREE.SpotLight('#fff2d0', 22, 14, .35, .5, 1.2); spot.position.set(fx, 6, fz + 2); spot.target.position.set(fx, 1, fz - 1); spot.castShadow = true; S.scene.add(spot, spot.target);
  for (let i = 0; i < 14; i++) { const a = i / 13; const x = fx - 6 + a * 12, y = 4.4 - Math.sin(a * Math.PI) * .7; const b = new THREE.Mesh(new THREE.SphereGeometry(.08, 8, 6), new THREE.MeshStandardMaterial({ color: '#ffd070', emissive: '#ffb040', emissiveIntensity: 2.5 })); b.position.set(x, y, fz + 3.4); S.scene.add(b); }
  lamp(S, fx - 3, 3.2, fz + 3, { kind: 'lantern', intensity: 10, cord: .6 }); lamp(S, fx + 3, 3.2, fz + 3, { kind: 'lantern', intensity: 10, cord: .6 });
  return {};
}
