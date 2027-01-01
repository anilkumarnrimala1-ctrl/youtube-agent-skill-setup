"""words.py — word timings for Kokoro lines without a speech recogniser (Whisper's model host is blocked here).
python words.py voice/lines.json voice/  →  voice/words.json  {id: [[word, t0, t1], ...]}
Method: the clause pauses (punctuation) are found as the longest silences in the audio; inside each clause the speech
time is shared out by each word's phoneme count. shortcut: about ±0.1 s per word; switch to Whisper alignment when huggingface.co is reachable."""
import sys, os, json, re, math, numpy as np, soundfile as sf
sys.path.insert(0, '/root/lemo-opuscar/core/tts')
from kokoro_onnx import Kokoro
here = '/root/lemo-opuscar/core/tts'
K = Kokoro(os.path.join(here, 'kokoro-v1.0.onnx'), os.path.join(here, 'voices-v1.0.bin'))
lines, d = json.load(open(sys.argv[1])), sys.argv[2]

def silences(x, sr, min_len=.06, thr_db=-38):
    hop = int(sr * .01); e = np.array([np.sqrt(np.mean(x[i:i + hop] ** 2) + 1e-12) for i in range(0, len(x) - hop, hop)])
    db = 20 * np.log10(e / (e.max() + 1e-12)); quiet = db < thr_db; out = []; i = 0
    while i < len(quiet):
        if quiet[i]:
            j = i
            while j < len(quiet) and quiet[j]: j += 1
            if (j - i) * .01 >= min_len and i > 0 and j < len(quiet): out.append((i * .01, j * .01))
            i = j
        else: i += 1
    first = np.argmax(~quiet) * .01; last = (len(quiet) - np.argmax(~quiet[::-1])) * .01
    return out, first, last

def nph(w, lang):
    try: return max(1, len(K.tokenizer.phonemize(w, lang).replace(' ', '')))
    except Exception: return max(1, len(w))

ABBR = {'mr', 'mrs', 'ms', 'dr', 'st', 'mt', 'jr', 'sr', 'vs', 'no'}
def W(w, lang):   # word weight: phonemes + a gap; digits are said long ("1876" = eighteen seventy-six)
    c = re.sub(r'[^\w\']', '', w) or w
    return (4 * len(c) if c.isdigit() else nph(c, lang)) + 1.5

res = {}
for L in lines:
    x, sr = sf.read(os.path.join(d, L['id'] + '.wav')); x = x.mean(1) if x.ndim > 1 else x
    words = L['text'].split(); lang = L.get('lang', 'en-us')
    clauses, cur = [], []
    for w in words:
        cur.append(w)
        if re.search(r'[,.:;!?]$', w) and w.lower().rstrip('.') not in ABBR: clauses.append(cur); cur = []
    if cur: clauses.append(cur)
    gaps, s0, s1 = silences(x, sr)
    k = len(clauses) - 1
    # choose which clause ends are real pauses, and which silences they are, so every stretch's speaking rate is most even
    # (a clause end with no matching pause merges into the next stretch, at a small cost; long pauses preferred)
    import itertools
    cw_ = [sum(W(w, lang) for w in c) for c in clauses]; rate = (s1 - s0) / sum(cw_); best = (1e9, [], []); G = sorted(gaps)[:14]
    for m in range(min(k, len(G)), -1, -1):
        for ends in itertools.combinations(range(k), m):
            for combo in itertools.combinations(G, m):
                b_ = [s0] + [v for g in combo for v in g] + [s1]; cuts = [-1] + list(ends) + [len(clauses) - 1]
                wsum = [sum(cw_[cuts[i] + 1:cuts[i + 1] + 1]) for i in range(m + 1)]
                cost = sum((math.log(max(b_[2 * i + 1] - b_[2 * i], .02) / (wsum[i] * rate))) ** 2 for i in range(m + 1)) - .8 * sum(g[1] - g[0] for g in combo) + .25 * (k - m)
                if cost < best[0]: best = (cost, list(combo), list(ends))
    gaps, ends = best[1], best[2]
    merged, cur = [], []
    for ci, c in enumerate(clauses):
        cur += c
        if ci in ends or ci == len(clauses) - 1: merged.append(cur); cur = []
    clauses = merged; k = len(gaps)
    bounds = [s0] + [v for g in gaps for v in g] + [s1]
    if len(gaps) < k:   # fewer pauses than clauses: treat the line as one clause
        clauses = [words]; bounds = [s0, s1]
    out = []
    for ci, cw in enumerate(clauses):
        a, b = bounds[2 * ci], bounds[2 * ci + 1]
        wts = [W(w, lang) for w in cw]; tot = sum(wts); t = a
        for w, wt in zip(cw, wts):
            dt = (b - a) * wt / tot; out.append([w, round(t, 3), round(t + dt, 3)]); t += dt
    assert len(out) == len(words) and all(o[2] >= o[1] for o in out)
    res[L['id']] = out
json.dump(res, open(os.path.join(d, 'words.json'), 'w'), indent=0)
print('\n'.join(f"{k}: " + ' '.join(f"{w}@{a:.2f}" for w, a, b in v) for k, v in res.items()))
