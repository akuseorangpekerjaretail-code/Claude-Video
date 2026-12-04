// Flat-vector cast for "Where Are the Planets?": every shape is plain SVG (no images),
// round and soft, with big friendly faces for 2–5 year olds.
import React from 'react';
import { rnd } from './timeline';

export type Kind = 'mercury' | 'venus' | 'earth' | 'mars' | 'jupiter' | 'saturn' | 'uranus' | 'neptune' | 'sun';
export const ORDER: Kind[] = ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];

export const INFO: Record<Kind, { name: string; base: string; dark: string; light: string; r: number }> = {
  mercury: { name: 'Mercury', base: '#b8b0d0', dark: '#948aae', light: '#dcd6ec', r: 62 },
  venus: { name: 'Venus', base: '#ffc54d', dark: '#f0a22e', light: '#ffe7a6', r: 92 },
  earth: { name: 'Earth', base: '#3fa9ff', dark: '#2a86e0', light: '#9fe0ff', r: 98 },
  mars: { name: 'Mars', base: '#ff6d45', dark: '#dc4f31', light: '#ffa98a', r: 82 },
  jupiter: { name: 'Jupiter', base: '#f7b27a', dark: '#de8752', light: '#ffe2c2', r: 160 },
  saturn: { name: 'Saturn', base: '#ffd45e', dark: '#eaa93b', light: '#fff0b8', r: 128 },
  uranus: { name: 'Uranus', base: '#72e2db', dark: '#45bdb7', light: '#c3fbf5', r: 112 },
  neptune: { name: 'Neptune', base: '#4a6cff', dark: '#3550d8', light: '#93aaff', r: 108 },
  sun: { name: 'Sun', base: '#ffcc2e', dark: '#ffa514', light: '#fff1a0', r: 120 },
};

const sid = (s: string) => s.replace(/[^a-zA-Z0-9]/g, '');
const INK = '#3a2150';

// ------------------------------------------------------------------ face
export type FaceProps = { r: number; talk?: number; blink?: number; look?: [number, number]; cover?: number; skin?: string; happy?: number };
const Face: React.FC<FaceProps & { handColor: string }> = ({ r, talk = 0, blink = 0, look = [0, 0], cover = 0, handColor, happy = 0 }) => {
  const ex = 0.3 * r, ey = -0.08 * r, erx = 0.17 * r, ery = 0.21 * r;
  const lx = look[0] * 0.06 * r, ly = look[1] * 0.06 * r;
  const lid = Math.max(blink, cover > 0.6 ? 1 : 0, happy > 0.5 ? 1 : 0);
  const eye = (sx: number) => (
    <g transform={`translate(${sx * ex} ${ey})`}>
      {lid >= 1 ? (
        <path d={`M ${-erx * 0.9} ${0} Q 0 ${-ery * 0.9} ${erx * 0.9} 0`} fill="none" stroke={INK} strokeWidth={0.055 * r} strokeLinecap="round" />
      ) : (
        <g transform={`scale(1 ${1 - lid})`}>
          <ellipse rx={erx} ry={ery} fill="#fff" />
          <circle cx={lx} cy={ly + 0.02 * r} r={0.115 * r} fill={INK} />
          <circle cx={lx + 0.04 * r} cy={ly - 0.03 * r} r={0.042 * r} fill="#fff" />
        </g>
      )}
    </g>
  );
  const mw = 0.2 * r;
  const mh = 0.05 * r + 0.24 * r * talk;
  return (
    <g>
      {eye(-1)}
      {eye(1)}
      <ellipse cx={-0.47 * r} cy={0.16 * r} rx={0.11 * r} ry={0.075 * r} fill="#ff7fa6" opacity={0.55} />
      <ellipse cx={0.47 * r} cy={0.16 * r} rx={0.11 * r} ry={0.075 * r} fill="#ff7fa6" opacity={0.55} />
      <g transform={`translate(0 ${0.22 * r})`}>
        {talk < 0.06 ? (
          <path d={`M ${-mw * 0.8} 0 Q 0 ${0.17 * r} ${mw * 0.8} 0`} fill="none" stroke={INK} strokeWidth={0.055 * r} strokeLinecap="round" />
        ) : (
          <g>
            <path d={`M ${-mw} 0 Q 0 ${-0.03 * r} ${mw} 0 Q ${mw * 0.9} ${mh} 0 ${mh} Q ${-mw * 0.9} ${mh} ${-mw} 0 Z`} fill="#6b1f3a" />
            <ellipse cx={0} cy={mh * 0.78} rx={mw * 0.5} ry={Math.max(0.01, mh * 0.22)} fill="#ff7c92" />
          </g>
        )}
      </g>
      {cover > 0.01 && (
        <g opacity={Math.min(1, cover * 1.6)}>
          {[-1, 1].map((s) => (
            <ellipse key={s} cx={s * ex * (0.4 + 0.6 * cover) + s * (1 - cover) * 0.9 * r} cy={ey + (1 - cover) * 0.5 * r} rx={0.21 * r} ry={0.18 * r} fill={handColor} stroke={INK} strokeOpacity={0.15} strokeWidth={0.02 * r} />
          ))}
        </g>
      )}
    </g>
  );
};

// ------------------------------------------------------------------ planets
export type PlanetProps = {
  kind: Kind; x: number; y: number; r: number; t: number; seed?: number;
  talk?: number; look?: [number, number]; cover?: number; happy?: number;
  rot?: number; sx?: number; sy?: number; opacity?: number;
  arms?: [number, number]; // arm angles in degrees: 0 = resting down, 150 = up high
  glow?: number; rings?: number; // saturn: how many rings are shown (0..3)
  face?: boolean; silhouette?: boolean;
};

const blinkAt = (t: number, seed: number) => {
  const period = 3.1 + rnd(seed) * 1.8;
  const ph = (t + rnd(seed + 7) * period) % period;
  return ph < 0.14 ? Math.sin((ph / 0.14) * Math.PI) : 0;
};

const Arms: React.FC<{ r: number; angles: [number, number]; color: string; back?: boolean }> = ({ r, angles, color }) => (
  <g>
    {[-1, 1].map((s, k) => {
      const a = ((angles[k] ?? 0) * Math.PI) / 180;
      const sxp = s * 0.88 * r, syp = 0.18 * r;
      const len = 0.5 * r;
      const hx = sxp + s * Math.sin(a + 0.35) * len, hy = syp + Math.cos(a + 0.35) * len;
      const mx = (sxp + hx) / 2 + s * 0.08 * r, my = (syp + hy) / 2;
      return (
        <g key={s}>
          <path d={`M ${sxp} ${syp} Q ${mx} ${my} ${hx} ${hy}`} fill="none" stroke={color} strokeWidth={0.13 * r} strokeLinecap="round" />
          <circle cx={hx} cy={hy} r={0.1 * r} fill={color} />
        </g>
      );
    })}
  </g>
);

const ringPath = (rx: number, ry: number, front: boolean) =>
  `M ${-rx} 0 A ${rx} ${ry} 0 0 ${front ? 0 : 1} ${rx} 0`;

const Rings: React.FC<{ r: number; front: boolean; count: number; kind: Kind; t: number }> = ({ r, front, count, kind }) => {
  if (kind === 'uranus') {
    return <path d={ringPath(1.55 * r, 0.32 * r, front)} fill="none" stroke="#e8fffd" strokeOpacity={0.85} strokeWidth={0.06 * r} strokeLinecap="round" />;
  }
  const bands = [
    { rx: 1.42, ry: 0.36, w: 0.13, c: '#f2a93b' },
    { rx: 1.65, ry: 0.42, w: 0.14, c: '#ffe39a' },
    { rx: 1.9, ry: 0.48, w: 0.12, c: '#f7c76a' },
  ];
  return (
    <g>
      {bands.map((b, k) => {
        const on = Math.max(0, Math.min(1, count - k));
        if (on <= 0) return null;
        return (
          <g key={k} transform={`scale(${0.6 + 0.4 * on})`} opacity={on}>
            <path d={ringPath(b.rx * r, b.ry * r, front)} fill="none" stroke={b.c} strokeWidth={b.w * r} strokeLinecap="round" />
          </g>
        );
      })}
    </g>
  );
};

const SunRays: React.FC<{ r: number; t: number }> = ({ r, t }) => (
  <g transform={`rotate(${t * 12})`}>
    {Array.from({ length: 12 }, (_, k) => (
      <path
        key={k}
        transform={`rotate(${k * 30})`}
        d={`M ${-0.2 * r} ${-0.9 * r} Q 0 ${-(1.55 + 0.08 * Math.sin(t * 4 + k)) * r} ${0.2 * r} ${-0.9 * r} Z`}
        fill={k % 2 ? '#ffb21e' : '#ffe066'}
      />
    ))}
  </g>
);

const Features: React.FC<{ kind: Kind; r: number; t: number }> = ({ kind, r, t }) => {
  const c = INFO[kind];
  switch (kind) {
    case 'mercury':
      return (
        <g fill={c.dark}>
          <circle cx={-0.45 * r} cy={-0.5 * r} r={0.16 * r} />
          <circle cx={0.55 * r} cy={-0.42 * r} r={0.11 * r} />
          <circle cx={0.62 * r} cy={0.48 * r} r={0.14 * r} />
          <circle cx={-0.62 * r} cy={0.5 * r} r={0.09 * r} />
          <circle cx={0.05 * r} cy={-0.78 * r} r={0.08 * r} />
        </g>
      );
    case 'venus':
      return (
        <g fill="none" stroke={c.light} strokeWidth={0.12 * r} strokeLinecap="round" opacity={0.85}>
          <path d={`M ${-1 * r} ${-0.55 * r} Q ${-0.3 * r} ${-0.8 * r} ${0.2 * r} ${-0.55 * r} T ${1 * r} ${-0.6 * r}`} />
          <path d={`M ${-1 * r} ${0.55 * r} Q ${-0.4 * r} ${0.35 * r} ${0.1 * r} ${0.6 * r} T ${1 * r} ${0.5 * r}`} />
          <path d={`M ${-1 * r} ${0.85 * r} Q ${0 * r} ${0.7 * r} ${1 * r} ${0.9 * r}`} />
        </g>
      );
    case 'earth': {
      const dx = ((t * 0.06 * r) % (2.4 * r)) - 1.2 * r;
      const land = (ox: number) => (
        <g transform={`translate(${ox} 0)`} fill="#5fd068">
          <path d={`M ${-0.75 * r} ${-0.62 * r} q ${0.35 * r} ${-0.25 * r} ${0.6 * r} ${0.02 * r} q ${0.12 * r} ${0.3 * r} ${-0.15 * r} ${0.42 * r} q ${-0.08 * r} ${0.28 * r} ${-0.3 * r} ${0.12 * r} q ${-0.3 * r} ${-0.2 * r} ${-0.15 * r} ${-0.56 * r} z`} />
          <path d={`M ${0.3 * r} ${0.35 * r} q ${0.3 * r} ${-0.15 * r} ${0.45 * r} ${0.12 * r} q ${0.05 * r} ${0.3 * r} ${-0.25 * r} ${0.4 * r} q ${-0.3 * r} ${-0.05 * r} ${-0.2 * r} ${-0.52 * r} z`} />
          <path d={`M ${0.45 * r} ${-0.75 * r} q ${0.25 * r} ${0.02 * r} ${0.3 * r} ${0.2 * r} q ${-0.15 * r} ${0.12 * r} ${-0.3 * r} ${-0.2 * r} z`} />
        </g>
      );
      return (
        <g>
          {land(dx)}
          {land(dx - 2.4 * r)}
          {land(dx + 2.4 * r)}
          <ellipse cx={0} cy={-0.98 * r} rx={0.5 * r} ry={0.14 * r} fill="#f4fbff" />
          <ellipse cx={0} cy={0.99 * r} rx={0.45 * r} ry={0.12 * r} fill="#f4fbff" />
        </g>
      );
    }
    case 'mars':
      return (
        <g>
          <path d={`M ${-1 * r} ${0.4 * r} Q ${-0.2 * r} ${0.15 * r} ${0.4 * r} ${0.55 * r} T ${1 * r} ${0.45 * r} L ${1 * r} ${1 * r} L ${-1 * r} ${1 * r} Z`} fill={c.dark} opacity={0.6} />
          <circle cx={-0.5 * r} cy={-0.45 * r} r={0.12 * r} fill={c.dark} />
          <circle cx={0.55 * r} cy={-0.5 * r} r={0.09 * r} fill={c.dark} />
          <ellipse cx={0} cy={-0.97 * r} rx={0.38 * r} ry={0.12 * r} fill="#fff4f0" />
        </g>
      );
    case 'jupiter':
      return (
        <g>
          {[-0.72, -0.48, 0.42, 0.66, 0.86].map((y, k) => (
            <rect key={k} x={-r} y={y * r} width={2 * r} height={(k % 2 ? 0.1 : 0.14) * r} fill={k % 2 ? c.light : c.dark} opacity={0.85} />
          ))}
          <ellipse cx={0.45 * r} cy={0.56 * r} rx={0.22 * r} ry={0.12 * r} fill="#e0553f" />
          <ellipse cx={0.45 * r} cy={0.56 * r} rx={0.12 * r} ry={0.06 * r} fill="#f27a62" />
        </g>
      );
    case 'saturn':
      return (
        <g opacity={0.8}>
          <rect x={-r} y={-0.62 * r} width={2 * r} height={0.12 * r} fill={c.light} />
          <rect x={-r} y={0.5 * r} width={2 * r} height={0.14 * r} fill={c.dark} />
        </g>
      );
    case 'uranus':
      return <rect x={-r} y={0.45 * r} width={2 * r} height={0.16 * r} fill={c.light} opacity={0.7} />;
    case 'neptune':
      return (
        <g>
          <rect x={-r} y={-0.6 * r} width={2 * r} height={0.12 * r} fill={c.light} opacity={0.6} />
          <ellipse cx={-0.5 * r} cy={0.58 * r} rx={0.18 * r} ry={0.09 * r} fill={c.dark} />
          <path d={`M ${0.2 * r} ${0.62 * r} q ${0.2 * r} ${-0.1 * r} ${0.45 * r} 0`} stroke="#fff" strokeWidth={0.07 * r} strokeLinecap="round" fill="none" />
        </g>
      );
    default:
      return null;
  }
};

export const Planet: React.FC<PlanetProps> = (p) => {
  const { kind, x, y, r, t, seed = 1, rot = 0, sx = 1, sy = 1, opacity = 1, glow = 0, face = true } = p;
  if (r <= 0.5 || opacity <= 0.005) return null;
  const c = INFO[kind];
  const id = sid(`pl${kind}${seed}${Math.round(x)}${Math.round(y)}`);
  const hasRings = kind === 'saturn' || kind === 'uranus';
  const rc = kind === 'saturn' ? p.rings ?? 3 : 1;
  const ringTilt = kind === 'uranus' ? 78 : -12;
  const handColor = kind === 'sun' ? c.dark : c.dark;
  if (p.silhouette) {
    return (
      <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sx} ${sy})`} opacity={opacity}>
        <circle r={r} fill="#2e2468" stroke="#8e7cff" strokeWidth={0.05 * r} strokeDasharray={`${0.18 * r} ${0.12 * r}`} />
        <text y={0.32 * r} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={0.95 * r} fill="#b9adff">?</text>
      </g>
    );
  }
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sx} ${sy})`} opacity={opacity}>
      <defs>
        <clipPath id={id}>
          <circle r={r} />
        </clipPath>
      </defs>
      {glow > 0.01 && (
        <g opacity={glow}>
          <circle r={r * 1.6} fill={c.light} opacity={0.18} />
          <circle r={r * 1.3} fill={c.light} opacity={0.3} />
        </g>
      )}
      {kind === 'sun' && <SunRays r={r} t={t} />}
      {hasRings && (
        <g transform={`rotate(${ringTilt})`}>
          <Rings r={r} front={false} count={rc} kind={kind} t={t} />
        </g>
      )}
      <circle r={r} fill={c.base} />
      <g clipPath={`url(#${id})`}>
        <Features kind={kind} r={r} t={t} />
        <circle cx={0.45 * r} cy={0.5 * r} r={r} fill="#1c0b3a" opacity={0.13} />
        <ellipse cx={-0.42 * r} cy={-0.5 * r} rx={0.26 * r} ry={0.15 * r} transform={`rotate(-35 ${-0.42 * r} ${-0.5 * r})`} fill="#fff" opacity={0.45} />
      </g>
      {face && (
        <g transform={`rotate(${-rot * 0.3})`}>
          <Face r={r} talk={p.talk} blink={blinkAt(t, seed)} look={p.look} cover={p.cover} handColor={handColor} happy={p.happy} />
        </g>
      )}
      {hasRings && (
        <g transform={`rotate(${ringTilt})`}>
          <Rings r={r} front count={rc} kind={kind} t={t} />
        </g>
      )}
      {p.arms && (!p.cover || p.cover < 0.05) && <Arms r={r} angles={p.arms} color={c.dark} />}
    </g>
  );
};

// ------------------------------------------------------------------ host: a little astronaut girl
export type HostProps = {
  x: number; y: number; s: number; t: number;
  talk?: number; armL?: number; armR?: number; // degrees, 0 = down, 170 = straight up
  clap?: number; shade?: number; // shade = hand over eyes (searching)
  jump?: number; tilt?: number; spinX?: number; opacity?: number; look?: [number, number]; happy?: number;
};

export const Host: React.FC<HostProps> = ({ x, y, s, t, talk = 0, armL = 15, armR = 15, clap = 0, shade = 0, jump = 0, tilt = 0, spinX = 1, opacity = 1, look = [0, 0], happy = 0 }) => {
  if (opacity <= 0.01) return null;
  const u = s / 100; // host is ~100 units tall (helmet top to boots)
  const blink = blinkAt(t, 99);
  const legSwing = Math.sin(t * 7) * jump * 10;
  const arm = (side: -1 | 1, deg: number) => {
    const sh = { x: side * 15, y: 6 };
    let a = (deg * Math.PI) / 180;
    let hx = sh.x + side * Math.sin(a) * 20, hy = sh.y + Math.cos(a) * 20;
    if (clap > 0) {
      hx = hx + (side * 3 - hx) * clap;
      hy = hy + (-2 - hy) * clap;
    }
    if (shade > 0 && side === 1) {
      hx = hx + (4 - hx) * shade;
      hy = hy + (-40 - hy) * shade;
      a = 0;
    }
    const mx = (sh.x + hx) / 2 + side * 6, my = (sh.y + hy) / 2 + 3;
    return (
      <g key={side}>
        <path d={`M ${sh.x} ${sh.y} Q ${mx} ${my} ${hx} ${hy}`} fill="none" stroke="#f4f1ff" strokeWidth={8.5} strokeLinecap="round" />
        <path d={`M ${sh.x} ${sh.y} Q ${mx} ${my} ${hx} ${hy}`} fill="none" stroke="#d9d3f0" strokeWidth={8.5} strokeLinecap="round" strokeDasharray="0 14 4 100" />
        <circle cx={hx} cy={hy} r={5.4} fill="#ff6fa0" />
      </g>
    );
  };
  return (
    <g transform={`translate(${x} ${y - jump * s * 0.25}) rotate(${tilt}) scale(${u * spinX} ${u})`} opacity={opacity}>
      {/* shadow-free flat style; backpack */}
      <rect x={-19} y={-6} width={38} height={30} rx={9} fill="#b7aee0" />
      {/* legs */}
      <g>
        <rect x={-12} y={20} width={10} height={20} rx={5} fill="#f4f1ff" transform={`rotate(${legSwing} -7 20)`} />
        <rect x={2} y={20} width={10} height={20} rx={5} fill="#f4f1ff" transform={`rotate(${-legSwing} 7 20)`} />
        <rect x={-14.5} y={35} width={14} height={8} rx={4} fill="#7c5cff" transform={`rotate(${legSwing} -7 20)`} />
        <rect x={0.5} y={35} width={14} height={8} rx={4} fill="#7c5cff" transform={`rotate(${-legSwing} 7 20)`} />
      </g>
      {/* body */}
      <rect x={-16} y={-2} width={32} height={28} rx={12} fill="#f4f1ff" />
      <rect x={-8} y={5} width={16} height={11} rx={4} fill="#7c5cff" />
      <circle cx={-3} cy={10.5} r={2} fill="#ffd84d" />
      <circle cx={3} cy={10.5} r={2} fill="#ff6fa0" />
      {arm(-1, armL)}
      {/* helmet */}
      <g transform="translate(0 -24)">
        <line x1={14} y1={-20} x2={19} y2={-31} stroke="#d9d3f0" strokeWidth={2.4} strokeLinecap="round" />
        <path d="M 19 -37 l 1.8 3.8 4.1 .5 -3 2.9 .8 4.1 -3.7 -2 -3.7 2 .8 -4.1 -3 -2.9 4.1 -.5 z" fill="#ffd84d" />
        <circle r={25} fill="#f4f1ff" />
        <circle r={19.5} fill="#bfe7ff" />
        {/* face inside the visor */}
        <g>
          <path d="M -16 -2 Q -15 -18 0 -18 Q 15 -18 16 -2 Q 17 4 14 6 L -14 6 Q -17 4 -16 -2 Z" fill="#4a2a1f" />
          <ellipse cx={0} cy={2} rx={13.5} ry={13} fill="#c98a62" />
          <path d="M -13 -4 Q -6 -12 2 -8 Q 8 -13 13 -4 Q 12 -14 0 -14.5 Q -12 -14 -13 -4 Z" fill="#4a2a1f" />
          {[-1, 1].map((sd) => (
            <g key={sd} transform={`translate(${sd * 5.2 + look[0] * 0.8} ${1 + look[1] * 0.8})`}>
              {happy > 0.5 || blink > 0.6 ? (
                <path d="M -2.4 0.5 Q 0 -2.2 2.4 0.5" fill="none" stroke={INK} strokeWidth={1.3} strokeLinecap="round" />
              ) : (
                <g transform={`scale(1 ${1 - blink})`}>
                  <ellipse rx={2.3} ry={2.8} fill={INK} />
                  <circle cx={0.8} cy={-1} r={0.9} fill="#fff" />
                </g>
              )}
            </g>
          ))}
          <ellipse cx={-8.5} cy={5.5} rx={2.4} ry={1.5} fill="#ff7f9a" opacity={0.6} />
          <ellipse cx={8.5} cy={5.5} rx={2.4} ry={1.5} fill="#ff7f9a" opacity={0.6} />
          {talk < 0.06 ? (
            <path d="M -3.5 7.5 Q 0 10.5 3.5 7.5" fill="none" stroke={INK} strokeWidth={1.3} strokeLinecap="round" />
          ) : (
            <g>
              <path d={`M -4 7 Q 0 6.4 4 7 Q 3.6 ${8 + talk * 5} 0 ${8 + talk * 5} Q -3.6 ${8 + talk * 5} -4 7 Z`} fill="#6b1f3a" />
              <ellipse cx={0} cy={7.4 + talk * 4.2} rx={2} ry={0.4 + talk * 0.8} fill="#ff7c92" />
            </g>
          )}
        </g>
        <path d="M -15 -9 Q -12 -15 -6 -16" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" opacity={0.85} />
        <circle r={19.5} fill="none" stroke="#ded8f5" strokeWidth={2} />
      </g>
      {arm(1, armR)}
    </g>
  );
};

// ------------------------------------------------------------------ rocket
export const Rocket: React.FC<{ x: number; y: number; s: number; t: number; rot?: number; flame?: number; rider?: boolean; opacity?: number }> = ({ x, y, s, t, rot = 0, flame = 0, rider = true, opacity = 1 }) => {
  if (opacity <= 0.01) return null;
  const u = s / 100;
  const fl = flame * (1 + 0.18 * Math.sin(t * 40));
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${u})`} opacity={opacity}>
      {fl > 0.02 && (
        <g transform="translate(0 38)">
          <path d={`M -11 0 Q 0 ${50 * fl} 11 0 Z`} fill="#ff8a3d" />
          <path d={`M -6 0 Q 0 ${30 * fl} 6 0 Z`} fill="#ffe066" />
        </g>
      )}
      <path d="M -14 20 L -28 40 L -26 44 L -12 36 Z" fill="#ff5a7a" />
      <path d="M 14 20 L 28 40 L 26 44 L 12 36 Z" fill="#ff5a7a" />
      <path d="M 0 -50 Q 22 -30 18 10 L 15 38 L -15 38 L -18 10 Q -22 -30 0 -50 Z" fill="#f4f1ff" />
      <path d="M 0 -50 Q 13 -39 16 -26 L -16 -26 Q -13 -39 0 -50 Z" fill="#ff5a7a" />
      <rect x={-15} y={30} width={30} height={9} rx={4} fill="#7c5cff" />
      <circle cx={0} cy={-6} r={11.5} fill="#7c5cff" />
      <circle cx={0} cy={-6} r={8.5} fill="#bfe7ff" />
      {rider && (
        <g transform="translate(0 -5)">
          <circle r={6} fill="#c98a62" />
          <path d="M -6 -1 Q -5 -7 0 -7 Q 5 -7 6 -1 Q 3 -5 0 -4 Q -3 -5 -6 -1 Z" fill="#4a2a1f" />
          <circle cx={-2.2} cy={0} r={1} fill={INK} />
          <circle cx={2.2} cy={0} r={1} fill={INK} />
          <path d="M -1.8 2.4 Q 0 4 1.8 2.4" stroke={INK} strokeWidth={0.8} fill="none" strokeLinecap="round" />
        </g>
      )}
      <path d="M -7 -11 Q -5 -14 -2 -14.5" stroke="#fff" strokeWidth={1.6} fill="none" strokeLinecap="round" />
    </g>
  );
};

// ------------------------------------------------------------------ hiding places
export type PropKind = 'cloud' | 'star' | 'moon' | 'rock';
export const Prop: React.FC<{ kind: PropKind; x: number; y: number; s: number; t: number; wobble?: number; opacity?: number; face?: boolean }> = ({ kind, x, y, s, t, wobble = 0, opacity = 1, face = true }) => {
  if (opacity <= 0.01 || s <= 0.5) return null;
  const u = s / 100;
  const w = Math.sin(t * 18) * wobble * 6;
  const eyes = (yy: number, col = INK) =>
    face ? (
      <g>
        <path d={`M -14 ${yy} q 4 -5 8 0`} stroke={col} strokeWidth={2.6} fill="none" strokeLinecap="round" />
        <path d={`M 6 ${yy} q 4 -5 8 0`} stroke={col} strokeWidth={2.6} fill="none" strokeLinecap="round" />
        <path d={`M -5 ${yy + 8} q 5 5 10 0`} stroke={col} strokeWidth={2.6} fill="none" strokeLinecap="round" />
      </g>
    ) : null;
  let body: React.ReactNode = null;
  if (kind === 'cloud') {
    body = (
      <g>
        <g fill="#efe9ff">
          <circle cx={-48} cy={10} r={30} />
          <circle cx={-14} cy={-12} r={40} />
          <circle cx={30} cy={-4} r={34} />
          <circle cx={58} cy={16} r={24} />
          <rect x={-78} y={10} width={160} height={32} rx={16} />
        </g>
        <path d="M -70 34 L 70 34" stroke="#d6ccff" strokeWidth={6} strokeLinecap="round" />
        {eyes(4, '#7a6aa8')}
      </g>
    );
  } else if (kind === 'star') {
    const pts = Array.from({ length: 10 }, (_, k) => {
      const a = (k * Math.PI) / 5 - Math.PI / 2;
      const rr = k % 2 ? 34 : 72;
      return `${Math.cos(a) * rr},${Math.sin(a) * rr}`;
    }).join(' ');
    body = (
      <g>
        <polygon points={pts} fill="#ffd84d" stroke="#ffd84d" strokeWidth={18} strokeLinejoin="round" />
        <polygon points={pts} fill="#ffe680" transform="scale(0.62)" stroke="#ffe680" strokeWidth={10} strokeLinejoin="round" />
        {eyes(0, '#b06a00')}
      </g>
    );
  } else if (kind === 'moon') {
    body = (
      <g>
        <circle r={62} fill="#e9e6f5" />
        <circle cx={-26} cy={-24} r={11} fill="#cfcae4" />
        <circle cx={30} cy={-14} r={8} fill="#cfcae4" />
        <circle cx={22} cy={32} r={12} fill="#cfcae4" />
        {eyes(4, '#7a6aa8')}
      </g>
    );
  } else {
    body = (
      <g>
        <path d="M -70 20 Q -78 -30 -30 -46 Q 10 -62 46 -40 Q 80 -18 70 22 Q 60 52 0 50 Q -62 52 -70 20 Z" fill="#a98bd6" />
        <circle cx={-30} cy={-14} r={10} fill="#8c6fbf" />
        <circle cx={34} cy={18} r={13} fill="#8c6fbf" />
        <circle cx={36} cy={-22} r={6} fill="#8c6fbf" />
        {eyes(2, '#4f3780')}
      </g>
    );
  }
  return (
    <g transform={`translate(${x} ${y}) rotate(${w}) scale(${u})`} opacity={opacity}>
      {body}
    </g>
  );
};

// ------------------------------------------------------------------ effects
export const Burst: React.FC<{ x: number; y: number; t: number; t0: number; size: number; color?: string }> = ({ x, y, t, t0, size, color = '#ffd84d' }) => {
  const p = (t - t0) / 0.7;
  if (p < 0 || p > 1) return null;
  const e = 1 - (1 - p) ** 3;
  return (
    <g transform={`translate(${x} ${y})`} opacity={1 - p}>
      {Array.from({ length: 10 }, (_, k) => {
        const a = (k / 10) * Math.PI * 2 + 0.3;
        const r0 = size * (0.5 + 0.7 * e), r1 = size * (0.75 + 0.9 * e);
        return (
          <g key={k}>
            <line x1={Math.cos(a) * r0} y1={Math.sin(a) * r0} x2={Math.cos(a) * r1} y2={Math.sin(a) * r1} stroke={k % 2 ? color : '#ffffff'} strokeWidth={size * 0.07} strokeLinecap="round" />
          </g>
        );
      })}
      {Array.from({ length: 6 }, (_, k) => {
        const a = (k / 6) * Math.PI * 2;
        const rr = size * (0.6 + 1.1 * e);
        return <Sparkle key={`s${k}`} x={Math.cos(a) * rr} y={Math.sin(a) * rr} s={size * 0.16 * (1 - p * 0.5)} color={['#ff7ab8', '#7fe3ff', '#ffd84d'][k % 3]} />;
      })}
    </g>
  );
};

export const Sparkle: React.FC<{ x: number; y: number; s: number; color?: string; rot?: number }> = ({ x, y, s, color = '#fff', rot = 0 }) => (
  <path
    transform={`translate(${x} ${y}) rotate(${rot}) scale(${s / 10})`}
    d="M 0 -10 Q 1.5 -1.5 10 0 Q 1.5 1.5 0 10 Q -1.5 1.5 -10 0 Q -1.5 -1.5 0 -10 Z"
    fill={color}
  />
);

export const Heart: React.FC<{ x: number; y: number; s: number; color?: string; opacity?: number }> = ({ x, y, s, color = '#ff6fa0', opacity = 1 }) => (
  <path transform={`translate(${x} ${y}) scale(${s / 20})`} opacity={opacity} d="M 0 8 C -14 -2 -12 -14 -4 -14 C -1 -14 0 -11 0 -10 C 0 -11 1 -14 4 -14 C 12 -14 14 -2 0 8 Z" fill={color} />
);

export const Confetti: React.FC<{ t: number; W: number; H: number; amount: number; seed?: number }> = ({ t, W, H, amount, seed = 1 }) => {
  if (amount <= 0.01) return null;
  const n = Math.round(70 * amount);
  const cols = ['#ff6fa0', '#ffd84d', '#7fe3ff', '#8dff9a', '#c59bff', '#ff8a3d'];
  return (
    <g>
      {Array.from({ length: n }, (_, k) => {
        const sp = 0.12 + rnd(k + seed) * 0.12;
        const yy = ((rnd(k * 3 + seed) + t * sp) % 1.1) * H - 0.05 * H;
        const xx = rnd(k * 7 + seed) * W + Math.sin(t * 2 + k) * 20;
        const sz = 9 + rnd(k * 11) * 10;
        return k % 3 === 0 ? (
          <circle key={k} cx={xx} cy={yy} r={sz * 0.45} fill={cols[k % cols.length]} />
        ) : (
          <rect key={k} x={xx} y={yy} width={sz} height={sz * 0.5} rx={2} fill={cols[k % cols.length]} transform={`rotate(${t * 200 * (rnd(k) - 0.5) + k * 37} ${xx} ${yy})`} />
        );
      })}
    </g>
  );
};

/** Big bouncy word (numbers, "Yahoo!", "Hooray!"), drawn with a thick outline so it reads on any background. */
export const BigWord: React.FC<{ text: string; x: number; y: number; size: number; p: number; color?: string; rot?: number; opacity?: number }> = ({ text, x, y, size, p, color = '#ffd84d', rot = 0, opacity = 1 }) => {
  if (p <= 0.01 || opacity <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${p})`} opacity={opacity}>
      <text textAnchor="middle" dominantBaseline="central" fontFamily="Fredoka" fontWeight={700} fontSize={size} fill={color} stroke="#2a1660" strokeWidth={size * 0.12} strokeLinejoin="round" paintOrder="stroke" letterSpacing={size * 0.02}>
        {text}
      </text>
    </g>
  );
};

/** Planet name tag that pops in under a planet. */
export const NameTag: React.FC<{ text: string; x: number; y: number; size: number; p: number; color: string }> = ({ text, x, y, size, p, color }) => {
  if (p <= 0.01) return null;
  const w = text.length * size * 0.62 + size * 1.2;
  return (
    <g transform={`translate(${x} ${y}) scale(${p})`}>
      <rect x={-w / 2} y={-size * 0.78} width={w} height={size * 1.56} rx={size * 0.78} fill="#fff" stroke={color} strokeWidth={size * 0.14} />
      <text textAnchor="middle" dominantBaseline="central" fontFamily="Fredoka" fontWeight={700} fontSize={size} fill={INK} y={size * 0.04}>
        {text}
      </text>
    </g>
  );
};
