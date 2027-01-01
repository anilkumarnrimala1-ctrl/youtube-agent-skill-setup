"""mix.py (emu-war) — Kokoro voice + original score (ducked under the voice) + synthesised foley (events.json) → out/mix.wav.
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
def squawk():   # emu: a low drumming boom then a croak
    d = .45; tt = t_(d); f = 160 - 60 * tt / d
    v = np.tanh(3 * np.sin(2 * np.pi * np.cumsum(f * (1 + .05 * R.standard_normal(len(tt)))) / SR))
    return norm(bp(v + .25 * nz(d), 120, 1800) * np.minimum(1, tt / .02) * np.exp(-tt * 3))
def engine(d):   # old truck: low putter with noise
    tt = t_(d); f = 38 + 6 * np.sin(2 * np.pi * .7 * tt)
    v = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .6 + .4 * lp(nz(d), 300)
    return norm(lp(v, 700) * np.minimum(1, tt / .2) * np.minimum(1, (d - tt) / .3))
def shot():   # one round from a Lewis gun
    return seq([(0, X.thump(.9, 120)), (0, hp(nz(.06), 1200) * env_exp(.06, .012))], .12)
RECIPES = {
    'day': lambda e: (norm(bed(e['d'], 3000, 8000, .1) * (1 + .8 * np.sin(2 * np.pi * 9 * t_(e['d'])) ** 12)), .035),   # cicadas
    'squawk': lambda e: (squawk(), .35),
    'grumble': lambda e: (norm(bp(nz(.6), 150, 700) * np.abs(np.sin(np.pi * t_(.6) * 5))), .15),
    'engine': lambda e: (engine(e['d']), .3),
    'clank': lambda e: (partials([820, 1730, 2650], .3, [.08, .05, .03], [1, .6, .4]), .3),
    'shot': lambda e: (shot(), .18),
    'stampede': lambda e: (seq([(k * .07 + R.random() * .03, X.thump(.5, 60 + R.random() * 30)) for k in range(int(e['d'] / .07))], e['d']), .18),
    'whoosh': lambda e: (norm(bp(nz(.45), 500, 3000) * np.sin(np.pi * t_(.45) / .45) ** 1.5), .3),
    'brake': lambda e: (norm(sweep(1400, 900, .5) * .4 + bp(nz(.5), 1500, 4000) * .6) * np.exp(-t_(.5) * 2), .18),
    'clunk': lambda e: (seq([(0, X.thump(1.0, 70)), (.01, partials([300, 640], .25, [.06, .04], [1, .5]))], .4), .6),
    'click': lambda e: (X.click(1.6, .8), .45),
    'tink': lambda e: (partials([3800 + R.random() * 900, 7200], .15, [.05, .03], [1, .4]), .12),
    'gulp': lambda e: (norm(sweep(420, 180, .18) * np.sin(np.pi * t_(.18) / .18)), .25),
    'ding': lambda e: (partials([2093, 4186, 6279], .7, [.3, .15, .08], [1, .4, .2]), .25),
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
