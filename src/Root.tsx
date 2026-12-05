import React from 'react';
import { Composition } from 'remotion';
import { Story } from './Story';
import { MarsSong, MarsThumb } from './mars/MarsSong';
import { tl as marsTl } from './mars/timeline';
import { PlanetsDance } from './planets/PlanetsDance';
import { PlanetsThumbArt as PlanetsThumb } from './planets/Thumb';
import { FPS, timeline } from './timeline';

export const Root: React.FC = () => (
  <>
  <Composition id="PlanetsDance16x9" component={PlanetsDance} durationInFrames={150 * 30} fps={30} width={1920} height={1080} />
  <Composition id="PlanetsDance9x16" component={PlanetsDance} durationInFrames={150 * 30} fps={30} width={1080} height={1920} />
  <Composition id="PlanetsThumb16x9" component={PlanetsThumb} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="PlanetsThumb9x16" component={PlanetsThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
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
