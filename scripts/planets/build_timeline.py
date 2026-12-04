"""Builds src/planets/timeline.json: the director's lyrics timed to the song.

Word times come from Whisper (story/planets-whisper.json, small.en with word
timestamps, cross-checked with medium.en). Lyrics are matched to Whisper's words
in order with difflib; a few lines Whisper could not hear (children's shouted
answers, the un-sung outro) are timed by hand in story/planets.json "overrides".
Re-create the Whisper file with: python3 scripts/planets/build_timeline.py --whisper
"""
import difflib
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent.parent
song = json.loads((ROOT / "story/planets.json").read_text())
WH = ROOT / "story/planets-whisper.json"

if "--whisper" in sys.argv:
    import subprocess
    import whisper

    tmp = ROOT / "out/song16.wav"
    tmp.parent.mkdir(exist_ok=True)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(ROOT / "public" / song["audio"]), "-ac", "1", "-ar", "16000", str(tmp)], check=True)
    res = whisper.load_model("small.en").transcribe(
        str(tmp), language="en", word_timestamps=True, fp16=False, condition_on_previous_text=False,
        initial_prompt="Hello, little astronauts! Where is Mercury? Peek-a-boo! Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune. Yahoo!")
    WH.write_text(json.dumps(res["segments"]))

norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())
heard = [(norm(w["word"]), w["start"], w["end"]) for seg in json.loads(WH.read_text()) for w in seg["words"]]
heard = [h for h in heard if h[0]]
# Whisper splits "Peek-a-boo" into peek/a/boo; split the lyrics the same way.
split = lambda text: [p for p in re.split(r"[\s\-]+", text.replace("...", " ")) if norm(p)]

ov = song["overrides"]
key = lambda text, sec: f"{text}@{sec}" if f"{text}@{sec}" in ov else text
lines, flat = [], []
for i, (sec, who, text) in enumerate(song["lines"]):
    words = split(text)
    # display form of each word, keeping punctuation; "Peek-a-boo!" stays hyphenated (j = joined to next word)
    disp = []
    for tok in text.split():
        parts = tok.split("-")
        disp += [{"d": q + ("-" if k < len(parts) - 1 else ""), "j": k < len(parts) - 1} for k, q in enumerate(parts) if norm(q)]
    if len(disp) != len(words):
        raise SystemExit(f"token mismatch: {text}")
    lines.append({"id": f"L{i:02d}", "sec": sec, "who": who, "text": text, "words": [{"w": w, **dd} for w, dd in zip(words, disp)],
                  "sung": text not in song["unsung"]})
    if key(text, sec) not in ov:
        flat += [(norm(w), len(lines) - 1, k) for k, w in enumerate(words)]

sm = difflib.SequenceMatcher(a=[f[0] for f in flat], b=[h[0] for h in heard], autojunk=False)
for blk in sm.get_matching_blocks():
    for j in range(blk.size):
        _, li, k = flat[blk.a + j]
        _, s, e = heard[blk.b + j]
        lines[li]["words"][k].update(s=s, e=e)

for ln in lines:
    ws = ln["words"]
    if key(ln["text"], ln["sec"]) in ov:
        a, b, *rest = ov[key(ln["text"], ln["sec"])]
        starts = list(rest[0]) if rest else [a + (b - a) * k / len(ws) for k in range(len(ws))]
        while len(starts) < len(ws):  # extra words share the gap up to the line end
            starts.append(starts[-1] + (b - starts[-1]) / 2)
        for k, w in enumerate(ws):
            w["s"] = starts[k]
            w["e"] = starts[k + 1] if k + 1 < len(ws) else max(b, starts[k] + 0.3)
        continue
    # interpolate unmatched words between matched neighbours
    known = [k for k, w in enumerate(ws) if "s" in w]
    if not known:
        raise SystemExit(f"No timing for line: {ln['text']}")
    for k, w in enumerate(ws):
        if "s" in w:
            continue
        prv = max([q for q in known if q < k], default=None)
        nxt = min([q for q in known if q > k], default=None)
        if prv is not None and nxt is not None:
            f = (k - prv) / (nxt - prv)
            w["s"] = ws[prv]["s"] + (ws[nxt]["s"] - ws[prv]["s"]) * f
        elif prv is not None:
            w["s"] = ws[prv]["e"] + 0.25 * (k - prv - 1)
        else:
            w["s"] = ws[nxt]["s"] - 0.25 * (nxt - k)
        w["e"] = w["s"] + 0.25

for ln in lines:
    for w in ln["words"]:
        w["s"], w["e"] = round(w["s"], 3), round(max(w["e"], w["s"] + 0.12), 3)
    ln["start"], ln["end"] = ln["words"][0]["s"], ln["words"][-1]["e"]

out = {k: song[k] for k in ("title", "audio", "bpm", "beat0", "total")}
out["lines"] = lines
(ROOT / "src/planets").mkdir(exist_ok=True)
(ROOT / "src/planets/timeline.json").write_text(json.dumps(out, indent=1))
for ln in lines:
    print(f"{ln['start']:7.2f}-{ln['end']:7.2f} {ln['who']:5s} {ln['text']}")
