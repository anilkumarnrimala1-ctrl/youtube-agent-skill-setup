// set.js — Belmont Park, New York, 4 June 1923. A turf steeplechase course between white rails with brush jumps,
// a big grandstand packed with spectators, a tote board (odds, later the result), the finish post, and the
// stable barn where Frank Hayes worked (a chalkboard: WINS 0; later the stall plaque SWEET KISS … OF DEATH).
import * as THREE from 'three';
import * as TX from './engine/tex.js';
import { stdMat, block } from './engine/world.js';
import { atmos } from './engine/town.js';
import { mountains, trees, bushes, house } from './engine/scenery.js';
import { board } from './engine/info.js';

export const H = () => 0, JUMP = 0, FINISH = 34, STAND = -26, TOTE = [-14, 0, -9], BARN = [-120, 0, 40];
const FONT = '"Inter Display", sans-serif';

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  atmos(S, 'noon', { fog: '#d6e6ee', fogD: .004 });
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(600, 400).rotateX(-Math.PI / 2), stdMat('grass', () => TX.ground({}), { repeat: [110, 80] })); gr.receiveShadow = true; S.scene.add(gr);
  // the course: a mown, lighter strip
  const turf = new THREE.Mesh(new THREE.PlaneGeometry(600, 8).rotateX(-Math.PI / 2), stdMat('turf', () => TX.ground({ cols: ['#7ab84a', '#8ac454', '#6aa840', '#94cc5a'] }), { repeat: [150, 2] }));
  turf.position.y = .01; turf.receiveShadow = true; S.scene.add(turf);
  mountains(S, { r0: 170, r1: 280, n: 26, h: [14, 30], snow: false, cols: ['#6a8aa0', '#7a9ab0', '#5a7a90'], arc: [Math.PI * 1.05, Math.PI * 1.95] });
  const R = TX.rng(5), tr = [];
  for (let i = 0; i < 70; i++) tr.push([-200 + R() * 400, -45 - R() * 40, 1.3 + R()]);
  for (let i = 0; i < 40; i++) tr.push([-200 + R() * 400, 22 + R() * 30, 1.2 + R()]);
  trees(S, H, tr.filter(([x, z]) => !(x > -138 && x < -100 && z > 26 && z < 62)), { kind: 'round', seed: 3 });
  bushes(S, H, [[-30, 7], [12, 6.5], [50, 7], [-60, -7], [70, -7.5]]);

  // white rails on both sides
  const white = new THREE.MeshStandardMaterial({ color: '#f6f4ee', roughness: .6 });
  for (const z of [-4.2, 4.2]) { for (const y of [.7, 1.05]) { const r = block(600, .08, .08, white, 1); r.position.set(0, y, z); S.scene.add(r); }
    for (let x = -300; x <= 300; x += 3) { const p = block(.1, 1.1, .1, white, 1); p.position.set(x, .55, z); S.scene.add(p); } }
  // brush jumps across the course (the last one at JUMP)
  const brush = stdMat('brush', () => TX.ground({ cols: ['#3a5a24', '#2f4a1c', '#4a6a2a', '#28401a'] }), { repeat: [4, 1] });
  for (const x of [-70, -35, JUMP]) { const j = block(1, 1.15, 8.2, brush, 1); j.position.set(x, .58, 0); j.castShadow = true; S.scene.add(j);
    const top = block(.12, .1, 8.3, white, 1); top.position.set(x - .55, .5, 0); S.scene.add(top);
    for (const z of [-4.2, 4.2]) { const w = block(.6, 1.6, .2, white, 1); w.position.set(x, .8, z); S.scene.add(w); } }
  // finish post with a red disc, and a painted line
  const post = new THREE.Mesh(new THREE.CylinderGeometry(.09, .11, 4.2, 10), white); post.position.set(FINISH, 2.1, -4.6); post.castShadow = true; S.scene.add(post);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .08, 24), new THREE.MeshStandardMaterial({ color: '#d8302a' })); disc.rotation.x = Math.PI / 2; disc.position.set(FINISH, 4.2, -4.55); S.scene.add(disc);
  const line = block(.18, .02, 8.2, white, 1); line.position.set(FINISH, .02, 0); S.scene.add(line);

  // the grandstand: stepped tiers under a long roof on posts, BELMONT PARK on the fascia
  const concrete = new THREE.MeshStandardMaterial({ color: '#d8d2c4', roughness: .9 }), green = new THREE.MeshStandardMaterial({ color: '#2f5a3a', roughness: .7 });
  for (let i = 0; i < 7; i++) { const s = block(70, .6, 1.2, concrete, 1); s.position.set(10, .3 + i * .6, STAND + 4 - i * 1.2 - .6); s.receiveShadow = true; S.scene.add(s); }
  const back = block(70, 7, .4, green, 1); back.position.set(10, 3.5, STAND - 4.6); S.scene.add(back);
  const roof = block(72, .3, 11, new THREE.MeshStandardMaterial({ color: '#3a6a4a', roughness: .6 }), 1); roof.position.set(10, 8.2, STAND - .2); roof.rotation.x = -.06; roof.castShadow = true; S.scene.add(roof);
  for (let x = -24; x <= 44; x += 8) { const c = block(.25, 8.2, .25, white, 1); c.position.set(x, 4.1, STAND + 4.6); S.scene.add(c); }
  const sign = board(S, { w: 12, h: 1.3, paper: '#f4ecd4', glow: .25, px: 1400, draw: (g, W, Hh) => { g.fillStyle = '#2f5a3a'; g.textAlign = 'center'; g.font = `900 ${Hh * .66}px ${FONT}`; g.fillText('BELMONT PARK', W / 2, Hh * .76); } });
  sign.position.set(10, 8.9, STAND + 5.3); sign.set(1);
  for (let x = -20; x <= 40; x += 12) { const fp = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, 2.4, 6), white); fp.position.set(x, 9.6, STAND); S.scene.add(fp);
    const fl = block(1, .6, .02, new THREE.MeshStandardMaterial({ color: x % 24 ? '#c8302a' : '#2a5ac8', side: THREE.DoubleSide }), 1); fl.position.set(x + .52, 10.5, STAND); S.scene.add(fl);
    S.ticks.push(t => { fl.rotation.y = Math.sin(t * 3 + x) * .25; }); }
  // spectators standing at the rail by the finish: a low lawn
  // tote board: odds before the race, the result after (p ≥ .5)
  const ROWS = [['TRAVELLER', '2-1'], ['GOLD RUSH', '3-1'], ['SWEET KISS', '20-1'], ['BLUE MOON', '5-1']];
  const tote = board(S, { w: 3.4, h: 2.6, paper: '#16281e', glow: .45, draw: (g, W, Hh, p) => {
    g.textAlign = 'left'; g.fillStyle = '#f2ead0'; g.font = `900 ${Hh * .1}px ${FONT}`; g.textAlign = 'center';
    g.fillText(p < .5 ? 'ODDS' : 'RESULT', W / 2, Hh * .14); g.fillRect(W * .08, Hh * .18, W * .84, 6);
    if (p < .5) ROWS.forEach(([n, o], i) => { const y = Hh * (.34 + i * .18), hot = n === 'SWEET KISS';
      if (hot) { g.fillStyle = '#e8c020'; g.fillRect(W * .05, y - Hh * .11, W * .9, Hh * .15); }
      g.fillStyle = hot ? '#16281e' : '#f2ead0'; g.font = `900 ${Hh * .095}px ${FONT}`; g.textAlign = 'left'; g.fillText(n, W * .09, y); g.textAlign = 'right'; g.fillText(o, W * .91, y); });
    else { g.fillStyle = '#e8c020'; g.fillRect(W * .05, Hh * .26, W * .9, Hh * .3); g.fillStyle = '#16281e'; g.font = `900 ${Hh * .2}px ${FONT}`; g.textAlign = 'center'; g.fillText('1ST', W * .2, Hh * .48);
      g.textAlign = 'left'; g.font = `900 ${Hh * .13}px ${FONT}`; g.fillText('SWEET KISS', W * .34, Hh * .46);
      g.fillStyle = '#f2ead0'; g.font = `700 ${Hh * .08}px ${FONT}`; g.textAlign = 'center'; g.fillText('2ND  TRAVELLER', W / 2, Hh * .72); g.fillText('3RD  GOLD RUSH', W / 2, Hh * .86); } } });
  tote.position.set(TOTE[0], 3, TOTE[2]); tote.set(.25);
  for (const dx of [-1.3, 1.3]) { const p = block(.18, 2, .18, green, 1); p.position.set(TOTE[0] + dx, 1, TOTE[2] - .1); S.scene.add(p); }

  // the stable: a red barn with an open stall, hay, a chalkboard, and a plaque over the stall
  const [bx, , bz] = BARN;
  house(S, H, bx, bz - 3, { w: 14, d: 7, h: 4.2, wall: 'planks', wallCol: '#a8382a', roof: '#4a4a4a', door: '#6a3e22', chimney: false, seed: 4 });
  const stall = block(3.4, 2.6, .04, new THREE.MeshStandardMaterial({ color: '#4a2e1a' }), 1); stall.position.set(bx + 2, 1.3, bz + .53); S.scene.add(stall);
  const half = block(3.4, 1.1, .15, stdMat('door', () => TX.planks({ base: '#8a5a30' })), 1); half.position.set(bx + 2, .55, bz + .95); half.castShadow = true; S.scene.add(half);
  const hay = stdMat('hay', () => TX.ground({ cols: ['#e8c870', '#d8b458', '#f0d888', '#c8a448'] }));
  for (const [x, z, y] of [[-4.2, 1.8, .4], [-3, 2, .4], [-3.6, 1.9, 1.1]]) { const b = block(1.1, .7, .7, hay, 1); b.position.set(bx + x, y, bz + z); b.castShadow = true; S.scene.add(b); }
  const chalk = board(S, { w: 1.5, h: 1.1, paper: '#2a3a30', glow: .3, draw: (g, W, Hh) => { g.strokeStyle = '#8a5a30'; g.lineWidth = 24; g.strokeRect(0, 0, W, Hh);
    g.fillStyle = '#f4f0e4'; g.textAlign = 'center'; g.font = `700 ${Hh * .15}px ${FONT}`; g.fillText('F. HAYES', W / 2, Hh * .26); g.fillText('RACES WON', W / 2, Hh * .45);
    g.font = `900 ${Hh * .42}px ${FONT}`; g.fillStyle = '#ff8a6a'; g.fillText('0', W / 2, Hh * .9); } });
  chalk.position.set(bx - 1.6, 1.7, bz + .56); chalk.set(1);
  const plaque = board(S, { w: 3.2, h: .6, paper: '#f2e6c4', glow: .3, draw: (g, W, Hh, p) => { g.fillStyle = '#3a2614'; g.textAlign = 'center';
    if (p < .5) { g.font = `900 ${Hh * .5}px ${FONT}`; g.fillText('SWEET KISS', W / 2, Hh * .7); }
    else { g.font = `900 ${Hh * .4}px ${FONT}`; g.fillText('SWEET KISS', W * .3, Hh * .68); g.fillStyle = '#c8202a'; g.font = `italic 900 ${Hh * .4}px ${FONT}`; g.fillText('OF DEATH', W * .75, Hh * .68); } } });
  plaque.position.set(bx + 2, 3, bz + .7); plaque.set(.25);
  return { tote, plaque };
}
