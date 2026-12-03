#!/bin/bash
# "Out of Stock" Ep 1: comic page -> clean + 4x upscale -> Kokoro voices -> Whisper timing -> Remotion.
# Free and local end to end: no API keys, no TTS credits.
set -euo pipefail
cd "$(dirname "$0")/../.."
[ -f public/oos/comic4x.jpg ] || python3 scripts/oos/prep_art.py
python3 scripts/oos/gen_voices.py
python3 scripts/oos/gen_audio.py
python3 scripts/oos/build_timeline.py
mkdir -p out/oos
npx remotion still src/index.ts OosThumb out/oos/thumbnail-youtube.png
npx remotion still src/index.ts OosThumbVertical out/oos/thumbnail-vertical.png
npx remotion render src/index.ts OosEpisode out/oos/out-of-stock-ep1.mp4 --crf=18 --audio-bitrate=192k
for n in 1 2 3 4; do
  npx remotion render src/index.ts OosShort$n out/oos/out-of-stock-ep1-short$n.mp4 --crf=18 --audio-bitrate=192k
done
echo Done.
