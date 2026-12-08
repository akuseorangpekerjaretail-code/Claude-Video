"""Write story/rocket-storyboard.md: the shot list, with times and frame numbers from src/rocket/timeline.json."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
tl = json.loads((ROOT / "src/rocket/timeline.json").read_text())
FPS = tl["fps"]

SHOTS = {
    "hello": "Night hill with flowers. Little Star (hero) drops in and waves; the Moon waves back from the sky; the rocket waits on its launch pad. Title pops in, letters bounce on the beat. On \"Let's take our rocket\" Little Star leans toward the rocket and it starts to glow.",
    "suit": "Close-up of Little Star. On the word \"suit\" the space helmet pops on with a flash and a ring of sparkles.",
    "count": "Rocket on the pad, Little Star in the window. Giant 3 · 2 · 1 numbers pop exactly on the sung words, then GO!, engines light, smoke puffs, rocket lifts off and the hill drops away.",
    "button": "Control panel with a big red button. Button squashes and a panel light turns on for each \"push\" (green, yellow, red). On \"Rocket starts to glow\" cut to the rocket glowing in space with sparkles.",
    "zoom": "Rocket zooms sideways (16:9) / upward (9:16) past singing star friends, with speed-streak stars. On \"Off to space we go\" it blasts off-screen.",
    "fly": "Loop-de-loop across the sky leaving a sparkle trail, clouds drifting below.",
    "wave": "Planet parade: all eight planets float past waving, the rocket waves back (WAVE HELLO!). Instrumental break: planets settle into a line and dance on every beat.",
    "c-fly": "Milky Way backdrop. The rocket surfs along the galaxy band with a rainbow sparkle trail.",
    "c-stars": "Row of colourful star friends hopping in alternating time, singing \"Happy, happy\".",
    "c-spin": "Sun in the middle, all eight planets orbiting and spinning, arms up (ROUND AND ROUND!).",
    "c-magic": "Rocket in a swirl of sparkles with fireworks every bar. Instrumental: the rocket flies up and the planets drop in to dance (LET'S DANCE!).",
    "mercury": "MERCURY name card. Small gray Mercury, then on \"Zooming, zooming\" it races round its orbit with speed puffs.",
    "venus": "VENUS. Morning-light pink sky, the Sun peeks up, clouds float, Venus glows brighter on \"Glowing\".",
    "earth": "EARTH. Blue-and-green Earth dances, its Moon circles it; on \"Our happy home\" arms go up and hearts float.",
    "mars": "MARS. Red Mars waves hello (WAVE HELLO!), dust drifts, the rocket waves back.",
    "inner": "Sun with Mercury, Venus, Earth and Mars going round their orbits. \"Oh, oh, oh\" and the instrumental: planets dance while orbiting.",
    "jupiter": "JUPITER. Huge Jupiter grows in; a tiny rocket flies past for scale. On \"giant storm\" the Great Red Spot swirls faster (BIG STORM!).",
    "saturn": "SATURN. Saturn's rings wobble like a hula hoop on every beat (HULA HOOP!).",
    "uranus": "URANUS. Uranus rolls round and round on its side (SPIN!).",
    "neptune": "NEPTUNE. Deep-blue Neptune with ripples of blue light, waving both arms.",
    "eight": "All eight planets in a row (16:9) / two rows of four (9:16) dancing with confetti.",
    "b-spin": "SPIN! — every planet spins round on each \"spin\".",
    "b-clap": "CLAP! — hands meet above their heads exactly on each \"clap\", with a sparkle.",
    "b-wave": "WAVE! — all planets wave with both arms; on \"Now let's count\" they wink (LET'S COUNT!).",
    "b-count": "Counting 1–8: each planet pops up and glows on its number, with its name. \"Eight planets looking great!\" — arms up, confetti.",
    "f-fly": "Final chorus, party colours: rocket surfs the Milky Way, waving, confetti.",
    "f-stars": "Star friends hop and sing in the party sky with confetti.",
    "f-spin": "Sun and eight orbiting planets, confetti.",
    "f-show": "Firework show over the dancing planets (WHAT A SHOW!), confetti storm.",
    "home": "Rocket comes back down to the night hill and lands softly on its pad with a puff.",
    "bye": "Little Star (helmet on) waves goodbye to the planets arched across the sky (BYE-BYE!).",
    "night": "3 · 2 · 1 numbers, then \"Goodnight\": the Moon and Little Star fall asleep, dreamy sparkles, fade to dark and the \"Goodnight!\" end card.",
}

fmt = lambda s: f"{int(s // 60)}:{s % 60:05.2f}"
out = [f"# {tl['title']} — storyboard", "",
       f"Song: 3:00, measured tempo **{tl['bpm']} BPM** in 4/4 (one beat = {tl['beat']:.4f} s, one bar = {tl['bar']:.3f} s). "
       f"Video: {FPS} fps, 16:9 (1920×1080) and 9:16 (1080×1920). Scene cuts land on beats; actions land on the sung word.", ""]
cur = None
for sc in tl["scenes"]:
    lines = [l for l in tl["lines"] if l["scene"] == sc["id"] and l["section"] == sc["section"]]
    if sc["section"] != cur:
        cur = sc["section"]
        out += [f"## {lines[0]['sectionName'] if lines else cur}", ""]
    f0, f1 = round(sc["start"] * FPS), round(sc["end"] * FPS) - 1
    out += [f"### `{sc['id']}` — {fmt(sc['start'])} → {fmt(sc['end'])} (frames {f0}–{f1})", "", SHOTS.get(sc["id"], ""), ""]
    for l in lines:
        words = " ".join(f"{w['w']}@{round(w['s'] * FPS)}" for w in l["words"])
        out.append(f"- {fmt(l['start'])} *{l['text']}* — word frames: {words}")
    out.append("")
(ROOT / "story/rocket-storyboard.md").write_text("\n".join(out))
print("wrote story/rocket-storyboard.md")
