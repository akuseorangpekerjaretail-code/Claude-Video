// Flat vector cast and props for "The Eight Planets Dance!" — pure SVG, no gradients on characters.
import React, { useId } from 'react';
import { rnd } from './timeline';

export const INK = '#2a1f4a';
export type Kind = 'mercury' | 'venus' | 'earth' | 'mars' | 'jupiter' | 'saturn' | 'uranus' | 'neptune' | 'sun';
export const ORDER: Kind[] = ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];
export const NAME: Record<Kind, string> = {
  mercury: 'Mercury', venus: 'Venus', earth: 'Earth', mars: 'Mars', jupiter: 'Jupiter', saturn: 'Saturn', uranus: 'Uranus', neptune: 'Neptune', sun: 'Sun',
};
type Pal = { base: string; shade: string; limb: string; accent: string; label: string };
export const PAL: Record<Kind, Pal> = {
  mercury: { base: '#c3bcd6', shade: '#9b93b4', limb: '#8a82a6', accent: '#a9a1c2', label: '#b9a8ff' },
  venus: { base: '#ffd27a', shade: '#f2a54e', limb: '#e9963f', accent: '#ffe7ad', label: '#ffc24d' },
  earth: { base: '#43aef7', shade: '#2a85d8', limb: '#2f8f4e', accent: '#6fd66b', label: '#4cc3ff' },
  mars: { base: '#ff7d55', shade: '#e0583a', limb: '#c9472c', accent: '#d64a2e', label: '#ff7d55' },
  jupiter: { base: '#f7c897', shade: '#e3a067', limb: '#cf8550', accent: '#e7a46c', label: '#ffae6b' },
  saturn: { base: '#ffdc82', shade: '#f0bd57', limb: '#d9a23f', accent: '#f4c868', label: '#ffd54a' },
  uranus: { base: '#86e6e1', shade: '#55c5c8', limb: '#3ea9ad', accent: '#b5f4f1', label: '#6fe8e2' },
  neptune: { base: '#5577f2', shade: '#3a55cc', limb: '#2f46b0', accent: '#7c97ff', label: '#7d9bff' },
  sun: { base: '#ffd43b', shade: '#ffb21e', limb: '#ff9f1a', accent: '#fff0a0', label: '#ffd43b' },
};

export type Face = 'smile' | 'grin' | 'wow' | 'happy' | 'wink' | 'proud' | 'sleepy';
export type PlanetProps = {
  kind: Kind; x: number; y: number; r: number; rot?: number; sx?: number; sy?: number;
  armL?: number; armR?: number; legL?: number; legR?: number; limbs?: boolean;
  face?: Face; talk?: number; look?: number; t: number; seed?: number; opacity?: number; spin?: number; glow?: number;
};

// ---------------------------------------------------------------- limbs
/** Arm from shoulder; ang in degrees: 0 = hanging down, 90 = straight out, 180 = straight up. */
const Arm: React.FC<{ side: -1 | 1; r: number; ang: number; color: string; sy: number }> = ({ side, r, ang, color, sy }) => {
  const sxp = side * r * 0.9, syp = r * 0.12;
  const len = r * 0.62;
  const a = (ang * Math.PI) / 180;
  const ex = sxp + side * Math.sin(a) * len, ey = syp + Math.cos(a) * len * sy;
  const mx = sxp + side * Math.sin(a) * len * 0.5 + side * r * 0.08 * Math.cos(a), my = syp + Math.cos(a) * len * 0.5 - r * 0.06;
  return (
    <g>
      <path d={`M${sxp},${syp} Q${mx},${my} ${ex},${ey}`} stroke={color} strokeWidth={r * 0.13} strokeLinecap="round" fill="none" />
      <circle cx={ex} cy={ey} r={r * 0.12} fill="#ffffff" />
      <circle cx={ex + side * r * 0.04} cy={ey - r * 0.04} r={r * 0.05} fill="#e9e4f7" />
    </g>
  );
};
const Leg: React.FC<{ side: -1 | 1; r: number; kick: number; color: string }> = ({ side, r, kick, color }) => {
  const hx = side * r * 0.36, hy = r * 0.86;
  const len = r * 0.42;
  const a = (kick * Math.PI) / 180;
  const fx = hx + side * Math.sin(a) * len, fy = hy + Math.cos(a) * len;
  return (
    <g>
      <path d={`M${hx},${hy} L${fx},${fy}`} stroke={color} strokeWidth={r * 0.14} strokeLinecap="round" />
      <ellipse cx={fx + side * r * 0.07} cy={fy + r * 0.04} rx={r * 0.17} ry={r * 0.1} fill="#ff5d8f" />
      <ellipse cx={fx + side * r * 0.1} cy={fy} rx={r * 0.07} ry={r * 0.035} fill="#ffffff" opacity={0.7} />
    </g>
  );
};

// ---------------------------------------------------------------- face
export const FaceG: React.FC<{ r: number; face: Face; talk: number; t: number; seed: number; look: number; dark?: string }> = ({ r, face, talk, t, seed, look, dark = INK }) => {
  const cyc = (t + seed * 1.37) % 3.6;
  const blink = cyc < 0.13 ? Math.sin((cyc / 0.13) * Math.PI) : 0;
  const ex = r * 0.34, ey = -r * 0.04;
  const lx = look * r * 0.05;
  const eye = (s: number) => {
    const closed = face === 'happy' || (face === 'wink' && s === 1);
    if (closed) {
      return <path key={s} d={`M${s * ex - r * 0.13},${ey + r * 0.03} Q${s * ex},${ey - r * 0.15} ${s * ex + r * 0.13},${ey + r * 0.03}`} stroke={dark} strokeWidth={r * 0.06} strokeLinecap="round" fill="none" />;
    }
    const big = face === 'wow' ? 1.15 : 1;
    const lid = face === 'sleepy' ? 0.45 : 0;
    const ry = r * 0.16 * big * Math.max(0.08, 1 - blink) * (1 - lid);
    return (
      <g key={s}>
        <ellipse cx={s * ex + lx} cy={ey} rx={r * 0.125 * big} ry={ry} fill={dark} />
        {ry > r * 0.05 && <circle cx={s * ex + lx + r * 0.045} cy={ey - ry * 0.4} r={r * 0.05 * big} fill="#ffffff" />}
        {ry > r * 0.08 && <circle cx={s * ex + lx - r * 0.04} cy={ey + ry * 0.4} r={r * 0.022} fill="#ffffff" />}
      </g>
    );
  };
  const my = r * 0.26;
  const open = Math.max(talk, face === 'grin' ? 0.55 : face === 'wow' ? 0.8 : 0);
  let mouth: React.ReactNode;
  if (face === 'wow') {
    mouth = <ellipse cx={0} cy={my + r * 0.03} rx={r * 0.1} ry={r * (0.11 + talk * 0.04)} fill="#7a2140" />;
  } else if (open > 0.05) {
    const w = r * 0.2, h = r * (0.08 + 0.2 * open);
    mouth = (
      <g>
        <path d={`M${-w},${my - r * 0.02} Q0,${my + r * 0.04} ${w},${my - r * 0.02} Q${w * 0.9},${my + h} 0,${my + h} Q${-w * 0.9},${my + h} ${-w},${my - r * 0.02}Z`} fill="#7a2140" />
        <ellipse cx={0} cy={my + h * 0.72} rx={w * 0.5} ry={h * 0.28} fill="#ff7a9a" />
      </g>
    );
  } else {
    const k = face === 'proud' ? 0.12 : 0.17;
    mouth = <path d={`M${-r * 0.17},${my - r * 0.02} Q0,${my + r * k} ${r * 0.17},${my - r * 0.02}`} stroke={dark} strokeWidth={r * 0.055} strokeLinecap="round" fill="none" />;
  }
  return (
    <g>
      <ellipse cx={-r * 0.56} cy={r * 0.17} rx={r * 0.13} ry={r * 0.08} fill="#ff6f9c" opacity={0.55} />
      <ellipse cx={r * 0.56} cy={r * 0.17} rx={r * 0.13} ry={r * 0.08} fill="#ff6f9c" opacity={0.55} />
      {eye(-1)}
      {eye(1)}
      {mouth}
    </g>
  );
};

// ---------------------------------------------------------------- surface details (clipped to the body)
const Surface: React.FC<{ kind: Kind; r: number; spin: number }> = ({ kind, r, spin }) => {
  const P = PAL[kind];
  const off = (((spin % 1) + 1) % 1) * r * 2; // scroll features sideways to suggest rotation
  const tile = (node: (dx: number) => React.ReactNode) => <>{node(off - r * 2)}{node(off)}{node(off + r * 2 - r * 4)}{node(off + r * 2)}</>;
  switch (kind) {
    case 'mercury':
      return tile((dx) => (
        <g key={dx} fill={P.accent}>
          <circle cx={dx - r * 0.5} cy={-r * 0.55} r={r * 0.16} />
          <circle cx={dx + r * 0.55} cy={-r * 0.45} r={r * 0.1} />
          <circle cx={dx + r * 0.6} cy={r * 0.6} r={r * 0.18} />
          <circle cx={dx - r * 0.7} cy={r * 0.55} r={r * 0.09} />
          <circle cx={dx + r * 0.05} cy={r * 0.75} r={r * 0.08} />
        </g>
      ));
    case 'venus':
      return (
        <g fill="none" stroke={P.accent} strokeWidth={r * 0.12} strokeLinecap="round" opacity={0.9}>
          {[-0.6, -0.15, 0.62].map((yy, i) => (
            <path key={i} d={`M${-r * 1.2 + off * 0.3},${yy * r} q${r * 0.4},${-r * 0.18} ${r * 0.8},0 t${r * 0.8},0 t${r * 0.8},0`} />
          ))}
        </g>
      );
    case 'earth':
      return tile((dx) => (
        <g key={dx}>
          <path d={`M${dx - r * 0.9},${-r * 0.45} q${r * 0.3},${-r * 0.35} ${r * 0.6},${-r * 0.1} q${r * 0.25},${r * 0.25} ${-r * 0.05},${r * 0.45} q${-r * 0.35},${r * 0.1} ${-r * 0.55},${-r * 0.35}z`} fill={P.accent} />
          <path d={`M${dx + r * 0.25},${r * 0.45} q${r * 0.35},${-r * 0.25} ${r * 0.6},${r * 0.05} q${r * 0.05},${r * 0.35} ${-r * 0.3},${r * 0.4} q${-r * 0.4},${-r * 0.05} ${-r * 0.3},${-r * 0.45}z`} fill={P.accent} />
          <path d={`M${dx + r * 0.35},${-r * 0.75} q${r * 0.3},${-r * 0.05} ${r * 0.35},${r * 0.2} q${-r * 0.2},${r * 0.1} ${-r * 0.35},${-r * 0.2}z`} fill={P.accent} />
          <ellipse cx={dx - r * 0.35} cy={r * 0.62} rx={r * 0.25} ry={r * 0.06} fill="#ffffff" opacity={0.85} />
        </g>
      ));
    case 'mars':
      return (
        <>
          {tile((dx) => (
            <g key={dx} fill={P.accent}>
              <ellipse cx={dx - r * 0.55} cy={-r * 0.35} rx={r * 0.22} ry={r * 0.12} />
              <ellipse cx={dx + r * 0.5} cy={r * 0.55} rx={r * 0.28} ry={r * 0.13} />
              <circle cx={dx + r * 0.62} cy={-r * 0.45} r={r * 0.09} />
            </g>
          ))}
          <ellipse cx={0} cy={-r * 0.98} rx={r * 0.45} ry={r * 0.16} fill="#ffffff" />
        </>
      );
    case 'jupiter':
      return (
        <g>
          {[-0.72, -0.38, 0.5, 0.8].map((yy, i) => (
            <rect key={i} x={-r * 1.2} y={yy * r - r * 0.07} width={r * 2.4} height={r * (i % 2 ? 0.1 : 0.15)} rx={r * 0.05} fill={i % 2 ? '#fbe3c3' : P.accent} />
          ))}
          {tile((dx) => <ellipse key={dx} cx={dx + r * 0.35} cy={r * 0.64} rx={r * 0.2} ry={r * 0.1} fill="#e2603e" />)}
        </g>
      );
    case 'saturn':
      return (
        <g>
          {[-0.65, -0.35, 0.55, 0.8].map((yy, i) => (
            <rect key={i} x={-r * 1.2} y={yy * r - r * 0.06} width={r * 2.4} height={r * 0.12} rx={r * 0.05} fill={i % 2 ? '#fff0c0' : P.accent} />
          ))}
        </g>
      );
    case 'uranus':
      return (
        <g>
          {[-0.7, 0.68].map((yy, i) => (
            <rect key={i} x={-r * 1.2} y={yy * r - r * 0.07} width={r * 2.4} height={r * 0.14} rx={r * 0.05} fill={P.accent} />
          ))}
        </g>
      );
    case 'neptune':
      return (
        <g>
          {[-0.68, -0.4, 0.62].map((yy, i) => (
            <path key={i} d={`M${-r * 1.2 + off * 0.2},${yy * r} q${r * 0.3},${-r * 0.1} ${r * 0.6},0 t${r * 0.6},0 t${r * 0.6},0 t${r * 0.6},0`} stroke={P.accent} strokeWidth={r * 0.1} fill="none" />
          ))}
          {tile((dx) => <ellipse key={dx} cx={dx - r * 0.45} cy={r * 0.48} rx={r * 0.16} ry={r * 0.09} fill="#2c3fa8" />)}
        </g>
      );
    case 'sun':
      return null;
  }
};

const RingArc: React.FC<{ r: number; half: 'back' | 'front'; tilt: number; color: string; color2: string; wide?: number }> = ({ r, half, tilt, color, color2, wide = 1 }) => {
  const rx = r * 1.75 * wide, ry = r * 0.42 * wide;
  const d = half === 'back' ? `M${-rx},0 A${rx},${ry} 0 0 1 ${rx},0` : `M${-rx},0 A${rx},${ry} 0 0 0 ${rx},0`;
  const d2 = half === 'back' ? `M${-rx * 0.82},0 A${rx * 0.82},${ry * 0.82} 0 0 1 ${rx * 0.82},0` : `M${-rx * 0.82},0 A${rx * 0.82},${ry * 0.82} 0 0 0 ${rx * 0.82},0`;
  return (
    <g transform={`rotate(${tilt})`}>
      <path d={d} stroke={color} strokeWidth={r * 0.2} fill="none" strokeLinecap="round" />
      <path d={d2} stroke={color2} strokeWidth={r * 0.08} fill="none" strokeLinecap="round" />
    </g>
  );
};

// ---------------------------------------------------------------- planet character
export const Planet: React.FC<PlanetProps> = (p) => {
  const id = useId().replace(/:/g, '');
  const { kind, r, t } = p;
  const P = PAL[kind];
  const limbs = p.limbs ?? true;
  const sy = p.sy ?? 1, sx = p.sx ?? 1;
  const ringTilt = kind === 'uranus' ? 82 : -14;
  const hasRing = kind === 'saturn' || kind === 'uranus';
  const ringCol = kind === 'saturn' ? ['#e9b866', '#fff2c4'] : ['#c9fbff', '#ffffff'];
  const ringWide = kind === 'uranus' ? 0.78 : 1;
  return (
    <g transform={`translate(${p.x},${p.y}) rotate(${p.rot ?? 0}) scale(${sx},${sy})`} opacity={p.opacity ?? 1}>
      {kind === 'sun' && <SunRays r={r} t={t} />}
      {(p.glow ?? 0) > 0 && <circle r={r * 1.35} fill={P.base} opacity={0.25 * (p.glow ?? 0)} />}
      {hasRing && <RingArc r={r} half="back" tilt={ringTilt} color={ringCol[0]} color2={ringCol[1]} wide={ringWide} />}
      {limbs && kind !== 'sun' && (
        <>
          <Leg side={-1} r={r} kick={p.legL ?? 0} color={P.limb} />
          <Leg side={1} r={r} kick={p.legR ?? 0} color={P.limb} />
        </>
      )}
      {limbs && <Arm side={-1} r={r} ang={p.armL ?? 20} color={P.limb} sy={1} />}
      {limbs && <Arm side={1} r={r} ang={p.armR ?? 20} color={P.limb} sy={1} />}
      <defs>
        <clipPath id={`c${id}`}><circle r={r} /></clipPath>
      </defs>
      <circle r={r} fill={P.base} />
      <g clipPath={`url(#c${id})`}>
        <Surface kind={kind} r={r} spin={p.spin ?? 0} />
        <circle cx={-r * 0.32} cy={-r * 0.32} r={r * 1.18} fill="none" stroke={P.shade} strokeWidth={r * 0.5} opacity={0.75} />
      </g>
      <ellipse cx={-r * 0.45} cy={-r * 0.52} rx={r * 0.2} ry={r * 0.11} transform={`rotate(-35 ${-r * 0.45} ${-r * 0.52})`} fill="#ffffff" opacity={0.55} />
      <circle cx={-r * 0.68} cy={-r * 0.2} r={r * 0.05} fill="#ffffff" opacity={0.55} />
      <FaceG r={r} face={p.face ?? 'smile'} talk={p.talk ?? 0} t={t} seed={p.seed ?? 1} look={p.look ?? 0} />
      {hasRing && <RingArc r={r} half="front" tilt={ringTilt} color={ringCol[0]} color2={ringCol[1]} wide={ringWide} />}
    </g>
  );
};

const SunRays: React.FC<{ r: number; t: number }> = ({ r, t }) => (
  <g transform={`rotate(${t * 20})`}>
    {Array.from({ length: 12 }, (_, i) => (
      <path key={i} transform={`rotate(${i * 30})`} d={`M${-r * 0.2},${-r * 0.92} Q0,${-r * (1.5 + 0.08 * Math.sin(t * 4 + i))} ${r * 0.2},${-r * 0.92}Z`} fill={i % 2 ? '#ffb21e' : '#ffc93a'} />
    ))}
    <circle r={r * 1.08} fill="#ffe58a" opacity={0.5} />
  </g>
);

// ---------------------------------------------------------------- astronaut kids
export type Kid = { skin: string; hair: string; suit: string; style: 'puffs' | 'short' | 'curly' | 'bob' };
export const LEAD: Kid = { skin: '#a8673f', hair: '#2a1a14', suit: '#ff5d8f', style: 'puffs' };
export const KIDS: Kid[] = [
  { skin: '#f1c7a1', hair: '#e0a030', suit: '#ffb02e', style: 'bob' },
  { skin: '#7b4a2e', hair: '#1d120d', suit: '#36c48a', style: 'curly' },
  { skin: '#e7b48c', hair: '#3a2416', suit: '#4c8dff', style: 'short' },
];
export type AstroProps = {
  x: number; y: number; s: number; kid: Kid; t: number; seed?: number;
  armL?: number; armR?: number; legL?: number; legR?: number; talk?: number; face?: Face; rot?: number; mic?: boolean; flip?: boolean; opacity?: number;
};
/** Little astronaut. (x, y) = feet; height ≈ 260·s. */
export const Astronaut: React.FC<AstroProps> = (a) => {
  const { s, kid } = a;
  const hr = 62; // helmet radius in local units
  const limbW = 24;
  const arm = (side: -1 | 1, ang: number) => {
    const sx = side * 46, sy = -150;
    const rad = (ang * Math.PI) / 180;
    const len = 58;
    const ex = sx + side * Math.sin(rad) * len, ey = sy + Math.cos(rad) * len;
    return (
      <g key={`a${side}`}>
        <path d={`M${sx},${sy} L${ex},${ey}`} stroke="#ffffff" strokeWidth={limbW} strokeLinecap="round" />
        <path d={`M${sx + side * Math.sin(rad) * len * 0.55},${sy + Math.cos(rad) * len * 0.55} l${side * Math.sin(rad) * 2},${Math.cos(rad) * 2}`} stroke={kid.suit} strokeWidth={limbW + 1} strokeLinecap="butt" />
        <circle cx={ex} cy={ey} r={15} fill={kid.suit} />
        {a.mic && side === 1 && (
          <g transform={`translate(${ex},${ey - 6}) rotate(${-ang + 150})`}>
            <rect x={-6} y={-6} width={12} height={34} rx={5} fill="#4a3d6e" />
            <circle cx={0} cy={-14} r={13} fill="#c9c3dd" />
          </g>
        )}
      </g>
    );
  };
  const leg = (side: -1 | 1, kick: number) => {
    const hx = side * 22, hy = -78;
    const rad = (kick * Math.PI) / 180;
    const fx = hx + side * Math.sin(rad) * 52, fy = hy + Math.cos(rad) * 52;
    return (
      <g key={`l${side}`}>
        <path d={`M${hx},${hy} L${fx},${fy}`} stroke="#ffffff" strokeWidth={limbW + 4} strokeLinecap="round" />
        <rect x={fx - 20 + side * 4} y={fy - 6} width={40} height={24} rx={10} fill={kid.suit} />
      </g>
    );
  };
  const hair = () => {
    switch (kid.style) {
      case 'puffs':
        return (<g fill={kid.hair}><circle cx={-42} cy={-262} r={20} /><circle cx={42} cy={-262} r={20} /><path d="M-40,-238 Q0,-285 40,-238 Q20,-252 0,-250 Q-20,-252 -40,-238Z" /></g>);
      case 'bob':
        return <path d="M-46,-205 Q-50,-272 0,-272 Q50,-272 46,-205 Q40,-240 0,-244 Q-40,-240 -46,-205Z" fill={kid.hair} />;
      case 'curly':
        return <g fill={kid.hair}>{[-34, -17, 0, 17, 34].map((cx, i) => <circle key={i} cx={cx} cy={-252 + Math.abs(cx) * 0.25} r={16} />)}</g>;
      default:
        return <path d="M-40,-232 Q-36,-270 0,-268 Q38,-268 42,-232 Q20,-248 -2,-240 Q-22,-250 -40,-232Z" fill={kid.hair} />;
    }
  };
  return (
    <g transform={`translate(${a.x},${a.y}) scale(${(a.flip ? -1 : 1) * s},${s}) rotate(${a.rot ?? 0})`} opacity={a.opacity ?? 1}>
      <rect x={-50} y={-190} width={100} height={92} rx={22} fill="#b9b2d6" />
      {leg(-1, a.legL ?? 0)}
      {leg(1, a.legR ?? 0)}
      {arm(-1, a.armL ?? 15)}
      {arm(1, a.armR ?? 15)}
      <rect x={-44} y={-180} width={88} height={108} rx={34} fill="#ffffff" />
      <rect x={-22} y={-150} width={44} height={30} rx={8} fill={kid.suit} />
      <circle cx={-9} cy={-135} r={5} fill="#ffffff" />
      <circle cx={9} cy={-135} r={5} fill="#ffe04a" />
      <rect x={-44} y={-100} width={88} height={14} fill={kid.suit} opacity={0.9} />
      <circle cx={0} cy={-214} r={hr} fill="#ffffff" />
      <circle cx={0} cy={-212} r={hr - 9} fill="#bfe9ff" />
      <g transform="translate(0,6)">
        <circle cx={0} cy={-218} r={44} fill={kid.skin} />
        {hair()}
        <g transform="translate(0,-212) scale(0.42)">
          <FaceG r={90} face={a.face ?? 'smile'} talk={a.talk ?? 0} t={a.t} seed={a.seed ?? 3} look={0} />
        </g>
      </g>
      <path d="M-34,-246 Q-20,-262 4,-262" stroke="#ffffff" strokeWidth={9} strokeLinecap="round" fill="none" opacity={0.85} />
      <rect x={-6} y={-292} width={12} height={20} rx={4} fill="#d6d0ea" />
      <circle cx={0} cy={-298} r={10} fill={kid.suit} />
    </g>
  );
};

// ---------------------------------------------------------------- rocket
export const Rocket: React.FC<{ x: number; y: number; s: number; rot?: number; flame?: number; t: number }> = ({ x, y, s, rot = 0, flame = 0, t }) => {
  const f = flame * (0.85 + 0.15 * Math.sin(t * 40));
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
      {f > 0.01 && (
        <g>
          <path d={`M-34,120 Q0,${120 + 230 * f} 34,120Z`} fill="#ff8a2a" />
          <path d={`M-20,120 Q0,${120 + 150 * f} 20,120Z`} fill="#ffd43b" />
          <path d={`M-9,120 Q0,${120 + 80 * f} 9,120Z`} fill="#ffffff" />
        </g>
      )}
      <path d="M-62,60 L-108,130 L-50,118Z" fill="#ff4f6d" />
      <path d="M62,60 L108,130 L50,118Z" fill="#ff4f6d" />
      <path d="M0,-170 C70,-110 72,40 52,122 L-52,122 C-72,40 -70,-110 0,-170Z" fill="#ffffff" />
      <path d="M0,-170 C35,-140 52,-110 60,-84 L-60,-84 C-52,-110 -35,-140 0,-170Z" fill="#ff4f6d" />
      <path d="M52,122 C64,60 66,0 60,-40 L40,-40 C44,20 40,80 30,122Z" fill="#e4dff5" />
      <circle cx={0} cy={-18} r={34} fill="#6a5acd" />
      <circle cx={0} cy={-18} r={25} fill="#8fe3ff" />
      <path d="M-14,-30 Q-4,-40 8,-36" stroke="#ffffff" strokeWidth={6} strokeLinecap="round" fill="none" />
      <rect x={-52} y={86} width={104} height={16} fill="#ffb02e" />
      <rect x={-10} y={110} width={20} height={70} rx={10} fill="#ff4f6d" transform="translate(0,-40) scale(1,0.3)" />
    </g>
  );
};

// ---------------------------------------------------------------- background + FX
export const Sparkle: React.FC<{ x: number; y: number; r: number; color?: string; rot?: number; opacity?: number }> = ({ x, y, r, color = '#fff6c2', rot = 0, opacity = 1 }) => (
  <path transform={`translate(${x},${y}) rotate(${rot}) scale(${r})`} opacity={opacity} fill={color}
    d="M0,-1 C0.12,-0.12 0.12,-0.12 1,0 C0.12,0.12 0.12,0.12 0,1 C-0.12,0.12 -0.12,0.12 -1,0 C-0.12,-0.12 -0.12,-0.12 0,-1Z" />
);

export type Sky = { top: string; bottom: string; blob: string; blob2: string };
export const SKIES: Record<string, Sky> = {
  night: { top: '#1a1446', bottom: '#3d2c86', blob: '#4a3a9e', blob2: '#2c2370' },
  dusk: { top: '#2a1658', bottom: '#8a3fa0', blob: '#a5509e', blob2: '#5a2a86' },
  teal: { top: '#0f2350', bottom: '#1f6c9a', blob: '#2b86a8', blob2: '#173a74' },
  party: { top: '#2a0f5a', bottom: '#c2448f', blob: '#e05a9e', blob2: '#6a2aa0' },
  deep: { top: '#0b1238', bottom: '#233c9a', blob: '#2f4fb5', blob2: '#16246a' },
  warm: { top: '#3a1a5e', bottom: '#ff8a5c', blob: '#ff9e70', blob2: '#7a3a88' },
  gold: { top: '#33185e', bottom: '#f2a83b', blob: '#ffbf55', blob2: '#7b3c86' },
  quiz: { top: '#14305e', bottom: '#5a3ab0', blob: '#6f4fd0', blob2: '#233f86' },
};
export const Background: React.FC<{ W: number; H: number; sky: Sky; t: number; drift?: number; streak?: number; stars?: number }> = ({ W, H, sky, t, drift = 1, streak = 0, stars = 70 }) => {
  const id = useId().replace(/:/g, '');
  return (
    <g>
      <defs>
        <linearGradient id={`g${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky.top} />
          <stop offset="1" stopColor={sky.bottom} />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#g${id})`} />
      <circle cx={W * 0.12} cy={H * 0.82} r={Math.max(W, H) * 0.28} fill={sky.blob} opacity={0.35} />
      <circle cx={W * 0.92} cy={H * 0.12} r={Math.max(W, H) * 0.22} fill={sky.blob2} opacity={0.45} />
      <circle cx={W * 0.75} cy={H * 0.95} r={Math.max(W, H) * 0.16} fill={sky.blob} opacity={0.22} />
      {Array.from({ length: stars }, (_, i) => {
        const sx = (((rnd(i * 3 + 1) * W - t * 18 * drift * (0.4 + rnd(i) * 0.8)) % W) + W) % W;
        const sy = (rnd(i * 7 + 2) * H + t * streak * 900 * (0.5 + rnd(i * 5))) % H;
        const tw = 0.55 + 0.45 * Math.sin(t * (1.5 + rnd(i) * 3) + i);
        const big = rnd(i * 11) > 0.82;
        if (drift > 12) {
          return <line key={i} x1={sx} y1={sy} x2={sx + drift * 4 * (0.5 + rnd(i))} y2={sy} stroke="#ffffff" strokeWidth={big ? 5 : 3} strokeLinecap="round" opacity={0.6} />;
        }
        if (streak > 0.05) {
          return <line key={i} x1={sx} y1={sy} x2={sx} y2={sy - 120 * streak * (0.5 + rnd(i))} stroke="#ffffff" strokeWidth={big ? 5 : 3} strokeLinecap="round" opacity={0.45} />;
        }
        return big
          ? <Sparkle key={i} x={sx} y={sy} r={10 + rnd(i * 13) * 10} opacity={tw} color={i % 3 ? '#fff6c2' : '#ffd0f0'} rot={t * 20} />
          : <circle key={i} cx={sx} cy={sy} r={2 + rnd(i * 17) * 2.5} fill="#ffffff" opacity={tw * 0.8} />;
      })}
    </g>
  );
};

/** Burst of dots and sparkles from a point, age in seconds since it fired. */
export const Burst: React.FC<{ x: number; y: number; age: number; color?: string; spread?: number; count?: number; seed?: number; size?: number }> = ({ x, y, age, color = '#ffe066', spread = 220, count = 14, seed = 1, size = 16 }) => {
  if (age < 0 || age > 0.9) return null;
  const p = 1 - Math.pow(1 - age / 0.9, 3);
  const o = 1 - age / 0.9;
  const cols = [color, '#ffffff', '#ff7ab8', '#7fe0ff'];
  return (
    <g opacity={o}>
      {Array.from({ length: count }, (_, i) => {
        const a = (i / count) * Math.PI * 2 + rnd(seed + i) * 0.4;
        const d = spread * p * (0.6 + rnd(seed * 3 + i) * 0.5);
        const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
        return i % 2
          ? <circle key={i} cx={px} cy={py} r={size * 0.5 * (1 - p * 0.5)} fill={cols[i % 4]} />
          : <Sparkle key={i} x={px} y={py} r={size * (1 - p * 0.4)} color={cols[i % 4]} rot={p * 90} />;
      })}
    </g>
  );
};

export const Confetti: React.FC<{ W: number; H: number; t: number; amount?: number }> = ({ W, H, t, amount = 1 }) => {
  const n = Math.round(70 * amount);
  const cols = ['#ff5d8f', '#ffd43b', '#4cc3ff', '#6fd66b', '#b98cff', '#ff9f43'];
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const speed = 160 + rnd(i * 3) * 220;
        const y = ((rnd(i * 5) * H + t * speed) % (H + 60)) - 30;
        const x = rnd(i * 7) * W + Math.sin(t * 2 + i) * 30;
        const rot = t * (100 + rnd(i) * 200) + i * 40;
        return <rect key={i} x={-9} y={-5} width={18} height={10} rx={3} fill={cols[i % cols.length]} transform={`translate(${x},${y}) rotate(${rot})`} />;
      })}
    </g>
  );
};

export const Heart: React.FC<{ x: number; y: number; s: number; color?: string; opacity?: number; rot?: number }> = ({ x, y, s, color = '#ff5d8f', opacity = 1, rot = 0 }) => (
  <path transform={`translate(${x},${y}) rotate(${rot}) scale(${s / 30})`} opacity={opacity} fill={color} d="M0,26 C-30,6 -34,-16 -18,-24 C-8,-29 0,-20 0,-12 C0,-20 8,-29 18,-24 C34,-16 30,6 0,26Z" />
);

export const Note: React.FC<{ x: number; y: number; s: number; color?: string; opacity?: number; rot?: number; double?: boolean }> = ({ x, y, s, color = '#ffe066', opacity = 1, rot = 0, double }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s / 40})`} opacity={opacity} fill={color}>
    <ellipse cx={-10} cy={20} rx={13} ry={10} transform="rotate(-20 -10 20)" />
    <rect x={0} y={-30} width={6} height={52} />
    {double ? (<><ellipse cx={26} cy={12} rx={13} ry={10} transform="rotate(-20 26 12)" /><rect x={36} y={-38} width={6} height={52} /><path d="M0,-30 L42,-38 L42,-26 L0,-18Z" /></>) : <path d="M6,-30 Q30,-20 22,0 Q24,-16 6,-18Z" />}
  </g>
);

/** Ground hill for the launch pad. */
export const Hill: React.FC<{ W: number; y: number; color?: string; color2?: string }> = ({ W, y, color = '#7d6bd6', color2 = '#6a58c4' }) => (
  <g>
    <path d={`M0,${y + 40} Q${W * 0.25},${y - 50} ${W * 0.5},${y} T${W},${y - 10} L${W},${y + 2000} L0,${y + 2000}Z`} fill={color} />
    <ellipse cx={W * 0.2} cy={y + 90} rx={60} ry={18} fill={color2} />
    <ellipse cx={W * 0.68} cy={y + 70} rx={90} ry={22} fill={color2} />
    <ellipse cx={W * 0.86} cy={y + 150} rx={40} ry={12} fill={color2} />
  </g>
);

/** Orbit ring (dashed ellipse). */
export const Orbit: React.FC<{ cx: number; cy: number; rx: number; ry: number; opacity?: number }> = ({ cx, cy, rx, ry, opacity = 0.5 }) => (
  <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke="#d8ccff" strokeWidth={4} strokeDasharray="4 16" strokeLinecap="round" opacity={opacity} />
);
