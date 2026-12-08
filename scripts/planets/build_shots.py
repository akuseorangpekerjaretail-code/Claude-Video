"""Shot list for 'Five Little Planets!' -> story/five-planets/shots.json (read by src/planets) and
story/five-planets/SHOTLIST.md (the frame-by-frame breakdown for the director).

Each shot starts on the song's beat grid (120 BPM, beat 0 at 0.44 s, cuts snapped to the nearest
eighth note) a little before its first sung word, so the picture lands with the voice."""
import json

tl = json.load(open('src/planets/timeline.json'))
FPS, BEAT0, BEAT = tl['fps'], tl['beat0'], tl['beat']
line = {l['id']: l for l in tl['lines']}


def snap(t, lead=0.3):
    t -= lead
    k = round((t - BEAT0) / (BEAT / 2))
    return round(BEAT0 + k * BEAT / 2, 3)


# (id, type, start: line id or seconds, params, camera, what happens on screen)
SHOTS = [
    ('S01', 'title', 0.0, {}, 'Wide, still', 'Night sky fades up, stars twinkle on the beat. Title "Five Little Planets!" bounces in letter by letter. Little Rocket waits on a launch pad, blinking.'),
    ('S02', 'countdown', 'L00', {}, 'Medium on Rocket', 'Rocket wakes up and nods on "Ready, rocket?". Big numbers 3, 2, 1 pop on each sung number; Rocket shakes, smoke puffs.'),
    ('S03', 'launch', 5.69, {}, 'Camera rides up with Rocket', 'Blast off! Rocket zooms up through the stars with a wobbly flame and puff trail; stars stream past. "Fun!" sparkle burst.'),
    ('S04', 'lookup', 'L02', {}, 'Wide, slow push-in', 'Rocket stops, looks left and right. Five mystery silhouettes with "?" twinkle in the sky.'),
    ('S05', 'meetFive', 'L03', {}, 'Wide', 'Silhouettes pop into the five planets one by one on the beat (Mercury, Venus, Earth, Mars, Jupiter); on "count with me" they all wave.'),
    ('S06', 'meet', 'L04', {'who': 'mercury', 'n': 1}, 'Medium close on Mercury', 'Mercury hops in, small and grey with craters. Badge "1" and name MERCURY. Sparkle "bright" twinkles on "bright".'),
    ('S07', 'zoom', 'L05', {}, 'Wide on the Sun', 'Happy Sun in the middle; Mercury zooms round and round its orbit with speed lines, waving each lap.'),
    ('S08', 'meet', 'L06', {'who': 'venus', 'n': 2}, 'Medium close on Venus', 'Venus floats in, creamy yellow. Badge "2", name VENUS. Soft rays shine and turn behind her on "shining so bright".'),
    ('S09', 'cloudy', 'L07', {}, 'Medium, gentle drift', 'Puffy clouds swirl around Venus; she peeks out and blushes on "lovely sight", little hearts float up.'),
    ('S10', 'meet', 'L08', {'who': 'earth', 'n': 3}, 'Medium close on Earth', 'Earth bounces in, blue and green. Badge "3", name EARTH. On "our home" a heart pops above her.'),
    ('S11', 'oceans', 'L09', {}, 'Slow push-in on Earth', 'Waves splash and fish jump on "oceans", little trees pop up on "forests"; Earth hugs on "me and you".'),
    ('S12', 'orbit', 'L10', {'center': 'none'}, 'Wide', 'CHORUS. All five planets spin round in a big carousel, swaying to the beat, singing.'),
    ('S13', 'dance', 'L12', {'variant': 'sky'}, 'Wide; sky turns bright blue', 'Sky brightens to blue. Planets go round and round, then rise "way up high" and sway side to side, dancing together.'),
    ('S14', 'count', 'L14', {}, 'Wide, row', 'Planets in a row. Each one jumps and gets its big number on "One, two, three, four, five!"; on "come alive" they all spring up with sparkles.'),
    ('S15', 'spin', 'L16', {}, 'Wide', 'Every "spin" = every planet does a twirl. "Happy planets dancing around": wiggle dance with star confetti.'),
    ('S16', 'meet', 'L18', {'who': 'mars', 'n': 4}, 'Medium close on Mars', 'VERSE 2. Mars stomps in, red and rocky. Badge "4", name MARS. Glows warm on "red and bright".'),
    ('S17', 'rocky', 'L19', {}, 'Medium', 'Little rocks bounce up around Mars on the beat; Mars juggles them and grins "what a sight!".'),
    ('S18', 'meet', 'L20', {'who': 'jupiter', 'n': 5}, 'Camera pulls back wide', 'Jupiter, the biggest, rises in: so big the camera pulls back to fit him. Badge "5", name JUPITER, mighty flex.'),
    ('S19', 'storm', 'L21', {}, 'Push-in to the storm', 'The Great Red Spot swirls into a spinning storm with whirly lines; Jupiter laughs.'),
    ('S20', 'hooray', 'L22', {}, 'Wide', 'All five jump on each "hooray!" with confetti.'),
    ('S21', 'names', 'L23', {}, 'Wide, row', 'Name tags pop under each planet, left to right: "We learned their names today!"'),
    ('S22', 'orbit', 'L24', {'center': 'sun'}, 'Wide', 'CHORUS 2. Planets circle the smiling Sun this time, floating and bobbing.'),
    ('S23', 'dance', 'L26', {'variant': 'conga'}, 'Wide; bright blue sky', 'Round-and-round conga line looping through the sky, then a sway dance on "dancing together".'),
    ('S24', 'count', 'L28', {}, 'Wide, row', 'Counting again: one jump and one number per word, then "come alive" sparkle jump.'),
    ('S25', 'spin', 'L30', {}, 'Wide', 'Spin, spin, spin: three twirls on the three "spin"s.'),
    ('S26', 'ask', 'L31', {}, 'Medium on Rocket + planets', 'BRIDGE. Rocket flies back with a big "?". "Can you count them?" ... huge "YES, WE CAN!" bubble; planets nod.'),
    ('S27', 'ask2', 'L32', {}, 'Wide, row', 'Planets line up. "Count the planets!" ... "YES, WE CAN!" with thumbs-up stars.'),
    ('S28', 'callout', 'L33', {'who': 'mercury', 'n': 1}, 'Close on Mercury', 'Mercury hops forward: giant "1" bounces in on "ONE!"'),
    ('S29', 'callout', 'L34', {'who': 'venus', 'n': 2}, 'Close on Venus', 'Venus hops forward: giant "2" on "TWO!"'),
    ('S30', 'callout', 'L35', {'who': 'earth', 'n': 3}, 'Close on Earth', 'Earth hops forward: giant "3" on "THREE!"'),
    ('S31', 'callout', 'L36', {'who': 'mars', 'n': 4}, 'Close on Mars', 'Mars hops forward: giant "4" on "FOUR!"'),
    ('S32', 'callout', 'L37', {'who': 'jupiter', 'n': 5}, 'Close on Jupiter', 'Jupiter hops forward: giant "5" on "FIVE!"'),
    ('S33', 'clap', 'L38', {}, 'Wide', 'CLAP badge. Planets clap on the beat, then reach both arms up to "touch the sky".'),
    ('S34', 'floatby', 'L39', {}, 'Wide, drifting', 'The five planets float by across the sky in a gentle wave line.'),
    ('S35', 'orbit', 'L40', {'center': 'sun', 'big': True}, 'Wide', 'FINAL CHORUS. Big carousel around the Sun with rainbow orbit trails.'),
    ('S36', 'dance', 'L42', {'variant': 'party'}, 'Wide; blue sky + confetti', 'Biggest dance: round and round, way up high, confetti and twinkles.'),
    ('S37', 'count', 'L44', {}, 'Wide, row', 'Last count: numbers 1-5 pop, "come alive" jump with sparkles.'),
    ('S38', 'spin', 'L46', {}, 'Wide', 'Spin, spin, spin around!'),
    ('S39', 'hello', 160.94, {}, 'Wide, row', 'OUTRO. Mercury and Venus wave in on the beats before the vocal (their names are not sung), then Earth, Mars and Jupiter wave as each is named; everyone waves on "hello".'),
    ('S40', 'goodnight', 'L49', {}, 'Slow pull-back; sky darkens', 'Planets shine bright, then wave goodbye; eyes get sleepy on "goodnight". Moon-soft colours.'),
    ('S41', 'blastoff', 'L51', {}, 'Medium on Rocket, then wide', 'Rocket returns, countdown 3, 2, 1 numbers, "Blast off!" and it zooms up and away. End card: "Bye bye, planets!"'),
]

out = []
for i, (sid, typ, start, params, cam, desc) in enumerate(SHOTS):
    t0 = float(start) if isinstance(start, (int, float)) else snap(line[start]['start'])
    out.append({'id': sid, 'type': typ, 'start': t0, 'params': params, 'camera': cam, 'desc': desc})
for i, s in enumerate(out):
    s['end'] = out[i + 1]['start'] if i + 1 < len(out) else tl['total']
    s['lines'] = [l['id'] for l in tl['lines'] if s['start'] - 0.5 <= l['start'] < s['end'] - 0.3]
json.dump({'shots': out}, open('story/five-planets/shots.json', 'w'), indent=1)


def tc(t):
    f = round(t * FPS)
    return f"{f // (60 * FPS):d}:{(f // FPS) % 60:02d}:{f % FPS:02d}"


SECTION = {'intro': 'Intro - exciting & playful', 'verse1': 'Verse 1 - meet the planets', 'chorus1': 'Chorus',
           'verse2': 'Verse 2 - continue counting', 'chorus2': 'Chorus (repeat)', 'bridge': 'Bridge - counting game',
           'final': 'Final chorus - big & energetic', 'outro': 'Outro - sweet & gentle'}
md = ['# Five Little Planets! - frame-by-frame shot list', '',
      'Song: `public/planets/song.wav`, 3:00, 120 BPM, 4/4 (1 beat = 0.5 s = 15 frames, 1 bar = 2 s = 60 frames; '
      'first beat at 0.44 s). Video: 30 fps, 5,400 frames, rendered twice: 16:9 (1920x1080) and 9:16 (1080x1920).', '',
      'Timecode is `m:ss:ff` (ff = frame 0-29). Word times come from Whisper alignment of the real recording '
      '(`story/five-planets/whisper_words.json`) with hand fixes in `scripts/planets/build_timeline.py`.', '',
      'Every character move is keyed to these numbers: planets bounce on each beat, mouths open on each sung word, '
      'numbers and name tags pop on the exact word.', '']
sec = None
for s in out:
    ls = [line[i] for i in s['lines']]
    if ls and ls[0]['sec'] != sec:
        sec = ls[0]['sec']
        md += [f'## {SECTION[sec]}', '']
    elif not ls and sec is None:
        md += ['## Cold open', '']
        sec = 'open'
    f0, f1 = round(s['start'] * FPS), round(s['end'] * FPS) - 1
    md += [f"### {s['id']} - {tc(s['start'])} to {tc(s['end'])} (frames {f0}-{f1}, {f1 - f0 + 1} frames, {(s['end'] - s['start']) / BEAT:.0f} beats)",
           f"- **Camera:** {s['camera']}", f"- **Action:** {s['desc']}"]
    if ls:
        md += ['', '| Lyric | Starts | Frame | Word cues (frame) |', '|---|---|---|---|']
        for l in ls:
            cues = ' '.join(f"{w['w']}&nbsp;{round(w['s'] * FPS)}" for w in l['words'])
            md.append(f"| {l['text']} | {tc(l['start'])} | {round(l['start'] * FPS)} | {cues} |")
    md.append('')
md += ['## Not sung in the recording', '',
       'These sheet lines are not audible in the song file, so they have no caption: '
       '"Happy planets dancing around!" (chorus 2), "Space adventure all around!" (final chorus) and "Mercury, Venus," (outro, the line starts at "Earth so blue"). '
       'In chorus 1, "Happy planets dancing around!" is sung quickly and blurred (66.5 s); the caption shows the sheet words.', '']
open('story/five-planets/SHOTLIST.md', 'w').write('\n'.join(md))
for s in out:
    print(s['id'], f"{s['start']:7.2f}-{s['end']:7.2f}", s['type'], s['lines'])
