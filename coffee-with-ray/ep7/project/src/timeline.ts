// Episode 7 script + timing. Everything in the video is driven from this file.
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
export type PhoneMode = 'hold' | 'drawpost' | 'feed' | 'post' | 'mine' | 'msg' | 'reply' | 'bank' | 'miahold' | 'nofilter' | 'mom' | 'momtype' | 'momans' | 'mia' | 'miapost' | 'screentime' | 'chat' | 'bosschat';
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
	post?: number; // (EP7) Leo's drawing post (phone 'drawpost'): 1 = 40 likes + comments ('potato' one lights up), 2 = 41 likes + new kind comments
	fb?: number; // (EP7) Ray's one-star review card: 1 = card, 2 = splits (TOO BITTER fixed stays, MUSTACHE crumples + floats off). (EP6) Ray's Polaroids: 1 = 'MY 1ST LATTE ART · AGE 46' (potato blob), 2 = + '6 MONTHS LATER' (heart). (EP5) 1 = pallet of orange bottles labelled LEMON, 2 = + 'x2,000' stamp. (EP4) Ray's flashback props: 1 = paper-cup tower grows + wobbles, 2 = machine steam + OUT OF ORDER, 3 = '5 DRINKS' chalkboard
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
	// COLD OPEN (Leo's drawing post on his phone: 40 likes, one 'potato' comment)
	L('leo', 'I posted my drawing. Forty people liked it. One person said it looks like a *potato.*', {emo: 'sad', other: 'neutral', shot: 'leo', phone: 'drawpost', post: 1}),
	L('ray', '... Which one do you *remember?*', {emo: 'smirk', other: 'sad', shot: 'ray', extra: 6}),
	L('leo', 'The *potato.*', {emo: 'sad', other: 'smirk', shot: 'two', extra: 12}),
	{kind: 'title', frames: 105},
	// PROBLEM
	L('ray', 'Sit down. Drink your coffee. Mia, *you too.*', {emo: 'smirk', other: 'sad', shot: 'wide', action: 'serve'}),
	L('mia', 'I told him to post it! It\'s *good!*', {emo: 'happy', other: 'smirk', shot: 'mia'}),
	L('leo', "'Cute!' 'Love the mustache!' 'Keep going!' ... and 'lol, looks like a *potato.*'", {emo: 'sad', other: 'neutral', shot: 'leo', phone: 'drawpost', post: 1}),
	L('leo', 'Forty nice comments. One mean one. And my brain only plays the *mean* one. On repeat.', {emo: 'sad', other: 'serious', shot: 'two'}),
	L('mia', 'Same. I once got one bad review at work. I thought about it for a *month.*', {emo: 'sad', other: 'surprised', shot: 'mia'}),
	L('ray', "Define '*a month.*'", {emo: 'smirk', other: 'sad', shot: 'pair', extra: 6}),
	L('mia', '... Okay, *three* months.', {emo: 'smirk', other: 'smirk', shot: 'mia', extra: 6}),
	L('leo', "I'm so done. Maybe I should *delete* it.", {emo: 'sad', other: 'serious', shot: 'leo', extra: 10}),
	// REALITY CHECK
	L('ray', 'Your brain is built to notice danger. A mean comment *feels* like danger.', {emo: 'serious', other: 'surprised', shot: 'ray'}),
	L('ray', "But it's not a lion. It's a stranger who was *bored* for eight seconds.", {emo: 'smirk', other: 'surprised', shot: 'wide', action: 'explain'}),
	L('mia', '*Eight* seconds?', {emo: 'surprised', other: 'smirk', shot: 'mia'}),
	L('ray', "That's how long it took him to type it. And you gave him *three days.*", {emo: 'serious', other: 'sad', shot: 'two', extra: 8}),
	L('leo', "Okay... but hear me out. What if he's *right?*", {emo: 'sad', other: 'serious', shot: 'leo'}),
	L('ray', "Good question. Sometimes they are. Let's *check.*", {emo: 'smirk', other: 'surprised', shot: 'ray', extra: 10}),
	// RAY'S STORY (flashback). fb: 1 = one-star review card, 2 = card splits: TOO BITTER (fixed) stays, MUSTACHE crumples + floats off
	L('ray', 'My first month with this stall, I got a *review.*', {emo: 'serious', other: 'neutral', shot: 'ray', memory: true, fb: 1}),
	L('mia', '*Ouch.*', {emo: 'surprised', other: 'serious', shot: 'mia', fb: 1, extra: 4}),
	L('leo', 'What does the mustache have to do with *coffee?*', {emo: 'surprised', other: 'serious', shot: 'leo', fb: 1}),
	L('ray', '*Exactly.* That part was noise.', {emo: 'smirk', other: 'surprised', shot: 'ray', memory: true, fb: 1, extra: 6}),
	L('ray', "But 'tastes like an old boot'? I tasted it. He was right. Too *bitter.*", {emo: 'serious', other: 'surprised', shot: 'ray', memory: true, fb: 1}),
	L('ray', 'So I changed the beans. Took the useful part. Threw away the *rest.*', {emo: 'serious', other: 'neutral', shot: 'wide', memory: true, fb: 2, action: 'explain'}),
	L('ray', 'Now the coffee is good. And the mustache *stayed.*', {emo: 'happy', other: 'happy', shot: 'ray', memory: true, fb: 2, extra: 12}),
	// PRACTICAL STEPS
	L('mia', 'So how do you tell the difference? Feedback or *noise?*', {emo: 'neutral', other: 'serious', shot: 'mia'}),
	L('ray', '*Three* things.', {emo: 'smirk', other: 'surprised', shot: 'pair', action: 'explain'}),
	L('ray', 'One. Ask two questions. Is it true? Is it useful? If both are no, it\'s *noise.*', {emo: 'serious', other: 'neutral', shot: 'ray', step: 1}),
	L('leo', "'Looks like a potato.' True? ... A little. Useful? No. He didn't say *why.*", {emo: 'smirk', other: 'serious', shot: 'leo', step: 1}),
	L('ray', 'Then file it under *noise.*', {emo: 'smirk', other: 'happy', shot: 'two', step: 1, extra: 6}),
	L('ray', 'Two. Screenshot the kind comments. Keep them in *one folder.*', {emo: 'serious', other: 'neutral', shot: 'ray', action: 'explain', step: 2}),
	L('mia', "That's so cute. Like a *happy file.*", {emo: 'happy', other: 'smirk', shot: 'mia', step: 2}),
	L('ray', 'On bad days, read the folder. Not the *noise.*', {emo: 'smirk', other: 'happy', shot: 'pair', step: 2, extra: 6}),
	L('ray', "Three. Don't argue in the comments. Answer with your *next drawing.*", {emo: 'serious', other: 'neutral', shot: 'ray', action: 'explain', step: 3}),
	L('leo', 'So I just... keep *posting?*', {emo: 'surprised', other: 'serious', shot: 'leo', step: 3}),
	L('ray', 'Every drawing is a better answer than any *reply.*', {emo: 'smirk', other: 'happy', shot: 'two', step: 3, extra: 10}),
	// EMOTIONAL TURN
	L('mia', 'Leo... can I tell you something? I almost didn\'t post my "starting over" photo last month. Because of *one person.*', {emo: 'sad', other: 'surprised', shot: 'mia'}),
	L('leo', '*Who?*', {emo: 'surprised', other: 'sad', shot: 'leo', extra: 6}),
	L('mia', 'Me. The mean voice is usually *me.*', {emo: 'sad', other: 'sad', shot: 'mia', extra: 8}),
	L('ray', "That's the loudest critic. And the one you can actually *talk back to.*", {emo: 'serious', other: 'sad', shot: 'pair'}),
	L('leo', '... Yeah. The potato guy just said what I already *think.*', {emo: 'sad', other: 'serious', shot: 'leo', extra: 8}),
	L('ray', 'Then start saying something *new* to yourself.', {emo: 'happy', other: 'sad', shot: 'ray', extra: 10}),
	// ENDING CALLBACK (post: 2 = 41 likes + new comments)
	L('leo', "'Keep going!' 'Do Ray's coffee machine *next!*'", {emo: 'happy', other: 'happy', shot: 'leo', phone: 'drawpost', post: 2}),
	L('leo', 'Wait... *forty-one* likes now. Somebody new.', {emo: 'surprised', other: 'smirk', shot: 'leo', phone: 'drawpost', post: 2}),
	L('mia', "That's me. I liked it twice. It only counts *once.*", {emo: 'happy', other: 'surprised', shot: 'mia', phone: 'miahold', extra: 6}),
	L('ray', 'Look at you. Drawing number *two* tonight?', {emo: 'happy', other: 'happy', shot: 'two'}),
	L('leo', 'Drawing number two. The coffee machine. No *mustache.*', {emo: 'happy', other: 'smirk', shot: 'wide', extra: 14}),
	{kind: 'quote', frames: 165},
	// OUTRO (manager's text on Leo's phone)
	L('leo', "It's my manager. 'Can we talk tomorrow? It's about a *new role.*'", {emo: 'surprised', other: 'smirk', shot: 'leo', phone: 'chat', chat: 1, extra: 6}),
	L('leo', 'Ray... is that good or *bad?*', {emo: 'surprised', other: 'smirk', shot: 'two'}),
	L('ray', "Sit down. That's a whole other *coffee.*", {emo: 'smirk', other: 'surprised', shot: 'ray', extra: 8}),
	L('mia', 'How do you handle mean comments? Tell us in the comments. The *kind* ones.', {emo: 'happy', other: 'happy', shot: 'mia', action: 'toCamera', extra: 12}),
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
