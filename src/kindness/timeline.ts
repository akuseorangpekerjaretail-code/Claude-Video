import { Easing, interpolate } from 'remotion';
import raw from './timeline.json';

export type Word = { w: string; s: number; e: number };
export type Line = {
  id: string; scene: string; singer: string; text: string; emoji: string; action?: string;
  start: number; end: number; words: Word[];
};
export type Scene = { id: string; name: string; theme: string; start: number; end: number };
export type Card = { id: string; scene: string; text: string; from: number };
export type Timeline = {
  title: string; fps: number; total: number; bpm: number; beat: number; firstBeat: number;
  audio: string; scenes: Scene[]; lines: Line[]; cards: Card[];
};

export const tl = raw as unknown as Timeline;
export const FPS = tl.fps;
export const BEAT = tl.beat;

const byId = new Map(tl.lines.map((l) => [l.id, l]));
export const line = (id: string) => {
  const l = byId.get(id);
  if (!l) throw new Error(`no line ${id}`);
  return l;
};
/** Time of a cue: "L07" = line start, "L07:3" = start of word 3, "L07>" = line end. */
export const at = (cue: string | number): number => {
  if (typeof cue === 'number') return cue;
  const m = /^(L\d+)(?::(\d+)|(>))?([+-][\d.]+)?$/.exec(cue);
  if (!m) throw new Error(`bad cue ${cue}`);
  const l = line(m[1]);
  const base = m[2] !== undefined ? l.words[Math.min(+m[2], l.words.length - 1)].s : m[3] ? l.end : l.start;
  return base + (m[4] ? parseFloat(m[4]) : 0);
};
export const wordsOf = (id: string, re: RegExp) => line(id).words.filter((w) => re.test(w.w)).map((w) => w.s);

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const prog = (t: number, a: number, b: number, ease = Easing.inOut(Easing.cubic)) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;
export const rnd = (seed: number) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};
/** Soft springy pop 0→1 (slight overshoot), for things appearing. */
export const pop = (t: number, a: number, len = 0.45) => {
  const p = clamp01((t - a) / len);
  return p <= 0 ? 0 : 1 + Math.sin(p * Math.PI) * 0.18 * (1 - p) * 2 - (1 - p) ** 3;
};
/** Phase within the current beat, 0..1. */
export const beatPhase = (t: number) => (((t - tl.firstBeat) / BEAT) % 1 + 1) % 1;
/** 0..1 bounce height that lands on every beat (smooth, toddler-friendly). */
export const bounce = (t: number, every = 1) => {
  const ph = ((((t - tl.firstBeat) / (BEAT * every)) % 1) + 1) % 1;
  return Math.sin(ph * Math.PI);
};
/** Short decaying pulse after each listed time. */
export const hits = (t: number, times: number[], len = 0.4) =>
  times.reduce((v, s) => (t >= s && t < s + len ? Math.max(v, Math.sin(((t - s) / len) * Math.PI)) : v), 0);

export const sceneAt = (t: number) => tl.scenes.find((s) => t >= s.start && t < s.end) ?? tl.scenes[tl.scenes.length - 1];

/** Mouth-open amount for a cast member at time t, from the sung word timings. */
export const talkOf = (kind: string, t: number, present: string[]) => {
  let v = 0;
  for (const l of tl.lines) {
    if (t < l.start - 0.05 || t > l.end + 0.1) continue;
    const sings = l.singer === kind || (l.singer === 'all' && present.includes(kind) && kind !== 'sun');
    if (!sings) continue;
    for (const w of l.words) {
      const d = t - w.s;
      const len = Math.max(0.16, Math.min(0.7, w.e - w.s));
      if (d >= 0 && d < len) v = Math.max(v, Math.sin((d / len) * Math.PI) * (len > 0.4 ? 0.85 : 1));
    }
  }
  return v;
};
