import React from 'react';
import {
  AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, random, staticFile, useCurrentFrame,
} from 'remotion';

/**
 * Vertical comic short engine: camera moves over upscaled comic panels, impact effects,
 * pop-in captions, progress bar, Hyperframes hook/end overlays and a pre-mixed soundtrack.
 * Each video is a story JSON (see story/bos.json); assets live in public/<dir>/.
 */
export const W = 1080;
export const H = 1920;
const ASPECT = H / W;

export type Shot = {
  t: number; d: number; p: string; from: number[]; to: number[];
  cap?: string; hl?: string[]; pos?: string; fx?: string[]; tap?: number[]; pings?: number[][];
  sfx?: (string | number)[][]; count?: number; hop?: number; meter?: number; wobble?: boolean; toggles?: number[][]; likes?: number; stamps?: (string | number)[][];
};
export type ComicStory = {
  title: string; dir: string; fps: number; total: number; hook: number; endAt: number; hookStart?: number;
  counter?: string; counterEnd?: number; brand?: string; capBottom?: number;
  likes?: { start: number; end: number };
  meter?: { title: string; start: number; end: number; labels: string[] };
  tracker?: { title: string; nodes: string[]; start: number; end: number; done?: string }; panels: Record<string, number[]>; shots: Shot[];
};

const css = `
@font-face { font-family: Anton; src: url(${staticFile('fonts/anton-latin-400-normal.woff2')}) format('woff2'); }
@font-face { font-family: Bangers; src: url(${staticFile('fonts/bangers-latin-400-normal.woff2')}) format('woff2'); }`;

export function makeComic(story: ComicStory) {
const FPS = story.fps;
const shots = story.shots;
const panels = story.panels;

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
  const src = staticFile(`${story.dir}/panels/${s.p}.jpg`);

  // impact effects
  const shakeAmt = fx.includes('shake') ? 34 * Math.exp(-local / 0.35) : 0;
  const f = Math.round(local * FPS);
  const sx = (random(`sx${s.t}${f}`) - 0.5) * 2 * shakeAmt;
  const sy = (random(`sy${s.t}${f}`) - 0.5) * 2 * shakeAmt;
  const rot = (random(`r${s.t}${f}`) - 0.5) * shakeAmt * 0.06;
  const punch = fx.includes('punch') ? interpolate(local, [0, 0.22], [1.16, 1], { extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2)) }) : 1;
  const flash = fx.includes('flash') ? interpolate(local, [0, 0.18], [0.85, 0], { extrapolateRight: 'clamp' }) : 0;
  const rewind = fx.includes('rewind');
  const whip = fx.includes('whip') ? interpolate(local, [0, 0.2], [1, 0], { extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) }) : 0;
  const dim = fx.includes('dim') ? interpolate(local, [0, 0.3], [0, 0.6], { extrapolateRight: 'clamp' }) : 0;

  const toScreen = (px: number, py: number) => ({ x: cam.x + px * cam.k, y: cam.y + py * cam.k });

  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#000' }}>
      {/* blurred fill behind letterboxed wide shots */}
      <Img src={src} style={{ position: 'absolute', inset: -80, width: W + 160, height: H + 160, objectFit: 'cover', filter: 'blur(38px) brightness(0.45) saturate(1.3)' }} />
      <AbsoluteFill style={{ transform: `translate(${sx + whip * 900}px, ${sy}px) rotate(${rot}deg) scale(${punch})`, filter: whip > 0.02 ? `blur(${whip * 24}px)` : undefined }}>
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
        {s.stamps?.map(([px, py, at, emoji], i) => {
          const lt = t - (at as number);
          if (lt < 0) return null;
          const { x, y } = toScreen(px as number, py as number);
          const sc = interpolate(lt, [0, 0.1, 0.22], [3, 0.85, 1], { extrapolateRight: 'clamp' });
          const op = interpolate(lt, [0, 0.06], [0, 1], { extrapolateRight: 'clamp' });
          return <div key={i} style={{ position: 'absolute', left: x - 60, top: y - 60, fontSize: 110, lineHeight: 1, opacity: op, transform: `scale(${sc}) rotate(-8deg)`, filter: 'drop-shadow(0 6px 6px rgba(0,0,0,.6))' }}>{emoji}</div>;
        })}
        {s.toggles?.map(([px, py, at], i) => {
          const lt = t - at;
          if (lt < 0) return null;
          const { x, y } = toScreen(px, py);
          const tw = 88 * cam.k, th = 52 * cam.k;
          const k = Math.min(1, lt / 0.12);
          const knob = th - 8 * cam.k;
          return (
            <div key={i} style={{ position: 'absolute', left: x - tw / 2, top: y - th / 2, width: tw, height: th, borderRadius: th,
              background: `rgb(${Math.round(52 + (90 - 52) * k)}, ${Math.round(199 + (90 - 199) * k)}, ${Math.round(89 + (96 - 89) * k)})`, transform: 'rotate(4deg)' }}>
              <div style={{ position: 'absolute', top: 4 * cam.k, left: 4 * cam.k + (1 - k) * (tw - knob - 8 * cam.k), width: knob, height: knob, borderRadius: '50%', background: '#fff' }} />
            </div>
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
      {fx.includes('confetti') && <Confetti local={local} seed={s.t} />}
      <AbsoluteFill style={{ background: '#000', opacity: dim }} />
      <AbsoluteFill style={{ background: '#fff', opacity: flash }} />
    </AbsoluteFill>
  );
};

const Confetti: React.FC<{ local: number; seed: number }> = ({ local, seed }) => {
  const colors = ['#ffe234', '#ff2d55', '#25d366', '#3aa0ff', '#ffffff', '#ff9f1c'];
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {Array.from({ length: 160 }, (_, i) => {
        const r = (k: string) => random(`${seed}-${i}-${k}`);
        const x0 = W / 2 + (r('x') - 0.5) * 300;
        const vx = (r('vx') - 0.5) * 2600;
        const vy = -1700 - r('vy') * 1500;
        const tt = Math.max(0, local - r('d') * 0.6);
        const x = x0 + vx * tt;
        const y = H * 0.62 + vy * tt + 0.5 * 1500 * tt * tt;
        const spin = (r('s') - 0.5) * 1400 * tt;
        return <div key={i} style={{ position: 'absolute', left: x, top: y, width: 22, height: 12 + r('h') * 18, background: colors[i % colors.length], transform: `rotate(${spin}deg) scaleX(${Math.cos(spin / 30)})`, opacity: tt > 0 ? 1 : 0 }} />;
      })}
    </AbsoluteFill>
  );
};

const Counter: React.FC<{ t: number }> = ({ t }) => {
  const hits = shots.filter((x) => x.count !== undefined && t >= x.t);
  if (!story.counter || !hits.length) return null;
  const fade = story.counterEnd ? interpolate(t, [story.counterEnd - 0.2, story.counterEnd], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 1;
  if (fade <= 0) return null;
  const last = hits[hits.length - 1];
  const lt = t - last.t;
  const pop = interpolate(lt, [0, 0.12, 0.3], [1.8, 0.9, 1], { extrapolateRight: 'clamp' });
  const glow = interpolate(lt, [0, 0.6], [1, 0], { extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', top: 150, right: 50, transform: `scale(${pop}) rotate(4deg)`, transformOrigin: 'top right', opacity: fade,
      fontFamily: 'Bangers', fontSize: 70, letterSpacing: 2, color: '#0b0b0f', background: '#ffe234', padding: '10px 30px 2px',
      border: '7px solid #0b0b0f', borderRadius: 22, boxShadow: `0 10px 0 rgba(0,0,0,.5), 0 0 ${60 * glow}px #ffe234` }}>
      {story.counter}{last.count}
    </div>
  );
};

/** Parcel-tracking style bar: a box icon travels node to node as the job gets handed on. */
const Tracker: React.FC<{ t: number }> = ({ t }) => {
  const tr = story.tracker;
  if (!tr || t < tr.start || t >= tr.end) return null;
  const hops = shots.filter((x) => x.hop !== undefined).map((x) => [x.t, x.hop as number]);
  let pos = 0;
  let lastAt = tr.start;
  for (const [at, n] of hops) {
    if (t < at) break;
    const k = Easing.inOut(Easing.cubic)(Math.min(1, (t - at) / 0.5));
    pos = pos + (n - pos) * k;
    lastAt = at;
  }
  const cur = Math.round(pos);
  const isLast = cur === tr.nodes.length - 1 && pos > tr.nodes.length - 1.01;
  const enter = interpolate(t - tr.start, [0, 0.35], [0, 1], { extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2)) });
  const exit = interpolate(t, [tr.end - 0.25, tr.end], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const bump = interpolate(t - lastAt, [0.45, 0.55, 0.75], [1, 1.25, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const L = 70, R = W - 140 - 70, step = (R - L) / (tr.nodes.length - 1);
  return (
    <div style={{ position: 'absolute', left: 70, right: 70, bottom: 330, height: 220, borderRadius: 30, background: 'rgba(12,12,16,.86)',
      border: '5px solid #ffe234', boxShadow: '0 12px 0 rgba(0,0,0,.45)', transform: `translateY(${(1 - enter) * 300}px)`, opacity: exit, fontFamily: 'Anton' }}>
      <div style={{ position: 'absolute', top: 14, left: 28, right: 28, display: 'flex', justifyContent: 'space-between', fontSize: 40, color: '#fff', letterSpacing: 1 }}>
        <span>{tr.title}</span>
        <span style={{ color: isLast ? '#ff2d55' : '#25d366' }}>{isLast && tr.done ? tr.done : `DENGAN: ${tr.nodes[cur]}`}</span>
      </div>
      <div style={{ position: 'absolute', top: 118, left: L, width: R - L, height: 8, background: '#444', borderRadius: 4 }} />
      <div style={{ position: 'absolute', top: 118, left: L, width: pos * step, height: 8, background: '#ffe234', borderRadius: 4 }} />
      {tr.nodes.map((n, i) => {
        const on = pos >= i - 0.02;
        return (
          <React.Fragment key={n}>
            <div style={{ position: 'absolute', top: 104, left: L + i * step - 18, width: 36, height: 36, borderRadius: '50%', background: on ? (i === tr.nodes.length - 1 ? '#ff2d55' : '#ffe234') : '#555', border: '5px solid #0b0b0f' }} />
            <div style={{ position: 'absolute', top: 150, left: L + i * step - 100, width: 200, textAlign: 'center', fontSize: 34, color: on ? '#fff' : '#888' }}>{n}</div>
          </React.Fragment>
        );
      })}
      <div style={{ position: 'absolute', top: 44, left: L + pos * step - 38, fontSize: 64, transform: `scale(${bump})` }}>📦</div>
    </div>
  );
};

/** Lie-detector gauge: needle eases to each shot's meter value (0 = true, 1 = lie), with nervous wobble. */
const Meter: React.FC<{ t: number }> = ({ t }) => {
  const m = story.meter;
  if (!m || t < m.start || t >= m.end) return null;
  const pts = shots.filter((x) => x.meter !== undefined);
  let v = 0;
  let wob = false;
  let lastAt = m.start;
  for (const x of pts) {
    if (t < x.t) break;
    const k = Easing.out(Easing.back(1.8))(Math.min(1, (t - x.t) / 0.6));
    v = v + ((x.meter as number) - v) * k;
    wob = !!x.wobble;
    lastAt = x.t;
  }
  if (wob) v += Math.sin(t * 22) * 0.06 + Math.sin(t * 37) * 0.03;
  v = Math.max(0, Math.min(1.02, v));
  const zone = v < 0.36 ? 0 : v < 0.7 ? 1 : 2;
  const colors = ['#25d366', '#ffe234', '#ff2d55'];
  const enter = interpolate(t - m.start, [0, 0.35], [0, 1], { extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2)) });
  const exit = interpolate(t, [m.end - 0.25, m.end], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const flash = zone === 2 ? 0.5 + 0.5 * Math.sin(t * 18) : 0;
  const R = 150;
  return (
    <div style={{ position: 'absolute', left: W / 2 - 300, width: 600, bottom: 320, height: 270, borderRadius: 30, background: 'rgba(12,12,16,.88)',
      border: `5px solid ${colors[zone]}`, boxShadow: `0 12px 0 rgba(0,0,0,.45), 0 0 ${50 * flash}px ${colors[2]}`,
      transform: `translateY(${(1 - enter) * 340}px) scale(${interpolate(t - lastAt, [0, 0.1, 0.25], [1, 1.06, 1], { extrapolateRight: 'clamp' })})`, opacity: exit, fontFamily: 'Anton' }}>
      <div style={{ position: 'absolute', top: 10, width: '100%', textAlign: 'center', fontSize: 38, color: '#fff', letterSpacing: 2 }}>{m.title}</div>
      <div style={{ position: 'absolute', left: 300 - R, top: 66, width: R * 2, height: R, overflow: 'hidden' }}>
        <div style={{ width: R * 2, height: R * 2, borderRadius: '50%',
          background: 'conic-gradient(from 270deg, #25d366 0deg 65deg, #ffe234 65deg 126deg, #ff2d55 126deg 180deg, transparent 180deg)' }} />
        <div style={{ position: 'absolute', left: 34, top: 34, width: R * 2 - 68, height: R * 2 - 68, borderRadius: '50%', background: '#101014' }} />
      </div>
      <div style={{ position: 'absolute', left: 297, top: 66 + R - (R - 12), width: 6, height: R - 12, background: '#fff', borderRadius: 3,
        transformOrigin: '50% 100%', transform: `rotate(${-90 + v * 180}deg)`, boxShadow: '0 0 10px rgba(255,255,255,.7)' }} />
      <div style={{ position: 'absolute', left: 284, top: 66 + R - 16, width: 32, height: 32, borderRadius: '50%', background: '#fff', border: '5px solid #0b0b0f' }} />
      <div style={{ position: 'absolute', left: 20, right: 20, top: 220, display: 'flex', justifyContent: 'space-between', fontSize: 36, letterSpacing: 1 }}>
        {m.labels.map((l, i) => <span key={l} style={{ color: i === zone ? colors[i] : '#666', transform: i === zone ? 'scale(1.15)' : undefined }}>{l}</span>)}
      </div>
    </div>
  );
};

const fmtLikes = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}K` : `${Math.round(n)}`);

/** Social-post like counter that rolls up to each shot's value with hearts floating off it. */
const Likes: React.FC<{ t: number }> = ({ t }) => {
  const lk = story.likes;
  if (!lk || t < lk.start || t >= lk.end) return null;
  const pts = shots.filter((x) => x.likes !== undefined && t >= x.t);
  if (!pts.length) return null;
  let v = 0;
  let prev = 0;
  for (const x of pts) {
    prev = v;
    const k = Easing.out(Easing.cubic)(Math.min(1, (t - x.t) / 0.9));
    v = prev + ((x.likes as number) - prev) * k;
  }
  const last = pts[pts.length - 1];
  const lt = t - last.t;
  const pop = interpolate(lt, [0, 0.12, 0.3], [1.5, 0.92, 1], { extrapolateRight: 'clamp' });
  const exit = interpolate(t, [lk.end - 0.25, lk.end], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', top: 270, right: 50, opacity: exit }}>
      {Array.from({ length: 6 }, (_, i) => {
        const ht = lt - i * 0.08;
        if (ht < 0 || ht > 1.1) return null;
        const r = random(`h${last.t}-${i}`);
        return <div key={i} style={{ position: 'absolute', right: 40 + (r - 0.5) * 120, top: -ht * 260, fontSize: 50, opacity: 1 - ht / 1.1, transform: `scale(${0.7 + r * 0.6})` }}>❤️</div>;
      })}
      <div style={{ transform: `scale(${pop})`, transformOrigin: 'top right', fontFamily: 'Anton', fontSize: 62, letterSpacing: 2, color: '#fff',
        background: '#ff2d55', border: '6px solid #0b0b0f', borderRadius: 999, padding: '4px 30px', boxShadow: '0 8px 0 rgba(0,0,0,.45)' }}>
        ❤️ {fmtLikes(v)}
      </div>
    </div>
  );
};

const Brand: React.FC = () => story.brand ? (
  <div style={{ position: 'absolute', top: 40, left: 40, fontFamily: 'Bangers', fontSize: 44, letterSpacing: 2, color: '#fff',
    background: 'rgba(12,12,16,.75)', border: '4px solid #ffe234', borderRadius: 16, padding: '6px 18px 0' }}>{story.brand}</div>
) : null;

const Caption: React.FC<{ s: Shot; local: number }> = ({ s, local }) => {
  if (!s.cap) return null;
  const words = s.cap.split(' ');
  const hl = new Set(s.hl ?? []);
  const out = interpolate(local, [s.d - 0.12, s.d], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', ...(s.pos === 'bottom' ? { bottom: story.capBottom ?? 430 } : { top: 250 }), left: 70, right: 70, textAlign: 'center', opacity: out }}>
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

const Comic: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const s = [...shots].reverse().find((x) => t >= x.t) ?? shots[0];
  const local = t - s.t;
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <style>{css}</style>
      <Panel s={s} t={t} local={local} />
      <Caption s={s} local={local} />
      <Counter t={t} />
      <Tracker t={t} />
      <Meter t={t} />
      <Likes t={t} />
      <Brand />
      {/* progress bar: keeps people watching to the end */}
      <div style={{ position: 'absolute', top: 0, left: 0, height: 12, width: (W * t) / story.total, background: '#ffe234', boxShadow: '0 0 16px #ffe234' }} />
      <Sequence from={Math.round((story.hookStart ?? 0) * FPS)} durationInFrames={Math.round(story.hook * FPS)}>
        <OffthreadVideo src={staticFile(`${story.dir}/hook.webm`)} transparent muted />
      </Sequence>
      <Sequence from={Math.round(story.endAt * FPS)}>
        <OffthreadVideo src={staticFile(`${story.dir}/end.webm`)} transparent muted />
      </Sequence>
      <Audio src={staticFile(`${story.dir}/audio.wav`)} />
    </AbsoluteFill>
  );
};
return Comic;
}
