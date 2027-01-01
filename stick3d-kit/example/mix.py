"""mix.py (geese-rome) — Kokoro voice + original score (ducked under the voice) + synthesised foley (events.json) → out/mix.wav.
Run after music/score.py and `node core/render/events.mjs <project>`."""
import os, sys, json, numpy as np, soundfile as sf, soxr
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ.get('LIB', '/root/lemo-opuscar')
sys.path.insert(0, os.path.join(LIB, 'core/audio'))
import sfx as X
from sfx import SR, t_, env_exp, bp, lp, hp, norm, add

R = np.random.default_rng(1769)
def nz(d): return R.standard_normal(len(t_(d)))
ev = json.load(open(os.path.join(HERE, 'events.json'))); DUR = ev['dur']; E = ev['ev']
N = int(round(DUR * SR)); FX = np.zeros((N, 2)); VO = np.zeros((N, 2))

def partials(fs, d, taus, amps):
    tt = t_(d); return sum(a * np.sin(2 * np.pi * f * tt + R.random() * 6) * np.exp(-tt / tau) for f, tau, a in zip(fs, taus, amps))
def sweep(f0, f1, d): tt = t_(d); f = f0 + (f1 - f0) * tt / d; return np.sin(2 * np.pi * np.cumsum(f) / SR)
def seq(clips, total):
    out = np.zeros(int(total * SR))
    for t0, c in clips: s0 = int(t0 * SR); n = max(0, min(len(c), len(out) - s0)); out[s0:s0 + n] += c[:n]
    return norm(out)
def bed(d, lo, hi, swell=0.0):
    tt = t_(d); x = bp(nz(d), lo, hi) * (1 + swell * np.sin(2 * np.pi * .25 * tt))
    return norm(x * np.minimum(1, tt / .4) * np.minimum(1, (d - tt) / .4))
def honk():   # a goose honk: nasal buzz with a pitch break, band-limited
    d = .32; tt = t_(d); f = 420 + 90 * np.sin(np.pi * tt / d) - 140 * (tt > .2) * (tt - .2) / .12
    ph = 2 * np.pi * np.cumsum(f * (1 + .02 * R.standard_normal(len(tt)))) / SR
    v = sum(np.sin(k * ph) / k ** .8 for k in range(1, 9)); v = np.tanh(2.2 * v)
    return norm(bp(v + .15 * nz(d), 500, 3200) * np.minimum(1, tt / .02) * np.minimum(1, (d - tt) / .06))
def yell():   # falling "aaah": a sliding vowel
    d = 1.0; tt = t_(d); f = 330 * np.exp(-tt * .9)
    v = np.sin(2 * np.pi * np.cumsum(f) / SR); v = np.tanh(3 * v)
    return norm(bp(v, 400, 2400) * np.minimum(1, tt / .05) * np.exp(-tt * 1.4))
def crackle(d):
    x = np.zeros(len(t_(d))); idx = R.integers(0, len(x) - 200, int(d * 40))
    for i in idx: x[i:i + 120] += R.standard_normal(120) * np.exp(-np.arange(120) / 25) * R.random()
    return norm(hp(x, 1500) + .3 * bed(d, 60, 300))
RECIPES = {
    'night': lambda e: (norm(bed(e['d'], 2500, 6000, .2) * (1 + .6 * np.sin(2 * np.pi * 6.5 * t_(e['d'])) ** 8)), .05),   # crickets
    'honk': lambda e: (honk(), .45),
    'march': lambda e: (seq([(k * .35, X.thump(.8, 70)) for k in range(int(e['d'] / .35))] + [(0, bed(e['d'], 200, 1500, .4) * .5)], e['d']), .35),
    'fire': lambda e: (crackle(e['d']), .18),
    'step': lambda e: (norm(lp(nz(.08), 1500) * env_exp(.08, .015)), .2),
    'peek': lambda e: (norm(sweep(300, 600, .25) * np.sin(np.pi * t_(.25) / .25)), .15),
    'tick': lambda e: (X.click(2.0, .7), .25),
    'whoosh': lambda e: (norm(bp(nz(.45), 500, 3000) * np.sin(np.pi * t_(.45) / .45) ** 1.5), .3),
    'gasp': lambda e: (norm(bp(nz(.3), 800, 3500) * np.sin(np.pi * t_(.3) / .3)), .2),
    'bash': lambda e: (seq([(0, X.thump(1.0, 90)), (0, hp(nz(.12), 2000) * env_exp(.12, .02)), (.01, partials([620, 1450, 2300], .4, [.12, .08, .05], [1, .6, .4]))], .5), .75),
    'yell': lambda e: (yell(), .3),
    'thud': lambda e: (X.thump(.7, 60), .35),
    'crowd': lambda e: (bed(e['d'], 300, 1800, .5), .12),
}
for e in E:
    if e['type'] == 'vo':
        x, sr = sf.read(os.path.join(HERE, 'voice', e['id'] + '.wav'))
        if x.ndim > 1: x = x.mean(1)
        x = soxr.resample(x, sr, SR)
        x = X.compress(norm(x, .9), thr=.22, ratio=3.5)   # TTS is peaky: compress before balancing by RMS
        add(VO, x, e['t'], 1.0, 0)
        continue
    x, gn = RECIPES[e['type']](e)
    add(FX, np.asarray(x, dtype=np.float64), e['t'], gn, 0)

mus, msr = sf.read(os.path.join(HERE, 'music', 'score.wav'))
mus = mus[:N]; mus = np.pad(mus, ((0, N - len(mus)), (0, 0)))
# duck the music while the voice speaks (smoothed envelope, −8 dB)
act = np.abs(VO[:, 0]) > 1e-3; win = int(.25 * SR)
env = np.convolve(act.astype(float), np.ones(win) / win, 'same'); env = np.minimum(1, env * 3)
duck = 1 - .6 * env
rms = lambda x: np.sqrt(np.mean(x[np.abs(x) > 1e-4] ** 2)) if np.any(np.abs(x) > 1e-4) else 1
VO *= (rms(mus * duck[:, None]) * 10 ** (10 / 20)) / rms(VO)    # voice ≈ 10 dB over the (ducked) music
mix = mus * duck[:, None] + FX * .7 + VO
for c in range(2): mix[:, c] = X.limit(mix[:, c], .95)
mix = mix / np.abs(mix).max() * .89
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
db = lambda x: round(20 * np.log10(rms(x) + 1e-12), 1)
print('mix.wav', DUR, 's | music', db(mus * duck[:, None]), 'dB | voice', db(VO), 'dB | FX', db(FX), 'dB')
