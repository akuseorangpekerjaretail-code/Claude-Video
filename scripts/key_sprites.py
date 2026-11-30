"""Cut Gemini character sprites out of their flat key-colour background and
fit backgrounds to 1920x1080.

assets/raw/<sprite>.png  -> public/sprites/<sprite>.png (transparent, trimmed)
assets/raw/<bg>.png      -> public/images/<bg>.jpg      (1920x1080)
"""
import json
import pathlib

import numpy as np
from PIL import Image, ImageFilter

ROOT = pathlib.Path(__file__).resolve().parent.parent
RAW = ROOT / "assets/raw"
art = json.loads((ROOT / "story/art.json").read_text())


def key_out(img: Image.Image) -> Image.Image:
    rgb = np.asarray(img.convert("RGB")).astype(np.float32)
    h, w, _ = rgb.shape
    # Sample the real background colour from the four corner patches.
    s = max(4, min(h, w) // 40)
    corners = np.concatenate([rgb[:s, :s], rgb[:s, -s:], rgb[-s:, :s], rgb[-s:, -s:]]).reshape(-1, 3)
    key = np.median(corners, axis=0)
    dist = np.linalg.norm(rgb - key, axis=2)
    alpha = np.clip((dist - 55.0) / (130.0 - 55.0), 0.0, 1.0)

    # Despill on edge pixels: pull the key's dominant channels toward the others.
    edge = alpha < 0.999
    if key[1] > key[0] and key[1] > key[2]:  # green key
        cap = np.maximum(rgb[..., 0], rgb[..., 2])
        rgb[..., 1] = np.where(edge, np.minimum(rgb[..., 1], cap), rgb[..., 1])
    else:  # magenta key
        cap = rgb[..., 1] + 25
        rgb[..., 0] = np.where(edge, np.minimum(rgb[..., 0], np.maximum(cap, rgb[..., 2] * 0.9)), rgb[..., 0])
        rgb[..., 2] = np.where(edge, np.minimum(rgb[..., 2], np.maximum(cap, rgb[..., 0])), rgb[..., 2])

    a = Image.fromarray((alpha * 255).astype(np.uint8))
    a = a.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    out = Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8)).convert("RGBA")
    out.putalpha(a)
    bbox = a.point(lambda v: 255 if v > 8 else 0).getbbox()
    if bbox:
        pad = 12
        bbox = (max(0, bbox[0] - pad), max(0, bbox[1] - pad), min(w, bbox[2] + pad), min(h, bbox[3] + pad))
        out = out.crop(bbox)
    return out


def cover(img: Image.Image, size=(1920, 1080)) -> Image.Image:
    img = img.convert("RGB")
    scale = max(size[0] / img.width, size[1] / img.height)
    img = img.resize((round(img.width * scale), round(img.height * scale)), Image.LANCZOS)
    x = (img.width - size[0]) // 2
    y = (img.height - size[1]) // 2
    return img.crop((x, y, x + size[0], y + size[1]))


(ROOT / "public/sprites").mkdir(parents=True, exist_ok=True)
(ROOT / "public/images").mkdir(parents=True, exist_ok=True)
for s in art["sprites"]:
    src = RAW / f"{s['id']}.png"
    if src.exists():
        key_out(Image.open(src)).save(ROOT / f"public/sprites/{s['id']}.png")
        print("sprite", s["id"])
for b in art["backgrounds"]:
    src = RAW / f"{b['id']}.png"
    if src.exists():
        cover(Image.open(src)).save(ROOT / f"public/images/{b['id']}.jpg", quality=92)
        print("background", b["id"])
