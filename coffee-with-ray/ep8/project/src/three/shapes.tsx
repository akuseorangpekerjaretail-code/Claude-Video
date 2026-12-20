import React, {useMemo} from 'react';
import * as THREE from 'three';

export const INK = '#1d1a2b'; // outline colour
export const OUT = 0.045; // outline thickness

type V3 = [number, number, number];

export const rrShape = (w: number, h: number, r: number) => {
	r = Math.min(r, w / 2, h / 2);
	const s = new THREE.Shape();
	const x = -w / 2;
	const y = -h / 2;
	s.moveTo(x + r, y);
	s.lineTo(x + w - r, y);
	s.quadraticCurveTo(x + w, y, x + w, y + r);
	s.lineTo(x + w, y + h - r);
	s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
	s.lineTo(x + r, y + h);
	s.quadraticCurveTo(x, y + h, x, y + h - r);
	s.lineTo(x, y + r);
	s.quadraticCurveTo(x, y, x + r, y);
	return s;
};

const Mat: React.FC<{color: string; opacity?: number}> = ({color, opacity = 1}) => (
	<meshBasicMaterial
		color={color}
		transparent={opacity < 1}
		opacity={opacity}
		depthWrite={opacity >= 1}
		toneMapped={false}
	/>
);

type Common = {
	color: string;
	position?: V3;
	rotation?: number;
	scale?: [number, number];
	opacity?: number;
	outline?: boolean;
};

export const RRect: React.FC<Common & {w: number; h: number; r?: number}> = ({
	w,
	h,
	r = 0.08,
	color,
	position = [0, 0, 0],
	rotation = 0,
	scale = [1, 1],
	opacity = 1,
	outline,
}) => {
	const shape = useMemo(() => rrShape(w, h, r), [w, h, r]);
	const oshape = useMemo(
		() => (outline ? rrShape(w + OUT * 2, h + OUT * 2, r + OUT) : null),
		[w, h, r, outline],
	);
	return (
		<group position={position} rotation={[0, 0, rotation]} scale={[scale[0], scale[1], 1]}>
			<mesh>
				<shapeGeometry args={[shape, 8]} />
				<Mat color={color} opacity={opacity} />
			</mesh>
			{oshape ? (
				<mesh position={[0, 0, -0.004]}>
					<shapeGeometry args={[oshape, 8]} />
					<Mat color={INK} opacity={opacity} />
				</mesh>
			) : null}
		</group>
	);
};

export const Circle: React.FC<Common & {r: number; seg?: number}> = ({
	r,
	seg = 48,
	color,
	position = [0, 0, 0],
	rotation = 0,
	scale = [1, 1],
	opacity = 1,
	outline,
}) => (
	<group position={position} rotation={[0, 0, rotation]} scale={[scale[0], scale[1], 1]}>
		<mesh>
			<circleGeometry args={[r, seg]} />
			<Mat color={color} opacity={opacity} />
		</mesh>
		{outline ? (
			<mesh position={[0, 0, -0.004]}>
				<circleGeometry args={[r + OUT, seg]} />
				<Mat color={INK} opacity={opacity} />
			</mesh>
		) : null}
	</group>
);

export const Poly: React.FC<Common & {pts: [number, number][]}> = ({
	pts,
	color,
	position = [0, 0, 0],
	rotation = 0,
	scale = [1, 1],
	opacity = 1,
}) => {
	const shape = useMemo(() => {
		const s = new THREE.Shape();
		pts.forEach(([x, y], i) => (i === 0 ? s.moveTo(x, y) : s.lineTo(x, y)));
		s.closePath();
		return s;
	}, [JSON.stringify(pts)]);
	return (
		<mesh position={position} rotation={[0, 0, rotation]} scale={[scale[0], scale[1], 1]}>
			<shapeGeometry args={[shape]} />
			<Mat color={color} opacity={opacity} />
		</mesh>
	);
};

// Arc band (smiles, frowns, steam, handles). angles in radians
export const Arc: React.FC<
	Common & {r: number; t: number; start: number; len: number}
> = ({r, t, start, len, color, position = [0, 0, 0], rotation = 0, scale = [1, 1], opacity = 1}) => (
	<mesh position={position} rotation={[0, 0, rotation]} scale={[scale[0], scale[1], 1]}>
		<ringGeometry args={[r - t / 2, r + t / 2, 32, 1, start, len]} />
		<Mat color={color} opacity={opacity} />
	</mesh>
);

// Thick line segment between two points (used for arms / poles / cables)
export const Seg: React.FC<{
	a: [number, number];
	b: [number, number];
	w: number;
	color: string;
	z?: number;
	outline?: boolean;
	opacity?: number;
}> = ({a, b, w, color, z = 0, outline, opacity}) => {
	const dx = b[0] - a[0];
	const dy = b[1] - a[1];
	const len = Math.hypot(dx, dy);
	const ang = Math.atan2(dy, dx);
	return (
		<RRect
			w={len + w}
			h={w}
			r={w / 2}
			color={color}
			outline={outline}
			opacity={opacity}
			position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z]}
			rotation={ang}
		/>
	);
};

// deterministic pseudo random
export const rand = (i: number) => {
	const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};
