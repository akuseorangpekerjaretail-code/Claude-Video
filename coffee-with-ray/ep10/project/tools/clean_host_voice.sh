#!/usr/bin/env bash
# Clean the director's phone recording for the CREATOR sign-off and match the TTS loudness (~-19 LUFS).
# Usage: bash clean_host_voice.sh <recording.m4a> <out.mp3> [start_s] [end_s]
# Find start/end first: print loudness per 0.1 s (speech ≈ above -40 dB) or use silencedetect=noise=-50dB:d=0.25.
set -e
IN=$1; OUT=$2; SS=${3:-0}; TO=${4:-}
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")
[ -z "$TO" ] && TO=$DUR
LEN=$(python3 -c "print(round($TO-$SS,3))"); FO=$(python3 -c "print(round($TO-$SS-0.15,3))")
# IMPORTANT: -ss/-t go BEFORE -i (input seek). With -ss after -i, filters see the original timeline,
# so the fade-out lands early and cuts off the end of the sentence (EP4 bug: "Tell me your story..." was lost).
ffmpeg -y -loglevel error -ss "$SS" -t "$LEN" -i "$IN" -af "highpass=f=80,lowpass=f=7500,afftdn=nf=-50,acompressor=threshold=-24dB:ratio=3:attack=5:release=80:makeup=2,loudnorm=I=-19:TP=-2:LRA=7,afade=t=in:d=0.05,afade=t=out:st=$FO:d=0.15" -ar 24000 -ac 1 -c:a libmp3lame -q:a 2 "$OUT"
echo "Now CHECK: transcribe $OUT (Gemini) and confirm the WHOLE sentence is there before rendering."
echo "wrote $OUT ($LEN s) — set HOST.seconds in src/timeline.ts to: $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT")"
