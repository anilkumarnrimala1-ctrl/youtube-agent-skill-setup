# One Short, start to finish: which skill does which step

| Step | Skill / tool | This video |
|---|---|---|
| 1. Pick the idea | /yt-viral (needs 5 vidIQ credits per search), /yt-plan | Credits ran out (3 left until 29 Dec), so I chose a proven myth-buster topic myself |
| 2. Hook + script | /yt-script `hookscore.py` | 9 hooks scored; winner 60/100: "You think Napoleon was short? …" |
| 3. Storyboard + drawing | /directing-stickman-videos (A5 Historical Cartoon), made in code | 5 shots in `scene.js`, `sets.js`, `figures.js` |
| 4. Voice | Kokoro TTS, offline and free (`voice/lines.json` → `voice/*.wav`) | 6 lines, British male voice (bm_george) |
| 5. Music + sound effects | `music/score.py` (sampled orchestra), `mix.py` | original march; music ducked under the voice |
| 6. Frames → video | Lemo-Opuscar renderer, 24 fps, 1080×1920 | `./build.sh` → `napoleon-height.mp4`, −14 LUFS |
| 7. Title + description + tags | /yt-package `title.py`, /yt-seo | title scored 100/100 |
| 8. Subtitles | timeline → `subtitles_en.srt` | burned in, plus the .srt file |
| 9. Upload | vidIQ (free, 3 YouTube uploads a day), posted only after your OK | |
| Later | /yt-retention, /yt-comment, /yt-audit (after views come in); /yt-chapters, /yt-edit, /yt-shorts are for long videos | |

To make the next one: copy this folder, change `voice/lines.json`, `timeline.js` (shots, captions, key times), `scene.js` and `sets.js`, then run `./build.sh`.
