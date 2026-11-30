"""Vocals for "Mars Feels Too Red!": rhythmic chant on a 100 BPM grid.

Each lyric line is spoken by Kokoro (local, free), pitch-shifted per character, then
time-fitted so it starts on its bar and fills its beats. "everyone" lines layer five
voices into a group chant. Whisper gives word timings for the karaoke lyrics.

Writes public/mars/vocals.wav (44.1 kHz stereo) and src/mars/timeline.json.
"""
import json
import pathlib
import subprocess
import tempfile

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

ROOT = pathlib.Path(__file__).resolve().parents[2]
song = json.loads((ROOT / "story/mars.json").read_text())
SR = 44100
BEAT = 60 / song["bpm"]
BAR = 4 * BEAT
TOTAL = song["bars"] * BAR
MODEL = ROOT / "assets/kokoro"
k = Kokoro(str(MODEL / "kokoro-v1.0.onnx"), str(MODEL / "voices-v1.0.bin"))
tmp = pathlib.Path(tempfile.mkdtemp())


def trim(a, sr, thr=0.012):
    idx = np.where(np.abs(a) > thr)[0]
    if not len(idx):
        return a
    return a[max(0, idx[0] - int(0.02 * sr)): idx[-1] + int(0.06 * sr)]


def speak(text, cfg, line):
    speed = line.get("speed", cfg["speed"])
    audio, sr = k.create(text, voice=cfg["voice"], speed=speed, lang="en-us")
    audio = trim(audio, sr)
    src = tmp / "src.wav"
    sf.write(src, audio, sr)
    semis = cfg["pitch"] + line.get("pitch", 0)
    f = 2 ** (semis / 12)
    dur = len(audio) / sr
    tempo = 1.0
    if not line.get("free"):
        target = line.get("beats", 4) * BEAT - 0.18
        tempo = float(np.clip(dur / target, 0.85, 1.45))
    out = tmp / "out.wav"
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-i", str(src), "-af",
         f"asetrate={sr * f:.0f},aresample={SR},atempo={tempo / f:.5f}", "-ac", "1", str(out)],
        check=True,
    )
    clip, _ = sf.read(out)
    return clip.astype(np.float32)


_whisper = None


def words_for(clip, text):
    global _whisper
    import whisper  # noqa: PLC0415

    if _whisper is None:
        _whisper = whisper.load_model("base.en")
    p = tmp / "w.wav"
    sf.write(p, clip, SR)
    res = _whisper.transcribe(str(p), language="en", word_timestamps=True, fp16=False)
    spans = [(w["start"], w["end"]) for s in res["segments"] for w in s.get("words", [])]
    script = text.split()
    dur = len(clip) / SR
    if spans and len(spans) == len(script):
        return [(w, s, e) for w, (s, e) in zip(script, spans)]
    lo, hi = (spans[0][0], spans[-1][1]) if spans else (0.02, dur - 0.02)
    wts = [len(w) + 2 for w in script]
    tot, acc, out = sum(wts), 0, []
    for w, n in zip(script, wts):
        s = lo + (hi - lo) * acc / tot
        acc += n
        out.append((w, s, lo + (hi - lo) * acc / tot))
    return out


mix = np.zeros((int(TOTAL * SR) + SR * 4, 2), dtype=np.float32)


def place(clip, at, gain=1.0, pan=0.0):
    i = int(at * SR)
    j = min(len(mix), i + len(clip))
    l, r = np.sqrt(0.5 * (1 - pan)), np.sqrt(0.5 * (1 + pan))
    mix[i:j, 0] += clip[: j - i] * gain * l * 1.41
    mix[i:j, 1] += clip[: j - i] * gain * r * 1.41


lines = []
for line in song["lines"]:
    start = line["bar"] * BAR
    if line["speaker"] == "everyone":
        members = song["everyone"]
        pans = np.linspace(-0.5, 0.5, len(members))
        lead = None
        for m, (name, pan) in enumerate(zip(members, pans)):
            clip = speak(line["text"], song["voices"][name], {**line, "speed": None} if False else line)
            place(clip, start + m * 0.011, gain=0.62 if name == "singer" else 0.42, pan=float(pan))
            if name == "singer":
                lead = clip
        clip = lead
    else:
        clip = speak(line["text"], song["voices"][line["speaker"]], line)
        place(clip, start, gain=1.0 if line["speaker"] != "rocket" else 0.85)
    dur = len(clip) / SR
    words = words_for(clip, line["text"])
    lines.append({
        **line, "start": round(start, 3), "duration": round(dur, 3),
        "words": [{"w": w, "s": round(start + s, 3), "e": round(start + e, 3)} for w, s, e in words],
    })
    print(f"{line['id']} {line['speaker']:8s} {start:6.2f}s +{dur:4.2f}s  {line['text']}", flush=True)

peak = np.max(np.abs(mix))
mix = mix / max(peak, 1e-6) * 0.9
(ROOT / "public/mars").mkdir(parents=True, exist_ok=True)
sf.write(ROOT / "public/mars/vocals.wav", mix[: int(TOTAL * SR) + SR], SR)

timeline = {
    "bpm": song["bpm"], "beat": BEAT, "bar": BAR, "total": round(TOTAL, 3), "fps": 30,
    "title": song["title"],
    "sections": [{**s, "start": s["from"] * BAR, "end": s["to"] * BAR} for s in song["sections"]],
    "scenes": [{**s, "start": round(s["from"] * BAR, 3), "end": round(s["to"] * BAR, 3)} for s in song["scenes"]],
    "lines": lines,
}
(ROOT / "src/mars").mkdir(parents=True, exist_ok=True)
(ROOT / "src/mars/timeline.json").write_text(json.dumps(timeline, indent=1, ensure_ascii=False))
print(f"vocals + timeline written ({TOTAL:.1f}s)")
