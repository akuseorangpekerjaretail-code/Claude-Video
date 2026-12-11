// Episode 4 script + timing. Everything in the video is driven from this file.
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
	fb?: number; // (EP4) Ray's flashback props: 1 = paper-cup tower grows + wobbles, 2 = machine steam + OUT OF ORDER, 3 = '5 DRINKS' chalkboard
	chat?: number; // (EP3/EP4) phone 'chat'/'bosschat': number of messages visible at the end of this line (see CHAT in Phone.tsx)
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
	// COLD OPEN (Mia is already at the stall, first time in person)
	L('mia', 'My boss asked me to do one more report. I said *yes.*', {emo: 'tired', other: 'neutral', em: {leo: 'tired'}, shot: 'mia'}),
	L('mia', 'Then my team asked me to cover a shift. I said *yes.*', {emo: 'tired', shot: 'mia'}),
	L('ray', 'And what did *you* ask for?', {emo: 'smirk', other: 'surprised', shot: 'pair', extra: 10}),
	L('mia', '... A *coffee?*', {emo: 'smirk', other: 'smirk', shot: 'wide', extra: 12}),
	{kind: 'title', frames: 105},
	// PROBLEM
	L('ray', 'Sit down. Drink your coffee. You must be *Mia.*', {emo: 'happy', other: 'happy', em: {leo: 'tired'}, shot: 'wide', action: 'serve'}),
	L('mia', "Hi! Leo says you're the *coffee wizard.*", {emo: 'happy', other: 'surprised', shot: 'mia'}),
	L('leo', "I said '*coffee guy.*' She upgraded you.", {emo: 'smirk', other: 'smirk', shot: 'leo'}),
	L('ray', 'I accept the *upgrade.*', {emo: 'smirk', other: 'happy', shot: 'ray', extra: 8}),
	L('mia', "So... I'm a new manager. And I say yes to *everything.*", {emo: 'neutral', other: 'neutral', shot: 'mia'}),
	L('mia', "Extra reports. Weekend calls. Helping a friend move. Planning my cousin's *party.*", {emo: 'tired', shot: 'mia'}),
	L('leo', 'She also said yes to coming here at *ten p.m.*', {emo: 'smirk', other: 'surprised', shot: 'leo'}),
	L('mia', 'I *wanted* this one!', {emo: 'happy', other: 'smirk', shot: 'mia', extra: 6}),
	L('ray', 'When was the last yes you gave *yourself?*', {emo: 'serious', other: 'surprised', shot: 'pair'}),
	L('mia', "Define '*yourself.*'", {emo: 'smirk', other: 'surprised', shot: 'mia', extra: 8}),
	L('leo', 'Whoa. She stole your *line.*', {emo: 'surprised', other: 'smirk', shot: 'leo'}),
	L('ray', '... *I like her.*', {emo: 'smirk', other: 'happy', shot: 'wide', extra: 12}),
	// REALITY CHECK
	L('ray', "Here's the truth. Every time you say yes to them, you say *no to something.*", {emo: 'serious', other: 'neutral', em: {leo: 'neutral'}, shot: 'pair', action: 'explain'}),
	L('mia', 'To *what?*', {emo: 'surprised', shot: 'mia'}),
	L('ray', 'Sleep. Lunch. Your friends. *You.*', {emo: 'serious', other: 'surprised', shot: 'ray', extra: 8}),
	L('mia', "But if I say no, people won't *like* me.", {emo: 'sad', other: 'serious', shot: 'mia'}),
	L('ray', "People who only like you when you say yes... don't like you. They like your *help.*", {emo: 'serious', other: 'sad', shot: 'pair', extra: 10}),
	L('leo', 'Oof. That one *landed.*', {emo: 'surprised', other: 'sad', shot: 'leo', extra: 6}),
	// RAY'S STORY (flashback). fb: 1 = paper-cup tower grows + wobbles, 2 = machine steam + OUT OF ORDER, 3 = new chalkboard menu
	L('ray', 'First year of this stall, I said yes to *every order.*', {emo: 'serious', other: 'neutral', em: {leo: 'neutral'}, shot: 'ray', memory: true}),
	L('ray', 'Extra foam. Half sugar. Oat milk, no, almond, no, *oat again.*', {emo: 'tired', shot: 'ray', memory: true, fb: 1}),
	L('ray', "One night, a line of *forty people.* I'm making forty *different* drinks.", {emo: 'tired', other: 'surprised', shot: 'wide', memory: true, fb: 1}),
	L('leo', 'What *happened?*', {emo: 'surprised', other: 'surprised', shot: 'wide', fb: 1}),
	L('ray', 'The machine *gave up.* Steam everywhere. Forty people waiting.', {emo: 'sad', other: 'surprised', shot: 'ray', memory: true, fb: 2, extra: 6}),
	L('mia', 'Oh *no.*', {emo: 'surprised', other: 'sad', shot: 'pair', fb: 2, extra: 8}),
	L('ray', "Next day, I wrote a new menu. *Five drinks.* That's it.", {emo: 'smirk', other: 'surprised', shot: 'ray', memory: true, fb: 3, extra: 6}),
	L('ray', 'Customers were *happier.* The coffee got better. Because I could *focus.*', {emo: 'happy', other: 'neutral', shot: 'pair', fb: 3, extra: 10}),
	// PRACTICAL STEPS
	L('mia', 'Okay, but how do I actually say no? My mouth just says *yes.*', {emo: 'tired', other: 'smirk', shot: 'mia'}),
	L('ray', '*Three things.*', {emo: 'smirk', other: 'surprised', shot: 'pair', action: 'explain'}),
	L('ray', "One. Don't answer right away. Say, 'Let me check and *get back to you.*'", {emo: 'serious', other: 'neutral', shot: 'ray', step: 1}),
	L('mia', "That's... so *simple.*", {emo: 'surprised', shot: 'mia', step: 1}),
	L('ray', 'Simple is not easy. *Practice* it.', {emo: 'smirk', other: 'neutral', shot: 'ray', step: 1, extra: 6}),
	L('ray', "Two. Write your *top three* this week. If a new thing isn't on the list, it *waits.*", {emo: 'serious', other: 'neutral', shot: 'pair', action: 'explain', step: 2}),
	L('leo', 'Mine are: work, sleep, my *one skill.*', {emo: 'happy', other: 'smirk', shot: 'leo', step: 2}),
	L('mia', "Mine are... I don't know. That's the *problem.*", {emo: 'sad', other: 'neutral', shot: 'mia', step: 2, extra: 6}),
	L('ray', "Three. 'I can't do the party planning. But I'll bring the *cake.*'", {emo: 'smirk', other: 'surprised', shot: 'ray', action: 'explain', step: 3}),
	L('mia', 'So I still help... just *smaller.*', {emo: 'happy', other: 'happy', shot: 'mia', step: 3}),
	L('ray', 'Exactly. A no can still be *kind.*', {emo: 'happy', other: 'happy', shot: 'pair', step: 3, extra: 8}),
	// EMOTIONAL TURN (Mia's phone: boss chat, Mia holds the phone)
	L('mia', "It's my boss. 'Can you take the *Saturday meeting?*'", {emo: 'surprised', other: 'surprised', shot: 'mia', phone: 'bosschat', chat: 1}),
	L('leo', 'Do it. *Say the thing.*', {emo: 'serious', other: 'serious', shot: 'wide', phone: 'bosschat', chat: 1}),
	L('mia', "'Let me check and get back to you.' ... *Sent.*", {emo: 'serious', shot: 'mia', phone: 'bosschat', chat: 2, extra: 6}),
	L('mia', 'My heart is beating *so fast.*', {emo: 'surprised', other: 'smirk', shot: 'mia', phone: 'bosschat', chat: 2}),
	L('ray', "That's the feeling of a new *muscle.*", {emo: 'smirk', other: 'surprised', shot: 'pair', phone: 'bosschat', chat: 2, extra: 6}),
	L('mia', "He said, 'No problem, *thanks!*'", {emo: 'surprised', other: 'surprised', shot: 'mia', phone: 'bosschat', chat: 3}),
	L('mia', "That's it? That's *all?*", {emo: 'happy', other: 'happy', shot: 'mia', phone: 'bosschat', chat: 3, extra: 6}),
	L('ray', "Most no's are smaller than *the fear of them.*", {emo: 'serious', other: 'happy', shot: 'pair', extra: 12}),
	// ENDING CALLBACK
	L('mia', "Top three this week: sleep, my sister's birthday... and *coming back here.*", {emo: 'happy', other: 'happy', shot: 'mia'}),
	L('ray', 'Good list. Number three is a *smart choice.*', {emo: 'smirk', other: 'happy', shot: 'ray'}),
	L('mia', 'Ray, can I have... extra foam, half sugar, *oat milk...*', {emo: 'smirk', other: 'surprised', shot: 'mia'}),
	L('ray', '*Five drinks,* Mia.', {emo: 'smirk', other: 'smirk', shot: 'ray', extra: 6}),
	L('mia', '*Kidding.* Just a coffee.', {emo: 'happy', other: 'happy', shot: 'wide', extra: 10}),
	{kind: 'quote', frames: 165},
	// OUTRO
	L('mia', 'Leo... your eyes are so red. When did you last *sleep?*', {emo: 'surprised', other: 'neutral', em: {leo: 'tired'}, shot: 'wide'}),
	L('leo', "Define '*sleep.*'", {emo: 'tired', other: 'surprised', shot: 'leo', extra: 8}),
	L('ray', "Okay. *That's* next time.", {emo: 'smirk', other: 'tired', shot: 'ray', action: 'toCamera', extra: 12}),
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
