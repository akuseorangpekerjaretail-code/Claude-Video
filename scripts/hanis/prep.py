"""Cut Hanis out of the character sheet: crop → Real-ESRGAN anime 4x (free, CPU) → remove white bg
→ face-swap expression faces onto the body poses. Writes RGBA PNGs to public/hanis/.
Usage: python3 scripts/hanis/prep.py"""
import pathlib
import cv2
import numpy as np
import torch
from PIL import Image
from scipy import ndimage
from spandrel import ModelLoader

ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = ROOT / "public/hanis"
OUT.mkdir(parents=True, exist_ok=True)
sheet = Image.open(ROOT / "assets/hanis/sheet.jpg").convert("RGB")
model = ModelLoader().load_from_file(str(ROOT / "assets/esrgan/anime6B.pth")).eval()

CROPS = {  # sheet pixel boxes
    "pose": (106, 810, 224, 1024),      # holding folded clothes
    "half": (730, 14, 995, 210),        # half body
}
EXPR = {"happy": (0, 0), "sweet": (1, 0), "laugh": (2, 0), "surprised": (6, 0), "relieved": (2, 1)}


def up4(img):
    x = torch.from_numpy(np.asarray(img)).permute(2, 0, 1).float().div(255)[None]
    with torch.inference_mode():
        y = model(x).clamp(0, 1)[0].permute(1, 2, 0).mul(255).round().byte().numpy()
    return y


def cutout(a):
    """alpha = everything except near-white regions touching the border; keep largest blob."""
    white = a.min(axis=2) > 228
    lab, _ = ndimage.label(white)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(border))
    fg = ~bg
    lab2, n = ndimage.label(fg)
    if n > 1:
        sizes = ndimage.sum(fg, lab2, range(1, n + 1))
        fg = lab2 == (1 + int(np.argmax(sizes)))
    fg = ndimage.binary_fill_holes(fg) & ~(bg)
    alpha = cv2.GaussianBlur(cv2.erode(fg.astype(np.uint8) * 255, np.ones((3, 3), np.uint8)), (5, 5), 0)
    return np.dstack([a, alpha])


def face_mask(a, y_max_frac=0.6):
    """filled skin oval of the (topmost) face."""
    r, g, b = [a[..., i].astype(int) for i in range(3)]
    skin = (r > 190) & (g > 150) & (b > 110) & (r - b > 25) & (r < 256)
    skin[int(a.shape[0] * y_max_frac):] = False
    lab, n = ndimage.label(skin)
    sizes = ndimage.sum(skin, lab, range(1, n + 1))
    m = lab == (1 + int(np.argmax(sizes)))
    m = ndimage.binary_closing(m, iterations=6)
    return ndimage.binary_fill_holes(m)


def swap(body, face_src, body_face_frac):
    """paste face_src's face oval onto body's face oval (bbox fit)."""
    bm = face_mask(body, body_face_frac)
    fm = face_mask(face_src, 0.75)
    ys, xs = np.where(bm); y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
    fy, fx = np.where(fm); fy0, fy1, fx0, fx1 = fy.min(), fy.max(), fx.min(), fx.max()
    src = face_src[fy0:fy1 + 1, fx0:fx1 + 1]
    sm = fm[fy0:fy1 + 1, fx0:fx1 + 1].astype(np.uint8) * 255
    w, h = x1 - x0 + 1, y1 - y0 + 1
    src = cv2.resize(src, (w, h), interpolation=cv2.INTER_AREA)
    sm = cv2.resize(sm, (w, h), interpolation=cv2.INTER_AREA)
    region = (bm[y0:y1 + 1, x0:x1 + 1].astype(np.uint8) * 255) | sm
    region = cv2.GaussianBlur(cv2.dilate(region, np.ones((5, 5), np.uint8)), (7, 7), 0).astype(float) / 255
    region = np.minimum(region, cv2.GaussianBlur(sm, (5, 5), 0).astype(float) / 255 + (bm[y0:y1 + 1, x0:x1 + 1] * 0))
    out = body.copy()
    patch = out[y0:y1 + 1, x0:x1 + 1, :3].astype(float)
    out[y0:y1 + 1, x0:x1 + 1, :3] = (patch * (1 - region[..., None]) + src * region[..., None]).astype(np.uint8)
    return out


exprs = {}
for k, (c, row) in EXPR.items():
    cx = 70 + c * 111
    y0 = 478 if row == 0 else 634
    exprs[k] = up4(sheet.crop((cx - 52, y0, cx + 52, y0 + 126)))
    Image.fromarray(exprs[k]).save(OUT / f"expr-{k}.png")

for name, box in CROPS.items():
    base = up4(sheet.crop(box))
    rgba = cutout(base)
    frac = 0.3 if name == "pose" else 0.75
    Image.fromarray(rgba).save(OUT / f"{name}.png")
    for k, e in exprs.items():
        Image.fromarray(swap(rgba, e, frac)).save(OUT / f"{name}-{k}.png")
    print(name, rgba.shape)
