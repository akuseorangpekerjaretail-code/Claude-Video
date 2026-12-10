// EP4: "PAYMENT DUE" tag for Ray's chrome-machine flashback. Sits top-centre, above every eye line.
import React from 'react';
import {interpolate, spring} from 'remotion';
import {FPS} from '../timeline';

const INK = '#1d1a2b';
const RED = '#d2573f';
const CREAM = '#f3e3c3';
const FONT = '"Inter Display", Inter, sans-serif';

export const MachineTag: React.FC<{age: number; vertical?: boolean}> = ({age, vertical}) => {
	const s = spring({frame: age, fps: FPS, config: {damping: 9, stiffness: 170}});
	const months = Math.round(interpolate(age, [10, 60], [1, 36], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
	return (
		<div
			style={{
				position: 'absolute',
				top: vertical ? 250 : 40,
				left: '50%',
				transform: `translateX(-50%) scale(${s}) rotate(${-4 + (1 - s) * 20}deg)`,
				display: 'flex',
				alignItems: 'center',
				gap: 18,
				background: CREAM,
				border: `6px solid ${INK}`,
				borderRadius: 22,
				padding: '12px 28px 12px 18px',
				boxShadow: `8px 8px 0 ${INK}`,
			}}
		>
			<div style={{width: 26, height: 26, borderRadius: 99, background: INK}} />
			<div style={{display: 'flex', flexDirection: 'column'}}>
				<div style={{fontFamily: FONT, fontWeight: 900, fontSize: vertical ? 50 : 54, color: RED, letterSpacing: 2, lineHeight: 1}}>PAYMENT DUE</div>
				<div style={{fontFamily: FONT, fontWeight: 900, fontSize: vertical ? 30 : 32, color: INK, letterSpacing: 2, marginTop: 6}}>MONTH {months} OF 36</div>
			</div>
		</div>
	);
};
