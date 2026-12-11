// Episode 6 script + timing. Everything in the video is driven from this file.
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
	fb?: number; // (EP6) Ray's Polaroids: 1 = 'MY 1ST LATTE ART · AGE 46' (potato blob), 2 = + '6 MONTHS LATER' (heart). (EP5) 1 = pallet of orange bottles labelled LEMON, 2 = + 'x2,000' stamp. (EP4) Ray's flashback props: 1 = paper-cup tower grows + wobbles, 2 = machine steam + OUT OF ORDER, 3 = '5 DRINKS' chalkboard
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
	L('leo', "I'm twenty-six. Kids on the internet draw better than me. They're *twelve.*", {emo: 'sad', other: 'neutral', shot: 'leo'}),
	L('ray', "Then you're fourteen years of practice *behind* a twelve-year-old.", {emo: 'smirk', other: 'sad', shot: 'ray', extra: 6}),
	L('leo', "Ray, that's not *helping.*", {emo: 'angry', other: 'smirk', shot: 'two'}),
	L('ray', "I wasn't *done.*", {emo: 'smirk', other: 'surprised', shot: 'ray', extra: 12}),
	{kind: 'title', frames: 105},
	// PROBLEM
	L('ray', 'Sit down. Drink your coffee. Show me the *book.*', {emo: 'smirk', other: 'sad', shot: 'wide', action: 'serve'}),
	L('leo', "No. It's embarrassing. The last drawing is from *school.*", {emo: 'sad', other: 'smirk', shot: 'leo'}),
	L('ray', '*Leo.*', {emo: 'serious', other: 'sad', shot: 'ray', extra: 8}),
	L('leo', "... Fine. That's a dragon. Or a dog. I don't *remember.*", {emo: 'sad', other: 'serious', shot: 'leo', book: 2}),
	L('ray', 'It has *spirit.*', {emo: 'smirk', other: 'surprised', shot: 'ray', book: 2, extra: 8}),
	L('leo', "Everyone my age already has a career. If I start now, I'm *so* late.", {emo: 'sad', other: 'serious', shot: 'leo'}),
	L('ray', "Define '*late.*'", {emo: 'smirk', other: 'sad', shot: 'ray', extra: 6}),
	L('leo', "Like... everyone else is at the finish line, and I'm still tying my *shoes.*", {emo: 'sad', other: 'serious', shot: 'two', extra: 12}),
	// REALITY CHECK
	L('ray', "Here's the thing. There's no *finish line.* There's no race.", {emo: 'serious', other: 'surprised', shot: 'ray'}),
	L('ray', "Five years will pass anyway. You'll be thirty-one *either way.*", {emo: 'serious', other: 'neutral', shot: 'two', action: 'explain'}),
	L('leo', '... Wow. *Okay.*', {emo: 'surprised', other: 'serious', shot: 'leo', extra: 6}),
	L('ray', 'The only question is: thirty-one with five years of drawing, or thirty-one *still wondering.*', {emo: 'serious', other: 'sad', shot: 'ray', extra: 8}),
	L('leo', "Okay... but hear me out. What if I'm just *bad?*", {emo: 'sad', other: 'serious', shot: 'leo'}),
	L('ray', 'You will be. At first. *Everyone* is.', {emo: 'smirk', other: 'surprised', shot: 'two', extra: 12}),
	// RAY'S STORY (flashback). fb: 1 = Polaroid 'MY 1ST LATTE ART · AGE 46' (potato blob), 2 = + '6 MONTHS LATER' heart
	L('ray', 'You know how old I was when I made my first coffee *as a job?*', {emo: 'smirk', other: 'neutral', shot: 'ray', memory: true}),
	L('leo', 'Like... *twenty?*', {emo: 'neutral', other: 'smirk', shot: 'leo'}),
	L('ray', '*Forty-six.*', {emo: 'smirk', other: 'neutral', shot: 'ray', memory: true, extra: 6}),
	L('leo', '*Forty-six?!*', {emo: 'surprised', other: 'smirk', shot: 'leo', extra: 6}),
	L('ray', 'After the factory closed, I took a barista class. Everyone else was *nineteen.*', {emo: 'serious', other: 'surprised', shot: 'ray', memory: true, fb: 1}),
	L('leo', 'What is that? A *potato?*', {emo: 'surprised', other: 'serious', shot: 'leo', fb: 1}),
	L('ray', 'It was supposed to be a *heart.*', {emo: 'sad', other: 'smirk', shot: 'ray', memory: true, fb: 1, extra: 6}),
	L('leo', "Ray, that's a *potato.*", {emo: 'smirk', other: 'sad', shot: 'leo', fb: 1, extra: 6}),
	L('ray', 'The teacher said the same thing. I went home and practiced. Every night. Two hundred *cups.*', {emo: 'serious', other: 'surprised', shot: 'ray', memory: true, fb: 1}),
	L('ray', 'Six months later, it was a heart. Nobody asks how old I was. They just drink the *coffee.*', {emo: 'happy', other: 'surprised', shot: 'ray', memory: true, fb: 2, extra: 12}),
	// PRACTICAL STEPS
	L('leo', 'So how do I start? I have no time. Remember? *Shifts.*', {emo: 'sad', other: 'serious', shot: 'leo'}),
	L('ray', '*Three* things.', {emo: 'smirk', other: 'surprised', shot: 'two', action: 'explain'}),
	L('ray', "One. Fifteen minutes a day. That's it. On the bus, on your break, before *bed.*", {emo: 'serious', other: 'neutral', shot: 'ray', step: 1}),
	L('leo', "Fifteen minutes? That's *nothing.*", {emo: 'smirk', other: 'serious', shot: 'leo', step: 1}),
	L('ray', "Fifteen minutes every day is *ninety hours* a year. That's not nothing.", {emo: 'smirk', other: 'surprised', shot: 'two', step: 1, extra: 6}),
	L('ray', 'Two. Start ugly. Your first hundred drawings are *supposed* to be potatoes.', {emo: 'serious', other: 'neutral', shot: 'ray', action: 'explain', step: 2}),
	L('leo', "So I'm *allowed* to be bad?", {emo: 'surprised', other: 'smirk', shot: 'leo', step: 2}),
	L('ray', "You're *required* to be bad. That's how good starts.", {emo: 'smirk', other: 'happy', shot: 'two', step: 2, extra: 6}),
	L('ray', 'Three. Every week, show one drawing to *one person.*', {emo: 'serious', other: 'neutral', shot: 'ray', action: 'explain', step: 3}),
	L('leo', '*Who?*', {emo: 'surprised', other: 'serious', shot: 'leo', step: 3}),
	L('ray', 'The coffee *wizard.*', {emo: 'smirk', other: 'surprised', shot: 'ray', step: 3, extra: 6}),
	L('leo', 'Mia called you that *one* time.', {emo: 'smirk', other: 'smirk', shot: 'leo', step: 3}),
	L('ray', "And I'll never let it *go.*", {emo: 'smirk', other: 'happy', shot: 'two', step: 3, extra: 10}),
	// EMOTIONAL TURN
	L('leo', "Ray... why did you start at forty-six? Weren't you *scared?*", {emo: 'sad', other: 'serious', shot: 'leo', extra: 6}),
	L('ray', 'Terrified. But I was more scared of being sixty and *never trying.*', {emo: 'serious', other: 'sad', shot: 'ray'}),
	L('ray', "Being a beginner is uncomfortable. Being a '*maybe someday*' forever is worse.", {emo: 'serious', other: 'sad', shot: 'two'}),
	L('leo', "... I always said '*someday.*'", {emo: 'sad', other: 'happy', shot: 'leo', extra: 8}),
	L('ray', "Today is a day. Look. It's *right here.*", {emo: 'happy', other: 'sad', shot: 'ray', extra: 10}),
	// ENDING CALLBACK
	L('leo', 'Okay. Fifteen minutes. Starting *now.*', {emo: 'happy', other: 'happy', shot: 'two', extra: 6}),
	{kind: 'lapse', frames: 90},
	L('leo', "Done. Drawing number one. It's *you.*", {emo: 'happy', other: 'surprised', shot: 'leo', drawing: 1}),
	L('ray', 'My mustache is not that *big.*', {emo: 'serious', other: 'smirk', shot: 'ray', drawing: 1, extra: 6}),
	L('leo', "It's *art,* Ray.", {emo: 'smirk', other: 'serious', shot: 'leo', drawing: 1, extra: 6}),
	L('ray', '... Pin it on the *wall.*', {emo: 'happy', other: 'happy', shot: 'wide', drawing: 2, extra: 14}),
	{kind: 'quote', frames: 165},
	// OUTRO (Mia's text on Leo's phone)
	L('leo', "It's Mia. 'Post it!! People will *love* it.'", {emo: 'surprised', other: 'smirk', shot: 'leo', phone: 'chat', chat: 1, extra: 6}),
	L('leo', 'Post it? Online? Where *everyone* can see it?', {emo: 'surprised', other: 'smirk', shot: 'two'}),
	L('ray', "Sit down. That's next time's *coffee.*", {emo: 'smirk', other: 'surprised', shot: 'ray', extra: 8}),
	L('ray', 'What dream did you put on the shelf? Tell us in the *comments.*', {emo: 'happy', other: 'happy', shot: 'ray', action: 'toCamera', extra: 12}),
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
