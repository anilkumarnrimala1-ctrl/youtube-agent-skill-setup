"""digits.py — put numbers back as digits in voice/words.json (lines.json spells them for the TTS): "nineteen forty-two," → "1942,".
python digits.py voice/words.json"""
import json, re, sys
U = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
T = {'twenty': 20, 'thirty': 30, 'forty': 40, 'fifty': 50, 'sixty': 60, 'seventy': 70, 'eighty': 80, 'ninety': 90}
def num(w):   # "forty-two" → 42, "eighteen" → 18, else None
    w = w.lower(); a, _, b = w.partition('-')
    if a in T and (not b or b in U[1:10]): return T[a] + (U.index(b) if b else 0)
    return U.index(w) if w in U else None
def tail(w): m = re.search(r'[^\w-]+$', w); return m.group(0) if m else ''
W = json.load(open(sys.argv[1]))
for k, ws in W.items():
    out, i = [], 0
    while i < len(ws):
        w = ws[i]; a = num(w[0].rstrip(',.?!:;'))
        nxt = ws[i + 1] if i + 1 < len(ws) else None
        b = num(nxt[0].rstrip(',.?!:;')) if nxt else None
        if a is not None and 10 <= a <= 20 and b is not None and b >= 10 and not tail(w[0]):   # a year: nineteen forty-two
            out.append([f'{a}{b:02d}' + tail(nxt[0]), w[1], nxt[2]]); i += 2; continue
        if a is not None and a >= 20: out.append([str(a) + tail(w[0]), w[1], w[2]]); i += 1; continue
        out.append(w); i += 1
    W[k] = out
json.dump(W, open(sys.argv[1], 'w'))
assert num('forty-two') == 42 and num('nineteen') == 19
print('digits:', [w[0] for ws in W.values() for w in ws if w[0][:1].isdigit()])
