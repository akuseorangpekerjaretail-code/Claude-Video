"""Out of Stock: lay every line on one clock and time each caption word with Whisper.

story/oos-ep1.json + public/oos/lines/*.wav -> src/oos/timeline.json
Word timings come from Whisper (word_timestamps) when its word count matches the caption;
otherwise words are spread by length inside Whisper's speech span.
"""
import json
import pathlib
import re

import soundfile as sf

ROOT = pathlib.Path(__file__).resolve().parents[2]
ep = json.loads((ROOT / "story/oos-ep1.json").read_text())
LINES = ROOT / "public/oos/lines"

GAP = 0.22           # breath between lines
PUNCH_BEAT = 0.32    # comic pause before a punchline
CARD = {"title": 3.4, "seg": 2.6}
START = 0.9          # dark room before the ring light clicks on

try:
    import whisper
    model = whisper.load_model("base.en")
except Exception as e:  # offline: fall back to length-weighted timing
    print("whisper unavailable, estimating word timing:", e)
    model = None


def words_of(text):
    return [w for w in re.split(r"\s+", text.strip()) if w]


def weight(w):
    return max(2, len(re.sub(r"[^\w]", "", w))) + (3 if re.search(r"[.!?…,:]$", w) else 0)


def spread(words, t0, t1):
    ws = [weight(w) for w in words]
    tot = sum(ws)
    out, t = [], t0
    for w, k in zip(words, ws):
        d = (t1 - t0) * k / tot
        out.append({"w": w, "s": round(t, 3), "e": round(t + d, 3)})
        t += d
    return out


def time_words(path, text, dur):
    words = words_of(text)
    if model is None:
        return spread(words, 0.1, dur - 0.1)
    r = model.transcribe(str(path), word_timestamps=True, language="en", fp16=False)
    ww = [w for seg in r["segments"] for w in seg.get("words", [])]
    if not ww:
        return spread(words, 0.1, dur - 0.1)
    if len(ww) == len(words):
        return [{"w": w, "s": round(x["start"], 3), "e": round(x["end"], 3)} for w, x in zip(words, ww)]
    return spread(words, ww[0]["start"], ww[-1]["end"])


items, t = [], START
for i, ln in enumerate(ep["lines"]):
    it = {k: v for k, v in ln.items() if k not in ("say",)}
    if "card" in ln:
        d = CARD[ln["card"]]
        it.update(start=round(t, 3), end=round(t + d, 3))
        items.append(it)
        t += d
        continue
    if ln.get("fx") == "punch":
        t += PUNCH_BEAT
    if "silent" in ln:
        d = ln["silent"]
        it.update(start=round(t, 3), end=round(t + d, 3), words=[])
    else:
        wav = LINES / f"{ln['id']}.wav"
        info = sf.info(str(wav))
        d = info.frames / info.samplerate
        it.update(start=round(t, 3), end=round(t + d, 3), audio=f"oos/lines/{ln['id']}.wav",
                  words=[{**w, "s": round(w["s"] + t, 3), "e": round(w["e"] + t, 3)} for w in time_words(wav, ln["text"], d)])
    items.append(it)
    t += d + GAP + ln.get("gapAfter", 0)
    print(f"{ln['id']:6} {it['start']:7.2f} - {it['end']:7.2f}", flush=True)

total = round(t + 1.5, 3)
shorts = []
for s in ep["shorts"]:
    a = next(x for x in items if x["id"] == s["from"])
    b = next(x for x in items if x["id"] == s["to"])
    shorts.append({**s, "start": round(max(0, a["start"] - 0.15), 3), "end": round(b["end"] + 0.9, 3)})
out = {"total": total, "items": items, "shorts": shorts, "cast": ep["cast"],
       "title": ep["title"], "episode": ep["episode"], "episodeTitle": ep["episodeTitle"]}
dst = ROOT / "src/oos/timeline.json"
dst.parent.mkdir(parents=True, exist_ok=True)
dst.write_text(json.dumps(out, indent=1))
print(f"total {total:.1f}s; shorts:", [(s['id'], round(s['end'] - s['start'], 1)) for s in shorts])
