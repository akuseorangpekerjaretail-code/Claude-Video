// YouTube thumbnail (1280x720). Big faces on the right, 3-4 huge words on the left.
// Keep text away from the bottom-right corner (YouTube's time stamp).
import React from 'react';
import {AbsoluteFill} from 'remotion';

const INK = '#1d1a2b';
const CREAM = '#f3e3c3';
const RED = '#d2573f';
const GOLD = '#ffd45c';
const DISPLAY = '"Inter Display", Inter, sans-serif';

// camera for the thumbnail: Leo + Ray pushed to the right half
export const THUMB_CAM = {x: 1.5, y: 1.85, w: 7.6};

const stroke = (px: number, c = INK) =>
	`${px}px ${px}px 0 ${c}, -${px / 2}px -${px / 2}px 0 ${c}, ${px / 2}px -${px / 2}px 0 ${c}, -${px / 2}px ${px / 2}px 0 ${c}`;

export const ThumbOverlay: React.FC = () => (
	<AbsoluteFill>
		<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(18,24,51,0.9) 0%, rgba(18,24,51,0.6) 30%, rgba(18,24,51,0) 46%)'}} />
		<div style={{position: 'absolute', left: 0, right: 0, top: 22, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
			<div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 22, letterSpacing: 4, color: CREAM, background: RED, border: `4px solid ${INK}`, borderRadius: 999, padding: '5px 18px'}}>☕ COFFEE WITH RAY · EP 2</div>
			<div style={{transform: 'rotate(-2deg)', textAlign: 'center', lineHeight: 0.95, whiteSpace: 'nowrap'}}>
				<span style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 104, color: CREAM, textShadow: stroke(9)}}>12 HOURS. </span>
				<span style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 104, color: GOLD, textShadow: stroke(9)}}>NO CREDIT.</span>
			</div>
		</div>
	</AbsoluteFill>
);
