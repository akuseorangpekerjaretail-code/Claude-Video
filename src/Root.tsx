import React from 'react';
import { Composition } from 'remotion';
import { Story } from './Story';
import { Cuti, CutiThumb, FPS as CUTI_FPS } from './cuti/Cuti';
import cutiTl from './cuti/timeline.json';
import { MarsSong, MarsThumb } from './mars/MarsSong';
import { tl as marsTl } from './mars/timeline';
import { FPS, timeline } from './timeline';

export const Root: React.FC = () => (
  <>
  <Composition id="Cuti" component={Cuti} durationInFrames={Math.round(cutiTl.total * CUTI_FPS)} fps={CUTI_FPS} width={1080} height={1920} />
  <Composition id="CutiThumb" component={CutiThumb} durationInFrames={1} fps={CUTI_FPS} width={1080} height={1920} />
  <Composition
    id="MarsSong"
    component={MarsSong}
    durationInFrames={Math.round(marsTl.total * 30)}
    fps={30}
    width={1080}
    height={1920}
  />
  <Composition id="MarsThumb" component={MarsThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition
    id="SaturnStory"
    component={Story}
    durationInFrames={Math.round(timeline.total * FPS)}
    fps={FPS}
    width={1920}
    height={1080}
  />
  </>
);
