// EP10 HTML props.
//  fb 1 = Ray's old flip phone: 'Missed calls: DAVE (52)'; fb 2 = + the box note 'You fix things. Now make something. — Dave'
//  sign 1 = Leo's hand-drawn sign 'RAY'S TEA NIGHT · machine is resting'
//  call 1 = 'Calling DAVE...' (after the speech), call 2 = connected call timer
import React from 'react';
import {spring} from 'remotion';
import {FPS} from '../timeline';

const INK = '#1d1a2b';
const RED = '#d2573f';
const CREAM = '#f3e3c3';
const GREEN = '#3a8a5a';
const FONT = '"Inter Display", Inter, sans-serif';
const HAND = '"Comic Sans MS", "Comic Neue", "Inter", sans-serif';

type Pos = {vertical?: boolean; right?: boolean; low?: boolean};
const place = ({vertical, right, low}: Pos, s: number): React.CSSProperties =>
	vertical
		? {top: low ? 410 : 230, left: '50%', transform: `translateX(-50%) scale(${1.15 * s})`, transformOrigin: '50% 0'}
		: right
			? {top: 110, right: 70, transform: `scale(${0.9 * s})`, transformOrigin: '100% 0'}
			: {top: 50, left: 70, transform: `scale(${0.9 * s})`, transformOrigin: '0 0'};

// flat cup icon (no emoji font)
const TeaCup: React.FC<{size: number; color?: string}> = ({size, color = GREEN}) => (
	<div style={{position: 'relative', width: size * 1.3, height: size}}>
		<div style={{position: 'absolute', left: 0, top: size * 0.15, width: size, height: size * 0.8, background: color, border: `4px solid ${INK}`, borderRadius: `${size * 0.1}px ${size * 0.1}px ${size * 0.35}px ${size * 0.35}px`}} />
		<div style={{position: 'absolute', left: size * 0.86, top: size * 0.3, width: size * 0.36, height: size * 0.36, border: `${Math.max(4, size * 0.1)}px solid ${INK}`, borderRadius: 99}} />
	</div>
);

export const StoryProps: React.FC<{age: number; age2: number; stage: number} & Pos> = ({age, age2, stage, ...pos}) => {
	const s = spring({frame: age - 2, fps: FPS, config: {damping: 9, stiffness: 170}});
	const s2 = spring({frame: age2 - 4, fps: FPS, config: {damping: 11, stiffness: 150}});
	const blink = Math.floor(age / 12) % 2 === 0;
	return (
		<div style={{position: 'absolute', ...place(pos, s), display: 'flex', flexDirection: pos.vertical ? 'row' : 'column', alignItems: pos.vertical ? 'flex-start' : pos.right ? 'flex-end' : 'flex-start', gap: pos.vertical ? 26 : 18}}>
			{/* old flip phone */}
			<div style={{transform: `rotate(${-4 + (1 - s) * 12}deg)`, width: 230, background: '#4a4f5c', border: `6px solid ${INK}`, borderRadius: 26, padding: 14, boxShadow: `6px 6px 0 ${INK}`}}>
				<div style={{background: '#b9d8a8', border: `4px solid ${INK}`, borderRadius: 10, padding: '10px 8px', textAlign: 'center'}}>
					<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 20, color: INK, letterSpacing: 1}}>MISSED CALLS</div>
					<div style={{fontFamily: FONT, fontWeight: 900, fontSize: 40, color: INK, lineHeight: 1.1}}>DAVE</div>
					<div style={{fontFamily: FONT, fontWeight: 900, fontSize: 44, color: blink ? RED : INK, lineHeight: 1.05}}>(52)</div>
				</div>
				<div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginTop: 12}}>
					{Array.from({length: 6}).map((_, i) => (
						<div key={i} style={{height: 18, background: '#30343e', borderRadius: 6}} />
					))}
				</div>
			</div>
			{stage >= 2 ? (
				<div style={{position: 'relative', opacity: s2 > 0.02 ? 1 : 0, transform: `translateY(${(1 - s2) * -50}px) scale(${s2}) rotate(3deg)`, transformOrigin: '50% 0', background: '#fbf6ea', border: `6px solid ${INK}`, borderRadius: 12, padding: '22px 30px', boxShadow: `6px 6px 0 ${INK}`, width: 330, marginTop: pos.vertical ? 30 : 0}}>
					<div style={{position: 'absolute', left: -6, right: -6, top: -26, height: 30, background: '#c98a42', border: `6px solid ${INK}`, borderRadius: '10px 10px 0 0'}} />
					<div style={{fontFamily: HAND, fontWeight: 700, fontSize: 36, lineHeight: 1.2, color: INK}}>You fix things.<br />Now make something.</div>
					<div style={{fontFamily: HAND, fontWeight: 700, fontSize: 32, color: RED, textAlign: 'right', marginTop: 8}}>— Dave</div>
				</div>
			) : null}
		</div>
	);
};

export const TeaSignCard: React.FC<{age: number} & Pos> = ({age, ...pos}) => {
	const s = spring({frame: age - 2, fps: FPS, config: {damping: 9, stiffness: 160}});
	return (
		<div style={{position: 'absolute', ...place(pos, s)}}>
			<div style={{transform: `rotate(${-3 + (1 - s) * 10}deg)`, background: CREAM, border: `6px solid ${INK}`, borderRadius: 10, padding: '18px 30px', boxShadow: `6px 6px 0 ${INK}`, display: 'flex', alignItems: 'center', gap: 22}}>
				<TeaCup size={64} />
				<div>
					<div style={{fontFamily: HAND, fontWeight: 900, fontSize: 52, color: GREEN, lineHeight: 1.05, whiteSpace: 'nowrap'}}>RAY'S TEA NIGHT</div>
					<div style={{fontFamily: HAND, fontWeight: 700, fontSize: 30, color: INK, whiteSpace: 'nowrap'}}>machine is resting</div>
				</div>
			</div>
		</div>
	);
};

export const CallCard: React.FC<{stage: number; age: number; age2: number} & Pos> = ({stage, age, age2, ...pos}) => {
	const s = spring({frame: age, fps: FPS, config: {damping: 12, stiffness: 160}});
	if (age < 0) return null;
	const secs = Math.max(0, Math.floor(age2 / FPS));
	const ring = stage === 1 ? 1 + Math.abs(Math.sin(age * 0.25)) * 0.12 : 1;
	return (
		<div style={{position: 'absolute', ...place(pos, s)}}>
			<div style={{background: '#22202e', border: `6px solid ${INK}`, borderRadius: 26, padding: '18px 30px', boxShadow: `6px 6px 0 ${INK}`, display: 'flex', alignItems: 'center', gap: 22, minWidth: 360}}>
				<div style={{width: 74, height: 74, borderRadius: 99, background: '#d08a2e', border: `5px solid ${CREAM}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 40, color: CREAM, transform: `scale(${ring})`}}>D</div>
				<div>
					<div style={{fontFamily: FONT, fontWeight: 900, fontSize: 46, color: CREAM, lineHeight: 1.05}}>DAVE</div>
					<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 28, color: stage === 1 ? '#bfe8dc' : '#7fcf8a', letterSpacing: 2}}>
						{stage === 1 ? 'CALLING' + '.'.repeat(1 + (Math.floor(age / 10) % 3)) : `0:${String(secs).padStart(2, '0')}`}
					</div>
				</div>
			</div>
		</div>
	);
};

