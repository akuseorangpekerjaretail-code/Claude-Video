import React from 'react';
import { Composition } from 'remotion';
import { Story } from './Story';
import { makeComic, type ComicStory } from './comic/ComicShort';
import bos from '../story/bos.json';
import tour from '../story/tour.json';
import kaunter from '../story/kaunter.json';
import stor from '../story/stor.json';
import lewat from '../story/lewat.json';
import alarm from '../story/alarm.json';
import checkin from '../story/checkin.json';

const BosVideo = makeComic(bos as ComicStory);
const TourVideo = makeComic(tour as ComicStory);
const KaunterVideo = makeComic(kaunter as ComicStory);
const StorVideo = makeComic(stor as ComicStory);
const LewatVideo = makeComic(lewat as ComicStory);
const AlarmVideo = makeComic(alarm as ComicStory);
const CheckinVideo = makeComic(checkin as ComicStory);
import { HanisFold } from './hanis/HanisFold';
import { MarsSong, MarsThumb } from './mars/MarsSong';
import { tl as marsTl } from './mars/timeline';
import { FPS, timeline } from './timeline';

export const Root: React.FC = () => (
  <>
  <Composition id="HanisLipatBaju169" component={HanisFold} durationInFrames={150} fps={30} width={1920} height={1080} />
  <Composition id="HanisLipatBaju916" component={HanisFold} durationInFrames={150} fps={30} width={1080} height={1920} />
  <Composition id="BosScreenshot" component={BosVideo} durationInFrames={Math.round(bos.total * bos.fps)} fps={bos.fps} width={1080} height={1920} />
  <Composition id="CheckInBergambar" component={CheckinVideo} durationInFrames={Math.round(checkin.total * checkin.fps)} fps={checkin.fps} width={1080} height={1920} />
  <Composition id="SepuluhAlarm" component={AlarmVideo} durationInFrames={Math.round(alarm.total * alarm.fps)} fps={alarm.fps} width={1080} height={1920} />
  <Composition id="TrafficDalamLif" component={LewatVideo} durationInFrames={Math.round(lewat.total * lewat.fps)} fps={lewat.fps} width={1080} height={1920} />
  <Composition id="KerjaNaikPangkat" component={StorVideo} durationInFrames={Math.round(stor.total * stor.fps)} fps={stor.fps} width={1080} height={1920} />
  <Composition id="SiapaJagaKaunter" component={KaunterVideo} durationInFrames={Math.round(kaunter.total * kaunter.fps)} fps={kaunter.fps} width={1080} height={1920} />
  <Composition id="TourDeButik" component={TourVideo} durationInFrames={Math.round(tour.total * tour.fps)} fps={tour.fps} width={1080} height={1920} />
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
