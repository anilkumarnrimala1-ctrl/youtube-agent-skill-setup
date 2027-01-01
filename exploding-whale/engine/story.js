// story.js — shared film loop for a narrated Short: voice timing, captions, headline/tag/stamp overlays, shot table, render loop, EV, TEXTS.
// Use: const F = await timing(); …build set + cast…; film({ S, F, SHOTS, TRANS, MOOD, stage, overlay, events, hot, actors, crowds, hookText });
import { shoot, shadowFocus, easeOut, cutKick } from './world.js';
import { Actor } from './stick.js';
import { chunks, drawCaption } from './caps.js';
import { wipe, whip, mood } from './fx.js';
import { motes } from './extras.js';

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, u) => a + (b - a) * u;
export const ease = u => (u = clamp(u), u * u * (3 - 2 * u)), V = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));

export async function timing() {
  await document.fonts.load('900 40px "Inter Display"');
  const [DURS, WORDS] = await Promise.all(['voice/dur.json', 'voice/words.json'].map(f => fetch(f).then(r => r.json())));
  const START = {}; { let t = .1; for (const k of Object.keys(DURS)) { START[k] = +t.toFixed(2); t += DURS[k] + .15; } }
  const VO = Object.entries(START).map(([id, t]) => ({ id, t, d: DURS[id] }));
  const L = k => START['l' + k], W = (k, i) => L(k) + WORDS['l' + k][i][1];
  const LAST = VO.length, DUR = +(L(LAST) + DURS['l' + LAST] + .5).toFixed(2);
  return { DURS, WORDS, VO, L, W, LAST, DUR, CAPS: chunks(VO, WORDS, { maxWords: 3 }) };
}

export function overlays(ov) {
  const txt = (size) => { ov.font = `900 ${size}px "Inter Display"`; ov.textAlign = 'center'; ov.textBaseline = 'middle'; ov.lineJoin = 'round'; };
  return {
    big(text, y, t0, t, { size = 150, col = '#ffe14a', rot = -.06, dur = .9 } = {}) {   // punch word that grows and fades
      const u = (t - t0) / dur; if (u < 0 || u >= 1) return;
      ov.save(); ov.translate(540, y); ov.rotate(rot); ov.scale(1 + u * .3, 1 + u * .3); ov.globalAlpha = 1 - u * u; txt(size);
      const w = ov.measureText(text).width, f = Math.min(1, 980 / w); ov.scale(f, f);
      ov.lineWidth = size / 6; ov.strokeStyle = '#000'; ov.strokeText(text, 0, 0); ov.fillStyle = col; ov.fillText(text, 0, 0); ov.restore();
    },
    stamp(text, y, t0, t, { size = 140, col = '#e8322a', rot = -.18, dur = 1.6 } = {}) {   // rubber stamp slam
      const u = (t - t0) / dur; if (u < 0 || u >= 1) return; const s = 1 + 1.2 * Math.exp(-u * dur / .07);
      ov.save(); ov.translate(540, y); ov.rotate(rot); ov.scale(s, s); ov.globalAlpha = clamp((1 - u) * 4); txt(size);
      const w = ov.measureText(text).width, f = Math.min(1, 900 / (w + 60)); ov.scale(f, f);
      ov.lineWidth = size / 10; ov.strokeStyle = col; ov.strokeRect(-w / 2 - 30, -size * .62, w + 60, size * 1.24); ov.fillStyle = col; ov.fillText(text, 0, 4); ov.restore();
    },
    tag(text, y, t, t0, t1, size = 64, col = '#ffd36a', x = 540) {   // name / date / number label
      if (t < t0 || t >= t1) return; ov.save(); ov.globalAlpha = clamp((t - t0) / .25) * clamp((t1 - t) / .25); txt(size);
      const w = ov.measureText(text).width, f = Math.min(1, 1000 / w); ov.translate(x, y); ov.scale(f, f);
      ov.lineWidth = size / 4.5; ov.strokeStyle = '#000'; ov.strokeText(text, 0, 0); ov.fillStyle = col; ov.fillText(text, 0, 0); ov.restore();
    },
    hook(l1, l2, t, t1, y = 250) {   // opening headline over the moving first shot
      if (t >= t1) return; const a = clamp((t1 - t) / .2), s = 1 + .35 * Math.exp(-t / .08);
      ov.save(); ov.translate(540, y); ov.rotate(-.03); ov.scale(s, s); ov.globalAlpha = a; ov.textAlign = 'center'; ov.textBaseline = 'middle'; ov.lineJoin = 'round';
      ov.font = '900 84px "Inter Display"'; const w = Math.max(ov.measureText(l1).width, (ov.font = '900 118px "Inter Display"', ov.measureText(l2).width)) + 70, f = Math.min(1, 1000 / w); ov.scale(f, f);
      ov.fillStyle = 'rgba(0,0,0,.55)'; ov.beginPath(); ov.roundRect(-w / 2, -80, w, 250, 28); ov.fill();
      for (const [x, sz, col, dy] of [[l1, 84, '#ffffff', -8], [l2, 118, '#ffe14a', 92]]) { ov.font = `900 ${sz}px "Inter Display"`; ov.lineWidth = sz / 5; ov.strokeStyle = '#000'; ov.strokeText(x, 0, dy); ov.fillStyle = col; ov.fillText(x, 0, dy); }
      ov.restore();
    },
    label(text, y, t, t0, t1, size = 64, x = 540) {   // cream box with a black border: "2 MINUTES", "1919", names
      if (t < t0 || t >= t1) return; const a = clamp((t - t0) / .15) * clamp((t1 - t) / .2), s = 1 + .25 * Math.exp(-(t - t0) / .06);
      ov.save(); ov.globalAlpha = a; ov.translate(x, y); ov.scale(s, s); txt(size); const w = ov.measureText(text).width + size * .8, h = size * 1.35;
      ov.fillStyle = 'rgba(0,0,0,.35)'; ov.fillRect(-w / 2 + 8, -h / 2 + 8, w, h); ov.fillStyle = '#f6ecd2'; ov.fillRect(-w / 2, -h / 2, w, h);
      ov.lineWidth = size / 9; ov.strokeStyle = '#1b1714'; ov.strokeRect(-w / 2, -h / 2, w, h); ov.fillStyle = '#1b1714'; ov.fillText(text, 0, size * .05); ov.restore();
    },
    bubble(t, t0, t1, x, y, r, draw) {   // thought bubble: a white circle (with two trailing dots toward the thinker below-left) holding a small drawing
      if (t < t0 || t >= t1) return; const a = clamp((t - t0) / .15) * clamp((t1 - t) / .2), s = Math.min(1, (t - t0) / .18) ** .5;
      ov.save(); ov.globalAlpha = a; ov.translate(x, y); ov.scale(s, s); ov.fillStyle = '#fff'; ov.strokeStyle = '#1b1714'; ov.lineWidth = 8;
      for (const [dx, dy, rr] of [[-r * .95, r * 1.05, r * .13], [-r * .7, r * .75, r * .2]]) { ov.beginPath(); ov.arc(dx, dy, rr, 0, 7); ov.fill(); ov.stroke(); }
      ov.beginPath(); ov.arc(0, 0, r, 0, 7); ov.fill(); ov.stroke(); ov.beginPath(); ov.arc(0, 0, r - 4, 0, 7); ov.clip(); draw(ov, r); ov.restore();
    },
    arrow(t, t0, t1, x, y, ang = 0, len = 220, col = '#e8322a') {   // bold pointer arrow that slides in, pointing along ang (radians)
      if (t < t0 || t >= t1) return; const u = clamp((t - t0) / .2), bob = Math.sin((t - t0) * 9) * 10;
      ov.save(); ov.globalAlpha = clamp((t1 - t) / .2); ov.translate(x, y); ov.rotate(ang); ov.translate(-len * (1 - u) * .6 + bob, 0);
      ov.fillStyle = col; ov.strokeStyle = '#1b1714'; ov.lineWidth = 7; ov.beginPath(); ov.moveTo(0, 0); ov.lineTo(-len * .4, -len * .3); ov.lineTo(-len * .4, -len * .12); ov.lineTo(-len, -len * .12); ov.lineTo(-len, len * .12); ov.lineTo(-len * .4, len * .12); ov.lineTo(-len * .4, len * .3); ov.closePath(); ov.fill(); ov.stroke(); ov.restore();
    },
    flash(t, t0, dur = .8, col = '255,255,255') {   // full-screen flash that fades
      const u = (t - t0) / dur; if (u < 0 || u >= 1) return; ov.fillStyle = `rgba(${col},${(1 - u) ** 2})`; ov.fillRect(0, 0, 1080, 1920);
    },
  };
}

// SHOTS: [t0, camFrom, camTo, lookFrom, lookTo, fov, followFn?]; TRANS: null|'whip'|'trunk'|'planks'|'pillar'|'dark'; MOOD per shot
export function film({ S, F, ov, SHOTS, TRANS, MOOD, stage, overlay, events, hot, actors = [], crowds = [], shake, capHot = false }) {
  const shotAt = t => { let k = 0; while (k + 1 < SHOTS.length && t >= SHOTS[k + 1][0]) k++; return k; };
  const QS = new URLSearchParams(location.search), FROM = +(QS.get('from') ?? 0);
  let lastShot = -1;
  window.DUR = +(QS.get('len') ?? F.DUR - FROM);
  window.render = t => {
    t += FROM; Actor.now = t;
    const k = shotAt(t), [t0, c0, c1, l0, l1, fov, fn] = SHOTS[k], t1 = SHOTS[k + 1]?.[0] ?? F.DUR, u = easeOut((t - t0) / (t1 - t0));
    stage(t, k);
    const hand = [Math.sin(t * 1.3) * .03, Math.sin(t * 1.7 + 1) * .02, 0], sh = shake ? shake(t, k) : 0;
    let [pos, look] = fn ? fn(t) : [V(c0, c1, u), V(l0, l1, u)];
    pos = pos.map((v, i) => v + hand[i] + (i < 2 ? Math.sin(t * 47 + i * 2) * sh : 0));
    shoot(S, pos, look, { fov: fov * (k && TRANS[k] === 'whip' ? cutKick(t - t0, .04) : 1) });
    if (k !== lastShot) { shadowFocus(S, look[0], 0, look[2], 24); lastShot = k; }
    for (const a of actors) a.f.face(S.camera);
    for (const c of crowds) c.update(t, S.camera);
    S.ticks.forEach(f => f(t, S.camera));
    S.composer.render();
    ov.clearRect(0, 0, 1080, 1920);
    SHOTS.forEach(([tc], j) => { if (TRANS[j] === 'whip' && Math.abs(t - tc) <= .3) whip(ov, S.renderer.domElement, t, tc, { dir: j % 2 ? 1 : -1 }); });
    mood(ov, MOOD[k]);
    if (MOOD[k] === 'sunny') motes(ov, t);
    SHOTS.forEach(([tc], j) => { const tr = TRANS[j]; if (tr && tr !== 'whip') wipe(ov, t, tc, tr, { dir: j % 2 ? 1 : -1 }); });
    if (!QS.has('clean')) overlay(t, k);
    if (!QS.has('clean')) drawCaption(ov, F.CAPS, t, { hot: capHot ? hot : null, size: 84, y: 1300 });
  };
  window.EV = (() => {
    const E = [], ev = (t, type, o = {}) => E.push({ t: +t.toFixed(3), type, ...o });
    for (const v of F.VO) ev(v.t, 'vo', { id: v.id, d: v.d });
    events(ev); return E;
  })();
  for (const c of F.CAPS) c.id = 'cap' + c.t0;
  window.TEXTS = t => { const c = F.CAPS.find(c => t >= c.t0 && t < c.t1); return c ? [{ id: c.id, text: c.text, x0: 90, y0: 1250, x1: 990, y1: 1410, pass: true }] : []; };
  window.READY = true;
}
