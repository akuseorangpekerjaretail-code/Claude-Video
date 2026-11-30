#!/bin/bash
# "Mars Feels Too Red!" (vertical 9:16): Kokoro chant vocals → original music → Hyperframes overlays → Remotion + three.js.
set -euo pipefail
cd "$(dirname "$0")/../.."
python3 scripts/mars/gen_vocals.py
python3 scripts/mars/gen_music.py
for n in title end; do
  cp public/fonts/fredoka-latin-700-normal.woff2 hyperframes/mars-$n/assets/
  (cd hyperframes/mars-$n && npx --yes hyperframes@0.9.107 render --format webm -q delivery -o ../../public/mars/$n.webm)
done
mkdir -p out
npx remotion still src/index.ts MarsThumb out/mars-feels-too-red-thumbnail.png
npx remotion render src/index.ts MarsSong out/mars-feels-too-red.mp4 --crf=18 --audio-bitrate=192k
echo Done.
