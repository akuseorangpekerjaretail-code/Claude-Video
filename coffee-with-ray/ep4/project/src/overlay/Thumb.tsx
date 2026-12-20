// EP4 YouTube thumbnail (1280x720): Mia (overwhelmed) on the right + her boss's text + big title on the left.
// Keep the bottom-right corner clear (YouTube draws the video length there).
import React from 'react';
import {AbsoluteFill} from 'remotion';

const INK = '#1d1a2b';
const CREAM = '#f3e3c3';
const GOLD = '#ffd45c';
const RED = '#d2573f';
const DISPLAY = '"Inter Display", Inter, sans-serif';
const FONT = 'Inter, sans-serif';

// world-space camera for the 3D scene behind the overlay (Mia sits at x 9.1)
export const THUMB_CAM = {x: 7.55, y: 1.0, w: 6.4};

const stroke = (px: number, c = INK) =>
	`${px}px ${px}px 0 ${c}, -${px / 2}px -${px / 2}px 0 ${c}, ${px / 2}px -${px / 2}px 0 ${c}, -${px / 2}px ${px / 2}px 0 ${c}`;

const Msg: React.FC<{from: string; t: string; c: string; r: number; style: React.CSSProperties}> = ({from, t, c, r, style}) => (
	<div style={{position: 'absolute', transform: `rotate(${r}deg)`, background: '#fff', border: `6px solid ${INK}`, borderRadius: 26, boxShadow: `8px 8px 0 ${INK}`, padding: '12px 20px', display: 'flex', alignItems: 'center', gap: 14, ...style}}>
		<div style={{width: 48, height: 48, borderRadius: 99, background: c, border: `4px solid ${INK}`, color: '#fff', fontFamily: FONT, fontWeight: 900, fontSize: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>{from[0]}</div>
		<div style={{fontFamily: FONT}}>
			<div style={{fontWeight: 900, fontSize: 18, color: '#6d6878', letterSpacing: 1}}>{from.toUpperCase()}</div>
			<div style={{fontWeight: 800, fontSize: 28, color: INK, lineHeight: 1.15}}>{t}</div>
		</div>
	</div>
);

export const ThumbOverlay: React.FC = () => (
	<AbsoluteFill>
		{/* darken the left side so the text pops */}
		<AbsoluteFill style={{background: 'linear-gradient(270deg, rgba(18,24,51,0) 40%, rgba(18,24,51,0.78) 62%, rgba(18,24,51,0.92) 100%)'}} />
		<div style={{position: 'absolute', left: 34, top: 86, transform: 'rotate(-3deg)', lineHeight: 0.92}}>
			<div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 92, color: CREAM, textShadow: stroke(8)}}>I SAY YES TO</div>
			<div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 112, color: GOLD, textShadow: stroke(10), marginTop: 4}}>EVERYTHING</div>
		</div>
		{/* the asks pile up */}
		<Msg from="Boss" t="One more report?" c="#4a5a78" r={-4} style={{left: 46, top: 372}} />
		<Msg from="Team" t="Cover my shift?" c="#3d8a5a" r={3} style={{left: 250, top: 478}} />
		<Msg from="Cousin" t="Plan my party?" c="#d08a1e" r={-2} style={{left: 70, top: 584}} />
		{/* small series tag */}
		<div style={{position: 'absolute', left: 26, top: 22, fontFamily: DISPLAY, fontWeight: 900, fontSize: 24, letterSpacing: 3, color: CREAM, background: RED, border: `4px solid ${INK}`, borderRadius: 999, padding: '6px 18px'}}>
			☕ COFFEE WITH RAY · EP 4
		</div>
	</AbsoluteFill>
);
