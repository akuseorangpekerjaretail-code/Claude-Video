// EP4 flashback props in the 3D scene: Ray's growing paper-cup tower (wobbles, never falls)
// and the steam burst from the coffee machine on the back shelf.
import React from 'react';
import {interpolate} from 'remotion';
import {COUNTER_TOP} from './Set';
import {Cup} from './Characters';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const BANDS = ['#d2573f', '#2f6fb5', '#c2557a', '#3d8a5a', '#d08a1e'];
const ROWS = 7; // 7+6+...+1 = 28 cups
const S = 0.56; // cup scale
const CW = 0.4 * S; // spacing
const CH = 0.46 * S;

// age = frames since the tower started; grow = frames it takes to reach full height; shake = 0..1 extra wobble
export const CupTower: React.FC<{age: number; grow: number; shake: number; x?: number}> = ({age, grow, shake, x = 5.45}) => {
	const total = (ROWS * (ROWS + 1)) / 2;
	const n = interpolate(age, [4, grow], [0, total], clamp);
	const amp = interpolate(n, [6, total], [0, 0.05], clamp) + shake * 0.05;
	const sway = Math.sin(age * 0.22) * amp + Math.sin(age * 0.53 + 1) * amp * 0.35;
	const cups: React.ReactNode[] = [];
	let k = 0;
	for (let r = 0; r < ROWS; r++) {
		const count = ROWS - r;
		for (let c = 0; c < count; c++) {
			const i = k++;
			const pop = interpolate(n - i, [0, 1], [0, 1], clamp);
			if (pop <= 0) continue;
			const cx = (c - (count - 1) / 2) * CW;
			const cy = r * CH;
			// higher rows lean more (bend, not a rigid rotation) so it looks like it could topple
			const lean = sway * (r + 1) * (r + 1) * 0.12;
			cups.push(
				<group key={i} position={[cx + lean, cy + (1 - pop) * 0.25, 0]} scale={[S * pop, S * pop, 1]}>
					<Cup steam={0} frame={0} band={BANDS[i % BANDS.length]} />
				</group>,
			);
		}
	}
	return <group position={[x, COUNTER_TOP + CH / 2 - 0.02, -0.89]}>{cups}</group>;
};

// steam burst from the machine (6.5, 1.5) on the back shelf; some puffs drift in front of everyone
export const SteamBurst: React.FC<{age: number}> = ({age}) => {
	const puffs: React.ReactNode[] = [];
	for (let i = 0; i < 26; i++) {
		const front = i % 3 === 2;
		const born = (i * 3.1) % 40;
		const life = 46 + (i % 5) * 6;
		const t0 = age - born;
		// keep puffing after the first burst (loop)
		const t = t0 < 0 ? -1 : t0 % life;
		if (t < 0) continue;
		const p = t / life;
		const ang = -0.9 + ((i * 0.73) % 1) * 3.6; // spread mostly up and sideways
		const dist = (front ? 2.6 : 1.9) * Math.pow(p, 0.6);
		const x = 6.5 + Math.cos(ang) * dist * 1.3;
		const y = 1.5 + Math.abs(Math.sin(ang)) * dist + p * 0.4;
		const r = (front ? 0.35 : 0.28) + p * (front ? 0.75 : 0.6);
		const o = (front ? 0.55 : 0.85) * Math.sin(Math.min(1, p * 1.3) * Math.PI * 0.95 + 0.05);
		puffs.push(
			<mesh key={i} position={[x, y, front ? -0.6 : -4.6]}>
				<circleGeometry args={[r, 28]} />
				<meshBasicMaterial color="#eef3f6" transparent opacity={Math.max(0, o)} depthWrite={false} />
			</mesh>,
		);
	}
	return <group>{puffs}</group>;
};
