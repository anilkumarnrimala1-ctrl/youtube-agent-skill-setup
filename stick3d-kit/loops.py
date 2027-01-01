"""loops.py — check a script is an open-loop chain (the retention technique: never leave the viewer with nothing to wonder about).
python loops.py voice/lines.json
Each line in lines.json carries "loop": the question it leaves in the viewer's head ("why?", "who found him?").
Rules: every line except the last two opens a loop; line 1's loop is the whole premise; the payoff line (second to last) has "loop": "" and
closes the first one. Prints the chain so you can read it as viewer questions."""
import json, sys

L = json.load(open(sys.argv[1]))
bad = [l['id'] for l in L[:-2] if not l.get('loop', '').strip()]
for l in L:
    print(f"{l['id']:>4}  {l['text']}\n      ↳ viewer: {l.get('loop') or '— (closed)'}")
assert len(L) >= 6, 'too short for a chain: write at least 6 lines'
assert not bad, f'lines with no open loop (the viewer can leave here): {bad}'
assert not L[-2].get('loop'), 'the second-to-last line must be the payoff that closes the chain ("loop": "")'
print(f'\nOK: {len(L) - 2} open loops, closed at {L[-2]["id"]}')
