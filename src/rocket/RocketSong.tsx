import { ThreeCanvas } from '@remotion/three';
import React from 'react';
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { SCENES } from './Scenes';
import { FPS, Line, beatAt, lineAt, prog, pulse, sceneAt, tl } from './timeline';

const fontFace = `
@font-face { font-family: Fredoka; font-weight: 600; src: url(${staticFile('fonts/fredoka-latin-600-normal.woff2')}) format('woff2'); }
@font-face { font-family: Fredoka; font-weight: 700; src: url(${staticFile('fonts/fredoka-latin-700-normal.woff2')}) format('woff2'); }`;

const SECTION_COLORS: Record<string, string> = {
  intro: '#ffd84a', v1: '#5fd1ff', c1: '#ff8fb0', v2: '#7ccf5a', c2: '#ff8fb0', v3: '#ffb43a', bridge: '#b48af0', c3: '#ff5a6e', outro: '#c9b6ff',
};

const outline = (px: number, col = '#2a1e55') =>
  [...Array(16)].map((_, i) => `${(Math.cos((i / 16) * Math.PI * 2) * px).toFixed(1)}px ${(Math.sin((i / 16) * Math.PI * 2) * px).toFixed(1)}px 0 ${col}`).join(',');

// ---------------------------------------------------------------- karaoke lyric line
const Lyrics: React.FC<{ t: number; land: boolean }> = ({ t, land }) => {
  const l = lineAt(t);
  if (!l) return null;
  const inP = prog(t, l.start - 0.15, l.start + 0.1);
  const outP = prog(t, l.end + 0.2, l.end + 0.4);
  const col = SECTION_COLORS[l.section] ?? '#ffd84a';
  const size = land ? (l.text.length > 34 ? 58 : 66) : (l.text.length > 26 ? 62 : 70);
  return (
    <div
      style={{
        position: 'absolute', left: 0, right: 0, bottom: land ? 44 : 300, display: 'flex', justifyContent: 'center',
        opacity: inP * (1 - outP), transform: `translateY(${(1 - inP) * 30}px)`,
      }}
    >
      <div
        style={{
          maxWidth: land ? 1700 : 960, padding: land ? '14px 40px 20px' : '18px 34px 24px', borderRadius: 48, background: 'rgba(20,14,60,0.55)',
          textAlign: 'center', lineHeight: 1.15, fontFamily: 'Fredoka', fontWeight: 700, fontSize: size, letterSpacing: 1,
        }}
      >
        {l.words.map((w, k) => {
          const on = t >= w.s;
          const bounce = on ? Math.max(0, 1 - (t - w.s) / 0.3) : 0;
          return (
            <span
              key={k}
              style={{
                display: 'inline-block', margin: '0 0.18em', color: on ? col : '#ffffff', textShadow: outline(5),
                transform: `translateY(${-bounce * 14}px) scale(${1 + bounce * 0.12})`,
              }}
            >
              {w.w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/** Big pop-in word (badges, numbers, planet names). */
const PopText: React.FC<{ text: string; at: number; t: number; color: string; size: number; top: string; rot?: number; stroke?: number; dx?: number; align?: 'center' | 'flex-start' | 'flex-end' }> = ({ text, at, t, color, size, top, rot = 0, stroke = 10, dx = 0, align = 'center' }) => {
  const p = interpolate(t - at, [0, 0.25], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2.5)) });
  if (p <= 0) return null;
  const wob = Math.sin(beatAt(t) * Math.PI) * 0.03;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: align, padding: '0 5%', transform: `translateX(${dx * 100}%)` }}>
      <div
        style={{
          fontFamily: 'Fredoka', fontWeight: 700, fontSize: size, color, textShadow: `${outline(stroke)}, 0 ${stroke * 1.6}px 0 #2a1e55`,
          transform: `scale(${p * (1 + pulse(t) * 0.05)}) rotate(${rot + wob}rad)`, whiteSpace: 'nowrap', letterSpacing: 2,
        }}
      >
        {text}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- title card over the first lines
const Title: React.FC<{ t: number; land: boolean }> = ({ t, land }) => {
  const a = prog(t, 0.1, 0.8, Easing.out(Easing.back(1.8)));
  const b = prog(t, 7.6, 8.4);
  if (b >= 1) return null;
  const words = ['Row,', 'Row,', 'Row', 'Your', 'Rocket!'];
  const cols = ['#ff5a6e', '#ffd84a', '#5fd1ff', '#7ccf5a', '#ff8fb0'];
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: land ? 40 : 190, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', padding: '0 60px', opacity: 1 - b, transform: `translateY(${-b * 80}px) scale(${a})` }}>
      {words.map((w, k) => (
        <span key={k} style={{ display: 'inline-block', fontFamily: 'Fredoka', fontWeight: 700, fontSize: land ? 104 : 116, color: cols[k], margin: '0 14px', textShadow: `${outline(10)}, 0 14px 0 #2a1e55`, transform: `translateY(${Math.sin(beatAt(t) * Math.PI + k * 0.9) * 10}px) rotate(${(k - 2) * 0.03}rad)` }}>
          {w}
        </span>
      ))}
    </div>
  );
};

/** "The End" card after the music stops. */
const EndCard: React.FC<{ t: number; land: boolean }> = ({ t, land }) => {
  const last = tl.lines[tl.lines.length - 1];
  const p = prog(t, last.end + 1.6, last.end + 2.4, Easing.out(Easing.back(1.6)));
  if (p <= 0) return null;
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', flexDirection: 'column' }}>
      <div style={{ fontFamily: 'Fredoka', fontWeight: 700, fontSize: land ? 130 : 140, color: '#ffd84a', textShadow: `${outline(10)}, 0 14px 0 #2a1e55`, transform: `scale(${p})` }}>Goodnight!</div>
      <div style={{ fontFamily: 'Fredoka', fontWeight: 600, fontSize: land ? 64 : 70, color: '#ffffff', textShadow: outline(6), transform: `scale(${p})`, marginTop: 10 }}>🚀 See you next time 🌙</div>
    </AbsoluteFill>
  );
};

export const RocketSong: React.FC<{ land: boolean }> = ({ land }) => {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const t = frame / FPS;
  const sc = sceneAt(t);
  const out = SCENES[sc.id]({ t, u: t - sc.start, sc, W, H, land });
  // little "pop" on every cut so scene changes land on the beat
  const cut = Math.max(0, 1 - (t - sc.start) / 0.3);
  const zoom = 1 + cut * cut * 0.06;
  const flash = sc.start > 0 ? Math.max(0, 1 - (t - sc.start) / 0.15) * 0.35 : 0;
  return (
    <AbsoluteFill style={{ backgroundColor: '#0f0c3a' }}>
      <style>{fontFace}</style>
      <Audio src={staticFile('rocket/song.wav')} />
      <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
        <ThreeCanvas
          width={W}
          height={H}
          orthographic
          camera={{ position: [0, 0, 1000], near: 1, far: 5000, zoom: 1 }}
          gl={{ antialias: true, stencil: true, preserveDrawingBuffer: true }}
          style={{ position: 'absolute', inset: 0 }}
        >
          {out.node}
        </ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill style={{ backgroundColor: '#ffffff', opacity: flash }} />
      <Title t={t} land={land} />
      {out.label && <PopText key={`l${out.label.text}`} text={out.label.text} at={out.label.at} t={t} color={out.label.color} size={land ? 120 : 130} top={land ? '4%' : '7%'} rot={-0.04} align={land && out.badge ? 'flex-start' : 'center'} />}
      {out.badge && <PopText key={`b${out.badge.text}${out.badge.at}`} text={out.badge.text} at={out.badge.at} t={t} color={out.badge.color} size={land ? 96 : 100} top={out.label ? (land ? '6%' : '15%') : land ? '5%' : '10%'} rot={0.05} stroke={8} align={land && out.label ? 'flex-end' : 'center'} />}
      {out.big && <PopText key={`n${out.big.text}`} text={out.big.text} at={out.big.at} t={t} color={out.big.color} size={out.big.size ?? (land ? 330 : 380)} top={out.big.top ?? (land ? '12%' : '22%')} stroke={14} dx={out.big.dx} />}
      <Lyrics t={t} land={land} />
      <EndCard t={t} land={land} />
    </AbsoluteFill>
  );
};

export type { Line };
