// set.js — Titanic, night of 14–15 April 1912. The sea at y = 0; the after part of the ship (stern at +x) as a group that can
// tilt (stern up) and sink: ship(tilt, sink). The galley at GALLEY, Joughin's cabin at CABIN. Floating deck chairs, a lifeboat, an iceberg.
import * as THREE from 'three';
import * as TX from './engine/tex.js';
import { stdMat, block } from './engine/world.js';
import { atmos, room, lamp, dust, glow } from './engine/town.js';

export const GALLEY = [200, 0], CABIN = [260, 0], STERN = 14;   // stern tip at local x = 14
export const H = () => 0;

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  atmos(S, 'night', { fog: '#0c1430', fogD: .009, hemi: .7, key: 1.1 });
  // the sea: dark, glassy (it was flat calm that night) + a faint swell
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200, 80, 80).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#0e1a34', roughness: .18, metalness: .55 }));
  sea.receiveShadow = true; S.scene.add(sea);
  const sp = sea.geometry.attributes.position, base = Float32Array.from(sp.array);
  S.ticks.push(t => { for (let i = 0; i < sp.count; i++) sp.setY(i, .06 * Math.sin(base[i * 3] * .3 + t) + .05 * Math.sin(base[i * 3 + 2] * .25 + t * 1.3)); sp.needsUpdate = true; });
  // iceberg far off
  const ice = new THREE.Mesh(new THREE.IcosahedronGeometry(14, 1), new THREE.MeshStandardMaterial({ color: '#cfe4f2', roughness: .6, flatShading: true }));
  ice.scale.set(1.4, 1, 1); ice.position.set(-90, 2, -120); S.scene.add(ice);

  // ——— the ship's after part: hull, deck, rails, lights, a funnel, lifeboat davits ———
  const ship = new THREE.Group(), deckY = 6;
  const hull = block(48, 9, 12, new THREE.MeshStandardMaterial({ color: '#141414', roughness: .6 }), 4); hull.position.set(-10, deckY - 4.5, 0); ship.add(hull);
  const band = block(48.1, 1.2, 12.1, new THREE.MeshStandardMaterial({ color: '#f4f0e6' }), 4); band.position.set(-10, deckY - .9, 0); ship.add(band);
  const red = block(48.1, 1.6, 12.1, new THREE.MeshStandardMaterial({ color: '#8a2018' }), 4); red.position.set(-10, -.1, 0); ship.add(red);
  const stern = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 9, 24, 1, false, 0, Math.PI), hull.material); stern.rotation.y = Math.PI / 2; stern.position.set(14, deckY - 4.5, 0); ship.add(stern);
  const deckM = stdMat('deck', () => TX.planks({ base: '#c8a878', n: 8 }), { repeat: [10, 3] });
  const deck = new THREE.Mesh(new THREE.PlaneGeometry(48, 12).rotateX(-Math.PI / 2), deckM); deck.position.set(-10, deckY + .01, 0); deck.receiveShadow = true; ship.add(deck);
  const sdeck = new THREE.Mesh(new THREE.CircleGeometry(6, 24, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2), deckM); sdeck.position.set(14, deckY + .01, 0); ship.add(sdeck);
  const railM = new THREE.MeshStandardMaterial({ color: '#f2ece0', roughness: .5 });
  for (const z of [-5.9, 5.9]) { const r = block(48, .08, .08, railM, 1); r.position.set(-10, deckY + 1.1, z); ship.add(r); for (let x = -34; x <= 14; x += 1.2) { const p = block(.06, 1.1, .06, railM, 1); p.position.set(x, deckY + .55, z); ship.add(p); } }
  for (let a = -Math.PI / 2; a <= Math.PI / 2; a += .2) { const p = block(.06, 1.1, .06, railM, 1); p.position.set(14 + Math.cos(a) * 5.9, deckY + .55, Math.sin(a) * 5.9); ship.add(p); }
  const arc = new THREE.Mesh(new THREE.TorusGeometry(5.9, .04, 6, 24, Math.PI), railM); arc.rotation.set(Math.PI / 2, 0, -Math.PI / 2); arc.position.set(14, deckY + 1.1, 0); ship.add(arc);
  const house = block(16, 2.6, 7, new THREE.MeshStandardMaterial({ color: '#f2ece0', roughness: .7 }), 2); house.position.set(-14, deckY + 1.3, 0); ship.add(house);
  const win = new THREE.MeshStandardMaterial({ color: '#ffd890', emissive: '#ffb850', emissiveIntensity: 2 });
  for (let x = -21; x <= -7; x += 1.6) for (const z of [-3.52, 3.52]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(.6, .7), win); w.position.set(x, deckY + 1.5, z); w.rotation.y = z > 0 ? 0 : Math.PI; ship.add(w); }
  for (let x = -33; x <= 12; x += 1.8) for (const z of [-6.06, 6.06]) for (const y of [2.6, 4.2]) { const p = new THREE.Mesh(new THREE.CircleGeometry(.18, 10), win); p.position.set(x, y, z); p.rotation.y = z > 0 ? 0 : Math.PI; ship.add(p); }   // portholes
  const fun = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.9, 9, 20), new THREE.MeshStandardMaterial({ color: '#d8a048', roughness: .6 })); fun.scale.z = .75; fun.position.set(-26, deckY + 6.5, 0); fun.rotation.z = .1; ship.add(fun);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(1.72, 1.72, 2.4, 20), new THREE.MeshStandardMaterial({ color: '#111' })); top.scale.z = .75; top.position.set(-26.4, deckY + 10, 0); top.rotation.z = .1; ship.add(top);
  const mast = block(.25, 14, .25, new THREE.MeshStandardMaterial({ color: '#d8c8a8' }), 1); mast.position.set(8, deckY + 7, 0); ship.add(mast);
  for (const x of [-30, -20, -10, 0, 10]) { const b = new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 6), win); b.position.set(x, deckY + 3.2, 0); ship.add(b); }
  const chairs = []; const chairM = stdMat('chair', () => TX.planks({ base: '#a87848', n: 5 }));
  for (let i = 0; i < 8; i++) { const c = new THREE.Group(); const seat = block(.6, .08, 1.5, chairM, 1); seat.rotation.z = .2; c.add(seat); const back = block(.6, .7, .08, chairM, 1); back.position.set(0, .3, -.7); back.rotation.x = -.4; c.add(back); c.position.set(-4 + (i % 4) * 1.2, deckY + .35, -3 + Math.floor(i / 4) * 1.4); ship.add(c); chairs.push(c); }
  ship.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  S.scene.add(ship);
  // a warm light that travels with the ship (its own lights), going out as it sinks
  const shipLight = new THREE.PointLight('#ffc070', 12, 40, 1.4); shipLight.position.set(0, deckY + 6, -4); ship.add(shipLight);
  const local = new THREE.Vector3();
  const api = {
    ship, chairs, deckY,
    // tilt: radians (stern up), sink: metres down
    pose(tilt, sink, lights = 1) { ship.rotation.z = tilt; ship.position.y = -sink; shipLight.intensity = 12 * lights; win.emissiveIntensity = 2 * lights; ship.updateMatrixWorld(); },
    at(x, y, z) { local.set(x, deckY + y, z); return ship.localToWorld(local.clone()).toArray(); },   // a deck point in world coordinates
  };

  // floating deck chairs in the water (shown after the sinking)
  const floats = [...Array(10)].map((_, i) => { const c = chairs[i % 8].clone(); c.position.set(-6 + (i * 3.7) % 14, .1, 6 + (i * 5.3) % 10); c.rotation.set(.1 * i, i, .2); c.visible = false; S.scene.add(c); return c; });
  S.ticks.push(t => floats.forEach((c, i) => { c.position.y = .08 + .06 * Math.sin(t * 1.2 + i); }));
  api.floats = on => floats.forEach(c => c.visible = on);

  // lifeboat: white hull, oars
  const boat = new THREE.Group(); const bh = new THREE.Mesh(new THREE.CylinderGeometry(1.1, .7, 7, 16, 1, false, 0, Math.PI), new THREE.MeshStandardMaterial({ color: '#f2ede2', side: THREE.DoubleSide })); bh.rotation.set(0, 0, Math.PI / 2); bh.rotation.x = Math.PI; bh.scale.z = .9; boat.add(bh);
  const gun = block(7, .12, 2.1, new THREE.MeshStandardMaterial({ color: '#a87848' }), 1); gun.position.y = .02; boat.add(gun);
  for (const s of [-1, 1]) for (const x of [-1.5, 0, 1.5]) { const o = block(.08, .08, 2.6, new THREE.MeshStandardMaterial({ color: '#c8a070' }), 1); o.position.set(x, .1, s * 1.8); o.rotation.x = s * .35; boat.add(o); }
  boat.position.set(4, .3, 10); boat.visible = false; S.scene.add(boat); api.boat = boat;

  // ——— the galley: white tiles, ovens, racks of loaves ———
  const [gx, gz] = GALLEY;
  room(S, { x: gx, z: gz, w: 11, d: 8, h: 3.4, paper: '#e8e8e0', paper2: '#d8d8d0', wood: '#6a7a8a', floor: '#8a8a88', windows: 0, sun: false });
  for (const x of [-4, -1.6, .8]) { const o = block(2, 1.8, 1, new THREE.MeshStandardMaterial({ color: '#3a3a3a', metalness: .6, roughness: .4 }), 1); o.position.set(gx + x, .9, gz - 3.4); S.scene.add(o);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .5), new THREE.MeshStandardMaterial({ color: '#ff8a30', emissive: '#ff6a20', emissiveIntensity: 1.8 })); m.position.set(gx + x, .9, gz - 2.88); S.scene.add(m); }
  const bench = block(4, .9, 1.1, stdMat('bench', () => TX.planks({ base: '#b08a60' })), 1); bench.position.set(gx + 2.4, .45, gz - 1); S.scene.add(bench);
  const loafM = new THREE.MeshStandardMaterial({ color: '#c88a40', roughness: .8 });
  for (let i = 0; i < 14; i++) { const l = new THREE.Mesh(new THREE.CapsuleGeometry(.11, .3, 4, 8), loafM); l.rotation.z = Math.PI / 2; l.position.set(gx + .8 + (i % 7) * .45, .98, gz - 1.25 + Math.floor(i / 7) * .45); S.scene.add(l); }
  lamp(S, gx - 1.5, 3, gz - 1, { kind: 'bulb', intensity: 12, shadow: true, flicker: false }); lamp(S, gx + 2.5, 3, gz - 1, { kind: 'bulb', intensity: 10, flicker: false });
  const ovenGlow = new THREE.PointLight('#ff8a40', 8, 6); ovenGlow.position.set(gx - 1.6, 1, gz - 2); S.scene.add(ovenGlow);

  // ——— Joughin's cabin: small, wood panelled, a bunk, a porthole ———
  const [cx, cz] = CABIN;
  room(S, { x: cx, z: cz, w: 5, d: 4, h: 2.6, paper: '#d8c8a0', paper2: '#c8b890', wood: '#5a3a24', floor: '#6a4a30', windows: 0, sun: false });
  const bunk = block(2.2, .45, .9, new THREE.MeshStandardMaterial({ color: '#f2ece0' }), 1); bunk.position.set(cx - .8, .6, cz - 1.4); S.scene.add(bunk);
  const frame = block(2.3, .3, 1, stdMat('bunkw', () => TX.planks({ base: '#5a3a24' })), 1); frame.position.set(cx - .8, .3, cz - 1.4); S.scene.add(frame);
  const port = new THREE.Mesh(new THREE.TorusGeometry(.28, .06, 8, 20), new THREE.MeshStandardMaterial({ color: '#c8a050', metalness: .8, roughness: .3 })); port.position.set(cx + 1, 1.6, cz - 1.95); S.scene.add(port);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(.27, 20), new THREE.MeshBasicMaterial({ color: '#16224a' })); glass.position.set(cx + 1, 1.6, cz - 1.97); S.scene.add(glass);
  lamp(S, cx + 1.7, 2.2, cz - 1.2, { kind: 'lantern', intensity: 5, cord: .2, shadow: true });
  return api;
}
