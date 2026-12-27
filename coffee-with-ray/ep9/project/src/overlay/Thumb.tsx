// EP9 YouTube thumbnails (1280x720), 3 options (composition ThumbYT1..3, prop thumb: 1|2|3).
// Keep the bottom-right corner clear (YouTube draws the video length there).
//  1 = Leo shocked (right) + "HE CALLED ME BOSS MAN" + Jake's text bubble
//  2 = Leo + Ray two-shot, big "NOW I'M THE BOSS OF JAKE" on top
//  3 = Ray proud (right) + quote "BE FAIR FIRST. FRIENDLY SECOND."
import React from 'react';
import {AbsoluteFill} from 'remotion';

const INK = '#1d1a2b';
const CREAM = '#f3e3c3';
const GOLD = '#ffd45c';
const RED = '#d2573f';
const DISPLAY = '"Inter Display", Inter, sans-serif';
const FONT = 'Inter, sans-serif';

// world-space camera for the 3D scene behind each overlay (Leo x≈-1.05, Ray x≈4.2)
export const THUMB_CAMS: Record<number, {x: number; y: number; w: number}> = {
	1: {x: -2.9, y: 0.95, w: 6.4},
	2: {x: 1.45, y: 2.0, w: 9.2},
	3: {x: 2.4, y: 1.35, w: 6.4},
};

const stroke = (px: number, c = INK) =>
	`${px}px ${px}px 0 ${c}, -${px / 2}px -${px / 2}px 0 ${c}, ${px / 2}px -${px / 2}px 0 ${c}, -${px / 2}px ${px / 2}px 0 ${c}`;

const Tag: React.FC = () => (
	<div style={{position: 'absolute', left: 26, top: 22, fontFamily: DISPLAY, fontWeight: 900, fontSize: 24, letterSpacing: 3, color: CREAM, background: RED, border: `4px solid ${INK}`, borderRadius: 999, padding: '6px 18px'}}>
		☕ COFFEE WITH RAY · EP 9
	</div>
);

const LeftShade: React.FC = () => (
	<AbsoluteFill style={{background: 'linear-gradient(270deg, rgba(18,24,51,0) 38%, rgba(18,24,51,0.78) 58%, rgba(18,24,51,0.92) 100%)'}} />
);

export const ThumbOverlay: React.FC<{v: number}> = ({v}) => {
	if (v === 1)
		return (
			<AbsoluteFill>
				<LeftShade />
				<Tag />
				<div style={{position: 'absolute', left: 34, top: 96, transform: 'rotate(-3deg)', lineHeight: 0.92}}>
					<div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 84, color: CREAM, textShadow: stroke(8)}}>HE CALLED ME</div>
					<div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 128, color: GOLD, textShadow: stroke(10), marginTop: 6}}>“BOSS MAN”</div>
				</div>
				{/* Jake's message */}
				<div style={{position: 'absolute', left: 60, top: 440, transform: 'rotate(-2deg)', background: '#fff', border: `6px solid ${INK}`, borderRadius: 26, boxShadow: `8px 8px 0 ${INK}`, padding: '14px 22px', display: 'flex', alignItems: 'center', gap: 16}}>
					<div style={{width: 56, height: 56, borderRadius: 99, background: '#3d8a5a', border: `4px solid ${INK}`, color: '#fff', fontFamily: FONT, fontWeight: 900, fontSize: 28, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>J</div>
					<div style={{fontFamily: FONT}}>
						<div style={{fontWeight: 900, fontSize: 20, color: '#6d6878', letterSpacing: 1}}>JAKE</div>
						<div style={{fontWeight: 800, fontSize: 34, color: INK}}>Morning, boss man 😏</div>
					</div>
				</div>
				<div style={{position: 'absolute', left: 70, top: 590, fontFamily: DISPLAY, fontWeight: 900, fontSize: 46, color: CREAM, textShadow: stroke(5)}}>Nice… or rude? 🤔</div>
			</AbsoluteFill>
		);
	if (v === 2)
		return (
			<AbsoluteFill>
				<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(18,24,51,0.92) 0%, rgba(18,24,51,0.75) 26%, rgba(18,24,51,0) 44%)'}} />
				<Tag />
				<div style={{position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center', transform: 'rotate(-2deg)', lineHeight: 0.95}}>
					<div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 80, color: CREAM, textShadow: stroke(8)}}>NOW I'M THE BOSS</div>
					<div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 112, color: GOLD, textShadow: stroke(10)}}>OF JAKE 😬</div>
				</div>
			</AbsoluteFill>
		);
	return (
		<AbsoluteFill>
			<LeftShade />
			<Tag />
			<div style={{position: 'absolute', left: 40, top: 110, transform: 'rotate(-3deg)', lineHeight: 0.95}}>
				<div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 96, color: CREAM, textShadow: stroke(8)}}>BE FAIR</div>
				<div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 112, color: GOLD, textShadow: stroke(10)}}>FIRST.</div>
				<div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 72, color: CREAM, textShadow: stroke(7), marginTop: 18}}>Friendly second.</div>
			</div>
			<div style={{position: 'absolute', left: 52, top: 520, fontFamily: FONT, fontWeight: 900, fontSize: 30, letterSpacing: 2, color: INK, background: GOLD, border: `5px solid ${INK}`, borderRadius: 14, padding: '10px 20px', transform: 'rotate(-2deg)'}}>
				HOW TO LEAD A FRIEND
			</div>
		</AbsoluteFill>
	);
};
