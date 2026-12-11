// EP5 3D props: Ray's tea cup (served instead of coffee) and Leo's dusty sketchbook (outro, sets up EP6).
import React from 'react';
import {Arc, Circle, RRect, Seg} from './shapes';

// low wide tea cup on a saucer, tea-bag string + tag hanging over the rim, soft steam
export const TeaCup: React.FC<{frame: number}> = ({frame}) => (
	<group>
		<RRect w={0.7} h={0.07} r={0.03} color="#f7f3ea" outline position={[0, -0.22, -0.01]} />
		<Arc r={0.1} t={0.05} start={-Math.PI / 2} len={Math.PI} color="#f7f3ea" position={[0.25, -0.03, -0.01]} />
		<RRect w={0.5} h={0.32} r={0.1} color="#f7f3ea" outline position={[0, -0.04, 0]} />
		<RRect w={0.5} h={0.07} r={0.02} color="#3d8a5a" position={[0, 0.04, 0.01]} />
		<Seg a={[-0.12, 0.12]} b={[-0.2, -0.1]} w={0.018} color="#1d1a2b" />
		<RRect w={0.1} h={0.12} r={0.015} color="#ffd45c" outline position={[-0.2, -0.14, 0.03]} />
		{[0, 1, 2].map((i) => {
			const t = (frame / 60 + i / 3) % 1;
			return <Circle key={i} r={0.06 + t * 0.08} color="#f1efe8" opacity={0.4 * Math.sin(t * Math.PI)} position={[Math.sin(t * 5 + i) * 0.05, 0.2 + t * 0.5, 0.02]} seg={20} />;
		})}
	</group>
);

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
