"""Writes story/planets-shotlist.md: every sung line with its exact frames (30 fps) and what is on screen."""
import json, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent.parent
tl = json.loads((ROOT / "src/planets/timeline.json").read_text())
F = lambda s: round(s * 30)
tc = lambda s: f"{int(s // 60)}:{s % 60:05.2f}"
VIS = {
 0: "A1 Title THE EIGHT PLANETS DANCE! pops in word by word; lead astronaut + 3 kids wave on the launch pad",
 1: "Everyone throws both arms up, grinning", 2: "Group sways on the beat beside the rocket",
 3: "Camera pushes in; all raise hands high", 4: "Three claps, star burst on each clap word",
 5: "Stomp on 'Stomp' and 'feet' — ground shakes", 6: "Toe taps with blue sparkles on each 'tap'",
 7: "A2 Giant 3 → 2 → 1 on each word, rocket rumbles, flame warms up",
 8: "BLAST OFF! — smoke clouds, rocket launches, camera follows up, stars streak",
 9: "B1 (after A3 flight past the Sun) Mercury big, label pops; on 'small' it squishes",
 10: "Mercury zooms on a tight orbit loop round the Sun with speed lines",
 11: "B2 Venus with heat rings; 'hot' = wow face", 12: "Venus raises arms, sparkles circle like stars",
 13: "B3 Earth, hearts float up on 'home'", 14: "Waves and trees pop beside Earth on 'land'",
 15: "B4 Mars, red and grinning", 16: "Lead astronaut lands on top of Mars and plants a flag; burst",
 17: "C1 Mercury, Venus, Earth, Mars slide in with name tags, hop on 'go'",
 18: "Wave both hands, then bend down to touch toes", 19: "Four '?' silhouettes appear (the waiting planets)",
 20: "Silhouettes bob", 21: "Big 1, 2, 3 on each number; outer planets revealed with bursts",
 22: "D1 Chorus: all 8 in a line, hop on each 'dance'", 23: "Each planet spins 360°, then waves",
 24: "Planets fly into orbit rings around the Sun", 25: "Orbiting and cheering, music notes float",
 26: "Kids join in front; CLAP! badge", 27: "Clap hits on each 'clap' with bursts",
 28: "STOMP! badge, screen shake on stomps", 29: "Stomp hits",
 30: "JUMP! badge", 31: "Everyone jumps on each 'jump'",
 32: "Confetti + big burst, all cheer; D2 instrumental: rocket flies on to the outer planets",
 33: "E1 Jupiter grows on 'big and wide'", 34: "Tiny Earth appears beside it for scale; proud face on 'pride'",
 35: "E2 Saturn, sparkles round its rings", 36: "Saturn spins around twice",
 37: "E3 Uranus with its sideways ring, rolls on 'roll'", 38: "Spins sideways while rolling",
 39: "E4 Neptune over deep blue waves and bubbles, tiny far-away Sun", 40: "Neptune beckons on 'come dance with me'",
 41: "F1 Mercury runs in place; kids copy (RUN! badge)", 42: "Venus big happy face (SMILE!)",
 43: "Earth spins; kids turn (SPIN!)", 44: "Mars party confetti (FUN!)",
 45: "Jupiter stretches up tall (STRETCH!)", 46: "Saturn makes a ring above its head (RING!)",
 47: "Uranus tilts left/right on the beat (TILT!)", 48: "Neptune waves goodbye (BYE-BYE!)",
 49: "G1 Chorus 2 — same moves, party spotlights", 59: "Confetti finish",
 60: "H1 PLANET QUIZ! lead with mic asks, '?' card", 61: "Kids jump; Mercury pops in the card",
 62: "Ring '?' card", 63: "Kids answer; Jupiter pops in (shown with its faint ring)",
 64: "8 dark circles: 'How many?'", 65: "Planets line up as silhouettes",
 66: "Each number lights the next planet 1…7; Neptune lights as 8 on the next beat",
 67: "I1 Roll-call: each planet flies in on its name", 68: "Jupiter, Saturn fly in; sparkles on 'shining stars'",
 69: "Uranus, Neptune fly in", 70: "All 8 swing into orbit around the Sun, fireworks + confetti",
 71: "Orbit dance", 72: "Everyone spins", 73: "Round and round the Sun",
 74: "Kids + lead join, everyone cheers; J1 (141.2s) end card: Bye-bye! See you on our next adventure! Fade to black 149–150 s",
}
out = ["# THE EIGHT PLANETS DANCE! — frame-by-frame shot list", "",
       "Song: `public/planets/song.wav`, 2:30, 126 BPM (beat = 0.476 s ≈ 14.3 frames). Video: 30 fps, 4500 frames, rendered twice — 16:9 (1920×1080) and 9:16 (1080×1920) from the same shot code (`src/planets/scenes.tsx`).",
       "Times come from Whisper word timestamps on the song; every caption word lights up on its own sung frame.", "",
       "| # | Time | Frames | Singer | Lyric (as sung) | On screen |", "|---|---|---|---|---|---|"]
for i, l in enumerate(tl["lines"]):
    v = VIS.get(i, "Chorus moves continue (see line above)")
    out.append(f"| {i} | {tc(l['start'])}–{tc(l['end'])} | {F(l['start'])}–{F(l['end'])} | {l['singer']} | {l['text']} | {v} |")
out += ["", "Instrumental: 0:00–0:01.60 title (frames 0–48); 0:32.2–0:33.9 pre-chorus walk-in; 0:58.8–1:00.7 fly-on (D2); 1:46.7–1:50.2 PLANET QUIZ! card; 2:21.2–2:30 goodbye card (frames 4236–4500).",
        "", "## Where the recording differs from the lyric sheet",
        "- Verse 2 lines after 'Neptune' go straight into the action break; the song has no 'What's our home?' or 'biggest planet?' quiz questions.",
        "- Quiz: the kids sing **'Jupiter'** to 'Which planet has rings?' (sheet: Saturn). The video shows Jupiter with its real faint ring so picture and sound agree.",
        "- The count stops at 'seven' (no 'eight'); Neptune lights up as 8 on the next beat with no word.",
        "- The vocalist also sings the part labels 'Female lead' / 'Kids' in the bridge; they are not captioned — the lead raises her mic / kids jump on those words.",
        "- The last line is 'We're the happiest planets around!' and the music fades at ~2:21; the soft outro lyrics are not sung, so the end card shows Bye-bye! visually."]
(ROOT / "story/planets-shotlist.md").write_text("\n".join(out) + "\n")
print("ok")
