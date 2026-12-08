#!/bin/bash
# "Row, Row, Row Your Rocket!" — flat-vector sing-along, three.js + Remotion, rendered in 16:9 and 9:16.
# Song timing comes from story/rocket_whisper.json (Whisper word times) and story/rocket_beats.json (measured beat grid).
# To re-time from a new mix: run Whisper with word timestamps on it, save as story/rocket_whisper.json, then this script.
set -euo pipefail
cd "$(dirname "$0")/../.."
SONG=${1:-public/rocket/song.wav}
[ -f public/rocket/song.wav ] || cp "$SONG" public/rocket/song.wav
python3 scripts/rocket/build_timeline.py story/rocket_whisper.json story/rocket_beats.json
python3 scripts/rocket/storyboard.py
mkdir -p out
npx remotion still src/index.ts RocketThumb16x9 out/row-row-row-your-rocket-thumbnail-16x9.png
npx remotion still src/index.ts RocketThumb16x9v2 out/row-row-row-your-rocket-thumbnail-16x9-v2.png
npx remotion still src/index.ts RocketThumb16x9v3 out/row-row-row-your-rocket-thumbnail-16x9-v3.png
npx remotion still src/index.ts RocketThumb9x16 out/row-row-row-your-rocket-thumbnail-9x16.png
npx remotion render src/index.ts RocketSong16x9 out/row-row-row-your-rocket-16x9.mp4 --crf=18 --audio-bitrate=192k --concurrency=4
npx remotion render src/index.ts RocketSong9x16 out/row-row-row-your-rocket-9x16.mp4 --crf=18 --audio-bitrate=192k --concurrency=4
echo Done.
