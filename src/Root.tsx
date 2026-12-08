import React from 'react';
import { Composition } from 'remotion';
import { Story } from './Story';
import { MarsSong, MarsThumb } from './mars/MarsSong';
import { tl as marsTl } from './mars/timeline';
import { FPS, timeline } from './timeline';
import { RocketSong } from './rocket/RocketSong';
import { RocketThumb, RocketThumbAlt } from './rocket/Thumb';
import { tl as rocketTl } from './rocket/timeline';

export const Root: React.FC = () => (
  <>
  <Composition
    id="RocketSong16x9"
    component={RocketSong}
    defaultProps={{ land: true }}
    durationInFrames={Math.round(rocketTl.total * 30)}
    fps={30}
    width={1920}
    height={1080}
  />
  <Composition
    id="RocketSong9x16"
    component={RocketSong}
    defaultProps={{ land: false }}
    durationInFrames={Math.round(rocketTl.total * 30)}
    fps={30}
    width={1080}
    height={1920}
  />
  <Composition id="RocketThumb16x9" component={RocketThumb} defaultProps={{ land: true }} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="RocketThumb16x9v2" component={RocketThumbAlt} defaultProps={{ v: 2 as const }} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="RocketThumb16x9v3" component={RocketThumbAlt} defaultProps={{ v: 3 as const }} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="RocketThumb9x16" component={RocketThumb} defaultProps={{ land: false }} durationInFrames={1} fps={30} width={1080} height={1920} />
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
