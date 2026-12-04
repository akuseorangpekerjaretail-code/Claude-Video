"""Synth audio for HanisFold (5 s): lo-fi pad + store ambience + cloth fwips, pops, whoosh, sparkle.
Usage: python3 scripts/hanis/gen_audio.py  → public/hanis/audio.wav"""
import pathlib
import numpy as np
import soundfile as sf

SR, DUR, FPS = 44100, 5.0, 30
ROOT = pathlib.Path(__file__).resolve().parents[2]
rng = np.random.default_rng(7)
out = np.zeros(int(SR * DUR))
t = np.arange(len(out)) / SR


def add(sig, at):
    i = int(at * SR); sig = sig[: len(out) - i]; out[i:i + len(sig)] += sig


def env(n, a=0.005, d=0.2):
    x = np.arange(n) / SR
    return np.minimum(1, x / a) * np.exp(-x / d)


def lowpass(x, k):
    return np.convolve(x, np.ones(k) / k, mode="same")


# lo-fi pad: Fmaj7 → Em7 with soft keys plucks
def tone(freqs, dur, amp):
    x = np.arange(int(dur * SR)) / SR
    s = sum(np.sin(2 * np.pi * f * x) + 0.3 * np.sin(4 * np.pi * f * x) for f in freqs)
    return amp * s * np.minimum(1, x / 0.3) * np.minimum(1, (dur - x) / 0.4)

add(tone([174.6, 220, 261.6, 329.6], 2.6, 0.035), 0.0)
add(tone([164.8, 196, 246.9, 293.7], 2.6, 0.035), 2.5)
for i, f in enumerate([523.3, 659.3, 784, 659.3, 587.3, 493.9, 587.3, 784]):
    n = int(0.6 * SR); x = np.arange(n) / SR
    add(0.06 * np.sin(2 * np.pi * f * x) * env(n, 0.003, 0.25), 0.1 + i * 0.6)
# kick + hat lo-fi beat 84 bpm
beat = 60 / 84
for k in range(8):
    n = int(0.3 * SR); x = np.arange(n) / SR
    if k % 2 == 0:
        add(0.25 * np.sin(2 * np.pi * (50 + 60 * np.exp(-x * 30)) * x) * env(n, 0.002, 0.12), k * beat / 1)
    add(0.03 * rng.standard_normal(int(0.05 * SR)) * env(int(0.05 * SR), 0.001, 0.015), k * beat + beat / 2)
# store ambience
out += 0.012 * lowpass(rng.standard_normal(len(out)), 60)


def fwip(at, amp=0.12):
    n = int(0.14 * SR); x = np.arange(n) / SR
    nz = rng.standard_normal(n) * np.sin(np.pi * x / x[-1]) ** 2
    add(amp * (nz - lowpass(nz, 6)), at)


def pop(at):
    n = int(0.12 * SR); x = np.arange(n) / SR
    add(0.3 * np.sin(2 * np.pi * (300 + 500 * np.exp(-x * 40)) * x) * env(n, 0.001, 0.05), at)


def whoosh(at):
    n = int(0.3 * SR); x = np.arange(n) / SR
    add(0.15 * lowpass(rng.standard_normal(n), 12) * np.sin(np.pi * x / x[-1]) ** 2, at)


def sparkle(at):
    for i, f in enumerate([1568, 2093, 2637, 3136]):
        n = int(0.5 * SR); x = np.arange(n) / SR
        add(0.05 * np.sin(2 * np.pi * f * x) * env(n, 0.002, 0.18), at + i * 0.05)


def clink(at):  # hanger on rail
    for f in (2400, 3150):
        n = int(0.25 * SR); x = np.arange(n) / SR
        add(0.06 * np.sin(2 * np.pi * f * x) * env(n, 0.001, 0.06), at)


clink(10 / FPS); fwip(14 / FPS); clink(26 / FPS); fwip(32 / FPS)
whoosh(46 / FPS)                                  # cut to shot 2
for k in range(3):
    fwip((50 + k * 4.6) / FPS, 0.07)              # footsteps / cloth rustle while walking in
whoosh(94 / FPS)                                  # cut to close-up
pop(108 / FPS); sparkle(108 / FPS)                # giggle
sparkle(136 / FPS)
out = out / np.max(np.abs(out)) * 0.85
sf.write(ROOT / "public/hanis/audio.wav", np.stack([out, out], 1), SR)
print("ok")
