"""Original score for "The Man Who Sold the Eiffel Tower": a sly Paris musette waltz in D minor (accordion, nylon guitar, pizzicato bass) that
sneaks, swells with greed and breaks into a galop for the getaways. Sections follow main.js (times from voice/dur.json):
sneaky waltz (0-l5) · secret meeting, low clarinet (l5-l6) · greed flourish (l6-l7) · payment (l8) · getaway galop (l9-shame) · sad accordion (shame-l10) ·
waltz again (l10-cops) · police chase galop (cops-l11) · cheeky tag (l11-end).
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
SHAME, COPS = L[9] + 2.5, L[10] + 2.4
STEMS = ['lead', 'strings', 'keys', 'drums']
buf = {k: np.zeros((N, 2), np.float32) for k in STEMS}
def put(stem, x, t, gain=1.0, pan=0.0): add(buf[stem], np.asarray(x, np.float32), max(0.0, t), gain, pan)
def nt(inst, p, d, v=.6): return S.note(inst, p, d, v)
S.seed(1925)
B = .22   # waltz beat
MEL = ['A4', 'D5', 'F5', 'E5', 'D5', 'C#5', 'D5', 'A4', 'Bb4', 'G4', 'Bb4', 'D5', 'C#5', 'E5', 'A5', 'G5', 'F5', 'E5']
CH = [['D4', 'F4', 'A4'], ['D4', 'F4', 'A4'], ['G3', 'Bb3', 'D4'], ['A3', 'C#4', 'E4'], ['A3', 'C#4', 'G4'], ['D4', 'F4', 'A4']]
BAS = ['D2', 'D2', 'G2', 'A2', 'A2', 'D2']
def waltz(t0, t1, lead='accordion', v=.5, g=.38):
    k, t = 0, t0
    while t < t1 - .05:
        bar = (k // 3) % 6
        if k % 3 == 0: put('strings', nt('cellos_pizz', BAS[bar], .3, .6), t, .5, -.15)
        else: put('strings', S.chord('guitar_nylon', CH[bar], .2, .45), t, .3, .2)
        put('lead', nt(lead, MEL[k % 18], B * .95, v), t, g, .1)
        k += 1; t += B
def galop(t0, t1, g=.35):
    k, t = 0, t0
    while t < t1 - .05:
        put('lead', nt('accordion', ['D5', 'F5', 'A5', 'F5', 'E5', 'G5', 'A5', 'C#5'][k % 8], .1, .6), t, g)
        put('drums', S.hit('snare', None, .5 if k % 2 else .3), t, .25)
        if k % 2 == 0: put('strings', nt('cellos_pizz', ['D2', 'A2'][(k // 2) % 2], .2, .6), t, .45)
        k += 1; t += .15
waltz(.05, L[5] - .1)
put('keys', nt('glockenspiel', 'A6', .6, .55), 2.9, .4)   # SOLD! ding
# secret meeting: low clarinet tiptoes over pizzicato
t, k = L[5], 0
while t < L[6] - .05:
    put('strings', nt('cellos_pizz', ['D2', 'A1', 'D2', 'F2'][k % 4], .25, .55), t, .45)
    if k % 2 == 0: put('lead', nt('clarinet', ['D4', 'F4', 'E4', 'C#4'][(k // 2) % 4], .4, .45), t, .35)
    k += 1; t += .3
# greed: rising harp + glock flourish, then the waltz brighter
for k, p in enumerate(['D5', 'F5', 'A5', 'D6', 'F6', 'A6']): put('keys', nt('harp', p, .6, .55), L[6] + 2.4 + k * .06, .35)
waltz(L[6] + .1, L[9] - .1, 'accordion', .55, .4)
for k, p in enumerate(['A5', 'D6']): put('keys', nt('glockenspiel', p, .4, .55), L[8] + .5 + k * 1.3, .35)
galop(L[9], SHAME)
# shame: slow, sad accordion
for k, p in enumerate(['F4', 'E4', 'D4', 'C#4', 'D4']): put('lead', nt('accordion', p, .6, .4), SHAME + .1 + k * .55, .35)
put('strings', nt('cellos', 'D2', L[10] - SHAME, .4), SHAME, .25)
waltz(L[10] + .05, COPS - .05, 'accordion', .5, .36)
put('drums', S.hit('crash', None, .55), COPS, .35); galop(COPS + .1, L[11] - .1, .4)
# cheeky tag
for k, p in enumerate(['A4', 'D5', 'F5', 'A5']): put('lead', nt('accordion', p, .18 if k < 3 else .7, .55), L[11] + .1 + k * .2, .4)
put('keys', nt('glockenspiel', 'D7', .6, .5), L[11] + .9, .35); put('strings', nt('cellos_pizz', 'D2', .3, .6), L[11] + .7, .5)
for k in STEMS: buf[k] = S.room(buf[k], size=.3, mix=.15, damp=.5)
mix = sum(buf[k] for k in STEMS)
mix *= .84 / float(np.quantile(np.abs(mix), .9999))
if float(np.abs(mix).max()) > .89: mix = np.stack([limit(mix[:, 0], .89), limit(mix[:, 1], .89)], 1).astype(np.float32)
fade = int(.4 * SR); mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
sf.write(os.path.join(HERE, 'score.wav'), mix, SR, subtype='PCM_24')
inst = ['accordion', 'guitar_nylon', 'cellos_pizz', 'glockenspiel', 'clarinet', 'harp', 'snare', 'cellos', 'crash']
json.dump({'dur': DUR, 'credits': S.credits(inst)}, open(os.path.join(HERE, 'score.json'), 'w'), indent=1)
print('score.wav', DUR, 's  peak', round(float(np.abs(mix).max()), 3))
