// timeline.js — tempo, shots, captions, key moments and foley events for "The Horned Helmet Myth"
export const BPM = 120, BEAT = 60 / BPM, DUR = 30.2;

// [start, name]
export const SHOTS = [[0, 'prow'], [6, 'opera'], [12, 'door'], [24, 'prow2']];
export const shotAt = t => { let s = SHOTS[0]; for (const x of SHOTS) if (t >= x[0]) s = x; return s; };

// captions: [t0, t1, lines]
export const CAPS = [
  [0.8, 5.8, ['VIKINGS WORE HORNED', 'HELMETS... RIGHT?']],
  [6.2, 11.8, ['NOPE! THE HORNS CAME', 'FROM AN 1876 OPERA']],
  [12.3, 17.8, ['HORNS WOULD JUST', 'GET IN THE WAY']],
  [18.2, 23.8, ['REAL VIKING HELMETS', 'WERE PLAIN IRON']],
  [24.3, 26.9, ['MYTH BUSTED!']],
];
export const END = [27.0, 30.2];   // "FOLLOW FOR MORE FACTS"

export const K = {
  pose: 1.0, horn1: 7.5, horn2: 8.5, tada: 9.5,
  walk: [12.0, 13.6], turn: [13.6, 13.9], stepIn: [13.9, 14.7], bonk: 14.7, back: [14.7, 15.3], dizzy: [15.3, 17.9],
  liftOff: [18.3, 18.7], toss: [18.9, 19.6], clatter: 19.8, reach: [19.9, 20.4], putOn: [20.4, 20.9], nod: 21.2,
  turn2: [21.7, 22.0], walkIn: [22.0, 23.7], pose2: 24.6, wink: 26.4,
};

export function buildEvents() {
  const E = [], ev = (t, type, o = {}) => E.push({ t: +t.toFixed(4), type, ...o });
  ev(0, 'waves', { d: 6.0 }); ev(24, 'waves', { d: 6.2 });
  ev(K.pose - .15, 'whoosh'); ev(K.horn1, 'pop'); ev(K.horn2, 'pop'); ev(K.tada, 'sparkle');
  ev(6, 'room', { d: 6.0 });
  for (let t = K.walk[0] + .12; t < K.walk[1]; t += .4) ev(t, 'step');
  for (let t = K.stepIn[0] + .1; t < K.stepIn[1] - .1; t += .3) ev(t, 'step');
  ev(K.bonk, 'thunk');
  for (let t = K.dizzy[0] + .1; t < K.dizzy[1]; t += .55) ev(t, 'twinkle');
  ev(K.liftOff[1], 'pop'); ev(K.toss[0], 'whoosh'); ev(K.clatter, 'clatter');
  ev(K.reach[1], 'pick'); ev(K.putOn[1], 'clank');
  for (let t = K.walkIn[0] + .15; t < K.walkIn[1] - .3; t += .4) ev(t, 'step');
  ev(K.pose2 - .15, 'whoosh'); ev(K.wink, 'ding');
  return E.sort((a, b) => a.t - b.t);
}
