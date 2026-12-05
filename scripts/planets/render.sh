#!/bin/bash
# "The Eight Planets Dance!" — flat-vector music video in 16:9 and 9:16 from the director's song.
# Whisper word timings are already in scripts/planets/whisper_words.json; rebuild the timeline from them.
set -euo pipefail
cd "$(dirname "$0")/../.."
python3 scripts/planets/build_timeline.py > /dev/null
python3 scripts/planets/shotlist.py
mkdir -p out
for f in 16x9 9x16; do
  npx remotion still src/index.ts PlanetsThumb$f out/the-eight-planets-dance-thumb-$f.png
  ffmpeg -loglevel error -y -i out/the-eight-planets-dance-thumb-$f.png -q:v 2 out/the-eight-planets-dance-thumb-$f.jpg
  npx remotion render src/index.ts PlanetsDance$f out/the-eight-planets-dance-$f.mp4 --crf=18 --audio-bitrate=192k
done
echo Done.
