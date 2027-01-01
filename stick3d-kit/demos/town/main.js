// demo: buildings + atmosphere. LOOK from ?look= or file name
import * as THREE from 'three';
import { makeStage, shoot, stdMat, block } from './engine/world.js';
import * as TX from './engine/tex.js';
import { person, drawPerson, Actor, DRESS, EXPR } from './engine/stick.js';
import { atmos, lamp, shaft, dust, storefront, room, barrel, crate } from './engine/town.js';
import { mountains } from './engine/scenery.js';
const LOOK = new URLSearchParams(location.search).get('look') ?? window.LOOK ?? 'golden';
const S = makeStage(1080, 1920, {}); S.ticks = [];
S.dof.uniforms.aperture.value = .006; S.dof.uniforms.maxblur.value = .012;
const H = () => 0;
const P = (c) => new Actor(person(S), drawPerson, c);
let cam;
if (LOOK === 'saloon') {
  atmos(S, 'interior');
  room(S, { w: 12, d: 9, h: 4.4, bar: true, windows: 3 });
  lamp(S, -2.5, 3.2, -.5, { kind: 'shade', intensity: 14, shadow: true }); lamp(S, 2.8, 3.2, -1.5, { kind: 'shade', intensity: 12 });
  dust(S, [-5, 5, 0, 4, -4, 3], { n: 500, size: .04 });
  const tbl = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, .08, 24), stdMat('tbl', () => TX.planks({ base: '#7a4a2a' }))); tbl.position.set(-2.4, .85, .6); tbl.castShadow = tbl.receiveShadow = true; S.scene.add(tbl);
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(.08, .2, .85), new THREE.MeshStandardMaterial({ color: '#3a2414' })); leg.position.set(-2.4, .42, .6); S.scene.add(leg);
  const bar = P({ ...DRESS.chef, hat: null, apron: '#f2ece0', tunic: '#e8e0d0', moustache: 1 }), a = P({ ...DRESS.cowboy }), b = P({ ...DRESS.banker });
  bar.at(1.6, 0, -2.9, .95).set({ face: EXPR.deadpan, look: -.3 }); a.at(-3, 0, .9).set({ face: EXPR.shocked, look: .5 }); b.at(-1.6, 0, 1.1).set({ face: EXPR.smug, look: -.4 });
  cam = [[-.4, 1.9, 6.2], [-.6, 1.5, -1]];
} else {
  atmos(S, LOOK);
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), stdMat('dirt', () => TX.ground({ cols: ['#b08a5a', '#a07a4a', '#c09a68', '#987048'], spk: ['#7a5a3a', '#d0b080', '#6a4a2a'] }), { repeat: [80, 80] })); gr.receiveShadow = true; S.scene.add(gr);
  mountains(S, { r0: 230, r1: 330, n: 30, h: [14, 34], snow: false, cols: ['#b0745a', '#c08a66', '#9a6a5a'] });
  const lit = LOOK === 'night' || LOOK === 'dusk';
  storefront(S, H, -7, -6, { sign: 'SALOON', ry: .5, lit, seed: 1 });
  storefront(S, H, 2.5, -9, { sign: 'BANK', wall: '#8a9aa0', trim: '#e8e4d8', w: 7, lit, seed: 2, ry: .1 });
  storefront(S, H, 11, -6, { sign: 'GENERAL STORE', wall: '#c09050', w: 8, ry: -.45, lit, seed: 3 });
  storefront(S, H, -15, 3, { sign: 'SHERIFF', wall: '#9a6a48', w: 6, ry: 1.2, lit, seed: 4 });
  if (lit) { lamp(S, -3.4, 3.2, -1.8, { intensity: 22, dist: 16 }); lamp(S, 6, 3.1, -3.5, { intensity: 22, dist: 16 }); }
  dust(S, [-10, 10, 0, 5, -6, 8], { n: 300, col: lit ? '#ffd8a0' : '#fff2d8', size: .05, op: .5 });
  barrel(S, 1, 0, 1.5); crate(S, 1.9, 0, 1.2, { ry: .4 });
  const sh = P({ ...DRESS.police, hat: 'slouch', hatCol: '#3a2a1c', badge: '#e2b33c' }), cw = P({ ...DRESS.cowboy }), fm = P({ ...DRESS.farmer });
  sh.at(-1.2, 0, 2.6).set({ face: EXPR.suspicious, look: .4 }); cw.at(1.4, 0, 3.2).set({ face: EXPR.nervous, look: -.6 }); fm.at(4.2, 0, .5, .95).set({ face: EXPR.surprised, look: -.4 });
  cam = [[.2, 1.8, 9.6], [.6, 1.7, 0]];
}
const fit = () => S.scene.traverse(o => { if (o.isMesh && o.material?.map && o.userData.f) {} });
window.render = t => { Actor.now = t; S.ticks.forEach(f => f(t, S.camera)); shoot(S, cam[0], cam[1]); S.camera.updateMatrixWorld(); S.composer.render(); };
window.DUR = 3; window.READY = true;
