import { Easing, interpolate } from 'remotion';
import raw from './timeline.json';

export type Word = { w: string; d: string; j: boolean; s: number; e: number };
export type Line = { id: string; sec: string; who: 'lead' | 'kids' | 'all'; text: string; words: Word[]; sung: boolean; start: number; end: number };
export type Timeline = { title: string; audio: string; bpm: number; beat0: number; total: number; lines: Line[] };

export const tl = raw as unknown as Timeline;
export const FPS = 30;
export const BEAT = 60 / tl.bpm;

/** Line by index in story/planets.json (0-based). */
export const L = (i: number) => tl.lines[i];
/** Start time of word k of line i. */
export const ws = (i: number, k: number) => tl.lines[i].words[k].s;

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const prog = (t: number, a: number, b: number, ease: (x: number) => number = Easing.inOut(Easing.cubic)) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });
export const pop = (t: number, a: number, d = 0.45) => prog(t, a, a + d, Easing.out(Easing.back(2.2)));
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;
export const rnd = (seed: number) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};
/** 1 right on each beat of the song, decaying until the next: bounces in time with the music. */
export const beatPulse = (t: number, every = 1) => {
  const ph = (((t - tl.beat0) / (BEAT * every)) % 1 + 1) % 1;
  return Math.exp(-ph * 5);
};
/** Smooth sway, one cycle per `every` beats. */
export const sway = (t: number, every = 2, phase = 0) => Math.sin(((t - tl.beat0) / (BEAT * every)) * Math.PI * 2 + phase);
/** Short bump (0..1..0) after each listed time. */
export const hits = (t: number, times: number[], len = 0.35) =>
  times.reduce((v, s) => (t >= s && t < s + len ? Math.max(v, Math.sin(((t - s) / len) * Math.PI)) : v), 0);

/** How open a singer's mouth is: follows the sung words of the given voices. */
export const talk = (t: number, who: Array<Line['who']>) => {
  for (const ln of tl.lines) {
    if (!ln.sung || !who.includes(ln.who) || t < ln.start - 0.05 || t > ln.end + 0.05) continue;
    for (const w of ln.words) {
      if (t >= w.s && t <= w.e) {
        const p = (t - w.s) / Math.max(0.12, w.e - w.s);
        return 0.35 + 0.65 * Math.sin(Math.min(1, p) * Math.PI) * (0.75 + 0.25 * Math.sin(t * 31));
      }
    }
  }
  return 0;
};
