"""Builds src/sun/timeline.json: the lyric sheet (story/sun/lyrics.json) aligned to the
sung word timings (story/sun/words.json, from transcribe.py).

Every lyric word gets a start/end time. Words Whisper heard are matched in order
(difflib on normalised tokens); words it missed are spread between their matched neighbours.
"""
import difflib
import json
import pathlib
import re
import wave
import subprocess

ROOT = pathlib.Path(__file__).resolve().parents[2]
lyr = json.loads((ROOT / "story/sun/lyrics.json").read_text())
heard = json.loads((ROOT / "story/sun/words.json").read_text())
OUT = ROOT / "src/sun/timeline.json"

NUM = {"1": "one", "2": "two", "3": "three", "4": "four", "5": "five", "6": "six", "7": "seven", "8": "eight"}
SAME = {"found": "around", "shiny": "shining", "pop": "clap", "bye-bye": "bye"}


def norm(w):
    w = re.sub(r"[^a-z0-9'-]", "", w.lower()).strip("-'")
    w = NUM.get(w, w)
    return SAME.get(w, w)


def song_seconds():
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
                        str(ROOT / "public/sun/song.flac")], capture_output=True, text=True, check=True)
    return float(r.stdout)


def main():
    script = []  # (line_id, display_word)
    for sec in lyr["sections"]:
        for lid, text in sec["lines"]:
            for w in text.replace("...", "… ").split():
                parts = ["bye-", w[4:]] if w.lower().startswith("bye-bye") else [w]  # sung as two words
                script.extend((lid, p) for p in parts)
    a = [norm(w) for _, w in script]
    heard_clean = [h for h in heard if norm(h[2])]
    b = [norm(h[2]) for h in heard_clean]
    times = [None] * len(script)
    for m in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        for k in range(m.size):
            s, e, _ = heard_clean[m.b + k]
            times[m.a + k] = [s, max(e, s + 0.12)]
    # fill gaps by interpolation between matched neighbours
    i = 0
    while i < len(times):
        if times[i] is None:
            j = i
            while j < len(times) and times[j] is None:
                j += 1
            lo = times[i - 1][1] if i > 0 else 0.0
            hi = times[j][0] if j < len(times) else lo + 0.4 * (j - i)
            n = j - i
            if j < len(times) and hi - lo > 0.5 * n:  # missed words after an instrumental: sing them just before hi
                lo = hi - 0.35 * n
            for k in range(n):
                times[i + k] = [round(lo + (hi - lo) * k / n, 2), round(lo + (hi - lo) * (k + 1) / n, 2)]
            i = j
        i += 1
    # clamp overlong held words so karaoke highlight moves on with the singer
    for k in range(len(times)):
        nxt = times[k + 1][0] if k + 1 < len(times) else times[k][1]
        times[k][1] = round(min(times[k][1], max(nxt, times[k][0] + 0.15), times[k][0] + 1.2), 2)

    lines, sections = [], []
    k = 0
    for sec in lyr["sections"]:
        sec_lines = []
        for lid, text in sec["lines"]:
            ws = []
            while k < len(script) and script[k][0] == lid:
                ws.append({"w": script[k][1], "s": times[k][0], "e": times[k][1]})
                k += 1
            line = {"id": lid, "section": sec["id"], "text": text, "start": ws[0]["s"], "end": ws[-1]["e"], "words": ws}
            lines.append(line)
            sec_lines.append(line)
        sections.append({"id": sec["id"], "name": sec["name"],
                         "start": sec_lines[0]["start"] if sec_lines else 0.0})
    total = round(song_seconds(), 3)
    for s, nxt in zip(sections, sections[1:] + [None]):
        s["end"] = nxt["start"] if nxt else total
    OUT.write_text(json.dumps({"title": lyr["title"], "bpm": lyr["bpm"], "beatPhase": lyr["beatPhase"], "fps": 30,
                               "total": total, "sections": sections, "lines": lines}, indent=1))
    for l in lines:
        print(f'{l["start"]:7.2f} {l["end"]:7.2f} {l["id"]:4} {l["text"]}')
    print(f"total {total}s → {OUT}")


if __name__ == "__main__":
    main()
