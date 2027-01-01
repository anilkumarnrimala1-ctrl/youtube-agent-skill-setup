// timeline.js — voice, shots, captions, key moments and foley for "Napoleon Was Not Short"
import DURS from './voice/dur.json' with { type: 'json' };

// narration: [id, start s]; each line's length comes from voice/dur.json (Kokoro, bm_george)
export const VO = [['l1', 0.3], ['l2', 6.25], ['l3', 13.35], ['l4', 19.25], ['l5', 23.95], ['l6', 28.35]].map(([id, t]) => ({ id, t, d: DURS[id] }));
export const DUR = 30.5;
export const SHOTS = [[0, 'chart'], [6.1, 'inch'], [13.2, 'cartoon'], [19.1, 'guards'], [23.8, 'busted']];
export const shotAt = t => { let s = SHOTS[0]; for (const x of SHOTS) if (t >= x[0]) s = x; return s; };

// captions follow the voice: each chunk = [the words it covers (for timing), lines on screen]
const CHUNKS = {
  l1: [['You think Napoleon was short?', ['YOU THINK NAPOLEON', 'WAS SHORT?']], ['He was about five foot six.', ['HE WAS ABOUT', '5 FOOT 6']], ['So why did you believe it?', ['SO WHY DID YOU', 'BELIEVE IT?']]],
  l2: [['His records said five foot two.', ['HIS RECORDS SAID', '5 FOOT 2']], ['But those were French inches,', ['BUT THOSE WERE', 'FRENCH INCHES']], ['and a French inch was longer than an English one.', ['A FRENCH INCH', 'WAS LONGER!']]],
  l3: [['Then British cartoonists drew him as tiny,', ['BRITISH CARTOONISTS', 'DREW HIM TINY']], ['angry Little Boney.', ['"LITTLE BONEY"']], ['And the joke stuck.', ['AND THE JOKE', 'STUCK']]],
  l4: [['His guards were picked for being tall.', ['HIS GUARDS WERE', 'PICKED FOR BEING TALL']], ['So next to them, he looked small.', ['NEXT TO THEM', 'HE LOOKED SMALL']]],
  l5: [['The truth? He was average height for his time.', ['THE TRUTH? HE WAS', 'AVERAGE HEIGHT']], ['Myth busted!', ['MYTH BUSTED!']]],
};
// shortcut: chunk times are spread by character count (no word timings: Whisper's model host is blocked here)
export const CAPS = [];
for (const v of VO) {
  const ch = CHUNKS[v.id]; if (!ch) continue;
  const tot = ch.reduce((a, c) => a + c[0].length, 0); let acc = 0;
  ch.forEach(([words, lines], i) => { const t0 = v.t + v.d * acc / tot; acc += words.length; CAPS.push([+(t0 - .05).toFixed(2), +(i === ch.length - 1 ? v.t + v.d + .35 : v.t + v.d * acc / tot - .05).toFixed(2), lines]); });
}
const capT = s => CAPS.find(c => c[2][0].startsWith(s))[0];
export const END = [27.7, DUR];   // "FOLLOW FOR MORE FACTS"

export const K = {
  measure: [2.2, 3.1], tag1: 3.15, shrug: capT('SO WHY') + .1,
  sign: capT('HIS RECORDS') + .15, bars: capT('BUT THOSE') + .2, longer: capT('A FRENCH') + .3, convert: 12.25,
  draw: [13.45, 15.4], boney: capT('"LITTLE') + .05, laugh: [capT('"LITTLE') + .6, 17.6], storm: capT('AND THE JOKE') + .15,
  pull: [20.0, 21.3], lookL: 21.6, lookR: 22.3,
  avg: 24.4, stamp: capT('MYTH BUSTED'), wink: 27.55,
};

export function buildEvents() {
  const E = [], ev = (t, type, o = {}) => E.push({ t: +t.toFixed(4), type, ...o });
  for (const v of VO) ev(v.t, 'vo', { id: v.id, d: v.d });
  ev(0, 'room', { d: 6.1 }); ev(23.8, 'room', { d: 6.7 });
  ev(.7, 'whoosh'); ev(K.measure[0], 'slide', { d: K.measure[1] - K.measure[0] }); ev(K.tag1, 'pop'); ev(K.shrug, 'boing');
  ev(K.sign, 'stamp'); ev(K.bars, 'whoosh'); ev(K.bars + .35, 'pop'); ev(K.longer, 'sparkle'); ev(K.convert, 'ding');
  ev(13.2, 'room', { d: 5.9 }); for (let t = K.draw[0]; t < K.draw[1]; t += .32) ev(t, 'scratch');
  ev(K.boney, 'boing'); for (let t = K.boney + .1; t < K.boney + 1.2; t += .3) ev(t, 'tap');
  for (let t = K.laugh[0]; t < K.laugh[0] + 1.2; t += .22) ev(t, 'chuckle');
  ev(K.storm - .2, 'whoosh'); ev(K.storm + .2, 'thunk'); ev(K.storm + .6, 'steam');
  ev(19.1, 'crowd', { d: 4.7 }); ev(K.pull[0], 'whoosh'); ev(K.lookL, 'tick'); ev(K.lookR, 'tick'); ev(K.lookR + .6, 'gulp');
  ev(K.avg, 'slide', { d: .6 }); ev(K.stamp, 'thunk'); ev(K.stamp + .05, 'sparkle'); ev(K.wink, 'ding');
  return E.sort((a, b) => a.t - b.t);
}
