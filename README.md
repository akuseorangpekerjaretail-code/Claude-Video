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

# Around the Sun We Go!

A 2½-minute flat vector sing-along about the eight planets for ages 2–5, synced word-by-word to the
supplied song, rendered in **16:9** and **9:16** from one choreography. Shot list: `story/sun/SHOTLIST.md`.

| Layer | File |
|---|---|
| Lyric sheet | `story/sun/lyrics.json` |
| Sung word timings (Whisper medium.en, per section) | `scripts/sun/transcribe.py` → `story/sun/words.json` |
| Lyrics aligned to the timings | `scripts/sun/build_timeline.py` → `src/sun/timeline.json` |
| Flat vector cast (planets, Sun, rocket, FX) | `src/sun/Art.tsx` |
| Layout per format | `src/sun/layout.ts` |
| Choreography keyed to sung words | `src/sun/scenes.tsx` |
| Background, karaoke lyrics, compositions | `src/sun/SunSong.tsx` |

```bash
npm install
bash scripts/sun/render.sh   # → out/around-the-sun-wide.mp4 (1920x1080), out/around-the-sun-tall.mp4 (1080x1920) + thumbnails
```
