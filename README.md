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
