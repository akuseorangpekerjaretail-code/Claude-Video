// Episode 9 script + timing. Everything in the video is driven from this file.
// To retime for real voiceover later, replace estimated durations with audio lengths.

import VOICE from './voice.json';

export const FPS = 30;

export type Speaker = 'leo' | 'ray' | 'mia' | 'sms'; // sms = Mia's text on Leo's phone (silent, no voice)
export type Emotion =
	| 'neutral'
	| 'angry'
	| 'sad'
	| 'happy'
	| 'smirk'
	| 'surprised'
	| 'tired'
	| 'serious';
export type Shot = 'wide' | 'two' | 'leo' | 'ray' | 'mia' | 'pair'; // two = Leo+Ray, pair = Ray+Mia
export type Action =
	| 'slam'
	| 'serve'
	| 'sip'
	| 'nametag'
	| 'raiseCup'
	| 'explain'
	| 'lookDown'
	| 'toCamera'
	| 'sigh'
	| 'canLook'
	| 'pour';
export type PhoneMode = 'hold' | 'feed' | 'post' | 'mine' | 'msg' | 'reply' | 'bank' | 'miahold' | 'nofilter' | 'mom' | 'momtype' | 'momans' | 'mia' | 'miapost' | 'screentime' | 'chat' | 'bosschat';
export const MIA_PHONE: PhoneMode[] = ['bank', 'miahold', 'nofilter', 'bosschat']; // Mia holds the phone in these modes

export type Line = {
	kind: 'line';
	speaker: Speaker;
	text: string; // *word* = highlighted keyword
	emo?: Emotion; // speaker emotion
	other?: Emotion; // listener emotion
	shot?: Shot;
	action?: Action;
	step?: number; // shows step card 1..3
	memory?: boolean; // flashback colour grade
	extra?: number; // extra hold frames
	phone?: PhoneMode; // Leo holds phone; non-'hold' modes show the bank-app screen
	money?: number; // (EP2) money counter stage 1..3
	split?: boolean; // behind-the-scenes vs highlight-reel card
	frank?: number; // (EP3) Ray's story board
	machine?: number; // (EP4) flashback chrome machine: 1 = machine, 2 = + PAYMENT DUE tag
	pot?: number; // (EP5) flashback coffee pot: 1 = pouring into HOME cups, 2 = empty
	cards?: number; // (EP3) Ray's postcard wall: 1 = PARIS/ROME/LONDON, 2 = one card flips ('I miss home. I miss you.')
	book?: number; // (EP6) Leo's sketchbook: 2 = open page with the old school doodle (closed book sits on the counter all episode)
	drawing?: number; // (EP6) Leo's drawing of Ray: 1 = Leo shows it (card), 2 = pinned on the stall wall (stays to the end)
	fb?: number; // (EP9) Ray's factory flashback: 1 = TEAM LEAD: DAVE sign, 2 = + MACHINE HERO: RAY card. (EP8) Ray's first-day props: 1 = OPEN sign + tally board 'DAY 1: III', 2 = sign half-flips to CLOSED, stops, wobbles, 3 = sign back to OPEN + tally races DAY 10/20/30. (EP7) Ray's one-star review card: 1 = card, 2 = splits (TOO BITTER fixed stays, MUSTACHE crumples + floats off). (EP6) Ray's Polaroids: 1 = 'MY 1ST LATTE ART · AGE 46' (potato blob), 2 = + '6 MONTHS LATER' (heart). (EP5) 1 = pallet of orange bottles labelled LEMON, 2 = + 'x2,000' stamp. (EP4) Ray's flashback props: 1 = paper-cup tower grows + wobbles, 2 = machine steam + OUT OF ORDER, 3 = '5 DRINKS' chalkboard
	later?: boolean; // (EP9) 'ONE WEEK LATER' tag at the start of this line
	sputter?: boolean; // (EP9) Ray's coffee machine coughs steam and its lights go off (stays off)
	chat?: number; // (EP3/EP4) phone 'chat'/'bosschat': number of messages visible at the end of this line (see CHAT in Phone.tsx)
	em?: Partial<Record<Speaker, Emotion>>; // per-listener emotion overrides (3 characters)
};

export type Card = {kind: 'title' | 'quote' | 'end' | 'lapse'; frames: number}; // lapse = (EP6) 15-minute drawing time-lapse

// Creator sign-off in the director's REAL voice, played over the end card (human touch for YouTube).
// Audio: public/audio/host/host_signoff.mp3 (cleaned from the director's phone recording). Set to null to skip.
export const HOST: {file: string; text: string; seconds: number; delay: number} | null = {
	file: 'audio/host/host_signoff.mp3',
	text: "Thanks for watching *Coffee With Ray.* I'm the creator. Tell me *your story* in the comments.",
	seconds: 4.66,
	delay: 8, // frames after the end card starts
};
export const HOST_FRAMES = HOST ? Math.ceil(HOST.seconds * 30) : 0;
export type Item = Line | Card;

const L = (
	speaker: Speaker,
	text: string,
	o: Omit<Line, 'kind' | 'speaker' | 'text'> = {},
): Line => ({kind: 'line', speaker, text, ...o});

export const SCRIPT: Item[] = [
	// COLD OPEN
	L('leo', "Day one as team lead. Jake called me '*boss man*' in front of everyone.", {emo: 'surprised', other: 'smirk', shot: 'leo'}),
	L('mia', 'Was it nice or *rude?*', {emo: 'surprised', other: 'surprised', shot: 'mia'}),
	L('leo', "I don't *know!* That's the problem!", {emo: 'angry', other: 'smirk', shot: 'two'}),
	L('ray', "Define '*boss man.*'", {emo: 'smirk', other: 'sad', shot: 'ray', extra: 8}),
	{kind: 'title', frames: 105},
	// PROBLEM
	L('ray', 'Sit down. Drink your coffee. So. *Jake.*', {emo: 'smirk', other: 'sad', shot: 'wide', action: 'serve'}),
	L('leo', 'Jake, who took credit for my stock room. Now I give him his *schedule.*', {emo: 'smirk', other: 'serious', shot: 'leo'}),
	L('leo', 'Part of me wants to give him all the bad shifts. Just a *little.*', {emo: 'smirk', other: 'surprised', shot: 'two', action: 'sip'}),
	L('mia', '*Leo!*', {emo: 'surprised', other: 'smirk', shot: 'mia'}),
	L('leo', 'Only a *little!*', {emo: 'smirk', other: 'surprised', shot: 'leo'}),
	L('ray', 'And the *other* part?', {emo: 'serious', other: 'neutral', shot: 'ray', extra: 6}),
	L('leo', 'The other part wants to be his best friend, so he *likes* me.', {emo: 'sad', other: 'serious', shot: 'leo'}),
	L('ray', 'So one part wants payback. One part wants to be *liked.*', {emo: 'serious', other: 'sad', shot: 'two', action: 'explain'}),
	L('leo', '... When you say it like that, I sound like a *soap opera.*', {emo: 'sad', other: 'smirk', shot: 'leo', extra: 10}),
	// REALITY CHECK
	L('ray', "Here's the truth. Your team doesn't need a friend. They don't need a *judge.*", {emo: 'serious', other: 'neutral', shot: 'ray'}),
	L('ray', 'They need someone *fair.*', {emo: 'serious', other: 'surprised', shot: 'wide', action: 'explain', extra: 8}),
	L('mia', 'I learned that the hard way. I tried to be everyone\'s friend. Then *nobody listened.*', {emo: 'sad', other: 'serious', shot: 'mia'}),
	L('leo', 'So I have to be... the *bad guy?*', {emo: 'sad', other: 'serious', shot: 'leo'}),
	L('ray', 'No. Fair isn\'t bad. Fair is *safe.* Everyone knows the rules. Everyone gets the same.', {emo: 'serious', other: 'neutral', shot: 'two', action: 'explain', extra: 10}),
	// RAY'S STORY (flashback). fb: 1 = TEAM LEAD: DAVE sign, 2 = + MACHINE HERO: RAY card pinned under it
	L('ray', 'You remember Dave? From the *factory?*', {emo: 'serious', other: 'neutral', shot: 'ray', memory: true, fb: 1}),
	L('leo', 'Dave who got *your* job? Dave who sold you the coffee machine?', {emo: 'surprised', other: 'serious', shot: 'leo', fb: 1}),
	L('ray', 'Same Dave. After he became team lead, I was angry. I waited for him to *fail.*', {emo: 'sad', other: 'surprised', shot: 'ray', memory: true, fb: 1}),
	L('ray', 'But on his first day, Dave called a meeting. He *said:*', {emo: 'serious', other: 'surprised', shot: 'ray', memory: true, fb: 1}),
	L('ray', "'Ray fixes every machine in this building. From now on, *everyone knows it.*'", {emo: 'happy', other: 'surprised', shot: 'ray', memory: true, fb: 2, extra: 6}),
	L('mia', 'Wait. He gave you *credit?*', {emo: 'surprised', other: 'happy', shot: 'mia', fb: 2}),
	L('ray', 'In front of everyone. The thing I never did for myself... *he* did for me.', {emo: 'happy', other: 'surprised', shot: 'ray', memory: true, fb: 2, extra: 6}),
	L('leo', '... So Dave was a *good* boss?', {emo: 'neutral', other: 'happy', shot: 'leo', fb: 2}),
	L('ray', "Dave was a *fair* boss. And that's why I still answer when his machine breaks.", {emo: 'smirk', other: 'happy', shot: 'wide', memory: true, fb: 2, extra: 10}),
	// PRACTICAL STEPS
	L('leo', 'Okay. Fair. But *how?* Jake makes it hard.', {emo: 'neutral', other: 'smirk', shot: 'leo'}),
	L('ray', '*Three* things.', {emo: 'smirk', other: 'surprised', shot: 'two', action: 'explain'}),
	L('ray', 'One. Talk one-on-one, early. This week, sit with Jake. Ten minutes. Ask what he\'s *good at.*', {emo: 'serious', other: 'neutral', shot: 'ray', step: 1}),
	L('leo', "What if he says '*everything*'?", {emo: 'smirk', other: 'serious', shot: 'leo', step: 1}),
	L('ray', 'Then ask what he *likes.* People tell the truth about what they like.', {emo: 'smirk', other: 'surprised', shot: 'ray', step: 1, extra: 6}),
	L('ray', 'Two. Same rules for everyone. Same shift rotation. Write it down. Put it on the *wall.*', {emo: 'serious', other: 'neutral', shot: 'ray', action: 'explain', step: 2}),
	L('mia', 'Then nobody can say you have favorites. Not even *you.*', {emo: 'smirk', other: 'surprised', shot: 'mia', step: 2, extra: 6}),
	L('ray', 'Three. Give credit out loud. When someone does good work, say it. In front of the *team.*', {emo: 'serious', other: 'neutral', shot: 'ray', action: 'explain', step: 3}),
	L('leo', 'Even... *Jake?*', {emo: 'surprised', other: 'serious', shot: 'leo', step: 3}),
	L('ray', '*Especially* Jake.', {emo: 'smirk', other: 'surprised', shot: 'two', step: 3, extra: 12}),
	// EMOTIONAL TURN (one week later)
	L('leo', "So I talked to Jake. Turns out he's *amazing* with customers. Angry customers leave smiling.", {emo: 'happy', other: 'surprised', shot: 'leo', later: true}),
	L('mia', 'And the *stock room?*', {emo: 'neutral', other: 'happy', shot: 'mia'}),
	L('leo', "He can't stand the stock room. That's why he left early that day. He felt *useless* back there.", {emo: 'neutral', other: 'surprised', shot: 'leo'}),
	L('ray', 'So you two *are...*', {emo: 'smirk', other: 'neutral', shot: 'ray', extra: 4}),
	L('leo', 'The perfect team. I fix things. He talks to *people.*', {emo: 'happy', other: 'happy', shot: 'two'}),
	L('leo', "Yesterday, in the meeting, I said: 'Jake turned three complaints into *thank-yous* this week.'", {emo: 'happy', other: 'happy', shot: 'leo'}),
	L('leo', "And Jake said: 'Leo set up the stock room. That's why we find everything.' In front of *everyone.*", {emo: 'surprised', other: 'happy', shot: 'leo', extra: 6}),
	L('mia', "Okay. I'm crying a *little.*", {emo: 'sad', other: 'happy', shot: 'mia', em: {leo: 'happy', ray: 'happy'}}),
	L('ray', 'Credit given is credit *returned.*', {emo: 'happy', other: 'happy', shot: 'pair', extra: 10}),
	// ENDING CALLBACK
	L('leo', 'Ray... I think I just did a *Dave.*', {emo: 'surprised', other: 'happy', shot: 'leo'}),
	L('ray', "You did a Dave. I'm proud of you, *kid.*", {emo: 'happy', other: 'surprised', shot: 'ray', extra: 6}),
	L('leo', "You've never said that *before.*", {emo: 'surprised', other: 'happy', shot: 'leo'}),
	L('ray', "You've never been *fair* to Jake before.", {emo: 'smirk', other: 'happy', shot: 'wide', extra: 14}),
	{kind: 'quote', frames: 165},
	// OUTRO (Ray's coffee machine sputters, steam puff, its light goes off)
	L('ray', '... No. No, no, *no.*', {emo: 'surprised', other: 'surprised', shot: 'wide', sputter: true, extra: 6}),
	L('leo', 'Ray? Is the machine *okay?*', {emo: 'surprised', other: 'surprised', shot: 'leo'}),
	L('ray', "Sit down. That's... a whole other *problem.*", {emo: 'sad', other: 'surprised', shot: 'ray', extra: 8}),
	L('mia', 'Ever had to lead a friend? Tell us how it went in the *comments.*', {emo: 'happy', other: 'happy', shot: 'mia', action: 'toCamera', extra: 12}),
	{kind: 'end', frames: Math.max(150, 8 + Math.ceil(4.66 * 30) + 30)},
];

export type Timed = Item & {start: number; dur: number; speech: number; li: number};

const GAP = 9; // frames of silence after each line

export const wordCount = (t: string) =>
	t.replace(/[*.]/g, ' ').trim().split(/\s+/).filter(Boolean).length;

export const lineSpeechFrames = (l: Line) => {
	const words = wordCount(l.text);
	const pauses = (l.text.match(/\.\.\.|[.!?]\s/g) || []).length;
	return Math.max(30, Math.round((words / (l.speaker === 'sms' ? 2.2 : 2.6)) * FPS) + pauses * 6); // sms = reading time
};

export const TIMELINE: Timed[] = (() => {
	let t = 0;
	let li = 0;
	const out: Timed[] = [];
	const vd = (VOICE as {dur: Record<string, number>}).dur;
	for (const it of SCRIPT) {
		if (it.kind === 'line') {
			const real = vd[String(li)];
			const speech = real ? Math.ceil(real * FPS) : lineSpeechFrames(it);
			const dur = speech + GAP + (it.extra ?? 0) + 4;
			out.push({...it, start: t, dur, speech, li});
			li++;
			t += dur;
		} else {
			out.push({...it, start: t, dur: it.frames, speech: 0, li: -1});
			t += it.frames;
		}
	}
	return out;
})();

export const TOTAL_FRAMES =
	TIMELINE[TIMELINE.length - 1].start + TIMELINE[TIMELINE.length - 1].dur;

export const itemAt = (frame: number): {item: Timed; index: number} => {
	for (let i = 0; i < TIMELINE.length; i++) {
		const it = TIMELINE[i];
		if (frame >= it.start && frame < it.start + it.dur) return {item: it, index: i};
	}
	return {item: TIMELINE[TIMELINE.length - 1], index: TIMELINE.length - 1};
};

// last line (at or before index) — used during cards to keep the 3D scene stable
export const lastLineBefore = (index: number): (Timed & Line) | null => {
	for (let i = index; i >= 0; i--) {
		const it = TIMELINE[i];
		if (it.kind === 'line') return it as Timed & Line;
	}
	return null;
};

// most recent emotion per character up to index
export const emotionOf = (who: Speaker, index: number): Emotion => {
	for (let i = index; i >= 0; i--) {
		const it = TIMELINE[i];
		if (it.kind !== 'line') continue;
		if (it.speaker === who && it.emo) return it.emo;
		if (it.speaker !== who && it.em?.[who]) return it.em[who]!;
		if (it.speaker !== who && it.other) return it.other;
	}
	return 'neutral';
};

// first frame at which an action happened (for persistent props)
export const firstActionFrame = (a: Action) => {
	const it = TIMELINE.find((x) => x.kind === 'line' && x.action === a);
	return it ? it.start : Infinity;
};
