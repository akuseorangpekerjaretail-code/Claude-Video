// Flat vector cast and props for "Around the Sun We Go!" — plain SVG, no textures.
import React from 'react';
import { rnd } from './timeline';

export const INK = '#2d1b4e';
export const FONT = 'Fredoka, "Baloo 2", system-ui, sans-serif';

export type Kind = 'mercury' | 'venus' | 'earth' | 'mars' | 'jupiter' | 'saturn' | 'uranus' | 'neptune';
export const ORDER: Kind[] = ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];
export const NAME: Record<Kind, string> = {
  mercury: 'Mercury', venus: 'Venus', earth: 'Earth', mars: 'Mars', jupiter: 'Jupiter', saturn: 'Saturn', uranus: 'Uranus', neptune: 'Neptune',
};
/** Relative size: bigger planets look bigger, but every one stays big enough to read on a phone. */
export const SIZE: Record<Kind, number> = {
  mercury: 0.62, venus: 0.8, earth: 0.84, mars: 0.72, jupiter: 1.3, saturn: 1.02, uranus: 0.92, neptune: 0.9,
};
type Pal = { base: string; dark: string; light: string; accent: string; label: string };
export const PAL: Record<Kind, Pal> = {
  mercury: { base: '#b8aecf', dark: '#8d81aa', light: '#ddd6ee', accent: '#9a8fb8', label: '#cfc6ea' },
  venus: { base: '#ffc94a', dark: '#f39b2b', light: '#ffe596', accent: '#f7ad3a', label: '#ffd24d' },
  earth: { base: '#3fa7f5', dark: '#2479d6', light: '#8fd2ff', accent: '#5fd36a', label: '#5cc2ff' },
  mars: { base: '#ff6a48', dark: '#d9452f', light: '#ff9c7c', accent: '#c23c2a', label: '#ff7a5a' },
  jupiter: { base: '#f7b36b', dark: '#d9864a', light: '#fde0b6', accent: '#e0574b', label: '#ffb870' },
  saturn: { base: '#ffd86a', dark: '#eab347', light: '#fff0b0', accent: '#e9a23f', label: '#ffd86a' },
  uranus: { base: '#78e2dc', dark: '#45bfc0', light: '#c2fff6', accent: '#a7f3ee', label: '#7fe9e2' },
  neptune: { base: '#4f6ff7', dark: '#3550d4', light: '#8fb0ff', accent: '#7f9cff', label: '#8aa4ff' },
};

export type Expr = 'happy' | 'wow' | 'cool' | 'sleepy' | 'wink' | 'think';
export type PlanetProps = {
  kind: Kind; x: number; y: number; r: number; uid: string; t: number;
  rot?: number; sx?: number; sy?: number; mouth?: number; expr?: Expr;
  armL?: number; armR?: number; clap?: number; look?: [number, number];
  opacity?: number; glow?: number; ringSpin?: number; arms?: boolean; shades?: number;
};

/** Arm angle in radians: 0 = hanging down, π/2 = straight out, π = straight up. */
const armEnd = (side: -1 | 1, a: number, r: number) => {
  const sx = side * 0.7 * r, sy = 0.2 * r, len = 0.8 * r;
  return { sx, sy, ex: sx + side * Math.sin(a) * len, ey: sy + Math.cos(a) * len };
};

const Arm: React.FC<{ side: -1 | 1; a: number; r: number; clap: number; col: string; sw: number }> = ({ side, a, r, clap, col, sw }) => {
  const { sx, sy, ex, ey } = armEnd(side, a, r);
  const cx = side * (0.12 * r) * (1 - clap * 0.75), cy = 0.78 * r;
  const hx = ex + (cx - ex) * clap, hy = ey + (cy - ey) * clap;
  const mx = (sx + hx) / 2 + side * 0.12 * r * (1 - clap), my = (sy + hy) / 2 + 0.05 * r;
  return (
    <g>
      <path d={`M${sx},${sy} Q${mx},${my} ${hx},${hy}`} stroke={INK} strokeWidth={sw * 2.4} fill="none" strokeLinecap="round" />
      <circle cx={hx} cy={hy} r={0.15 * r} fill={col} stroke={INK} strokeWidth={sw} />
    </g>
  );
};

const Surface: React.FC<{ kind: Kind; r: number; t: number; spin: number }> = ({ kind, r, t, spin }) => {
  const p = PAL[kind];
  const band = (y: number, h: number, c: string, wob = 0.04, k = 0) => (
    <path
      d={`M${-r * 1.2},${y * r} Q${-r * 0.5},${(y - wob) * r} 0,${y * r} T${r * 1.2},${y * r} L${r * 1.2},${(y + h) * r} Q${r * 0.5},${(y + h + wob) * r} 0,${(y + h) * r} T${-r * 1.2},${(y + h) * r} Z`}
      fill={c}
      key={k}
    />
  );
  const craters = (cs: [number, number, number][], c: string) =>
    cs.map(([x, y, s], k) => <ellipse key={k} cx={x * r} cy={y * r} rx={s * r} ry={s * r * 0.85} fill={c} />);
  switch (kind) {
    case 'mercury':
      return <g>{craters([[-0.45, -0.45, 0.16], [0.35, -0.55, 0.1], [0.55, 0.15, 0.13], [-0.6, 0.35, 0.09], [0.05, 0.62, 0.12], [-0.1, -0.75, 0.07]], p.accent)}</g>;
    case 'venus':
      return <g>{band(-0.7, 0.16, p.light)}{band(-0.2, 0.12, p.accent, 0.06)}{band(0.5, 0.18, p.light, 0.05)}</g>;
    case 'earth': {
      const o = ((spin * 0.25) % 2) * r;
      const land = (dx: number) => (
        <g transform={`translate(${dx},0)`}>
          <path d={`M${-0.75 * r},${-0.45 * r} q${0.3 * r},${-0.35 * r} ${0.6 * r},${-0.1 * r} q${0.15 * r},${0.3 * r} ${-0.05 * r},${0.45 * r} q${-0.3 * r},${0.2 * r} ${-0.3 * r},${0.5 * r} q${-0.35 * r},${-0.1 * r} ${-0.35 * r},${-0.5 * r} z`} fill={p.accent} />
          <path d={`M${0.25 * r},${0.1 * r} q${0.35 * r},${-0.2 * r} ${0.55 * r},${0.1 * r} q${0.05 * r},${0.35 * r} ${-0.3 * r},${0.55 * r} q${-0.3 * r},${-0.15 * r} ${-0.25 * r},${-0.65 * r} z`} fill={p.accent} />
          <ellipse cx={-0.85 * r} cy={0.5 * r} rx={0.18 * r} ry={0.1 * r} fill={p.accent} />
        </g>
      );
      return (
        <g>
          {land(-o)}
          {land(2 * r - o)}
          <ellipse cx={0} cy={-0.93 * r} rx={0.5 * r} ry={0.16 * r} fill="#ffffff" />
          <ellipse cx={0} cy={0.95 * r} rx={0.5 * r} ry={0.14 * r} fill="#ffffff" />
        </g>
      );
    }
    case 'mars':
      return (
        <g>
          {craters([[-0.5, -0.35, 0.13], [0.45, -0.25, 0.09], [0.55, 0.4, 0.12], [-0.25, 0.55, 0.08]], p.accent)}
          <ellipse cx={0} cy={-0.95 * r} rx={0.42 * r} ry={0.15 * r} fill="#fff4ee" />
        </g>
      );
    case 'jupiter':
      return (
        <g>
          {band(-0.85, 0.14, p.light, 0.03, 1)}
          {band(-0.55, 0.16, p.dark, 0.05, 2)}
          {band(-0.2, 0.1, p.light, 0.04, 3)}
          {band(0.3, 0.16, p.dark, 0.05, 4)}
          {band(0.62, 0.12, p.light, 0.03, 5)}
          <ellipse cx={0.42 * r} cy={0.42 * r} rx={0.2 * r} ry={0.12 * r} fill={p.accent} stroke={INK} strokeWidth={r * 0.025} />
        </g>
      );
    case 'saturn':
      return <g>{band(-0.75, 0.12, p.light, 0.03, 1)}{band(-0.35, 0.12, p.dark, 0.03, 2)}{band(0.55, 0.14, p.dark, 0.03, 3)}</g>;
    case 'uranus':
      return <g>{band(-0.6, 0.1, p.light, 0.02, 1)}{band(0.5, 0.1, p.dark, 0.02, 2)}</g>;
    case 'neptune':
      return (
        <g>
          {band(-0.6, 0.08, p.light, 0.05, 1)}
          {band(0.48, 0.1, p.dark, 0.04, 2)}
          <ellipse cx={-0.35 * r} cy={0.25 * r} rx={0.18 * r} ry={0.1 * r} fill={p.dark} />
          <path d={`M${0.2 * r},${-0.25 * r} q${0.2 * r},${-0.06 * r} ${0.4 * r},0`} stroke="#ffffff" strokeWidth={0.05 * r} strokeLinecap="round" fill="none" />
        </g>
      );
    default:
      return null;
  }
  void t;
};

/** Ring for Saturn (wide, slight tilt) or Uranus (thin, nearly upright). half: back = top arc, front = bottom arc. */
const Ring: React.FC<{ kind: Kind; r: number; half: 'back' | 'front'; spin: number; sw: number }> = ({ kind, r, half, spin, sw }) => {
  const sat = kind === 'saturn';
  const rx = (sat ? 1.75 : 1.38) * r, ry = (sat ? 0.42 : 0.3) * r;
  const tilt = sat ? -14 : -78;
  const d = half === 'back' ? `M${-rx},0 A${rx},${ry} 0 0 1 ${rx},0` : `M${-rx},0 A${rx},${ry} 0 0 0 ${rx},0`;
  const w = sat ? 0.26 * r : 0.09 * r;
  const p = PAL[kind];
  return (
    <g transform={`rotate(${tilt})`}>
      <path d={d} stroke={INK} strokeWidth={w + sw * 2} fill="none" strokeLinecap="round" />
      <path d={d} stroke={sat ? p.dark : p.accent} strokeWidth={w} fill="none" strokeLinecap="round" />
      {sat && <path d={d} stroke={p.light} strokeWidth={w * 0.35} fill="none" strokeDasharray={`${r * 0.5} ${r * 0.25}`} strokeDashoffset={-spin * r * 0.6} />}
    </g>
  );
};

const Face: React.FC<{ r: number; t: number; seed: number; mouth: number; expr: Expr; look: [number, number]; shades: number }> = ({ r, t, seed, mouth, expr, look, shades }) => {
  const blinkPh = (t + seed * 1.37) % 3.6;
  const blink = blinkPh < 0.13 ? Math.sin((blinkPh / 0.13) * Math.PI) : 0;
  const ex = 0.3 * r, ey = -0.08 * r;
  const lx = look[0] * 0.05 * r, ly = look[1] * 0.05 * r;
  const sw = Math.max(2.5, r * 0.045);
  const closedEye = (x: number) => (
    <path d={`M${x - 0.1 * r},${ey} Q${x},${ey + (expr === 'sleepy' ? 0.08 : -0.1) * r} ${x + 0.1 * r},${ey}`} stroke={INK} strokeWidth={sw * 1.2} fill="none" strokeLinecap="round" />
  );
  const eye = (x: number, k: number) => {
    if (expr === 'sleepy' || (expr === 'wink' && k === 1)) return closedEye(x);
    const ryy = 0.135 * r * (1 - 0.9 * blink) * (expr === 'wow' ? 1.15 : 1);
    return (
      <g>
        <ellipse cx={x + lx} cy={ey + ly} rx={0.1 * r * (expr === 'wow' ? 1.1 : 1)} ry={ryy} fill={INK} />
        {blink < 0.5 && <circle cx={x + lx - 0.03 * r} cy={ey + ly - 0.05 * r} r={0.04 * r} fill="#fff" />}
        {blink < 0.5 && <circle cx={x + lx + 0.035 * r} cy={ey + ly + 0.04 * r} r={0.018 * r} fill="#fff" />}
      </g>
    );
  };
  const my = 0.22 * r;
  const m = expr === 'wow' ? Math.max(0.55, mouth) : mouth;
  let mouthEl: React.ReactNode;
  if (expr === 'wow') {
    mouthEl = <ellipse cx={0} cy={my + 0.06 * r} rx={0.09 * r} ry={0.08 * r + 0.06 * r * m} fill="#7a1f3d" stroke={INK} strokeWidth={sw} />;
  } else if (m > 0.08) {
    const h = (0.12 + 0.24 * m) * r, w = 0.17 * r;
    mouthEl = (
      <g>
        <path d={`M${-w},${my - 0.02 * r} Q0,${my + h * 1.5} ${w},${my - 0.02 * r} Q0,${my + 0.03 * r} ${-w},${my - 0.02 * r} Z`} fill="#7a1f3d" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
        <ellipse cx={0} cy={my + h * 0.72} rx={w * 0.45} ry={h * 0.22} fill="#ff7f9e" />
      </g>
    );
  } else {
    mouthEl = <path d={`M${-0.15 * r},${my} Q0,${my + 0.17 * r} ${0.15 * r},${my}`} stroke={INK} strokeWidth={sw * 1.2} fill="none" strokeLinecap="round" />;
  }
  return (
    <g>
      <ellipse cx={-0.52 * r} cy={0.15 * r} rx={0.13 * r} ry={0.075 * r} fill="#ff6f9f" opacity={0.55} />
      <ellipse cx={0.52 * r} cy={0.15 * r} rx={0.13 * r} ry={0.075 * r} fill="#ff6f9f" opacity={0.55} />
      {eye(-ex, 0)}
      {eye(ex, 1)}
      {expr === 'think' && <path d={`M${-0.42 * r},${-0.32 * r} l${0.2 * r},${-0.06 * r} M${0.22 * r},${-0.38 * r} l${0.2 * r},${0.06 * r}`} stroke={INK} strokeWidth={sw} strokeLinecap="round" />}
      {mouthEl}
      {shades > 0.01 && (
        <g transform={`translate(0,${-(1 - shades) * 1.6 * r})`} opacity={Math.min(1, shades * 3)}>
          <path d={`M${-0.5 * r},${ey - 0.12 * r} L${0.5 * r},${ey - 0.12 * r}`} stroke={INK} strokeWidth={sw * 1.4} strokeLinecap="round" />
          <path d={`M${-0.48 * r},${ey - 0.12 * r} h${0.36 * r} q0,${0.3 * r} ${-0.18 * r},${0.28 * r} q${-0.18 * r},0 ${-0.18 * r},${-0.28 * r} z`} fill="#2d1b4e" />
          <path d={`M${0.12 * r},${ey - 0.12 * r} h${0.36 * r} q0,${0.3 * r} ${-0.18 * r},${0.28 * r} q${-0.18 * r},0 ${-0.18 * r},${-0.28 * r} z`} fill="#2d1b4e" />
          <path d={`M${-0.42 * r},${ey - 0.06 * r} l${0.12 * r},${0.1 * r} M${0.18 * r},${ey - 0.06 * r} l${0.12 * r},${0.1 * r}`} stroke="#8fd8ff" strokeWidth={sw} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};

export const Planet: React.FC<PlanetProps> = (p) => {
  const { kind, x, y, r, uid, t } = p;
  if (r <= 0.5 || (p.opacity ?? 1) <= 0.01) return null;
  const pal = PAL[kind];
  const sw = Math.max(2.5, r * 0.055);
  const seed = ORDER.indexOf(kind) + 1;
  const ringed = kind === 'saturn' || kind === 'uranus';
  const arms = p.arms ?? true;
  const clip = `pc-${uid}`;
  const mask = `pm-${uid}`;
  const spin = p.ringSpin ?? t;
  return (
    <g transform={`translate(${x},${y}) rotate(${p.rot ?? 0}) scale(${p.sx ?? 1},${p.sy ?? 1})`} opacity={p.opacity ?? 1}>
      <defs>
        <clipPath id={clip}><circle r={r} /></clipPath>
        <mask id={mask}>
          <rect x={-r * 1.2} y={-r * 1.2} width={r * 2.4} height={r * 2.4} fill="#fff" />
          <circle cx={-0.16 * r} cy={-0.16 * r} r={r * 1.02} fill="#000" />
        </mask>
      </defs>
      {(p.glow ?? 0) > 0 && (
        <g opacity={p.glow}>
          <circle r={r * 1.55} fill={pal.light} opacity={0.25} />
          <circle r={r * 1.28} fill={pal.light} opacity={0.35} />
        </g>
      )}
      {ringed && <Ring kind={kind} r={r} half="back" spin={spin} sw={sw} />}
      {arms && (p.clap ?? 0) <= 0.05 && <Arm side={-1} a={p.armL ?? 0.5} r={r} clap={0} col={pal.base} sw={sw} />}
      {arms && (p.clap ?? 0) <= 0.05 && <Arm side={1} a={p.armR ?? 0.5} r={r} clap={0} col={pal.base} sw={sw} />}
      <circle r={r} fill={pal.base} />
      <g clipPath={`url(#${clip})`}>
        <Surface kind={kind} r={r} t={t} spin={t} />
        <circle r={r} fill={pal.dark} opacity={0.55} mask={`url(#${mask})`} />
        <ellipse cx={-0.45 * r} cy={-0.5 * r} rx={0.22 * r} ry={0.12 * r} transform={`rotate(-35 ${-0.45 * r} ${-0.5 * r})`} fill="#fff" opacity={0.55} />
      </g>
      <circle r={r} fill="none" stroke={INK} strokeWidth={sw} />
      <Face r={r} t={t} seed={seed} mouth={p.mouth ?? 0} expr={p.expr ?? 'happy'} look={p.look ?? [0, 0]} shades={p.shades ?? 0} />
      {ringed && <Ring kind={kind} r={r} half="front" spin={spin} sw={sw} />}
      {arms && (p.clap ?? 0) > 0.05 && <Arm side={-1} a={p.armL ?? 0.5} r={r} clap={p.clap ?? 0} col={pal.base} sw={sw} />}
      {arms && (p.clap ?? 0) > 0.05 && <Arm side={1} a={p.armR ?? 0.5} r={r} clap={p.clap ?? 0} col={pal.base} sw={sw} />}
      {arms && (p.clap ?? 0) > 0.6 && <circle cx={0} cy={0.78 * r} r={0.17 * r} fill={pal.base} stroke={INK} strokeWidth={sw} />}
    </g>
  );
};

export const Sun: React.FC<{ x: number; y: number; r: number; t: number; mouth?: number; expr?: Expr; armL?: number; armR?: number; opacity?: number; arms?: boolean }> = (s) => {
  const { x, y, r, t } = s;
  if (r <= 0.5) return null;
  const n = 12;
  const sw = Math.max(3, r * 0.05);
  const rays = Array.from({ length: n }, (_, k) => {
    const a = (k / n) * 360;
    const len = 1.42 + 0.07 * Math.sin(t * 4 + k * 1.7);
    return (
      <path key={k} transform={`rotate(${a})`} d={`M${-0.2 * r},${-0.92 * r} Q0,${-len * r * 1.05} ${0.2 * r},${-0.92 * r} Z`} fill={k % 2 ? '#ffb020' : '#ff9124'} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
    );
  });
  const arms = s.arms ?? true;
  const armCol = '#ffd23f';
  return (
    <g transform={`translate(${x},${y})`} opacity={s.opacity ?? 1}>
      <circle r={r * 2.1} fill="#ffe27a" opacity={0.12} />
      <circle r={r * 1.7} fill="#ffe27a" opacity={0.16} />
      <g transform={`rotate(${t * 14})`}>{rays}</g>
      {arms && <Arm side={-1} a={s.armL ?? 0.4} r={r} clap={0} col={armCol} sw={sw} />}
      {arms && <Arm side={1} a={s.armR ?? 0.4} r={r} clap={0} col={armCol} sw={sw} />}
      <circle r={r} fill="#ffd23f" stroke={INK} strokeWidth={sw} />
      <circle cx={-0.15 * r} cy={-0.15 * r} r={0.78 * r} fill="#ffe36f" />
      <ellipse cx={-0.42 * r} cy={-0.48 * r} rx={0.2 * r} ry={0.1 * r} transform={`rotate(-35 ${-0.42 * r} ${-0.48 * r})`} fill="#fff" opacity={0.6} />
      <Face r={r} t={t} seed={9} mouth={s.mouth ?? 0} expr={s.expr ?? 'happy'} look={[0, 0]} shades={0} />
    </g>
  );
};

export const Rocket: React.FC<{ x: number; y: number; s: number; rot?: number; flame?: number; t: number; mouth?: number; shake?: number }> = (k) => {
  const { x, y, s, t } = k;
  const fl = k.flame ?? 0;
  const sh = (k.shake ?? 0) * Math.sin(t * 70) * 6;
  const sw = 6;
  const flick = 1 + 0.15 * Math.sin(t * 40) + 0.1 * Math.sin(t * 23);
  return (
    <g transform={`translate(${x + sh},${y}) rotate(${k.rot ?? 0}) scale(${s})`}>
      {fl > 0.01 && (
        <g transform={`translate(0,120) scale(${fl * 0.9 + 0.1},${fl * flick})`}>
          <path d="M-46,0 Q-30,120 0,190 Q30,120 46,0 Z" fill="#ff8a2a" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
          <path d="M-26,0 Q-16,80 0,125 Q16,80 26,0 Z" fill="#ffe14a" />
        </g>
      )}
      <path d="M-62,40 L-120,130 L-120,160 L-50,120 Z" fill="#ff4f6d" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
      <path d="M62,40 L120,130 L120,160 L50,120 Z" fill="#ff4f6d" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
      <rect x={-46} y={100} width={92} height={36} rx={10} fill="#7a6fa8" stroke={INK} strokeWidth={sw} />
      <path d="M0,-210 C70,-150 75,-40 62,120 L-62,120 C-75,-40 -70,-150 0,-210 Z" fill="#ffffff" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
      <path d="M0,-210 C38,-178 55,-140 62,-110 L-62,-110 C-55,-140 -38,-178 0,-210 Z" fill="#ff4f6d" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
      <path d="M-8,-180 Q-30,-150 -38,-120" stroke="#fff" strokeWidth={8} strokeLinecap="round" fill="none" opacity={0.6} />
      <circle cx={0} cy={-50} r={34} fill="#8fd8ff" stroke={INK} strokeWidth={sw} />
      <circle cx={-10} cy={-60} r={9} fill="#fff" opacity={0.8} />
      <ellipse cx={-22} cy={18} rx={7} ry={9} fill={INK} />
      <ellipse cx={22} cy={18} rx={7} ry={9} fill={INK} />
      <circle cx={-24} cy={15} r={2.6} fill="#fff" />
      <circle cx={20} cy={15} r={2.6} fill="#fff" />
      <ellipse cx={-40} cy={36} rx={9} ry={5} fill="#ff6f9f" opacity={0.6} />
      <ellipse cx={40} cy={36} rx={9} ry={5} fill="#ff6f9f" opacity={0.6} />
      {(k.mouth ?? 0) > 0.08 ? (
        <ellipse cx={0} cy={44} rx={12} ry={5 + 9 * (k.mouth ?? 0)} fill="#7a1f3d" stroke={INK} strokeWidth={4} />
      ) : (
        <path d="M-13,38 Q0,52 13,38" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
      )}
    </g>
  );
};

/** 4-point twinkle star. */
export const Twinkle: React.FC<{ x: number; y: number; s: number; color?: string; rot?: number; opacity?: number }> = ({ x, y, s, color = '#fff6c2', rot = 0, opacity = 1 }) =>
  s <= 0.2 ? null : (
    <path
      transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}
      d="M0,-1 Q0.18,-0.18 1,0 Q0.18,0.18 0,1 Q-0.18,0.18 -1,0 Q-0.18,-0.18 0,-1 Z"
      fill={color}
      opacity={opacity}
    />
  );

/** 5-point cartoon star with outline. */
export const StarShape: React.FC<{ x: number; y: number; s: number; color?: string; rot?: number; opacity?: number; face?: boolean }> = ({ x, y, s, color = '#ffd23f', rot = 0, opacity = 1, face }) => {
  if (s <= 0.5) return null;
  const pts = Array.from({ length: 10 }, (_, k) => {
    const a = (k / 10) * Math.PI * 2 - Math.PI / 2;
    const rr = k % 2 ? 0.48 : 1;
    return `${(Math.cos(a) * rr).toFixed(3)},${(Math.sin(a) * rr).toFixed(3)}`;
  }).join(' ');
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} opacity={opacity}>
      <polygon points={pts} fill={color} stroke={INK} strokeWidth={0.09} strokeLinejoin="round" />
      {face && (
        <g>
          <circle cx={-0.17} cy={-0.05} r={0.07} fill={INK} />
          <circle cx={0.17} cy={-0.05} r={0.07} fill={INK} />
          <path d="M-0.13,0.12 Q0,0.25 0.13,0.12" stroke={INK} strokeWidth={0.06} fill="none" strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};

export const Heart: React.FC<{ x: number; y: number; s: number; color?: string; opacity?: number; rot?: number }> = ({ x, y, s, color = '#ff6f9f', opacity = 1, rot = 0 }) =>
  s <= 0.5 ? null : (
    <path
      transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}
      d="M0,0.35 C-0.9,-0.25 -0.55,-1 0,-0.55 C0.55,-1 0.9,-0.25 0,0.35 Z"
      fill={color}
      stroke={INK}
      strokeWidth={0.08}
      opacity={opacity}
    />
  );

/** Background starfield: deterministic, twinkling, optional downward streak speed. */
export const Stars: React.FC<{ W: number; H: number; t: number; speed?: number; dir?: 'down' | 'left'; n?: number; opacity?: number }> = ({ W, H, t, speed = 0, dir = 'down', n = 90, opacity = 1 }) => {
  const els: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const depth = 0.4 + rnd(i * 5.1) * 0.6;
    const x = rnd(i * 1.7) * W;
    let y = rnd(i * 3.3) * H + t * 18 * depth;
    y = ((y % H) + H) % H;
    const tw = 0.5 + 0.5 * Math.sin(t * (1.5 + rnd(i) * 2.5) + i);
    const big = i % 9 === 0;
    if (speed > 0.05) {
      const len = speed * 120 * depth;
      const [dx, dy] = dir === 'left' ? [len, 0] : [0, -len];
      els.push(<line key={i} x1={x} y1={y} x2={x + dx} y2={y + dy} stroke="#fff" strokeWidth={3 * depth} strokeLinecap="round" opacity={0.5 + 0.4 * depth} />);
    } else if (big) {
      els.push(<Twinkle key={i} x={x} y={y} s={(10 + 8 * tw) * depth} opacity={0.9} />);
    } else {
      els.push(<circle key={i} cx={x} cy={y} r={2.2 * depth + 1.2 * tw} fill="#fff" opacity={(0.35 + 0.55 * tw) * depth} />);
    }
  }
  return <g opacity={opacity}>{els}</g>;
};

/** Radial burst of little stars from a point. age in seconds. */
export const Burst: React.FC<{ x: number; y: number; age: number; seed: number; color?: string; spread?: number; n?: number; size?: number }> = ({ x, y, age, seed, color = '#fff2a6', spread = 220, n = 12, size = 22 }) => {
  if (age < 0 || age > 1.1) return null;
  const p = 1 - Math.pow(1 - Math.min(1, age / 0.9), 3);
  const fade = 1 - Math.max(0, (age - 0.6) / 0.5);
  return (
    <g>
      {Array.from({ length: n }, (_, k) => {
        const a = (k / n) * Math.PI * 2 + rnd(seed + k) * 0.5;
        const d = spread * (0.55 + 0.45 * rnd(seed * 3 + k)) * p;
        const cols = [color, '#ff8fc0', '#8fe0ff', '#b9ff8f'];
        return k % 2 ? (
          <Twinkle key={k} x={x + Math.cos(a) * d} y={y + Math.sin(a) * d} s={size * (1 - 0.4 * p)} color={cols[k % 4]} rot={age * 200} opacity={fade} />
        ) : (
          <circle key={k} cx={x + Math.cos(a) * d} cy={y + Math.sin(a) * d} r={size * 0.32 * (1 - 0.5 * p)} fill={cols[(k / 2) % 4]} opacity={fade} />
        );
      })}
    </g>
  );
};

/** Falling flat confetti over the whole frame. */
export const Confetti: React.FC<{ W: number; H: number; t: number; t0: number; amount?: number }> = ({ W, H, t, t0, amount = 1 }) => {
  const age = t - t0;
  if (age < 0) return null;
  const cols = ['#ff6f9f', '#ffd23f', '#5fd36a', '#5cc2ff', '#b48bff', '#ff8a2a'];
  const n = Math.round(80 * amount);
  return (
    <g>
      {Array.from({ length: n }, (_, k) => {
        const delay = rnd(k * 2.3) * 1.2;
        const a = age - delay;
        if (a < 0) return null;
        const x = rnd(k * 1.1) * W + Math.sin(a * 2 + k) * 40;
        const y = -40 + a * (260 + rnd(k * 4.4) * 220);
        if (y > H + 40) return null;
        const w = 14 + rnd(k) * 10;
        return <rect key={k} x={x} y={y} width={w} height={w * 0.55} rx={3} fill={cols[k % cols.length]} transform={`rotate(${a * 220 + k * 40} ${x + w / 2} ${y})`} />;
      })}
    </g>
  );
};

/** Big round number badge. */
export const NumberBadge: React.FC<{ x: number; y: number; s: number; n: number | string; color: string; rot?: number }> = ({ x, y, s, n, color, rot = 0 }) =>
  s <= 0.01 ? null : (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
      <circle r={100} fill={color} stroke={INK} strokeWidth={10} />
      <circle r={78} fill="none" stroke="#fff" strokeWidth={6} opacity={0.5} strokeDasharray="20 18" />
      <text y={42} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={128} fill="#fff" stroke={INK} strokeWidth={12} paintOrder="stroke" strokeLinejoin="round">
        {n}
      </text>
    </g>
  );

/** Outlined bubble text (title cards, shout-outs). */
export const BigText: React.FC<{ x: number; y: number; size: number; text: string; color?: string; s?: number; rot?: number; opacity?: number; stroke?: number }> = ({ x, y, size, text, color = '#ffd23f', s = 1, rot = 0, opacity = 1, stroke }) =>
  s <= 0.01 || opacity <= 0.01 ? null : (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} opacity={opacity}>
      <text y={size * 0.36} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={size} fill={color} stroke={INK} strokeWidth={stroke ?? size * 0.16} paintOrder="stroke" strokeLinejoin="round">
        {text}
      </text>
    </g>
  );

/** Puffy smoke cloud. */
export const Puff: React.FC<{ x: number; y: number; s: number; opacity?: number }> = ({ x, y, s, opacity = 1 }) =>
  s <= 0.5 ? null : (
    <g transform={`translate(${x},${y}) scale(${s})`} opacity={opacity}>
      <path d="M-1,0.3 a0.45,0.45 0 0 1 0.3,-0.75 a0.55,0.55 0 0 1 1,0 a0.45,0.45 0 0 1 0.7,0.75 z" fill="#ffffff" stroke={INK} strokeWidth={0.07} strokeLinejoin="round" />
    </g>
  );

/** Little rock for the asteroid belt. */
export const Rock: React.FC<{ x: number; y: number; s: number; rot: number; seed: number }> = ({ x, y, s, rot, seed }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <path d={`M-1,0 Q-0.9,-${0.7 + rnd(seed) * 0.3} 0,-0.9 Q0.95,-${0.8 + rnd(seed + 1) * 0.2} 1,0 Q0.8,0.85 0,0.85 Q-0.85,0.8 -1,0 Z`} fill="#a99bc4" stroke={INK} strokeWidth={0.1} />
    <circle cx={-0.3} cy={-0.2} r={0.18} fill="#8a7ca8" />
    <circle cx={0.35} cy={0.25} r={0.13} fill="#8a7ca8" />
  </g>
);

export const Check: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) =>
  s <= 0.01 ? null : (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <circle r={52} fill="#5fd36a" stroke={INK} strokeWidth={8} />
      <path d="M-24,2 L-6,20 L26,-16" stroke="#fff" strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

export const Note: React.FC<{ x: number; y: number; s: number; color: string; rot?: number; opacity?: number }> = ({ x, y, s, color, rot = 0, opacity = 1 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} opacity={opacity}>
    <path d="M0.3,-1 L0.3,0.45" stroke={INK} strokeWidth={0.12} />
    <path d="M0.3,-1 Q0.8,-0.85 0.75,-0.45" stroke={INK} strokeWidth={0.12} fill="none" strokeLinecap="round" />
    <ellipse cx={0.05} cy={0.5} rx={0.32} ry={0.24} fill={color} stroke={INK} strokeWidth={0.1} transform="rotate(-20 0.05 0.5)" />
  </g>
);
