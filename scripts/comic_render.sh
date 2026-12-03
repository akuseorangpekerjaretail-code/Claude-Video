#!/bin/bash
# 9:16 motion comic from one comic page: upscale → synth music/SFX → Hyperframes outro → Remotion edit.
# Usage: bash scripts/comic_render.sh <dir> <CompositionId> <out-name>
#   e.g. bash scripts/comic_render.sh amira Amira tanda-tanda-nak-cuti
# Needs story/<dir>/comic.webp, src/<dir>/timeline.json and hyperframes/<dir>-outro/.
set -euo pipefail
cd "$(dirname "$0")/.."
D=$1; ID=$2; NAME=$3
mkdir -p public/$D out
convert story/$D/comic.webp -filter Lanczos -resize 200% -unsharp 0x1.2+0.6+0.02 -quality 93 public/$D/comic2x.jpg
convert story/$D/comic.webp -resize 25% -blur 0x8 -quality 85 public/$D/blur.jpg
python3 scripts/comic_audio.py src/$D/timeline.json
cp public/fonts/bangers-latin-400-normal.woff2 public/fonts/fredoka-latin-700-normal.woff2 hyperframes/$D-outro/assets/
(cd hyperframes/$D-outro && npx --yes hyperframes@0.9.107 render --format webm -q delivery -o ../../public/$D/outro.webm)
npx remotion still src/index.ts ${ID}Thumb out/$NAME-cover.png
npx remotion render src/index.ts $ID out/$NAME-raw.mp4 --crf=16 --audio-bitrate=256k --concurrency=4
# platform loudness: -14 LUFS, -1.5 dBTP
ffmpeg -loglevel error -y -i out/$NAME-raw.mp4 -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 256k -movflags +faststart out/$NAME.mp4
rm out/$NAME-raw.mp4
echo "Done: out/$NAME.mp4"
