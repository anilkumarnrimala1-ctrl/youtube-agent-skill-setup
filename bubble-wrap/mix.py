"""mix.py (marathon-1904) — Kokoro voice + original score (ducked under the voice) + synthesised foley (events.json) → out/mix.wav.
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
def steps(d, rate=.15): return seq([(k * rate + R.random() * .02, X.thump(.5, 140) * (.5 + .5 * R.random())) for k in range(int(d / rate))], d)
def kaching():
    bell = partials([2093, 2637, 3136, 4186], .9, [.3, .25, .2, .15], [1, .7, .5, .3])
    return seq([(0, bp(nz(.06), 2000, 6000) * np.exp(-t_(.06) * 60)), (.08, bell)], 1.0)
def whistle(): tt = t_(.7); f = 2600 + 250 * np.sign(np.sin(2 * np.pi * 28 * tt)); return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, tt / .03) * np.minimum(1, (.7 - tt) / .05))
def padd(a, b): n = max(len(a), len(b)); return np.pad(a, (0, n - len(a))) + np.pad(b, (0, n - len(b)))
def stamp(): return norm(padd(X.thump(1.0, 70), .6 * bp(nz(.3), 300, 2000) * np.exp(-t_(.3) * 30)))
def paper(): return norm(bp(nz(.5), 1500, 7000) * (np.abs(np.sin(2 * np.pi * 9 * t_(.5))) ** 2) * np.sin(np.pi * t_(.5) / .5))
def scribble(d): tt = t_(d); return norm(bp(nz(d), 2500, 7000) * (.4 + .6 * (np.sin(2 * np.pi * 7 * tt) > 0)))
def creak(): return norm(bp(sweep(180, 120, .8) * (1 + .5 * np.sign(np.sin(2 * np.pi * 30 * t_(.8)))), 100, 1500) * np.sin(np.pi * t_(.8) / .8))
def door(): return norm(padd(X.thump(1.0, 55), .5 * bp(nz(.5), 200, 1200) * np.exp(-t_(.5) * 10)))
def sigh(): tt = t_(.9); return norm(bp(nz(.9), 400, 1800) * np.sin(np.pi * tt / .9) ** 2 * (1 - .5 * tt))
def jungle(d):   # insects hum + tropical birds
    tt = t_(d); ins = bp(nz(d), 3500, 6500) * (.6 + .4 * np.sin(2 * np.pi * 7 * tt) ** 2)
    calls = seq([(R.random() * (d - .5), norm(sweep(1200 + R.random() * 800, 2400 + R.random() * 900, .25) * np.sin(np.pi * t_(.25) / .25))) for _ in range(int(d * .7))], d)
    n = len(tt); return norm(norm(ins)[:n] * .5 + .5 * np.pad(calls, (0, n))[:n] + .5 * np.pad(birds(d), (0, n))[:n]) * np.minimum(1, tt / .4) * np.minimum(1, (d - tt) / .4)
def sea(d):
    tt = t_(d); return norm(lp(nz(d), 900) * (.45 + .55 * np.sin(2 * np.pi * .18 * tt) ** 2)) * np.minimum(1, tt / .5) * np.minimum(1, (d - tt) / .5)
def plane(d):    # distant prop plane passing overhead
    tt = t_(d); f = 95 + 10 * np.sin(np.pi * tt / d); x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .5 + lp(nz(d), 400)
    return norm(lp(x, 900) * np.sin(np.pi * tt / d) ** 2)
def night(d):    # crickets
    tt = t_(d); return norm(np.sin(2 * np.pi * 4300 * tt) * (np.sin(2 * np.pi * 18 * tt) > .3) * (np.sin(2 * np.pi * .9 * tt) > -.2)) * np.minimum(1, tt / .3) * np.minimum(1, (d - tt) / .3)
def fire(d):     # crackle
    return norm(padd(seq([(R.random() * (d - .05), bp(nz(.03), 1500, 6000) * np.exp(-t_(.03) * 120)) for _ in range(int(d * 14))], d), .3 * norm(lp(nz(d), 300))))
def sting():     # low hit + reverse whoosh
    return norm(padd(X.thump(1.2, 50), .5 * bp(nz(.6), 200, 2500) * np.exp(-t_(.6) * 5)))
def tick(d): return seq([(k * .3, bp(nz(.02), 2500, 6000) * np.exp(-t_(.02) * 200)) for k in range(int(d / .3))], d)
def camp(d):     # army camp murmur + birds
    tt = t_(d); n = len(tt); return norm(.6 * crowd(d)[:n] * .5 + .5 * np.pad(birds(d), (0, n))[:n]) * np.minimum(1, tt / .4) * np.minimum(1, (d - tt) / .4)
def wind(d): return bed(d, 200, 900, .6)
def growl(): tt = t_(.9); return norm(lp(np.sign(np.sin(2 * np.pi * np.cumsum(70 + 25 * np.sin(2 * np.pi * 3 * tt)) / SR)) * (1 + .4 * nz(.9)), 600) * np.sin(np.pi * tt / .9))
def boing(): tt = t_(.5); return norm(np.sin(2 * np.pi * np.cumsum(220 + 180 * np.sin(2 * np.pi * 9 * tt) * np.exp(-tt * 5)) / SR) * np.exp(-tt * 4))
def horn(): tt = t_(1.6); return norm(lp(np.sign(np.sin(2 * np.pi * 98 * tt)) + .5 * np.sign(np.sin(2 * np.pi * 147 * tt)), 700) * np.minimum(1, tt / .1) * np.minimum(1, (1.6 - tt) / .3))
def battle(d):   # distant artillery thumps + rumble
    tt = t_(d); n = len(tt); booms = seq([(k / 1.3 + R.random() * .1, X.thump(1.0, 40 + 20 * R.random())) for k in range(int(d * 1.3))], d)
    return norm(.6 * norm(lp(nz(d), 120)) + np.pad(booms, (0, n))[:n]) * np.minimum(1, tt / .4) * np.minimum(1, (d - tt) / .4)
def motor(d):    # 1904 one-cylinder putter
    tt = t_(d); x = np.sign(np.sin(2 * np.pi * np.cumsum(9 + 2 * np.sin(tt)) / SR)) * np.exp(-((tt * 9) % 1) * 6)
    return norm(lp(x + .3 * nz(d), 500)) * np.minimum(1, tt / .2) * np.minimum(1, (d - tt) / .3)
def ahooga(): tt = t_(.9); f = np.where(tt < .35, 300 + 400 * tt, 440 - 120 * (tt - .35)); return norm(lp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)), 1800) * np.minimum(1, tt / .03) * np.minimum(1, (.9 - tt) / .1))
def bang(): return norm(padd(X.thump(1.0, 60), bp(nz(.4), 400, 4000) * np.exp(-t_(.4) * 14)))
def steam(d): tt = t_(d); return norm(hp(nz(d), 3000) * np.exp(-tt / (d * .6)))
def gulp(): return seq([(k * .22, norm(sweep(300, 120, .12) * np.exp(-t_(.12) * 15))) for k in range(3)], .8)
def woozy(d): tt = t_(d); return norm(np.sin(2 * np.pi * np.cumsum(220 + 40 * np.sin(2 * np.pi * .7 * tt)) / SR) * .5 + np.sin(2 * np.pi * np.cumsum(233 + 40 * np.sin(2 * np.pi * .5 * tt)) / SR) * .5) * np.minimum(1, tt / .5) * np.minimum(1, (d - tt) / .5)
RECIPES = {
    'motor': lambda e: (motor(e.get('d', 1)), .2),
    'crowd': lambda e: (crowd(e.get('d', 1)), .14),
    'bang': lambda e: (bang(), .4),
    'steam': lambda e: (steam(e.get('d', 1)), .15),
    'gulp': lambda e: (gulp(), .3),
    'woozy': lambda e: (woozy(e.get('d', 1)), .06),
    'camp': lambda e: (camp(e.get('d', 1)), .1),
    'wind': lambda e: (wind(e.get('d', 1)), .1),
    'growl': lambda e: (growl(), .35),
    'boing': lambda e: (boing(), .25),
    'horn': lambda e: (ahooga(), .25),
    'battle': lambda e: (battle(e.get('d', 1)), .22),
    'jungle': lambda e: (jungle(e.get('d', 1)), .12),
    'sea': lambda e: (sea(e.get('d', 1)), .12),
    'plane': lambda e: (plane(e.get('d', 1)), .12),
    'night': lambda e: (night(e.get('d', 1)), .05),
    'fire': lambda e: (fire(e.get('d', 1)), .08),
    'tick': lambda e: (tick(e.get('d', 1)), .12),
    'stamp': lambda e: (stamp(), .45),
    'sting': lambda e: (sting(), .4),
    'paper': lambda e: (paper(), .25),
    'pop': lambda e: (norm(sweep(400, 1200, .12) * np.exp(-t_(.12) * 20)), .25),
    'rustle': lambda e: (norm(bp(nz(.8), 800, 5000) * np.abs(np.sin(2 * np.pi * 5 * t_(.8)))), .2),
    'steps': lambda e: (steps(e.get('d', 1), .45), .2),
    'whoosh': lambda e: (norm(bp(nz(.4), 500, 3000) * np.sin(np.pi * t_(.4) / .4) ** 2), .25),
    'ding': lambda e: (partials([1760, 3520], 1.0, [.4, .2], [1, .4]), .18),
    'creak': lambda e: (creak(), .3),
    'rumble': lambda e: (norm(lp(nz(e.get('d', 1)), 160) * np.minimum(1, t_(e.get('d', 1)) / .3) * np.minimum(1, (e.get('d', 1) - t_(e.get('d', 1))) / .8)), .3),
    'drip': lambda e: (seq([(k * .55 + R.random() * .2, norm(sweep(900, 1500, .06) * np.exp(-t_(.06) * 50))) for k in range(int(e.get('d', 1) / .55))], e.get('d', 1)), .15),
    'boom': lambda e: (norm(padd(X.thump(1.6, 40), lp(nz(2.5), 300) * np.exp(-t_(2.5) * 2))), .55),
    'rocket': lambda e: (norm(lp(nz(e.get('d', 1)), 900) * np.minimum(1, t_(e.get('d', 1)) / .5) * np.minimum(1, (e.get('d', 1) - t_(e.get('d', 1))) / .5)), .3),
    'train': lambda e: (seq([(k * .38 + (k % 2) * .1, X.thump(.4, 90)) for k in range(int(e.get('d', 1) / .38))], e.get('d', 1)), .2),
    'flap': lambda e: (seq([(k * .16, norm(bp(nz(.1), 300, 2000) * np.sin(np.pi * t_(.1) / .1))) for k in range(int(e.get('d', 1) / .16))], e.get('d', 1)), .2),
    'beep': lambda e: (seq([(k * .5, partials([1000], .12, [.1], [1])) for k in range(int(e.get('d', 1) / .5))], e.get('d', 1)), .12),
    'alarm': lambda e: (norm(np.sign(np.sin(2 * np.pi * np.cumsum(600 + 300 * (np.sin(2 * np.pi * 2 * t_(e.get('d', 1))) > 0)) / SR)) * .5), .08),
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
