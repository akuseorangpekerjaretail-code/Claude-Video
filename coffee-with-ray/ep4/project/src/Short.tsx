// Shorts (9:16, 30–45 s): cut ranges of the episode back to back, big hook text in the first seconds,
// and a "Full episode on the channel" slate at the end. Also used for the long video's hook (HookIntro).
import React from 'react';
import {AbsoluteFill, Sequence, interpolate, spring, useCurrentFrame} from 'remotion';
import {Episode} from './Episode';
import {FPS} from './timeline';

const INK = '#1d1a2b';
const CREAM = '#f3e3c3';
const GOLD = '#ffd45c';
const RED = '#d2573f';
const DISPLAY = '"Inter Display", Inter, sans-serif';
const FONT = 'Inter, sans-serif';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const stroke = (px: number, c = INK) =>
	`${px}px ${px}px 0 ${c}, -${px / 2}px -${px / 2}px 0 ${c}, ${px / 2}px -${px / 2}px 0 ${c}, -${px / 2}px ${px / 2}px 0 ${c}`;

export const END_SLATE = 75; // 2.5 s
export const HOOK_FRAMES = 105; // hook text on screen 3.5 s

export type ShortProps = {segs: [number, number][]; hook: string[]; left?: boolean; vertical?: boolean};
export const shortFrames = (p: ShortProps) => p.segs.reduce((a, [f, t]) => a + t - f, 0) + END_SLATE;

// big hook text, slams in on frame 0, gone after HOOK_FRAMES. left = stack it on the left (keeps a phone on the right clear)
export const Hook: React.FC<{lines: string[]; vertical?: boolean; left?: boolean}> = ({lines, vertical, left}) => {
	const f = useCurrentFrame();
	const out = interpolate(f, [HOOK_FRAMES - 10, HOOK_FRAMES], [1, 0], clamp);
	if (f >= HOOK_FRAMES) return null;
	const maxW = left ? 540 : vertical ? 980 : 1500;
	return (
		<AbsoluteFill style={{opacity: out}}>
			<div style={{position: 'absolute', left: left ? 56 : 0, right: left ? undefined : 0, top: vertical ? 250 : 70, display: 'flex', flexDirection: 'column', alignItems: left ? 'flex-start' : 'center', transform: 'rotate(-3deg)', lineHeight: 0.95}}>
				{lines.map((t, i) => {
					const last = i === lines.length - 1;
					const base = last ? (vertical ? 124 : 116) : vertical ? 100 : 94;
					const size = Math.min(base, Math.floor(maxW / (t.length * 0.62)));
					const sc = spring({frame: f - i * 5, fps: FPS, config: {damping: 11, stiffness: 220}});
					return (
						<div key={i} style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: size, color: last ? GOLD : CREAM, textShadow: stroke(last ? 11 : 9), transform: `scale(${sc})`, whiteSpace: 'nowrap'}}>{t}</div>
					);
				})}
			</div>
		</AbsoluteFill>
	);
};

const EndSlate: React.FC = () => {
	const f = useCurrentFrame();
	const a = spring({frame: f, fps: FPS, config: {damping: 14}});
	const b = spring({frame: f - 10, fps: FPS, config: {damping: 10, stiffness: 160}});
	const nudge = Math.sin(f / 4) * 10;
	return (
		<AbsoluteFill style={{background: INK, alignItems: 'center', justifyContent: 'center', gap: 40, opacity: a}}>
			<div style={{fontFamily: FONT, fontWeight: 900, fontSize: 40, letterSpacing: 8, color: RED}}>☕ COFFEE WITH RAY · EP 4</div>
			<div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 110, color: CREAM, textAlign: 'center', lineHeight: 1.02, width: 900}}>
				FULL EPISODE
				<br />
				<span style={{color: GOLD}}>ON THE CHANNEL</span>
			</div>
			<div style={{transform: `scale(${b}) translateY(${nudge}px)`, fontFamily: FONT, fontWeight: 900, fontSize: 46, color: '#fff', background: RED, padding: '20px 56px', borderRadius: 999, border: `6px solid ${CREAM}`}}>
				“I Can't Say No” ▶
			</div>
		</AbsoluteFill>
	);
};

export const Short: React.FC<ShortProps> = ({segs, hook, left, vertical = true}) => {
	let at = 0;
	const parts = segs.map(([from, to], i) => {
		const el = (
			<Sequence key={i} from={at} durationInFrames={to - from}>
				<Sequence from={-from}>
					<Episode vertical={vertical} />
				</Sequence>
			</Sequence>
		);
		at += to - from;
		return el;
	});
	return (
		<AbsoluteFill style={{background: INK}}>
			{parts}
			<Sequence from={0} durationInFrames={HOOK_FRAMES}>
				<Hook lines={hook} vertical={vertical} left={left} />
			</Sequence>
			<Sequence from={at} durationInFrames={END_SLATE}>
				<EndSlate />
			</Sequence>
		</AbsoluteFill>
	);
};

// long video: same first seconds + the hook (rendered short, then spliced into the finished mp4)
export const HookIntro: React.FC<{hook: string[]; vertical?: boolean}> = ({hook, vertical = false}) => (
	<AbsoluteFill>
		<Episode vertical={vertical} />
		<Hook lines={hook} vertical={vertical} />
	</AbsoluteFill>
);

// EP4 Shorts. Ranges are episode frames (cut at line starts so no word is clipped).
export const SHORTS: Record<string, ShortProps> = {
	// opens on "My boss asked me to do one more report. I said yes." → "...A coffee?" → new manager, says yes to everything → "Define 'yourself.'" → "I like her."
	Short1: {segs: [[0, 324], [747, 1380]], hook: ['I SAY YES', 'TO EVERYTHING']},
	// opens on "But if I say no, people won't like me." → "They like your help." → Ray's 3 steps
	Short2: {segs: [[1656, 1927], [2891, 3805]], hook: ["IF I SAY NO...", "THEY WON'T LIKE ME"]},
	// opens on the boss text "Can you take the Saturday meeting?" → "Let me check..." → "No problem, thanks!" → "Five drinks, Mia." → quote
	Short3: {segs: [[3805, 4376], [4609, 5019]], hook: ['MY BOSS', 'TEXTS AT', '10 P.M. 😩'], left: true},
};
export const LONG_HOOK: string[] = ['I SAY YES', 'TO EVERYTHING'];
