// Click-friendly thumbnail: few big shapes, huge title, readable at phone-list size.
// Bottom-right is kept empty because YouTube puts the duration / "Upcoming" badge there.
import React from 'react';
import { AbsoluteFill, staticFile, useVideoConfig } from 'remotion';
import { Astronaut, Kind, LEAD, ORDER, Planet, Sparkle } from './Art';

const fontFace = `@font-face { font-family: Fredoka; font-weight: 700; src: url(${staticFile('fonts/fredoka-latin-700-normal.woff2')}) format('woff2'); }`;
const SIZE: Record<string, number> = { mercury: 0.78, venus: 0.92, earth: 0.95, mars: 0.85, jupiter: 1.3, saturn: 1.05, uranus: 0.95, neptune: 0.95 };

const Burst: React.FC<{ cx: number; cy: number; R: number }> = ({ cx, cy, R }) => (
  <g>
    <rect x={-2000} y={-2000} width={6000} height={6000} fill="#3a1c8c" />
    {Array.from({ length: 24 }, (_, i) => {
      const a0 = (i / 24) * Math.PI * 2, a1 = ((i + 0.5) / 24) * Math.PI * 2;
      return <path key={i} d={`M${cx},${cy} L${cx + Math.cos(a0) * R},${cy + Math.sin(a0) * R} L${cx + Math.cos(a1) * R},${cy + Math.sin(a1) * R}Z`} fill="#5a2fc0" />;
    })}
    <circle cx={cx} cy={cy} r={R * 0.16} fill="#ffcf4a" opacity={0.35} />
    <circle cx={cx} cy={cy} r={R * 0.11} fill="#ffe27a" opacity={0.45} />
  </g>
);

/** One title word, chunky with a dark outline and drop shadow. */
const Word: React.FC<{ x: number; y: number; size: number; color: string; text: string; rot?: number; anchor?: 'start' | 'middle' }> = ({ x, y, size, color, text, rot = 0, anchor = 'start' }) => (
  <g transform={`translate(${x},${y}) rotate(${rot})`} style={{ fontFamily: 'Fredoka', fontWeight: 700 }}>
    <text x={0} y={size * 0.1} fontSize={size} textAnchor={anchor} fill="#14082e" stroke="#14082e" strokeWidth={size * 0.22} strokeLinejoin="round">{text}</text>
    <text x={0} y={0} fontSize={size} textAnchor={anchor} fill={color} stroke="#14082e" strokeWidth={size * 0.16} strokeLinejoin="round" paintOrder="stroke">{text}</text>
  </g>
);

const Sticker: React.FC<{ kind: Kind; x: number; y: number; r: number; k: number }> = ({ kind, x, y, r, k }) => (
  <g>
    <circle cx={x + r * 0.06} cy={y + r * 0.12} r={r * 1.12} fill="#14082e" opacity={0.35} />
    <circle cx={x} cy={y} r={r * 1.1} fill="#ffffff" />
    <Planet kind={kind} x={x} y={y} r={r} t={0.6} seed={k} face={k % 3 === 0 ? 'grin' : 'grin'} armL={140 + (k % 2) * 25} armR={160 - (k % 2) * 25} legL={k % 2 ? 20 : 0} legR={k % 2 ? 0 : 20} spin={0.1 * k} />
  </g>
);

export const PlanetsThumbArt: React.FC = () => {
  const { width: W, height: H } = useVideoConfig();
  const P = H > W;
  // Sun position and the arc of planets around it
  const sun = P ? { x: 540, y: 1180, r: 200 } : { x: 1330, y: 640, r: 190 };
  const ring = P ? { rx: 400, ry: 400, a0: -195, a1: 15 } : { rx: 470, ry: 430, a0: -198, a1: 12 };
  const pr = P ? 108 : 96;
  const spots = ORDER.map((k, i) => {
    const a = ((ring.a0 + ((ring.a1 - ring.a0) * i) / 7) * Math.PI) / 180;
    return { k, x: sun.x + Math.cos(a) * ring.rx, y: sun.y + Math.sin(a) * ring.ry, r: pr * SIZE[k] };
  });
  return (
    <AbsoluteFill style={{ background: '#3a1c8c' }}>
      <style>{fontFace}</style>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <Burst cx={sun.x} cy={sun.y} R={2600} />
        {Array.from({ length: 16 }, (_, i) => (
          <Sparkle key={i} x={((i * 397) % W)} y={((i * 251) % H)} r={14 + (i % 4) * 7} color={i % 2 ? '#fff6c2' : '#ffd0f0'} rot={i * 20} opacity={0.85} />
        ))}
        <circle cx={sun.x} cy={sun.y} r={sun.r * 1.55} fill="#ffd43b" opacity={0.22} />
        <Planet kind="sun" x={sun.x} y={sun.y} r={sun.r} t={0.8} face="grin" limbs armL={150} armR={150} />
        {spots.map((s, i) => <Sticker key={s.k} kind={s.k} x={s.x} y={s.y} r={s.r} k={i} />)}
        {P ? (
          <g>
            <Word x={540} y={175} size={110} color="#ffffff" text="THE" anchor="middle" rot={-3} />
            <Word x={540} y={410} size={300} color="#ffe066" text="8" anchor="middle" rot={-4} />
            <Word x={540} y={560} size={170} color="#7fe0ff" text="PLANETS" anchor="middle" rot={-3} />
            <Word x={560} y={1760} size={220} color="#ff7ab8" text="DANCE!" anchor="middle" rot={-3} />
            <Astronaut x={540} y={1585} s={0.82} kid={LEAD} t={0.6} face="grin" armL={160} armR={160} />
          </g>
        ) : (
          <g>
            <Word x={60} y={170} size={110} color="#ffffff" text="THE" rot={-4} />
            <g transform="translate(70,560) rotate(-6)">
              <circle cx={150} cy={-140} r={210} fill="#ff4f8b" stroke="#14082e" strokeWidth={22} />
              <circle cx={150} cy={-140} r={180} fill="none" stroke="#ffffff" strokeWidth={10} opacity={0.6} />
              <Word x={150} y={-50} size={330} color="#ffe066" text="8" anchor="middle" />
            </g>
            <Word x={50} y={760} size={175} color="#7fe0ff" text="PLANETS" rot={-4} />
            <Word x={70} y={960} size={200} color="#ff7ab8" text="DANCE!" rot={-4} />
            <Astronaut x={1330} y={1085} s={0.85} kid={LEAD} t={0.6} face="grin" armL={165} armR={150} />
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};
