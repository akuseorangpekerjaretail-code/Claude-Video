import React from 'react';
import { Composition } from 'remotion';
import { Story } from './Story';
import { MarsSong, MarsThumb } from './mars/MarsSong';
import { tl as marsTl } from './mars/timeline';
import { FPS, timeline } from './timeline';
import { FivePlanets, FivePlanetsThumb } from './planets/FivePlanets';
import { tl as planetsTl } from './planets/tl';
import { ThumbCount, ThumbLineup, ThumbRocket } from './planets/Thumbs';
import { CoverCount, CoverLineup, CoverRocket } from './planets/ThumbsV';

export const Root: React.FC = () => (
  <>
  <Composition id="FivePlanets-16x9" component={FivePlanets} durationInFrames={Math.round(planetsTl.total * 30)} fps={30} width={1920} height={1080} />
  <Composition id="FivePlanets-9x16" component={FivePlanets} durationInFrames={Math.round(planetsTl.total * 30)} fps={30} width={1080} height={1920} />
  <Composition id="FivePlanetsYT-Lineup" component={ThumbLineup} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="FivePlanetsYT-Count" component={ThumbCount} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="FivePlanetsYT-Rocket" component={ThumbRocket} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="FivePlanetsCover-Lineup" component={CoverLineup} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="FivePlanetsCover-Count" component={CoverCount} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="FivePlanetsCover-Rocket" component={CoverRocket} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="FivePlanetsThumb-16x9" component={FivePlanetsThumb} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="FivePlanetsThumb-9x16" component={FivePlanetsThumb} durationInFrames={1} fps={30} width={1080} height={1920} />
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
