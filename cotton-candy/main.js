// main.js — "A dentist invented cotton candy": William Morrison & John Wharton, Nashville 1897; the 1904 St. Louis World's Fair; Josef Lascaux, 1921.
import * as THREE from 'three';
import { makeStage } from './engine/world.js';
import { person, drawPerson, Actor, DRESS, EXPR, walk } from './engine/stick.js';
import { crowd } from './engine/extras.js';
import { timing, overlays, film, clamp } from './engine/story.js';
import { buildSet, OFFICE, SHOP, MACH, COUNT, PRICE, CAL } from './set.js';

const F = await timing(), { L, W, DUR } = F;
const S = makeStage(1080, 1920, {}); S.ticks = [];
S.dof.uniforms.aperture.value = .005; S.dof.uniforms.maxblur.value = .01;
const SET = buildSet(S); const ov = document.getElementById('ov').getContext('2d'), O = overlays(ov);
const Pp = c => new Actor(person(S), drawPerson, c);
const morr = Pp({ ...DRESS.doctor, moustache: '#3a2a1a', hair: 'short', hairCol: '#3a2a1a', persona: 'cheery' });
const whar = Pp({ tunic: '#f4efe2', apron: '#e86a9a', hat: 'bowler', hatCol: '#2a2420', moustache: '#6a4a2a', persona: 'smug' });
const lasc = Pp({ ...DRESS.doctor, tunic: '#c8a86a', glasses: 0, monocle: 1, hair: 'short', hairCol: '#8a5a2a', persona: 'dopey' });
const kids = [Pp({ tunic: '#2a6ac8', hat: 'boater', hatCol: '#e8d090', persona: 'cheery' }), Pp({ tunic: '#e8c040', hair: 'long', hairCol: '#6a3a1a', skirt: '#c8302a', persona: 'cheery' }),
  Pp({ tunic: '#3a8a5a', hat: 'flatcap', hatCol: '#3a3a3a', persona: 'dopey' })];
const ALL = [morr, whar, lasc, ...kids];
const [ox, , oz] = OFFICE, [hx, , hz] = SHOP, [mx, , mz] = MACH, [cx, cy, cz] = COUNT, [px, py, pz] = PRICE, [kx, ky, kz] = CAL;
const fair = crowd(S, [...Array(16)].map((_, i) => [-7 + (i % 8) * 2 + (i > 7 ? 1 : 0), 0, -3 - (i > 7 ? 2.2 : 0), i % 3 ? undefined : 'wave']), { seed: 11 });
let fairOn = false; const crowds = [{ update: (t, cam) => fairOn ? fair.update(t, cam) : fair.people.forEach(p => p.a.hide()) }];

const Y1897 = W(1, 1), DENT = W(1, 3), COTTON = W(1, 5), YES = W(1, 7), MORR = W(2, 1), TEETH = W(2, 3), NASH = W(2, 5), TEAMED = W(3, 1), MAKER = W(3, 6), WHAR = W(3, 8),
  MACHINE = W(4, 1), SPUN = W(4, 2), HOLES = W(4, 7), THREADS = W(4, 9), HAIR = W(4, 13), FAIRY = W(5, 3), Y1904 = W(6, 2), FAIR = W(6, 4), SOLD = W(6, 6), BOXES = W(6, 10), TWENTY = W(6, 11), CENTS = W(6, 13),
  HALF = W(7, 2), TICKET = W(7, 7), Y1921 = W(8, 1), ANOTHER = W(8, 3), MACH8 = W(8, 7), NAME = W(8, 10), STUCK = W(8, 13), SMART = W(9, 0), PATIENTS = W(9, 9);

const SHOTS = [
  [0, [mx + .3, 1.6, mz + 3.0], [mx + .2, 1.55, mz + 2.5], [mx, 1.35, mz], [mx, 1.35, mz], 46],                  // 0 the dentist with his candy
  [L(2), [ox + 1.2, 1.7, oz + 9], [ox + 1.0, 1.65, oz + 8.2], [ox + .6, 1.7, oz + 3.2], [ox + .6, 1.7, oz + 3.2], 50],   // 1 his office in Nashville
  [L(3), [hx - 3.6, 1.6, hz + 8.6], [hx - 3.2, 1.6, hz + 8.0], [hx - 1.8, 1.5, hz + 3.4], [hx - 1.6, 1.5, hz + 3.4], 50], // 2 meets the candy maker
  [L(4), [mx + .1, 1.55, mz + 1.3], [mx + .05, 1.4, mz + 1.0], [mx, 1.05, mz + .05], [mx, 1.05, mz + .05], 40],      // 3 the machine: threads like hair
  [L(5), [mx - .2, 1.7, mz + 3.4], [mx - .2, 1.65, mz + 2.9], [mx, 1.6, mz], [mx, 1.65, mz], 46],                   // 4 fairy floss
  [L(6), [mx + 3, 2.6, mz + 9], [mx + 2.4, 2.3, mz + 8], [mx, 2.6, mz - 10], [mx, 2.4, mz - 10], 52],                 // 5 the 1904 World's Fair
  [SOLD - .2, [cx - .9, cy, cz + 2.6], [cx - .8, cy, cz + 2.3], [cx, cy, cz], [cx, cy, cz], 50],                      // 6 the box counter
  [L(7), [px + .9, py, pz + 2.6], [px + .8, py, pz + 2.3], [px, py, pz], [px, py, pz], 50],                           // 7 half a ticket
  [L(8), [mx + 1.4, 1.6, mz + 3.4], [mx + 1.2, 1.55, mz + 3.0], [mx + .9, 1.35, mz], [mx + .8, 1.35, mz], 48],          // 8 1921: another dentist
  [L(9), [mx, 1.6, mz + 3.2], [mx, 1.55, mz + 2.6], [mx, 1.45, mz], [mx, 1.45, mz], 46],                            // 9 smart business?
];
const TRANS = [null, 'dark', 'whip', 'whip', 'whip', 'dark', 'whip', 'whip', 'dark', 'whip'];
const MOOD = ['sunny', 'golden', 'golden', 'day', 'sunny', 'sunny', 'day', 'day', 'golden', 'sunny'];

const talk = t => ({ mouth: Math.sin(t * 13) > 0 ? 'o' : 'smile' });
const behind = (a, dx, o = {}) => a.at(mx + dx, 0, mz - .75).set({ arms: [{ x: -60, y: -60, bend: 20 }, { x: 70, y: -100 }], props: [null, 'floss'], face: EXPR.happy, ...o });
function stage(t, k) {
  ALL.forEach(a => a.hide()); fairOn = k === 5;
  SET.show('count', k === 6); SET.show('price', k === 7); SET.show('cal', k === 8);
  SET.spin(t, k === 0 || k === 3 || k === 4 || k === 8 || k === 9, k === 3 ? clamp((t - SPUN) / (HAIR - SPUN)) : 1);
  SET.boxes(k >= 5 ? 12 : k === 4 ? 4 : 0);
  if (k === 6) SET.count(clamp((t - SOLD) / (BOXES - SOLD + .4)));
  if (k === 7) SET.price(t > HALF - .1 ? 1 : 0);
  if (k === 8) { const u = clamp((t - Y1921 + .3) / .5); SET.year(u < 1 ? 1904 : 1921, 1904, u); }
  if (k === 0) behind(morr, 0, { face: t > YES ? { ...EXPR.laugh } : { ...EXPR.happy, ...talk(t) } });
  if (k === 1) morr.at(ox + .6, 0, oz + 3.3).set({ arms: [{ x: -40, y: 150 }, { x: 120, y: -120 }], face: t > TEETH ? { ...EXPR.happy, mouth: 'grin' } : EXPR.happy, look: .3 });
  if (k === 2) { const u = clamp((t - L(3)) / 1.4); morr.at(hx - 3.0, 0, hz + 3.4).set({ arms: [{ x: -40, y: 150 }, { x: 110, y: -10 }], face: EXPR.happy, look: .7 });
    whar.at(hx - .6 - (1 - u) * 1.6, 0, hz + 3.4).set(u < 1 ? walk(t * 8, 1, { face: EXPR.smug, flip: true }) : { arms: [{ x: -110, y: -10 }, { x: 40, y: 150 }], face: t > WHAR ? EXPR.laugh : EXPR.smug, look: -.7, flip: true }); }
  if (k === 4) { behind(whar, -.4, { arms: [{ x: -60, y: 150 }, { x: 90, y: -170 }], face: { ...EXPR.proud, ...talk(t) } }); behind(morr, .5, { props: [null, null], arms: [{ x: -60, y: 150 }, { x: 60, y: 150 }], look: -.5 }); }
  if (k === 5) { behind(whar, -.4, { face: { ...EXPR.happy, ...talk(t) } }); behind(morr, .5, {});
    kids.forEach((a, i) => a.at(mx - 1.6 + i * 1.6, 0, mz + 1.3 + (i % 2) * .4).set({ arms: [{ x: -40, y: 150 }, { x: 70, y: -100 }], props: [null, t > FAIR + i * .3 ? 'floss' : null], face: EXPR.happy, look: (i - 1) * .4 })); }
  if (k === 7) { kids[0].at(px - 1.0, 0, pz + .7).set({ arms: [{ x: -40, y: 150 }, { x: 70, y: -100 }], props: [null, 'floss'], face: t > HALF ? EXPR.surprised : EXPR.happy, look: .6 }); }
  if (k === 8) behind(lasc, .1, { face: t > NAME ? EXPR.proud : { ...EXPR.happy, ...talk(t) }, look: .2 });
  if (k === 9) { behind(morr, -.45, { face: t > PATIENTS - .3 ? EXPR.smug : EXPR.happy, look: .4 }); behind(whar, .45, { face: EXPR.laugh, look: -.4 }); }
}

function overlay(t, k) {
  O.hook('A DENTIST INVENTED', 'COTTON CANDY', t, L(2) - .2);
  O.label('1897', 520, t, Y1897, YES - .2, 110);
  O.tag('YES… A DENTIST', 520, t, YES - .05, L(2) - .2, 90, '#ff8ac0');
  O.label('WILLIAM MORRISON', 330, t, MORR - .2, L(3) - .2, 70); O.tag('NASHVILLE', 440, t, NASH - .1, L(3) - .2, 70, '#ffd36a');
  O.label('JOHN WHARTON', 330, t, WHAR - .3, L(4) - .2, 80); O.tag('CANDY MAKER', 440, t, MAKER - .1, L(4) - .2, 70, '#ff8ac0');
  O.tag('SPUN SUGAR', 330, t, SPUN, L(5) - .2, 90, '#ffffff'); O.tag('THIN AS HAIR', 440, t, HAIR - .3, L(5) - .2, 80, '#ff8ac0');
  O.big('FAIRY FLOSS', 520, FAIRY - .1, t, { size: 150, col: '#ff8ac0', dur: L(6) - FAIRY });
  O.label("WORLD'S FAIR · 1904", 330, t, Y1904 - .1, SOLD - .3, 76);
  O.tag('25¢ EACH', 330, t, TWENTY - .1, L(7) - .2, 90, '#ffd36a');
  O.stamp('HALF A TICKET', 560, HALF - .05, t, { size: 120, dur: L(8) - HALF });
  O.tag('ANOTHER DENTIST', 330, t, ANOTHER - .1, L(9) - .2, 80, '#ffffff'); O.big('COTTON CANDY', 470, NAME, t, { size: 130, col: '#ff8ac0', dur: L(9) - NAME });
  O.tag('SMART BUSINESS…', 300, t, SMART - .1, DUR, 90, '#ffd36a'); O.tag('OR NEW PATIENTS?', 420, t, PATIENTS - .4, DUR, 86, '#7ad0ff'); O.tag('COMMENT ↓', 540, t, PATIENTS + .4, DUR, 66, '#ffffff');
}

film({ S, F, ov, SHOTS, TRANS, MOOD, stage, overlay, actors: ALL, crowds,
  events: ev => {
    ev(Y1897, 'tick', { d: .6 }); ev(DENT, 'sting'); ev(YES, 'boing'); ev(TEETH, 'ding'); ev(TEAMED, 'whoosh'); ev(WHAR, 'pop'); ev(MACHINE, 'motor', { d: 2.5 }); ev(HAIR, 'ding');
    ev(FAIRY, 'sting'); ev(FAIR, 'crowd', { d: 3 }); ev(SOLD, 'tick', { d: 1.5 }); ev(BOXES, 'ding'); ev(CENTS, 'pop'); ev(HALF, 'stamp'); ev(Y1921, 'tick', { d: .6 }); ev(STUCK, 'sting'); ev(SMART, 'pop'); ev(PATIENTS, 'pop');
  } });
