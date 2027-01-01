"""Original score for "The Great Emu War": a bouncy outback-comedy march in G, 34.6 s, kept light under the voice.
Sections follow main.js: snare + tuba hook (0-5.45) · the farm, plucked guitar + bassoon waddle (5.45-8.85) · the army marches in (8.85-15) ·
RAT-A-TAT chaos (15-18.7) · 50 km/h tremolo run (18.7-20.8) · truck chase (20.8-23.9) · the jam: everything stops, sad trombone (24.55-26.6) ·
deflated march (26.6-29.8) · the emus win: plucky reprise and a wink (29.8-34.6).
Instruments: core/audio/sampler.py (VSCO 2 CE / VCSL, CC0). Output: music/score.wav, music/score.json."""
import os, sys, json
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ.get('LIB', os.path.expanduser('~/lemo-opuscar'))
sys.path.insert(0, LIB)
from core.audio import sampler as S      # noqa: E402
from core.audio.sfx import SR, add, limit  # noqa: E402

DUR = 34.6; N = int(round(DUR * SR)); FIRE = 15.0; JAM = 24.55
STEMS = ['wind', 'brass', 'strings', 'keys', 'drums']
buf = {k: np.zeros((N, 2), np.float32) for k in STEMS}
def put(stem, x, t, gain=1.0, pan=0.0): add(buf[stem], np.asarray(x, np.float32), max(0.0, t), gain, pan)
def nt(inst, p, d, v=.6): return S.note(inst, p, d, v)
S.seed(1932)
B = .3   # one beat at 100 BPM (half-note feel 200)

# 1. hook (0-5.45): snare roll, tuba-and-trumpet stinger on "war", a hiccup on "birds", a sad slide on "lost"
put('drums', S.hit('snare', 'roll', .5), .1, .5, .1)
for k, p in enumerate(['G1', 'D2', 'G1', 'D2', 'G1', 'B1', 'D2', 'G2']): put('brass', nt('tuba_stac', p, .2, .6), .9 + k * B, .7, -.1)
put('brass', S.chord('trumpet_stac', ['G4', 'B4', 'D5'], .3, .6), 1.6, .5); put('drums', S.hit('crash', None, .6), 1.6, .45)
for k, p in enumerate(['D5', 'B4']): put('wind', nt('bassoon_stac', p.replace('5', '3').replace('4', '3'), .15, .6), 3.25 + k * .18, .6)
put('keys', nt('xylophone', 'G6', .2, .5), 3.6, .45, .3)
for k, p in enumerate(['D3', 'C#3', 'C3', 'B2']): put('brass', nt('trombone', p, .35 if k < 3 else .8, .55), 4.15 + k * .3, .5, -.1)   # wah-wah "lost"

# 2. the farm (5.45-8.85): plucked guitar on the off-beats, bassoon waddle
for k in range(11):
    t = 5.45 + k * B
    put('strings', nt('contrabass_pizz', ['G1', 'D2'][k % 2], .25, .6), t, .7, -.2)
    put('strings', S.chord('guitar_nylon', ['G3', 'B3', 'D4'] if k // 4 % 2 == 0 else ['C4', 'E4', 'G4'], .2, .45), t + B / 2, .5, .2)
for k, p in enumerate(['G3', 'A3', 'B3', 'G3', 'D3', 'E3', 'F#3', 'D3']): put('wind', nt('bassoon_stac', p, .15, .5), 5.6 + k * B, .5, -.1)
put('wind', nt('harmonica', 'D5', .8, .4), 7.3, .4, .2)   # the farmer's grumble

# 3. the army (8.85-15): snare march, trumpet bugle call, tuba
for k in range(20):
    t = 8.85 + k * B
    if t >= FIRE - .1: break
    put('drums', S.hit('snare', 'on', .5 if k % 2 == 0 else .32), t, .45, .1); put('drums', S.hit('snare', 'on', .25), t + B / 2, .25, .1)
    put('brass', nt('tuba_stac', ['G1', 'D2', 'C2', 'D2'][k % 4], .2, .6), t, .7, -.1)
BUGLE = [(0, 'G4', .3), (.6, 'G4', .15), (.9, 'C5', .3), (1.2, 'E5', .6), (2.4, 'C5', .15), (2.7, 'E5', .15), (3.0, 'G5', .9)]
for o, p, d in BUGLE: put('brass', nt('trumpet', p, d, .55), 9.2 + o, .45, .1)
for k in range(5): put('drums', S.hit('snare', 'on', .35 + k * .08), 14.3 + k * .14, .35, .1)   # build into "fire"

# 4. chaos (15-18.7): crash, timpani, frantic xylophone runs
put('drums', S.hit('crash', None, .9), FIRE, .7, .1); put('drums', S.hit('timpani', 'drum1', 1.0), FIRE, .9)
RUN = ['G5', 'A5', 'B5', 'D6', 'E6', 'D6', 'B5', 'A5']
for k in range(28):
    t = 15.2 + k * .12
    put('keys', nt('xylophone', RUN[k % 8], .1, .45), t, .4, .3 * (1 if k % 2 else -1))
for k in range(6): put('brass', nt('tuba_stac', ['G1', 'A1', 'B1', 'C2', 'D2', 'E2'][k], .2, .6), 15.3 + k * .55, .6, -.1)

# 5. 50 km/h (18.7-20.8): tremolo strings rising, slide whistle feel
for k in range(7): put('strings', nt('violins_trem', ['D4', 'E4', 'F#4', 'G4', 'A4', 'B4', 'D5'][k], .3, .45 + k * .04), 18.7 + k * .29, .45, .2)
put('drums', S.hit('snare', 'roll', .5), 18.75, .35)

# 6. chase (20.8-23.9): fast galop, then the truck gives up
for k in range(14):
    t = 20.8 + k * .2
    if t > 23.7: break
    put('drums', S.hit('snare', 'on', .45), t, .4, .1); put('strings', nt('contrabass_pizz', ['G1', 'D2'][k % 2], .2, .6), t, .7, -.2)
    if t < 22.3: put('brass', nt('trumpet_stac', ['D5', 'G5'][k % 2], .12, .5), t + .1, .35)
for k, p in enumerate(['D4', 'C4', 'Bb3', 'A3']): put('brass', nt('trombone', p, .3, .5), 22.4 + k * .28, .45, -.1)   # running out of puff

# 7. the jam (23.9-26.6): march resumes... then silence at the jam, a sad trombone after the clicks
for k in range(2): put('drums', S.hit('snare', 'on', .5), 23.95 + k * .3, .4, .1)
for k, p in enumerate(['G2', 'F#2', 'F2', 'E2']): put('brass', nt('trombone', p, .4 if k < 3 else 1.1, .6), 26.0 + k * .32, .55)

# 8. deflated (26.6-29.8): slow tuba + clarinet, tired
for k in range(8):
    t = 26.7 + k * .4
    put('brass', nt('tuba', ['G1', 'D2', 'E1', 'B1'][k % 4], .35, .45), t, .55, -.1)
for o, p, d in [(0, 'B4', .6), (.8, 'A4', .4), (1.2, 'G4', .8), (2.2, 'E4', .9)]: put('wind', nt('clarinet', p, d, .4), 26.9 + o, .4, .1)

# 9. the emus win (29.8-34.6): plucky reprise, a gulp, the wink, final chord
for k in range(14):
    t = 29.8 + k * B
    if t > 33.6: break
    put('strings', nt('contrabass_pizz', ['G1', 'D2'][k % 2], .25, .6), t, .7, -.2)
    put('strings', S.chord('guitar_nylon', ['G3', 'B3', 'D4'], .2, .45), t + B / 2, .45, .2)
for k, p in enumerate(['G3', 'A3', 'B3', 'G3', 'D4', 'B3', 'G3']): put('wind', nt('bassoon_stac', p, .15, .5), 29.9 + k * B, .5, -.1)
put('keys', nt('glockenspiel', 'D7', .5, .6), 33.25, .6, .3)
put('brass', S.chord('trumpet', ['G4', 'B4', 'D5', 'G5'], 1.0, .6), 33.97, .5); put('brass', nt('tuba_stac', 'G1', .4, .7), 33.97, .7)
put('drums', S.hit('crash', None, .5), 33.97, .45)

for k in STEMS: buf[k] = S.room(buf[k], size=.3, mix=.15, damp=.5)
mix = sum(buf[k] for k in STEMS)
cut, back = int(JAM * SR), int(25.95 * SR); mix[cut:back] *= .05   # the jam: the band stops dead
mix *= .84 / float(np.quantile(np.abs(mix), .9999))
if float(np.abs(mix).max()) > .89: mix = np.stack([limit(mix[:, 0], .89), limit(mix[:, 1], .89)], 1).astype(np.float32)
fade = int(.5 * SR); mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
sf.write(os.path.join(HERE, 'score.wav'), mix, SR, subtype='PCM_24')
inst = ['snare', 'tuba_stac', 'trumpet_stac', 'crash', 'bassoon_stac', 'xylophone', 'trombone', 'contrabass_pizz', 'guitar_nylon', 'harmonica', 'trumpet',
        'timpani', 'violins_trem', 'tuba', 'clarinet', 'glockenspiel']
json.dump({'dur': DUR, 'credits': S.credits(inst)}, open(os.path.join(HERE, 'score.json'), 'w'), indent=1)
print('score.wav', DUR, 's  peak', round(float(np.abs(mix).max()), 3))
