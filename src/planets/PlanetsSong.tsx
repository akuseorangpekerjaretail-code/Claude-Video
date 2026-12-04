import React, { useEffect, useState } from 'react';
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Ctx, SCENES, Tracker, XFADE, sceneIndex } from './scenes';
import { FPS, beatPulse, prog, rnd, tl } from './timeline';

const useFonts = () => {
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all(
      [600, 700].map((w) => {
        const f = new FontFace('Fredoka', `url(${staticFile(`fonts/fredoka-latin-${w}-normal.woff2`)}) format('woff2')`, { weight: String(w) });
        return f.load().then((ff) => document.fonts.add(ff));
      }),
    ).then(() => continueRender(handle));
  }, [handle]);
};

const mixHex = (a: string, b: string, p: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * p)).join(',')})`;
};

// ------------------------------------------------------------------ background: soft gradient, twinkling stars, gentle drift
const STARS = Array.from({ length: 150 }, (_, k) => ({ x: rnd(k * 3 + 1), y: rnd(k * 5 + 2), r: 1.4 + rnd(k * 7) * 3.2, ph: rnd(k) * 6.28, sp: 1 + rnd(k * 11) * 2.5, layer: k % 3 }));
const Background: React.FC<{ c: Ctx; top: string; bot: string; warp: number }> = ({ c, top, bot, warp }) => {
  const { t, W, H } = c;
  return (
    <g>
      <defs>
        <linearGradient id="bgGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bot} />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#bgGrad)" />
      {/* soft flat nebula blobs */}
      <circle cx={W * 0.15} cy={H * 0.25} r={Math.max(W, H) * 0.28} fill="#ffffff" opacity={0.04} />
      <circle cx={W * 0.88} cy={H * 0.7} r={Math.max(W, H) * 0.32} fill="#ffffff" opacity={0.04} />
      <circle cx={W * 0.6} cy={H * 0.08} r={Math.max(W, H) * 0.18} fill="#ff9cd0" opacity={0.05} />
      {STARS.map((s, k) => {
        const drift = (t * (6 + s.layer * 6) + warp * 0) / W;
        let x = ((s.x - drift) % 1 + 1) % 1;
        const tw = 0.55 + 0.45 * Math.sin(t * s.sp + s.ph);
        if (warp > 0.01) {
          x = ((s.x - (t * 0.9 * (1 + s.layer)) * warp) % 1 + 1) % 1;
          return <line key={k} x1={x * W} y1={s.y * H} x2={x * W + 30 + 140 * warp * (1 + s.layer)} y2={s.y * H} stroke="#fff" strokeOpacity={0.5 + 0.3 * tw} strokeWidth={s.r} strokeLinecap="round" />;
        }
        return k % 9 === 0 ? (
          <path key={k} transform={`translate(${x * W} ${s.y * H}) scale(${(s.r / 6) * (0.8 + 0.5 * tw)})`} d="M 0 -10 Q 1.5 -1.5 10 0 Q 1.5 1.5 0 10 Q -1.5 1.5 -10 0 Q -1.5 -1.5 0 -10 Z" fill="#fff6c2" opacity={tw} />
        ) : (
          <circle key={k} cx={x * W} cy={s.y * H} r={s.r * 0.7} fill="#fff" opacity={0.35 + 0.5 * tw} />
        );
      })}
    </g>
  );
};

// ------------------------------------------------------------------ karaoke captions
const COL = { lead: '#ffd84d', kids: '#7fe3ff', all: '#ff9cd0' } as const;
const Captions: React.FC<{ t: number; portrait: boolean }> = ({ t, portrait }) => {
  let idx = -1;
  tl.lines.forEach((l, k) => { if (t >= l.start - 0.12) idx = k; });
  if (idx < 0) return null;
  const ln = tl.lines[idx];
  const next = tl.lines[idx + 1];
  const until = Math.min(ln.end + 1.1, next ? Math.max(next.start - 0.12, ln.end + 0.3) : Infinity);
  if (t > until) return null;
  const inP = prog(t, ln.start - 0.12, ln.start + 0.02);
  const outP = prog(t, until - 0.15, until);
  const size = portrait ? 66 : 64;
  const hi = COL[ln.who];
  return (
    <div
      style={{
        position: 'absolute', left: '50%', top: portrait ? '80%' : '88.5%',
        transform: `translate(-50%, -50%) scale(${0.85 + 0.15 * inP})`, opacity: inP * (1 - outP),
        maxWidth: portrait ? '88%' : '84%', width: 'max-content', textAlign: 'center',
        background: 'rgba(29, 18, 74, 0.72)', borderRadius: size, padding: `${size * 0.22}px ${size * 0.55}px`,
        fontFamily: 'Fredoka', fontWeight: 700, fontSize: size, lineHeight: 1.18, letterSpacing: 0.5,
        border: `5px solid ${ln.sung ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.08)'}`,
      }}
    >
      {ln.words.map((w, k) => {
        const on = t >= w.s;
        const cur = on && t < w.e + 0.05;
        const b = cur ? Math.sin(Math.min(1, (t - w.s) / 0.18) * Math.PI) : 0;
        return (
          <span key={k} style={{ display: 'inline-block', marginRight: k < ln.words.length - 1 && !w.j ? size * 0.3 : 0, color: on ? hi : '#ffffff', transform: `translateY(${-b * 10}px) scale(${1 + 0.08 * b})`, textShadow: '0 4px 0 rgba(20,10,50,0.55)' }}>
            {w.d}
          </span>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------------ composition
export const PlanetsSong: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const t = frame / FPS;
  const P = H > W;
  const c: Ctx = {
    t, W, H, P,
    at: (l, p) => (P ? [p[0] * W, p[1] * H] : [l[0] * W, l[1] * H]),
    v: (l, p) => (P ? p : l),
  };
  const i = sceneIndex(t);
  const sc = SCENES[i];
  const prev = i > 0 ? SCENES[i - 1] : undefined;
  const xf = prev ? prog(t, sc.a, sc.a + XFADE) : 1;
  const top = prev ? mixHex(prev.bg[0], sc.bg[0], xf) : sc.bg[0];
  const bot = prev ? mixHex(prev.bg[1], sc.bg[1], xf) : sc.bg[1];
  const warp = prog(t, 12.4, 13.0) * (1 - prog(t, 14.8, 15.4));
  const trk = Math.max(sc.tracker ? xf : 0, prev?.tracker ? 1 - xf : 0) * (sc.tracker ? 1 : 1);
  const fadeOut = prog(t, tl.total - 0.7, tl.total - 0.05);
  const fadeIn = 1 - prog(t, 0, 0.25);
  return (
    <AbsoluteFill style={{ backgroundColor: '#140c3a' }}>
      <Audio src={staticFile(tl.audio)} />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
        <Background c={c} top={top} bot={bot} warp={warp} />
        {prev && xf < 1 && <g opacity={1 - xf}>{prev.draw(c)}</g>}
        <g opacity={xf} transform={xf < 1 ? `translate(${W / 2} ${H / 2}) scale(${0.96 + 0.04 * xf}) translate(${-W / 2} ${-H / 2})` : undefined}>{sc.draw(c)}</g>
        <Tracker c={c} opacity={trk * (1 - beatPulse(t) * 0)} />
      </svg>
      <Captions t={t} portrait={P} />
      <AbsoluteFill style={{ backgroundColor: '#000', opacity: Math.max(fadeOut, fadeIn) }} />
    </AbsoluteFill>
  );
};
