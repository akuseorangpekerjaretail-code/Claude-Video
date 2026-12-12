import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
const frames = process.argv.slice(2).map(Number);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const opts = {serveUrl, id: process.env.COMP||'Episode10', chromiumOptions: {gl: 'angle'}, browserExecutable: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'};
const composition = await selectComposition(opts);
for (const f of frames) {
  await renderStill({...opts, composition, frame: f, output: `out/${process.env.COMP||'Episode10'}-f${String(f).padStart(5,'0')}.png`, scale: Number(process.env.SCALE||0.5)});
  console.log('done', f);
}
