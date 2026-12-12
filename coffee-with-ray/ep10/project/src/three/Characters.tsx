import React from 'react';
import type {Emotion} from '../timeline';
import {Arc, Circle, INK, Poly, RRect, Seg} from './shapes';

export type Pose = {
	frame: number;
	emotion: Emotion;
	open: number; // mouth open 0..1 (talking)
	blink: number; // 0 open .. 1 closed
	look: [number, number]; // pupil direction -1..1
	tilt: number; // head tilt radians
	bob: number; // body vertical offset
	handL: [number, number]; // viewer-left hand target (local)
	handR: [number, number]; // viewer-right hand target (local)
	openR?: boolean;
};

// ---------- FACE ----------
const browFor = (e: Emotion): {l: number; r: number; y: number} => {
	switch (e) {
		case 'angry': return {l: -0.38, r: 0.38, y: -0.05};
		case 'sad': return {l: 0.32, r: -0.32, y: 0.02};
		case 'tired': return {l: 0.2, r: -0.2, y: -0.02};
		case 'surprised': return {l: 0.05, r: -0.05, y: 0.12};
		case 'smirk': return {l: 0, r: -0.18, y: 0.0};
		case 'happy': return {l: 0.08, r: -0.08, y: 0.06};
		case 'serious': return {l: -0.12, r: 0.12, y: -0.02};
		default: return {l: 0, r: 0, y: 0};
	}
};

const Mouth: React.FC<{e: Emotion; open: number; y: number; w: number; lip: string}> = ({e, open, y, w, lip}) => {
	const z = 0.08;
	if (open > 0.06) {
		const h = 0.05 + open * 0.24;
		const ww = e === 'happy' || e === 'smirk' ? w * 1.15 : w;
		return (
			<group position={[0, y, z]}>
				<Circle r={0.5} color="#3a1620" scale={[ww, h]} />
				<Circle r={0.5} color="#e0707c" scale={[ww * 0.55, h * 0.45]} position={[0, -h * 0.22, 0.005]} />
				{e === 'happy' || e === 'angry' ? (
					<RRect w={ww * 0.6} h={Math.min(0.06, h * 0.3)} r={0.02} color="#fbf6ee" position={[0, h * 0.34, 0.006]} />
				) : null}
			</group>
		);
	}
	const t = 0.045;
	switch (e) {
		case 'happy':
			return <Arc r={w * 0.62} t={t} start={Math.PI + 0.45} len={Math.PI - 0.9} color={lip} position={[0, y + w * 0.35, z]} />;
		case 'smirk':
			return <Arc r={w * 0.6} t={t} start={Math.PI + 0.9} len={Math.PI - 1.2} color={lip} position={[w * 0.12, y + w * 0.38, z]} rotation={0.18} />;
		case 'sad':
		case 'tired':
			return <Arc r={w * 0.6} t={t} start={0.6} len={Math.PI - 1.2} color={lip} position={[0, y - w * 0.45, z]} />;
		case 'surprised':
			return <Circle r={0.07} color="#3a1620" scale={[1, 1.3]} position={[0, y, z]} />;
		case 'angry':
			return <RRect w={w * 0.85} h={t} r={0.02} color={lip} position={[0, y, z]} rotation={-0.06} />;
		default:
			return <RRect w={w * 0.7} h={t} r={0.02} color={lip} position={[0, y, z]} />;
	}
};

const Eye: React.FC<{x: number; r: number; p: Pose; skin: string; lidLevel: number}> = ({x, r, p, skin, lidLevel}) => {
	const closed = Math.max(p.blink, 0);
	const sy = Math.max(0.08, 1 - closed);
	return (
		<group position={[x, 0, 0.05]}>
			<group scale={[1, sy, 1]}>
				<Circle r={r} color="#ffffff" scale={[1, 1.18]} outline />
				<Circle r={r * 0.55} color={INK} position={[p.look[0] * r * 0.38, p.look[1] * r * 0.35, 0.01]} />
				<Circle r={r * 0.17} color="#ffffff" position={[p.look[0] * r * 0.38 + r * 0.18, p.look[1] * r * 0.35 + r * 0.2, 0.02]} />
			</group>
			{lidLevel > 0 ? (
				<RRect w={r * 2.4} h={r * 1.3 * lidLevel} r={0.02} color={skin} position={[0, r * 1.22 - (r * 1.3 * lidLevel) / 2, 0.03]} />
			) : null}
		</group>
	);
};

const Face: React.FC<{
	p: Pose;
	skin: string;
	eyeR: number;
	eyeX: number;
	browColor: string;
	browW: number;
	browH: number;
	mouthY: number;
	mouthW: number;
	lip: string;
	browY?: number;
	browZ?: number;
}> = ({p, skin, eyeR, eyeX, browColor, browW, browH, mouthY, mouthW, lip, browY = 0.27, browZ = 0.09}) => {
	const b = browFor(p.emotion);
	// EP10 director note (eyes looked incomplete): only 'tired' lowers a lid now; angry/serious show mood with brows only
	const lid = p.emotion === 'tired' ? 0.45 : 0;
	return (
		<group>
			<Eye x={-eyeX} r={eyeR} p={p} skin={skin} lidLevel={lid} />
			<Eye x={eyeX} r={eyeR} p={p} skin={skin} lidLevel={lid} />
			<RRect w={browW} h={browH} r={browH / 2} color={browColor} position={[-eyeX, browY + b.y, browZ]} rotation={b.l} />
			<RRect w={browW} h={browH} r={browH / 2} color={browColor} position={[eyeX, browY + b.y + (p.emotion === 'smirk' ? 0.07 : 0), browZ]} rotation={b.r} />
			<Mouth e={p.emotion} open={p.open} y={mouthY} w={mouthW} lip={lip} />
		</group>
	);
};

// Two-segment arm with a soft elbow
const Arm: React.FC<{
	shoulder: [number, number];
	hand: [number, number];
	upper: string;
	fore: string;
	skin: string;
	w: number;
	side: -1 | 1;
	z: number;
	open?: boolean;
}> = ({shoulder, hand, upper, fore, skin, w, side, z, open}) => {
	const mx = (shoulder[0] + hand[0]) / 2;
	const my = (shoulder[1] + hand[1]) / 2;
	const dx = hand[0] - shoulder[0];
	const dy = hand[1] - shoulder[1];
	const len = Math.hypot(dx, dy) || 1;
	const bend = Math.max(0, 0.5 - len * 0.18);
	const elbow: [number, number] = [mx + (-dy / len) * bend * -side, my + (dx / len) * bend * -side];
	return (
		<group>
			<Seg a={shoulder} b={elbow} w={w} color={upper} z={z} outline />
			<Seg a={elbow} b={hand} w={w * 0.85} color={fore} z={z + 0.01} outline />
			{open ? (
				<group position={[hand[0], hand[1] + w * 0.15, z + 0.03]} rotation={[0, 0, -side * 0.12]}>
					{[-1.5, -0.5, 0.5, 1.5].map((k) => (
						<RRect key={k} w={w * 0.24} h={w * (k === 1.5 || k === -1.5 ? 0.62 : 0.78)} r={w * 0.12} color={skin} position={[k * w * 0.25, w * 0.5 - (Math.abs(k) > 1 ? w * 0.08 : 0), 0]} outline />
					))}
					<RRect w={w * 0.24} h={w * 0.5} r={w * 0.12} color={skin} position={[side * w * 0.55, w * 0.0, 0.004]} rotation={side * 0.9} outline />
					<RRect w={w * 1.05} h={w * 0.85} r={w * 0.3} color={skin} position={[0, 0, 0.006]} outline />
				</group>
			) : (
				<Circle r={w * 0.62} color={skin} position={[hand[0], hand[1], z + 0.03]} outline />
			)}
		</group>
	);
};

// ---------- LEO ----------
const LEO = {
	skin: '#eab48b',
	hair: '#2a1f1a',
	shirt: '#8d93a3',
	vest: '#2f6fb5',
	vestDark: '#245a95',
	pants: '#2f3548',
};

export const Leo: React.FC<{p: Pose; holdingTag: boolean; showCan: boolean; holdingPhone?: boolean; phoneGlow?: number}> = ({p, holdingTag, showCan, holdingPhone = false, phoneGlow = 0}) => {
	const hairFront: [number, number][] = [
		[-0.74, 0.18], [-0.62, 0.6], [-0.3, 0.8], [0.1, 0.84], [0.5, 0.7], [0.76, 0.3],
		[0.58, 0.42], [0.46, 0.22], [0.3, 0.44], [0.12, 0.26], [-0.06, 0.46], [-0.26, 0.28], [-0.44, 0.46], [-0.6, 0.2],
	];
	const spikes: [number, number][] = [
		[-0.7, 0.4], [-0.95, 0.75], [-0.5, 0.72], [-0.55, 1.05], [-0.15, 0.84], [0.0, 1.15], [0.25, 0.86],
		[0.55, 1.05], [0.5, 0.74], [0.92, 0.82], [0.72, 0.4],
	];
	return (
		<group position={[0, p.bob, 0]}>
			{/* stool */}
			<Seg a={[-0.55, -0.2]} b={[-0.72, -1.66 - p.bob]} w={0.12} color="#5b3d27" z={-0.4} />
			<Seg a={[0.55, -0.2]} b={[0.72, -1.66 - p.bob]} w={0.12} color="#5b3d27" z={-0.4} />
			<Seg a={[-0.66, -1.0]} b={[0.66, -1.0]} w={0.08} color="#5b3d27" z={-0.41} />
			<RRect w={1.55} h={0.24} r={0.1} color="#c98a42" position={[0, -0.12, -0.3]} outline />
			{/* legs + shoes */}
			{[-1, 1].map((s) => (
				<group key={s}>
					<RRect w={0.5} h={1.62} r={0.16} color={LEO.pants} position={[s * 0.27, -0.82, 0]} outline />
					<RRect w={0.64} h={0.3} r={0.13} color="#ece6da" position={[s * 0.32, -1.66, 0.02]} outline />
					<RRect w={0.64} h={0.07} r={0.03} color="#c94f44" position={[s * 0.32, -1.76, 0.03]} />
				</group>
			))}
			{/* torso */}
			<RRect w={1.6} h={1.8} r={0.42} color={LEO.shirt} position={[0, 0.82, 0.1]} outline />
			<RRect w={0.6} h={1.7} r={0.26} color={LEO.vest} position={[-0.47, 0.8, 0.12]} />
			<RRect w={0.6} h={1.7} r={0.26} color={LEO.vest} position={[0.47, 0.8, 0.12]} />
			<RRect w={0.1} h={1.4} r={0.04} color={LEO.vestDark} position={[-0.2, 0.75, 0.13]} />
			<RRect w={0.1} h={1.4} r={0.04} color={LEO.vestDark} position={[0.2, 0.75, 0.13]} />
			{!holdingTag ? (
				<group position={[0.5, 1.2, 0.15]}>
					<RRect w={0.4} h={0.24} r={0.04} color="#ffffff" outline />
					<RRect w={0.4} h={0.06} r={0.02} color="#d2573f" position={[0, 0.07, 0.01]} />
					<RRect w={0.22} h={0.035} r={0.01} color="#555" position={[0, -0.04, 0.01]} />
				</group>
			) : null}
			{/* neck + head */}
			<RRect w={0.38} h={0.4} r={0.1} color={LEO.skin} position={[0, 1.78, 0.05]} outline />
			<group position={[0, 2.46, 0.2]} rotation={[0, 0, p.tilt]}>
				<Poly pts={spikes} color={LEO.hair} position={[0, 0, -0.05]} />
				<Circle r={0.8} color={LEO.hair} position={[0, 0.12, -0.04]} outline />
				<Circle r={0.17} color={LEO.skin} position={[-0.72, -0.02, -0.02]} outline />
				<Circle r={0.17} color={LEO.skin} position={[0.72, -0.02, -0.02]} outline />
				<Circle r={0.74} color={LEO.skin} outline />
				<Poly pts={hairFront} color={LEO.hair} position={[0, 0, 0.12]} />
				{/* tired eye bags */}
				<Arc r={0.13} t={0.035} start={Math.PI + 0.5} len={Math.PI - 1} color="#b88a86" position={[-0.27, -0.04, 0.04]} />
				<Arc r={0.13} t={0.035} start={Math.PI + 0.5} len={Math.PI - 1} color="#b88a86" position={[0.27, -0.04, 0.04]} />
				<Circle r={0.07} color="#d99572" scale={[1, 0.8]} position={[0, -0.16, 0.06]} />
				<Circle r={0.12} color="#f08f8f" opacity={0.35} position={[-0.47, -0.26, 0.02]} />
				<Circle r={0.12} color="#f08f8f" opacity={0.35} position={[0.47, -0.26, 0.02]} />
				<Face p={p} skin={LEO.skin} eyeR={0.15} eyeX={0.27} browColor={LEO.hair} browW={0.3} browH={0.075} mouthY={-0.38} mouthW={0.3} lip="#7a3a35" browZ={0.14} />
			</group>
			{/* arms */}
			<Arm shoulder={[-0.72, 1.45]} hand={p.handL} upper={LEO.shirt} fore={LEO.shirt} skin={LEO.skin} w={0.32} side={-1} z={0.3} />
			<Arm shoulder={[0.72, 1.45]} hand={p.handR} upper={LEO.shirt} fore={LEO.shirt} skin={LEO.skin} w={0.32} side={1} z={0.3} />
			{showCan ? (
				<group position={[p.handL[0] + 0.02, p.handL[1] + 0.14, 0.31]}>
					<RRect w={0.3} h={0.52} r={0.06} color="#3dbb6c" outline />
					<RRect w={0.3} h={0.12} r={0.02} color="#1f2b25" position={[0, 0.05, 0.01]} />
					<RRect w={0.24} h={0.05} r={0.02} color="#c9d1cf" position={[0, 0.24, 0.01]} />
				</group>
			) : null}
			{holdingPhone ? (
				<group position={[p.handR[0] - 0.08, p.handR[1] + 0.26, 0.36]} rotation={[0, 0, 0.22]}>
					<RRect w={0.36} h={0.62} r={0.07} color="#22202e" outline />
					<RRect w={0.3} h={0.52} r={0.045} color={phoneGlow > 0.5 ? '#bfe8dc' : '#8fd3c1'} position={[0, 0, 0.01]} />
					<RRect w={0.3} h={0.1} r={0.02} color="#1f8a6e" position={[0, 0.2, 0.02]} />
					{[0, 1, 2].map((i) => (
						<RRect key={i} w={0.22} h={0.035} r={0.01} color="#ffffff" position={[0, 0.06 - i * 0.1, 0.02]} />
					))}
				</group>
			) : null}
			{holdingTag ? (
				<group position={[p.handR[0], p.handR[1] + 0.26, 0.36]} rotation={[0, 0, -0.15]}>
					<RRect w={0.5} h={0.3} r={0.05} color="#ffffff" outline />
					<RRect w={0.5} h={0.08} r={0.02} color="#d2573f" position={[0, 0.09, 0.01]} />
					<RRect w={0.3} h={0.04} r={0.01} color="#555" position={[0, -0.05, 0.01]} />
				</group>
			) : null}
		</group>
	);
};

// ---------- RAY (v2: bald, round glasses, gray mustache, denim + apron) ----------
const RAY = {
	skin: '#c98d66',
	skinDark: '#b07650',
	hair: '#b9b4ae',
	denim: '#4f78a8',
	denimDark: '#3d5f88',
	denimLight: '#6b90bb',
	apron: '#5a3f2e',
	apronDark: '#47311f',
};

export const Cup: React.FC<{steam: number; frame: number; color?: string; band?: string}> = ({steam, frame, color = '#f7f3ea', band = '#d2573f'}) => (
	<group>
		<Arc r={0.12} t={0.06} start={-Math.PI / 2} len={Math.PI} color={color} position={[0.2, 0.02, -0.01]} />
		<RRect w={0.38} h={0.44} r={0.07} color={color} outline />
		<RRect w={0.38} h={0.09} r={0.02} color={band} position={[0, 0.02, 0.01]} />
		{steam > 0
			? [0, 1, 2].map((i) => {
					const t = (frame / 55 + i / 3) % 1;
					return (
						<Circle
							key={i}
							r={0.07 + t * 0.09}
							color="#f1efe8"
							opacity={steam * 0.45 * Math.sin(t * Math.PI)}
							position={[Math.sin(t * 5 + i) * 0.06, 0.32 + t * 0.6, 0.02]}
							seg={20}
						/>
					);
				})
			: null}
	</group>
);

export const Ray: React.FC<{p: Pose; cupInHand: boolean; frame: number; steam?: number}> = ({p, cupInHand, frame, steam = 1}) => {
	const sipping = cupInHand && p.handL[1] > 1.4;
	const stache: [number, number][] = [
		[0, -0.2], [0.18, -0.18], [0.36, -0.24], [0.48, -0.36], [0.5, -0.5], [0.42, -0.42], [0.3, -0.36],
		[0.14, -0.34], [0, -0.3], [-0.14, -0.34], [-0.3, -0.36], [-0.42, -0.42], [-0.5, -0.5], [-0.48, -0.36],
		[-0.36, -0.24], [-0.18, -0.18],
	];
	const sideHair = (s: number): [number, number][] => [
		[s * 0.6, 0.32], [s * 0.78, 0.12], [s * 0.8, -0.12], [s * 0.7, -0.32], [s * 0.58, -0.1], [s * 0.56, 0.18],
	];
	return (
		<group position={[0, p.bob, 0]}>
			{/* torso: denim shirt */}
			<RRect w={2.05} h={2.3} r={0.52} color={RAY.denim} position={[0, 0.35, 0.1]} outline />
			<RRect w={0.05} h={1.3} r={0.02} color={RAY.denimDark} position={[0, 0.5, 0.11]} />
			{[1.2, 0.95, 0.7].map((y, i) => (
				<Circle key={i} r={0.04} color="#e8dcc6" position={[0.07, y, 0.115]} />
			))}
			<RRect w={0.4} h={0.36} r={0.05} color={RAY.denimDark} position={[-0.6, 0.95, 0.115]} />
			<RRect w={0.4} h={0.08} r={0.02} color={RAY.denimLight} position={[-0.6, 1.1, 0.12]} />
			{/* collar */}
			<Poly pts={[[-0.34, 1.5], [-0.02, 1.08], [-0.55, 1.18]]} color={RAY.denimLight} position={[0, 0, 0.13]} />
			<Poly pts={[[0.34, 1.5], [0.02, 1.08], [0.55, 1.18]]} color={RAY.denimLight} position={[0, 0, 0.13]} />
			{/* apron */}
			<RRect w={1.35} h={1.5} r={0.14} color={RAY.apron} position={[0, 0.05, 0.14]} outline />
			<Seg a={[-0.58, 0.75]} b={[-0.4, 1.45]} w={0.1} color={RAY.apron} z={0.14} />
			<Seg a={[0.58, 0.75]} b={[0.4, 1.45]} w={0.1} color={RAY.apron} z={0.14} />
			<RRect w={0.62} h={0.3} r={0.05} color={RAY.apronDark} position={[0, 0.2, 0.15]} />
			<RRect w={0.08} h={0.32} r={0.03} color="#c9c2b4" position={[0.18, 0.36, 0.155]} />
			<Circle r={0.1} color="#f3e3c3" position={[-0.32, 0.6, 0.16]} />
			<RRect w={0.12} h={0.08} r={0.02} color="#d2573f" position={[-0.32, 0.6, 0.165]} />
			{/* neck + head */}
			<RRect w={0.46} h={0.4} r={0.1} color={RAY.skin} position={[0, 1.62, 0.05]} outline />
			<group position={[0, 2.3, 0.2]} rotation={[0, 0, p.tilt]}>
				<Circle r={0.18} color={RAY.skin} position={[-0.75, -0.02, -0.02]} outline />
				<Circle r={0.18} color={RAY.skin} position={[0.75, -0.02, -0.02]} outline />
				<Circle r={0.77} color={RAY.skin} scale={[1, 1.04]} outline />
				{/* bald shine */}
				<Circle r={0.14} color="#e2a982" scale={[1.6, 0.7]} position={[-0.22, 0.6, 0.02]} rotation={0.35} />
				<Circle r={0.05} color="#f0c4a2" position={[0.06, 0.66, 0.025]} />
				{/* forehead lines */}
				<Arc r={0.5} t={0.025} start={Math.PI * 0.38} len={Math.PI * 0.24} color={RAY.skinDark} position={[0, -0.05, 0.02]} />
				{/* gray side hair (horseshoe) */}
				<Poly pts={sideHair(-1)} color={RAY.hair} position={[0, 0, 0.03]} />
				<Poly pts={sideHair(1)} color={RAY.hair} position={[0, 0, 0.03]} />
				{/* nose */}
				<Circle r={0.1} color={RAY.skinDark} scale={[1, 0.85]} position={[0, -0.12, 0.06]} />
				<Face p={p} skin={RAY.skin} eyeR={0.12} eyeX={0.28} browColor={RAY.hair} browW={0.34} browH={0.1} mouthY={-0.56} mouthW={0.26} lip="#3a1620" browY={0.36} />
				{/* round glasses (over eyes) */}
				{[-0.28, 0.28].map((x) => (
					<group key={x} position={[x, 0, 0.1]}>
						<Arc r={0.21} t={0.05} start={0} len={Math.PI * 2} color={INK} />
						<Circle r={0.19} color="#cfe6f2" opacity={0.16} />
						<Arc r={0.13} t={0.03} start={Math.PI * 0.55} len={Math.PI * 0.35} color="#ffffff" opacity={0.7} />
					</group>
				))}
				<Arc r={0.09} t={0.04} start={Math.PI * 0.15} len={Math.PI * 0.7} color={INK} position={[0, -0.02, 0.1]} />
				<Seg a={[-0.49, 0.04]} b={[-0.74, 0.1]} w={0.04} color={INK} z={0.1} />
				<Seg a={[0.49, 0.04]} b={[0.74, 0.1]} w={0.04} color={INK} z={0.1} />
				{/* big gray mustache */}
				<Poly pts={stache} color="#8f8a86" position={[0.012, -0.015, 0.085]} scale={[1.06, 1.06]} />
				<Poly pts={stache} color={RAY.hair} position={[0, 0, 0.09]} />
			</group>
			{/* arms (rolled sleeves) */}
			<Arm shoulder={[-0.88, 1.2]} hand={p.handL} upper={RAY.denim} fore={RAY.skin} skin={RAY.skin} w={0.38} side={-1} z={0.3 + (sipping ? 0.3 : 0)} />
			<Arm shoulder={[0.88, 1.2]} hand={p.handR} upper={RAY.denim} fore={RAY.skin} skin={RAY.skin} w={0.38} side={1} z={0.3} open={p.openR} />
			{cupInHand ? (
				<group position={[p.handL[0] + 0.12, p.handL[1] + 0.08, 0.62]}>
					<Cup steam={steam} frame={frame} />
				</group>
			) : null}
		</group>
	);
};

// ---------- MIA (EP4: Leo's old schoolmate, the "successful" friend) ----------
const MIA = {
	skin: '#dca37f',
	skinDark: '#c4876a',
	hair: '#17131c',
	hairHi: '#2e2836',
	blazer: '#d8bf96',
	blazerDark: '#bfa47a',
	top: '#fbf7ef',
	pants: '#2b2f45',
	shoe: '#1d1a2b',
	phone: '#e7b7a3',
};

export const Mia: React.FC<{p: Pose; holdingPhone?: boolean}> = ({p, holdingPhone = false}) => {
	// side-swept bangs (part on viewer-right)
	const bangs: [number, number][] = [
		[-0.76, 0.02], [-0.74, 0.4], [-0.52, 0.68], [-0.15, 0.82], [0.25, 0.8], [0.6, 0.6], [0.76, 0.28], [0.74, 0.0],
		[0.62, 0.34], [0.46, 0.52], [0.3, 0.5], [0.05, 0.47], [-0.25, 0.44], [-0.5, 0.36], [-0.64, 0.2],
	];
	const lashOn = p.blink < 0.5;
	return (
		<group position={[0, p.bob, 0]}>
			{/* stool */}
			<Seg a={[-0.55, -0.2]} b={[-0.72, -1.66 - p.bob]} w={0.12} color="#5b3d27" z={-0.4} />
			<Seg a={[0.55, -0.2]} b={[0.72, -1.66 - p.bob]} w={0.12} color="#5b3d27" z={-0.4} />
			<Seg a={[-0.66, -1.0]} b={[0.66, -1.0]} w={0.08} color="#5b3d27" z={-0.41} />
			<RRect w={1.55} h={0.24} r={0.1} color="#c98a42" position={[0, -0.12, -0.3]} outline />
			{/* legs + shoes (slim dark pants, small dark flats) */}
			{[-1, 1].map((s) => (
				<group key={s}>
					<RRect w={0.42} h={1.6} r={0.15} color={MIA.pants} position={[s * 0.23, -0.82, 0]} outline />
					<RRect w={0.5} h={0.22} r={0.1} color={MIA.shoe} position={[s * 0.27, -1.64, 0.02]} outline />
				</group>
			))}
			{/* hair back (shoulder length, behind body) */}
			<group position={[0, 2.38, -0.05]} rotation={[0, 0, p.tilt]}>
				<Circle r={0.86} color={MIA.hair} position={[0, 0.1, 0]} outline />
				<RRect w={1.78} h={1.35} r={0.34} color={MIA.hair} position={[0, -0.45, -0.01]} outline />
			</group>
			{/* torso: white top + beige blazer */}
			<RRect w={1.5} h={1.75} r={0.4} color={MIA.blazer} position={[0, 0.8, 0.1]} outline />
			<Poly pts={[[-0.3, 1.62], [0.3, 1.62], [0, 0.72]]} color={MIA.top} position={[0, 0, 0.12]} />
			<Poly pts={[[-0.3, 1.64], [-0.02, 0.72], [-0.48, 1.08]]} color={MIA.blazerDark} position={[0, 0, 0.13]} />
			<Poly pts={[[0.3, 1.64], [0.02, 0.72], [0.48, 1.08]]} color={MIA.blazerDark} position={[0, 0, 0.13]} />
			<Circle r={0.05} color="#8a6f4a" position={[0, 0.55, 0.14]} />
			<Circle r={0.05} color="#8a6f4a" position={[0, 0.3, 0.14]} />
			<RRect w={0.36} h={0.06} r={0.02} color={MIA.blazerDark} position={[0.45, 0.42, 0.13]} />
			{/* thin gold necklace */}
			<Arc r={0.2} t={0.025} start={Math.PI + 0.5} len={Math.PI - 1} color="#ffd45c" position={[0, 1.6, 0.125]} />
			{/* neck + head */}
			<RRect w={0.32} h={0.4} r={0.1} color={MIA.skin} position={[0, 1.76, 0.05]} outline />
			<group position={[0, 2.38, 0.2]} rotation={[0, 0, p.tilt]}>
				<Circle r={0.71} color={MIA.skin} scale={[0.96, 1.04]} outline />
				{/* small gold earrings */}
				<Circle r={0.06} color="#ffd45c" position={[-0.66, -0.26, 0.03]} />
				<Circle r={0.06} color="#ffd45c" position={[0.66, -0.26, 0.03]} />
				<Poly pts={bangs} color={MIA.hair} position={[0, 0, 0.08]} />
				<Arc r={0.42} t={0.04} start={Math.PI * 0.55} len={Math.PI * 0.3} color={MIA.hairHi} position={[0.1, 0.36, 0.085]} />
				{/* nose + blush */}
				<Circle r={0.055} color={MIA.skinDark} scale={[1, 0.8]} position={[0, -0.15, 0.06]} />
				<Circle r={0.12} color="#f08f8f" opacity={0.4} position={[-0.43, -0.27, 0.02]} />
				<Circle r={0.12} color="#f08f8f" opacity={0.4} position={[0.43, -0.27, 0.02]} />
				<Face p={p} skin={MIA.skin} eyeR={0.14} eyeX={0.26} browColor={MIA.hair} browW={0.26} browH={0.06} mouthY={-0.38} mouthW={0.28} lip="#b5475a" browY={0.3} />
				{/* lashes */}
				{lashOn
					? [-1, 1].map((s) => (
							<group key={s}>
								<Seg a={[s * 0.37, 0.12]} b={[s * 0.45, 0.19]} w={0.035} color={INK} z={0.1} />
								<Seg a={[s * 0.33, 0.16]} b={[s * 0.38, 0.24]} w={0.035} color={INK} z={0.1} />
							</group>
						))
					: null}
			</group>
			{/* front hair strands over the shoulders */}
			<RRect w={0.3} h={0.85} r={0.14} color={MIA.hair} position={[-0.62, 1.82, 0.16]} rotation={0.08} outline />
			<RRect w={0.3} h={0.85} r={0.14} color={MIA.hair} position={[0.62, 1.82, 0.16]} rotation={-0.08} outline />
			{/* arms (blazer sleeves) */}
			<Arm shoulder={[-0.66, 1.42]} hand={p.handL} upper={MIA.blazer} fore={MIA.blazer} skin={MIA.skin} w={0.28} side={-1} z={0.3} />
			<Arm shoulder={[0.66, 1.42]} hand={p.handR} upper={MIA.blazer} fore={MIA.blazer} skin={MIA.skin} w={0.28} side={1} z={0.3} />
			{holdingPhone ? (
				<group position={[p.handL[0] + 0.06, p.handL[1] + 0.24, 0.36]} rotation={[0, 0, -0.2]}>
					<RRect w={0.34} h={0.6} r={0.07} color={MIA.phone} outline />
					<RRect w={0.28} h={0.5} r={0.045} color="#2a2f45" position={[0, 0, 0.01]} />
					<Circle r={0.04} color="#ffd45c" position={[0, 0.1, 0.02]} />
				</group>
			) : null}
		</group>
	);
};

// Mia's "buy now, pay later" bag (flat prop)
export const MiaBag: React.FC = () => (
	<group>
		<Arc r={0.26} t={0.06} start={0} len={Math.PI} color="#7a4a2c" position={[0, 0.22, -0.01]} />
		<RRect w={0.85} h={0.6} r={0.12} color="#b0664a" outline />
		<RRect w={0.85} h={0.24} r={0.1} color="#9a553c" position={[0, 0.18, 0.01]} />
		<RRect w={0.14} h={0.1} r={0.02} color="#ffd45c" position={[0, 0.06, 0.02]} />
	</group>
);

// ---------- DAVE (EP10: Ray's old team lead from the factory; round, cheerful, cap, work jacket) ----------
const DAVE = {
	skin: '#e8b08a',
	skinDark: '#cf916c',
	hair: '#9d958c',
	cap: '#c94f44',
	capDark: '#a83e35',
	jacket: '#d08a2e',
	jacketDark: '#b2731f',
	shirt: '#efe6d2',
};

export const Dave: React.FC<{p: Pose; wrench?: boolean}> = ({p, wrench = false}) => (
	<group position={[0, p.bob, 0]}>
		{/* torso: round, orange work jacket over a cream tee */}
		<RRect w={2.35} h={2.2} r={0.75} color={DAVE.jacket} position={[0, 0.35, 0.1]} outline />
		<Poly pts={[[-0.34, 1.42], [0.34, 1.42], [0.22, -0.2], [-0.22, -0.2]]} color={DAVE.shirt} position={[0, 0, 0.12]} />
		<Poly pts={[[-0.36, 1.46], [-0.06, 0.95], [-0.62, 1.12]]} color={DAVE.jacketDark} position={[0, 0, 0.13]} />
		<Poly pts={[[0.36, 1.46], [0.06, 0.95], [0.62, 1.12]]} color={DAVE.jacketDark} position={[0, 0, 0.13]} />
		{/* chest pocket with a pencil + reflective stripe */}
		<RRect w={0.42} h={0.36} r={0.05} color={DAVE.jacketDark} position={[0.66, 0.8, 0.125]} />
		<RRect w={0.06} h={0.3} r={0.02} color="#ffd45c" position={[0.6, 1.0, 0.12]} />
		<RRect w={2.1} h={0.12} r={0.03} color="#e9e4da" position={[0, -0.25, 0.13]} />
		{/* neck + head */}
		<RRect w={0.5} h={0.36} r={0.1} color={DAVE.skin} position={[0, 1.6, 0.05]} outline />
		<group position={[0, 2.27, 0.2]} rotation={[0, 0, p.tilt]}>
			<Circle r={0.18} color={DAVE.skin} position={[-0.8, -0.05, -0.02]} outline />
			<Circle r={0.18} color={DAVE.skin} position={[0.8, -0.05, -0.02]} outline />
			<Circle r={0.8} color={DAVE.skin} scale={[1.04, 1]} outline />
			{/* gray sideburns + short stubble beard around the jaw */}
			<RRect w={0.16} h={0.4} r={0.07} color={DAVE.hair} position={[-0.72, 0.05, 0.02]} />
			<RRect w={0.16} h={0.4} r={0.07} color={DAVE.hair} position={[0.72, 0.05, 0.02]} />
			<Arc r={0.66} t={0.17} start={Math.PI * 1.1} len={Math.PI * 0.8} color={DAVE.hair} opacity={0.75} position={[0, 0.02, 0.03]} />
			{/* nose + rosy cheeks */}
			<Circle r={0.12} color={DAVE.skinDark} scale={[1.05, 0.85]} position={[0, -0.12, 0.06]} />
			<Circle r={0.14} color="#f08f8f" opacity={0.45} position={[-0.46, -0.26, 0.02]} />
			<Circle r={0.14} color="#f08f8f" opacity={0.45} position={[0.46, -0.26, 0.02]} />
			<Face p={p} skin={DAVE.skin} eyeR={0.12} eyeX={0.28} browColor={DAVE.hair} browW={0.32} browH={0.1} mouthY={-0.42} mouthW={0.3} lip="#3a1620" browY={0.3} />
			{/* red cap: dome + front brim */}
			<Poly pts={[[-0.82, 0.38], [-0.7, 0.72], [-0.38, 0.92], [0, 0.98], [0.38, 0.92], [0.7, 0.72], [0.82, 0.38]]} color={DAVE.cap} position={[0, 0, 0.1]} />
			<RRect w={1.75} h={0.16} r={0.07} color={DAVE.capDark} position={[0.08, 0.4, 0.11]} outline />
			<Circle r={0.06} color={DAVE.capDark} position={[0, 0.95, 0.11]} />
			<RRect w={0.36} h={0.2} r={0.04} color="#f3e3c3" position={[0, 0.64, 0.11]} />
			<RRect w={0.24} h={0.05} r={0.02} color={DAVE.cap} position={[0, 0.64, 0.12]} />
		</group>
		{/* arms */}
		<Arm shoulder={[-1.0, 1.1]} hand={p.handL} upper={DAVE.jacket} fore={DAVE.jacket} skin={DAVE.skin} w={0.4} side={-1} z={0.3} />
		<Arm shoulder={[1.0, 1.1]} hand={p.handR} upper={DAVE.jacket} fore={DAVE.jacket} skin={DAVE.skin} w={0.4} side={1} z={0.3} open={p.openR} />
		{wrench ? (
			<group position={[p.handL[0], p.handL[1] + 0.28, 0.36]} rotation={[0, 0, 0.5]}>
				<RRect w={0.12} h={0.7} r={0.05} color="#8c96a3" outline />
				<Circle r={0.17} color="#8c96a3" position={[0, 0.38, 0]} outline />
				<RRect w={0.1} h={0.16} r={0.02} color={DAVE.jacket} position={[0, 0.48, 0.01]} />
			</group>
		) : null}
	</group>
);

// Dave's tool bag (flat prop on the counter)
export const ToolBag: React.FC = () => (
	<group>
		<Arc r={0.3} t={0.07} start={0} len={Math.PI} color="#2b2f45" position={[0, 0.22, -0.01]} />
		<RRect w={1.1} h={0.55} r={0.12} color="#3c4a5e" outline />
		<RRect w={1.1} h={0.12} r={0.04} color="#d08a2e" position={[0, 0.1, 0.01]} />
		<RRect w={0.18} h={0.12} r={0.03} color="#c9c2b4" position={[0, 0.1, 0.02]} />
	</group>
);

// small phone Ray holds to his ear (EP10 call)
export const SmallPhone: React.FC = () => (
	<group>
		<RRect w={0.26} h={0.48} r={0.06} color="#22202e" outline />
		<RRect w={0.2} h={0.38} r={0.04} color="#8fd3c1" position={[0, 0, 0.01]} />
	</group>
);
