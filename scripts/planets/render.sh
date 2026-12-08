#!/bin/bash
# "Five Little Planets!" — flat-vector sing-along, three.js + Remotion only, synced to public/planets/song.wav.
# Renders the 16:9 and 9:16 videos plus a cover frame for each.
# Optional (slow, only if the song changes): python3 scripts/planets/whisper_words.py
set -euo pipefail
cd "$(dirname "$0")/../.."
python3 scripts/planets/build_timeline.py > /dev/null
python3 scripts/planets/build_shots.py > /dev/null
mkdir -p out
for fmt in 16x9 9x16; do
  npx remotion still src/index.ts FivePlanetsThumb-$fmt out/five-little-planets-$fmt-cover.png
  npx remotion render src/index.ts FivePlanets-$fmt out/five-little-planets-$fmt.mp4 --crf=18 --audio-bitrate=256k
done
echo Done.
