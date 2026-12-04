// Shot list for "The Eight Planets Dance!": each scene is a pure function of song time → SVG,
// laid out for either 16:9 (1920×1080) or 9:16 (1080×1920).
import React from 'react';
import { Easing } from 'remotion';
import {
  Astronaut, AstroProps, Background, Burst, Confetti, Heart, Hill, KIDS, Kind, LEAD, NAME, Note, ORDER, Orbit, PAL, Planet, PlanetProps, Rocket, SKIES, Sky, Sparkle,
} from './Art';
import { BEAT, back, beatAt, hits, L as line, le, ls, mix, outC, prog, pulse, rnd, since, singing, sway, tl, win, ws, wt } from './timeline';

// ---------------------------------------------------------------- layout
export type Lay = { W: number; H: number; P: boolean; cx: number; cy: number; top: number; bot: number };
export const lay = (W: number, H: number): Lay =>
  H > W ? { W, H, P: true, cx: W / 2, cy: 820, top: 170, bot: 1450 } : { W, H, P: false, cx: W / 2, cy: 430, top: 20, bot: 860 };

/** Positions for n characters in a line-up: one row in 16:9, two rows in 9:16 when n > 3. */
function row(L: Lay, n: number, i: number) {
  if (!L.P || n <= 3) {
    const span = L.P ? L.W - 120 : L.W - 200;
    const gap = span / n;
    return { x: L.cx - span / 2 + gap * (i + 0.5), y: L.cy + (L.P ? 0 : 20), r: Math.min(L.P ? 160 : 150, gap / 3.2) };
  }
  const per = Math.ceil(n / 2);
  const r0 = Math.floor(i / per), c = i % per;
  const gap = (L.W - 80) / per;
  return { x: 40 + gap * (c + 0.5), y: L.cy + (r0 - 0.5) * 400, r: Math.min(100, gap / 3.1) };
}
const SIZE: Record<Kind, number> = { mercury: 0.72, venus: 0.92, earth: 0.95, mars: 0.82, jupiter: 1.3, saturn: 1.1, uranus: 1.0, neptune: 1.0, sun: 1.5 };

// ---------------------------------------------------------------- moves (all keyed to the 126 BPM grid)
type Move = Partial<PlanetProps>;
const bob = (t: number, amp = 16): Move => ({ y: -amp * pulse(t), sy: 1 + 0.05 * pulse(t), sx: 1 - 0.03 * pulse(t) });
const groove = (t: number, k: number, style: 'sway' | 'cheer' | 'wave' | 'hop' | 'clap' | 'stomp' | 'jump' | 'spin'): Move => {
  const s = sway(t + k * 0.12);
  switch (style) {
    case 'cheer': return { armL: 150 + 22 * Math.sin(t * 9 + k), armR: 150 + 22 * Math.sin(t * 9 + k + 1.6), rot: 6 * s, legL: 10 * s, legR: -10 * s };
    case 'wave': return { armL: 35, armR: 150 + 28 * Math.sin(t * 11 + k), rot: 5 * s };
    case 'hop': return { armL: 120, armR: 120, legL: 25 * pulse(t), legR: 25 * pulse(t) };
    case 'spin': return { armL: 95, armR: 95, legL: 15, legR: 15 };
    default: return { armL: 55 + 35 * s, armR: 55 - 35 * s, rot: 9 * s, legL: 14 * Math.max(0, s), legR: 14 * Math.max(0, -s) };
  }
};
const kidGroove = (t: number, k: number, style: 'sway' | 'cheer' | 'wave' = 'sway'): Partial<AstroProps> => {
  const s = sway(t + k * 0.12);
  if (style === 'cheer') return { armL: 155 + 18 * Math.sin(t * 9 + k), armR: 155 + 18 * Math.sin(t * 9 + k + 1.6), rot: 4 * s, legL: 8 * s, legR: -8 * s };
  if (style === 'wave') return { armL: 20, armR: 145 + 30 * Math.sin(t * 11 + k), rot: 3 * s };
  return { armL: 40 + 30 * s, armR: 40 - 30 * s, rot: 5 * s, legL: 10 * Math.max(0, s), legR: 10 * Math.max(0, -s) };
};

const PL = (kind: Kind, x: number, y: number, r: number, t: number, m: Move = {}) => {
  const { y: dy = 0, ...rest } = m;
  return <Planet key={`${kind}${x | 0}`} kind={kind} x={x} y={y + dy} r={r} t={t} seed={ORDER.indexOf(kind) + 2} spin={t * 0.15} {...rest} />;
};
const AS = (key: string, p: AstroProps) => <Astronaut key={key} {...p} />;

/** The lead singer, small, in a corner: sings every lead line. */
const Singer = (L: Lay, t: number, extra: Partial<AstroProps> = {}) => {
  const talk = singing('lead', t);
  const s = sway(t);
  return AS('lead', {
    x: L.P ? 150 : 170, y: L.P ? L.bot - 10 : L.bot - 20, s: L.P ? 0.85 : 0.95, kid: LEAD, t, talk, mic: true,
    armL: 30 + 20 * s, armR: 125, rot: 4 * s, face: 'smile', ...extra,
  });
};
/** The kids' chorus line, three astronauts. */
const Chorus = (L: Lay, t: number, at: { x: number; y: number; s: number; gap: number }, move: (k: number) => Partial<AstroProps>) =>
  KIDS.map((kid, k) => AS(`kid${k}`, { x: at.x + (k - 1) * at.gap, y: at.y, s: at.s, kid, t, seed: k + 5, talk: singing('kids', t), ...move(k) }));

// ---------------------------------------------------------------- text props
export const Label: React.FC<{ x: number; y: number; text: string; color: string; size?: number; pop?: number; rot?: number }> = ({ x, y, text, color, size = 70, pop = 1, rot = 0 }) => {
  if (pop <= 0.001) return null;
  const w = text.length * size * 0.56 + size * 0.9;
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${pop})`}>
      <rect x={-w / 2} y={-size * 0.78} width={w} height={size * 1.4} rx={size * 0.7} fill={color} />
      <rect x={-w / 2} y={size * 0.42} width={w} height={size * 0.2} rx={size * 0.1} fill="#000" opacity={0.12} />
      <text x={0} y={size * 0.2} textAnchor="middle" fontSize={size} fontWeight={700} fill="#ffffff" stroke="#2a1f4a" strokeWidth={size * 0.14} paintOrder="stroke" style={{ fontFamily: 'Fredoka' }}>{text}</text>
    </g>
  );
};
export const Big: React.FC<{ x: number; y: number; text: string; size: number; color?: string; pop?: number; rot?: number; opacity?: number }> = ({ x, y, text, size, color = '#ffe066', pop = 1, rot = 0, opacity = 1 }) =>
  pop <= 0.001 ? null : (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${pop})`} opacity={opacity}>
      <text x={0} y={size * 0.12} textAnchor="middle" fontSize={size} fontWeight={700} fill="#2a1f4a" opacity={0.35} style={{ fontFamily: 'Fredoka' }} transform={`translate(0,${size * 0.08})`}>{text}</text>
      <text x={0} y={size * 0.12} textAnchor="middle" fontSize={size} fontWeight={700} fill={color} stroke="#2a1f4a" strokeWidth={size * 0.12} paintOrder="stroke" style={{ fontFamily: 'Fredoka' }}>{text}</text>
    </g>
  );
/** Pop scale for something appearing at time a (and leaving at b). */
const popAt = (t: number, a: number, b = 1e9) => prog(t, a - 0.05, a + 0.3, back) * (1 - prog(t, b - 0.2, b));

/** Camera: zoom z about the focus point (fx, fy), which lands on screen point (sx, sy). */
const Cam: React.FC<{ L: Lay; z: number; fx: number; fy: number; sx?: number; sy?: number; children: React.ReactNode }> = ({ L, z, fx, fy, sx, sy, children }) => (
  <g transform={`translate(${sx ?? L.W / 2},${sy ?? L.H / 2}) scale(${z}) translate(${-fx},${-fy})`}>{children}</g>
);
const BG = (L: Lay, sky: Sky, t: number, o: { drift?: number; streak?: number } = {}) => <Background W={L.W} H={L.H} sky={sky} t={t} {...o} />;

// ---------------------------------------------------------------- scenes
export type Shot = { id: string; name: string; from: number; to: number; draw: (t: number, L: Lay) => React.ReactNode };

/** Intro on the launch pad: hello, hands up, clap, stomp, tap. */
const launchPad = (t: number, L: Lay) => {
  const groundY = L.P ? 1130 : 760;
  const claps = wt(4, /clap/i);
  const stomps = [ws(5, 0), ws(5, 2)];
  const taps = wt(6, /tap/i);
  const rx = L.P ? 860 : 1480;
  const kidsX = L.P ? 620 : 900;
  const handsUp = win(t, ls(3), ls(4) - 0.1, 0.15);
  const ready = win(t, ls(1), le(1) + 0.3, 0.15);
  const clapH = hits(t, claps, 0.22);
  const stompH = hits(t, stomps, 0.3);
  const tapH = hits(t, taps, 0.3);
  const shake = stompH * 8 * Math.sin(t * 60);
  const pose = (k: number): Partial<AstroProps> => {
    const g = kidGroove(t, k);
    if (t >= ls(3) - 0.1 && t < ls(4) - 0.1) return { ...g, armL: mix(g.armL!, 165, handsUp), armR: mix(g.armR!, 165, handsUp) };
    if (t >= ls(4) - 0.15 && t < ls(5) - 0.1) return { armL: mix(95, 60, clapH), armR: mix(95, 60, clapH), rot: 0, face: 'grin' };
    if (t >= ls(5) - 0.1 && t < ls(6) - 0.1) return { legL: stompH * 40 * (k % 2 ? 1 : 0), legR: stompH * 40 * (k % 2 ? 0 : 1), armL: 60, armR: 60, face: 'grin' };
    if (t >= ls(6) - 0.1 && t < ls(7)) return { legR: tapH * 45, armL: 30, armR: 30 };
    if (t < ls(1)) return { armL: 20, armR: 150 + 25 * Math.sin(t * 10 + k) };
    if (ready > 0) return { armL: 160, armR: 160, face: 'grin' };
    return g;
  };
  const lift = since(t, [ws(5, 0)]) < 0.3 ? 0 : 0;
  // camera: wide → closer on the kids for the actions → wide for countdown
  const zw = win(t, ls(3), ls(7) - 0.2, 0.4);
  const z = L.P ? 1 : mix(1, 1.3, zw);
  return (
    <g transform={`translate(${shake},0)`}>
      {BG(L, SKIES.night, t)}
      <Planet kind="sun" x={L.P ? 900 : 1700} y={L.P ? 330 : 190} r={L.P ? 80 : 90} t={t} limbs={false} face="happy" />
      <Planet kind="saturn" x={L.P ? 170 : 300} y={L.P ? 360 : 180} r={46} t={t} limbs={false} face="smile" />
      <Cam L={L} z={z} fx={L.W / 2 + (L.P ? 0 : 60 * zw)} fy={L.H / 2 + (L.P ? 0 : 60 * zw)}>
        <Hill W={L.W} y={groundY} />
        <rect x={rx - 120} y={groundY - 30} width={240} height={34} rx={12} fill="#4a3d8e" />
        <rect x={rx - 100} y={groundY - 330} width={18} height={300} fill="#8a7fd0" />
        <Rocket x={rx} y={groundY - 160} s={L.P ? 0.8 : 1} t={t} flame={0} />
        {Chorus(L, t, { x: kidsX, y: groundY + (L.P ? 290 : 10) - lift, s: L.P ? 1.12 : 0.95, gap: L.P ? 215 : 240 }, pose)}
        {AS('lead', { x: L.P ? 175 : 400, y: groundY + (L.P ? 290 : 0), s: L.P ? 1.2 : 1.05, kid: LEAD, t, talk: singing('lead', t), mic: true, ...pose(3), armR: 125 })}
        {claps.map((c, i) => <Burst key={i} x={kidsX + (i - 1) * (L.P ? 215 : 240)} y={groundY - 170 + (L.P ? 290 : 0)} age={t - c} color="#ffe066" spread={120} count={10} seed={i * 9} />)}
        {taps.map((c, i) => <Burst key={`t${i}`} x={kidsX + 80} y={groundY + (L.P ? 300 : 10)} age={t - c} color="#7fe0ff" spread={70} count={8} seed={i * 5} size={12} />)}
      </Cam>
      {Title(L, t)}
    </g>
  );
};
/** Title lock-up for the first bars. */
const Title = (L: Lay, t: number) => {
  const p = prog(t, 0.05, 0.7, back);
  const out = prog(t, 5.2, 5.6);
  if (out >= 1) return null;
  const y = L.P ? 380 : 190;
  const size = L.P ? 112 : 120;
  const words = L.P ? ['THE EIGHT', 'PLANETS', 'DANCE!'] : ['THE EIGHT PLANETS', 'DANCE!'];
  return (
    <g opacity={1 - out} transform={`translate(0,${-out * 80})`}>
      {words.map((w, i) => (
        <Big key={i} x={L.cx} y={y + i * size * 1.02} text={w} size={size} color={['#ffe066', '#7fe0ff', '#ff7ab8'][i % 3]}
          pop={prog(t, 0.05 + i * 0.2, 0.55 + i * 0.2, back) * (1 + 0.04 * pulse(t))} rot={Math.sin(t * 3 + i) * 2} />
      ))}
      <Sparkle x={L.cx - (L.P ? 380 : 700)} y={y - 30} r={36 * p} rot={t * 90} />
      <Sparkle x={L.cx + (L.P ? 380 : 700)} y={y + 50} r={30 * p} rot={-t * 90} color="#ff9ad0" />
    </g>
  );
};

const countdown = (t: number, L: Lay) => {
  const groundY = L.P ? 1240 : 760;
  const nums = [ws(7, 0), ws(7, 1), ws(7, 2)];
  const blast = ws(8, 0);
  const up = prog(t, blast, blast + 1.1, Easing.in(Easing.quad));
  const rumble = t < blast ? 3 * Math.sin(t * 70) * prog(t, nums[0], nums[2]) : 0;
  const rx = L.P ? 540 : 960;
  const ry = groundY - 160 - up * (L.P ? 1500 : 1100);
  const camY = mix(L.H / 2, L.H / 2 - (L.P ? 500 : 350), prog(t, blast + 0.2, blast + 1.0));
  return (
    <g>
      {BG(L, SKIES.night, t, { streak: prog(t, blast + 0.5, blast + 1.0) * 0.6 })}
      <Cam L={L} z={1} fx={L.W / 2} fy={camY}>
        <Hill W={L.W} y={groundY} />
        <rect x={rx - 120} y={groundY - 30} width={240} height={34} rx={12} fill="#4a3d8e" />
        {Array.from({ length: 9 }, (_, i) => {
          const a = prog(t, blast - 0.2, blast + 1.4, outC);
          const sx = rx + (i - 4) * 60 * (0.5 + a * 2.2);
          return a > 0 ? <circle key={i} cx={sx} cy={groundY - 20 - rnd(i) * 40 * a} r={(50 + rnd(i * 3) * 40) * Math.min(1, a * 3) * (1 - a * 0.4)} fill={i % 2 ? '#e8e3ff' : '#ffffff'} opacity={1 - a * 0.7} /> : null;
        })}
        <Rocket x={rx + rumble} y={ry} s={L.P ? 1.15 : 1.1} t={t} flame={t >= nums[0] ? (t < blast ? 0.3 : 1) : 0} />
        {KIDS.map((kid, k) => AS(`ck${k}`, { x: rx + (k - 1) * (L.P ? 300 : 420) + (k === 1 ? (L.P ? 0 : 0) : 0), y: groundY + (k === 1 ? 160 : 20), s: 0.7, kid, t, seed: k, opacity: k === 1 ? 0 : 1, armL: 160, armR: 160, face: t > blast ? 'grin' : 'wow', talk: singing('kids', t) }))}
      </Cam>
      {nums.map((s, i) => (
        <Big key={i} x={L.cx} y={L.P ? 560 : 330} text={String(3 - i)} size={L.P ? 360 : 330} color={['#ff7ab8', '#ffe066', '#7fe0ff'][i]}
          pop={popAt(t, s, i < 2 ? nums[i + 1] : blast)} rot={(i - 1) * 6} />
      ))}
      <Big x={L.cx} y={L.P ? 600 : 360} text="BLAST OFF!" size={L.P ? 150 : 190} color="#ffb02e" pop={popAt(t, blast, blast + 1.15) * (1 + 0.05 * pulse(t))} rot={-4} />
    </g>
  );
};

const flying = (t: number, L: Lay) => {
  const s0 = le(8);
  const p = prog(t, s0, ls(9), Easing.inOut(Easing.sin));
  return (
    <g>
      {BG(L, SKIES.dusk, t, { drift: 40 })}
      <Planet kind="sun" x={mix(L.W + 300, L.W * 0.82, p)} y={L.P ? 500 : 330} r={L.P ? 160 : 190} t={t} limbs={false} face="happy" />
      <Rocket x={mix(L.W * 0.25, L.W * 0.4, p) + Math.sin(t * 5) * 10} y={L.cy + (L.P ? 200 : 60) + Math.sin(t * 3) * 20} s={L.P ? 0.9 : 0.8} rot={60} t={t} flame={1} />
    </g>
  );
};

/** A verse spotlight on one planet; extra() adds that planet's gag. */
const spot = (kind: Kind, a: number, b: number, sky: Sky, extra: (t: number, L: Lay, at: { x: number; y: number; r: number }) => { m?: Move; under?: React.ReactNode; over?: React.ReactNode; z?: number }) =>
  (t: number, L: Lay) => {
    const at = { x: L.P ? L.cx : L.cx + 150, y: L.P ? 700 : 420, r: (L.P ? 260 : 240) * Math.min(1.12, SIZE[kind] * 1.05 + 0.1) };
    const enter = prog(t, a - 0.25, a + 0.35, back);
    const e = extra(t, L, at);
    const nameT = ws(tl.lines.findIndex((l) => l.start >= a - 0.3), 0);
    const z = e.z ?? 1;
    return (
      <g>
        {BG(L, sky, t)}
        <Cam L={L} z={z} fx={at.x} fy={at.y} sx={at.x} sy={at.y}>
          {e.under}
          {PL(kind, at.x, at.y, at.r * enter, t, { ...groove(t, 0, 'sway'), ...bob(t, 14), face: 'grin', ...e.m })}
          {e.over}
        </Cam>
        <Label x={at.x} y={L.P ? 230 : 70} text={NAME[kind]} color={PAL[kind].label} size={L.P ? 90 : 78} pop={popAt(t, nameT, b + 0.1) * (1 + 0.06 * pulse(t))} rot={Math.sin(t * 2) * 3} />
        {Singer(L, t)}
      </g>
    );
  };

const mercury = spot('mercury', ls(9), le(10), SKIES.warm, (t, L, at) => {
  const loop = t * 3.2;
  const sunX = L.P ? L.cx : 330, sunY = L.P ? 1120 : 300;
  const near = prog(t, ls(10), ls(10) + 0.5);
  const ox = mix(at.x, sunX + Math.cos(loop) * (L.P ? 360 : 420), near), oy = mix(at.y, sunY + Math.sin(loop) * (L.P ? 150 : 180), near);
  const small = hits(t, wt(9, /small/i), 0.5);
  return {
    under: (
      <>
        <Planet kind="sun" x={sunX} y={sunY} r={L.P ? 150 : 140} t={t} limbs={false} face="happy" opacity={prog(t, ls(9), ls(9) + 0.6)} />
        {near > 0 && <Orbit cx={sunX} cy={sunY} rx={L.P ? 360 : 420} ry={L.P ? 150 : 180} opacity={0.5 * near} />}
        {[1, 2, 3].map((k) => <line key={k} x1={ox - Math.cos(loop) * 0} y1={oy - 40 + k * 25} x2={ox - (120 + k * 30)} y2={oy - 40 + k * 25} stroke="#fff6c2" strokeWidth={8} strokeLinecap="round" opacity={0.6 * (t > wt(9, /fast/i)[0] ? 1 : 0)} transform={`rotate(${near * ((loop * 180) / Math.PI + 90)} ${ox} ${oy})`} />)}
      </>
    ),
    m: { x: ox, y: oy - at.y, r: at.r * mix(1, 0.45, near) * (1 - 0.18 * small), legL: 40 * Math.sin(t * 22), legR: -40 * Math.sin(t * 22), armL: 100, armR: 100, face: near > 0.5 ? 'grin' : 'wow' } as Move,
  };
});
const venus = spot('venus', ls(11), le(12), SKIES.gold, (t, L, at) => {
  const shine = prog(t, ls(12), ls(12) + 0.6);
  return {
    under: (
      <>
        {[0, 1, 2].map((k) => <circle key={k} cx={at.x} cy={at.y} r={at.r * (1.25 + 0.18 * k + 0.05 * Math.sin(t * 4 + k))} fill="none" stroke="#ffcf6e" strokeWidth={10} opacity={0.35 - k * 0.08} />)}
        {shine > 0 && Array.from({ length: 8 }, (_, k) => {
          const a = (k / 8) * Math.PI * 2 + t * 0.6;
          return <Sparkle key={k} x={at.x + Math.cos(a) * at.r * 1.7} y={at.y + Math.sin(a) * at.r * 1.5} r={30 * shine * (0.7 + 0.3 * Math.sin(t * 6 + k))} rot={t * 60} />;
        })}
      </>
    ),
    m: { glow: 0.6 + 0.4 * shine, face: t > wt(11, /hot/i)[0] && t < ls(12) ? 'wow' : 'grin', armL: t > ls(12) ? 160 : 55, armR: t > ls(12) ? 160 : 55 } as Move,
  };
});
const earth = spot('earth', ls(13), le(14), SKIES.teal, (t, L, at) => {
  const home = prog(t, wt(13, /home/i)[0], wt(13, /home/i)[0] + 0.4, back);
  const land = prog(t, wt(14, /land/i)[0], wt(14, /land/i)[0] + 0.5);
  return {
    over: (
      <>
        {Array.from({ length: 6 }, (_, k) => {
          const age = (t - ls(13) - k * 0.3) % 2.2;
          return age > 0 ? <Heart key={k} x={at.x + (rnd(k) - 0.5) * at.r * 2.6} y={at.y - at.r * 0.6 - age * 160} s={26 + rnd(k * 3) * 20} opacity={home * (1 - age / 2.2)} rot={Math.sin(age * 4) * 20} /> : null;
        })}
        {land > 0 && [-1, 1].map((s) => (
          <g key={s} transform={`translate(${at.x + s * at.r * 1.45},${at.y + at.r * 0.55}) scale(${land})`}>
            <path d="M-60,30 Q-30,0 0,30 T60,30" stroke="#7fe0ff" strokeWidth={16} fill="none" strokeLinecap="round" transform={`translate(${Math.sin(t * 3) * 10},0)`} />
            <rect x={-8} y={-60} width={16} height={60} fill="#8a5a3a" />
            <circle cx={0} cy={-70} r={38} fill="#6fd66b" />
          </g>
        ))}
      </>
    ),
    m: { armL: t > ws(14, 5) ? 150 : 55, armR: t > ws(14, 5) ? 150 : 55, face: t > ws(14, 5) ? 'happy' : 'grin' } as Move,
  };
});
const mars = spot('mars', ls(15), le(16), SKIES.dusk, (t, L, at) => {
  const go = ls(16);
  const land = prog(t, go - 0.4, go + 0.4, back);
  const fx = at.x + at.r * 0.25, fy = at.y - at.r * 0.98;
  return {
    z: mix(1, 0.85, prog(t, go - 0.3, go + 0.4)),
    over: land > 0 && (
      <g>
        {AS('explorer', { x: fx, y: fy, s: 0.8 * land, kid: LEAD, t, talk: singing('lead', t), armL: 20, armR: 140 + 15 * Math.sin(t * 9), face: 'grin' })}
        <g transform={`translate(${fx - 70},${fy}) scale(${land})`}>
          <rect x={-4} y={-150} width={8} height={150} fill="#e8e3ff" />
          <path d={`M4,-150 L${70 + Math.sin(t * 8) * 6},-128 L4,-104Z`} fill="#ffe066" />
        </g>
        <Burst x={fx} y={fy - 60} age={t - go} spread={200} />
      </g>
    ),
    m: { face: t >= ws(16, 3) ? 'wow' : 'grin' } as Move,
  };
});

/** Pre-chorus: the four inner planets line up; wave, touch toes; count 1-2-3 for the hidden four. */
const preChorus = (t: number, L: Lay) => {
  const four: Kind[] = ['mercury', 'venus', 'earth', 'mars'];
  const outer: Kind[] = ['jupiter', 'saturn', 'uranus', 'neptune'];
  const waveT = ws(18, 0), toeT = wt(18, /touch/i)[0];
  const toes = win(t, toeT, ls(19) - 0.05, 0.15);
  const counting = t >= ls(19) - 0.3;
  const nums = wt(21, /one|two|three/i);
  const reveal = prog(t, le(21), ls(22) - 0.1);
  const stageY = L.P ? (counting ? 1080 : 760) : counting ? 600 : 430;
  return (
    <g>
      {BG(L, SKIES.night, t)}
      {counting && outer.map((k, i) => {
        const p = row(L, 4, i);
        const y = L.P ? 450 + (i % 2) * 60 : 230;
        const x = L.P ? 150 + i * 260 : p.x;
        const show = prog(t, ls(19) - 0.2 + i * 0.12, ls(19) + 0.3 + i * 0.12, back);
        return (
          <g key={k} opacity={show}>
            <g opacity={1 - reveal}>
              <circle cx={x} cy={y} r={(L.P ? 85 : 90) * SIZE[k]} fill="#120c33" />
              <text x={x} y={y + 30} textAnchor="middle" fontSize={90} fontWeight={700} fill="#8f7fe0" style={{ fontFamily: 'Fredoka' }}>?</text>
            </g>
            {reveal > 0 && PL(k, x, y, (L.P ? 85 : 90) * SIZE[k] * reveal, t, { ...bob(t), face: 'wow', limbs: true })}
          </g>
        );
      })}
      {four.map((k, i) => {
        const p = row(L, 4, i);
        const inP = prog(t, ls(17) - 0.6 + i * 0.15, ls(17) + i * 0.15, back);
        const r = p.r * (counting ? 0.75 : 1) * mix(0.9, 1.1, SIZE[k] - 0.5);
        const y = counting ? stageY + (L.P ? (i < 2 ? -150 : 150) : 0) : p.y;
        const x = counting && L.P ? L.cx + (i % 2 ? 220 : -220) : p.x;
        let m: Move = { ...groove(t, i, 'sway'), ...bob(t) };
        if (t >= ws(17, 4)) m = { ...m, ...groove(t, i, 'hop') };
        if (t >= waveT - 0.1 && t < toeT) m = { ...m, ...groove(t, i, 'wave'), armL: 150 + 25 * Math.sin(t * 11 + i), armR: 150 + 25 * Math.sin(t * 11 + i + 1) };
        if (toes > 0) m = { ...m, armL: mix(40, 0, toes), armR: mix(40, 0, toes), sy: 1 - 0.18 * toes, rot: 0, y: 30 * toes, legL: 0, legR: 0, face: 'happy' };
        if (counting && t >= nums[0] - 0.1) m = { ...m, ...groove(t, i, 'cheer') };
        return (
          <g key={k} transform={`translate(${(1 - inP) * (i % 2 ? 1 : -1) * 900},0)`}>
            {PL(k, x, y, r, t, { ...m, talk: singing('kids', t) * 0.8 })}
            {!counting && <Label x={x} y={y - r * 1.6} text={NAME[k]} color={PAL[k].label} size={L.P ? 44 : 40} pop={inP} />}
          </g>
        );
      })}
      {nums.map((s, i) => (
        <Big key={i} x={L.cx + (i - 1) * (L.P ? 300 : 420)} y={L.P ? 820 : 420} text={String(i + 1)} size={L.P ? 230 : 260} color={['#ffe066', '#7fe0ff', '#ff7ab8'][i]}
          pop={popAt(t, s, le(21) + 0.4)} rot={(i - 1) * 8} />
      ))}
      {reveal > 0 && outer.map((k, i) => <Burst key={k} x={L.P ? 150 + i * 260 : row(L, 4, i).x} y={L.P ? 450 : 230} age={t - le(21) - 0.1} spread={180} seed={i * 4} />)}
    </g>
  );
};

/** Chorus: line-up dance → orbit the Sun → clap / stomp / jump → "let's have fun!" */
const chorus = (c: number, sky: Sky) => (t: number, L: Lay) => {
  const i0 = c; // index of "Eight planets, dance…" line
  const spinT = ws(i0 + 1, 0), waveT = wt(i0 + 1, /wave/i)[0];
  const orbitT = ls(i0 + 2), clapT = ls(i0 + 4), funT = ls(i0 + 10);
  const dances = wt(i0, /dance/i);
  const orbit = win(t, orbitT - 0.15, clapT - 0.2, 0.3);
  const party = sky === SKIES.party;
  const nodes: { z: number; el: React.ReactNode }[] = [];
  const sunX = L.cx, sunY = L.P ? 780 : 430;
  // action phase (clap/stomp/jump) puts the planets in a row with the kids in front
  const act = t >= clapT - 0.2 && t < funT - 0.1;
  const claps = [...wt(i0 + 4, /clap/i), ...wt(i0 + 5, /clap/i)];
  const stomps = [...wt(i0 + 6, /stomp/i), ...wt(i0 + 7, /stomp/i)];
  const jumps = [...wt(i0 + 8, /jump/i), ...wt(i0 + 9, /jump/i)];
  const clapH = hits(t, claps, 0.25), stompH = hits(t, stomps, 0.3), jumpH = hits(t, jumps, 0.42);
  const actName = t < ls(i0 + 6) - 0.1 ? 'clap' : t < ls(i0 + 8) - 0.1 ? 'stomp' : 'jump';
  ORDER.forEach((k, i) => {
    const p = row(L, 8, i);
    const rr = p.r * (0.85 + 0.3 * (SIZE[k] - 0.7)) * (L.P ? 1 : 1.25);
    let x = p.x, y = p.y + (L.P ? -40 : -90), r = rr, z = 0;
    // orbit position
    if (orbit > 0) {
      const R = L.P ? { rx: 150 + i * 46, ry: (150 + i * 46) * 1.25 } : { rx: 200 + i * 92, ry: (200 + i * 92) * 0.36 };
      const th = (i * 2.4) + (t - orbitT) * (1.6 - i * 0.12);
      const ox = sunX + Math.cos(th) * R.rx, oy = sunY + Math.sin(th) * R.ry;
      x = mix(x, ox, orbit); y = mix(y, oy, orbit); r = mix(r, (L.P ? 48 : 60) * SIZE[k], orbit); z = Math.sin(th) * orbit;
    }
    let m: Move = { ...groove(t, i, 'sway'), ...bob(t, 14) };
    if (t < spinT && t >= dances[0] - 0.1) m = { ...m, ...groove(t, i, 'hop'), y: -40 * hits(t, dances, 0.3) };
    if (t >= spinT - 0.05 && t < waveT) m = { ...m, ...groove(t, i, 'spin'), rot: 360 * prog(t, spinT + i * 0.04, spinT + 0.7 + i * 0.04) };
    if (t >= waveT && t < orbitT) m = { ...m, ...groove(t, i, 'wave') };
    if (orbit > 0.5) m = { ...m, ...groove(t, i, 'cheer') };
    if (act) {
      if (actName === 'clap') m = { ...m, armL: mix(100, 55, clapH), armR: mix(100, 55, clapH), rot: 0, face: 'grin' };
      if (actName === 'stomp') m = { ...m, legL: stompH * 40 * (i % 2), legR: stompH * 40 * ((i + 1) % 2), y: 10 * stompH, sy: 1 - 0.08 * stompH, rot: 0, face: 'grin' };
      if (actName === 'jump') m = { ...m, y: -110 * jumpH, armL: 160, armR: 160, legL: 30 * jumpH, legR: 30 * jumpH, sy: 1 + 0.08 * jumpH, face: 'wow' };
    }
    if (t >= funT - 0.1) m = { ...m, ...groove(t, i, 'cheer'), face: 'grin' };
    nodes.push({ z, el: PL(k, x, y, r, t, { ...m, talk: singing('kids', t) * 0.7 }) });
  });
  nodes.push({ z: 0, el: <Planet key="sun" kind="sun" x={sunX} y={sunY} r={(L.P ? 100 : 95) * orbit} t={t} limbs={false} face="happy" opacity={orbit} /> });
  nodes.sort((a, b) => a.z - b.z);
  const kidsOn = prog(t, clapT - 0.5, clapT) * (1 - prog(t, le(i0 + 10) + 0.2, le(i0 + 10) + 0.6));
  const kidY = L.P ? L.bot + 20 : L.bot + 40;
  const kidPose = (k: number): Partial<AstroProps> => {
    if (actName === 'clap') return { armL: mix(95, 60, clapH), armR: mix(95, 60, clapH), face: 'grin' };
    if (actName === 'stomp') return { legL: stompH * 40 * (k % 2), legR: stompH * 40 * ((k + 1) % 2), face: 'grin', armL: 50, armR: 50 };
    return { y: kidY - 140 * jumpH, armL: 165, armR: 165, face: 'wow' };
  };
  const shake = actName === 'stomp' && act ? stompH * 7 * Math.sin(t * 60) : 0;
  return (
    <g transform={`translate(${shake},0)`}>
      {BG(L, sky, t)}
      {party && Array.from({ length: 6 }, (_, k) => (
        <path key={k} d={`M${L.cx + (k - 2.5) * 260},-20 L${L.cx + (k - 2.5) * 260 + Math.sin(t * 1.5 + k) * 500 - 160},${L.H} L${L.cx + (k - 2.5) * 260 + Math.sin(t * 1.5 + k) * 500 + 160},${L.H}Z`} fill={['#ff7ab8', '#ffe066', '#7fe0ff'][k % 3]} opacity={0.12} />
      ))}
      {orbit > 0.05 && ORDER.map((k, i) => <Orbit key={k} cx={sunX} cy={sunY} rx={L.P ? 150 + i * 46 : 200 + i * 92} ry={L.P ? (150 + i * 46) * 1.25 : (200 + i * 92) * 0.36} opacity={0.35 * orbit} />)}
      {nodes.map((n) => n.el)}
      {kidsOn > 0 && (
        <g opacity={kidsOn} transform={`translate(0,${(1 - kidsOn) * 200})`}>
          {KIDS.map((kid, k) => AS(`ck${k}`, { x: L.cx + (k - 1) * (L.P ? 300 : 360) + (L.P ? 0 : 120), y: kidY, s: L.P ? 0.85 : 0.92, kid, t, seed: k, talk: singing('kids', t), ...kidPose(k) }))}
          {AS('lead', { x: L.P ? 110 : 330, y: kidY, s: L.P ? 0.85 : 0.92, kid: LEAD, t, mic: true, talk: singing('lead', t), ...kidPose(3), armR: 125 })}
        </g>
      )}
      {claps.map((c, i) => <Burst key={`c${i}`} x={L.cx + ((i % 3) - 1) * 300} y={L.P ? 1150 : 600} age={t - c} spread={160} seed={i} />)}
      {jumps.map((c, i) => <Burst key={`j${i}`} x={L.cx + ((i % 3) - 1) * 360} y={L.P ? 650 : 300} age={t - c} spread={180} seed={i + 30} color="#7fe0ff" />)}
      {t >= funT - 0.1 && <Confetti W={L.W} H={L.H} t={t - funT} amount={1} />}
      {t >= funT - 0.1 && <Burst x={L.cx} y={L.cy} age={t - funT} spread={500} count={24} size={26} />}
      {orbit > 0.5 && Array.from({ length: 5 }, (_, k) => {
        const age = (t * 0.4 + k / 5) % 1;
        return <Note key={k} x={80 + rnd(k * 9) * (L.W - 160)} y={L.H * 0.85 - age * L.H * 0.7} s={50} color={['#ffe066', '#ff9ad0', '#7fe0ff'][k % 3]} opacity={Math.sin(age * Math.PI)} rot={Math.sin(t * 3 + k) * 20} double={k % 2 === 0} />;
      })}
    </g>
  );
};

const transitionToOuter = (t: number, L: Lay) => {
  const a = le(32);
  const p = prog(t, a, ls(33), Easing.inOut(Easing.cubic));
  return (
    <g>
      {BG(L, SKIES.deep, t, { drift: 10 + 40 * Math.sin(p * Math.PI) })}
      <Rocket x={mix(-200, L.W + 300, p)} y={L.cy + Math.sin(p * 6) * 60} s={0.7} rot={90} t={t} flame={1} />
      <Big x={L.cx} y={L.cy} text="Let's fly on!" size={L.P ? 110 : 120} color="#7fe0ff" pop={win(t, a + 0.2, ls(33) - 0.2, 0.25)} rot={-3} />
    </g>
  );
};

const jupiter = spot('jupiter', ls(33), le(34), SKIES.warm, (t, L, at) => {
  const big = prog(t, wt(33, /big/i)[0], wt(33, /wide/i)[0] + 0.3, back);
  const cmp = prog(t, wt(34, /biggest/i)[0], wt(34, /biggest/i)[0] + 0.4, back);
  const pride = t >= wt(34, /pride/i)[0] - 0.1;
  return {
    m: { r: at.r * (1 + 0.15 * big), armL: pride ? 15 : 120, armR: pride ? 15 : 120, face: pride ? 'proud' : 'grin', sx: 1 + 0.1 * big - (pride ? 0 : 0), sy: pride ? 1.06 : 1 } as Move,
    over: cmp > 0 && (
      <g>
        {PL('earth', at.x + at.r * (L.P ? 0.95 : 1.6), at.y + at.r * (L.P ? 1.25 : 0.55), 60 * cmp, t, { face: 'wow', armL: 150, armR: 30 })}
        <Label x={at.x + at.r * (L.P ? 0.95 : 1.6)} y={at.y + at.r * (L.P ? 1.25 : 0.55) - 130} text="Earth" color={PAL.earth.label} size={44} pop={cmp} />
      </g>
    ),
  };
});
const saturn = spot('saturn', ls(35), le(36), SKIES.gold, (t, L, at) => {
  const spinT = ls(36);
  const sp = prog(t, spinT, le(36), Easing.inOut(Easing.quad));
  return {
    under: Array.from({ length: 10 }, (_, k) => {
      const a = (k / 10) * Math.PI * 2 + t * 0.8;
      return <Sparkle key={k} x={at.x + Math.cos(a) * at.r * 2.0} y={at.y + Math.sin(a) * at.r * 0.6} r={18 + 10 * Math.sin(t * 5 + k)} rot={t * 90} color={k % 2 ? '#fff2c4' : '#ffe066'} />;
    }),
    m: { rot: 360 * 2 * sp, armL: sp > 0 ? 100 : 150, armR: sp > 0 ? 100 : 150, face: sp > 0 ? 'happy' : 'grin' } as Move,
  };
});
const uranus = spot('uranus', ls(37), le(38), SKIES.teal, (t, L, at) => {
  const roll = prog(t, wt(37, /roll/i)[0] - 0.2, le(38), Easing.inOut(Easing.sin));
  const dx = Math.sin(roll * Math.PI * 2) * (L.P ? 200 : 260);
  return {
    m: { x: at.x + dx, rot: -30 + dx * 0.6 + (t >= ls(38) ? 360 * prog(t, ls(38), le(38)) : 0), armL: 120, armR: 120, face: 'grin' } as Move,
  };
});
const neptune = spot('neptune', ls(39), le(40), SKIES.deep, (t, L, at) => {
  const come = t >= wt(40, /come/i)[0] - 0.1;
  const seaY = at.y + at.r * 1.25;
  return {
    under: (
      <>
        <Planet kind="sun" x={L.P ? 960 : 1820} y={L.P ? 330 : 90} r={26} t={t} limbs={false} face="smile" />
        {[0, 1, 2].map((k) => (
          <path key={k} d={`M-200,${seaY + k * 50} ${Array.from({ length: 30 }, (_, i) => `Q${-200 + i * 120 + 30},${seaY + k * 50 - 30 + Math.sin(t * 2 + k) * 6} ${-200 + i * 120 + 60},${seaY + k * 50} T${-200 + i * 120 + 120},${seaY + k * 50}`).join(' ')} L${L.W + 400},${L.H + 600} L-200,${L.H + 600}Z`}
            fill={['#3a55cc', '#2f46b0', '#24378f'][k]} transform={`translate(${Math.sin(t * 1.5 + k) * 40},0)`} />
        ))}
        {Array.from({ length: 8 }, (_, k) => {
          const age = (t * 0.5 + k / 8) % 1;
          return <circle key={k} cx={at.x + (rnd(k) - 0.5) * at.r * 3} cy={seaY + 200 - age * 400} r={10 + rnd(k * 3) * 14} fill="none" stroke="#bfe0ff" strokeWidth={4} opacity={Math.sin(age * Math.PI)} />;
        })}
      </>
    ),
    m: { y: Math.sin(t * 2) * 12, armL: 30, armR: come ? 140 + 30 * Math.sin(t * 9) : 50, face: come ? 'grin' : 'smile' } as Move,
  };
});

/** Action break: each planet shows the move, the kids copy it. */
const ACTIONS: { kind: Kind; icon: string; word: string }[] = [
  { kind: 'mercury', icon: '🏃', word: 'RUN!' },
  { kind: 'venus', icon: '😄', word: 'SMILE!' },
  { kind: 'earth', icon: '🌀', word: 'SPIN!' },
  { kind: 'mars', icon: '🎉', word: 'FUN!' },
  { kind: 'jupiter', icon: '🙌', word: 'STRETCH!' },
  { kind: 'saturn', icon: '⭕', word: 'RING!' },
  { kind: 'uranus', icon: '↔️', word: 'TILT!' },
  { kind: 'neptune', icon: '👋', word: 'BYE-BYE!' },
];
export const actionAt = (t: number) => {
  for (let i = 7; i >= 0; i--) if (t >= ls(41 + i) - 0.15) return i;
  return -1;
};
const actionBreak = (t: number, L: Lay) => {
  const i = Math.max(0, actionAt(t));
  const { kind } = ACTIONS[i];
  const a = ls(41 + i), b = i < 7 ? ls(42 + i) : le(48);
  const enter = prog(t, a - 0.15, a + 0.25, back);
  const u = t - a;
  const s = sway(t);
  const pl = { x: L.P ? L.cx : 560, y: L.P ? 620 : 420, r: (L.P ? 210 : 220) * Math.min(1.1, 0.75 + SIZE[kind] * 0.3) };
  let m: Move = { ...bob(t), face: 'grin' };
  let k: (n: number) => Partial<AstroProps> = () => ({});
  const kc = { x: L.P ? L.cx : 1400, y: L.P ? L.bot + 10 : 760, s: L.P ? 0.85 : 1.0, gap: L.P ? 290 : 230 };
  const run = Math.sin(t * 24);
  switch (i) {
    case 0: m = { ...m, legL: 45 * run, legR: -45 * run, armL: 60 - 50 * run, armR: 60 + 50 * run, y: -12 * Math.abs(run) }; k = () => ({ legL: 40 * run, legR: -40 * run, armL: 60 - 40 * run, armR: 60 + 40 * run }); break;
    case 1: m = { ...m, face: 'grin', armL: 130, armR: 130, sx: 1 + 0.05 * pulse(t), sy: 1 + 0.05 * pulse(t) }; k = () => ({ face: 'grin', armL: 120, armR: 120 }); break;
    case 2: m = { ...m, rot: 360 * ((u / (BEAT * 4)) % 1), armL: 95, armR: 95 }; k = (n) => ({ flip: Math.floor(u / (BEAT * 1)) % 2 === 1, armL: 95, armR: 95 }); break;
    case 3: m = { ...m, ...groove(t, 0, 'cheer') }; k = (n) => kidGroove(t, n, 'cheer'); break;
    case 4: { const st = prog(t, a, a + 0.6, back); m = { ...m, armL: mix(30, 175, st), armR: mix(30, 175, st), sy: 1 + 0.15 * st, sx: 1 - 0.06 * st, face: 'happy' }; k = () => ({ armL: mix(20, 178, st), armR: mix(20, 178, st), legL: 0, legR: 0 }); break; }
    case 5: m = { ...m, armL: 165, armR: 165, face: 'happy' }; k = () => ({ armL: 172, armR: 172 }); break;
    case 6: m = { ...m, rot: 22 * Math.sign(s) * Math.min(1, Math.abs(s) * 2.5), armL: 90, armR: 90 }; k = () => ({ rot: 16 * Math.sign(s) * Math.min(1, Math.abs(s) * 2.5), armL: 80, armR: 80 }); break;
    case 7: m = { ...m, armL: 30, armR: 145 + 30 * Math.sin(t * 11) }; k = (n) => kidGroove(t, n, 'wave'); break;
  }
  const sky = [SKIES.warm, SKIES.gold, SKIES.teal, SKIES.dusk, SKIES.warm, SKIES.gold, SKIES.teal, SKIES.deep][i];
  const badgeX = L.P ? L.cx - 190 : 1400, badgeY = L.P ? 1060 : 190;
  return (
    <g>
      {BG(L, sky, t)}
      <circle cx={pl.x} cy={pl.y} r={pl.r * 1.75} fill="#ffffff" opacity={0.08} />
      <g transform={`translate(${(1 - enter) * -600},0)`}>
        {PL(kind, pl.x, pl.y, pl.r, t, m)}
        {i === 3 && <Confetti W={L.W} H={L.H} t={u} amount={0.7} />}
        {i === 3 && <Burst x={pl.x} y={pl.y - pl.r} age={u} spread={300} count={20} />}
        {i === 5 && <circle cx={pl.x} cy={pl.y - pl.r * 1.45} r={pl.r * 0.55} fill="none" stroke="#ffe066" strokeWidth={14} strokeDasharray="20 14" transform={`rotate(${t * 90} ${pl.x} ${pl.y - pl.r * 1.45})`} />}
      </g>
      <Label x={pl.x} y={L.P ? 230 : 70} text={NAME[kind]} color={PAL[kind].label} size={L.P ? 88 : 76} pop={enter * (1 + 0.06 * pulse(t))} />
      <g transform={`translate(${badgeX},${badgeY}) scale(${prog(t, a, a + 0.3, back) * (1 + 0.07 * pulse(t))}) rotate(${Math.sin(t * 6) * 6})`}>
        <circle r={L.P ? 95 : 110} fill={PAL[kind].label} />
        <circle r={L.P ? 95 : 110} fill="none" stroke="#ffffff" strokeWidth={12} />
        <text y={L.P ? 34 : 40} textAnchor="middle" fontSize={L.P ? 100 : 115} style={{ fontFamily: 'Noto Color Emoji' }}>{ACTIONS[i].icon}</text>
      </g>
      <Big x={badgeX + (L.P ? 360 : 0)} y={badgeY + (L.P ? 30 : 190)} text={ACTIONS[i].word} size={L.P ? 80 : 84} color="#ffffff" pop={prog(t, a + 0.1, a + 0.4, back)} />
      {Chorus(L, t, kc, (n) => ({ ...kidGroove(t, n), ...k(n) }))}
      {i === 7 && t > b - 0.3 && null}
    </g>
  );
};

/** Quiz bridge: lead asks with the mic, kids answer, planets pop up. */
const quiz = (t: number, L: Lay) => {
  const q = [ls(60), ls(62), ls(64)];
  const leadUp = Math.max(...tl.cues.leadTags.map((s) => win(t, s - 0.1, s + 0.9, 0.15)), 0);
  const kidsUp = Math.max(...tl.cues.kidsTags.map((s) => win(t, s - 0.1, s + 1.3, 0.15)), hits(t, [ls(61), ls(63)], 0.6));
  const stageIn = prog(t, 106.9, 107.5, back);
  const qi = t < ls(62) - 0.6 ? 0 : t < ls(64) - 0.9 ? 1 : 2;
  const cardX = L.cx, cardY = L.P ? 700 : 360;
  const ansT = [ls(61), ls(63)];
  const leadPos = { x: L.P ? 190 : 260, y: L.P ? L.bot + 20 : L.bot - 10 };
  const kidsPos = { x: L.P ? 720 : 1580, y: L.P ? L.bot + 20 : L.bot - 10 };
  const counting = t >= ls(65) - 0.2;
  return (
    <g>
      {BG(L, SKIES.quiz, t)}
      {Array.from({ length: 10 }, (_, k) => <circle key={k} cx={(k + 0.5) * (L.W / 10)} cy={L.P ? 150 : 40} r={14} fill={(Math.floor(beatAt(t)) + k) % 2 ? '#ffe066' : '#ff7ab8'} opacity={stageIn} />)}
      <Big x={L.cx} y={L.P ? 260 : 120} text="PLANET QUIZ!" size={L.P ? 100 : 96} color="#ffe066" pop={stageIn * (t < q[0] ? 1 + 0.06 * pulse(t) : 0.85)} />
      {!counting && (
        <g transform={`translate(${cardX},${cardY}) scale(${popAt(t, 107.1) * (L.P ? 1.45 : 1.2)})`}>
          <rect x={L.P ? -330 : -360} y={L.P ? -200 : -190} width={L.P ? 660 : 720} height={L.P ? 400 : 380} rx={60} fill="#ffffff" opacity={0.12} />
          {qi === 0 && t < ansT[0] - 0.05 && <Big x={0} y={10} text="?" size={260} color="#ffe066" rot={Math.sin(t * 4) * 8} />}
          {qi === 0 && t >= ansT[0] - 0.05 && PL('mercury', 0, -10, 120 * prog(t, ansT[0] - 0.05, ansT[0] + 0.3, back), t, { ...groove(t, 0, 'cheer'), ...bob(t), face: 'grin' })}
          {qi === 1 && t < ansT[1] - 0.05 && (
            <g transform={`rotate(${t * 40})`}>
              <ellipse rx={170} ry={50} fill="none" stroke="#ffe066" strokeWidth={22} />
              <Big x={0} y={10} text="?" size={200} color="#ffe066" />
            </g>
          )}
          {qi === 1 && t >= ansT[1] - 0.05 && (
            <g>
              <ellipse cx={0} cy={-10} rx={230} ry={46} fill="none" stroke="#f0d8b8" strokeWidth={6} opacity={0.8} transform="rotate(-12)" />
              {PL('jupiter', 0, -10, 140 * prog(t, ansT[1] - 0.05, ansT[1] + 0.3, back), t, { ...groove(t, 0, 'cheer'), ...bob(t), face: 'grin' })}
            </g>
          )}
          {qi === 2 && (
            <g>
              {ORDER.map((k, i) => <circle key={k} cx={(i - 3.5) * (L.P ? 76 : 84)} cy={0} r={30} fill="#120c33" />)}
              <Big x={0} y={-90} text="How many?" size={L.P ? 80 : 84} color="#7fe0ff" />
            </g>
          )}
        </g>
      )}
      {qi === 0 && t >= ansT[0] && <Label x={cardX} y={cardY + (L.P ? 360 : 240)} text="MERCURY!" color={PAL.mercury.label} size={L.P ? 74 : 70} pop={popAt(t, ansT[0], ls(62) - 0.6)} />}
      {qi === 1 && t >= ansT[1] && <Label x={cardX} y={cardY + (L.P ? 360 : 240)} text="JUPITER!" color={PAL.jupiter.label} size={L.P ? 74 : 70} pop={popAt(t, ansT[1], ls(64) - 0.9)} />}
      {ansT.map((s, i) => <Burst key={i} x={cardX} y={cardY} age={t - s} spread={300} count={20} seed={i * 7} />)}
      {counting && countRow(t, L)}
      {AS('lead', { x: leadPos.x, y: leadPos.y - 30 * leadUp, s: L.P ? 1.15 : 1.05, kid: LEAD, t, mic: true, talk: singing('lead', t), armL: 30 + 20 * sway(t), armR: mix(110, 165, leadUp), face: 'smile', rot: 3 * sway(t) })}
      {KIDS.map((kid, k) => AS(`qk${k}`, {
        x: kidsPos.x + (k - 1) * (L.P ? 175 : 150), y: kidsPos.y - 60 * kidsUp * (k === 1 ? 1.2 : 1), s: L.P ? 0.95 : 0.85, kid, t, seed: k, talk: singing('kids', t),
        armL: mix(30, 165, kidsUp), armR: mix(30, 165, kidsUp), face: kidsUp > 0.3 ? 'grin' : 'smile', rot: 4 * sway(t + k * 0.2),
      }))}
    </g>
  );
};
/** "One, two … seven" lights the planets in order; the eighth lights on the next beat. */
const countRow = (t: number, L: Lay) => {
  const nums = tl.lines[66].words.map((w) => w.s);
  const times = [...nums, le(66)];
  return (
    <g>
      {ORDER.map((k, i) => {
        const p = row(L, 8, i);
        const y = L.P ? (i < 4 ? 620 : 960) : 420;
        const x = p.x;
        const on = prog(t, times[i] - 0.05, times[i] + 0.25, back);
        const r = p.r * 0.95;
        return (
          <g key={k}>
            <circle cx={x} cy={y} r={r} fill="#120c33" opacity={1 - Math.min(1, on)} />
            {on > 0 && PL(k, x, y, r * on, t, { ...bob(t, 10), ...groove(t, i, 'cheer'), face: 'grin' })}
            <Big x={x} y={y - r * 1.85} text={String(i + 1)} size={L.P ? 80 : 86} color={i === 7 ? '#ff7ab8' : '#ffe066'} pop={on * (1 + 0.15 * hits(t, [times[i]], 0.3))} />
            <Burst x={x} y={y} age={t - times[i]} spread={130} count={10} seed={i * 3} />
          </g>
        );
      })}
    </g>
  );
};

/** Final chorus: roll-call fly-in, then everyone orbits the Sun with fireworks. */
const finale = (t: number, L: Lay) => {
  const calls: Record<Kind, number> = {
    mercury: ws(67, 0), venus: ws(67, 1), earth: ws(67, 2), mars: ws(67, 4), jupiter: ws(68, 0), saturn: ws(68, 1), uranus: ws(69, 0), neptune: ws(69, 1), sun: 0,
  };
  const stars = ws(68, 2);
  const allT = ls(70);
  const sunX = L.cx, sunY = L.P ? 800 : 440;
  const gather = prog(t, allT - 0.2, allT + 0.8);
  const spinT = ls(72), happyT = ls(74);
  const nodes: { z: number; el: React.ReactNode }[] = [];
  ORDER.forEach((k, i) => {
    const p = row(L, 8, i);
    const c = calls[k];
    const inP = prog(t, c - 0.15, c + 0.35, back);
    const R = L.P ? { rx: 150 + i * 46, ry: (150 + i * 46) * 1.25 } : { rx: 210 + i * 92, ry: (210 + i * 92) * 0.36 };
    const th = i * 2.4 + (t - allT) * (1.3 - i * 0.1);
    const ox = sunX + Math.cos(th) * R.rx, oy = sunY + Math.sin(th) * R.ry;
    const lx = p.x, ly = p.y + (L.P ? -40 : -20);
    const x = mix(lx, ox, gather), y = mix(ly, oy, gather);
    const r = mix(p.r * (0.85 + 0.3 * (SIZE[k] - 0.7)) * 1.25, (L.P ? 50 : 62) * SIZE[k], gather);
    let m: Move = { ...groove(t, i, gather > 0.5 ? 'cheer' : 'sway'), ...bob(t, 14), face: 'grin' };
    if (t >= spinT && t < ls(73)) m = { ...m, rot: 360 * prog(t, spinT + i * 0.05, spinT + 0.8 + i * 0.05) };
    if (t >= happyT) m = { ...m, ...groove(t, i, 'cheer'), face: 'happy' };
    nodes.push({ z: Math.sin(th) * gather, el: <g key={k} transform={`translate(${(1 - inP) * (i % 2 ? 1 : -1) * 1200},0)`}>{PL(k, x, y, r, t, { ...m, talk: singing('kids', t) * 0.7, opacity: Math.min(1, inP * 3) })}</g> });
    if (gather < 0.5) nodes.push({ z: 5, el: <Label key={`l${k}`} x={lx} y={ly - p.r * 2.0} text={NAME[k]} color={PAL[k].label} size={44} pop={popAt(t, c, allT)} /> });
  });
  nodes.push({ z: 0, el: <Planet key="sun" kind="sun" x={sunX} y={sunY} r={(L.P ? 100 : 100) * gather} t={t} limbs={gather > 0.9} face="grin" armL={150 + 20 * Math.sin(t * 9)} armR={150 + 20 * Math.sin(t * 9 + 1)} talk={singing('kids', t) * 0.6} /> });
  nodes.sort((a, b) => a.z - b.z);
  const fw = gather > 0 ? Array.from({ length: 14 }, (_, k) => allT + 0.4 + k * BEAT * 2) : [];
  return (
    <g>
      {BG(L, gather > 0.5 ? SKIES.party : SKIES.night, t)}
      {fw.map((s, k) => <Burst key={k} x={120 + rnd(k * 3) * (L.W - 240)} y={L.P ? 250 + rnd(k * 5) * 300 : 80 + rnd(k * 5) * 200} age={t - s} spread={160} count={16} seed={k * 11} color={['#ffe066', '#ff7ab8', '#7fe0ff'][k % 3]} />)}
      {t >= stars && t < allT && Array.from({ length: 10 }, (_, k) => <Sparkle key={k} x={rnd(k * 7) * L.W} y={rnd(k * 9) * L.H * 0.8} r={(20 + rnd(k) * 20) * win(t, stars, allT - 0.2, 0.2)} rot={t * 120} />)}
      {gather > 0.05 && ORDER.map((k, i) => <Orbit key={k} cx={sunX} cy={sunY} rx={L.P ? 150 + i * 46 : 210 + i * 92} ry={L.P ? (150 + i * 46) * 1.25 : (210 + i * 92) * 0.36} opacity={0.35 * gather} />)}
      {nodes.map((n) => n.el)}
      {t >= allT && <Confetti W={L.W} H={L.H} t={t - allT} amount={0.8} />}
      {t >= happyT - 0.3 && (
        <g opacity={prog(t, happyT - 0.3, happyT + 0.2)}>
          {KIDS.map((kid, k) => AS(`fk${k}`, { x: L.cx + (k - 1) * (L.P ? 260 : 320) + (L.P ? 80 : 120), y: L.bot + (L.P ? 40 : 30), s: L.P ? 0.75 : 0.7, kid, t, seed: k, ...kidGroove(t, k, 'cheer'), face: 'grin', talk: singing('kids', t) }))}
          {AS('fl', { x: L.P ? 120 : 260, y: L.bot + (L.P ? 40 : 30), s: L.P ? 0.75 : 0.7, kid: LEAD, t, mic: true, ...kidGroove(t, 4, 'cheer'), armR: 160, face: 'grin', talk: singing('lead', t) })}
        </g>
      )}
    </g>
  );
};

/** Goodbye: everyone waves, title returns, rocket zooms off. Audio fades out under it. */
const goodbye = (t: number, L: Lay) => {
  const a = 141.2;
  const u = t - a;
  const p = prog(t, a, a + 0.8, back);
  const rocketP = prog(t, a + 5.8, a + 7.6, Easing.in(Easing.quad));
  const nodes = ORDER.map((k, i) => {
    const pos = row(L, 8, i);
    const y = L.P ? (i < 4 ? 830 : 1090) : 540;
    const r = pos.r * (L.P ? 0.8 : 1.05) * (0.85 + 0.3 * (SIZE[k] - 0.7));
    return PL(k, pos.x, y + (1 - prog(t, a + i * 0.06, a + 0.6 + i * 0.06, back)) * 900, r, t, { ...bob(t, 10), ...groove(t, i, 'wave'), face: 'grin' });
  });
  return (
    <g>
      {BG(L, SKIES.dusk, t)}
      <Planet kind="sun" x={L.P ? L.cx : 960} y={L.P ? 560 : 300} r={L.P ? 100 : 100} t={t} limbs face="grin" armL={30} armR={150 + 25 * Math.sin(t * 10)} />
      {nodes}
      {KIDS.map((kid, k) => AS(`gk${k}`, { x: L.P ? L.cx + (k - 1) * 260 + 90 : [390, 1540, 1730][k], y: L.bot + (L.P ? 120 : 210), s: L.P ? 0.85 : 0.85, kid, t, seed: k, ...kidGroove(t, k, 'wave') }))}
      {AS('gl', { x: L.P ? 140 : 200, y: L.bot + (L.P ? 120 : 210), s: L.P ? 0.9 : 0.85, kid: LEAD, t, ...kidGroove(t, 3, 'wave') })}
      <Big x={L.cx} y={L.P ? 230 : 110} text={L.P ? 'THE EIGHT' : 'THE EIGHT PLANETS DANCE!'} size={L.P ? 96 : 92} color="#ffe066" pop={p} />
      {L.P && <Big x={L.cx} y={330} text="PLANETS DANCE!" size={96} color="#7fe0ff" pop={prog(t, a + 0.15, a + 0.95, back)} />}
      <Big x={L.cx} y={L.P ? 1700 : 850} text="Bye-bye! 👋" size={L.P ? 140 : 120} color="#ff7ab8" pop={prog(t, a + 1.2, a + 1.8, back) * (1 + 0.05 * pulse(t))} rot={Math.sin(t * 3) * 3} />
      <Big x={L.cx} y={L.P ? 1840 : 1010} text="See you on our next adventure!" size={L.P ? 54 : 60} color="#ffffff" pop={prog(t, a + 2.4, a + 3.0, back)} />
      <Rocket x={mix(L.P ? 900 : 1700, L.W + 400, rocketP)} y={mix(L.P ? 470 : 200, -300, rocketP)} s={0.45} rot={45} t={t} flame={u > 5 ? 1 : 0.3} />
      <rect width={L.W} height={L.H} fill="#000" opacity={prog(t, 149.0, 150)} />
    </g>
  );
};

// ---------------------------------------------------------------- the shot list
export const SHOTS: Shot[] = [
  { id: 'A1', name: 'Title + "Hello, little astronauts!" — launch pad, actions', from: 0, to: ls(7) - 0.15, draw: launchPad },
  { id: 'A2', name: 'Countdown 3-2-1 → BLAST OFF!', from: ls(7) - 0.15, to: le(8) + 0.05, draw: countdown },
  { id: 'A3', name: 'Flying through space to the Sun', from: le(8) + 0.05, to: ls(9) - 0.2, draw: flying },
  { id: 'B1', name: 'Mercury — small and fast, zooms around the Sun', from: ls(9) - 0.2, to: ls(11) - 0.15, draw: mercury },
  { id: 'B2', name: 'Venus — hot and bright, shining star', from: ls(11) - 0.15, to: ls(13) - 0.2, draw: venus },
  { id: 'B3', name: 'Earth — our home, land and oceans', from: ls(13) - 0.2, to: ls(15) - 0.15, draw: earth },
  { id: 'B4', name: 'Mars — red and bright, astronaut plants a flag', from: ls(15) - 0.15, to: le(16) + 0.6, draw: mars },
  { id: 'C1', name: 'Pre-chorus: four little planets, wave, touch toes, count 1-2-3', from: le(16) + 0.6, to: ls(22) - 0.1, draw: preChorus },
  { id: 'D1', name: 'Chorus 1: dance, spin, orbit the Sun, clap/stomp/jump, fun!', from: ls(22) - 0.1, to: le(32) + 0.1, draw: chorus(22, SKIES.dusk) },
  { id: 'D2', name: 'Instrumental: fly on to the outer planets', from: le(32) + 0.1, to: ls(33) - 0.15, draw: transitionToOuter },
  { id: 'E1', name: 'Jupiter — big and wide, biggest planet (Earth for scale)', from: ls(33) - 0.15, to: ls(35) - 0.1, draw: jupiter },
  { id: 'E2', name: 'Saturn — rings so bright, spinning around', from: ls(35) - 0.1, to: ls(37) - 0.1, draw: saturn },
  { id: 'E3', name: 'Uranus — tilt and roll, spinning sideways', from: ls(37) - 0.1, to: ls(39) - 0.1, draw: uranus },
  { id: 'E4', name: 'Neptune — deep blue sea, far from the Sun', from: ls(39) - 0.1, to: ls(41) - 0.15, draw: neptune },
  { id: 'F1', name: 'Action break: run, smile, spin, fun, stretch, ring, tilt, wave', from: ls(41) - 0.15, to: le(48) - 0.05, draw: actionBreak },
  { id: 'G1', name: 'Chorus 2 (party lights)', from: le(48) - 0.05, to: le(59) + 0.15, draw: chorus(49, SKIES.party) },
  { id: 'H1', name: 'Planet Quiz! question & answer, count to eight', from: le(59) + 0.15, to: le(66), draw: quiz },
  { id: 'I1', name: 'Final chorus: roll-call, orbit, fireworks, happiest astronauts', from: le(66), to: 141.2, draw: finale },
  { id: 'J1', name: 'Goodbye end card: Bye-bye! See you on our next adventure!', from: 141.2, to: 150, draw: goodbye },
];
export const shotAt = (t: number) => SHOTS.find((s) => t >= s.from && t < s.to) ?? SHOTS[SHOTS.length - 1];
