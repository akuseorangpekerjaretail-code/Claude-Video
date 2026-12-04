// Screen layout for both formats. The short side is 1080 px in both, so sizes are shared;
// only where things sit changes (a row of 8 in 16:9, a 2×4 grid around the Sun in 9:16).
import { ORDER, SIZE, type Kind } from './Art';
import { line, mix, rnd, tl, win } from './timeline';

export type L = {
  W: number; H: number; P: boolean;
  cx: number; cy: number; top: number; bot: number;
  lyricY: number; lyricW: number; lyricSize: number;
  hudY: number;
};

export const mkL = (W: number, H: number): L => {
  const P = H > W;
  return P
    ? { W, H, P, cx: W / 2, cy: 860, top: 230, bot: 1490, lyricY: 1700, lyricW: 1000, lyricSize: 76, hudY: 120 }
    : { W, H, P, cx: W / 2, cy: 450, top: 40, bot: 860, lyricY: 975, lyricW: 1780, lyricSize: 70, hudY: 58 };
};

export type Pose = {
  x: number; y: number; r: number; rot?: number; sx?: number; sy?: number;
  armL?: number; armR?: number; clap?: number; opacity?: number; glow?: number;
};

export const mixPose = (a: Pose, b: Pose, p: number): Pose => ({
  ...b,
  x: mix(a.x, b.x, p), y: mix(a.y, b.y, p), r: mix(a.r, b.r, p),
  rot: mix(a.rot ?? 0, b.rot ?? 0, p),
  opacity: mix(a.opacity ?? 1, b.opacity ?? 1, p),
});

export const idx = (k: Kind) => ORDER.indexOf(k);

/** Row of 8 (16:9) or 2-column grid with the Sun in the middle (9:16). */
export const rowPose = (L: L, i: number): Pose => {
  const k = ORDER[i];
  if (L.P) {
    const col = i % 2, row = Math.floor(i / 2);
    return { x: col ? 830 : 250, y: 400 + row * 315, r: 118 * SIZE[k] };
  }
  return { x: 130 + i * (1660 / 7), y: L.cy + (i % 2 ? 22 : -22), r: 84 * SIZE[k] };
};

/** Orbit ellipse radii for planet i around the Sun at (cx, cy). */
export const orbitR = (L: L, i: number) =>
  L.P ? { rx: 140 + i * 50, ry: (140 + i * 50) * 1.12 } : { rx: 235 + i * 93, ry: (235 + i * 93) * 0.42 };

// Orbit phase: integral of a speed profile, so "nice and slow" really slows down without jumps.
const SLOW = ['c1b', 'c2b'].map((id) => [line(id).start, line(id).end]);
const speed = (t: number) => 1 - 0.7 * Math.max(...SLOW.map(([a, b]) => win(t, a, b, 0.4)));
const DT = 0.05;
const PHASE: number[] = [0];
for (let k = 1; k <= Math.ceil(tl.total / DT) + 2; k++) PHASE.push(PHASE[k - 1] + speed((k - 0.5) * DT) * DT);
export const orbitPhase = (t: number) => {
  const f = Math.max(0, t) / DT;
  const k = Math.min(PHASE.length - 2, Math.floor(f));
  return mix(PHASE[k], PHASE[k + 1], f - k);
};

export const orbitPose = (L: L, i: number, t: number, grow = 1): Pose => {
  const { rx, ry } = orbitR(L, i);
  const a = i * 2.39 + 0.6 + (orbitPhase(t) * 1.25) / (1 + i * 0.28);
  return {
    x: L.cx + Math.cos(a) * rx * grow,
    y: L.cy + Math.sin(a) * ry * grow,
    r: (L.P ? 50 : 46) * (0.6 + 0.55 * SIZE[ORDER[i]]),
  };
};

/** Floating "everywhere" spots that fill the stage. */
export const scatterPose = (L: L, i: number, t: number): Pose => {
  const spots = L.P
    ? [[230, 380], [820, 330], [540, 610], [200, 860], [870, 900], [330, 1200], [800, 1260], [540, 1420]]
    : [[220, 200], [700, 150], [1250, 210], [1700, 230], [330, 640], [880, 560], [1380, 650], [1760, 620]];
  const [x, y] = spots[i];
  return {
    x: x + Math.sin(t * 1.3 + i * 2) * 22,
    y: y + Math.cos(t * 1.1 + i * 1.3) * 18,
    r: (L.P ? 92 : 78) * (0.6 + 0.5 * SIZE[ORDER[i]]),
    rot: Math.sin(t * 1.7 + i) * 8,
  };
};

export const rndIn = (seed: number, a: number, b: number) => a + (b - a) * rnd(seed);
