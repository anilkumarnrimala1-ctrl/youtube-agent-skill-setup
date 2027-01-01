"""Original score for "Napoleon vs the Rabbits": a pompous Empire march in B-flat that falls apart. Sections follow main.js (times from voice/dur.json):
grand march hook (0-2.4) · panic sting (2.4-l2) · the meadow, fife + snare march (l2-l3) · Berthier's proud fanfare (l3-l4) · cages open, tension roll (l4-l5) ·
the bunnies hop out, pizzicato + xylophone (l5-l7) · swarm chaos (l7-l9) · retreat gallop (l9-l11) · deflated tag (l11-end).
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
STEMS = ['wind', 'brass', 'strings', 'keys', 'drums']
buf = {k: np.zeros((N, 2), np.float32) for k in STEMS}
def put(stem, x, t, gain=1.0, pan=0.0): add(buf[stem], np.asarray(x, np.float32), max(0.0, t), gain, pan)
def nt(inst, p, d, v=.6): return S.note(inst, p, d, v)
S.seed(1807)
B = .3
MARCH = ['F5', 'F5', 'Bb5', 'F5', 'D5', 'F5', 'Bb4', 'D5', 'Eb5', 'G5', 'F5', 'Eb5', 'D5', 'C5', 'Bb4', 'F4']
def march(t0, t1, lead='piccolo', v=.55, gain=.45, brass=True):
    k, t = 0, t0
    while t < t1 - .05:
        put('wind', nt(lead, MARCH[k % 16], B * .8, v), t, gain, .15)
        put('drums', S.hit('snare', None, .6 if k % 2 == 0 else .35), t, .35, -.05)
        if brass and k % 2 == 0: put('brass', nt('tuba_stac', ['Bb1', 'F2'][(k // 2) % 2], B, .6), t, .55, -.1)
        if brass and k % 4 == 2: put('brass', S.chord('trumpet_stac', ['Bb4', 'D5', 'F5'], .2, .5), t, .3)
        k += 1; t += B
# hook: grand chord, then the panic sting
put('brass', S.chord('trumpet', ['Bb4', 'D5', 'F5'], 1.4, .6), .2, .5); put('brass', S.chord('horn', ['Bb3', 'F4'], 1.4, .55), .2, .4)
put('drums', S.hit('timpani', None, .7), .2, .5); put('drums', S.hit('crash', None, .5), .2, .3)
put('strings', nt('violins_trem', 'E5', 2.0, .55), 2.4, .4); put('brass', nt('trombone', 'E2', .8, .6), 2.45, .45)
for k in range(10): put('keys', nt('xylophone', ['C6', 'E6', 'G6', 'C7'][k % 4], .1, .55), 2.5 + k * .18, .3, .3)
# the meadow: fife and drum march
march(L[2] + .1, L[3] - .1, 'piccolo', .5, .4)
# Berthier's proud fanfare
for k, p in enumerate(['Bb4', 'D5', 'F5', 'Bb5']): put('brass', nt('trumpet', p, .35 if k < 3 else 1.0, .6), L[3] + .2 + k * .32, .45)
march(L[3] + 1.6, L[4] - .1, 'flute', .5, .35, brass=False)
# cages open: snare roll + rising strings
put('drums', S.hit('snare', 'roll', .5), L[4], .4); put('strings', nt('violins_trem', 'F4', L[5] - L[4], .45), L[4], .35)
put('strings', nt('cellos', 'Bb2', L[5] - L[4], .5), L[4], .35)
# the bunnies come: bouncy pizzicato + xylophone hops
t = L[5]; k = 0
while t < L[7] - .1:
    put('strings', nt('violins_pizz', ['Bb4', 'D5', 'F5', 'D5', 'C5', 'Eb5', 'G5', 'Eb5'][k % 8], .2, .6), t, .45, .2)
    put('strings', nt('cellos_pizz', ['Bb2', 'F2'][(k // 2) % 2], .25, .55), t, .4, -.2)
    if k % 2: put('keys', nt('xylophone', ['F6', 'Bb6', 'D7'][k % 3], .1, .5), t, .25, .3)
    k += 1; t += .2
put('wind', nt('bassoon', 'Bb2', .5, .5), L[6] + .3, .45); put('wind', nt('bassoon', 'A2', .7, .5), L[6] + .8, .45)   # Berthier: uh-oh
# the swarm: frantic march, too fast, out of tune
B = .19; march(L[7], L[9] - .05, 'piccolo', .6, .45)
put('wind', nt('clarinet', 'E5', .6, .5), L[8] + 1.5, .35)
# retreat gallop
t = L[9]; k = 0
while t < L[11] - .1:
    put('brass', nt('trumpet_stac', ['F5', 'F5', 'F5', 'Bb5', 'F5', 'D5'][k % 6], .12, .6), t, .35)
    put('drums', S.hit('snare', None, .5), t, .3); put('drums', S.hit('woodblock', None, .5), t + .09, .25, .3)
    if k % 3 == 0: put('brass', nt('tuba_stac', 'Bb1', .2, .6), t, .5)
    k += 1; t += .18
put('drums', S.hit('crash', None, .6), L[10] + .5, .4)
# deflated tag
for k, p in enumerate(['D3', 'C#3', 'C3', 'B2']): put('brass', nt('trombone', p, .4 if k < 3 else 1.1, .5), L[11] + k * .35, .45, -.1)
put('keys', nt('glockenspiel', 'F6', .5, .5), L[11] + 1.6, .4)
for k in STEMS: buf[k] = S.room(buf[k], size=.3, mix=.15, damp=.5)
mix = sum(buf[k] for k in STEMS)
mix *= .84 / float(np.quantile(np.abs(mix), .9999))
if float(np.abs(mix).max()) > .89: mix = np.stack([limit(mix[:, 0], .89), limit(mix[:, 1], .89)], 1).astype(np.float32)
fade = int(.4 * SR); mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
sf.write(os.path.join(HERE, 'score.wav'), mix, SR, subtype='PCM_24')
inst = ['piccolo', 'flute', 'snare', 'tuba_stac', 'trumpet_stac', 'trumpet', 'horn', 'timpani', 'crash', 'violins_trem', 'trombone', 'xylophone', 'cellos', 'violins_pizz', 'cellos_pizz', 'bassoon', 'clarinet', 'woodblock', 'glockenspiel']
json.dump({'dur': DUR, 'credits': S.credits(inst)}, open(os.path.join(HERE, 'score.json'), 'w'), indent=1)
print('score.wav', DUR, 's  peak', round(float(np.abs(mix).max()), 3))
