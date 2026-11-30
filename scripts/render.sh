#!/bin/bash
# Free pipeline, no API keys: Kokoro voices → Whisper timing → Hyperframes cards → Remotion + three.js (frame by frame).
# Usage: bash scripts/render.sh [--draft]   (--draft = half resolution, faster, for review)
set -euo pipefail
cd "$(dirname "$0")/.."
DRAFT=${1:-}

echo "== 1/5 Kokoro voices"
python3 scripts/gen_voice_local.py

echo "== 2/5 Music and sound effects"
[ -f public/audio/music.wav ] || python3 scripts/gen_audio.py

echo "== 3/5 Whisper word timing → timeline"
python3 scripts/build_timeline.py

echo "== 4/5 Hyperframes title + end cards"
for c in title end; do
  cp public/fonts/fredoka-latin-{600,700}-normal.woff2 hyperframes/$c/assets/
  (cd hyperframes/$c && npx --yes hyperframes@0.9.107 render -q delivery -o ../../public/renders/$c.mp4)
done

echo "== 5/5 Remotion + three.js render"
mkdir -p out
if [ "$DRAFT" = "--draft" ]; then
  npx remotion render src/index.ts SaturnStory out/saturn-lost-his-rings-draft.mp4 --scale=0.5 --crf=26
else
  npx remotion render src/index.ts SaturnStory out/saturn-lost-his-rings.mp4 --crf=18 --audio-bitrate=192k
fi
echo "Done."
