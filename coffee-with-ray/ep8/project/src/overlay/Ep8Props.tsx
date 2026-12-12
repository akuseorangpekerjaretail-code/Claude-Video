// EP8 HTML props (Ray's first day with the stall, flashback). Line field fb:
//  1 = hanging OPEN sign + chalk tally board "DAY 1: III"
//  2 = the sign flips halfway toward CLOSED, stops and wobbles
//  3 = the sign swings back to OPEN, the tally board races DAY 10 / DAY 20 / DAY 30 (marks grow)
import React from 'react';
import {interpolate, spring} from 'remotion';
import {FPS} from '../timeline';

const INK = '#1d1a2b';
const PAPER = '#fbf6ea';
const RED = '#d2573f';
const GOLD = '#ffd45c';
const GREEN = '#3d8a5a';
const CHALK = '#f3efe4';
const BOARD = '#2c3a33';
const DISPLAY = '"Inter Display", Inter, sans-serif';
const HAND = '"Comic Sans MS", "Comic Neue", "Inter", sans-serif';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const pop = (age: number, delay = 0) => spring({frame: age - delay, fps: FPS, config: {damping: 12, stiffness: 150}});

// chalk tally marks: groups of 4 lines + a slash
const Tally: React.FC<{n: number; grow: number}> = ({n, grow}) => {
	const shown = Math.round(n * grow);
	const groups = Math.ceil(shown / 5);
	return (
		<div style={{display: 'flex', gap: 18, flexWrap: 'wrap'}}>
			{Array.from({length: groups}).map((_, g) => {
				const k = Math.min(5, shown - g * 5);
				return (
					<div key={g} style={{position: 'relative', width: 54, height: 46}}>
						{Array.from({length: Math.min(4, k)}).map((_, i) => (
							<div key={i} style={{position: 'absolute', left: 4 + i * 13, top: 0, width: 6, height: 46, borderRadius: 3, background: CHALK}} />
						))}
						{k === 5 ? <div style={{position: 'absolute', left: -4, top: 20, width: 62, height: 6, borderRadius: 3, background: CHALK, transform: 'rotate(-28deg)'}} /> : null}
					</div>
				);
			})}
		</div>
	);
};

export const FirstDayProps: React.FC<{age: number; stage: number; age2: number; age3: number; vertical?: boolean; right?: boolean}> = ({age, stage, age2, age3, vertical, right}) => {
	const s = pop(age, 4);
	// sign flip angle (deg around Y). Stage 2: swings past 90 (CLOSED side shows, squashed), stops, wobbles.
	let flip = 0;
	if (stage === 2) {
		const go = interpolate(age2, [6, 20], [0, 112], clamp);
		const wob = age2 > 20 ? Math.sin((age2 - 20) * 0.45) * 14 * Math.exp(-(age2 - 20) / 40) : 0;
		flip = go + wob;
	} else if (stage >= 3) {
		const back = spring({frame: age3 - 4, fps: FPS, config: {damping: 9, stiffness: 120}});
		flip = 112 * (1 - back);
	}
	const rows: [string, number][] = [
		['DAY 10', 8],
		['DAY 20', 14],
		['DAY 30', 23],
	];
	const W = 860;
	return (
		<div
			style={{
				position: 'absolute',
				...(vertical ? {top: 220, left: '50%', marginLeft: -W / 2, transform: `scale(${1.08 * s})`, transformOrigin: '50% 0'} : right ? {top: 60, right: 60, transform: `scale(${0.85 * s})`, transformOrigin: '100% 0'} : {top: 60, left: 60, transform: `scale(${0.85 * s})`, transformOrigin: '0 0'}),
				width: W,
				display: 'flex',
				gap: 34,
				alignItems: 'flex-start',
			}}
		>
			{/* hanging sign */}
			<div style={{position: 'relative', width: 300, height: 300, perspective: 900, flexShrink: 0}}>
				<div style={{position: 'absolute', left: 140, top: 0, width: 20, height: 20, borderRadius: 99, background: INK}} />
				<div style={{position: 'absolute', left: 60, top: 10, width: 100, height: 6, background: INK, transform: 'rotate(-35deg)', transformOrigin: '100% 50%'}} />
				<div style={{position: 'absolute', left: 140, top: 10, width: 100, height: 6, background: INK, transform: 'rotate(35deg)', transformOrigin: '0 50%'}} />
				<div
					style={{
						position: 'absolute',
						top: 64,
						left: 0,
						width: 300,
						height: 150,
						transform: `rotateY(${flip}deg)`,
						transformStyle: 'preserve-3d',
					}}
				>
					<div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden', background: GREEN, border: `8px solid ${INK}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `10px 10px 0 ${INK}`}}>
						<span style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 84, color: PAPER, letterSpacing: 6}}>OPEN</span>
					</div>
					<div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', background: RED, border: `8px solid ${INK}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
						<span style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 70, color: PAPER, letterSpacing: 4}}>CLOSED</span>
					</div>
				</div>
			</div>
			{/* chalk tally board */}
			<div style={{flex: 1, background: BOARD, border: `10px solid #8a5a34`, borderRadius: 18, padding: '22px 26px 26px', boxShadow: `10px 10px 0 ${INK}`, minHeight: 250}}>
				<div style={{fontFamily: HAND, fontWeight: 700, fontSize: 30, color: GOLD, letterSpacing: 2, marginBottom: 12}}>CUSTOMERS</div>
				{stage < 3 ? (
					<div style={{display: 'flex', alignItems: 'center', gap: 22}}>
						<span style={{fontFamily: HAND, fontWeight: 700, fontSize: 42, color: CHALK}}>DAY 1:</span>
						<Tally n={3} grow={interpolate(age, [10, 30], [0, 1], clamp)} />
					</div>
				) : (
					<div style={{display: 'flex', flexDirection: 'column', gap: 14}}>
						{rows.map(([d, n], i) => {
							const a = interpolate(age3, [8 + i * 16, 22 + i * 16], [0, 1], clamp);
							return (
								<div key={d} style={{display: 'flex', alignItems: 'flex-start', gap: 22, opacity: a > 0 ? 1 : 0}}>
									<span style={{fontFamily: HAND, fontWeight: 700, fontSize: 36, color: i === 2 ? GOLD : CHALK, width: 150, flexShrink: 0}}>{d}:</span>
									<Tally n={n} grow={a} />
								</div>
							);
						})}
					</div>
				)}
			</div>
		</div>
	);
};
