import { Easing, interpolate } from 'remotion';
import raw from './timeline.json';

export type Word = { w: string; s: number; e: number };
export type Line = {
  id: string; scene: string; speaker: string; text: string; emoji: string; bar: number;
  start: number; duration: number; words: Word[]; chorus?: boolean; action?: string;
};
export type Scene = { id: string; name: string; from: number; to: number; start: number; end: number };
export type Timeline = { bpm: number; beat: number; bar: number; total: number; fps: number; title: string; scenes: Scene[]; lines: Line[] };

export const tl = raw as unknown as Timeline;
export const FPS = tl.fps;
export const BEAT = tl.beat;
export const BAR = tl.bar;
export const bar = (b: number) => b * BAR;

const byId = new Map(tl.lines.map((l) => [l.id, l]));
export const line = (id: string) => byId.get(id)!;
export const ls = (id: string) => line(id).start;
export const le = (id: string) => line(id).start + line(id).duration;
export const wordTimes = (id: string, re: RegExp) => line(id).words.filter((w) => re.test(w.w)).map((w) => w.s);

export const prog = (t: number, a: number, b: number, ease = Easing.inOut(Easing.cubic)) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;
export const win = (t: number, a: number, b: number, f = 0.2) => Math.min(prog(t, a - f, a + f), 1 - prog(t, b - f, b + f));
export const rnd = (seed: number) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};
/** 1 on each beat, decaying: drives bounces in time with the music. */
export const beatPulse = (t: number, every = 1) => {
  const ph = (t / (BEAT * every)) % 1;
  return Math.exp(-ph * 6);
};
/** Short decaying pulse after each listed time. */
export const hits = (t: number, times: number[], len = 0.35) =>
  times.reduce((v, s) => (t >= s && t < s + len ? Math.max(v, Math.sin(((t - s) / len) * Math.PI)) : v), 0);

const EVERYONE = new Set(['mars', 'earth', 'saturn', 'jupiter', 'neptune', 'sun', 'pluto']);
/** Mouth-open amount for a character at time t, from word timings. */
export const talkOf = (kind: string, t: number) => {
  let v = 0;
  for (const l of tl.lines) {
    if (t < l.start - 0.05 || t > l.start + l.duration + 0.1) continue;
    if (!(l.speaker === kind || (l.speaker === 'everyone' && EVERYONE.has(kind)))) continue;
    for (const w of l.words) {
      const d = t - w.s;
      const len = Math.max(0.18, w.e - w.s);
      if (d >= 0 && d < len) v = Math.max(v, Math.sin((d / len) * Math.PI));
    }
  }
  return v;
};
