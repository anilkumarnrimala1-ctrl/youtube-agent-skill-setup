// set.js — a Paris airport terminal hall, 1988–2006: polished floor, round concrete pillars, a glass wall onto the apron with a parked jet,
// the red bench with his boxes and bags, a departure board, a passport desk, a WC sign, the TERMINAL 1 sign, a year calendar on a pillar.
import * as THREE from 'three';
import * as TX from './engine/tex.js';
import { stdMat, block } from './engine/world.js';
import { atmos, lamp } from './engine/town.js';
import { board, calendar } from './engine/info.js';

export const BENCH = [0, 0, -2], DESK = [-7, 0, -3], DEP = [5, 2.6, -7.6], WC = [-4, 2.4, -7.6], CAL = [3.4, 1.7, -.6];
const INK = '#1b1714', font = n => `900 ${n}px "Inter Display"`;

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  atmos(S, 'interior', { exp: 1.25, hemi: 1.3, hemiSky: '#f4f0e8', hemiGround: '#6a6058', key: .9, keyCol: '#fff4e0', bloom: .35, fog: '#c8c4bc', fogD: .01 });
  const floorM = stdMat('tfloor', () => TX.canvas(256, 256, (g, W, H) => { g.fillStyle = '#d8d4cc'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, H); g.moveTo(0, i * 64); g.lineTo(W, i * 64); g.stroke(); } }), { repeat: [20, 12] });
  floorM.roughness = .25; const fl = new THREE.Mesh(new THREE.PlaneGeometry(60, 36).rotateX(-Math.PI / 2), floorM); fl.receiveShadow = true; S.scene.add(fl);
  const wallM = new THREE.MeshStandardMaterial({ color: '#e8e2d6', roughness: .9 }), conc = new THREE.MeshStandardMaterial({ color: '#b8b2a8', roughness: .95 });
  const back = block(60, 2.0, .3, wallM, 1); back.position.set(0, 1.0, -8); S.scene.add(back);
  const top = block(60, 2.4, .3, conc, 1); top.position.set(0, 6.8, -8); S.scene.add(top);
  // glass wall: daylight behind, mullions, the apron and a parked jet
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(200, 60), new THREE.MeshBasicMaterial({ color: '#bcd8ec' })); sky.position.set(0, 20, -60); S.scene.add(sky);
  const apron = new THREE.Mesh(new THREE.PlaneGeometry(200, 60).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#8a8a88', roughness: 1 })); apron.position.set(0, -.01, -40); S.scene.add(apron);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(60, 3.6), new THREE.MeshPhysicalMaterial({ color: '#cfe4f0', transparent: true, opacity: .18, roughness: .05 })); glass.position.set(0, 3.8, -8); S.scene.add(glass);
  const mul = new THREE.MeshStandardMaterial({ color: '#4a4e54', metalness: .5, roughness: .4 });
  for (let x = -30; x <= 30; x += 2.4) { const m = block(.12, 3.6, .12, mul, 1); m.position.set(x, 3.8, -8); S.scene.add(m); }
  const jet = new THREE.Group(); jet.position.set(6, 0, -26); jet.rotation.y = .5; S.scene.add(jet);
  const wht = new THREE.MeshStandardMaterial({ color: '#f4f4f4', roughness: .5 }), blu = new THREE.MeshStandardMaterial({ color: '#2a4a8a', roughness: .5 });
  const fus = new THREE.Mesh(new THREE.CapsuleGeometry(1.6, 22, 6, 16), wht); fus.rotation.z = Math.PI / 2; fus.position.y = 3; jet.add(fus);
  const wing = block(5, .3, 26, wht, 1); wing.position.set(1, 2.4, 0); jet.add(wing);
  const fin = block(3, 4.5, .3, blu, 1); fin.position.set(-11, 6, 0); fin.rotation.z = -.4; jet.add(fin);
  const stripe = block(22, .4, 3.25, blu, 1); stripe.position.set(0, 2.6, 0); jet.add(stripe);
  // ceiling and round concrete pillars
  const ceil = block(60, .3, 36, conc, 1); ceil.position.set(0, 8.2, 0); S.scene.add(ceil);
  for (const x of [-12, -4.5, 3.4, 11]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, 8, 24), conc); p.position.set(x, 4, -1.2); p.castShadow = p.receiveShadow = true; S.scene.add(p); }
  for (const x of [-10, -2, 6, 14]) lamp(S, x, 7.6, -1, { kind: 'bulb', intensity: 9, dist: 16, col: '#fff2dc' });
  // the red bench, his boxes, bags and a luggage cart
  const [bx, , bz] = BENCH, red = new THREE.MeshStandardMaterial({ color: '#c8302a', roughness: .5 }), chrome = new THREE.MeshStandardMaterial({ color: '#c8ccd2', metalness: .8, roughness: .3 });
  const seat = block(2.4, .12, .55, red, 1); seat.position.set(bx, .46, bz); S.scene.add(seat);
  const backr = block(2.4, .55, .1, red, 1); backr.position.set(bx, .8, bz - .27); backr.rotation.x = -.12; S.scene.add(backr);
  for (const dx of [-1.0, 1.0]) { const l = block(.08, .44, .5, chrome, 1); l.position.set(bx + dx, .22, bz); S.scene.add(l); }
  const box = new THREE.MeshStandardMaterial({ color: '#b08a5a', roughness: 1 }), bag = new THREE.MeshStandardMaterial({ color: '#3a4a6a', roughness: .8 });
  for (const [x, y, z, w, h, d, m] of [[bx - 1.8, .3, bz - .1, .6, .6, .5, box], [bx - 1.75, .82, bz - .1, .5, .44, .44, box], [bx + 1.7, .25, bz, .7, .5, .4, bag], [bx + 1.65, .6, bz, .5, .3, .3, box], [bx - 2.5, .22, bz + .1, .4, .44, .4, bag]]) { const b = block(w, h, d, m, 1); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; S.scene.add(b); }
  [seat, backr].forEach(o => { o.castShadow = o.receiveShadow = true; });
  // passport desk
  const [dx, , dz] = DESK, desk = block(2, 1.1, .8, new THREE.MeshStandardMaterial({ color: '#4a5a6a', roughness: .6 }), 1); desk.position.set(dx, .55, dz); desk.castShadow = true; S.scene.add(desk);
  const ds = board(S, { w: 1.6, h: .35, px: 700, paper: '#2a4a8a', glow: .3, draw: (g, W, H) => { g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = font(90); g.fillText('PASSPORTS', W / 2, H * .75); } }); ds.position.set(dx, 2.3, dz - .2); ds.set(1);
  // signs
  const sign = (text, bg, fg, w, h, size) => board(S, { w, h, px: 900, paper: bg, glow: .35, draw: (g, W, H) => { g.fillStyle = fg; g.textAlign = 'center'; g.font = font(size); g.fillText(text, W / 2, H * .72); } });
  const t1 = sign('TERMINAL 1', '#1f2a3a', '#f2c430', 3.4, .7, 150); t1.position.set(-1, 6.0, -7.8); t1.set(1);
  const wc = sign('WC', '#2a5aa8', '#ffffff', .8, .6, 260); wc.position.set(WC[0], WC[1], WC[2]); wc.set(1);
  // departure board: rows of flights; at p>.5 one row reads THE TERMINAL
  const FL = [['10:15', 'LONDON', 'BA 305'], ['10:40', 'NEW YORK', 'AF 006'], ['11:05', 'TEHRAN', 'IR 734'], ['11:30', 'ROME', 'AZ 319'], ['11:55', 'MADRID', 'IB 3401']];
  const dep = board(S, { w: 3.0, h: 1.7, px: 1024, paper: '#0e1014', glow: .5, draw: (g, W, H, p) => {
    g.fillStyle = '#f2c430'; g.font = font(54); g.textAlign = 'left'; g.fillText('DÉPARTS · DEPARTURES', 40, 70);
    FL.forEach(([tm, city, no], i) => { const y = 160 + i * 100, film = p > .5 && i === 2; g.fillStyle = '#1e2228'; g.fillRect(30, y - 60, W - 60, 80);
      g.fillStyle = film ? '#ff5a3a' : '#f4f0e0'; g.font = font(50); g.fillText(film ? '2004' : tm, 50, y); g.fillText(film ? 'THE TERMINAL' : city, 240, y); g.fillText(film ? 'FILM' : no, W - 240, y); }); } });
  dep.position.set(...DEP); dep.set(0);
  const cal = calendar(S, { label: 'YEAR', w: .5, h: .56, col: '#2a4a8a' }); cal.position.set(...CAL);
  return { dep: p => dep.set(p), year: (n, prev, u) => cal.show(n, prev, u) };
}
