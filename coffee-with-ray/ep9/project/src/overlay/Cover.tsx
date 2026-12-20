import React from 'react';
import {AbsoluteFill} from 'remotion';

const INK = '#1d1a2b';
const CREAM = '#f3e3c3';
const RED = '#d2573f';
const GOLD = '#ffd45c';
const DISPLAY = '"Inter Display", Inter, sans-serif';

const stroke = (px: number, c = INK) =>
	`${px}px ${px}px 0 ${c}, -${px / 2}px -${px / 2}px 0 ${c}, ${px / 2}px -${px / 2}px 0 ${c}, -${px / 2}px ${px / 2}px 0 ${c}`;

// TikTok cover (1080x1920). Text kept inside the centre 3:4 crop (y 240..1680) and away from the right-side buttons.
export const CoverOverlay: React.FC = () => (
	<AbsoluteFill>
		<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(18,24,51,0.85) 0%, rgba(18,24,51,0.35) 32%, rgba(18,24,51,0) 46%)'}} />
		<div style={{position: 'absolute', top: 300, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26}}>
			<div
				style={{
					fontFamily: DISPLAY,
					fontWeight: 900,
					fontSize: 34,
					letterSpacing: 5,
					color: CREAM,
					background: RED,
					border: `5px solid ${INK}`,
					borderRadius: 999,
					padding: '10px 30px',
					display: 'flex',
					alignItems: 'center',
					gap: 14,
				}}
			>
				☕ COFFEE WITH RAY · EP 9
			</div>
			<div style={{transform: 'rotate(-3deg)', textAlign: 'center', lineHeight: 0.95}}>
				<div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 84, color: CREAM, whiteSpace: 'nowrap', textShadow: stroke(8)}}>NOW I'M THE</div>
				<div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 104, color: GOLD, whiteSpace: 'nowrap', textShadow: stroke(10)}}>BOSS OF JAKE</div>
			</div>
		</div>
		{/* Ray's deadpan reply */}
		<div
			style={{
				position: 'absolute',
				top: 1330,
				left: 50,
				maxWidth: 470,
				fontFamily: '"Inter", sans-serif',
				fontWeight: 800,
				fontSize: 40,
				lineHeight: 1.15,
				color: INK,
				background: '#fff',
				border: `6px solid ${INK}`,
				borderRadius: 30,
				padding: '18px 26px',
				boxShadow: `8px 8px 0 ${INK}`,
				transform: 'rotate(2deg)',
			}}
		>
			<span style={{fontSize: 28, letterSpacing: 3, color: '#d2573f', display: 'block', marginBottom: 4}}>RAY:</span>“Your team doesn't need a friend. They need someone fair.”
			<div style={{position: 'absolute', top: -34, left: 150, width: 0, height: 0, borderLeft: '22px solid transparent', borderRight: '22px solid transparent', borderBottom: `34px solid ${INK}`}} />
		</div>
	</AbsoluteFill>
);
