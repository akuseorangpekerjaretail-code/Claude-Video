// Generates one narration WAV per story line with Gemini text-to-speech.
// Usage: NODE_USE_ENV_PROXY=1 node scripts/gen-voice.mjs [--force] [lineId ...]
import fs from 'node:fs';
import path from 'node:path';
import { gemini, pickModel, inlinePart } from './gemini.mjs';

const root = path.resolve(import.meta.dirname, '..');
const story = JSON.parse(fs.readFileSync(path.join(root, 'story/script.json'), 'utf8'));
const outDir = path.join(root, 'public/audio/lines');
fs.mkdirSync(outDir, { recursive: true });
const args = process.argv.slice(2);
const force = args.includes('--force');
const only = args.filter((a) => !a.startsWith('--'));

const model = await pickModel('GEMINI_TTS_MODEL', [
  'gemini-2.5-pro-preview-tts', 'gemini-2.5-flash-preview-tts', 'gemini-2.5-pro-tts', 'gemini-2.5-flash-tts',
]);
console.log(`TTS model: ${model}`);

function wav(pcm, rate) {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVE', 8);
  h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(rate, 24); h.writeUInt32LE(rate * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
  h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}

for (const line of story.lines) {
  const out = path.join(outDir, `${line.id}.wav`);
  if (only.length && !only.includes(line.id)) continue;
  if (fs.existsSync(out) && !force) { console.log(`skip ${line.id}`); continue; }
  const v = story.voices[line.speaker];
  console.log(`tts ${line.id} [${line.speaker}/${v.voice}] ${line.text}`);
  const json = await gemini(`models/${model}:generateContent`, {
    contents: [{ role: 'user', parts: [{ text: `${v.style} Say exactly this, nothing else:\n${line.text}` }] }],
    generationConfig: {
      responseModalities: ['AUDIO'],
      speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: v.voice } } },
    },
  });
  const audio = inlinePart(json, 'audio/');
  const rate = Number(/rate=(\d+)/.exec(audio.mimeType)?.[1] ?? 24000);
  fs.writeFileSync(out, wav(Buffer.from(audio.data, 'base64'), rate));
}
console.log('Voices done. Next: python3 scripts/build_timeline.py');
