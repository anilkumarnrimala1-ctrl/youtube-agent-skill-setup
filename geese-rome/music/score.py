"""Original score for "Rome Was Saved by Geese": D minor night-sneak → D major triumph, 42.6 s, kept light under the voice.
Sections follow main.js: harp hook (0-6.15) · Gaul war drums (6.15-8.9) · the starving Capitol (8.9-14.35) · pizzicato sneak up the cliff (14.35-22.2) ·
the geese's waddle + tremolo rise, a held breath before the HONK (22.2-27.9) · alarm (27.9-31.75) · the charge and the shove (31.75-36.1) · fanfare (36.1-42.6).
Instruments: core/audio/sampler.py (VSCO 2 CE / VCSL, CC0). Output: music/score.wav, music/score.json."""
import os, sys, json
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ.get('LIB', '/root/lemo-opuscar')
sys.path.insert(0, LIB)
from core.audio import sampler as S      # noqa: E402
from core.audio.sfx import SR, add, limit  # noqa: E402

DUR = 42.6; N = int(round(DUR * SR)); HONK = 27.9; BASH = 34.45
STEMS = ['wind', 'brass', 'strings', 'keys', 'drums']
buf = {k: np.zeros((N, 2), np.float32) for k in STEMS}
def put(stem, x, t, gain=1.0, pan=0.0): add(buf[stem], np.asarray(x, np.float32), max(0.0, t), gain, pan)
def nt(inst, p, d, v=.6): return S.note(inst, p, d, v)
S.seed(390)

# 1. harp hook (0-6.15)
ARP = ['D3', 'A3', 'D4', 'F4', 'A4', 'D5', 'A4', 'F4']
for k in range(22):
    t = .1 + k * .2
    if t > 4.8: break
    put('keys', nt('harp', ARP[k % 8] if k < 16 else ['Bb2', 'F3', 'Bb3', 'D4', 'F4', 'Bb4'][k - 16], .5, .45), t, .55, .15)
put('strings', S.chord('cellos', ['D2', 'A2'], 4.6, .4), .1, .45, -.2)
put('brass', S.chord('horn', ['D3', 'F3', 'A3'], 2.2, .4), 2.0, .4, -.1)
for k, p in enumerate(['A2', 'D3', 'A2', 'D3']): put('wind', nt('bassoon_stac', p, .15, .6), 4.95 + k * .16, .6, -.1)   # "Geese." — comic stinger
put('keys', nt('xylophone', 'D6', .2, .5), 5.6, .5, .3)

# 2. Gaul war drums (6.15-8.9)
for k in range(8):
    t = 6.15 + k * .35
    put('drums', S.hit('toms', None, .7 if k % 2 == 0 else .5), t, .7, -.1); put('drums', S.hit('frame_drum', None, .5), t + .175, .45, .2)
put('brass', S.chord('trombone', ['D2', 'A2', 'D3'], 2.6, .6), 6.15, .6, -.1); put('drums', S.hit('timpani', 'drum1', .8), 6.15, .7)
put('brass', nt('tuba', 'Bb1', 1.2, .6), 7.55, .55)

# 3. the starving Capitol (8.9-14.35)
put('strings', S.chord('violins', ['D4', 'F4', 'A4'], 2.6, .35), 8.9, .4, .2); put('strings', S.chord('cellos', ['D2', 'A2'], 5.4, .4), 8.9, .45, -.2)
put('strings', S.chord('violins', ['C4', 'E4', 'G4'], 2.7, .35), 11.6, .4, .2)
for o, p, d in [(0, 'A4', .8), (.8, 'G4', .4), (1.2, 'F4', .8), (2.2, 'E4', 1.0), (3.4, 'D4', 1.4)]: put('wind', nt('oboe', p, d, .45), 9.4 + o, .45, .1)

# 4. pizzicato sneak (14.35-22.2): tiptoe in D minor
SNEAK = ['D3', 'F3', 'A3', 'F3', 'E3', 'G3', 'Bb3', 'G3', 'D3', 'F3', 'A3', 'C4', 'Bb3', 'A3', 'G3', 'E3']
for k in range(32):
    t = 14.4 + k * .245
    if t > 22.0: break
    put('strings', nt('cellos_pizz', SNEAK[k % 16], .25, .55), t, .75, -.2)
    if k % 4 == 2: put('strings', nt('violins_pizz', 'D5' if k % 8 == 2 else 'C#5', .2, .4), t, .45, .25)
    if k % 2 == 0: put('drums', S.hit('woodblock', 'a', .25), t, .25, .3)
for o, p in [(0, 'A4'), (.49, 'Bb4'), (.98, 'A4'), (1.96, 'F4'), (2.45, 'E4')]: put('wind', nt('clarinet_stac', p, .2, .45), 17.6 + o, .45, .1)
put('wind', nt('bassoon', 'D2', 1.6, .5), 20.0, .45)   # the head over the edge

# 5. the geese (22.2-27.9): waddle, then a tremolo rise and silence before the HONK
WAD = ['D3', 'F#3', 'A3', 'F#3', 'G3', 'B3', 'A3', 'F#3']
for k in range(12):
    t = 22.25 + k * .23
    put('wind', nt('bassoon_stac', WAD[k % 8], .18, .55), t, .55, -.1)
    if k % 2: put('strings', nt('violins_pizz', 'D5', .15, .35), t, .35, .2)
put('keys', nt('glockenspiel', 'A6', .4, .45), 24.9, .45, .3)   # one goose notices
for k in range(7): put('strings', nt('violins_trem', ['A3', 'Bb3', 'B3', 'C4', 'C#4', 'D4', 'D#4'][k], .27, .35 + k * .06), 26.0 + k * .26, .5, .15)
put('drums', S.hit('snare', 'roll', .45), 26.2, .35, .1)

# 6. alarm (27.9-31.75)
put('drums', S.hit('crash', None, .9), HONK, .75, .1); put('drums', S.hit('timpani', 'drum2', 1.0), HONK, .9)
put('brass', S.chord('trumpet', ['D4', 'F#4', 'A4'], .5, .7), HONK, .5)
for k in range(12):
    t = 28.3 + k * .3
    put('brass', nt('trumpet_stac', ['A4', 'D5'][k % 2], .15, .55), t, .4, -.1)
    put('drums', S.hit('snare', 'on', .4), t, .35, .1)
    put('strings', nt('contrabass_pizz', ['D2', 'A1'][k % 2], .3, .6), t, .7, -.2)

# 7. the charge (31.75-36.1)
for k in range(9):
    t = 31.75 + k * .3
    if t > BASH - .05: break
    put('drums', S.hit('toms', None, .6 + k * .04), t, .7); put('drums', S.hit('snare', 'on', .5), t + .15, .4, .1)
put('brass', S.chord('horn', ['D3', 'A3', 'D4'], 1.2, .6), 31.75, .55, -.1); put('brass', S.chord('horn', ['F3', 'C4', 'F4'], 1.2, .65), 32.95, .55, -.1)
put('strings', S.chord('violins_trem', ['A4', 'D5'], 1.4, .55), 33.0, .45, .2)
put('drums', S.hit('crash', None, 1.0), BASH, .8); put('drums', S.hit('timpani', 'drum1', 1.0), BASH, 1.0); put('drums', S.hit('bass_drum', None, .9), BASH, .7)
put('brass', S.chord('trombone', ['D2', 'A2', 'D3'], .6, .8), BASH, .6)
for k, p in enumerate(['A5', 'G5', 'F5', 'E5', 'D5', 'C5', 'Bb4', 'A4']): put('keys', nt('xylophone', p, .12, .5), BASH + .3 + k * .07, .45, .3)   # the fall

# 8. fanfare in D major (36.1-42.6)
FAN = [(0, 'D5', .3), (.3, 'D5', .15), (.45, 'D5', .15), (.6, 'F#5', .3), (.9, 'A5', .6), (1.5, 'F#5', .3), (1.8, 'A5', .9)]
for o, p, d in FAN: put('brass', nt('trumpet', p, d, .6), 36.2 + o, .5, -.1)
put('brass', S.chord('horn', ['D3', 'F#3', 'A3'], 2.2, .55), 36.1, .5, .1); put('drums', S.hit('crash', None, .7), 36.1, .55)
for k in range(10):
    t = 36.1 + k * .4
    put('drums', S.hit('snare', 'on', .4), t, .35, .1); put('strings', nt('contrabass_pizz', ['D2', 'A1', 'G1', 'A1'][k % 4], .3, .6), t, .7, -.2)
put('brass', S.chord('horn', ['G2', 'D3', 'B3'], 1.6, .5), 38.3, .5, .1); put('keys', nt('glockenspiel', 'F#6', .4, .5), 38.4, .5, .3)
put('brass', S.chord('trumpet', ['A4', 'D5', 'F#5'], 1.8, .6), 40.15, .5); put('brass', S.chord('horn', ['D3', 'A3', 'D4', 'F#4'], 2.3, .6), 40.15, .6)
put('drums', S.hit('timpani', 'drum2', .8), 40.15, .8); put('drums', S.hit('crash', None, .6), 40.15, .5)
put('keys', nt('glockenspiel', 'D7', .6, .55), 41.2, .55, .3)

for k in STEMS: buf[k] = S.room(buf[k], size=.4, mix=.2, damp=.5)
mix = sum(buf[k] for k in STEMS)
mix *= .84 / float(np.quantile(np.abs(mix), .9999))
if float(np.abs(mix).max()) > .89: mix = np.stack([limit(mix[:, 0], .89), limit(mix[:, 1], .89)], 1).astype(np.float32)
fade = int(.6 * SR); mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
sf.write(os.path.join(HERE, 'score.wav'), mix, SR, subtype='PCM_24')
inst = ['harp', 'cellos', 'horn', 'bassoon_stac', 'xylophone', 'toms', 'frame_drum', 'trombone', 'timpani', 'tuba', 'violins', 'oboe', 'cellos_pizz', 'violins_pizz',
        'woodblock', 'clarinet_stac', 'bassoon', 'glockenspiel', 'violins_trem', 'snare', 'crash', 'trumpet', 'trumpet_stac', 'contrabass_pizz', 'bass_drum']
json.dump({'dur': DUR, 'credits': S.credits(inst)}, open(os.path.join(HERE, 'score.json'), 'w'), indent=1)
print('score.wav', DUR, 's  peak', round(float(np.abs(mix).max()), 3))
