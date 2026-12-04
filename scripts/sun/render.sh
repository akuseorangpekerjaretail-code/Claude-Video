#!/bin/bash
# "Around the Sun We Go!" — flat vector sing-along, rendered in 16:9 and 9:16 from the same choreography.
# Needs the song at public/sun/song.flac. Re-time lyrics after a new song mix with:
#   python3 scripts/sun/transcribe.py && python3 scripts/sun/build_timeline.py
set -euo pipefail
cd "$(dirname "$0")/../.."
mkdir -p out
python3 scripts/sun/build_timeline.py > /dev/null
for v in Wide Tall; do
  npx remotion still src/index.ts SunThumb$v out/around-the-sun-thumb-${v,,}.png
  npx remotion render src/index.ts SunSong$v out/around-the-sun-${v,,}.mp4 --crf=18 --audio-codec=aac --audio-bitrate=256k --concurrency=${CONCURRENCY:-4} "$@"
done
echo Done.
