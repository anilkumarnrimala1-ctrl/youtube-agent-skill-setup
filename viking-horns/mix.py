"""mix.py — synthesised foley (from events.json) + score → out/mix.wav. Clean modern mix, no voice.
Run after `node core/render/events.mjs <project>` and music/score.py."""
import os, sys, json, numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ.get('LIB', '/root/lemo-opuscar')
sys.path.insert(0, os.path.join(LIB, 'core/audio'))
import sfx as X
from sfx import SR, t_, env_exp, bp, lp, hp, norm, add

R = np.random.default_rng(793)
def nz(d): return R.standard_normal(len(t_(d)))
ev = json.load(open(os.path.join(HERE, 'events.json'))); DUR = ev['dur']; E = ev['ev']
N = int(round(DUR * SR)); FX = np.zeros((N, 2))

def sweep(f0, f1, d): tt = t_(d); f = f0 + (f1 - f0) * tt / d; return np.sin(2 * np.pi * np.cumsum(f) / SR)
def partials(fs, d, taus, amps):
    tt = t_(d); return sum(a * np.sin(2 * np.pi * f * tt + R.random() * 6) * np.exp(-tt / tau) for f, tau, a in zip(fs, taus, amps))
def metal(p=1.0, d=.6):   # iron helmet: inharmonic ring + hit transient
    return norm(partials([520 * p, 1310 * p, 2140 * p, 3270 * p], d, [.25, .14, .09, .05], [1, .7, .45, .3]) + hp(nz(d), 2500) * env_exp(d, .004) * .6)
def boing(f=230, d=.45):
    tt = t_(d); f_ = f * (1 + .35 * np.sin(2 * np.pi * 13 * tt) * np.exp(-tt * 4)); ph = 2 * np.pi * np.cumsum(f_) / SR
    return norm((np.sin(ph) + .4 * np.sin(2 * ph)) * np.exp(-tt * 5))
def step(d=.12):   # soft boot on turf/planks
    tt = t_(d); return norm(lp(nz(d), 500) * env_exp(d, .025) + np.sin(2 * np.pi * 90 * tt) * np.exp(-tt / .03) * .6)
def seq(clips, total):
    out = np.zeros(int(total * SR))
    for t0, c in clips: s0 = int(t0 * SR); n = max(0, min(len(c), len(out) - s0)); out[s0:s0 + n] += c[:n]
    return norm(out)
def bed(d, lo, hi, swell=0.0):
    tt = t_(d); x = bp(nz(d), lo, hi) * (1 + swell * np.sin(2 * np.pi * .25 * tt))
    return norm(x * np.minimum(1, tt / .4) * np.minimum(1, (d - tt) / .4))
RECIPES = {
    'waves': lambda e: (bed(e['d'], 120, 1400, .5), .16),
    'room': lambda e: (bed(e['d'], 80, 600), .05),
    'whoosh': lambda e: (norm(bp(nz(.5), 500, 3000) * np.sin(np.pi * t_(.5) / .5) ** 1.5), .35),
    'pop': lambda e: (X.pop(), .5),
    'sparkle': lambda e: (seq([(k * .06, partials([3000 + k * 400, 6100 + k * 500], .3, [.08, .05], [1, .5])) for k in range(6)], .7), .25),
    'step': lambda e: (step(), .3),
    'thunk': lambda e: (seq([(0, X.thump(1.0, 85)), (0, metal(.8, .7) * .8), (.02, lp(nz(.25), 900) * env_exp(.25, .04))], .8), .95),
    'twinkle': lambda e: (partials([2800 + R.random() * 900, 5600], .4, [.12, .06], [1, .4]), .18),
    'clatter': lambda e: (seq([(0, metal(1.0, .5)), (.12, metal(1.15, .4) * .7), (.22, metal(.92, .5) * .5), (.3, metal(1.05, .35) * .4)], .9), .5),
    'pick': lambda e: (metal(1.3, .25) * .6, .3),
    'clank': lambda e: (metal(.9, .8), .55),
    'ding': lambda e: (partials([2093, 4186, 6279], .7, [.3, .15, .08], [1, .4, .2]), .3),
}
for e in E:
    x, gn = RECIPES[e['type']](e)
    add(FX, np.asarray(x, dtype=np.float64), e['t'], gn, {'clatter': -.5, 'pick': -.25}.get(e['type'], 0))
mus, msr = sf.read(os.path.join(HERE, 'music', 'score.wav'))
mus = mus[:N]; mus = np.pad(mus, ((0, N - len(mus)), (0, 0)))
mix = mus * .9 + FX * .8
for c in range(2): mix[:, c] = X.limit(mix[:, c], .95)
mix = mix / np.abs(mix).max() * .89
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
print('mix.wav', DUR, 's | music', round(db(mus), 1), 'dB | FX', round(db(FX), 1), 'dB')
