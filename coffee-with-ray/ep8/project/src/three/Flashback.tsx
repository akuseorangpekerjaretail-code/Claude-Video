// 3D props: Leo's sketchbook on the counter (EP5+) and his drawing of Ray pinned on the stall wall (EP6 ending; from frame 0 in EP7).
import React from 'react';
import {Circle, Poly, RRect} from './shapes';

// Leo's drawing of Ray pinned on the stall wall (EP6 ending, stays in later episodes): paper, red pin, bald head, glasses, HUGE mustache
export const PinnedDrawing: React.FC<{age: number}> = ({age}) => {
	const s = Math.min(1, Math.max(0, age / 8));
	const sway = Math.sin(age * 0.25) * 0.06 * Math.max(0, 1 - age / 40);
	return (
		<group scale={[s, s, 1]} rotation={[0, 0, -0.06 + sway]}>
			<RRect w={0.9} h={1.0} r={0.03} color="#fbf6ea" outline />
			<Circle r={0.27} color="#f2c9a0" position={[0, 0.05, 0.01]} seg={24} />
			<Circle r={0.07} color="#1d1a2b" position={[-0.1, 0.1, 0.02]} seg={12} />
			<Circle r={0.07} color="#1d1a2b" position={[0.1, 0.1, 0.02]} seg={12} />
			<Circle r={0.045} color="#fbf6ea" position={[-0.1, 0.1, 0.025]} seg={12} />
			<Circle r={0.045} color="#fbf6ea" position={[0.1, 0.1, 0.025]} seg={12} />
			<Poly pts={[[0, -0.03], [-0.36, -0.12], [-0.42, -0.2], [-0.15, -0.14], [0, -0.1], [0.15, -0.14], [0.42, -0.2], [0.36, -0.12]]} color="#8c8c8c" position={[0, 0, 0.03]} />
			<RRect w={0.3} h={0.04} r={0.02} color="#3a5aa8" position={[-0.18, -0.4, 0.02]} />
			<Circle r={0.06} color="#d2573f" outline position={[0, 0.44, 0.04]} seg={14} />
		</group>
	);
};

// closed sketchbook lying on the counter (seen front-on: a thick spiral-bound block), grey dust specks + a little puff
export const Sketchbook: React.FC<{frame: number; age: number}> = ({frame, age}) => {
	const puff = Math.max(0, 1 - age / 30);
	return (
		<group>
			<RRect w={1.15} h={0.22} r={0.04} color="#7a5a8c" outline />
			<RRect w={1.05} h={0.06} r={0.02} color="#f3e3c3" position={[0, -0.04, 0.01]} />
			{Array.from({length: 9}).map((_, i) => (
				<Circle key={i} r={0.025} color="#1d1a2b" position={[-0.48 + i * 0.12, 0.1, 0.02]} seg={10} />
			))}
			{Array.from({length: 7}).map((_, i) => (
				<Circle key={'d' + i} r={0.02 + (i % 3) * 0.008} color="#cfc8b4" opacity={0.85} position={[-0.45 + ((i * 0.37) % 0.9), 0.02 + ((i * 0.13) % 0.06), 0.03]} seg={8} />
			))}
			{puff > 0
				? [0, 1, 2, 3].map((i) => (
						<Circle key={'p' + i} r={0.08 + (1 - puff) * 0.18} color="#d9d2bf" opacity={0.6 * puff} position={[-0.45 + i * 0.3, 0.15 + (1 - puff) * 0.35, 0.04]} seg={16} />
					))
				: null}
		</group>
	);
};
