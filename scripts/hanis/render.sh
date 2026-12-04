#!/bin/bash
# "Hanis Lipat Baju": 5 s 2.5D animation from the Hanis character sheet, 16:9 + 9:16 (free tools only).
set -euo pipefail
cd "$(dirname "$0")/../.."
mkdir -p assets/esrgan out
[ -f assets/esrgan/anime6B.pth ] || curl -sSLf -o assets/esrgan/anime6B.pth \
  https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.2.4/RealESRGAN_x4plus_anime_6B.pth
[ -f public/hanis/pose-happy.png ] || python3 scripts/hanis/prep.py
python3 scripts/hanis/gen_audio.py
npx remotion render src/index.ts HanisLipatBaju169 out/hanis-lipat-baju-16x9.mp4 --crf=18 --audio-bitrate=192k --concurrency=3
npx remotion render src/index.ts HanisLipatBaju916 out/hanis-lipat-baju-9x16.mp4 --crf=18 --audio-bitrate=192k --concurrency=3
