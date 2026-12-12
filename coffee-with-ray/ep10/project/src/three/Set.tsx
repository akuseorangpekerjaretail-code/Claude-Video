import React, {useMemo} from 'react';
import {Arc, Circle, Poly, RRect, Seg, rand} from './shapes';

// World: x -10..10, y -5..5. Ground at y = -3.2. Counter top at y = -0.9.
export const GROUND = -3.2;
export const COUNTER_TOP = -0.9;

const C = {
	sky: ['#121833', '#18204180', '#1d2850', '#283463'],
	far: '#1f2849',
	near: '#273257',
	win: '#f4c46a',
	ground: '#343a52',
	curb: '#454b66',
	road: '#262b3f',
	wood: '#8a5636',
	woodDark: '#6c4029',
	woodTop: '#a8693f',
	wall: '#2f4a4f',
	wallDark: '#26393d',
	awnA: '#d2573f',
	awnB: '#f3e3c3',
	bulb: '#ffd27a',
	chalk: '#2b2f2c',
	metal: '#9aa3ad',
};

const Building: React.FC<{x: number; w: number; h: number; z: number; color: string; seed: number; frame: number}> = ({
	x, w, h, z, color, seed, frame,
}) => {
	const wins = useMemo(() => {
		const out: {x: number; y: number; on: boolean; tw: number}[] = [];
		const cols = Math.max(1, Math.floor(w / 0.55));
		const rows = Math.max(1, Math.floor((h - 0.4) / 0.6));
		for (let c = 0; c < cols; c++)
			for (let r = 0; r < rows; r++) {
				const k = seed * 100 + c * 13 + r;
				out.push({
					x: x - w / 2 + (c + 0.5) * (w / cols),
					y: GROUND + 0.6 + r * 0.6 + 0.3,
					on: rand(k) > 0.55,
					tw: rand(k + 7),
				});
			}
		return out;
	}, [x, w, h, seed]);
	return (
		<group>
			<RRect w={w} h={h} r={0.04} color={color} position={[x, GROUND + h / 2, z]} />
			{wins.map((wn, i) => {
				// a few windows switch on/off slowly
				const on = wn.tw > 0.93 ? Math.sin(frame / 90 + wn.tw * 20) > 0 : wn.on;
				return on ? (
					<RRect key={i} w={0.22} h={0.3} r={0.03} color={C.win} opacity={0.85} position={[wn.x, wn.y, z + 0.01]} />
				) : null;
			})}
		</group>
	);
};

const StringLights: React.FC<{a: [number, number]; b: [number, number]; sag: number; n: number; z: number; frame: number; seed: number}> = ({
	a, b, sag, n, z, frame, seed,
}) => {
	const pts: [number, number][] = [];
	for (let i = 0; i <= 24; i++) {
		const t = i / 24;
		pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t)]);
	}
	return (
		<group>
			{pts.slice(1).map((p, i) => (
				<Seg key={i} a={pts[i]} b={p} w={0.035} color="#15121f" z={z} />
			))}
			{Array.from({length: n}).map((_, i) => {
				const t = (i + 0.5) / n;
				const x = a[0] + (b[0] - a[0]) * t;
				const y = a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t) - 0.12;
				const tw = 0.75 + 0.25 * Math.sin(frame * 0.12 + rand(seed + i) * 6.28);
				return (
					<group key={i}>
						<Circle r={0.34} color={C.bulb} opacity={0.09 * tw} position={[x, y, z + 0.01]} seg={24} />
						<Circle r={0.09} color={C.bulb} opacity={Math.min(1, tw + 0.1) * 0.999} position={[x, y, z + 0.02]} seg={16} />
					</group>
				);
			})}
		</group>
	);
};

export const Set: React.FC<{frame: number; fixed?: number}> = ({frame, fixed = -Infinity}) => {
	// EP10: the machine is dark (broke at the end of EP9) until Ray + Dave fix it. fixed = frames since the fix; <0 = still off
	const on = fixed >= 0;
	const shake = on && fixed < 24 ? Math.sin(fixed * 2.2) * 0.035 * (1 - fixed / 24) : 0;
	const lightsOn = on && (fixed > 20 || Math.sin(fixed * 1.5) > 0);
	const stars = useMemo(
		() => Array.from({length: 46}).map((_, i) => ({x: -10 + rand(i) * 20, y: 1 + rand(i + 99) * 4.2, s: 0.02 + rand(i + 5) * 0.035})),
		[],
	);
	return (
		<group>
			{/* SKY — flat bands */}
			<RRect w={30} h={16} r={0} color={C.sky[0]} position={[0, 5, -10]} />
			<RRect w={30} h={3} r={0} color="#182042" position={[0, 0.8, -9.99]} />
			<RRect w={30} h={2.2} r={0} color={C.sky[2]} position={[0, -0.7, -9.98]} />
			<RRect w={30} h={2.4} r={0} color={C.sky[3]} position={[0, -2.2, -9.97]} />
			{stars.map((s, i) => (
				<Circle key={i} r={s.s} seg={8} color="#f3ecd6" opacity={0.5 + 0.45 * Math.sin(frame * 0.05 + i)} position={[s.x, s.y, -9.9]} />
			))}
			{/* moon */}
			<Circle r={1.3} color="#f6e7b8" opacity={0.08} position={[-3.4, 3.7, -9.8]} />
			<Circle r={0.9} color="#f6e7b8" opacity={0.1} position={[-3.4, 3.7, -9.79]} />
			<Circle r={0.58} color="#f6e7b8" position={[-3.4, 3.7, -9.78]} />
			<Circle r={0.12} color="#e3d099" position={[-3.55, 3.8, -9.77]} />
			<Circle r={0.08} color="#e3d099" position={[-3.2, 3.55, -9.77]} />

			{/* SKYLINE */}
			{[
				[-9, 2, 4.2], [-7, 1.6, 5.2], [-5.2, 2.2, 3.6], [-3, 1.8, 5.8], [-1, 2.4, 4.4],
				[1.4, 2, 6.2], [3.6, 2.2, 4.8], [6, 1.8, 6.6], [8.2, 2.4, 4.6],
			].map(([x, w, h], i) => (
				<Building key={'f' + i} x={x} w={w} h={h} z={-9} color={C.far} seed={i + 1} frame={frame} />
			))}
			{[
				[-8.2, 1.8, 2.8], [-4.2, 2.2, 3.4], [-1.8, 1.4, 2.6], [8.8, 1.8, 3.2],
			].map(([x, w, h], i) => (
				<Building key={'n' + i} x={x} w={w} h={h} z={-8} color={C.near} seed={i + 20} frame={frame} />
			))}

			{/* GROUND */}
			<RRect w={30} h={0.3} r={0} color={C.curb} position={[0, GROUND - 0.05, -7]} />
			<RRect w={30} h={6} r={0} color={C.ground} position={[0, GROUND - 3.2, -7.01]} />
			{Array.from({length: 12}).map((_, i) => (
				<RRect key={i} w={0.04} h={1.8} r={0} color="#2c3147" position={[-9.5 + i * 1.8, GROUND - 1.3, -6.99]} rotation={0.5} />
			))}

			{/* STREET LAMP */}
			<Poly pts={[[-6.75, 2.7], [-6.25, 2.7], [-4.6, GROUND], [-8.4, GROUND]]} color="#ffd27a" opacity={0.07} position={[0, 0, -6.6]} />
			<Circle r={1.9} color="#ffd27a" opacity={0.07} scale={[1, 0.22]} position={[-6.5, GROUND - 0.2, -6.55]} />
			<RRect w={0.16} h={6.4} r={0.04} color="#191d2e" position={[-6.5, GROUND + 3.0, -6.5]} />
			<RRect w={0.9} h={0.22} r={0.08} color="#191d2e" position={[-6.5, 2.95, -6.49]} />
			<Circle r={0.18} color="#fff1c2" position={[-6.5, 2.8, -6.48]} />
			<Circle r={0.5} color="#ffd27a" opacity={0.18} position={[-6.5, 2.8, -6.47]} />

			{/* STALL STRUCTURE */}
			<RRect w={7.2} h={4.0} r={0} color={C.wall} position={[4.05, 1.0, -5]} />
			{Array.from({length: 7}).map((_, i) => (
				<RRect key={i} w={0.05} h={4.0} r={0} color={C.wallDark} position={[0.95 + i * 1.03, 1.0, -4.99]} />
			))}
			{/* back shelf */}
			<RRect w={7.2} h={0.16} r={0.02} color={C.woodDark} position={[4.05, 0.05, -4.95]} />
			{/* jars on shelf */}
			{[1.2, 1.6, 6.9, 7.25].map((x, i) => (
				<group key={i}>
					<RRect w={0.3} h={0.42} r={0.06} color="#c9e3e6" opacity={0.6} position={[x, 0.34, -4.94]} />
					<RRect w={0.3} h={0.2} r={0.04} color={i % 2 ? '#7a4a2c' : '#c58a4a'} position={[x, 0.24, -4.93]} />
					<RRect w={0.32} h={0.08} r={0.02} color="#3a3a46" position={[x, 0.58, -4.92]} />
				</group>
			))}
			{/* chalkboard menu */}
			<RRect w={1.9} h={1.5} r={0.08} color={C.woodDark} position={[1.95, 1.6, -4.9]} />
			<RRect w={1.7} h={1.3} r={0.05} color={C.chalk} position={[1.95, 1.6, -4.89]} />
			<RRect w={1.1} h={0.12} r={0.05} color="#f0ead8" position={[1.95, 2.02, -4.88]} />
			{[0, 1, 2].map((i) => (
				<group key={i}>
					<RRect w={0.8} h={0.05} r={0.02} color="#cfc8b4" position={[1.7, 1.7 - i * 0.25, -4.88]} />
					<RRect w={0.22} h={0.05} r={0.02} color="#f2b86b" position={[2.5, 1.7 - i * 0.25, -4.88]} />
				</group>
			))}
			{/* coffee machine (EP10: dark until the fix, then shakes, lights come on, steam) */}
			<group position={[shake, 0, 0]}>
				<RRect w={1.2} h={1.3} r={0.1} color={C.metal} position={[6.5, 0.8, -4.9]} outline />
				<RRect w={0.9} h={0.35} r={0.05} color="#6d7680" position={[6.5, 1.25, -4.88]} />
				<Circle r={0.07} color={lightsOn ? '#e2574c' : '#3a3f47'} position={[6.25, 1.25, -4.87]} />
				<Circle r={0.07} color={lightsOn ? '#7fcf8a' : '#3a3f47'} position={[6.45, 1.25, -4.87]} />
				<RRect w={0.12} h={0.25} r={0.03} color="#3a3f47" position={[6.5, 0.7, -4.87]} />
			</group>
			{on
				? [0, 1, 2].map((i) => {
						const p = ((frame / 70 + i / 3) % 1);
						const fade = Math.min(1, Math.max(0, (fixed - 20) / 20));
						return (
							<Circle key={i} r={0.12 + p * 0.18} color="#e8eef2" opacity={0.35 * (1 - p) * fade} position={[6.5 + Math.sin(p * 6 + i) * 0.12, 1.5 + p * 1.0, -4.86]} />
						);
					})
				: null}
			{/* fix moment: one big happy steam puff + sparkles */}
			{on && fixed < 50
				? [0, 1, 2, 3, 4, 5].map((i) => {
						const p = Math.max(0, (fixed - 14) / 36);
						if (p <= 0) return null;
						const ang = (i / 6) * Math.PI * 2 + 0.3;
						return (
							<group key={i}>
								<Circle r={0.06 * (1 - p) + 0.02} color="#ffd45c" position={[6.5 + Math.cos(ang) * (0.7 + p * 0.9), 0.85 + Math.sin(ang) * (0.6 + p * 0.8), -4.85]} />
								{i < 3 ? <Circle r={(0.2 + p * 0.45)} color="#e8eef2" opacity={0.6 * (1 - p)} position={[6.5 + (i - 1) * 0.25, 1.6 + p * 1.1, -4.86]} /> : null}
							</group>
						);
					})
				: null}

			{/* AWNING */}
			<RRect w={7.8} h={0.25} r={0.04} color="#1a1626" position={[4.05, 3.65, -1.6]} />
			{Array.from({length: 13}).map((_, i) => (
				<group key={i}>
					<RRect w={0.6} h={0.75} r={0} color={i % 2 ? C.awnB : C.awnA} position={[0.45 + i * 0.6, 3.2, -1.5]} />
					<Circle r={0.3} color={i % 2 ? C.awnB : C.awnA} scale={[1, 0.8]} position={[0.45 + i * 0.6, 2.83, -1.51]} seg={24} />
				</group>
			))}
			{/* posts */}
			<RRect w={0.2} h={6.8} r={0.04} color={C.woodDark} position={[0.35, 0.2, -1.55]} />
			<RRect w={0.2} h={6.8} r={0.04} color={C.woodDark} position={[7.75, 0.2, -1.55]} />

			{/* string lights */}
			<StringLights a={[-6.4, 2.6]} b={[0.3, 3.2]} sag={0.7} n={9} z={-1.4} frame={frame} seed={3} />
			<StringLights a={[0.4, 2.62]} b={[7.7, 2.62]} sag={0.3} n={10} z={-4.7} frame={frame} seed={40} />

			{/* COUNTER (in front of Ray) */}
			<RRect w={7.5} h={2.3} r={0.04} color={C.wood} position={[4.05, (GROUND + COUNTER_TOP) / 2, -1]} />
			{Array.from({length: 9}).map((_, i) => (
				<RRect key={i} w={0.05} h={2.1} r={0} color={C.woodDark} position={[0.75 + i * 0.83, (GROUND + COUNTER_TOP) / 2 - 0.08, -0.99]} />
			))}
			<RRect w={7.9} h={0.28} r={0.06} color={C.woodTop} position={[4.05, COUNTER_TOP - 0.02, -0.98]} />
			{/* sign on counter */}
			<RRect w={2.6} h={0.7} r={0.1} color="#f3e3c3" position={[4.4, -1.85, -0.97]} />
			<RRect w={2.4} h={0.5} r={0.08} color="#d2573f" position={[4.4, -1.85, -0.96]} />
			<Arc r={0.13} t={0.05} start={0} len={Math.PI} color="#f3e3c3" position={[3.55, -1.93, -0.95]} rotation={Math.PI} />
			<RRect w={0.26} h={0.22} r={0.04} color="#f3e3c3" position={[3.55, -1.82, -0.95]} />
			{[0, 1, 2, 3].map((i) => (
				<RRect key={i} w={0.34} h={0.07} r={0.03} color="#f3e3c3" position={[4.05 + i * 0.42, -1.85, -0.95]} />
			))}
		</group>
	);
};
