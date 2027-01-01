# 3D stick-figure Shorts — recipe (channel ALONE 5 7 5 7)

Look: three.js 3D sets (night/day sky, fog, firelight, shadows, depth-of-field, bloom) + flat 2D stick figures on
billboards (round white heads, thick ink outlines, patterned tunics, expressive brows) that cast real shadows.
A camera cut every ~2–2.5 s, 1–2-word captions in sync with the voice (white, black outline, y≈1330).
Story method: punchy true history/science story, 8–11 narrated lines, 35–45 s, a hook line first, "Follow for more history!" last.

## 0. Restore (fresh container)
- Kit files: read every path of this artifact with read_file (paths=[...]) and copy them to ~/stick3d-kit/ (keep folders).
- Library: `git clone --depth 1 https://github.com/lemomo-ai/lemo-opuscar ~/lemo-opuscar && sh ~/stick3d-kit/lemo-setup.sh deps voice music`
  (if setup.sh needs the library path: `LIB=~/lemo-opuscar`). Python = ~/lemo-opuscar/.venv/bin/python. Chromium/Playwright are preinstalled.
- New project: `cp -r ~/stick3d-kit/example ~/<slug> && cp -r ~/stick3d-kit/engine ~/<slug>/engine` (pages only see the project folder).

## 1. Story + voice
- voice/lines.json: a list `[{"id":"l1","text":"...","voice":"am_michael","speed":1.05}, ...]` (same shape as the example; speed 1.05–1.1).
- `cd ~/lemo-opuscar && .venv/bin/python core/tts/tts.py ~/<slug>/voice/lines.json ~/<slug>/voice/` → wavs + dur.json
- `.venv/bin/python ~/stick3d-kit/words.py ~/<slug>/voice/lines.json ~/<slug>/voice/` → words.json (estimated word timings)
- Line starts: first at 0.3 s, then previous start + duration + 0.3 s. DUR = last end + 0.5.
- **Open-loop script (mandatory).** Every line answers the viewer's last question and opens a new one ("wait, what?" → next line).
  Give each line a `"loop"` field: the question it leaves in the viewer's head. The payoff (second-to-last line) has `"loop": ""` and closes
  the hook's question; the last line is the follow ask. Keep the biggest surprise for the payoff. Check with
  `python ~/stick3d-kit/loops.py ~/<slug>/voice/lines.json` (fails if any line lets the viewer leave). Example: example5 (Onoda), 11 loops.
- **Owner's notes (2026-12-10), apply to every film:** hook line = curiosity, not summary ("One Japanese soldier refused to believe WW2 was over… for 29 years").
  First 3 s: voice starts at 0.1 s, a hit on frame 0, something already moving/counting on screen. Gaps between lines 0.15 s (START: t=.1, +dur+.15), TTS speed 1.15.
  Give the hero an emotional conflict line (what it cost him). One suspense beat before the reveal ("Would he obey?") with music
  building then a short silence before the payoff hit. Captions size 124. Last line is a comment-bait question with two sides
  ("Was he a symbol of loyalty, or a man trapped by his orders?") shown on screen with "COMMENT ↓", not "Follow for more".

## 2. Set + film (copy the example's structure)
- set.js: build the world with engine/world.js (makeStage, nightSky, terrain, grass, block/place, stdMat + engine/tex.js textures, torch/campfire/flame/smoke).
- main.js: START times, cast (person/goose/dog Flats + Actor wrapper that redraws only on pose change), `stage(t)` placing every actor by story time,
  SHOTS table `[t0, camFrom, camTo, lookFrom, lookTo, fov, optionalFollowFn]`, overlay captions via chunks/drawCaption, window.EV foley events, window.TEXTS, window.READY.
- engine/stick.js drawPerson costume/pose options are documented at the top of the file; add new costumes/props/animals there if the story needs them.
  Already there: hats galea / cap / slouch (pinned, hatCol, band) / coif / beret (hatCol, feather) / tall / bicorne / kepi / shako (plume) / bowler (hatCol, band); skirt (long dress); patterns plaid / bands / scale / pockets / suit (tie colour `tie`); props spear / sword / torch / bowl / rifle / binoc / pipe / drum / scroll / cash / case;
  animals drawGoose, drawDog, drawEmu, drawRabbit, drawPig (+ Flat factories).
- Daytime: `daySky(S)` (world.js) instead of nightSky, and in main.js `S.bloom.strength = .25; S.bloom.threshold = .97` or the white heads glow.
- `grass(S, f, { blade: { cols: [...], ears: '#f6e09a' } })` recolours the grass (wheat with ears); example2 = emu-war (daylight, vehicles, animals), example3 = dancing-plague (town, big crowds, animation layer); example4 = eiffel-con (Paris, interiors, signs, fx.js TRANS/MOOD lists).

## 2b. Animation layer (use it in every film)
- `import { Actor, walk, dance } from './engine/stick.js'` and `{ easeOut, cutKick } from './engine/world.js'` — don't copy the old local Actor/walk from the examples.
- `Actor.now = t` first thing in render(t). Actor adds blinking and breathing on its own, and reads `squash` (−.1…+.1) for squash & stretch.
- `walk(ph)` and `dance(ph, k)` have overlapping action (arms/head trail the body) and squash built in; never quantise the phase.
- Camera: `u = easeOut(...)` for each shot's move, and `shoot(S, pos, look, { fov: fov * (k ? cutKick(t - t0) : 1) })` for a punch on every cut.
- Preview a slice without a full render: support `?from=<s>&len=<s>` in main.js (see dancing-plague) and run video.mjs with `--q 'from=11&len=6' --out <proj>/out/preview.mp4`.

## 2c. Look of a top history Short (fx.js — use it in every film)
Studied from six high-performing animated history Shorts (techniques only; never copy their characters, art, music or scripts):
- **No hard cuts.** Enter every shot with a transition: `wipe(ov, t, tc, 'trunk'|'planks'|'pillar'|'dark', { dir })` for a change of place
  (a foreground object sweeps past and the cut hides behind it; 'dark' for time skips) or `whip(ov, S.renderer.domElement, t, tc)` within one place.
  Keep a TRANS list next to SHOTS (one entry per shot); drop cutKick to .04 on whips and 0 on wipes. Camera never stops: every shot pushes in or tracks.
- **Light each beat.** `mood(ov, 'golden'|'dusk'|'night'|'storm'|'neon'|'interior'|'memory'|'day')` right after `ov.clearRect`, before overlays and captions.
  Keep a MOOD list next to SHOTS. Use time of day to tell time passing (day → dusk → night).
- **Facts in the world.** Put the key fact on a sign or document inside the set: `new THREE.MeshBasicMaterial({ map: TX.tex(signTex('PARDON', { sub: 'one crime, next week', style: 'paper' })) })`
  (style board | paper | banner), and cut to a close insert of that prop. Overlay tags only for names/dates.
- **Hook = whole premise in one sentence** over a slow push-in, with the character holding the proof up to camera. Best topics: a clever trick or loophole with a twist ending; 45–60 s.
- **No "?" loop ring on screen** (owner's note, 2026-12-11: remove the ? mark). Keep the open loops in the script only; do not call `loopRing`. **Show the open loop.** `loopRing(ov, t, OPENS, CLOSE, { x: 540, y: 1172, r: 40 })` (fx.js): a red unfinished ring with "?" just above the
  captions, pulsing on each line start (OPENS = line start times), closing into a green tick on the payoff word (CLOSE).
  Colour the one payoff word per line red: `drawCaption(ov, CAPS, t, { hot: /^(trick|panda|snowman|over)$/i })`.
- Order in render(): composer.render → ov.clearRect → whips → mood → wipes → tags/bigText → loopRing → captions.

## 3. Check before rendering (mandatory)
- `cd ~/lemo-opuscar && node core/render/still.mjs ~/<slug> <one time per shot> --size 1080x1920`, tile them with ffmpeg xstack, LOOK at them.
- Known traps: camera inside rock/grass (full green/grey frame) → raise/move camera; actors hidden behind terrain; subject out of the narrow portrait frame
  (half-width ≈ 0.56·tan(fov/2)·distance) → aim look at the actor; a Flat with flip changes which side its head is on; big overlay text covering the subject.
- The LAST still of a still.mjs batch is sometimes a full green frame: re-render that time alone before believing it.
- Never `rm -rf` a folder you are cd'd into (the safety check blocks it); still.mjs overwrites stills anyway.
- Frames take ~2 s each (software WebGL). Skip readcheck.mjs (renders every frame single-threaded, ~30 min); keep captions `pass: true`.

## 4. Music, mix, build
- music/score.py: original score with core/audio/sampler.py instruments, sections matched to the story beats. mix.py: recipes for the EV types used.
- `bash ~/<slug>/build.sh` (POSTER_T=<a strong moment>). Check: duration, `ffmpeg -af ebur128` ≈ −14 LUFS, a contact sheet of the final MP4.
- Fixing a few frames after the full render: render them with still.mjs at t=n/24 and splice with trim+concat (not overlay).

## 5. Facts
- Only well-documented stories; FACTS.md with sources; mention legend/uncertainty in the description. Never copy other creators' characters or footage.

## Character variety (owner's note, 2026-12-11: "they're all the same")
Every person gets their own design via drawPerson costume keys (engine/stick.js):
`leg` (leg length px, 140 default; 200–260 = long stick legs), `tall` (body height), `wide`, `head`,
`shape` egg|pear|box|broad, `skin`, `hair` short|side|curly|spiky|bald|long + `hairCol`, `beard`, `moustache`,
`nose` round|long|button, `glasses`, `ears`, `cheeks`, `vest`, `scarf`, `shorts`. Mix 3–4 of these per character; never repeat a combo in one video.
Look (owner's reference, 2026-12-11): bright saturated daylight (`mood 'sunny'` + `#stage canvas{filter:saturate(1.4) contrast(1.06) brightness(1.04)}` in index.html),
green grassy ground, blue fog, pure white heads with a double pen outline, big eyes + bold brows, capsule torsos with quilting, thin long stick legs.
- 3D backgrounds: use engine/scenery.js (mountains, trees, house, fields, rocks, bushes) in every set; never leave an empty horizon.
- Life + depth: engine/extras.js crowd() for background extras (all different), motes() on sunny shots; S.dof aperture .004 / maxblur .02, and keep each shot's look point ON the characters so they stay sharp.

## Expressions (persona)
- costume `persona`: smug | cheery | grumpy | cool | nervous | dopey. It remaps the scripted neutral/smile/grin faces to that character's look; worried/angry beats and explicit `eyes` stay as written.
- new face parts: eyes 'half' (lid + half pupil), 'side' (side-glance), 'happy' (^ ^); brows 'raise' (one up, one down); mouths 'whistle', 'bigteeth', 'wobble'.
- Give every main character a different persona; extras get a random one.

## Outfit layers
- costume keys: jacket (+lapel, button), collar, suspenders, sash, strap (with buckle plate), buckle (big belt buckle; needs belt), badge (star), bib (number), fringe; patterns 'stripes' and 'check' (p1 colour) beside plaid/pockets/suit.
- Dress every main character with a different combination; crowd() pal can list jacket/collar/suspenders/sash/strap/buckle options.
- Heads: always near-round (headShape only squashes ±4%). Faces sit in 3/4 view: c.turn (default ±.35, varied per character) shifts the features; eyes close together (r*.26); cool cel shadow on the lower head.

## Retention rules (added after "why not viral")
- Second 0 must show the strangest image of the story already moving (bear drinking beer, runner waving from a car). No static title card first: the hook headline sits over that moving shot.
- Target 30–40 s, never over 45 s. Cut any line that doesn't add a new surprise.
- The last line should loop back into the first frame so replays feel seamless.
- Titles create a question, e.g. 'This Bear Was a Real Soldier', 'He "Won" the Olympics… in a Car'. Not a plain topic label.
- One niche per channel, one Short a day. Judge a video after 72 h, not minutes.

## Story shape (next videos)
- Frame each story as a hidden reason: "How one X did Y" / "Why X works". The payoff answers the question.
- One main character the camera stays with; a landmark set (castle, street, station, ship); a prop in hand in nearly every shot.
- 30–40 s, strange moving image at second 0, loop the ending back to the start.

## Direction upgrade (studied from top story-Shorts, Dec 2026 — techniques only, never their characters, scripts or art)
What the best channels in this style do, and what to copy in every film:
1. **No title card. Open mid-action.** Frame 1 is already the story: someone doing the strange thing, camera moving. The narration's first words name the character and the act ("He bumped into…"). Keep any hook text tiny or drop it.
2. **Characters fill the frame.** The main character's head + body take 40–70% of frame height in most shots. Big sets are for 1–2 establishing beats only. Shoot 1–3 m from the actors.
3. **Layer depth.** Put a cropped head/shoulder or prop huge in the near foreground (over-the-shoulder), the subject in focus, a packed crowd behind. Strong DOF (aperture ≈ .006–.01).
4. **A new angle every 1.5–3 s, almost never a static frame.** Each shot is a continuous dolly/orbit/push-in; change angles on a whip pan with motion blur. Mix: close-up face → insert of the object → wide reaction → top-down.
5. **Insert shots** of the key object (a cue tip, a rail coupling, a map table): macro close-up, camera nearly touching it.
6. **Reaction cutaways**: 2–4 bystanders with wide eyes/open mouths after every surprising line.
7. **Captions small and plain**: white, black outline, 1–3 words, ~84 px, just below centre (`drawCaption` defaults in story.js now do this; set `capHot: true` only if you want coloured keywords).
8. **Graphic devices** (story.js `overlays`): `label()` cream boxes for times/numbers ("2 MINUTES"), `bubble()` thought bubbles showing what a character imagines, `arrow()` red pointers on inserts. Use sparingly: 3–5 per film.
9. **Warm, saturated, rich sets**: textured interiors (wood floors, wallpaper, lamps), golden or dusk light, bright cartoon skies outdoors. Never a flat grey day.
10. **Story = one character, one clever/dumb act, one twist, one consequence.** "He did X" titles. Dialogue lines inside narration ("Who wants to bet?") make it feel like a scene, not a lecture.

## Character design upgrade
- Feet are shaped boots (sole, toe, shine) that point the way the face turns. `boot:'#5a3a22'` sets the colour, `bootTop:1` gives tall riding/army boots.
- Hands are bigger mittens with a thumb. `gloves:1` gives white cartoon gloves with a cuff (officers, mayors, butlers, showmen).
- `bandage:1` (config or pose) wraps a white band round the head.
- Characters now take the set's light (emissive .32, was .5): warm lamps tint them, night scenes darken them. Light key characters on purpose.
- Give each lead 2–3 props that tell their job at a glance (hat + gloves + boots), the way the best story-Shorts do.

## Dress code (wardrobe)
- `DRESS` in stick.js has 17 ready outfits: soldier, officer, doctor, nurse, chef, farmer, sailor, police, cowboy, banker, mayor, worker, miner, scientist, king, priest, pilot. Use `person(S, { ...DRESS.chef, tunic: '#fff' })` and override what the story needs. See wardrobe.png.
- New garments: `coat` (long open coat with tails), `apron`, `pockets` (flap chest pockets on any outfit), `medals:n`; new hats `chef`, `crown`.
- Clothes are flat with outlined details (pockets, belts, buckles, collars) like the best story-Shorts. The old diagonal quilt texture is now opt-in (`quilt:1`).
- Rule: the outfit must say the job before the narration does. Every lead gets one hat + one garment + one accessory.

## Face expressions
- `EXPR` in stick.js has 20 moods: neutral, happy, laugh, proud, smug, deadpan, suspicious, shocked, surprised, scared, horrified, furious, shouting, sad, crying, nervous, determined, dizzy, sleepy, embarrassed. Use `{ face: EXPR.shocked }` or mix: `{ face: { ...EXPR.smug, sweat: 1 } }`. See expressions.png.
- New face parts: eyes `deadpan` (white eye, heavy lid), `glare`, `tiny` (pinprick terror pupils), `spiral`; mouths `gasp` (open with tongue), `grit` (gritted teeth), `clench`; extras `tears`, `gloom` (horror lines), `anger` (vein), `blush`.
- Fixed: `brows:'angry'` and `'worried'` were drawn swapped. Angry now has inner ends down.
- Rule: change the face on every story beat. The reaction cutaway (rule 6) must show a different EXPR than the shot before it. Big moments get the strong ones: shocked, horrified, furious.

## Buildings and atmosphere (engine/town.js)
- `atmos(S, 'golden')` sets sky, fog, fill light, sun, exposure and bloom in one call. Looks: noon, golden, dusk, night, overcast, storm, interior. Default to golden or dusk; flat noon light is the least cinematic.
- `storefront(S, H, x, z, { sign, wall, lit, ry })`: timber false-front building with sign board, cornices, porch, posts, sloped awning, windows (glowing warm when `lit`), batwing doors on a SALOON, and a barrel + crate on the porch.
- `room(S, { bar, windows, paper })`: interior with plank floor, wainscot + wallpaper, beams, windows with light shafts falling in, optional bar with a bottle shelf.
- `lamp(S, x, y, z, { kind: 'lantern'|'bulb'|'shade' })`: hanging lamp with a real flickering light and a glow halo. Every night or interior scene needs 2+ lamps near the actors.
- `shaft(S, src, dst)`: light beams through windows/doors/trees. `dust(S, box)`: floating motes that catch the light. Use both indoors.
- Props: `barrel`, `crate`, `bottles`. Fill the foreground and the edges of the frame with them (layered depth, rule 3).
- Keep far mountains low (h 14–34) and far away (r0 ≥ 230) around towns, or they loom over the sky.
- Rule: every set needs a light source you can see (sun, window, lamp, fire) and warm/cool contrast. Characters now take that light.
- Demo: demos/town/main.js (street at golden hour / night, saloon interior). See atmosphere.jpg.

## Numbers inside the scene (engine/info.js; studied Dec 2026, techniques only)
Put the key number or headline ON a prop in the world, not only as a floating tag. Shoot it as a 1–2 s insert (fov 30–40, close) on the word that says it.
- `newspaper(S, { name, headline, sub, draw })`: a front page a character holds up, for public reaction ("NOODLE LINE?") or the twist.
- `calendar(S, { label: 'MONTH' })` + `cal.show(n, prev, u)`: tear-off page flips as time passes. Use it instead of "6 MONTHS LATER".
- `dial(S, { min, max, unit, red, label })` + `g.set(v)`: gauge whose needle swings into the red on heat, pressure, speed, tons.
- `board(S, { w, h, draw })` + `b.set(p)`: pinned map or diagram that draws itself as p goes 0→1 (routes, distances, a plan).
- Pair each with a macro close-up of the mechanism the story turns on (a valve, a hose, a sight, a wheel, a bolt), shot low and near.
- Mark time with light: the same place at noon → dusk → before dawn, with a calendar insert between.
- Story spine that keeps people watching: problem → expert or rival mocks the odd idea → it's tested → it works → the rival's face. End on a question.
- Demo: demos/info/main.js. Picture: info-props.jpg.

## New elements (engine/elements.js + stick.js; studied Dec 2026, techniques only)
- Characters: `hat: 'aviator'` (leather flying helmet, goggles up; `goggles: false` hides them), `hat: 'boater'` (straw, `band` colour),
  `monocle: 1`, `cigar: 1` (lit, with smoke), `pencil: 1` (behind the ear), `hair: 'wild'` (bald with big white side tufts, the inventor look).
- `water(S, { x, z, w, d, y, col })`: glossy rippling water that reflects the sky. Use it for dams, lakes, the sea, a garden tub.
- `pipe(S, pts, { r, flange, clamp })`: metal pipeline with flanges and red clamp bands, bending through points. `hose(S, pts, { col })`: rubber hose with brass couplings.
- `poles(S, [[x,z]…])`: telegraph poles with sagging wires, to line roads and railways.
- `tally(S, { title, note, rows: [[label, n, col]…] })` + `t.set(p)`: painted scoreboard whose tally marks grow.
- `skyEnv(S)`: a sky reflection for any shiny material (`envMap: skyEnv(S)`). Metal without it renders black.
- Picture: elements.jpg. Demo: demos/elements/main.js.

## Graphic design (studied Dec 2026, techniques only)
- The only floating text is the 1–2 word caption: heavy white, thin dark outline, soft shadow, lower-middle of the frame. Every other word or number is printed on something in the scene.
- At most ONE floating tag or stamp per shot, and only when no prop can carry it. Never stack a label, a tag and a stamp together.
- Table map (`drawMap` inside `board`): parchment with a dark edge, contour rings, a coast strip, stencil labels (AIRFIELD / PORT), dashed borders,
  and colour-coded routes that draw themselves: hero = cyan zig-zag (`zig`), rival = straight red, plus a vertical scale bar ("300 KM"). Shoot it from straight above on a wooden table.
- `checkgrid(S, { title: '30 DAYS' })` + `set(n)`: a days grid that fills with red ticks, to show a deadline running out. Put it on the same table as the map.
- Colour: one accent per story (red for the rival, cyan for the hero) used on the map, the props and the clothes alike.
- Picture: map-design.jpg. Demo: demos/map/main.js.
