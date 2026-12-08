// Shot-by-shot choreography for "Five Little Planets!". Every shot type turns (time, shot, frame size)
// into a flat description of the stage: sky, camera, characters, props and on-screen labels.
// Layout is computed for both 16:9 and 9:16, so one timeline drives both videos.
import * as THREE from 'three';
import type { Cam, PlanetState, RocketState, SkyState, Expr } from './Flat';
import {
  Kind, Shot, beatOf, bounce, clamp01, hits, line, mix, pop, prog, rnd, sing, sway, thump, wt, wts, BEAT, BEAT0,
} from './tl';

export type Ctx = { W: number; H: number; portrait: boolean; cy: number };
export const makeCtx = (W: number, H: number): Ctx => ({ W, H, portrait: H > W, cy: H > W ? 60 : 85 });

type P2 = { x: number; y: number };
export type Fx = {
  sils?: (P2 & { r: number; o: number })[];
  pad?: P2 & { o: number };
  puffs?: (P2 & { r: number; o: number })[];
  sparkles?: (P2 & { s: number; c: string; rot: number; o: number })[];
  hearts?: (P2 & { s: number; o: number; rot: number })[];
  rocks?: (P2 & { s: number; rot: number; seed: number })[];
  fish?: (P2 & { s: number; rot: number; c: string })[];
  trees?: (P2 & { s: number; rot: number })[];
  waves?: (P2 & { s: number; o: number })[];
  swirls?: (P2 & { r: number; spin: number; o: number })[];
  speed?: (P2 & { dir: number; len: number; o: number })[];
  clouds?: (P2 & { s: number; o: number; z: number })[];
  rings?: (P2 & { rx: number; ry: number; c: string; o: number; w: number })[];
  moon?: P2 & { r: number; o: number };
  confetti?: number;
};
export type Ui = {
  badges?: (P2 & { n: number; p: number; size: number })[];
  tags?: (P2 & { text: string; p: number; color: string })[];
  big?: (P2 & { text: string; p: number; size: number; color: string; rot?: number })[];
  title?: number;
  action?: { icon: string; word: string; color: string; p: number };
  bye?: number;
};
export type Stage = { sky: SkyState; cam: Cam; planets: PlanetState[]; sun?: PlanetState; rocket?: RocketState; fx: Fx; ui: Ui };

// ---------------------------------------------------------------- cast
export const CAST: { kind: Kind; R: number; name: string; color: string }[] = [
  { kind: 'mercury', R: 62, name: 'Mercury', color: '#a99cff' },
  { kind: 'venus', R: 82, name: 'Venus', color: '#ffbf2e' },
  { kind: 'earth', R: 86, name: 'Earth', color: '#36a8ff' },
  { kind: 'mars', R: 74, name: 'Mars', color: '#ff6a4a' },
  { kind: 'jupiter', R: 124, name: 'Jupiter', color: '#ff9a4a' },
];
const IDX: Record<string, number> = { mercury: 0, venus: 1, earth: 2, mars: 3, jupiter: 4 };

// ---------------------------------------------------------------- sky palettes
const NIGHT: SkyState = { top: '#1b1452', bottom: '#4a2f98', stars: 1 };
const DAY: SkyState = { top: '#38b2ff', bottom: '#b8ecff', stars: 0, clouds: 1 };
const TINT: Record<string, SkyState> = {
  mercury: { top: '#1d1757', bottom: '#4b3d9e', stars: 1 },
  venus: { top: '#2a1556', bottom: '#8a4aa6', stars: 1 },
  earth: { top: '#0f2a68', bottom: '#2f6cc0', stars: 1 },
  mars: { top: '#2e1248', bottom: '#8c3a62', stars: 1 },
  jupiter: { top: '#24164f', bottom: '#7a4a8c', stars: 1 },
  sun: { top: '#2b1650', bottom: '#a5508a', stars: 1 },
};
const c1 = new THREE.Color(), c2 = new THREE.Color();
const mixCol = (a: string, b: string, p: number) => '#' + c1.set(a).lerp(c2.set(b), clamp01(p)).getHexString();
const mixSky = (a: SkyState, b: SkyState, p: number): SkyState => ({
  top: mixCol(a.top, b.top, p), bottom: mixCol(a.bottom, b.bottom, p),
  stars: mix(a.stars, b.stars, p), clouds: mix(a.clouds ?? 0, b.clouds ?? 0, p),
});

// ---------------------------------------------------------------- layout
/** Home spots for the five planets in a group shot. */
export const row = (c: Ctx, scale = 1): { x: number; y: number; r: number }[] => {
  if (!c.portrait) {
    const xs = [-700, -385, -45, 300, 655];
    return CAST.map((m, k) => ({ x: xs[k], y: c.cy - (k === 4 ? 10 : 0), r: m.R * 1.2 * scale }));
  }
  const pos = [[-310, 250], [0, 280], [310, 250], [-215, -170], [205, -150]];
  return CAST.map((m, k) => ({ x: pos[k][0], y: c.cy + pos[k][1], r: m.R * 1.12 * scale }));
};
const beatAfter = (t: number) => BEAT0 + Math.ceil((t - BEAT0) / BEAT - 1e-6) * BEAT;

type Arms = 'rest' | 'swing' | 'up' | 'wave' | 'waveBoth' | 'clap' | 'flex';
const armsFor = (mode: Arms, t: number, seed: number): [number, number] => {
  const b = beatOf(t);
  switch (mode) {
    case 'swing': {
      const s = Math.sin(b * Math.PI);
      return [-0.5 + 0.9 * Math.max(0, -s), -0.5 + 0.9 * Math.max(0, s)];
    }
    case 'up': return [1.25 + 0.12 * Math.sin(t * 7 + seed), 1.25 + 0.12 * Math.sin(t * 7 + seed + 1)];
    case 'wave': return [-0.7 + 0.1 * bounce(t), 1.05 + 0.4 * Math.sin(t * 10 + seed)];
    case 'waveBoth': return [1.05 + 0.4 * Math.sin(t * 10 + seed + 2), 1.05 + 0.4 * Math.sin(t * 10 + seed)];
    case 'flex': return [0.5 + 0.25 * bounce(t), 0.5 + 0.25 * bounce(t)];
    case 'clap': {
      const k = thump(t);
      const a = mix(-0.25, -0.95, k);
      return [a, a];
    }
    default: return [-0.75 + 0.18 * bounce(t), -0.75 + 0.18 * bounce(t)];
  }
};
type DanceOpt = { amp?: number; swayAmt?: number; arms?: Arms; expr?: Expr; talk?: boolean; seed?: number; spin?: number };
/** A planet grooving on the beat at a home spot. */
const dancer = (k: number, h: { x: number; y: number; r: number }, t: number, o: DanceOpt = {}): PlanetState => {
  const m = CAST[k];
  const seed = o.seed ?? k;
  const ph = t + (k % 2) * 0.0;
  const b = bounce(ph) * (o.amp ?? 22);
  const sq = thump(ph) * 0.07;
  const [armL, armR] = armsFor(o.arms ?? 'swing', t, seed);
  return {
    kind: m.kind, x: h.x, y: h.y + b, r: h.r, z: k * 6,
    rot: sway(t + k * 0.13) * (o.swayAmt ?? 0.08), sx: 1 + sq, sy: 1 - sq,
    armL, armR, expr: o.expr ?? 'happy', talk: o.talk === false ? 0 : sing(t), seed: seed + 1,
    spin: (o.spin ?? 0) + t * 0.05 + k * 0.2,
  };
};
type Sparkle = NonNullable<Fx['sparkles']>[number];
const burst = (x: number, y: number, t: number, t0: number, color: string, n = 7, dist = 140, size = 26): Sparkle[] => {
  const p = (t - t0) / 0.7;
  if (p < 0 || p > 1) return [];
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + t0;
    const d = dist * (0.35 + 0.65 * Math.sqrt(p));
    return { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, s: size * Math.sin(p * Math.PI), c: i % 2 ? '#fff6a8' : color, rot: p * 2, o: 1 };
  });
};
const SPARK = ['#ffe45e', '#ff8fc8', '#7fe0ff', '#b9ff7a', '#ffffff'];
const twinkles = (c: Ctx, t: number, n: number, seed = 1): Sparkle[] =>
  Array.from({ length: n }, (_, i) => {
    const ph = (t * 0.7 + rnd(i * 3 + seed)) % 1;
    return {
      x: (rnd(i * 7 + seed) - 0.5) * c.W * 0.95, y: c.cy + (rnd(i * 11 + seed) - 0.45) * c.H * 0.7,
      s: 22 * Math.sin(ph * Math.PI), c: SPARK[i % 5], rot: ph * 3, o: 1,
    };
  });
const cam0: Cam = { x: 0, y: 0, zoom: 1 };
const stage = (sky: SkyState, extra: Partial<Stage> = {}): Stage => ({ sky, cam: cam0, planets: [], fx: {}, ui: {}, ...extra });
const tagOf = (k: number, h: { x: number; y: number; r: number }, p: number, c: Ctx) =>
  ({ text: CAST[k].name, x: h.x, y: h.y - h.r - (c.portrait ? 62 : 56), p, color: CAST[k].color });
const badgeOf = (k: number, h: { x: number; y: number; r: number }, p: number, n = k + 1, size = 86) =>
  ({ n, x: h.x + h.r * 0.78, y: h.y + h.r * 0.95, p, size });

// ---------------------------------------------------------------- shots
type Builder = (t: number, s: Shot, c: Ctx) => Stage;

const title: Builder = (t, s, c) => {
  const H = row(c, c.portrait ? 0.82 : 0.78).map((h, k) => ({
    ...h, x: c.portrait ? (k - 2) * 205 : (k - 2) * 250 - 120, y: c.portrait ? c.cy - 120 : c.cy - 330,
  }));
  const planets = H.map((h, k) => {
    const p = pop(t, 0.5 + k * 0.5, 0.45);
    const d = dancer(k, h, t, { arms: 'rest', talk: false, amp: 14 });
    return { ...d, sx: d.sx! * p, sy: d.sy! * p, opacity: clamp01(p * 3) };
  });
  const rx = c.portrait ? 0 : 0, ry = c.portrait ? -c.H / 2 + 610 : -c.H / 2 + 250;
  return stage({ ...NIGHT, stars: prog(t, 0, 1.2) }, {
    planets,
    rocket: { x: c.portrait ? rx : 700, y: c.portrait ? ry : ry + 40, s: c.portrait ? 1.05 : 0.9, rot: Math.sin(t * 2) * 0.03 },
    fx: { pad: { x: c.portrait ? rx : 700, y: (c.portrait ? ry : ry + 40) - 128 * (c.portrait ? 1.05 : 0.9), o: 1 }, sparkles: twinkles(c, t, 6, 3) },
    ui: { title: prog(t, 0.2, 1.4) },
  });
};

const countdown: Builder = (t, s, c) => {
  const L = 'L00';
  const ry = c.cy - (c.portrait ? 120 : 60);
  const shake = prog(t, wt(L, 2), wt(L, 4) + 0.2) * Math.sin(t * 60) * 5;
  const nums = ['3', '2', '1'].map((n, i) => {
    const a = wt(L, 2 + i), b = i < 2 ? wt(L, 3 + i) : s.end + 0.1;
    return { text: n, x: c.portrait ? 0 : 520, y: c.portrait ? c.cy + 520 : c.cy + 60, p: t >= a && t < b ? pop(t, a, 0.25) : 0, size: c.portrait ? 300 : 300, color: ['#ffd23a', '#ff8fc8', '#7fe0ff'][i] };
  });
  const puffs = Array.from({ length: 6 }, (_, i) => {
    const p = prog(t, wt(L, 2) + i * 0.06, wt(L, 4) + 0.3);
    return { x: (i - 2.5) * 60, y: ry - 150 + Math.sin(i * 2) * 10, r: 30 + 40 * p * (1 + rnd(i)), o: p * 0.95 };
  });
  return stage({ ...NIGHT, top: '#160f45' }, {
    cam: { x: 0, y: ry - 40, zoom: 1.25 },
    rocket: {
      x: shake, y: ry + hits(t, [wt(L, 0)], 0.4) * 30, s: 1.1, rot: Math.sin(t * 3) * 0.02,
      flame: prog(t, wt(L, 3), wt(L, 4) + 0.2) * 0.6, talk: sing(t), look: t < wt(L, 1) ? 0 : Math.sin(t * 4) * 0.6,
    },
    fx: { pad: { x: 0, y: ry - 140, o: 1 }, puffs },
    ui: { big: nums },
  });
};

const launch: Builder = (t, s, c) => {
  const lt = t - s.start;
  const lift = 2600 * prog(lt, 0, s.end - s.start, (x) => x * x * (1.4 - 0.4 * x));
  const ry = c.cy - 60 + lift;
  const camY = c.cy - 60 + Math.max(0, lift - 40) - 120 * prog(lt, 0, 0.5);
  const funT = wts('L01', /fun/)[0];
  const puffs = Array.from({ length: 10 }, (_, i) => {
    const age = (lt * 3 + i / 10) % 1;
    return { x: Math.sin(i * 5 + lt) * 24, y: ry - 150 - age * 520, r: 26 + age * 60, o: (1 - age) * 0.9 };
  });
  return stage(mixSky(NIGHT, { ...NIGHT, top: '#2a1a6e', bottom: '#5b3aa8' }, prog(lt, 0, 3)), {
    cam: { x: 0, y: camY, zoom: 1.1 },
    rocket: { x: Math.sin(lt * 3) * 30, y: ry, s: 1.05, rot: Math.sin(lt * 3) * -0.08, flame: 1, talk: sing(t), expr: t > funT ? 'joy' : undefined },
    fx: {
      puffs: lt > 0.1 ? puffs : [],
      pad: { x: 0, y: c.cy - 60 - 140, o: 1 },
      speed: [-1, 1].map((k) => ({ x: k * 130, y: ry + 40, dir: -Math.PI / 2, len: 220, o: prog(lt, 0.4, 0.9) })),
      sparkles: burst(0, ry + 40, t, funT, '#ffd23a', 9, 260, 34),
    },
  });
};

const lookup: Builder = (t, s, c) => {
  const L = 'L02';
  const H = row(c);
  const rx = c.portrait ? 0 : -720, ry = c.portrait ? c.cy - 390 : c.cy - 210;
  const lk = t < wt(L, 2) ? -1 : t < wt(L, 3) ? 1 : Math.sin(t * 3);
  return stage(NIGHT, {
    cam: { x: 0, y: 0, zoom: mix(1, 1.04, prog(t, s.start, s.end)) },
    rocket: { x: rx, y: ry + Math.sin(t * 3) * 12, s: c.portrait ? 0.85 : 0.8, rot: lk * 0.12, flame: 0.35, talk: sing(t), look: lk },
    fx: { sils: H.map((h, k) => ({ x: h.x, y: h.y + Math.sin(t * 2 + k) * 8, r: h.r, o: pop(t, s.start + 0.6 + k * BEAT, 0.4) })) },
    ui: { big: H.map((h, k) => ({ text: '?', x: h.x, y: h.y + 4, p: pop(t, s.start + 0.6 + k * BEAT, 0.4) * (1 + 0.1 * bounce(t)), size: h.r * 1.2, color: '#ffffff' })) },
  });
};

const meetFive: Builder = (t, s, c) => {
  const L = 'L03';
  const H = row(c);
  const t0 = beatAfter(wt(L, 0) + 0.2);
  const waveT = wt(L, 3);
  const planets = H.map((h, k) => {
    const p = pop(t, t0 + k * BEAT, 0.4);
    const d = dancer(k, h, t, { arms: t > waveT ? 'wave' : 'swing', seed: k * 3 });
    return { ...d, sx: d.sx! * p, sy: d.sy! * p, opacity: clamp01(p * 4) };
  });
  return stage(NIGHT, {
    planets,
    fx: {
      sils: H.map((h, k) => ({ x: h.x, y: h.y, r: h.r, o: 1 - prog(t, t0 + k * BEAT, t0 + k * BEAT + 0.15) })),
      sparkles: H.flatMap((h, k) => burst(h.x, h.y, t, t0 + k * BEAT, CAST[k].color, 7, h.r * 1.6) ?? []),
    },
    ui: {
      big: [{ text: '5', x: 0, y: c.portrait ? c.cy + 560 : c.cy + 330, p: pop(t, wt(L, 0), 0.35) * (1 - prog(t, waveT - 0.3, waveT)), size: 200, color: '#ffd23a' }],
      badges: [],
    },
  });
};

/** Big hero intro of one planet with its number and name. */
const meet: Builder = (t, s, c) => {
  const k = IDX[s.params.who!];
  const L = s.lines[0];
  const isJ = s.params.who === 'jupiter';
  const R = CAST[k].R * (c.portrait ? (isJ ? 2.45 : 2.7) : isJ ? 1.85 : 2.35);
  const lt = t - s.start;
  const side = k % 2 ? 1 : -1;
  const enter = prog(lt, 0, 0.95, (x) => x);
  const home = { x: 0, y: c.cy + (c.portrait ? 40 : -10), r: R };
  let x = home.x, y = home.y;
  if (isJ) y = mix(-c.H / 2 - R, home.y, prog(lt, 0, 1.2));
  else {
    x = mix(side * (c.W / 2 + R + 80), home.x, enter);
    y = home.y + Math.abs(Math.sin(enter * Math.PI * 2)) * 140 * (1 - enter);
  }
  const words = line(L).words;
  const nameT = words[2].s;
  const lastWords = words.slice(3).map((w) => w.s);
  const extra: Partial<PlanetState> = {};
  const fx: Fx = {};
  let arms: Arms = 'swing';
  if (s.params.who === 'mercury') fx.sparkles = burst(home.x + R * 0.9, home.y + R * 0.8, t, wts(L, /bright/)[0] ?? 99, '#fff6a8', 8, 120, 30);
  if (s.params.who === 'venus') extra.glow = 0.4 + 0.6 * prog(t, wts(L, /shining/)[0] ?? 99, (wts(L, /bright/)[0] ?? 99) + 0.3);
  if (s.params.who === 'earth') fx.hearts = t > (wts(L, /home/)[0] ?? 99) ? [{ x: home.x + R * 0.95, y: home.y + R * 0.9 + 30 * prog(t, wts(L, /home/)[0], s.end), s: 46 * pop(t, wts(L, /home/)[0]), o: 1, rot: 0.2 }] : [];
  if (s.params.who === 'mars') extra.glow = prog(t, wts(L, /red/)[0] ?? 99, (wts(L, /red/)[0] ?? 99) + 0.4);
  if (isJ) {
    const mt = wts(L, /mighty/)[0] ?? 99;
    if (t > mt) arms = 'flex';
    extra.sx = 1 + 0.08 * hits(t, wts(L, /wide/), 0.6);
  }
  const d = dancer(k, { x, y, r: R }, t, { arms: lt < 0.9 ? 'up' : arms, amp: 16, seed: k });
  const p: PlanetState = { ...d, ...extra, sx: (d.sx ?? 1) * (extra.sx ?? 1), x: d.x, y: lt < 1.0 ? y : d.y };
  return stage(TINT[s.params.who!], {
    cam: isJ ? { x: 0, y: c.cy * 0.3, zoom: mix(1.35, 1, prog(lt, 0.2, 2.2)) } : { x: 0, y: 0, zoom: mix(1, 1.05, prog(lt, 0, 4)) },
    planets: [p],
    fx: { ...fx, sparkles: [...(fx.sparkles ?? []), ...twinkles(c, t, 5, k + 10)] },
    ui: {
      badges: [badgeOf(k, home, pop(t, words[0].s, 0.4), s.params.n, c.portrait ? 150 : 128)],
      tags: [{ ...tagOf(k, home, pop(t, nameT, 0.4), c), y: home.y - R - (c.portrait ? 90 : 70) }],
    },
  });
  void lastWords;
};

const zoom: Builder = (t, s, c) => {
  const lt = t - s.start;
  const sunR = c.portrait ? 150 : 135;
  const rx = c.portrait ? 380 : 560, ry = c.portrait ? 330 : 205;
  const cx = 0, cy = c.cy + (c.portrait ? 40 : 0);
  const a = -Math.PI / 2 - 0.6 + lt * 2.6;
  const mx = cx + Math.cos(a) * rx, my = cy + Math.sin(a) * ry;
  const front = Math.sin(a) < 0;
  const vel = Math.atan2(Math.cos(a) * ry, -Math.sin(a) * rx);
  const m = dancer(0, { x: mx, y: my, r: CAST[0].R * (c.portrait ? 1.5 : 1.45) * (front ? 1.08 : 0.9) }, t, { arms: 'wave', amp: 6 });
  return stage(TINT.sun, {
    sun: { kind: 'sun', x: cx, y: cy, r: sunR, z: 0, expr: 'joy', arms: false, spin: t * 0.02, sx: 1 + 0.03 * bounce(t), sy: 1 + 0.03 * bounce(t), seed: 50 },
    planets: [{ ...m, z: front ? 200 : -200, rot: vel * 0.0 + Math.sin(t * 5) * 0.06 }],
    fx: {
      rings: [{ x: cx, y: cy, rx, ry, c: '#ffd9a0', o: 0.45, w: 6 }],
      speed: [{ x: mx, y: my, dir: vel, len: 170, o: 0.9 }],
    },
  });
};

const cloudy: Builder = (t, s, c) => {
  const L = 'L07';
  const R = CAST[1].R * (c.portrait ? 2.6 : 2.3);
  const home = { x: 0, y: c.cy + (c.portrait ? 40 : -10), r: R };
  const lovely = wts(L, /lovely/)[0];
  const part = prog(t, wt(L, 0), wts(L, /planet/)[0] + 0.3);
  const clouds = Array.from({ length: 6 }, (_, i) => {
    const a = (i / 6) * Math.PI * 2 + (t - s.start) * 0.45;
    const rr = R * mix(0.55, 1.35, part) + (i % 2) * 40;
    return { x: home.x + Math.cos(a) * rr * 1.25, y: home.y + Math.sin(a) * rr * 0.75, s: R * 0.55 * (0.8 + 0.25 * (i % 3)), o: 1, z: Math.sin(a) < 0 ? 300 : -300 };
  });
  const d = dancer(1, home, t, { arms: t > lovely ? 'up' : 'swing', amp: 12, expr: t > lovely ? 'joy' : 'happy' });
  return stage(TINT.venus, {
    planets: [{ ...d, blush: prog(t, lovely, lovely + 0.4), look: [Math.sin(t * 2) * 0.6, 0] }],
    fx: {
      clouds,
      hearts: t > lovely ? [0, 1, 2].map((i) => {
        const p = prog(t, lovely + i * 0.25, lovely + i * 0.25 + 1.6, (x) => x);
        return { x: home.x + (i - 1) * R * 0.7, y: home.y + R * 0.9 + p * 260, s: 38 * Math.sin(Math.min(1, p * 2) * Math.PI / 2) * (1 - p * 0.3), o: 1 - prog(p, 0.7, 1), rot: Math.sin(t * 4 + i) * 0.3 };
      }) : [],
    },
  });
};

const oceans: Builder = (t, s, c) => {
  const L = 'L09';
  const R = CAST[2].R * (c.portrait ? 2.75 : 2.45);
  const home = { x: 0, y: c.cy + (c.portrait ? 20 : -20), r: R };
  const oceanT = wts(L, /oceans/)[0], forestT = wts(L, /forests/)[0], meT = wts(L, /me/)[0];
  const d = dancer(2, home, t, { arms: t > meT ? 'waveBoth' : 'swing', amp: 10, expr: t > meT ? 'joy' : 'happy', spin: 0.15 });
  const trees = [-0.42, -0.14, 0.14, 0.42].map((a, i) => {
    const ang = Math.PI / 2 + a;
    const p = pop(t, forestT + i * 0.12, 0.35);
    return { x: home.x + Math.cos(ang) * R * 0.97, y: d.y + Math.sin(ang) * R * 0.97, s: R * 0.24 * p, rot: a * -1 };
  });
  const fish = [0, 1].map((i) => {
    const t0 = beatAfter(oceanT) + i * 1.0;
    const p = (t - t0) / 0.9;
    const sideX = (i ? 1 : -1);
    if (p < 0 || p > 1) return null;
    return { x: home.x + sideX * (R * 1.05 + 40 + p * 110), y: home.y - R * 0.35 + Math.sin(p * Math.PI) * 170, s: 34, rot: sideX * (0.9 - p * 1.8) * -1 + (sideX < 0 ? Math.PI : 0), c: i ? '#ff8fc8' : '#ffb03a' };
  }).filter(Boolean) as Fx['fish'];
  const waves = [[-0.45, -0.35], [0.3, -0.55], [0.5, 0.1]].map(([u, v], i) => ({ x: home.x + u * R, y: d.y + v * R, s: R * 0.22, o: pop(t, oceanT + i * 0.1, 0.3) * (0.6 + 0.4 * Math.sin(t * 6 + i)) }));
  return stage(TINT.earth, {
    cam: { x: 0, y: home.y * 0.3, zoom: mix(1, 1.1, prog(t, s.start, s.end)) },
    planets: [d],
    fx: { trees, fish, waves, hearts: t > meT ? [{ x: home.x, y: home.y + R + 70, s: 54 * pop(t, meT), o: 1, rot: Math.sin(t * 5) * 0.15 }] : [] },
  });
};

const orbit: Builder = (t, s, c) => {
  const lt = t - s.start;
  const sun = s.params.center === 'sun';
  const big = !!s.params.big;
  const cx = 0, cy = c.cy + (c.portrait ? 70 : 0);
  const rx = c.portrait ? 345 : 650, ry = c.portrait ? 470 : 205;
  const floatL = s.lines[1];
  const floatK = floatL ? prog(t, line(floatL).start - 0.3, line(floatL).start + 0.5) : 0;
  const planets = CAST.map((m, k) => {
    const a = (k / 5) * Math.PI * 2 + lt * 0.75 + Math.PI / 2;
    const depth = -Math.sin(a);
    const scale = (c.portrait ? 1.25 : 1.15) * (0.82 + 0.22 * depth);
    const h = { x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry + Math.sin(t * 2 + k) * 30 * floatK, r: m.R * scale * (k === 4 ? 0.9 : 1.05) };
    const d = dancer(k, h, t, { arms: floatK > 0.5 ? 'up' : 'swing', amp: 18 * (1 - floatK * 0.6) });
    return { ...d, z: depth * 150 + 10 * k };
  });
  return stage(sun ? TINT.sun : NIGHT, {
    sun: sun ? { kind: 'sun', x: cx, y: cy, r: c.portrait ? 135 : 120, z: 0, expr: 'joy', arms: false, spin: t * 0.02, sx: 1 + 0.04 * bounce(t), sy: 1 + 0.04 * bounce(t), seed: 50, talk: 0 } : undefined,
    planets,
    fx: {
      rings: big ? ['#ff7a7a', '#ffc94a', '#7fe08a', '#5fc8ff', '#b28cff'].map((col, i) => ({ x: cx, y: cy, rx: rx * (0.78 + i * 0.1), ry: ry * (0.78 + i * 0.1), c: col, o: 0.55, w: 8 })) : [{ x: cx, y: cy, rx, ry, c: '#c9b6ff', o: 0.35, w: 5 }],
      sparkles: twinkles(c, t, big ? 10 : 5, 21),
      confetti: big ? 0.45 : 0,
    },
  });
};

const dance: Builder = (t, s, c) => {
  const [La, Lb] = s.lines;
  const variant = s.params.variant;
  const H = row(c);
  const highT = wts(La, /high/)[0];
  const blueT = Lb ? (wts(Lb, /blue/)[0] ?? line(Lb).start) : s.end;
  const skyP = prog(t, highT - 0.6, highT + 0.6);
  const sky = mixSky(NIGHT, DAY, skyP);
  const partB = Lb ? t >= line(Lb).start - 0.25 : false;
  const lt = t - s.start;
  const planets = H.map((h, k) => {
    if (!partB) {
      // "Round and round, way up high"
      const up = prog(t, highT - 0.3, highT + 0.4) * (c.portrait ? 110 : 90);
      if (variant === 'conga') {
        const rx = c.portrait ? 330 : 640, ry = c.portrait ? 420 : 200;
        const a = lt * 1.4 - k * 0.62;
        const hh = { x: Math.cos(a) * rx, y: c.cy + Math.sin(a) * ry * 0.7 + up, r: h.r * 0.95 };
        return { ...dancer(k, hh, t, { arms: up > 10 ? 'up' : 'swing' }), z: -Math.sin(a) * 100 };
      }
      const a = lt * 3.2 + k;
      const hh = { x: h.x + Math.cos(a) * 40, y: h.y + Math.sin(a) * 30 + up, r: h.r };
      return dancer(k, hh, t, { arms: up > 10 ? 'up' : 'swing', swayAmt: 0.15 });
    }
    // "Dancing together in the big blue sky": side-to-side line dance
    const sw = sway(t);
    const hh = { x: h.x + sw * (c.portrait ? 40 : 60), y: h.y + 40, r: h.r };
    return dancer(k, hh, t, { arms: (Math.floor(beatOf(t)) + k) % 2 ? 'up' : 'swing', swayAmt: 0.22, expr: t > blueT ? 'joy' : 'happy' });
  });
  return stage(sky, {
    planets,
    fx: {
      confetti: variant === 'party' ? 0.7 : partB ? 0.25 : 0,
      sparkles: variant === 'party' || skyP < 0.5 ? twinkles(c, t, 7, 33) : [],
    },
  });
};

const count: Builder = (t, s, c) => {
  const [La, Lb] = s.lines;
  const H = row(c);
  const numsT = line(La).words.map((w) => w.s);
  const aliveT = Lb ? (wts(Lb, /alive/)[0] ?? line(Lb).start) : 999;
  const planets = H.map((h, k) => {
    const j = hits(t, [numsT[k]], 0.5) * 70 + hits(t, [aliveT], 0.6) * 110;
    const d = dancer(k, { ...h, y: h.y + j }, t, { arms: t > aliveT ? 'up' : t > numsT[k] ? 'swing' : 'rest', expr: t > aliveT ? 'joy' : t > numsT[k] && t < numsT[k] + 0.5 ? 'wow' : 'happy' });
    return d;
  });
  return stage(mixSky(NIGHT, TINT.venus, 0.35), {
    planets,
    fx: { sparkles: [...H.flatMap((h, k) => burst(h.x, h.y, t, aliveT + k * 0.05, CAST[k].color, 8, h.r * 1.7) ?? []), ...H.flatMap((h, k) => burst(h.x, h.y + h.r, t, numsT[k], '#ffffff', 5, h.r, 20) ?? [])], confetti: t > aliveT ? 0.4 : 0 },
    ui: { badges: H.map((h, k) => badgeOf(k, h, pop(t, numsT[k], 0.35), k + 1, c.portrait ? 110 : 96)) },
  });
};

const spin: Builder = (t, s, c) => {
  const [La, Lb] = s.lines;
  const H = row(c);
  const spins = wts(La, /spin/i);
  const happyT = Lb ? line(Lb).start : 999;
  const planets = H.map((h, k) => {
    let rot = 0;
    for (const st of spins) rot -= Math.PI * 2 * prog(t, st + k * 0.03, st + k * 0.03 + 0.45);
    const d = dancer(k, h, t, { arms: t > happyT ? 'waveBoth' : 'up', expr: t > happyT ? 'joy' : 'happy', swayAmt: t > happyT ? 0.3 : 0.05 });
    return { ...d, rot: (d.rot ?? 0) + rot, x: d.x + (t > happyT ? Math.sin(t * 12 + k) * 12 : 0) };
  });
  return stage(mixSky(NIGHT, TINT.mars, 0.3), { planets, fx: { confetti: t > happyT ? 0.6 : 0.25, sparkles: twinkles(c, t, 8, 44) } });
};

const rocky: Builder = (t, s, c) => {
  const L = 'L19';
  const R = CAST[3].R * (c.portrait ? 2.7 : 2.35);
  const home = { x: 0, y: c.cy + (c.portrait ? 20 : -40), r: R };
  const sight = wts(L, /sight/)[0];
  const d = dancer(3, home, t, { arms: 'swing', amp: 12, expr: t > sight ? 'joy' : 'happy' });
  const rocks = Array.from({ length: 4 }, (_, i) => {
    const per = 2 * BEAT;
    const ph = (((t - BEAT0 - i * BEAT * 0.5) / per) % 1 + 1) % 1;
    const side = i % 2 ? 1 : -1;
    const x0 = side * (R * 0.75 + i * 10);
    return { x: home.x + x0 * (1 - ph * 0.6), y: home.y + R * 0.9 + Math.sin(ph * Math.PI) * 220, s: 26 + i * 4, rot: t * 3 + i, seed: i };
  });
  return stage(TINT.mars, {
    planets: [{ ...d, armL: Math.sin(beatOf(t) * Math.PI) > 0 ? 1.2 : 0.3, armR: Math.sin(beatOf(t) * Math.PI) > 0 ? 0.3 : 1.2 }],
    fx: { rocks, sparkles: [...(burst(home.x, home.y + R, t, sight, '#ffd23a', 9, R * 1.5, 34) ?? []), ...twinkles(c, t, 4, 55)] },
  });
};

const storm: Builder = (t, s, c) => {
  const L = 'L21';
  const R = CAST[4].R * (c.portrait ? 2.45 : 1.85);
  const home = { x: 0, y: c.cy + (c.portrait ? 30 : -10), r: R };
  const stormT = wts(L, /storm/)[0], spinT = wts(L, /spinning/)[0];
  const d = dancer(4, home, t, { arms: 'swing', amp: 10, expr: t > spinT ? 'joy' : 'happy' });
  const spot = { x: d.x + R * 0.4, y: d.y - R * 0.46 };
  const k = prog(t, stormT - 0.2, stormT + 0.4);
  return stage(TINT.jupiter, {
    cam: { x: c.portrait ? 0 : spot.x * 0.3 * k, y: mix(0, spot.y, 0.25 * k), zoom: mix(1, 1.12, k) },
    planets: [d],
    fx: {
      swirls: [
        { x: spot.x, y: spot.y, r: R * 0.36, spin: -t * 5, o: k },
        { x: d.x, y: d.y, r: R * 1.25, spin: -t * 1.5, o: 0.35 * k },
      ],
      sparkles: twinkles(c, t, 4, 66),
    },
  });
};

const hooray: Builder = (t, s, c) => {
  const L = 'L22';
  const H = row(c);
  const hs = wts(L, /hooray/i);
  const planets = H.map((h, k) => {
    const j = hits(t, hs, 0.6) * 120;
    return dancer(k, { ...h, y: h.y + j }, t, { arms: hits(t, hs, 0.8) > 0.05 ? 'up' : 'swing', expr: t > hs[0] ? 'joy' : 'happy' });
  });
  return stage(mixSky(NIGHT, TINT.jupiter, 0.4), {
    planets,
    fx: { confetti: t > hs[0] ? 0.8 : 0.2, sparkles: hs.flatMap((ht) => H.flatMap((h, k) => burst(h.x, h.y + h.r, t, ht, CAST[k].color, 6, h.r * 1.3) ?? [])) },
  });
};

const names: Builder = (t, s, c) => {
  const L = 'L23';
  const H = row(c);
  const t0 = wt(L, 0);
  const planets = H.map((h, k) => dancer(k, h, t, { arms: t > t0 + k * 0.4 && t < t0 + k * 0.4 + 1.2 ? 'wave' : 'swing', seed: k * 5 }));
  return stage(NIGHT, {
    planets,
    fx: { sparkles: twinkles(c, t, 6, 77) },
    ui: { tags: H.map((h, k) => tagOf(k, h, pop(t, t0 + k * 0.4, 0.35), c)) },
  });
};

const ask: Builder = (t, s, c) => {
  const L = s.lines[0];
  const words = line(L).words;
  const respT = words.find((w) => w.resp)!.s;
  const H = row(c, 0.85).map((h) => ({ ...h, y: h.y - (c.portrait ? 110 : 90) }));
  const lt = t - s.start;
  const two = s.type === 'ask2';
  const rx = c.portrait ? -300 : -560, ry = c.portrait ? c.cy + 650 : c.cy + 200;
  const planets = H.map((h, k) => {
    const yes = t > respT;
    const j = yes ? hits(t, [respT + k * 0.05], 0.55) * 100 : 0;
    const nod = !yes ? Math.sin(t * 6) * 0.06 : 0;
    const d = dancer(k, { ...h, y: h.y + j }, t, { arms: yes ? 'up' : 'swing', expr: yes ? 'joy' : 'happy' });
    const pointed = two && !yes ? hits(t, [words[0].s + k * 0.35], 0.5) : 0;
    return { ...d, rot: (d.rot ?? 0) + nod, y: d.y + pointed * 50 };
  });
  const yesP = pop(t, respT, 0.4);
  const ptr = two && t < respT ? (() => {
    const i = Math.min(4, Math.max(0, Math.floor((t - words[0].s) / 0.35)));
    return [{ x: H[i].x, y: H[i].y + H[i].r + 70 + bounce(t) * 15, s: 40, c: '#ffd23a', rot: t * 3, o: t > words[0].s ? 1 : 0 }];
  })() : [];
  return stage(mixSky(NIGHT, TINT.sun, 0.4), {
    planets,
    rocket: two ? undefined : { x: mix(rx - 500, rx, prog(lt, 0, 0.8)), y: ry + Math.sin(t * 3) * 10, s: c.portrait ? 0.62 : 0.68, rot: -0.3 * (1 - prog(lt, 0, 0.8)) + Math.sin(t * 2) * 0.05, flame: 0.4, talk: sing(t), look: 0.6 },
    fx: { sparkles: [...ptr, ...(burst(0, c.cy + 200, t, respT, '#ffd23a', 10, 420, 40) ?? [])], confetti: t > respT ? 0.4 : 0 },
    ui: {
      big: [
        { text: '?', x: two ? 0 : rx + (c.portrait ? 170 : 170), y: two ? (c.portrait ? c.cy + 640 : c.cy + 300) : ry + 120, p: pop(t, words[0].s, 0.35) * (1 - prog(t, respT - 0.2, respT)), size: two ? 0 : 170, color: '#ffd23a', rot: Math.sin(t * 4) * 0.15 },
        { text: 'YES, WE CAN!', x: 0, y: c.portrait ? c.cy + 470 : c.cy + 310, p: yesP, size: c.portrait ? 120 : 130, color: '#ff7ab8', rot: Math.sin(t * 5) * 0.04 },
      ],
    },
  });
};

const callout: Builder = (t, s, c) => {
  const k = IDX[s.params.who!];
  const L = s.lines[0];
  const words = line(L).words;
  const nameT = words[0].s;
  const numT = words.find((w) => w.resp)!.s;
  const R = CAST[k].R * (c.portrait ? (k === 4 ? 2.3 : 2.5) : k === 4 ? 1.9 : 2.1);
  const home = { x: c.portrait ? 0 : -200, y: c.cy + (c.portrait ? -60 : -10), r: R };
  const pin = pop(t, s.start, 0.45);
  const hop = hits(t, [nameT], 0.5) * 60 + hits(t, [numT], 0.5) * 90;
  const d = dancer(k, { ...home, y: home.y + hop }, t, { arms: t > numT ? 'up' : 'wave', expr: t > numT ? 'joy' : 'happy' });
  return stage(TINT[s.params.who!], {
    planets: [{ ...d, sx: d.sx! * (0.6 + 0.4 * pin), sy: d.sy! * (0.6 + 0.4 * pin) }],
    fx: { sparkles: [...(burst(home.x, home.y, t, numT, CAST[k].color, 10, R * 1.6, 36) ?? []), ...twinkles(c, t, 4, k * 9)] },
    ui: {
      big: [{ text: String(s.params.n), x: c.portrait ? 0 : 420, y: c.portrait ? c.cy + 600 : c.cy + 10, p: pop(t, numT, 0.35), size: c.portrait ? 340 : 380, color: CAST[k].color, rot: Math.sin(t * 5) * 0.06 }],
      tags: [{ ...tagOf(k, home, pop(t, nameT, 0.3), c), y: home.y - R - (c.portrait ? 90 : 70) }],
    },
  });
};

const clap: Builder = (t, s, c) => {
  const L = 'L38';
  const H = row(c);
  const touchT = wts(L, /touch/)[0];
  const up = t > touchT - 0.1;
  const planets = H.map((h, k) => {
    const d = dancer(k, { ...h, y: h.y + (up ? prog(t, touchT - 0.1, touchT + 0.4) * 70 : 0) }, t, { arms: up ? 'up' : 'clap', expr: up ? 'joy' : 'happy' });
    return { ...d, sy: (d.sy ?? 1) * (up ? 1.06 : 1) };
  });
  const clapBeats = [0, 1, 2, 3, 4, 5].map((i) => beatAfter(s.start) + i * BEAT).filter((b) => b < touchT);
  return stage(mixSky(NIGHT, TINT.earth, 0.5), {
    planets,
    fx: { sparkles: clapBeats.flatMap((b) => H.flatMap((h, k) => burst(h.x, h.y - h.r * 0.55, t, b, '#ffffff', 5, h.r * 0.7, 18) ?? [])) },
    ui: { action: { icon: up ? '🙌' : '👏', word: up ? 'TOUCH THE SKY!' : 'CLAP!', color: up ? '#5fc8ff' : '#ff7a4a', p: prog(t, s.start, s.start + 0.3) } },
  });
};

const floatby: Builder = (t, s, c) => {
  const lt = t - s.start;
  const planets = CAST.map((m, k) => {
    const x = c.portrait ? (k - 2) * 215 + 80 - lt * 45 : (k - 2) * 400 + 150 - lt * 85;
    const y = c.cy + Math.sin(lt * 1.6 + k * 1.1) * (c.portrait ? 110 : 90) + (c.portrait ? (k % 2 ? -190 : 190) : 0);
    const d = dancer(k, { x, y, r: m.R * (c.portrait ? 1.1 : 1.0) }, t, { arms: 'wave', amp: 8, swayAmt: 0.15, seed: k * 2 });
    return { ...d, rot: (d.rot ?? 0) + Math.sin(lt + k) * 0.1 };
  });
  return stage(mixSky(NIGHT, TINT.venus, 0.5), { planets, fx: { sparkles: twinkles(c, t, 8, 88) } });
};

const hello: Builder = (t, s, c) => {
  const [La, Lb] = s.lines;
  const H = row(c);
  const earthT = wts(La, /Earth/)[0];
  // Mercury and Venus are not named in the recording: they wave in on the half-beats just before "Earth", after the star wipe.
  const named = [earthT - 1.1 * BEAT, earthT - 0.55 * BEAT, earthT, wts(Lb, /Mars/)[0], wts(Lb, /Jupiter/)[0]];
  const helloT = wts(Lb, /hello/)[0];
  const planets = H.map((h, k) => {
    const on = t > named[k];
    const hop = hits(t, [named[k]], 0.5) * 80;
    return dancer(k, { ...h, y: h.y + hop }, t, { arms: t > helloT ? 'waveBoth' : on ? 'wave' : 'rest', expr: t > helloT ? 'joy' : 'happy', talk: true, seed: k * 4 });
  });
  return stage(mixSky(DAY, NIGHT, 0.5), {
    planets,
    fx: { sparkles: twinkles(c, t, 6, 99) },
    ui: { tags: H.map((h, k) => tagOf(k, h, pop(t, named[k], 0.35), c)) },
  });
};

const goodnight: Builder = (t, s, c) => {
  const [La, Lb] = s.lines;
  const H = row(c);
  const brightT = wts(La, /bright/)[0], waveT = line(Lb).start, nightT = wts(Lb, /goodnight/)[0];
  const sky = mixSky(mixSky(DAY, NIGHT, 0.5), { top: '#0d0a33', bottom: '#2a1d6a', stars: 1 }, prog(t, s.start, nightT));
  const planets = H.map((h, k) => {
    const d = dancer(k, h, t, { arms: t > waveT ? 'wave' : 'rest', expr: t > nightT ? 'sleepy' : t > brightT ? 'joy' : 'happy', amp: t > nightT ? 5 : 16, seed: k * 3 });
    return { ...d, glow: prog(t, brightT - 0.3, brightT + 0.2) * (1 - prog(t, nightT, nightT + 1)) };
  });
  return stage(sky, {
    cam: { x: 0, y: 0, zoom: mix(1, 0.93, prog(t, s.start, s.end)) },
    planets,
    fx: { moon: { x: c.portrait ? 300 : 720, y: c.portrait ? c.cy + 640 : c.cy + 330, r: c.portrait ? 80 : 70, o: prog(t, waveT, nightT) } },
  });
};

const blastoff: Builder = (t, s, c) => {
  const L = 'L51', B = 'L52';
  const blastT = wt(B, 0);
  const lt = t - blastT;
  const H = row(c, 0.7).map((h, k) => ({ ...h, x: c.portrait ? (k - 2) * 200 : (k - 2) * 300, y: c.portrait ? -c.H / 2 + 720 + (k % 2) * 40 : c.cy - 280 }));
  const ry0 = c.portrait ? c.cy + 260 : c.cy + 120;
  const lift = lt > 0 ? 2400 * prog(lt, 0, 1.6, (x) => x * x) : 0;
  const shake = t > wt(L, 0) && lt < 0 ? Math.sin(t * 60) * 4 : 0;
  const nums = ['3', '2', '1'].map((n, i) => {
    const a = wt(L, i), b = i < 2 ? wt(L, i + 1) : blastT;
    return { text: n, x: c.portrait ? 0 : -520, y: c.portrait ? c.cy + 640 : ry0 + 20, p: t >= a && t < b ? pop(t, a, 0.3) : 0, size: 280, color: ['#ffd23a', '#ff8fc8', '#7fe0ff'][i] };
  });
  const byeT = blastT + 1.0;
  return stage({ top: '#0d0a33', bottom: '#2a1d6a', stars: 1 }, {
    planets: H.map((h, k) => dancer(k, h, t, { arms: 'waveBoth', amp: 10, expr: t > blastT ? 'joy' : 'happy', talk: t < byeT, seed: k })),
    rocket: { x: shake, y: ry0 + lift, s: c.portrait ? 0.85 : 0.75, flame: t > wt(L, 0) ? (lt > 0 ? 1 : 0.4) : 0, talk: sing(t), expr: lt > 0 ? 'joy' : undefined },
    fx: {
      puffs: lt > 0 ? Array.from({ length: 8 }, (_, i) => ({ x: (i - 3.5) * 55 * (1 + prog(lt, 0, 1.2)), y: ry0 - 110 + (i % 2) * 24 + prog(lt, 0, 1.5) * 30, r: 34 + 26 * prog(lt, 0, 1), o: (1 - prog(lt, 0.6 + (i % 3) * 0.15, 1.8)) * 0.95 })) : [],
      sparkles: [...(burst(0, ry0, t, blastT, '#ffd23a', 12, 360, 40) ?? []), ...twinkles(c, t, 8, 111)],
      confetti: t > byeT ? 0.5 : 0,
    },
    ui: { big: nums, bye: prog(t, byeT, byeT + 0.6) },
  });
};

export const BUILDERS: Record<string, Builder> = {
  title, countdown, launch, lookup, meetFive, meet, zoom, cloudy, oceans, orbit, dance, count, spin, rocky, storm, hooray,
  names, ask, ask2: ask, callout, clap, floatby, hello, goodnight, blastoff,
};
