// extras.js — background life: a crowd of generated, all-different extras placed in the world, idling with small
// actions (look around, chat, wave, sit, cross arms), plus drifting sunlit dust motes drawn on the overlay.
import * as TX from './tex.js';
import { person, drawPerson, Actor } from './stick.js';

const pick = (a, R) => a[Math.floor(R() * a.length)];
// a random, distinct-looking person; base = costume keys every extra shares (uniform, era), pal = per-scene palette
export function randomLook(R, base = {}, pal = {}) {
  const o = {
    skin: pick(pal.skin ?? ['#ffffff', '#ffffff', '#ffffff', '#f4dcc4', '#e0b48a', '#b07a4e'], R),
    shape: pick(['egg', 'pear', 'box', 'broad', undefined, undefined], R),
    leg: 190 + Math.floor(R() * 70), tall: 190 + Math.floor(R() * 50), wide: 118 + Math.floor(R() * 55), head: 84 + Math.floor(R() * 16),
    hair: pick(['short', 'side', 'curly', 'spiky', 'bald', 'long', 'short'], R), hairCol: pick(['#1b1714', '#3a2616', '#6a4022', '#c8742a', '#e8c060', '#9a9a9a'], R),
    nose: pick([undefined, 'round', 'long', 'button'], R), glasses: R() < .15, ears: R() < .3, cheeks: R() < .25,
    tunic: pick(pal.tunic ?? ['#5a6a8a', '#8a3a2a', '#3a6a4a', '#7a6a4a', '#4a4a5a', '#a88a5a'], R),
    hat: pick(pal.hat ?? [undefined, 'bowler', 'beret'], R), hatCol: pick(['#1b1714', '#4a3a2a', '#5a5a5a', '#3a2a1a'], R),
  };
  Object.assign(o, { eyes: pick(['oval', 'dot', 'big', 'sleepy', 'beady', 'lash', 'line', 'oval', 'dot'], R), brows: pick(['thin', 'thick', 'bushy', 'uni', 'thick', 'thin'], R),
    headShape: pick(['round', 'oval', 'wide', 'long', 'round'], R), eyeGap: .8 + R() * .45, eyeSize: .8 + R() * .45, eyeY: (R() - .5) * .12,
    freckles: R() < .12, wrinkles: R() < .15, mole: R() < .1, bags: R() < .15, mouth: pick(['flat', 'smirk', 'smile', 'flat', 'teeth'], R), persona: pick(['smug', 'cheery', 'grumpy', 'cool', 'nervous', 'dopey', undefined], R) });
  for (const k of ['jacket', 'collar', 'suspenders', 'sash', 'strap', 'buckle']) if (pal[k]) o[k] = pick(pal[k], R);   // optional outfit layers
  if (R() < .3) o.moustache = o.hairCol; else if (R() < .2) o.beard = o.hairCol;
  if (R() < .25) o.vest = pick(['#5a3a22', '#2a2a34', '#7a2a2a'], R);
  if (R() < .2) o.scarf = pick(['#c83a2a', '#e8c04a', '#2a6aa8'], R);
  if (pal.pattern) o.pattern = pick(pal.pattern, R);
  return { ...o, ...base };
}

// spots: [[x, y, z, action?], …]; action: idle | sit | wave | chat | arms | cheer | point (defaults rotate)
export function crowd(S, spots, { base = {}, pal = {}, seed = 1 } = {}) {
  const R = TX.rng(seed), ACTS = ['idle', 'chat', 'arms', 'idle', 'wave'];
  const people = spots.map(([x, y, z, act], i) => ({ a: new Actor(person(S), drawPerson, randomLook(R, base, pal)), x, y, z, act: act ?? ACTS[i % ACTS.length], ph: R() * 6, look: (R() - .5) * 1.4 }));
  const pose = (p, t) => {
    const s = Math.sin(t * 1.3 + p.ph), w = Math.sin(t * 9 + p.ph);
    const face = { brows: s > .6 ? 'up' : 'flat', mouth: p.act === 'chat' && Math.sin(t * 7 + p.ph) > 0 ? 'o' : s < -.7 ? 'smile' : 'flat' };
    switch (p.act) {
      case 'sit': return { sit: true, face, look: p.look };
      case 'wave': return s > 0 ? { arms: [{ x: -30, y: 150 }, { x: 70 + w * 30, y: -180 }], face: { ...face, mouth: 'smile' }, look: p.look } : { face, look: p.look };
      case 'cheer': return { arms: [{ x: -80, y: -170 + w * 20 }, { x: 80, y: -170 - w * 20 }], face: { brows: 'up', mouth: 'grin' }, look: p.look };
      case 'arms': return { arms: [{ x: 50, y: 40, bend: 30 }, { x: -50, y: 40, bend: -30 }], face, look: p.look };
      case 'point': return { arms: [{ x: -30, y: 150 }, { x: 190, y: -40 }], face: { brows: 'angry', mouth: 'shout' }, look: .8 };
      default: return { face, look: p.look + Math.sin(t * .5 + p.ph) * .4 };
    }
  };
  return {
    people,
    update(t, cam, far = 60) {   // only extras near the camera are posed (and redrawn); the rest are hidden
      for (const p of people) {
        if (Math.hypot(p.x - cam.position.x, p.z - cam.position.z) > far) { p.a.hide(); continue; }
        p.a.at(p.x, p.y, p.z).set(pose(p, t)); p.a.f.face(cam);
      }
    },
  };
}

// sunlit dust motes drifting across the frame (overlay canvas)
const MOTES = (() => { const R = TX.rng(42); return [...Array(46)].map(() => ({ x: R(), y: R(), r: 1.5 + R() * 4, s: .01 + R() * .03, ph: R() * 6 })); })();
export function motes(g, t, { W = 1080, H = 1920, a = .5 } = {}) {
  g.save(); g.globalCompositeOperation = 'screen';
  for (const m of MOTES) {
    const x = ((m.x + t * m.s) % 1) * W, y = ((m.y + Math.sin(t * .4 + m.ph) * .02 - t * m.s * .3) % 1 + 1) % 1 * H;
    const gr = g.createRadialGradient(x, y, 0, x, y, m.r * 3); gr.addColorStop(0, `rgba(255,244,214,${a * (.5 + .5 * Math.sin(t * 2 + m.ph))})`); gr.addColorStop(1, 'rgba(255,244,214,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, m.r * 3, 0, 7); g.fill();
  }
  const sun = g.createRadialGradient(W * .9, H * .05, 0, W * .9, H * .05, H * .55); sun.addColorStop(0, 'rgba(255,240,200,.22)'); sun.addColorStop(1, 'rgba(255,240,200,0)');
  g.fillStyle = sun; g.fillRect(0, 0, W, H); g.restore();
}
