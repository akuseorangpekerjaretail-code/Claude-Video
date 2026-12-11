// Episode 3 script + timing. Everything in the video is driven from this file.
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
export type PhoneMode = 'hold' | 'feed' | 'post' | 'mine' | 'msg' | 'reply' | 'bank' | 'miahold' | 'nofilter' | 'mom' | 'momtype' | 'momans' | 'mia' | 'miapost' | 'screentime' | 'chat';
export const MIA_PHONE: PhoneMode[] = ['bank', 'miahold', 'nofilter']; // Mia holds the phone in these modes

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
	chat?: number; // (EP3) phone 'chat': number of messages visible at the end of this line (see CHAT in Phone.tsx)
	em?: Partial<Record<Speaker, Emotion>>; // per-listener emotion overrides (3 characters)
};

export type Card = {kind: 'title' | 'quote' | 'end'; frames: number};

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
	L('leo', 'Mia got promoted. Jake got engaged. My cousin is in *Bali.*', {emo: 'tired', other: 'neutral', shot: 'leo', phone: 'hold'}),
	L('leo', 'I got a free *cookie* at work.', {emo: 'sad', shot: 'leo', phone: 'hold'}),
	L('ray', 'Was it a *good* cookie?', {emo: 'smirk', other: 'surprised', shot: 'ray', extra: 10}),
	L('leo', '... It was a *great* cookie.', {emo: 'smirk', other: 'smirk', shot: 'two', extra: 12}),
	{kind: 'title', frames: 105},
	// PROBLEM
	L('ray', "Sit down. Drink your coffee. Who's *Mia?*", {emo: 'neutral', other: 'tired', shot: 'two', action: 'serve'}),
	L('leo', "We went to school together. Now she's a *manager.* Look.", {emo: 'sad', shot: 'leo', phone: 'miapost'}),
	L('leo', "Everyone's winning. I'm stuck on *level one.*", {emo: 'sad', shot: 'leo', phone: 'miapost'}),
	L('ray', 'How long did you look at your phone *tonight?*', {emo: 'serious', other: 'surprised', shot: 'ray'}),
	L('leo', 'Like... *ten minutes.*', {emo: 'neutral', shot: 'leo', phone: 'hold'}),
	L('ray', "Define '*ten.*'", {emo: 'smirk', other: 'surprised', shot: 'leo', phone: 'screentime', extra: 10}),
	L('leo', 'Okay, the phone is *lying.*', {emo: 'smirk', other: 'smirk', shot: 'leo', phone: 'screentime', extra: 10}),
	// REALITY CHECK
	L('ray', "You know what that phone shows you? Everyone's *best five seconds.*", {emo: 'serious', other: 'neutral', shot: 'two', action: 'explain'}),
	L('ray', 'And you compare it to your *whole day.* Tired face. Cold noodles. Bus at midnight.', {emo: 'serious', shot: 'ray'}),
	L('leo', "So they're *lying?*", {emo: 'surprised', shot: 'leo'}),
	L('ray', 'Not lying. *Editing.* Nobody posts the boring parts.', {emo: 'smirk', other: 'neutral', shot: 'ray', extra: 8}),
	L('leo', "Okay... but hear me out. Mia's life really looks *perfect.*", {emo: 'tired', shot: 'leo'}),
	L('ray', "So did my *brother's.*", {emo: 'serious', other: 'surprised', shot: 'two', extra: 12}),
	// RAY'S STORY (flashback)
	L('ray', 'My little brother Tommy moved abroad when I was *thirty.*', {emo: 'serious', other: 'neutral', shot: 'two', memory: true}),
	L('ray', 'Every month, a postcard. Big cities. *Big smiles.*', {emo: 'happy', shot: 'two', memory: true, cards: 1}),
	L('ray', 'Me? Factory floor. Same lunch box. *Same bus.*', {emo: 'tired', shot: 'ray', memory: true, cards: 1}),
	L('leo', 'Bro, that would make me so *jealous.*', {emo: 'surprised', shot: 'leo', cards: 1}),
	L('ray', "It did. For *five years,* I didn't even write back.", {emo: 'sad', other: 'surprised', shot: 'two', memory: true, cards: 1}),
	L('ray', 'Then he came home for a visit. And he *said...*', {emo: 'serious', other: 'neutral', shot: 'two', memory: true, cards: 1, extra: 6}),
	L('ray', "'I was lonely every single day. The postcards were the *only good part.*'", {emo: 'sad', other: 'surprised', shot: 'two', memory: true, cards: 2, extra: 8}),
	L('leo', '*... Oh.*', {emo: 'sad', other: 'sad', shot: 'two', action: 'sip', cards: 2, extra: 18}),
	L('ray', 'I was jealous of a *picture.* He was jealous of my *Sunday dinners.*', {emo: 'serious', other: 'sad', shot: 'ray', extra: 12}),
	// PRACTICAL STEPS
	L('leo', 'So how do I stop *feeling like this?*', {emo: 'tired', other: 'smirk', shot: 'leo'}),
	L('ray', '*Three things.*', {emo: 'smirk', other: 'surprised', shot: 'two', action: 'explain'}),
	L('ray', "One. Only compare you to *last year's you.*", {emo: 'serious', other: 'neutral', shot: 'ray', step: 1}),
	L('leo', "Last year I couldn't even fix a shelf. Now I fixed the whole *stock room.*", {emo: 'happy', shot: 'leo', step: 1}),
	L('ray', "See? You're winning. Just in a *quiet game.*", {emo: 'smirk', shot: 'ray', step: 1, extra: 6}),
	L('ray', "Two. If someone's posts make you feel small, *mute* them for a while.", {emo: 'serious', other: 'neutral', shot: 'two', action: 'explain', step: 2}),
	L('leo', "Mute? That's not *mean?*", {emo: 'surprised', shot: 'leo', step: 2}),
	L('ray', "Muting is not mean. It's *protecting your peace.* They won't even know.", {emo: 'smirk', shot: 'ray', step: 2, extra: 8}),
	L('ray', "Three. Stop watching people's lives. *Talk* to one.", {emo: 'serious', other: 'neutral', shot: 'ray', action: 'explain', step: 3}),
	L('leo', 'Like... text Mia? Not just *like* her post?', {emo: 'surprised', shot: 'leo', step: 3}),
	L('ray', "Ask her how she's *really* doing.", {emo: 'serious', other: 'neutral', shot: 'two', step: 3, extra: 8}),
	// EMOTIONAL TURN (Mia's texts are silent: speaker 'sms')
	L('leo', 'Congrats on the promotion! How are you *really* doing?', {emo: 'neutral', other: 'neutral', shot: 'leo', phone: 'chat', chat: 1}),
	L('sms', 'Honestly? Working till *midnight* every day. I eat lunch alone at my desk.', {other: 'surprised', shot: 'leo', phone: 'chat', chat: 2, extra: 12}),
	L('sms', "Everyone thinks I'm doing great. I'm *so tired,* Leo.", {other: 'sad', shot: 'leo', phone: 'chat', chat: 3, extra: 12}),
	L('leo', "Ray... she's not winning. She's just *posting.*", {emo: 'sad', other: 'serious', shot: 'two', phone: 'hold'}),
	L('ray', 'Now you see the *behind-the-scenes.*', {emo: 'serious', other: 'sad', shot: 'ray', extra: 10}),
	// ENDING CALLBACK
	L('leo', "Come to Ray's coffee stall. Best cookie in town is my work's free one, but the *coffee is good.*", {emo: 'happy', other: 'neutral', shot: 'leo', phone: 'chat', chat: 4}),
	L('ray', 'Hey. My coffee is *better* than good.', {emo: 'smirk', other: 'smirk', shot: 'ray', extra: 8}),
	L('leo', 'Phone down. Screen time: *zero more minutes* tonight.', {emo: 'happy', other: 'happy', shot: 'two'}),
	L('ray', 'Look at you. *Compare you to you.*', {emo: 'happy', other: 'happy', shot: 'two', extra: 14}),
	{kind: 'quote', frames: 165},
	// OUTRO
	L('sms', 'Can I come to the stall *tomorrow?*', {other: 'surprised', shot: 'leo', phone: 'chat', chat: 5, extra: 14}),
	L('leo', "Ray... we're getting a *new customer.*", {emo: 'happy', other: 'smirk', shot: 'two'}),
	L('ray', 'Sit her down. *Coffee first.* Problems second.', {emo: 'smirk', other: 'happy', shot: 'two', extra: 12}),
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
