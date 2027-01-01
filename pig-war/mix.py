"""mix.py (pig-war) — Kokoro voice + original score (ducked under the voice) + synthesised foley (events.json) → out/mix.wav.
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
def crowd(d):
    tt = t_(d); m = bp(nz(d), 250, 1400) * (1 + .5 * np.sin(2 * np.pi * 1.1 * tt))
    return norm(m) * np.minimum(1, tt / .2) * np.minimum(1, (d - tt) / .3)
def birds(d):
    return seq([(R.random() * (d - .3), norm(sweep(3200 + R.random() * 1500, 4200 + R.random() * 1800, .09) * np.sin(np.pi * t_(.09) / .09))) for _ in range(int(d * 1.5))], d)
def oink():   # two nasal grunts: buzzy low tone through a vowel band
    def g(d, f):
        tt = t_(d); saw = 2 * ((f * tt) % 1) - 1
        return bp(saw + .3 * nz(d), 300, 1600) * np.sin(np.pi * tt / d) ** .7
    return seq([(0, g(.16, 120)), (.2, g(.2, 105))], .45)
def munch(d): return seq([(k * .17 + R.random() * .03, bp(nz(.07), 1500, 5000) * np.exp(-t_(.07) * 50)) for k in range(int(d / .17))], d)
def gun(): x = lp(nz(.9) * np.exp(-t_(.9) * 7), 2500); th = X.thump(1.0, 55)[:len(x)]; x[:len(th)] += .8 * th; return norm(x)
def squeal(): return norm(sweep(900, 2200, .5) * np.sin(np.pi * t_(.5) / .5) + .2 * bp(nz(.5), 1500, 4000))
def grumble(): tt = t_(.9); return norm(bp(2 * ((95 * tt * (1 + .1 * np.sin(2 * np.pi * 4 * tt))) % 1) - 1, 150, 900) * np.sin(np.pi * tt / .9))
def march(d): return seq([(k * .52 + R.random() * .04, X.thump(.6, 80) * (.6 + .4 * R.random())) for k in range(int(d / .26))], d)
def horn():   # ship's horn: low fifth, slow swell
    tt = t_(1.8); x = sum(np.sin(2 * np.pi * f * tt) for f in (73, 110, 146)) * np.minimum(1, tt / .3) * np.minimum(1, (1.8 - tt) / .4)
    return norm(lp(x, 900))
def snore(d):
    out = []
    for k in range(int(d / 1.6)):
        tt = t_(1.0); out.append((k * 1.6, bp(nz(1.0) * (1 + 2 * ((40 * tt) % 1)), 120, 700) * np.sin(np.pi * tt) ** 2))
    return seq(out, d)
RECIPES = {
    'sea': lambda e: (bed(e['d'], 200, 1200, .6), .12),
    'birds': lambda e: (birds(e['d']), .05),
    'oink': lambda e: (oink(), .35),
    'munch': lambda e: (munch(e['d']), .2),
    'gun': lambda e: (gun(), .75),
    'squeal': lambda e: (squeal(), .3),
    'grumble': lambda e: (grumble(), .25),
    'march': lambda e: (march(e['d']), .3),
    'horn': lambda e: (horn(), .3),
    'shout': lambda e: (crowd(.8), .3),
    'snore': lambda e: (snore(e['d']), .18),
    'harp': lambda e: (norm(sum(partials([523 * 2 ** (k / 12)], 1.2, [.5], [1]) for k in (0, 4, 7, 12))), .15),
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
