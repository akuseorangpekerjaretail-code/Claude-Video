#!/bin/bash
# "Kindness Across the Planets!" - flat vector sing-along, Three.js + Remotion, in 16:9 and 9:16.
# The song is the master clock: build_timeline.py times every lyric word from the vocal.
set -euo pipefail
cd "$(dirname "$0")/../.."
python3 scripts/kindness/build_timeline.py > /dev/null
mkdir -p out
for c in Wide Tall; do
  npx remotion still src/index.ts KindnessThumb$c out/kindness-across-the-planets-thumb-${c,,}.png
  npx remotion render src/index.ts Kindness$c out/kindness-across-the-planets-${c,,}.mp4 --crf=18 --audio-bitrate=192k
done
echo Done.
