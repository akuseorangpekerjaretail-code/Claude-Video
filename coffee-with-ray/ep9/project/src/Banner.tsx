import React, {useLayoutEffect} from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {Leo, Ray, type Pose} from './three/Characters';
import {RRect, Circle, rand} from './three/shapes';

const INK = '#1d1a2b';
const CREAM = '#f3e3c3';
const GOLD = '#ffd45c';
const DISPLAY = '"Inter Display", Inter, sans-serif';

// YouTube banner 2560x1440.
// Safe area (all devices): 1546x423 centred. Desktop shows full width x 423 band.
const PX = 176; // pixels per world unit
const CY = 1.15; // world y at image centre

const Cam: React.FC = () => {
	const {camera, invalidate} = useThree();
	useLayoutEffect(() => {
		camera.position.set(0, CY, 50);
		(camera as unknown as {zoom: number}).zoom = PX;
		camera.updateProjectionMatrix();
		invalidate();
	}, [camera, invalidate]);
	return null;
};

const base = (o: Partial<Pose>): Pose => ({
	frame: 40, emotion: 'happy', open: 0, blink: 0, look: [0, 0], tilt: 0, bob: 0,
	handL: [-0.5, 0.48], handR: [0.62, 0.05], ...o,
});

export const Banner: React.FC = () => {
	const {width, height} = useVideoConfig();
	const leo = base({handR: [1.05, 2.45], tilt: 0.05, open: 0.55});
	const ray = base({handL: [-0.55, 1.05], tilt: -0.05});
	return (
		<AbsoluteFill style={{background: 'linear-gradient(180deg, #121833 0%, #1d2850 55%, #2a3563 100%)'}}>
			{Array.from({length: 70}).map((_, i) => (
				<div key={i} style={{position: 'absolute', left: rand(i) * width, top: rand(i + 50) * height * 0.95, width: 4 + rand(i + 9) * 5, height: 4 + rand(i + 9) * 5, borderRadius: 99, background: CREAM, opacity: 0.25 + rand(i + 3) * 0.5}} />
			))}
			{/* warm glow behind title */}
			<div style={{position: 'absolute', left: width / 2 - 900, top: height / 2 - 330, width: 1800, height: 660, borderRadius: 9999, background: 'radial-gradient(ellipse, rgba(255,210,122,0.22) 0%, rgba(255,210,122,0) 70%)'}} />
			<AbsoluteFill>
				<ThreeCanvas width={width} height={height} orthographic camera={{position: [0, 0, 50], zoom: PX, near: 0.1, far: 200}} gl={{antialias: true, preserveDrawingBuffer: true, alpha: true}}>
					<Cam />
					{/* string lights across */}
					{Array.from({length: 60}).map((_, i) => {
						const x1 = -7.6 + i * 0.26;
						const x2 = x1 + 0.27;
						const f = (x: number) => 3.35 - 0.5 * Math.cos((x / 7.4) * Math.PI) * 0.6 + 0.1;
						return <RRect key={'c' + i} w={0.28} h={0.035} r={0} color="#0d1024" position={[(x1 + x2) / 2, (f(x1) + f(x2)) / 2, -5.1]} rotation={Math.atan2(f(x2) - f(x1), x2 - x1)} />;
					})}
					{Array.from({length: 26}).map((_, i) => {
						const x = -7.4 + i * 0.6;
						const y = 3.35 - 0.5 * Math.cos((x / 7.4) * Math.PI * 1.0) * 0.6;
						return (
							<group key={i}>
								<Circle r={0.09} color="#ffd27a" position={[x, y, -4.9]} seg={14} outline />
							</group>
						);
					})}
					{/* Leo, left */}
					<group position={[-5.75, CY - 2.46, 0]}>
						<Leo p={leo} holdingTag={false} showCan />
					</group>
					{/* Ray behind a counter, right */}
					<group position={[5.75, CY - 2.3, -3]}>
						<Ray p={ray} cupInHand frame={40} steam={0} />
					</group>
					<RRect w={3.6} h={3.2} r={0.06} color="#8a5636" position={[5.75, CY - 2.3 - 1.6, -1]} outline />
					<RRect w={3.9} h={0.28} r={0.06} color="#a8693f" position={[5.75, CY - 2.3, -0.98]} outline />
				</ThreeCanvas>
			</AbsoluteFill>
			{/* title in the all-device safe area */}
			<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
				<div style={{width: 1546, height: 423, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18}}>
					<div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 150, lineHeight: 1, color: CREAM, textShadow: `10px 10px 0 ${INK}`, whiteSpace: 'nowrap'}}>
						COFFEE WITH <span style={{color: GOLD}}>RAY</span>
					</div>
					<div style={{fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 46, color: CREAM, opacity: 0.95, whiteSpace: 'nowrap'}}>
						Real talk for tired workers ☕ New episodes every week
					</div>
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
