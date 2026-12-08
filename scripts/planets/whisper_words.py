"""Transcribe the song with Whisper (word timestamps) -> story/five-planets/whisper_words.json.
Slow on CPU (~10 min). Only needed if the song changes; build_timeline.py reads the saved JSON."""
import json, subprocess, tempfile, os, whisper
SONG = 'public/planets/song.wav'
WINDOWS = [(0, 32), (58, 70), (110, 124), (150, 180)]  # regions where a whole-song pass drifts
m = whisper.load_model('medium.en')
tmp = tempfile.mkdtemp()
def tx(path, prompt):
    r = m.transcribe(path, word_timestamps=True, language='en', condition_on_previous_text=False, initial_prompt=prompt)
    return [(w['word'].strip(), w['start'], w['end']) for s in r['segments'] for w in s['words']]
full16 = os.path.join(tmp, 'song16.wav')
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', SONG, '-ac', '1', '-ar', '16000', full16], check=True)
full = [(w, round(s, 2), round(e, 2)) for w, s, e in tx(full16, 'Five little planets. Mercury, Venus, Earth, Mars, Jupiter. Ready, rocket? Three, two, one!')]
clips = {}
for a, b in WINDOWS:
    c = os.path.join(tmp, f'c{a}.wav')
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-ss', str(a), '-t', str(b - a), '-i', full16, c], check=True)
    clips[str(a)] = [(w, round(s + a, 2), round(e + a, 2)) for w, s, e in tx(c, 'Kids song about planets: Mercury, Venus, Earth, Mars, Jupiter.')]
json.dump({'note': 'Whisper medium.en word timings', 'full': full, 'clips': clips}, open('story/five-planets/whisper_words.json', 'w'))
print('ok')
