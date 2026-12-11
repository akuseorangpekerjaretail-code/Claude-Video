// EP7 HTML props:
//  - ReviewCard: Ray's first one-star review (line field fb: 1 = card, 2 = it splits:
//    "TOO BITTER -> FIXED" stays, the "MUSTACHE" half crumples and floats away gently)
//  - RayDrawing: Leo's drawing of Ray (HUGE mustache), reused in Leo's phone post
import React from 'react';
import {interpolate, spring} from 'remotion';
import {FPS} from '../timeline';

const INK = '#1d1a2b';
const PAPER = '#fbf6ea';
const RED = '#d2573f';
const GOLD = '#ffd45c';
const GREEN = '#3d8a5a';
const DISPLAY = '"Inter Display", Inter, sans-serif';
const FONT = 'Inter, sans-serif';
const HAND = '"Comic Sans MS", "Comic Neue", "Inter", sans-serif';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const pop = (age: number, delay = 0) => spring({frame: age - delay, fps: FPS, config: {damping: 12, stiffness: 150}});

// zig-zag tear edge between the two halves
const TEAR_TOP = 'polygon(0 0,100% 0,100% 88%,92% 100%,84% 88%,76% 100%,68% 88%,60% 100%,52% 88%,44% 100%,36% 88%,28% 100%,20% 88%,12% 100%,4% 88%,0 96%)';
const TEAR_BOT = 'polygon(0 8%,4% 0,12% 12%,20% 0,28% 12%,36% 0,44% 12%,52% 0,60% 12%,68% 0,76% 12%,84% 0,92% 12%,100% 0,100% 100%,0 100%)';

export const ReviewCard: React.FC<{age: number; stage: number; age2: number; vertical?: boolean; right?: boolean}> = ({age, stage, age2, vertical, right}) => {
	const s = pop(age, 4);
	const sp = stage >= 2 ? interpolate(age2, [6, 18], [0, 1], clamp) : 0; // split
	const stamp = stage >= 2 ? spring({frame: age2 - 22, fps: FPS, config: {damping: 9, stiffness: 180}}) : 0;
	const crumple = stage >= 2 ? interpolate(age2, [26, 44], [0, 1], clamp) : 0;
	const fly = stage >= 2 ? interpolate(age2, [44, 90], [0, 1], clamp) : 0;
	const W = 760;
	return (
		<div
			style={{
				position: 'absolute',
				...(vertical ? {top: 220, left: '50%', marginLeft: -W / 2, transform: `scale(${1.15 * s})`, transformOrigin: '50% 0'} : right ? {top: 60, right: 60, transform: `scale(${0.78 * s})`, transformOrigin: '100% 0'} : {top: 60, left: 60, transform: `scale(${0.78 * s})`, transformOrigin: '0 0'}),
				width: W,
			}}
		>
			{/* top half: stars + the useful part */}
			<div style={{transform: `translateY(${-sp * 18}px) rotate(${-2 + sp * -1}deg)`, filter: `drop-shadow(10px 10px 0 ${INK})`}}>
				<div style={{background: PAPER, border: `6px solid ${INK}`, borderBottom: 'none', borderRadius: '24px 24px 0 0', padding: '24px 34px 96px', clipPath: sp > 0 ? TEAR_TOP : undefined, position: 'relative'}}>
					<div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
						<div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 60, letterSpacing: 4}}>
							<span style={{color: GOLD, WebkitTextStroke: `3px ${INK}`}}>★</span>
							<span style={{color: '#d8d2c4', WebkitTextStroke: `3px ${INK}`}}>★★★★</span>
						</div>
						<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 22, color: '#6d6878', letterSpacing: 2}}>REVIEW · RAY'S COFFEE</div>
					</div>
					<div style={{fontFamily: HAND, fontWeight: 700, fontSize: 44, color: INK, marginTop: 14, lineHeight: 1.2}}>“Coffee tastes like an old boot.”</div>
					{stamp > 0 ? (
						<div style={{position: 'absolute', right: 30, bottom: 30, transform: `rotate(-4deg) scale(${stamp})`, border: `6px solid ${GREEN}`, color: GREEN, borderRadius: 14, padding: '6px 18px', fontFamily: DISPLAY, fontWeight: 900, fontSize: 36, letterSpacing: 3, background: 'rgba(255,255,255,0.85)'}}>TOO BITTER ✔ FIXED</div>
					) : null}
				</div>
			</div>
			{/* bottom half: the noise */}
			<div
				style={{
					transform: `translate(${sp * 10 + fly * 760}px, ${sp * 18 + crumple * 30 + fly * 160}px) rotate(${sp * 3 + crumple * 14 + fly * 40}deg) scale(${1 - crumple * 0.45 - fly * 0.25}, ${1 - crumple * 0.6 - fly * 0.2})`,
					transformOrigin: '50% 30%',
					opacity: 1 - fly,
					filter: `drop-shadow(10px 10px 0 ${INK})`,
				}}
			>
				<div style={{background: crumple > 0 ? '#efe7d6' : PAPER, border: `6px solid ${INK}`, borderTop: 'none', borderRadius: `0 0 ${24 + crumple * 120}px ${24 + crumple * 120}px`, padding: '34px 34px 26px', clipPath: sp > 0 ? TEAR_BOT : undefined, position: 'relative', overflow: 'hidden'}}>
					<div style={{fontFamily: HAND, fontWeight: 700, fontSize: 40, color: INK, lineHeight: 1.2}}>“Also the guy has a mustache.”</div>
					{crumple > 0
						? [0, 1, 2, 3, 4].map((i) => (
								<div key={i} style={{position: 'absolute', left: `${8 + i * 19}%`, top: 0, bottom: 0, width: 4, background: INK, opacity: 0.25 * crumple, transform: `rotate(${(i % 2 ? 1 : -1) * 18}deg)`}} />
							))
						: null}
					{stamp > 0 ? (
						<div style={{position: 'absolute', right: 26, top: 18, transform: `rotate(6deg) scale(${stamp})`, border: `6px solid ${RED}`, color: RED, borderRadius: 14, padding: '4px 16px', fontFamily: DISPLAY, fontWeight: 900, fontSize: 32, letterSpacing: 3, background: 'rgba(255,255,255,0.85)'}}>✖ NOISE</div>
					) : null}
				</div>
			</div>
		</div>
	);
};

// ---------- Leo's drawing of Ray (HUGE mustache) ----------
export const RayDrawing: React.FC<{size?: number}> = ({size = 420}) => (
	<svg viewBox="0 0 400 440" width={size} height={size * 1.1}>
		<rect x={6} y={6} width={388} height={428} rx={8} fill={PAPER} stroke={INK} strokeWidth={8} />
		<g fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
			<path d="M110 200 C 100 90, 300 90, 290 200 C 290 290, 250 340, 200 340 C 150 340, 110 290, 110 200 Z" fill="#f2c9a0" />
			<path d="M160 120 Q 180 108 205 110" stroke="#fff" strokeWidth={9} />
			<path d="M108 190 C 92 200, 95 235, 112 245 M 292 190 C 308 200, 305 235, 288 245" stroke="#9a9a9a" strokeWidth={14} />
			<circle cx={165} cy={200} r={28} />
			<circle cx={235} cy={200} r={28} />
			<path d="M193 200 L 207 200" />
			<circle cx={165} cy={202} r={6} fill={INK} />
			<circle cx={235} cy={202} r={6} fill={INK} />
			<path d="M200 250 C 160 225, 80 235, 40 290 C 90 280, 120 300, 160 285 C 180 278, 195 270, 200 262 C 205 270, 220 278, 240 285 C 280 300, 310 280, 360 290 C 320 235, 240 225, 200 250 Z" fill="#8c8c8c" />
			<path d="M188 305 Q 200 312 212 305" />
		</g>
		<text x={30} y={408} fontFamily={HAND} fontSize={30} fill="#3a5aa8">
			RAY #1 ★
		</text>
	</svg>
);
