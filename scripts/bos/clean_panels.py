"""Paint out the black panel-number box (top-left) of each upscaled panel with OpenCV inpainting.
Usage: python3 scripts/bos/clean_panels.py [UP_DIR] [OUT_DIR] [BOX_PX]
Idempotent: reads UP_DIR/pN.jpg (raw upscale, default assets/comic/up), writes OUT_DIR/pN.jpg (default public/bos/panels).
BOX_PX: one square box size for every panel (default: per-panel sizes measured for the first comic)."""
import pathlib
import sys
import cv2
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parents[2]
UP = ROOT / (sys.argv[1] if len(sys.argv) > 1 else "assets/comic/up")
OUT = ROOT / (sys.argv[2] if len(sys.argv) > 2 else "public/bos/panels")
OUT.mkdir(parents=True, exist_ok=True)
BOX = {1: (222, 214), 2: (200, 214), 3: (210, 214), 4: (210, 214), 5: (210, 214), 6: (200, 214)}
if len(sys.argv) > 3:
    BOX = {n: (int(sys.argv[3]),) * 2 for n in BOX}
for n, (bw, bh) in BOX.items():
    im = cv2.imread(str(UP / f"p{n}.jpg"))
    mask = np.zeros(im.shape[:2], np.uint8)
    mask[: bh + 12, : bw + 12] = 255
    small = cv2.resize(im, None, fx=0.25, fy=0.25, interpolation=cv2.INTER_AREA)
    sm = cv2.resize(mask, (small.shape[1], small.shape[0]), interpolation=cv2.INTER_NEAREST)
    fill = cv2.inpaint(small, sm, 9, cv2.INPAINT_TELEA)
    fill = cv2.GaussianBlur(cv2.resize(fill, (im.shape[1], im.shape[0]), interpolation=cv2.INTER_CUBIC), (0, 0), 6)
    soft = cv2.GaussianBlur(mask, (0, 0), 10)[..., None] / 255.0
    out = (im * (1 - soft) + fill * soft).astype(np.uint8)
    cv2.imwrite(str(OUT / f"p{n}.jpg"), out, [cv2.IMWRITE_JPEG_QUALITY, 90])
    print("cleaned", n)
