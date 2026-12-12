import React, {useLayoutEffect} from 'react';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import VOICE from './voice.json';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {
	TIMELINE,
	type Line,
	type Shot,
	type Timed,
	emotionOf,
	firstActionFrame,
	itemAt,
	lastLineBefore,
	MIA_PHONE,
	HOST,
	HOST_FRAMES,
} from './timeline';
import {Set, COUNTER_TOP} from './three/Set';
import {Arc, Circle, RRect, Poly, Seg} from './three/shapes';
import {Cup, Dave, Leo, Mia, MiaBag, Ray, SmallPhone, ToolBag, type Pose} from './three/Characters';
import {CoverOverlay} from './overlay/Cover';
import {Captions, Bug, EndCard, QuoteCard, StepCard, TitleCard} from './overlay/Overlays';
import {PhoneScreen} from './overlay/Phone';
import {CallCard, StoryProps, TeaSignCard} from './overlay/Ep10Props';
import {PinnedDrawing, Sketchbook, SoupPot, TeaSignPin, WallPhoto, WinList} from './three/Flashback';

// world positions
const LEO_POS: [number, number, number] = [-1.15, -1.55, 0];
const RAY_POS: [number, number, number] = [4.2, COUNTER_TOP, -3];
const MIA_POS: [number, number, number] = [9.1, -1.55, 0];
// EP10: Dave stands behind the counter on the left (Ray's side), walks in from off-screen left
const DAVE_X = 1.75;
const DAVE_POS: [number, number, number] = [DAVE_X, COUNTER_TOP, -3.2];
// Mia (and her bag/cup) appear only in episodes where she has lines; 'wide' re-frames for 2 or 3 people.
const SHOW_MIA = TIMELINE.some((t) => t.kind === 'line' && (t as Line).speaker === 'mia');

const SHOTS_V: Record<Shot, {x: number; y: number; w: number}> = {
	wide: SHOW_MIA ? {x: 4.0, y: 0.6, w: 12.6} : {x: 1.5, y: 0.6, w: 9.2},
	two: {x: 1.5, y: 0.5, w: 7.4},
	leo: {x: -1.05, y: 0.75, w: 4.3},
	ray: {x: 4.2, y: 1.2, w: 4.3},
	mia: {x: 9.0, y: 0.75, w: 4.3},
	pair: {x: 7.15, y: 0.5, w: 7.9},
	dave: {x: 2.0, y: 1.2, w: 4.3},
};

const SHOTS: Record<Shot, {x: number; y: number; w: number}> = {
	wide: SHOW_MIA ? {x: 4.0, y: 0.4, w: 15.5} : {x: 1.7, y: 0.4, w: 13.2},
	two: {x: 1.45, y: 0.4, w: 10.6},
	leo: {x: -0.85, y: 0.55, w: 6.3},
	ray: {x: 3.9, y: 1.05, w: 6.3},
	mia: {x: 8.85, y: 0.55, w: 6.3},
	pair: {x: 6.7, y: 0.4, w: 10.6},
	dave: {x: 2.1, y: 1.05, w: 6.3},
};

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.inOut(Easing.cubic);

const CameraRig: React.FC<{x: number; y: number; w: number; width: number}> = ({x, y, w, width}) => {
	const {camera, invalidate} = useThree();
	useLayoutEffect(() => {
		camera.position.set(x, y, 50);
		(camera as unknown as {zoom: number}).zoom = width / w;
		camera.updateProjectionMatrix();
		invalidate();
	}, [x, y, w, width, camera, invalidate]);
	return null;
};

const ENV = (VOICE as {env: Record<string, number[]>}).env;
const mouthFlap = (local: number, speech: number, seed: number, li = -1) => {
	if (local < 0 || local > speech) return 0;
	const e = ENV[String(li)];
	if (e) {
		const v = e[Math.floor(local)] ?? 0;
		const prev = e[Math.floor(local) - 1] ?? 0;
		// soften + add a little chatter so long vowels don't freeze
		return Math.min(1, (v * 0.75 + prev * 0.25) * (0.85 + 0.15 * Math.abs(Math.sin(local * 1.3 + seed))));
	}
	const env = Math.min(1, local / 3, (speech - local) / 4);
	const word = Math.floor((local + seed) / 7) % 5 === 4 ? 0.15 : 1; // tiny gaps between words
	const v = Math.abs(Math.sin(local * 0.62 + seed)) * 0.7 + Math.abs(Math.sin(local * 1.45 + seed * 2)) * 0.3;
	return Math.max(0, env * word * v);
};

const blinkAt = (frame: number, period: number, off: number) => {
	const ph = (frame + off) % period;
	return ph < 2 ? 1 : ph < 4 ? 0.5 : 0;
};

// 0..1 envelope for an action inside a line
const window01 = (local: number, inEnd: number, holdEnd: number, outEnd: number) =>
	interpolate(local, [0, inEnd, holdEnd, outEnd], [0, 1, 1, 0], {...clamp, easing: ease});

const lerp2 = (a: [number, number], b: [number, number], t: number): [number, number] => [
	a[0] + (b[0] - a[0]) * t,
	a[1] + (b[1] - a[1]) * t,
];

const isMemory = (f: number) => {
	const {item} = itemAt(f);
	return item.kind === 'line' && !!(item as Line).memory;
};

export const Episode: React.FC<{vertical?: boolean; cover?: boolean}> = ({vertical = false, cover = false}) => {
	const frame = useCurrentFrame();
	const {width, height} = useVideoConfig();
	const {item, index} = itemAt(frame);
	const isLine = item.kind === 'line';
	const line = (isLine ? item : lastLineBefore(index)) as Timed & Line;
	const local = isLine ? frame - item.start : 9999;
	const act = isLine ? line.action : undefined;

	// ---------- POSES ----------
	const leoTalk = isLine && line.speaker === 'leo';
	const rayTalk = isLine && line.speaker === 'ray';
	const miaTalk = isLine && line.speaker === 'mia';
	const miaEmo = emotionOf('mia', index);
	const leoEmo = emotionOf('leo', index);
	const rayEmo = emotionOf('ray', index);

	// Leo
	let leoHandR: [number, number] = [0.62, 0.05];
	const leoHandL: [number, number] = [-0.5, 0.48];
	let holdingTag = false;
	if (leoTalk && (leoEmo === 'angry' || leoEmo === 'happy') && act !== 'nametag' && act !== 'slam') {
		const g = window01(local, 8, line.speech - 4, line.speech + 8);
		leoHandR = lerp2(leoHandR, [1.1, 1.05 + Math.sin(local * 0.35) * 0.14], g);
	}
	if (act === 'slam') {
		const up: [number, number] = [1.25, 2.2];
		const down: [number, number] = [1.62, 0.98];
		if (local < 6) leoHandR = lerp2([0.62, 0.05], up, local / 6);
		else if (local < 10) leoHandR = lerp2(up, down, (local - 6) / 4);
		else leoHandR = lerp2(down, [0.62, 0.05], interpolate(local, [30, 44], [0, 1], {...clamp, easing: ease}));
	}
	if (act === 'nametag') {
		const g = window01(local, 10, line.speech, line.speech + 10);
		leoHandR = lerp2(leoHandR, [1.0, 2.35 + Math.sin(local * 0.3) * 0.05], g);
		holdingTag = g > 0.5;
	}
	if (item.kind === 'lapse') {
		const lt = frame - item.start;
		const g = interpolate(lt, [0, 8, item.dur - 8, item.dur], [0, 1, 1, 0], clamp);
		leoHandR = lerp2(leoHandR, [2.3 + Math.sin(lt * 1.7) * 0.12, 0.85 + Math.cos(lt * 2.3) * 0.06], g);
	}
	if (isLine && line.sign && line.speaker === 'leo') {
		const g = window01(local, 8, line.dur - 4, line.dur + 6);
		leoHandR = lerp2(leoHandR, [1.05, 2.0], g);
	}
	const phoneMode = isLine ? line.phone : undefined;
	const miaPhone = !!phoneMode && MIA_PHONE.includes(phoneMode);
	const holdingPhone = !!phoneMode && !miaPhone;
	if (holdingPhone) {
		const prevPhone = index > 0 && TIMELINE[index - 1].kind === 'line' && (TIMELINE[index - 1] as Line).phone;
		const g = prevPhone ? 1 : interpolate(local, [0, 8], [0, 1], {...clamp, easing: ease});
		leoHandR = lerp2(leoHandR, [0.42, 1.05], g);
	}
	let leoHandLv: [number, number] = leoHandL;
	if (act === 'canLook') leoHandLv = lerp2(leoHandL, [-0.55, 1.3], window01(local, 10, line.dur - 6, line.dur + 6));
	const sigh = act === 'sigh' ? Math.sin(Math.min(1, local / line.speech) * Math.PI) : 0;
	const toCam = act === 'toCamera';

	const leoPose: Pose = {
		frame,
		emotion: leoEmo,
		open: leoTalk ? mouthFlap(local, line.speech, 1.3, line.li) : 0,
		blink: blinkAt(frame, 97, 11),
		look: isLine && line.away && local > 6 ? [-1, 0.6] : toCam ? [0, 0] : act === 'canLook' ? [-0.6, 0.2] : holdingPhone && (leoTalk || phoneMode !== 'hold') ? [0.4, -0.85] : leoEmo === 'sad' && !leoTalk ? [0.5, -0.7] : [1, 0.05],
		tilt: (leoTalk ? Math.sin(frame * 0.17) * 0.04 : 0) + (leoEmo === 'sad' ? -0.07 : leoEmo === 'happy' ? 0.04 : 0),
		bob: Math.sin(frame * 0.07) * 0.02 - sigh * 0.1,
		handL: leoHandLv,
		handR: leoHandR,
	};

	// Ray
	let rayHandL: [number, number] = [-0.6, 0.14];
	let rayHandR: [number, number] = [0.65, 0.12];
	if (act === 'sip') rayHandL = lerp2(rayHandL, [-0.14, 1.74], window01(local, 10, 34, 46));
	if (act === 'raiseCup') rayHandL = lerp2(rayHandL, [-1.15, 2.55], window01(local, 12, line.dur - 4, line.dur + 10));
	if (act === 'explain' || (rayTalk && line.step && local < line.speech)) {
		rayHandR = lerp2(rayHandR, [1.3, 1.45 + Math.sin(local * 0.3) * 0.06], window01(local, 9, line.speech - 2, line.speech + 8));
	}
	if (act === 'toCamera' && rayTalk) {
		rayHandR = lerp2(rayHandR, [1.25, 1.7 + Math.sin(local * 0.6) * 0.12], window01(local, 9, line.speech, line.speech + 8));
	}
	const rayOnPhone = isLine && !!line.rayphone && !(line.call === 1 && local < line.speech * 0.5);
	if (rayOnPhone) {
		const prevP = index > 0 && TIMELINE[index - 1].kind === 'line' && (TIMELINE[index - 1] as Line).rayphone;
		const g = prevP ? 1 : interpolate(local, [line.speech * 0.5, line.speech * 0.5 + 10], [0, 1], {...clamp, easing: ease});
		rayHandR = lerp2(rayHandR, [0.98, 2.05], g);
	}
	const rayLook: [number, number] = toCam
		? [0, 0]
		: act === 'lookDown'
			? [-0.4, -1]
			: line.memory && rayTalk
				? [0.5, 0.7]
				: rayFacesMia(index)
					? [1, 0]
					: [-1, 0];
	const rayPose: Pose = {
		frame,
		emotion: rayEmo,
		open: rayTalk && !(act === 'sip' && local < 44) ? mouthFlap(local, line.speech, 0.4, line.li) : 0,
		blink: blinkAt(frame, 113, 47),
		look: rayLook,
		tilt: (rayTalk ? Math.sin(frame * 0.13 + 1) * 0.03 : 0) + (rayEmo === 'smirk' ? 0.05 : 0),
		bob: Math.sin(frame * 0.06 + 2) * 0.018,
		handL: rayHandL,
		handR: rayHandR,
		openR: act === 'explain' || (rayTalk && !!line.step && local < line.speech + 8) || (toCam && rayTalk),
	};

	// Mia (sits right of the counter, faces left toward Ray)
	let miaHandL: [number, number] = [-0.6, 0.05];
	let miaHandR: [number, number] = [0.5, 0.48];
	if (miaTalk && (miaEmo === 'happy' || miaEmo === 'angry' || miaEmo === 'serious') && !miaPhone && !toCam) {
		const g = window01(local, 8, line.speech - 4, line.speech + 8);
		miaHandL = lerp2(miaHandL, [-1.0, 1.0 + Math.sin(local * 0.33) * 0.12], g);
	}
	if (toCam && miaTalk) miaHandL = lerp2(miaHandL, [-0.95, 1.6 + Math.sin(local * 0.6) * 0.12], window01(local, 9, line.speech, line.speech + 8));
	if (miaPhone) {
		const prevPhone = index > 0 && TIMELINE[index - 1].kind === 'line' && MIA_PHONE.includes((TIMELINE[index - 1] as Line).phone as never);
		const g = prevPhone ? 1 : interpolate(local, [0, 8], [0, 1], {...clamp, easing: ease});
		miaHandL = lerp2(miaHandL, [-0.35, 1.0], g);
	}
	const miaPose: Pose = {
		frame,
		emotion: miaEmo,
		open: miaTalk ? mouthFlap(local, line.speech, 2.1, line.li) : 0,
		blink: blinkAt(frame, 89, 29),
		look: isLine && line.away && local > 10 ? [1, 0.6] : toCam ? [0, 0] : miaPhone && miaTalk ? [-0.3, -0.85] : miaEmo === 'sad' && !miaTalk ? [-0.5, -0.7] : [-1, 0.05],
		tilt: (miaTalk ? Math.sin(frame * 0.15 + 2) * 0.035 : 0) + (miaEmo === 'sad' ? 0.06 : miaEmo === 'happy' ? -0.04 : 0),
		bob: Math.sin(frame * 0.065 + 1) * 0.02,
		handL: miaHandL,
		handR: miaHandR,
	};

	// Dave (EP10): arrives on the 'arrive' line, looks at Ray (to his right)
	const arriveIt = TIMELINE.find((t) => t.kind === 'line' && (t as Line).arrive);
	const arriveF = arriveIt ? arriveIt.start : Infinity;
	const daveT = frame - arriveF;
	const daveIn = daveT >= 0;
	const daveX = interpolate(daveT, [0, 26], [-7.5, 0], {...clamp, easing: Easing.out(Easing.cubic)});
	const daveWalk = daveT < 26 ? Math.abs(Math.sin(daveT * 0.5)) * 0.12 : 0;
	const daveTalk = isLine && line.speaker === 'dave' && daveIn;
	const daveEmo = emotionOf('dave', index);
	const fixIt = TIMELINE.find((t) => t.kind === 'line' && (t as Line).fix);
	const fixF = fixIt ? fixIt.start + 20 : Infinity;
	let daveHandL: [number, number] = [-0.75, 0.1];
	let daveHandR: [number, number] = [0.8, 0.1];
	const fixT = frame - fixF;
	const holdWrench = fixT > -20 && fixT < 70;
	if (holdWrench) daveHandL = lerp2(daveHandL, [-1.2, 2.0], interpolate(fixT, [-20, -8, 50, 70], [0, 1, 1, 0], {...clamp, easing: ease}));
	if (daveTalk && (daveEmo === 'happy' || daveEmo === 'smirk')) {
		const g = window01(local, 8, line.speech - 4, line.speech + 8);
		daveHandR = lerp2(daveHandR, [1.25, 1.2 + Math.sin(local * 0.33) * 0.12], g);
	}
	const davePose: Pose = {
		frame,
		emotion: daveEmo,
		open: daveTalk ? mouthFlap(local, line.speech, 3.3, line.li) : 0,
		blink: blinkAt(frame, 103, 5),
		look: rayTalk || (isLine && line.speaker === 'dave') ? [1, 0.05] : [-0.6, -0.1],
		tilt: (daveTalk ? Math.sin(frame * 0.16 + 3) * 0.035 : 0) + (daveEmo === 'happy' ? 0.04 : 0),
		bob: Math.sin(frame * 0.06 + 4) * 0.018 + daveWalk,
		handL: daveHandL,
		handR: daveHandR,
		openR: daveTalk && daveEmo === 'happy',
	};
	// Ray looks at Dave (left) once he's here, when Dave or Leo speaks
	// ---------- PROPS ----------
	const slamF = firstActionFrame('slam');
	const bagT = slamF === Infinity ? 999 : frame - slamF;
	const bagY = interpolate(bagT, [4, 10, 13, 16], [2.2, 0, 0.12, 0], {...clamp, easing: Easing.in(Easing.quad)});
	const bagSquash = bagT >= 10 && bagT < 14 ? 0.85 : 1;
	const serveF = firstActionFrame('serve');
	const leoCupX = interpolate(frame - serveF, [4, 22], [3.0, 2.3], {...clamp, easing: Easing.out(Easing.cubic)});
	const leoCupVisible = frame >= serveF + 4;
	const miaCupX = interpolate(frame - serveF, [4, 24], [5.2, 7.35], {...clamp, easing: Easing.out(Easing.cubic)});
	// EP4 flashback props
	const fb = isLine ? line.fb ?? 0 : 0;
	const fbStart = (st: number) => {
		const it = TIMELINE.find((t) => t.kind === 'line' && ((t as Line).fb ?? 0) >= st);
		return it ? it.start : Infinity;
	};
	// EP6-EP8 Leo's sketchbook sits closed on the counter all episode (no dust puff)
	const sketchAge = 999;
	const showSketch = true;
	// EP7+ director's note: Leo's drawing of Ray stays pinned on the stall wall from frame 0 (fully grown, no sway)
	const pinAge = 999;
	// 16:9: props sit top-left in Ray close-ups, top-right in Leo close-ups (the free side of the frame)
	const propRight = isLine && line.shot === 'leo';
	// EP3 chat: messages visible before this line (previous line in the same chat run, else one less)
	const chatN = isLine ? line.chat ?? 0 : 0;
	const prevItem = index > 0 ? (TIMELINE[index - 1] as Timed & Line) : null;
	const chatPrev = prevItem && prevItem.kind === 'line' && prevItem.phone === line.phone ? prevItem.chat ?? 0 : chatN - 1;
	// EP10 tea sign: pinned on the wall after Leo shows it
	const signIt = TIMELINE.find((t) => t.kind === 'line' && (t as Line).sign);
	const signEnd = signIt ? TIMELINE.filter((t) => t.kind === 'line' && (t as Line).sign).reduce((m, t) => Math.max(m, t.start + t.dur), 0) : Infinity;
	const signAge = isLine && line.sign ? frame - signIt!.start : 0;
	// EP10 call card
	const call = isLine ? line.call ?? 0 : 0;
	const callIt = TIMELINE.find((t) => t.kind === 'line' && (t as Line).call === 1);
	const call2It = TIMELINE.find((t) => t.kind === 'line' && (t as Line).call === 2);
	const callAge = callIt ? frame - (callIt.start + callIt.speech + 4) : -1;
	const call2Age = call2It ? frame - call2It.start : 0;
	const pourF = firstActionFrame('pour');
	const pourT = frame - pourF;
	const momN = 0;

	// ---------- CAMERA ----------
	const shot = (vertical ? SHOTS_V : SHOTS)[isLine ? line.shot ?? 'wide' : 'wide'];
	const push = isLine ? interpolate(local, [0, item.dur], [0, 1], clamp) : 0;
	let camW = cover ? 8.2 : shot.w * (1 - 0.035 * push);
	let camX = cover ? (SHOW_MIA ? 6.65 : 1.5) : shot.x;
	let camY = cover ? 1.25 : shot.y;
	// 9:16: slide Leo left while the phone screen is up so it doesn't cover his face
	if (!cover && vertical && isLine && line.phone && line.phone !== 'hold' && line.phone !== 'miahold') camX += line.shot === 'leo' || line.shot === 'mia' ? 1.0 : 0;
	if (!cover && act === 'slam' && local > 9 && local < 22) {
		const k = (22 - local) / 12;
		camX += Math.sin(local * 2.7) * 0.08 * k;
		camY += Math.cos(local * 3.3) * 0.06 * k;
		camW *= 1 - 0.01 * k;
	}

	// memory grade weight (smooth)
	let mem = 0;
	for (let k = -8; k <= 8; k++) mem += isMemory(frame + k) ? 1 : 0;
	mem /= 17;

	// step card
	let stepAge = 0;
	if (isLine && line.step) {
		const first = TIMELINE.find((t) => t.kind === 'line' && (t as Line).step === line.step)!;
		stepAge = frame - first.start;
	}

	return (
		<AbsoluteFill style={{background: '#121833'}}>
			<AbsoluteFill style={{filter: mem > 0 ? `sepia(${(0.3 * mem).toFixed(3)}) saturate(${(1 + 0.12 * mem).toFixed(3)}) contrast(${(1 + 0.05 * mem).toFixed(3)})` : undefined}}>
			<ThreeCanvas
				width={width}
				height={height}
				orthographic
				camera={{position: [0, 0, 50], zoom: width / 16, near: 0.1, far: 200}}
				gl={{antialias: true, preserveDrawingBuffer: true}}
			>
				<CameraRig x={camX} y={camY} w={camW} width={width} />
				<Set frame={frame} fixed={frame - fixF} />
				<group position={RAY_POS}>
					<Ray p={rayPose} cupInHand frame={frame} />
					{rayOnPhone ? (
						<group position={[rayPose.handR[0] - 0.05, rayPose.handR[1] + 0.1, 0.62]} rotation={[0, 0, -0.3]}>
							<SmallPhone />
						</group>
					) : null}
				</group>
				{daveIn ? (
					<group position={[DAVE_POS[0] + daveX, DAVE_POS[1], DAVE_POS[2]]}>
						<Dave p={davePose} wrench={holdWrench} />
					</group>
				) : null}
				{frame < fixF + 10 ? (
					<group position={[5.55, COUNTER_TOP + 0.12, -0.9]} scale={[0.85, 0.85, 1]}>
						<SoupPot frame={frame} />
					</group>
				) : null}
				{daveT > 26 ? (
					<group position={[0.55, COUNTER_TOP + 0.28, -0.88]} scale={[0.85, 0.85, 1]}>
						<ToolBag />
					</group>
				) : null}
				{leoCupVisible && daveIn ? (
					<group position={[interpolate(frame - serveF, [4, 22], [3.4, 3.05], {...clamp, easing: Easing.out(Easing.cubic)}), COUNTER_TOP + 0.22, -0.89]}>
						<Cup steam={1} frame={frame + 60} band="#d08a2e" />
					</group>
				) : null}
				{/* stall wall: Mia's 'No filter' photo, Leo's win list, tea sign (EP10) */}
				<group position={[6.75, 2.25, -4.8]}>
					<WallPhoto />
				</group>
				<group position={[7.3, 1.85, -4.79]}>
					<WinList />
				</group>
				{frame >= signEnd ? (
					<group position={[3.05, 2.3, -4.8]}>
						<TeaSignPin age={frame - signEnd} />
					</group>
				) : null}
				{/* counter props (in front of counter top) */}
				{bagT >= 4 ? (
					<group position={[0.95, COUNTER_TOP + 0.36 + bagY, -0.9]} scale={[2 - bagSquash, bagSquash, 1]}>
						<BagShape />
					</group>
				) : null}
				{leoCupVisible ? (
					<group position={[leoCupX, COUNTER_TOP + 0.22, -0.88]}>
						<Cup steam={1} frame={frame + 20} band="#2f6fb5" />
					</group>
				) : null}
				{SHOW_MIA && leoCupVisible ? (
					<group position={[miaCupX, COUNTER_TOP + 0.22, -0.88]}>
						<Cup steam={1} frame={frame + 40} band="#c2557a" />
					</group>
				) : null}
				{SHOW_MIA ? (
					<group position={[6.75, COUNTER_TOP + 0.3, -0.92]}>
						<MiaBag />
					</group>
				) : null}
				{SHOW_MIA ? (
					<group position={MIA_POS}>
						<Mia p={miaPose} holdingPhone={miaPhone} />
					</group>
				) : null}
				{pourT >= 0 && pourT < 70 ? <PourPot t={pourT} /> : null}
				{showSketch ? (
					<group position={[1.45, COUNTER_TOP + 0.15, -0.85]} scale={[1.15, 1.15, 1]}>
						<Sketchbook frame={frame} age={sketchAge} />
					</group>
				) : null}
				{pinAge >= 0 ? (
					<group position={[5.55, 2.05, -4.8]}>
						<PinnedDrawing age={pinAge} />
					</group>
				) : null}
				{isLine && line.sign && line.speaker === 'leo' ? (
					<group position={[LEO_POS[0] + leoHandR[0] + 0.05, LEO_POS[1] + leoHandR[1] + 0.45, 0.5]} scale={[1.3, 1.3, 1]}>
						<TeaSignPin age={local} />
					</group>
				) : null}
				<group position={LEO_POS}>
					<Leo p={leoPose} holdingTag={holdingTag} showCan holdingPhone={holdingPhone} />
				</group>
			</ThreeCanvas>
			</AbsoluteFill>

			{TIMELINE.filter((t) => t.kind === 'line' && (VOICE as {dur: Record<string, number>}).dur[String(t.li)]).map((t) => (
				<Sequence key={t.li} from={t.start} durationInFrames={t.dur} layout="none">
					<Audio src={staticFile(`audio/line_${String(t.li).padStart(2, '0')}.mp3`)} />
				</Sequence>
			))}
			{HOST && !cover ? (
				<Sequence from={TIMELINE[TIMELINE.length - 1].start + HOST.delay} durationInFrames={HOST_FRAMES + 10} layout="none">
					<Audio src={staticFile(HOST.file)} />
				</Sequence>
			) : null}
			{cover ? (
				<CoverOverlay />
			) : (
				<>
					{isLine ? <Bug vertical={vertical} /> : null}
					{isLine && line.step ? <StepCard step={line.step} age={stepAge} vertical={vertical} /> : null}
					{isLine && phoneMode && phoneMode !== 'hold' && phoneMode !== 'miahold' ? <PhoneScreen mode={phoneMode} {...segInfo(index, 'phone')} frame={frame} vertical={vertical} momN={momN} chatN={chatN} chatPrev={chatPrev} /> : null}
					{fb ? <StoryProps age={frame - fbStart(1)} stage={fb} age2={frame - fbStart(2)} vertical={vertical} right={propRight} /> : null}
					{isLine && line.sign ? <TeaSignCard age={signAge} vertical={vertical} right low={!!line.step} /> : null}
					{call ? <CallCard stage={call} age={call === 1 ? callAge : 99} age2={call2Age} vertical={vertical} right low={!!line.step} /> : null}
					{isLine ? <Captions line={line} local={local} vertical={vertical} /> : null}
					{item.kind === 'title' ? <TitleCard local={frame - item.start} dur={item.dur} vertical={vertical} /> : null}
					{item.kind === 'quote' ? <QuoteCard local={frame - item.start} dur={item.dur} vertical={vertical} /> : null}
					{item.kind === 'end' ? <EndCard local={frame - item.start} dur={item.dur} vertical={vertical} hideFooter={!!HOST && !vertical} /> : null}
					{item.kind === 'end' && HOST ? (
						<Captions line={{kind: 'line', speaker: 'host' as never, text: HOST.text, start: 0, dur: HOST_FRAMES, speech: HOST_FRAMES, li: -1}} local={frame - item.start - HOST.delay} vertical={vertical} bottom={vertical ? 200 : undefined} />
					) : null}
				</>
			)}
		</AbsoluteFill>
	);
};

// start frame + first-line speech of a run of consecutive lines sharing the same phone mode / money flag
const segInfo = (index: number, key: 'phone' | 'money' | 'frank' | 'machine' | 'machine2' | 'pot' | 'pot2' | 'cards' | 'cards2') => {
	const cur = TIMELINE[index] as Timed & Line;
	let i = index;
	const same = (t: Timed) =>
		t.kind === 'line' &&
		(key === 'cards' ? !!(t as Line).cards : key === 'cards2' ? (t as Line).cards === 2 : key === 'pot' ? !!(t as Line).pot : key === 'pot2' ? (t as Line).pot === 2 : key === 'phone' ? samePhone((t as Line).phone, cur.phone) : key === 'frank' ? !!(t as Line).frank : key === 'machine' ? !!(t as Line).machine : key === 'machine2' ? (t as Line).machine === 2 : !!(t as Line).money);
	while (i > 0 && same(TIMELINE[i - 1])) i--;
	const first = TIMELINE[i] as Timed & Line;
	return {segStart: first.start, firstSpeech: first.speech, lineStart: cur.start, lineSpeech: cur.speech};
};

// Ray looks at the last non-Ray speaker (Mia sits on his right)
const rayFacesMia = (index: number) => {
	for (let i = index; i >= 0; i--) {
		const t = TIMELINE[i];
		if (t.kind === 'line' && (t as Line).speaker !== 'ray') return (t as Line).speaker === 'mia';
	}
	return false;
};

const chatGroup = (m?: string) => (m === 'momtype' || m === 'momans' ? 'momchat' : m);
const samePhone = (a?: string, b?: string) => chatGroup(a) === chatGroup(b);

// ---------- coffee pot (used by the 'pour' refill action) ----------
const PotShape: React.FC<{level: number}> = ({level}) => (
	<group>
		<Arc r={0.28} t={0.09} start={-Math.PI / 2} len={Math.PI} color="#1d1a2b" position={[0.42, 0.05, -0.01]} />
		<Poly pts={[[-0.42, 0.3], [-0.72, 0.5], [-0.7, 0.4], [-0.42, 0.12]]} color="#cfd8df" outline />
		<RRect w={0.9} h={0.95} r={0.2} color="#cfd8df" outline />
		<RRect w={0.72} h={0.78 * Math.max(0.02, level)} r={0.12} color="#5a3420" position={[0, -0.39 + (0.78 * Math.max(0.02, level)) / 2 - 0.0, 0.01]} />
		<RRect w={0.12} h={0.75} r={0.05} color="#ffffff" opacity={0.5} position={[-0.26, 0, 0.02]} />
		<RRect w={0.98} h={0.16} r={0.06} color="#1d1a2b" position={[0, 0.52, 0.02]} />
		<Circle r={0.08} color="#1d1a2b" position={[0, 0.66, 0.02]} />
	</group>
);

// ending: a small pot tops up Leo's cup ("Full cup. On the house.")
const PourPot: React.FC<{t: number}> = ({t}) => {
	const s = interpolate(t, [0, 8, 56, 66], [0, 1, 1, 0], {...clamp, easing: ease});
	const tilt = interpolate(t, [8, 18, 44, 54], [0, 0.8, 0.8, 0], {...clamp, easing: ease});
	return (
		<group>
			<group position={[2.9, COUNTER_TOP + 1.25, -0.8]} rotation={[0, 0, tilt]} scale={[0.7 * s, 0.7 * s, 1]}>
				<PotShape level={0.8} />
			</group>
			{t > 18 && t < 46 ? <RRect w={0.06} h={0.7} r={0.03} color="#5a3420" position={[2.38, COUNTER_TOP + 0.75, -0.79]} /> : null}
		</group>
	);
};

// Leo's backpack (flat)
const BagShape: React.FC = () => (
	<group>
		<RRect w={0.95} h={0.72} r={0.2} color="#3e6b4f" outline />
		<RRect w={0.6} h={0.3} r={0.08} color="#335a42" position={[0, -0.12, 0.01]} />
		<RRect w={0.5} h={0.06} r={0.02} color="#1d1a2b" position={[0, 0.02, 0.02]} />
		<Circle r={0.05} color="#e8c45a" position={[0.22, 0.02, 0.03]} />
	</group>
);
