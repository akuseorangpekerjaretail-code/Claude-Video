import React from 'react';
import { Composition } from 'remotion';
import { Story } from './Story';
import { MarsSong, MarsThumb } from './mars/MarsSong';
import { tl as marsTl } from './mars/timeline';
import { SunSong, SunThumb } from './sun/SunSong';
import { tl as sunTl } from './sun/timeline';
import { FPS, timeline } from './timeline';

export const Root: React.FC = () => (
  <>
  <Composition id="SunSongWide" component={SunSong} durationInFrames={Math.round(sunTl.total * 30)} fps={30} width={1920} height={1080} />
  <Composition id="SunSongTall" component={SunSong} durationInFrames={Math.round(sunTl.total * 30)} fps={30} width={1080} height={1920} />
  <Composition id="SunThumbWide" component={SunThumb} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="SunThumbTall" component={SunThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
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
