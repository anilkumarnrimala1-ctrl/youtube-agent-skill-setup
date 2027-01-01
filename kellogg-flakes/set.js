// set.js — the Kellogg brothers, Battle Creek Sanitarium, Michigan, 1894. KITCHEN: stove, the pot of boiled wheat
// (fresh → stale), the hand-cranked roller and a baking tray that fills with flakes; DINING: long table of patients
// in white; COURT: the judge's bench and the two lawyers' tables.
import * as THREE from 'three';
import * as TX from './engine/tex.js';
import { stdMat, block, flame } from './engine/world.js';
import { atmos, room, lamp, dust, crate } from './engine/town.js';
import { board } from './engine/info.js';
import { skyEnv } from './engine/elements.js';

export const KIT = [0, 0], DIN = [40, 0], COURT = [80, 0], POT = [-1.6, 0, -2.4], ROLL = [1.0, 0, -2.3];
const INK = '#1b1714', font = n => `900 ${n}px "Inter Display"`;
const plate = (text, sub, bg = '#2a2018', fg = '#f2e6c4') => (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = fg; g.textAlign = 'center'; g.font = font(Math.min(130, W / text.length * 1.6)); g.fillText(text, W / 2, H * (sub ? .52 : .66)); if (sub) { g.font = font(56); g.fillText(sub, W / 2, H * .85); } };

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  atmos(S, 'interior', { exp: 1.1 });
  const steel = new THREE.MeshStandardMaterial({ color: '#b8bcc0', metalness: .8, roughness: .3, envMap: skyEnv(S) });
  const [kx, kz] = KIT;
  room(S, { x: kx, z: kz, w: 9, d: 7, h: 3.6, paper: '#e8e0c8', paper2: '#d8d0b8', wood: '#5a4a3a', floor: '#8a6a4a', windows: 2 });
  // iron stove and the pot of wheat
  const stove = block(1.4, .85, .8, new THREE.MeshStandardMaterial({ color: '#2a2a2e', roughness: .5, metalness: .4 }), 1); stove.position.set(POT[0], .425, POT[2]); S.scene.add(stove);
  const pipeS = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, 2.6, 12), stove.material); pipeS.position.set(POT[0] + .4, 2.1, POT[2] - .25); S.scene.add(pipeS);
  flame(S, POT[0] - .2, .25, POT[2] + .41, .35, { intensity: 4, dist: 4 });
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(.32, .28, .4, 24, 1, true), steel); pot.material.side = THREE.DoubleSide; pot.position.set(POT[0] - .2, 1.05, POT[2]); S.scene.add(pot);
  const fresh = new THREE.MeshStandardMaterial({ color: '#e8d098', roughness: .6 }), stale = new THREE.MeshStandardMaterial({ color: '#a89a78', roughness: 1 });
  const wheat = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .03, 24), fresh); wheat.position.set(POT[0] - .2, 1.18, POT[2]); S.scene.add(wheat);
  const ladle = block(.04, .5, .04, new THREE.MeshStandardMaterial({ color: '#6a4428' }), 1); ladle.position.set(POT[0] - .05, 1.35, POT[2]); ladle.rotation.z = -.4; S.scene.add(ladle);
  // the roller: two steel drums on a wooden frame with a crank wheel; a tray below catches the flakes
  const R = new THREE.Group(); R.position.set(...ROLL); S.scene.add(R);
  const tbl = block(1.4, .08, .8, stdMat('ktab', () => TX.planks({ base: '#7a5232' })), 1); tbl.position.y = .9; R.add(tbl);
  const tl = block(1.3, .86, .7, stdMat('ktab2', () => TX.planks({ base: '#5a3a22' })), 1); tl.position.y = .43; R.add(tl);
  const fr = stdMat('frame', () => TX.planks({ base: '#6a4428' }));
  for (const x of [-.32, .32]) { const s = block(.06, .5, .3, fr, 1); s.position.set(x, 1.2, -.1); R.add(s); }
  const drums = [1.32, 1.18].map(y => { const d = new THREE.Mesh(new THREE.CylinderGeometry(.065, .065, .6, 20), steel); d.rotation.z = Math.PI / 2; d.position.set(0, y, -.1); R.add(d); return d; });
  const crank = new THREE.Group(); crank.position.set(.38, 1.32, -.1); R.add(crank);
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(.14, .015, 6, 20), new THREE.MeshStandardMaterial({ color: '#2a2a2e', metalness: .5 })); wheel.rotation.y = Math.PI / 2; crank.add(wheel);
  const hand = block(.02, .02, .16, wheel.material, 1); hand.position.set(.05, .12, 0); crank.add(hand);
  const tray = block(.9, .03, .5, steel, 1); tray.position.set(0, .96, .12); R.add(tray);
  const flakeM = [new THREE.MeshStandardMaterial({ color: '#e0a83a', roughness: .5 }), new THREE.MeshStandardMaterial({ color: '#c8862a', roughness: .5 })];
  const fg = new THREE.CircleGeometry(.03, 7), RR = TX.rng(5);
  const flakes = [...Array(160)].map((_, i) => { const f = new THREE.Mesh(fg, flakeM[i % 2]); f.material.side = THREE.DoubleSide; f.position.set((RR() - .5) * .8, .985 + RR() * .03, .12 + (RR() - .5) * .42); f.rotation.set(-Math.PI / 2 + (RR() - .5) * .6, 0, RR() * 6); f.scale.set(1 + RR(), .7 + RR() * .5, 1); f.visible = false; R.add(f); return f; });
  R.traverse(o => { if (o.isMesh) o.castShadow = true; });
  // falling flakes under the drums (drop(t) animates a few in flight)
  const fall = [...Array(14)].map((_, i) => { const f = new THREE.Mesh(fg, flakeM[i % 2]); f.material.side = THREE.DoubleSide; R.add(f); return f; });
  const sacks = crate(S, kx + 3.4, 0, kz - 2.6, { s: .7 });
  const sign = board(S, { w: 1.9, h: .5, px: 900, paper: '#2a2018', glow: .2, draw: plate('SANITARIUM KITCHEN') }); sign.position.set(kx, 2.9, kz - 3.32); sign.set(1);
  lamp(S, kx - .4, 3.3, kz - 1.6, { kind: 'shade', intensity: 10, shadow: true });
  dust(S, [kx - 4, kx + 4, 0, 3, kz - 3, kz + 2], { n: 100, size: .03 });

  const [dx, dz] = DIN;
  room(S, { x: dx, z: dz, w: 11, d: 8, h: 4, paper: '#d8e0d8', paper2: '#c8d0c8', wood: '#6a7a6a', floor: '#9a8a70', windows: 3 });
  const dt = block(4.4, .06, 1.1, new THREE.MeshStandardMaterial({ color: '#f4f2ea', roughness: .7 }), 1); dt.position.set(dx, .78, dz - 1.9); S.scene.add(dt);
  const dl = block(4.3, .74, 1.0, stdMat('dtab', () => TX.planks({ base: '#6a4a30' })), 1); dl.position.set(dx, .37, dz - 1.9); S.scene.add(dl);
  const bowlM = new THREE.MeshStandardMaterial({ color: '#f2f0ea', roughness: .4 }), gruel = new THREE.MeshStandardMaterial({ color: '#c8c0a0', roughness: .9 });
  const dish = [...Array(5)].map((_, i) => { const b = new THREE.Mesh(new THREE.SphereGeometry(.12, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), bowlM); b.position.set(dx - 1.6 + i * .8, .93, dz - 1.6); S.scene.add(b);
    const c = new THREE.Mesh(new THREE.CircleGeometry(.11, 16), gruel); c.rotation.x = -Math.PI / 2; c.position.set(dx - 1.6 + i * .8, .92, dz - 1.6); S.scene.add(c); return c; });
  const dsign = board(S, { w: 3.2, h: .7, px: 1000, paper: '#2a3a30', glow: .2, draw: plate('BATTLE CREEK SANITARIUM', null, '#2a3a30') }); dsign.position.set(dx, 3.1, dz - 3.82); dsign.set(1);
  for (const x of [-3, 0, 3]) lamp(S, dx + x, 3.7, dz - 1.6, { kind: 'bulb', intensity: 7 });

  const [cx, cz] = COURT;
  room(S, { x: cx, z: cz, w: 11, d: 8, h: 4.4, paper: '#5a3a2a', paper2: '#4a2e20', wood: '#3a2414', floor: '#6a4428', windows: 2 });
  const bench = block(2.6, 1.4, .9, stdMat('bench', () => TX.planks({ base: '#4a2a18' })), 1); bench.position.set(cx, .7, cz - 3); S.scene.add(bench);
  const bt = block(2.8, .08, 1.0, new THREE.MeshStandardMaterial({ color: '#2a1810', roughness: .4 }), 1); bt.position.set(cx, 1.44, cz - 3); S.scene.add(bt);
  for (const x of [-2.2, 2.2]) { const t2 = block(1.4, .8, .7, stdMat('ltab', () => TX.planks({ base: '#5a3a22' })), 1); t2.position.set(cx + x, .4, cz - .8); S.scene.add(t2); }
  const seal = board(S, { w: 2.4, h: .6, px: 900, paper: '#e8d8a8', draw: plate('KELLOGG v. KELLOGG', null, '#e8d8a8', '#2a1810') }); seal.position.set(cx, 3.2, cz - 3.82); seal.set(1);
  lamp(S, cx, 4, cz - 1.5, { kind: 'shade', intensity: 10, shadow: true });

  return {
    stale(on) { wheat.material = on ? stale : fresh; },
    roll(t, t0, on) {   // crank turns, flakes fall and pile up on the tray from t0
      const u = Math.max(0, t - t0); crank.rotation.x = on ? -u * 6 : 0; drums.forEach((d, i) => d.rotation.x = on ? (i ? 1 : -1) * u * 8 : 0);
      const n = on ? Math.min(flakes.length, Math.floor(u * 70)) : 0; flakes.forEach((f, i) => f.visible = i < n);
      fall.forEach((f, i) => { const ph = (u * 1.4 + i / fall.length) % 1; f.visible = on && t >= t0; f.position.set(-.25 + (i % 7) * .08, 1.12 - ph * .14, -.02 + ph * .1); f.rotation.set(ph * 9 + i, i, ph * 5); });
    },
    toasted(on) { flakes.forEach(f => f.material = on ? flakeM[1] : f.material); },
    flakeBowls(on) { dish.forEach(c => c.material = on ? flakeM[0] : gruel); },
  };
}
