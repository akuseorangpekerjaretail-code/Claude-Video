"""Builds src/planets/timeline.json for "The Eight Planets Dance!".

Input: scripts/planets/whisper_words.json (Whisper medium.en, word timestamps, run on the
director's song public/planets/song.wav). Every caption line below is the lyric as SUNG in
this recording; each word takes its time from the matching Whisper word. Words Whisper
misheard ("gan-gan-gans" for "dance, dance, dance") are matched by position, and words it
missed are spread evenly between their neighbours.

Whisper also hears the bridge's part labels ("Female lead", "Kids"). They are not shown as
captions; the video uses them as cues for the lead singer and the kids' chorus.
"""
import difflib
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent.parent
segs = json.loads((ROOT / "scripts/planets/whisper_words.json").read_text())

BPM = 126.0
BEAT = 60 / BPM
BEAT0 = 0.45  # first beat of the grid (spectral-flux fit over the whole song)
TOTAL = 150.0
FPS = 30

NUM = {"1": "one", "2": "two", "3": "three", "4": "four", "5": "five", "6": "six", "7": "seven", "8": "eight"}


def norm(w):
    w = w.lower().strip()
    w = NUM.get(re.sub(r"\W", "", w), w)
    return re.sub(r"[^a-z]", "", w)


heard = [(w["word"].strip(), w["start"], w["end"]) for s in segs for w in s["words"]]

# (singer, text, section, [first heard time, last heard time]) — window limits the match.
L = "lead"
K = "kids"
A = "all"
LINES = [
    (L, "Hello, little astronauts!", "intro"),
    (L, "Are you ready? Let's go!", "intro"),
    (L, "We're going on a space adventure!", "intro"),
    (L, "Put your hands up!", "intro"),
    (A, "Clap, clap, clap!", "intro"),
    (L, "Stomp your feet!", "intro"),
    (A, "Tap, tap, tap!", "intro"),
    (A, "Three, two, one...", "intro"),
    (A, "BLAST OFF!", "intro"),
    (L, "Mercury, Mercury, small and fast,", "verse1"),
    (L, "Closest to the Sun, zooming past!", "verse1"),
    (L, "Venus, Venus, hot and bright,", "verse1"),
    (L, "Shining like a star tonight!", "verse1"),
    (L, "Earth, sweet Earth, our home so blue,", "verse1"),
    (L, "With land and oceans, just for you!", "verse1"),
    (L, "Mars, red Mars, so red and bright,", "verse1"),
    (L, "Let's explore it, what a sight!", "verse1"),
    (K, "Four little planets, here we go!", "pre"),
    (K, "Wave your hands and touch your toes!", "pre"),
    (K, "Ready? Ready! Count with me,", "pre"),
    (K, "More planets are waiting!", "pre"),
    (K, "One, two, three!", "pre"),
    (A, "Eight planets, dance, dance, dance!", "chorus1"),
    (A, "Spin around and wave your hands!", "chorus1"),
    (A, "Around the Sun, round and round,", "chorus1"),
    (A, "Happy little planets dancing around!", "chorus1"),
    (L, "Clap your hands!", "chorus1"),
    (K, "Clap, clap, clap!", "chorus1"),
    (L, "Stomp your feet!", "chorus1"),
    (K, "Stomp, stomp, stomp!", "chorus1"),
    (L, "Jump up high!", "chorus1"),
    (K, "Jump, jump, jump!", "chorus1"),
    (A, "Eight planets, let's have fun!", "chorus1"),
    (L, "Jupiter, Jupiter, big and wide,", "verse2"),
    (L, "The biggest planet, full of pride!", "verse2"),
    (L, "Saturn, Saturn, rings so bright,", "verse2"),
    (L, "Spinning around, what a lovely sight!", "verse2"),
    (L, "Uranus, Uranus, tilt and roll,", "verse2"),
    (L, "Spinning sideways, that's your role!", "verse2"),
    (L, "Neptune, Neptune, deep blue sea,", "verse2"),
    (L, "Far from the Sun, come dance with me!", "verse2"),
    (K, "Mercury – run in place!", "action"),
    (K, "Venus – make a happy face!", "action"),
    (K, "Earth – give a little spin!", "action"),
    (K, "Mars – let the fun begin!", "action"),
    (K, "Jupiter – stretch up high!", "action"),
    (K, "Saturn – make a ring up in the sky!", "action"),
    (K, "Uranus – tilt left and right!", "action"),
    (K, "Neptune – wave goodbye!", "action"),
    (A, "Eight planets, dance, dance, dance!", "chorus2"),
    (A, "Spin around and wave your hands!", "chorus2"),
    (A, "Around the Sun, round and round,", "chorus2"),
    (A, "Happy little planets dancing around!", "chorus2"),
    (L, "Clap your hands!", "chorus2"),
    (K, "Clap, clap, clap!", "chorus2"),
    (L, "Stomp your feet!", "chorus2"),
    (K, "Stomp, stomp, stomp!", "chorus2"),
    (L, "Jump up high!", "chorus2"),
    (K, "Jump, jump, jump!", "chorus2"),
    (A, "Eight planets, let's have fun!", "chorus2"),
    (L, "What's the first planet?", "bridge"),
    (K, "MERCURY!", "bridge"),
    (L, "Which planet has rings?", "bridge"),
    (K, "JUPITER!", "bridge"),
    (L, "How many planets?", "bridge"),
    (L, "Let's count together!", "bridge"),
    (K, "One, two, three, four, five, six, seven...", "bridge"),
    (A, "Mercury, Venus, Earth and Mars!", "final"),
    (A, "Jupiter, Saturn, shining stars!", "final"),
    (A, "Uranus, Neptune, way out there!", "final"),
    (A, "Eight amazing planets everywhere!", "final"),
    (A, "Eight planets, dance, dance, dance!", "final"),
    (A, "Spin around and wave your hands!", "final"),
    (A, "Around the Sun, round and round,", "final"),
    (A, "We're the happiest planets around!", "final"),
]

# Fixes where the recording and Whisper disagree with the sheet (seconds).
FORCE = {
    # chorus 2 opens "Eight planets" squeezed into Whisper's "It's"
    (49, 0): (91.62, 91.95), (49, 1): (91.95, 92.40),
    # the final word pair fades out under the music after "happiest"
    (74, 3): (139.92, 140.35), (74, 4): (140.35, 141.2),
    # Whisper bunches the sung "dance, dance, dance" together: spread them as sung
    (22, 2): (44.70, 44.95), (22, 3): (44.98, 45.22), (22, 4): (45.24, 45.6),
    (71, 2): (134.36, 134.62), (71, 3): (134.66, 134.9), (71, 4): (134.94, 135.1),
}

disp_words = []  # (line index, word index, display word)
for li, (_, text, _) in enumerate(LINES):
    for wi, w in enumerate(text.split()):
        if w in ("–", "..."):
            continue
        disp_words.append((li, wi, w))

a = [norm(w) for _, _, w in disp_words]
b = [norm(w) for w, _, _ in heard]
times = [None] * len(disp_words)
sm = difflib.SequenceMatcher(a=a, b=b, autojunk=False)
for tag, i1, i2, j1, j2 in sm.get_opcodes():
    if tag == "equal" or (tag == "replace" and i2 - i1 == j2 - j1):
        for k in range(i2 - i1):
            times[i1 + k] = heard[j1 + k][1:]
    elif tag == "replace":  # unequal spans: share the heard span out
        s, e = heard[j1][1], heard[j2 - 1][2]
        n = i2 - i1
        for k in range(n):
            times[i1 + k] = (s + (e - s) * k / n, s + (e - s) * (k + 1) / n)
for k, (li, wi, _) in enumerate(disp_words):
    if (li, wi) in FORCE:
        times[k] = FORCE[(li, wi)]
# fill gaps by interpolation between known neighbours
for k in range(len(times)):
    if times[k] is None:
        j = k
        while j < len(times) and times[j] is None:
            j += 1
        s = times[k - 1][1] if k else 0.0
        e = times[j][0] if j < len(times) else s + 0.5 * (j - k)
        n = j - k
        for m in range(n):
            times[k + m] = (s + (e - s) * m / n, s + (e - s) * (m + 1) / n)

lines = []
for li, (singer, text, section) in enumerate(LINES):
    ws = [
        {"w": w, "s": round(times[k][0], 3), "e": round(max(times[k][1], times[k][0] + 0.12), 3)}
        for k, (l2, _, w) in enumerate(disp_words)
        if l2 == li
    ]
    lines.append({
        "id": f"l{li:02d}", "singer": singer, "text": text, "section": section,
        "start": ws[0]["s"], "end": ws[-1]["e"], "words": ws,
    })

# Cue words that are sung but not captioned.
cues = {
    "leadTags": [round(s, 3) for w, s, _ in heard if norm(w) == "female"],
    "kidsTags": [round(s, 3) for w, s, _ in heard if norm(w) == "kids"],
}

out = {"title": "THE EIGHT PLANETS DANCE!", "bpm": BPM, "beat": BEAT, "beat0": BEAT0, "fps": FPS, "total": TOTAL, "lines": lines, "cues": cues}
dst = ROOT / "src/planets/timeline.json"
dst.write_text(json.dumps(out, indent=1))
for l in lines:
    print(f"{l['id']} {l['start']:7.2f}-{l['end']:7.2f} {l['singer']:4} {l['text']}")
print(cues)
