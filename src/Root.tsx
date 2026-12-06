import React from 'react';
import { Composition } from 'remotion';
import { Story } from './Story';
import { MarsSong, MarsThumb } from './mars/MarsSong';
import { tl as marsTl } from './mars/timeline';
import { MoonSong, MoonThumb } from './moon/MoonSong';
import { tl as moonTl } from './moon/timeline';
import { FPS, timeline } from './timeline';

export const Root: React.FC = () => (
  <>
  <Composition id="MoonSong" component={MoonSong} durationInFrames={Math.round(moonTl.total * 30)} fps={30} width={1920} height={1080} />
  <Composition id="MoonThumb" component={MoonThumb} durationInFrames={1} fps={30} width={1280} height={720} />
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
