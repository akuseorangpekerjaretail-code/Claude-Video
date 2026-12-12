// EP9 HTML props. Line field fb (Ray's factory flashback):
//  1 = the TEAM LEAD: DAVE ★ sign from EP2 pops in
//  2 = a new card pins under it: MACHINE HERO: RAY + wrench
// Line field later: small 'ONE WEEK LATER' tag at the start of the line.
import React from 'react';
import {interpolate, spring} from 'remotion';
import {FPS} from '../timeline';

const INK = '#1d1a2b';
const RED = '#d2573f';
const CREAM = '#f3e3c3';
const GOLD = '#ffd45c';
const BLUE = '#3a5aa8';
const FONT = '"Inter Display", Inter, sans-serif';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// flat wrench drawn with divs (no emoji font needed)
const Wrench: React.FC<{size: number}> = ({size}) => (
	<div style={{position: 'relative', width: size, height: size, transform: 'rotate(-45deg)'}}>
		<div style={{position: 'absolute', left: size * 0.42, top: size * 0.3, width: size * 0.16, height: size * 0.66, borderRadius: size * 0.08, background: '#8c96a3', border: `3px solid ${INK}`}} />
		<div style={{position: 'absolute', left: size * 0.24, top: 0, width: size * 0.52, height: size * 0.4, borderRadius: '50%', background: '#8c96a3', border: `3px solid ${INK}`}} />
		<div style={{position: 'absolute', left: size * 0.41, top: -2, width: size * 0.18, height: size * 0.2, background: CREAM}} />
	</div>
);

export const DaveBoard: React.FC<{age: number; age2: number; stage: number; vertical?: boolean; right?: boolean}> = ({age, age2, stage, vertical, right}) => {
	const s = spring({frame: age - 2, fps: FPS, config: {damping: 9, stiffness: 170}});
	const s2 = spring({frame: age2 - 6, fps: FPS, config: {damping: 10, stiffness: 160}});
	const pinDrop = interpolate(age2, [6, 16], [-60, 0], clamp);
	return (
		<div
			style={{
				position: 'absolute',
				...(vertical
					? {top: 230, left: '50%', transform: `translateX(-50%) scale(${1.25 * s})`, transformOrigin: '50% 0'}
					: right
						? {top: 110, right: 70, transform: `scale(${0.9 * s})`, transformOrigin: '100% 0'}
						: {top: 50, left: 70, transform: `scale(${0.9 * s})`, transformOrigin: '0 0'}),
				display: 'flex',
				flexDirection: vertical ? 'row' : 'column',
				alignItems: vertical ? 'flex-start' : right ? 'flex-end' : 'flex-start',
				gap: vertical ? 26 : 18,
			}}
		>
			<div style={{transform: `rotate(${3 - (1 - s) * 14}deg)`, background: CREAM, border: `6px solid ${INK}`, borderRadius: 16, padding: '14px 26px', boxShadow: `6px 6px 0 ${INK}`, textAlign: 'center', whiteSpace: 'nowrap'}}>
				<div style={{fontFamily: FONT, fontWeight: 900, fontSize: 28, letterSpacing: 3, color: RED}}>TEAM LEAD</div>
				<div style={{fontFamily: FONT, fontWeight: 900, fontSize: 62, color: INK, lineHeight: 1.05}}>
					DAVE <span style={{color: GOLD, WebkitTextStroke: `2px ${INK}`}}>★</span>
				</div>
			</div>
			{stage >= 2 ? (
				<div style={{position: 'relative', opacity: s2 > 0.02 ? 1 : 0, transform: `translateY(${pinDrop}px) scale(${s2}) rotate(-4deg)`, transformOrigin: '50% 0', background: '#fbf6ea', border: `6px solid ${INK}`, borderRadius: 14, padding: '18px 26px 16px', boxShadow: `6px 6px 0 ${INK}`, display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap', marginTop: vertical ? 40 : 0}}>
					<div style={{position: 'absolute', left: '50%', top: -16, marginLeft: -14, width: 28, height: 28, borderRadius: 99, background: RED, border: `4px solid ${INK}`}} />
					<div>
						<div style={{fontFamily: FONT, fontWeight: 900, fontSize: 26, letterSpacing: 3, color: BLUE}}>MACHINE HERO</div>
						<div style={{fontFamily: FONT, fontWeight: 900, fontSize: 56, color: INK, lineHeight: 1.05}}>RAY</div>
					</div>
					<Wrench size={70} />
				</div>
			) : null}
		</div>
	);
};

export const LaterTag: React.FC<{age: number; vertical?: boolean}> = ({age, vertical}) => {
	const a = interpolate(age, [0, 8, 75, 90], [0, 1, 1, 0], clamp);
	if (a <= 0) return null;
	return (
		<div style={{position: 'absolute', top: vertical ? 250 : 40, left: '50%', transform: `translateX(-50%) translateY(${(1 - a) * -20}px)`, opacity: a, background: GOLD, border: `5px solid ${INK}`, borderRadius: 999, padding: '10px 30px', fontFamily: FONT, fontWeight: 900, fontSize: vertical ? 40 : 38, letterSpacing: 6, color: INK, boxShadow: `5px 5px 0 ${INK}`, whiteSpace: 'nowrap'}}>
			ONE WEEK LATER
		</div>
	);
};
