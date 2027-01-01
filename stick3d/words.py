"""words.py — word timings for Kokoro lines without a speech recogniser (Whisper's model host is blocked here).
python words.py voice/lines.json voice/  →  voice/words.json  {id: [[word, t0, t1], ...]}
Method: the clause pauses (punctuation) are found as the longest silences in the audio; inside each clause the speech
time is shared out by each word's phoneme count. shortcut: about ±0.1 s per word; switch to Whisper alignment when huggingface.co is reachable."""
import sys, os, json, re, numpy as np, soundfile as sf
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

res = {}
for L in lines:
    x, sr = sf.read(os.path.join(d, L['id'] + '.wav')); x = x.mean(1) if x.ndim > 1 else x
    words = L['text'].split(); lang = L.get('lang', 'en-us')
    clauses, cur = [], []
    for w in words:
        cur.append(w)
        if re.search(r'[,.:;!?]$', w): clauses.append(cur); cur = []
    if cur: clauses.append(cur)
    gaps, s0, s1 = silences(x, sr)
    k = len(clauses) - 1
    gaps = sorted(sorted(gaps, key=lambda g: g[1] - g[0], reverse=True)[:k])
    bounds = [s0] + [v for g in gaps for v in g] + [s1]
    if len(gaps) < k:   # fewer pauses than clauses: treat the line as one clause
        clauses = [words]; bounds = [s0, s1]
    out = []
    for ci, cw in enumerate(clauses):
        a, b = bounds[2 * ci], bounds[2 * ci + 1]
        wts = [nph(re.sub(r'[^\w\']', '', w) or w, lang) + 1.5 for w in cw]; tot = sum(wts); t = a
        for w, wt in zip(cw, wts):
            dt = (b - a) * wt / tot; out.append([w, round(t, 3), round(t + dt, 3)]); t += dt
    assert len(out) == len(words) and all(o[2] >= o[1] for o in out)
    res[L['id']] = out
json.dump(res, open(os.path.join(d, 'words.json'), 'w'), indent=0)
print('\n'.join(f"{k}: " + ' '.join(f"{w}@{a:.2f}" for w, a, b in v) for k, v in res.items()))
