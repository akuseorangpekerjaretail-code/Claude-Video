"""Upscale comic panels 4x with Real-ESRGAN anime (free, CPU) via spandrel.
Reads assets/comic/p1..p6.png, writes assets/comic/up/p1..p6.jpg (then run clean_panels.py)."""
import pathlib
import numpy as np
import torch
from PIL import Image
from spandrel import ModelLoader

ROOT = pathlib.Path(__file__).resolve().parents[2]
out = ROOT / "assets/comic/up"
out.mkdir(parents=True, exist_ok=True)
model = ModelLoader().load_from_file(str(ROOT / "assets/esrgan/anime6B.pth")).eval()
torch.set_num_threads(max(1, torch.get_num_threads()))
for n in range(1, 7):
    img = Image.open(ROOT / f"assets/comic/p{n}.png").convert("RGB")
    x = torch.from_numpy(np.asarray(img)).permute(2, 0, 1).float().div(255)[None]
    with torch.inference_mode():
        y = model(x).clamp(0, 1)[0].permute(1, 2, 0).mul(255).round().byte().numpy()
    Image.fromarray(y).save(out / f"p{n}.jpg", quality=92)
    print(n, y.shape)
