"""mix.py (dancing-plague) — Kokoro voice + original score (ducked under the voice) + synthesised foley (events.json) → out/mix.wav.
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
def stomp(d, n):   # many feet on cobbles: random thumps, density n
    k = int(d * 14 * n) + 1
    return seq([(R.random() * (d - .36), X.thump(.4 + .6 * R.random(), 55 + R.random() * 40) * (.5 + .5 * R.random())) for _ in range(k)], d)
def crowd(d):   # murmur + claps
    tt = t_(d); m = bp(nz(d), 250, 1400) * (1 + .5 * np.sin(2 * np.pi * 1.1 * tt))
    claps = seq([(R.random() * d, hp(nz(.03), 1500) * env_exp(.03, .008)) for _ in range(int(d * 9))], d)
    claps = np.pad(claps, (0, len(m) - len(claps)))[:len(m)]; return norm(norm(m) * .7 + claps * .5) * np.minimum(1, tt / .4) * np.minimum(1, (d - tt) / .4)
def birds(d):
    return seq([(R.random() * (d - .3), norm(sweep(3200 + R.random() * 1500, 4200 + R.random() * 1800, .09) * np.sin(np.pi * t_(.09) / .09))) for _ in range(int(d * 2.5))], d)
RECIPES = {
    'town': lambda e: (crowd(e['d']), .22),
    'stomp': lambda e: (stomp(e['d'], e['n']), .16 * (.5 + .5 * e['n'])),
    'birds': lambda e: (birds(e['d']), .05),
    'creak': lambda e: (X.creak(1.0), .3),
    'gasp': lambda e: (norm(bp(nz(.35), 600, 3000) * np.sin(np.pi * t_(.35) / .35) ** 2), .25),
    'hammer': lambda e: (seq([(k * .22, partials([520, 1100], .12, [.04, .02], [1, .5]) + .3 * X.thump(.6, 90)[:int(.12 * SR)]) for k in range(5)], 1.3), .35),
    'thud': lambda e: (X.thump(1.0, 60), .55),
    'bell': lambda e: (partials([440, 880, 1320, 2093], 2.4, [1.2, .7, .4, .2], [1, .5, .35, .2]), .2),
    'boing': lambda e: (norm(sweep(200, 700, .3) * np.exp(-t_(.3) * 6)), .3),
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
