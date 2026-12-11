// EP6 HTML props:
//  - OpenBook: Leo's old school sketchbook, open on a wobbly "dragon or dog" doodle (line field book: 2)
//  - Polaroids: Ray's first latte art at 46 (a brown potato blob) and "6 MONTHS LATER" (a heart) (line field fb: 1 | 2)
//  - TimeLapse: 15:00 -> 0:00 timer card during the 'lapse' card
//  - DrawingCard: Leo's first drawing = Ray with a HUGE mustache (line field drawing: 1)
import React from 'react';
import {AbsoluteFill, interpolate, spring} from 'remotion';
import {FPS} from '../timeline';

const INK = '#1d1a2b';
const CREAM = '#f3e3c3';
const PAPER = '#fbf6ea';
const RED = '#d2573f';
const DISPLAY = '"Inter Display", Inter, sans-serif';
const HAND = '"Comic Sans MS", "Comic Neue", "Inter", sans-serif';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const pop = (age: number, delay = 0) => spring({frame: age - delay, fps: FPS, config: {damping: 12, stiffness: 150}});

// ---------- open sketchbook ----------
export const OpenBook: React.FC<{age: number; vertical?: boolean; right?: boolean}> = ({age, vertical, right}) => {
	const s = pop(age, 2);
	return (
		<div
			style={{
				position: 'absolute',
				...(vertical ? {top: 230, left: '50%', marginLeft: -430} : right ? {top: 70, right: 70} : {top: 70, left: 70}),
				width: 860,
				height: 500,
				transform: `scale(${(vertical ? 1 : 0.78) * s}) rotate(${-3 + (1 - s) * -8}deg)`,
				transformOrigin: right && !vertical ? '100% 0' : '0 0',
				display: 'flex',
				filter: `drop-shadow(10px 10px 0 ${INK})`,
			}}
		>
			{/* purple cover behind */}
			<div style={{position: 'absolute', inset: -18, background: '#7a5a8c', border: `6px solid ${INK}`, borderRadius: 22}} />
			{[0, 1].map((p) => (
				<div key={p} style={{position: 'relative', flex: 1, background: PAPER, border: `5px solid ${INK}`, borderRadius: p ? '0 12px 12px 0' : '12px 0 0 12px', overflow: 'hidden'}}>
					{Array.from({length: 9}).map((_, i) => (
						<div key={i} style={{position: 'absolute', left: 0, right: 0, top: 50 + i * 50, height: 2, background: '#d8e2ef'}} />
					))}
					{/* dust */}
					{Array.from({length: 10}).map((_, i) => (
						<div key={'d' + i} style={{position: 'absolute', left: ((i * 97 + p * 41) % 400) + 10, top: ((i * 53 + p * 29) % 440) + 20, width: 8 + (i % 3) * 4, height: 8 + (i % 3) * 4, borderRadius: 99, background: '#cfc8b4', opacity: 0.7}} />
					))}
				</div>
			))}
			{/* spiral */}
			<div style={{position: 'absolute', left: 415, top: 18, display: 'flex', flexDirection: 'column', gap: 22}}>
				{Array.from({length: 10}).map((_, i) => (
					<div key={i} style={{width: 30, height: 18, border: `5px solid ${INK}`, borderRadius: 99, background: '#9aa3ad'}} />
				))}
			</div>
			{/* left page: date + name in kid handwriting */}
			<div style={{position: 'absolute', left: 40, top: 40, fontFamily: HAND, fontSize: 34, color: '#3a5aa8', transform: 'rotate(-4deg)', lineHeight: 1.5}}>
				LEO, age 14
				<br />
				my best
				<br />
				drawing!!! ★
			</div>
			{/* right page: the doodle (dragon... or dog) */}
			<svg viewBox="0 0 400 420" style={{position: 'absolute', left: 445, top: 30, width: 400, height: 420}}>
				<g fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
					{/* body */}
					<path d="M90 250 C 80 170, 230 150, 280 210 C 320 260, 290 320, 200 320 C 130 322, 95 300, 90 250 Z" fill="#9bd08a" />
					{/* head */}
					<path d="M250 200 C 250 130, 350 120, 352 180 C 354 225, 300 238, 260 228" fill="#9bd08a" />
					{/* floppy dog ear */}
					<path d="M300 140 C 285 100, 255 120, 270 160" fill="#7cb66b" />
					{/* tiny wing (or is it?) */}
					<path d="M170 180 L 150 110 L 200 150 L 215 105 L 230 175" fill="#ffd45c" />
					{/* legs */}
					<path d="M130 315 L 125 360 M 175 322 L 172 365 M 230 320 L 235 362" />
					{/* tail */}
					<path d="M92 250 C 40 240, 50 190, 20 200" />
					{/* eye + smile */}
					<circle cx={322} cy={172} r={7} fill={INK} />
					<path d="M300 205 Q 320 218 340 200" />
					{/* fire... or tongue */}
					<path d="M352 190 C 380 190, 385 210, 372 215 C 365 205, 358 205, 352 200" fill={RED} />
				</g>
				<text x={70} y={405} fontFamily={HAND} fontSize={30} fill="#3a5aa8">
					dragon?? dog??
				</text>
			</svg>
		</div>
	);
};

// ---------- Polaroids ----------
const Polaroid: React.FC<{label: string; heart?: boolean; rot: number; s: number}> = ({label, heart, rot, s}) => (
	<div style={{width: 360, background: '#fff', border: `5px solid ${INK}`, borderRadius: 8, padding: '20px 20px 0', boxShadow: `10px 10px 0 ${INK}`, transform: `rotate(${rot}deg) scale(${s})`, transformOrigin: '50% 50%'}}>
		<div style={{width: 310, height: 290, background: '#3b2a24', border: `4px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
			<svg viewBox="0 0 300 300" width={280} height={280}>
				{/* cup from above: saucer, cup rim, crema */}
				<circle cx={150} cy={150} r={140} fill="#f3efe6" stroke={INK} strokeWidth={6} />
				<circle cx={150} cy={150} r={108} fill="#f7f3ea" stroke={INK} strokeWidth={6} />
				<circle cx={150} cy={150} r={92} fill="#c98a4b" />
				{heart ? (
					<path d="M150 205 C 95 165, 92 118, 125 108 C 140 104, 150 115, 150 128 C 150 115, 160 104, 175 108 C 208 118, 205 165, 150 205 Z" fill="#fbf3e4" />
				) : (
					<path d="M110 140 C 100 110, 160 95, 185 118 C 210 140, 195 185, 160 190 C 125 196, 118 170, 110 140 Z" fill="#e8cfae" />
				)}
				{heart ? null : (
					<>
						<circle cx={140} cy={135} r={5} fill="#a87a4a" />
						<circle cx={170} cy={160} r={4} fill="#a87a4a" />
						<circle cx={150} cy={172} r={3} fill="#a87a4a" />
					</>
				)}
			</svg>
		</div>
		<div style={{fontFamily: HAND, fontWeight: 700, fontSize: 30, color: INK, textAlign: 'center', padding: '16px 0 20px', lineHeight: 1.1}}>{label}</div>
	</div>
);

export const Polaroids: React.FC<{age: number; stage: number; age2: number; vertical?: boolean; right?: boolean}> = ({age, stage, age2, vertical, right}) => {
	const a = pop(age, 4);
	const b = stage >= 2 ? spring({frame: age2 - 4, fps: FPS, config: {damping: 11, stiffness: 140}}) : 0;
	const slide = interpolate(b, [0, 1], [500, 0]);
	return (
		<div
			style={{
				position: 'absolute',
				...(vertical ? {top: 230, left: '50%', marginLeft: -470, transform: 'scale(1.1)'} : right ? {top: 70, right: 60, transform: 'scale(0.82)'} : {top: 70, left: 60, transform: 'scale(0.82)'}),
				transformOrigin: right && !vertical ? '100% 0' : '0 0',
				display: 'flex',
				gap: 40,
			}}
		>
			<Polaroid label="MY 1ST LATTE ART · AGE 46" rot={-6} s={a} />
			{stage >= 2 ? (
				<div style={{transform: `translateX(${slide}px)`, opacity: Math.min(1, b * 2)}}>
					<Polaroid label="6 MONTHS LATER" heart rot={5} s={1} />
				</div>
			) : null}
		</div>
	);
};

// ---------- time-lapse ----------
export const TimeLapse: React.FC<{local: number; dur: number; vertical?: boolean}> = ({local, dur, vertical}) => {
	const t = interpolate(local, [10, dur - 14], [0, 1], clamp);
	const secs = Math.round(15 * 60 * (1 - t));
	const mm = Math.floor(secs / 60);
	const ss = String(secs % 60).padStart(2, '0');
	const s = pop(local, 0);
	const out = interpolate(local, [dur - 8, dur], [1, 0], clamp);
	const blink = Math.floor(local / 6) % 2 === 0;
	return (
		<AbsoluteFill style={{pointerEvents: 'none', opacity: out}}>
			{/* fast-forward tint */}
			<AbsoluteFill style={{background: 'rgba(18,24,51,0.18)'}} />
			<div
				style={{
					position: 'absolute',
					...(vertical ? {top: 300, left: '50%', marginLeft: -260} : {top: 70, right: 80}),
					width: 520,
					transform: `scale(${s})`,
					background: CREAM,
					border: `6px solid ${INK}`,
					borderRadius: 30,
					boxShadow: `10px 10px 0 ${INK}`,
					padding: '22px 30px',
					display: 'flex',
					alignItems: 'center',
					gap: 26,
				}}
			>
				<div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 64, color: RED, opacity: blink ? 1 : 0.45}}>▶▶</div>
				<div>
					<div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 26, letterSpacing: 5, color: INK, opacity: 0.7}}>DRAWING TIME</div>
					<div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 110, color: INK, lineHeight: 1, fontVariantNumeric: 'tabular-nums'}}>
						{mm}:{ss}
					</div>
				</div>
			</div>
		</AbsoluteFill>
	);
};

// ---------- Leo's drawing of Ray (HUGE mustache) ----------
export const RayDrawing: React.FC<{size?: number}> = ({size = 420}) => (
	<svg viewBox="0 0 400 440" width={size} height={size * 1.1}>
		<rect x={6} y={6} width={388} height={428} rx={8} fill={PAPER} stroke={INK} strokeWidth={8} />
		<g fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
			{/* bald head */}
			<path d="M110 200 C 100 90, 300 90, 290 200 C 290 290, 250 340, 200 340 C 150 340, 110 290, 110 200 Z" fill="#f2c9a0" />
			{/* shine */}
			<path d="M160 120 Q 180 108 205 110" stroke="#fff" strokeWidth={9} />
			{/* side hair */}
			<path d="M108 190 C 92 200, 95 235, 112 245 M 292 190 C 308 200, 305 235, 288 245" stroke="#9a9a9a" strokeWidth={14} />
			{/* round glasses */}
			<circle cx={165} cy={200} r={28} />
			<circle cx={235} cy={200} r={28} />
			<path d="M193 200 L 207 200" />
			<circle cx={165} cy={202} r={6} fill={INK} />
			<circle cx={235} cy={202} r={6} fill={INK} />
			{/* the HUGE mustache */}
			<path d="M200 250 C 160 225, 80 235, 40 290 C 90 280, 120 300, 160 285 C 180 278, 195 270, 200 262 C 205 270, 220 278, 240 285 C 280 300, 310 280, 360 290 C 320 235, 240 225, 200 250 Z" fill="#8c8c8c" />
			{/* tiny mouth */}
			<path d="M188 305 Q 200 312 212 305" />
		</g>
		<text x={30} y={408} fontFamily={HAND} fontSize={30} fill="#3a5aa8">
			RAY #1 ★
		</text>
	</svg>
);

export const DrawingCard: React.FC<{age: number; vertical?: boolean; right?: boolean}> = ({age, vertical, right}) => {
	const s = pop(age, 4);
	return (
		<div
			style={{
				position: 'absolute',
				...(vertical ? {top: 240, left: '50%', marginLeft: -230} : right ? {top: 80, right: 110} : {top: 80, left: 90}),
				transform: `scale(${(vertical ? 1.05 : 0.95) * s}) rotate(${-4 + Math.sin(age / 12) * 1.5}deg)`,
				transformOrigin: '50% 50%',
				filter: `drop-shadow(10px 10px 0 ${INK})`,
			}}
		>
			<RayDrawing size={420} />
			<div style={{position: 'absolute', top: -26, left: '50%', marginLeft: -110, width: 220, height: 46, background: 'rgba(255,212,92,0.85)', border: `4px solid ${INK}`, transform: 'rotate(3deg)', fontFamily: DISPLAY, fontWeight: 900, fontSize: 22, letterSpacing: 4, color: INK, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
				DRAWING #1
			</div>
		</div>
	);
};
