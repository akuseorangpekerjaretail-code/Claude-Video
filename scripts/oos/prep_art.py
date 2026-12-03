"""Out of Stock: clean and upscale the comic page the characters come from.

assets/raw/comic.png (1024x1536 comic page)
  1. paint out the Malay speech bubbles, caption boxes and panel numbers (OpenCV inpaint)
  2. upscale 4x with Real-ESRGAN x4plus anime 6B, run locally on the CPU in tiles
  -> public/oos/comic4x.jpg (4096x6144), the source every camera shot crops from

Usage: python3 scripts/oos/prep_art.py
"""
import pathlib
import urllib.request

import cv2
import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F

ROOT = pathlib.Path(__file__).resolve().parents[2]
SRC = ROOT / "assets/raw/comic.png"
OUT = ROOT / "public/oos"
OUT.mkdir(parents=True, exist_ok=True)
WEIGHTS = ROOT / "assets/RealESRGAN_x4plus_anime_6B.pth"
URL = "https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.2.4/RealESRGAN_x4plus_anime_6B.pth"

# Text areas on the 1024x1536 page: (x0, y0, x1, y1), ellipse=True for round bubbles.
TEXT = [
    # panel numbers
    (6, 6, 62, 60, False), (513, 6, 568, 60, False), (6, 513, 62, 567, False),
    (513, 513, 568, 567, False), (6, 1020, 62, 1084, False), (513, 1020, 568, 1084, False),
    # panel 1 thought bubble and its trail
    (26, 58, 204, 192, True), (140, 180, 186, 214, True),
    # panel 2 caption, KOFF, bubble
    (580, 18, 930, 90, False), (696, 116, 764, 194, False), (760, 102, 893, 212, True),
    # panel 3 caption, bubble
    (72, 522, 430, 611, False), (178, 632, 322, 730, True),
    # panel 4 bubble
    (704, 532, 868, 708, True),
    # panel 5 bubble
    (68, 1048, 194, 1128, True),
    # panel 6 caption, two bubbles
    (574, 1032, 828, 1078, False), (626, 1078, 784, 1174, True), (902, 1058, 992, 1124, True),
]


PANELS = [(10, 10, 501, 503), (517, 10, 1014, 503), (10, 517, 501, 1008),
          (517, 517, 1014, 1008), (10, 1024, 501, 1528), (517, 1024, 1014, 1528)]
TAILS = [(830, 196, 866, 222), (186, 712, 214, 742), (728, 676, 756, 704),
         (650, 1150, 690, 1190), (740, 1160, 770, 1186), (172, 1100, 200, 1132), (40, 1084, 72, 1104)]


def clean(img: np.ndarray) -> np.ndarray:
    """Fill text areas with a soft bokeh of their own panel, so they read as out-of-focus shop."""
    mask = np.zeros(img.shape[:2], np.uint8)
    for x0, y0, x1, y1, ell in TEXT:
        if ell:
            cv2.ellipse(mask, ((x0 + x1) // 2, (y0 + y1) // 2), ((x1 - x0) // 2 + 9, (y1 - y0) // 2 + 9), 0, 0, 360, 255, -1)
        else:
            cv2.rectangle(mask, (x0 - 6, y0 - 6), (x1 + 6, y1 + 6), 255, -1)
    for x0, y0, x1, y1 in TAILS:
        cv2.rectangle(mask, (x0, y0), (x1, y1), 255, -1)
    out = img.astype(np.float32)
    rng = np.random.default_rng(7)
    for x0, y0, x1, y1 in PANELS:
        m = mask[y0:y1, x0:x1] > 0
        if not m.any():
            continue
        patch = out[y0:y1, x0:x1]
        valid = (~m).astype(np.float32)
        fill = np.zeros_like(patch)
        for sig in (40, 18, 8):  # coarse to fine, each pass refines near the hole edge
            num = cv2.GaussianBlur(patch * valid[..., None], (0, 0), sig)
            den = cv2.GaussianBlur(valid, (0, 0), sig)[..., None]
            est = num / np.maximum(den, 1e-4)
            fill = np.where(den > 0.02, est, fill) if sig != 40 else est
        fill += rng.normal(0, 3.0, fill.shape)  # match the page's grain
        # wide feather: the fill fades into the real background instead of leaving a hard blob edge
        grown = cv2.dilate(m.astype(np.uint8), np.ones((15, 15), np.uint8)).astype(np.float32)
        soft = cv2.GaussianBlur(grown, (0, 0), 9)[..., None]
        soft = np.maximum(soft, m[..., None].astype(np.float32))
        out[y0:y1, x0:x1] = patch * (1 - soft) + fill * soft
    return np.clip(out, 0, 255).astype(np.uint8)


# ---------------------------------------------------------------- RRDBNet (Real-ESRGAN generator)
class RDB(nn.Module):
    def __init__(self, nf=64, gc=32):
        super().__init__()
        self.conv1 = nn.Conv2d(nf, gc, 3, 1, 1)
        self.conv2 = nn.Conv2d(nf + gc, gc, 3, 1, 1)
        self.conv3 = nn.Conv2d(nf + 2 * gc, gc, 3, 1, 1)
        self.conv4 = nn.Conv2d(nf + 3 * gc, gc, 3, 1, 1)
        self.conv5 = nn.Conv2d(nf + 4 * gc, nf, 3, 1, 1)
        self.lrelu = nn.LeakyReLU(0.2, True)

    def forward(self, x):
        x1 = self.lrelu(self.conv1(x))
        x2 = self.lrelu(self.conv2(torch.cat((x, x1), 1)))
        x3 = self.lrelu(self.conv3(torch.cat((x, x1, x2), 1)))
        x4 = self.lrelu(self.conv4(torch.cat((x, x1, x2, x3), 1)))
        return self.conv5(torch.cat((x, x1, x2, x3, x4), 1)) * 0.2 + x


class RRDB(nn.Module):
    def __init__(self, nf=64):
        super().__init__()
        self.rdb1, self.rdb2, self.rdb3 = RDB(nf), RDB(nf), RDB(nf)

    def forward(self, x):
        return self.rdb3(self.rdb2(self.rdb1(x))) * 0.2 + x


class RRDBNet(nn.Module):
    def __init__(self, nb=6, nf=64):
        super().__init__()
        self.conv_first = nn.Conv2d(3, nf, 3, 1, 1)
        self.body = nn.Sequential(*[RRDB(nf) for _ in range(nb)])
        self.conv_body = nn.Conv2d(nf, nf, 3, 1, 1)
        self.conv_up1 = nn.Conv2d(nf, nf, 3, 1, 1)
        self.conv_up2 = nn.Conv2d(nf, nf, 3, 1, 1)
        self.conv_hr = nn.Conv2d(nf, nf, 3, 1, 1)
        self.conv_last = nn.Conv2d(nf, 3, 3, 1, 1)
        self.lrelu = nn.LeakyReLU(0.2, True)

    def forward(self, x):
        f = self.conv_first(x)
        f = f + self.conv_body(self.body(f))
        f = self.lrelu(self.conv_up1(F.interpolate(f, scale_factor=2, mode="nearest")))
        f = self.lrelu(self.conv_up2(F.interpolate(f, scale_factor=2, mode="nearest")))
        return self.conv_last(self.lrelu(self.conv_hr(f)))


def upscale(img: np.ndarray, tile=256, pad=12) -> np.ndarray:
    if not WEIGHTS.exists():
        urllib.request.urlretrieve(URL, WEIGHTS)
    net = RRDBNet()
    sd = torch.load(WEIGHTS, map_location="cpu")
    net.load_state_dict(sd.get("params_ema", sd.get("params", sd)), strict=True)
    net.eval()
    torch.set_num_threads(max(1, torch.get_num_threads()))
    x = torch.from_numpy(img[:, :, ::-1].copy()).permute(2, 0, 1).float().div(255).unsqueeze(0)
    _, _, h, w = x.shape
    out = torch.zeros(1, 3, h * 4, w * 4)
    tiles = [(ty, tx) for ty in range(0, h, tile) for tx in range(0, w, tile)]
    with torch.inference_mode():
        for i, (ty, tx) in enumerate(tiles):
            y0, x0 = max(ty - pad, 0), max(tx - pad, 0)
            y1, x1 = min(ty + tile + pad, h), min(tx + tile + pad, w)
            o = net(x[:, :, y0:y1, x0:x1])
            oy, ox = (ty - y0) * 4, (tx - x0) * 4
            th, tw = min(tile, h - ty) * 4, min(tile, w - tx) * 4
            out[:, :, ty * 4:ty * 4 + th, tx * 4:tx * 4 + tw] = o[:, :, oy:oy + th, ox:ox + tw]
            print(f"tile {i + 1}/{len(tiles)}", flush=True)
    res = out.squeeze(0).clamp(0, 1).mul(255).round().byte().permute(1, 2, 0).numpy()
    return res[:, :, ::-1]


if __name__ == "__main__":
    page = cv2.imread(str(SRC))
    cleaned = clean(page)
    cv2.imwrite(str(OUT / "comic_clean.png"), cleaned)
    big = upscale(cleaned)
    cv2.imwrite(str(OUT / "comic4x.jpg"), big, [cv2.IMWRITE_JPEG_QUALITY, 93])
    print("art done:", big.shape)
