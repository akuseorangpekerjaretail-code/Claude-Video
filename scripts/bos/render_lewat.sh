#!/bin/bash
# "Traffic Dalam Lif" (vertical 9:16 comic short), same free pipeline as render.sh:
# Real-ESRGAN anime 4x upscale → OpenCV clean-up → synthesised music/SFX → Hyperframes hook/end overlays → Remotion.
set -euo pipefail
cd "$(dirname "$0")/../.."
if [ ! -f public/lewat/panels/p6.jpg ]; then
  mkdir -p assets/esrgan
  [ -f assets/esrgan/anime6B.pth ] || curl -sSLf -o assets/esrgan/anime6B.pth \
    https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.2.4/RealESRGAN_x4plus_anime_6B.pth
  python3 scripts/bos/upscale_panels.py assets/lewat assets/lewat/up
  python3 scripts/bos/clean_panels.py assets/lewat/up public/lewat/panels 255
  python3 scripts/bos/edit_bubble.py public/lewat/panels/p5.jpg 930,130,1240,365 1084 200,310 320 "Kesiannya|Aiman."
fi
python3 scripts/bos/gen_audio.py story/lewat.json
for n in hook end; do
  cp public/fonts/{anton,bangers}-latin-400-normal.woff2 hyperframes/lewat-$n/assets/
  (cd hyperframes/lewat-$n && npx --yes hyperframes@0.9.107 render --format webm -q delivery -o ../../public/lewat/$n.webm)
done
mkdir -p out
npx remotion still src/index.ts TrafficDalamLif out/traffic-dalam-lif-cover.png --frame=40
npx remotion render src/index.ts TrafficDalamLif out/traffic-dalam-lif.mp4 --crf=18 --audio-bitrate=192k --concurrency=3
echo Done.
