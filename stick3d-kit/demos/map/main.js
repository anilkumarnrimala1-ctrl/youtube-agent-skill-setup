// demo: table map that draws itself + 30-day check grid, seen from above on a wooden table
import * as THREE from 'three';
import { makeStage, shoot, stdMat, block } from './engine/world.js';
import * as TX from './engine/tex.js';
import { atmos } from './engine/town.js';
import { board, drawMap, checkgrid, calendar } from './engine/info.js';
await document.fonts.load('900 40px "Inter Display"');
const S = makeStage(1080, 1920, {}); S.ticks = [];
S.dof.uniforms.aperture.value = .002; S.dof.uniforms.maxblur.value = .006;
atmos(S, 'golden');
const table = block(3, .1, 3, stdMat('tablewood', () => TX.planks({ base: '#9a6a40' })), 1); table.position.y = -.05; table.receiveShadow = true; S.scene.add(table);
const map = board(S, { w: .9, h: 1.3, px: 900, draw: (g, W, H, p) => drawMap(g, W, H, p, {
  contours: [[.15, .3, .06], [.8, .25, .05], [.75, .6, .07], [.2, .7, .04]], coast: .9,
  labels: [['AIRFIELD', .5, .06, 44], ['PORT', .5, .975, 56]],
  paths: [{ pts: [[.5, .12], [.12, .3], [.3, .85]], dash: 14, w: 4, pin: false }, { pts: [[.5, .12], [.88, .35], [.7, .85]], dash: 14, w: 4, pin: false },
    { pts: [[.62, .86], [.62, .3]], col: '#d8302a', w: 9, from: 0, to: .7 }, { pts: [[.36, .86], [.36, .55]], col: '#2ab8d0', w: 9, zig: .05, from: 0, to: 1 }],
  scale: { u: .82, v0: .2, v1: .85, text: '300 KM' } }) });
map.rotation.x = -Math.PI / 2; map.position.set(0, .03, 0);
const cg = checkgrid(S, { title: '30 DAYS' }); cg.rotation.set(-Math.PI / 2, 0, .25); cg.position.set(-.5, .05, .65);
const cal = calendar(S, { label: 'MONTH' }); cal.position.set(.62, .22, .6); cal.rotation.y = -.4;
window.render = t => { S.ticks.forEach(f => f(t, S.camera)); const p = Math.min(1, t / 3); map.set(p); cg.set(Math.round(p * 30)); cal.show(p < .9 ? 5 : 6, 5, p < .9 ? 1 : (p - .9) * 10);
  shoot(S, [0, 2.05, .55], [0, 0, .12]); S.camera.fov = 50; S.camera.updateProjectionMatrix(); S.camera.updateMatrixWorld(); S.composer.render(); };
window.DUR = 3; window.READY = true;
