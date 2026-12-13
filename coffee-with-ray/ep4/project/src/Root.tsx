import React from 'react';
import {Composition} from 'remotion';
import {Episode} from './Episode';
import {HookIntro, LONG_HOOK, SHORTS, Short, shortFrames} from './Short';
import {Avatar} from './Avatar';
import {Banner} from './Banner';
import {MiaPreview} from './MiaPreview';
import {FPS, TOTAL_FRAMES} from './timeline';

export const RemotionRoot: React.FC = () => (
	<>
		<Composition id="Episode4" component={Episode} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1920} height={1080} defaultProps={{vertical: false}} />
		<Composition id="Episode4Vertical" component={Episode} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1080} height={1920} defaultProps={{vertical: true}} />
		<Composition id="CoverTikTok" component={Episode} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1080} height={1920} defaultProps={{vertical: true, cover: true}} />
		{Object.entries(SHORTS).map(([id, p]) => (
			<Composition key={id} id={`EP4-${id}`} component={Short} durationInFrames={shortFrames(p)} fps={FPS} width={1080} height={1920} defaultProps={p} />
		))}
		<Composition id="HookIntro" component={HookIntro} durationInFrames={150} fps={FPS} width={1920} height={1080} defaultProps={{hook: LONG_HOOK, vertical: false}} />
		<Composition id="HookIntroVertical" component={HookIntro} durationInFrames={150} fps={FPS} width={1080} height={1920} defaultProps={{hook: LONG_HOOK, vertical: true}} />
		<Composition id="ThumbYT" component={Episode} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1280} height={720} defaultProps={{thumb: true}} />
		<Composition id="Avatar" component={Avatar} durationInFrames={1} fps={FPS} width={1080} height={1080} />
		<Composition id="Banner" component={Banner} durationInFrames={1} fps={FPS} width={2560} height={1440} />
		<Composition id="MiaScene" component={MiaPreview} durationInFrames={1} fps={FPS} width={1920} height={1080} defaultProps={{mode: 'scene' as const}} />
		<Composition id="MiaFace" component={MiaPreview} durationInFrames={1} fps={FPS} width={1080} height={1080} defaultProps={{mode: 'face' as const, emo: 'happy' as const}} />
	</>
);
