# Coffee With Ray — Handoff (for the next session)

Branch: `claude/beautiful-allen-aef9sr`. Use the `coffee-with-ray-studio` skill (show bible, pipeline, platforms).

## State (Dec 12, 2026)
- Director restarted the series after EP1. Rules: **no money topics**, TikTok-safe words (see `series-plan.md`).
- Season 1 scripts EP2–EP10: `season1-all-scripts.md` (EP2–EP5 approved; EP6–EP10 drafts, director has not commented yet).
- **EP2 DONE** (3:06 = 5,595 frames). Project: `ep2/project` (source + voices + `review/` cover, .srt, post kit). Final mp4s are NOT in git (too big).
- EP2 build notes: new line field `factory: 1|2` + `overlay/Ep2Cards.tsx` (FactoryBoard), phone mode `promo` (Mia's "Promoted to manager!" post, `PicPromo` in Phone.tsx). EP5 pot props removed; `PourPot` kept for the `pour` action. Ray never sips while he speaks (mug hides mouth) — put `sip` on Leo's lines.
- 57 lines / 2,486 chars ≈ 1,370 TTS credits, 6 batches, all splits matched first try. No-voice estimate 4:00 → real 3:06 (−22%).

## EP3 progress (Dec 11)
- `ep3/project` built: script in timeline.ts (49 lines; 3 are silent `sms` lines = Mia's texts on the phone, skipped by make_tts_batches), comps Episode3/Episode3Vertical, overlays/cover updated.
- New: `overlay/Postcards.tsx` (line field `cards: 1|2`, PARIS card flips), phone modes `miapost` / `screentime` / `chat` (field `chat: n`, CHAT list in Phone.tsx). Ep2Cards + promo mode removed.
- Storyboard approved. Director topped up TTS (Premium, 600k credits). All 5 batches done (jobs 65562-65567), 46/46 lines split first try, voice.json written. Real length 2:50 (5,085 frames) vs 3:29 estimate.
- 10 s tests OK → full render (both formats in parallel, concurrency 1 each, ~25 min). 16:9: 0 broken frames. 9:16: 1 broken frame (4907) repaired with fix_glitch_frames.py. Both 5,085 frames, 2:49.5, audio OK; sign-off sentence verified (Gemini), end audio identical in both formats.
- **EP3 DONE**: review/ has EP3_16x9.mp4 + EP3_9x16.mp4 (not in git), cover, .srt, post kit. Shorts not requested yet.
## (done) EP3 plan notes
Script: `ep3/script.md` (approved). Leo + Ray; Mia only on Leo's phone (post + texts) — so `SHOW_MIA` stays false (no 'mia' speaker lines).
1. Copy `ep2/project` → `ep3/project` (skip node_modules, out, public/audio/line_*, public/audio/raw, review, batches.json; empty `src/voice.json` to `{"dur": {}, "env": {}}`), `npm install`.
2. Put the script into `src/timeline.ts`; rename comps to `Episode3`/`Episode3Vertical` (Root.tsx + stills.mjs); Overlays: EP 3, title, STEPS (COMPARE YOU TO YOU / MUTE, DON'T SCROLL / TALK TO A REAL PERSON), quote "Don't compare your behind-the-scenes / to their highlight reel.", end card next = "I Can't Say No"; Cover texts.
3. Props: Ray's postcard wall (PARIS / ROME / LONDON) + one card flips to "I miss home. I miss you." (replace FactoryBoard). Phone: Mia's post "Living my dream ✨" (office view, reuse PicPromo), screen-time pop "2 h 41 min", chat with Mia (Leo types, Mia answers: "Working till midnight every day…", "Can I come to the stall tomorrow?"). Remove `factory`/`promo` EP2 bits.
4. Storyboard stills → director review → voices (check credits; ~1,300 needed; free 2,000/day resets 00:00 UTC; 10 requests/day) → 10 s test 16:9 + 9:16 → full render (background, concurrency 1) → scan → sign-off check → cover, .srt, post kit.

## EP4 progress (Dec 11)
- `ep4/project` built from ep3: 57 lines in timeline.ts (Mia 24 voiced, speaker 'mia'), comps Episode4/Episode4Vertical, overlays/cover/end card updated. No-voice estimate 3:49 (6,886 frames); expect ~3:05 real.
- New: line field `fb` (1 = paper-cup tower grows + wobbles, 2 = machine steam burst + OUT OF ORDER sign, 3 = "5 DRINKS. MADE WITH LOVE." menu board). 3D in `three/Flashback.tsx` (CupTower, SteamBurst), HTML in `overlay/Ep4Props.tsx`. Phone mode `bosschat` (Mia holds the phone; BOSS_CHAT in Phone.tsx, same `chat: n` rule). Postcards/Ep3Cards/Ep4Cards(old) removed. Cover camera frames Ray+Mia when SHOW_MIA (cover still: CoverTikTok frame 1460).
- Storyboard approved ("go ahead"). Voices done: 3 batches (MAX_CHARS=1000 env in make_tts_batches), jobs 65608/65610/65611, 57/57 split first try. Real length 3:00 (5,412 frames) vs 3:49 estimate (-21%).
- 10 s tests OK → full render (both formats in parallel). 16:9: 0 broken frames. 9:16: scan flagged frame 5234 = end-card wipe start (real cut, checked by eye, left as is). Both 5,412 frames, 3:00.4, audio OK, end audio identical in both; sign-off full sentence verified (Gemini).
- **EP4 DONE**: review/ has EP4_16x9.mp4 + EP4_9x16.mp4 (not in git), cover (Ray bubble moved under Ray), .srt, post kit. Shorts not requested yet.

## EP5 progress (Dec 11)
- `ep5/project` built from ep4: 51 lines (Leo + Ray only; Mia = text on Leo's phone, 'chat' mode, CHAT list in Phone.tsx), comps Episode5/Episode5Vertical. MiaPreview + Ep4Props removed.
- New: `TeaCup` + `Sketchbook` in `three/Flashback.tsx` (CupTower/SteamBurst removed); line field `sketch` (outro); `fb` 1 = pallet of orange bottles labelled LEMON, 2 = + "x2,000" stamp (`overlay/Ep5Props.tsx`, BottlePallet).
- Voices: 3 batches, jobs 65658/65659/65660, 51/51 split first try. Real 2:53 (5,202 frames) vs 3:52 estimate (-25%).
- Full render both formats: 16:9 0 broken frames; 9:16 flagged 5024 = end-card wipe start (real cut, checked by eye). Both 5,202 frames, 173.4 s, audio OK, end audio identical; sign-off full sentence verified (Gemini).
- **EP5 DONE**: review/ has EP5_16x9.mp4 + EP5_9x16.mp4 (not in git), cover, .srt, post kit. Shorts not requested yet.

## EP6 progress (Dec 11)
- `ep6/project` built from ep5: 55 lines (Leo + Ray; Mia = one text on Leo's phone, CHAT in Phone.tsx), comps Episode6/Episode6Vertical. No-voice estimate 3:50 (6,914 frames); expect ~3:00 real.
- New: line field `book` (2 = open sketchbook page, `OpenBook`), `fb` 1/2 = Polaroids (potato latte "AGE 46" → "6 MONTHS LATER" heart), `drawing` (1 = Leo shows his drawing of Ray, 2 = pinned on the wall, 3D `PinnedDrawing`, stays to the end), new card kind `lapse` (15:00 → 0:00 timer, Leo's hand scribbles). HTML props in `overlay/Ep6Props.tsx`. 16:9 props sit on the free side: top-right in 'leo' shots, top-left otherwise (`propRight`). Closed sketchbook sits on the counter all episode, dust puff when opened. Leo's cup back to coffee (blue band).
- Director approved script + storyboard ("yes"). Voices: 3 batches (MAX_CHARS=1000), jobs 65735/65737/65738, 55/55 split first try, 2,332 chars. Real length 3:01 (5,428 frames) vs 3:50 estimate (-21%). Credits left ~595.9k.
- 10 s tests OK → director said go → full render both formats in parallel. 16:9: 0 broken frames. 9:16: scan flagged 5250 = end-card wipe start (real cut, checked by eye). Both 5,428 frames, 180.9 s, audio OK, end audio identical; sign-off full sentence verified (Gemini).
- **EP6 DONE**: review/ has EP6_16x9.mp4 + EP6_9x16.mp4 (not in git), cover, .srt, post kit. Shorts not requested yet.

## EP7 progress (Dec 11)
- `ep7/project` built from ep6: 51 lines (Leo + Ray + **Mia in person**, so SHOW_MIA = 3-person wide), comps Episode7/Episode7Vertical, overlays/cover/end card (next = "I'm Scared To Say Yes"), quote "Take the lesson. / Leave the noise.", STEPS TRUE? USEFUL? / KEEP A KIND-WORDS FOLDER / ANSWER WITH YOUR NEXT DRAWING.
- Director's note done: `PinnedDrawing` on the stall wall from frame 0 (pinAge = 999), closed sketchbook on the counter all episode (no dust puff).
- New: phone mode `drawpost` + line field `post` (1 = 40 likes, comments pop in, 'potato' one red; 2 = new kind comments gold, 41 likes + heart on the 2nd line). `overlay/Ep7Props.tsx`: ReviewCard (`fb` 1 = one-star card, 2 = splits, TOO BITTER ✔ FIXED stamp, mustache half crumples + floats off) + RayDrawing (used in the post). CHAT = manager text (CHAT_WHO in Phone.tsx). Ep6Props removed.
- No-voice estimate 3:53 (6,985 frames); expect ~3:05 real. ~2,500 chars.
- Storyboard stills sent (review/EP7_storyboard_*.jpg). Director said "Yes" in the EP7 session to: spend credits now + skip the 10 s test (EP7 only). No script/storyboard notes came in.
- Voices: 3 batches (MAX_CHARS=1000), jobs 65840/65841/65842, 50/50 split first try. Real length 2:58 (5,329 frames) vs 3:53 estimate (-24%).
- Review card fix: crumpled MUSTACHE half now drifts right/down (it used to fly across the FIXED stamp in 9:16).
- Full render both formats in parallel (concurrency 1 each). 16:9: 0 broken frames. 9:16: scan flagged 5151 = end-card wipe start (real cut, checked by eye). Both 5,329 frames, 177.6 s, audio OK, end audio identical (md5); sign-off full sentence verified (Gemini).
- **EP7 DONE**: review/ has EP7_16x9.mp4 + EP7_9x16.mp4 (not in git), cover, .srt, post kit. Shorts not requested yet.

## EP8 progress (Dec 12)
- `ep8/project` built from ep7: 56 lines (Leo + Ray + Mia in person), comps Episode8/Episode8Vertical, overlays/cover/end card (next = "Now I'm The Boss Of Jake"), quote "You don't have to feel ready. / You have to be willing.", STEPS LIST WHAT YOU ALREADY KNOW / ASK FOR HELP EARLY / GIVE IT 30 DAYS.
- Pinned drawing on the wall from frame 0 + closed sketchbook on the counter (kept from EP7).
- New: `overlay/Ep8Props.tsx` FirstDayProps (`fb` 1 = OPEN sign + tally DAY 1: III, 2 = sign half-flips to CLOSED + wobbles, 3 = back to OPEN + DAY 10/20/30). Manager CHAT reused + extended (Leo's yes, "team list attached", team list with JAKE in red). Ep7Props (review card, RayDrawing) + phone mode `drawpost` removed.
- No-voice estimate 3:56 (7,073 frames), 2,393 chars; expect ~3:05 real.
- Storyboard stills sent (review/EP8_storyboard_*.jpg) with script summary. Director said "yes" (script + storyboard + credits) and "no need 10sec test" for EP8.
- Voices: 3 batches (MAX_CHARS=1000), jobs 66043/66044/66045, 56/56 split first try. Real length 2:57 (5,313 frames) vs 3:56 estimate (-25%). Credits left ~593k.
- Full render both formats in parallel (concurrency 1 each), no 10 s test (director's call). 16:9: 0 broken frames. 9:16: scan flagged 5135 = end-card wipe start (real cut, checked by eye). Both 5,313 frames, 177.1 s, audio OK, end audio identical (md5); sign-off full sentence verified (Gemini). Cover bubble moved under Ray (left: 50).
- **EP8 DONE**: review/ has EP8_16x9.mp4 + EP8_9x16.mp4 (not in git), cover, .srt, post kit. Shorts not requested yet.

## EP9 progress (Dec 12)
- `ep9/project` built from ep8: 55 lines (Leo + Ray + Mia in person), comps Episode9/Episode9Vertical, overlays/cover/end card (next = "Who Helps Ray?"), quote "Be fair first. / Friendly second.", STEPS TALK ONE-ON-ONE, EARLY / SAME RULES FOR EVERYONE / GIVE CREDIT OUT LOUD (Ray's lines now say these words). Small script fix: "revenge" -> "payback".
- Pinned drawing on the wall from frame 0 + closed sketchbook on the counter (kept).
- New: `overlay/Ep9Props.tsx` DaveBoard (`fb` 1 = TEAM LEAD: DAVE ★ sign from EP2, 2 = + pinned MACHINE HERO: RAY card with a drawn wrench; 16:9 top-left, top-right (top 110, under the bug) in 'leo' shots; 9:16 top centre scale 1.25) + LaterTag (line field `later` = ONE WEEK LATER pill). Line field `sputter` (outro): Set.tsx stall coffee machine shakes, coughs 4 steam puffs, its red/green lights flicker then stay off to the end. Ep8Props removed. Phone not used (CHAT left as in EP8).
- Director approved script + credits + no 10 s test for EP9 (in the EP8 session). Storyboard stills sent for the record (review/EP9_storyboard_*.jpg).
- Voices: 3 batches (MAX_CHARS=1000), jobs 66060/66061/66062, 54/54 split first try, ~2,610 chars. Real length 3:10 (5,709 frames). Credits before: 593.2k.
- Cover: frame 1180 (Ray "Your team doesn't need a friend"), bubble under Ray, no face covered. .srt + post kit in review/.
- Full render both formats in parallel (concurrency 1 each), no 10 s test (director's call). 16:9: 0 broken frames. 9:16: scan flagged 5531 = end-card wipe start (real cut, checked by eye). Both 5,709 frames, 190.3 s, audio OK, end audio identical (md5); sign-off full sentence verified (Gemini, matches the original file's transcript).
- **EP9 DONE**: review/ has EP9_16x9.mp4 + EP9_9x16.mp4 (not in git), cover, .srt, post kit. Shorts not requested yet.

## EP10 progress (Dec 12) — SEASON FINALE
- `ep10/project` built from ep9: 55 lines (Leo + Ray + Mia + **Dave in person, new**), comps Episode10/Episode10Vertical, overlays (EP 10 · SEASON FINALE, title "Who Helps Ray?", STEPS SAY WHAT YOU NEED / LET PEOPLE HELP / MAKE THE CALL YOU'RE AVOIDING, quote "Asking for help isn't weak. / It's how strong people stay strong.", end card "THAT'S A WRAP ON SEASON 1 / Season 2 coming soon"), cover (frame 1560, Ray "... I need help.").
- Small script fixes: LEO & MIA "Dave." split into two lines; Ray's silent "…" beat = extra hold on Mia's line; step 2 spoken "Let people help" so the card says that; step 3 "Make the call you're avoiding".
- New: `Dave` + `ToolBag` + `SmallPhone` in Characters.tsx (round, red cap, orange work jacket, gray stubble). Dave stands behind the counter left of Ray (x 1.75, z -3.2), walks in on the `arrive` line; shot 'dave'. Voice = Azure **Roger** (DAVE_VOICE in make_tts_batches.mjs; my pick, director didn't choose).
- Set.tsx: `fixed` prop replaces `sputter`: machine dark from frame 0 until the `fix` line (+20 f), then shake, lights on, sparkles, steam. `SoupPot` on a camping stove (gone after the fix), wall now also has `WallPhoto` (Mia's No filter), `WinList`, `TeaSignPin` (after Leo's sign lines). Line fields: `fb` 1 = flip phone MISSED CALLS DAVE (52), 2 = + box note "You fix things. Now make something. — Dave" (overlay/Ep10Props.tsx StoryProps); `sign` (Leo holds the tea sign + TeaSignCard); `call` 1 = CALLING… card after the speech, 2 = connected timer; `rayphone` (phone at Ray's ear); `away` (Leo+Mia look away); `serve` at the end gives 4 cups (Dave's orange band). Ep9Props removed.
- Voices: 3 batches (MAX_CHARS=1000), jobs 66086/66089/66090, 55/55 split first try, ~2,130 chars (~1,065 credits). Real length 2:52 (5,163 frames). Credits before: 591.8k.
- Director approvals (EP10 only): script approved, no 10 s test, voices covered. Storyboard stills sent for the record.
- Full render both formats in parallel (concurrency 1 each), no 10 s test. 16:9 and 9:16: 0 broken frames (scan). Both 5,163 frames, 172.1 s, audio OK, end audio identical (md5); sign-off full sentence verified (Gemini, matches the original file's transcript).
- Director note after first render: "the eye leo and mia not complete". Cause: cheek blush drawn over the bottom of the eye ring + flat skin lid on serious/angry cut the top. Fix in Characters.tsx: blush z 0.02 (behind eyes, a bit lower) for Leo/Mia/Dave, lid only for 'tired', Leo brows z 0.14 (above hair). Re-rendered both: 0 broken frames, 5,163 frames, end audio md5 identical, sign-off verified. Cover re-made. Carry this Characters.tsx into Season 2.
- **EP10 DONE = SEASON 1 DONE**: review/ has EP10_16x9.mp4 + EP10_9x16.mp4 (not in git), cover, .srt, post kit. Shorts not requested yet.

## NEXT
- Season 2: nothing planned yet. Ask the director (Shorts for EP2–EP10 also never requested).

## (old) NEXT: EP8 "I'm Scared To Say Yes"
Script: `ep8/script.md` (DRAFT: send to the director first). Copy `ep7/project` the same way. Normal rules are back (ask before credits, 10 s test first). EP7 outro set up: Leo's manager wants to talk about a new role. Keep the pinned drawing on the wall + sketchbook on the counter unless the director says otherwise.

## (plan) EP6 "Is It Too Late For My Dream?"
Script: `ep6/script.md` (DRAFT v1, director has not approved it yet: ask first). Copy `ep5/project` the same way (skip node_modules, out, review, batches.json, public/audio/line_*, public/audio/raw; empty voice.json). Leo's sketchbook (Sketchbook in Flashback.tsx) carries over.

## (plan) EP4 "I Can't Say No"
Script: `ep4/script.md` (approved, part of EP2–EP5). Leo (8 lines) + Ray (25) + **Mia in person, first time speaking** (24 lines, Emma voice) → `SHOW_MIA` turns on by itself (3-person wide, Mia's bag + pink cup; check 'mia'/'pair' shots).
1. Copy `ep3/project` → `ep4/project` (tar; skip node_modules, out, review, batches.json, public/audio/line_*, public/audio/raw; `src/voice.json` = `{"dur": {}, "env": {}}`), `npm install`.
2. Script → `src/timeline.ts`; comps `Episode4`/`Episode4Vertical` (Root.tsx + stills.mjs); Overlays EP 4, title, STEPS (match Ray's spoken words), quote "Every yes to them is a no to you.", end card next = "I'm Always Tired"; Cover texts. Mia's lines use speaker 'mia' (voiced), not 'sms'.
3. Props: paper-cup tower (grows, wobbles, does NOT fall), coffee machine steam puff + "OUT OF ORDER" sign, chalkboard "5 DRINKS. MADE WITH LOVE." Mia's phone: boss text "Can you take the Saturday meeting?", she types "Let me check and get back to you.", boss replies "No problem, thanks!" (MIA_PHONE modes = Mia holds phone). Remove EP3 postcards/`cards`, `miapost`/`screentime`/`chat` unless reused.
4. Storyboard stills → director review → voices (Premium plan now: 600k credits until Jan 10 2027, 80k chars/request, so one or two batches is fine; still keep the 1400 ms pauses and check splits) → 10 s tests → full render (both formats can run in parallel at concurrency 1 on 4 CPUs, ~25 min) → scan + repair → verify sign-off → cover, .srt (`sms` label logic already in tools/make_srt.ts), post kit.
EP3 lessons: real voices ran 19% shorter than the estimate (3:29 → 2:50). `tail -2 a b` fails in bash; use `tail -n 2`.

## Director preferences
- EP7 ONLY: voices made without waiting for script review, and no 10 s test clips (straight to full render). From EP8 on the normal rule is back: storyboard + script summary first, ask before spending credits, 10 s test before any full render.
- Plain short English, cheap stills first, ask before spending credits, never start a long render they haven't seen.
- Keeps AI voices (Leo Brian, Ray Christopher, Mia Emma) + real-voice CREATOR sign-off on every end card.
- EP2: no Shorts requested yet (ask once).
