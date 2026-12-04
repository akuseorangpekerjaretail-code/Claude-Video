"""Word timestamps for "Around the Sun We Go!" → story/sun/words.json.

Whisper medium.en, one chunk per song section with that section's lyrics as the prompt
(a single pass over the whole song sometimes skips a minute of singing). Words in the
30–38 s instrumental are dropped (Whisper hallucinates there).
"""
import json
import pathlib
import subprocess
import tempfile

import whisper

ROOT = pathlib.Path(__file__).resolve().parents[2]
SONG = ROOT / "public/sun/song.flac"
OUT = ROOT / "story/sun/words.json"
LYRICS = json.loads((ROOT / "story/sun/lyrics.json").read_text())
# Chunks cut inside instrumental gaps; each is transcribed with its own lyrics as the prompt.
CHUNKS = [(0.0, 31.0, ["intro", "verse1"]), (31.0, 56.0, ["chorus1"]), (56.0, 74.7, ["verse2"]),
          (74.7, 93.0, ["chorus2"]),
          (93.0, 117.0, ["bridge"]), (117.0, 150.0, ["final", "outro"])]
SILENT = [(30.0, 37.98)]  # instrumental: Whisper hallucinates the prompt here


def prompt_for(ids):
    return " ".join(text for sec in LYRICS["sections"] if sec["id"] in ids for _, text in sec["lines"])


def words(model, path, offset, prompt):
    r = model.transcribe(str(path), language="en", word_timestamps=True, fp16=False,
                         initial_prompt=prompt, condition_on_previous_text=False)
    return [[round(w["start"] + offset, 2), round(w["end"] + offset, 2), w["word"].strip()]
            for s in r["segments"] for w in s.get("words", [])]


def main():
    model = whisper.load_model("medium.en")
    merged = []
    with tempfile.TemporaryDirectory() as d:
        for a, b, ids in CHUNKS:
            clip = pathlib.Path(d) / f"c{a:.0f}.wav"
            subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-ss", str(a), "-t", str(b - a), "-i", str(SONG),
                            "-ar", "16000", "-ac", "1", str(clip)], check=True)
            ws = words(model, clip, a, prompt_for(ids))
            merged += [w for w in ws if not any(x <= w[0] < y for x, y in SILENT)]
            print(f"{a:5.0f}-{b:5.0f}s: {len(ws)} words")
    OUT.write_text(json.dumps(sorted(merged), indent=0))
    print(f"{len(merged)} words → {OUT}")


if __name__ == "__main__":
    main()
