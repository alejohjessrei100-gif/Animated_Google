# WORKFLOW.md: how to make a short in this repo

Hand this file to a new session and say "follow WORKFLOW.md". It is self-contained. `CLAUDE.md` (project rules) is loaded automatically and wins on any conflict for the Gus pipeline.

There are two pipelines. Pick by the request:

| Pipeline | Use when | Look | Build |
|---|---|---|---|
| **A. Gus short** | "make a video" from a voice mp3 (how-built, how-invented, escalation scripts) | 3D storybook world, 2D cards, star = Gus | Three.js (`projects/<name>/web`), published as a render-page Artifact |
| **B. What-if short** | "What if you were born as ___" life-story shorts | flat 2D vector, chibi kid to adult, 9:16 | Remotion (`projects/<name>`), rendered to MP4 here |

Default is A. Use B only when the user says "what if born as", sends the `what-if-born-as-*` skill zips, or asks for the samurai-style format.

## 0. Standing rules for the user (apply to both)

- Do what was asked. Do not offer alternatives nobody asked for (the user said so, angrily, more than once). Do not take actions beyond the request.
- "Don't return it until it comes back clean." Run every check, fix everything that looks wrong, then deliver. Report problems honestly; never say "checked" for something you did not check.
- Never claim a sound, shot or file is right if you did not verify it. If you only measured loudness, say so.
- If the user sends a file or zip, read the WHOLE file before using it, and say if you only skimmed it.
- Keep the user's email and personal details out of any external request.
- "Don't do anything yet" means answer only.
- No emoji in titles or descriptions.
- Commit and push after each step (trailer lines come from the session's own reminder; branch from the session instructions).
- When the user says "Title and desc": reply with a plain-text title and a description with hashtags, no emoji.
- When the user says "New script": see section A1. Give the one-line version (no spaces between sentences) for ElevenLabs. Boring topics get rejected ("make that interesting").

## 1. Repo map

```
CLAUDE.md               rules for pipeline A (auto-loaded)
WORKFLOW.md             this file
growth/ESCALATION_TEMPLATE.md   the 7-step script template (A)
growth/WINNER_FORMULA.md        copy the engine, never the premise
growth/PLAYBOOK.md, IDEAS.md    retention notes, topic ideas
template/web            starter for A (engine, toon.js with Gus, render page, demo story)
lib/scenery.js          scenery kit (backdrop, clouds, houses, street, trees, smoke)
tools/                  one-command tools (below)
assets/sfx, assets/music   Mixkit sounds (by id) + coded sounds (by name); music beds
projects/<name>/        one folder per video
```

Tools (all under `tools/`): `new_video.sh`, `script.sh`, `voice.sh`, `mix.sh`, `stills.sh`, `autocheck.cjs`, `continuity.cjs`, `qa_render.sh`, `save.sh`, `sfx_bus.py`.

## A. Gus short (Three.js)

### A1. Script (before the voice)

1. Use the 7-step template in `growth/ESCALATION_TEMPLATE.md`: seed, 4 escalation loops (obvious flaw, counter-measure, hidden or technical threat, survival or scale), a counter-intuitive twist ("that [planted feature] is not there to X, it is there to Y"), then dressing and a dry "Congratulations, you have built...". Visual-only nouns. About 210-220 words for 60 s.
2. Title formula: "How a [simple object] Becomes a [iconic or complex build]" for real builds and inventions. No emoji.
3. Follow `growth/WINNER_FORMULA.md`: copy the engine, not the premise (no repeating gold, vaults or hiding).
4. Check before delivering: the hook has stakes, every "But" is a real threat that the "So you" visibly solves, the twist uses a feature planted earlier, the payoff lands.
5. Deliver the script plus a one-line version with no spaces between sentences. `tools/script.sh <script.txt>` gives word count, length at 1.25x, lint, and the one-line version.

The user records the voice in ElevenLabs and sends the mp3.

### A2. Build

1. `tools/new_video.sh <name> "Title"` copies the template and the scenery kit into `projects/<name>/web`.
2. `tools/voice.sh <voice.mp3> <name> ["prompt words"]` speeds the voice to 1.25x, gets whisper word timings (`HF_HUB_DISABLE_XET=1`), writes `web/words.js` (digits for numbers, But/So), prints END. Fix split number tokens in `words.js` by hand if needed.
3. Write `web/world.js` (set pieces, built with the scenery kit) and `web/story.js` (beats timed to `words.js`). Use the most recent finished project as the pattern: `projects/microwave/web/{world.js,story.js}` and `projects/alcatraz/web`. Reference props go in `toon.js` (`PROPS`).
4. `projects/<name>/audio/sfx_cues.py` is the cue table: `W, P = 'peak', 'on'`, then `CUES = [(time_s, id, W|P, max_len_s, gain_db), ...]`. Ids are file names in `assets/sfx` (Mixkit numbers or coded names). Whoosh on big camera moves and cuts, a sound on every pop-in.
5. `tools/mix.sh <name> [MusicName]` builds the mix: music -21 dB, voice compressed, loudnorm I=-14, TP=-2.

### A3. Look and camera rules (the "Sinking Tower" standard is the minimum)

- No floating text signs or labels. Story props that carry text (a letter) are fine.
- Solid ground by default; show soil cutaway only when digging matters, revealed on the word.
- Painted storybook clouds, never 3D sphere clouds. Detailed buildings (timber/brick/plaster walls, shingle roofs, dormers, chimneys with smoke, framed windows, doors, hedges). Layered background: sky gradient with sun glow, 3 mountain ranges, hills, fields, far town, plus life (windmill, balloon, birds, smoke).
- Characters: 2D cards from `toon.js`. Star is Gus (box head, flat-top, gold tooth, red sleeves, blue overalls). Cousin Steve is in every trio.
- Camera = one continuous flight. Give every camera key `whipIn: false, ein: 0.5-0.9`. At most 2 hard cuts per video, each `whipIn: true`, on a word onset. Never static for more than about 1.5 s. Never cut characters off at the frame edge.
- Frame 0 is mid-action.
- Rendering stays as the engine has it (MSAA, AO, tinted ink edges, ACES, bloom, DOF, grain, vignette, sky env, shadows).
- Captions: 1-2 words, Lilita One, white with black outline, placed by the template's `drawCaption` (it moves each caption to the first slot that covers no face).
- Underground mood when the camera goes below ground (see `projects/sinking-tower/web/story.js` `frame()`).

### A4. Story logic and continuity (must pass before delivery)

The video must make sense as a physical world.
1. `node tools/continuity.cjs projects/<name>/web`: characters must report zero appears/vanishes/teleports. Characters enter and leave by walking along `pathAt` waypoints (max about 2.5 m/s). A position jump is allowed only across a hard cut (`whipIn: true`). Walking speed over about 3 m/s is flagged as a teleport.
2. Read the prop list it prints. Every prop needs a visible reason to appear and to leave (dropped in, carried, built on screen, put in a hand, already there). Nothing "poofs". Things that matter stay (shells, wrappers, puddles).
3. No duplicate or orphan objects. Anything mentioned in the voice is on screen at that moment and stays.
4. Every room and building is complete: roof or ceiling, walls, floor, windows, doors. Characters must not walk through walls (the checker reports "buried").
5. Set pieces are already there when the camera arrives. Scale and layout make sense.
6. Look at the stills with a skeptical eye ("where did that come from? where did it go? why is there no roof?") and fix each item.

### A5. Checks and delivery

1. `node tools/autocheck.cjs projects/<name>/web` until it prints ALL CLEAR (use a step of 2 for speed while iterating, then once more before publishing). It flags caption over a face, character cut off at the frame edge, buried character, camera inside a solid, camera static 1.5 s, Gus off-screen 1.2 s. Intentional exceptions go on the camera key: `noGus`, `reveal`, `whipIn`.
2. `tools/stills.sh <name> "<frames comma separated, or 0-149>" [width] [cols]` writes `projects/<name>/stills/sheet.jpg`. Look at it. The checker cannot judge smoke, fog or empty shots.
3. Publish the render page (`web/index.html`) as an Artifact with `capabilities: {"downloads": {}}`, files map for `paint.js toon.js engine.js scenery.js words.js world.js story.js app.js mix.mp3 LilitaOne.ttf`, icon "video". Republish with just the changed files.
4. Tell the user: render it on the phone GPU and upload the exact saved MP4 (gallery or chat sharing re-encodes to 720p with a rotation flag). `tools/qa_render.sh <video.mp4>` checks an uploaded render.
5. Commit and push.

## B. What-if short (Remotion, 9:16)

Source skill: `what-if-born-as-life-story` (long-form 16:9) plus the user's Shorts version. If the Shorts `SKILL.md` was not uploaded, work from this table (it came from the user):

| Part | Shorts version |
|---|---|
| Frame | 9:16, 1080x1920, backgrounds redrawn for the tall frame |
| Length | 45 s, 60 s, 90 s or 3 min; start with 60 s, about 180 spoken words |
| Story | One wound, one betrayal, one payoff; no chapter cards |
| Hook | About 9 s, two feats, the hero's name on the first frame |
| Shots | About 1.8 s each, something changes at least every 2 s |
| Text | 2-4 word captions throughout |
| Layout | One main subject, one large overlay at a time, key content away from the edges YouTube covers (top 250 px, bottom 420 px, right 150 px) |
| Mid-video pause | None; comment request goes in a pinned comment |
| Ending | Short, stops on the question, leads visually back into the opening |

Outline for 60 s: 0-9 hook, 9-24 birth/childhood with one clue that pays off, 24-31 tragedy, 31-41 rise, 41-49 betrayal, 49-60 showdown, payoff, final question. Keep the bright look, blurred backgrounds (about 55%, characters sharp), visible hands, "Remember that" plants and payoffs, approval stages. Character style: chibi for kid/baby, semi-real for adults, dark outline `#1F1A1A`, hard cel shadow, signature colour + signature item shared between kid and adult versions. Timings, caption sizes and margins are starting points, not tested results; tell the user to check the first video on a phone and use the retention graph.

### Stages (one stage per reply; wait for approval at the marked ones)

1. **Script.** The user usually supplies it. Do not rewrite it.
2. **Voice in.** Convert to `public/vo.mp3`. Keep the 1.25x speed (about 175 words per minute, the pace the skill assumes) unless told otherwise. Word timings: `tools/voice.sh` / whisper; save `public/beats.json`.
3. **Character and environment sheets (APPROVAL).** Characters are SVG React components (`src/rig.tsx`, looks in `src/cast.tsx`), sheets in `src/Sheet.tsx`, sets in `src/sets.tsx`. One sheet per character with kid and adult, front/3-4/side, six expressions, hands, swatches, name pill; one sheet per location with day and dusk plus the four parallax layers. Render with `npx remotion still` and send with SendUserFile. Wait for approval.
4. **Beat sheet and SFX timeline (APPROVAL).** `make_beats.py` style: about 38 shots, each with time, narration line, visual, camera, one overlay, sound cues; plus 2-4 word captions from the word timings. Publish the SFX timeline page as an Artifact (a row per cue with a player, tagged "coded" or "Mixkit"). Wait for approval.
5. **Build.** Shots in `src/Shots.tsx`, stage helpers (tall background with parallax and blur, characters, flash, shake, sparks, dust, overlays, captions) in `src/stage.tsx`, `src/Main.tsx` sequences the shots over `public/mix.mp3`.
6. **Audio.** Cue file for `tools/sfx_bus.py`, then ffmpeg mix: voice compressed, music -24 dB sidechain-ducked under the voice, loudnorm I=-14 TP=-2.
7. **Check.** Render one still per shot (`npx remotion still ... --frame=N --scale=0.3`), tile into a contact sheet, look, fix, then render a 30 s preview (`Preview30s`) and send it. Then the full render (it takes only a few minutes here) and the project zip (without `node_modules`, `out`).
8. **Deliver** with SendUserFile and give the render commands for the user's PC.

### Environment notes (this container)

- Remotion needs the browser path: `--browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`. Do not install another browser. `npm install` works; `@remotion/google-fonts` fonts are not used (Lilita One is loaded from `public/fonts`).
- Render: `npx remotion render src/index.ts Main out/video.mp4 --codec=h264 --crf=18 --concurrency=4` (about 6-7 min for 65 s). Stills take about 3 s each.
- For synthesized sound effects: `pip install numpy scipy`, see `projects/samurai_whatif/synth/synth.py` (34 coded sounds). Copy finished clips into `assets/sfx` so `sfx_bus.py` finds them by name.

## Sound-effect honesty rule (both pipelines)

Mixkit ids have no descriptions in the repo. Do not label a clip "heartbeat" or "hammer" unless you know it is one. When a sound is specific (heartbeat, hammer hit, sword snap, gate slam, tap, tape rewind), code it with `synth.py` instead of guessing a Mixkit id. Safe Mixkit uses: whooshes `1489/1490/1491`, laugh `395`. Say plainly that you could not listen to the result; only levels and durations are verifiable here.

## Lessons from past sessions (add new ones here, never delete)

- Hard-cut count matters. The user counted cuts and asked for a continuous camera; blur whips read as cuts.
- The user got burned by logic holes ("no roof", "where did the popcorn go"). Run `continuity.cjs` and the stills pass every time.
- The user wants the skill they send to be followed, in its stage order, including the approval stops. Do not substitute your own style without saying so first.
- Reference projects to copy from: `projects/microwave` (continuity-compliant Gus), `projects/alcatraz` (cell block, pier, raft), `projects/samurai` (3D samurai, superseded), `projects/samurai_whatif` (Remotion 9:16 Short).
- Cloud/PC rendering through a connected folder never worked reliably. Render the Remotion video here; for Gus shorts the user renders the Artifact on their phone.
