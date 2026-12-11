// Episode 5 script + timing. Everything in the video is driven from this file.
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
	sketch?: boolean; // (EP5) Leo's dusty sketchbook on the counter (outro, sets up EP6)
	fb?: number; // (EP5) 1 = pallet of orange bottles labelled LEMON, 2 = + 'x2,000' stamp. (EP4) Ray's flashback props: 1 = paper-cup tower grows + wobbles, 2 = machine steam + OUT OF ORDER, 3 = '5 DRINKS' chalkboard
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
	// COLD OPEN
	L('leo', 'I went to bed at ten. I closed my eyes at *four.*', {emo: 'tired', other: 'neutral', shot: 'leo'}),
	L('ray', 'What happened *in between?*', {emo: 'smirk', other: 'tired', shot: 'ray', extra: 6}),
	L('leo', 'Videos of a man building a tiny house. In the *forest.* For six hours.', {emo: 'tired', other: 'surprised', shot: 'two', extra: 12}),
	{kind: 'title', frames: 105},
	// PROBLEM
	L('ray', 'Sit down. Drink your coffee. Actually... no. Have some *tea.*', {emo: 'smirk', other: 'tired', shot: 'wide', action: 'serve'}),
	L('leo', 'Tea? Ray, I need the *strongest coffee* you have.', {emo: 'surprised', other: 'smirk', shot: 'leo'}),
	L('ray', "That's why you get *tea.*", {emo: 'smirk', other: 'surprised', shot: 'ray', extra: 8}),
	L('leo', "I'm so done. I'm tired at work. I'm tired on my day off. I'm tired *being* tired.", {emo: 'tired', other: 'neutral', shot: 'leo'}),
	L('ray', 'Tell me your night. From the *end of your shift.*', {emo: 'serious', other: 'tired', shot: 'two'}),
	L('leo', "Shift ends at eleven. Bus. Noodles. Bed. Then phone, 'for *five minutes.*'", {emo: 'tired', other: 'neutral', shot: 'leo'}),
	L('ray', "Define '*five minutes.*'", {emo: 'smirk', other: 'tired', shot: 'ray', extra: 6}),
	L('leo', '... Until the *birds* start singing.', {emo: 'tired', other: 'smirk', shot: 'two', extra: 12}),
	// REALITY CHECK
	L('ray', "Leo, your body isn't broken. Your *night* is.", {emo: 'serious', other: 'surprised', shot: 'ray'}),
	L('ray', 'You work all day. Then you give your night to a *phone.*', {emo: 'serious', other: 'neutral', shot: 'two', action: 'explain'}),
	L('leo', "But that's my only free time! It's the only part of the day that's *mine.*", {emo: 'angry', other: 'serious', shot: 'leo'}),
	L('ray', "I get it. But you're paying for it with *tomorrow.*", {emo: 'serious', other: 'sad', shot: 'ray', extra: 8}),
	L('leo', 'Okay... but hear me out. Sleep is *boring.*', {emo: 'smirk', other: 'smirk', shot: 'leo'}),
	L('ray', 'So is being tired. And it lasts *longer.*', {emo: 'smirk', other: 'surprised', shot: 'two', extra: 12}),
	// RAY'S STORY (flashback). fb: 1 = pallet of orange bottles with LEMON labels, 2 = + "x2,000" stamp
	L('ray', 'When I was on night shift at the bottle factory, I thought sleep was for *lazy people.*', {emo: 'serious', other: 'neutral', shot: 'ray', memory: true}),
	L('ray', 'Four hours a night. *Proud* of it.', {emo: 'smirk', shot: 'ray', memory: true}),
	L('ray', 'One morning, I was so tired, I set up the label machine *wrong.*', {emo: 'tired', other: 'surprised', shot: 'wide', memory: true, fb: 1}),
	L('leo', 'How *many?*', {emo: 'surprised', other: 'tired', shot: 'leo', fb: 1}),
	L('ray', 'Two *thousand* bottles.', {emo: 'sad', other: 'surprised', shot: 'ray', memory: true, fb: 2, extra: 6}),
	L('leo', 'Bro...', {emo: 'surprised', other: 'sad', shot: 'leo', fb: 2, extra: 8}),
	L('ray', "Orange soda. Lemon labels. My boss held one up and said, 'Ray. What color is *this?*'", {emo: 'serious', other: 'surprised', shot: 'wide', memory: true, fb: 2}),
	L('leo', 'What did you *say?*', {emo: 'surprised', other: 'smirk', shot: 'leo', fb: 2}),
	L('ray', "I said... '*Tired.*'", {emo: 'smirk', other: 'surprised', shot: 'ray', memory: true, fb: 2, extra: 12}),
	L('ray', "Nobody got hurt. But I learned: tired isn't tough. Tired is just *tired.*", {emo: 'serious', other: 'neutral', shot: 'two', extra: 10}),
	// PRACTICAL STEPS
	L('leo', "So what do I do? I can't change my *shift.*", {emo: 'sad', other: 'serious', shot: 'leo'}),
	L('ray', 'Then change your *night.* Three things.', {emo: 'smirk', other: 'surprised', shot: 'two', action: 'explain'}),
	L('ray', 'One. Charge your phone *away* from your bed. Across the room.', {emo: 'serious', other: 'neutral', shot: 'ray', step: 1}),
	L('leo', 'But my *alarm...*', {emo: 'surprised', other: 'smirk', shot: 'leo', step: 1}),
	L('ray', "Good. You'll have to *stand up* to turn it off.", {emo: 'smirk', other: 'surprised', shot: 'two', step: 1, extra: 6}),
	L('ray', 'Two. Wake up at the *same time* every day. Even on your day off.', {emo: 'serious', other: 'neutral', shot: 'ray', action: 'explain', step: 2}),
	L('leo', "Even on my *day off?* That's cruel.", {emo: 'angry', other: 'smirk', shot: 'leo', step: 2}),
	L('ray', "That's *consistent.* Your body loves a routine.", {emo: 'smirk', other: 'tired', shot: 'two', step: 2, extra: 6}),
	L('ray', 'Three. On every shift, take one *real break.* No phone. Just sit. Breathe. Look at the sky.', {emo: 'serious', other: 'neutral', shot: 'ray', action: 'explain', step: 3}),
	L('leo', 'Just... sit there? Like an *old man?*', {emo: 'smirk', other: 'smirk', shot: 'leo', step: 3}),
	L('ray', 'Like a *wise* man. Watch your words.', {emo: 'smirk', other: 'happy', shot: 'two', step: 3, extra: 10}),
	// EMOTIONAL TURN
	L('leo', "Ray... honestly? I scroll because the night is the only time I don't feel like a *worker.*", {emo: 'sad', other: 'serious', shot: 'leo', extra: 6}),
	L('ray', 'Then give your night something *better* than a phone.', {emo: 'serious', other: 'sad', shot: 'ray'}),
	L('ray', 'What did you *love* doing, before all the shifts?', {emo: 'happy', other: 'sad', shot: 'two', extra: 6}),
	L('leo', '... I used to *draw.* Every day. In school.', {emo: 'sad', other: 'happy', shot: 'leo', extra: 8}),
	L('ray', "Is that your '*one skill?*'", {emo: 'smirk', other: 'surprised', shot: 'ray', extra: 6}),
	L('leo', "Maybe. I haven't opened my sketchbook in *three years.*", {emo: 'sad', other: 'serious', shot: 'two', extra: 12}),
	// ENDING CALLBACK (Mia's text on Leo's phone)
	L('leo', "It's Mia. 'Did you sleep *yet?*'", {emo: 'surprised', other: 'smirk', shot: 'leo', phone: 'chat', chat: 1, extra: 6}),
	L('leo', "'Going now. Phone across the room. *Ray's rules.*'", {emo: 'smirk', other: 'happy', shot: 'leo', phone: 'chat', chat: 2, extra: 10}),
	L('leo', "Okay. Tea's done. Bed by *midnight.*", {emo: 'happy', other: 'happy', shot: 'two'}),
	L('ray', 'And the *tiny house man?*', {emo: 'smirk', other: 'smirk', shot: 'ray', extra: 6}),
	L('leo', "He'll finish the house *without me.*", {emo: 'smirk', other: 'happy', shot: 'wide', extra: 12}),
	{kind: 'quote', frames: 165},
	// OUTRO (next night: dusty sketchbook on the counter)
	L('leo', "Ray... I found it. But I'm twenty-six. Is it too late for *this?*", {emo: 'sad', other: 'surprised', shot: 'two', sketch: true}),
	L('ray', "Sit down. That's a *big* coffee.", {emo: 'smirk', other: 'surprised', shot: 'ray', action: 'toCamera', sketch: true, extra: 12}),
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
