"""sound.py (pool-jump): original comic score + synthesised foley for the 11 s "Cannonball" skit -> out/mix.wav.
Times match the skit in main.js (walk 0-1.9, bounces, launch 3.95, entry 5.25, soak 5.95, pop-up 7.0, cards 8.6)."""
import os, sys, numpy as np, soundfile as sf
LIB = os.environ.get('LIB', os.path.expanduser('~/lemo-opuscar')); sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR, add, limit, t_, bp, lp, hp, norm, thump, whoosh, pop, step
HERE = os.path.dirname(os.path.abspath(__file__)); DUR = 11.0; N = int(DUR * SR)
R = np.random.default_rng(42); nz = lambda d: R.standard_normal(len(t_(d)))
MUS = np.zeros((N, 2), np.float32); FX = np.zeros((N, 2), np.float32)
m = lambda x, t, g=1, p=0: add(MUS, np.asarray(x, np.float32), t, g, p) if t < DUR else None
f = lambda x, t, g=1, p=0: add(FX, np.asarray(x, np.float32), t, g, p) if t < DUR else None
# ---- music: bouncy pizzicato + xylophone in F major until the jump; silence on the splash; a sad bassoon "wah-wah" on the scores ----
B = .3; bass = ['F2', 'C3', 'D2', 'C3']; mel = ['A4', 'C5', 'F5', 'C5', 'D5', 'C5', 'A4', 'G4']
for k in range(int(3.9 / B)):
    t = .05 + k * B; m(S.note('cellos_pizz', bass[(k // 2) % 4], .3, .7), t, .55, -.2)
    if k % 2 == 1: m(S.note('xylophone', mel[(k // 2) % 8], .2, .55), t, .32, .25)
for i, p in enumerate(['C5', 'D5', 'E5', 'F5', 'G5', 'A5']): m(S.note('xylophone', p, .15, .6), 3.95 + i * .07, .3, .2)   # run up on the launch
m(S.note('violins_trem', 'C6', 1.2, .35, attack=.4), 4.0, .12)                                                         # held tension in the air
for i, p in enumerate(['E3', 'Eb3', 'D3', 'Db3']): m(S.note('bassoon_stac', p, .35 if i < 3 else 1.0, .7), 8.65 + i * .38, .6)   # wah wah wah waaah
m(S.note('cellos_pizz', 'F2', .3, .6), 7.0, .4); m(S.note('xylophone', 'F5', .2, .6), 7.7, .3)
# ---- foley ----
for k in range(4): f(step(.6), .35 + k * .42, .35)                                   # steps on the board
for tb in (2.97, 3.62): f(norm(np.sin(2 * np.pi * np.cumsum(140 + 120 * np.sin(2 * np.pi * 7 * t_(.45)) * np.exp(-t_(.45) * 5)) / SR) * np.exp(-t_(.45) * 5)), tb, .4)   # board boings
f(thump(.8, 90), 3.95, .5); f(whoosh(1.2, 1.0), 3.95, .45)
sp = norm(lp(nz(1.6), 2500) * np.exp(-t_(1.6) * 3.2)) + norm(np.sin(2 * np.pi * 55 * t_(1.6)) * np.exp(-t_(1.6) * 6)) * .8   # the big splash
f(norm(sp), 5.25, 1.0)
rain = norm(bp(nz(1.0), 1500, 7000) * np.sin(np.pi * t_(1.0) / 1.0) ** .5); f(rain, 5.8, .55, .3)   # water raining onto the friends
for k in range(9): f(norm(np.sin(2 * np.pi * np.cumsum(np.linspace(900, 1700, len(t_(.06)))) / SR) * np.exp(-t_(.06) * 50)), 6.5 + k * .27 + R.random() * .08, .12, .4)   # drips
for tp in (.9, 6.5, 6.7, 7.7): f(pop(.8), tp, .3)
f(whoosh(.3, .8), 7.33, .35)                                                          # whip pan
f(norm(bp(nz(.6), 900, 3000) * np.exp(-t_(.6) * 6)), 7.0, .35)                     # he surfaces
for tc in (8.62, 8.87): f(norm(bp(nz(.12), 1500, 6000) * np.exp(-t_(.12) * 30)), tc, .35)   # score cards flip up
amb = norm(bp(nz(DUR), 300, 2500)) * .03; FX[:, 0] += amb[:N]; FX[:, 1] += amb[:N]  # outdoor air
mix = limit(MUS * .8 + FX)
os.makedirs(f'{HERE}/out', exist_ok=True); sf.write(f'{HERE}/out/mix.wav', mix, SR, subtype='PCM_24')
open(f'{HERE}/CREDITS', 'w').write('Music: original, written for this video. Instruments: ' + '; '.join(S.credits(['cellos_pizz', 'xylophone', 'violins_trem', 'bassoon_stac'])) + '\nSound effects: synthesised (lemo-opuscar core/audio/sfx.py).\nProps: Kenney Furniture Kit (CC0). Everything else built in code.\n')
print('mix.wav', DUR)
