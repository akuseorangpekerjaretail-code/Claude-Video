// Episode 2 script + timing. Everything in the video is driven from this file.
// To retime for real voiceover later, replace estimated durations with audio lengths.

import VOICE from './voice.json';

export const FPS = 30;

export type Speaker = 'leo' | 'ray' | 'mia';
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
export type PhoneMode = 'hold' | 'feed' | 'post' | 'mine' | 'msg' | 'reply' | 'bank' | 'miahold' | 'nofilter' | 'mom' | 'momtype' | 'momans' | 'mia' | 'promo';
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
	factory?: number; // (EP2) flashback factory board: 1 = Ray's locker, 2 = + TEAM LEAD: DAVE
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
	L('leo', 'I worked *twelve hours* today. My boss thanked the guy who left early.', {emo: 'tired', other: 'neutral', shot: 'leo'}),
	L('ray', "Define '*worked.*'", {emo: 'smirk', other: 'surprised', shot: 'ray', extra: 12}),
	L('leo', '*Ray!*', {emo: 'surprised', other: 'smirk', shot: 'two', extra: 8}),
	{kind: 'title', frames: 105},
	// SCENE 1 — the problem
	L('ray', 'Sit down. Drink your coffee. What happened?', {emo: 'neutral', other: 'tired', shot: 'two', action: 'serve'}),
	L('leo', 'I fixed the whole *stock room.* Every shelf. Every label.', {emo: 'happy', shot: 'leo'}),
	L('leo', "Then Jake walks in, says 'great team effort,' and the manager *loves* him.", {emo: 'angry', shot: 'leo'}),
	L('leo', "I'm so done. I'm basically *invisible.*", {emo: 'sad', other: 'neutral', shot: 'two', action: 'sigh'}),
	L('ray', 'Did you *tell* your manager you fixed the stock room?', {emo: 'serious', other: 'surprised', shot: 'ray'}),
	L('leo', 'No. They should just... *see* it.', {emo: 'tired', shot: 'leo'}),
	L('ray', "Leo. Your manager can't even see the *printer is broken.*", {emo: 'smirk', other: 'surprised', shot: 'ray', extra: 6}),
	L('leo', "... Okay, that's *fair.*", {emo: 'smirk', shot: 'two', action: 'sip', extra: 10}),
	// SCENE 2 — reality check
	L('ray', "Here's the hard part. Nobody is watching you as closely as you *think.*", {emo: 'serious', other: 'neutral', shot: 'two', action: 'explain'}),
	L('ray', 'Not your boss. Not your coworkers. Everyone is busy with their *own day.*', {emo: 'serious', shot: 'ray'}),
	L('leo', 'So working hard is *useless?*', {emo: 'sad', shot: 'leo'}),
	L('ray', 'No. Working hard is the *engine.* But nobody sees an engine.', {emo: 'serious', other: 'neutral', shot: 'ray', action: 'explain'}),
	L('ray', 'They see the car *move.*', {emo: 'smirk', shot: 'ray', extra: 10}),
	L('leo', 'Okay... but hear me out. Talking about myself feels *fake.*', {emo: 'tired', shot: 'leo'}),
	L('ray', 'Lying is fake. Telling the truth about your work is just... *information.*', {emo: 'serious', other: 'surprised', shot: 'two', extra: 10}),
	// SCENE 3 — Ray's story (flashback)
	L('ray', 'When I was your age, I worked at a *bottle factory.*', {emo: 'serious', other: 'neutral', shot: 'two', memory: true, factory: 1}),
	L('ray', 'Twelve years. Never late. Fixed the machines nobody else *could fix.*', {emo: 'smirk', shot: 'two', memory: true, factory: 1}),
	L('leo', 'Let me guess. *Dave* got the job.', {emo: 'smirk', shot: 'leo', factory: 2}),
	L('ray', 'Dave got the job. Dave had been there *two* years.', {emo: 'tired', other: 'surprised', shot: 'two', memory: true, factory: 2}),
	L('leo', "That's so *unfair!*", {emo: 'angry', shot: 'leo'}),
	L('ray', 'I thought so too. So I asked my boss *why.*', {emo: 'serious', other: 'neutral', shot: 'ray', memory: true}),
	L('ray', "He said, 'Ray, I didn't know you fixed the machines. I thought they just... *worked.*'", {emo: 'sad', other: 'surprised', shot: 'two', memory: true, extra: 8}),
	L('leo', '*Oof.*', {emo: 'surprised', shot: 'two', action: 'sip', extra: 16}),
	L('ray', 'Twelve years of good work. And I kept it a *secret.*', {emo: 'serious', other: 'sad', shot: 'ray', extra: 12}),
	// SCENE 4 — 3 steps
	L('leo', 'So what do I do? Walk around *bragging?*', {emo: 'tired', other: 'smirk', shot: 'leo'}),
	L('ray', 'No. *Three small things.*', {emo: 'smirk', other: 'surprised', shot: 'two', action: 'explain'}),
	L('ray', 'One. Every Friday, *write down* what you did. Small things count.', {emo: 'serious', other: 'neutral', shot: 'ray', step: 1}),
	L('leo', "Like *'fixed the stock room.'*", {emo: 'happy', shot: 'leo', step: 1}),
	L('ray', "Exactly. Your memory forgets. *Paper doesn't.*", {emo: 'smirk', shot: 'ray', step: 1, extra: 6}),
	L('ray', 'Two. Once a week, tell your manager *one win.* One sentence. Calm.', {emo: 'serious', other: 'neutral', shot: 'two', action: 'explain', step: 2}),
	L('leo', "'Hey, I fixed the stock room. Customers find things *faster* now.'", {emo: 'happy', shot: 'leo', step: 2}),
	L('ray', 'See? Not bragging. *Reporting.*', {emo: 'smirk', shot: 'ray', step: 2, extra: 8}),
	L('ray', "Three. Ask your manager, 'What does *great work* look like to you?'", {emo: 'serious', other: 'neutral', shot: 'ray', action: 'explain', step: 3}),
	L('leo', '*Why?*', {emo: 'surprised', shot: 'leo', step: 3}),
	L('ray', "Because maybe you're working hard on the *wrong thing.*", {emo: 'serious', shot: 'ray', step: 3}),
	L('leo', '... That one *stings* a little.', {emo: 'sad', shot: 'two', action: 'sip', step: 3, extra: 10}),
	L('ray', 'Good stings are free here. *Coffee is not.*', {emo: 'smirk', other: 'smirk', shot: 'two', step: 3, extra: 10}),
	// SCENE 5 — emotional turn
	L('leo', 'Ray... did you ever tell anyone, *after that?*', {emo: 'neutral', other: 'neutral', shot: 'two'}),
	L('ray', "Next job, I did. First week, I said, 'I can fix machines. *Let me help.*'", {emo: 'happy', shot: 'ray'}),
	L('ray', 'Six months later? I trained the *whole team.*', {emo: 'smirk', other: 'happy', shot: 'ray', extra: 6}),
	L('leo', 'And *Dave?*', {emo: 'surprised', shot: 'leo'}),
	L('ray', 'Dave still calls me when his *coffee machine* breaks.', {emo: 'smirk', shot: 'ray'}),
	L('leo', 'Wait... *this* machine?', {emo: 'surprised', other: 'smirk', shot: 'two'}),
	L('ray', 'Who do you think *sold it to me?*', {emo: 'smirk', other: 'happy', shot: 'two', action: 'explain', extra: 12}),
	// ENDING CALLBACK
	L('leo', 'Okay. Friday list. One win a week. *One question.*', {emo: 'serious', other: 'neutral', shot: 'leo'}),
	L('leo', 'And still learning my *one skill* from last time.', {emo: 'happy', shot: 'leo'}),
	L('ray', 'Look at you. A man with a *plan.*', {emo: 'happy', other: 'happy', shot: 'ray'}),
	L('leo', "I'm not quitting. I'm *showing up.* And making sure they see it.", {emo: 'happy', other: 'happy', shot: 'two'}),
	L('ray', "Now that's worth a *refill.*", {emo: 'smirk', other: 'happy', shot: 'two', action: 'pour', extra: 14}),
	{kind: 'quote', frames: 165},
	// OUTRO
	L('leo', "Wait... Mia just posted. '*Promoted* to manager!'", {emo: 'surprised', other: 'neutral', shot: 'leo', phone: 'promo', extra: 10}),
	L('leo', 'How is everyone doing *better than me?*', {emo: 'sad', other: 'smirk', shot: 'leo', phone: 'promo'}),
	L('ray', "Sit down. That's a *whole other coffee.*", {emo: 'smirk', other: 'tired', shot: 'two', extra: 8}),
	L('ray', 'Has your hard work ever gone unnoticed? Tell us in the *comments.*', {emo: 'happy', other: 'happy', shot: 'wide', action: 'toCamera'}),
	L('leo', "And tell me I'm not the only one who's *invisible.*", {emo: 'happy', other: 'smirk', shot: 'wide', action: 'toCamera', extra: 20}),
	{kind: 'end', frames: Math.max(150, 8 + Math.ceil(4.66 * 30) + 30)},
];

export type Timed = Item & {start: number; dur: number; speech: number; li: number};

const GAP = 9; // frames of silence after each line

export const wordCount = (t: string) =>
	t.replace(/[*.]/g, ' ').trim().split(/\s+/).filter(Boolean).length;

export const lineSpeechFrames = (l: Line) => {
	const words = wordCount(l.text);
	const pauses = (l.text.match(/\.\.\.|[.!?]\s/g) || []).length;
	return Math.max(30, Math.round((words / 2.6) * FPS) + pauses * 6);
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
