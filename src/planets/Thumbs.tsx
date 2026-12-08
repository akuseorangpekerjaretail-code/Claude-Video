// YouTube thumbnails for "Five Little Planets!" (1920x1080), built from the same three.js cast.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import type { PlanetState } from './Flat';
import { INK } from './Flat';
import { FONT, Stage3D, fontFace, outline } from './FivePlanets';
import { CAST, Stage, makeCtx } from './scenes';
import { rnd } from './tl';

const c = makeCtx(1920, 1080);
const T = 10.2; // a frame time with open eyes for everyone (no blink)
const COLS = ['#ffd23a', '#ff8fc8', '#7fe0ff', '#b9ff7a', '#ffa94a'];

export const pl = (k: number, x: number, y: number, r: number, o: Partial<PlanetState> = {}): PlanetState => ({
  kind: CAST[k].kind, x, y, r, z: k * 10, expr: 'happy', talk: 0.75, armL: 1.15, armR: 1.15, spin: 0.15 + k * 0.2, seed: 1, ...o,
});
export const sparkles = (n: number, seed: number, ymin = -520, ymax = 520, w = 1880) =>
  Array.from({ length: n }, (_, i) => ({
    x: (rnd(i * 7 + seed) - 0.5) * w, y: ymin + rnd(i * 13 + seed) * (ymax - ymin),
    s: 16 + rnd(i * 3 + seed) * 22, c: COLS[i % 5], rot: rnd(i) * 3, o: 1,
  }));

export const Rainbow: React.FC<{ text: string; size: number; stroke?: number }> = ({ text, size, stroke }) => {
  let n = 0;
  return (
    <span>
      {text.split('').map((ch, i) => (
        <span key={i} style={{
          display: 'inline-block', color: ch === ' ' ? 'transparent' : COLS[n++ % 5], fontSize: size, fontWeight: 700,
          transform: `translateY(${Math.sin(i * 0.9) * size * 0.05}px) rotate(${Math.sin(i * 1.7) * 4}deg)`,
          ...outline(stroke ?? size * 0.12), textShadow: `0 ${size * 0.08}px 0 ${INK}`, whiteSpace: 'pre',
        }}>{ch}</span>
      ))}
    </span>
  );
};
export const Pill: React.FC<{ text: string; bg: string; size: number; style?: React.CSSProperties }> = ({ text, bg, size, style }) => (
  <div style={{
    display: 'inline-block', background: bg, color: '#fff', fontSize: size, fontWeight: 700, padding: `${size * 0.12}px ${size * 0.55}px`,
    borderRadius: 999, border: `${size * 0.1}px solid ${INK}`, boxShadow: `0 ${size * 0.12}px 0 ${INK}`, ...outline(size * 0.12), ...style,
  }}>{text}</div>
);
export const Badge: React.FC<{ n: number; x: number; y: number; size: number; W?: number; H?: number }> = ({ n, x, y, size, W = 1920, H = 1080 }) => (
  <div style={{
    position: 'absolute', left: W / 2 + x - size / 2, top: H / 2 - y - size / 2, width: size, height: size, borderRadius: '50%',
    background: CAST[n - 1].color, border: `${size * 0.08}px solid ${INK}`, boxShadow: `0 ${size * 0.07}px 0 ${INK}`,
    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.68, fontWeight: 700, color: '#fff', ...outline(size * 0.09),
  }}>{n}</div>
);
const Frame: React.FC<{ st: Stage; children: React.ReactNode }> = ({ st, children }) => (
  <AbsoluteFill style={{ background: '#140f40', fontFamily: FONT }}>
    <style>{fontFace}</style>
    <Stage3D st={st} t={T} c={c} />
    {children}
  </AbsoluteFill>
);

/** A: the whole cast cheering under a big rainbow title, bright blue sky. */
export const ThumbLineup: React.FC = () => {
  const st: Stage = {
    sky: { top: '#2a9cff', bottom: '#aee8ff', stars: 0.5, clouds: 0 }, cam: { x: 0, y: 0, zoom: 1 },
    planets: [
      pl(0, -760, -250, 112, { rot: 0.12 }), pl(1, -430, -170, 145, { rot: 0.06, expr: 'joy' }), pl(2, -40, -205, 158, { look: [0, 0.3] }),
      pl(3, 345, -170, 128, { rot: -0.06, expr: 'joy' }), pl(4, 715, -215, 205, { rot: -0.08 }),
    ],
    fx: { sparkles: sparkles(16, 3, -80, 520) }, ui: {},
  };
  return (
    <Frame st={st}>
      <div style={{ position: 'absolute', top: 40, left: 0, right: 0, textAlign: 'center' }}>
        <Rainbow text="Five Little" size={190} />
      </div>
      <div style={{ position: 'absolute', top: 245, left: 0, right: 0, textAlign: 'center' }}>
        <Rainbow text="Planets!" size={210} />
        <span style={{ fontSize: 170, marginLeft: 20, display: 'inline-block', transform: 'rotate(-12deg)' }}>🪐</span>
      </div>
    </Frame>
  );
};

/** B: counting game: big number badges 1-5 on the planets, night sky. */
export const ThumbCount: React.FC = () => {
  const P = [[-740, -110, 105], [-420, -60, 132], [-70, -100, 145], [270, -55, 120], [660, -110, 190]];
  const st: Stage = {
    sky: { top: '#1b1452', bottom: '#7a3fb0', stars: 1 }, cam: { x: 0, y: 0, zoom: 1 },
    planets: P.map(([x, y, r], k) => pl(k, x, y, r, { expr: k % 2 ? 'joy' : 'happy', rot: (k - 2) * -0.04, armL: 1.2, armR: 1.2 })),
    fx: { sparkles: sparkles(18, 9), confetti: 0 }, ui: {},
  };
  return (
    <Frame st={st}>
      {P.map(([x, y, r], k) => <Badge key={k} n={k + 1} x={x + r * 0.62} y={y + r * 0.95} size={Math.max(120, r * 0.9)} />)}
      <div style={{ position: 'absolute', top: 34, left: 0, right: 0, textAlign: 'center' }}>
        <span style={{ fontSize: 175, fontWeight: 700, color: '#ffd23a', ...outline(22), textShadow: `0 15px 0 ${INK}` }}>Count to 5!</span>
      </div>
      <div style={{ position: 'absolute', bottom: 46, left: 0, right: 0, textAlign: 'center' }}>
        <Pill text="🪐 Five Little Planets" bg="#ff7ab8" size={78} />
      </div>
    </Frame>
  );
};

/** C: Little Rocket blasting past a giant Jupiter and Earth, with the Sun peeking in. */
export const ThumbRocket: React.FC = () => {
  const st: Stage = {
    sky: { top: '#24164f', bottom: '#b0508e', stars: 1 }, cam: { x: 0, y: 0, zoom: 1 },
    sun: { kind: 'sun', x: -880, y: -470, r: 230, expr: 'joy', arms: false, talk: 0, spin: 0.1, seed: 5 },
    planets: [
      pl(4, 560, 120, 330, { expr: 'joy', armL: 0.4, armR: 1.3, rot: -0.08 }),
      pl(2, 250, -300, 170, { z: 120, armL: 1.25, armR: -0.4, rot: 0.1, look: [-0.6, 0.2] }),
      pl(3, 880, -380, 105, { z: 130, rot: -0.15, expr: 'joy' }),
    ],
    rocket: { x: -230, y: -60, s: 1.75, rot: -0.55, flame: 1, talk: 0.8, expr: 'joy' },
    fx: {
      sparkles: sparkles(14, 21).filter((p) => Math.hypot(p.x - 560, p.y - 120) > 360 && Math.hypot(p.x - 250, p.y + 300) > 200 && Math.hypot(p.x + 880, p.y + 470) > 260),
      puffs: Array.from({ length: 6 }, (_, i) => ({ x: -390 - i * 70, y: -330 - i * 95, r: 46 + i * 12, o: 1 - i * 0.12 })),
    },
    ui: {},
  };
  return (
    <Frame st={st}>
      <div style={{ position: 'absolute', top: 40, left: 60, width: 1000, lineHeight: 1.0 }}>
        <Rainbow text="Five Little" size={150} />
        <br />
        <Rainbow text="Planets!" size={170} />
      </div>
      <div style={{ position: 'absolute', top: 410, left: 90, transform: 'rotate(-4deg)' }}>
        <Pill text="Sing & Count! 🚀" bg="#36a8ff" size={72} />
      </div>
    </Frame>
  );
};
