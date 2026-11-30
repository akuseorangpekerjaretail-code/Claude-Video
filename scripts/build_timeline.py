"""Builds src/timeline.json from the story script and the narration audio.

For every line with a WAV in public/audio/lines, Whisper supplies word-level
timestamps (karaoke captions, ring-count cues). Lines without audio get an
estimated reading-speed duration, so the video can be previewed before voices exist.
"""
import json
import pathlib
import re
import wave

ROOT = pathlib.Path(__file__).resolve().parent.parent
story = json.loads((ROOT / "story/script.json").read_text())
LINES = ROOT / "public/audio/lines"
FPS = 30
INTRO = 6.0   # Hyperframes title card
LEAD = 0.6    # breath after a scene change before the first line
OUTRO = 7.0   # Hyperframes end card

_model = None


def whisper_words(path):
    global _model
    import whisper  # noqa: PLC0415  (heavy import, only when audio exists)

    if _model is None:
        _model = whisper.load_model("base.en")
    res = _model.transcribe(str(path), language="en", word_timestamps=True, fp16=False)
    return [(w["start"], w["end"]) for seg in res["segments"] for w in seg.get("words", [])]


def align(script_words, spans, dur):
    """Map the script's spelling onto Whisper's timing."""
    n = len(script_words)
    if spans and len(spans) == n:
        return [(w, s, e) for w, (s, e) in zip(script_words, spans)]
    lo, hi = (spans[0][0], spans[-1][1]) if spans else (0.05, dur - 0.05)
    weights = [len(re.sub(r"\W", "", w)) + 2 for w in script_words]
    total, acc, out = sum(weights), 0, []
    for w, k in zip(script_words, weights):
        s = lo + (hi - lo) * acc / total
        acc += k
        out.append((w, s, lo + (hi - lo) * acc / total))
    return out


def wav_seconds(path):
    with wave.open(str(path)) as w:
        return w.getnframes() / w.getframerate()


t = INTRO
prev_scene = None
lines, scenes = [], {}
for line in story["lines"]:
    if line["scene"] != prev_scene:
        if prev_scene:
            scenes[prev_scene]["end"] = t
        scenes[line["scene"]] = {"start": t}
        t += LEAD
        prev_scene = line["scene"]
    wav_path = LINES / f"{line['id']}.wav"
    words = line["text"].split()
    if wav_path.exists():
        dur = wav_seconds(wav_path)
        timed = align(words, whisper_words(wav_path), dur)
        estimated = False
    else:
        dur = 0.4 + sum(len(re.sub(r"\W", "", w)) for w in words) * 0.075 + len(words) * 0.12
        timed = align(words, [], dur)
        estimated = True
    lines.append({
        **line,
        "start": round(t, 3),
        "duration": round(dur, 3),
        "audio": f"audio/lines/{line['id']}.wav" if not estimated else None,
        "words": [{"w": w, "s": round(t + s, 3), "e": round(t + e, 3)} for w, s, e in timed],
    })
    t += dur + line["pause"]
scenes[prev_scene]["end"] = t
total = t + OUTRO

timeline = {
    "fps": FPS,
    "intro": INTRO,
    "outro": OUTRO,
    "outroStart": round(t, 3),
    "total": round(total, 3),
    "title": story["title"],
    "scenes": [{**s, **{k: round(v, 3) for k, v in scenes[s["id"]].items()}} for s in story["scenes"]],
    "lines": lines,
    "estimated": any(l["audio"] is None for l in lines),
}
(ROOT / "src/timeline.json").write_text(json.dumps(timeline, indent=1))
print(f"timeline: {len(lines)} lines, {total:.1f}s total"
      + (" (some durations ESTIMATED: no voice audio yet)" if timeline["estimated"] else ""))
