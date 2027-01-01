// timeline.js — single source of truth: tempo, shots, title cards, foley events (exported to events.json for the mix)
export const BPM = 120, BEAT = 60 / BPM, DUR = 36.2;
export const bar = (b, beat = 1) => (b - 1) * 4 * BEAT + (beat - 1) * BEAT;

// [start, name]
export const SHOTS = [[0, 'eye'], [4.5, 'stage'], [9.0, 'face'], [11.0, 'hearts'], [20.0, 'blue'], [27.6, 'why'], [31.6, 'end'], [33.0, 'card']];
export const shotAt = t => { let s = SHOTS[0]; for (const x of SHOTS) if (t >= x[0]) s = x; return s; };
export const CUTS = [9.0, 11.0, 20.0, 27.6, 31.6, 33.0];

// Title cards (fact lines): [t0, t1, lines, place]
export const CARDS = [
  [5.0, 9.0, ['AN OCTOPUS HAS', 'THREE HEARTS'], 'bottom'],
  [11.8, 15.4, ['TWO PUMP BLOOD', 'THROUGH THE GILLS'], 'top'],
  [15.4, 19.0, ['ONE PUMPS IT', 'AROUND THE BODY'], 'top'],
  [20.2, 23.5, ['AND ITS BLOOD', 'IS BLUE!'], 'bottom'],
  [23.5, 27.6, ['THIS FILM IS BLACK & WHITE.', 'TAKE OUR WORD FOR IT.'], 'bottom'],
  [27.6, 31.6, ['COPPER, NOT IRON,', 'CARRIES ITS OXYGEN'], 'top'],
];

// Key moments (seconds)
export const K = {
  irisOpen: [0.3, 1.3], blink: 1.0, pullBack: [1.4, 4.0], title: [1.5, 4.5],
  count: [6.0, 6.5, 7.0], facePop: 9.0, crouch: 11.0, doorOpen: 11.45, heartsOn: 11.5,
  point: 15.6, stop: [19.0, 20.0], slam: 20.0, bottle: 21.0, shrug: 23.8, tag: 27.9,
  wink: 31.8, grab: 32.05, irisShut: [32.15, 33.0], endCard: [33.0, 36.2],
};

// Foley events → events.json (mix.py)
export function buildEvents() {
  const E = [];
  const ev = (t, type, o = {}) => E.push({ t: +t.toFixed(4), type, ...o });
  ev(K.irisOpen[0], 'irisOpen', { d: 1.0 });
  ev(K.blink, 'blink');
  ev(K.pullBack[0], 'fwoosh');
  K.count.forEach((t, i) => ev(t - 0.04, 'pop', { i }));
  ev(K.facePop, 'eyePop');
  ev(K.crouch, 'creak');
  ev(K.doorOpen, 'doorOpen', { d: 0.3 });
  for (let t = K.heartsOn; t < K.stop[0] - 1e-6; t += BEAT) { ev(t, 'thump'); ev(t + BEAT / 2, 'thumpSmall'); }
  ev(K.point, 'tap');
  ev(K.slam, 'slam');
  ev(20.35, 'reach', { d: 0.5 });
  ev(K.bottle, 'clink');
  ev(K.shrug, 'shrug', { d: 0.45 });
  ev(K.tag - 0.05, 'tagBoing');
  ev(K.wink, 'blink');
  ev(K.grab, 'grab');
  ev(K.irisShut[0], 'irisDrag', { d: K.irisShut[1] - K.irisShut[0] });
  ev(K.irisShut[1], 'irisThunk');
  // bubble bed sections (no bubbles in the stop or on the end card)
  ev(0, 'bubbles', { d: 19.0 }); ev(20.0, 'bubbles', { d: 13.0 });
  return E.sort((a, b) => a.t - b.t);
}
