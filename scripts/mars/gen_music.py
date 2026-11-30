"""Original backing track + sound effects for "Mars Feels Too Red!" (100 BPM toddler pop).

Ukulele (Karplus-Strong), xylophone, soft claps, shaker, kick, bass, pads, risers.
The arrangement follows story/mars.json sections: gentle in the sad part, dark and
mysterious in the problem, big in the chorus, key change (+2) for the final chorus.
Sound effects are timed from src/mars/timeline.json words (claps, beeps, boings...).
Music ducks under the vocals. Writes public/mars/music.wav (44.1 kHz stereo).
"""
import json
import pathlib
import wave

import numpy as np

ROOT = pathlib.Path(__file__).resolve().parents[2]
song = json.loads((ROOT / "story/mars.json").read_text())
tl = json.loads((ROOT / "src/mars/timeline.json").read_text())
SR = 44100
BEAT = 60 / song["bpm"]
BAR = 4 * BEAT
TOTAL = song["bars"] * BAR
N = int((TOTAL + 3) * SR)
L = np.zeros(N, np.float32)
R = np.zeros(N, np.float32)
rng = np.random.default_rng(11)


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def tt(sec):
    return np.arange(int(sec * SR)) / SR


def put(clip, at, gain=1.0, pan=0.0):
    i = int(at * SR)
    if i >= N or i < 0:
        return
    j = min(N, i + len(clip))
    L[i:j] += clip[: j - i] * gain * (1 - max(0, pan))
    R[i:j] += clip[: j - i] * gain * (1 + min(0, pan))


# ---------------------------------------------------------------- instruments
_ks = {}


def uke(m, dur=1.2):
    key = (m, dur)
    if key not in _ks:
        f = hz(m)
        p = int(SR / f)
        buf = rng.uniform(-1, 1, p).astype(np.float32)
        n = int(dur * SR)
        out = np.empty(n, np.float32)
        for i in range(n):
            out[i] = buf[i % p]
            buf[i % p] = 0.5 * (buf[i % p] + buf[(i + 1) % p]) * 0.996
        out *= np.minimum(1, (n - np.arange(n)) / (0.05 * SR))
        _ks[key] = out
    return _ks[key]


def xylo(m, dur=0.9):
    x = tt(dur)
    f = hz(m)
    env = np.exp(-x * 7) * (1 - np.exp(-x * 900))
    return (np.sin(2 * np.pi * f * x) + 0.25 * np.sin(2 * np.pi * f * 3.93 * x) * np.exp(-x * 20)
            + 0.1 * np.sin(2 * np.pi * f * 9.2 * x) * np.exp(-x * 40)) * env


def bell(m, dur=1.6):
    x = tt(dur)
    f = hz(m)
    return (np.sin(2 * np.pi * f * x) + 0.3 * np.sin(2 * np.pi * f * 2.76 * x) * np.exp(-x * 3)) * np.exp(-x * 2.5) * (1 - np.exp(-x * 600))


def bass(m, dur):
    x = tt(dur)
    f = hz(m)
    env = np.minimum(1, x / 0.01) * np.exp(-x * 2.2)
    return (np.sin(2 * np.pi * f * x) + 0.3 * np.sin(4 * np.pi * f * x)) * env


def kick():
    x = tt(0.35)
    f = 50 + 90 * np.exp(-x * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 9)


def lp(x, a):
    y = np.empty_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc += a * (v - acc)
        y[i] = acc
    return y


_noise = rng.standard_normal(SR * 2).astype(np.float32)
CLAP = (lambda x: sum(np.roll(_noise[: len(x)] * np.exp(-x * 45), int(d * SR)) for d in (0, 0.008, 0.017)) * (x < 0.25))(tt(0.25))
CLAP = CLAP - lp(CLAP, 0.15)
SHAKER = (_noise[: int(0.08 * SR)] - lp(_noise[: int(0.08 * SR)], 0.5)) * np.exp(-tt(0.08) * 50)
SNARE = (_noise[: int(0.2 * SR)] - lp(_noise[: int(0.2 * SR)], 0.2)) * np.exp(-tt(0.2) * 22)


def pad(ms, dur, bright=0.3):
    x = tt(dur)
    env = np.minimum(1, x / 0.6) * np.minimum(1, (dur - x) / 0.6)
    s = sum(np.sin(2 * np.pi * hz(m) * x + 0.3 * np.sin(2 * np.pi * 0.25 * x)) for m in ms)
    s += bright * sum(np.sin(2 * np.pi * hz(m) * 2 * x) for m in ms)
    return s * env / len(ms)


# ---------------------------------------------------------------- harmony
CH = {
    "C": ([60, 64, 67, 72], 36), "G": ([62, 67, 71, 74], 43), "Am": ([60, 64, 69, 72], 45),
    "F": ([60, 65, 69, 72], 41), "Em": ([59, 64, 67, 71], 40), "E": ([59, 64, 68, 71], 40),
}
PROG = {
    "hook": ["Am", "F"], "intro": ["C", "G", "Am", "F"], "verse": ["C", "G", "Am", "F"],
    "sad": ["Am", "F", "C", "G"], "bouncy": ["F", "C", "G", "C"], "soft": ["Am", "F", "C", "G"],
    "dark": ["Am", "Em", "F", "E"], "build": ["F", "G", "Am", "G"], "chorus": ["F", "G", "C", "Am"],
    "dance": ["C", "F", "G", "C"], "final": ["F", "G", "C", "Am"], "outro": ["F", "G", "C", "C"],
}
STRUM = [0, 1, 1.5, 2.5, 3, 3.5]   # down, down-up, up-down-up (beats)
XYLO_PAT = [(0, 3), (0.5, 2), (1, 1), (2, 2), (2.5, 3), (3, 4)]  # (beat, chord-tone index)

for sec in song["sections"]:
    style = sec["style"]
    prog = PROG[style]
    shift = 2 if style == "final" else 0
    for b in range(sec["from"], sec["to"]):
        t0 = b * BAR
        name = prog[(b - sec["from"]) % len(prog)]
        notes, root = CH[name]
        notes = [n + shift for n in notes]
        root += shift
        local = b - sec["from"]
        if style == "hook":
            put(pad([n - 12 for n in notes[:3]], BAR + 0.6), t0, 0.16)
            for k, m in enumerate([notes[3] + 12, notes[1] + 12, notes[2] + 12]):
                put(bell(m), t0 + k * 0.8, 0.07, pan=0.4 - k * 0.4)
            continue
        if style in ("sad", "soft", "dark"):
            put(pad([n - 12 for n in notes[:3]], BAR + 0.6, 0.15 if style == "dark" else 0.3), t0, 0.2)
            put(bass(root, BAR * 0.9), t0, 0.25)
            if style == "dark":
                put(kick(), t0, 0.35)
                put(kick(), t0 + BEAT * 0.4, 0.2)
                put(uke(notes[0] - 12, 1.6), t0 + 2 * BEAT, 0.18, -0.3)
            else:
                for k, (bt, ti) in enumerate([(0, 0), (1, 1), (2, 2), (3, 3)]):
                    put(uke(notes[ti], 1.4), t0 + bt * BEAT, 0.16, -0.25)
                put(xylo(notes[3] + 12, 1.4), t0 + 2.5 * BEAT, 0.08, 0.35)
            continue
        full = style in ("verse", "chorus", "final", "dance", "bouncy", "intro", "build", "outro")
        big = style in ("chorus", "final", "dance")
        gain_uke = 0.2 if not big else 0.24
        # ukulele strum (bouncy = short staccato)
        for bt in STRUM:
            dur = 0.25 if style == "bouncy" else 0.9
            for s, m in enumerate(notes if (bt * 2) % 2 == 0 else notes[::-1]):
                put(uke(m, dur), t0 + bt * BEAT + s * 0.012, gain_uke * (1 if bt % 1 == 0 else 0.7), -0.35)
        # bass
        put(bass(root, BEAT * 1.8), t0, 0.32)
        put(bass(root + (7 if style != "outro" else 0), BEAT * 1.6), t0 + 2 * BEAT, 0.26)
        # drums
        drums = not (style == "intro" and local < 2) and not (style == "build" and local < 3) and not (style == "outro" and local > 2)
        if drums:
            kicks = [0, 1, 2, 3] if style in ("dance", "final") else [0, 2.5] if style != "bouncy" else [0, 1.5, 2]
            for kb in kicks:
                put(kick(), t0 + kb * BEAT, 0.55 if big else 0.45)
            for cb in (1, 3):
                put(CLAP, t0 + cb * BEAT, 0.32 if big else 0.2, 0.15)
            for sb in np.arange(0, 4, 0.5):
                put(SHAKER, t0 + sb * BEAT, 0.07 if sb % 1 else 0.04, 0.5)
        if style == "build" and local >= 6:  # snare roll + riser into the chorus
            for k in range(16 if local == 7 else 8):
                put(SNARE, t0 + k * (BAR / (16 if local == 7 else 8)), 0.08 + 0.02 * k)
        # xylophone hook (lighter in verses so the words stay clear)
        if full:
            xg = 0.12 if big else 0.07
            for bt, ti in XYLO_PAT:
                idx = (ti + local) % 4
                put(xylo(notes[idx] + 12), t0 + bt * BEAT, xg, 0.35)
        if big:
            put(pad([n for n in notes[:3]], BAR + 0.4, 0.4), t0, 0.07)

# riser into the chorus (bar 46-48) and big glow swell (bar 44)
x = tt(BAR * 2)
riser = np.sin(2 * np.pi * np.cumsum(300 + 900 * (x / x[-1]) ** 2) / SR) * (x / x[-1]) ** 2
put(riser, 46 * BAR, 0.12)
put(pad([60, 64, 67, 72, 76], BAR * 2, 0.6), 43.6 * BAR, 0.18)

# ---------------------------------------------------------------- sound effects from word timings
words = {l["id"]: l["words"] for l in tl["lines"]}
starts = {l["id"]: l["start"] for l in tl["lines"]}


def at_words(lid, test):
    return [w["s"] for w in words[lid] if test(w["w"].lower())]


def beep():
    x = tt(0.12)
    return np.sin(2 * np.pi * 1760 * x) * np.minimum(1, (0.12 - x) / 0.02)


def boing():
    x = tt(0.45)
    return np.sin(2 * np.pi * np.cumsum(180 + 260 * np.sin(x * 22) * np.exp(-x * 6) + 200 * x) / SR) * np.exp(-x * 5)


def whoosh(d=0.9):
    x = tt(d)
    n = rng.standard_normal(len(x)).astype(np.float32)
    return (n - lp(n, 0.1 + 0.3 * float(np.random.default_rng(2).random()))) * np.sin(np.pi * x / d) ** 2


def sparkle(base=88):
    out = np.zeros(int(1.3 * SR), np.float32)
    for k, m in enumerate([base, base + 3, base + 7, base + 12, base + 8, base + 15]):
        c = xylo(m, 0.8)
        out[int(k * 0.06 * SR): int(k * 0.06 * SR) + len(c)] += c * (0.9 - 0.1 * k)
    return out


def splash():
    x = tt(0.6)
    n = rng.standard_normal(len(x)).astype(np.float32)
    return (lp(n, 0.3) - lp(n, 0.05)) * np.exp(-x * 7)


def drip(m):
    x = tt(0.25)
    return np.sin(2 * np.pi * np.cumsum(hz(m) * (1 + 0.6 * np.exp(-x * 30))) / SR) * np.exp(-x * 14)


def wobble():
    x = tt(0.5)
    return np.sin(2 * np.pi * np.cumsum(330 + 80 * np.sin(x * 40)) / SR) * np.exp(-x * 4)


def pop():
    x = tt(0.18)
    return np.sin(2 * np.pi * np.cumsum(400 + 1400 * x / 0.18) / SR) * np.exp(-x * 20)


put(whoosh(1.1), 2 * BAR - 0.4, 0.35)                     # title zoom-out
put(sparkle(84), 2 * BAR + 0.3, 0.18)
for t in at_words("m25", lambda w: "beep" in w) + at_words("m26", lambda w: "beep" in w):
    put(beep(), t, 0.16, 0.3)
    put(beep(), t + 0.18, 0.16, 0.3)
for t in at_words("m17", lambda w: w.startswith(("splish", "splash"))):
    put(splash(), t, 0.4)
for k, t in enumerate(at_words("m19", lambda w: w.startswith(("drip", "drop")))):
    put(drip(84 - k * 2), t, 0.25)
for k in range(10):                                        # stars blink off, one by one
    put(xylo(96 - k * 2, 0.5), 34 * BAR + 0.4 + k * 0.62, 0.07, 0.5 - k * 0.1)
put(sparkle(79), 44 * BAR, 0.25)                           # Mars starts to glow
put(whoosh(1.2), 47.3 * BAR, 0.3)                          # rocket zooms in
put(sparkle(91), 48 * BAR, 0.3)                            # confetti
for lid in ("m35", "m36", "m37", "m38"):
    put(pop(), starts[lid] + 0.05, 0.25)
    put(pop(), starts[lid] + 0.25, 0.18)
for t in at_words("m39", lambda w: w.startswith("clap"))[1:]:
    put(CLAP, t, 0.5)
for t in at_words("m40", lambda w: w.startswith("spin"))[1:]:
    put(whoosh(0.45), t, 0.22)
for t in at_words("m41", lambda w: w.startswith("jump"))[1:]:
    put(boing(), t, 0.3)
for t in at_words("m42", lambda w: w.startswith("wiggle"))[1:]:
    put(wobble(), t, 0.22)
put(sparkle(88), 71 * BAR + 1.2, 0.2)                      # wink
put(bell(84, 2.5), 74 * BAR + 2.6, 0.2)

# ---------------------------------------------------------------- duck under vocals, master
import soundfile as sf  # noqa: E402

voc, vsr = sf.read(ROOT / "public/mars/vocals.wav")
env = np.abs(voc).mean(axis=1) if voc.ndim > 1 else np.abs(voc)
hop = 441
env = env[: len(env) // hop * hop].reshape(-1, hop).max(axis=1)
env = np.convolve(env, np.ones(20) / 20, mode="same")
env = env / max(env.max(), 1e-6)
duck = 1 - 0.38 * np.clip(env * 3, 0, 1)
duck = np.repeat(duck, hop)
duck = np.pad(duck, (0, max(0, N - len(duck))), constant_values=1)[:N]
L *= duck
R *= duck
# short room reverb
for d, g in ((0.043, 0.22), (0.071, 0.17), (0.113, 0.12), (0.167, 0.08)):
    k = int(d * SR)
    L[k:] += R[:-k] * g
    R[k:] += L[:-k] * g
fade = np.minimum(1, (N - np.arange(N)) / (2.5 * SR))
mix = np.stack([L * fade, R * fade], axis=1)
mix = mix / np.max(np.abs(mix)) * 0.8
with wave.open(str(ROOT / "public/mars/music.wav"), "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype("<i2").tobytes())
print(f"music written ({N / SR:.1f}s)")
