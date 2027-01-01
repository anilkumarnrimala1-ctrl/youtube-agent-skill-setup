"""mix.py — Kokoro voice + original score (ducked under the voice) + synthesised foley (events.json) → out/mix.wav.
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
def boing(f=230, d=.45):
    tt = t_(d); f_ = f * (1 + .35 * np.sin(2 * np.pi * 13 * tt) * np.exp(-tt * 4)); ph = 2 * np.pi * np.cumsum(f_) / SR
    return norm((np.sin(ph) + .4 * np.sin(2 * ph)) * np.exp(-tt * 5))
def sweep(f0, f1, d): tt = t_(d); f = f0 + (f1 - f0) * tt / d; return np.sin(2 * np.pi * np.cumsum(f) / SR)
def seq(clips, total):
    out = np.zeros(int(total * SR))
    for t0, c in clips: s0 = int(t0 * SR); n = max(0, min(len(c), len(out) - s0)); out[s0:s0 + n] += c[:n]
    return norm(out)
def bed(d, lo, hi, swell=0.0):
    tt = t_(d); x = bp(nz(d), lo, hi) * (1 + swell * np.sin(2 * np.pi * .25 * tt))
    return norm(x * np.minimum(1, tt / .4) * np.minimum(1, (d - tt) / .4))
def chuckle():   # a short nasal "ha"
    d = .16; tt = t_(d); f = 180 + 40 * np.exp(-tt * 20)
    v = np.sin(2 * np.pi * np.cumsum(f) / SR); v = np.sign(v) * np.abs(v) ** .5
    return norm(bp(v + .3 * nz(d), 300, 2500) * np.sin(np.pi * tt / d) ** 2)
RECIPES = {
    'room': lambda e: (bed(e['d'], 80, 600), .04),
    'crowd': lambda e: (bed(e['d'], 200, 1200, .3), .05),
    'whoosh': lambda e: (norm(bp(nz(.45), 500, 3000) * np.sin(np.pi * t_(.45) / .45) ** 1.5), .28),
    'slide': lambda e: (norm(sweep(300, 900, e['d']) * .3 + bp(nz(e['d']), 800, 2000) * .5) * np.minimum(1, (e['d'] - t_(e['d'])) / .05), .14),
    'pop': lambda e: (X.pop(), .4),
    'boing': lambda e: (boing(), .3),
    'stamp': lambda e: (seq([(0, X.thump(1.0, 110)), (0, hp(nz(.08), 1500) * env_exp(.08, .01))], .3), .55),
    'sparkle': lambda e: (seq([(k * .06, partials([3000 + k * 400, 6100 + k * 500], .3, [.08, .05], [1, .5])) for k in range(6)], .7), .2),
    'ding': lambda e: (partials([2093, 4186, 6279], .7, [.3, .15, .08], [1, .4, .2]), .25),
    'scratch': lambda e: (norm(bp(nz(.22), 2500, 7000) * np.abs(np.sin(np.pi * t_(.22) * 9)) * np.sin(np.pi * t_(.22) / .22)), .12),
    'tap': lambda e: (X.click(1.4, .8), .25),
    'chuckle': lambda e: (chuckle(), .22),
    'thunk': lambda e: (seq([(0, X.thump(1.0, 85)), (.02, lp(nz(.25), 900) * env_exp(.25, .04))], .6), .7),
    'steam': lambda e: (norm(hp(nz(.8), 3000) * np.sin(np.pi * t_(.8) / .8)), .12),
    'tick': lambda e: (X.click(2.0, .7), .25),
    'gulp': lambda e: (norm(sweep(420, 180, .18) * np.sin(np.pi * t_(.18) / .18)), .25),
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
