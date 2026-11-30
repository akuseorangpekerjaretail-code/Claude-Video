"""Synthesises the original music-box lullaby and the sound effects.

public/audio/music.wav        gentle 3/4 music-box lullaby (loops seamlessly)
public/audio/sfx/<name>.wav   wheee, whoosh, sparkle, ding1..ding7, pop, puff, gasp
"""
import pathlib
import wave

import numpy as np

SR = 44100
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "public/audio"
(OUT / "sfx").mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(7)


def save(path, x, stereo=True):
    x = x / max(1e-9, np.max(np.abs(x))) * 0.89
    if x.ndim == 1 and stereo:
        x = np.stack([x, x], axis=1)
    data = (x * 32767).astype("<i2")
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2 if stereo else 1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data.tobytes())


def t(sec):
    return np.arange(int(sec * SR)) / SR


def hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


def bell(freq, dur=1.6, bright=1.0):
    x = t(dur)
    env = np.exp(-x * 3.2) * (1 - np.exp(-x * 400))
    tone = (np.sin(2 * np.pi * freq * x)
            + 0.35 * bright * np.sin(2 * np.pi * freq * 2.01 * x) * np.exp(-x * 4)
            + 0.18 * bright * np.sin(2 * np.pi * freq * 3.98 * x) * np.exp(-x * 7)
            + 0.08 * bright * np.sin(2 * np.pi * freq * 6.3 * x) * np.exp(-x * 11))
    return tone * env


def pad(freqs, dur):
    x = t(dur)
    env = np.minimum(1, x / 0.8) * np.minimum(1, (dur - x) / 0.8)
    s = sum(np.sin(2 * np.pi * f * x + np.sin(2 * np.pi * 0.2 * x) * 0.4) for f in freqs)
    s += 0.3 * sum(np.sin(2 * np.pi * f * 2 * x) for f in freqs)
    return s * env


def place(buf, clip, at):
    i = int(at * SR)
    j = min(len(buf), i + len(clip))
    buf[i:j] += clip[: j - i]


# ---------------- Music: 16 bars of 3/4 at 76 bpm, original melody ----------------
BPM = 76
beat = 60 / BPM
bars = 16
length = bars * 3 * beat
L = np.zeros(int(length * SR) + SR * 3)
R = np.zeros_like(L)

# C major; melody as (midi, start beat, dur beats) per 4-bar phrase.
A = [(76, 0, 1), (79, 1, 1), (81, 2, 1), (79, 3, 2), (76, 5, 1), (74, 6, 1), (76, 7, 1), (72, 8, 3), (74, 11, 1)]
B = [(76, 0, 1), (79, 1, 1), (84, 2, 1), (83, 3, 2), (81, 5, 1), (79, 6, 1), (76, 7, 1), (74, 8, 3), (79, 11, 1)]
C = [(81, 0, 2), (79, 2, 1), (77, 3, 2), (76, 5, 1), (74, 6, 2), (76, 8, 1), (77, 9, 1), (79, 10, 2)]
D = [(76, 0, 1), (74, 1, 1), (72, 2, 1), (74, 3, 2), (76, 5, 1), (72, 6, 6)]
phrases = [A, B, C, D]
chords = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]]  # C Am F G
prog = [0, 1, 2, 3, 0, 1, 2, 3, 2, 3, 0, 1, 2, 3, 0, 0]

for p, ph in enumerate(phrases):
    base = p * 12 * beat
    for midi, st, du in ph:
        place(L, bell(hz(midi), 1.8) * 0.55, base + st * beat)
        place(R, bell(hz(midi), 1.8) * 0.45, base + st * beat + 0.012)
for bar in range(bars):
    ch = chords[prog[bar]]
    start = bar * 3 * beat
    p = pad([hz(n) for n in ch], 3 * beat + 0.8) * 0.10
    place(L, p, start)
    place(R, p, start)
    # soft waltz arpeggio: root on 1, chord tones on 2 and 3
    place(L, bell(hz(ch[0] - 12), 1.5, 0.4) * 0.28, start)
    place(R, bell(hz(ch[1]), 1.0, 0.3) * 0.16, start + beat)
    place(L, bell(hz(ch[2]), 1.0, 0.3) * 0.16, start + 2 * beat)

# fold the reverb-ish tail back onto the start so the loop is seamless
n = int(length * SR)
for ch in (L, R):
    ch[: len(ch) - n] += ch[n:]
music = np.stack([L[:n], R[:n]], axis=1)
# cheap stereo "room": a few soft delays
for d, g in ((0.071, 0.25), (0.113, 0.18), (0.173, 0.12)):
    k = int(d * SR)
    music[k:, 0] += music[:-k, 1] * g
    music[k:, 1] += music[:-k, 0] * g
save(OUT / "music.wav", music)


# ---------------- Sound effects ----------------
def sweep(f0, f1, dur, vib=0.0):
    x = t(dur)
    f = f0 * (f1 / f0) ** (x / dur) * (1 + vib * np.sin(2 * np.pi * 6 * x))
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


def lowpass(x, a):
    y = np.zeros_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc += a * (v - acc)
        y[i] = acc
    return y


x = t(1.1)
wheee = sweep(400, 1400, 1.1, 0.03) * np.sin(np.pi * x / 1.1) ** 0.7
wheee += 0.3 * sweep(800, 2800, 1.1, 0.03) * np.sin(np.pi * x / 1.1)
save(OUT / "sfx/wheee.wav", wheee)

dur = 1.4
x = t(dur)
noise = rng.standard_normal(len(x))
cut = 0.02 + 0.25 * np.sin(np.pi * x / dur) ** 2
whoosh = np.zeros_like(noise)
acc = 0.0
for i, v in enumerate(noise):
    acc += cut[i] * (v - acc)
    whoosh[i] = acc
whoosh *= np.sin(np.pi * x / dur) ** 1.5
pan = x / dur
save(OUT / "sfx/whoosh.wav", np.stack([whoosh * (1 - pan), whoosh * pan], axis=1))

sp = np.zeros(int(1.6 * SR))
for i, m in enumerate([88, 91, 95, 100, 96, 103]):
    place(sp, bell(hz(m), 0.9) * (0.8 - i * 0.08), i * 0.07)
save(OUT / "sfx/sparkle.wav", sp)

for i, m in enumerate([72, 74, 76, 77, 79, 81, 84], start=1):
    d = bell(hz(m), 1.4) + 0.5 * bell(hz(m + 12), 1.4)
    save(OUT / f"sfx/ding{i}.wav", d)

x = t(0.25)
save(OUT / "sfx/pop.wav", sweep(300, 900, 0.25) * np.exp(-x * 18))

x = t(0.9)
puff = lowpass(rng.standard_normal(len(x)), 0.08) * np.exp(-x * 5) * (1 - np.exp(-x * 80))
save(OUT / "sfx/puff.wav", puff)

x = t(0.6)
gasp = sweep(700, 500, 0.6) * np.exp(-x * 4) + 0.6 * bell(hz(67), 0.6) + 0.6 * bell(hz(63), 0.6)
save(OUT / "sfx/gasp.wav", gasp)
print("music + sfx written")
