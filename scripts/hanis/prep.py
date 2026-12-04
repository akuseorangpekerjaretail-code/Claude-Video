"""Cut Hanis out of the character sheet: crop → Real-ESRGAN anime 4x (free, CPU) → remove white bg
(each drawing kept exactly as drawn) + background plates cut from the comic panels. Writes RGBA PNGs to public/hanis/.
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


def up16(img):
    """two Real-ESRGAN passes (4x → 16x) then downscale by 2: crisp lines for big close-ups."""
    a = up4(img)
    b = up4(Image.fromarray(a))
    return cv2.resize(b, (b.shape[1] // 2, b.shape[0] // 2), interpolation=cv2.INTER_AREA)


# Hanis exactly as drawn on the sheet (no face swap): two poses + expression cells
SHEET = {
    "pose-rack": (232, 812, 372, 1024),   # organizing clothing rack
    "pose-fold": (106, 810, 224, 1024),   # holding folded clothes
}
for k, (c, row) in EXPR.items():
    if k == "surprised":
        continue
    cx = 70 + c * 111
    y0 = 478 if row == 0 else 634
    SHEET[f"cell-{k}"] = (cx - 48, y0 - 3, cx + 48, y0 + 124)
for name, box in SHEET.items():
    rgba = cutout(up16(sheet.crop(box)))
    if name == "pose-rack":  # drop the neighbouring pose's arm at the right edge
        rgba[:, int(rgba.shape[1] * 0.87):, 3] = 0
    Image.fromarray(rgba).save(OUT / f"{name}.png")
    print(name, rgba.shape)

# background plates from the Butik Series comic art ("Traffic Dalam Lif" panel 1: shirt rack + jeans shelf)
panel = Image.open(ROOT / "public/lewat/panels/p1.jpg").convert("RGB")
panel.crop((1130, 720, 1984, 1200)).save(OUT / "bg-wide.jpg", quality=92)
panel.crop((1190, 700, 1580, 1394)).save(OUT / "bg-tall.jpg", quality=92)
