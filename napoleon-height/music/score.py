"""Original score for "Napoleon Was Not Short": comic Napoleonic march, 120 BPM, G major, 30.5 s, kept light under the voice.
Sections follow timeline.js: fife-and-drum march (0-6.1) · chalkboard pizzicato (6.1-13.2) · London harpsichord jig + the storm (13.2-19.1) ·
the giant guards' tuba march (19.1-23.8) · trumpet reprise, stamp and button (23.8-30.5).
Instruments: core/audio/sampler.py (VSCO 2 CE / VCSL, CC0). Output: music/score.wav, music/score.json."""
import os, sys, json
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ.get('LIB', '/root/lemo-opuscar')
sys.path.insert(0, LIB)
from core.audio import sampler as S      # noqa: E402
from core.audio.sfx import SR, add, limit  # noqa: E402

BEAT = .5; DUR = 30.5; N = int(round(DUR * SR))
STEMS = ['wind', 'brass', 'strings', 'keys', 'drums']
buf = {k: np.zeros((N, 2), np.float32) for k in STEMS}
def put(stem, x, t, gain=1.0, pan=0.0): add(buf[stem], np.asarray(x, np.float32), max(0.0, t), gain, pan)
def nt(inst, p, d, v=.6): return S.note(inst, p, d, v)
S.seed(1769)

# ——— 1. fife and drum (0-6.1) ———
put('drums', S.hit('snare', 'roll', .5), 0.0, .6, .1)
FIFE = [(0, 'D5'), (.5, 'G5'), (1, 'G5'), (1.25, 'A5'), (1.5, 'B5'), (2, 'G5'), (2.5, 'D5'), (3, 'E5'), (3.5, 'F#5'), (4, 'G5'), (5, 'D5'),
        (6, 'B5'), (6.5, 'A5'), (7, 'G5'), (7.5, 'F#5'), (8, 'E5'), (8.5, 'F#5'), (9, 'G5'), (10, 'D5')]
for o, p in FIFE: put('wind', nt('piccolo', p, .22, .5), 1.0 + o * BEAT, .55, .2)
for k in range(10):
    t = 1.0 + k * BEAT
    put('drums', S.hit('snare', 'on', .45 if k % 2 else .6), t, .55, .1); put('drums', S.hit('snare', 'on', .3), t + .25, .35, .1)
    put('strings', nt('contrabass_pizz', 'G1' if k % 4 < 2 else 'D2', .3, .6), t, .8, -.2)
put('brass', nt('trumpet_stac', 'D5', .2, .55), 3.15, .5, -.1); put('brass', nt('trumpet_stac', 'G5', .3, .6), 3.3, .5, -.1)
put('keys', nt('xylophone', 'D6', .2, .5), 4.1, .5, .3); put('keys', nt('xylophone', 'C#6', .2, .5), 4.35, .5, .3)

# ——— 2. chalkboard pizzicato (6.1-13.2) ———
for k in range(14):
    t = 6.1 + k * BEAT
    put('strings', nt('cellos_pizz', ['G2', 'D3', 'E2', 'B2'][k // 2 % 4], .3, .55), t, .8, -.2)
    if k % 2: put('strings', S.chord('violins_pizz', ['B3', 'D4', 'G4'] if k // 4 % 2 == 0 else ['C4', 'E4', 'G4'], .2, .4), t, .55, .2)
put('drums', S.hit('woodblock', 'a', .6), 6.35, .5); put('keys', S.chord('vibraphone', ['G4', 'B4', 'D5'], 1.0, .4), 8.3, .5, .2)
for k, p in enumerate(['G5', 'A5', 'B5', 'C6', 'D6']): put('keys', nt('glockenspiel', p, .2, .4), 10.2 + k * .1, .5, .3)
put('keys', S.chord('vibraphone', ['D4', 'G4', 'B4', 'E5'], 1.2, .5), 12.25, .6, .2)

# ——— 3. London harpsichord jig (13.2-17.6), the storm (17.6-19.1) ———
JIG = ['G4', 'B4', 'D5', 'B4', 'C5', 'E5', 'D5', 'B4', 'A4', 'C5', 'B4', 'G4']
for k in range(26):
    t = 13.25 + k * .17
    if t > 17.5: break
    put('keys', nt('harpsichord', JIG[k % 12], .2, .5), t, .55, .15)
    if k % 3 == 0: put('keys', nt('harpsichord', 'G2' if k % 6 == 0 else 'D3', .3, .5), t, .45, -.15)
for k in range(6): put('wind', nt('bassoon_stac', ['G2', 'B2', 'G2', 'B2', 'D3', 'G2'][k], .15, .55), 16.76 + k * .2, .55, -.1)   # the laugh
put('drums', S.hit('crash', None, .7), 17.6, .55, .1); put('drums', S.hit('timpani', 'drum1', .9), 17.6, .8)
put('brass', S.chord('trombone', ['C3', 'F#3', 'C4'], 1.2, .6), 17.62, .55, -.1)
put('drums', S.hit('snare', 'roll', .4), 18.2, .45, .1)

# ——— 4. the giants: tuba march (19.1-23.8) ———
for k in range(9):
    t = 19.1 + k * BEAT
    put('brass', nt('tuba_stac', ['G1', 'D2', 'G1', 'D2', 'E1', 'B1', 'C2', 'D2', 'G1'][k], .3, .7), t, .8, -.1)
    put('drums', S.hit('bass_drum', None, .6), t, .55)
    put('drums', S.hit('snare', 'on', .35), t + .25, .35, .1)
put('brass', S.chord('horn', ['G2', 'D3', 'G3'], 1.6, .5), 20.0, .5, -.1)
put('keys', nt('xylophone', 'C7', .15, .45), 21.6, .45, -.3); put('keys', nt('xylophone', 'F#6', .15, .45), 22.3, .45, .3)
put('wind', nt('bassoon', 'G2', .5, .5), 22.9, .5)

# ——— 5. trumpet reprise in G (23.8-30.5) ———
put('drums', S.hit('snare', 'roll', .4), 23.8, .4, .1)
TRUMP = [(0, 'D5'), (.5, 'G5'), (1, 'G5'), (1.25, 'A5'), (1.5, 'B5'), (2, 'G5'), (2.5, 'D5'), (3, 'G5')]
for o, p in TRUMP: put('brass', nt('trumpet_stac', p, .24, .6), 24.3 + o * BEAT, .55, -.1)
for k in range(12):
    t = 24.3 + k * BEAT
    put('drums', S.hit('snare', 'on', .5 if k % 2 == 0 else .35), t, .45, .1)
    put('strings', nt('contrabass_pizz', ['G1', 'D2', 'C2', 'D2'][k % 4], .3, .6), t, .8, -.2)
put('drums', S.hit('crash', None, .8), 26.89, .65, .1); put('drums', S.hit('timpani', 'drum2', .9), 26.89, .8)
put('brass', S.chord('trumpet', ['G4', 'B4', 'D5'], .6, .6), 26.9, .5, -.1)
put('keys', nt('glockenspiel', 'D7', .5, .6), 27.55, .6, .3)
put('brass', S.chord('horn', ['G2', 'D3', 'G3', 'B3', 'D4'], 2.2, .65), 28.35, .65, -.1)
put('brass', S.chord('trumpet', ['D5', 'G5', 'B5'], 1.6, .6), 28.35, .5, .1)
put('drums', S.hit('timpani', 'drum2', .8), 28.35, .8); put('drums', S.hit('crash', None, .6), 28.35, .5)

for k in STEMS: buf[k] = S.room(buf[k], size=.3, mix=.16, damp=.5)
mix = sum(buf[k] for k in STEMS)
mix *= .84 / float(np.quantile(np.abs(mix), .9999))
if float(np.abs(mix).max()) > .89: mix = np.stack([limit(mix[:, 0], .89), limit(mix[:, 1], .89)], 1).astype(np.float32)
fade = int(.5 * SR); mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
sf.write(os.path.join(HERE, 'score.wav'), mix, SR, subtype='PCM_24')
inst = ['piccolo', 'snare', 'contrabass_pizz', 'trumpet_stac', 'xylophone', 'cellos_pizz', 'violins_pizz', 'woodblock', 'vibraphone', 'glockenspiel',
        'harpsichord', 'bassoon_stac', 'crash', 'timpani', 'trombone', 'tuba_stac', 'bass_drum', 'horn', 'bassoon', 'trumpet']
json.dump({'dur': DUR, 'credits': S.credits(inst)}, open(os.path.join(HERE, 'score.json'), 'w'), indent=1)
print('score.wav', DUR, 's  peak', round(float(np.abs(mix).max()), 3))
