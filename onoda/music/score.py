"""Original score for "The Soldier Who Fought for 29 Years" (Hiroo Onoda): D in-sen (D Eb G A C) koto over a low drone and a
layered taiko (gran cassa + low toms). It stays unresolved (the open loop) and only lands on D major at the payoff.
Sections (times from voice/dur.json): tense hook, taiko pulse (0-l3) · island march (l3-l5) · leaflets, high strings (l5-l6) ·
TRICK stab · years ticking (l7-l8) · lighter koto for Suzuki (l8-l10) · NO stab · memory harp (l11) · long build (l12) →
D major + bells on "over" · tag (l13).
Instruments: core/audio/sampler.py (VSCO 2 CE / VCSL, CC0) + core/audio/pluck.py (koto, synthesised). Output: music/score.wav, score.json."""
import os, sys, json
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ.get('LIB', os.path.expanduser('~/lemo-opuscar'))
sys.path.insert(0, LIB)
from core.audio import sampler as S      # noqa: E402
from core.audio import pluck as PL       # noqa: E402
from core.audio.sfx import SR, add, limit  # noqa: E402
D = json.load(open(os.path.join(HERE, '..', 'voice', 'dur.json'))); W = json.load(open(os.path.join(HERE, '..', 'voice', 'words.json')))
L = {}; t = .1
for k in D: L[int(k[1:])] = t; t += D[k] + .15
w = lambda k, i: L[k] + W['l%d' % k][i][1]
DUR = round(L[15] + D['l15'] + .5, 2); N = int(round(DUR * SR))
TRICK, NO, CLOSE, STOP = w(6, 8), w(10, 5) + .3, w(14, 9), L[14]
STEMS = ['lead', 'strings', 'keys', 'drums']
buf = {k: np.zeros((N, 2), np.float32) for k in STEMS}
def put(stem, x, t, gain=1.0, pan=0.0):
    if t < DUR: add(buf[stem], np.asarray(x, np.float32), max(0.0, t), gain, pan)
def nt(inst, p, d, v=.6, **kw): return S.note(inst, p, d, v, **kw)
def koto(p, d=1.2, v=.6, **kw): return PL.pluck('koto', p, d, v, **kw)
S.seed(1974)
def taiko(t, v=.7):
    put('drums', S.hit('gran_cassa', None, v), t, .55); put('drums', S.hit('toms', None, v * .8), t, .3)
INSEN = ['D4', 'Eb4', 'G4', 'A4', 'C5', 'D5']
MOTIF = [5, 3, 2, 0, 1, 0, 2, 3]   # indices into INSEN

# hook: a hit on frame 0, drone + taiko heartbeat + the koto motif
taiko(0, 1.0); put('drums', S.hit('gong', None, .6), 0, .35); put('strings', nt('cellos_spic', 'D2', .3, .9), 0, .5)
put('strings', nt('cellos', 'D2', L[3] + .2, .5, attack=.4), 0, .35)
put('strings', nt('contrabass', 'D2', L[3], .45, attack=.4), 0, .25)
for k in range(int(L[3] / .6)): taiko(.05 + k * .6, .75 if k % 4 == 0 else .45)
for k, i in enumerate(MOTIF): put('lead', koto(INSEN[i], 1.4, .7), .3 + k * .6, .5, .15)
for k in range(int((L[3] - .1) / .3)): put('drums', S.hit('woodblock', None, .3), .1 + k * .3, .12, -.3)   # the years tick
# island 1944: march on snare, koto in octaves, low brass-like cellos
t = L[3]; k = 0
while t < L[5] - .1:
    put('drums', S.hit('snare', None, .45 if k % 2 else .25), t, .2)
    if k % 4 == 0: taiko(t, .6)
    if k % 2 == 0: put('lead', koto(INSEN[MOTIF[(k // 2) % 8]], .9, .6), t, .4, .2)
    k += 1; t += .3
put('strings', nt('cellos', 'G2', L[4] - L[3], .5, attack=.3), L[3], .3)
taiko(L[4] - .05, 1.0); put('drums', S.hit('gong', None, .7), L[4] - .05, .4)   # NEVER SURRENDER
# leaflets: high shimmering strings + harp drift
put('strings', nt('violins_trem', 'A5', L[6] - L[5], .35, attack=.5), L[5], .2)
for k, p in enumerate(['D6', 'C6', 'A5', 'G5', 'Eb5', 'D5', 'C5', 'A4']): put('keys', nt('harp', p, 1.0, .45), L[5] + 1.6 + k * .3, .3, .3 - k * .08)
# he reads… TRICK
put('strings', nt('cellos', 'D2', TRICK - L[6], .4, attack=.3), L[6], .3)
taiko(TRICK, 1.0); put('strings', nt('cellos_spic', 'D3', .3, .9), TRICK, .5); put('strings', nt('violins_spic', 'Eb5', .3, .8), TRICK, .35)
# years: clock pulse speeding up, koto motif lower, dark drone
put('strings', nt('contrabass', 'D2', L[8] - L[7], .45, attack=.3), L[7], .3)
t, dt = L[7], .4
while t < L[8] - .1: put('drums', S.hit('woodblock', None, .4), t, .2, .2); dt = max(.18, dt * .94); t += dt
for k, i in enumerate(MOTIF[:6]): put('lead', koto(INSEN[i].replace('4', '3').replace('5', '4'), 1.0, .55), L[7] + k * .5, .4)
# 'choosing his orders over going home': a lone flute over a cello, sad
put('lead', nt('flute', 'D5', 1.0, .45, attack=.2), w(7, 8), .3); put('lead', nt('flute', 'C5', 1.2, .4), w(7, 8) + 1.0, .3); put('lead', nt('flute', 'A4', 1.6, .4), w(7, 8) + 2.2, .3)
put('strings', nt('cellos', 'G2', L[8] - w(7, 8), .45, attack=.4), w(7, 8), .3)
# 1974: lighter, curious koto (still unresolved), pizzicato walk
t = L[8]; k = 0
LIGHT = ['A4', 'C5', 'D5', 'G4', 'A4', 'D5', 'C5', 'A4']
while t < L[10] - .1:
    put('lead', koto(LIGHT[k % 8], .8, .55), t, .4, .15)
    if k % 2 == 0: put('strings', nt('cellos_pizz', ['D2', 'G2', 'A2', 'D2'][(k // 2) % 4], .3, .55), t, .4)
    k += 1; t += .36
for tt in (w(9, 9), w(9, 11), w(9, 14)): put('keys', nt('glockenspiel', 'A6', .4, .5), tt, .3)
# found him → NO
put('strings', nt('violins', 'A4', NO - L[10], .35, attack=.4), L[10], .2); taiko(w(10, 1), .8)
taiko(NO, 1.0); put('strings', nt('cellos_spic', 'D2', .3, .9), NO, .5); put('drums', S.hit('gong', None, .6), NO, .3)
put('strings', nt('cellos', 'Eb2', L[11] - NO, .4, attack=.2), NO, .25)
# memory: soft harp + flute
for k, p in enumerate(['D5', 'A4', 'G4', 'Eb4', 'D4']): put('keys', nt('harp', p, 1.2, .45), L[11] + k * .5, .35)
put('lead', nt('flute', 'A4', 2.2, .4, attack=.3), L[11] + .4, .25)
# the build (l12-l13): heartbeat taiko quickens, tremolo strings climb, then SILENCE before "Stop fighting."
put('strings', nt('cellos', 'D2', STOP - L[12] - .5, .45, attack=2.0), L[12], .35)
for k, p in enumerate(['A4', 'Bb4', 'C5', 'D5']): put('strings', nt('violins_trem', p, (STOP - L[12] - .5) / 4 + .2, .3 + k * .07, attack=.3), L[12] + k * (STOP - L[12] - .5) / 4, .2)
t, dt = L[12], .75
while t < STOP - .6:
    taiko(t, .35 + .5 * (t - L[12]) / (STOP - L[12])); put('drums', S.hit('gran_cassa', None, .4), t + .18, .3); dt = max(.28, dt * .93); t += dt
for k, i in enumerate(MOTIF[:5]): put('lead', koto(INSEN[i], 1.0, .5), L[13] + k * .6, .3)
# STOP: one hit, then D major lands on "over"
taiko(STOP, 1.0); put('strings', nt('cellos_spic', 'D2', .3, .9), STOP, .5)
put('strings', nt('cellos', 'A2', CLOSE - STOP, .4, attack=.8), STOP + .1, .3)
for p in ['D3', 'F#3', 'A3', 'D4']: put('strings', nt('cellos', p, 3.0, .55, attack=.05), CLOSE, .28)
for p in ['D5', 'F#5', 'A5']: put('strings', nt('violins', p, 3.0, .5, attack=.05), CLOSE, .2)
put('drums', S.hit('gong', None, .8), CLOSE, .45); taiko(CLOSE, 1.0)
for k, p in enumerate(['D6', 'F#6', 'A6', 'D7']): put('keys', nt('tubular_bells' if k == 0 else 'glockenspiel', p, 2.0, .5), CLOSE + .05 + k * .15, .3)
# the question (l15): koto motif left hanging on Eb, unresolved
for k, p in enumerate(['D5', 'C5', 'A4', 'G4', 'Eb4']): put('lead', koto(p, 1.6 if k == 4 else .9, .5), L[15] + .2 + k * .45, .35)
put('strings', nt('cellos', 'D2', DUR - L[15], .35, attack=.5), L[15], .25)
for k in STEMS: buf[k] = S.room(buf[k], size=.4, mix=.2, damp=.5)
mix = sum(buf[k] for k in STEMS)
mix *= .84 / float(np.quantile(np.abs(mix), .9999))
if float(np.abs(mix).max()) > .89: mix = np.stack([limit(mix[:, 0], .89), limit(mix[:, 1], .89)], 1).astype(np.float32)
fade = int(.6 * SR); mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
sf.write(os.path.join(HERE, 'score.wav'), mix, SR, subtype='PCM_24')
inst = ['cellos', 'contrabass', 'gran_cassa', 'toms', 'woodblock', 'snare', 'gong', 'violins_trem', 'harp', 'cellos_spic', 'violins_spic',
        'cellos_pizz', 'glockenspiel', 'violins', 'flute', 'tubular_bells']
json.dump({'dur': DUR, 'credits': S.credits(inst) + ['Koto: physically modelled (core/audio/pluck.py), no licence needed']}, open(os.path.join(HERE, 'score.json'), 'w'), indent=1)
print('score.wav', DUR, 's  peak', round(float(np.abs(mix).max()), 3))
