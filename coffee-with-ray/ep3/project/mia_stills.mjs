import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const base = {serveUrl, chromiumOptions: {gl: 'angle'}, browserExecutable: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'};
const jobs = [
  ['MiaScene', {mode: 'scene'}, 'mia_scene'],
  ['MiaFace', {mode: 'face', emo: 'happy', phone: true}, 'mia_happy'],
  ['MiaFace', {mode: 'face', emo: 'sad'}, 'mia_sad'],
  ['MiaFace', {mode: 'face', emo: 'surprised'}, 'mia_surprised'],
  ['MiaFace', {mode: 'face', emo: 'smirk'}, 'mia_smirk'],
];
for (const [id, inputProps, name] of jobs) {
  const o = {...base, id, inputProps};
  const composition = await selectComposition(o);
  await renderStill({...o, composition, frame: 0, output: `out/${name}.png`, scale: 1});
  console.log('done', name);
}
