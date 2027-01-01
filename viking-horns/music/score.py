"""Original score for "The Horned Helmet Myth": comic Nordic theme, 120 BPM, D minor → D major, 30.2 s.
Sections follow timeline.js: fjord fanfare (0-6) · opera parlour waltz (6-12) · march to the door, bonk, dizzy (12-18) ·
helmet swap march (18-24) · fanfare reprise in D major (24-30.2).
Instruments: core/audio/sampler.py (VSCO 2 CE / VCSL, CC0). Output: music/score.wav, music/score.json."""
import os, sys, json
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ.get('LIB', '/root/lemo-opuscar')
sys.path.insert(0, LIB)
from core.audio import sampler as S      # noqa: E402
from core.audio.sfx import SR, add, limit  # noqa: E402

BEAT = .5; DUR = 30.2; N = int(round(DUR * SR))
STEMS = ['brass', 'strings', 'harp', 'drums', 'glock']
buf = {k: np.zeros((N, 2), np.float32) for k in STEMS}
def put(stem, x, t, gain=1.0, pan=0.0): add(buf[stem], np.asarray(x, np.float32), max(0.0, t), gain, pan)
def nt(inst, p, d, v=.7): return S.note(inst, p, d, v)
def b(t0, k): return t0 + k * BEAT

# ——— 1. fjord fanfare (0-6) ———
put('drums', S.hit('timpani', 'drum2', .7), 0.0, .9); put('drums', S.hit('timpani', 'drum2', .5), .25, .7)
for k, p in enumerate(['D3', 'A3', 'D4', 'F4']): put('brass', nt('horn_stac', p, .4, .75), b(.0, k * .5) + .3, 1.0, -.15)
put('brass', S.chord('horn', ['D3', 'A3', 'D4', 'F4'], 1.4, .8), 0.85, 1.1, -.1); put('drums', S.hit('crash', None, .7), .85, .7, .15)
put('drums', S.hit('timpani', 'drum1', .9), .85, 1.0)
THEME = [(0, 1, 'D4'), (1, .5, 'F4'), (1.5, .5, 'E4'), (2, 1, 'D4'), (3, 1, 'A3'), (4, 1.5, 'C4'), (5.5, .5, 'D4'), (6, 2, 'A3')]
for o, d, p in THEME: put('brass', nt('horn', p, d * BEAT * .95, .7), 2.0 + o * BEAT, 1.0, -.1)
for k in range(8):
    t = 2.0 + k * BEAT
    put('drums', S.hit('frame_drum', 'large' if k % 2 == 0 else 'small', .7), t, .9, .05)
    put('strings', nt('cellos_pizz', 'D2' if k < 4 else 'A1', .3, .7), t, 1.0, -.2)
put('brass', S.chord('horn', ['A2', 'E3', 'A3', 'C#4'], 1.6, .65), 5.6, .9, -.1)

# ——— 2. opera parlour waltz (6-12): oom-pah-pah on pizzicato, harp sweeps ———
WALTZ = ['D', 'D', 'A', 'A', 'D', 'G', 'A', 'D']
CH = {'D': ('D2', ['F#3', 'A3', 'D4']), 'A': ('A1', ['E3', 'G3', 'C#4']), 'G': ('G1', ['G3', 'B3', 'D4'])}
for m in range(8):
    t0 = 6.0 + m * 1.5 * BEAT * 2 / 2   # bars of 3 beats at 0.25 s per beat → 0.75 s per bar
    root, tri = CH[WALTZ[m]]
    put('strings', nt('cellos_pizz', root, .3, .7), t0, 1.0, -.2)
    for k in (1, 2): put('strings', S.chord('violins_pizz', tri, .2, .5), t0 + k * .25, .8, .2)
for k, p in enumerate(['D5', 'F#5', 'A5', 'D6', 'A5', 'F#5', 'G5', 'E5', 'C#5', 'D5']): put('glock', nt('glockenspiel', p, .3, .45), 6.2 + k * .5, .7, .25)
put('harp', S.chord('harp', ['D3', 'A3', 'D4', 'F#4', 'A4', 'D5'], 1.0, .6, strum=.05), 7.45, 1.0, .1)
put('harp', S.chord('harp', ['E3', 'A3', 'C#4', 'E4', 'A4', 'C#5'], 1.0, .6, strum=.05), 8.45, 1.0, .1)
put('glock', nt('glockenspiel', 'A6', .4, .7), 7.5, 1.0, .3); put('glock', nt('glockenspiel', 'D7', .4, .7), 8.5, 1.0, .3)
put('brass', S.chord('horn', ['D3', 'F#3', 'A3', 'D4'], 1.8, .75), 9.5, 1.1, -.1); put('drums', S.hit('crash', None, .6), 9.5, .6, .2)
put('harp', S.chord('harp', ['D3', 'F#3', 'A3', 'D4', 'F#4', 'A4', 'D5', 'F#5', 'A5'], 1.6, .55, strum=.06), 9.45, 1.0, .1)
for m in range(3):
    t0 = 10.0 + m * .75; root, tri = CH['D' if m != 1 else 'A']
    put('strings', nt('cellos_pizz', root, .3, .6), t0, 1.0, -.2)
    for k in (1, 2): put('strings', S.chord('violins_pizz', tri, .2, .45), t0 + k * .25, .8, .2)

# ——— 3. march to the door (12-14.7), bonk, dizzy (15.3-17.9) ———
MARCH = [(0, 'D4'), (.5, 'D4'), (1, 'F4'), (1.5, 'A4'), (2, 'G4'), (2.5, 'F4'), (3, 'E4'), (3.5, 'A3')]
for rep in range(2):
    for o, p in MARCH: put('brass', nt('horn_stac', p, .2, .7), 12.0 + rep * 1.35 + o * .34, .9, -.1)
t = 12.0
while t < 14.65:
    put('drums', S.hit('frame_drum', 'large_muted', .7), t, .9, 0); put('strings', nt('cellos_pizz', 'D2', .25, .6), t, .9, -.2); t += .4
put('drums', S.hit('crash', None, .9), 14.7, .9, 0); put('drums', S.hit('timpani', 'drum1', 1.0), 14.7, 1.1, 0)
smear = nt('horn', 'A3', 1.0, .6); n = len(smear); idx = np.cumsum(np.linspace(1, .7, n)); idx = idx[idx < n - 1].astype(int)
put('brass', smear[idx], 15.0, .8, 0)
for k in range(10): put('glock', nt('glockenspiel', ['D6', 'F6', 'A6', 'C7', 'A6', 'F6'][k % 6], .25, .4), 15.3 + k * .26, .6, .3 * np.sin(k))
put('harp', S.chord('harp', ['D4', 'F4', 'A4', 'C5', 'E5'], 1.2, .4, strum=.12), 16.6, .8, -.2)

# ——— 4. helmet swap march (18-24) ———
for rep in range(4):
    for o, p in MARCH: put('brass', nt('horn_stac', p, .2, .55 + .05 * (rep > 1)), 18.0 + rep * 1.4 + o * .35, .8, -.1)
t = 18.0
while t < 23.8:
    put('drums', S.hit('frame_drum', 'small' if int(t * 2) % 2 else 'large', .55), t, .8, 0); put('strings', nt('cellos_pizz', 'D2' if t < 21 else 'A1', .25, .55), t, .9, -.2); t += .35
put('glock', nt('glockenspiel', 'D7', .5, .7), 20.9, .9, .2); put('brass', S.chord('horn_stac', ['D4', 'F#4', 'A4'], .4, .8), 21.2, .9, 0)

# ——— 5. fanfare reprise in D major (24-30.2) ———
put('drums', S.hit('timpani', 'drum2', .8), 24.0, 1.0); put('drums', S.hit('crash', None, .8), 24.6, .8, .15)
MAJOR = [(0, 1, 'D4'), (1, .5, 'F#4'), (1.5, .5, 'E4'), (2, 1, 'D4'), (3, 1, 'A4'), (4, 1.5, 'B4'), (5.5, .5, 'C#5'), (6, 2, 'D5')]
for o, d, p in MAJOR: put('brass', nt('horn', p, d * BEAT * .95, .78), 24.6 + o * BEAT, 1.0, -.1)
for k in range(12):
    t = 24.6 + k * BEAT
    put('drums', S.hit('frame_drum', 'large' if k % 2 == 0 else 'small', .75), t, .9, .05)
    put('strings', nt('cellos_pizz', ['D2', 'D2', 'G1', 'A1'][k // 3 % 4], .3, .7), t, 1.0, -.2)
put('glock', nt('glockenspiel', 'A6', .6, .8), 26.4, 1.0, .3)
put('brass', S.chord('horn', ['D3', 'A3', 'D4', 'F#4', 'A4'], 2.4, .85), 28.6, 1.1, -.1); put('drums', S.hit('crash', None, .8), 28.6, .8, .1)
put('harp', S.chord('harp', ['D2', 'A2', 'D3', 'F#3', 'A3', 'D4', 'F#4', 'A4', 'D5'], 2.0, .6, strum=.05), 28.55, 1.0, .1)
put('drums', S.hit('timpani', 'drum2', .9), 28.6, 1.0)

for k in STEMS: buf[k] = S.room(buf[k], size=.35, mix=.18, damp=.5)
GAIN = {'brass': 1.0, 'strings': 1.0, 'harp': .9, 'drums': .85, 'glock': .8}
mix = sum(buf[k] * GAIN[k] for k in STEMS)
a, z = int(14.72 * SR), int(14.98 * SR); mix[z:int(15.0 * SR)] *= 0       # a beat of air after the bonk
mix *= .84 / float(np.quantile(np.abs(mix), .9999))
if float(np.abs(mix).max()) > .89: mix = np.stack([limit(mix[:, 0], .89), limit(mix[:, 1], .89)], 1).astype(np.float32)
fade = int(.4 * SR); mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
sf.write(os.path.join(HERE, 'score.wav'), mix, SR, subtype='PCM_24')
inst = ['horn', 'horn_stac', 'timpani', 'frame_drum', 'harp', 'cellos_pizz', 'violins_pizz', 'glockenspiel', 'crash']
json.dump({'dur': DUR, 'credits': S.credits(inst)}, open(os.path.join(HERE, 'score.json'), 'w'), indent=1)
print('score.wav', DUR, 's  peak', round(float(np.abs(mix).max()), 3))
