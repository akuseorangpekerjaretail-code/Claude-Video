#!/bin/bash
# Full pipeline: Gemini art + voices → Whisper timing → Hyperframes cards → Remotion/three.js render.
# Usage: bash scripts/render.sh [--draft]   (--draft = half resolution, faster, for review)
set -euo pipefail
cd "$(dirname "$0")/.."
export NODE_USE_ENV_PROXY=1 NODE_NO_WARNINGS=1
DRAFT=${1:-}

echo "== 1/6 Gemini illustrations"
if node scripts/gen-images.mjs; then python3 scripts/key_sprites.py; else echo "!! Gemini images failed (no key?) - stand-in art will be used"; fi
python3 scripts/placeholder_art.py

echo "== 2/6 Gemini voices"
node scripts/gen-voice.mjs || echo "!! Gemini voices failed (no key?) - silent narration, estimated timing"

echo "== 3/6 Music and sound effects"
[ -f public/audio/music.wav ] || python3 scripts/gen_audio.py

echo "== 4/6 Whisper word timing → timeline"
python3 scripts/build_timeline.py

echo "== 5/6 Hyperframes title + end cards"
for c in title end; do
  cp public/images/bg_night.jpg hyperframes/$c/assets/bg.jpg
  cp public/fonts/fredoka-latin-{600,700}-normal.woff2 hyperframes/$c/assets/
  (cd hyperframes/$c && npx --yes hyperframes@0.9.107 render -q delivery -o ../../public/renders/$c.mp4)
done

echo "== 6/6 Remotion + three.js render"
mkdir -p out
if [ "$DRAFT" = "--draft" ]; then
  npx remotion render src/index.ts SaturnStory out/saturn-lost-his-rings-draft.mp4 --scale=0.5 --crf=26
else
  npx remotion render src/index.ts SaturnStory out/saturn-lost-his-rings.mp4 --crf=18 --audio-bitrate=192k
fi
if [ -s public/PLACEHOLDERS.txt ]; then echo "NOTE: stand-in art still used for:"; cat public/PLACEHOLDERS.txt; fi
echo "Done."
