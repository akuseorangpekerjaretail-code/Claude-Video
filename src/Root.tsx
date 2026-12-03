import React from 'react';
import { Composition } from 'remotion';
import { Story } from './Story';
import { FPS as CUTI_FPS, MotionComic, MotionComicThumb, TL } from './comic/MotionComic';
import cutiTl from './cuti/timeline.json';
import amiraTl from './amira/timeline.json';
import cerminTl from './cermin/timeline.json';
import managerTl from './manager/timeline.json';
import scamTl from './scam/timeline.json';
import scam2Tl from './scam2/timeline.json';

const comics: [string, TL][] = [['Cuti', cutiTl as TL], ['Amira', amiraTl as TL], ['Cermin', cerminTl as TL], ['Manager', managerTl as TL], ['Scam', scamTl as TL], ['Scam2', scam2Tl as TL]];
import { MarsSong, MarsThumb } from './mars/MarsSong';
import { tl as marsTl } from './mars/timeline';
import { FPS, timeline } from './timeline';

export const Root: React.FC = () => (
  <>
  {comics.map(([id, tl]) => (
    <React.Fragment key={id}>
      <Composition id={id} component={MotionComic} defaultProps={{ tl }} durationInFrames={Math.round(tl.total * CUTI_FPS)} fps={CUTI_FPS} width={1080} height={1920} />
      <Composition id={`${id}Thumb`} component={MotionComicThumb} defaultProps={{ tl }} durationInFrames={1} fps={CUTI_FPS} width={1080} height={1920} />
    </React.Fragment>
  ))}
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
