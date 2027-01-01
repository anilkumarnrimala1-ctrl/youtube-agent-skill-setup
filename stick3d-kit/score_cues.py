"""score_cues.py — an original suspense score for an open-loop Short, built from a few cue times instead of hand-written notes.
Usage (from the project folder):  LIB=~/lemo-opuscar ~/lemo-opuscar/.venv/bin/python ~/stick3d-kit/score_cues.py
Reads voice/dur.json, voice/words.json and music/cues.json, writes music/score.wav + music/score.json.

cues.json (times are "l<k>" for a line start, "l<k>.<i>" for word i of line k, or seconds; all optional except close):
{ "palette": "orch" | "comic" | "folk" | "march" | "koto",   instrument colour
  "root": "D",                       key (minor until the payoff, major on it)
  "light": ["l8", "l10"],            a lighter, bouncier stretch (e.g. a new hopeful character)
  "stings": ["l6.8", "l10.5"],       hit + stab on these (reveals, "NO.")
  "emo": "l7.8",                     a lone sad melody here (the emotional-conflict line)
  "build": "l12",                    suspense build starts here …
  "stop": "l14",                     … silence just before this, one hit on it
  "close": "l14.9",                  the payoff word: the major chord + bells
  "question": "l15" }                 the closing question: motif left hanging
Gap/start must match main.js: first line at 0.1 s, 0.15 s between lines."""
import os, sys, json
import numpy as np, soundfile as sf
P = os.getcwd(); LIB = os.environ.get('LIB', os.path.expanduser('~/lemo-opuscar')); sys.path.insert(0, LIB)
from core.audio import sampler as S      # noqa: E402
from core.audio import pluck as PL       # noqa: E402
from core.audio.sfx import SR, add, limit  # noqa: E402
D = json.load(open(f'{P}/voice/dur.json')); W = json.load(open(f'{P}/voice/words.json')); C = json.load(open(f'{P}/music/cues.json'))
L = {}; t = .1
for k in D: L[k] = t; t += D[k] + .15
DUR = round(t - .15 + .5, 2); N = int(round(DUR * SR))
def T(c):
    if c is None: return None
    if isinstance(c, (int, float)): return float(c)
    k, _, i = c.partition('.'); return L[k] + (W[k][int(i)][1] if i else 0)
STEMS = ['lead', 'strings', 'keys', 'drums']; buf = {k: np.zeros((N, 2), np.float32) for k in STEMS}
def put(stem, x, t, g=1.0, pan=0.0):
    if 0 <= t < DUR: add(buf[stem], np.asarray(x, np.float32), t, g, pan)
def nt(inst, p, d, v=.6, **kw): return S.note(inst, p, d, v, **kw)
NOTE = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']
r0 = NOTE.index(C.get('root', 'D'))
def n(semi, octv): m = r0 + semi; return f"{NOTE[m % 12]}{octv + m // 12}"
MINOR = [0, 2, 3, 5, 7, 8, 10, 12]; MAJOR = [0, 4, 7, 12]
pal = C.get('palette', 'orch')
LEAD = {'orch': 'clarinet', 'comic': 'bassoon_stac', 'folk': 'accordion', 'march': 'flute', 'koto': None}[pal]
OST = {'orch': 'cellos_pizz', 'comic': 'cellos_pizz', 'folk': 'guitar_nylon', 'march': 'snare', 'koto': None}[pal]
def lead(p, d, v=.55):
    return PL.pluck('koto', p, d + .6, v) if LEAD is None else nt(LEAD, p, d, v)
def drum(t, v=.7):
    put('drums', S.hit('timpani', 0, v), t, .45); put('drums', S.hit('gran_cassa', None, v * .7), t, .3)
S.seed(sum(map(ord, P)))
close, stop, build, q = T(C['close']), T(C.get('stop')), T(C.get('build')), T(C.get('question'))
stop = stop or close - .8; build = build or stop - 6
light = [T(x) for x in C.get('light', [])] or [None, None]
MOT = [7, 5, 3, 2, 3, 0, 2, -2]   # minor motif, scale steps → semitones via MINOR
def mot(k): s = MOT[k % 8]; return n(MINOR[s] if s >= 0 else -2, 4)
# 0 → build: drone + pulse + motif; brighter in the light stretch
drum(0, 1.0); put('drums', S.hit('gong', None, .55), 0, .3); put('strings', nt('cellos_spic', n(0, 2), .3, .9), 0, .5)
seg = 0.0
while seg < build - .2:
    e = min(build, seg + 8.0); put('strings', nt('cellos', n(0 if int(seg / 8) % 2 == 0 else 5, 2), e - seg + .3, .42, attack=.5), seg, .3); seg = e
t, k = .05, 0
beat = {'comic': .3, 'folk': .33, 'march': .3}.get(pal, .36)
while t < build - .1:
    lt = light[0] is not None and light[0] <= t < (light[1] or build)
    if OST == 'snare': put('drums', S.hit('snare', None, .45 if k % 2 else .25), t, .18)
    elif OST: put('strings', nt(OST, n([0, 7, 3, 7][k % 4] + (12 if lt else 0), 2 if OST == 'cellos_pizz' else 3), .25, .55), t, .4, .15)
    if k % 4 == 0: put('drums', S.hit('timpani', 0, .4), t, .25)
    if k % 2 == 0 and (k // 16) % 2 == 0: put('lead', lead(mot(k // 2) if not lt else n(MAJOR[(k // 2) % 4], 5), beat * 1.8, .5), t, .32, -.1)
    if pal == 'comic' and k % 8 == 6: put('keys', nt('xylophone', n(12, 4), .2, .5), t, .25)
    k += 1; t += beat
for s in C.get('stings', []):
    s = T(s); drum(s, 1.0); put('strings', nt('cellos_spic', n(0, 2), .3, .9), s, .5); put('strings', nt('violins_spic', n(1, 5), .3, .8), s, .3)
if C.get('emo'):
    e = T(C['emo']); put('strings', nt('cellos', n(5, 2), 4.0, .45, attack=.4), e, .3)
    for i, (p, d) in enumerate([(n(7, 5), 1.0), (n(5, 5), 1.2), (n(3, 5), 1.8)]): put('lead', nt('flute', p, d, .42, attack=.15), e + [0, 1.0, 2.2][i], .32)
# build: tremolo climbs, drums quicken, then silence before STOP
span = stop - .5 - build
put('strings', nt('cellos', n(0, 2), span, .45, attack=2.0), build, .35)
for i, s in enumerate([7, 8, 10, 12]): put('strings', nt('violins_trem', n(s, 4), span / 4 + .2, .3 + i * .07, attack=.3), build + i * span / 4, .2)
t, dt = build, .75
while t < stop - .6: drum(t, .35 + .5 * (t - build) / max(.1, stop - build)); dt = max(.28, dt * .93); t += dt
drum(stop, 1.0); put('strings', nt('cellos_spic', n(0, 2), .3, .9), stop, .5)
if close - stop > .4: put('strings', nt('cellos', n(7, 2), close - stop, .4, attack=.6), stop + .1, .3)
# payoff: major chord + bells
for s in [0, 4, 7, 12]: put('strings', nt('cellos', n(s, 3), 3.0, .55, attack=.05), close, .28)
for s in [12, 16, 19]: put('strings', nt('violins', n(s, 4), 3.0, .5, attack=.05), close, .2)
put('drums', S.hit('gong', None, .8), close, .45); drum(close, 1.0)
for i, s in enumerate([24, 28, 31, 36]): put('keys', nt('tubular_bells' if i == 0 else 'glockenspiel', n(s, 3), 2.0, .5), close + .05 + i * .15, .3)
if q:   # the question: motif left on the minor second
    for i, s in enumerate([12, 10, 7, 5, 1]): put('lead', lead(n(s, 4), 1.4 if i == 4 else .8, .5), q + .2 + i * .45, .35)
    put('strings', nt('cellos', n(0, 2), DUR - q, .35, attack=.5), q, .22)
for k in STEMS: buf[k] = S.room(buf[k], size=.4, mix=.2, damp=.5)
mix = sum(buf[k] for k in STEMS); mix *= .84 / float(np.quantile(np.abs(mix), .9999))
if float(np.abs(mix).max()) > .89: mix = np.stack([limit(mix[:, 0], .89), limit(mix[:, 1], .89)], 1).astype(np.float32)
f = int(.6 * SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]
os.makedirs(f'{P}/music', exist_ok=True); sf.write(f'{P}/music/score.wav', mix, SR, subtype='PCM_24')
inst = ['cellos', 'cellos_spic', 'violins_spic', 'violins', 'violins_trem', 'timpani', 'gran_cassa', 'gong', 'flute', 'tubular_bells', 'glockenspiel'] + [x for x in (LEAD, OST) if x and x != 'snare'] + (['snare'] if OST == 'snare' else []) + (['xylophone'] if pal == 'comic' else [])
json.dump({'dur': DUR, 'credits': S.credits(inst) + (['Koto: physically modelled (core/audio/pluck.py)'] if LEAD is None else [])}, open(f'{P}/music/score.json', 'w'), indent=1)
print('score.wav', DUR, 's  palette', pal)
