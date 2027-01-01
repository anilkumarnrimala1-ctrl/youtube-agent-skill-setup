// set.js — Cape Canaveral, 22 July 1962, before dawn. Pad at the origin, ocean to −z.
// Interiors far off to +x: the range-safety control room (ROOM) and the engineers' office with the chalkboard (OFFICE).
import * as THREE from 'three';
import * as TX from './engine/tex.js';
import { daySky, terrain, block, place } from './engine/world.js';
import { trees } from './engine/scenery.js';

export const H = () => 0, ROOM = [300, 0], OFFICE = [360, 0];

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  daySky(S, { fog: '#e8b898', fogD: .0025, keyCol: '#ffd8b0', key: 2.6, top: '#33478a', horizon: '#f6b07a' });
  const sand = new THREE.MeshStandardMaterial({ map: TX.tex(TX.ground({ cols: ['#d8c49a', '#cbb68a', '#e2d0a8', '#c0a878'] }), { repeat: [80, 80] }), roughness: 1 });
  terrain(S, H, { size: 1200, seg: 10, mat: sand });
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(3000, 1400), new THREE.MeshStandardMaterial({ color: '#3a5a8a', roughness: .2, metalness: .4 })); sea.rotation.x = -Math.PI / 2; sea.position.set(0, .1, -760); S.scene.add(sea);
  trees(S, H, [[-40, 30, 1.2], [-48, 36, 1.4], [50, 40, 1.3], [60, 28, 1.1], [-70, -20, 1.2]], { kind: 'pine', greens: ['#3a5a3a', '#4a6a3a'] });
  const concrete = new THREE.MeshStandardMaterial({ color: '#b8b4ac', roughness: .9 });
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(16, 17, .6, 40), concrete); pad.position.y = .3; pad.receiveShadow = true; S.scene.add(pad);
  const pit = block(6, 1.2, 6, new THREE.MeshStandardMaterial({ color: '#3a3a3a' }), 1); place(pit, 0, .1, 0); S.scene.add(pit);
  // service gantry: red lattice tower beside the rocket
  const red = new THREE.MeshStandardMaterial({ color: '#c8402a', roughness: .6, metalness: .3 });
  const gantry = new THREE.Group();
  for (const [x, z] of [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]]) { const c = block(.35, 36, .35, red, 1); place(c, x, 18, z); gantry.add(c); }
  for (let y = 3; y <= 36; y += 3) { for (const [w, d, z, x] of [[3.3, .2, -1.5, 0], [3.3, .2, 1.5, 0], [.2, 3.3, 0, -1.5], [.2, 3.3, 0, 1.5]]) { const b = block(w, .2, d, red, 1); place(b, x, y, z); gantry.add(b); } }
  for (let y = 6; y <= 30; y += 8) { const arm = block(4, .4, .6, red, 1); place(arm, -3, y, 0); gantry.add(arm); }
  gantry.position.set(5.5, .6, 0); gantry.traverse(o => { if (o.isMesh) o.castShadow = true; }); S.scene.add(gantry);
  // pad lights
  for (const [x, z] of [[-14, 8], [14, 8], [-14, -8]]) { const p = block(.3, 10, .3, concrete, 1); place(p, x, 5, z); S.scene.add(p); const l = new THREE.Mesh(new THREE.BoxGeometry(1.6, .8, .4), new THREE.MeshBasicMaterial({ color: '#fff6d8' })); l.position.set(x, 10, z); S.scene.add(l); }

  // ——— the rocket (Atlas-Agena): silver body, Agena upper stage, shroud; flame + glow while it burns ———
  const silver = new THREE.MeshStandardMaterial({ color: '#dfe3e8', roughness: .3, metalness: .6 });
  const rocket = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 20, 24), silver); body.position.y = 10; rocket.add(body);
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 2.1, 3, 24), silver); skirt.position.y = 1.5; rocket.add(skirt);
  const ag = new THREE.Mesh(new THREE.CylinderGeometry(.8, 1.5, 2, 24), silver); ag.position.y = 21; rocket.add(ag);
  const ag2 = new THREE.Mesh(new THREE.CylinderGeometry(.8, .8, 5, 20), new THREE.MeshStandardMaterial({ color: '#2a2a30', roughness: .5 })); ag2.position.y = 24.5; rocket.add(ag2);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(.8, 3.2, 20), silver); nose.position.y = 28.6; rocket.add(nose);
  const stripe = new THREE.Mesh(new THREE.CylinderGeometry(1.52, 1.52, 1.2, 24), new THREE.MeshStandardMaterial({ color: '#2a2a30' })); stripe.position.y = 16; rocket.add(stripe);
  const label = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 7), new THREE.MeshBasicMaterial({ transparent: true, map: TX.tex(TX.canvas(128, 512, (g, w, h) => { g.save(); g.translate(w / 2, h / 2); g.rotate(-Math.PI / 2); g.font = '900 86px "Inter Display"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#1a3a8a'; g.fillText('U N I T E D   S T A T E S', 0, 0); g.restore(); })) }));
  label.position.set(0, 9, 1.52); rocket.add(label);
  const flameM = new THREE.MeshBasicMaterial({ color: '#ffb84a', transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false });
  const flame = new THREE.Mesh(new THREE.ConeGeometry(1.4, 9, 16, 1, true), flameM); flame.rotation.x = Math.PI; flame.position.y = -4.5; rocket.add(flame);
  const core = new THREE.Mesh(new THREE.ConeGeometry(.8, 5, 12, 1, true), new THREE.MeshBasicMaterial({ color: '#fff4d8', transparent: true, opacity: .95, blending: THREE.AdditiveBlending, depthWrite: false })); core.rotation.x = Math.PI; core.position.y = -2.5; rocket.add(core);
  const glow = new THREE.PointLight('#ffa040', 0, 80, 1.2); glow.position.y = -3; rocket.add(glow);
  rocket.traverse(o => { if (o.isMesh && o.material !== flameM) o.castShadow = true; }); S.scene.add(rocket);
  // smoke trail: puffs dropped along the flight path
  const puffTex = TX.tex(TX.blob({ col: '#ffffff' }));
  const puffs = [...Array(60)].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: '#e8e0d8', transparent: true, depthWrite: false })); s.visible = false; S.scene.add(s); return s; });
  // fireball + debris
  const fire = new THREE.Group(), fireM = new THREE.MeshBasicMaterial({ color: '#ff8a2a', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const balls = [...Array(9)].map((_, i) => { const b = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), fireM); fire.add(b); return [b, new THREE.Vector3(Math.sin(i * 2.4), Math.cos(i * 1.7), Math.sin(i * 3.1)).multiplyScalar(.7)]; });
  const smokeBall = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshStandardMaterial({ color: '#4a4448', transparent: true, opacity: .8, roughness: 1 })); fire.add(smokeBall);
  const flash = new THREE.PointLight('#ffb060', 0, 300, 1); fire.add(flash);
  const debris = [...Array(18)].map((_, i) => { const d = block(.5 + (i % 3) * .4, .2, .9, silver, 1); fire.add(d); return [d, new THREE.Vector3(Math.sin(i * 7.3) * 9, 4 + Math.cos(i * 3.3) * 6, Math.cos(i * 5.1) * 9)]; });
  fire.visible = false; S.scene.add(fire);

  // ——— the range-safety control room ———
  const room = new THREE.Group(); room.position.set(ROOM[0], 0, ROOM[1]); S.scene.add(room);
  const wallM = new THREE.MeshStandardMaterial({ color: '#8a9a8a', roughness: .9, side: THREE.BackSide });
  const shell = new THREE.Mesh(new THREE.BoxGeometry(24, 7, 18), wallM); shell.position.y = 3.5; shell.receiveShadow = true; room.add(shell);
  const floorM = new THREE.MeshStandardMaterial({ map: TX.tex(TX.canvas(256, 256, (g, w, h) => { g.fillStyle = '#c8c0a8'; g.fillRect(0, 0, w, h); g.fillStyle = '#a89e88'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) g.fillRect(i * 64, j * 64, 64, 64); }), { repeat: [12, 9] }), roughness: .6 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 18), floorM); floor.rotation.x = -Math.PI / 2; floor.position.y = .01; floor.receiveShadow = true; room.add(floor);
  const lamp = new THREE.PointLight('#fff0d8', 30, 30, 1.4); lamp.position.set(0, 6, 2); room.add(lamp);
  // plotboard: planned path (green dashes) vs the real one (red, veering). Redrawn when u changes.
  const plot = TX.canvas(1024, 640, () => {}), plotT = new THREE.CanvasTexture(plot); plotT.colorSpace = THREE.SRGBColorSpace;
  const plotM = new THREE.Mesh(new THREE.PlaneGeometry(12, 7.5), new THREE.MeshBasicMaterial({ map: plotT })); plotM.position.set(0, 3.9, -8.9); room.add(plotM);
  let plotU = -1;
  const drawPlot = u => { if (Math.abs(u - plotU) < .01) return; plotU = u; const g = plot.getContext('2d');
    g.fillStyle = '#0c2a24'; g.fillRect(0, 0, 1024, 640); g.strokeStyle = 'rgba(120,220,180,.18)'; g.lineWidth = 2;
    for (let x = 0; x < 1024; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 640); g.stroke(); } for (let y = 0; y < 640; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }
    g.setLineDash([18, 14]); g.strokeStyle = '#6adf8a'; g.lineWidth = 8; g.beginPath(); g.moveTo(80, 580); g.quadraticCurveTo(300, 560, 960, 120); g.stroke(); g.setLineDash([]);
    g.strokeStyle = '#ff4a3a'; g.lineWidth = 10; g.beginPath(); g.moveTo(80, 580);
    for (let s = 0; s <= u; s += .01) { const bx = 80 + s * 880, by = 580 - s * s * 460 * (1 - .9 * Math.max(0, s - .35)); const wob = Math.max(0, s - .35) * 220 * Math.sin(s * 40); g.lineTo(bx + (s > .35 ? (s - .35) * -380 : 0), by + wob); }
    g.stroke(); g.font = '900 44px "Inter Display"'; g.fillStyle = '#6adf8a'; g.fillText('PLANNED', 720, 120); g.fillStyle = '#ff6a5a'; if (u > .5) g.fillText('ACTUAL', 120, 200);
    plotT.needsUpdate = true; };
  drawPlot(0);
  const consoleM = new THREE.MeshStandardMaterial({ color: '#5a6a72', roughness: .5, metalness: .3 });
  for (let i = 0; i < 3; i++) { const c = block(4.6, 1.2, 1.4, consoleM, 1); place(c, -6 + i * 6, .6, -2); room.add(c);
    const top = block(4.6, .9, .5, consoleM, 1); place(top, -6 + i * 6, 1.6, -2.5); room.add(top);
    for (let k = 0; k < 6; k++) { const lt = new THREE.Mesh(new THREE.CircleGeometry(.09, 10), new THREE.MeshBasicMaterial({ color: ['#ff5a3a', '#6adf8a', '#ffd34a'][k % 3] })); lt.position.set(-6 + i * 6 - 1.5 + k * .6, 1.75, -2.24); room.add(lt); } }
  // destruct panel: guarded red button
  const btnBase = block(1.2, .3, .9, new THREE.MeshStandardMaterial({ color: '#2a2a2a' }), 1); place(btnBase, 0, 1.35, -1.8); room.add(btnBase);
  const button = new THREE.Mesh(new THREE.CylinderGeometry(.28, .3, .22, 20), new THREE.MeshStandardMaterial({ color: '#e8221a', emissive: '#6a0a06', roughness: .3 })); button.position.set(0, 1.6, -1.8); room.add(button);
  const tagM = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .3), new THREE.MeshBasicMaterial({ map: TX.tex(TX.canvas(256, 64, (g) => { g.fillStyle = '#f2d23a'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#1a1a1a'; g.font = '900 40px "Inter Display"'; g.textAlign = 'center'; g.fillText('DESTRUCT', 128, 46); })) }));
  tagM.position.set(0, 1.52, -1.34); tagM.rotation.x = -.5; room.add(tagM);

  // ——— the engineers' office: chalkboard with the equation, a desk, a punch-card computer ———
  const office = new THREE.Group(); office.position.set(OFFICE[0], 0, OFFICE[1]); S.scene.add(office);
  const shell2 = new THREE.Mesh(new THREE.BoxGeometry(22, 7, 16), new THREE.MeshStandardMaterial({ color: '#d8ccb0', roughness: .9, side: THREE.BackSide })); shell2.position.y = 3.5; office.add(shell2);
  const floor2 = new THREE.Mesh(new THREE.PlaneGeometry(22, 16), new THREE.MeshStandardMaterial({ color: '#8a6a4a', roughness: .8 })); floor2.rotation.x = -Math.PI / 2; floor2.position.y = .01; office.add(floor2);
  const lamp2 = new THREE.PointLight('#fff0d8', 34, 30, 1.4); lamp2.position.set(0, 6, 2); office.add(lamp2);
  const board = TX.canvas(1024, 512, () => {}), boardT = new THREE.CanvasTexture(board); boardT.colorSpace = THREE.SRGBColorSpace;
  const boardM = new THREE.Mesh(new THREE.PlaneGeometry(9, 4.5), new THREE.MeshBasicMaterial({ map: boardT })); boardM.position.set(-3, 3.6, -7.9); office.add(boardM);
  const frame = block(9.4, 4.9, .1, new THREE.MeshStandardMaterial({ color: '#6a4a2a' }), 1); place(frame, -3, 3.6, -7.98); office.add(frame);
  let boardKey = '';
  const drawBoard = (bar, ring) => { const k = bar.toFixed(2) + ring.toFixed(2); if (k === boardKey) return; boardKey = k; const g = board.getContext('2d');
    g.fillStyle = '#24382c'; g.fillRect(0, 0, 1024, 512); g.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 40; i++) g.fillRect((i * 97) % 1024, (i * 61) % 512, 120, 6);
    g.fillStyle = '#f2f2ea'; g.strokeStyle = '#f2f2ea'; g.font = 'italic 900 150px serif'; g.textBaseline = 'alphabetic';
    g.fillText('Ṙ', 140, 300); g.font = 'italic 700 80px serif'; g.fillText('n', 250, 330); g.font = 'italic 700 110px serif'; g.fillText('= ∫ ẏ dt + k·Δ', 340, 300);
    g.font = 'italic 600 60px serif'; g.fillStyle = 'rgba(242,242,234,.6)'; g.fillText('smoothed rate — average it!', 140, 440);
    if (bar > 0) { g.strokeStyle = `rgba(255,214,70,${bar})`; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.moveTo(140, 170); g.lineTo(140 + 110 * Math.min(1, bar * 1.5), 168); g.stroke(); }
    if (ring > 0) { g.strokeStyle = `rgba(255,80,60,${ring})`; g.lineWidth = 10; g.beginPath(); g.ellipse(200, 230, 140, 150, 0, 0, 7); g.stroke(); }
    boardT.needsUpdate = true; };
  drawBoard(1, 0);
  const desk = block(5, 1, 2.4, new THREE.MeshStandardMaterial({ color: '#7a5a3a' }), 1); place(desk, 4, .5, -3); office.add(desk);
  for (let i = 0; i < 3; i++) { const cab = block(1.8, 3.6, 1.2, new THREE.MeshStandardMaterial({ color: '#b8bcc0', roughness: .4, metalness: .3 }), 1); place(cab, 4 + i * 2, 1.8, -7.3); office.add(cab);
    for (const dy of [2.6, 1.4]) { const reel = new THREE.Mesh(new THREE.CylinderGeometry(.45, .45, .08, 20), new THREE.MeshStandardMaterial({ color: '#2a2a2a' })); reel.rotation.x = Math.PI / 2; reel.position.set(4 + i * 2, dy, -6.68); office.add(reel); } }
  const cards = TX.canvas(512, 256, (g) => { g.fillStyle = '#f2e2b8'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#2a2a2a'; for (let c = 0; c < 60; c++) for (let r = 0; r < 10; r++) if ((c * 7 + r * 3) % 5 === 0) g.fillRect(12 + c * 8, 30 + r * 21, 4, 10); });
  const card = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .8), new THREE.MeshStandardMaterial({ map: TX.tex(cards) })); card.rotation.x = -Math.PI / 2; card.position.set(3.4, 1.02, -2.8); office.add(card);

  const _v = new THREE.Vector3();
  return {
    rocket, gantry, drawPlot, drawBoard, office, room,
    // place the rocket: pos [x,y,z], tilt (rad, about z), burn 0…1
    fly(pos, tilt = 0, burn = 0, t = 0) { rocket.visible = true; rocket.position.set(...pos); rocket.rotation.z = tilt;
      flame.visible = core.visible = burn > 0; flame.scale.set(1, burn * (1 + .15 * Math.sin(t * 40)), 1); core.scale.set(1, burn * (1 + .2 * Math.sin(t * 53)), 1); glow.intensity = burn * 60; },
    hideRocket() { rocket.visible = false; },
    // smoke trail from a path function f(s) → [x,y,z], s in [s0, s1]
    trail(f, s0, s1) { puffs.forEach((p, i) => { const s = s0 + (s1 - s0) * i / (puffs.length - 1); if (s1 <= s0) { p.visible = false; return; } const q = f(s); p.visible = true; p.position.set(q[0], q[1], q[2]); const sz = 3 + (s1 - s) * 2.5; p.scale.set(sz, sz, 1); p.material.opacity = .75 * Math.max(0, 1 - (s1 - s) / 14); }); },
    noTrail() { puffs.forEach(p => p.visible = false); },
    boom(at, u) { fire.visible = u > 0 && u < 6; if (!fire.visible) return; fire.position.set(...at); const r = 3 + 14 * (1 - Math.exp(-u * 3));
      balls.forEach(([b, d], i) => { b.position.copy(d).multiplyScalar(r * .6); b.scale.setScalar(r * (.5 + .2 * Math.sin(i))); });
      fireM.opacity = Math.max(0, 1 - u / 1.6); fireM.color.setHSL(.07 - u * .02, 1, .55 - u * .1); smokeBall.scale.setScalar(r * 1.1); smokeBall.material.opacity = Math.min(.8, u * .8) * Math.max(0, 1 - (u - 2) / 4); flash.intensity = 400 * Math.exp(-u * 3);
      debris.forEach(([d, v], i) => { d.position.set(v.x * u, v.y * u - 4.9 * u * u * .4, v.z * u); d.rotation.set(u * 3 + i, u * 2, i); }); },
  };
}
