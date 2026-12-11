// Leo's phone screen insert (EP3 v2: Mia's post, screen time, chat with Mia) — social feed, Mia's post, Leo's own post, Mia's text + Leo's reply.
// Flat vector style, HTML/CSS overlay like the other cards. Design width = 372 units, scaled to the phone.
import React from 'react';
import {Easing, interpolate, spring} from 'remotion';
import {FPS, type PhoneMode} from '../timeline';
import {RayDrawing} from './Ep7Props';

export const INK = '#1d1a2b';
const RED = '#d2573f';
const GOLD = '#ffd45c';
const BLUE = '#2f6fb5';
const FONT = 'Inter, sans-serif';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

type Seg = {segStart: number; firstSpeech: number; lineStart: number; lineSpeech: number; frame: number; vertical?: boolean};

// ---------- flat pictures (fill their parent box) ----------
const abs = (s: React.CSSProperties): React.CSSProperties => ({position: 'absolute', ...s});
export const PicCar: React.FC = () => (
	<div style={abs({inset: 0, background: 'linear-gradient(#9fd3f0,#d9f0fb)'})}>
		<div style={abs({left: 0, right: 0, bottom: 0, height: '22%', background: '#8a8f9c'})} />
		<div style={abs({left: '26%', width: '44%', bottom: '44%', height: '24%', background: RED, borderRadius: '40% 40% 6px 6px', border: `3px solid ${INK}`})} />
		<div style={abs({left: '33%', width: '30%', bottom: '50%', height: '13%', background: '#cfeefb', borderRadius: '30% 30% 3px 3px', border: `2px solid ${INK}`})} />
		<div style={abs({left: '10%', width: '80%', bottom: '22%', height: '26%', background: RED, borderRadius: 18, border: `3px solid ${INK}`})} />
		<div style={abs({left: '13%', width: '12%', bottom: '36%', height: '6%', background: GOLD, borderRadius: 6})} />
		{['20%', '64%'].map((l) => (
			<div key={l} style={abs({left: l, bottom: '10%', width: '17%', aspectRatio: '1', borderRadius: 99, background: INK, border: `3px solid ${INK}`, boxShadow: 'inset 0 0 0 7px #2b2838, inset 0 0 0 12px #b9bcc6'})} />
		))}
		<div style={abs({right: '6%', top: '8%', fontSize: 30})}>✨</div>
	</div>
);
export const PicHouse: React.FC = () => (
	<div style={abs({inset: 0, background: 'linear-gradient(#ffd9a8,#fff1dc)'})}>
		<div style={abs({left: 0, right: 0, bottom: 0, height: '18%', background: '#7cc47a'})} />
		<div style={abs({left: '24%', width: '52%', bottom: '18%', height: '40%', background: '#f3e3c3', border: `3px solid ${INK}`})} />
		<div style={abs({left: '18%', width: '64%', bottom: '56%', height: '30%', background: RED, clipPath: 'polygon(50% 0,100% 100%,0 100%)'})} />
		<div style={abs({left: '44%', width: '12%', bottom: '18%', height: '22%', background: '#7a4b2a', border: `2px solid ${INK}`})} />
		<div style={abs({left: '30%', width: '10%', bottom: '36%', height: '12%', background: '#9fd3f0', border: `2px solid ${INK}`})} />
		<div style={abs({left: '60%', width: '10%', bottom: '36%', height: '12%', background: '#9fd3f0', border: `2px solid ${INK}`})} />
	</div>
);
export const PicBeach: React.FC = () => (
	<div style={abs({inset: 0, background: 'linear-gradient(#5fc6e8,#bfeaf6)'})}>
		<div style={abs({right: '12%', top: '12%', width: '18%', aspectRatio: '1', borderRadius: 99, background: GOLD})} />
		<div style={abs({left: 0, right: 0, bottom: '22%', height: '22%', background: '#2b9fc4'})} />
		<div style={abs({left: 0, right: 0, bottom: 0, height: '24%', background: '#f4d98f'})} />
		<div style={abs({left: '20%', bottom: '16%', width: '4%', height: '52%', background: '#8a5a33', borderRadius: 8, transform: 'rotate(8deg)', transformOrigin: 'bottom'})} />
		{[-40, 10, 60].map((r) => (
			<div key={r} style={abs({left: '10%', bottom: '62%', width: '30%', height: '10%', background: '#3f9a4f', borderRadius: '50%', transform: `rotate(${r}deg)`})} />
		))}
	</div>
);
export const PicCoffee: React.FC = () => (
	<div style={abs({inset: 0, background: 'linear-gradient(135deg,#f7b267,#f4845f 60%,#c86b98)'})}>
		<div style={abs({left: '34%', width: '32%', bottom: '18%', height: '42%', background: '#fff', border: `3px solid ${INK}`, borderRadius: '6px 6px 22px 22px'})} />
		<div style={abs({left: '34%', width: '32%', bottom: '38%', height: '8%', background: RED})} />
		<div style={abs({left: '64%', bottom: '30%', width: '12%', height: '18%', border: `5px solid ${INK}`, borderRadius: 99})} />
		<div style={abs({left: 0, right: 0, top: '8%', textAlign: 'center', fontSize: 26})}>✨ ✨</div>
	</div>
);
export const PicBoat: React.FC = () => (
	<div style={abs({inset: 0, background: 'linear-gradient(#9fd3f0,#e2f4fb)'})}>
		<div style={abs({left: 0, right: 0, bottom: 0, height: '26%', background: '#2b9fc4'})} />
		<div style={abs({left: '18%', width: '64%', bottom: '20%', height: '18%', background: '#fff', border: `3px solid ${INK}`, clipPath: 'polygon(0 0,100% 0,85% 100%,15% 100%)'})} />
		<div style={abs({left: '48%', width: '3%', bottom: '38%', height: '46%', background: INK})} />
		<div style={abs({left: '51%', width: '26%', bottom: '42%', height: '40%', background: RED, clipPath: 'polygon(0 0,100% 100%,0 100%)'})} />
	</div>
);
export const PicWatch: React.FC = () => (
	<div style={abs({inset: 0, background: 'linear-gradient(#3b3550,#24202f)'})}>
		<div style={abs({left: '40%', width: '20%', top: 0, bottom: 0, background: '#7a4b2a'})} />
		<div style={abs({left: '26%', width: '48%', top: '50%', transform: 'translateY(-50%)', aspectRatio: '1', borderRadius: 99, background: GOLD, border: `4px solid ${INK}`})} />
		<div style={abs({left: '33%', width: '34%', top: '50%', transform: 'translateY(-50%)', aspectRatio: '1', borderRadius: 99, background: '#fffbe9', border: `2px solid #c9a23a`})} />
		<div style={abs({left: '49.5%', width: '1.5%', top: '40%', height: '11%', background: INK})} />
		<div style={abs({left: '50%', width: '9%', top: '49.5%', height: '1.5%', background: INK})} />
		<div style={abs({right: '10%', top: '10%', fontSize: 24})}>✨</div>
	</div>
);

export const PicStall: React.FC = () => (
	<div style={abs({inset: 0, background: 'linear-gradient(#232b52,#3a4680)'})}>
		<div style={abs({left: '8%', top: '10%', width: '84%', height: '16%', background: `repeating-linear-gradient(90deg, ${RED} 0 12%, #f3e3c3 12% 24%)`, borderRadius: '0 0 16px 16px', border: `3px solid ${INK}`})} />
		{['14%', '30%', '46%', '62%', '78%'].map((l) => (
			<div key={l} style={abs({left: l, top: '30%', width: 10, height: 10, borderRadius: 99, background: GOLD, boxShadow: `0 0 10px ${GOLD}`})} />
		))}
		<div style={abs({left: 0, right: 0, bottom: 0, height: '30%', background: '#a7653a', borderTop: `4px solid ${INK}`})} />
		{[['20%', BLUE], ['44%', RED], ['68%', '#c2557a']].map(([l, c]) => (
			<div key={l} style={abs({left: l, bottom: '24%', width: '13%', height: '26%', background: '#fff', border: `3px solid ${INK}`, borderRadius: '4px 4px 12px 12px', boxShadow: `inset 0 -14px 0 -6px ${c}`})} />
		))}
	</div>
);


// Mia's promotion photo (EP2 promo, reused in EP3 'miapost') — office desk with a MANAGER name plate
export const PicPromo: React.FC = () => (
	<div style={abs({inset: 0, background: 'linear-gradient(180deg,#bfe0f2,#e8f4fb)'})}>
		{[12, 34, 56, 78].map((l) => (
			<div key={l} style={abs({left: `${l}%`, top: '8%', width: '14%', height: '38%', background: '#9cc6de', border: `3px solid ${INK}`})} />
		))}
		<div style={abs({left: 0, right: 0, bottom: 0, height: '34%', background: '#8a6a4f', borderTop: `4px solid ${INK}`})} />
		<div style={abs({left: '22%', bottom: '22%', width: '56%', height: '20%', background: INK, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', color: GOLD, fontFamily: FONT, fontWeight: 900, fontSize: 30, letterSpacing: 3})}>MANAGER</div>
		<div style={abs({left: '8%', top: '52%', fontSize: 44})}>🎉</div>
		<div style={abs({right: '8%', top: '50%', fontSize: 44})}>☕</div>
	</div>
);

// ---------- feed post ----------
const Avatar: React.FC<{c: string; t: string; s?: number}> = ({c, t, s = 40}) => (
	<div style={{width: s, height: s, borderRadius: 99, background: c, border: `3px solid ${INK}`, color: '#fff', fontFamily: FONT, fontWeight: 900, fontSize: s * 0.45, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>{t}</div>
);
type PostData = {who: string; col: string; pic: React.FC; likes: number; cap: string};
const POSTS: PostData[] = [
	{who: 'mia.shines', col: '#c2557a', pic: PicCar, likes: 2431, cap: 'New car! So blessed ✨'},
	{who: 'jake_builds', col: '#3d8a5a', pic: PicHouse, likes: 1876, cap: 'We did it! 🏡'},
	{who: 'sara.travels', col: '#d08a1e', pic: PicBeach, likes: 3102, cap: 'Bali mornings 🌴'},
];
const Post: React.FC<{p: PostData; likes?: number; heart?: number; hl?: number}> = ({p, likes, heart = 0, hl = 0}) => {
	const Pic = p.pic;
	return (
		<div style={{margin: '0 0 14px', background: '#fff', borderTop: '2px solid #ece6da', borderBottom: '2px solid #ece6da', boxShadow: hl ? `inset 0 0 0 ${4 * hl}px ${GOLD}` : undefined}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px'}}>
				<Avatar c={p.col} t={p.who[0].toUpperCase()} />
				<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 19, color: INK}}>{p.who}</div>
			</div>
			<div style={{position: 'relative', height: 220, overflow: 'hidden'}}>
				<Pic />
				{heart > 0 ? <div style={abs({left: '50%', top: '50%', fontSize: 90, transform: `translate(-50%,-50%) scale(${heart})`, opacity: Math.min(1, 2.2 - heart * 1.2)})}>❤️</div> : null}
			</div>
			<div style={{padding: '8px 14px 12px', fontFamily: FONT}}>
				<div style={{fontWeight: 900, fontSize: 19, color: INK}}>♥ {(likes ?? p.likes).toLocaleString('en-US')} likes</div>
				<div style={{fontWeight: 600, fontSize: 18, color: INK}}>
					<b>{p.who}</b> {p.cap}
				</div>
			</div>
		</div>
	);
};

const TopBar: React.FC<{title: string; light?: boolean}> = ({title, light}) => (
	<div style={{background: light ? '#fff' : INK, padding: '60px 18px 14px', borderBottom: '2px solid #ece6da', fontFamily: FONT, fontWeight: 900, fontSize: 28, color: light ? INK : '#fff'}}>{title}</div>
);

// ---------- messages ----------
const Bubble: React.FC<{me?: boolean; children: React.ReactNode; s?: number}> = ({me, children, s = 1}) => (
	<div style={{display: 'flex', justifyContent: me ? 'flex-end' : 'flex-start', margin: '10px 14px'}}>
		<div style={{maxWidth: 310, background: me ? BLUE : '#ece6da', color: me ? '#fff' : INK, fontFamily: FONT, fontWeight: 700, fontSize: 26, lineHeight: 1.3, padding: '12px 16px', borderRadius: 22, border: `3px solid ${INK}`, transform: `scale(${s})`, transformOrigin: me ? 'right bottom' : 'left bottom'}}>{children}</div>
	</div>
);
const MIA_MSG = "Hey... can we talk? Things aren't great. The car payment is too much, and I feel really alone.";
const REPLY = "Come by the coffee stall tomorrow. Ray's buying. ☕";
const ChatHead: React.FC = () => (
	<div style={{background: '#fff', padding: '58px 16px 12px', borderBottom: '2px solid #ece6da', display: 'flex', alignItems: 'center', gap: 12}}>
		<Avatar c="#c2557a" t="M" s={46} />
		<div style={{fontFamily: FONT}}>
			<div style={{fontWeight: 900, fontSize: 24, color: INK}}>Mia</div>
			<div style={{fontWeight: 600, fontSize: 16, color: '#6d6878'}}>online</div>
		</div>
	</div>
);

// ---------- EP5: chat with Mom (and one text from Mia) ----------
const Head: React.FC<{name: string; c: string; t: string}> = ({name, c, t}) => (
	<div style={{background: '#fff', padding: '58px 16px 12px', borderBottom: '2px solid #ece6da', display: 'flex', alignItems: 'center', gap: 12, height: 126, boxSizing: 'border-box'}}>
		<Avatar c={c} t={t} s={46} />
		<div style={{fontFamily: FONT}}>
			<div style={{fontWeight: 900, fontSize: 24, color: INK}}>{name}</div>
			<div style={{fontWeight: 600, fontSize: 16, color: '#6d6878'}}>online</div>
		</div>
	</div>
);
const MOM_ASK = 'Son, can you send $300 more? Your brother needs it. ❤️';
const LEO_REPLY = "Mom, I love you. I can't send $300. I can send $100 on payday. What is it for?";
const MOM_ANS = [
	"It's for your brother's bus pass and school books 🚌📚",
	"We didn't know you were short. Why didn't you tell us?",
	'Good news: your brother found a weekend job! He wants to help too 💪',
];
const MIA_TEXT = "Coffee tomorrow? I'm paying 😅";
// EP3 chat with Mia. Line field `chat: n` = messages visible at the end of the line.
// The newest one is typed by Leo (me) or pops in with a buzz (Mia).
// EP7: a text from Leo's manager (header = CHAT_WHO).
export const CHAT: {me: boolean; t: string}[] = [
	{me: false, t: "Can we talk tomorrow? It's about a new role."},
];
const CHAT_WHO = {name: 'Manager', c: '#4a5a78', t: 'M'};
// EP4 chat on MIA's phone with her boss (me = Mia). Same `chat: n` rule as CHAT.
export const BOSS_CHAT: {me: boolean; t: string}[] = [
	{me: false, t: 'Can you take the Saturday meeting?'},
	{me: true, t: 'Let me check and get back to you.'},
	{me: false, t: 'No problem, thanks!'},
];
// messages area stays bottom-aligned so new bubbles push old ones up
const ChatBody: React.FC<{children: React.ReactNode; bottom?: number; h: number}> = ({children, bottom = 20, h}) => (
	<div style={{position: 'absolute', left: 0, right: 0, top: 126, height: h - 126 - bottom, background: '#f7f4ee', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', overflow: 'hidden', paddingBottom: 10}}>{children}</div>
);

export const PhoneScreen: React.FC<Seg & {mode: Exclude<PhoneMode, 'hold'>; momN?: number; chatN?: number; chatPrev?: number; post?: number}> = ({mode, segStart, firstSpeech, lineStart, lineSpeech, frame, vertical, momN = 0, chatN = 0, chatPrev = 0, post = 1}) => {
	const age = frame - segStart;
	const lage = frame - lineStart;
	const pop = spring({frame: age, fps: FPS, config: {damping: 14, stiffness: 150}});
	const W = vertical ? 450 : 400;
	const H = vertical ? 820 : 760;
	const scale = W / 400;
	let screen: React.ReactNode = null;
	let buzz = 0;

	if (mode === 'drawpost') {
		// EP7 Leo's drawing post. post 1: 40 likes, comments pop in, the 'potato' one turns red.
		// post 2: second line of the run -> 41 likes (heart pop), new kind comments glow gold.
		const second = lineStart > segStart;
		const bump = post === 2 && second ? spring({frame: lage - 8, fps: FPS, config: {damping: 9, stiffness: 170}}) : 0;
		const likes = post === 2 && second && lage >= 8 ? 41 : 40;
		const C1 = [
			{t: 'Cute! 😍', who: 'sam'},
			{t: 'Love the mustache 😂', who: 'jo'},
			{t: 'Keep going! 💪', who: 'ana'},
			{t: 'lol looks like a potato', who: 'xx_bored', bad: true},
		];
		const C2 = [
			{t: 'Keep going! 💪', who: 'ana', good: true},
			{t: "Do Ray's coffee machine next! ☕", who: 'kim', good: true},
			{t: 'Cute! 😍', who: 'sam'},
			{t: 'Love the mustache 😂', who: 'jo'},
		];
		const list = post === 2 ? C2 : C1;
		const sp = Math.max(30, lineSpeech);
		screen = (
			<>
				<TopBar title="My posts" light />
				<div style={{paddingTop: 14, background: '#f7f4ee', height: 900}}>
					<div style={{background: '#fff', borderTop: '2px solid #ece6da', borderBottom: '2px solid #ece6da'}}>
						<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px'}}>
							<Avatar c={BLUE} t="L" />
							<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 19, color: INK}}>leo.on.shift</div>
						</div>
						<div style={{position: 'relative', height: 230, background: '#e9e2d3', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden'}}>
							<div style={{transform: 'rotate(-3deg)'}}>
								<RayDrawing size={190} />
							</div>
							{bump > 0 ? <div style={abs({left: '50%', top: '50%', fontSize: 90, transform: `translate(-50%,-50%) scale(${bump * 1.2})`, opacity: Math.max(0, 1.6 - bump)})}>❤️</div> : null}
						</div>
						<div style={{padding: '8px 14px 10px', fontFamily: FONT}}>
							<div style={{fontWeight: 900, fontSize: 21, color: INK, transform: `scale(${1 + bump * 0.15 * (likes === 41 ? 1 : 0)})`, transformOrigin: '0 50%'}}>♥ {likes} likes</div>
							<div style={{fontWeight: 600, fontSize: 18, color: INK}}>
								<b>leo.on.shift</b> my first drawing in 12 years ✏️
							</div>
						</div>
					</div>
					<div style={{padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 8}}>
						{list.map((c, i) => {
							const at = post === 2 ? (i < 2 ? i * 0.3 * sp : -99) : i * 0.2 * sp;
							const a = spring({frame: lage - at, fps: FPS, config: {damping: 13, stiffness: 170}});
							const bad = (c as {bad?: boolean}).bad;
							const good = (c as {good?: boolean}).good;
							return (
								<div key={i} style={{transform: `scale(${a})`, transformOrigin: '0 50%', background: bad ? '#fde2dc' : good ? '#fff6d6' : '#fff', border: `3px solid ${bad ? RED : good ? GOLD : '#ece6da'}`, borderRadius: 16, padding: '8px 12px', fontFamily: FONT, fontSize: 19, fontWeight: 700, color: INK}}>
									<span style={{fontWeight: 900, color: bad ? RED : '#6d6878'}}>{c.who}</span> {c.t}
								</div>
							);
						})}
					</div>
				</div>
			</>
		);
	} else if (mode === 'feed') {
		// scroll Mia → Jake → Sara while Leo lists them
		const s1 = firstSpeech;
		const P = 372; // approx post height
		const scroll = interpolate(age, [0, s1 * 0.22, s1 * 0.3, s1 * 0.42, s1 * 0.5], [0, 0, P, P, P * 2], {...clamp, easing: Easing.inOut(Easing.cubic)});
		screen = (
			<>
				<TopBar title="Feed" light />
				<div style={{position: 'relative', height: 900, overflow: 'hidden', background: '#f7f4ee'}}>
					<div style={{transform: `translateY(${-scroll}px)`, paddingTop: 12}}>
						{POSTS.map((p, i) => (
							<div key={i} style={{height: P, overflow: 'hidden'}}>
								<Post p={p} />
							</div>
						))}
					</div>
				</div>
			</>
		);
	} else if (mode === 'post') {
		const h = interpolate(age, [10, 18, 30], [0, 1.15, 1.4], clamp);
		const likes = Math.round(interpolate(age, [0, 60], [2431, 2589], clamp));
		screen = (
			<>
				<TopBar title="Feed" light />
				<div style={{paddingTop: 30, background: '#f7f4ee', height: 900}}>
					<Post p={POSTS[0]} likes={likes} heart={h < 1.4 ? h : 0} />
					<div style={{margin: '18px 18px', fontFamily: FONT, fontWeight: 700, fontSize: 18, color: '#6d6878'}}>💬 “Congrats girl!!” “Goals 😍” “So happy for you!”</div>
				</div>
			</>
		);
	} else if (mode === 'miapost') {
		const h = interpolate(age, [12, 20, 32], [0, 1.15, 1.4], clamp);
		const likes = Math.round(interpolate(age, [0, 120], [2876, 3412], {...clamp, easing: Easing.out(Easing.quad)}));
		screen = (
			<>
				<TopBar title="Feed" light />
				<div style={{paddingTop: 30, background: '#f7f4ee', height: 900}}>
					<Post p={{who: 'mia.shines', col: '#c2557a', pic: PicPromo, likes, cap: 'Living my dream ✨'}} likes={likes} heart={h < 1.4 ? h : 0} />
					<div style={{margin: '18px 18px', fontFamily: FONT, fontWeight: 700, fontSize: 18, color: '#6d6878'}}>💬 “Goals 😍” “Boss lady!!” “You make it look easy”</div>
				</div>
			</>
		);
	} else if (mode === 'screentime') {
		const big = spring({frame: age - 6, fps: FPS, config: {damping: 9, stiffness: 160}});
		const mins = Math.round(interpolate(age, [6, 30], [10, 161], {...clamp, easing: Easing.out(Easing.cubic)}));
		buzz = age >= 6 && age < 20 ? Math.sin(age * 3) * 8 * (1 - (age - 6) / 14) : 0;
		const bars = [0.2, 0.35, 0.15, 0.5, 0.4, 0.3, 1];
		screen = (
			<>
				<TopBar title="Screen Time" light />
				<div style={{background: '#f7f4ee', height: 900, padding: '26px 18px', fontFamily: FONT}}>
					<div style={{fontWeight: 800, fontSize: 20, color: '#6d6878', letterSpacing: 1}}>TODAY</div>
					<div style={{fontWeight: 900, fontSize: 66, color: RED, lineHeight: 1.05, transform: `scale(${0.6 + 0.4 * big})`, transformOrigin: '0 50%'}}>
						{Math.floor(mins / 60)} h {mins % 60} min
					</div>
					<div style={{display: 'flex', alignItems: 'flex-end', gap: 10, height: 170, marginTop: 26, padding: '0 4px', borderBottom: `3px solid ${INK}`}}>
						{bars.map((b, i) => (
							<div key={i} style={{flex: 1, height: `${b * 100 * (i === 6 ? big : 1)}%`, background: i === 6 ? RED : '#c9c2b4', borderRadius: '8px 8px 0 0', border: `3px solid ${INK}`, borderBottom: 'none'}} />
						))}
					</div>
					<div style={{display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 16, color: '#6d6878', marginTop: 6}}>
						{['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <span key={i} style={{flex: 1, textAlign: 'center'}}>{d}</span>)}
					</div>
					<div style={{marginTop: 26, padding: '14px 16px', background: '#fff', border: '2px solid #ece6da', borderRadius: 14, fontWeight: 800, fontSize: 21, color: INK, display: 'flex', justifyContent: 'space-between'}}>
						<span>📱 Social</span>
						<span>2 h 12 min</span>
					</div>
					<div style={{marginTop: 10, padding: '14px 16px', background: '#fff', border: '2px solid #ece6da', borderRadius: 14, fontWeight: 800, fontSize: 21, color: INK, display: 'flex', justifyContent: 'space-between'}}>
						<span>🎬 Videos</span>
						<span>29 min</span>
					</div>
				</div>
			</>
		);
	} else if (mode === 'chat' || mode === 'bosschat') {
		const ih = (H - 28 * scale) / scale;
		const LIST = mode === 'bosschat' ? BOSS_CHAT : CHAT;
		const newest = LIST[chatN - 1];
		const isNew = chatN > chatPrev;
		const typing = isNew && newest?.me;
		const n = typing ? Math.floor(interpolate(lage, [4, lineSpeech * 0.9], [0, newest.t.length], clamp)) : 0;
		const sentAt = lineSpeech * 0.9 + 8;
		const sent = !typing || lage >= sentAt;
		const sb = typing ? spring({frame: lage - sentAt, fps: FPS, config: {damping: 12, stiffness: 170}}) : 1;
		const at = 10; // Mia's reply: dots, then the bubble
		const pop = isNew && !newest?.me ? spring({frame: lage - at, fps: FPS, config: {damping: 12, stiffness: 170}}) : 1;
		if (isNew && !newest?.me && lage < 14) buzz = Math.sin(lage * 3) * 8 * (1 - lage / 14);
		const shown = LIST.slice(0, chatN - (isNew ? 1 : 0));
		screen = (
			<>
				{mode === 'bosschat' ? <Head name="Boss" c="#4a5a78" t="B" /> : <Head name={CHAT_WHO.name} c={CHAT_WHO.c} t={CHAT_WHO.t} />}
				<ChatBody h={ih} bottom={typing && !sent ? 100 : 20}>
					{shown.map((m, i) => (
						<Bubble key={i} me={m.me}>{m.t}</Bubble>
					))}
					{isNew && newest && newest.me && sent ? <Bubble me s={sb}>{newest.t}</Bubble> : null}
					{isNew && newest && !newest.me && lage >= 3 && lage < at ? <Bubble>• • •</Bubble> : null}
					{isNew && newest && !newest.me && lage >= at ? <Bubble s={pop}>{newest.t}</Bubble> : null}
				</ChatBody>
				{typing && !sent ? (
					<div style={abs({left: 12, right: 12, top: ih - 96, minHeight: 64, background: '#fff', border: `3px solid ${INK}`, borderRadius: 22, padding: '10px 14px', fontFamily: FONT, fontWeight: 700, fontSize: 17, lineHeight: 1.25, color: INK, display: 'flex', alignItems: 'flex-end', maxHeight: 84, overflow: 'hidden'})}>
						<span>
							{newest.t.slice(0, n)}
							<span style={{opacity: Math.floor(lage / 8) % 2 ? 0 : 1}}>|</span>
						</span>
					</div>
				) : null}
			</>
		);
	} else if (mode === 'bank') {
		const bal = interpolate(age, [4, 26], [2400, 12.4], {...clamp, easing: Easing.out(Easing.cubic)});
		const rows: [string, string][] = [['Car payment', '-$650'], ['Pay Later: bag', '-$89'], ['Brunch', '-$64'], ['Phone plan', '-$85'], ['Clothes', '-$120']];
		screen = (
			<>
				<div style={{background: '#1f8a6e', padding: '60px 18px 20px', fontFamily: FONT, color: '#fff'}}>
					<div style={{fontWeight: 800, fontSize: 20, opacity: 0.85}}>My Bank · Balance</div>
					<div style={{fontWeight: 900, fontSize: 64, marginTop: 4, color: age > 24 ? GOLD : '#fff'}}>${bal.toFixed(2)}</div>
				</div>
				<div style={{background: '#f7f4ee', height: 900, padding: '10px 0'}}>
					{rows.map(([n, v], i) => {
						const o = interpolate(age, [26 + i * 6, 32 + i * 6], [0, 1], clamp);
						return (
							<div key={n} style={{display: 'flex', justifyContent: 'space-between', margin: '8px 16px', padding: '12px 14px', background: '#fff', borderRadius: 14, border: '2px solid #ece6da', fontFamily: FONT, fontWeight: 800, fontSize: 21, color: INK, opacity: o}}>
								<span>{n}</span>
								<span style={{color: RED}}>{v}</span>
							</div>
						);
					})}
				</div>
			</>
		);
	} else if (mode === 'nofilter') {
		const likes = Math.round(interpolate(age, [10, 150], [0, 3912], {...clamp, easing: Easing.out(Easing.quad)}));
		const h = interpolate(age, [14, 22, 34], [0, 1.15, 1.4], clamp);
		screen = (
			<>
				<TopBar title="New post" light />
				<div style={{paddingTop: 30, background: '#f7f4ee', height: 900}}>
					<Post p={{who: 'mia.shines', col: '#c2557a', pic: PicStall, likes, cap: 'No filter. Starting over. ☕'}} likes={likes} heart={h < 1.4 ? h : 0} />
					<div style={{margin: '18px 18px', fontFamily: FONT, fontWeight: 700, fontSize: 18, color: '#6d6878'}}>💬 “This is the real you 💛” “Same here honestly” “Where is this stall??”</div>
				</div>
			</>
		);
	} else if (mode === 'mom' || mode === 'mia') {
		buzz = age < 14 ? Math.sin(age * 3) * 10 * (1 - age / 14) : 0;
		const at = mode === 'mom' ? 16 : 10;
		const dots = age >= 4 && age < at;
		const b = spring({frame: age - at, fps: FPS, config: {damping: 12, stiffness: 170}});
		const ih = (H - 28 * scale) / scale;
		screen = (
			<>
				{mode === 'mom' ? <Head name="Mom ❤️" c="#d08a1e" t="M" /> : <Head name="Mia" c="#c2557a" t="M" />}
				<ChatBody h={ih}>
					{dots ? <Bubble>• • •</Bubble> : null}
					{age >= at ? <Bubble s={b}>{mode === 'mom' ? MOM_ASK : MIA_TEXT}</Bubble> : null}
				</ChatBody>
			</>
		);
	} else if (mode === 'momtype' || mode === 'momans') {
		const ih = (H - 28 * scale) / scale;
		const typing = mode === 'momtype';
		const n = typing ? Math.floor(interpolate(lage, [4, lineSpeech * 0.9], [0, LEO_REPLY.length], clamp)) : LEO_REPLY.length;
		const sentAt = lineSpeech * 0.9 + 8;
		const sent = !typing || lage >= sentAt;
		const sb = typing ? spring({frame: lage - sentAt, fps: FPS, config: {damping: 12, stiffness: 170}}) : 1;
		// answers: momN answers already shown; the newest one pops in at the start of this line
		const newest = spring({frame: lage - 4, fps: FPS, config: {damping: 12, stiffness: 170}});
		if (mode === 'momans' && lage < 14) buzz = Math.sin(lage * 3) * 8 * (1 - lage / 14);
		screen = (
			<>
				<Head name="Mom ❤️" c="#d08a1e" t="M" />
				<ChatBody h={ih} bottom={typing && !sent ? 100 : 20}>
					<Bubble>{MOM_ASK}</Bubble>
					{sent ? <Bubble me s={sb}>{LEO_REPLY}</Bubble> : null}
					{MOM_ANS.slice(0, momN).map((m, i) => (
						<Bubble key={i} s={i === momN - 1 ? newest : 1}>{m}</Bubble>
					))}
				</ChatBody>
				{typing && !sent ? (
					<div style={abs({left: 12, right: 12, top: ih - 96, minHeight: 64, background: '#fff', border: `3px solid ${INK}`, borderRadius: 22, padding: '10px 14px', fontFamily: FONT, fontWeight: 700, fontSize: 17, lineHeight: 1.25, color: INK, display: 'flex', alignItems: 'flex-end', maxHeight: 84, overflow: 'hidden'})}>
						<span>
							{LEO_REPLY.slice(0, n)}
							<span style={{opacity: Math.floor(lage / 8) % 2 ? 0 : 1}}>|</span>
						</span>
					</div>
				) : null}
			</>
		);
	} else if (mode === 'mine') {
		screen = (
			<>
				<TopBar title="My posts" light />
				<div style={{paddingTop: 30, background: '#f7f4ee', height: 900}}>
					<Post p={{who: 'leo.on.shift', col: BLUE, pic: PicCoffee, likes: 3, cap: 'coffee time ☕✨'}} />
				</div>
			</>
		);
	} else if (mode === 'msg') {
		buzz = age < 14 ? Math.sin(age * 3) * 10 * (1 - age / 14) : 0;
		const dots = age >= 6 && age < 22;
		const b = spring({frame: age - 22, fps: FPS, config: {damping: 12, stiffness: 170}});
		screen = (
			<>
				<ChatHead />
				<div style={{background: '#f7f4ee', height: 900, paddingTop: 20}}>
					{dots ? <Bubble>• • •</Bubble> : null}
					{age >= 22 ? <Bubble s={b}>{MIA_MSG}</Bubble> : null}
				</div>
			</>
		);
	} else if (mode === 'reply') {
		const n = Math.floor(interpolate(lage, [4, lineSpeech * 0.85], [0, REPLY.length], clamp));
		const sentAt = lineSpeech * 0.85 + 8;
		const sent = lage >= sentAt;
		const sb = spring({frame: lage - sentAt, fps: FPS, config: {damping: 12, stiffness: 170}});
		screen = (
			<>
				<ChatHead />
				<div style={{position: 'relative', background: '#f7f4ee', height: 900, paddingTop: 20}}>
					<Bubble>{MIA_MSG}</Bubble>
					{sent ? <Bubble me s={sb}>{REPLY}</Bubble> : null}
					{sent ? <div style={{textAlign: 'right', margin: '0 18px', fontFamily: FONT, fontWeight: 700, fontSize: 15, color: '#6d6878', opacity: Math.min(1, sb)}}>Delivered ✓</div> : null}
				</div>
				<div style={abs({left: 12, right: 12, top: (H - 28 * scale) / scale - 96, minHeight: 64, background: '#fff', border: `3px solid ${INK}`, borderRadius: 22, padding: '10px 14px', fontFamily: FONT, fontWeight: 700, fontSize: 19, color: INK, display: 'flex', alignItems: 'center'})}>
					{sent ? <span style={{color: '#9a95a5'}}>Message…</span> : (
						<span>
							{REPLY.slice(0, n)}
							<span style={{opacity: Math.floor(lage / 8) % 2 ? 0 : 1}}>|</span>
						</span>
					)}
				</div>
			</>
		);
	}

	return (
		<div
			style={{
				position: 'absolute',
				...(vertical ? {right: 36, top: 230} : {right: 230, top: 112}),
				width: W,
				height: H,
				transform: `translateY(${(1 - pop) * 900}px) translateX(${buzz}px) rotate(${(1 - pop) * 8 + 2}deg)`,
			}}
		>
			<div style={{position: 'absolute', inset: 0, background: '#22202e', borderRadius: 64 * scale, border: `6px solid ${INK}`, boxShadow: `10px 10px 0 rgba(29,26,43,0.55)`}} />
			<div style={{position: 'absolute', left: 14 * scale, right: 14 * scale, top: 14 * scale, bottom: 14 * scale, background: '#f7f4ee', borderRadius: 50 * scale, overflow: 'hidden'}}>
				<div style={{width: 372, transform: `scale(${scale})`, transformOrigin: '0 0', position: 'relative', height: (H - 28 * scale) / scale, overflow: 'hidden'}}>{screen}</div>
			</div>
			<div style={{position: 'absolute', left: '50%', top: 26 * scale, width: 110 * scale, height: 28 * scale, marginLeft: -55 * scale, borderRadius: 99, background: '#22202e'}} />
		</div>
	);
};
