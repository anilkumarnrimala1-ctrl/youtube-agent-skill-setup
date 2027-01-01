# youtube-agent-skill-setup
## What's in here

Source for the indclips / நிழல் X animated Shorts, one folder per video:

- `main.js`, `set.js`, `index.html`: the 3D scene, shots and captions
- `voice/lines.json` (+ word timings), `music/score.py` + `cues.json`, `mix.py`, `build.sh`
- `PACKAGE.md` (title, description, tags) and `FACTS.md` (sources) where present
- `engine/`: the renderer each video was built with (copied per project)
- `stick3d-kit/`: the shared kit and examples; `channel-art/`: banners and covers
- `tools/`: packaging script and data

Rendered videos, audio, stills and logs are not committed (see `.gitignore`).
Rebuild a video with `POSTER_T=1 bash build.sh` inside its folder.
