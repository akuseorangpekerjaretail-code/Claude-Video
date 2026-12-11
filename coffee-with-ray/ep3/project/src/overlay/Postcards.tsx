// EP3: Ray's flashback prop — Tommy's postcards (PARIS / ROME / LONDON).
// Stage 2: the PARIS card flips over and shows the back: "I miss home. I miss you."
import React from 'react';
import {Easing, interpolate, spring} from 'remotion';
import {FPS} from '../timeline';

const INK = '#1d1a2b';
const RED = '#d2573f';
const CREAM = '#f3e3c3';
const GOLD = '#ffd45c';
const BLUE = '#2f6fb5';
const FONT = '"Inter Display", Inter, sans-serif';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const abs = (s: React.CSSProperties): React.CSSProperties => ({position: 'absolute', ...s});

const CW = 250; // card width (design units)
const CH = 170;

// ---------- flat city pictures ----------
const Paris: React.FC = () => (
	<div style={abs({inset: 0, background: 'linear-gradient(#ffb48a,#ffe1c4)'})}>
		<div style={abs({left: 0, right: 0, bottom: 0, height: '20%', background: '#7cc47a'})} />
		{/* tower: two legs + top */}
		<div style={abs({left: '38%', width: '24%', bottom: '20%', height: '68%', background: '#5b4a3a', clipPath: 'polygon(46% 0,54% 0,100% 100%,74% 100%,50% 62%,26% 100%,0 100%)'})} />
		<div style={abs({left: '36%', width: '28%', bottom: '44%', height: '4%', background: '#5b4a3a'})} />
		<div style={abs({right: '10%', top: '12%', width: '14%', aspectRatio: '1', borderRadius: 99, background: GOLD})} />
	</div>
);
const Rome: React.FC = () => (
	<div style={abs({inset: 0, background: 'linear-gradient(#8fd0f0,#dff3fb)'})}>
		<div style={abs({left: 0, right: 0, bottom: 0, height: '18%', background: '#e9c98a'})} />
		<div style={abs({left: '12%', width: '76%', bottom: '18%', height: '52%', background: '#e0a66a', border: `3px solid ${INK}`, borderRadius: '10px 10px 0 0', overflow: 'hidden'})}>
			{[0, 1].map((r) =>
				[0, 1, 2, 3, 4].map((c) => (
					<div key={`${r}${c}`} style={abs({left: `${6 + c * 19}%`, top: `${10 + r * 46}%`, width: '12%', height: '34%', background: '#9a5f33', borderRadius: '99px 99px 0 0'})} />
				)),
			)}
		</div>
	</div>
);
const London: React.FC = () => (
	<div style={abs({inset: 0, background: 'linear-gradient(#a9b8cc,#e3e9f1)'})}>
		<div style={abs({left: 0, right: 0, bottom: 0, height: '18%', background: '#8a8f9c'})} />
		{/* clock tower */}
		<div style={abs({left: '16%', width: '16%', bottom: '18%', height: '64%', background: '#c9a46a', border: `3px solid ${INK}`})} />
		<div style={abs({left: '16%', width: '16%', bottom: '82%', height: '12%', background: '#7a5a3a', clipPath: 'polygon(50% 0,100% 100%,0 100%)'})} />
		<div style={abs({left: '18.5%', width: '11%', bottom: '58%', aspectRatio: '1', borderRadius: 99, background: '#fffbe9', border: `2px solid ${INK}`})} />
		{/* red bus */}
		<div style={abs({left: '42%', width: '48%', bottom: '18%', height: '40%', background: RED, border: `3px solid ${INK}`, borderRadius: 10})} />
		{[0, 1, 2].map((i) => (
			<div key={i} style={abs({left: `${46 + i * 14}%`, bottom: '38%', width: '10%', height: '12%', background: '#cfeefb', border: `2px solid ${INK}`})} />
		))}
		{['47%', '76%'].map((l) => (
			<div key={l} style={abs({left: l, bottom: '12%', width: '9%', aspectRatio: '1', borderRadius: 99, background: INK})} />
		))}
	</div>
);

const Front: React.FC<{city: string; Pic: React.FC; col: string}> = ({city, Pic, col}) => (
	<div style={abs({inset: 0, background: '#fff', border: `5px solid ${INK}`, borderRadius: 10, overflow: 'hidden', backfaceVisibility: 'hidden', boxShadow: `5px 5px 0 ${INK}`})}>
		<Pic />
		<div style={abs({left: 10, right: 10, bottom: 8, textAlign: 'center', fontFamily: FONT, fontWeight: 900, color: '#fff', lineHeight: 1})}>
			<div style={{fontSize: 14, letterSpacing: 2, textShadow: `2px 2px 0 ${INK}`}}>GREETINGS FROM</div>
			<div style={{fontSize: 40, color: col, WebkitTextStroke: `2px ${INK}`, textShadow: `3px 3px 0 ${INK}`}}>{city}!</div>
		</div>
	</div>
);

// back of the PARIS card: stamp, address lines, Tommy's handwriting
const Back: React.FC = () => (
	<div style={abs({inset: 0, background: CREAM, border: `5px solid ${INK}`, borderRadius: 10, overflow: 'hidden', transform: 'rotateY(180deg)', backfaceVisibility: 'hidden', boxShadow: `-5px 5px 0 ${INK}`})}>
		<div style={abs({right: 12, top: 12, width: 40, height: 48, background: '#fff', border: `3px dashed ${RED}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22})}>🗼</div>
		<div style={abs({left: '58%', top: 14, bottom: 14, width: 3, background: INK, opacity: 0.35})} />
		{[0, 1, 2].map((i) => (
			<div key={i} style={abs({left: '64%', right: 14, top: 76 + i * 24, height: 3, background: INK, opacity: 0.3})} />
		))}
		<div style={abs({left: 12, width: '52%', top: 18, fontFamily: '"Comic Sans MS", Inter, sans-serif', fontStyle: 'italic', fontWeight: 800, fontSize: 25, lineHeight: 1.18, color: BLUE, transform: 'rotate(-3deg)'})}>
			I miss home.
			<br />I miss you.
			<div style={{fontSize: 17, marginTop: 8, color: INK, opacity: 0.8}}>— Tommy</div>
		</div>
	</div>
);

const CARDS = [
	{city: 'ROME', Pic: Rome, col: GOLD, rot: -6, dy: 10},
	{city: 'PARIS', Pic: Paris, col: '#ffb0c4', rot: 3, dy: 0},
	{city: 'LONDON', Pic: London, col: '#9fd3f0', rot: -2, dy: 14},
];

// stage 1: three cards pinned in a row; stage 2: PARIS (middle) flips and steps forward. age2 = frames since stage 2 began.
export const PostcardWall: React.FC<{age: number; age2: number; stage: number; vertical?: boolean}> = ({age, age2, stage, vertical}) => {
	const flipT = stage === 2 ? interpolate(age2, [2, 20], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)}) : 0;
	const lift = stage === 2 ? spring({frame: age2, fps: FPS, config: {damping: 13, stiffness: 140}}) : 0;
	return (
		<div
			style={{
				position: 'absolute',
				top: vertical ? 250 : 22,
				left: '50%',
				transform: `translateX(-50%) scale(${vertical ? 1.05 : 1.08})`,
				transformOrigin: '50% 0',
				display: 'flex',
				gap: 26,
				perspective: 1200,
			}}
		>
			{CARDS.map((c, i) => {
				const s = spring({frame: age - i * 6, fps: FPS, config: {damping: 10, stiffness: 170}});
				const isFlip = i === 1;
				const dim = !isFlip ? 1 - 0.45 * lift : 1;
				return (
					<div
						key={c.city}
						style={{
							position: 'relative',
							width: CW,
							height: CH,
							marginTop: c.dy,
							zIndex: isFlip ? 2 : 1,
							opacity: dim,
							transformStyle: 'preserve-3d',
							transform: `scale(${s * (isFlip ? 1 + 0.32 * lift : 1)}) translateY(${isFlip ? lift * 18 : 0}px) rotate(${c.rot * (1 - (isFlip ? lift : 0))}deg) rotateY(${isFlip ? flipT * 180 : 0}deg)`,
							transformOrigin: '50% 30%',
						}}
					>
						<Front city={c.city} Pic={c.Pic} col={c.col} />
						{isFlip ? <Back /> : null}
						{/* pin */}
						<div style={abs({left: '50%', top: -10, width: 22, height: 22, marginLeft: -11, borderRadius: 99, background: RED, border: `3px solid ${INK}`, backfaceVisibility: 'hidden'})} />
					</div>
				);
			})}
		</div>
	);
};
