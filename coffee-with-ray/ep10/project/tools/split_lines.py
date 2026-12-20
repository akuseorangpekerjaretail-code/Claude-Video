"""Cut downloaded TTS batch MP3s into one file per line, then build src/voice.json
(durations + per-frame mouth envelope for lip sync).

Usage (from project dir):
  python3 split_lines.py batches.json public/audio/raw   # raw dir holds chunk0.mp3, chunk1.mp3, ... in batch order
Writes public/audio/line_XX.mp3 and src/voice.json. Stops if a batch's gap count does not match its line count.
"""
import json, re, subprocess, sys
import numpy as np

FPS = 30
batches = json.load(open(sys.argv[1]))
raw = sys.argv[2]
out_dir = 'public/audio'
dur = {}
for k, c in enumerate(batches):
    f = f'{raw}/chunk{k}.mp3'
    total = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
    log = subprocess.run(['ffmpeg', '-i', f, '-af', 'silencedetect=noise=-40dB:d=1.0', '-f', 'null', '-'], capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', log)]
    en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]
    pairs = list(zip(st, en))
    cur = 0.0
    if pairs and pairs[0][0] < 0.05:
        cur = pairs[0][1]; pairs = pairs[1:]
    segs = []
    for s, e in pairs:
        segs.append((cur, s)); cur = e
    if cur < total - 0.15:
        segs.append((cur, total))
    n = len(c['lines'])
    print(f'batch {k}: expected {n} lines, found {len(segs)}')
    if len(segs) != n:
        sys.exit(f'Mismatch in batch {k}: listen to {f} and adjust silencedetect threshold or re-generate that batch')
    for li, (a, b) in zip(c['lines'], segs):
        a = max(0, a - 0.03); b = min(total, b + 0.08)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f, '-ss', f'{a:.3f}', '-to', f'{b:.3f}', '-c:a', 'libmp3lame', '-q:a', '2', f'{out_dir}/line_{li:02d}.mp3'], check=True)
        dur[str(li)] = round(b - a, 3)

env = {}
for k in dur:
    pcm = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f'{out_dir}/line_{int(k):02d}.mp3', '-ac', '1', '-ar', '24000', '-f', 's16le', '-'], capture_output=True).stdout
    a = np.frombuffer(pcm, np.int16).astype(float) / 32768
    hop = 24000 // FPS
    n = int(np.ceil(len(a) / hop))
    rms = np.array([np.sqrt(np.mean(a[i * hop:(i + 1) * hop] ** 2)) if len(a[i * hop:(i + 1) * hop]) else 0 for i in range(n)])
    peak = np.percentile(rms, 95) or 1
    env[k] = [round(float(x), 2) for x in np.clip((rms - 0.012) / (peak - 0.012), 0, 1)]
json.dump({'dur': dur, 'env': env}, open('src/voice.json', 'w'))
print('wrote src/voice.json for', len(dur), 'lines')
