# Coffee With Ray — Handoff (for the next session)

Branch: `claude/beautiful-allen-aef9sr`. Use the `coffee-with-ray-studio` skill (show bible, pipeline, platforms).

## State (Dec 11, 2026)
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

## NEXT: EP5 "I'm Always Tired"
Script: `ep5/script.md` (approved, part of EP2–EP5). Leo + Ray only. Mia appears only as a text on Leo's phone ("Did you sleep yet?? 😤") → no 'mia' speaker lines, so `SHOW_MIA` stays false (2-person wide). Habits only, no medical claims (see series-plan rules).
1. Copy `ep4/project` → `ep5/project` (tar; skip node_modules, out, review, batches.json, public/audio/line_*, public/audio/raw; `src/voice.json` = `{"dur": {}, "env": {}}`; keep `.gitignore`), `npm install`.
2. Script → `src/timeline.ts`; comps `Episode5`/`Episode5Vertical` (Root.tsx + stills.mjs); Overlays EP 5, title, STEPS (YOUR PHONE SLEEPS FIRST / SAME WAKE-UP TIME / TAKE A REAL BREAK), quote "Rest isn't a reward. / It's part of the work.", end card next = "Is It Too Late For My Dream?"; Cover texts (cover camera already switches to Leo+Ray when SHOW_MIA is false; Ray bubble now sits bottom-LEFT — check it points at the speaker).
3. Props: Ray serves TEA (new tea cup look on the 'serve' line), flashback pallet of ORANGE bottles all labelled "LEMON 🍋" (reuse `fb` field pattern: three/Flashback.tsx + overlay/Ep4Props.tsx → replace cup tower/steam/menu), Leo's dusty sketchbook on the counter in the outro (sets up EP6). Phone: Mia's text pops in, Leo types "Going now. Phone across the room. Ray's rules." (reuse 'chat' mode with a new list, Leo holds phone). Remove EP4 `bosschat`/`fb` props unless reused.
4. Storyboard stills → director review → voices (`MAX_CHARS=1000 npx tsx tools/make_tts_batches.mjs > batches.json`, 3 batches; check get_account_status first) → split → 10 s tests → full render both formats in parallel (~25 min) → scan (the end-card wipe start can be flagged; check by eye) → verify sign-off (Gemini hears "Coffee Beer"; the recording is fine) → cover, .srt, post kit.
EP4 lessons: real voices 21% shorter than estimate (3:49 → 3:00). Mia's lines need speaker 'mia'.

## (plan) EP4 "I Can't Say No"
Script: `ep4/script.md` (approved, part of EP2–EP5). Leo (8 lines) + Ray (25) + **Mia in person, first time speaking** (24 lines, Emma voice) → `SHOW_MIA` turns on by itself (3-person wide, Mia's bag + pink cup; check 'mia'/'pair' shots).
1. Copy `ep3/project` → `ep4/project` (tar; skip node_modules, out, review, batches.json, public/audio/line_*, public/audio/raw; `src/voice.json` = `{"dur": {}, "env": {}}`), `npm install`.
2. Script → `src/timeline.ts`; comps `Episode4`/`Episode4Vertical` (Root.tsx + stills.mjs); Overlays EP 4, title, STEPS (match Ray's spoken words), quote "Every yes to them is a no to you.", end card next = "I'm Always Tired"; Cover texts. Mia's lines use speaker 'mia' (voiced), not 'sms'.
3. Props: paper-cup tower (grows, wobbles, does NOT fall), coffee machine steam puff + "OUT OF ORDER" sign, chalkboard "5 DRINKS. MADE WITH LOVE." Mia's phone: boss text "Can you take the Saturday meeting?", she types "Let me check and get back to you.", boss replies "No problem, thanks!" (MIA_PHONE modes = Mia holds phone). Remove EP3 postcards/`cards`, `miapost`/`screentime`/`chat` unless reused.
4. Storyboard stills → director review → voices (Premium plan now: 600k credits until Jan 10 2027, 80k chars/request, so one or two batches is fine; still keep the 1400 ms pauses and check splits) → 10 s tests → full render (both formats can run in parallel at concurrency 1 on 4 CPUs, ~25 min) → scan + repair → verify sign-off → cover, .srt (`sms` label logic already in tools/make_srt.ts), post kit.
EP3 lessons: real voices ran 19% shorter than the estimate (3:29 → 2:50). `tail -2 a b` fails in bash; use `tail -n 2`.

## Director preferences
- Plain short English, cheap stills first, ask before spending credits, never start a long render they haven't seen.
- Keeps AI voices (Leo Brian, Ray Christopher, Mia Emma) + real-voice CREATOR sign-off on every end card.
- EP2: no Shorts requested yet (ask once).
