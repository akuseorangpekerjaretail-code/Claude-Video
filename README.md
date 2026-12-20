# Saturn Lost His Rings

A 2–3 minute animated bedtime story for ages 3–6 (lesson: ask before you borrow, and sharing makes playtime better).

| Layer | Tool |
|---|---|
| Illustrations (backgrounds + character sprites) | Gemini image model (`scripts/gen-images.mjs`, prompts in `story/art.json`) |
| Character voices | Gemini text-to-speech (`scripts/gen-voice.mjs`, voices in `story/script.json`) |
| Word timing, karaoke captions, animation cues | Whisper (`scripts/build_timeline.py`) |
| Title and end cards | Hyperframes (`hyperframes/title`, `hyperframes/end`) |
| 3D rings, depth, comet orbit, particles | three.js via `@remotion/three` (`src/Stage.tsx`, `src/choreo.ts`) |
| Scene edit, captions, prompts, audio mix | Remotion (`src/Story.tsx`) |
| Original music-box lullaby + sound effects | synthesised in `scripts/gen_audio.py` |

## Render

Needs a Gemini API key: either a network secret for `generativelanguage.googleapis.com`
sent as the `x-goog-api-key` header, or a `GEMINI_API_KEY` environment variable.

```bash
npm install
bash scripts/render.sh --draft   # half resolution, for review
bash scripts/render.sh           # final 1920x1080 → out/saturn-lost-his-rings.mp4
```

Without a key the pipeline still runs, using stand-in art, silent narration and estimated
timing (listed in `public/PLACEHOLDERS.txt`). Preview interactively with `npm run studio`.

After generating new art, check Little Comet's head position in `src/choreo.ts`
(`COMET_HEAD`) so her hula-hoop rings sit around her tummy.

# Kindness Across the Planets!

A 3:05 flat vector sing-along for ages 2–5, rendered in **16:9** (1920x1080) and **9:16** (1080x1920)
from one timeline. Only Three.js (all characters, props and skies) and Remotion (edit, karaoke lyrics, titles, audio).

| File | What it is |
|---|---|
| `story/kindness.json` | Lyrics, who sings each line, and the shot for each line |
| `story/kindness_whisper.json` | Word timings heard in the song (Whisper `small.en`) |
| `scripts/kindness/build_timeline.py` | Matches every lyric word to the vocal → `src/kindness/timeline.json` + `story/kindness-storyboard.md` |
| `story/kindness-storyboard.md` | Frame-by-frame shot list (timecode + frame numbers at 30 fps) |
| `src/kindness/Cast.tsx` | Flat vector planets (faces, arms, feet), Rocky the Rocket, props, skies |
| `src/kindness/scenes.ts` | Choreography: every key is pinned to a sung word, e.g. `L07:2` = "hug" |
| `src/kindness/engine.ts` | Blends keys, adds beat bounce (120 BPM), blinks, lip-sync, hand-holding |

```bash
bash scripts/kindness/render.sh   # → out/kindness-across-the-planets-{16x9,9x16}.mp4 + thumbnails
npm run studio                    # preview KindnessWide / KindnessTall
```
