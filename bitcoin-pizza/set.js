// set.js — a Florida home office, 2010: a desk with a CRT-ish monitor (forum post screen), two pizza boxes, a mode board.
import * as THREE from 'three';
import { block } from './engine/world.js';
import { atmos, room, lamp, dust } from './engine/town.js';
import { board } from './engine/info.js';

export const DESK = [0, 0, -2.2], BOARD = [.7, 2.05, -3.25], SCREEN = [-.55, 1.32, -2.45];
const INK = '#1b1714', font = n => `900 ${n}px "Inter Display"`;
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .7, ...o });
const coin = (g, x, y, r) => { g.fillStyle = '#f2a900'; g.strokeStyle = INK; g.lineWidth = r * .08; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.font = font(r * 1.2); g.textAlign = 'center'; g.fillText('₿', x, y + r * .42); };
const pizza = (g, x, y, r) => { g.fillStyle = '#e8b048'; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#f0d070'; g.beginPath(); g.arc(x, y, r * .82, 0, 7); g.fill();
  g.fillStyle = '#c8302a'; for (let i = 0; i < 7; i++) { const a = i * .9, d = r * (.3 + (i % 2) * .3); g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, r * .12, 0, 7); g.fill(); } };

export function buildSet(S) {
  S.ticks = S.ticks ?? [];
  atmos(S, 'interior', { exp: 1.15 });
  room(S, { w: 9, d: 7, h: 3.4, paper: '#c8d8e0', paper2: '#b8c8d0', wood: '#5a5a62', floor: '#9a8a70', windows: 2 });
  const desk = block(2.6, .06, .9, M('#8a6a48'), 1); desk.position.set(DESK[0], .78, DESK[2]); S.scene.add(desk);
  for (const x of [-1.2, 1.2]) { const l = block(.06, .78, .8, M('#5a4a3a'), 1); l.position.set(x, .39, DESK[2]); S.scene.add(l); }
  const mon = block(.6, .42, .05, M('#2a2a30'), 1); mon.position.set(SCREEN[0], SCREEN[1], SCREEN[2] - .03); S.scene.add(mon);
  const scr = board(S, { w: .54, h: .36, px: 600, paper: '#f4f4f8', glow: .35, draw: (g, W, H, p) => { g.fillStyle = '#3a5a9a'; g.fillRect(0, 0, W, H * .15); g.fillStyle = '#fff'; g.font = font(H * .09); g.textAlign = 'left'; g.fillText('BITCOIN FORUM', 14, H * .11);
    g.fillStyle = INK; g.font = font(H * .1); g.fillText('Pizza for bitcoins?', 14, H * .3); g.font = `600 ${H * .075}px "Inter Display"`; g.fillText('I\'ll pay 10,000 bitcoins', 14, H * .46); g.fillText('for a couple of pizzas.', 14, H * .58);
    if (p > .5) { g.fillStyle = '#2a8a3a'; g.font = font(H * .09); g.fillText('✓ DEAL TAKEN', 14, H * .82); } } });
  scr.position.set(...SCREEN); scr.position.z += .001;
  const boxes = []; for (let i = 0; i < 2; i++) { const b = block(.42, .05, .42, M('#e8dcc0'), 1); b.position.set(.6, .83 + i * .055, -2.15); S.scene.add(b); boxes.push(b); }
  const bd = board(S, { w: 1.3, h: 1.2, px: 900, paper: '#f2ead8', draw: (g, W, H, p) => { const m = p.mode ?? 'new', u = p.u ?? 1; g.textAlign = 'center'; g.fillStyle = INK; g.font = font(62);
    if (m === 'new') { g.fillText('BITCOIN, 2010', W / 2, 100); coin(g, W / 2, H * .36, 120); g.font = font(56); g.fillText('BRAND NEW', W / 2, H * .6); g.fillStyle = '#c8302a'; g.fillText('ALMOST NO ONE USED IT', W / 2, H * .7); }
    if (m === 'trade') { pizza(g, W * .3, H * .22, 95); pizza(g, W * .7, H * .22, 95); g.fillStyle = INK; g.font = font(90); g.fillText('=', W / 2, H * .44); g.fillStyle = '#b86a00'; g.font = font(110); g.fillText('10,000 ₿', W / 2, H * .58);
      if (u > .5) { g.fillStyle = '#2a8a3a'; g.font = font(64); g.fillText('WORTH ~$41 THEN', W / 2, H * .7); } }
    if (m === 'first') { g.fillText('FIRST REAL PURCHASE', W / 2, 100); g.fillText('WITH BITCOIN', W / 2, 175); pizza(g, W / 2, H * .55, 170); }
    if (m === 'later') { g.fillText('10,000 ₿, YEARS LATER', W / 2, 100); g.fillStyle = '#2a8a3a'; g.font = font(110); g.fillText('HUNDREDS', W / 2, H * .45); g.fillText('OF MILLIONS', W / 2, H * .6); g.font = font(64); g.fillText('OF DOLLARS', W / 2, H * .72); }
    if (m === 'day') { g.fillText('EVERY MAY 22', W / 2, 100); g.fillStyle = '#b86a00'; g.font = font(90); g.fillText('BITCOIN', W / 2, H * .3); g.fillText('PIZZA DAY', W / 2, H * .42); pizza(g, W * .3, H * .65, 90); coin(g, W * .7, H * .65, 90); } } });
  bd.position.set(...BOARD);
  let key = ''; const show = (mode, u = 1) => { const q = mode + Math.round(u * 40); if (q !== key) { key = q; bd.set({ mode, u }); } };
  let sk = -1; const screen = v => { if (v !== sk) { sk = v; scr.set(v); } };
  lamp(S, 0, 3.1, -1.4, { kind: 'shade', intensity: 9, shadow: true });
  dust(S, [-4, 4, 0, 3.2, -3, 2], { n: 70, size: .03 });
  return { board: show, screen, boxes: v => boxes.forEach(b => (b.visible = v)) };
}
