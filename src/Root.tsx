import React from 'react';
import { Composition } from 'remotion';
import { Story } from './Story';
import { FPS, timeline } from './timeline';

export const Root: React.FC = () => (
  <Composition
    id="SaturnStory"
    component={Story}
    durationInFrames={Math.round(timeline.total * FPS)}
    fps={FPS}
    width={1920}
    height={1080}
  />
);
