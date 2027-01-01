// set.js — Paris, 1925. Units: metres. The Champ de Mars runs along z; the Eiffel Tower stands at TOWER (scaled to 72 m so
// it fits a vertical frame); cream Haussmann blocks line both sides. The hotel salon for the secret meeting is a walled room
// far off at ROOM (no ceiling, so the sun lights it), its window framing a painted tower.
import * as THREE from 'three';
import * as TX from './engine/tex.js';
import { daySky, terrain, grass, block, place, stdMat } from './engine/world.js';

export const H = () => 0;
export const TOWER = [0, -40], TH = 72;
export const ROOM = [200, 0];          // salon centre; table along x, window on the −z wall

// lattice texture: criss-cross iron on transparent, for the tower's faces
const lattice = (col = '#6e4e34') => TX.tex(TX.canvas(128, 128, (g, w, h) => {
  g.strokeStyle = col; g.lineWidth = 9; g.strokeRect(4, 0, w - 8, h);
  g.lineWidth = 5; g.beginPath(); g.moveTo(4, 0); g.lineTo(w - 4, h); g.moveTo(w - 4, 0); g.lineTo(4, h); g.moveTo(4, h / 2); g.lineTo(w - 4, h / 2); g.stroke();
}), { repeat: [1, 1] });

function tower(S) {
  const T = new THREE.Group(); T.position.set(TOWER[0], 0, TOWER[1]);
  const M = (rep) => { const t = lattice(); t.repeat.set(...rep); t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return new THREE.MeshStandardMaterial({ map: t, alphaTest: .4, side: THREE.DoubleSide, roughness: .8, metalness: .2 }); };
  const solid = new THREE.MeshStandardMaterial({ color: '#6e4e34', roughness: .7, metalness: .2 });
  // a tapering 4-sided lattice frustum from (y0, half-width w0) to (y1, w1)
  const frustum = (y0, w0, y1, w1, cx, cz, rep, lean = 0) => {
    const g = new THREE.CylinderGeometry(w1 * Math.SQRT2, w0 * Math.SQRT2, y1 - y0, 4, 1, true); g.rotateY(Math.PI / 4);
    const m = new THREE.Mesh(g, M(rep)); m.position.set(cx, (y0 + y1) / 2, cz); m.rotation.z = lean[0] ?? 0; m.rotation.x = lean[1] ?? 0; m.castShadow = true; T.add(m); return m; };
  const s = TH / 300;   // real metres → set metres
  // four legs, leaning in toward the first platform
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) frustum(0, 7.5 * s, 57 * s, 5 * s, sx * (40 * s - 57 * s * .5 * Math.tan(.25)), sz * (40 * s - 57 * s * .5 * Math.tan(.25)), [1, 4], [sx * .25, -sz * .25]);
  // arches between the legs
  for (let k = 0; k < 4; k++) { const a = new THREE.Mesh(new THREE.TorusGeometry(26 * s, 1.6 * s * 2, 6, 24, Math.PI), solid); a.rotation.y = k * Math.PI / 2;
    a.position.set(Math.sin(k * Math.PI / 2) * 37 * s, 0, Math.cos(k * Math.PI / 2) * 37 * s); a.castShadow = true; T.add(a); }
  const deck = (y, w, h = 3) => { const d = block(w, h * s * 2, w, solid, 1); d.position.y = y; d.castShadow = true; T.add(d); };
  deck(57 * s, 70 * s); deck(115 * s, 42 * s);
  frustum(57 * s, 26 * s, 115 * s, 15 * s, 0, 0, [3, 5]);
  frustum(115 * s, 15 * s, 276 * s, 4 * s, 0, 0, [2, 12]);
  deck(276 * s, 9 * s, 4);
  const sp = new THREE.Mesh(new THREE.CylinderGeometry(.08, .25, 24 * s, 6), solid); sp.position.y = 290 * s; T.add(sp);
  // rust: orange blotches on the legs, shown when Lustig reads the news
  const rustM = new THREE.MeshBasicMaterial({ map: TX.tex(TX.blob({ c0: 'rgba(200,80,30,1)', c1: 'rgba(170,70,30,.7)' })), transparent: true, depthWrite: false, opacity: 0 });
  const R = TX.rng(9);
  for (let i = 0; i < 12; i++) { const q = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), rustM); const sx = i % 2 ? 1 : -1, y = 1 + R() * 11, r = 40 * s - y * Math.tan(.25);
    q.position.set(sx * r + (R() - .5) * 1.2, y, r + 7.5 * s + .3); T.add(q); }
  S.scene.add(T); return { T, rustM };
}

function building(S, x, z, w, d, h, ry) {   // cream stone block, rows of windows, grey mansard roof
  const fac = TX.canvas(256, 256, (g, W, Hh) => {
    g.fillStyle = '#e6dcc4'; g.fillRect(0, 0, W, Hh);
    for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) { g.fillStyle = '#4a5a6a'; g.fillRect(18 + c * 60, 20 + r * 48, 30, 34); g.fillStyle = '#2a2a2a'; g.fillRect(14 + c * 60, 54 + r * 48, 38, 5); }
    g.fillStyle = 'rgba(0,0,0,.08)'; for (let y = 0; y < Hh; y += 12) g.fillRect(0, y, W, 1);
  });
  const m = new THREE.MeshStandardMaterial({ map: TX.tex(fac, { repeat: [Math.max(1, Math.round(w / 12)), Math.max(1, Math.round(h / 14))] }), roughness: 1 });
  const b = block(w, h, d, m, 1); place(b, x, h / 2, z, ry); b.castShadow = b.receiveShadow = true; S.scene.add(b);
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(w * .48, w * .62, 4, 4, 1), new THREE.MeshStandardMaterial({ color: '#6a7480', roughness: .8 }));
  roof.rotation.y = Math.PI / 4 + ry; roof.scale.z = d / w; roof.position.set(x, h + 2, z); S.scene.add(roof);
}

function salon(S) {
  const [cx, cz] = ROOM, W = 12, D = 9, Hh = 4.2;
  const paper = TX.canvas(128, 128, (g, w, h) => { g.fillStyle = '#7a2a34'; g.fillRect(0, 0, w, h); g.fillStyle = '#9a4048';
    for (let y = 8; y < h; y += 32) for (let x = 8 + (y / 32 % 2) * 16; x < w; x += 32) { g.beginPath(); g.moveTo(x, y - 8); g.lineTo(x + 6, y); g.lineTo(x, y + 8); g.lineTo(x - 6, y); g.fill(); } });
  const wallM = new THREE.MeshStandardMaterial({ map: TX.tex(paper, { repeat: [6, 2] }), roughness: 1 });
  const goldM = new THREE.MeshStandardMaterial({ color: '#c9a24a', roughness: .35, metalness: .6 });
  const floorM = stdMat('parquet', () => TX.planks({ base: '#8a5a32', n: 12 }), { repeat: [4, 4] });
  const fl = block(W, .1, D, floorM, 1); place(fl, cx, .05, cz); fl.receiveShadow = true; S.scene.add(fl);
  const wall = (x, z, w, ry) => { const b = block(w, Hh, .2, wallM, 1); place(b, x, Hh / 2, z, ry); b.castShadow = false; b.receiveShadow = true; S.scene.add(b);
    const tr = block(w, .14, .26, goldM, 1); place(tr, x, Hh - .1, z, ry); S.scene.add(tr); const tr2 = block(w, .3, .24, new THREE.MeshStandardMaterial({ color: '#f2ead8' }), 1); place(tr2, x, .15, z, ry); S.scene.add(tr2); };
  wall(cx, cz - D / 2, W, 0); wall(cx - W / 2, cz, D, Math.PI / 2); wall(cx + W / 2, cz, D, Math.PI / 2);
  // tall window on the back wall with the tower painted in the view
  const view = TX.canvas(256, 384, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6fa8dc'); gr.addColorStop(1, '#d8ecf8'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#e6dcc4'; g.fillRect(0, h * .78, w, h); g.strokeStyle = '#5a4030'; g.lineWidth = 6; g.beginPath(); g.moveTo(w * .3, h * .9); g.quadraticCurveTo(w * .46, h * .5, w * .5, h * .08); g.quadraticCurveTo(w * .54, h * .5, w * .7, h * .9); g.stroke();
    g.lineWidth = 4; g.beginPath(); g.moveTo(w * .38, h * .72); g.lineTo(w * .62, h * .72); g.moveTo(w * .44, h * .5); g.lineTo(w * .56, h * .5); g.stroke(); });
  const win = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 3.2), new THREE.MeshBasicMaterial({ map: TX.tex(view) })); win.position.set(cx + 3, 2.1, cz - D / 2 + .12); S.scene.add(win);
  const fr = new THREE.MeshStandardMaterial({ color: '#f2ead8' });
  for (const [w, h, x, y] of [[2.4, .14, 0, 1.6], [2.4, .14, 0, -1.6], [.14, 3.3, -1.15, 0], [.14, 3.3, 1.15, 0], [.08, 3.2, 0, 0], [2.2, .08, 0, .4]]) { const b = block(w, h, .1, fr, 1); b.position.set(cx + 3 + x, 2.1 + y, cz - D / 2 + .16); S.scene.add(b); }
  // a big gilt mirror and portrait on the back wall
  const pic = block(1.6, 2, .08, goldM, 1); pic.position.set(cx - 3, 2.2, cz - D / 2 + .14); S.scene.add(pic);
  const pin = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.7), new THREE.MeshStandardMaterial({ color: '#3a4a3a' })); pin.position.set(cx - 3, 2.2, cz - D / 2 + .19); S.scene.add(pin);
  // long table with green baize, chairs
  const baize = new THREE.MeshStandardMaterial({ color: '#2f5a3a', roughness: 1 }), wood = new THREE.MeshStandardMaterial({ color: '#4a2a18', roughness: .5 });
  const tb = block(5, .1, 1.6, baize, 1); place(tb, cx, .82, cz); S.scene.add(tb);
  for (const [x, z] of [[-2.3, -.7], [2.3, -.7], [-2.3, .7], [2.3, .7]]) { const l = block(.1, .8, .1, wood, 1); place(l, cx + x, .4, cz + z); S.scene.add(l); }
  // papers and an inkwell on the table
  const pap = new THREE.MeshStandardMaterial({ color: '#f2ead0' });
  for (const [x, z, r] of [[-.4, .2, .2], [.6, -.1, -.3], [1.4, .3, .1]]) { const p = block(.4, .01, .55, pap, 1); place(p, cx + x, .88, cz + z, r); S.scene.add(p); }
  // chandelier (glowing, hung from nowhere: no ceiling)
  const ch = new THREE.Group(); ch.position.set(cx, 3.6, cz);
  ch.add(new THREE.Mesh(new THREE.TorusGeometry(.6, .04, 6, 20), goldM)); ch.children[0].rotation.x = Math.PI / 2;
  for (let k = 0; k < 8; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), new THREE.MeshBasicMaterial({ color: '#fff2c8' })); b.position.set(Math.cos(k * .785) * .6, .08, Math.sin(k * .785) * .6); ch.add(b); }
  S.scene.add(ch);
  const lamp = new THREE.PointLight('#ffe2b0', 18, 14); lamp.position.set(cx, 3.3, cz); S.scene.add(lamp);
  // the door on the +x wall (police burst through)
  const door = new THREE.Group(); door.position.set(cx + W / 2 - .12, 0, cz + 1.2);
  const dp = block(.08, 2.6, 1.4, new THREE.MeshStandardMaterial({ color: '#f2ead8' }), 1); dp.position.set(0, 1.3, .7); door.add(dp);
  const kn = new THREE.Mesh(new THREE.SphereGeometry(.06), goldM); kn.position.set(-.08, 1.2, 1.25); door.add(kn); S.scene.add(door);
  // hotel façade, seen from the street (−x of the room), with a gold sign
  const fac = block(14, 12, .6, new THREE.MeshStandardMaterial({ color: '#e6dcc4', roughness: 1 }), 1); place(fac, cx, 6, cz + D / 2 + 8); S.scene.add(fac);
  const sign = TX.canvas(512, 96, (g, w, h) => { g.fillStyle = '#1f2a24'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8c46a'; g.font = 'bold 56px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('GRAND HÔTEL', w / 2, h / 2 + 4); });
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.1), new THREE.MeshBasicMaterial({ map: TX.tex(sign) })); sg.position.set(cx, 4.6, cz + D / 2 + 8.32); S.scene.add(sg);
  for (let k = -2; k <= 2; k++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.28, .32, 4, 12), fr); c.position.set(cx + k * 2.6, 2, cz + D / 2 + 8.6); c.castShadow = true; S.scene.add(c);
    if (k) { const w2 = block(1.2, 1.8, .05, new THREE.MeshStandardMaterial({ color: '#4a5a6a' }), 1); w2.position.set(cx + k * 2.6 - 1.3, 8, cz + D / 2 + 8.32); S.scene.add(w2); } }
  const awn = block(14, .1, 1.6, new THREE.MeshStandardMaterial({ color: '#8a1f2a' }), 1); awn.position.set(cx, 4.1, cz + D / 2 + 9.1); S.scene.add(awn);
  return { door };
}

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  daySky(S, { fogD: .004 });
  const grassM = new THREE.MeshStandardMaterial({ map: TX.tex(TX.ground({ blades: true }), { repeat: [1, 1] }), roughness: 1 });
  terrain(S, H, { size: 900, seg: 60, mat: grassM, cx: 100 });
  grass(S, H, { n: 9000, area: [-14, 14, -30, 30], h: .25, mask: (x) => Math.abs(x) > 2.2 });
  // gravel promenade down the middle of the Champ de Mars
  const grav = block(4.4, .04, 120, new THREE.MeshStandardMaterial({ map: TX.tex(TX.ground({ cols: ['#cdbb94', '#bfae88', '#d8c8a4', '#b8a47c'] }), { repeat: [1, 20] }), roughness: 1 }), 1); place(grav, 0, .02, 10); grav.receiveShadow = true; S.scene.add(grav);
  const tw = tower(S);
  for (let i = 0; i < 6; i++) { building(S, -32, 20 - i * 26, 14, 22, 18 + (i % 2) * 3, 0); building(S, 32, 20 - i * 26, 14, 22, 18 + ((i + 1) % 2) * 3, 0); }
  // plane trees along the promenade
  const leaf = new THREE.MeshStandardMaterial({ color: '#5f8a3a', roughness: 1, flatShading: true }), bark = new THREE.MeshStandardMaterial({ color: '#7a6a50' });
  const R = TX.rng(25);
  for (let i = 0; i < 16; i++) for (const sx of [-1, 1]) { const x = sx * (16 + R() * 2), z = 30 - i * 5;
    const t = new THREE.Group(); t.position.set(x, 0, z); const tr = new THREE.Mesh(new THREE.CylinderGeometry(.18, .28, 4, 7), bark); tr.position.y = 2; t.add(tr);
    for (let k = 0; k < 4; k++) { const c = new THREE.Mesh(new THREE.IcosahedronGeometry(1.3 + R() * .6, 0), leaf); c.position.set((R() - .5) * 2, 4.4 + R() * 1.4, (R() - .5) * 2); t.add(c); }
    t.traverse(o => { if (o.isMesh) o.castShadow = true; }); S.scene.add(t); }
  // a park bench (Lustig reads the paper here)
  const bw = new THREE.MeshStandardMaterial({ color: '#2f5a3a' });
  const seat = block(2, .08, .5, bw, 1); place(seat, 5.4, .48, 10.5); S.scene.add(seat); const back = block(2, .5, .06, bw, 1); place(back, 5.4, .8, 10.24); S.scene.add(back);
  // street lamps
  for (let i = 0; i < 6; i++) for (const sx of [-1, 1]) { const p = block(.1, 3.6, .1, new THREE.MeshStandardMaterial({ color: '#1f2a24' }), 1); place(p, sx * 2.8, 1.8, 24 - i * 9); S.scene.add(p);
    const gl = new THREE.Mesh(new THREE.SphereGeometry(.2, 8, 6), new THREE.MeshStandardMaterial({ color: '#f8f0d0', emissive: '#f8e0a0', emissiveIntensity: .3 })); gl.position.set(sx * 2.8, 3.7, 24 - i * 9); S.scene.add(gl); }
  const sal = salon(S);
  return { rustM: tw.rustM, door: sal.door };
}
