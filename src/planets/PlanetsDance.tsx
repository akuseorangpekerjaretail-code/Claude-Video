import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { NAME, ORDER, PAL } from './Art';
import { actionAt, lay, shotAt, SHOTS } from './scenes';
import { FPS, prog, pulse, tl } from './timeline';

const fontFace = `
@font-face { font-family: Fredoka; font-weight: 600; src: url(${staticFile('fonts/fredoka-latin-600-normal.woff2')}) format('woff2'); }
@font-face { font-family: Fredoka; font-weight: 700; src: url(${staticFile('fonts/fredoka-latin-700-normal.woff2')}) format('woff2'); }`;

const SINGER_COL = { lead: '#ffe066', kids: '#7fe0ff', all: '#ff9ad0' } as const;
// Planet names in captions take the planet's own colour, so children link word ↔ planet.
const nameCol = (w: string) => {
  const k = ORDER.find((p) => w.toLowerCase().replace(/[^a-z]/g, '') === p);
  return k ? PAL[k].label : null;
};

/** Karaoke captions: big rounded words, the sung word bounces and lights up. */
const Captions: React.FC<{ t: number; portrait: boolean }> = ({ t, portrait }) => {
  // a line stays up until the next one starts (max 1.4 s after it ends), so little ones have time to look
  const idx = tl.lines.findIndex((x, i) => t >= x.start - 0.4 && t < Math.min(tl.lines[i + 1]?.start ?? 999, x.end + 1.4) - 0.05);
  const l = tl.lines[idx];
  if (!l || t > 141.6) return null;
  const until = Math.min(tl.lines[idx + 1]?.start ?? 999, l.end + 1.4) - 0.05;
  const inP = prog(t, l.start - 0.4, l.start);
  const outP = prog(t, until - 0.3, until);
  const col = SINGER_COL[l.singer];
  const words = l.text.split(' ').filter((w) => w !== '–' && w !== '...');
  const fs = portrait ? (l.text.length > 30 ? 66 : 78) : l.text.length > 34 ? 62 : 72;
  return (
    <div style={{
      position: 'absolute', left: portrait ? 40 : 80, right: portrait ? 40 : 80,
      ...(portrait ? { top: 1490 } : { bottom: 34 }),
      display: 'flex', justifyContent: 'center', opacity: inP * (1 - outP), transform: `translateY(${(1 - inP) * 14}px)`,
    }}>
      <div style={{
        background: 'rgba(26,18,64,0.72)', borderRadius: 46, padding: portrait ? '20px 34px' : '14px 40px', textAlign: 'center',
        fontSize: fs, fontWeight: 700, lineHeight: 1.18, maxWidth: portrait ? 1000 : 1760, boxShadow: `0 0 0 6px ${col}55`,
      }}>
        {words.map((w, i) => {
          const tw = l.words[i];
          const now = tw && t >= tw.s && t < tw.e + 0.08;
          const said = tw && t >= tw.s;
          const k = now ? Math.sin(prog(t, tw.s, tw.s + 0.4) * Math.PI) : 0;
          const nc = nameCol(w);
          return (
            <span key={i} style={{
              display: 'inline-block', marginRight: '0.26em',
              color: said ? (nc ?? (now ? col : '#ffffff')) : 'rgba(255,255,255,0.55)',
              WebkitTextStroke: `${portrait ? 9 : 8}px #1d1046`, paintOrder: 'stroke fill',
              transform: `translateY(${-8 * k}px) scale(${1 + 0.08 * k})`,
            }}>{w}</span>
          );
        })}
      </div>
    </div>
  );
};

/** Big copy-me badge during chorus actions (clap / stomp / jump). */
const ActionBadge: React.FC<{ t: number; portrait: boolean }> = ({ t, portrait }) => {
  const acts: [number, number, string, string, string][] = [];
  for (const c of [22, 49]) {
    acts.push([tl.lines[c + 4].start, tl.lines[c + 5].end, '👏', 'CLAP!', '#ff9f43']);
    acts.push([tl.lines[c + 6].start, tl.lines[c + 7].end, '🦶', 'STOMP!', '#4cc3ff']);
    acts.push([tl.lines[c + 8].start, tl.lines[c + 9].end, '⬆️', 'JUMP!', '#6fd66b']);
  }
  const a = acts.find(([s, e]) => t >= s - 0.2 && t < e + 0.25);
  if (!a) return null;
  const [s, e, icon, word, col] = a;
  const p = prog(t, s - 0.2, s + 0.1) * (1 - prog(t, e + 0.05, e + 0.25));
  const size = portrait ? 210 : 190;
  return (
    <div style={{
      position: 'absolute', ...(portrait ? { top: 180, left: 0, right: 0 } : { top: 30, right: 60 }), display: 'flex', flexDirection: 'column', alignItems: 'center',
      transform: `scale(${(0.4 + 0.6 * p) * (1 + 0.08 * pulse(t))})`, opacity: p,
    }}>
      <div style={{ width: size, height: size, borderRadius: '50%', background: col, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.56, boxShadow: '0 0 0 12px #fff', transform: `rotate(${Math.sin(t * 3) * 8}deg)` }}>{icon}</div>
      <div style={{ marginTop: 18, fontSize: portrait ? 84 : 74, fontWeight: 700, color: '#fff', WebkitTextStroke: '11px #1d1046', paintOrder: 'stroke fill' }}>{word}</div>
    </div>
  );
};

/** Quick white flash on scene cuts. */
const CutFlash: React.FC<{ t: number }> = ({ t }) => {
  let o = 0;
  for (const s of SHOTS) {
    if (s.from <= 0) continue;
    const d = t - s.from;
    if (d >= 0 && d < 0.25) o = Math.max(o, 0.5 * (1 - d / 0.25));
  }
  return o > 0 ? <AbsoluteFill style={{ background: '#fff', opacity: o }} /> : null;
};

export const PlanetsDance: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const t = frame / FPS;
  const L = lay(width, height);
  const shot = shotAt(t);
  // soft cuts: the previous shot fades out over the new one (no flashes, gentle for toddlers)
  const si = SHOTS.indexOf(shot);
  const prev = si > 0 ? SHOTS[si - 1] : null;
  const fade = prev ? 1 - prog(t, shot.from, shot.from + 0.6) : 0;
  return (
    <AbsoluteFill style={{ background: '#1a1446', fontFamily: 'Fredoka, "Noto Color Emoji", sans-serif' }}>
      <style>{fontFace}</style>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: 'absolute', inset: 0 }}>
        <g>{shot.draw(t, L)}</g>
        {prev && fade > 0 && <g opacity={fade}>{prev.draw(Math.min(t, prev.to - 0.001), L)}</g>}
      </svg>
      <ActionBadge t={t} portrait={L.P} />
      <Captions t={t} portrait={L.P} />
      <Audio src={staticFile('planets/song.wav')} />
    </AbsoluteFill>
  );
};

/** Cover frame for YouTube / Shorts thumbnails. */
export const PlanetsThumb: React.FC = () => {
  const { width, height } = useVideoConfig();
  const L = lay(width, height);
  const t = 44.45;
  const shot = shotAt(t);
  return (
    <AbsoluteFill style={{ background: '#1a1446', fontFamily: 'Fredoka, "Noto Color Emoji", sans-serif' }}>
      <style>{fontFace}</style>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: 'absolute', inset: 0 }}>{shot.draw(t, L)}</svg>
      <div style={{
        position: 'absolute', left: 30, right: 30, ...(L.P ? { top: 1380 } : { bottom: 40 }), textAlign: 'center', fontSize: L.P ? 130 : 128, fontWeight: 700, lineHeight: 1.02,
        color: '#ffe066', WebkitTextStroke: '18px #1d1046', paintOrder: 'stroke fill',
      }}>
        THE EIGHT {L.P && <br />}<span style={{ color: '#7fe0ff' }}>PLANETS</span> <span style={{ color: '#ff7ab8' }}>DANCE!</span>
      </div>
    </AbsoluteFill>
  );
};
export { NAME };
