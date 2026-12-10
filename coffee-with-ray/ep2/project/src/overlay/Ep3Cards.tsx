// EP3 cards: "Behind the scenes vs Highlight reel" split card, and Ray's story board (cousin Frank).
import React from 'react';
import {spring} from 'remotion';
import {FPS} from '../timeline';
import {INK, PicBoat, PicHouse, PicWatch} from './Phone';

const CREAM = '#f3e3c3';
const RED = '#d2573f';
const GOLD = '#ffd45c';
const FONT = 'Inter, sans-serif';
const DISPLAY = '"Inter Display", Inter, sans-serif';

const Sticker: React.FC<{t: string; dark?: boolean; s: number; r: number}> = ({t, dark, s, r}) => (
	<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 30, padding: '10px 20px', borderRadius: 16, border: `4px solid ${INK}`, background: dark ? '#2c2840' : '#fff', color: dark ? CREAM : INK, transform: `scale(${s}) rotate(${r}deg)`, whiteSpace: 'nowrap'}}>{t}</div>
);

export const SplitCard: React.FC<{age: number; speech: number; vertical?: boolean}> = ({age, speech, vertical}) => {
	const a = spring({frame: age, fps: FPS, config: {damping: 13, stiffness: 150}});
	const bAt = speech * 0.55;
	const b = spring({frame: age - bAt, fps: FPS, config: {damping: 11, stiffness: 160}});
	const st = (i: number, at: number) => spring({frame: age - at - 6 - i * 5, fps: FPS, config: {damping: 10, stiffness: 180}});
	const panel = (dark: boolean): React.CSSProperties => ({
		width: vertical ? 900 : 560,
		height: vertical ? 240 : 270,
		borderRadius: 30,
		border: `6px solid ${INK}`,
		boxShadow: `10px 10px 0 ${INK}`,
		background: dark ? INK : `linear-gradient(135deg, ${GOLD}, #ffb86b)`,
		display: 'flex',
		flexDirection: 'column',
		alignItems: 'center',
		gap: vertical ? 12 : 14,
		paddingTop: vertical ? 20 : 22,
		position: 'relative',
	});
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: vertical ? 190 : 28, display: 'flex', flexDirection: vertical ? 'column' : 'row', justifyContent: 'center', alignItems: 'center', gap: vertical ? 36 : 60}}>
			<div style={{...panel(true), transform: `translateX(${(1 - a) * -1400}px) rotate(${-2 * a}deg)`}}>
				<div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: vertical ? 48 : 44, color: CREAM, letterSpacing: 2}}>BEHIND THE SCENES</div>
				<div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 14, maxWidth: vertical ? 860 : 520}}>
					{['🌙 Night shift', '💸 $11.00', '🍜 Noodles'].map((t, i) => (
						<Sticker key={t} t={t} dark s={st(i, 0)} r={[-3, 2, -1][i]} />
					))}
				</div>
			</div>
			{b > 0.01 ? (
				<div style={{...panel(false), transform: `scale(${b}) rotate(${2 * b}deg)`}}>
					<div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: vertical ? 48 : 44, color: INK, letterSpacing: 2}}>HIGHLIGHT REEL ✨</div>
					<div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 14, maxWidth: vertical ? 860 : 520}}>
						{['🚗 New car', '🏝️ Bali', '☕ Filtered coffee'].map((t, i) => (
							<Sticker key={t} t={t} s={st(i, bAt)} r={[2, -3, 1][i]} />
						))}
					</div>
				</div>
			) : null}
		</div>
	);
};

// Ray's story: cousin Frank's house, boat, gold watch pop in; later a red BORROWED stamp.
export const FrankBoard: React.FC<{age: number; firstSpeech: number; stampAge: number; vertical?: boolean; compact?: boolean}> = ({age, firstSpeech, stampAge, vertical, compact}) => {
	const a = spring({frame: age, fps: FPS, config: {damping: 14, stiffness: 150}});
	const at = [0.42, 0.6, 0.78].map((f) => f * firstSpeech);
	const tiles = [PicHouse, PicBoat, PicWatch];
	const labels = ['BIG HOUSE', 'BOAT', 'GOLD WATCH'];
	const sz = vertical ? 260 : 250;
	const stamp = stampAge >= 0 ? spring({frame: stampAge, fps: FPS, config: {damping: 9, stiffness: 220}}) : 0;
	return (
		<div
			style={{
				position: 'absolute',
				...(vertical ? {left: '50%', top: 230, marginLeft: -470, width: 940} : compact ? {right: 40, top: 76, width: 860} : {left: '50%', top: 14, marginLeft: -430, width: 860}),
				background: CREAM,
				border: `6px solid ${INK}`,
				borderRadius: 28,
				boxShadow: `8px 8px 0 ${INK}`,
				padding: '16px 20px 20px',
				transform: `scale(${a * (compact ? 0.66 : 1)}) rotate(-1.5deg)`,
				transformOrigin: compact ? 'top right' : 'top center',
			}}
		>
			<div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 30, letterSpacing: 4, color: RED, marginBottom: 12}}>COUSIN FRANK</div>
			<div style={{display: 'flex', gap: 18, justifyContent: 'center'}}>
				{tiles.map((T, i) => {
					const s = spring({frame: age - at[i], fps: FPS, config: {damping: 11, stiffness: 180}});
					return (
						<div key={i} style={{width: sz, transform: `scale(${s})`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8}}>
							<div style={{position: 'relative', width: sz, height: sz * 0.8, borderRadius: 16, overflow: 'hidden', border: `4px solid ${INK}`}}>
								<T />
							</div>
							<div style={{fontFamily: FONT, fontWeight: 900, fontSize: vertical ? 22 : 28, color: INK, letterSpacing: 1}}>{labels[i]}</div>
						</div>
					);
				})}
			</div>
			{stamp > 0 ? (
				<div
					style={{
						position: 'absolute',
						left: '50%',
						top: '58%',
						transform: `translate(-50%,-50%) rotate(-12deg) scale(${2.4 - 1.4 * stamp})`,
						opacity: Math.min(1, stamp * 1.4),
						fontFamily: DISPLAY,
						fontWeight: 900,
						fontSize: 76,
						letterSpacing: 6,
						color: RED,
						border: `10px solid ${RED}`,
						borderRadius: 18,
						padding: '0 26px',
						background: 'rgba(243,227,195,0.82)',
					}}
				>
					BORROWED
				</div>
			) : null}
		</div>
	);
};
