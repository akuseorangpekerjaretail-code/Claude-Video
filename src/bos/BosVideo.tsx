import React from 'react';
import {
  AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, random, staticFile, useCurrentFrame,
} from 'remotion';
import story from '../../story/bos.json';

export const FPS = story.fps;
export const W = 1080;
export const H = 1920;
const ASPECT = H / W;

type Shot = (typeof story.shots)[number] & {
  cap?: string; hl?: string[]; pos?: string; fx?: string[]; tap?: number[]; pings?: number[][];
};
const shots = story.shots as Shot[];
const panels = story.panels as Record<string, [number, number]>;

const css = `
@font-face { font-family: Anton; src: url(${staticFile('fonts/anton-latin-400-normal.woff2')}) format('woff2'); }
@font-face { font-family: Bangers; src: url(${staticFile('fonts/bangers-latin-400-normal.woff2')}) format('woff2'); }`;

const ease = Easing.bezier(0.45, 0, 0.25, 1);

/** Where the camera looks at time t inside a shot: panel-space centre and view width, clamped to the panel. */
function camera(s: Shot, t: number) {
  const p = ease(Math.min(1, Math.max(0, (t - s.t) / s.d)));
  const [pw, ph] = panels[s.p];
  let [cx, cy, w] = s.from.map((v, i) => v + (s.to[i] - v) * p);
  const vh = w * ASPECT;
  if (w < pw) cx = Math.min(pw - w / 2, Math.max(w / 2, cx));
  else cx = pw / 2;
  if (vh < ph) cy = Math.min(ph - vh / 2, Math.max(vh / 2, cy));
  else cy = ph / 2;
  const k = W / w;
  return { k, x: -(cx - w / 2) * k, y: -(cy - vh / 2) * k, pw, ph };
}

const Panel: React.FC<{ s: Shot; t: number; local: number }> = ({ s, t, local }) => {
  const fx = s.fx ?? [];
  const cam = camera(s, t);
  const src = staticFile(`bos/panels/${s.p}.jpg`);

  // impact effects
  const shakeAmt = fx.includes('shake') ? 34 * Math.exp(-local / 0.35) : 0;
  const f = Math.round(local * FPS);
  const sx = (random(`sx${s.t}${f}`) - 0.5) * 2 * shakeAmt;
  const sy = (random(`sy${s.t}${f}`) - 0.5) * 2 * shakeAmt;
  const rot = (random(`r${s.t}${f}`) - 0.5) * shakeAmt * 0.06;
  const punch = fx.includes('punch') ? interpolate(local, [0, 0.22], [1.16, 1], { extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2)) }) : 1;
  const flash = fx.includes('flash') ? interpolate(local, [0, 0.18], [0.85, 0], { extrapolateRight: 'clamp' }) : 0;
  const rewind = fx.includes('rewind');
  const dim = fx.includes('dim') ? interpolate(local, [0, 0.3], [0, 0.6], { extrapolateRight: 'clamp' }) : 0;

  const toScreen = (px: number, py: number) => ({ x: cam.x + px * cam.k, y: cam.y + py * cam.k });

  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#000' }}>
      {/* blurred fill behind letterboxed wide shots */}
      <Img src={src} style={{ position: 'absolute', inset: -80, width: W + 160, height: H + 160, objectFit: 'cover', filter: 'blur(38px) brightness(0.45) saturate(1.3)' }} />
      <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy}px) rotate(${rot}deg) scale(${punch})` }}>
        <Img
          src={src}
          style={{
            position: 'absolute', left: cam.x, top: cam.y, width: cam.pw * cam.k, height: cam.ph * cam.k,
            boxShadow: '0 0 80px rgba(0,0,0,.6)',
            filter: rewind ? `hue-rotate(${f * 40}deg) saturate(2) contrast(1.3)` : undefined,
          }}
        />
        {rewind && (
          <Img src={src} style={{ position: 'absolute', left: cam.x + 18, top: cam.y, width: cam.pw * cam.k, height: cam.ph * cam.k, mixBlendMode: 'screen', opacity: 0.5, filter: 'sepia(1) hue-rotate(-50deg) saturate(6)' }} />
        )}
        {s.pings?.map(([px, py, at], i) => {
          const lt = t - at;
          if (lt < 0) return null;
          const { x, y } = toScreen(px, py);
          const pulse = interpolate(lt, [0, 0.35], [0.6, 1.6], { extrapolateRight: 'clamp' });
          const op = interpolate(lt, [0, 0.12, 0.6], [0, 1, 0], { extrapolateRight: 'clamp' });
          return (
            <React.Fragment key={i}>
              <div style={{ position: 'absolute', left: x - 330 * cam.k, top: y - 85 * cam.k, width: 660 * cam.k, height: 170 * cam.k, borderRadius: 30, border: '8px solid #25d366', opacity: op, transform: `scale(${pulse * 0.6 + 0.4})`, boxShadow: '0 0 40px #25d366' }} />
              <div style={{ position: 'absolute', left: x + 280 * cam.k, top: y - 120 * cam.k, fontSize: 80, transform: `scale(${interpolate(lt, [0, 0.2], [0, 1], { extrapolateRight: 'clamp', easing: Easing.out(Easing.back(3)) })})` }}>🔔</div>
            </React.Fragment>
          );
        })}
        {s.tap && (() => {
          const [px, py, at] = s.tap;
          const { x, y } = toScreen(px, py);
          const lt = t - at;
          const fy = interpolate(lt, [-0.6, 0], [260, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
          const press = lt >= 0 && lt < 0.12 ? 0.85 : 1;
          return (
            <>
              {lt >= 0 && [0, 0.12].map((d) => {
                const r = interpolate(lt - d, [0, 0.5], [20, 260], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
                const o = interpolate(lt - d, [0, 0.5], [0.9, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
                return <div key={d} style={{ position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', border: '10px solid #ff2d55', opacity: o }} />;
              })}
              <div style={{ position: 'absolute', left: x - 50, top: y - 10 + fy, fontSize: 150, transform: `scale(${press})`, filter: 'drop-shadow(0 10px 10px rgba(0,0,0,.6))' }}>👆</div>
            </>
          );
        })()}
      </AbsoluteFill>
      {rewind && (
        <AbsoluteFill style={{ background: 'repeating-linear-gradient(0deg, rgba(255,255,255,.10) 0 3px, transparent 3px 9px)', transform: `translateY(${(f * 37) % 40}px)` }} />
      )}
      <AbsoluteFill style={{ background: '#000', opacity: dim }} />
      <AbsoluteFill style={{ background: '#fff', opacity: flash }} />
    </AbsoluteFill>
  );
};

const Caption: React.FC<{ s: Shot; local: number }> = ({ s, local }) => {
  if (!s.cap) return null;
  const words = s.cap.split(' ');
  const hl = new Set(s.hl ?? []);
  const out = interpolate(local, [s.d - 0.12, s.d], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', ...(s.pos === 'bottom' ? { bottom: 430 } : { top: 250 }), left: 70, right: 70, textAlign: 'center', opacity: out }}>
      <div style={{ display: 'inline-block', padding: '18px 28px 10px', borderRadius: 26, background: 'rgba(0,0,0,.55)', lineHeight: 1.15 }}>
        {words.map((w, i) => {
          const at = 0.06 + i * 0.07;
          const sc = interpolate(local, [at, at + 0.14], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2.6)) });
          const isHl = hl.has(w);
          return (
            <span key={i} style={{
              display: 'inline-block', margin: '0 10px', transform: `scale(${sc})`, fontFamily: 'Anton', letterSpacing: 2,
              fontSize: isHl ? 92 : 78, color: isHl ? '#ffe234' : '#fff', textTransform: 'uppercase',
              WebkitTextStroke: '10px #0b0b0f', paintOrder: 'stroke fill',
            }}>{w}</span>
          );
        })}
      </div>
    </div>
  );
};

export const BosVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const s = [...shots].reverse().find((x) => t >= x.t) ?? shots[0];
  const local = t - s.t;
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <style>{css}</style>
      <Panel s={s} t={t} local={local} />
      <Caption s={s} local={local} />
      {/* progress bar: keeps people watching to the end */}
      <div style={{ position: 'absolute', top: 0, left: 0, height: 12, width: (W * t) / story.total, background: '#ffe234', boxShadow: '0 0 16px #ffe234' }} />
      <Sequence from={0} durationInFrames={Math.round(2.6 * FPS)}>
        <OffthreadVideo src={staticFile('bos/hook.webm')} transparent muted />
      </Sequence>
      <Sequence from={Math.round(31.7 * FPS)}>
        <OffthreadVideo src={staticFile('bos/end.webm')} transparent muted />
      </Sequence>
      <Audio src={staticFile('bos/audio.wav')} />
    </AbsoluteFill>
  );
};
