"""mix.py (napoleon-rabbits) — Kokoro voice + original score (ducked under the voice) + synthesised foley (events.json) → out/mix.wav.
Run after music/score.py and `node core/render/events.mjs <project>`."""
import os, sys, json, numpy as np, soundfile as sf, soxr
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ.get('LIB', os.path.expanduser('~/lemo-opuscar'))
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
def patter(d):   # many small paws on grass
    return seq([(R.random() * max(.01, d - .36), X.thump(.3 + .4 * R.random(), 110 + R.random() * 60) * (.4 + .6 * R.random())) for _ in range(int(d * 30))], d)
def crowd(d):
    tt = t_(d); m = bp(nz(d), 250, 1400) * (1 + .5 * np.sin(2 * np.pi * 1.1 * tt))
    return norm(m) * np.minimum(1, tt / .2) * np.minimum(1, (d - tt) / .3)
def birds(d):
    return seq([(R.random() * (d - .3), norm(sweep(3200 + R.random() * 1500, 4200 + R.random() * 1800, .09) * np.sin(np.pi * t_(.09) / .09))) for _ in range(int(d * 1.5))], d)
RECIPES = {
    'birds': lambda e: (birds(e['d']), .05),
    'patter': lambda e: (patter(e['d']), .2),
    'yelp': lambda e: (norm(sweep(500, 900, .25) * np.sin(np.pi * t_(.25) / .25) + .3 * bp(nz(.25), 800, 2500)), .2),
    'cheer': lambda e: (crowd(1.4), .25),
    'cock': lambda e: (seq([(0, X.click(1.2, .8)), (.08, X.click(.9, .7))], .2), .4),
    'clack': lambda e: (partials([380, 900], .2, [.05, .03], [1, .5]) + .4 * X.thump(.6, 90)[:int(.2 * SR)], .3),
    'gasp': lambda e: (norm(bp(nz(.35), 600, 3000) * np.sin(np.pi * t_(.35) / .35) ** 2), .25),
    'squeak': lambda e: (norm(sweep(1800, 2600, .12) * np.sin(np.pi * t_(.12) / .12)), .15),
    'swish': lambda e: (norm(bp(nz(.25), 700, 3500) * np.sin(np.pi * t_(.25) / .25) ** 1.5), .25),
    'thud': lambda e: (X.thump(1.0, 60), .5),
    'boing': lambda e: (norm(sweep(250, 800, .25) * np.exp(-t_(.25) * 7)), .22),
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
