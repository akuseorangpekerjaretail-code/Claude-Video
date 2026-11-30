"""Free, keyless narration: Kokoro-82M (Apache-2.0) via kokoro-onnx, running locally.

Each character has a Kokoro voice, a speed and a pitch shift (semitones, applied with
FFmpeg so the speed stays the same): squeaky Mars, deep Jupiter, giggly Little Comet.
Writes public/audio/lines/<id>.wav (24 kHz mono).

Usage: python3 scripts/gen_voice_local.py [--force] [lineId ...]
"""
import json
import pathlib
import subprocess
import sys
import urllib.request

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

ROOT = pathlib.Path(__file__).resolve().parent.parent
MODEL = ROOT / "assets/kokoro"
OUT = ROOT / "public/audio/lines"
OUT.mkdir(parents=True, exist_ok=True)
REL = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
MODEL.mkdir(parents=True, exist_ok=True)
for f in ("kokoro-v1.0.onnx", "voices-v1.0.bin"):
    if not (MODEL / f).exists():
        print("downloading", f)
        urllib.request.urlretrieve(REL + f, MODEL / f)

story = json.loads((ROOT / "story/script.json").read_text())
args = sys.argv[1:]
force = "--force" in args
only = [a for a in args if not a.startswith("--")]
k = Kokoro(str(MODEL / "kokoro-v1.0.onnx"), str(MODEL / "voices-v1.0.bin"))


def pitch_shift(path: pathlib.Path, semitones: float, sr: int):
    if not semitones:
        return
    f = 2 ** (semitones / 12)
    tmp = path.with_suffix(".tmp.wav")
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-i", str(path), "-af",
         f"asetrate={sr * f:.0f},aresample={sr},atempo={1 / f:.5f}", str(tmp)],
        check=True,
    )
    tmp.replace(path)


for line in story["lines"]:
    out = OUT / f"{line['id']}.wav"
    if only and line["id"] not in only:
        continue
    if out.exists() and not force:
        continue
    cast = story["voices"][line["speaker"]]["kokoro"]
    audio, sr = k.create(line.get("say", line["text"]), voice=cast["voice"], speed=cast["speed"], lang="en-us")
    pad = np.zeros(int(sr * 0.12), dtype=audio.dtype)  # tiny breath either side
    sf.write(out, np.concatenate([pad, audio, pad]), sr)
    pitch_shift(out, cast["pitch"], sr)
    print(f"{line['id']} [{line['speaker']}/{cast['voice']}] {len(audio) / sr:.1f}s", flush=True)
print("voices done. Next: python3 scripts/build_timeline.py")
