"""Paint out the black panel-number box (top-left) of each upscaled panel with OpenCV inpainting.
Idempotent: reads assets/comic/up/pN.jpg (raw upscale), writes public/bos/panels/pN.jpg."""
import pathlib
import cv2
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parents[2]
BOX = {1: (222, 214), 2: (200, 214), 3: (210, 214), 4: (210, 214), 5: (210, 214), 6: (200, 214)}
for n, (bw, bh) in BOX.items():
    im = cv2.imread(str(ROOT / f"assets/comic/up/p{n}.jpg"))
    mask = np.zeros(im.shape[:2], np.uint8)
    mask[: bh + 12, : bw + 12] = 255
    small = cv2.resize(im, None, fx=0.25, fy=0.25, interpolation=cv2.INTER_AREA)
    sm = cv2.resize(mask, (small.shape[1], small.shape[0]), interpolation=cv2.INTER_NEAREST)
    fill = cv2.inpaint(small, sm, 9, cv2.INPAINT_TELEA)
    fill = cv2.GaussianBlur(cv2.resize(fill, (im.shape[1], im.shape[0]), interpolation=cv2.INTER_CUBIC), (0, 0), 6)
    soft = cv2.GaussianBlur(mask, (0, 0), 10)[..., None] / 255.0
    out = (im * (1 - soft) + fill * soft).astype(np.uint8)
    cv2.imwrite(str(ROOT / f"public/bos/panels/p{n}.jpg"), out, [cv2.IMWRITE_JPEG_QUALITY, 90])
    print("cleaned", n)
