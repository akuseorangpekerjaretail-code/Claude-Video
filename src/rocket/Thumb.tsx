// Thumbnail stills (YouTube 16:9 and Shorts/TikTok 9:16): rocket, Little Star and the planets, big title.
import { ThreeCanvas } from '@remotion/three';
import React from 'react';
import { AbsoluteFill, staticFile, useVideoConfig } from 'remotion';
import { Backdrop, Char, Cloud, Ground, Kind, LittleStar, Planet, Rocket, SKIES, Sparkle } from './Cast';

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

/** Two more 16:9 thumbnail designs for A/B testing.
 *  v2 "Count the planets": all eight planets in a happy row, Little Star in her helmet, big "1-2-3…8".
 *  v3 "Blast off": huge 3-2-1 countdown, rocket launching from the night hill, Saturn and Jupiter watching. */
export const RocketThumbAlt: React.FC<{ v: 2 | 3 }> = ({ v }) => {
  const { width: W, height: H } = useVideoConfig();
  const t = 2.3;
  const hw = W / 2;
  const hh = H / 2;
  const ORDER: Kind[] = ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];
  const SZ: Record<string, number> = { mercury: 62, venus: 80, earth: 84, mars: 72, jupiter: 120, saturn: 100, uranus: 88, neptune: 88 };
  const big = (text: string, color: string, size: number, rot = 0, stroke = 13): React.CSSProperties => ({
    fontFamily: 'Fredoka', fontWeight: 700, fontSize: size, color, textShadow: `${outline(stroke)}, 0 ${stroke * 1.4}px 0 #2a1e55`,
    transform: `rotate(${rot}rad)`, display: 'inline-block', lineHeight: 1, whiteSpace: 'nowrap',
  });
  if (v === 2) {
    const cs: Char[] = ORDER.map((kind, k) => ({
      kind, x: (k - 3.5) * (hw * 1.86 / 8), y: -hh * 0.12 + (k % 2 ? 60 : -10), r: SZ[kind] * 0.92,
      arms: k % 2 ? 'wave' : 'up', armT: 0.25, mood: k % 3 === 0 ? 'wow' : 'happy', sing: 0.45, spin: k, hoop: 0.1, storm: 1, tilt: (k % 2 ? 1 : -1) * 0.1,
    }));
    return (
      <AbsoluteFill>
        <style>{fontFace}</style>
        <ThreeCanvas width={W} height={H} orthographic camera={{ position: [0, 0, 1000], near: 1, far: 5000, zoom: 1 }} gl={{ antialias: true, stencil: true, preserveDrawingBuffer: true }}>
          <Backdrop W={W} H={H} t={t} sky={SKIES.teal} milky={0.7} drift={500} />
          {cs.map((c, k) => <Planet key={k} c={c} o={20 + k * 2} sid={k + 1} t={t} />)}
          <LittleStar x={hw * 0.84} y={-hh * 0.7} s={0.95} o={60} t={0.25} sing={0.7} helmet={1} rot={-0.15} wave={1} />
          {Array.from({ length: 9 }, (_, k) => (
            <Sparkle key={k} x={Math.cos(k * 2.4) * hw * 0.9} y={Math.sin(k * 1.7) * hh * 0.85} s={0.7 + (k % 3) * 0.3} rot={k} o={80} color={['#fff6c8', '#ffd84a', '#9fe8ff', '#ffb3d9'][k % 4]} />
          ))}
        </ThreeCanvas>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 30, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 36 }}>
          <span style={big('Meet the', '#ffffff', 120, -0.04, 10)}>Meet the</span>
          <span style={big('8 PLANETS!', '#ffd84a', 190, -0.04)}>8 PLANETS!</span>
        </div>
        <div style={{ position: 'absolute', left: 70, bottom: 40, display: 'flex', gap: 22 }}>
          {['1', '2', '3', '4', '5', '6', '7', '8'].map((n, k) => (
            <div key={n} style={{ width: 120, height: 120, borderRadius: 60, background: ['#b9b6c9', '#ffcc5c', '#3fa4ff', '#ff6f45', '#f2b680', '#ffd86e', '#7fe7e0', '#4a72ff'][k], border: '8px solid #2a1e55', display: 'flex', alignItems: 'center', justifyContent: 'center', ...big(n, '#ffffff', 82, (k % 2 ? 1 : -1) * 0.08, 6) }}>{n}</div>
          ))}
        </div>
      </AbsoluteFill>
    );
  }
  const g = -hh * 0.62;
  return (
    <AbsoluteFill>
      <style>{fontFace}</style>
      <ThreeCanvas width={W} height={H} orthographic camera={{ position: [0, 0, 1000], near: 1, far: 5000, zoom: 1 }} gl={{ antialias: true, stencil: true, preserveDrawingBuffer: true }}>
        <Backdrop W={W} H={H} t={t} sky={SKIES.dusk} drift={300} />
        <Planet c={{ kind: 'saturn', x: -hw * 0.62, y: hh * 0.02, r: 140, mood: 'wow', sing: 0.7, arms: 'up', hoop: 0.1 }} o={16} sid={1} t={t} />
        <Planet c={{ kind: 'jupiter', x: hw * 0.68, y: hh * 0.05, r: 165, mood: 'wow', sing: 0.8, arms: 'up', storm: 1 }} o={18} sid={2} t={t} />
        <Ground W={W} H={H} y={g - 120} o={30} padX={0} />
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <Cloud key={k} x={(k % 2 ? 1 : -1) * (130 + k * 55)} y={g - 60 + (k % 3) * 20} s={0.9 - k * 0.06} o={34 + k * 0.1} color="#efeaff" />
        ))}
        <Rocket x={hw * 0.02} y={-hh * 0.06} s={1.15} o={50} t={t} sing={0.8} flame={1.5} glow={1} />
        {Array.from({ length: 8 }, (_, k) => (
          <Sparkle key={k} x={Math.cos(k * 2.4) * hw * 0.88} y={Math.sin(k * 1.9) * hh * 0.8} s={0.8 + (k % 3) * 0.3} rot={k} o={80} color={['#fff6c8', '#ffd84a', '#9fe8ff', '#ffb3d9'][k % 4]} />
        ))}
      </ThreeCanvas>
      <div style={{ position: 'absolute', left: 60, right: 60, top: 30, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ display: 'flex', gap: 18 }}>
          <span style={big('3', '#ff5a6e', 220, -0.12, 14)}>3</span>
          <span style={big('2', '#ffd84a', 220, 0.05, 14)}>2</span>
          <span style={big('1', '#5fd1ff', 220, 0.14, 14)}>1</span>
        </span>
        <span style={big('BLAST OFF!', '#7ccf5a', 150, -0.04)}>BLAST OFF!</span>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 34, display: 'flex', justifyContent: 'center' }}>
        <div style={{ ...big('', '#ffffff', 84, -0.02, 6), background: '#7c6cff', padding: '8px 46px 16px', borderRadius: 60, border: '8px solid #2a1e55' }}>Row, Row, Row Your Rocket! 🚀</div>
      </div>
    </AbsoluteFill>
  );
};
