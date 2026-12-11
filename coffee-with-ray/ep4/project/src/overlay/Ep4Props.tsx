// EP4 flashback signs (HTML overlay): "OUT OF ORDER" tag that drops and swings, and Ray's new chalkboard menu.
import React from 'react';
import {spring} from 'remotion';
import {FPS} from '../timeline';

const INK = '#1d1a2b';
const RED = '#d2573f';
const CREAM = '#f3e3c3';
const GOLD = '#ffd45c';
const DISPLAY = '"Inter Display", Inter, sans-serif';
const CHALK = '"Comic Sans MS", "Inter Display", Inter, sans-serif';

export const OutOfOrder: React.FC<{age: number; vertical?: boolean}> = ({age, vertical}) => {
	const at = 14; // drops a moment after "gave up"
	const s = spring({frame: age - at, fps: FPS, config: {damping: 10, stiffness: 140}});
	const swing = Math.sin((age - at) * 0.28) * 9 * Math.exp(-Math.max(0, age - at) / 30);
	if (age < at) return null;
	return (
		<div style={{position: 'absolute', top: vertical ? 230 : 30, left: '50%', transform: `translateX(-50%) translateY(${(1 - s) * -260}px)`, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
			<div style={{transformOrigin: '50% 0', transform: `rotate(${swing - 3}deg)`, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
				<div style={{display: 'flex', gap: 120}}>
					<div style={{width: 6, height: 40, background: INK}} />
					<div style={{width: 6, height: 40, background: INK}} />
				</div>
				<div style={{background: CREAM, border: `7px solid ${INK}`, borderRadius: 18, padding: '10px 30px', boxShadow: `8px 8px 0 ${INK}`}}>
					<div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: vertical ? 70 : 64, color: RED, letterSpacing: 3, whiteSpace: 'nowrap'}}>OUT OF ORDER</div>
				</div>
			</div>
		</div>
	);
};

export const MenuBoard: React.FC<{age: number; vertical?: boolean}> = ({age, vertical}) => {
	const s = spring({frame: age - 6, fps: FPS, config: {damping: 11, stiffness: 150}});
	const l = (d: number) => spring({frame: age - 16 - d, fps: FPS, config: {damping: 14}});
	return (
		<div
			style={{
				position: 'absolute',
				...(vertical ? {top: 220, left: '50%', marginLeft: -340} : {top: 50, left: 70}),
				width: 680,
				transform: `scale(${s}) rotate(${-2 + (1 - s) * -10}deg)`,
				transformOrigin: '50% 0',
				background: '#2b2f2c',
				border: `16px solid #7a4a2c`,
				outline: `6px solid ${INK}`,
				borderRadius: 20,
				boxShadow: `10px 10px 0 ${INK}`,
				padding: '22px 30px 26px',
				textAlign: 'center',
			}}
		>
			<div style={{fontFamily: CHALK, fontWeight: 700, fontSize: 30, letterSpacing: 8, color: '#cfc8b4', opacity: l(0)}}>— MENU —</div>
			<div style={{fontFamily: CHALK, fontWeight: 900, fontSize: 96, color: '#f4f1e8', lineHeight: 1.05, opacity: l(4), transform: `translateY(${(1 - l(4)) * 20}px)`}}>5 DRINKS.</div>
			<div style={{fontFamily: CHALK, fontWeight: 900, fontSize: 52, color: GOLD, lineHeight: 1.1, opacity: l(14), transform: `translateY(${(1 - l(14)) * 20}px)`}}>MADE WITH LOVE. ♥</div>
		</div>
	);
};
