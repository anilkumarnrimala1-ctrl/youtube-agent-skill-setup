"""Original score for "The Mpemba effect" (30 s): kitchen bounce (pizz + marimba) · the laugh (trombone wah, xylophone) ·
"just wait" (timpani roll) · the wait (woodblock clock) · reveal stinger (glock + timpani + crash) · the teacher sinks (tuba) ·
victory (marimba tune + strings) · the opening bounce again, cut on the upbeat so it loops."""
import os, sys
import numpy as np, soundfile as sf
LIB = os.environ.get('LIB', os.path.expanduser('~/lemo-opuscar')); sys.path.insert(0, LIB)
from core.audio import sampler as S       # noqa: E402
from core.audio.sfx import SR, add, limit  # noqa: E402
DUR = 30.0; N = int(DUR * SR); buf = np.zeros((N, 2), np.float32)
def put(x, t, g=1.0, pan=0.0): add(buf, np.asarray(x, np.float32), max(0.0, t), g, pan)
def nt(i, p, d, v=.6): return S.note(i, p, d, v)
S.seed(1963); B = 60 / 112; E = B / 2
BASS = ['C3', 'G2', 'A2', 'E2', 'F2', 'C3', 'G2', 'G2']; TUNE = ['E5', 'G5', 'C6', 'G5', 'A5', 'G5', 'E5', 'D5', 'E5', 'G5', 'A5', 'C6', 'B5', 'G5', 'D5', 'G5']
def bounce(t0, t1, tune=True, g=1.0):
    k, t = 0, t0
    while t < t1 - .05:
        if k % 2 == 0: put(nt('contrabass_pizz', BASS[(k // 4) % 8], .3, .7), t, .55 * g)
        else: put(nt('violins_pizz', BASS[(k // 4) % 8].replace('3', '4').replace('2', '4'), .2, .5), t, .3 * g, .3)
        if tune: put(nt('marimba', TUNE[k % 16], .3, .55), t, .5 * g, -.2)
        k += 1; t += E
bounce(0, 7.0)
for i, p in enumerate(['G3', 'F#3', 'F3', 'E3']): put(nt('trombone', p, .55 if i < 3 else 1.2, .6), 7.2 + i * .6, .5)   # the laugh: wah wah wah waaah
for i in range(12): put(nt('xylophone', ['C6', 'E6', 'G6', 'E6'][i % 4], .1, .5), 8.6 + i * .15, .35, .3)
put(nt('timpani', 'G2', 2.4, .35), 10.5, .5); put(nt('violins_trem', 'G4', 2.4, .35), 10.5, .3)
for i in range(7): put(nt('woodblock', 'C5', .1, .7 if i % 2 == 0 else .45), 13.0 + i * .5, .45)   # tick, tock
for i in range(7): put(nt('cellos_pizz', ['C3', 'C3', 'D3', 'D#3', 'E3', 'F3', 'F#3'][i], .3, .5), 13.0 + i * .5, .4)
put(nt('timpani', 'G2', 1.0, .9), 16.5, .8); put(nt('crash', 'C4', 2.0, .6), 16.5, .35)
for i, p in enumerate(['C6', 'E6', 'G6', 'C7', 'G6', 'E6']): put(nt('glockenspiel', p, .4, .55), 16.5 + i * .12, .45, -.2)
for i, p in enumerate(['C3', 'B2', 'A#2', 'A2']): put(nt('tuba', p, .45 if i < 3 else 1.0, .6), 19.0 + i * .45, .55)    # the teacher sinks
bounce(21.0, 26.5, g=1.1); put(nt('violins', 'C5', 2.6, .45), 21.0, .25, .25); put(nt('violins', 'A4', 2.6, .45), 23.7, .25, .25)
bounce(26.5, 30.0)
out = limit(buf * 0.9); sf.write('score.wav', out, SR); print('score ok', out.shape[0] / SR)
