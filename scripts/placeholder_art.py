"""Draws simple stand-in sprites/backgrounds for any art Gemini has not made yet,
so the animation can be previewed. Never overwrites real art. Writes the list of
stand-ins to public/PLACEHOLDERS.txt (empty when all art is real)."""
import json
import math
import pathlib

from PIL import Image, ImageDraw, ImageFilter

ROOT = pathlib.Path(__file__).resolve().parent.parent
art = json.loads((ROOT / "story/art.json").read_text())
made = []

COLORS = {
    "saturn": ((255, 226, 150), (222, 160, 80)), "mars": ((236, 120, 80), (170, 60, 40)),
    "jupiter": ((240, 205, 160), (196, 130, 80)), "earth": ((90, 160, 240), (60, 170, 110)),
}
BGS = {
    "bg_night": ((14, 8, 48), (60, 30, 120)), "bg_morning": ((70, 40, 110), (250, 180, 140)),
    "bg_mars": ((40, 14, 30), (150, 70, 50)), "bg_jupiter": ((40, 24, 50), (170, 130, 90)),
    "bg_earth": ((8, 24, 60), (40, 110, 150)), "bg_comet": ((30, 14, 70), (190, 110, 190)),
}


def face(d, cx, cy, r, mood):
    ink = (59, 35, 83)
    for sx in (-1, 1):
        ex, ey = cx + sx * r * 0.32, cy - r * 0.08
        if mood == "sneeze":
            d.arc([ex - r * .1, ey - r * .05, ex + r * .1, ey + r * .08], 200, 340, fill=ink, width=8)
        elif mood == "sad":
            d.arc([ex - r * .1, ey - r * .1, ex + r * .1, ey + r * .1], 20, 160, fill=ink, width=8)
        else:
            d.ellipse([ex - r * .09, ey - r * .11, ex + r * .09, ey + r * .11], fill=ink)
            d.ellipse([ex - r * .02, ey - r * .08, ex + r * .05, ey - r * .01], fill="white")
        d.ellipse([ex - r * .12 + sx * r * .08, cy + r * .12, ex + r * .12 + sx * r * .08, cy + r * .26], fill=(255, 143, 154))
    my = cy + r * 0.28
    if mood in ("surprised", "sneeze"):
        d.ellipse([cx - r * .1, my - r * .08, cx + r * .1, my + r * .14], fill=ink)
    elif mood == "sad":
        d.arc([cx - r * .18, my, cx + r * .18, my + r * .2], 200, 340, fill=ink, width=8)
    else:
        d.arc([cx - r * .2, my - r * .15, cx + r * .2, my + r * .1], 20, 160, fill=ink, width=9)


def planet(kind, mood):
    s = 600
    im = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    c1, c2 = COLORS[kind]
    cx = cy = s / 2
    r = 250
    for k in range(r, 0, -2):
        f = k / r
        col = tuple(int(c1[j] * (1 - f) + c2[j] * f) for j in range(3))
        d.ellipse([cx - k - (r - k) * .25, cy - k - (r - k) * .3, cx + k - (r - k) * .25, cy + k - (r - k) * .3], fill=col)
    if kind in ("saturn", "jupiter"):
        for yy in (-0.35, 0.05, 0.4):
            d.arc([cx - r, cy + yy * r - 30, cx + r, cy + yy * r + 30], 0, 180, fill=c2 + (120,), width=10)
    if kind == "jupiter":
        d.ellipse([cx + r * .15, cy + r * .3, cx + r * .55, cy + r * .5], fill=(200, 70, 50))
    if kind == "earth":
        for (ax, ay, ar) in ((-0.4, -0.2, 0.3), (0.3, 0.3, 0.25), (0.2, -0.45, 0.18)):
            d.ellipse([cx + ax * r - ar * r, cy + ay * r - ar * r * .7, cx + ax * r + ar * r, cy + ay * r + ar * r * .7], fill=(70, 180, 100))
    face(d, cx, cy, r, mood)
    return im


def comet(mood):
    w, h = 900, 520
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    hx, hy, r = 650, 260, 130
    for k in range(60):
        f = k / 60
        x = hx - f * 600
        rr = r * (1 - f) * 0.9
        col = (180 + int(60 * f), 210 - int(40 * f), 255, int(200 * (1 - f)))
        d.ellipse([x - rr, hy - rr + math.sin(f * 6) * 20, x + rr, hy + rr + math.sin(f * 6) * 20], fill=col)
    im = im.filter(ImageFilter.GaussianBlur(6))
    d = ImageDraw.Draw(im)
    d.ellipse([hx - r, hy - r, hx + r, hy + r], fill=(225, 240, 255, 255))
    face(d, hx, hy, r, "sad" if mood == "sorry" else "happy")
    return im


(ROOT / "public/sprites").mkdir(parents=True, exist_ok=True)
(ROOT / "public/images").mkdir(parents=True, exist_ok=True)
for s in art["sprites"]:
    out = ROOT / f"public/sprites/{s['id']}.png"
    if out.exists():
        continue
    sid = s["id"]
    if sid.startswith("comet"):
        img = comet("sorry" if "sorry" in sid else "happy")
    else:
        kind = sid.split("_")[0]
        mood = {"saturn_surprised": "surprised", "saturn_sad": "sad", "mars_sneeze": "sneeze"}.get(sid, "happy")
        img = planet(kind, mood)
    img.save(out)
    made.append(str(out.relative_to(ROOT)))
for b in art["backgrounds"]:
    out = ROOT / f"public/images/{b['id']}.jpg"
    if out.exists():
        continue
    top, bot = BGS[b["id"]]
    img = Image.new("RGB", (1920, 1080))
    d = ImageDraw.Draw(img)
    for y in range(1080):
        f = y / 1079
        d.line([(0, y), (1920, y)], fill=tuple(int(top[j] * (1 - f) + bot[j] * f) for j in range(3)))
    img.save(out, quality=90)
    made.append(str(out.relative_to(ROOT)))

(ROOT / "public/PLACEHOLDERS.txt").write_text("\n".join(sorted(made)))
print(f"placeholders drawn: {len(made)}")
