#!/bin/bash
# "Tour De Butik" (vertical 9:16 comic short), same free pipeline as render.sh:
# Real-ESRGAN anime 4x upscale → OpenCV clean-up → synthesised music/SFX → Hyperframes hook/end overlays → Remotion.
set -euo pipefail
cd "$(dirname "$0")/../.."
if [ ! -f public/tour/panels/p6.jpg ]; then
  mkdir -p assets/esrgan
  [ -f assets/esrgan/anime6B.pth ] || curl -sSLf -o assets/esrgan/anime6B.pth \
    https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.2.4/RealESRGAN_x4plus_anime_6B.pth
  python3 scripts/bos/upscale_panels.py assets/tour assets/tour/up
  python3 scripts/bos/clean_panels.py assets/tour/up public/tour/panels 255
fi
python3 scripts/bos/gen_audio.py story/tour.json
for n in hook end; do
  cp public/fonts/{anton,bangers}-latin-400-normal.woff2 hyperframes/tour-$n/assets/
  (cd hyperframes/tour-$n && npx --yes hyperframes@0.9.107 render --format webm -q delivery -o ../../public/tour/$n.webm)
done
mkdir -p out
npx remotion still src/index.ts TourDeButik out/tour-de-butik-cover.png --frame=36
npx remotion render src/index.ts TourDeButik out/tour-de-butik.mp4 --crf=18 --audio-bitrate=192k --concurrency=3
echo Done.
