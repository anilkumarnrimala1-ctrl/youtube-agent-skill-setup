"""Original score for "The Dancing Plague of 1518": a Renaissance-style jig in D (6/8), 35.9 s, kept light under the voice.
Sections follow main.js: frantic jig hook (0-4.65) · quiet morning, lute + harpsichord (4.65-8.29) · one recorder starts the jig (8.29-11.41) ·
fiddles join (11.41-14.04) · the whole town, bagpipe drone + drums (14.04-17.09) · the doctors, bassoon "hmm" + stinger (17.09-20.66) ·
the band on stage (20.66-23.6) · faster, worse (23.6-25.3) · collapse: the tune winds down (25.3-27.28) · the shrine: organ + chimes (27.28-31.8) ·
a puzzled pluck (31.8-34.02) · the jig starts again (34.02-end).
Instruments: core/audio/sampler.py (VSCO 2 CE / VCSL, CC0). Output: music/score.wav, music/score.json."""
import os, sys, json
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ.get('LIB', os.path.expanduser('~/lemo-opuscar'))
sys.path.insert(0, LIB)
from core.audio import sampler as S      # noqa: E402
from core.audio.sfx import SR, add, limit  # noqa: E402

DUR = 35.9; N = int(round(DUR * SR))
STEMS = ['wind', 'strings', 'keys', 'drums']
buf = {k: np.zeros((N, 2), np.float32) for k in STEMS}
def put(stem, x, t, gain=1.0, pan=0.0): add(buf[stem], np.asarray(x, np.float32), max(0.0, t), gain, pan)
def nt(inst, p, d, v=.6): return S.note(inst, p, d, v)
S.seed(1518)
E = .14   # one eighth note (dotted quarter ≈ 143 BPM)

TUNE = ['D5', 'F#5', 'A5', 'A5', 'F#5', 'A5', 'B5', 'A5', 'F#5', 'E5', 'F#5', 'D5',
        'D5', 'F#5', 'A5', 'D6', 'B5', 'A5', 'B5', 'A5', 'F#5', 'E5', 'D5', 'D5',
        'G5', 'F#5', 'E5', 'F#5', 'E5', 'D5', 'E5', 'F#5', 'A5', 'B5', 'A5', 'F#5']
BASS = ['D3', 'A2', 'D3', 'A2', 'G2', 'A2']
def jig(t0, t1, inst='recorder', v=.55, e=E, gain=.6, pan=0, drums=True, bass=True, fiddle=False, drone=False, stem='wind'):
    k, t = 0, t0
    while t < t1 - .05:
        put(stem, nt(inst, TUNE[k % len(TUNE)], e * .9, v), t, gain, pan)
        if fiddle: put('strings', nt('violin_pizz' if k % 3 else 'violins_spic', TUNE[(k + 2) % len(TUNE)].replace('5', '4').replace('6', '5'), e * .8, .5), t, .35, .25)
        if k % 3 == 0:
            if bass: put('strings', nt('cellos_pizz', BASS[(k // 3) % 6], e * 2, .6), t, .5, -.2)
            if drums: put('drums', S.hit('frame_drum', None, .7 if k % 6 == 0 else .5), t, .55, -.05)
        if drums and k % 3 == 2: put('drums', S.hit('tambourine', None, .4), t, .3, .3)
        k += 1; t += e

# 1. hook (0-4.65): the full jig, frantic
put('drums', S.hit('tambourine', None, .8), 0, .5, .3)
jig(.05, 4.5, 'piccolo', .55, gain=.45, fiddle=True)
put('wind', nt('bagpipe', 'D3', 4.4, .5), .05, .25, -.2)

# 2. quiet morning (4.65-8.29): lute-like nylon guitar + harpsichord
for k, ch in enumerate([['D3', 'F#3', 'A3', 'D4'], ['G2', 'D3', 'G3', 'B3'], ['A2', 'E3', 'A3', 'C#4'], ['D3', 'A3', 'D4', 'F#4']]):
    put('strings', S.chord('guitar_nylon', ch, .9, .45, strum=.06), 4.75 + k * .9, .5, -.15)
for k, p in enumerate(['A5', 'F#5', 'G5', 'E5', 'F#5', 'D5']): put('keys', nt('harpsichord', p, .5, .4), 4.9 + k * .55, .35, .2)
put('keys', nt('harpsichord', 'C6', .15, .5), 7.4, .35, .2)   # the door creaks: a wrong note

# 3. one recorder starts the jig (8.29-11.41), slightly hesitant, then on
jig(8.3, 11.4, 'recorder', .5, gain=.55, drums=False, bass=False)
for t in np.arange(8.3, 11.4, E * 3): put('drums', S.hit('woodblock', None, .5), t, .35, .2)

# 4. the fiddles join (11.41-14.04)
jig(11.42, 14.0, 'recorder', .55, gain=.55, fiddle=True)

# 5. the whole town (14.04-17.09): bagpipe drone, everything
jig(14.05, 17.05, 'piccolo', .6, gain=.5, fiddle=True)
put('wind', nt('bagpipe', 'D3', 3.0, .55), 14.05, .3, -.2); put('wind', nt('bagpipe', 'A3', 3.0, .45), 14.05, .2, .2)
put('drums', S.hit('crash', None, .5), 14.05, .35)

# 6. the doctors (17.09-20.66): pizzicato tiptoe, bassoon "hmm", then the stinger on "More dancing!"
for k, p in enumerate(['D3', 'F3', 'A3', 'F3', 'D3', 'E3', 'F3', 'E3', 'D3', 'C#3']): put('strings', nt('cellos_pizz', p, .25, .5), 17.15 + k * .17, .45, -.1)
put('wind', nt('bassoon', 'D3', .6, .45), 18.0, .45); put('wind', nt('bassoon', 'C#3', .5, .45), 18.3, .45)
put('drums', S.hit('crash', None, .7), 18.75, .5); put('drums', S.hit('timpani', None, .7), 18.75, .55)
jig(18.8, 20.6, 'piccolo', .6, gain=.5, fiddle=True)

# 7. the band (20.66-23.6) — loud and proud
jig(20.7, 23.55, 'bagpipe', .55, gain=.4, fiddle=True)
jig(20.7, 23.55, 'recorder', .5, gain=.35, drums=False, bass=False)

# 8. faster, worse (23.6-25.3)
jig(23.6, 25.25, 'piccolo', .65, e=E * .75, gain=.5, fiddle=True)
put('wind', nt('bagpipe', 'D#3', 1.6, .55), 23.6, .3, -.2)   # sour drone

# 9. collapse (25.3-27.28): the tune runs down, a trombone sigh, timpani thuds
for k, p in enumerate(['A5', 'F#5', 'D5', 'A4']): put('wind', nt('recorder', p, .2 + k * .1, .5 - k * .07), 25.3 + k * .28 + k * k * .03, .5)
for k, p in enumerate(['D3', 'C#3', 'C3', 'B2']): put('wind', nt('trombone', p, .4 if k < 3 else 1.0, .45), 25.6 + k * .35, .4, -.1)
for t in (25.45, 26.05, 26.5): put('drums', S.hit('timpani', None, .6), t, .45)

# 10. the shrine (27.28-31.8): soft organ, chimes
for k, ch in enumerate([['D3', 'A3', 'D4', 'F#4'], ['G3', 'B3', 'D4', 'G4'], ['A3', 'C#4', 'E4', 'A4'], ['D3', 'A3', 'D4', 'F#4']]):
    put('keys', S.chord('organ_soft', ch, 1.15, .45), 27.35 + k * 1.1, .45)
for t, p in [(29.6, 'A5'), (30.8, 'D5')]: put('keys', nt('tubular_bells', p, 1.5, .5), t, .4, .2)

# 11. why? (31.8-34.02): one held note, two puzzled plucks
put('keys', S.chord('organ_soft', ['D4', 'A4'], 2.0, .35), 31.85, .35)
for t, p in [(32.3, 'E4'), (32.7, 'C4')]: put('strings', nt('violin_pizz', p, .3, .55), t, .5, .2)

# 12. the jig starts again (34.02-end)
put('drums', S.hit('tambourine', None, .8), 34.05, .5, .3)
jig(34.5, DUR - .15, 'piccolo', .6, gain=.5, fiddle=True)

for k in STEMS: buf[k] = S.room(buf[k], size=.35, mix=.18, damp=.5)
mix = sum(buf[k] for k in STEMS)
mix *= .84 / float(np.quantile(np.abs(mix), .9999))
if float(np.abs(mix).max()) > .89: mix = np.stack([limit(mix[:, 0], .89), limit(mix[:, 1], .89)], 1).astype(np.float32)
fade = int(.4 * SR); mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
sf.write(os.path.join(HERE, 'score.wav'), mix, SR, subtype='PCM_24')
inst = ['piccolo', 'recorder', 'bagpipe', 'violin_pizz', 'violins_spic', 'cellos_pizz', 'frame_drum', 'tambourine', 'guitar_nylon', 'harpsichord',
        'woodblock', 'crash', 'bassoon', 'timpani', 'trombone', 'organ_soft', 'tubular_bells']
json.dump({'dur': DUR, 'credits': S.credits(inst)}, open(os.path.join(HERE, 'score.json'), 'w'), indent=1)
print('score.wav', DUR, 's  peak', round(float(np.abs(mix).max()), 3))
