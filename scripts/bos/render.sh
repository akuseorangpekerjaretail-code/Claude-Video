#!/bin/bash
# "Bos Dah Screenshot" (vertical 9:16 comic short). Free tools only:
# Real-ESRGAN anime 4x upscale → OpenCV clean-up → synthesised music/SFX → Hyperframes hook/end overlays → Remotion.
set -euo pipefail
cd "$(dirname "$0")/../.."
if [ ! -f public/bos/panels/p6.jpg ]; then
  mkdir -p assets/esrgan
  [ -f assets/esrgan/anime6B.pth ] || curl -sSLf -o assets/esrgan/anime6B.pth \
    https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.2.4/RealESRGAN_x4plus_anime_6B.pth
  python3 scripts/bos/upscale_panels.py   # needs: pip install spandrel torch pillow
  python3 scripts/bos/clean_panels.py     # needs: pip install opencv-python-headless
fi
python3 scripts/bos/gen_audio.py          # needs: pip install numpy soundfile
for n in hook end; do
  cp public/fonts/{anton,bangers}-latin-400-normal.woff2 hyperframes/bos-$n/assets/
  (cd hyperframes/bos-$n && npx --yes hyperframes@0.9.107 render --format webm -q delivery -o ../../public/bos/$n.webm)
done
mkdir -p out
npx remotion still src/index.ts BosScreenshot out/bos-dah-screenshot-cover.png --frame=36
npx remotion render src/index.ts BosScreenshot out/bos-dah-screenshot.mp4 --crf=18 --audio-bitrate=192k --concurrency=3
echo Done.
