import { Easing, interpolate } from 'remotion';
import raw from './timeline.json';

export type Word = { w: string; s: number; e: number };
export type Line = { id: string; section: string; text: string; start: number; end: number; words: Word[] };
export type Section = { id: string; name: string; start: number; end: number };
export type Timeline = { title: string; bpm: number; beatPhase: number; fps: number; total: number; sections: Section[]; lines: Line[] };

export const tl = raw as unknown as Timeline;
export const FPS = tl.fps;
export const BEAT = 60 / tl.bpm;

const byId = new Map(tl.lines.map((l) => [l.id, l]));
export const line = (id: string) => {
  const l = byId.get(id);
  if (!l) throw new Error(`no lyric line ${id}`);
  return l;
};
export const ls = (id: string) => line(id).start;
export const le = (id: string) => line(id).end;
/** Start times of the words in a line matching re (e.g. /clap/i). */
export const wt = (id: string, re: RegExp) => line(id).words.filter((w) => re.test(w.w)).map((w) => w.s);
/** Start time of the n-th word of a line. */
export const wn = (id: string, n: number) => line(id).words[Math.min(n, line(id).words.length - 1)].s;
export const lineAt = (t: number) => tl.lines.find((l) => t >= l.start - 0.25 && t < l.end + 0.35);

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const prog = (t: number, a: number, b: number, ease: (x: number) => number = Easing.inOut(Easing.cubic)) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;
export const back = Easing.out(Easing.back(2.2));
export const out = Easing.out(Easing.cubic);
export const elastic = Easing.out(Easing.elastic(1.2));
/** 0 → 1 → 0 window with soft edges. */
export const win = (t: number, a: number, b: number, f = 0.25) => Math.min(prog(t, a - f, a + f), 1 - prog(t, b - f, b + f));
export const rnd = (seed: number) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};
/** 1 on each beat, decaying: drives bounces in time with the music. */
export const beatPulse = (t: number, every = 1) => {
  const ph = (((t - tl.beatPhase) / (BEAT * every)) % 1 + 1) % 1;
  return Math.exp(-ph * 5);
};
/** Smooth beat sway in -1..1, peaking on the beat. */
export const sway = (t: number, every = 2) => Math.cos(((t - tl.beatPhase) / (BEAT * every)) * Math.PI * 2);
/** Short pop after each listed time: 0 → 1 → 0 over len seconds. */
export const hits = (t: number, times: number[], len = 0.4) =>
  times.reduce((v, s) => (t >= s && t < s + len ? Math.max(v, Math.sin(((t - s) / len) * Math.PI)) : v), 0);
/** Index of the latest time ≤ t (or -1). */
export const lastIdx = (t: number, times: number[]) => times.reduce((k, s, i) => (t >= s ? i : k), -1);

/** Mouth-open amount 0..1 from sung word timings (everyone sings along). */
export const singing = (t: number) => {
  let v = 0;
  for (const l of tl.lines) {
    if (t < l.start - 0.05 || t > l.end + 0.1) continue;
    for (const w of l.words) {
      const d = t - w.s;
      const len = Math.max(0.18, w.e - w.s);
      if (d >= 0 && d < len) v = Math.max(v, Math.sin((d / len) * Math.PI));
    }
  }
  return v;
};
