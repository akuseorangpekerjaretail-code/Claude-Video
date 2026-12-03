import React from 'react';
import { Composition } from 'remotion';
import { Story } from './Story';
import { MarsSong, MarsThumb } from './mars/MarsSong';
import { tl as marsTl } from './mars/timeline';
import { FPS, timeline } from './timeline';
import { Episode, Short, Thumb, tl as oosTl } from './oos/OutOfStock';

export const Root: React.FC = () => (
  <>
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
  <Composition id="OosEpisode" component={Episode} durationInFrames={Math.round(oosTl.total * 30)} fps={30} width={1920} height={1080} />
  {oosTl.shorts.map((s, i) => (
    <Composition key={s.id} id={`Oos${s.id[0].toUpperCase()}${s.id.slice(1)}`} component={Short} defaultProps={{ idx: i }}
      durationInFrames={Math.round((s.end - s.start) * 30)} fps={30} width={1080} height={1920} />
  ))}
  <Composition id="OosThumb" component={Thumb} durationInFrames={1} fps={30} width={1280} height={720} />
  <Composition id="OosThumbVertical" component={Thumb} defaultProps={{ vertical: true }} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
