// set.js — a home kitchen at 3 AM: counter, a microwave (door opens, window glows while running, LED timer), a plate with pizza,
// a fridge, a doorway for Mom, and the ceiling light she switches on.
import * as THREE from 'three';
import { block } from './engine/world.js';
import { atmos, room, dust } from './engine/town.js';

export const MW = [.2, 1.12, -2.45], CTR = [0, 0, -2.5], DOOR = [-.85, 0, -1.55], PLATE = [-.55, .97, -2.35];
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .6, ...o });

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  atmos(S, 'interior', { exp: 1.0 });
  room(S, { w: 8, d: 7, h: 3.2, paper: '#a8c0c8', paper2: '#98b0b8', wood: '#3a4a52', floor: '#8a7a68', windows: 0 });
  const ctr = block(3.2, .9, .7, M('#e8e0d0'), 1); ctr.position.set(CTR[0], .45, CTR[2]); S.scene.add(ctr);
  const top = block(3.3, .05, .75, M('#5a5a62', { roughness: .3 }), 1); top.position.set(CTR[0], .925, CTR[2]); S.scene.add(top);
  const fridge = block(.85, 1.9, .7, M('#f2f2f2', { roughness: .4 }), 1); fridge.position.set(2.3, .95, -2.6); S.scene.add(fridge);
  const frame = block(1.1, 2.2, .1, M('#6a4a2a'), 1); frame.position.set(-2.4, 1.1, -3.45); S.scene.add(frame);
  const dark = block(.9, 2.05, .02, M('#1a1a22'), 1); dark.position.set(-2.4, 1.03, -3.39); S.scene.add(dark);
  // microwave
  const mw = new THREE.Group(); mw.position.set(...MW); S.scene.add(mw);
  const body = block(.6, .36, .42, M('#2a2a30', { metalness: .4, roughness: .3 }), 1); mw.add(body);
  const winM = M('#ffcf70', { emissive: '#ff9a30', emissiveIntensity: 0 });
  const hinge = new THREE.Group(); hinge.position.set(-.3, 0, .215); mw.add(hinge);
  const door = block(.44, .32, .02, M('#1a1a20'), 1); door.position.set(.22, 0, 0); hinge.add(door);
  const win = block(.32, .22, .01, winM, 1); win.position.set(.2, 0, .012); hinge.add(win);
  const lc = document.createElement('canvas'); lc.width = 256; lc.height = 128; const lg = lc.getContext('2d'), ltex = new THREE.CanvasTexture(lc);
  const led = new THREE.Mesh(new THREE.PlaneGeometry(.14, .07), new THREE.MeshBasicMaterial({ map: ltex, toneMapped: false })); led.position.set(MW[0] + .22, MW[1] + .08, MW[2] + .225); S.scene.add(led);
  const drawLed = s => { lg.fillStyle = '#050805'; lg.fillRect(0, 0, 256, 128); lg.fillStyle = '#4aff7a'; lg.font = '900 92px monospace'; lg.textAlign = 'center'; lg.fillText(s, 128, 98); ltex.needsUpdate = true; };
  const inLight = new THREE.PointLight('#ffb050', 0, 2.5); inLight.position.set(MW[0], MW[1] + .5, MW[2] + .5); S.scene.add(inLight);
  // plate + pizza slice
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(.16, .13, .02, 24), M('#f8f8f8')); plate.position.set(...PLATE); S.scene.add(plate);
  const slice = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, .02, 3, 1, false, 0, Math.PI / 3), M('#e8b048')); slice.position.set(PLATE[0], PLATE[1] + .02, PLATE[2] + .02); S.scene.add(slice);
  // ceiling light (Mom switches it on)
  const ceil = new THREE.PointLight('#fff4e0', 0, 12); ceil.position.set(0, 3.0, -1); S.scene.add(ceil);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.12, 12, 8), M('#ffffff', { emissive: '#fff4d0', emissiveIntensity: 0 })); bulb.position.set(0, 3.1, -1); S.scene.add(bulb);
  dust(S, [-4, 4, 0, 3, -3, 2], { n: 50, size: .02 });
  let ls = null; const ledSet = s => { if (s !== ls) { ls = s; drawLed(s); } };
  return { run: (on, t) => { winM.emissiveIntensity = on ? 1.4 + .2 * Math.sin(t * 9) : 0; inLight.intensity = on ? 2.5 : 0; },
    door: u => (hinge.rotation.y = -u * 1.6), led: ledSet, slice: v => (slice.visible = v),
    light: v => { ceil.intensity = v ? 4 : 0; bulb.material.emissiveIntensity = v ? 3 : 0; S.renderer.toneMappingExposure = v ? .95 : .75; } };
}
