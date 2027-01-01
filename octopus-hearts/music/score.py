"""Original score for "Three Hearts": 1930s hot dance band, 120 BPM (one beat = 12 frames), 4/4, 18 bars = 36.0 s.
Run from anywhere: $LIB/.venv/bin/python music/score.py   (LIB = the Lemo-Opuscar library)
Instruments: core/audio/sampler.py (VSCO 2 CE / VCSL samples) + core/audio/pluck.py banjo + numpy slide whistle.
Output: music/score.wav (48 kHz stereo), music/score.json (hit points + self-check). Times from timeline.js's grid."""
import os, sys, json
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt

HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB', '/root/lemo-opuscar')
sys.path.insert(0, LIB)
from core.audio import sampler as S      # noqa: E402
from core.audio import pluck as PL       # noqa: E402
from core.audio.sfx import SR, add, limit  # noqa: E402

BPM = 120; BEAT = 60 / BPM; BAR = 4 * BEAT
def bar(b, beat=1.0): return (b - 1) * BAR + (beat - 1) * BEAT
DUR = 36.0
N = int(round(DUR * SR))
STEMS = ['brass', 'reeds', 'piano', 'banjo_tuba', 'drums', 'xylo', 'whistle']
buf = {k: np.zeros((N, 2), np.float32) for k in STEMS}
HITS = {}
LEAD = {'tuba_stac': .022, 'tuba': .025, 'trumpet': .018, 'trumpet_stac': .012, 'trumpet_mute': .02, 'trombone': .02, 'clarinet': .015, 'clarinet_stac': .008}

class Note(np.ndarray): pass
def put(stem, x, t, gain=1.0, pan=0.0):
    t = t - getattr(x, 'lead', 0.0)
    add(buf[stem], np.asarray(x, np.float32), max(0.0, t), gain, pan)
def nt(inst, pitch, dur, vel=.7, **kw):
    x = S.note(inst, pitch, dur, vel, **kw).view(Note); x.lead = LEAD.get(inst, 0.0); return x
def up(p, k=12): return S.name(S.midi(p) + k)

CH = {
    'F': ('F2', 'C2', ['A3', 'C4', 'F4']), 'C7': ('C2', 'G1', ['E3', 'Bb3', 'C4']), 'Dm': ('D2', 'A1', ['F3', 'A3', 'D4']),
    'G7': ('G2', 'D2', ['F3', 'B3', 'D4']), 'Bb': ('Bb1', 'F2', ['F3', 'Bb3', 'D4']), 'F7': ('F2', 'C2', ['A3', 'Eb4', 'F4']),
    'Gm': ('G2', 'D2', ['Bb3', 'D4', 'G4']), 'Eb': ('Eb2', 'Bb1', ['G3', 'Bb3', 'Eb4']),
}
def stride(b, chords, vel=.6, beats=(1, 2, 3, 4)):
    for bt in beats:
        c = chords[0] if bt <= 2 else chords[1]; root, fifth, tri = CH[c]; t = bar(b, bt)
        if bt in (1, 3):
            p = root if bt == 1 else fifth
            put('piano', nt('upright', p, BEAT * .8, vel), t, .9, -.15); put('piano', nt('upright', up(p), BEAT * .8, vel * .85), t, .7, -.15)
        else:
            for p in tri: put('piano', nt('upright', p, BEAT * .35, vel * .8), t, .55, .1)
def oompah(b, chords, vel=.6):
    for bt in (1, 3):
        c = chords[0] if bt == 1 else chords[1]; root, fifth, _ = CH[c]
        p = root if bt == 1 else fifth; p = up(p) if S.midi(p) < 36 else p
        put('banjo_tuba', nt('tuba_stac', p, BEAT * .6, vel), bar(b, bt), 1.25, -.1)
    for bt in (2, 4):
        tri = CH[chords[0] if bt == 2 else chords[1]][2]
        put('banjo_tuba', PL.strum('banjo', [up(p) for p in tri] + [up(tri[0], 24)], BEAT * .5, vel * .9, spread=.012), bar(b, bt) - .012, .55, .35)
def brush(b, vel=.45, beats=(1, 2, 3, 4)):
    rng = np.random.default_rng(int(b * 13))
    for bt in beats:
        n = int(BEAT * .9 * SR); w = sosfilt(butter(2, [1800, 7000], 'band', fs=SR, output='sos'), rng.standard_normal(n))
        e = np.linspace(0, 1, n) ** .5 * np.exp(-np.linspace(0, 4, n)); put('drums', (w * e * .05 * vel).astype(np.float32), bar(b, bt), 1, .05)
        if bt in (2, 4): put('drums', S.hit('snare2', 'taps', vel * .7), bar(b, bt), .9, 0)
def snare_back(b, vel=.6):
    for bt in (2, 4): put('drums', S.hit('snare', 'on', vel), bar(b, bt), .8, 0)
    for bt in (1, 3): put('drums', S.hit('bass_drum', None, vel * .75), bar(b, bt), .9, 0)
def roll(t0, t1, v0=.3, v1=.8):
    d = t1 - t0; x = S.hit('snare', 'roll', .8)
    if len(x) < d * SR: x = np.concatenate([x] * int(np.ceil(d * SR / len(x) + 1)))
    x = x[:int(d * SR)].copy(); x *= np.linspace(v0, v1, len(x), dtype=np.float32); x[-240:] *= np.linspace(1, 0, 240)
    put('drums', x, t0, 1.0, 0)
def cymbal(t, vel=.8, short=False, pan=.1):
    put('drums', S.hit('clash', 'short') if short else S.hit('crash', None, vel), t - .012, .9 if short else .75, pan)
def slide(t0, d, f0, f1, vel=.25, curve=1.0):
    n = int(d * SR); u = np.linspace(0, 1, n) ** curve
    f = f0 * (f1 / f0) ** u * (1 + .006 * np.sin(2 * np.pi * 6 * np.arange(n) / SR)); ph = 2 * np.pi * np.cumsum(f) / SR
    breath = sosfilt(butter(2, [1500, 5000], 'band', fs=SR, output='sos'), np.random.default_rng(3).standard_normal(n)) * .08
    env = np.minimum(1, np.arange(n) / (.03 * SR)) * np.minimum(1, (n - np.arange(n)) / (.05 * SR))
    put('whistle', ((np.sin(ph) + .12 * np.sin(2 * ph) + breath) * env * vel).astype(np.float32), t0, 1, .2)
def wood(t, vel=.6, v='c', pan=.25): put('drums', S.hit('woodblock', v, vel), t, 1.0, pan)
def mel(inst, b0, notes, vel=.72, pan=0., stem='reeds', legato=.95, gain=1.0, shift=0):
    for off, d, p in notes:
        put(stem, nt(inst, up(p, shift) if shift else p, d * BEAT * legato, vel), bar(b0) + off * BEAT, gain, pan)
def bend(x, r0, r1):
    """Pitch glide by resampling: rate r0 → r1 (r < 1 = lower). A trombone smear."""
    n = len(x); rate = np.linspace(r0, r1, n); idx = np.cumsum(rate); idx = idx[idx < n - 1]
    i0 = idx.astype(int); fr = idx - i0; return (x[i0] * (1 - fr) + x[i0 + 1] * fr).astype(np.float32)

# ——— Original theme (F major, 4 bars, syncopated) ———
THEME = [
    (0, .5, 'C5'), (.5, .5, 'D5'), (1, 1, 'F5'), (2, .5, 'A5'), (2.5, 1, 'G5'), (3.5, .5, 'F5'),        # F
    (4, .5, 'E5'), (4.5, .5, 'G5'), (5, 1, 'C6'), (6, .5, 'Bb5'), (6.5, .5, 'G5'), (7, 1, 'E5'),        # C7
    (8, .5, 'D5'), (8.5, .5, 'F5'), (9, 1, 'A5'), (10, .5, 'G5'), (10.5, .5, 'F5'), (11, 1, 'D5'),      # Dm G7
    (12, 1.5, 'C5'), (13.5, .5, 'E5'), (14, 2, 'F5'),                                                   # C7 F
]
TCH = [['F', 'F'], ['C7', 'C7'], ['Dm', 'G7'], ['C7', 'F']]
TCH_BB = [['Bb', 'Bb'], ['F7', 'F7'], ['Gm', 'C7'], ['F7', 'Bb']]
def part(lo, hi): return [(o - lo, d, p) for o, d, p in THEME if lo <= o < hi]

# ============ 1–2 intro (0–4 s): clarinet states the theme over light stride ============
mel('clarinet', 1, part(0, 8), .62, -.2, 'reeds', gain=.9)
stride(1, TCH[0], .45, beats=(2, 3, 4)); stride(2, TCH[1], .5); brush(1, .35); brush(2, .4)
cymbal(bar(1, 4), .55); HITS['title'] = bar(1, 4)
roll(bar(2, 3), bar(3), .2, .7)

# ============ 3–5 the count (4–10 s): full band ============
for i, b in enumerate([3, 4, 5]):
    c = TCH[i % 4] if i < 2 else TCH[2]
    stride(b, c, .62); oompah(b, c, .62); snare_back(b, .55)
mel('trumpet', 3, part(0, 8), .78, .2, 'brass')
mel('trombone', 3, [(o, d, up(p, -12)) for o, d, p in part(0, 8)], .55, -.05, 'brass', gain=.45)
for i, p in enumerate(['C6', 'E6', 'G6']):   # xylophone counts 1-2-3 on bar 4, beats 1-2-3
    put('xylo', nt('xylophone', p, .6, .95), bar(4, 1 + i), 1.2, .15); HITS[f'count{i + 1}'] = bar(4, 1 + i)
mel('clarinet', 5, part(8, 12), .6, -.25, 'reeds', gain=.6)
# trumpet laugh on the face pop (bar 5 beat 3 = 9.0 s)
for k, p in enumerate(['A5', 'G5', 'F5', 'E5', 'D5']):
    put('brass', nt('trumpet_stac', p, .1, .85), bar(5, 3) + k * .11, 1.0, .2)
cymbal(bar(5, 3), .7); HITS['laugh'] = bar(5, 3)

# ============ 6 crouch, hold, snap (10–12 s) ============
stride(6, TCH[3], .55, beats=(1, 2)); oompah(6, ['C7', 'C7'], .55)
slide(bar(6, 3) + .05, .4, 420, 1500, .3); HITS['crouch'] = bar(6, 3)
cymbal(bar(6, 4), .85); HITS['snap'] = bar(6, 4)
put('brass', S.chord('trumpet_stac', ['A4', 'C5', 'F5'], BEAT * .5, .9), bar(6, 4), 1.0, .2)
put('piano', S.chord('upright', ['F2', 'F3', 'A3', 'C4', 'F4'], BEAT * .6, .8), bar(6, 4), .8, 0)

# ============ 7–10.2 the hearts (12–19 s): tuba = big heart on every beat, banjo = small hearts off the beat ============
HCH = [['F', 'F'], ['C7', 'C7'], ['Dm', 'G7'], ['C7', 'C7']]
put('banjo_tuba', nt('tuba_stac', 'F2', BEAT * .5, .8), bar(6, 4), 1.4, -.1)
for i, b in enumerate([7, 8, 9, 10]):
    for bt in (1, 2, 3, 4):
        if b == 10 and bt > 2: break
        c = HCH[i][0] if bt <= 2 else HCH[i][1]; root, fifth, tri = CH[c]
        p = root if bt % 2 else fifth; p = up(p) if S.midi(p) < 36 else p
        put('banjo_tuba', nt('tuba_stac', p, BEAT * .45, .8), bar(b, bt), 1.45, -.1)
        put('banjo_tuba', PL.strum('banjo', [up(q) for q in tri], BEAT * .3, .55, spread=.01), bar(b, bt + .5), .45, .35)
        if bt % 2 == 0: put('piano', S.chord('upright', tri, BEAT * .3, .45), bar(b, bt), .5, .1)
    brush(b, .4, beats=(1, 2, 3, 4) if b < 10 else (1, 2))
mel('trumpet_mute', 7, part(0, 14), .7, .15, 'brass', gain=1.3)

# ============ 10.3–10.4 band stop (19–20 s): silence (gated below) ============
HITS['stop'] = bar(10, 3)

# ============ 11–12 the blue (20–24 s): crash and restart ============
cymbal(bar(11), .95); put('drums', S.hit('bass_drum', None, .95), bar(11), 1.1, 0); HITS['slam'] = bar(11)
for i, b in enumerate([11, 12]):
    stride(b, TCH[i], .66); oompah(b, TCH[i], .66); snare_back(b, .6)
mel('trumpet', 11, part(0, 8), .82, .2, 'brass')
mel('clarinet', 11, [(o, d, up(p, 12)) for o, d, p in part(0, 8)], .55, -.25, 'reeds', gain=.4)
put('xylo', nt('xylophone', 'F6', .8, .9), bar(11, 3), 1.0, .15); put('xylo', nt('xylophone', 'C7', .8, .8), bar(11, 3), .8, .15); HITS['bottle'] = bar(11, 3)
# the shrug (23.8 s): trombone smear down a fourth
x = nt('trombone', 'C4', 1.1, .85); y = bend(np.asarray(x), 1.0, .72)
put('brass', y, 23.8 - .02, 1.4, -.05); HITS['shrug'] = 23.8

# ============ 13–14 "take our word for it" (24–28 s): two-beat, muted wah-wah ============
for i, b in enumerate([13, 14]):
    c = [['Dm', 'Dm'], ['G7', 'C7']][i]
    for bt in (1, 3):
        root, fifth, _ = CH[c[0] if bt == 1 else c[1]]; p = root if bt == 1 else fifth; p = up(p) if S.midi(p) < 36 else p
        put('banjo_tuba', nt('tuba_stac', p, BEAT * .6, .6), bar(b, bt), 1.2, -.1)
    for bt in (2, 4): put('banjo_tuba', PL.strum('banjo', [up(q) for q in CH[c[0] if bt == 2 else c[1]][2]], BEAT * .4, .45, spread=.015), bar(b, bt), .45, .35)
    brush(b, .35)
for k, (p, d) in enumerate([('A4', .9), ('Ab4', .9), ('G4', 1.8)]):   # wah, wah, waaah
    xm = nt('trumpet_mute', p, d * BEAT, .8, release=.12); n = len(xm); cut = np.full(n, 2600.0); a = int(.12 * SR); cut[:a] = np.linspace(350, 2600, a)
    yv = np.zeros(n, np.float32); zi = np.zeros((1, 2))
    for s0 in range(0, n, 256):
        seg, zi = sosfilt(butter(1, float(cut[s0]), 'low', fs=SR, output='sos'), xm[s0:s0 + 256], zi=zi); yv[s0:s0 + 256] = seg
    put('brass', yv, bar(13, 3) + k * BEAT, 2.0, .15)
HITS['wah'] = bar(13, 3)
roll(bar(14, 4), bar(15), .3, .9)

# ============ 15–16 the why (28–32 s): key change up a fourth (Bb), clarinet lead ============
cymbal(bar(15), .8); HITS['keychange'] = bar(15)
for i, b in enumerate([15, 16]):
    stride(b, TCH_BB[i], .6); oompah(b, TCH_BB[i], .6); snare_back(b, .5)
mel('clarinet', 15, part(0, 7), .75, -.15, 'reeds', gain=1.1, shift=5)
mel('trumpet', 15, [(o, d, up(p, -7)) for o, d, p in part(0, 7)], .5, .2, 'brass', gain=.4)
put('xylo', nt('xylophone', 'Bb6', .5, .7), bar(14, 4.8), .8, .15)    # the Cu tag "boing" partner

# ============ 16.4–17.2 wink and iris (31.5–33 s) ============
wood(31.8, .7, 'b', .2); HITS['wink'] = 31.8
slide(32.12, .86, 1700, 380, .3, curve=.9); HITS['iris'] = 32.12
t_end = 33.0
put('brass', S.chord('trumpet', ['D5', 'F5', 'Bb5'], BEAT * 1.8, .85), t_end, .9, .2)
put('reeds', nt('clarinet', 'F5', BEAT * 1.8, .7), t_end, .7, -.25)
put('piano', S.chord('upright', ['Bb1', 'Bb2', 'F3', 'Bb3', 'D4', 'F4'], BEAT * 2, .8), t_end, .8, 0)
put('banjo_tuba', nt('tuba', 'Bb2', BEAT * 2, .9), t_end, 1.4, -.1)
cymbal(t_end, .8); put('drums', S.hit('bass_drum', None, 1.0), t_end, 1.1, 0); HITS['final'] = t_end

# ============ 17.4–18 end card (33–36 s): little piano tag, last chord ============
mel('clarinet', 17, [(3, .5, 'D5'), (3.5, .5, 'F5')], .5, -.2, 'reeds', gain=.7)
put('piano', S.chord('upright', ['Bb1', 'F2', 'Bb2', 'D3', 'F3', 'Bb3', 'D4', 'G4'], 1.8, .5, strum=.03), bar(18, 3), .8, 0)
put('banjo_tuba', PL.strum('banjo', ['Bb3', 'D4', 'F4', 'Bb4'], .6, .5, spread=.02), bar(18, 3), .5, .35)
put('reeds', nt('clarinet', 'Bb4', 1.6, .42), bar(18, 3), .6, -.2)

# ============ room, gates, balance ============
for k in STEMS: buf[k] = S.room(buf[k], size=.22, mix=.14, damp=.6)
def gate(t0, t1, fade=.02, stems=STEMS):
    a, b = int(t0 * SR), int(t1 * SR); f = int(fade * SR)
    for k in stems:
        x = buf[k]; x[max(0, a - f):a] *= np.linspace(1, 0, min(f, a))[:, None]; x[a:b] = 0
GATES = [(19.0, 20.0 - .004, .02)]                  # band stop: total silence, reverb tails too
for t0, t1, f in GATES: gate(t0, t1, f)
gate(bar(6, 3) + .02, bar(6, 4) - .004, .05, stems=[s for s in STEMS if s != 'whistle'])   # the hold before the snap: only the slide whistle
GAIN = {'brass': 1.0, 'reeds': 1.0, 'piano': 1.2, 'banjo_tuba': .95, 'drums': .8, 'xylo': .95, 'whistle': .9}
mix = np.zeros((N, 2), np.float32)
for k in STEMS: mix += buf[k] * GAIN[k]
mix *= .84 / float(np.quantile(np.abs(mix), .9999))
if float(np.abs(mix).max()) > .89: mix = np.stack([limit(mix[:, 0], .89), limit(mix[:, 1], .89)], 1).astype(np.float32)
for t0, t1, f in GATES: mix[int(t0 * SR):int(t1 * SR)] = 0
sf.write(os.path.join(HERE, 'score.wav'), mix, SR, subtype='PCM_24')

m = mix.mean(1)
def band_db(lo, hi):
    F = np.fft.rfft(m); f = np.fft.rfftfreq(len(m), 1 / SR); tot = np.sum(np.abs(F) ** 2)
    return float(round(10 * np.log10(np.sum(np.abs(F[(f >= lo) & (f < hi)]) ** 2) / tot + 1e-12), 2))
inst = ['upright', 'trumpet', 'trumpet_stac', 'trumpet_mute', 'trombone', 'clarinet', 'tuba', 'tuba_stac', 'xylophone', 'snare', 'snare2', 'bass_drum', 'crash', 'clash', 'woodblock']
out = {'bpm': BPM, 'dur': DUR, 'hits': {k: round(v, 3) for k, v in sorted(HITS.items(), key=lambda kv: kv[1])},
       'silence_peak': float(np.abs(mix[int(19.0 * SR) + 10:int(19.99 * SR)]).max()),
       'band_db': {'20-120': band_db(20, 120), '120-500': band_db(120, 500), '500-2k': band_db(500, 2000), '2k-8k': band_db(2000, 8000)},
       'credits': S.credits(inst)}
json.dump(out, open(os.path.join(HERE, 'score.json'), 'w'), indent=1)
print(json.dumps({k: out[k] for k in ('hits', 'silence_peak', 'band_db')}))
