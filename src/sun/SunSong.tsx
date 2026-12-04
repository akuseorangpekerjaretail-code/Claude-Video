import React, { useState } from 'react';
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT, Stars } from './Art';
import { mkL, type L } from './layout';
import { starSpeed, stageAt, Tracker } from './scenes';
import { FPS, clamp01, mix, prog, tl, type Word } from './timeline';

// ------------------------------------------------------------------ font (wait for it before the first frame)
let fontsLoading: Promise<unknown> | null = null;
const useFredoka = () => {
  useState(() => {
    if (typeof document === 'undefined') return 0;
    const h = delayRender('Fredoka');
    fontsLoading ??= Promise.all(
      [600, 700].map((w) =>
        new FontFace('Fredoka', `url(${staticFile(`fonts/fredoka-latin-${w}-normal.woff2`)}) format('woff2')`, { weight: String(w) })
          .load()
          .then((f) => document.fonts.add(f)),
      ),
    );
    fontsLoading.then(() => continueRender(h), () => continueRender(h));
    return h;
  });
};

// ------------------------------------------------------------------ background colour script
const S = (id: string) => tl.sections.find((s) => s.id === id)!.start;
const PALETTE: [number, string, string][] = [
  [0, '#1d1260', '#4b2fa6'],
  [S('intro') + 8.3, '#163a86', '#4fa3e8'], // countdown on Earth: daytime blue
  [S('intro') + 13, '#0e0b3a', '#2b1d78'], // up into space
  [S('verse1') - 0.5, '#1d1260', '#4b2fa6'],
  [S('chorus1') - 2, '#2a1170', '#9b3fb0'],
  [S('chorus1') + 16.8, '#0f1d4f', '#2d5fa0'], // asteroid belt
  [S('verse2') - 0.5, '#1d1260', '#4b2fa6'],
  [S('chorus2') - 0.3, '#3a1170', '#c24a8a'],
  [S('chorus2') + 16.8, '#0f3a5e', '#2a8ab0'], // learning time
  [S('final') - 1.5, '#2a1170', '#d0508a'],
  [S('outro') - 0.3, '#2b1858', '#f08a7a'], // goodnight sunset
  [tl.total - 5.5, '#1d1260', '#5a3fb8'],
];
const hex = (c: string) => [1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16));
const lerpC = (a: string, b: string, p: number) => `rgb(${hex(a).map((v, k) => Math.round(mix(v, hex(b)[k], p))).join(',')})`;
const skyAt = (t: number) => {
  let k = 0;
  while (k + 1 < PALETTE.length && t >= PALETTE[k + 1][0]) k++;
  const [s0, a0, b0] = PALETTE[k];
  const prev = PALETTE[Math.max(0, k - 1)];
  const p = k === 0 ? 1 : prog(t, s0, s0 + 0.9);
  return { top: lerpC(prev[1], a0, p), bottom: lerpC(prev[2], b0, p) };
};

const Background: React.FC<{ t: number; L: L }> = ({ t, L }) => {
  const sky = skyAt(t);
  const blobs = L.P
    ? [[120, 300, 240], [980, 1250, 300], [900, 200, 140]]
    : [[150, 820, 260], [1780, 180, 220], [1500, 900, 160]];
  return (
    <g>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky.top} />
          <stop offset="1" stopColor={sky.bottom} />
        </linearGradient>
      </defs>
      <rect width={L.W} height={L.H} fill="url(#sky)" />
      {blobs.map(([x, y, r], k) => (
        <circle key={k} cx={x + Math.sin(t * 0.2 + k) * 20} cy={y} r={r} fill="#ffffff" opacity={0.05} />
      ))}
      <Stars W={L.W} H={L.H} t={t} speed={starSpeed(t).speed} dir={starSpeed(t).dir} n={L.P ? 110 : 120} />
    </g>
  );
};

// ------------------------------------------------------------------ karaoke lyrics
type Caption = { start: number; end: number; words: Word[] };
const CAPTIONS: Caption[] = [];
for (const l of tl.lines) {
  const prev = CAPTIONS[CAPTIONS.length - 1];
  if (/^a\d/.test(l.id) && prev) {
    prev.words = [...prev.words, ...l.words]; // quiz answers join their question
    prev.end = l.end;
  } else CAPTIONS.push({ start: l.start, end: l.end, words: l.words });
}

const Lyrics: React.FC<{ t: number; L: L }> = ({ t, L }) => {
  let k = -1;
  CAPTIONS.forEach((c, i) => { if (t >= c.start - 0.3) k = i; });
  if (k < 0) return null;
  const c = CAPTIONS[k];
  const next = CAPTIONS[k + 1];
  const hold = Math.min(c.end + 1.2, next ? next.start - 0.3 : Infinity);
  const vis = clamp01(prog(t, c.start - 0.3, c.start - 0.05)) * (1 - prog(t, hold - 0.15, hold + 0.1));
  if (vis <= 0.01) return null;
  const chars = c.words.map((w) => w.w).join(' ').length;
  const size = L.P ? L.lyricSize : Math.min(L.lyricSize, (L.lyricW / chars) * 1.85);
  return (
    <div
      style={{
        position: 'absolute', left: (L.W - L.lyricW) / 2, width: L.lyricW, top: L.lyricY, transform: `translateY(-50%) translateY(${(1 - vis) * 30}px)`,
        display: 'flex', justifyContent: 'center', opacity: vis,
      }}
    >
      <div
        style={{
          display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'baseline', columnGap: size * 0.28, rowGap: size * 0.05,
          padding: `${size * 0.18}px ${size * 0.5}px`, borderRadius: size, background: 'rgba(18,10,58,0.62)',
          border: '5px solid rgba(255,255,255,0.18)', fontFamily: FONT, fontWeight: 700, fontSize: size, lineHeight: 1.18,
        }}
      >
        {c.words.map((w, i) => {
          const on = t >= w.s - 0.04;
          const now = t >= w.s - 0.04 && t < Math.max(w.e, w.s + 0.25);
          const joined = c.words[i - 1]?.w.endsWith('-');
          const pop = now ? Math.sin(clamp01((t - w.s + 0.04) / 0.3) * Math.PI) : 0;
          return (
            <span
              key={i}
              style={{
                color: on ? '#ffd23f' : '#ffffff', display: 'inline-block', marginLeft: joined ? -size * 0.28 : 0, transform: `translateY(${-pop * size * 0.12}px) scale(${1 + 0.12 * pop})`,
                textShadow: '0 5px 0 #2d1b4e, 0 -2px 0 #2d1b4e, 3px 0 0 #2d1b4e, -3px 0 0 #2d1b4e',
              }}
            >
              {w.w.endsWith('-') ? w.w.slice(0, -1) + '‑' : w.w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ composition
export const SunSong: React.FC<{ audio?: boolean }> = ({ audio = true }) => {
  useFredoka();
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const t = frame / FPS;
  const L = mkL(width, height);
  return (
    <AbsoluteFill style={{ backgroundColor: '#0b0726' }}>
      {audio && <Audio src={staticFile('sun/song.flac')} />}
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: 'absolute', inset: 0 }}>
        <Background t={t} L={L} />
        {stageAt(t, L)}
        <Tracker t={t} L={L} />
      </svg>
      <Lyrics t={t} L={L} />
    </AbsoluteFill>
  );
};

/** Thumbnail: a still from the first chorus with the title on top. */
export const SunThumb: React.FC = () => {
  useFredoka();
  const { width, height } = useVideoConfig();
  const L = mkL(width, height);
  const t = tl.lines.find((l) => l.id === 'c1b')!.start + 0.5;
  return (
    <AbsoluteFill style={{ backgroundColor: '#0b0726' }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: 'absolute', inset: 0 }}>
        <Background t={t} L={L} />
        {stageAt(t, L)}
        <g>
          <text x={width / 2} y={L.P ? 300 : 170} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={L.P ? 130 : 150} fill="#ffd23f" stroke="#2d1b4e" strokeWidth={24} paintOrder="stroke" strokeLinejoin="round">
            {L.P ? 'Around the Sun' : 'Around the Sun We Go!'}
          </text>
          {L.P && <text x={width / 2} y={450} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={130} fill="#7fe9e2" stroke="#2d1b4e" strokeWidth={24} paintOrder="stroke" strokeLinejoin="round">We Go!</text>}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
