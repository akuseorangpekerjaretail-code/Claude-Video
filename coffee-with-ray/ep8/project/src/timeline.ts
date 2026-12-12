// Episode 8 script + timing. Everything in the video is driven from this file.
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
	fb?: number; // (EP8) Ray's first-day props: 1 = OPEN sign + tally board 'DAY 1: III', 2 = sign half-flips to CLOSED, stops, wobbles, 3 = sign back to OPEN + tally races DAY 10/20/30. (EP7) Ray's one-star review card: 1 = card, 2 = splits (TOO BITTER fixed stays, MUSTACHE crumples + floats off). (EP6) Ray's Polaroids: 1 = 'MY 1ST LATTE ART · AGE 46' (potato blob), 2 = + '6 MONTHS LATER' (heart). (EP5) 1 = pallet of orange bottles labelled LEMON, 2 = + 'x2,000' stamp. (EP4) Ray's flashback props: 1 = paper-cup tower grows + wobbles, 2 = machine steam + OUT OF ORDER, 3 = '5 DRINKS' chalkboard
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
	L('leo', 'My manager wants me to be *team lead.*', {emo: 'surprised', other: 'surprised', shot: 'leo'}),
	L('mia', "Leo! That's *amazing!*", {emo: 'happy', other: 'surprised', shot: 'mia'}),
	L('leo', "I said, 'Can I think about it?' And then I ran to the *bathroom.*", {emo: 'sad', other: 'smirk', shot: 'two'}),
	L('ray', "Define '*think about it.*'", {emo: 'smirk', other: 'sad', shot: 'ray', extra: 8}),
	{kind: 'title', frames: 105},
	// PROBLEM
	L('ray', 'Sit down. Drink your coffee. Start from the *beginning.*', {emo: 'smirk', other: 'sad', shot: 'wide', action: 'serve'}),
	L('leo', "She said, 'Your Friday notes were great. You fixed the stock room. You ask good *questions.*'", {emo: 'neutral', other: 'happy', shot: 'leo'}),
	L('ray', 'Sounds *familiar.*', {emo: 'happy', other: 'neutral', shot: 'ray', extra: 6}),
	L('mia', 'The win list *worked!*', {emo: 'happy', other: 'happy', shot: 'mia'}),
	L('leo', "It worked too well! Now I have to lead *six people.* I don't know how to lead six people!", {emo: 'surprised', other: 'smirk', shot: 'leo'}),
	L('leo', "What if they don't listen? What if I mess it up and *everyone sees?*", {emo: 'sad', other: 'serious', shot: 'two'}),
	L('mia', 'Leo, you just described *my whole first month.*', {emo: 'smirk', other: 'sad', shot: 'mia', extra: 8}),
	// REALITY CHECK
	L('ray', 'Leo. Nobody feels ready. Not one person in *history.*', {emo: 'serious', other: 'sad', shot: 'ray'}),
	L('leo', 'You felt ready when you opened the *stall.*', {emo: 'neutral', other: 'serious', shot: 'leo'}),
	L('ray', 'My knees were *shaking.*', {emo: 'smirk', other: 'surprised', shot: 'ray', extra: 6}),
	L('mia', 'Every new manager I know feels like a fake for the first *three months.*', {emo: 'neutral', other: 'surprised', shot: 'mia'}),
	L('ray', "That feeling isn't a stop sign. It's a sign you're *growing.*", {emo: 'serious', other: 'neutral', shot: 'wide', action: 'explain'}),
	L('leo', 'Okay... but hear me out. What if they picked the *wrong person?*', {emo: 'sad', other: 'serious', shot: 'leo'}),
	L('ray', "They watched you for months. You didn't see them watching. *They* did.", {emo: 'serious', other: 'surprised', shot: 'two', extra: 10}),
	// RAY'S STORY (flashback). fb: 1 = OPEN sign + 'DAY 1: III', 2 = sign half-flips to CLOSED + wobbles, 3 = tally races to DAY 30
	L('ray', 'First day of this stall. I made thirty cups of coffee. You know how many people *came?*', {emo: 'serious', other: 'neutral', shot: 'ray', memory: true, fb: 1}),
	L('leo', '*Fifty?*', {emo: 'happy', other: 'serious', shot: 'leo', fb: 1}),
	L('ray', '*Three.*', {emo: 'smirk', other: 'surprised', shot: 'ray', memory: true, fb: 1, extra: 8}),
	L('ray', 'One was my sister. One was lost. One wanted *directions.*', {emo: 'smirk', other: 'surprised', shot: 'ray', memory: true, fb: 1}),
	L('mia', 'Oh, *Ray...*', {emo: 'sad', other: 'serious', shot: 'mia', fb: 1, extra: 4}),
	L('ray', 'That night I almost flipped the sign to *closed.* Forever.', {emo: 'sad', other: 'sad', shot: 'ray', memory: true, fb: 2}),
	L('leo', 'What *stopped* you?', {emo: 'surprised', other: 'sad', shot: 'leo', fb: 2}),
	L('ray', "My sister. She said, 'Give it *thirty days.* Then decide.'", {emo: 'happy', other: 'neutral', shot: 'ray', memory: true, fb: 3}),
	L('ray', 'Day thirty, I had regulars. Day three hundred, I had a *grumpy kid* named Leo.', {emo: 'smirk', other: 'happy', shot: 'wide', memory: true, fb: 3}),
	L('leo', '*Hey!*', {emo: 'surprised', other: 'smirk', shot: 'leo', extra: 10}),
	// PRACTICAL STEPS
	L('leo', 'So what do I do? Just say yes and *hope?*', {emo: 'neutral', other: 'smirk', shot: 'leo'}),
	L('ray', 'No. Say yes *with a plan.* Three things.', {emo: 'smirk', other: 'surprised', shot: 'two', action: 'explain'}),
	L('ray', 'One. Write down everything you already do *well.*', {emo: 'serious', other: 'neutral', shot: 'ray', step: 1}),
	L('leo', 'Fix the stock room. Help new people. Ask good *questions...*', {emo: 'neutral', other: 'happy', shot: 'leo', step: 1}),
	L('mia', "You already help new people? That's *half* of leading!", {emo: 'happy', other: 'surprised', shot: 'mia', step: 1, extra: 6}),
	L('ray', 'Two. Ask for help in week one. Not week *ten.*', {emo: 'serious', other: 'neutral', shot: 'ray', action: 'explain', step: 2}),
	L('mia', "I can help! I'll show you how I run my team meetings. *Short* ones.", {emo: 'happy', other: 'surprised', shot: 'mia', step: 2}),
	L('leo', 'How *short?*', {emo: 'surprised', other: 'happy', shot: 'leo', step: 2}),
	L('mia', 'Ten minutes. Coffee in hand. People *love* short meetings.', {emo: 'happy', other: 'smirk', shot: 'mia', step: 2, extra: 6}),
	L('ray', 'Three. Give it thirty days before you *judge* yourself.', {emo: 'serious', other: 'neutral', shot: 'ray', action: 'explain', step: 3}),
	L('leo', 'Thirty days. Like your *sign.*', {emo: 'smirk', other: 'happy', shot: 'leo', step: 3}),
	L('ray', 'Like my *sign.*', {emo: 'happy', other: 'happy', shot: 'two', step: 3, extra: 10}),
	// EMOTIONAL TURN
	L('leo', 'Ray... when I wanted to quit, back at the start... I thought this job was going *nowhere.*', {emo: 'sad', other: 'serious', shot: 'leo'}),
	L('ray', 'And *now?*', {emo: 'serious', other: 'sad', shot: 'ray', extra: 6}),
	L('leo', "Now it's going somewhere. And that's *scarier.*", {emo: 'sad', other: 'smirk', shot: 'leo', extra: 6}),
	L('mia', "That's the *good* kind of scary.", {emo: 'happy', other: 'sad', shot: 'mia'}),
	L('ray', 'The bad kind of scary keeps you small. The good kind makes you *bigger.*', {emo: 'happy', other: 'happy', shot: 'pair', extra: 10}),
	// ENDING CALLBACK (manager chat: Leo types his yes)
	L('leo', "'Yes. I'd like to try. Can we talk about *training?*'", {emo: 'neutral', other: 'happy', shot: 'leo', phone: 'chat', chat: 2}),
	L('leo', '... *Sent.*', {emo: 'happy', other: 'happy', shot: 'leo', phone: 'chat', chat: 2, extra: 8}),
	L('mia', 'He *did it!*', {emo: 'happy', other: 'happy', shot: 'mia'}),
	L('ray', 'Look at you. Team lead. With a *plan.*', {emo: 'happy', other: 'happy', shot: 'two'}),
	L('leo', 'Ray, can I get... a *leader-sized* coffee?', {emo: 'smirk', other: 'happy', shot: 'leo'}),
	L('ray', 'Same size. Same price. *Different man.*', {emo: 'happy', other: 'happy', shot: 'wide', extra: 14}),
	{kind: 'quote', frames: 165},
	// OUTRO (manager replies with the team list: Jake)
	L('leo', "Manager. 'Great! Your team list is *attached.*'", {emo: 'happy', other: 'smirk', shot: 'leo', phone: 'chat', chat: 3}),
	L('leo', '... Jake. *Jake* is on my team.', {emo: 'surprised', other: 'surprised', shot: 'leo', phone: 'chat', chat: 4, extra: 8}),
	L('mia', "The 'great team effort' *Jake?*", {emo: 'surprised', other: 'surprised', shot: 'mia'}),
	L('ray', "Sit down. That's a whole other *coffee.*", {emo: 'smirk', other: 'surprised', shot: 'ray', extra: 8}),
	L('ray', 'Did you ever say yes while scared? Tell us in the *comments.*', {emo: 'happy', other: 'happy', shot: 'ray', action: 'toCamera', extra: 12}),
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
