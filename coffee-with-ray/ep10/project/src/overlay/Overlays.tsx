import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring} from 'remotion';
import {FPS, type Line, type Timed, wordCount} from '../timeline';

const INK = '#1d1a2b';
const CREAM = '#f3e3c3';
const RED = '#d2573f';
const GOLD = '#ffd45c';
const FONT = 'Inter, sans-serif';
const DISPLAY = '"Inter Display", Inter, sans-serif';

const NAME = {leo: {label: 'LEO', color: '#2f6fb5'}, ray: {label: 'RAY', color: RED}, mia: {label: 'MIA', color: '#c2557a'}, sms: {label: 'MIA · TEXT', color: '#c2557a'}, dave: {label: 'DAVE', color: '#c77d1e'}, host: {label: 'CREATOR', color: '#b8860b'}};

// ---------- CAPTIONS ----------
export const Captions: React.FC<{line: Timed & Line; local: number; vertical?: boolean; bottom?: number}> = ({line, local, vertical, bottom}) => {
	const tokens = line.text.split(/\s+/);
	const n = wordCount(line.text) || 1;
	const end = line.speech + 14;
	if (local > end || local < 0) return null;
	const out = interpolate(local, [end - 6, end], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const pop = spring({frame: local, fps: FPS, config: {damping: 14, stiffness: 180}});
	let counted = 0;
	let hl = false;
	return (
		<AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: bottom ?? (vertical ? 470 : 36), opacity: out}}>
			<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, maxWidth: vertical ? 940 : 1350}}>
				<div
					style={{
						fontFamily: FONT,
						fontWeight: 900,
						fontSize: 24,
						letterSpacing: 4,
						color: '#fff',
						background: NAME[line.speaker as keyof typeof NAME].color,
						padding: '4px 16px',
						borderRadius: 999,
						border: `3px solid ${INK}`,
						transform: `scale(${pop})`,
					}}
				>
					{NAME[line.speaker as keyof typeof NAME].label}
				</div>
				<div
					style={{
						fontFamily: FONT,
						fontWeight: 800,
						fontSize: vertical ? 56 : 44,
						lineHeight: 1.2,
						textAlign: 'center',
						background: 'rgba(29,26,43,0.78)',
						padding: '10px 28px 12px',
						borderRadius: 22,
					}}
				>
					{tokens.map((tok, i) => {
						const starts = tok.startsWith('*') || tok.startsWith("'*");
						if (starts) hl = true;
						const isHl = hl;
						if (/\*[.,!?'"]*$/.test(tok)) hl = false;
						const clean = tok.replace(/\*/g, '');
						const wordsHere = wordCount(clean) ? 1 : 0;
						const idx = counted;
						counted += wordsHere;
						const appear = (idx / n) * line.speech * 0.92;
						const vis = interpolate(local, [appear, appear + 4], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
						return (
							<span
								key={i}
								style={{
									color: isHl ? GOLD : '#fff',
									opacity: 0.25 + vis * 0.75,
									display: 'inline-block',
									transform: `translateY(${(1 - vis) * 8}px)`,
									marginRight: 11,
								}}
							>
								{clean}
							</span>
						);
					})}
				</div>
			</div>
		</AbsoluteFill>
	);
};

// ---------- SHOW BUG ----------
export const Bug: React.FC<{vertical?: boolean}> = ({vertical}) => (
	<div
		style={{
			position: 'absolute',
			top: vertical ? 150 : 44,
			right: vertical ? 'auto' : 52,
			left: vertical ? '50%' : 'auto',
			transform: vertical ? 'translateX(-50%)' : undefined,
			fontFamily: DISPLAY,
			fontWeight: 900,
			fontSize: 26,
			letterSpacing: 3,
			color: CREAM,
			background: 'rgba(29,26,43,0.7)',
			padding: '10px 20px',
			borderRadius: 14,
			display: 'flex',
			gap: 12,
			alignItems: 'center',
		}}
	>
		<span style={{width: 14, height: 14, borderRadius: 99, background: RED, display: 'inline-block'}} />
		COFFEE WITH RAY · EP 10
	</div>
);

// ---------- STEP CARD ----------
const STEPS = ['SAY WHAT YOU NEED', 'LET PEOPLE HELP', "MAKE THE CALL YOU'RE AVOIDING"];
export const StepCard: React.FC<{step: number; age: number; vertical?: boolean}> = ({step, age, vertical}) => {
	const s = spring({frame: age, fps: FPS, config: {damping: 13, stiffness: 140}});
	return (
		<div
			style={{
				position: 'absolute',
				top: vertical ? 250 : 44,
				left: vertical ? 40 : 52,
				transform: `translateX(${(1 - s) * -1100}px) rotate(${(1 - s) * -6}deg)`,
				display: 'flex',
				alignItems: 'center',
				gap: 20,
				background: CREAM,
				border: `6px solid ${INK}`,
				borderRadius: 24,
				padding: '14px 30px 14px 16px',
				boxShadow: `8px 8px 0 ${INK}`,
			}}
		>
			<div
				style={{
					width: 74,
					height: 74,
					borderRadius: 99,
					background: RED,
					color: '#fff',
					fontFamily: DISPLAY,
					fontWeight: 900,
					fontSize: 46,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					border: `5px solid ${INK}`,
				}}
			>
				{step}
			</div>
			<div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: vertical ? 40 : 44, color: INK, letterSpacing: 1}}>{STEPS[step - 1]}</div>
		</div>
	);
};

// ---------- MEMORY GRADE ----------
export const MemoryGrade: React.FC<{w: number}> = ({w}) =>
	w <= 0 ? null : (
		<AbsoluteFill style={{pointerEvents: 'none', opacity: w}}>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 78%, rgba(30,15,5,0.32) 100%)'}} />
		</AbsoluteFill>
	);

// ---------- CARD WIPE helper ----------
const useWipe = (local: number, dur: number) => {
	const inP = interpolate(local, [0, 14], [0, 100], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
	const outP = interpolate(local, [dur - 12, dur], [0, 100], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic)});
	return `polygon(${outP}% 0, ${inP + 12}% 0, ${inP}% 100%, ${outP - 12}% 100%)`;
};

// simple flat cup icon in CSS
const CupIcon: React.FC<{size: number; local: number}> = ({size, local}) => (
	<div style={{position: 'relative', width: size, height: size * 1.1}}>
		{[0, 1, 2].map((i) => (
			<div
				key={i}
				style={{
					position: 'absolute',
					left: size * (0.2 + i * 0.22),
					top: -size * 0.45 - Math.sin(local / 8 + i) * 8,
					width: size * 0.1,
					height: size * 0.4,
					borderRadius: 99,
					background: CREAM,
					opacity: 0.8,
				}}
			/>
		))}
		<div style={{position: 'absolute', right: -size * 0.28, top: size * 0.2, width: size * 0.42, height: size * 0.42, borderRadius: 99, border: `${size * 0.1}px solid ${INK}`, background: 'transparent'}} />
		<div style={{position: 'absolute', inset: 0, background: '#fff', border: `${size * 0.08}px solid ${INK}`, borderRadius: `${size * 0.12}px ${size * 0.12}px ${size * 0.3}px ${size * 0.3}px`}} />
		<div style={{position: 'absolute', left: size * 0.08, right: size * 0.08, top: size * 0.4, height: size * 0.18, background: RED}} />
	</div>
);

// ---------- TITLE CARD ----------
export const TitleCard: React.FC<{local: number; dur: number; vertical?: boolean}> = ({local, dur, vertical}) => {
	const clip = useWipe(local, dur);
	const t = spring({frame: local - 6, fps: FPS, config: {damping: 12, stiffness: 120}});
	const sub = spring({frame: local - 16, fps: FPS, config: {damping: 14}});
	return (
		<AbsoluteFill style={{clipPath: clip, background: RED}}>
			<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
				<div style={{position: 'absolute', width: 1300, height: 1300, borderRadius: 9999, background: '#c24c36', transform: `scale(${0.6 + t * 0.4}) rotate(${local}deg)`}} />
				{Array.from({length: 16}).map((_, i) => (
					<div key={i} style={{position: 'absolute', width: 14, height: 1400, background: 'rgba(255,255,255,0.06)', transform: `rotate(${i * 11.25 + local * 0.3}deg)`}} />
				))}
				<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28, transform: `scale(${t})`}}>
					<CupIcon size={130} local={local} />
					<div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: vertical ? 170 : 150, color: CREAM, letterSpacing: 2, textShadow: `8px 8px 0 ${INK}`, lineHeight: 1, textAlign: 'center', width: vertical ? 900 : undefined}}>
						COFFEE WITH RAY
					</div>
				</div>
				<div style={{marginTop: vertical ? 900 : 520, position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, opacity: sub, transform: `translateY(${(1 - sub) * 40}px)`}}>
					<div style={{fontFamily: FONT, fontWeight: 900, fontSize: 30, letterSpacing: 8, color: INK, background: GOLD, padding: '8px 26px', borderRadius: 999, border: `5px solid ${INK}`}}>EPISODE 10 · SEASON FINALE</div>
					<div style={{fontFamily: FONT, fontWeight: 800, fontSize: vertical ? 50 : 52, color: '#fff', textAlign: 'center', maxWidth: 900}}>“Who Helps Ray?”</div>
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

// ---------- QUOTE CARD ----------
export const QuoteCard: React.FC<{local: number; dur: number; vertical?: boolean}> = ({local, dur, vertical}) => {
	const qs = vertical ? 92 : 84;
	const clip = useWipe(local, dur);
	const a = spring({frame: local - 8, fps: FPS, config: {damping: 14}});
	const b = spring({frame: local - 30, fps: FPS, config: {damping: 10, stiffness: 160}});
	const c = spring({frame: local - 55, fps: FPS, config: {damping: 14}});
	return (
		<AbsoluteFill style={{clipPath: clip, background: INK, alignItems: 'center', justifyContent: 'center'}}>
			<div style={{position: 'absolute', top: vertical ? 520 : 120, fontFamily: DISPLAY, fontWeight: 900, fontSize: 260, color: RED, lineHeight: 1, opacity: 0.9}}>“</div>
			<div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: qs, color: CREAM, textAlign: 'center', maxWidth: vertical ? 960 : 1700, lineHeight: 1.08, opacity: a, transform: `translateY(${(1 - a) * 40}px)`}}>Asking for help isn't weak.</div>
			<div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: qs, color: GOLD, textAlign: 'center', maxWidth: vertical ? 960 : 1700, lineHeight: 1.08, marginTop: 10, transform: `scale(${b})`}}>It's how strong people stay strong.</div>
			<div style={{marginTop: 50, fontFamily: FONT, fontWeight: 800, fontSize: 38, letterSpacing: 6, color: CREAM, opacity: c}}>— RAY</div>
		</AbsoluteFill>
	);
};

// ---------- END CARD ----------
export const EndCard: React.FC<{local: number; dur: number; vertical?: boolean; hideFooter?: boolean}> = ({local, vertical, hideFooter}) => {
	const clip = useWipe(local, 9999);
	const a = spring({frame: local - 6, fps: FPS, config: {damping: 14}});
	const b = spring({frame: local - 22, fps: FPS, config: {damping: 10, stiffness: 150}});
	const pulse = 1 + Math.sin(local / 5) * 0.035;
	return (
		<AbsoluteFill style={{clipPath: clip, background: CREAM, alignItems: 'center', justifyContent: 'center', gap: 30}}>
			<div style={{position: 'absolute', width: 900, height: 900, borderRadius: 9999, background: '#ecd3a6', transform: `scale(${a})`}} />
			<div style={{fontFamily: FONT, fontWeight: 900, fontSize: 34, letterSpacing: 10, color: RED, opacity: a, zIndex: 1}}>THAT'S A WRAP ON SEASON 1</div>
			<div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: vertical ? 100 : 112, maxWidth: vertical ? 900 : undefined, color: INK, textAlign: 'center', lineHeight: 1.05, opacity: a, transform: `translateY(${(1 - a) * 40}px)`, zIndex: 1}}>
				Season 2 coming soon
			</div>
			<div
				style={{
					marginTop: 30,
					zIndex: 1,
					fontFamily: FONT,
					fontWeight: 900,
					fontSize: 48,
					letterSpacing: 4,
					color: '#fff',
					background: RED,
					padding: '22px 64px',
					borderRadius: 999,
					border: `6px solid ${INK}`,
					boxShadow: `8px 8px 0 ${INK}`,
					transform: `scale(${b * pulse})`,
				}}
			>
				SUBSCRIBE
			</div>
			<div style={{display: hideFooter ? 'none' : undefined, position: 'absolute', bottom: 60, fontFamily: DISPLAY, fontWeight: 900, fontSize: 34, color: INK, letterSpacing: 4, opacity: 0.7}}>COFFEE WITH RAY</div>
		</AbsoluteFill>
	);
};
