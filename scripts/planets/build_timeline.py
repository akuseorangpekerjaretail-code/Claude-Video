"""Lyric sheet + Whisper word timings + hand fixes -> src/planets/timeline.json.
Song: 120 BPM 4/4, first beat at 0.44 s (measured from onset flux), so beat n = 0.44 + 0.5 n."""
import json, re, difflib
NUM = {'1': 'one', '2': 'two', '3': 'three', '4': 'four', '5': 'five'}
def norm(w):
    w = re.sub(r"[^a-z0-9']", '', w.lower().strip())
    return NUM.get(w, w)

ww_raw = json.load(open('story/five-planets/whisper_words.json'))
wins = [(float(a), float(a) + {0: 32, 58: 12, 110: 14, 150: 30}[int(float(a))]) for a in ww_raw['clips']]
ww = [(norm(w), s, e) for w, s, e in ww_raw['full'] if not any(a <= s < b for a, b in wins)]
for lst in ww_raw['clips'].values():
    ww += [(norm(w), s, e) for w, s, e in lst]
ww = sorted([w for w in ww if w[0]], key=lambda w: w[1])

lines, sec, skipped = [], None, []
for raw in open('story/five-planets/lyrics.txt'):
    raw = raw.strip()
    if not raw or raw.startswith('# '):
        continue
    if raw.startswith('#'):
        sec = raw[1:]; continue
    if raw.startswith('- '):
        skipped.append((sec, raw[2:])); continue
    words, resp = [], False
    for tok in raw.split():
        if tok.startswith('['): resp = True
        clean = tok.strip('[]')
        words.append({'w': clean, 'n': norm(clean), 'resp': resp})
        if tok.endswith(']'): resp = False
    lines.append({'sec': sec, 'text': raw.replace('[', '').replace(']', ''), 'words': words})

L = [(i, j) for i, l in enumerate(lines) for j in range(len(l['words']))]
sm = difflib.SequenceMatcher(None, [lines[i]['words'][j]['n'] for i, j in L], [w[0] for w in ww], autojunk=False)
for blk in sm.get_matching_blocks():
    for k in range(blk.size):
        i, j = L[blk.a + k]
        lines[i]['words'][j]['s'] = ww[blk.b + k][1]

# Hand fixes (seconds), checked against focused Whisper passes. key = (line index, word index).
FIX = {
    (0, 0): 3.66, (0, 1): 4.55, (0, 2): 5.04, (0, 3): 5.22, (0, 4): 5.42,
    (8, 2): 32.9,
    (17, 0): 66.5, (17, 1): 66.78, (17, 2): 67.05, (17, 3): 67.4,      # sung blurred ("let me cry")
    (18, 0): 67.98, (18, 3): 69.7,
    (31, 0): 114.45, (31, 1): 114.8, (31, 2): 115.1, (31, 3): 115.75,  # heard as "happy mountain"
    (33, 1): 123.6,
    (44, 0): 154.06, (44, 2): 154.85, (44, 3): 155.3, (44, 4): 155.8,
    (45, 0): 156.2,
    (47, 0): 160.95, (47, 1): 161.45,
    (51, 0): 173.6, (51, 1): 174.64, (51, 2): 175.5, (52, 0): 176.68, (52, 1): 176.98,
}
for (i, j), t in FIX.items():
    lines[i]['words'][j]['s'] = t

for i, l in enumerate(lines):
    ws = l['words']
    # Whisper stretches a line's first word back to the previous phrase: pull it up to one beat before the second.
    if len(ws) > 1 and 's' in ws[0] and 's' in ws[1] and (i, 0) not in FIX and ws[1]['s'] - ws[0]['s'] > 0.6:
        ws[0]['s'] = round(ws[1]['s'] - 0.45, 2)
    # Fill any unmatched word by spacing it between its neighbours.
    for j, w in enumerate(ws):
        if 's' not in w:
            prev = ws[j - 1]['s'] if j else None
            nxt = next((x['s'] for x in ws[j + 1:] if 's' in x), None)
            if prev is None: prev = nxt - 0.4
            gap = [k for k in range(j, len(ws)) if 's' not in ws[k]]
            n = len(gap) + 1
            nxt = nxt if nxt is not None else prev + 0.35 * n
            w['s'] = round(prev + (nxt - prev) / n, 2)
for i, l in enumerate(lines):
    ws = l['words']
    nxt_line = lines[i + 1]['words'][0]['s'] if i + 1 < len(lines) else 179.5
    for j, w in enumerate(ws):
        nxt = ws[j + 1]['s'] if j + 1 < len(ws) else min(nxt_line - 0.05, w['s'] + 0.9)
        w['e'] = round(min(nxt, w['s'] + 0.9), 2)
    l['start'] = ws[0]['s']
    l['end'] = ws[-1]['e']
    l['id'] = f'L{i:02d}'

BPM, BEAT0 = 120, 0.44
out = {
    'title': 'Five Little Planets!', 'bpm': BPM, 'beat': 60 / BPM, 'beat0': BEAT0, 'fps': 30, 'total': 180.0,
    'lines': [{'id': l['id'], 'sec': l['sec'], 'text': l['text'], 'start': l['start'], 'end': l['end'],
               'words': [{'w': w['w'], 's': w['s'], 'e': w['e'], **({'resp': True} if w['resp'] else {})} for w in l['words']]}
              for l in lines],
}
json.dump(out, open('src/planets/timeline.json', 'w'), indent=1)
for l in lines:
    print(f"{l['id']} {l['start']:7.2f}-{l['end']:7.2f} f{round(l['start']*30):5d}  {l['text']}")
print('not sung:', skipped)
