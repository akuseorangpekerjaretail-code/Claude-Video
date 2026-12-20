import React from 'react';
import { Composition } from 'remotion';
import { Story } from './Story';
import { MarsSong, MarsThumb } from './mars/MarsSong';
import { tl as marsTl } from './mars/timeline';
import { KindnessSong, KindnessThumb, kindnessFrames } from './kindness/KindnessSong';
import { FPS, timeline } from './timeline';

export const Root: React.FC = () => (
  <>
  <Composition id="KindnessWide" component={KindnessSong} defaultProps={{ layout: 'wide' as const }} durationInFrames={kindnessFrames} fps={30} width={1920} height={1080} />
  <Composition id="KindnessTall" component={KindnessSong} defaultProps={{ layout: 'tall' as const }} durationInFrames={kindnessFrames} fps={30} width={1080} height={1920} />
  <Composition id="KindnessThumbWide" component={KindnessThumb} defaultProps={{ layout: 'wide' as const }} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="KindnessThumbTall" component={KindnessThumb} defaultProps={{ layout: 'tall' as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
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
