// Thumbnail stills (YouTube 16:9 and Shorts/TikTok 9:16): rocket, Little Star and the planets, big title.
import { ThreeCanvas } from '@remotion/three';
import React from 'react';
import { AbsoluteFill, staticFile, useVideoConfig } from 'remotion';
import { Backdrop, Char, Kind, Planet, Rocket, SKIES, Sparkle } from './Cast';

const fontFace = `@font-face { font-family: Fredoka; font-weight: 700; src: url(${staticFile('fonts/fredoka-latin-700-normal.woff2')}) format('woff2'); }`;
const outline = (px: number, col = '#2a1e55') =>
  [...Array(16)].map((_, i) => `${(Math.cos((i / 16) * Math.PI * 2) * px).toFixed(1)}px ${(Math.sin((i / 16) * Math.PI * 2) * px).toFixed(1)}px 0 ${col}`).join(',');

export const RocketThumb: React.FC<{ land: boolean }> = ({ land }) => {
  const { width: W, height: H } = useVideoConfig();
  const t = 2.3;
  const hw = W / 2;
  const hh = H / 2;
  // planets around the rocket: [kind, x, y, r] in normalised coords
  const L: [Kind, number, number, number][] = land
    ? [['saturn', -0.7, 0.05, 125], ['jupiter', 0.72, 0.12, 150], ['earth', -0.33, -0.48, 95], ['mars', 0.4, -0.5, 80], ['neptune', 0.88, -0.55, 70], ['venus', -0.88, -0.55, 70]]
    : [['saturn', -0.58, 0.08, 115], ['jupiter', 0.58, 0.14, 130], ['earth', -0.62, -0.4, 100], ['mars', 0.62, -0.38, 90], ['neptune', 0.55, -0.88, 70], ['venus', -0.55, -0.88, 70]];
  const cs: Char[] = L.map(([kind, x, y, r], k) => ({
    kind, x: x * hw, y: y * hh, r, arms: k % 2 ? 'wave' : 'up', armT: 0.25, mood: k === 1 ? 'wow' : 'happy', sing: k === 1 ? 0.6 : 0.35,
    spin: k, hoop: 0.1, storm: 1, tilt: (k % 2 ? 1 : -1) * 0.08,
  }));
  return (
    <AbsoluteFill>
      <style>{fontFace}</style>
      <ThreeCanvas width={W} height={H} orthographic camera={{ position: [0, 0, 1000], near: 1, far: 5000, zoom: 1 }} gl={{ antialias: true, stencil: true, preserveDrawingBuffer: true }}>
        <Backdrop W={W} H={H} t={t} sky={SKIES.party} milky={0.8} drift={200} />
        {cs.map((c, k) => <Planet key={k} c={c} o={20 + k * 2} sid={k + 1} t={t} />)}
        <Rocket x={0} y={land ? -hh * 0.12 : -hh * 0.12} s={land ? 1.15 : 1.15} rot={-0.18} o={50} t={t} sing={0.7} flame={1.3} glow={0.8} />
        {Array.from({ length: 10 }, (_, k) => (
          <Sparkle key={k} x={Math.cos(k * 2.4) * hw * 0.85} y={Math.sin(k * 1.7) * hh * 0.8} s={0.8 + (k % 3) * 0.3} rot={k} o={80} color={['#fff6c8', '#ffd84a', '#9fe8ff', '#ffb3d9'][k % 4]} />
        ))}
      </ThreeCanvas>
      <div style={{ position: 'absolute', left: 0, right: 0, top: land ? 20 : 150, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', padding: '0 40px' }}>
        {['Row,', 'Row,', 'Row', 'Your', 'Rocket!'].map((w, k) => (
          <span key={k} style={{
            fontFamily: 'Fredoka', fontWeight: 700, fontSize: land ? 150 : 165, lineHeight: 1.05, margin: '0 16px',
            color: ['#ff5a6e', '#ffd84a', '#5fd1ff', '#7ccf5a', '#ff8fb0'][k], textShadow: `${outline(13)}, 0 18px 0 #2a1e55`,
            transform: `rotate(${(k - 2) * 0.035}rad) translateY(${(k % 2) * 12}px)`, display: 'inline-block',
          }}>{w}</span>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: land ? 34 : 260, display: 'flex', justifyContent: 'center' }}>
        <div style={{ fontFamily: 'Fredoka', fontWeight: 700, fontSize: land ? 80 : 86, color: '#ffffff', background: '#ff5a6e', padding: '6px 44px 14px', borderRadius: 60, border: '8px solid #2a1e55', transform: 'rotate(-0.03rad)', textShadow: outline(5) }}>
          Learn the 8 Planets! 🪐
        </div>
      </div>
    </AbsoluteFill>
  );
};
