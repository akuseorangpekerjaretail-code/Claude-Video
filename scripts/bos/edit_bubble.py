"""Replace the text inside a speech bubble on an upscaled panel.
Usage: python3 scripts/bos/edit_bubble.py PANEL.jpg x0,y0,x1,y1 CENTER_X LINE_Y1,LINE_Y2 MAX_W "line 1|line 2"
Whites out the box (inside the bubble), then draws each line centred at CENTER_X / LINE_Y in Comic Neue Bold,
sized so the widest line is MAX_W px wide."""
import pathlib
import sys

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[2]
path = pathlib.Path(sys.argv[1])
box = [int(v) for v in sys.argv[2].split(",")]
cx = int(sys.argv[3])
ys = [int(v) for v in sys.argv[4].split(",")]
max_w = int(sys.argv[5])
lines = sys.argv[6].split("|")
font_file = str(ROOT / "assets/lewat/comic-neue-700.ttf")

im = Image.open(path).convert("RGB")
d = ImageDraw.Draw(im)
d.rounded_rectangle(box, radius=40, fill=(255, 255, 255))
size = 200
while size > 20:
    f = ImageFont.truetype(font_file, size)
    if max(d.textlength(l, font=f) for l in lines) <= max_w:
        break
    size -= 2
for line, y in zip(lines, ys):
    d.text((cx, y), line, font=f, fill=(20, 20, 20), anchor="mm", stroke_width=2, stroke_fill=(20, 20, 20))
im.save(path, quality=92)
print("font size", size)
