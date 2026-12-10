import React, {useLayoutEffect} from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {Set, COUNTER_TOP} from './three/Set';
import {Cup, Leo, Mia, MiaBag, Ray, type Pose} from './three/Characters';
import type {Emotion} from './timeline';

const Cam: React.FC<{x: number; y: number; w: number}> = ({x, y, w}) => {
	const {camera, invalidate} = useThree();
	const {width} = useVideoConfig();
	useLayoutEffect(() => {
		camera.position.set(x, y, 50);
		(camera as unknown as {zoom: number}).zoom = width / w;
		camera.updateProjectionMatrix();
		invalidate();
	}, [x, y, w, width, camera, invalidate]);
	return null;
};

const pose = (emotion: Emotion, look: [number, number], handL: [number, number], handR: [number, number], open = 0): Pose => ({
	frame: 40, emotion, open, blink: 0, look, tilt: emotion === 'happy' ? -0.04 : emotion === 'sad' ? 0.06 : 0, bob: 0, handL, handR,
});

export const MIA_POS: [number, number, number] = [9.1, -1.55, 0];

// mode: 'scene' = wide set with all three; 'face' = Mia close-up with given emotion
export const MiaPreview: React.FC<{mode: 'scene' | 'face'; emo?: Emotion; phone?: boolean}> = ({mode, emo = 'happy', phone = false}) => {
	const {width, height} = useVideoConfig();
	const cam = mode === 'scene' ? {x: 4.0, y: 0.4, w: 15.5} : {x: MIA_POS[0], y: 0.75, w: 4.3};
	return (
		<AbsoluteFill style={{background: '#121833'}}>
			<ThreeCanvas width={width} height={height} orthographic camera={{position: [0, 0, 50], zoom: width / 16, near: 0.1, far: 200}} gl={{antialias: true, preserveDrawingBuffer: true}}>
				<Cam {...cam} />
				<Set frame={40} />
				<group position={[4.2, COUNTER_TOP, -3]}>
					<Ray p={pose('smirk', [1, 0], [-0.6, 0.14], [0.65, 0.12])} cupInHand frame={40} />
				</group>
				<group position={[2.3, COUNTER_TOP + 0.22, -0.88]}><Cup steam={1} frame={60} band="#2f6fb5" /></group>
				<group position={[6.3, COUNTER_TOP + 0.22, -0.88]}><Cup steam={1} frame={80} band="#ffd45c" /></group>
				<group position={[7.2, COUNTER_TOP + 0.3, -0.9]}><MiaBag /></group>
				<group position={[-1.15, -1.55, 0]}>
					<Leo p={pose('happy', [1, 0.05], [-0.5, 0.48], [0.62, 0.05])} holdingTag={false} showCan />
				</group>
				<group position={MIA_POS}>
					<Mia p={pose(emo, [-1, 0.05], phone ? [-0.35, 1.0] : [-0.6, 0.05], [0.5, 0.48], emo === 'surprised' ? 0 : 0)} holdingPhone={phone} />
				</group>
			</ThreeCanvas>
		</AbsoluteFill>
	);
};
