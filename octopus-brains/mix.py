"""mix.py — foley (synthesised by material) + score + 1930s optical-soundtrack ageing + projector bed → out/mix.wav
Run after `node core/render/events.mjs <project>` and music/score.py. No voice in this film."""
import os, sys, json, numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ.get('LIB', '/root/lemo-opuscar')
sys.path.insert(0, os.path.join(LIB, 'core/audio'))
import sfx as X
from sfx import SR, t_, env_exp, bp, lp, hp, norm, add

R = np.random.default_rng(1931)
def nz(d): return R.standard_normal(len(t_(d)))
ev = json.load(open(os.path.join(HERE, 'events.json'))); DUR = ev['dur']; E = ev['ev']
N = int(round(DUR * SR)); FX = np.zeros((N, 2)); BED = np.zeros((N, 2))

def sweep(f0, f1, d, curve=1.0):
    tt = t_(d); f = f0 + (f1 - f0) * (tt / d) ** curve; return np.sin(2 * np.pi * np.cumsum(f) / SR)
def partials(fs, d, taus, amps=None):
    tt = t_(d); amps = amps or [1] * len(fs)
    return sum(a * np.sin(2 * np.pi * f * tt + R.random() * 6) * np.exp(-tt / tau) for f, tau, a in zip(fs, taus, amps))
def woodblock(f=2400, d=.09):
    tt = t_(d); x = np.sin(2 * np.pi * f * tt) * np.exp(-tt / .018) + .5 * np.sin(2 * np.pi * f * 1.52 * tt) * np.exp(-tt / .01)
    return norm(x + hp(nz(d), 2000) * env_exp(d, .0015) * .4)
def glass(p=1.0, d=.35):   # glass bottle: hard inharmonic partials + tiny transient
    return norm(partials([2300 * p, 3650 * p, 5400 * p, 1500 * p], d, [.09, .06, .04, .1], [1, .6, .35, .5]) + hp(nz(d), 3500) * env_exp(d, .002) * .5)
def boing(f=210, d=.6, depth=.35):
    tt = t_(d); f_ = f * (1 + depth * np.sin(2 * np.pi * 13 * tt) * np.exp(-tt * 4)); ph = 2 * np.pi * np.cumsum(f_) / SR
    return norm((np.sin(ph) + .4 * np.sin(2 * ph) + .2 * np.sin(3 * ph)) * np.exp(-tt * 4.5))
def rubber_creak(d, f0=90, f1=260):
    tt = t_(d); f = f0 * (f1 / f0) ** (tt / d); saw = 2 * ((np.cumsum(f) / SR) % 1) - 1
    return norm(bp(saw, 300, 2500) * (.6 + .4 * np.abs(np.sin(2 * np.pi * 17 * tt))) * np.sin(np.pi * tt / d) ** .5)
def heartbeat(f=62, d=.22):   # low wood-and-skin thump: a pitched-down drop + body
    tt = t_(d); ff = f * (1 + 1.2 * np.exp(-tt * 40)); x = np.sin(2 * np.pi * np.cumsum(ff) / SR) * np.exp(-tt / .06)
    return norm(x + lp(nz(d), 400) * env_exp(d, .015) * .35 + np.sin(2 * np.pi * f * 2.02 * tt) * np.exp(-tt / .04) * .35)
def bubble_bed(d):
    x = lp(nz(d), 300) * .2; tt = t_(d)
    for _ in range(int(d * 9)):
        s = int(R.random() * (d - .1) * SR); bd = .04 + R.random() * .05; b = sweep(250 + R.random() * 400, 700 + R.random() * 700, bd) * env_exp(bd, .015); x[s:s + len(b)] += b * .35
    return norm(x * np.minimum(1, tt / .3) * np.minimum(1, (d - tt) / .1))
def seq(clips, total):
    out = np.zeros(int(total * SR))
    for t0, c in clips:
        s0 = int(t0 * SR); n = max(0, min(len(c), len(out) - s0)); out[s0:s0 + n] += c[:n]
    return norm(out)
RECIPES = {
    'irisOpen': lambda e: (rubber_creak(e['d'], 140, 300) * .5, .2),
    'blink': lambda e: (woodblock(2900, .06), .35),
    'fwoosh': lambda e: (norm(lp(nz(.9), 1300) * np.sin(np.pi * t_(.9) / .9) ** .6), .3),
    'pop': lambda e: (X.pop(), .5),
    'eyePop': lambda e: (boing(520, .3, .3), .35),
    'creak': lambda e: (rubber_creak(.4, 200, 120), .3),
    'doorOpen': lambda e: (rubber_creak(e['d'], 110, 420), .4),
    'thump': lambda e: (heartbeat(62, .24), .75),
    'thumpSmall': lambda e: (heartbeat(96, .14), .4),
    'tap': lambda e: (woodblock(1800, .07), .3),
    'slam': lambda e: (seq([(0, woodblock(520, .14)), (0, X.thump(.8, 90))], .3), .8),
    'reach': lambda e: (rubber_creak(e['d'], 160, 90), .2),
    'clink': lambda e: (seq([(0, glass(1.0)), (.08, glass(1.06, .25) * .6)], .45), .45),
    'shrug': lambda e: (rubber_creak(e['d'], 120, 300), .3),
    'tagBoing': lambda e: (boing(240, .55, .4), .4),
    'grab': lambda e: (norm(sweep(1400, 2300, .09) * np.abs(np.sin(2 * np.pi * 40 * t_(.09)))), .3),
    'irisDrag': lambda e: (rubber_creak(e['d'], 260, 80), .35),
    'irisThunk': lambda e: (seq([(0, X.thump(1, 80)), (0, bp(nz(.2), 400, 2000) * env_exp(.2, .05) * .5)], .3), .55),
    'bubbles': lambda e: (bubble_bed(e['d']), .12),
}
for e in E:
    x, g = RECIPES[e['type']](e)
    add(FX, np.asarray(x, dtype=np.float64), e['t'], g, {'thumpSmall': .12, 'clink': -.15, 'tagBoing': .15}.get(e['type'], 0))

mus, msr = sf.read(os.path.join(HERE, 'music', 'score.wav'))
if mus.ndim == 1: mus = np.stack([mus, mus], 1)
mus = mus[:N]; mus = np.pad(mus, ((0, N - len(mus)), (0, 0)))

def optical(x):
    y = np.stack([hp(lp(x[:, c], 6200, 2), 110, 2) for c in range(2)], 1)
    tt = np.arange(N) / SR; dl = (.00035 * np.sin(2 * np.pi * .6 * tt) + .00008 * np.sin(2 * np.pi * 7 * tt)) * SR
    idx = np.clip(np.arange(N) - 40 + dl, 0, N - 1); i0 = idx.astype(int); fr = idx - i0; i1 = np.minimum(i0 + 1, N - 1)
    y = y[i0] * (1 - fr)[:, None] + y[i1] * fr[:, None]
    return np.tanh(y * 1.4) / np.tanh(1.4)
bus = optical(mus * 1.0 + FX * .85)
# the band stop: the optical bus is silent too; only the projector bed plays
a, b = int(19.0 * SR), int(19.996 * SR); bus[a:b] = 0
hiss = bp(R.standard_normal(N), 800, 6000) * .0035
crk = np.zeros(N)
for p in (R.random(int(DUR * 9)) * (N - 200)).astype(int): L_ = R.integers(8, 60); crk[p:p + L_] += R.standard_normal(L_) * np.exp(-np.arange(L_) / 10) * (.02 + R.random() * .05)
crk = hp(crk, 900)
proj = np.zeros(N); per = SR / 24
for k in range(int(DUR * 24)):
    s = int(k * per); c = hp(R.standard_normal(200), 1500) * np.exp(-np.arange(200) / 30); proj[s:s + 200] += c[:max(0, min(200, N - s))] * .012
proj += np.sin(2 * np.pi * 50 * np.arange(N) / SR) * .002 + lp(R.standard_normal(N), 180) * .006
BED[:, 0] = hiss + crk + proj; BED[:, 1] = hiss * .9 + crk + proj * .95
mix = bus + BED
for c in range(2): mix[:, c] = X.limit(mix[:, c], .95)
mix = mix / np.abs(mix).max() * .89
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
def db(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
print('mix.wav', DUR, 's | music+fx', round(db(bus), 1), 'dB | stop section', round(db(mix[a:b]), 1), 'dB | FX', round(db(FX), 1), 'dB')
