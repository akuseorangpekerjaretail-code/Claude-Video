// "Hanis Lipat Baju": 5 s 2.5D shot built only from the director's own art:
// Hanis = her character sheet drawings exactly as drawn (organizing-rack pose, holding-folded-clothes pose,
// expression cells), background = boutique art cut from the Butik Series comic ("Traffic Dalam Lif" p1).
// Character changes are stepped on twos (12 fps) for a frame-by-frame anime feel; the background is split
// into parallax layers (shelf / rack / light bokeh / dust) under a moving camera. Renders 16:9 and 9:16.
import React from 'react';
import { AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig, random } from 'remotion';

const S2 = 48, S3 = 96, END = 150;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const step2 = (f: number) => Math.floor(f / 2) * 2;

type Cam = { x: number; y: number; z: number };
// per shot: start/end camera (px offsets at 1080-wide scale, zoom)
const CAMS: [Cam, Cam][] = [
  [{ x: -60, y: 0, z: 1.0 }, { x: 60, y: -10, z: 1.06 }],
  [{ x: 50, y: 10, z: 1.08 }, { x: -30, y: 0, z: 1.0 }],
  [{ x: 0, y: 20, z: 1.0 }, { x: 10, y: -10, z: 1.08 }],
];
function shotOf(f: number) {
  return f < S2 ? 0 : f < S3 ? 1 : 2;
}
function camAt(f: number): Cam {
  const s = shotOf(f);
  const a = [0, S2, S3][s], b = [S2, S3, END][s];
  const e = ease(clamp01((f - a) / (b - a)));
  const [p, q] = CAMS[s];
  const punch = Math.max(0, 1 - (f - a) / 6) * 0.05; // small zoom punch on each cut
  return { x: lerp(p.x, q.x, e) + Math.sin(f / 13) * 3, y: lerp(p.y, q.y, e) + Math.cos(f / 11) * 2, z: lerp(p.z, q.z, e) + punch };
}

const Par: React.FC<{ cam: Cam; f: number; k: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ cam, f: depth, k, children, style }) => (
  <AbsoluteFill style={{
    transform: `translate(${-cam.x * depth * k}px, ${-cam.y * depth * k}px) scale(${1 + (cam.z - 1) * depth})`,
    ...style,
  }}>{children}</AbsoluteFill>
);

type Place = { src: string; cx: number; top: number; h: number; ar: number };
const AR = { rack: 1120 / 1696, fold: 944 / 1712, cell: 768 / 1016 };

export const HanisFold: React.FC = () => {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const portrait = H > W;
  const k = W / 1080; // camera offsets are in 1080-wide px
  const kp = portrait ? W / 1080 : W / 1920; // placements are in 1080x1920 / 1920x1080 px
  const fs = step2(frame);
  const shot = shotOf(frame);
  const cam = camAt(frame);
  const bg = staticFile(portrait ? 'hanis/bg-tall.jpg' : 'hanis/bg-wide.jpg');
  const blur = shot === 2 ? 10 : 4;

  // ---- Hanis: which drawing, where ----
  const breath = 1 + 0.007 * Math.sin(fs / 8);
  let place: Place;
  let tx = 0, ty = 0, rot = 0, sq = 1;
  if (shot === 0) {
    place = portrait ? { src: 'pose-rack', cx: 560, top: 380, h: 1540, ar: AR.rack } : { src: 'pose-rack', cx: 820, top: 70, h: 1060, ar: AR.rack };
    rot = Math.sin(fs / 6) * 0.7; // adjusting hangers: gentle lean, on twos
  } else if (shot === 1) {
    place = portrait ? { src: 'pose-fold', cx: 540, top: 330, h: 1590, ar: AR.fold } : { src: 'pose-fold', cx: 1000, top: 60, h: 1070, ar: AR.fold };
    const t = fs - S2;
    if (t < 14) { // walks in carrying the folded clothes: steps on twos
      tx = lerp(180, 0, ease(t / 14)) * k;
      ty = -Math.abs(Math.sin((t / 14) * Math.PI * 3)) * 22 * k;
    }
  } else {
    const t = fs;
    const ex = t < 108 ? 'happy' : t < 120 ? 'laugh' : t < 134 ? 'sweet' : t < 138 ? 'relieved' : 'sweet';
    place = portrait ? { src: `cell-${ex}`, cx: 540, top: 500, h: 1480, ar: AR.cell } : { src: `cell-${ex}`, cx: 960, top: 80, h: 1080, ar: AR.cell };
    if (t >= 108 && t < 120) ty = -Math.abs(Math.sin(((t - 108) / 12) * Math.PI * 2)) * 18 * k; // giggle bounce
    if (t === 108 || t === 109) sq = 0.97;
  }
  const w = place.h * place.ar;

  return (
    <AbsoluteFill style={{ background: '#1d1009', overflow: 'hidden' }}>
      <Audio src={staticFile('hanis/audio.wav')} />
      {/* far: jeans shelf */}
      <Par cam={cam} f={0.35} k={k}>
        <Img src={bg} style={{ position: 'absolute', inset: '-8%', width: '116%', height: '116%', objectFit: 'cover', filter: `blur(${blur + 1}px) brightness(0.92)` }} />
      </Par>
      {/* mid: shirt rack (same art, lower part only) moves faster */}
      <Par cam={cam} f={0.65} k={k}>
        <Img src={bg} style={{
          position: 'absolute', inset: '-8%', width: '116%', height: '116%', objectFit: 'cover', filter: `blur(${blur}px)`,
          WebkitMaskImage: 'linear-gradient(180deg, transparent 22%, #000 34%)', maskImage: 'linear-gradient(180deg, transparent 22%, #000 34%)',
        }} />
      </Par>
      <Par cam={cam} f={0.8} k={k}><Bokeh f={frame} W={W} H={H} /></Par>
      {/* Hanis */}
      <Par cam={cam} f={1} k={k}>
        <div style={{
          position: 'absolute', left: place.cx * kp - (w * kp) / 2 + tx, top: place.top * kp + ty, width: w * kp, height: place.h * kp,
          transformOrigin: '50% 100%', transform: `rotate(${rot}deg) scale(${1 / Math.sqrt(sq)}, ${breath * sq})`,
        }}>
          <div style={{ position: 'absolute', left: '8%', right: '8%', bottom: -10, height: 40, background: 'radial-gradient(ellipse, rgba(0,0,0,0.45), transparent 70%)' }} />
          <Img src={staticFile(`hanis/${place.src}.png`)} style={{ width: '100%', height: '100%', filter: 'saturate(1.03) drop-shadow(0 0 18px rgba(255,190,110,0.25))' }} />
        </div>
        {shot === 2 ? <Sparkles f={fs} W={W} H={H} portrait={portrait} /> : null}
      </Par>
      <Par cam={cam} f={1.5} k={k}><Dust f={frame} W={W} H={H} /></Par>
      {/* grade: warm comic lighting + vignette */}
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(255,196,110,0.10), rgba(120,60,10,0.10))', mixBlendMode: 'soft-light' }} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 55%, rgba(25,10,0,0.55) 100%)' }} />
      {(frame >= S2 && frame < S2 + 2) || (frame >= S3 && frame < S3 + 2) ? <AbsoluteFill style={{ background: '#fff1d0', opacity: 0.45 }} /> : null}
    </AbsoluteFill>
  );
};

const Bokeh: React.FC<{ f: number; W: number; H: number }> = ({ f, W, H }) => (
  <AbsoluteFill>
    {Array.from({ length: 12 }, (_, i) => {
      const r = (40 + random(`br${i}`) * 90) * (W / 1080);
      const x = random(`bx${i}`) * W, y = random(`by${i}`) * H * 0.55;
      const o = 0.18 + 0.12 * Math.sin(f / 10 + i * 2.1);
      return <div key={i} style={{ position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,214,140,0.9), rgba(255,170,60,0) 70%)', opacity: o }} />;
    })}
  </AbsoluteFill>
);

const Dust: React.FC<{ f: number; W: number; H: number }> = ({ f, W, H }) => (
  <AbsoluteFill>
    {Array.from({ length: 24 }, (_, i) => {
      const x = (random(`dx${i}`) * W + f * (0.4 + random(`dv${i}`))) % W;
      const y = (random(`dy${i}`) * H - f * (0.3 + random(`du${i}`) * 0.6) + H) % H;
      const r = 2 + random(`dr${i}`) * 5;
      return <div key={i} style={{ position: 'absolute', left: x, top: y, width: r * 2, height: r * 2, borderRadius: r, background: '#ffe4a8', opacity: 0.25 + 0.3 * Math.sin(f / 9 + i), filter: 'blur(1px)' }} />;
    })}
  </AbsoluteFill>
);

// 4-point sparkles around her head on the giggle (drawn on twos)
const Sparkles: React.FC<{ f: number; W: number; H: number; portrait: boolean }> = ({ f, W, H, portrait }) => {
  const pts: [number, number, number][] = portrait
    ? [[0.2, 0.33, 108], [0.82, 0.3, 110], [0.86, 0.45, 114], [0.15, 0.5, 116], [0.75, 0.25, 136]]
    : [[0.33, 0.18, 108], [0.67, 0.15, 110], [0.7, 0.42, 114], [0.3, 0.45, 116], [0.64, 0.12, 136]];
  return (
    <AbsoluteFill>
      {pts.map(([x, y, a], i) => {
        const t = f - a;
        if (t < 0 || t > 14) return null;
        const s = Math.sin((t / 14) * Math.PI) * 70 * (W / 1080) * (portrait ? 1 : 0.8);
        return (
          <svg key={i} width={s * 2} height={s * 2} viewBox="-1 -1 2 2" style={{ position: 'absolute', left: x * W - s, top: y * H - s, overflow: 'visible' }}>
            <path d="M0 -1 Q0.12 -0.12 1 0 Q0.12 0.12 0 1 Q-0.12 0.12 -1 0 Q-0.12 -0.12 0 -1Z" fill="#fff6c8" stroke="#2b1a10" strokeWidth={0.06} />
          </svg>
        );
      })}
    </AbsoluteFill>
  );
};
