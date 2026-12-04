#!/bin/bash
# "Where Are the Planets?": flat-vector sing-along in 16:9 and 9:16 (Remotion, SVG only).
set -euo pipefail
cd "$(dirname "$0")/../.."
python3 scripts/planets/build_timeline.py > /dev/null
mkdir -p out
npx remotion render src/index.ts PlanetsWide out/where-are-the-planets-16x9.mp4 --crf=18 --audio-bitrate=256k
npx remotion render src/index.ts PlanetsTall out/where-are-the-planets-9x16.mp4 --crf=18 --audio-bitrate=256k
echo Done.
