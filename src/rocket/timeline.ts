import { Easing, interpolate } from 'remotion';
import raw from './timeline.json';

export type Word = { w: string; s: number; e: number };
export type Line = {
  scene: string; section: string; sectionName: string; text: string; chorus: boolean; final: boolean;
  action?: string; shout?: boolean; start: number; end: number; words: Word[];
};
export type Scene = { id: string; section: string; start: number; end: number };
export type Timeline = { title: string; fps: number; bpm: number; beat: number; t0: number; bar: number; total: number; scenes: Scene[]; lines: Line[] };

export const tl = raw as unknown as Timeline;
export const FPS = tl.fps;
export const BEAT = tl.beat;

/** Beat number (float) at time t, on the measured grid of the song. */
export const beatAt = (t: number) => (t - tl.t0) / BEAT;
/** 0..1 hop on every beat (peaks mid-beat), for bouncing in time. */
export const hop = (t: number, every = 1) => Math.abs(Math.sin((beatAt(t) / every) * Math.PI));
/** 1 right on each beat, decaying quickly (squash on landing, flashes). */
export const pulse = (t: number, every = 1) => Math.exp(-(((beatAt(t) / every) % 1 + 1) % 1) * 6);

export const prog = (t: number, a: number, b: number, ease = Easing.inOut(Easing.cubic)) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });
export const pop = (t: number, a: number, d = 0.35) => prog(t, a, a + d, Easing.out(Easing.back(2.2)));
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;

export const sceneAt = (t: number) => tl.scenes.find((s) => t >= s.start && t < s.end) ?? tl.scenes[tl.scenes.length - 1];
export const linesOf = (sc: Scene) => tl.lines.filter((l) => l.scene === sc.id && l.section === sc.section);
/** The line being sung (the newest one once it starts, so a fading line never hides the next). */
export const lineAt = (t: number) => [...tl.lines].reverse().find((l) => t >= l.start - 0.15 && t <= l.end + 0.4);

/** Start times of words in a scene matching a pattern (e.g. every "push"). */
export const wordTimes = (sc: Scene, re: RegExp) => linesOf(sc).flatMap((l) => l.words.filter((w) => re.test(w.w)).map((w) => w.s));
/** Mouth opening 0..1 from the sung words. */
export const voice = (t: number) => {
  let v = 0;
  for (const l of tl.lines) {
    if (t < l.start - 0.05 || t > l.end + 0.1) continue;
    for (const w of l.words) {
      const d = t - w.s;
      const len = Math.max(0.16, w.e - w.s);
      if (d >= 0 && d < len) v = Math.max(v, Math.sin((d / len) * Math.PI) * 0.8 + 0.2);
    }
  }
  return v;
};
/** Decaying hit after any of the listed times. */
export const hits = (t: number, times: number[], len = 0.4) =>
  times.reduce((v, s) => (t >= s && t < s + len ? Math.max(v, 1 - (t - s) / len) : v), 0);
/** Index of the last time in the list that has passed (-1 if none). */
export const countPassed = (t: number, times: number[]) => times.filter((s) => t >= s).length - 1;
/** Natural blink every few seconds, different per character. */
export const blinkOf = (t: number, seed: number) => {
  const p = (t + seed * 1.37) % (3.1 + (seed % 3) * 0.6);
  return p < 0.12 ? 1 : 0;
};
