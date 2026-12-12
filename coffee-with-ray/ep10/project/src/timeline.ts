// Episode 10 script + timing. Everything in the video is driven from this file.
// To retime for real voiceover later, replace estimated durations with audio lengths.

import VOICE from './voice.json';

export const FPS = 30;

export type Speaker = 'leo' | 'ray' | 'mia' | 'sms' | 'dave'; // sms = Mia's text on Leo's phone (silent, no voice)
export type Emotion =
	| 'neutral'
	| 'angry'
	| 'sad'
	| 'happy'
	| 'smirk'
	| 'surprised'
	| 'tired'
	| 'serious';
export type Shot = 'wide' | 'two' | 'leo' | 'ray' | 'mia' | 'pair' | 'dave'; // two = Leo+Ray, pair = Ray+Mia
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
	call?: number; // (EP10) phone call card: 1 = 'Calling DAVE...' (after the speech), 2 = connected
	rayphone?: boolean; // (EP10) Ray holds a phone to his ear
	arrive?: boolean; // (EP10) Dave walks in behind the counter at the start of this line (stays after)
	sign?: number; // (EP10) Leo holds up his hand-drawn RAY'S TEA NIGHT sign (pinned on the wall after)
	fix?: boolean; // (EP10) machine comes back on: lights on, steam, sparkles (pot goes away)
	away?: boolean; // (EP10) Leo + Mia look away (guilty)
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
	// COLD OPEN (machine dark since EP9; Ray boils water in a soup pot)
	L('leo', 'Ray. Why are you making coffee in a *soup pot?*', {emo: 'surprised', other: 'neutral', shot: 'two'}),
	L('ray', 'The machine is *resting.*', {emo: 'serious', other: 'surprised', shot: 'ray', extra: 4}),
	L('mia', 'For *three days?*', {emo: 'surprised', other: 'serious', shot: 'mia'}),
	L('ray', "It's a *long* rest.", {emo: 'smirk', other: 'surprised', shot: 'wide', extra: 10}),
	{kind: 'title', frames: 105},
	// PROBLEM
	L('leo', "Ray, sit down. Drink your... wait. There's no *coffee.*", {emo: 'surprised', other: 'sad', shot: 'leo'}),
	L('mia', "Ray, why didn't you *tell* us?", {emo: 'sad', other: 'sad', shot: 'mia'}),
	L('ray', "It's my stall. My problem. I'll *fix* it.", {emo: 'serious', other: 'sad', shot: 'ray'}),
	L('leo', "You fix machines! Why isn't it *fixed?*", {emo: 'angry', other: 'serious', shot: 'two'}),
	L('ray', "... I don't have the part. Only one man knows where to find this *part.*", {emo: 'sad', other: 'surprised', shot: 'ray', extra: 6}),
	L('leo', '*Dave.*', {emo: 'smirk', other: 'sad', shot: 'leo'}),
	L('mia', '*Dave.*', {emo: 'smirk', other: 'sad', shot: 'mia'}),
	L('ray', "I'm not calling *Dave.*", {emo: 'serious', other: 'smirk', shot: 'ray'}),
	L('leo', "Define '*not calling Dave.*'", {emo: 'smirk', other: 'surprised', shot: 'leo', extra: 4}),
	L('ray', "Don't you *dare* use my line.", {emo: 'angry', other: 'happy', shot: 'wide', extra: 12}),
	// REALITY CHECK (Leo and Mia give Ray his own lessons back)
	L('mia', 'Ray. Remember my first night here? You told me every yes to them is a *no to you.*', {emo: 'serious', other: 'neutral', shot: 'mia'}),
	L('mia', 'You say yes to everyone here. When was the last time someone helped *you?*', {emo: 'serious', other: 'sad', shot: 'pair', extra: 24}),
	L('leo', "And you told me: tell people what you need. Your work doesn't speak for itself. You have to *translate.*", {emo: 'serious', other: 'sad', shot: 'leo'}),
	L('leo', 'So translate, Ray. What do you *need?*', {emo: 'serious', other: 'sad', shot: 'two', extra: 8}),
	L('ray', '... I need *help.*', {emo: 'sad', other: 'surprised', shot: 'ray', extra: 14}),
	L('leo', 'Was that so *hard?*', {emo: 'smirk', other: 'sad', shot: 'leo'}),
	L('ray', '*Yes.*', {emo: 'serious', other: 'happy', shot: 'wide', extra: 12}),
	// RAY'S STORY (flashback). fb: 1 = old flip phone 'Missed calls: DAVE (52)', 2 = box + note card from Dave
	L('ray', "You know why I don't call? When the factory closed, I was ashamed. Everyone had a plan. I *didn't.*", {emo: 'sad', other: 'sad', shot: 'ray', memory: true}),
	L('ray', 'Dave called me *every week* that year. I never picked up.', {emo: 'sad', other: 'sad', shot: 'ray', memory: true, fb: 1}),
	L('mia', 'Fifty-*two?*', {emo: 'surprised', other: 'sad', shot: 'mia', fb: 1}),
	L('ray', 'One a week. A whole *year.*', {emo: 'sad', other: 'surprised', shot: 'ray', memory: true, fb: 1, extra: 6}),
	L('ray', 'Then one day, a box arrives. Inside, this coffee machine. And a *note.*', {emo: 'serious', other: 'surprised', shot: 'ray', memory: true, fb: 2, extra: 8}),
	L('leo', "Wait... he didn't *sell* it to you?", {emo: 'surprised', other: 'sad', shot: 'leo', fb: 2}),
	L('ray', "I told you he sold it. Because 'my friend gave me a gift and I never said thank you' is *harder* to say.", {emo: 'sad', other: 'sad', shot: 'ray', extra: 10}),
	L('leo', '... Oh, *Ray.*', {emo: 'sad', other: 'sad', shot: 'leo', extra: 8}),
	// PRACTICAL STEPS (Leo and Mia read them to Ray)
	L('leo', 'Okay. Our turn. Three steps. For *you.*', {emo: 'smirk', other: 'surprised', shot: 'two'}),
	L('mia', "One. Say what you need. Plain words. No '*I'm fine.*'", {emo: 'serious', other: 'surprised', shot: 'mia', step: 1}),
	L('ray', 'I need... one small valve. And maybe some *help.*', {emo: 'smirk', other: 'happy', shot: 'ray', step: 1, extra: 6}),
	L('leo', 'Two. Let people help. Even if they do it *differently.*', {emo: 'serious', other: 'neutral', shot: 'leo', step: 2}),
	L('leo', "I already made you a sign while the machine's *off.*", {emo: 'happy', other: 'surprised', shot: 'leo', step: 2, sign: 1}),
	L('ray', "... That's actually *good.*", {emo: 'surprised', other: 'happy', shot: 'ray', step: 2, sign: 1, extra: 6}),
	L('leo', 'Fifteen minutes a day, *Ray.*', {emo: 'smirk', other: 'happy', shot: 'two', step: 2, extra: 6}),
	L('mia', "Three. Make the call you're *avoiding.*", {emo: 'serious', other: 'sad', shot: 'pair', step: 3, call: 1, rayphone: true, extra: 45}),
	// EMOTIONAL TURN (Dave on the phone, then walks up)
	L('dave', 'Ray? ... Ray, is that *you?*', {emo: 'surprised', other: 'sad', shot: 'ray', call: 2, rayphone: true, extra: 6}),
	L('ray', 'Dave. The machine you gave me. It *stopped.*', {emo: 'sad', other: 'surprised', shot: 'ray', call: 2, rayphone: true}),
	L('dave', "I'm two streets away. I'll bring the *part.*", {emo: 'happy', other: 'surprised', shot: 'wide', call: 2, rayphone: true, extra: 14}),
	L('dave', 'Twenty years, and the first call is about the *machine?*', {emo: 'smirk', other: 'surprised', shot: 'two', arrive: true, extra: 6}),
	L('ray', '... Thank you. For the machine. For the calls. For *all of it.*', {emo: 'sad', other: 'happy', shot: 'ray', extra: 8}),
	L('dave', 'You took your *time.*', {emo: 'smirk', other: 'happy', shot: 'dave'}),
	L('ray', 'I was learning. *Slowly.*', {emo: 'smirk', other: 'happy', shot: 'wide', fix: true, extra: 75, em: {leo: 'happy', mia: 'happy', dave: 'happy'}}),
	// ENDING CALLBACK
	L('ray', 'Sit down. Everyone. Drink your *coffee.*', {emo: 'happy', other: 'happy', shot: 'wide', action: 'serve', extra: 6}),
	L('dave', 'Is this the famous coffee? The one that tasted like an old *boot?*', {emo: 'smirk', other: 'surprised', shot: 'dave'}),
	L('ray', 'Who *told* you that?', {emo: 'surprised', other: 'smirk', shot: 'wide', away: true, extra: 30}),
	L('leo', 'Ray, *look.*', {emo: 'happy', other: 'surprised', shot: 'leo'}),
	L('leo', 'This whole wall is stuff you *taught* us.', {emo: 'happy', other: 'surprised', shot: 'ray'}),
	L('ray', 'No. This wall is stuff you *did.* I just made coffee.', {emo: 'happy', other: 'happy', shot: 'wide', extra: 14}),
	{kind: 'quote', frames: 165},
	// OUTRO
	L('ray', 'Who helps *you?* Tag them in the comments. Tell them thank you.', {emo: 'happy', other: 'happy', shot: 'ray', action: 'toCamera', extra: 6}),
	L('leo', 'And thank you for watching *season one.*', {emo: 'happy', other: 'happy', shot: 'leo', action: 'toCamera'}),
	L('mia', 'Same stall. Same night. New *problems.*', {emo: 'smirk', other: 'happy', shot: 'mia', action: 'toCamera', extra: 4}),
	L('dave', '... Do you have *decaf?*', {emo: 'smirk', other: 'surprised', shot: 'dave', extra: 4}),
	L('ray', 'Sit down, *Dave.*', {emo: 'smirk', other: 'happy', shot: 'wide', extra: 16}),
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
