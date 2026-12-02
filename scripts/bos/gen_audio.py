"""Original music beds + sound effects for "Bos Dah Screenshot", synthesised from scratch (no samples).

Usage: python3 scripts/bos/gen_audio.py [story/<name>.json]   (default story/bos.json)
Reads the story's shot sfx cues + music sections, writes public/<dir>/audio.wav (44.1 kHz stereo).
"""
import json
import pathlib
import sys

import numpy as np
import soundfile as sf

ROOT = pathlib.Path(__file__).resolve().parents[2]
story = json.loads((ROOT / (sys.argv[1] if len(sys.argv) > 1 else "story/bos.json")).read_text())
SR = 44100
rng = np.random.default_rng(7)
N = int(story["total"] * SR) + SR
mix = np.zeros((N, 2), np.float32)


def t_(d):
    return np.arange(int(d * SR)) / SR


def env(n, a=0.005, r=None, d=None):
    """Attack + exponential decay envelope of n samples."""
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4))
    if d:
        e *= np.exp(-t / d)
    if r:
        rn = int(r * SR)
        e[-rn:] *= np.linspace(1, 0, rn)
    return e


def noise(d):
    return rng.uniform(-1, 1, int(d * SR))


def lp(x, cut):
    """One-pole low-pass."""
    a = np.exp(-2 * np.pi * cut / SR)
    y = np.empty_like(x)
    s = 0.0
    for i, v in enumerate(x):
        s = (1 - a) * v + a * s
        y[i] = s
    return y


def sweep(f0, f1, d, shape=np.sin):
    t = t_(d)
    f = f0 * (f1 / f0) ** (t / d)
    return shape(2 * np.pi * np.cumsum(f) / SR)


def saw(phase):
    return 2 * ((phase / (2 * np.pi)) % 1) - 1


def tone(f, d, kind="sine"):
    ph = 2 * np.pi * f * t_(d)
    if kind == "saw":
        return saw(ph)
    if kind == "sq":
        return np.sign(np.sin(ph))
    return np.sin(ph)


def pluck(f, d, bright=0.5):
    """Karplus-Strong plucked string (pizzicato)."""
    n = int(d * SR)
    p = max(2, int(SR / f))
    buf = rng.uniform(-1, 1, p)
    out = np.empty(n)
    for i in range(n):
        j = i % p
        out[i] = buf[j]
        buf[j] = (bright * buf[j] + (1 - bright) * buf[(j + 1) % p]) * 0.994
    return out * env(n, 0.001, d=0.18)


def add(x, at, gain=1.0, pan=0.0):
    i = int(at * SR)
    x = np.asarray(x, np.float32)[: max(0, N - i)]
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    mix[i: i + len(x), 0] += x * gain * l * 1.414
    mix[i: i + len(x), 1] += x * gain * r * 1.414


def nf(m):
    return 440 * 2 ** ((m - 69) / 12)


# ---------- sound effects ----------
def sfx_boom():
    d = 1.6
    body = sweep(110, 32, d) * env(int(d * SR), 0.002, d=0.45)
    click = lp(noise(0.05), 3000) * env(int(0.05 * SR), 0.0005, d=0.01)
    out = np.tanh(2.2 * body)
    out[: len(click)] += click * 0.8
    return out


def sfx_sting():
    d = 0.9
    chord = sum(tone(nf(m), d, "saw") for m in (50, 53, 56, 62, 63))  # diminished + clash
    return lp(chord / 5, 1800) * env(int(d * SR), 0.01, d=0.35) * 1.2


def sfx_rewind():
    d = 0.7
    chirp = sweep(300, 2400, d, lambda p: saw(p)) * 0.25
    flutter = 0.5 + 0.5 * np.sin(2 * np.pi * 22 * t_(d))
    n = lp(noise(d), 4000) * 0.35
    return (chirp + n) * flutter * np.linspace(0.4, 1, int(d * SR)) * env(int(d * SR), 0.01, r=0.08)


def sfx_ping():
    a = tone(1318.5, 0.18) * env(int(0.18 * SR), 0.002, d=0.06)
    b = tone(1975.5, 0.35) * env(int(0.35 * SR), 0.002, d=0.12)
    out = np.zeros(int(0.45 * SR))
    out[: len(a)] += a
    out[int(0.09 * SR): int(0.09 * SR) + len(b)] += b
    return out * 0.55


def sfx_pop():
    return sweep(900, 180, 0.08) * env(int(0.08 * SR), 0.001, d=0.03)


def sfx_whoosh():
    d = 0.45
    n = noise(d)
    lo, hi = lp(n, 600), lp(n, 3500)
    shape = np.sin(np.linspace(0, np.pi, int(d * SR))) ** 2
    return (hi - lo) * shape * 1.4


def sfx_type():
    out = np.zeros(int(0.9 * SR))
    for k in range(9):
        c = lp(noise(0.02), 5000) * env(int(0.02 * SR), 0.0005, d=0.004)
        i = int((k * 0.09 + rng.uniform(0, 0.03)) * SR)
        out[i: i + len(c)] += c * 0.6
    return out


def sfx_send():
    return sweep(500, 1400, 0.15) * env(int(0.15 * SR), 0.002, d=0.06) * 0.5


def sfx_scratch():
    d = 0.5
    t = t_(d)
    wob = np.sin(2 * np.pi * (3 + 9 * t) * t)
    f = 200 + 900 * np.abs(wob)
    s = saw(2 * np.pi * np.cumsum(f) / SR) * 0.4 + lp(noise(d), 2500) * 0.6
    return s * env(int(d * SR), 0.002, r=0.05)


def sfx_tap():
    c = lp(noise(0.03), 6000) * env(int(0.03 * SR), 0.0005, d=0.005)
    th = tone(140, 0.12) * env(int(0.12 * SR), 0.001, d=0.03)
    out = th * 0.8
    out[: len(c)] += c
    return out


def sfx_chime():
    out = np.zeros(int(1.2 * SR))
    for k, m in enumerate((72, 76, 79, 84)):
        b = tone(nf(m), 0.8) * env(int(0.8 * SR), 0.003, d=0.25) + 0.3 * tone(nf(m) * 2.76, 0.8) * env(int(0.8 * SR), 0.002, d=0.08)
        i = int(k * 0.08 * SR)
        out[i: i + len(b)] += b
    return out * 0.25


def sfx_tick():
    return lp(noise(0.015), 7000) * env(int(0.015 * SR), 0.0003, d=0.003) * 0.8


def brass(m, d):
    t = t_(d)
    vib = 1 + 0.006 * np.sin(2 * np.pi * 5.5 * t)
    ph = 2 * np.pi * np.cumsum(nf(m) * vib) / SR
    s = saw(ph) + 0.5 * saw(ph * 1.003)
    return lp(s, 900) * env(int(d * SR), 0.02, r=0.1)


def sfx_dundun():
    out = np.zeros(int(2.0 * SR))
    for at, m, d in ((0, 38, 0.3), (0.42, 37, 0.3), (0.84, 34, 1.0)):
        b = brass(m, d) + 0.6 * brass(m + 12, d)
        i = int(at * SR)
        out[i: i + len(b)] += b
    return out * 0.5


def sfx_scream():
    """Cartoon panic siren whoop (stands in for the scream)."""
    d = 1.0
    t = t_(d)
    f = 500 + 700 * np.abs(np.sin(2 * np.pi * 2.5 * t))
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * saw(2 * np.pi * np.cumsum(f * 1.5) / SR)
    return np.tanh(1.5 * s) * env(int(d * SR), 0.01, r=0.15) * 0.45


def sfx_sad():
    """Sad trombone: wah wah wah waaah."""
    out = np.zeros(int(2.2 * SR))
    for k, (m, d) in enumerate(((55, 0.38), (54, 0.38), (53, 0.38), (52, 1.0))):
        t = t_(d)
        vib = 1 + (0.03 if k == 3 else 0.008) * np.sin(2 * np.pi * (6 if k == 3 else 4) * t)
        ph = 2 * np.pi * np.cumsum(nf(m) * vib) / SR
        b = lp(saw(ph), 1000) * env(len(t), 0.03, r=0.08)
        i = int(k * 0.4 * SR)
        out[i: i + len(b)] += b
    return out * 0.7


def sfx_shutter():
    out = np.zeros(int(0.25 * SR))
    for at in (0.0, 0.09):
        c = lp(noise(0.04), 5000) * env(int(0.04 * SR), 0.0005, d=0.008)
        i = int(at * SR)
        out[i: i + len(c)] += c
    return out


def sfx_drop():
    d = 1.4
    b = np.tanh(1.8 * sweep(70, 42, d)) * env(int(d * SR), 0.003, d=0.6)
    return b + sfx_boom()[: len(b)] * 0.3


def sfx_bell():
    """Shop door bell: two bright bell strikes."""
    out = np.zeros(int(1.4 * SR))
    for at, f in ((0.0, 1568), (0.14, 2093)):
        d = 1.2
        b = (tone(f, d) + 0.5 * tone(f * 2.4, d) + 0.25 * tone(f * 3.9, d)) * env(int(d * SR), 0.001, d=0.35)
        i = int(at * SR)
        out[i: i + len(b)] += b
    return out * 0.3


def sfx_crickets():
    """Awkward-silence crickets: chirp bursts of a 4.5 kHz tone."""
    d = 1.4
    out = np.zeros(int(d * SR))
    for at in (0.05, 0.5, 0.95):
        for k in range(4):
            c = tone(4500, 0.025) * env(int(0.025 * SR), 0.002, d=0.008)
            i = int((at + k * 0.035) * SR)
            out[i: i + len(c)] += c
    return out * 0.5


def sfx_whistle():
    """Referee whistle: trilled 2.8 kHz tone with a breathy edge."""
    d = 0.5
    t = t_(d)
    trill = 1 + 0.03 * np.sign(np.sin(2 * np.pi * 28 * t))
    s = np.sin(2 * np.pi * np.cumsum(2800 * trill) / SR) + 0.15 * lp(noise(d), 6000)
    return s * env(int(d * SR), 0.01, r=0.08) * 0.5


def sfx_fanfare():
    """Victory fanfare: da-da-da-DAAA in C major brass."""
    out = np.zeros(int(2.4 * SR))
    for at, m, d in ((0.0, 60, 0.14), (0.16, 60, 0.14), (0.32, 60, 0.14), (0.5, 65, 0.5), (1.0, 64, 0.2), (1.22, 67, 1.0)):
        b = brass(m, d) + 0.7 * brass(m + 4, d) + 0.6 * brass(m + 7, d)
        i = int(at * SR)
        out[i: i + len(b)] += b
    return out * 0.35


def sfx_buzzer():
    """Game-show wrong-answer buzzer: two low square-wave honks."""
    out = np.zeros(int(0.9 * SR))
    for at in (0.0, 0.32):
        d = 0.28
        b = lp(tone(110, d, "sq") + 0.6 * tone(116.5, d, "sq"), 1400) * env(int(d * SR), 0.005, r=0.03)
        i = int(at * SR)
        out[i: i + len(b)] += b
    return out * 0.45


def sfx_drumroll():
    """Snare drumroll that swells for 2 s, ending in a cymbal crash."""
    d = 2.0
    out = np.zeros(int(3.2 * SR))
    t = 0.0
    while t < d:
        hit = lp(noise(0.05), 5000) * env(int(0.05 * SR), 0.0005, d=0.015)
        i = int(t * SR)
        out[i: i + len(hit)] += hit * (0.3 + 0.7 * t / d)
        t += 0.045
    crash = (lp(noise(1.2), 9000) - lp(noise(1.2), 2500)) * env(int(1.2 * SR), 0.001, d=0.4)
    i = int(d * SR)
    out[i: i + len(crash)] += crash * 1.2
    return out * 0.6


def sfx_liftding():
    """Lift arrival chime: two soft bell tones, high then low."""
    out = np.zeros(int(1.6 * SR))
    for at, f in ((0.0, 1318.5), (0.32, 1046.5)):
        d = 1.2
        b = (tone(f, d) + 0.35 * tone(f * 2, d) + 0.15 * tone(f * 3.01, d)) * env(int(d * SR), 0.002, d=0.45)
        i = int(at * SR)
        out[i: i + len(b)] += b
    return out * 0.35


def sfx_alarm():
    """Phone alarm: four quick 2 kHz beeps."""
    out = np.zeros(int(0.32 * SR))
    for k in range(4):
        b = tone(2093, 0.045, "sq") * env(int(0.045 * SR), 0.002, r=0.01)
        i = int(k * 0.07 * SR)
        out[i: i + len(b)] += lp(b, 5000)
    return out * 0.35


def sfx_click():
    """Toggle switch click."""
    c = lp(noise(0.012), 8000) * env(int(0.012 * SR), 0.0003, d=0.003)
    th = tone(900, 0.03) * env(int(0.03 * SR), 0.001, d=0.008)
    out = th * 0.5
    out[: len(c)] += c
    return out


SFX = {k[4:]: v for k, v in globals().items() if k.startswith("sfx_")}
SFX_GAIN = {"boom": 0.9, "sting": 0.5, "rewind": 0.6, "ping": 0.55, "pop": 0.5, "whoosh": 0.35, "type": 0.35,
            "send": 0.4, "scratch": 0.55, "tap": 0.7, "chime": 0.6, "tick": 0.5, "dundun": 0.6, "scream": 0.45,
            "sad": 0.45, "shutter": 0.6, "drop": 0.85,
            "bell": 0.6, "crickets": 0.6, "whistle": 0.45, "fanfare": 0.7,
            "buzzer": 0.6, "drumroll": 0.6, "liftding": 0.7, "alarm": 0.55, "click": 0.8}
cache = {}
for shot in story["shots"]:
    for name, at in shot.get("sfx", []):
        if name not in cache:
            cache[name] = SFX[name]()
        add(cache[name], at, SFX_GAIN[name], pan=rng.uniform(-0.15, 0.15))


# ---------- music beds ----------
def bed_sneaky(t0, t1):
    beat = 60 / 128
    bass = [45, 48, 52, 51, 45, 48, 52, 53, 50, 53, 57, 56, 52, 51, 50, 47]  # sneaky walking line
    k = 0
    t = t0
    while t < t1 - 0.05:
        add(pluck(nf(bass[k % 16]), 0.4, 0.4) * 0.9, t, 0.35, -0.2)
        if k % 2 == 1:
            add(lp(noise(0.05), 6000) * env(int(0.05 * SR), 0.0005, d=0.01), t, 0.25, 0.4)  # snap
        if k % 4 == 2:
            add(pluck(nf(bass[k % 16] + 24), 0.25, 0.4) * 0.5, t + beat / 2, 0.2, 0.3)
        t += beat
        k += 1


def bed_heart(t0, t1):
    t = t0
    while t < t1:
        p = (t - t0) / (t1 - t0)
        period = 60 / (78 + 50 * p)
        for off, g in ((0, 1), (0.16, 0.7)):
            th = tone(52, 0.18) * env(int(0.18 * SR), 0.002, d=0.05)
            add(np.tanh(3 * th), t + off, 0.55 * g)
        t += period
    d = t1 - t0
    drone = lp(tone(nf(38), d, "saw"), 300) * env(int(d * SR), 0.5, r=0.3)
    add(drone, t0, 0.12)


def bed_clock(t0, t1):
    t = t0
    k = 0
    while t < t1:
        c = lp(noise(0.02), 9000 if k % 2 else 4000) * env(int(0.02 * SR), 0.0003, d=0.004)
        add(c, t, 0.5, 0.3 if k % 2 else -0.3)
        t += 0.5
        k += 1
    d = t1 - t0
    add(lp(tone(nf(33), d, "saw"), 200) * env(int(d * SR), 0.3, r=0.2), t0, 0.12)


def bed_tension(t0, t1):
    d = t1 - t0
    t = t_(d)
    trem = 0.55 + 0.45 * np.sin(2 * np.pi * 12 * t)
    rise = np.linspace(0, 3, len(t))  # creep up three semitones
    s = 0
    for m in (50, 53, 56, 59):  # diminished stack
        f = nf(m) * 2 ** (rise / 12)
        s = s + saw(2 * np.pi * np.cumsum(f) / SR)
    s = lp(s / 4, 1600) * trem * np.linspace(0.3, 1, len(t)) * env(len(t), 0.2, r=0.05)
    add(s, t0, 0.22)


def bed_swag(t0, t1):
    beat = 60 / 140
    t = t0
    k = 0
    roots = [41, 41, 44, 39]
    while t < t1 - 0.05:
        step = k % 8
        if step in (0, 3, 6):
            kick = np.tanh(2 * sweep(150, 45, 0.25)) * env(int(0.25 * SR), 0.001, d=0.08)
            add(kick, t, 0.55)
        if step in (2, 6):
            clap = lp(noise(0.12), 3500) * env(int(0.12 * SR), 0.001, d=0.03)
            add(clap, t, 0.35)
        add(lp(noise(0.03), 9000) * env(int(0.03 * SR), 0.0005, d=0.006), t + beat / 4, 0.15, 0.35)
        if step == 0:
            r = roots[(k // 8) % 4]
            b = np.tanh(1.5 * tone(nf(r), beat * 3)) * env(int(beat * 3 * SR), 0.005, d=0.6)
            add(b, t, 0.35)
        t += beat / 2
        k += 1


def bed_race(t0, t1):
    """Galloping oom-pah race beat that speeds up (150 to 190 BPM)."""
    t = t0
    k = 0
    line = [48, 55, 52, 55, 53, 57, 55, 59]
    while t < t1 - 0.05:
        p = (t - t0) / (t1 - t0)
        beat = 60 / (150 + 40 * p)
        add(pluck(nf(line[k % 8] - 12), 0.3, 0.4), t, 0.4, -0.2)
        add(pluck(nf(line[k % 8] + 12), 0.2, 0.5) * 0.6, t + beat / 2, 0.22, 0.3)
        add(lp(noise(0.04), 7000) * env(int(0.04 * SR), 0.0005, d=0.008), t + beat / 2, 0.2, 0.2)
        t += beat
        k += 1


for sec in story["music"]:
    globals()[f"bed_{sec['kind']}"](sec["t"], sec["end"])

# master: gentle glue + normalise
mix = np.tanh(mix * 1.1)
mix /= np.max(np.abs(mix)) + 1e-9
mix *= 0.89
out = ROOT / f"public/{story['dir']}/audio.wav"
out.parent.mkdir(parents=True, exist_ok=True)
sf.write(out, mix[: int(story["total"] * SR)], SR)
print("wrote", out)
