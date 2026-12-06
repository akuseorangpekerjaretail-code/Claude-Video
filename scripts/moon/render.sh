#!/bin/bash
# "Moon Phases Song" (16:9): free and local, no API keys.
# Kokoro speech → WORLD-vocoder singing on the written melody → synthesized music → Remotion + three.js.
# Usage: bash scripts/moon/render.sh [--draft]
set -euo pipefail
cd "$(dirname "$0")/../.."
python3 scripts/moon/gen_vocals.py --no-check
python3 scripts/moon/gen_music.py
mkdir -p out
npx remotion still src/index.ts MoonThumb out/moon-phases-thumbnail.png
if [ "${1:-}" = "--draft" ]; then
  npx remotion render src/index.ts MoonSong out/moon-phases-song-draft.mp4 --scale=0.5 --crf=24
else
  npx remotion render src/index.ts MoonSong out/moon-phases-song.mp4 --crf=18 --audio-bitrate=192k
fi
echo Done.
