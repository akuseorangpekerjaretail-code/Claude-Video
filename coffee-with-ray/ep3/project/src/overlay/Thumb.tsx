// EP3 YouTube thumbnail (1280x720): sad Leo + Mia's "Living my dream" post + big title.
// Keep the bottom-right corner clear (YouTube draws the video length there).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {INK, PicPromo, Post} from './Phone';

const CREAM = '#f3e3c3';
const GOLD = '#ffd45c';
const RED = '#d2573f';
const DISPLAY = '"Inter Display", Inter, sans-serif';

// world-space camera for the 3D scene behind the overlay
export const THUMB_CAM = {x: 0.55, y: 0.95, w: 6.4};

const stroke = (px: number, c = INK) =>
	`${px}px ${px}px 0 ${c}, -${px / 2}px -${px / 2}px 0 ${c}, ${px / 2}px -${px / 2}px 0 ${c}, -${px / 2}px ${px / 2}px 0 ${c}`;

export const ThumbOverlay: React.FC = () => (
	<AbsoluteFill>
		{/* darken the right side so the text pops */}
		<AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(18,24,51,0) 38%, rgba(18,24,51,0.75) 62%, rgba(18,24,51,0.9) 100%)'}} />
		<div style={{position: 'absolute', right: 34, top: 34, textAlign: 'right', transform: 'rotate(-3deg)', lineHeight: 0.92}}>
			<div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 78, color: CREAM, textShadow: stroke(7)}}>EVERYONE'S</div>
			<div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 78, color: CREAM, textShadow: stroke(7)}}>WINNING...</div>
			<div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 104, color: GOLD, textShadow: stroke(9), marginTop: 6}}>EXCEPT ME?</div>
		</div>
		{/* Mia's post, tilted, like a screenshot */}
		<div
			style={{
				position: 'absolute',
				right: 150,
				top: 322,
				width: 300,
				height: 300,
				transform: 'rotate(5deg)',
				border: `6px solid ${INK}`,
				borderRadius: 22,
				overflow: 'hidden',
				background: '#f7f4ee',
				boxShadow: `8px 8px 0 ${INK}`,
			}}
		>
			<div style={{width: 372, transform: 'scale(0.806)', transformOrigin: '0 0', height: 360}}>
				<div style={{paddingTop: 8}}>
					<Post p={{who: 'mia.shines', col: '#c2557a', pic: PicPromo, likes: 3412, cap: 'Living my dream ✨'}} likes={3412} />
				</div>
			</div>
		</div>
		{/* small series tag */}
		<div style={{position: 'absolute', left: 26, top: 24, fontFamily: DISPLAY, fontWeight: 900, fontSize: 24, letterSpacing: 3, color: CREAM, background: RED, border: `4px solid ${INK}`, borderRadius: 999, padding: '6px 18px'}}>
			☕ COFFEE WITH RAY · EP 3
		</div>
	</AbsoluteFill>
);
