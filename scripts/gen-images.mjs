// Generates scene backgrounds and character sprites with Gemini image models.
// Usage: NODE_USE_ENV_PROXY=1 node scripts/gen-images.mjs [--force] [id ...]
import fs from 'node:fs';
import path from 'node:path';
import { gemini, pickModel, inlinePart } from './gemini.mjs';

const root = path.resolve(import.meta.dirname, '..');
const art = JSON.parse(fs.readFileSync(path.join(root, 'story/art.json'), 'utf8'));
const rawDir = path.join(root, 'assets/raw');
fs.mkdirSync(rawDir, { recursive: true });

const args = process.argv.slice(2);
const force = args.includes('--force');
const only = args.filter((a) => !a.startsWith('--'));

const KEYS = { green: 'pure chroma-key green #00FF00', magenta: 'pure chroma-key magenta #FF00FF' };

const model = await pickModel('GEMINI_IMAGE_MODEL', [
  'gemini-3-pro-image-preview', 'gemini-3-pro-image', 'gemini-3-flash-image',
  'gemini-2.5-flash-image', 'gemini-2.5-flash-image-preview',
]);
console.log(`Image model: ${model}`);

async function generate(id, prompt, aspectRatio, refId) {
  const out = path.join(rawDir, `${id}.png`);
  if (fs.existsSync(out) && !force) return console.log(`skip ${id} (exists)`);
  if (only.length && !only.includes(id)) return;
  const parts = [];
  if (refId) {
    const ref = path.join(rawDir, `${refId}.png`);
    parts.push({ inlineData: { mimeType: 'image/png', data: fs.readFileSync(ref).toString('base64') } });
  }
  parts.push({ text: prompt });
  console.log(`gen ${id} ...`);
  const json = await gemini(`models/${model}:generateContent`, {
    contents: [{ role: 'user', parts }],
    generationConfig: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio } },
  });
  const img = inlinePart(json, 'image/');
  fs.writeFileSync(out, Buffer.from(img.data, 'base64'));
  console.log(`  -> ${path.relative(root, out)}`);
}

for (const bg of art.backgrounds) {
  await generate(bg.id, `${bg.prompt}\n\nStyle: ${art.style}`, '16:9');
}
// Sprites without a reference first, so the reference images exist.
const sprites = [...art.sprites].sort((a, b) => !!a.ref - !!b.ref);
for (const s of sprites) {
  const rules = art.character_rules.replace('{KEY}', KEYS[s.key]);
  await generate(s.id, `${s.prompt}\n\n${rules}\n\nStyle: ${art.style}`, '1:1', s.ref);
}
console.log('Images done. Next: python3 scripts/key_sprites.py');
