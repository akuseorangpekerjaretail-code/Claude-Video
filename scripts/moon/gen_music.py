"""Original backing track + sound effects for "Moon Phases Song" (100 BPM nursery pop).

Synth instruments come from the Mars song (ukulele by Karplus-Strong, xylophone, bells, bass,
kick, clap, shaker, pads). Chords per bar come from story/moon.json; a soft glockenspiel
doubles the written vocal melody so kids can follow the tune. Sound effects are placed at
the story beats (snore, eye-pop, peek-a-boo, banana, full-moon glow...). Music ducks under
the vocals. Writes public/moon/music.wav (44.1 kHz stereo).
"""
import json
import pathlib
import re
import wave

import numpy as np
import soundfile as sf

ROOT = pathlib.Path(__file__).resolve().parents[2]
song = json.loads((ROOT / "story/moon.json").read_text())
tl = json.loads((ROOT / "src/moon/timeline.json").read_text())
SR = 44100
BEAT = 60 / song["bpm"]
BAR = 4 * BEAT
TOTAL = song["bars"] * BAR
N = int((TOTAL + 1) * SR)
L = np.zeros(N, np.float32)
R = np.zeros(N, np.float32)
rng = np.random.default_rng(7)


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



def celesta(m, dur=1.0):
    x = tt(dur)
    f = hz(m)
    return (np.sin(2 * np.pi * f * x) + 0.4 * np.sin(4 * np.pi * f * x) * np.exp(-x * 6)) * np.exp(-x * 3.2) * (1 - np.exp(-x * 800))


def snore():
    x = tt(1.1)
    n = rng.standard_normal(len(x)).astype(np.float32)
    buzz = np.sin(2 * np.pi * np.cumsum(70 + 15 * np.sin(x * 3)) / SR) * (np.sin(2 * np.pi * 34 * x) > 0)
    env = np.sin(np.pi * np.clip(x / 1.0, 0, 1)) ** 1.5
    return (0.6 * buzz + 0.5 * (n - lp(n, 0.08))) * env


def slide(f0, f1, d=0.6):
    x = tt(d)
    f = f0 * (f1 / f0) ** (x / d)
    return np.sin(2 * np.pi * np.cumsum(f * (1 + 0.01 * np.sin(x * 40))) / SR) * np.sin(np.pi * x / d) ** 0.5


# ---------------------------------------------------------------- harmony
CH = {
    "C": ([60, 64, 67, 72], 36), "G": ([62, 67, 71, 74], 43), "Am": ([60, 64, 69, 72], 45),
    "F": ([60, 65, 69, 72], 41), "Em": ([59, 64, 67, 71], 40), "E": ([59, 64, 68, 71], 40),
}
chord_at = {}
for b0, names in song["chords"].items():
    for k, name in enumerate(names.split()):
        chord_at[int(b0) + k] = name
cur = "C"
for b in range(song["bars"]):
    cur = chord_at.get(b, cur)
    chord_at[b] = cur
style_at, tr_at = {}, {}
for s in song["sections"]:
    for b in range(s["from"], s["to"]):
        style_at[b] = s["style"]
        tr_at[b] = s.get("transpose", 0) + song.get("key", 0)

STRUM = [0, 1, 1.5, 2.5, 3, 3.5]
XYLO_PAT = [(0, 3), (0.5, 2), (1, 1), (2, 2), (2.5, 3), (3, 4)]

for b in range(song["bars"]):
    style, shift, name = style_at[b], tr_at[b], chord_at[b]
    t0 = b * BAR
    if name == "-":
        continue
    notes, root = CH[name]
    notes = [n + shift for n in notes]
    root += shift
    if style == "hook":
        continue
    if style in ("dark", "soft", "outro", "riser"):
        put(pad([n - 12 for n in notes[:3]], BAR + 0.6, 0.12 if style == "dark" else 0.3), t0, 0.2)
        put(bass(root, BAR * 0.9), t0, 0.22)
        if style == "dark":
            put(kick(), t0, 0.25)
            put(celesta(notes[3] + 12, 1.5), t0 + 2 * BEAT, 0.05, 0.4)
        elif style == "riser":
            for k in range(16):
                put(SNARE, t0 + k * BAR / 16, 0.05 + 0.012 * k)
        else:
            for bt, ti in [(0, 0), (1, 1), (2, 2), (3, 3)]:
                put(uke(notes[ti], 1.4), t0 + bt * BEAT, 0.14, -0.25)
            if style == "outro":
                put(bell(notes[3] + 12, 2.0), t0 + 2 * BEAT, 0.06, 0.3)
        continue
    big = style in ("chorus", "final", "chant")
    for bt in STRUM:
        dur = 0.25 if style in ("bouncy", "chant") else 0.9
        for s_, m in enumerate(notes if bt % 1 == 0 else notes[::-1]):
            put(uke(m, dur), t0 + bt * BEAT + s_ * 0.012, (0.2 if not big else 0.23) * (1 if bt % 1 == 0 else 0.7), -0.35)
    put(bass(root, BEAT * 1.8), t0, 0.3)
    put(bass(root + 7, BEAT * 1.6), t0 + 2 * BEAT, 0.24)
    if style != "intro" or b >= 3:
        kicks = [0, 1, 2, 3] if style in ("final", "chant") else [0, 2.5] if style != "bouncy" else [0, 1.5, 2]
        for kb in kicks:
            put(kick(), t0 + kb * BEAT, 0.5 if big else 0.4)
        for cb in (1, 3):
            put(CLAP, t0 + cb * BEAT, 0.24 if big else 0.12, 0.15)
        for sb in np.arange(0, 4, 0.5):
            put(SHAKER, t0 + sb * BEAT, (0.04 if sb % 1 else 0.025) if big else 0.015, 0.5)
    xg = 0.09 if big else 0.05
    for bt, ti in XYLO_PAT:
        put(xylo(notes[(ti + b) % 4] + 12), t0 + bt * BEAT, xg, 0.35)
    if big:
        put(pad(notes[:3], BAR + 0.4, 0.4), t0, 0.06)

# glockenspiel doubles the vocal melody (an octave up, quiet; louder in the chorus)
NAMES = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
for g in song["groups"]:
    for rep in g.get("repeat", [0]):
        for line in g["lines"]:
            bar = rep + line["bar"]
            beat = 0.0
            for tok in line["notes"].split():
                _, p, d = tok.split(":")
                if p != "R":
                    mm = re.fullmatch(r"([A-G])(\d)", p)
                    m = 12 * (int(mm.group(2)) + 1) + NAMES[mm.group(1)] + tr_at.get(int(bar), song.get("key", 0))
                    put(celesta(m + 12, min(1.2, float(d) * BEAT + 0.3)), bar * BAR + beat * BEAT, 0.07 if g["id"] in ("chorus", "bridge") else 0.045, 0.2)
                beat += float(d)

_PTS = song.get("old_to_new_bars", [[0, 0], [1000, 1000]])


def M(b):
    """Story-beat bar numbers below are from the first 100 BPM layout; map them to the current bars."""
    for (a0, n0), (a1, n1) in zip(_PTS, _PTS[1:]):
        if a0 <= b <= a1:
            return n0 + (b - a0) * (n1 - n0) / (a1 - a0)
    return b


# ---------------------------------------------------------------- sound effects
spoken = {l["id"]: l for l in tl["lines"] if l["kind"] == "spoken"}
put(snore(), 0.0, 0.18)                                   # frame 1: Lulu snoring
put(pop(), 0.95, 0.35)                                    # snore bubble pops
put(boing(), 1.0, 0.35)                                   # eyes snap open
put(sparkle(86), 1.1, 0.2)
put(whoosh(1.1), M(2) * BAR - 0.5, 0.12)                      # pull back to title
put(sparkle(84), M(2) * BAR + 0.2, 0.16)
for k in range(6):                                        # stars dim for new moon
    put(xylo(91 - k * 3, 0.5), M(22) * BAR + 0.2 + k * 0.4, 0.05, 0.5 - k * 0.2)
put(whoosh(1.4), M(24) * BAR, 0.07)                          # searching spotlight
put(boing(), spoken["peekaboo"]["start"] - 0.05, 0.4)     # PEEK-A-BOO!
put(sparkle(88), spoken["peekaboo"]["start"], 0.28)
put(slide(900, 500, 0.5), spoken["banana"]["start"] - 0.1, 0.12)  # banana honk
put(pop(), spoken["banana"]["start"] + 0.9, 0.2)
put(pad([60, 64, 67, 72, 76], BAR * 2, 0.6), M(34) * BAR, 0.12)  # full moon glow
put(sparkle(91), M(34) * BAR + 0.1, 0.25)
put(sparkle(84), spoken["wow"]["start"], 0.2)
put(slide(300, 900, 4 * BEAT * 1.5), M(45) * BAR + 4 * BEAT, 0.05, -0.4)  # growing ↑
put(slide(900, 300, 4 * BEAT * 1.5), M(47) * BAR + 4 * BEAT, 0.05, 0.4)   # going ↓
x = tt(BAR)
put(np.sin(2 * np.pi * np.cumsum(300 + 900 * (x / x[-1]) ** 2) / SR) * (x / x[-1]) ** 2, M(53) * BAR, 0.1)
put(sparkle(91), M(54) * BAR, 0.3)                           # key change
put(snore(), M(65.6) * BAR, 0.15)
put(bell(84, 2.5), M(66) * BAR + 0.2, 0.2)
put(sparkle(88), M(66) * BAR + 0.4, 0.15)

# ---------------------------------------------------------------- duck under vocals, master
voc, vsr = sf.read(ROOT / "public/moon/vocals.wav")
env = np.abs(voc).mean(axis=1)
hop = 441
env = env[: len(env) // hop * hop].reshape(-1, hop).max(axis=1)
env = np.convolve(env, np.ones(20) / 20, mode="same")
env = env / max(env.max(), 1e-6)
duck = np.repeat(1 - 0.35 * np.clip(env * 3, 0, 1), hop)
duck = np.pad(duck, (0, max(0, N - len(duck))), constant_values=1)[:N]
L *= duck
R *= duck
for d, g in ((0.043, 0.2), (0.071, 0.15), (0.113, 0.1), (0.167, 0.07)):
    k = int(d * SR)
    L[k:] += R[:-k] * g
    R[k:] += L[:-k] * g
fade = np.minimum(1, (N - np.arange(N)) / (2.0 * SR))
mix = np.stack([L * fade, R * fade], axis=1)
mix = mix / np.max(np.abs(mix)) * 0.8
raw = ROOT / "public/moon/music_raw.wav"
with wave.open(str(raw), "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype("<i2").tobytes())
# softer top end (less shrill synth), a warm room, limiter
import subprocess  # noqa: E402

subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(raw), "-af",
                "equalizer=f=5500:t=q:w=1.2:g=-4,highshelf=f=9000:g=-4,equalizer=f=180:t=q:w=1:g=1.5,"
                "aecho=0.85:0.6:45|90|140:0.18|0.12|0.08,alimiter=limit=0.85",
                "-c:a", "pcm_s16le", str(ROOT / "public/moon/music.wav")], check=True)
raw.unlink()
print(f"music written ({N / SR:.1f}s)")
