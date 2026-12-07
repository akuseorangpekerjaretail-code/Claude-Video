"""Sung vocals for "Moon Phases Song" — free and local, no API keys.

How a line gets sung:
  1. Kokoro (local TTS) speaks the lyric line.
  2. Whisper finds each word in that speech; syllables split the word by letter count.
  3. WORLD (pyworld vocoder) re-times every syllable onto the 100 BPM grid written in
     story/moon.json (consonants keep their natural speed and land just before the beat,
     vowels stretch to fill the note) and replaces the pitch with the written melody,
     with glides between notes and vibrato on long notes.
  4. Kid voices for the chorus/bridge are the same notes with raised formants.
Spoken lines (Lulu, Earth, the whisper) keep natural speech, pitch/formant-shifted.

Writes public/moon/vocals.wav (44.1 kHz stereo) and src/moon/timeline.json.
Prints an intelligibility check: Whisper re-transcribes each sung line.
Usage: python3 scripts/moon/gen_vocals.py [--no-check]
"""
import json
import pathlib
import re
import sys
import urllib.request
import warnings

import numpy as np
import soundfile as sf
from scipy.signal import fftconvolve, resample_poly

warnings.filterwarnings("ignore")
import pyworld as pw  # noqa: E402
from kokoro_onnx import Kokoro  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[2]
song = json.loads((ROOT / "story/moon.json").read_text())
SR = 44100
KSR = 24000
FP = 5.0  # WORLD frame period, ms
FPS_F = 1000.0 / FP
BEAT = 60 / song["bpm"]
BAR = 4 * BEAT
TOTAL = song["bars"] * BAR
CHECK = "--no-check" not in sys.argv

MODEL = ROOT / "assets/kokoro"
REL = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
MODEL.mkdir(parents=True, exist_ok=True)
for f in ("kokoro-v1.0.onnx", "voices-v1.0.bin"):
    if not (MODEL / f).exists():
        print("downloading", f)
        urllib.request.urlretrieve(REL + f, MODEL / f)
kokoro = Kokoro(str(MODEL / "kokoro-v1.0.onnx"), str(MODEL / "voices-v1.0.bin"))

_whisper = None


def whisper_model():
    global _whisper
    if _whisper is None:
        import whisper  # noqa: PLC0415

        _whisper = whisper.load_model("base.en")
    return _whisper


def transcribe(audio, sr):
    a = resample_poly(audio, 16000, sr).astype(np.float32)
    return whisper_model().transcribe(a, language="en", word_timestamps=True, fp16=False,
                                      condition_on_previous_text=False)


NAMES = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def midi(n):
    m = re.fullmatch(r"([A-G])(#|b)?(\d)", n)
    return 12 * (int(m.group(3)) + 1) + NAMES[m.group(1)] + {"#": 1, "b": -1, None: 0}[m.group(2)]


def parse(notes):
    """-> syllables [{t, m, b0, beats}], words [{w, syl:[idx]}]"""
    syls, words, beat, cur = [], [], 0.0, None
    for tok in notes.split():
        text, pitch, beats = tok.split(":")
        beats = float(beats)
        if pitch == "R":
            beat += beats
            continue
        syls.append({"t": text.rstrip("-"), "m": midi(pitch), "b0": beat, "beats": beats})
        if cur is None:
            cur = {"w": "", "syl": []}
        cur["w"] += text.rstrip("-")
        cur["syl"].append(len(syls) - 1)
        if not text.endswith("-"):
            words.append(cur)
            cur = None
        beat += beats
    return syls, words


def norm(w):
    return re.sub(r"[^a-z']", "", w.lower())


def trim(a, thr=0.01):
    idx = np.where(np.abs(a) > thr)[0]
    if not len(idx):
        return a
    return a[max(0, idx[0] - int(0.03 * KSR)): idx[-1] + int(0.08 * KSR)]


def speak(text, vcfg):
    audio, sr = kokoro.create(text, voice=vcfg["voice"], speed=vcfg.get("speed", 1.0), lang="en-us")
    assert sr == KSR
    return trim(audio.astype(np.float64))


def analyse(x):
    f0, t = pw.harvest(x, KSR, f0_floor=70.0, f0_ceil=700.0, frame_period=FP)
    sp = pw.cheaptrick(x, f0, t, KSR)
    ap = pw.d4c(x, f0, t, KSR)
    return f0, sp, ap


def warp_formants(sp, alpha):
    if abs(alpha - 1) < 1e-3:
        return sp
    n = sp.shape[1]
    src = np.clip(np.arange(n) / alpha, 0, n - 1)
    i0 = np.floor(src).astype(int)
    i1 = np.minimum(i0 + 1, n - 1)
    fr = src - i0
    return sp[:, i0] * (1 - fr) + sp[:, i1] * fr


PRE = 0.2  # seconds of pre-roll before the first beat of a line (consonant lead-ins)


_word_cache = {}
FUNC = {"a": "ə", "the": "ðə", "of": "əv", "and": "ænd", "to": "tə", "lulu": "lˈuːlˈuː", "lulu's": "lˈuːlˈuːz"}


def speak_words(words, vcfg):
    """Each word spoken on its own (exact spans, crisp consonants), joined with short gaps."""
    gap = np.zeros(int(0.12 * KSR))
    parts, spans, t = [gap], [], len(gap) / KSR
    for w in words:
        key = (vcfg["voice"], vcfg.get("speed", 1.0), norm(w))
        if key not in _word_cache:
            nw = norm(w)
            if nw in FUNC:
                a, _ = kokoro.create(FUNC[nw], voice=vcfg["voice"], speed=vcfg.get("speed", 1.0), is_phonemes=True)
            else:
                a, _ = kokoro.create(w.strip(",.!?") + ".", voice=vcfg["voice"], speed=vcfg.get("speed", 1.0), lang="en-us")
            a = a.astype(np.float64)
            idx = np.where(np.abs(a) > 0.003)[0]
            _word_cache[key] = a[max(0, idx[0] - int(0.015 * KSR)): idx[-1] + int(0.03 * KSR)] if len(idx) else a
        a = _word_cache[key]
        spans.append((t, t + len(a) / KSR))
        parts += [a, gap]
        t += (len(a) + len(gap)) / KSR
    return np.concatenate(parts), spans


def split_syllables(x, f0s, s, e, n):
    """Cut a word into n syllables at the n-1 deepest loudness dips inside it."""
    if n == 1:
        return [(s, e)]
    fl = int(KSR * FP / 1000)
    a, b = int(s * FPS_F), int(e * FPS_F)
    en = np.array([np.sqrt(np.mean(x[i * fl:(i + 1) * fl] ** 2) + 1e-12) for i in range(a, b)])
    en = np.convolve(en, np.ones(5) / 5, mode="same")
    en = np.where(f0s[a:b] > 0, en, en * 0.3)  # unvoiced frames count as dips
    margin = max(2, int(0.05 * FPS_F))
    cand = [i for i in range(margin, len(en) - margin) if en[i] <= en[i - 1] and en[i] <= en[i + 1]]
    cand.sort(key=lambda i: en[i])
    cuts = []
    for c in cand:
        if all(abs(c - d) > 0.06 * FPS_F for d in cuts):
            cuts.append(c)
        if len(cuts) == n - 1:
            break
    if len(cuts) < n - 1:
        return None
    edges = [s] + [s + c / FPS_F for c in sorted(cuts)] + [e]
    return list(zip(edges[:-1], edges[1:]))


def sing(text_notes, vcfg, transpose=0):
    """Returns (audio at KSR starting PRE seconds before beat 0, word timings in seconds from beat 0, text)."""
    syls, words = parse(text_notes)
    text = " ".join(w["w"] for w in words)
    x, spans = speak_words([w["w"] for w in words], vcfg)
    f0s, sp, ap = analyse(x)
    nsrc = len(f0s)
    voiced = f0s > 0
    for w, (s, e) in zip(words, spans):
        parts = split_syllables(x, f0s, s, e, len(w["syl"]))
        if parts is None:
            lens = [max(1, len(re.sub(r"[^a-z]", "", syls[i]["t"].lower()))) for i in w["syl"]]
            edges = np.concatenate([[0], np.cumsum(lens)]) / sum(lens)
            parts = [(s + (e - s) * edges[k], s + (e - s) * edges[k + 1]) for k in range(len(lens))]
        for i, (a, b) in zip(w["syl"], parts):
            syls[i]["a"], syls[i]["b"] = a, b
    end_t = max(s["b0"] + s["beats"] for s in syls) * BEAT
    nout = int((PRE + end_t + 0.4) * FPS_F)
    src_t = np.full(nout, -1.0)
    note = np.zeros(nout)
    since = np.zeros(nout)
    gain = np.zeros(nout)
    for k, s in enumerate(syls):
        T0, T1 = s["b0"] * BEAT + PRE, (s["b0"] + s["beats"]) * BEAT + PRE
        dur = T1 - T0
        nxt = syls[k + 1] if k + 1 < len(syls) else None
        legato = nxt is not None and abs(nxt["b0"] - (s["b0"] + s["beats"])) < 1e-6
        a, b = s["a"], s["b"]
        fa, fb = int(a * FPS_F), min(nsrc - 1, int(b * FPS_F))
        v = np.where(voiced[fa:fb + 1])[0]
        va, vb = (a + v[0] / FPS_F, a + v[-1] / FPS_F) if len(v) > 2 else (a, b)
        c, d = va - a, b - vb
        lead = min(c, 0.08)
        cdur = min(c, lead + 0.3 * dur)
        # legato: the vowel holds right up to the next syllable; only phrase ends breathe
        rel = 0.0 if legato else min(0.06, 0.15 * dur)
        ddur = min(d, 0.2 * dur)
        segs = [(T0 - lead, T0 - lead + cdur, a, va),
                (T0 - lead + cdur, max(T0 - lead + cdur + 0.02, T1 - rel - ddur), va, vb),
                (max(T0 - lead + cdur + 0.02, T1 - rel - ddur), T1 - rel + (0.03 if legato else 0), vb, b)]
        for t0, t1, s0, s1 in segs:
            if t1 <= t0:
                continue
            i0, i1 = max(0, int(t0 * FPS_F)), min(nout, int(t1 * FPS_F))
            tt = (np.arange(i0, i1) / FPS_F - t0) / (t1 - t0)
            src_t[i0:i1] = s0 + (s1 - s0) * tt
            note[i0:i1] = s["m"] + transpose
            since[i0:i1] = np.arange(i0, i1) / FPS_F - T0
        # syllable envelope: soft attack; release only at phrase ends
        i0, i1 = max(0, int((T0 - lead) * FPS_F)), min(nout, int((T1 - rel + (0.03 if legato else 0)) * FPS_F))
        n = i1 - i0
        if n > 0:
            env = np.ones(n)
            kk = min(n, 3)
            env[:kk] = np.linspace(0.7 if k else 0.3, 1, kk)
            if not legato:
                kk = min(n, 14)
                env[-kk:] *= np.linspace(1, 0.0, kk) ** 1.5
            gain[i0:i1] = env
    active = src_t >= 0
    si = np.clip(np.round(src_t * FPS_F).astype(int), 0, nsrc - 1)
    out_sp = np.full((nout, sp.shape[1]), 1e-14)
    out_ap = np.ones((nout, ap.shape[1]))
    out_sp[active] = sp[si[active]] * (np.maximum(gain[active, None], 0.03) ** 2)
    out_ap[active] = ap[si[active]]
    out_sp = warp_formants(out_sp, vcfg.get("formant", 1.0))
    v_out = active & voiced[si]
    # pitch curve: target notes, glide between them, vibrato on long notes
    m = note.copy()
    for i in range(1, nout):  # one-pole glide (~35 ms) through active frames
        if active[i] and active[i - 1]:
            m[i] = m[i - 1] + (note[i] - m[i - 1]) * 0.2
    vib_amt = np.clip((since - 0.3) / 0.3, 0, 1) * 0.25
    tsec = np.arange(nout) / FPS_F
    m = m + vib_amt * np.sin(2 * np.pi * 5.4 * tsec) + 0.04 * np.sin(2 * np.pi * 1.3 * tsec + 1)
    f0 = np.where(v_out, 440.0 * 2 ** ((m - 69) / 12), 0.0)
    y = pw.synthesize(f0, np.ascontiguousarray(out_sp), np.ascontiguousarray(out_ap), KSR, FP)
    y = np.nan_to_num(y, nan=0.0, posinf=0.0, neginf=0.0)
    word_t = []
    for w in words:
        s0, s1 = syls[w["syl"][0]], syls[w["syl"][-1]]
        word_t.append({"w": w["w"], "s": s0["b0"] * BEAT, "e": (s1["b0"] + s1["beats"]) * BEAT})
    return y, word_t, text


def spoken(text, vcfg):
    x = speak(text, vcfg)
    p, fm = vcfg.get("pitch", 0), vcfg.get("formant", 1.0)
    if p or abs(fm - 1) > 1e-3:
        f0, sp, ap = analyse(x)
        x = pw.synthesize(f0 * 2 ** (p / 12), np.ascontiguousarray(warp_formants(sp, fm)), ap, KSR, FP)
    res = transcribe(x, KSR)
    heard = [(w["start"], w["end"]) for s in res["segments"] for w in s.get("words", [])]
    script = text.split()
    if len(heard) == len(script):
        return x, [{"w": w, "s": a, "e": b} for w, (a, b) in zip(script, heard)]
    lo, hi = (heard[0][0], heard[-1][1]) if heard else (0.0, len(x) / KSR)
    wts = [len(w) + 2 for w in script]
    acc, words = 0, []
    for w, n in zip(script, wts):  # script words, spread over the heard span
        a = lo + (hi - lo) * acc / sum(wts)
        acc += n
        words.append({"w": w, "s": a, "e": lo + (hi - lo) * acc / sum(wts)})
    return x, words


# ---------------------------------------------------------------- mix
N = int((TOTAL + 2) * SR)
lead_bus = np.zeros((N, 2))
fx_bus = np.zeros((N, 2))


def to44(y):
    return resample_poly(y, 147, 80)


def place(bus, y, at, gain=1.0, pan=0.0):
    y = to44(y)
    i = int(at * SR)
    if i < 0:
        y, i = y[-i:], 0
    j = min(N, i + len(y))
    bus[i:j, 0] += y[: j - i] * gain * np.sqrt(0.5 * (1 - pan)) * 1.41
    bus[i:j, 1] += y[: j - i] * gain * np.sqrt(0.5 * (1 + pan)) * 1.41


def rms_norm(y, target=0.12):
    r = np.sqrt(np.mean(y[np.abs(y) > 0.01] ** 2)) if np.any(np.abs(y) > 0.01) else 1
    return y * target / max(r, 1e-6)


lines, checks = [], []
section_tr = {s["from"]: s.get("transpose", 0) for s in song["sections"]}
KEY = song.get("key", 0)
V = song["voices"]
for g in song["groups"]:
    starts = g.get("repeat", [0])
    for li, line in enumerate(g["lines"]):
        renders = {}
        for rep in starts:
            bar = rep + line["bar"]
            tr = KEY + (section_tr.get(rep, 0) if "repeat" in g else 0)
            if tr not in renders:
                lead, words, text = sing(line["notes"], V[g["singer"]], tr)
                kids = [(k, sing(line["notes"], V[k], tr)[0]) for k in g.get("kids", [])]
                renders[tr] = (rms_norm(lead), words, text, [(k, rms_norm(y)) for k, y in kids])
                if CHECK:
                    heard = " ".join(w["text"] for w in [{"text": s["text"]} for s in transcribe(renders[tr][0], KSR)["segments"]]).strip()
                    a, b = set(map(norm, text.split())), set(map(norm, heard.split()))
                    score = len(a & b) / max(1, len(a))
                    checks.append(score)
                    print(f"  {g['id']}:{li} {score:4.0%}  sung: {text!r}\n{'':14}heard: {heard!r}", flush=True)
            lead, words, text, kids = renders[tr]
            t = bar * BAR - PRE
            place(lead_bus, lead, t, 1.0)
            for n, (k, y) in enumerate(kids):
                place(lead_bus, y, t + 0.012 * (n + 1), 0.5, pan=(-0.45, 0.45)[n % 2])
            lines.append({
                "id": f"{g['id']}{li}@{bar}", "group": g["id"], "kind": "sung", "speaker": g["singer"],
                "kids": bool(g.get("kids")), "text": text, "bar": bar,
                "start": round(bar * BAR + words[0]["s"], 3), "end": round(bar * BAR + words[-1]["e"], 3),
                "words": [{"w": w["w"], "s": round(bar * BAR + w["s"], 3), "e": round(bar * BAR + w["e"], 3)} for w in words],
            })
            print(f"{g['id']:8s} bar {bar:5.2f}  {text}", flush=True)

for s in song["spoken"]:
    y, words = spoken(s["text"], V[s["speaker"]])
    y = rms_norm(y, 0.13 if s["speaker"] != "whisper" else 0.09)
    t = s["bar"] * BAR
    place(fx_bus, y, t, 1.0, pan=0.0)
    lines.append({
        "id": s["id"], "group": "spoken", "kind": "spoken", "speaker": s["speaker"], "text": s["text"], "bar": s["bar"],
        "start": round(t + (words[0]["s"] if words else 0), 3), "end": round(t + (words[-1]["e"] if words else len(y) / KSR), 3),
        "words": [{"w": w["w"], "s": round(t + w["s"], 3), "e": round(t + w["e"], 3)} for w in words],
    })
    print(f"spoken   bar {s['bar']:5.2f}  [{s['speaker']}] {s['text']}", flush=True)

# tame vocoder hiss above ~7 kHz, then light plate reverb on the sung bus
from scipy.signal import butter, sosfiltfilt  # noqa: E402
_sos = butter(4, 7000, 'low', fs=SR, output='sos')
lead_bus = sosfiltfilt(_sos, lead_bus, axis=0)
rng = np.random.default_rng(3)
ir_t = np.arange(int(1.4 * SR)) / SR
ir = rng.standard_normal((len(ir_t), 2)) * np.exp(-ir_t * 4.2)[:, None]
ir[: int(0.012 * SR)] = 0
wet = np.stack([fftconvolve(lead_bus[:, c], ir[:, c])[:N] for c in (0, 1)], axis=1)
wet *= 0.12 * np.max(np.abs(lead_bus)) / max(np.max(np.abs(wet)), 1e-9)
fxw = np.stack([fftconvolve(fx_bus[:, c], ir[:, c] * 0.5)[:N] for c in (0, 1)], axis=1)
fxw *= 0.08 * np.max(np.abs(fx_bus)) / max(np.max(np.abs(fxw)), 1e-9)
mix = np.nan_to_num(lead_bus + wet + fx_bus + fxw)
assert np.sqrt(np.mean(mix ** 2)) < 0.5 * np.max(np.abs(mix)), 'vocal mix looks like noise'
mix = mix / max(np.max(np.abs(mix)), 1e-6) * 0.9
(ROOT / "public/moon").mkdir(parents=True, exist_ok=True)
raw = ROOT / "public/moon/vocals_raw.wav"
sf.write(raw, mix[: int((TOTAL + 1) * SR)].astype(np.float32), SR, subtype="FLOAT")
# vocal polish: low cut, less boxiness, presence, gentle de-ess and compression, light doubling, limiter
import subprocess  # noqa: E402

subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(raw), "-af",
                "highpass=f=120,equalizer=f=280:t=q:w=1.2:g=-2.5,equalizer=f=3200:t=q:w=1.0:g=2,"
                "deesser=i=0.35,acompressor=threshold=0.12:ratio=2.5:attack=10:release=140:makeup=1.4,"
                "chorus=0.8:0.85:28|41:0.22|0.18:0.25|0.33:1.2|1.8,alimiter=limit=0.9",
                "-c:a", "pcm_s16le", str(ROOT / "public/moon/vocals.wav")], check=True)
raw.unlink()

lines.sort(key=lambda l: l["start"])
timeline = {
    "title": song["title"], "bpm": song["bpm"], "beat": BEAT, "bar": BAR, "total": round(TOTAL, 3), "fps": 30,
    "oldToNew": song.get("old_to_new_bars"),
    "sections": [{**s, "start": round(s["from"] * BAR, 3), "end": round(s["to"] * BAR, 3)} for s in song["sections"]],
    "lines": lines,
}
(ROOT / "src/moon").mkdir(parents=True, exist_ok=True)
(ROOT / "src/moon/timeline.json").write_text(json.dumps(timeline, indent=1, ensure_ascii=False))
if checks:
    print(f"intelligibility (Whisper word match on sung lines): mean {np.mean(checks):.0%}, min {np.min(checks):.0%}")
print(f"vocals + timeline written ({TOTAL:.1f}s)")
