"""Find and repair single broken frames (tiled/blank browser captures) in a rendered MP4.

A broken frame differs hugely from BOTH neighbours, while a real camera cut only jumps once.
Usage: python3 fix_glitch_frames.py in.mp4 out.mp4      (scan + repair, keeps audio)
       python3 fix_glitch_frames.py in.mp4 --scan        (report only)
Broken frames are replaced by the previous frame (invisible at 30 fps). If more than ~5 in a
20-second stretch, re-render that stretch with --concurrency=1 instead of patching.
"""
import subprocess, sys
import numpy as np

src = sys.argv[1]
probe = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', src], capture_output=True, text=True).stdout.strip().split(',')
W, H = int(probe[0]), int(probe[1])
w, h = (192, 108) if W >= H else (108, 192)

def scan(path):
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', path, '-vf', f'scale={w}:{h}', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True).stdout
    a = np.frombuffer(raw, np.uint8).reshape(-1, h, w).astype(float)
    d = np.abs(np.diff(a, axis=0)).mean(axis=(1, 2))
    big = set(i + 1 for i in range(len(d)) if d[i] > 35)
    runs = []
    for p in sorted(big):
        if p - 1 in big:
            continue
        q = p
        while q + 1 in big:
            q += 1
        if q > p:
            runs.append((p, q - 1))
    return runs, len(a)

runs, n = scan(src)
print(f'{n} frames, broken runs: {runs}')
if len(sys.argv) < 3 or sys.argv[2] == '--scan':
    sys.exit()
dst = sys.argv[2]
if not runs:
    subprocess.run(['cp', src, dst], check=True); sys.exit()
parts, cur = [], '[0:v]'
for k, (s, e) in enumerate(runs):
    parts.append(f'{cur}split[a{k}][b{k}];[a{k}][b{k}]freezeframes=first={s}:last={e}:replace={s - 1}[v{k}]')
    cur = f'[v{k}]'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', src, '-filter_complex', ';'.join(parts), '-map', cur, '-map', '0:a?', '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', dst], check=True)
print('after repair:', scan(dst)[0])
