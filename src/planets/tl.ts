// Song timing for "Five Little Planets!": lyric/word times (Whisper-aligned) and the shot list.
import { Easing, interpolate } from 'remotion';
import rawTl from './timeline.json';
import rawShots from '../../story/five-planets/shots.json';

export type Word = { w: string; s: number; e: number; resp?: boolean };
export type Line = { id: string; sec: string; text: string; start: number; end: number; words: Word[] };
export type Shot = {
  id: string; type: string; start: number; end: number; lines: string[]; camera: string; desc: string;
  params: { who?: Kind; n?: number; center?: string; big?: boolean; variant?: string };
};
export type Kind = 'mercury' | 'venus' | 'earth' | 'mars' | 'jupiter' | 'sun';

export const tl = rawTl as unknown as { title: string; bpm: number; beat: number; beat0: number; fps: number; total: number; lines: Line[] };
export const SHOTS = (rawShots as unknown as { shots: Shot[] }).shots;
export const FPS = tl.fps;
export const BEAT = tl.beat;
export const BEAT0 = tl.beat0;

const byId = new Map(tl.lines.map((l) => [l.id, l]));
export const line = (id: string) => byId.get(id)!;
/** Start time of the n-th word (0-based) of a line. */
export const wt = (id: string, n: number) => line(id).words[Math.min(n, line(id).words.length - 1)].s;
/** Start times of words in a line that match a pattern. */
export const wts = (id: string, re: RegExp) => line(id).words.filter((w) => re.test(w.w)).map((w) => w.s);

export const shotAt = (t: number) => SHOTS.find((s) => t >= s.start && t < s.end) ?? SHOTS[SHOTS.length - 1];

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const prog = (t: number, a: number, b: number, ease = Easing.inOut(Easing.cubic)) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });
export const pop = (t: number, a: number, d = 0.35) => prog(t, a, a + d, Easing.out(Easing.back(2.2)));
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;
export const rnd = (seed: number) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/** Beat number (fractional) at time t. */
export const beatOf = (t: number) => (t - BEAT0) / BEAT;
/** 0..1 bounce that peaks on every beat (every = 1) or every n beats. */
export const bounce = (t: number, every = 1) => {
  const ph = (((beatOf(t) / every) % 1) + 1) % 1;
  return Math.sin(Math.min(1, ph * 1.25) * Math.PI) ** 1.2;
};
/** Squash on landing: 1 right on the beat, fades fast. */
export const thump = (t: number) => {
  const ph = ((beatOf(t) % 1) + 1) % 1;
  return Math.exp(-ph * 8);
};
/** Side-to-side sway, one swing per 2 beats. */
export const sway = (t: number) => Math.sin((beatOf(t) * Math.PI) / 2);
/** Short arch-shaped hit after each time in the list. */
export const hits = (t: number, times: number[], len = 0.45) =>
  times.reduce((v, s) => (t >= s && t < s + len ? Math.max(v, Math.sin(((t - s) / len) * Math.PI)) : v), 0);

/** How open the singer's mouth is at time t (any sung word). resp = kids' shouted answers. */
export const sing = (t: number, onlyResp = false) => {
  let v = 0;
  for (const l of tl.lines) {
    if (t < l.start - 0.05 || t > l.end + 0.1) continue;
    for (const w of l.words) {
      if (onlyResp && !w.resp) continue;
      const d = t - w.s;
      const len = Math.max(0.2, Math.min(0.5, w.e - w.s));
      if (d >= 0 && d < len) v = Math.max(v, Math.sin((d / len) * Math.PI) * 0.85 + 0.15);
    }
  }
  return v;
};
