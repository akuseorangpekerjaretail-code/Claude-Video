#!/usr/bin/env bash
# Render one composition. Usage (from project dir): render.sh <CompositionId> <out.mp4> [frames e.g. 0-299]
# Uses ANGLE GL, preserveDrawingBuffer is set in code, and concurrency=1 (parallel tabs caused broken frames).
set -e
COMP=$1; OUT=$2; FR=${3:+--frames=$3}
BROWSER=${BROWSER_EXE:-/opt/pw-browsers/chromium-1243/chrome-linux64/chrome}
[ -x "$BROWSER" ] && BX="--browser-executable=$BROWSER" || BX=""
npx remotion render src/index.ts "$COMP" "$OUT" $FR --gl=angle $BX --concurrency=${CONCURRENCY:-1} --log=error
python3 "$(dirname "$0")/fix_glitch_frames.py" "$OUT" --scan
