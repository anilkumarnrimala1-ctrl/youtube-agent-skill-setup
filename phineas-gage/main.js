// main.js — "An iron rod went through his head": Phineas Gage, Cavendish, Vermont, 13 September 1848.
import { makeStage } from './engine/world.js';
import { person, drawPerson, Actor, DRESS, EXPR } from './engine/stick.js';
import { timing, overlays, film, clamp, lerp, ease } from './engine/story.js';
import { buildSet, HOLE, TOWN, LANDING } from './set.js';

const F = await timing(), { L, W, DUR } = F;
const S = makeStage(1080, 1920, {}); S.ticks = [];
S.dof.uniforms.aperture.value = .006; S.dof.uniforms.maxblur.value = .012;
const SET = buildSet(S); const ov = document.getElementById('ov').getContext('2d'), O = overlays(ov);
const P = c => new Actor(person(S), drawPerson, c);
const [tx, tz] = TOWN;

// ——— cast ———
const gage = P({ ...DRESS.worker, tunic: '#d8cba8', suspenders: '#5a3a22', hat: 'slouch', hatCol: '#5a4a3a', hair: '#3a2a1c', boot: '#4a3020' });
const crew1 = P({ ...DRESS.worker, tunic: '#8a5a3a', hat: 'flatcap', hatCol: '#3a3a3a', beard: '#5a3a22' });
const crew2 = P({ ...DRESS.farmer, hat: 'slouch', hatCol: '#7a6a4a', moustache: '#3a2a1c', shape: 'pear', wide: 160 });
const doc = P({ ...DRESS.doctor, tunic: '#e8e4da', coat: '#2c2c3a', tie: '#1b1714', hat: 'tall', moustache: '#8a8478', hair: '#8a8478' });
const fr1 = P({ ...DRESS.farmer, tunic: '#3b6a5a', hat: 'flatcap', hatCol: '#4a4a4a' });
const fr2 = P({ ...DRESS.worker, tunic: '#8a3a2a', hat: null, hair: '#c8a060', beard: '#c8a060' });
const ALL = [gage, crew1, crew2, doc, fr1, fr2];

const HEAD = [0, 1.62, 0], D = [HEAD[0] - HOLE[0], HEAD[1] - HOLE[1], HEAD[2] - HOLE[2]], DL = Math.hypot(...D), DN = D.map(v => v / DL);
const along = s => HOLE.map((v, i) => v + DN[i] * s);   // a point s metres up the rod's flight line (through the head)
const SHOT = W(1, 5), AND = W(1, 11), UP = W(1, 13), TALK = W(1, 15), BLAST = W(2, 8), POWDER = W(3, 3), IRON = W(3, 10), SPARK = W(3, 14), LIT = W(3, 15),
  LONG = W(4, 2), WENT = W(4, 6), CHEEK = W(4, 10), SKULL = W(4, 17), LAND = W(5, 1), FAR = W(5, 3), AWAKE = W(6, 1), CART = W(6, 3), PORCH = W(6, 9), QUOTE = W(6, 13),
  SURV = W(7, 1), BUT = W(7, 2), NOLONGER = W(7, 8), YEARS = W(8, 2), SAME = W(8, 6), DIFF = W(8, 9);
const cartX = t => 30 + (t - L(6)) * 1.6;

const SHOTS = [
  [0, [2.2, 1.3, 4.2], [1.8, 1.4, 3.6], [0, 1.1, 0], [0, 1.4, 0], 46],                                  // 0 tamping… BOOM, the rod flies
  [AND, [-1.3, .9, 3], [-1.1, 1.1, 2.6], [0, .9, 0], [0, 1.3, 0], 46],                                  // 1 …and he got up and talked
  [L(2), [2.8, 3.2, 8], [2.4, 2.9, 7.2], [-.4, 1, -3], [-.4, 1.1, -3], 50],                                     // 2 the railroad cut, the crew
  [L(3), [1.9, 1, 2.8], [1.6, .9, 2.4], [.2, .65, .2], [.25, .6, .2], 46],                           // 3 packing powder — spark
  [L(4), [0, 1.45, 3.4], [0, 1.5, 3], [0, 1.25, 0], [0, 1.3, 0], 42],                                   // 4 the path through the skull (X-ray card)
  [L(5), [1, .9, -23.3], [1.7, 1.3, -21.9], [0, .6, -25], [0, .6, -24.6], 40],                                 // 5 it landed 25 m away
  [L(6), [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0], 44, t => [[cartX(t) + 2.6, 1.7, 4.2], [cartX(t) + .2, 1.2, 0]]],   // 6 riding the cart
  [PORCH, [tx - .2, 1.5, tz + 4.6], [tx - .1, 1.5, tz + 4.1], [tx + .2, 1.3, tz + .5], [tx + .2, 1.35, tz + .5], 44],     // 7 the doctor
  [L(7), [tx - 2.4, 1.5, tz + 2.8], [tx - 2.3, 1.5, tz + 2.4], [tx - 2, 1.4, tz], [tx - 2, 1.45, tz], 42],              // 8 survived
  [BUT, [tx - 1.8, 1.5, tz + 4.4], [tx - 1.8, 1.5, tz + 4], [tx - 1.8, 1.2, tz], [tx - 1.8, 1.25, tz], 46],             // 9 no longer Gage
  [L(8), [.3, 1.5, 3], [.2, 1.5, 2.6], [0, 1.2, 0], [0, 1.3, 0], 44],                                   // 10 same man, or a different person?
];
const TRANS = [null, null, 'whip', 'whip', 'dark', 'whip', 'dark', 'whip', 'whip', 'whip', 'dark'];
const MOOD = ['golden', 'golden', 'golden', 'golden', 'golden', 'golden', 'golden', 'golden', 'golden', 'golden', 'memory'];

const talk = t => ({ mouth: Math.sin(t * 13) > 0 ? 'o' : 'smile' });
function stage(t, k) {
  ALL.forEach(a => a.hide()); gage.f.roll = 0;
  SET.rodAt(false); SET.spark(false); SET.blast(t, -9); SET.cartAt(false);
  const tamp = { arms: [{ x: -40, y: 150 }, { x: 70, y: 10 + Math.abs(Math.sin(t * 4)) * 50, bend: -20 }], props: [null, 'rod'] };
  if (k === 0) {
    if (t < SHOT) gage.at(0, 0, 0).set({ ...tamp, face: { ...EXPR.neutral, mouth: 'whistle' }, look: .5 });
    else { const u = t - SHOT; gage.f.roll = -1.45 * ease(clamp(u / .45, 0, 1)); gage.at(0, 0, 0).set({ arms: [{ x: -150, y: -100 }, { x: 150, y: -100 }], face: EXPR.dizzy, look: 0 });
      SET.rodAt(true, along(.2 + u * (u < .6 ? 3 : 30)), DN); SET.blast(t, SHOT, HOLE, .35); }
  }
  if (k === 1) gage.at(0, 0, 0).set(t < UP ? { sit: 1, arms: [{ x: -100, y: 60 }, { x: 100, y: 60 }], face: EXPR.dizzy, look: .3 }
    : { arms: [{ x: -40, y: 150 }, { x: 120, y: -60 + Math.sin(t * 6) * 30 }], face: { ...EXPR.proud, ...talk(t) }, look: .5, bandage: 0 });
  if (k === 2) { gage.at(.3, 0, .2).set({ arms: [{ x: -40, y: 150 }, { x: -170, y: -40 }], face: EXPR.determined, look: -.6 });
    crew1.at(-1.6, 0, -2).set({ arms: [{ x: -60, y: -120 + Math.sin(t * 5) * 80 }, { x: 60, y: -120 + Math.sin(t * 5) * 80 }], props: ['axe', null], face: EXPR.determined, look: .3 });
    crew2.at(-.6, 0, -4.4).set({ arms: [{ x: -100, y: -150 }, { x: 100, y: -150 }], props: [null, 'sack'], face: EXPR.neutral, look: .2 });
    SET.blast(t, BLAST, [0, 0, -18]); }
  if (k === 3) { gage.at(0, 0, 0).set({ ...tamp, face: t < SPARK ? EXPR.neutral : EXPR.shocked, look: .6 });
    SET.spark(t > SPARK && t < LIT + .15); SET.blast(t, LIT, HOLE, .5); }
  if (k === 4) { gage.at(0, 0, 0).set({ arms: [{ x: -40, y: 150 }, { x: 40, y: 150 }], face: EXPR.dizzy, look: 0, still: 1 }); SET.rodAt(true, HEAD, DN); }
  if (k === 5) { const u = clamp((t - L(5)) / (LAND - L(5)), 0, 1), dir = [.15, 1, .1];
    SET.rodAt(true, [LANDING[0] - .15 * 8 * (1 - u), .42 + 8 * (1 - u), LANDING[2] - .1 * 8 * (1 - u)], dir); SET.blast(t, LAND, LANDING, .35);
    gage.at(0, 0, 0).set({ arms: [{ x: -40, y: 150 }, { x: 40, y: 150 }], face: EXPR.dizzy, look: 0 }); }
  if (k === 6) { const x = cartX(t); SET.cartAt(true, x, 0, t); gage.at(x - .2, .5, 0).set({ sit: 1, arms: [{ x: -60, y: 80 }, { x: 60, y: -170, bend: 40 }], face: { ...EXPR.deadpan, sweat: 1 }, look: .4, bandage: 1 }); }
  if (k === 7) { gage.at(tx - .5, 0, tz + .9).set({ arms: [{ x: -40, y: 150 }, { x: 40, y: -190, bend: 50 }], face: t > QUOTE ? { ...EXPR.smug, ...talk(t) } : EXPR.smug, look: .6, bandage: 1 });
    doc.at(tx + .9, 0, tz + .5).set({ arms: [{ x: -110, y: -150 }, { x: 110, y: -150 }], props: [null, 'case'], face: t > QUOTE + .4 ? EXPR.horrified : EXPR.shocked, look: -.6 }); }
  if (k === 8) gage.at(tx - 2, 0, tz).set({ arms: [{ x: -150, y: -150 }, { x: 150, y: -150 }], face: EXPR.proud, look: 0, bandage: 1 });
  if (k === 9) { gage.at(tx - .9, 0, tz).set({ arms: [{ x: -150, y: -60 }, { x: 150, y: -60 }], face: EXPR.shouting, look: -.6, bandage: 1 });
    fr1.at(tx - 2.9, 0, tz + .2).set({ arms: [{ x: 90, y: -120, bend: 40 }, { x: 40, y: 150 }], face: EXPR.nervous, look: .5 });
    fr2.at(tx - 2.2, 0, tz + .5).set({ arms: [{ x: -40, y: 150 }, { x: 40, y: 150 }], face: EXPR.scared, look: -.4 }); }
  if (k === 10) gage.at(0, 0, 0).set({ arms: [{ x: -60, y: 60, bend: -20 }, { x: 40, y: 150 }], props: ['rod', null], face: t > DIFF ? EXPR.suspicious : EXPR.sad, look: .2, bandage: 1 });
}

// X-ray card: a side view of a skull, the rod sliding in under the cheekbone and out the top
function xray(g, t) {
  const a = clamp((t - L(4)) / .3, 0, 1) * clamp((L(5) - t) / .25, 0, 1); if (a <= 0) return;
  g.save(); g.globalAlpha = a; g.translate(540, 1330); const s = .95; g.scale(s, s);
  g.fillStyle = '#12324a'; g.strokeStyle = '#1b1714'; g.lineWidth = 10; g.beginPath(); g.roundRect(-400, -440, 800, 800, 40); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(140,200,255,.18)'; g.lineWidth = 2; for (let x = -360; x < 400; x += 60) { g.beginPath(); g.moveTo(x, -420); g.lineTo(x, 340); g.stroke(); }
  g.lineJoin = g.lineCap = 'round'; g.strokeStyle = '#e8f4ff'; g.lineWidth = 9; g.fillStyle = 'rgba(232,244,255,.12)';
  g.beginPath(); g.moveTo(-150, 80); g.bezierCurveTo(-230, -40, -170, -260, 20, -270); g.bezierCurveTo(140, -270, 190, -160, 185, -40);
  g.lineTo(215, 50); g.lineTo(185, 70); g.lineTo(190, 130); g.lineTo(165, 150); g.lineTo(160, 205); g.lineTo(60, 215); g.lineTo(-10, 160); g.lineTo(-60, 110); g.closePath(); g.fill(); g.stroke();
  g.lineWidth = 7; g.beginPath(); g.arc(120, -10, 34, 0, 7); g.stroke(); g.beginPath(); g.moveTo(70, 60); g.lineTo(150, 70); g.stroke();
  for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(80 + i * 18, 175); g.lineTo(80 + i * 18, 205); g.stroke(); }
  const u = ease(clamp((t - WENT) / (SKULL - WENT + .2), 0, 1)), x0 = 190, y0 = 330, x1 = 55, y1 = -320, len = .55;
  const hx = x0 + (x1 - x0) * u * (1 + len) - (x1 - x0) * len, hy = y0 + (y1 - y0) * u * (1 + len) - (y1 - y0) * len;
  if (u > 0) { g.strokeStyle = '#ff8a4a'; g.lineWidth = 20; g.beginPath(); g.moveTo(Math.max(-9e3, hx - (x1 - x0) * len), hy - (y1 - y0) * len); g.lineTo(hx, hy); g.stroke(); }
  g.font = '900 52px "Inter Display"'; g.textAlign = 'left'; g.lineWidth = 8; g.strokeStyle = '#1b1714'; g.fillStyle = '#ffd36a';
  if (t > CHEEK) { g.strokeText('IN', 225, 165); g.fillText('IN', 225, 165); }
  if (t > SKULL) { g.strokeText('OUT', 95, -300); g.fillText('OUT', 95, -300); }
  g.fillStyle = '#9fd4ff'; g.font = '900 40px "Inter Display"'; g.textAlign = 'center'; g.strokeText('X-RAY VIEW', 0, 320); g.fillText('X-RAY VIEW', 0, 320);
  g.restore();
}

function overlay(t, k) {
  O.hook('THROUGH HIS HEAD', 'VERMONT · 1848', t, L(2) - .1);
  if (t > SHOT && t < SHOT + .5) O.flash(t, SHOT, .5);
  O.big('BOOM!', 560, SHOT, t, { size: 170, col: '#ffb040', dur: 1 }); O.tag('…AND HE TALKED', 560, t, TALK - .2, L(2), 84, '#7ad0ff');
  O.label('PHINEAS GAGE · FOREMAN', 330, t, W(2, 0), L(3), 60); O.tag('RAILROAD · VERMONT', 440, t, W(2, 4), L(3), 76, '#ffd36a');
  O.tag('GUNPOWDER', 330, t, POWDER, IRON, 90, '#ff8a4a'); O.tag('IRON ROD', 330, t, IRON, SPARK, 90, '#d8dde4'); O.big('SPARK!', 430, SPARK, t, { size: 150, col: '#ffd36a', dur: .6 });
  if (t > LIT && t < L(4)) O.flash(t, LIT, .6, '255,220,160');
  O.label('OVER 1 METRE · 6 KG', 330, t, LONG, L(5), 60); xray(ov, t);
  O.tag('~25 METRES AWAY', 330, t, FAR - .2, L(6), 90, '#ffd36a');
  O.label('STAYED AWAKE', 330, t, AWAKE, CART, 66); O.tag('RODE TO TOWN', 330, t, CART, PORCH, 84, '#ffd36a');
  O.tag('“HERE IS BUSINESS', 330, t, QUOTE, L(7), 70, '#ffffff'); O.tag('ENOUGH FOR YOU”', 420, t, QUOTE + .3, L(7), 70, '#ffffff');
  O.stamp('SURVIVED', 480, SURV, t, { size: 150, col: '#3aa860', dur: BUT - SURV });
  O.label('HIS FRIENDS:', 330, t, W(7, 3), L(8), 60); O.tag('“NO LONGER GAGE”', 440, t, NOLONGER, L(8), 90, '#ff8a4a');
  O.tag('12 MORE YEARS', 330, t, YEARS, SAME - .1, 90, '#ffd36a');
  O.tag('SAME MAN?', 300, t, SAME, DUR, 100, '#7ad0ff'); O.tag('OR A DIFFERENT PERSON?', 420, t, DIFF, DUR, 66, '#ff8a4a'); O.tag('COMMENT ↓', 540, t, W(8, 11), DUR, 66, '#ffffff');
}

film({ S, F, ov, SHOTS, TRANS, MOOD, stage, overlay, actors: ALL,
  shake: (t, k) => (t > SHOT && t < SHOT + .6) || (t > LIT && t < LIT + .5) ? .05 : 0,
  events: ev => {
    ev(0, 'wind', { d: DUR }); for (let x = .3; x < SHOT - .2; x += .8) ev(x, 'tick', { d: .3 });
    ev(SHOT, 'boom'); ev(SHOT + .05, 'whoosh'); ev(AND, 'boing'); ev(TALK, 'pop');
    ev(L(2), 'steps', { d: 2 }); ev(BLAST, 'rumble', { d: 1.5 }); ev(POWDER, 'rustle'); ev(SPARK, 'fire', { d: .6 }); ev(LIT, 'boom');
    ev(WENT, 'whoosh'); ev(CHEEK, 'ding'); ev(SKULL, 'ding'); ev(L(5), 'whoosh'); ev(LAND, 'bang'); ev(FAR, 'pop');
    ev(L(6), 'creak', { d: PORCH - L(6) }); ev(QUOTE, 'sting'); ev(SURV, 'stamp'); ev(NOLONGER, 'sting'); ev(SAME, 'pop'); ev(DIFF, 'pop');
  } });
