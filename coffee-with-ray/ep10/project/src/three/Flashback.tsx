// 3D props: Leo's sketchbook on the counter (EP5+) and his drawing of Ray pinned on the stall wall (EP6 ending; from frame 0 in EP7).
import React from 'react';
import {Arc, Circle, Poly, RRect} from './shapes';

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

// ---------- EP10 3D props ----------
// Ray's soup pot on a small camping stove, water steaming (machine is dark)
export const SoupPot: React.FC<{frame: number}> = ({frame}) => (
	<group>
		<RRect w={0.9} h={0.22} r={0.05} color="#3a3f47" position={[0, -0.05, 0]} outline />
		<RRect w={0.5} h={0.06} r={0.02} color="#7a828c" position={[0, 0.08, 0.01]} />
		<group position={[0, 0.5, 0.02]}>
			<RRect w={0.24} h={0.08} r={0.03} color="#1d1a2b" position={[-0.6, 0.18, 0]} />
			<RRect w={0.24} h={0.08} r={0.03} color="#1d1a2b" position={[0.6, 0.18, 0]} />
			<RRect w={1.05} h={0.68} r={0.12} color="#9aa5b1" outline />
			<RRect w={1.1} h={0.1} r={0.04} color="#7a828c" position={[0, 0.3, 0.01]} />
			<RRect w={0.12} h={0.5} r={0.05} color="#ffffff" opacity={0.4} position={[-0.32, -0.04, 0.02]} />
		</group>
		{[0, 1, 2].map((i) => {
			const t = (frame / 50 + i / 3) % 1;
			return <Circle key={i} r={0.1 + t * 0.16} color="#f1efe8" opacity={0.45 * Math.sin(t * Math.PI)} position={[Math.sin(t * 5 + i) * 0.12 - 0.15 + i * 0.15, 1.0 + t * 0.9, 0.03]} seg={18} />;
		})}
	</group>
);

// Mia's 'No filter' photo (polaroid, Mia + Leo smiling)
export const WallPhoto: React.FC = () => (
	<group rotation={[0, 0, 0.08]}>
		<RRect w={0.6} h={0.72} r={0.02} color="#fbf6ea" outline />
		<RRect w={0.5} h={0.48} r={0.01} color="#3a5aa8" position={[0, 0.07, 0.01]} />
		<Circle r={0.1} color="#dca37f" position={[-0.11, 0.1, 0.02]} seg={14} />
		<Circle r={0.1} color="#eab48b" position={[0.12, 0.1, 0.02]} seg={14} />
		<RRect w={0.24} h={0.12} r={0.05} color="#17131c" position={[-0.11, 0.18, 0.025]} />
		<RRect w={0.22} h={0.1} r={0.04} color="#2a1f1a" position={[0.12, 0.19, 0.025]} />
		<RRect w={0.36} h={0.04} r={0.02} color="#c2557a" position={[0, -0.25, 0.02]} />
		<Circle r={0.045} color="#2f6fb5" outline position={[0, 0.33, 0.03]} seg={12} />
	</group>
);

// Leo's win list (paper, lines with green ticks)
export const WinList: React.FC = () => (
	<group rotation={[0, 0, -0.05]}>
		<RRect w={0.58} h={0.78} r={0.02} color="#fbf6ea" outline />
		<RRect w={0.4} h={0.06} r={0.02} color="#d2573f" position={[0, 0.28, 0.01]} />
		{[0, 1, 2, 3].map((i) => (
			<group key={i}>
				<RRect w={0.08} h={0.08} r={0.02} color="#3dbb6c" position={[-0.19, 0.12 - i * 0.14, 0.01]} />
				<RRect w={0.28} h={0.04} r={0.02} color="#8a8a96" position={[0.06, 0.12 - i * 0.14, 0.01]} />
			</group>
		))}
		<Circle r={0.045} color="#ffd45c" outline position={[0, 0.36, 0.03]} seg={12} />
	</group>
);

// Leo's hand-drawn RAY'S TEA NIGHT sign (pinned on the wall after he shows it)
export const TeaSignPin: React.FC<{age: number}> = ({age}) => {
	const s = Math.min(1, Math.max(0, age / 8));
	return (
		<group scale={[s, s, 1]} rotation={[0, 0, 0.05]}>
			<RRect w={0.8} h={0.56} r={0.03} color="#f3e3c3" outline />
			<RRect w={0.6} h={0.07} r={0.03} color="#3a8a5a" position={[0, 0.16, 0.01]} />
			<RRect w={0.22} h={0.16} r={0.04} color="#3a8a5a" position={[-0.18, -0.06, 0.01]} />
			<Arc r={0.06} t={0.03} start={-Math.PI / 2} len={Math.PI} color="#3a8a5a" position={[-0.05, -0.06, 0.01]} />
			<RRect w={0.26} h={0.04} r={0.02} color="#8a8a96" position={[0.17, -0.02, 0.01]} />
			<RRect w={0.26} h={0.04} r={0.02} color="#8a8a96" position={[0.17, -0.12, 0.01]} />
			<Circle r={0.045} color="#3dbb6c" outline position={[0, 0.25, 0.03]} seg={12} />
		</group>
	);
};
