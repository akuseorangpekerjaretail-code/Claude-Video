import { Easing, interpolate } from 'remotion';
import raw from './timeline.json';

export type Word = { w: string; s: number; e: number };
export type Line = {
  id: string; group: string; kind: 'sung' | 'spoken'; speaker: string; kids?: boolean;
  text: string; bar: number; start: number; end: number; words: Word[];
};
export type Section = { name: string; from: number; to: number; style: string; start: number; end: number };
export type Timeline = { title: string; bpm: number; beat: number; bar: number; total: number; fps: number; sections: Section[]; lines: Line[]; oldToNew?: number[][] };

export const tl = raw as unknown as Timeline;
export const FPS = tl.fps;
export const BEAT = tl.beat;
export const BAR = tl.bar;

export const prog = (t: number, a: number, b: number, ease = Easing.inOut(Easing.cubic)) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;
export const win = (t: number, a: number, b: number, f = 0.2) => Math.min(prog(t, a - f, a + f), 1 - prog(t, b - f, b + f));
export const rnd = (seed: number) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};
/** 1 on each beat, decaying: drives bounces in time with the music. */
export const beatPulse = (t: number, every = 1) => Math.exp(-((t / (BEAT * every)) % 1) * 6);
/** Short bump (0..1..0) after time s. */
export const bump = (t: number, s: number, len = 0.35) => (t >= s && t < s + len ? Math.sin(((t - s) / len) * Math.PI) : 0);

export const spoken = (id: string) => tl.lines.find((l) => l.id === id)!;
export const wordTime = (re: RegExp, after: number, before = Infinity) =>
  tl.lines.flatMap((l) => l.words).find((w) => re.test(w.w) && w.s >= after && w.s < before)?.s ?? after;

/** Mouth-open amount from word timings. Lulu sings every sung line and says her own spoken lines. */
export const talkOf = (who: string, t: number) => {
  let v = 0;
  for (const l of tl.lines) {
    if (t < l.start - 0.05 || t > l.end + 0.1) continue;
    const mine = who === 'lulu' ? l.kind === 'sung' || l.speaker === 'lulu' : l.speaker === who;
    if (!mine) continue;
    for (const w of l.words) {
      const d = t - w.s;
      const len = Math.max(0.16, w.e - w.s);
      if (d >= 0 && d < len) v = Math.max(v, l.kind === 'sung' ? Math.min(1, 0.55 + 0.45 * Math.sin(Math.min(1, d / 0.08) * Math.PI / 2)) * (d > len - 0.06 ? (len - d) / 0.06 : 1) : Math.sin((d / len) * Math.PI));
    }
  }
  return v;
};
