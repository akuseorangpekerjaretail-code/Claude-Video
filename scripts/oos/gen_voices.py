"""Out of Stock: voice every line locally with Kokoro-82M (kokoro-onnx). No API, no quota.

story/oos-ep1.json -> public/oos/lines/<id>.wav (24 kHz mono)
Each character keeps one Kokoro voice, speed and pitch for every episode (see "cast").

Usage: python3 scripts/oos/gen_voices.py [--force] [lineId ...]
"""
import json
import pathlib
import subprocess
import sys
import urllib.request

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

ROOT = pathlib.Path(__file__).resolve().parents[2]
MODEL = ROOT / "assets/kokoro"
OUT = ROOT / "public/oos/lines"
OUT.mkdir(parents=True, exist_ok=True)
REL = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
MODEL.mkdir(parents=True, exist_ok=True)
for f in ("kokoro-v1.0.onnx", "voices-v1.0.bin"):
    if not (MODEL / f).exists():
        print("downloading", f)
        urllib.request.urlretrieve(REL + f, MODEL / f)

ep = json.loads((ROOT / "story/oos-ep1.json").read_text())
args = sys.argv[1:]
force = "--force" in args
only = [a for a in args if not a.startswith("--")]
k = Kokoro(str(MODEL / "kokoro-v1.0.onnx"), str(MODEL / "voices-v1.0.bin"))


def post(path: pathlib.Path, semitones: float, sr: int, whisper: bool):
    f = 2 ** (semitones / 12)
    chain = []
    if semitones:
        chain.append(f"asetrate={sr * f:.0f},aresample={sr},atempo={1 / f:.5f}")
    if whisper:
        chain.append("highpass=f=300,volume=0.75")
    # gentle podcast polish: warm low cut, light compression
    chain.append("highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=2")
    tmp = path.with_suffix(".tmp.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(path), "-af", ",".join(chain), str(tmp)], check=True)
    tmp.replace(path)


for line in ep["lines"]:
    if "who" not in line or "text" not in line:
        continue
    out = OUT / f"{line['id']}.wav"
    if only and line["id"] not in only:
        continue
    if out.exists() and not force:
        continue
    cast = ep["cast"][line["who"]]["kokoro"]
    audio, sr = k.create(line.get("say", line["text"]), voice=cast["voice"], speed=cast["speed"], lang="en-us")
    pad = np.zeros(int(sr * 0.08), dtype=audio.dtype)
    sf.write(out, np.concatenate([pad, audio, pad]), sr)
    post(out, cast["pitch"], sr, line.get("whisper", False))
    print(f"{line['id']} [{line['who']}/{cast['voice']}] {len(audio) / sr:.1f}s", flush=True)
print("voices done. Next: python3 scripts/oos/build_timeline.py")
