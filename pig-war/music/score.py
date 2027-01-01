"""Original score for "The Pig War": a frontier hoedown in G that turns into a standoff. Sections follow main.js (times from voice/dur.json):
hoedown hook (0-l2) · potato patch, harmonica tune (l2-l3) · BANG stop + sad sting (l3-l4) · grumbling bassoons (l4-l5) · US march (l5-l6) ·
warships, tremolo tension (l6-l8) · "don't fire first" sting (l8) · sleepy lullaby, twelve years (l9-l10) · harp + glockenspiel tag for the pig angel (l10-end).
Instruments: core/audio/sampler.py (VSCO 2 CE / VCSL, CC0). Output: music/score.wav, music/score.json."""
import os, sys, json
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ.get('LIB', os.path.expanduser('~/lemo-opuscar'))
sys.path.insert(0, LIB)
from core.audio import sampler as S      # noqa: E402
from core.audio.sfx import SR, add, limit  # noqa: E402
D = json.load(open(os.path.join(HERE, '..', 'voice', 'dur.json'))); L = {}; t = .3
for k in D: L[int(k[1:])] = t; t += D[k] + .3
DUR = round(L[11] + D['l11'] + .5, 2); N = int(round(DUR * SR))
STEMS = ['lead', 'brass', 'strings', 'keys', 'drums']
buf = {k: np.zeros((N, 2), np.float32) for k in STEMS}
def put(stem, x, t, gain=1.0, pan=0.0): add(buf[stem], np.asarray(x, np.float32), max(0.0, t), gain, pan)
def nt(inst, p, d, v=.6): return S.note(inst, p, d, v)
S.seed(1859)
B = .25
TUNE = ['G4', 'B4', 'D5', 'B4', 'C5', 'E5', 'D5', 'B4', 'A4', 'C5', 'B4', 'G4', 'A4', 'F#4', 'G4', 'D4']
CH = [['G3', 'B3', 'D4'], ['C4', 'E4', 'G4'], ['D4', 'F#4', 'A4'], ['G3', 'B3', 'D4']]
BASS = ['G1', 'C2', 'D2', 'G1']
def hoedown(t0, t1, lead='harmonica', v=.55, g=.4):
    k, t = 0, t0
    while t < t1 - .05:
        bar = (k // 4) % 4
        put('lead', nt(lead, TUNE[k % 16], B * .9, v), t, g, .15)
        if k % 2 == 0: put('brass', nt('tuba_stac', [BASS[bar], 'D2'][(k // 2) % 2], B, .6), t, .5, -.1)
        else: put('strings', S.chord('ukulele', CH[bar], .2, .5), t, .35, -.2)
        put('drums', S.hit('woodblock', None, .45 if k % 2 else .3), t, .2, .3)
        k += 1; t += B
hoedown(.1, L[2] - .1, 'harmonica', .6, .45)
hoedown(L[2] + .1, L[3] + .5, 'flute', .5, .35)
# BANG: everything stops, timpani hit and a sad trombone
put('drums', S.hit('timpani', None, .8), L[3] + .55, .55); put('drums', S.hit('crash', None, .5), L[3] + .55, .3)
for k, p in enumerate(['A3', 'G#3', 'G3', 'F#3']): put('brass', nt('trombone', p, .35 if k < 3 else 1.0, .5), L[3] + 1.3 + k * .3, .42)
# grumbling
for k, p in enumerate(['G2', 'Bb2', 'A2', 'G2', 'D2', 'Eb2']): put('lead', nt('bassoon', p, .3, .55), L[4] + .1 + k * .33, .45)
put('strings', nt('cellos', 'G2', L[5] - L[4], .45), L[4], .3)
# the US Army marches in
t, k = L[5] + .2, 0
while t < L[6] - .05:
    put('drums', S.hit('snare', None, .6 if k % 2 == 0 else .35), t, .35)
    if k % 2 == 0: put('brass', nt('tuba_stac', ['G1', 'D2'][(k // 2) % 2], .25, .6), t, .5)
    if k % 4 == 0: put('brass', S.chord('trumpet_stac', ['G4', 'B4', 'D5'], .2, .55), t, .35)
    k += 1; t += .26
# warships: tremolo tension, rising
put('strings', nt('violins_trem', 'D5', L[7] - L[6], .45), L[6], .35); put('strings', nt('violins_trem', 'Eb5', L[8] - L[7], .55), L[7], .38)
put('strings', nt('cellos', 'G2', L[8] - L[6], .5), L[6], .35); put('drums', S.hit('snare', 'roll', .45), L[7] + 1.5, .35)
for k in range(int((L[8] - L[6]) / .5)): put('drums', S.hit('timpani', None, .4 + .02 * k), L[6] + k * .5, .3)
# don't fire first
put('brass', S.chord('horn', ['G3', 'D4', 'G4'], .6, .65), L[8] + .3, .5); put('drums', S.hit('crash', None, .5), L[8] + .3, .3)
put('strings', nt('violins_trem', 'G5', L[9] - L[8] - .3, .5), L[8] + .8, .3)
# twelve sleepy years: slow lullaby
for k, p in enumerate(['D5', 'B4', 'G4', 'B4', 'A4', 'F#4', 'G4']):
    if L[9] + k * .55 < L[10] - .2: put('lead', nt('harmonica', p, .5, .4), L[9] + .1 + k * .55, .35)
for k in range(int((L[10] - L[9]) / .55)): put('strings', S.chord('guitar_nylon', CH[(k // 2) % 4], .5, .4), L[9] + k * .55, .3, -.2)
# pig angel
for k, p in enumerate(['G4', 'B4', 'D5', 'G5', 'B5', 'D6', 'G6']): put('keys', nt('harp', p, .8, .55), L[10] + 1.6 + k * .06, .35)
hoedown(L[11] - .2, DUR - .5, 'harmonica', .5, .35)
put('keys', nt('glockenspiel', 'G6', .8, .55), DUR - 1.0, .4)
for k in STEMS: buf[k] = S.room(buf[k], size=.3, mix=.15, damp=.5)
mix = sum(buf[k] for k in STEMS)
mix *= .84 / float(np.quantile(np.abs(mix), .9999))
if float(np.abs(mix).max()) > .89: mix = np.stack([limit(mix[:, 0], .89), limit(mix[:, 1], .89)], 1).astype(np.float32)
fade = int(.4 * SR); mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
sf.write(os.path.join(HERE, 'score.wav'), mix, SR, subtype='PCM_24')
inst = ['harmonica', 'flute', 'tuba_stac', 'ukulele', 'woodblock', 'timpani', 'crash', 'trombone', 'bassoon', 'cellos', 'snare', 'trumpet_stac', 'violins_trem', 'horn', 'guitar_nylon', 'harp', 'glockenspiel']
json.dump({'dur': DUR, 'credits': S.credits(inst)}, open(os.path.join(HERE, 'score.json'), 'w'), indent=1)
print('score.wav', DUR, 's  peak', round(float(np.abs(mix).max()), 3))
