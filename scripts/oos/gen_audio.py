"""Out of Stock: original lo-fi music bed, title sting and comedy sound effects, synthesised
from scratch with numpy (no samples, nothing to license, safe for YouTube/TikTok monetisation).

-> public/oos/music/{bed,sting}.wav, public/oos/sfx/<name>.wav  (44.1 kHz)
"""
import pathlib

import numpy as np
import soundfile as sf

ROOT = pathlib.Path(__file__).resolve().parents[2]
SR = 44100
SFX = ROOT / "public/oos/sfx"
MUS = ROOT / "public/oos/music"
SFX.mkdir(parents=True, exist_ok=True)
MUS.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(42)


def t_(d):
    return np.arange(int(SR * d)) / SR


def env(n, a=0.005, r=0.2):
    e = np.ones(n)
    na, nr = int(SR * a), int(SR * r)
    e[:na] = np.linspace(0, 1, na) if na else 1
    if nr:
        e[-nr:] *= np.linspace(1, 0, nr)
    return e


def lp(x, cut):
    """One-pole low-pass, run twice for a softer slope."""
    a = np.exp(-2 * np.pi * cut / SR)
    for _ in range(2):
        y = np.empty_like(x)
        acc = 0.0
        for i in range(len(x)):  # small buffers only
            acc = (1 - a) * x[i] + a * acc
            y[i] = acc
        x = y
    return x


def lp_fast(x, cut):
    from scipy.signal import butter, lfilter  # scipy ships with whisper/torch installs
    b, a = butter(2, cut / (SR / 2))
    return lfilter(b, a, x)


def hp_fast(x, cut):
    from scipy.signal import butter, lfilter
    b, a = butter(2, cut / (SR / 2), btype="high")
    return lfilter(b, a, x)


def bp_fast(x, lo, hi):
    from scipy.signal import butter, lfilter
    b, a = butter(2, [lo / (SR / 2), hi / (SR / 2)], btype="band")
    return lfilter(b, a, x)


def norm(x, peak=0.9):
    m = np.max(np.abs(x)) or 1
    return x / m * peak


def save(path, x, peak=0.9):
    x = norm(np.asarray(x, dtype=np.float64), peak)
    sf.write(path, np.stack([x, x], 1) if x.ndim == 1 else x, SR)


def noise(d):
    return rng.uniform(-1, 1, int(SR * d))


def mtof(m):
    return 440 * 2 ** ((m - 69) / 12)


# ---------------------------------------------------------------- sound effects
def sfx():
    # ring light click: two tiny transients
    t = t_(0.12)
    c = np.zeros_like(t)
    for off in (0.0, 0.035):
        i = int(off * SR)
        n = int(0.012 * SR)
        c[i:i + n] += hp_fast(noise(0.012), 2500) * np.exp(-np.arange(n) / (0.002 * SR))
    save(SFX / "click.wav", c, 0.8)

    # comedy boom: deep pitch-dropping sine with saturation and a tail
    t = t_(1.6)
    f = 110 * np.exp(-t * 2.2) + 38
    ph = 2 * np.pi * np.cumsum(f) / SR
    b = np.tanh(2.5 * np.sin(ph)) * np.exp(-t * 2.4)
    b += 0.3 * lp_fast(noise(1.6), 300) * np.exp(-t * 6)
    save(SFX / "boom.wav", b, 0.95)

    # dun dun DUN: brassy saw stabs
    out = np.zeros(int(SR * 1.9))
    for k, (m, at, d) in enumerate([(55, 0.0, 0.22), (55, 0.3, 0.22), (52, 0.62, 1.2)]):
        t = t_(d)
        s = sum(np.sin(2 * np.pi * mtof(m) * h * t * (1 + 0.003 * np.sin(2 * np.pi * 5 * t))) / h for h in range(1, 9))
        s += 0.5 * sum(np.sin(2 * np.pi * mtof(m - 12) * h * t) / h for h in range(1, 6))
        s = lp_fast(s, 2400) * env(len(t), 0.01, 0.12 if k < 2 else 0.8)
        i = int(at * SR)
        out[i:i + len(s)] += s
    save(SFX / "dun.wav", out, 0.85)

    # drum roll into crash
    d = 1.8
    t = t_(d)
    roll = np.zeros_like(t)
    hit = int(0.045 * SR)
    for i in range(0, int(1.35 * SR), int(0.038 * SR)):
        n = min(hit, len(t) - i)
        amp = 0.35 + 0.65 * i / (1.35 * SR)
        roll[i:i + n] += bp_fast(noise(n / SR), 180, 4000) * np.exp(-np.arange(n) / (0.012 * SR)) * amp
    i = int(1.38 * SR)
    n = len(t) - i
    crash = hp_fast(noise(n / SR), 3000) * np.exp(-np.arange(n) / (0.35 * SR))
    kick = np.sin(2 * np.pi * 60 * np.arange(n) / SR) * np.exp(-np.arange(n) / (0.08 * SR))
    roll[i:] += crash * 0.9 + kick
    save(SFX / "drumroll.wav", roll, 0.85)

    # game-show buzzer (long) and short "wrong" buzz
    for name, d in (("buzzer", 0.9), ("buzz", 0.45)):
        t = t_(d)
        s = np.sign(np.sin(2 * np.pi * 92 * t)) + 0.6 * np.sign(np.sin(2 * np.pi * 138 * t))
        s = lp_fast(s, 1800) * env(len(t), 0.005, 0.05)
        save(SFX / f"{name}.wav", s, 0.6)

    # record scratch
    t = t_(0.55)
    rate = np.concatenate([np.linspace(1, -1.4, len(t) // 2), np.linspace(-1.4, 0.4, len(t) - len(t) // 2)])
    pos = np.cumsum(rate) / SR
    s = bp_fast(np.interp(pos * 900 % 1, np.linspace(0, 1, 2048), noise(2048 / SR)), 300, 3500)
    s *= env(len(t), 0.002, 0.08) * (0.4 + np.abs(rate))
    save(SFX / "scratch.wav", s, 0.8)

    # boing (for laughs)
    t = t_(0.6)
    f = 220 + 160 * np.sin(2 * np.pi * 7 * t) * np.exp(-t * 4)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 5)
    save(SFX / "laugh.wav", s, 0.6)

    # tape rip
    t = t_(0.5)
    s = bp_fast(noise(0.5), 800, 6000) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 38 * t))) * env(len(t), 0.01, 0.1)
    save(SFX / "tape.wav", s, 0.6)

    # door creak: resonant, slowly modulated pulse train
    d = 1.5
    t = t_(d)
    f = 95 + 40 * np.sin(2 * np.pi * 0.6 * t) + 20 * rng.standard_normal(len(t)).cumsum() / SR
    pulses = (np.sin(2 * np.pi * np.cumsum(f) / SR) > 0.97).astype(float)
    s = bp_fast(pulses, 400, 2200) + 0.4 * bp_fast(pulses, 900, 1300)
    s *= env(len(t), 0.1, 0.3)
    save(SFX / "creak.wav", s, 0.7)

    # crickets
    d = 2.4
    t = t_(d)
    s = np.zeros_like(t)
    for start in np.arange(0.1, d - 0.3, 0.55):
        for k in range(3):
            i = int((start + k * 0.045) * SR)
            n = int(0.03 * SR)
            tt = np.arange(n) / SR
            s[i:i + n] += np.sin(2 * np.pi * 4700 * tt) * np.sin(np.pi * tt / 0.03)
    save(SFX / "cricket.wav", s, 0.35)

    # door shut
    t = t_(0.7)
    s = np.sin(2 * np.pi * 70 * t) * np.exp(-t * 9) + 0.5 * lp_fast(noise(0.7), 900) * np.exp(-t * 14)
    save(SFX / "door.wav", s, 0.8)

    # small applause / clap
    d = 1.2
    s = np.zeros(int(SR * d))
    for i in rng.uniform(0, d - 0.05, 60):
        j = int(i * SR)
        n = int(0.02 * SR)
        s[j:j + n] += bp_fast(noise(0.02), 900, 5000) * np.exp(-np.arange(n) / (0.004 * SR)) * rng.uniform(0.3, 1)
    s *= env(len(s), 0.05, 0.4)
    save(SFX / "clap.wav", s, 0.6)

    # whoosh for cuts and cards
    t = t_(0.5)
    sweep = bp_fast(noise(0.5), 300, 5000) * np.sin(np.pi * t / 0.5) ** 2
    save(SFX / "whoosh.wav", sweep, 0.5)

    # pop for inserts / stickers
    t = t_(0.15)
    f = 900 * np.exp(-t * 30) + 300
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 30)
    save(SFX / "pop.wav", s, 0.7)


# ---------------------------------------------------------------- music
BPM = 84
BEAT = 60 / BPM
CHORDS = [  # Fmaj7, Em7, Dm7, Cmaj7 (+9 colours), lo-fi staple turnaround
    [53, 57, 60, 64, 67], [52, 55, 59, 62, 66], [50, 53, 57, 60, 64], [48, 52, 55, 59, 62],
]


def keys(m, d, vel=1.0):
    t = t_(d)
    f = mtof(m) * (1 + 0.0015 * np.sin(2 * np.pi * 4.5 * t))  # tape wobble
    s = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) * np.exp(-t * 3) + 0.12 * np.sin(6 * np.pi * f * t) * np.exp(-t * 6)
    return s * np.exp(-t * 0.9) * env(len(t), 0.008, 0.25) * vel


def drums_bar(swing=0.08):
    n = int(SR * BEAT * 4)
    bar = np.zeros(n)
    kick = lambda: np.sin(2 * np.pi * (55 + 90 * np.exp(-t_(0.25) * 30)) * t_(0.25)) * np.exp(-t_(0.25) * 14)
    snare = lambda: (bp_fast(noise(0.2), 900, 6000) * 0.7 + np.sin(2 * np.pi * 190 * t_(0.2)) * 0.4) * np.exp(-t_(0.2) * 22)
    hat = lambda v: hp_fast(noise(0.05), 7000) * np.exp(-t_(0.05) * 90) * v
    def put(x, beat):
        i = int(beat * BEAT * SR)
        m = min(len(x), n - i)
        bar[i:i + m] += x[:m]
    for b in (0, 2.5):
        put(kick(), b)
    for b in (1, 3):
        put(snare() * 0.8, b)
    for k in range(8):
        put(hat(0.25 if k % 2 else 0.4), k / 2 + (swing if k % 2 else 0))
    return bar


def bed(bars=32):
    n = int(SR * BEAT * 4 * bars)
    out = np.zeros(n)
    bar_n = int(SR * BEAT * 4)
    drum = drums_bar()
    for b in range(bars):
        ch = CHORDS[b % 4]
        i = b * bar_n
        # chord stabs on 1 and the "and" of 2, lightly varied
        for at, vel in ((0, 0.9), (1.5, 0.6)):
            j = i + int(at * BEAT * SR)
            for m in ch:
                s = keys(m, BEAT * 2.4, vel * rng.uniform(0.85, 1))
                k = min(len(s), n - j)
                out[j:j + k] += s[:k] * 0.16
        # bass
        bass = np.sin(2 * np.pi * mtof(ch[0] - 12) * t_(BEAT * 3.6)) * env(int(SR * BEAT * 3.6), 0.01, 0.4)
        k = min(len(bass), n - i)
        out[i:i + k] += bass[:k] * 0.35
        # melody: sparse pentatonic notes every other bar
        if b % 2 == 1:
            for at in (0.5, 1.5, 3):
                m = ch[rng.integers(2, 5)] + 12
                s = keys(m, BEAT * 1.2, 0.5)
                j = i + int(at * BEAT * SR)
                k = min(len(s), n - j)
                out[j:j + k] += s[:k] * 0.12
        if b >= 2:
            out[i:i + bar_n] += drum[:min(bar_n, n - i)] * 0.42
    out = lp_fast(out, 5200)
    out += lp_fast(noise(n / SR), 3000) * 0.004 + (rng.random(n) > 0.9997) * rng.uniform(-0.3, 0.3, n)  # vinyl crackle
    # fade the loop seam
    f = int(SR * 0.05)
    out[:f] *= np.linspace(0, 1, f)
    out[-f:] *= np.linspace(1, 0, f)
    return out


def sting():
    d = 3.2
    out = np.zeros(int(SR * d))
    for k, m in enumerate([60, 64, 67, 72, 76]):
        s = keys(m, 2.6, 0.9)
        i = int(k * 0.09 * SR)
        out[i:i + len(s)] += s[:len(out) - i] * 0.3
    i = int(0.45 * SR)
    n = len(out) - i
    out[i:] += hp_fast(noise(n / SR), 4000) * np.exp(-np.arange(n) / (0.6 * SR)) * 0.25
    out[i:] += np.sin(2 * np.pi * 55 * np.arange(n) / SR) * np.exp(-np.arange(n) / (0.15 * SR)) * 0.8
    return out


if __name__ == "__main__":
    sfx()
    save(MUS / "bed.wav", bed(), 0.7)
    save(MUS / "sting.wav", sting(), 0.85)
    print("audio done")
