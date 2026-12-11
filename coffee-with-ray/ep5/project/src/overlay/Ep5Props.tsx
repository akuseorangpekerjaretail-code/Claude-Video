// EP5 flashback prop (HTML overlay): a pallet of ORANGE soda bottles, every label says "LEMON".
// stage 1 = pallet pops in, stage 2 = + red "x2,000" stamp slams on.
import React from 'react';
import {spring} from 'remotion';
import {FPS} from '../timeline';

const INK = '#1d1a2b';
const RED = '#d2573f';
const ORANGE = '#f08a24';
const LEMON = '#ffe14a';
const WOOD = '#b07a45';
const DISPLAY = '"Inter Display", Inter, sans-serif';

const Bottle: React.FC<{s: number}> = ({s}) => (
	<div style={{width: 74, height: 170, position: 'relative', transform: `scale(${s})`, transformOrigin: '50% 100%'}}>
		<div style={{position: 'absolute', left: 25, top: 0, width: 24, height: 14, background: RED, border: `4px solid ${INK}`, borderRadius: 4}} />
		<div style={{position: 'absolute', left: 21, top: 14, width: 32, height: 34, background: ORANGE, border: `4px solid ${INK}`, borderBottom: 'none', borderRadius: '8px 8px 0 0'}} />
		<div style={{position: 'absolute', left: 0, top: 44, width: 74, height: 126, background: ORANGE, border: `4px solid ${INK}`, borderRadius: '22px 22px 12px 12px', boxSizing: 'border-box'}}>
			<div style={{position: 'absolute', left: 10, top: 10, width: 10, height: 80, background: 'rgba(255,255,255,0.35)', borderRadius: 9}} />
		</div>
		<div style={{position: 'absolute', left: -2, top: 84, width: 78, height: 46, background: LEMON, border: `4px solid ${INK}`, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', lineHeight: 1}}>
			<div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 15, color: INK, letterSpacing: 0.5}}>LEMON</div>
			<div style={{fontSize: 14}}>🍋</div>
		</div>
	</div>
);

export const BottlePallet: React.FC<{age: number; stage: number; stampAge: number; vertical?: boolean}> = ({age, stage, stampAge, vertical}) => {
	const s = spring({frame: age - 4, fps: FPS, config: {damping: 12, stiffness: 150}});
	const rows = [6, 6, 6];
	const st = spring({frame: stampAge - 6, fps: FPS, config: {damping: 9, stiffness: 220}});
	return (
		<div
			style={{
				position: 'absolute',
				...(vertical ? {top: 250, left: '50%', marginLeft: -300, transform: `scale(${0.95 * s})`} : {top: 90, left: 60, transform: `scale(${0.85 * s})`}),
				transformOrigin: '0 0',
				width: 600,
			}}
		>
			<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
				{rows.map((n, r) => (
					<div key={r} style={{display: 'flex', gap: 14, marginTop: r ? -36 : 0, zIndex: r}}>
						{Array.from({length: n}).map((_, c) => (
							<Bottle key={c} s={spring({frame: age - 6 - (r * n + c) * 1.2, fps: FPS, config: {damping: 12, stiffness: 180}})} />
						))}
					</div>
				))}
				<div style={{width: 600, height: 34, background: WOOD, border: `5px solid ${INK}`, borderRadius: 6, marginTop: -4, zIndex: 9, boxShadow: `8px 8px 0 ${INK}`}} />
				<div style={{display: 'flex', justifyContent: 'space-between', width: 560, zIndex: 9}}>
					{[0, 1, 2].map((i) => (
						<div key={i} style={{width: 70, height: 26, background: WOOD, border: `5px solid ${INK}`, borderTop: 'none'}} />
					))}
				</div>
			</div>
			{stage >= 2 && stampAge >= 6 ? (
				<div
					style={{
						position: 'absolute',
						zIndex: 20,
						right: -60,
						top: 330,
						fontFamily: DISPLAY,
						fontWeight: 900,
						fontSize: 96,
						color: RED,
						border: `10px solid ${RED}`,
						borderRadius: 18,
						padding: '4px 24px',
						background: 'rgba(243,227,195,0.92)',
						transform: `rotate(-12deg) scale(${2.2 - 1.2 * st})`,
						opacity: Math.min(1, st * 1.5),
						whiteSpace: 'nowrap',
					}}
				>
					×2,000
				</div>
			) : null}
		</div>
	);
};
