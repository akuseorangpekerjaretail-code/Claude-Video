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
- Storyboard approved ("go ahead"). Voices: 5 batches (batches.json, 1,982 chars). Dec 11 only 642 credits left → made batches 0, 1, 4 (jobs 65562/3/4), saved as public/audio/raw/chunk0/1/4.mp3, splits matched 12/10/4.
- TODO after 00:00 UTC Dec 12: batches 2 and 3 (~520 credits) → chunk2/chunk3.mp3, then `python3 tools/split_lines.py batches.json public/audio/raw`, then 10 s test clips.
- No-voice estimate 3:29 (6,282 frames) → expect ~2:50–3:00 with voices.

## NEXT: EP3 "Why Is Everyone Doing Better Than Me?"
Script: `ep3/script.md` (approved). Leo + Ray; Mia only on Leo's phone (post + texts) — so `SHOW_MIA` stays false (no 'mia' speaker lines).
1. Copy `ep2/project` → `ep3/project` (skip node_modules, out, public/audio/line_*, public/audio/raw, review, batches.json; empty `src/voice.json` to `{"dur": {}, "env": {}}`), `npm install`.
2. Put the script into `src/timeline.ts`; rename comps to `Episode3`/`Episode3Vertical` (Root.tsx + stills.mjs); Overlays: EP 3, title, STEPS (COMPARE YOU TO YOU / MUTE, DON'T SCROLL / TALK TO A REAL PERSON), quote "Don't compare your behind-the-scenes / to their highlight reel.", end card next = "I Can't Say No"; Cover texts.
3. Props: Ray's postcard wall (PARIS / ROME / LONDON) + one card flips to "I miss home. I miss you." (replace FactoryBoard). Phone: Mia's post "Living my dream ✨" (office view, reuse PicPromo), screen-time pop "2 h 41 min", chat with Mia (Leo types, Mia answers: "Working till midnight every day…", "Can I come to the stall tomorrow?"). Remove `factory`/`promo` EP2 bits.
4. Storyboard stills → director review → voices (check credits; ~1,300 needed; free 2,000/day resets 00:00 UTC; 10 requests/day) → 10 s test 16:9 + 9:16 → full render (background, concurrency 1) → scan → sign-off check → cover, .srt, post kit.

## Director preferences
- Plain short English, cheap stills first, ask before spending credits, never start a long render they haven't seen.
- Keeps AI voices (Leo Brian, Ray Christopher, Mia Emma) + real-voice CREATOR sign-off on every end card.
- EP2: no Shorts requested yet (ask once).
