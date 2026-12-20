"""Builds the frame-accurate timeline for "Kindness Across the Planets!".

Inputs
  story/kindness.json          lyrics, singer, shot notes (the director's script)
  story/kindness_whisper.json  word timings Whisper heard in the song
                               (scripts/kindness/transcribe.py makes it)
Outputs
  src/kindness/timeline.json   lines, words and scenes in seconds, used by Remotion
  story/kindness-storyboard.md shot list with timecodes and frame numbers (30 fps)

Every lyric word is matched to a heard word; words Whisper missed get times
spread between their matched neighbours, so each word still lands on the vocal.
"""
import difflib
import json
import pathlib
import re
import subprocess

ROOT = pathlib.Path(__file__).resolve().parents[2]
story = json.loads((ROOT / "story/kindness.json").read_text())
heard = json.loads((ROOT / "story/kindness_whisper.json").read_text())
FPS = 30
BPM = 120.2          # measured from the song's onset envelope
FIRST_BEAT = 0.453   # seconds

dur = float(subprocess.run(
    ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
     str(ROOT / "public" / story["audio"])], capture_output=True, text=True).stdout)

norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())

# lyric tokens (display spelling + normalised form)
tokens = []
for li, line in enumerate(story["lines"]):
    for w in line["text"].split():
        tokens.append({"line": li, "w": w, "n": norm(w), "s": None, "e": None})

a = [t["n"] for t in tokens]
b = [norm(w["w"]) for w in heard]
sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
for blk in sm.get_matching_blocks():
    for k in range(blk.size):
        t, h = tokens[blk.a + k], heard[blk.b + k]
        t["s"], t["e"] = h["s"], h["e"]
# near-misses inside replaced runs of equal length ("hearts"/"heart"): take timing in order
for op, i1, i2, j1, j2 in sm.get_opcodes():
    if op == "replace" and i2 - i1 == j2 - j1:
        for k in range(i2 - i1):
            tokens[i1 + k]["s"], tokens[i1 + k]["e"] = heard[j1 + k]["s"], heard[j1 + k]["e"]

# fill gaps by spreading between known neighbours
i = 0
while i < len(tokens):
    if tokens[i]["s"] is not None:
        i += 1
        continue
    j = i
    while j < len(tokens) and tokens[j]["s"] is None:
        j += 1
    lo = tokens[i - 1]["e"] if i > 0 else 0.4
    hi = tokens[j]["s"] if j < len(tokens) else dur - 1
    n = j - i
    for k in range(n):
        tokens[i + k]["s"] = lo + (hi - lo) * k / n
        tokens[i + k]["e"] = lo + (hi - lo) * (k + 0.9) / n
    i = j

lines = []
for li, line in enumerate(story["lines"]):
    ws = [t for t in tokens if t["line"] == li]
    # keep words from overlapping and long holds from swallowing the next line
    for k, t in enumerate(ws):
        t["e"] = max(t["e"], t["s"] + 0.12)
        if k + 1 < len(ws):
            t["e"] = min(t["e"], ws[k + 1]["s"])
    lines.append({
        **{k: v for k, v in line.items() if k != "shot"},
        "start": round(ws[0]["s"], 3),
        "end": round(min(ws[-1]["e"], ws[-1]["s"] + 1.4), 3),
        "words": [{"w": t["w"], "s": round(t["s"], 3), "e": round(t["e"], 3)} for t in ws],
    })

# scenes: begin a little before their first sung word, end where the next begins
scenes = []
for sc in story["scenes"]:
    ls = [l for l in lines if l["scene"] == sc["id"]]
    scenes.append({**sc, "start": ls[0]["start"], "first": ls[0]["start"], "last": ls[-1]["end"],
                   "lastWord": ls[-1]["words"][-1]["s"]})
scenes[0]["start"] = 0.0
for k in range(1, len(scenes)):
    gap_mid = (scenes[k - 1]["last"] + scenes[k]["first"]) / 2
    scenes[k]["start"] = round(max(scenes[k - 1]["lastWord"] + 0.25, min(gap_mid, scenes[k]["first"] - 0.45)), 3)
for k, sc in enumerate(scenes):
    sc["end"] = scenes[k + 1]["start"] if k + 1 < len(scenes) else round(dur, 3)

out = {
    "title": story["title"], "fps": FPS, "total": round(dur, 3), "bpm": BPM, "beat": round(60 / BPM, 5),
    "firstBeat": FIRST_BEAT, "audio": story["audio"], "scenes": scenes, "lines": lines, "cards": story["cards"],
}
(ROOT / "src/kindness").mkdir(exist_ok=True)
(ROOT / "src/kindness/timeline.json").write_text(json.dumps(out, indent=1, ensure_ascii=False))

# ---------------------------------------------------------------- storyboard
tc = lambda s: f"{int(s // 60)}:{s % 60:05.2f}"
fr = lambda s: round(s * FPS)
shots = {l["id"]: l["shot"] for l in story["lines"]}
md = [f"# {story['title']} - storyboard", "",
      f"Song length {tc(dur)} ({fr(dur)} frames at {FPS} fps). Tempo about {BPM:.0f} BPM (one beat = {60 / BPM:.3f} s).",
      "Two renders share this storyboard: **16:9** 1920x1080 (`KindnessWide`) and **9:16** 1080x1920 (`KindnessTall`).",
      "Times come from the song itself: every word below is timed to the sung vocal.", "",
      f"Audience: {story['audience']}", ""]
for sc in scenes:
    md += [f"## {sc['name']}", "", f"{tc(sc['start'])} - {tc(sc['end'])} | frames {fr(sc['start'])}-{fr(sc['end']) - 1} | {sc['about']}", "",
           "| Line | Time | Frames | Lyric (sung) | Shot |", "|---|---|---|---|---|"]
    for l in [l for l in lines if l["scene"] == sc["id"]]:
        md.append(f"| {l['id']} | {tc(l['start'])} | {fr(l['start'])}-{fr(l['end'])} | {l['text']} | {shots[l['id']]} |")
    for c in [c for c in story["cards"] if c["scene"] == sc["id"]]:
        md.append(f"| card | {tc(c['from'])} | {fr(c['from'])}-{fr(dur) - 1} | {c['text']} | {c['shot']} |")
    md.append("")
md += ["## Lyric lines the singer does not sing", "",
       "These are in the written lyric but not in the audio, so they get no karaoke line:", ""]
md += [f"- {x}" for x in story["not_sung"]]
(ROOT / "story/kindness-storyboard.md").write_text("\n".join(md) + "\n")
print(f"{len(lines)} lines, {len(scenes)} scenes, {dur:.2f}s")
for l in lines:
    print(f"{l['id']} {l['start']:7.2f} {l['end']:7.2f} {l['text']}")
for s in scenes:
    print(s["id"], s["start"], s["end"])
