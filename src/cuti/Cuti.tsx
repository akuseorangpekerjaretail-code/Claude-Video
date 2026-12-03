import React from 'react';
import {
  AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame,
} from 'remotion';
import tl from './timeline.json';

// "Kejujuran: Diluluskan" — a 9:16 motion-comic edit of a six-panel comic page.
// A virtual camera flies over one upscaled page; the current panel is clipped out and framed,
// and every speech bubble gets its own move, punch-in and sound effect (src/cuti/timeline.json).

export const FPS = tl.fps;
const W = 1080;
const H = 1920;
const UP = 2; // public/cuti/comic2x.jpg is the page at 2x
const [PW, PH] = tl.page;

type Key = (typeof tl.cam)[number];
type Rect = number[];
const PANELS = tl.panels as Record<string, Rect>;

const fontFace = `
@font-face { font-family: Bangers; src: url(${staticFile('fonts/bangers-latin-400-normal.woff2')}) format('woff2'); }
@font-face { font-family: Fredoka; font-weight: 700; src: url(${staticFile('fonts/fredoka-latin-700-normal.woff2')}) format('woff2'); }`;

const ease = Easing.bezier(0.65, 0, 0.25, 1);
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

type Cam = { cx: number; cy: number; s: number; win: number; clip: Rect };
const hold = (k: Key, t: number): Cam => {
  const drift = 1 + Math.min(0.06, 0.014 * Math.max(0, t - k.t)); // slow creep keeps holds alive
  return { cx: k.cx, cy: k.cy, s: k.s * drift, win: k.win === 'full' ? 1 : 0, clip: PANELS[k.panel] };
};
const camAt = (t: number): Cam => {
  const keys = tl.cam;
  let i = 0;
  while (i + 1 < keys.length && keys[i + 1].t - keys[i + 1].move <= t) i++;
  const k = keys[i];
  const next = keys[i + 1];
  const startOfK = i === 0 ? 0 : k.t - k.move;
  if (t < k.t && i > 0 && k.move > 0) {
    const from = hold(keys[i - 1], startOfK);
    const to = hold(k, k.t);
    const p = ease((t - startOfK) / k.move);
    // zoom in log-space so whips feel even
    return {
      cx: lerp(from.cx, to.cx, p), cy: lerp(from.cy, to.cy, p), s: Math.exp(lerp(Math.log(from.s), Math.log(to.s), p)),
      win: lerp(from.win, to.win, p), clip: from.clip.map((v, j) => lerp(v, to.clip[j], p)),
    };
  }
  void next;
  return hold(k, t);
};

const bump = (t: number) => tl.punch.reduce((acc, p) => {
  const d = t - p;
  return d >= 0 && d < 0.35 ? acc + 0.06 * Math.exp(-d * 14) * Math.cos(d * 30) : acc;
}, 0);
const shake = (t: number) => {
  let x = 0;
  let y = 0;
  for (const [t0, dur, amp] of tl.shake) {
    const d = t - t0;
    if (d >= 0 && d < dur) {
      const a = amp * (1 - d / dur);
      x += a * Math.sin(d * 83);
      y += a * Math.cos(d * 71);
    }
  }
  return { x, y };
};

// ---------------------------------------------------------------- comic camera
const Comic: React.FC<{ t: number }> = ({ t }) => {
  const c = camAt(t);
  const prev = camAt(t - 1 / FPS);
  const s = c.s * (1 + bump(t));
  const sh = shake(t);
  const speed = Math.hypot((c.cx - prev.cx) * c.s, (c.cy - prev.cy) * c.s) + Math.abs(Math.log(c.s / prev.s)) * 900;
  const blur = Math.min(10, speed * 0.05);
  const winTop = lerp(430, 0, c.win);
  const winH = lerp(1180, H, c.win);
  const anchorY = lerp(1020, 1010, c.win) - winTop;
  const ox = W / 2 - c.cx * s + sh.x;
  const oy = anchorY - c.cy * s + sh.y;
  const [x0, y0, x1, y1] = c.clip;
  const frame = { left: ox + x0 * s, top: oy + y0 * s, width: (x1 - x0) * s, height: (y1 - y0) * s };
  return (
    <div style={{ position: 'absolute', left: 0, top: winTop, width: W, height: winH, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', ...frame, background: '#fff', boxShadow: '0 30px 80px rgba(0,0,0,.7)', outline: `${Math.max(4, 3 * s)}px solid #fff` }} />
      <Img
        src={staticFile('cuti/comic2x.jpg')}
        style={{
          position: 'absolute', left: 0, top: 0, width: PW * UP, height: PH * UP, transformOrigin: '0 0',
          transform: `translate(${ox}px, ${oy}px) scale(${s / UP})`,
          clipPath: `inset(${y0 * UP}px ${(PW - x1) * UP}px ${(PH - y1) * UP}px ${x0 * UP}px)`,
          filter: blur > 0.4 ? `blur(${blur}px)` : undefined,
        }}
      />
    </div>
  );
};

// ---------------------------------------------------------------- text
const stroke = (px: number, color = '#120a1c'): React.CSSProperties => ({
  WebkitTextStroke: `${px}px ${color}`, paintOrder: 'stroke fill', textShadow: '0 10px 0 rgba(0,0,0,.45)',
});

const Captions: React.FC<{ t: number; frame: number }> = ({ t, frame }) => {
  const cap = tl.captions.find((k) => t >= k.t0 && t < k.t1);
  if (!cap) return null;
  const local = frame - Math.round(cap.t0 * FPS);
  const pop = spring({ frame: local, fps: FPS, config: { damping: 9, stiffness: 220, mass: 0.6 } });
  const out = interpolate(t, [cap.t1 - 0.12, cap.t1], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  if (cap.kind === 'hook') {
    const subPop = spring({ frame: local - 14, fps: FPS, config: { damping: 10, stiffness: 200 } });
    return (
      <div style={{ position: 'absolute', top: 150, left: 0, right: 0, textAlign: 'center', fontFamily: 'Bangers', opacity: out }}>
        {cap.lines.map((l, k) => {
          const p = spring({ frame: local - k * 5, fps: FPS, config: { damping: 8, stiffness: 260, mass: 0.6 } });
          return (
            <div key={l} style={{
              fontSize: k === 0 ? 132 : 158, lineHeight: 0.98, letterSpacing: 3, color: k === 0 ? '#fff' : '#ffd23a',
              transform: `scale(${p}) rotate(${-4 + k * 3}deg)`, ...stroke(20),
            }}>{l}</div>
          );
        })}
        <div style={{ marginTop: 18, transform: `scale(${subPop})` }}>
          <span style={{ fontFamily: 'Fredoka', fontWeight: 700, fontSize: 40, color: '#120a1c', background: '#fff', padding: '8px 26px', borderRadius: 999, boxShadow: '0 6px 0 rgba(0,0,0,.4)' }}>{cap.sub}</span>
        </div>
      </div>
    );
  }
  const color = cap.gold ? '#ffd23a' : cap.hot ? '#ff5a4a' : '#fff';
  return (
    <div style={{
      position: 'absolute', top: cap.lines.length > 1 ? 165 : 215, left: 40, right: 40, textAlign: 'center', fontFamily: 'Bangers',
      fontSize: cap.gold ? 170 : 104, lineHeight: 1.02, letterSpacing: 2, color, opacity: out,
      transform: `scale(${0.6 + 0.4 * pop}) rotate(${cap.gold ? -3 : 0}deg)`, ...stroke(cap.gold ? 22 : 16),
    }}>
      {cap.lines.map((l) => <div key={l}>{l}</div>)}
    </div>
  );
};

// ---------------------------------------------------------------- fx
const Star: React.FC<{ x: number; y: number; r: number; o: number; rot: number }> = ({ x, y, r, o, rot }) => (
  <svg style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, opacity: o, transform: `rotate(${rot}deg)` }} viewBox="-1 -1 2 2">
    <path d="M0 -1 Q0.12 -0.12 1 0 Q0.12 0.12 0 1 Q-0.12 0.12 -1 0 Q-0.12 -0.12 0 -1Z" fill="#fff4b0" stroke="#ffb800" strokeWidth="0.06" />
  </svg>
);
const Sparkles: React.FC<{ t: number }> = ({ t }) => (
  <>
    {tl.sparkle.flatMap((t0, n) => Array.from({ length: 14 }, (_, k) => {
      const d = t - t0 - k * 0.07;
      if (d < 0 || d > 1.3) return null;
      const seed = Math.sin((k + 1) * 91.7 + n * 13.1) * 43758.5;
      const rx = seed - Math.floor(seed);
      const ry = Math.sin(seed) * 0.5 + 0.5;
      const p = Math.sin((d / 1.3) * Math.PI);
      return <Star key={`${n}-${k}`} x={80 + rx * 920} y={480 + ry * 1050} r={26 + 40 * p * ((k % 3) / 2 + 0.5)} o={p} rot={d * 90} />;
    }))}
  </>
);

const Stamp: React.FC<{ t: number; frame: number }> = ({ t, frame }) => {
  const d = t - tl.stamp;
  if (d < 0 || t > tl.outro[0] + 0.2) return null;
  const slam = interpolate(d, [0, 0.11], [3.4, 1], { extrapolateRight: 'clamp', easing: Easing.in(Easing.quad) });
  const settle = spring({ frame: frame - Math.round(tl.stamp * FPS) - 3, fps: FPS, config: { damping: 7, stiffness: 300 } });
  const o = interpolate(d, [0, 0.06], [0, 1], { extrapolateRight: 'clamp' }) * interpolate(t, [tl.outro[0] - 0.1, tl.outro[0] + 0.2], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div style={{
      position: 'absolute', left: 0, right: 0, top: 860, display: 'flex', justifyContent: 'center', opacity: o,
      transform: `scale(${slam * (0.92 + 0.08 * settle)}) rotate(-13deg)`,
    }}>
      <div style={{
        fontFamily: 'Bangers', fontSize: 150, letterSpacing: 6, color: '#e8202a', padding: '6px 42px 0', lineHeight: 1.05,
        border: '14px solid #e8202a', borderRadius: 26, outline: '6px solid #e8202a', outlineOffset: 10,
        background: 'rgba(255,248,232,.88)', boxShadow: '0 18px 50px rgba(0,0,0,.55)', mixBlendMode: 'normal',
      }}>DILULUSKAN!</div>
    </div>
  );
};

const Flash: React.FC<{ t: number }> = ({ t }) => (
  <>
    {tl.flash.map(([t0, color, dur]) => {
      const d = t - (t0 as number);
      if (d < 0 || d > (dur as number)) return null;
      return <AbsoluteFill key={t0 as number} style={{ background: color as string, opacity: 0.75 * (1 - d / (dur as number)) ** 2, mixBlendMode: 'screen' }} />;
    })}
  </>
);

const Mood: React.FC<{ t: number }> = ({ t }) => {
  const [a, b] = tl.dark;
  const o = interpolate(t, [a, a + 0.3, b - 0.2, b], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const red = interpolate(t, [10, 10.2, 12.6, 12.9], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 30%, rgba(5,8,30,.85) 80%)', opacity: o }} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 38%, rgba(120,0,0,.55) 85%)', opacity: red }} />
    </>
  );
};

// ---------------------------------------------------------------- composition
export const Cuti: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const bgShift = Math.sin(t * 0.4) * 30;
  return (
    <AbsoluteFill style={{ background: '#0d0a12' }}>
      <style>{fontFace}</style>
      <Img src={staticFile('cuti/blur.jpg')} style={{
        position: 'absolute', left: -120 + bgShift, top: -120, width: W + 240, height: H + 240, objectFit: 'cover', filter: 'brightness(.38) saturate(1.2)',
      }} />
      <Comic t={t} />
      <Mood t={t} />
      <Sparkles t={t} />
      <Stamp t={t} frame={frame} />
      <Captions t={t} frame={frame} />
      <Flash t={t} />
      <Sequence from={Math.round(tl.outro[0] * FPS)} durationInFrames={Math.round((tl.outro[1] - tl.outro[0]) * FPS)}>
        <OffthreadVideo src={staticFile('cuti/outro.webm')} transparent muted />
      </Sequence>
      <Audio src={staticFile('cuti/mix.wav')} />
    </AbsoluteFill>
  );
};

export const CutiThumb: React.FC = () => {
  // Cover: hook text over the boss reveal (P4), the most "what happens next" frame.
  return (
    <AbsoluteFill style={{ background: '#0d0a12' }}>
      <style>{fontFace}</style>
      <Img src={staticFile('cuti/blur.jpg')} style={{ position: 'absolute', inset: -120, width: W + 240, height: H + 240, objectFit: 'cover', filter: 'brightness(.38)' }} />
      <Comic t={18.2} />
      <div style={{ position: 'absolute', top: 140, left: 0, right: 0, textAlign: 'center', fontFamily: 'Bangers' }}>
        <div style={{ fontSize: 132, color: '#fff', transform: 'rotate(-4deg)', ...stroke(20) }}>ALASAN CUTI</div>
        <div style={{ fontSize: 158, color: '#ffd23a', transform: 'rotate(-1deg)', ...stroke(20) }}>PALING POWER</div>
      </div>
    </AbsoluteFill>
  );
};
