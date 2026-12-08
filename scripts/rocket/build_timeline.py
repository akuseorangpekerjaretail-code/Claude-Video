"""Align the official lyrics (story/rocket.json) to Whisper word timings and the measured beat grid.

Usage: python3 scripts/rocket/build_timeline.py whisper.json beats.json
Writes src/rocket/timeline.json.
"""
import difflib, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
story = json.loads((ROOT / "story/rocket.json").read_text())
wh = json.loads(Path(sys.argv[1]).read_text())
grid = json.loads(Path(sys.argv[2]).read_text())

norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())
SOUNDS = {"uranus": ["youre", "in", "a", "skins"], "wave": ["wait"]}

hyp = [dict(w=norm(w["word"]), s=w["start"], e=w["end"]) for seg in wh["segments"] for w in seg["words"]]
hyp = [h for h in hyp if h["w"]]

ref = []  # (line index, word text, normalized)
lines = []
for sec in story["sections"]:
    for ln in sec["lines"]:
        li = len(lines)
        lines.append(dict(section=sec["id"], sectionName=sec["name"], chorus=sec.get("chorus", False),
                          final=sec.get("final", False), **ln))
        for tok in ln["text"].replace("...", " ").split():
            ref.append((li, tok, norm(tok)))

sm = difflib.SequenceMatcher(a=[r[2] for r in ref], b=[h["w"] for h in hyp], autojunk=False)
t = [None] * len(ref)
for a, b, n in sm.get_matching_blocks():
    for k in range(n):
        t[a + k] = (hyp[b + k]["s"], hyp[b + k]["e"])
# fill gaps between anchors (replaced words, e.g. "Uranus spins" heard as "You're in a skin's")
for op, a1, a2, b1, b2 in sm.get_opcodes():
    if op in ("replace", "delete") and a2 > a1:
        if b2 > b1:
            s0, s1 = hyp[b1]["s"], hyp[b2 - 1]["e"]
        else:
            s0 = t[a1 - 1][1] if a1 > 0 and t[a1 - 1] else 0
            s1 = next((x[0] for x in t[a2:] if x), s0 + 0.4 * (a2 - a1))
        d = (s1 - s0) / (a2 - a1)
        for k in range(a1, a2):
            t[k] = (s0 + d * (k - a1), s0 + d * (k - a1 + 1))
missing = [ref[k][1] for k in range(len(ref)) if t[k] is None]
assert not missing, missing

beat = grid["period"]; t0 = grid["t0"]
# sung words sit on the eighth-note grid: pull Whisper's start times onto it when they are close
half = beat / 2
def q(x):
    g = t0 + round((x - t0) / half) * half
    return max(0.0, g) if abs(g - x) < 0.16 else x
t = [(q(a), b) for a, b in t]
for li, ln in enumerate(lines):
    ws = [dict(w=ref[k][1], s=round(t[k][0], 3), e=round(t[k][1], 3)) for k in range(len(ref)) if ref[k][0] == li]
    for a, b in zip(ws, ws[1:]):  # no overlaps, no long holds
        a["e"] = round(min(a["e"], b["s"]), 3)
    ln["words"] = ws
    ln["start"] = ws[0]["s"]
    ln["end"] = ws[-1]["e"]

# scenes: one per run of equal scene ids, cut on the downbeat nearest the first sung word (minus a little pickup)
bar = 4 * beat
snap = lambda x: t0 + round((x - t0) / beat) * beat
scenes = []
for ln in lines:
    if scenes and scenes[-1]["id"] == ln["scene"] and scenes[-1]["section"] == ln["section"]:
        continue
    scenes.append(dict(id=ln["scene"], section=ln["section"], start=round(max(0, snap(ln["start"] - 0.25)), 3)))
total = round(grid["duration"], 3)
scenes[0]["start"] = 0.0
for a, b in zip(scenes, scenes[1:]):
    a["end"] = b["start"]
scenes[-1]["end"] = total

out = dict(title=story["title"], fps=30, bpm=round(60 / beat, 2), beat=round(beat, 5), t0=round(t0, 4),
           bar=round(bar, 5), total=total, scenes=scenes, lines=lines)
(ROOT / "src/rocket/timeline.json").write_text(json.dumps(out, indent=1))
for s in scenes:
    print(f'{s["start"]:7.2f}-{s["end"]:7.2f} {s["section"]:7s} {s["id"]}')
