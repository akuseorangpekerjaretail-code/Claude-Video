#!/bin/bash
# "Kejujuran: Diluluskan" (9:16 motion comic): upscale page → synth music/SFX → Hyperframes outro → Remotion edit.
set -euo pipefail
cd "$(dirname "$0")/../.."
mkdir -p public/cuti out
convert story/cuti/comic.webp -filter Lanczos -resize 200% -unsharp 0x1.2+0.6+0.02 -quality 93 public/cuti/comic2x.jpg
convert story/cuti/comic.webp -resize 25% -blur 0x8 -quality 85 public/cuti/blur.jpg
python3 scripts/cuti/gen_audio.py
cp public/fonts/bangers-latin-400-normal.woff2 public/fonts/fredoka-latin-700-normal.woff2 hyperframes/cuti-outro/assets/
(cd hyperframes/cuti-outro && npx --yes hyperframes@0.9.107 render --format webm -q delivery -o ../../public/cuti/outro.webm)
npx remotion still src/index.ts CutiThumb out/kejujuran-diluluskan-cover.png
npx remotion render src/index.ts Cuti out/kejujuran-diluluskan.mp4 --crf=16 --audio-bitrate=256k --concurrency=4
echo Done.
