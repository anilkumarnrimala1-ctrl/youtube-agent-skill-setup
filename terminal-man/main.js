// main.js — "A man lived in a Paris airport for 18 years": Mehran Karimi Nasseri, Charles de Gaulle Terminal 1, 1988–2006.
import { makeStage } from './engine/world.js';
import { person, drawPerson, Actor, DRESS, EXPR, walk } from './engine/stick.js';
import { timing, overlays, film, clamp } from './engine/story.js';
import { buildSet, BENCH, DESK, DEP, WC, CAL } from './set.js';

const F = await timing(), { L, W, DUR } = F;
const S = makeStage(1080, 1920, {}); S.ticks = [];
S.dof.uniforms.aperture.value = .005; S.dof.uniforms.maxblur.value = .01;
const SET = buildSet(S); const ov = document.getElementById('ov').getContext('2d'), O = overlays(ov);
const P = c => new Actor(person(S), drawPerson, c);
const [bx, , bz] = BENCH, [dx, , dz] = DESK, [px, py, pz] = DEP, [wx, , wz] = WC, [cx, cy, cz] = CAL;

// ——— cast ———
const man = P({ tunic: '#6a7a8a', jacket: '#3a4a5a', hair: 'side', hairCol: '#3a2a20', moustache: '#3a2a20', persona: 'grumpy', shape: 'egg' });
const officer = P({ ...DRESS.police, persona: 'grumpy' }), staff = P({ tunic: '#2a4a8a', scarf: '#c8302a', hair: 'bob', hairCol: '#c89040', skirt: '#2a4a8a', persona: 'cheery' });
const rep = P({ tunic: '#8a6a4a', pattern: 'check', p1: 'rgba(0,0,0,.18)', glasses: 1, hair: 'short', hairCol: '#1b1714', persona: 'smug' });
const tr = [P({ tunic: '#c8302a', hair: 'long', hairCol: '#2a1a10', skirt: '#1b1714', persona: 'cheery' }), P({ tunic: '#3b8a6a', hat: 'cap', hatCol: '#1b1714', persona: 'dopey' }), P({ ...DRESS.banker, persona: 'smug' })];
const ALL = [man, officer, staff, rep, ...tr];

const STAYED = W(1, 9), EIGHTEEN = W(1, 11), IRAN = W(2, 7), PAPERS = W(2, 11), STOLEN = W(2, 13), BRITAIN = W(3, 0), BACK = W(3, 3), FRANCE = W(3, 4), T1 = W(3, 12),
  SLEPT = W(4, 1), WASHED = W(4, 6), STAFF = W(4, 10), SIR = W(4, 13), READ = W(5, 1), DIARY = W(5, 4), INTERV = W(5, 7), FILM = W(6, 1), TERMINAL = W(6, 9),
  PAPERS7 = W(7, 1), REFUSED = W(7, 6), LEFT = W(8, 1), Y2006 = W(8, 3), SICK = W(8, 8), PRISON = W(9, 4), HOME = W(9, 7);

const SHOTS = [
  [0, [0, 1.6, 7.4], [0, 1.5, 6.2], [-.5, 1.2, 1], [0, 1.2, 1], 48],                                              // 0 a man walks into the airport
  [STAYED - .2, [cx, cy + .05, cz + 1.6], [cx, cy + .05, cz + 1.2], [cx, cy, cz], [cx, cy, cz], 42],            // 1 eighteen years
  [L(2), [bx + .8, 1.55, bz + 4.4], [bx + .6, 1.5, bz + 3.8], [bx + .3, 1.25, bz], [bx + .3, 1.25, bz], 44],    // 2 a refugee; papers stolen
  [BRITAIN - .2, [dx, 1.6, dz + 4.2], [dx, 1.55, dz + 3.4], [dx, 1.3, dz], [dx, 1.3, dz], 46],                 // 3 sent back; nowhere to go
  [T1 - .4, [-1, 2.2, 7], [-1, 3.2, 5.6], [-1, 3.2, -7.8], [-1, 5, -7.8], 50],                                 // 4 Terminal One
  [L(4), [bx + .6, 1.2, bz + 3.6], [bx + .4, 1.15, bz + 3.0], [bx, .95, bz], [bx, .95, bz], 44],                    // 5 slept on a red bench
  [WASHED - .2, [wx, 2.0, wz + 6], [wx, 2.1, wz + 5], [wx, 1.6, wz], [wx, 2.0, wz], 46],                       // 6 washed in the bathrooms
  [STAFF - .2, [bx - .4, 1.6, bz + 4], [bx - .4, 1.55, bz + 3.3], [bx - .4, 1.25, bz], [bx - .4, 1.25, bz], 46], // 7 "Sir Alfred"
  [L(5), [bx + .3, 1.3, bz + 3], [bx + .3, 1.25, bz + 2.4], [bx, 1.0, bz], [bx, 1.0, bz], 44],                  // 8 read, diary, interviews
  [L(6), [px, py, pz + 6.4], [px, py, pz + 5.6], [px, py, pz], [px, py, pz], 46],                                // 9 the departure board: THE TERMINAL
  [L(7), [bx, 1.6, bz + 4.2], [bx, 1.55, bz + 3.4], [bx, 1.25, bz], [bx, 1.25, bz], 46],                         // 10 papers came; he would not sign
  [L(8), [bx + 3, 1.6, 6], [bx + 2.5, 1.55, 5], [bx + 1, 1.2, 0], [bx + 2.5, 1.2, 0], 48],                      // 11 he left, sick, 2006
  [L(9), [bx + .2, 1.3, bz + 5.2], [bx + .1, 1.2, bz + 4.2], [bx, .8, bz], [bx, .8, bz], 46],                    // 12 the empty bench
];
const TRANS = [null, 'whip', 'dark', 'whip', 'dark', 'dark', 'whip', 'whip', 'dark', 'whip', 'dark', 'dark', 'dark'];
const MOOD = ['interior', 'interior', 'interior', 'interior', 'interior', 'night', 'interior', 'interior', 'interior', 'interior', 'interior', 'dusk', 'memory'];

const talk = t => ({ mouth: Math.sin(t * 13) > 0 ? 'o' : 'smile' });
const cross = { arms: [{ x: 60, y: -40, bend: 60 }, { x: -60, y: -40, bend: -60 }] };
function stage(t, k) {
  ALL.forEach(a => a.hide()); man.f.roll = 0;
  SET.dep(k === 9 && t > TERMINAL - .4 ? 1 : 0);
  if (k === 1) { const y = 1988 + Math.min(18, Math.floor(clamp((t - STAYED) / 1.8) * 18)), u = ((t - STAYED) / 1.8 * 18) % 1; SET.year(y, y - 1, y < 2006 ? u : 1); } else SET.year(k >= 11 ? 2006 : 1988);
  const walkers = (sp, z0) => tr.forEach((a, i) => { const x = -7 + ((t * sp + i * 4.3) % 14); a.at(x, 0, z0 + i * .7).set(walk(t * 9 + i, 1, { props: [null, 'case'], face: EXPR.neutral, look: .7 })); });
  if (k === 0) { const u = clamp(t / 4); man.at(-1.4 + u * 1.4, 0, 1.6).set(u < 1 ? walk(t * 8, 1, { props: [null, 'case'], face: EXPR.neutral, look: .7 }) : { arms: [{ x: -40, y: 150 }, { x: 40, y: 140 }], props: [null, 'case'], face: EXPR.suspicious, look: .2 }); walkers(1.6, -1.6); }
  if (k === 2) man.at(bx + .3, 0, bz + .6).set(t > PAPERS - .2 ? { arms: [{ x: -110, y: 20, bend: -20 }, { x: 110, y: 20, bend: 20 }], props: [null, 'case'], face: EXPR.horrified, look: .1 } : { arms: [{ x: -40, y: 150 }, { x: 40, y: 140 }], props: [null, 'case'], face: { ...EXPR.sad, ...talk(t * .3) }, look: .3 });
  if (k === 3) { officer.at(dx, 0, dz - .7).set({ arms: [{ x: -40, y: 150 }, { x: t < FRANCE ? 160 : 60, y: t < FRANCE ? -120 : -40, bend: 30 }], face: t < FRANCE ? { ...EXPR.furious, ...talk(t) } : { ...EXPR.nervous }, look: .3 });
    man.at(dx + .1, 0, dz + .9).set({ arms: [{ x: -40, y: 150 }, t < FRANCE ? { x: 80, y: 40, bend: 20 } : { x: 140, y: -150 }], props: [null, 'case'], face: t < FRANCE ? EXPR.shocked : EXPR.sad, look: -.2, flip: true }); }
  if (k === 4) walkers(1.4, 1);
  if (k === 5) { man.at(bx, .02, bz + .32).set({ sit: true, lean: .18, face: { ...EXPR.sleepy }, arms: [{ x: -40, y: 60 }, { x: 40, y: 60 }], zzz: [[60, -40, .8, .9], [100, -110, 1, .7], [150, -190, 1.2, .5]], still: true }); }
  if (k === 6) { const u = clamp((t - WASHED + .2) / 1.4); man.at(wx + 1.8 - u * 1.6, 0, wz + 1.8).set(walk(t * 8, 1, { props: [null, 'bucket'], face: EXPR.neutral, look: -.7, flip: true })); }
  if (k === 7) { man.at(bx - .3, .02, bz + .05).set({ sit: true, arms: [{ x: -40, y: 60 }, { x: 140, y: -150 + Math.sin(t * 8) * 20 }], face: t > SIR ? EXPR.proud : EXPR.neutral, look: .7 });
    staff.at(bx + 1.0, 0, bz + 1.4).set({ arms: [{ x: -40, y: 150 }, { x: -70 + Math.sin(t * 9) * 25, y: -180 }], face: { ...EXPR.happy, ...talk(t) }, look: -.7, flip: true }); }
  if (k === 8) { man.at(bx, .02, bz + .05).set({ sit: true, arms: [{ x: 70, y: -10, bend: 40 }, { x: -70, y: -10, bend: -40 }], props: [t > DIARY ? 'scroll' : 'book', null], face: t > INTERV ? { ...EXPR.proud, ...talk(t) } : { ...EXPR.deadpan }, look: t > INTERV ? .5 : 0 });
    if (t > INTERV - .3) rep.at(bx + 1.1, 0, bz + 1.0).set({ arms: [{ x: -40, y: 150 }, { x: -150, y: -60 }], props: [null, 'book'], face: { ...EXPR.surprised, ...talk(t) }, look: -.7, flip: true }); }
  if (k === 10) { officer.at(bx + 1.1, 0, bz + 1.0).set({ arms: [{ x: -40, y: 150 }, { x: -150, y: -50 }], props: [null, 'scroll'], face: { ...EXPR.happy, ...talk(t) }, look: -.7, flip: true });
    man.at(bx - .2, .02, bz + .05).set({ sit: true, ...(t > REFUSED - .2 ? cross : { arms: [{ x: -40, y: 60 }, { x: 40, y: 60 }] }), face: t > REFUSED - .2 ? EXPR.determined : EXPR.suspicious, look: .6 }); }
  if (k === 11) { const u = clamp((t - L(8)) / 3.2); man.at(bx + 1 + u * 3, 0, 1).set(walk(t * 6, .6, { props: [null, 'case'], face: { ...EXPR.sad, sweat: t > SICK - .3 ? 1 : 0 }, look: .8, lean: .08 })); }
}

function overlay(t, k) {
  O.hook('HE LIVED IN', 'AN AIRPORT', t, STAYED - .2);
  O.tag('PARIS · 1988', 480, t, W(1, 1), STAYED - .2, 90, '#ffd36a');
  O.big('18 YEARS', 470, EIGHTEEN - .1, t, { size: 200, col: '#ffe14a', dur: L(2) - EIGHTEEN + .1 });
  O.label('MEHRAN KARIMI NASSERI', 330, t, L(2) + .1, PAPERS - .3, 56); O.tag('REFUGEE FROM IRAN', 440, t, IRAN - .3, PAPERS - .3, 70, '#ffd36a');
  O.bubble(t, PAPERS - .2, L(3) - .2, 720, 520, 150, g => { g.fillStyle = '#7a1f2a'; g.strokeStyle = '#1b1714'; g.lineWidth = 6; g.fillRect(-60, -80, 120, 160); g.strokeRect(-60, -80, 120, 160);
    g.fillStyle = '#e8c050'; g.font = '900 28px "Inter Display"'; g.textAlign = 'center'; g.fillText('PASSPORT', 0, -30); g.strokeStyle = '#e8322a'; g.lineWidth = 16; g.beginPath(); g.moveTo(-90, -90); g.lineTo(90, 90); g.stroke(); });
  O.stamp('SENT BACK', 560, BACK - .3, t, { size: 140, dur: FRANCE - BACK + .3 });
  O.tag('NOWHERE TO GO', 560, t, FRANCE + .2, T1 - .4, 96, '#ffffff');
  O.label('RED BENCH', 330, t, W(4, 4) - .1, WASHED - .3, 76);
  O.label('“SIR ALFRED”', 330, t, SIR - .2, L(5) - .2, 80);
  O.tag('DIARY', 330, t, DIARY - .1, INTERV - .1, 90, '#ffd36a'); O.tag('INTERVIEWS', 330, t, INTERV - .1, L(6) - .2, 90, '#7ad0ff');
  O.flash(t, INTERV + .3, .4); O.flash(t, INTERV + 1.0, .4);
  O.label('THE TERMINAL (2004)', 330, t, TERMINAL - .2, L(7) - .2, 70);
  O.stamp('NOT SIGNED', 620, REFUSED, t, { size: 140, dur: L(8) - REFUSED });
  O.tag('2006', 330, t, Y2006 - .2, L(9) - .2, 120, '#ffffff');
  O.tag('PRISON…', 300, t, PRISON - .1, DUR, 110, '#ff8a4a'); O.tag('OR HOME?', 420, t, HOME - .1, DUR, 110, '#7ad0ff'); O.tag('COMMENT ↓', 540, t, HOME + .5, DUR, 66, '#ffffff');
}

film({ S, F, ov, SHOTS, TRANS, MOOD, stage, overlay, actors: ALL,
  events: ev => {
    ev(0, 'plane', { d: 4 }); ev(0, 'steps', { d: 4 }); ev(STAYED, 'tick', { d: 2 }); ev(EIGHTEEN, 'sting'); ev(PAPERS, 'paper'); ev(STOLEN, 'boing'); ev(BACK - .3, 'stamp'); ev(T1, 'ding');
    ev(SLEPT, 'woozy', { d: 1.6 }); ev(WASHED, 'drip', { d: 1 }); ev(SIR, 'ding'); ev(READ, 'paper'); ev(INTERV, 'crowd', { d: 2 }); ev(TERMINAL - .4, 'tick', { d: .6 }); ev(TERMINAL, 'sting');
    ev(PAPERS7, 'paper'); ev(REFUSED, 'stamp'); ev(LEFT, 'steps', { d: 3 }); ev(PRISON, 'pop'); ev(HOME, 'pop');
  } });
