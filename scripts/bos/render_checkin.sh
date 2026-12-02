#!/bin/bash
# "Check-In Bergambar" (Butik Series ep 7), same free pipeline as render_tour.sh:
# Real-ESRGAN anime 4x upscale → OpenCV clean-up → bubble text fix → synthesised music/SFX
# → Hyperframes split-screen hook + end card → Remotion.
set -euo pipefail
cd "$(dirname "$0")/../.."
if [ ! -f public/checkin/panels/p6.jpg ]; then
  mkdir -p assets/esrgan
  [ -f assets/esrgan/anime6B.pth ] || curl -sSLf -o assets/esrgan/anime6B.pth \
    https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.2.4/RealESRGAN_x4plus_anime_6B.pth
  python3 scripts/bos/upscale_panels.py assets/checkin assets/checkin/up
  python3 scripts/bos/clean_panels.py assets/checkin/up public/checkin/panels 255
  # Panel 1: "wajib check-in kreatif" → "wajib Check-In bergambar" (red), same size as the other lines
  python3 scripts/bos/edit_bubble.py public/checkin/panels/p1.jpg 540,192,1430,290 988 240 1000 "wajib {Check-In bergambar}" 74
fi
cp public/checkin/panels/p2.jpg public/checkin/panels/p6.jpg hyperframes/checkin-hook/assets/
python3 scripts/bos/gen_audio.py story/checkin.json
for n in hook end; do
  cp public/fonts/{anton,bangers}-latin-400-normal.woff2 hyperframes/checkin-$n/assets/
  (cd hyperframes/checkin-$n && npx --yes hyperframes@0.9.107 render --format webm -q delivery -o ../../public/checkin/$n.webm)
done
mkdir -p out
npx remotion still src/index.ts CheckInBergambar out/check-in-bergambar-cover.png --frame=60
npx remotion render src/index.ts CheckInBergambar out/check-in-bergambar.mp4 --crf=18 --audio-bitrate=192k --concurrency=3
echo Done.
