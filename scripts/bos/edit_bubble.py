"""Replace the text inside a speech bubble on an upscaled panel.
Usage: python3 scripts/bos/edit_bubble.py PANEL.jpg x0,y0,x1,y1|e:cx,cy,rx,ry CENTER_X LINE_Y1,LINE_Y2 MAX_W "line 1|line 2" [FONT_SIZE]
Whites out the box (inside the bubble), then draws each line centred at CENTER_X / LINE_Y in Comic Neue Bold,
sized so the widest line is MAX_W px wide (or at FONT_SIZE when given). Text inside {braces} is drawn in red."""
import pathlib
import re
import sys

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[2]
path = pathlib.Path(sys.argv[1])
ellipse = sys.argv[2].startswith("e:")
box = [int(v) for v in sys.argv[2].removeprefix("e:").split(",")]
cx = int(sys.argv[3])
ys = [int(v) for v in sys.argv[4].split(",")]
max_w = int(sys.argv[5])
lines = sys.argv[6].split("|")
font_file = str(ROOT / "assets/lewat/comic-neue-700.ttf")

im = Image.open(path).convert("RGB")
d = ImageDraw.Draw(im)
if ellipse:
    ecx, ecy, rx, ry = box
    d.ellipse((ecx - rx, ecy - ry, ecx + rx, ecy + ry), fill=(255, 255, 255))
else:
    d.rounded_rectangle(box, radius=40, fill=(255, 255, 255))
INK, RED = (20, 20, 20), (205, 25, 35)


def segments(line):
    """Split 'a {b} c' into [(text, colour)] runs."""
    return [(m.group(1) or m.group(2), RED if m.group(1) else INK) for m in re.finditer(r"\{([^}]*)\}|([^{]+)", line)]


def width(line, f):
    return sum(d.textlength(t, font=f) for t, _ in segments(line))


size = int(sys.argv[7]) if len(sys.argv) > 7 else 200
while size > 20 and len(sys.argv) <= 7:
    f = ImageFont.truetype(font_file, size)
    if max(width(l, f) for l in lines) <= max_w:
        break
    size -= 2
f = ImageFont.truetype(font_file, size)
for line, y in zip(lines, ys):
    x = cx - width(line, f) / 2
    for text, colour in segments(line):
        d.text((x, y), text, font=f, fill=colour, anchor="lm", stroke_width=2, stroke_fill=colour)
        x += d.textlength(text, font=f)
im.save(path, quality=92)
print("font size", size)
