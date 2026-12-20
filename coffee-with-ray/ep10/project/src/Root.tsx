import React from 'react';
import {Composition} from 'remotion';
import {Episode} from './Episode';
import {Avatar} from './Avatar';
import {Banner} from './Banner';
import {FPS, TOTAL_FRAMES} from './timeline';

export const RemotionRoot: React.FC = () => (
	<>
		<Composition id="Episode10" component={Episode} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1920} height={1080} defaultProps={{vertical: false}} />
		<Composition id="Episode10Vertical" component={Episode} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1080} height={1920} defaultProps={{vertical: true}} />
		<Composition id="CoverTikTok" component={Episode} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1080} height={1920} defaultProps={{vertical: true, cover: true}} />
		<Composition id="Avatar" component={Avatar} durationInFrames={1} fps={FPS} width={1080} height={1080} />
		<Composition id="Banner" component={Banner} durationInFrames={1} fps={FPS} width={2560} height={1440} />
	</>
);
