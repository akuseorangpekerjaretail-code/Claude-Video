import { Easing, interpolate } from 'remotion';
import raw from './timeline.json';

export type Word = { w: string; s: number; e: number };
export type Line = {
  id: string; scene: string; speaker: string; text: string; pause: number;
  start: number; duration: number; audio: string | null; words: Word[];
  sfx?: string; chant?: boolean; counting?: boolean;
};
export type Scene = { id: string; name: string; background: string; start: number; end: number };
export type Timeline = {
  fps: number; intro: number; outro: number; outroStart: number; total: number; title: string;
  scenes: Scene[]; lines: Line[]; estimated: boolean;
};

export const timeline = raw as Timeline;
export const FPS = timeline.fps;

const byId = new Map(timeline.lines.map((l) => [l.id, l]));
export const line = (id: string): Line => {
  const l = byId.get(id);
  if (!l) throw new Error(`unknown line ${id}`);
  return l;
};
export const ls = (id: string) => line(id).start;
export const le = (id: string) => line(id).start + line(id).duration;

/** Start time of the first word in `id` matching `re` (searching from word `from`). */
export const wordAt = (id: string, re: RegExp, from = 0): number => {
  const l = line(id);
  const w = l.words.slice(from).find((x) => re.test(x.w));
  return w ? w.s : l.start;
};
export const wordEnd = (id: string, re: RegExp, from = 0): number => {
  const l = line(id);
  const w = l.words.slice(from).find((x) => re.test(x.w));
  return w ? w.e : le(id);
};

/** Who is talking at time t (for the talk-bounce). */
export const speakingAt = (t: number) =>
  timeline.lines.find((l) => t >= l.start && t < l.start + l.duration);

/** 0..1 eased progress between t0 and t1. */
export const prog = (t: number, t0: number, t1: number, ease = Easing.inOut(Easing.cubic)) =>
  interpolate(t, [t0, t1], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });

export const mix = (a: number, b: number, p: number) => a + (b - a) * p;

/** A quick decaying pulse after each word the speaker says: lively "talking" motion. */
export const talkPulse = (t: number, speaker: string) => {
  const l = speakingAt(t);
  if (!l || l.speaker !== speaker) return 0;
  let v = 0;
  for (const w of l.words) {
    const d = t - w.s;
    if (d >= 0 && d < 0.35) v = Math.max(v, Math.sin((d / 0.35) * Math.PI) * (1 - d / 0.35 * 0.3));
  }
  return v;
};

/** Deterministic pseudo random in [0,1) from an integer seed. */
export const rnd = (seed: number) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};
