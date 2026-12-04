import { Easing, interpolate } from 'remotion';
import raw from './timeline.json';

export type Word = { w: string; s: number; e: number };
export type Singer = 'lead' | 'kids' | 'all';
export type Line = { id: string; singer: Singer; text: string; section: string; start: number; end: number; words: Word[] };
export type Timeline = {
  title: string; bpm: number; beat: number; beat0: number; fps: number; total: number; lines: Line[];
  cues: { leadTags: number[]; kidsTags: number[] };
};

export const tl = raw as unknown as Timeline;
export const FPS = tl.fps;
export const BEAT = tl.beat;
export const BAR = BEAT * 4;

export const L = (i: number) => tl.lines[i];
export const ls = (i: number) => tl.lines[i].start;
export const le = (i: number) => tl.lines[i].end;
/** Start time of the n-th word in line i. */
export const ws = (i: number, n: number) => tl.lines[i].words[n].s;
/** Start times of the words in line i that match re. */
export const wt = (i: number, re: RegExp) => tl.lines[i].words.filter((w) => re.test(w.w)).map((w) => w.s);

export const prog = (t: number, a: number, b: number, ease: (x: number) => number = Easing.inOut(Easing.cubic)) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;
/** 0 → 1 → 0 window with soft edges. */
export const win = (t: number, a: number, b: number, f = 0.2) => Math.min(prog(t, a - f, a + f), 1 - prog(t, b - f, b + f));
export const rnd = (seed: number) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};
export const back = Easing.out(Easing.back(1.8));
export const outC = Easing.out(Easing.cubic);

/** Beat index at time t (fractional), on the song's 126 BPM grid. */
export const beatAt = (t: number) => (t - tl.beat0) / BEAT;
/** 1 on each beat, decaying: drives bounces in time with the music. */
export const pulse = (t: number, every = 2) => {
  // gentle half-time bounce: a smooth hump every two beats (toddler pace)
  const b = beatAt(t) / every;
  const ph = b - Math.floor(b);
  return 0.5 + 0.5 * Math.cos(ph * Math.PI * 2);
};
/** Smooth side-to-side sway, one swing per beat pair. */
export const sway = (t: number, every = 4) => Math.sin((beatAt(t) / every) * Math.PI * 2);
/** Short decaying hit after each listed time. */
export const hits = (t: number, times: number[], len = 0.35) =>
  times.reduce((v, s) => (t >= s && t < s + len ? Math.max(v, Math.sin(((t - s) / len) * Math.PI)) : v), 0);
/** Time since the latest listed time (Infinity before the first). */
export const since = (t: number, times: number[]) => {
  let d = Infinity;
  for (const s of times) if (t >= s) d = Math.min(d, t - s);
  return d;
};

/** Mouth-open amount for a singer group at time t, from word timings. */
export const singing = (who: 'lead' | 'kids', t: number) => {
  let v = 0;
  for (const l of tl.lines) {
    if (t < l.start - 0.05 || t > l.end + 0.1) continue;
    if (!(l.singer === who || l.singer === 'all')) continue;
    for (const w of l.words) {
      const d = t - w.s;
      const len = Math.max(0.16, w.e - w.s);
      if (d >= 0 && d < len) v = Math.max(v, Math.sin((d / len) * Math.PI));
    }
  }
  return v;
};
