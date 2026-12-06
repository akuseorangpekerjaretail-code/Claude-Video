// 2.5D cast for "Moon Phases Song": flat cute shapes with soft gradient shading, drawn as SVG.
// Lulu Moon's phase is the real lit/shadow shape: a half-disk plus a terminator half-ellipse.
import React from 'react';

/** Shadow region of a disk of radius R (centred at 0,0) for phase p: 0 new, .25 first quarter, .5 full, .75 last quarter. */
export function shadowPath(p: number, R: number) {
  const ph = ((p % 1) + 1) % 1;
  const c = Math.cos(2 * Math.PI * ph);
  const rx = Math.max(0.001, R * Math.abs(c));
  if (ph > 0.499 && ph < 0.501) return '';
  if (ph < 0.5) {
    // waxing: dark on the left
    return `M 0 ${-R} A ${R} ${R} 0 0 0 0 ${R} A ${rx} ${R} 0 0 ${c > 0 ? 0 : 1} 0 ${-R} Z`;
  }
  return `M 0 ${-R} A ${R} ${R} 0 0 1 0 ${R} A ${rx} ${R} 0 0 ${c > 0 ? 1 : 0} 0 ${-R} Z`;
}
export const litFraction = (p: number) => (1 - Math.cos(2 * Math.PI * p)) / 2;

export type Mouth = 'smile' | 'o' | 'yawn' | 'pout' | 'grin' | 'wow';
export type LuluState = {
  x: number; y: number; R: number; phase: number;
  open?: number; mouth?: Mouth; talk?: number; look?: [number, number]; rot?: number; sx?: number; sy?: number;
  glow?: number; eyeGlow?: number; puff?: number; wink?: number; backlight?: number; opacity?: number; cap?: boolean;
};

const Eye: React.FC<{ x: number; R: number; open: number; look: [number, number]; wink?: boolean; glow?: boolean }> = ({ x, R, open, look, wink, glow }) => {
  const y = -0.06 * R;
  if (wink || open < 0.12) {
    // closed: happy/sleepy arc
    const w = 0.15 * R;
    return <path d={`M ${x - w} ${y} Q ${x} ${y + 0.11 * R} ${x + w} ${y}`} stroke="#3a2558" strokeWidth={0.035 * R} fill="none" strokeLinecap="round" />;
  }
  const rx = 0.15 * R, ry = 0.19 * R * open;
  return (
    <g>
      {glow && <ellipse cx={x} cy={y} rx={rx * 1.6} ry={ry * 1.6 + 0.05 * R} fill="#fff6b0" opacity={0.35} />}
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#ffffff" stroke="#3a2558" strokeWidth={0.018 * R} />
      <clipPath id={`eye${x > 0 ? 'r' : 'l'}${Math.round(R)}`}>
        <ellipse cx={x} cy={y} rx={rx} ry={ry} />
      </clipPath>
      <g clipPath={`url(#eye${x > 0 ? 'r' : 'l'}${Math.round(R)})`}>
        <circle cx={x + look[0] * 0.05 * R} cy={y + 0.02 * R + look[1] * 0.05 * R} r={0.105 * R} fill="#3a2558" />
        <circle cx={x + look[0] * 0.05 * R} cy={y + 0.02 * R + look[1] * 0.05 * R} r={0.06 * R} fill="#5b3f8f" />
        <circle cx={x + look[0] * 0.05 * R - 0.035 * R} cy={y - 0.025 * R + look[1] * 0.05 * R} r={0.035 * R} fill="#fff" />
        <circle cx={x + look[0] * 0.05 * R + 0.03 * R} cy={y + 0.05 * R + look[1] * 0.05 * R} r={0.016 * R} fill="#fff" />
        {/* sleepy upper lid */}
        <rect x={x - rx} y={y - ry - 1} width={2 * rx} height={ry * 2 * (1 - Math.min(1, open)) * 0.5 + 0.0001} fill="#f6df8a" />
      </g>
      {open < 0.95 && <path d={`M ${x - rx} ${y - ry + ry * (1 - open)} Q ${x} ${y - ry * 1.05 + ry * (1 - open)} ${x + rx} ${y - ry + ry * (1 - open)}`} stroke="#3a2558" strokeWidth={0.02 * R} fill="none" />}
    </g>
  );
};

const MouthShape: React.FC<{ R: number; mouth: Mouth; talk: number }> = ({ R, mouth, talk }) => {
  const y = 0.3 * R;
  const ink = '#3a2558';
  if (talk > 0.05 || mouth === 'wow' || mouth === 'yawn' || mouth === 'o') {
    const h = mouth === 'yawn' ? 0.26 * R : mouth === 'wow' ? 0.18 * R : mouth === 'o' ? 0.07 * R : 0.04 * R + 0.15 * R * talk;
    const w = mouth === 'yawn' ? 0.16 * R : mouth === 'o' ? 0.06 * R : 0.13 * R + 0.03 * R * talk;
    return (
      <g>
        <ellipse cx={0} cy={y} rx={w} ry={h} fill="#7a2948" stroke={ink} strokeWidth={0.018 * R} />
        <ellipse cx={0} cy={y + h * 0.5} rx={w * 0.65} ry={h * 0.38} fill="#ff8aa6" />
      </g>
    );
  }
  if (mouth === 'pout') return <path d={`M ${-0.09 * R} ${y + 0.03 * R} Q 0 ${y - 0.06 * R} ${0.09 * R} ${y + 0.03 * R}`} stroke={ink} strokeWidth={0.03 * R} fill="none" strokeLinecap="round" />;
  if (mouth === 'grin')
    return <path d={`M ${-0.17 * R} ${y - 0.03 * R} Q 0 ${y + 0.22 * R} ${0.17 * R} ${y - 0.03 * R} Z`} fill="#7a2948" stroke={ink} strokeWidth={0.02 * R} strokeLinejoin="round" />;
  return <path d={`M ${-0.13 * R} ${y - 0.02 * R} Q 0 ${y + 0.12 * R} ${0.13 * R} ${y - 0.02 * R}`} stroke={ink} strokeWidth={0.03 * R} fill="none" strokeLinecap="round" />;
};

const CRATERS: [number, number, number][] = [
  [-0.55, -0.55, 0.13], [0.5, -0.62, 0.09], [0.66, 0.15, 0.1], [-0.68, 0.2, 0.08], [-0.3, 0.68, 0.12], [0.35, 0.66, 0.07], [0.05, -0.78, 0.06], [-0.82, -0.18, 0.05],
];

/** The cute face + body without any phase shadow (used by Lulu and the thumbnail). */
const LuluBody: React.FC<{ s: LuluState; id: string }> = ({ s, id }) => {
  const R = s.R;
  const open = s.open ?? 1;
  const look = s.look ?? [0, 0];
  const puff = s.puff ?? 0;
  return (
    <g>
      <defs>
        <radialGradient id={`body${id}`} cx="38%" cy="32%" r="75%">
          <stop offset="0%" stopColor="#fffdf0" />
          <stop offset="45%" stopColor="#fdeea8" />
          <stop offset="85%" stopColor="#f2d377" />
          <stop offset="100%" stopColor="#e3bb5c" />
        </radialGradient>
      </defs>
      <circle r={R} fill={`url(#body${id})`} stroke="#d9a94a" strokeWidth={0.02 * R} />
      {CRATERS.map(([cx, cy, r], k) => (
        <g key={k}>
          <circle cx={cx * R} cy={cy * R} r={r * R} fill="#e8c56a" opacity={0.55} />
          <path d={`M ${(cx - r * 0.7) * R} ${(cy + r * 0.3) * R} A ${r * R} ${r * R} 0 0 0 ${(cx + r * 0.7) * R} ${(cy + r * 0.3) * R}`} stroke="#fff6cf" strokeWidth={0.012 * R} fill="none" opacity={0.8} />
        </g>
      ))}
      {/* cheeks */}
      <ellipse cx={-0.47 * R} cy={0.2 * R} rx={(0.13 + puff * 0.05) * R} ry={(0.08 + puff * 0.03) * R} fill="#ff8fab" opacity={0.6} />
      <ellipse cx={0.47 * R} cy={0.2 * R} rx={(0.13 + puff * 0.05) * R} ry={(0.08 + puff * 0.03) * R} fill="#ff8fab" opacity={0.6} />
      <Eye x={-0.28 * R} R={R} open={open} look={look} />
      <Eye x={0.28 * R} R={R} open={open} look={look} wink={(s.wink ?? 0) > 0.5} />
      <MouthShape R={R} mouth={s.mouth ?? 'smile'} talk={s.talk ?? 0} />
    </g>
  );
};

const NightCap: React.FC<{ R: number; t: number }> = ({ R, t }) => (
  <g transform={`translate(${0.18 * R} ${-0.86 * R}) rotate(18)`}>
    <path d={`M ${-0.5 * R} ${0.12 * R} Q ${-0.05 * R} ${-0.75 * R} ${0.62 * R} ${-0.42 * R + Math.sin(t * 2) * 0.04 * R} Q ${0.22 * R} ${-0.2 * R} ${0.5 * R} ${0.12 * R} Z`} fill="#6f6cf0" stroke="#3a2a8a" strokeWidth={0.018 * R} />
    <path d={`M ${-0.32 * R} ${-0.12 * R} Q ${0.05 * R} ${-0.4 * R} ${0.35 * R} ${-0.36 * R}`} stroke="#9fa0ff" strokeWidth={0.05 * R} fill="none" strokeLinecap="round" opacity={0.8} />
    <rect x={-0.55 * R} y={0.04 * R} width={1.1 * R} height={0.16 * R} rx={0.08 * R} fill="#ffffff" stroke="#c9c4ff" strokeWidth={0.012 * R} />
    <g transform={`translate(${0.64 * R} ${-0.42 * R + Math.sin(t * 2) * 0.04 * R}) rotate(${t * 40})`}>
      <path d={star(0.11 * R, 0.05 * R)} fill="#fff3a0" stroke="#f2c14e" strokeWidth={0.012 * R} />
    </g>
  </g>
);

export function star(r1: number, r2: number, n = 5) {
  let d = '';
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 ? r2 : r1;
    const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2;
    d += `${i ? 'L' : 'M'} ${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r).toFixed(2)} `;
  }
  return d + 'Z';
}

export const Lulu: React.FC<{ s: LuluState; t: number; id?: string }> = ({ s, t, id = 'lulu' }) => {
  const R = s.R;
  const lit = litFraction(s.phase);
  const glow = (s.glow ?? 1) * (0.25 + 0.75 * lit);
  const sh = shadowPath(s.phase, R);
  return (
    <g transform={`translate(${s.x} ${s.y}) rotate(${((s.rot ?? 0) * 180) / Math.PI}) scale(${s.sx ?? 1} ${s.sy ?? 1})`} opacity={s.opacity ?? 1}>
      <defs>
        <radialGradient id={`halo${id}`}>
          <stop offset="55%" stopColor="#fff3b0" stopOpacity={0.55} />
          <stop offset="100%" stopColor="#fff3b0" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`back${id}`}>
          <stop offset="80%" stopColor="#ffcf5a" stopOpacity={0} />
          <stop offset="90%" stopColor="#ffd86e" stopOpacity={0.9} />
          <stop offset="100%" stopColor="#ffb02e" stopOpacity={0} />
        </radialGradient>
        <clipPath id={`disk${id}`}><circle r={R} /></clipPath>
        <filter id={`soft${id}`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={R * 0.035} /></filter>
      </defs>
      <circle r={R * 1.55} fill={`url(#halo${id})`} opacity={glow} />
      {(s.backlight ?? 0) > 0 && <circle r={R * 1.12} fill={`url(#back${id})`} opacity={s.backlight} />}
      <LuluBody s={s} id={id} />
      {sh && (
        <g clipPath={`url(#disk${id})`}>
          <path d={sh} fill="#17113f" opacity={0.86} filter={`url(#soft${id})`} />
        </g>
      )}
      {/* faint rim so the dark limb still reads as a ball */}
      <circle r={R} fill="none" stroke="#9d93ff" strokeWidth={0.02 * R} opacity={0.35 * (1 - lit)} />
      {(s.eyeGlow ?? 0) > 0.01 && (
        <g opacity={s.eyeGlow}>
          <Eye x={-0.28 * R} R={R} open={s.open ?? 1} look={s.look ?? [0, 0]} glow />
          <Eye x={0.28 * R} R={R} open={s.open ?? 1} look={s.look ?? [0, 0]} glow />
        </g>
      )}
      {(s.cap ?? true) && <g opacity={0.45 + 0.55 * Math.max(lit, s.eyeGlow ?? 0)}><NightCap R={R} t={t} /></g>}
    </g>
  );
};

/** Small faceless phase icon (for labels and the phase strip). */
export const PhaseIcon: React.FC<{ x: number; y: number; R: number; phase: number; hi?: number; id: string }> = ({ x, y, R, phase, hi = 0, id }) => (
  <g transform={`translate(${x} ${y}) scale(${1 + 0.18 * hi})`}>
    <defs>
      <clipPath id={`pi${id}`}><circle r={R} /></clipPath>
      <radialGradient id={`pg${id}`} cx="40%" cy="35%" r="75%"><stop offset="0%" stopColor="#fffdf0" /><stop offset="100%" stopColor="#f0cf70" /></radialGradient>
    </defs>
    {hi > 0 && <circle r={R * 1.5} fill="#fff3a0" opacity={0.3 * hi} />}
    <circle r={R} fill={`url(#pg${id})`} />
    <circle cx={-0.35 * R} cy={-0.3 * R} r={0.16 * R} fill="#e8c56a" opacity={0.6} />
    <circle cx={0.3 * R} cy={0.35 * R} r={0.12 * R} fill="#e8c56a" opacity={0.6} />
    <g clipPath={`url(#pi${id})`}><path d={shadowPath(phase, R)} fill="#1d1650" opacity={0.92} /></g>
    <circle r={R} fill="none" stroke={hi > 0 ? '#ffe680' : '#8f86e8'} strokeWidth={Math.max(2, R * 0.06)} />
  </g>
);

export const Sun: React.FC<{ x: number; y: number; R: number; t: number; talk?: number; wave?: number; shine?: number }> = ({ x, y, R, t, talk = 0, wave = 0, shine = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    <defs>
      <radialGradient id="sunhalo"><stop offset="40%" stopColor="#ffd84a" stopOpacity={0.6} /><stop offset="100%" stopColor="#ff9a2e" stopOpacity={0} /></radialGradient>
      <radialGradient id="sunbody" cx="38%" cy="32%" r="75%"><stop offset="0%" stopColor="#fff7b0" /><stop offset="60%" stopColor="#ffd23a" /><stop offset="100%" stopColor="#ff9f1c" /></radialGradient>
    </defs>
    <circle r={R * (2 + 0.3 * shine)} fill="url(#sunhalo)" />
    <g transform={`rotate(${t * 12})`}>
      {Array.from({ length: 12 }, (_, k) => (
        <path key={k} transform={`rotate(${k * 30})`} d={`M ${-0.16 * R} ${-1.05 * R} Q 0 ${-(1.5 + 0.08 * Math.sin(t * 4 + k)) * R} ${0.16 * R} ${-1.05 * R} Z`} fill={k % 2 ? '#ffb52e' : '#ffd84a'} />
      ))}
    </g>
    <circle r={R} fill="url(#sunbody)" stroke="#f08c1a" strokeWidth={0.02 * R} />
    <path d={`M ${-0.42 * R} ${-0.08 * R} Q ${-0.28 * R} ${-0.24 * R} ${-0.14 * R} ${-0.08 * R}`} stroke="#7a3b12" strokeWidth={0.05 * R} fill="none" strokeLinecap="round" />
    <path d={`M ${0.14 * R} ${-0.08 * R} Q ${0.28 * R} ${-0.24 * R} ${0.42 * R} ${-0.08 * R}`} stroke="#7a3b12" strokeWidth={0.05 * R} fill="none" strokeLinecap="round" />
    <ellipse cx={-0.5 * R} cy={0.17 * R} rx={0.13 * R} ry={0.08 * R} fill="#ff7a5a" opacity={0.55} />
    <ellipse cx={0.5 * R} cy={0.17 * R} rx={0.13 * R} ry={0.08 * R} fill="#ff7a5a" opacity={0.55} />
    {talk > 0.05 ? <ellipse cy={0.3 * R} rx={0.15 * R} ry={(0.05 + 0.15 * talk) * R} fill="#8a2c1c" /> : <path d={`M ${-0.22 * R} ${0.22 * R} Q 0 ${0.48 * R} ${0.22 * R} ${0.22 * R}`} fill="#8a2c1c" />}
    {wave > 0 && (
      <g transform={`translate(${0.95 * R} ${0.1 * R}) rotate(${-30 + Math.sin(t * 9) * 25 * wave})`}>
        <path d={`M 0 0 Q ${0.35 * R} ${-0.1 * R} ${0.45 * R} ${-0.45 * R}`} stroke="#ffb52e" strokeWidth={0.12 * R} fill="none" strokeLinecap="round" />
        <circle cx={0.45 * R} cy={-0.5 * R} r={0.1 * R} fill="#ffd23a" stroke="#f08c1a" strokeWidth={0.02 * R} />
      </g>
    )}
  </g>
);

export const Earth: React.FC<{ x: number; y: number; R: number; t: number; talk?: number; wow?: number; wave?: number }> = ({ x, y, R, t, talk = 0, wow = 0, wave = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    <defs>
      <radialGradient id="earthbody" cx="38%" cy="32%" r="75%"><stop offset="0%" stopColor="#8fd8ff" /><stop offset="70%" stopColor="#3aa0ff" /><stop offset="100%" stopColor="#2270d8" /></radialGradient>
      <clipPath id="earthclip"><circle r={R} /></clipPath>
    </defs>
    <circle r={R * 1.25} fill="#7fd0ff" opacity={0.25} />
    <circle r={R} fill="url(#earthbody)" stroke="#1d5fb8" strokeWidth={0.025 * R} />
    <g clipPath="url(#earthclip)">
      <g transform={`translate(${((t * 18) % (2.4 * R)) - 1.2 * R} 0)`}>
        {[-2.4, 0].map((o) => (
          <g key={o} transform={`translate(${o * R} 0)`}>
            <path d={`M ${-0.9 * R} ${-0.5 * R} q ${0.3 * R} ${-0.3 * R} ${0.6 * R} ${-0.1 * R} q ${0.2 * R} ${0.3 * R} ${-0.1 * R} ${0.5 * R} q ${-0.3 * R} ${0.1 * R} ${-0.5 * R} ${-0.4 * R} Z`} fill="#5fd17a" />
            <path d={`M ${0.3 * R} ${0.35 * R} q ${0.4 * R} ${-0.2 * R} ${0.7 * R} ${0.1 * R} q ${-0.1 * R} ${0.4 * R} ${-0.5 * R} ${0.4 * R} q ${-0.3 * R} ${-0.2 * R} ${-0.2 * R} ${-0.5 * R} Z`} fill="#5fd17a" />
            <path d={`M ${0.6 * R} ${-0.8 * R} q ${0.3 * R} ${0.1 * R} ${0.4 * R} ${0.4 * R} q ${-0.3 * R} ${0.1 * R} ${-0.5 * R} ${-0.2 * R} Z`} fill="#7fe08a" />
          </g>
        ))}
      </g>
      <ellipse cx={-0.2 * R} cy={-0.62 * R} rx={0.3 * R} ry={0.07 * R} fill="#ffffff" opacity={0.8} />
    </g>
    {[-0.3, 0.3].map((ex) => (
      <g key={ex}>
        <ellipse cx={ex * R} cy={-0.05 * R} rx={0.13 * R} ry={(0.16 + 0.05 * wow) * R} fill="#fff" stroke="#173a7a" strokeWidth={0.02 * R} />
        <circle cx={ex * R} cy={-0.02 * R} r={0.08 * R} fill="#173a7a" />
        <circle cx={ex * R - 0.03 * R} cy={-0.07 * R} r={0.03 * R} fill="#fff" />
      </g>
    ))}
    {talk > 0.05 || wow > 0.3 ? (
      <ellipse cy={0.34 * R} rx={0.11 * R} ry={(0.05 + 0.12 * Math.max(talk, wow)) * R} fill="#6a1f3a" stroke="#173a7a" strokeWidth={0.02 * R} />
    ) : (
      <path d={`M ${-0.15 * R} ${0.28 * R} Q 0 ${0.44 * R} ${0.15 * R} ${0.28 * R}`} stroke="#173a7a" strokeWidth={0.035 * R} fill="none" strokeLinecap="round" />
    )}
    {wave > 0 && (
      <g transform={`translate(${-0.95 * R} ${0.1 * R}) rotate(${30 - Math.sin(t * 9) * 25 * wave})`}>
        <path d={`M 0 0 Q ${-0.35 * R} ${-0.1 * R} ${-0.45 * R} ${-0.45 * R}`} stroke="#5fd17a" strokeWidth={0.12 * R} fill="none" strokeLinecap="round" />
        <circle cx={-0.45 * R} cy={-0.5 * R} r={0.1 * R} fill="#7fe08a" stroke="#2f9e4f" strokeWidth={0.02 * R} />
      </g>
    )}
  </g>
);

export const Banana: React.FC<{ x: number; y: number; s: number; rot: number; wink: number }> = ({ x, y, s, rot, wink }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M -120 -150 Q -175 40 -20 140 Q 70 175 120 120 Q 20 120 -40 40 Q -95 -50 -80 -150 Z" fill="#ffe14d" stroke="#c99a12" strokeWidth={6} strokeLinejoin="round" />
    <path d="M -100 -120 Q -130 40 -10 120" stroke="#fff3a0" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.8} />
    <path d="M -120 -150 L -112 -185 L -86 -182 L -80 -150 Z" fill="#7a5a1a" />
    <circle cx={118} cy={122} r={9} fill="#7a5a1a" />
    <ellipse cx={-62} cy={-10} rx={16} ry={20} fill="#fff" stroke="#3a2558" strokeWidth={4} />
    <circle cx={-58} cy={-6} r={9} fill="#3a2558" />
    {wink > 0.5 ? (
      <path d="M -40 40 Q -22 52 -4 40" stroke="#3a2558" strokeWidth={6} fill="none" strokeLinecap="round" />
    ) : (
      <g><ellipse cx={-22} cy={44} rx={16} ry={20} fill="#fff" stroke="#3a2558" strokeWidth={4} /><circle cx={-18} cy={48} r={9} fill="#3a2558" /></g>
    )}
    <path d="M -78 50 Q -58 80 -30 78" stroke="#3a2558" strokeWidth={6} fill="none" strokeLinecap="round" />
  </g>
);

export const Cloud: React.FC<{ x: number; y: number; w: number; opacity?: number }> = ({ x, y, w, opacity = 1 }) => (
  <g transform={`translate(${x} ${y})`} opacity={opacity}>
    {[[-0.35, 0.05, 0.22], [-0.1, -0.08, 0.28], [0.2, -0.02, 0.25], [0.4, 0.08, 0.18], [0, 0.12, 0.3]].map(([cx, cy, r], k) => (
      <circle key={k} cx={cx * w} cy={cy * w} r={r * w} fill={k === 4 ? '#e6defe' : '#f7f3ff'} />
    ))}
  </g>
);
