// set.js — the Oberhausen aquarium, 2010: a glass tank on a stand, two clear feeding boxes with flag lids and a mussel inside,
// Paul (a flat cartoon octopus sprite), glowing tanks on the walls, a match scoreboard, a small golden trophy.
import * as THREE from 'three';
import * as TX from './engine/tex.js';
import { block } from './engine/world.js';
import { atmos, room, lamp } from './engine/town.js';
import { board } from './engine/info.js';
import { Flat } from './engine/stick.js';

export const H = () => 0, TANK = [0, 0, 0], SCORE = [2.9, 1.9, -.6], TROPHY = [.62, 1.04, .3];
const INK = '#1b1714', font = n => `900 ${n}px "Inter Display"`;
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .5, ...o });

export const FLAGS = {
  GER: g => { ['#1b1714', '#d8202a', '#f2c430'].forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * 86, 384, 86); }); },
  ENG: g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 384, 256); g.fillStyle = '#d8202a'; g.fillRect(162, 0, 60, 256); g.fillRect(0, 98, 384, 60); },
  ARG: g => { ['#74acdf', '#fff', '#74acdf'].forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * 86, 384, 86); }); g.fillStyle = '#f2b430'; g.beginPath(); g.arc(192, 128, 26, 0, 7); g.fill(); },
  ESP: g => { g.fillStyle = '#c8202a'; g.fillRect(0, 0, 384, 256); g.fillStyle = '#f2c430'; g.fillRect(0, 64, 384, 128); },
  NED: g => { ['#ae1c28', '#fff', '#21468b'].forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * 86, 384, 86); }); },
};

// Paul: 512×512, body centre ~y 250. p: { t (time), reach -1…1 (arms toward the left/right box), happy, look }
export function drawOcto(g, p) {
  g.clearRect(0, 0, 512, 512); g.save(); g.translate(256, 0); g.lineCap = 'round'; g.lineJoin = 'round';
  const t = p.t ?? 0, OR = '#e8603a', DK = '#b8402a';
  for (let i = 0; i < 8; i++) {   // tentacles: curl out from under the mantle
    const side = i < 4 ? -1 : 1, k = i % 4, a0 = side * (20 + k * 26), w = Math.sin(t * 3 + i * 1.3) * 18;
    const reach = (p.reach ?? 0) * side > 0 && k < 2 ? 1 : 0, ex = side * (90 + k * 40) + (reach ? side * 90 : 0), ey = 420 + k * 18 - (reach ? 150 : 0) + w;
    g.beginPath(); g.moveTo(a0 * .8, 300); g.bezierCurveTo(a0 * 1.6, 380 + w, ex - side * 40, ey + 40, ex, ey);
    g.lineWidth = 46 - k * 4; g.strokeStyle = INK; g.stroke(); g.lineWidth = 34 - k * 4; g.strokeStyle = k % 2 ? DK : OR; g.stroke();
    g.fillStyle = INK; g.beginPath(); g.arc(ex, ey, 12, 0, 7); g.fill(); g.fillStyle = OR; g.beginPath(); g.arc(ex, ey, 7, 0, 7); g.fill();
  }
  g.beginPath(); g.ellipse(0, 200, 120, 140, 0, 0, 7); g.fillStyle = OR; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();   // mantle
  g.fillStyle = 'rgba(255,220,180,.6)'; for (const [x, y, r] of [[-50, 130, 14], [40, 110, 10], [70, 170, 12], [-70, 200, 9]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  const lk = (p.look ?? 0) * 8;
  for (const x of [-42, 42]) { g.beginPath(); g.ellipse(x, 250, 30, 34, 0, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    if (p.happy) { g.lineWidth = 8; g.beginPath(); g.arc(x, 262, 16, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } else { g.fillStyle = INK; g.beginPath(); g.ellipse(x + lk, 256, 13, 16, 0, 0, 7); g.fill(); } }
  g.lineWidth = 7; g.beginPath(); p.happy ? g.arc(0, 292, 18, .2, Math.PI - .2) : g.arc(0, 312, 14, Math.PI + .4, -.4); g.stroke();
  g.restore();
}

function feedBox(S, parent, x) {
  const G = new THREE.Group(); G.position.x = x; parent.add(G);
  const s = .36, glass = new THREE.MeshPhysicalMaterial({ color: '#e8f6ff', transparent: true, opacity: .28, roughness: .05, depthWrite: false });
  const b = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), glass); b.position.y = s / 2; G.add(b);
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(b.geometry), new THREE.LineBasicMaterial({ color: '#ffffff' })); edges.position.copy(b.position); G.add(edges);
  const mus = new THREE.Mesh(new THREE.SphereGeometry(.07, 16, 10).scale(1.5, .6, 1), M('#1f2440', { roughness: .3, metalness: .3 })); mus.position.y = .05; G.add(mus);
  const c = TX.canvas(384, 256, () => {}), tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
  const lid = new THREE.Group(); lid.position.set(0, s, -s / 2); G.add(lid);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(s, s * .67), new THREE.MeshBasicMaterial({ map: tx, side: THREE.DoubleSide })); fl.position.set(0, .002, s / 2); fl.rotation.x = -Math.PI / 2; lid.add(fl);
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(.3, .2), new THREE.MeshBasicMaterial({ map: tx, side: THREE.DoubleSide })); flag.position.set(0, s + .24, 0); G.add(flag);   // standing flag card
  const pole = block(.012, .16, .012, M('#ffffff'), 1); pole.position.set(-.16, s + .1, 0); G.add(pole); flag.position.x = -.01;
  let cur = null;
  return { G, set(code, open = 0) { if (code !== cur) { const g = c.getContext('2d'); g.clearRect(0, 0, 384, 256); FLAGS[code](g); tx.needsUpdate = true; cur = code; } lid.rotation.x = -open * 1.9; mus.visible = open < .9; } };
}

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  atmos(S, 'interior', { fog: '#06141f', fogD: .03, hemiSky: '#9ad8ff', hemiGround: '#0a1a28', hemi: .6, keyCol: '#cfeaff', key: .6 });
  const rm = room(S, { w: 12, d: 9, z: -1, paper: '#123a52', paper2: '#0f3046', wood: '#1d2a36', floor: '#2a3440', windows: 0, sun: false }); 
  // wall tanks glowing blue
  for (const [x, z, ry] of [[-3.4, -5.35, 0], [0, -5.35, 0], [3.4, -5.35, 0], [-5.85, -2.4, Math.PI / 2]]) {
    const wt = block(2.6, 1.4, .1, new THREE.MeshBasicMaterial({ color: '#1a7ab0' }), 1); wt.position.set(x, 2.0, z); wt.rotation.y = ry; S.scene.add(wt);
    const R = TX.rng(Math.round(x * 10 + 50)); for (let i = 0; i < 5; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(.07, 10, 6).scale(1.8, 1, .3), new THREE.MeshBasicMaterial({ color: ['#ffb040', '#ffe060', '#ff7050'][i % 3] })); f.position.set(x + (R() - .5) * 2.2 * Math.cos(ry), 1.6 + R() * .9, z + .07 * Math.cos(ry) + (R() - .5) * 2.2 * Math.sin(ry)); f.rotation.y = ry; S.scene.add(f); }
  }
  lamp(S, 0, 3.6, .3, { col: '#cfeaff', intensity: 22, dist: 10, kind: 'shade', flicker: false });
  // main tank: stand, sand, water, glass
  const [x0, , z0] = TANK, W = 2.6, D = 1.3, Y0 = .9, HT = 1.3, tank = new THREE.Group(); tank.position.set(x0, 0, z0); S.scene.add(tank);
  const stand = block(W + .1, Y0, D + .1, M('#20262e'), 1); stand.position.y = Y0 / 2; tank.add(stand);
  const sand = block(W, .08, D, M('#d8c08a', { roughness: 1 }), 1); sand.position.y = Y0 + .04; tank.add(sand);
  const R3 = TX.rng(4); for (let i = 0; i < 14; i++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(.05 + R3() * .07), M('#6a6a70')); r.position.set((R3() - .5) * W * .9, Y0 + .08, -D / 2 + .1 + R3() * .3); tank.add(r); }
  for (let i = 0; i < 6; i++) { const wd = block(.04, .3 + R3() * .5, .02, M('#2f8a4a'), 1); wd.position.set((R3() - .5) * W * .9, Y0 + .3, -D / 2 + .08); wd.rotation.z = (R3() - .5) * .3; tank.add(wd); }
  const water = new THREE.Mesh(new THREE.BoxGeometry(W, HT - .12, D), new THREE.MeshPhysicalMaterial({ color: '#58b8e8', transparent: true, opacity: .28, roughness: .1, depthWrite: false })); water.position.y = Y0 + (HT - .12) / 2; water.renderOrder = 2; tank.add(water);
  const frame = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(W, HT, D)), new THREE.LineBasicMaterial({ color: '#c8d8e4' })); frame.position.y = Y0 + HT / 2; tank.add(frame);
  const rim = block(W + .06, .05, D + .06, M('#20262e'), 1); rim.position.y = Y0 + HT; tank.add(rim);
  const plate = board(S, { w: 1.1, h: .26, px: 700, paper: '#f2ead8', draw: (g, Wd, Hd) => { g.fillStyle = INK; g.textAlign = 'center'; g.font = font(100); g.fillText('PAUL', Wd / 2, Hd * .78); } }); plate.position.set(x0, .6, z0 + D / 2 + .08); plate.set(1);
  // the two boxes, at the bottom of the tank (lowered from above)
  const boxes = new THREE.Group(); boxes.position.set(0, Y0 + .08, .1); tank.add(boxes);
  const A = feedBox(S, boxes, -.55), B = feedBox(S, boxes, .55);
  // Paul
  const paul = new Flat(S, { w: .9, h: .9, px: [512, 512], foot: 0 }); paul.m.renderOrder = 1; S.ticks.push((t, cam) => paul.face(cam));
  // scoreboard (match results), trophy
  const RES = [['GER', 'ENG', '4–1'], ['GER', 'ARG', '4–0'], ['ESP', 'GER', '1–0'], ['ESP', 'NED', '1–0']];
  const sb = board(S, { w: 1.5, h: 1.2, px: 900, paper: '#183448', glow: .3, draw: (g, Wd, Hd, p) => {
    const n = Math.round(p * 10); g.fillStyle = '#ffe14a'; g.textAlign = 'center'; g.font = font(70); g.fillText('WORLD CUP 2010', Wd / 2, 90);
    RES.slice(0, n).forEach(([a, b, s], i) => { const y = 150 + i * 150; FLAGsmall(g, 50, y, a); FLAGsmall(g, Wd - 170, y, b); g.fillStyle = '#fff'; g.font = font(80); g.fillText(s, Wd / 2, y + 70);
      g.fillStyle = '#5adc6a'; g.font = font(60); g.fillText('✓', Wd / 2 + 190, y + 66); }); } });
  sb.position.set(...SCORE); sb.rotation.y = -.5;
  const tro = new THREE.Group(); tro.position.set(...TROPHY); S.scene.add(tro); const gold = M('#f2c040', { metalness: .9, roughness: .25, emissive: '#5a3a00' });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(.1, .12, .08, 20), M('#2a6a3a')); base.position.y = .04; tro.add(base);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(.04, .08, .2, 16), gold); stem.position.y = .18; tro.add(stem);
  const globe = new THREE.Mesh(new THREE.SphereGeometry(.1, 20, 14), gold); globe.position.y = .36; tro.add(globe);
  const all = { sb, tro }; for (const b of Object.values(all)) b.visible = false;
  return {
    show: (n, v) => (all[n].visible = v), score: n => sb.set(n / 10),
    boxes: (a, b, openA = 0, openB = 0, drop = 0) => { A.set(a, openA); B.set(b, openB); boxes.position.y = Y0 + .08 + drop * 1.6; },
    paul: (t, o = {}) => { const x = o.x ?? 0, y = o.y ?? .25, bob = Math.sin(t * 2) * .03; paul.at(x0 + x, Y0 + y + bob, z0 + (o.z ?? .2)); paul.redraw(g => drawOcto(g, { t, ...o })); return paul; },
    BOXX: .55, Y0, D,
  };
}
function FLAGsmall(g, x, y, code) { g.save(); g.translate(x, y); g.scale(120 / 384, 80 / 256); FLAGS[code](g); g.restore(); g.strokeStyle = '#fff'; g.lineWidth = 3; g.strokeRect(x, y, 120, 80); }
