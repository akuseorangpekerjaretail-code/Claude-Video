import React, {useLayoutEffect} from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {Ray, type Pose} from './three/Characters';

const INK = '#1d1a2b';
const CREAM = '#f3e3c3';
const RED = '#d2573f';

const Cam: React.FC<{x: number; y: number; w: number; width: number}> = ({x, y, w, width}) => {
	const {camera, invalidate} = useThree();
	useLayoutEffect(() => {
		camera.position.set(x, y, 50);
		(camera as unknown as {zoom: number}).zoom = width / w;
		camera.updateProjectionMatrix();
		invalidate();
	}, [x, y, w, width, camera, invalidate]);
	return null;
};

// Channel picture (square, safe inside the centre circle).
export const Avatar: React.FC = () => {
	const {width, height} = useVideoConfig();
	const pose: Pose = {
		frame: 40,
		emotion: 'happy',
		open: 0,
		blink: 0,
		look: [0, 0],
		tilt: 0.06,
		bob: 0,
		handL: [-0.78, 1.0],
		handR: [0.8, 0.0],
	};
	return (
		<AbsoluteFill style={{background: RED, alignItems: 'center', justifyContent: 'center', overflow: 'hidden'}}>
			{Array.from({length: 18}).map((_, i) => (
				<div key={i} style={{position: 'absolute', width: 36, height: 1600, background: 'rgba(255,255,255,0.07)', transform: `rotate(${i * 10}deg)`}} />
			))}
			<div style={{position: 'absolute', width: 860, height: 860, borderRadius: 9999, background: CREAM, border: `14px solid ${INK}`, top: 110}} />
			<AbsoluteFill>
				<ThreeCanvas width={width} height={height} orthographic camera={{position: [0, 0, 50], zoom: width / 4, near: 0.1, far: 200}} gl={{antialias: true, preserveDrawingBuffer: true, alpha: true}}>
					<Cam x={0.0} y={1.5} w={3.9} width={width} />
					<Ray p={pose} cupInHand frame={40} steam={0} />
				</ThreeCanvas>
			</AbsoluteFill>
			{/* label ribbon — sized to stay inside the circular crop */}
			<div style={{position: 'absolute', top: 790, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
				<div
					style={{
						fontFamily: '"Inter Display", Inter, sans-serif',
						fontWeight: 900,
						fontSize: 74,
						letterSpacing: 2,
						lineHeight: 1,
						color: CREAM,
						background: INK,
						padding: '22px 44px 26px',
						borderRadius: 28,
						border: `10px solid ${CREAM}`,
						boxShadow: `0 0 0 10px ${INK}`,
						transform: 'rotate(-3deg)',
						whiteSpace: 'nowrap',
					}}
				>
					COFFEE WITH <span style={{color: '#ffd45c'}}>RAY</span>
				</div>
			</div>
		</AbsoluteFill>
	);
};
