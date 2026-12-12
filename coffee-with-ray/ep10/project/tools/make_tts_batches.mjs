// Usage (from project dir): npx tsx <skill>/scripts/make_tts_batches.mjs > batches.json
// Splits every dialogue line in src/timeline.ts into TTS batches (<=480 chars, <=100 lines)
// for multi_voice_to_speech. Each line is followed by a 1400 ms pause so split_lines.py can cut them apart.
// Voice tokens can expire: if a call fails, re-list voices (list_voices en, provider Azure) and pass the new token via env.
import path from 'node:path';
const {SCRIPT} = await import(path.resolve('src/timeline.ts'));
// Approved voices (TTS Maker, Azure Natural, 0.5 credit/char). Tokens as of EP4 (Dec 2026).
const V = {
  ray: process.env.RAY_VOICE || 'v1:R1ZnFW79Lr2KUVghyEn42MNLvErRcw44M0eKbNuhJ41vpYBIz9SBothgy96uSqed04Uo', // Christopher (US)
  leo: process.env.LEO_VOICE || 'v1:9kGET5ZqvfLsgMOnEZ9R6YfarzNaSiZiN_1lO0STXv5mbT5quEC9Y-eBwcVb', // Brian (US)
  dave: process.env.DAVE_VOICE || 'v1:PgqoydYNYLyVpBucTRSMWrNlDXWMExWu99M9Dn9rTlGAMLyrtPnDR73Rz3qP', // Roger (US, lively) — EP10 Dave
  mia: process.env.MIA_VOICE || 'v1:QjhY5KgzXNetptPcCMvOl4RrSE-63jFP-6e6KJzSsjGUJ4vTbBFvmBywT-4', // Emma (US)
};
const lines = SCRIPT.filter((x) => x.kind === 'line').map((l, i) => ({i, speaker: l.speaker, silent: l.speaker === 'sms', text: l.text.replace(/\*/g, '').replace(/\b[A-Z]{2,}\b/g, (w) => w.toLowerCase())}));
// 'sms' lines (texts shown on the phone) have no voice: skip them, keep their index numbers.
const voiced = lines.filter((l) => !l.silent);
const chunks = [];
let cur = [], n = 0;
for (const l of voiced) {
  if (!V[l.speaker]) throw new Error('No voice for speaker ' + l.speaker);
  if (n + l.text.length > Number(process.env.MAX_CHARS || 480) || cur.length >= 100) { chunks.push(cur); cur = []; n = 0; }
  cur.push(l); n += l.text.length;
}
if (cur.length) chunks.push(cur);
console.log(JSON.stringify(chunks.map((c) => ({lines: c.map((l) => l.i), segments: c.map((l) => ({text: l.text, voice: V[l.speaker], pause_after_ms: 1400}))})), null, 1));
