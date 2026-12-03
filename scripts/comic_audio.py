"""Original music + sound effects for the 9:16 motion comics (usage: gen_audio.py src/<dir>/timeline.json).

Everything is synthesised here with numpy, so the track is copyright-clean for TikTok/Reels/Shorts:
  0-10 s  sneaky pizzicato + clarinet groove (friends whispering excuses)
  10-16.5 s  music cuts on the supervisor's BOOM; low drone + ticking clock (the honest answer)
  16.5-25 s  bright ukulele/xylophone groove (approved!), ending clean so the loop restarts
Sound effects are placed from src/cuti/timeline.json. Writes public/<dir>/mix.wav.
"""
import json
import pathlib
import wave

import numpy as np

ROOT = pathlib.Path(__file__).resolve().parents[1]
import sys

TL_PATH = ROOT / (sys.argv[1] if len(sys.argv) > 1 else "src/cuti/timeline.json")
tl = json.loads(TL_PATH.read_text())
SR = 44100
TOTAL = tl["total"]
N = int(TOTAL * SR)
L = np.zeros(N, np.float32)
R = np.zeros(N, np.float32)
rng = np.random.default_rng(7)
BEAT = 0.5  # 120 BPM


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def tt(sec):
    return np.arange(int(sec * SR)) / SR


def put(clip, at, gain=1.0, pan=0.0):
    i = int(at * SR)
    if i >= N or i + len(clip) <= 0:
        return
    if i < 0:
        clip, i = clip[-i:], 0
    j = min(N, i + len(clip))
    L[i:j] += clip[: j - i] * gain * (1 - max(0, pan))
    R[i:j] += clip[: j - i] * gain * (1 + min(0, pan))


def lowpass(x, cut):
    """One-pole low-pass; cut may be an array (time-varying)."""
    cut = np.broadcast_to(np.asarray(cut, np.float64), x.shape)
    a = 1 - np.exp(-2 * np.pi * cut / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc += a[i] * (x[i] - acc)
        y[i] = acc
    return y


def noise(sec):
    return rng.uniform(-1, 1, int(sec * SR)).astype(np.float32)


def env_ad(n, a, d):
    x = np.arange(n) / SR
    return np.minimum(1, x / max(a, 1e-4)) * np.exp(-x / d)


# ---------------------------------------------------------------- instruments
_ks = {}


def pluck(m, dur=0.6, damp=0.994):
    key = (m, dur, damp)
    if key not in _ks:
        p = int(SR / hz(m))
        buf = rng.uniform(-1, 1, p)
        n = int(dur * SR)
        out = np.empty(n, np.float32)
        for i in range(n):
            out[i] = buf[i % p]
            buf[i % p] = 0.5 * (buf[i % p] + buf[(i + 1) % p]) * damp
        out *= np.minimum(1, (n - np.arange(n)) / (0.02 * SR))
        _ks[key] = out
    return _ks[key]


def clarinet(m, dur, glide=0.0):
    x = tt(dur)
    f = hz(m) * 2 ** (glide * x / dur / 12)
    ph = 2 * np.pi * np.cumsum(f) / SR
    vib = 1 + 0.004 * np.sin(2 * np.pi * 5.5 * x)
    sig = sum(np.sin(k * ph * vib) / k for k in (1, 3, 5, 7)) * np.exp(-x * 1.2)
    return (sig * np.minimum(1, x / 0.015) * np.minimum(1, (dur - x) / 0.03)).astype(np.float32)


def xylo(m, dur=0.7):
    x = tt(dur)
    f = hz(m)
    return ((np.sin(2 * np.pi * f * x) + 0.25 * np.sin(2 * np.pi * f * 3.93 * x) * np.exp(-x * 20)) * np.exp(-x * 7) * (1 - np.exp(-x * 900))).astype(np.float32)


def kick():
    x = tt(0.35)
    return (np.sin(2 * np.pi * (45 + 110 * np.exp(-x * 30)) * x) * np.exp(-x * 9)).astype(np.float32)


def snap():
    return (lowpass(noise(0.12), 5000) * env_ad(int(0.12 * SR), 0.001, 0.025) * 2.2).astype(np.float32)


def hat():
    n = noise(0.05)
    return ((n - lowpass(n, 7000)) * env_ad(len(n), 0.001, 0.012)).astype(np.float32)


def clap():
    n = lowpass(noise(0.2), 3000) - lowpass(noise(0.2), 600) * 0
    e = sum(env_ad(len(n), 0.001, 0.008) * (np.arange(len(n)) >= int(k * 0.011 * SR)) for k in range(3))
    return (n * (e + env_ad(len(n), 0.002, 0.06))).astype(np.float32)


# ---------------------------------------------------------------- music
def sneaky(t0, t1):
    bass = [45, None, 52, None, 48, None, 52, 51, 45, None, 52, None, 50, 49, 48, 47]
    mel = [(0, 69, 0.25), (0.75, 71, 0.25), (1.0, 72, 0.25), (1.5, 71, 0.2), (2.0, 69, 0.25), (2.5, 68, 0.25),
           (3.0, 69, 0.6), (4.75, 72, 0.25), (5.0, 74, 0.25), (5.5, 72, 0.2), (6.0, 71, 0.25), (6.5, 69, 0.25), (7.0, 68, 0.25), (7.5, 64, 0.4)]
    t = t0
    bar = 0
    while t < t1 - 0.01:
        for k, m in enumerate(bass):
            at = t + k * BEAT / 2
            if m is not None and at < t1:
                put(pluck(m, 0.3, 0.985), at, 0.55, -0.15)
        for k in range(8):
            at = t + k * BEAT / 2
            if at < t1:
                put(hat(), at + BEAT / 4, 0.18, 0.4)
                if k % 2 == 1:
                    put(snap(), at, 0.35, 0.2)
        if bar % 2 == 0 or t > 4:
            for st, m, d in mel:
                at = t + st * BEAT
                if at < t1 - 0.05:
                    put(clarinet(m - 12, d), at, 0.16, 0.25)
        t += 16 * BEAT / 2
        bar += 1


def tense(t0, t1):
    x = tt(t1 - t0)
    drone = sum(np.sin(2 * np.pi * f * x + np.sin(2 * np.pi * 0.3 * x)) for f in (55, 58.27, 110.3))
    e = np.minimum(1, x / 1.2) * np.minimum(1, (t1 - t0 - x) / 0.25)
    put((drone * e * 0.12).astype(np.float32), t0 + 0.55)
    c0, c1 = tl.get("clock", [12.95, 14.3])
    for k in range(int((c1 - c0) / 0.5) + 1):  # ticking clock under the pause
        at = c0 + k * 0.5
        put(xylo(96 if k % 2 == 0 else 91, 0.08), at, 0.22, 0.3)


def happy(t0, t1):
    prog = [[60, 64, 67, 72], [55, 62, 67, 71], [57, 64, 69, 72], [53, 60, 65, 69]]
    mel = [76, 79, 81, 79, 76, 74, 76, 72, 74, 76, 79, 84, 83, 79, 81, 79]
    t = t0 + 0.9  # let the choir breathe first
    k = 0
    while t < t1 - 0.3:
        ch = prog[(k // 4) % 4]
        for s, dn in ((0, 1), (1.0, 1), (1.5, -1), (2.5, -1), (3.0, 1)):
            at = t + s * BEAT
            notes = ch if dn > 0 else ch[::-1]
            for j, m in enumerate(notes):
                put(pluck(m, 0.6, 0.996), at + j * 0.012, 0.16, -0.3 + 0.2 * j)
        put(kick(), t, 0.5)
        put(kick(), t + 2 * BEAT, 0.5)
        put(clap(), t + BEAT, 0.3)
        put(clap(), t + 3 * BEAT, 0.3)
        put(pluck(ch[0] - 24, 0.45, 0.99), t, 0.6)
        put(pluck(ch[0] - 24, 0.45, 0.99), t + 2 * BEAT, 0.5)
        for j in range(4):
            if t + j * BEAT < t1 - 0.3:
                put(xylo(mel[(k * 4 + j) % len(mel)]), t + j * BEAT, 0.22, 0.35)
        t += 4 * BEAT
        k += 1


SECTIONS = {"sneaky": sneaky, "tense": tense, "happy": happy}
for a, b, name in tl["music"]:
    SECTIONS[name](a, b)
music_end = int(TOTAL * SR)
fade = int(0.35 * SR)
L[music_end - fade:] *= np.linspace(1, 0, fade)
R[music_end - fade:] *= np.linspace(1, 0, fade)


# ---------------------------------------------------------------- sound effects
def sfx_whoosh(sec=0.45, lo=300, hi=3500):
    n = noise(sec)
    x = tt(sec)
    cut = lo + (hi - lo) * np.sin(np.pi * x / sec) ** 2
    return (lowpass(n, cut) * np.sin(np.pi * x / sec) ** 1.5 * 2.5).astype(np.float32)


def sfx_pop():
    x = tt(0.12)
    return (np.sin(2 * np.pi * np.cumsum(900 * np.exp(-x * 30) + 250) / SR) * env_ad(len(x), 0.001, 0.03)).astype(np.float32)


def sfx_bloop():
    x = tt(0.35)
    f = 250 + 900 * (x / 0.35) ** 0.6
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(len(x), 0.005, 0.12) * 0.8).astype(np.float32)


def sfx_alert():
    out = np.zeros(int(0.35 * SR), np.float32)
    for k, f in enumerate((1320, 1760)):
        x = tt(0.09)
        b = np.sign(np.sin(2 * np.pi * f * x)) * env_ad(len(x), 0.001, 0.05) * 0.35
        i = int(k * 0.09 * SR)
        out[i:i + len(b)] += b
    return out


def sfx_hmm():
    a = clarinet(50, 0.35)
    b = clarinet(48, 0.55, glide=4)
    out = np.zeros(len(a) + len(b), np.float32)
    out[:len(a)] += a
    out[len(a):] += b
    return out * 0.6


def sfx_boom():
    x = tt(1.8)
    f = 38 + 90 * np.exp(-x * 6)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 1.8)
    s = np.tanh(3 * s) + lowpass(noise(1.8), 400) * np.exp(-x * 12) * 0.8
    return s.astype(np.float32)


def sfx_scratch():
    x = tt(0.4)
    f = 1200 + 900 * np.sin(2 * np.pi * 6 * x) * np.exp(-x * 2)
    n = noise(0.4)
    s = lowpass(n, f) - lowpass(n, f * 0.4)
    return (s * np.sin(np.pi * x / 0.4) * 3).astype(np.float32)


def sfx_stab():
    x = tt(0.5)
    s = sum(np.sign(np.sin(2 * np.pi * hz(m) * x)) for m in (46, 52, 58))
    return (lowpass(s, 1800) * env_ad(len(x), 0.005, 0.15) * 0.4).astype(np.float32)


def sfx_heart():
    out = np.zeros(int(0.5 * SR), np.float32)
    for k, g in ((0, 1.0), (0.18, 0.7)):
        x = tt(0.2)
        b = np.sin(2 * np.pi * (48 + 30 * np.exp(-x * 25)) * x) * env_ad(len(x), 0.004, 0.05) * g
        i = int(k * SR)
        out[i:i + len(b)] += b
    return np.tanh(2 * out)


def sfx_sting():
    x = tt(1.4)
    s = sum(np.sin(2 * np.pi * hz(m) * x * (1 + 0.003 * np.sin(5 * x))) for m in (33, 45, 51, 56))
    return (s * np.minimum(1, x / 0.6) * np.exp(-np.maximum(0, x - 0.6) * 3) * 0.3).astype(np.float32)


def sfx_crickets():
    x = tt(1.1)
    am = (np.sin(2 * np.pi * 32 * x) > 0.2) * ((x % 0.36) < 0.13)
    return (np.sin(2 * np.pi * 4600 * x) * am * 0.25 * np.minimum(1, (1.1 - x) / 0.1)).astype(np.float32)


def sfx_choir():
    x = tt(1.9)
    s = np.zeros_like(x)
    for m in (60, 64, 67, 72, 76):
        for d in (-0.08, 0.0, 0.07):
            f = hz(m + d) * (1 + 0.006 * np.sin(2 * np.pi * 5 * x + m))
            ph = 2 * np.pi * np.cumsum(f) / SR
            s += np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.15 * np.sin(3 * ph)
    e = np.minimum(1, x / 0.08) * np.exp(-x * 1.1)
    return (lowpass(s, 2600) * e * 0.06).astype(np.float32)


def sfx_sparkle():
    out = np.zeros(int(1.0 * SR), np.float32)
    for k, m in enumerate((88, 91, 95, 100, 96, 103)):
        b = xylo(m, 0.4) * 0.35
        i = int(k * 0.06 * SR)
        out[i:i + len(b)] += b
    return out


def sfx_grr():
    x = tt(0.6)
    saw = 2 * ((x * 95) % 1) - 1
    s = lowpass(saw * (0.6 + 0.4 * np.sin(2 * np.pi * 28 * x)), 900)
    return (s * np.minimum(1, x / 0.03) * np.minimum(1, (0.6 - x) / 0.1) * 0.9).astype(np.float32)


def sfx_slam():
    x = tt(0.5)
    s = np.sin(2 * np.pi * (50 + 80 * np.exp(-x * 20)) * x) * np.exp(-x * 7) + lowpass(noise(0.5), 2500) * np.exp(-x * 25) * 0.7
    return np.tanh(1.5 * s).astype(np.float32)


def sfx_stamp():
    x = tt(0.6)
    s = np.sin(2 * np.pi * (42 + 60 * np.exp(-x * 40)) * x) * np.exp(-x * 8) * 1.3
    s += lowpass(noise(0.6), 3500) * np.exp(-x * 45) * 1.2
    return np.tanh(1.8 * s).astype(np.float32)


def sfx_cheer():
    sec = 1.8
    x = tt(sec)
    crowd = lowpass(noise(sec), 2200) - lowpass(noise(sec), 300)
    crowd *= np.minimum(1, x / 0.15) * np.exp(-x * 1.2) * 0.6
    out = crowd.astype(np.float32)
    for _ in range(26):
        c = clap() * rng.uniform(0.3, 0.7)
        i = int(rng.uniform(0, sec - 0.25) ** 1.3 * SR / sec ** 0.3)
        out[i:i + len(c)] += c[: len(out) - i]
    return out


def sfx_riser():
    x = tt(0.5)
    return (lowpass(noise(0.5), 400 + 6000 * (x / 0.5) ** 2) * (x / 0.5) ** 2 * 1.4).astype(np.float32)


def sfx_cough():
    x = tt(0.28)
    n = lowpass(noise(0.28), 1400) - lowpass(noise(0.28), 250)
    tone = np.sin(2 * np.pi * np.cumsum(260 - 120 * x / 0.28) / SR) * 0.4
    return np.tanh(2.5 * (n + tone) * env_ad(len(x), 0.004, 0.07)).astype(np.float32)


def sfx_slap():
    x = tt(0.25)
    n = lowpass(noise(0.25), 4500) - lowpass(noise(0.25), 500) * 0.5
    return np.tanh(3 * (n * env_ad(len(x), 0.0005, 0.03) + np.sin(2 * np.pi * 140 * x) * env_ad(len(x), 0.001, 0.04))).astype(np.float32)


def sfx_trombone():
    out = []
    for m, d, g in ((58, 0.32, 0), (57, 0.32, 0), (56, 0.32, 0), (55, 0.9, -0.6)):
        x = tt(d)
        f = hz(m) * 2 ** (g * x / d / 12) * (1 + (0.012 * np.sin(2 * np.pi * 6 * x) if d > 0.5 else 0))
        ph = 2 * np.pi * np.cumsum(f) / SR
        s = lowpass(sum(np.sin(k * ph) / k for k in range(1, 8)), 1500)
        out.append(s * np.minimum(1, x / 0.03) * np.minimum(1, (d - x) / 0.06))
    return (np.concatenate(out) * 0.5).astype(np.float32)


def sfx_giggle():
    out = np.zeros(int(0.75 * SR), np.float32)
    for k in range(4):
        x = tt(0.11)
        f = 520 - k * 25
        ph = 2 * np.pi * f * x
        s = (np.sin(ph) + 0.6 * np.sin(2 * ph) + 0.4 * np.sin(3 * ph)) * np.sin(np.pi * x / 0.11) ** 2
        s += lowpass(noise(0.11), 3000) * np.exp(-x * 60) * 0.6
        i = int(k * 0.16 * SR)
        out[i:i + len(s)] += s * 0.35
    return out


def sfx_sigh():
    x = tt(0.9)
    n = lowpass(noise(0.9), 900 + 600 * np.exp(-x * 3)) - lowpass(noise(0.9), 200)
    return (n * np.sin(np.pi * x / 0.9) ** 1.5 * 1.2).astype(np.float32)


def sfx_rustle():
    x = tt(0.5)
    n = noise(0.5)
    n = n - lowpass(n, 2500)
    return (n * (0.5 + 0.5 * np.sin(2 * np.pi * 14 * x)) * np.sin(np.pi * x / 0.5) * 0.9).astype(np.float32)


def sfx_boing():
    x = tt(0.6)
    f = 300 + 180 * np.sin(2 * np.pi * 11 * x) * np.exp(-x * 5) + 200 * x
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(len(x), 0.003, 0.25) * 0.7).astype(np.float32)


def sfx_spray():
    x = tt(0.3)
    n = noise(0.3)
    return ((n - lowpass(n, 5000)) * np.minimum(1, x / 0.01) * np.exp(-x * 9) * 1.6).astype(np.float32)


def sfx_squeak():
    x = tt(0.35)
    f = 1700 + 500 * np.sin(np.pi * x / 0.35) + 60 * np.sin(2 * np.pi * 40 * x)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    return (s * np.sin(np.pi * x / 0.35) ** 2 * 0.3).astype(np.float32)


def sfx_harp():
    out = np.zeros(int(1.8 * SR), np.float32)
    for k, m in enumerate((72, 74, 76, 79, 81, 84, 86, 88, 91, 93, 96)):
        b = pluck(m, 1.2, 0.998) * 0.3
        i = int(k * 0.045 * SR)
        out[i:i + len(b)] += b
    return out


def sfx_whistle():
    out = []
    for m, d in ((84, 0.18), (88, 0.18), (86, 0.3)):
        x = tt(d)
        f = hz(m) * (1 + 0.01 * np.sin(2 * np.pi * 6 * x))
        out.append(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * x / d) ** 0.5 * 0.35)
    return np.concatenate(out).astype(np.float32)


def sfx_scribble():
    x = tt(0.5)
    n = noise(0.5)
    n = lowpass(n, 6000) - lowpass(n, 1500)
    return (n * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 9 * x))) * np.sin(np.pi * x / 0.5) * 1.2).astype(np.float32)


def sfx_drip():
    x = tt(0.18)
    f = 900 + 1400 * (x / 0.18)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(len(x), 0.002, 0.04) * 0.6).astype(np.float32)


def sfx_ring():
    out = np.zeros(int(1.3 * SR), np.float32)
    for k in range(2):
        x = tt(0.45)
        trill = (np.sin(2 * np.pi * 18 * x) > 0)
        s = (np.sin(2 * np.pi * 1400 * x) + 0.5 * np.sin(2 * np.pi * 1750 * x)) * trill * 0.3
        i = int(k * 0.55 * SR)
        out[i:i + len(s)] += s * np.minimum(1, (0.45 - x) / 0.02)
    return out


def sfx_chaching():
    x = tt(0.9)
    bell = sum(np.sin(2 * np.pi * f * x) * np.exp(-x * d) for f, d in ((2100, 4), (3150, 6), (4400, 8)))
    s = bell * (x > 0.12) * 0.35
    s += (lowpass(noise(0.9), 6000) - lowpass(noise(0.9), 2000)) * np.exp(-x * 30) * 0.8
    return s.astype(np.float32)


def sfx_click():
    x = tt(0.08)
    return (np.sin(2 * np.pi * 2500 * x) * env_ad(len(x), 0.0003, 0.006) + noise(0.08) * env_ad(len(x), 0.0003, 0.003)).astype(np.float32)


def sfx_hangup():
    out = np.zeros(int(1.1 * SR), np.float32)
    for k in range(3):
        x = tt(0.2)
        s = (np.sin(2 * np.pi * 480 * x) + np.sin(2 * np.pi * 620 * x)) * 0.25 * np.minimum(1, (0.2 - x) / 0.01)
        i = int((0.08 + k * 0.35) * SR)
        out[i:i + len(s)] += s
    return out + np.pad(sfx_click(), (0, len(out) - int(0.08 * SR)))


def sfx_ding():
    a = xylo(96, 0.5)
    b = xylo(100, 0.6)
    out = np.zeros(int(0.09 * SR) + len(b), np.float32)
    out[:len(a)] += a * 0.5
    out[int(0.09 * SR):] += b * 0.6
    return out


FX = {
    "ding": sfx_ding,
    "ring": sfx_ring, "chaching": sfx_chaching, "click": sfx_click, "hangup": sfx_hangup,
    "scribble": sfx_scribble, "drip": sfx_drip,
    "spray": sfx_spray, "squeak": sfx_squeak, "harp": sfx_harp, "whistle": sfx_whistle,
    "cough": sfx_cough, "slap": sfx_slap, "trombone": sfx_trombone, "giggle": sfx_giggle, "sigh": sfx_sigh,
    "rustle": sfx_rustle, "boing": sfx_boing,
    "whoosh": lambda: sfx_whoosh(), "swish": lambda: sfx_whoosh(0.28, 800, 5000), "pop": sfx_pop, "bloop": sfx_bloop,
    "alert": sfx_alert, "hmm": sfx_hmm, "boom": sfx_boom, "scratch": sfx_scratch, "stab": sfx_stab, "heart": sfx_heart,
    "sting": sfx_sting, "crickets": sfx_crickets, "choir": sfx_choir, "sparkle": sfx_sparkle, "grr": sfx_grr,
    "slam": sfx_slam, "stamp": sfx_stamp, "cheer": sfx_cheer, "riser": sfx_riser,
}
for at, name, gain in tl["sfx"]:
    pan = float(rng.uniform(-0.25, 0.25))
    put(FX[name](), at, gain, pan)

# ---------------------------------------------------------------- master
mix = np.stack([L, R], 1)
mix = np.tanh(mix * 1.1)
mix *= 0.89 / max(1e-6, np.abs(mix).max())
out = ROOT / "public" / tl["dir"] / "mix.wav"
out.parent.mkdir(parents=True, exist_ok=True)
with wave.open(str(out), "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype("<i2").tobytes())
print("wrote", out, f"{TOTAL:.1f}s")
