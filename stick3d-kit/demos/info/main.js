// demo: in-world info props — newspaper, tear-off calendar, gauge, pinned map board
import * as THREE from 'three';
import { makeStage, shoot, stdMat } from './engine/world.js';
import * as TX from './engine/tex.js';
import { person, drawPerson, Actor, DRESS, EXPR } from './engine/stick.js';
import { atmos, crate } from './engine/town.js';
import { newspaper, calendar, dial, board } from './engine/info.js';
await document.fonts.load('900 40px "Inter Display"');
const S = makeStage(1080, 1920, {}); S.ticks = [];
S.dof.uniforms.aperture.value = .004; S.dof.uniforms.maxblur.value = .01;
atmos(S, 'golden');
const gr = new THREE.Mesh(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), stdMat('dirt', () => TX.ground({ cols: ['#b08a5a', '#a07a4a', '#c09a68'], spk: ['#7a5a3a', '#d0b080'] }), { repeat: [40, 40] })); gr.receiveShadow = true; S.scene.add(gr);
const man = new Actor(person(S), drawPerson, { ...DRESS.officer });
man.at(-.55, 0, 0).set({ face: EXPR.smug, look: .4, arms: [{ x: 120, y: -40, bend: -30 }, { x: 160, y: -30, bend: -30 }] });
const np = newspaper(S, { name: 'THE VALLEY POST', headline: 'IT RAINED MEAT!', sub: 'Farm wife sees chunks fall from clear sky',
  draw: (g, x, y, w, h) => { g.fillStyle = '#9ac0d8'; g.fillRect(x, y, w, h); g.fillStyle = '#c8505a'; for (let i = 0; i < 40; i++) g.fillRect(x + (i * 53) % w, y + (i * 37) % h, 14, 10); g.fillStyle = '#5a8a3a'; g.fillRect(x, y + h * .75, w, h * .25); } });
np.position.set(-.1, 1.15, .35); np.rotation.y = -.35;
crate(S, .9, 0, .2, { s: .8 }); const cal = calendar(S, { label: 'MONTH' }); cal.position.set(.9, 1.02, .62); cal.rotation.y = -.25;
const gauge = dial(S, { min: -20, max: 60, unit: '°C', red: [40, 60], label: 'TEMP' }); gauge.position.set(.15, 2.2, -.4); gauge.rotation.y = -.1;
const bd = board(S, { w: 1.1, h: .75, draw: (g, W, H, p) => { g.strokeStyle = '#1b1714'; g.lineWidth = 6; g.setLineDash([18, 12]); g.beginPath(); g.moveTo(W * .1, H * .8); g.bezierCurveTo(W * .3, H * .2, W * .6, H * .9, W * .9, H * .25); g.stroke(); g.setLineDash([]);
  g.strokeStyle = '#2aa8c8'; g.lineWidth = 12; g.beginPath(); for (let i = 0; i <= 60 * p; i++) { const u = i / 60; g.lineTo(W * (.1 + .8 * u), H * (.8 - .55 * u) + Math.sin(u * 40) * 30); } g.stroke();
  g.fillStyle = '#1b1714'; g.font = '900 46px "Inter Display"'; g.fillText('PORT', W * .04, H * .95); g.fillText('AIRFIELD', W * .62, H * .15); } });
bd.position.set(-1.6, 1.5, -1.1); bd.rotation.y = .35;
window.render = t => { Actor.now = t; S.ticks.forEach(f => f(t, S.camera)); const u = Math.min(1, (t % .75) / .6);
  cal.show(6, 5, Math.min(1, Math.max(0, (t - .85) / .5))); gauge.set(-20 + 80 * u); bd.set(u);
  const C = [[[.05, 1.3, 1.5], [-.1, 1.2, .35], 40], [[1.05, 1.1, 1.45], [.9, 1.02, .62], 34], [[.2, 2.22, .5], [.15, 2.2, -.4], 36], [[-1.1, 1.55, .3], [-1.6, 1.5, -1.1], 42]][Math.min(3, Math.floor(t / .75))];
  shoot(S, C[0], C[1]); S.camera.fov = C[2]; S.camera.updateProjectionMatrix(); S.camera.updateMatrixWorld(); S.composer.render(); };
window.DUR = 3; window.READY = true;
