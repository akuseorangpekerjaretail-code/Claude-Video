// EP2: Ray's flashback board — his old factory locker, then the TEAM LEAD sign that went to Dave.
import React from 'react';
import {interpolate, spring} from 'remotion';
import {FPS} from '../timeline';

const INK = '#1d1a2b';
const RED = '#d2573f';
const CREAM = '#f3e3c3';
const GOLD = '#ffd45c';
const FONT = '"Inter Display", Inter, sans-serif';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const Locker: React.FC<{vertical?: boolean}> = ({vertical}) => {
	const w = vertical ? 170 : 180;
	return (
		<div style={{width: w, height: w * 1.45, background: '#7a93a8', border: `6px solid ${INK}`, borderRadius: 12, position: 'relative', boxShadow: `6px 6px 0 ${INK}`}}>
			{[0, 1, 2].map((i) => (
				<div key={i} style={{position: 'absolute', left: '22%', right: '22%', top: 18 + i * 14, height: 6, borderRadius: 4, background: INK, opacity: 0.55}} />
			))}
			<div style={{position: 'absolute', right: 16, top: '48%', width: 12, height: 34, borderRadius: 6, background: INK}} />
			<div style={{position: 'absolute', left: '50%', bottom: 26, transform: 'translateX(-50%)', background: CREAM, border: `4px solid ${INK}`, borderRadius: 8, padding: '6px 10px', textAlign: 'center', whiteSpace: 'nowrap'}}>
				<div style={{fontFamily: FONT, fontWeight: 900, fontSize: vertical ? 30 : 32, color: INK, lineHeight: 1}}>RAY</div>
				<div style={{fontFamily: FONT, fontWeight: 900, fontSize: vertical ? 18 : 19, color: RED, letterSpacing: 1}}>12 YEARS</div>
			</div>
		</div>
	);
};

const LeadSign: React.FC<{age: number; vertical?: boolean}> = ({age, vertical}) => {
	const s = spring({frame: age, fps: FPS, config: {damping: 9, stiffness: 170}});
	return (
		<div style={{transform: `scale(${s}) rotate(${3 - (1 - s) * 14}deg)`, background: CREAM, border: `6px solid ${INK}`, borderRadius: 16, padding: '14px 24px', boxShadow: `6px 6px 0 ${INK}`, textAlign: 'center', whiteSpace: 'nowrap'}}>
			<div style={{fontFamily: FONT, fontWeight: 900, fontSize: vertical ? 26 : 28, letterSpacing: 3, color: RED}}>TEAM LEAD</div>
			<div style={{fontFamily: FONT, fontWeight: 900, fontSize: vertical ? 58 : 62, color: INK, lineHeight: 1.05}}>
				DAVE <span style={{color: GOLD, WebkitTextStroke: `2px ${INK}`}}>★</span>
			</div>
			<div style={{fontFamily: FONT, fontWeight: 800, fontSize: vertical ? 18 : 20, color: INK, opacity: interpolate(age, [10, 18], [0, 0.75], clamp)}}>2 YEARS</div>
		</div>
	);
};

// stage 1: locker only; stage 2: + TEAM LEAD sign (age2 = frames since stage 2 started)
export const FactoryBoard: React.FC<{age: number; age2: number; stage: number; vertical?: boolean}> = ({age, age2, stage, vertical}) => {
	const s = spring({frame: age, fps: FPS, config: {damping: 11, stiffness: 160}});
	return (
		<div
			style={{
				position: 'absolute',
				top: vertical ? 240 : 24,
				left: '50%',
				transform: `translateX(-50%) scale(${s * (vertical ? 0.82 : 1.05)})`,
				transformOrigin: '50% 0',
				display: 'flex',
				alignItems: 'center',
				gap: 34,
			}}
		>
			<Locker vertical={vertical} />
			{stage === 2 ? <LeadSign age={age2} vertical={vertical} /> : null}
		</div>
	);
};
