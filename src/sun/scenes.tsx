// Frame-by-frame choreography: a pure function of song time → what the stage shows.
// Every action is keyed to a sung word time from timeline.json (see SHOTLIST.md).
import React from 'react';
import {
  BigText, Burst, FONT, Check, Confetti, Heart, INK, NAME, NumberBadge, Note, ORDER, PAL, Planet, Puff, Rock, Rocket,
  StarShape, Sun, Twinkle, type Expr, type Kind,
} from './Art';
import { idx, mixPose, orbitPose, orbitR, rowPose, scatterPose, type L, type Pose } from './layout';
import {
  back, beatPulse, clamp01, elastic, hits, lastIdx, le, line, ls, mix, out, prog, rnd, singing, sway, tl, win, wn, wt,
} from './timeline';

type Extra = Partial<{
  rot: number; sx: number; sy: number; armL: number; armR: number; clap: number; expr: Expr; opacity: number;
  glow: number; mouth: number; shades: number; look: [number, number]; ringSpin: number; z: number; key: string;
}>;
type Cast = { kind: Kind; pose: Pose & Extra }[];

const sec = (id: string) => tl.sections.find((s) => s.id === id)!;
const T = {
  title: 0, i1: ls('i1'), i2: ls('i2'), i3: ls('i3'), i4: ls('i4'), i5: ls('i5'),
  blast: wt('i5', /blast/i)[0], v1: ls('v1'), v4end: le('v4'), c1: ls('c1a'), c1end: le('c1h'),
  v5: ls('v5'), v8end: le('v8'), c2: ls('c2a'), c2end: le('c2h'), q1: ls('q1'), b6end: le('b6'),
  f1: ls('f1'), o1: ls('o1'), o4end: le('o4'),
};
const wave = (t: number, k: number, fast = 9) => 2.5 + 0.45 * Math.sin(t * fast + k);
const idleArms = (t: number, k: number) => ({ armL: 0.45 + 0.12 * sway(t + k * 0.2), armR: 0.45 - 0.12 * sway(t + k * 0.2) });
const hop = (t: number, k: number, amp = 16) => -amp * beatPulse(t + (k % 2) * 0.25);

const drawCast = (cast: Cast, t: number, tag: string, sortY = false) => {
  const list = sortY ? [...cast].sort((a, b) => (a.pose.z ?? a.pose.y) - (b.pose.z ?? b.pose.y)) : cast;
  return list.map(({ kind, pose }) => (
    <Planet key={`${tag}-${pose.key ?? kind}`} uid={`${tag}-${pose.key ?? kind}`} kind={kind} t={t} {...pose} />
  ));
};

const Orbits: React.FC<{ L: L; opacity: number; grow?: number }> = ({ L, opacity, grow = 1 }) =>
  opacity <= 0.01 ? null : (
    <g opacity={opacity}>
      {ORDER.map((k, i) => {
        const { rx, ry } = orbitR(L, i);
        return <ellipse key={k} cx={L.cx} cy={L.cy} rx={rx * grow} ry={ry * grow} fill="none" stroke="#d9c8ff" strokeOpacity={0.35} strokeWidth={4} strokeDasharray="4 14" strokeLinecap="round" />;
      })}
    </g>
  );

// ------------------------------------------------------------------ HUD: planets found so far (verses)
const FOUND = ['v1', 'v2', 'v3', 'v4', 'v5', 'v6', 'v7', 'v8'].map((id) => line(id).words[1].s);
export const Tracker: React.FC<{ t: number; L: L }> = ({ t, L }) => {
  const show = win(t, T.blast + 1.2, T.v4end + 0.3, 0.3) + win(t, T.c1end + 0.6, T.v8end + 0.2, 0.3);
  if (show <= 0.01) return null;
  const gap = L.P ? 118 : 74, r = L.P ? 34 : 24;
  const x0 = L.cx - (gap * 7) / 2;
  return (
    <g opacity={clamp01(show)} transform={`translate(0,${(1 - clamp01(show)) * -80})`}>
      <rect x={x0 - r * 2} y={L.hudY - r * 1.7} width={gap * 7 + r * 4} height={r * 3.4} rx={r * 1.7} fill="#120a3a" opacity={0.45} />
      {ORDER.map((k, i) => {
        const found = t >= FOUND[i];
        const pop = hits(t, [FOUND[i]], 0.5);
        return found ? (
          <Planet key={k} uid={`hud-${k}`} kind={k} t={t} x={x0 + i * gap} y={L.hudY} r={r * (1 + 0.5 * pop)} arms={false} />
        ) : (
          <g key={k}>
            <circle cx={x0 + i * gap} cy={L.hudY} r={r} fill="#ffffff" opacity={0.12} stroke="#ffffff" strokeOpacity={0.35} strokeWidth={3} strokeDasharray="6 6" />
            <text x={x0 + i * gap} y={L.hudY + r * 0.45} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={r * 1.2} fill="#ffffff" opacity={0.5}>{i + 1}</text>
          </g>
        );
      })}
    </g>
  );
};

// ------------------------------------------------------------------ Title + intro
function titleScene(t: number, L: L) {
  const rise = prog(t, 0.1, 2.0, back);
  const sunR = L.P ? 230 : 190;
  const titleOut = prog(t, T.i1 - 0.55, T.i1 - 0.05);
  const sunY = mix(L.H + 300, L.P ? 980 : 560, rise);
  const words = ['Around', 'the Sun', 'We Go!'];
  const peek = ORDER.map((k, i) => {
    const a = (-170 + i * (160 / 7)) * (Math.PI / 180);
    const R = (L.P ? 430 : 520) * prog(t, 1.2 + i * 0.12, 1.8 + i * 0.12, back);
    return { kind: k, pose: { x: L.cx + Math.cos(a) * R * (L.P ? 1 : 1.55), y: sunY + Math.sin(a) * R * (L.P ? 0.9 : 0.55), r: (L.P ? 52 : 46) * (0.7 + 0.4 * ORDER.indexOf(k) / 8), ...idleArms(t, i), armR: wave(t, i, 7), opacity: 1 - titleOut } };
  });
  return (
    <g>
      {drawCast(peek, t, 'tp')}
      <Sun x={L.cx} y={sunY} r={sunR} t={t} armL={0.6} armR={mix(0.6, wave(t, 0), prog(t, 2.0, 2.6))} />
      {words.map((w, k) => {
        const s = prog(t, 0.5 + k * 0.45, 1.1 + k * 0.45, back) * (1 - titleOut);
        const y = (L.P ? 300 : 130) + k * (L.P ? 150 : 0);
        const x = L.P ? L.cx : L.cx + [-560, 0, 560][k];
        return <BigText key={k} x={x} y={y + Math.sin(t * 3 + k) * 8 - titleOut * 200} size={L.P ? 150 : 125} s={s} text={w} color={['#ffd23f', '#ff8fc0', '#7fe9e2'][k]} rot={(k - 1) * 4} />;
      })}
      {[0.9, 1.4, 1.9, 2.4].map((s0, k) => <Burst key={k} x={L.cx + (k - 1.5) * (L.P ? 260 : 480)} y={L.P ? 450 : 160} age={t - s0} seed={k * 11} spread={180} />)}
    </g>
  );
}

function introScene(t: number, L: L) {
  // i1: big Sun says hello. i2: eight planets pop in. i3: they start orbiting. i4: everyone bounces and shouts.
  const toOrbit = prog(t, T.i3 - 0.2, T.i3 + 0.9);
  const sunBig = 1 - prog(t, T.i2 - 0.3, T.i2 + 0.4);
  const sunR = mix(L.P ? 95 : 85, L.P ? 250 : 210, sunBig);
  const sunY = mix(L.P ? L.cy : mix(130, L.cy, toOrbit), L.P ? 950 : 470, sunBig);
  const hello = wt('i1', /hello/i);
  const pops = ORDER.map((_, i) => mix(ls('i2'), le('i2') - 0.1, i / 7));
  const shout = [...wt('i4', /shout|loud/i)];
  const cast: Cast = ORDER.map((k, i) => {
    const appear = prog(t, pops[i] - 0.05, pops[i] + 0.35, back);
    const a = rowPose(L, i), b = orbitPose(L, i, t, mix(0.3, 1, toOrbit));
    const p = mixPose(a, b, toOrbit);
    const yell = hits(t, shout, 0.5);
    return {
      kind: k,
      pose: {
        ...p, r: p.r * appear, y: p.y + hop(t, i, 12) * (t > T.i4 ? 1.4 : 0.6),
        ...idleArms(t, i), armR: t > T.i4 ? wave(t, i) : t < T.i3 ? mix(0.5, wave(t, i), appear) : 0.5,
        armL: t > T.i4 ? wave(t, i + 2) : 0.45,
        mouth: singing(t) * (t > T.i2 ? 1 : 0), expr: yell > 0.3 ? 'wow' : 'happy',
      },
    };
  });
  const rings = shout.map((s0, k) => {
    const a = t - s0;
    if (a < 0 || a > 1.2) return null;
    return <circle key={k} cx={L.cx} cy={sunY} r={sunR * (1.3 + a * 4)} fill="none" stroke="#ffe27a" strokeWidth={10 * (1 - a / 1.2)} opacity={1 - a / 1.2} />;
  });
  return (
    <g>
      <Orbits L={L} opacity={toOrbit} grow={mix(0.3, 1, toOrbit)} />
      {rings}
      <Sun x={L.cx} y={sunY} r={sunR} t={t} mouth={singing(t) * (t < T.i2 + 0.3 || t > T.i4 ? 1 : 0)} armL={t < T.i2 ? wave(t, 3) : 0.5} armR={t < T.i2 ? wave(t, 0) : 0.5} />
      {hello.map((s0, k) => <Burst key={k} x={L.cx + (k ? 1 : -1) * sunR * 1.5} y={sunY - sunR} age={t - s0} seed={k * 7} />)}
      {pops.map((s0, i) => {
        const p = rowPose(L, i);
        return <Burst key={`p${i}`} x={mix(p.x, orbitPose(L, i, t).x, toOrbit)} y={mix(p.y, orbitPose(L, i, t).y, toOrbit)} age={t - s0} seed={i * 13} spread={120} n={8} size={16} />;
      })}
      {drawCast(cast, t, 'in', true)}
    </g>
  );
}

// ------------------------------------------------------------------ Countdown + blast off
function launchScene(t: number, L: L) {
  const nums = [...wt('i5', /three|two|one/i)];
  const blast = T.blast;
  const lift = prog(t, blast, blast + 2.0, (x) => x * x);
  const climb = prog(t, blast + 1.1, blast + 2.4);
  const turn = prog(t, T.v1 - 1.8, T.v1 - 0.3);
  const groundY = (L.P ? 1350 : 760) + climb * 1100;
  const padY = groundY - 10;
  const shake = t < blast ? prog(t, nums[0], blast) * 0.8 : 0.4 * (1 - climb);
  const baseY = padY - 160 * (L.P ? 1.2 : 0.95);
  const rocketY = mix(baseY, L.P ? 820 : 430, climb) - lift * (1 - climb) * 400;
  const rocketX = mix(L.cx + (L.P ? 0 : 280), L.cx + (L.P ? 0 : 0), climb) + turn * (L.P ? 260 : 700);
  const sc = (L.P ? 1.2 : 0.95) * mix(1, 0.75, turn);
  const numI = lastIdx(t, nums);
  const nx = L.P ? L.cx : L.cx - 380, ny = L.P ? 420 : L.cy - 30;
  const puffs = Array.from({ length: 14 }, (_, k) => {
    const s0 = blast - 0.4 + k * 0.12;
    const a = t - s0;
    if (a < 0 || a > 2.2) return null;
    const side = k % 2 ? 1 : -1;
    return <Puff key={k} x={rocketX + side * (40 + a * 260 * (0.6 + rnd(k))) } y={padY - 30 + climb * 1100 - a * 30} s={60 + a * 70} opacity={1 - a / 2.2} />;
  });
  return (
    <g>
      {/* Earth's ground: a big friendly hill */}
      <g transform={`translate(0,${groundY - (L.P ? 1350 : 760)})`}>
        <ellipse cx={L.cx} cy={(L.P ? 1350 : 760) + (L.P ? 900 : 1300)} rx={L.P ? 1400 : 2600} ry={L.P ? 1000 : 1400} fill="#5fd36a" stroke={INK} strokeWidth={8} />
        <ellipse cx={L.cx - (L.P ? 300 : 650)} cy={(L.P ? 1350 : 760) + 140} rx={L.P ? 200 : 260} ry={50} fill="#4cbb59" />
        <ellipse cx={L.cx + (L.P ? 330 : 700)} cy={(L.P ? 1350 : 760) + 200} rx={L.P ? 180 : 300} ry={46} fill="#4cbb59" />
        <rect x={L.cx + (L.P ? 0 : 280) - 150} y={padY - 10} width={300} height={34} rx={10} fill="#7a6fa8" stroke={INK} strokeWidth={6} />
      </g>
      {puffs}
      <Rocket x={rocketX} y={rocketY} s={sc} rot={turn * 70} flame={prog(t, blast - 0.15, blast + 0.1)} t={t} shake={shake} mouth={singing(t)} />
      {nums.map((s0, k) => {
        const p = prog(t, s0 - 0.05, s0 + 0.3, back) * (1 - prog(t, (nums[k + 1] ?? blast) - 0.1, (nums[k + 1] ?? blast) + 0.1));
        return k === numI ? <NumberBadge key={k} x={nx} y={ny} s={p * (L.P ? 1.7 : 1.5)} n={3 - k} color={['#ff6f9f', '#ffb020', '#5fd36a'][k]} rot={Math.sin(t * 6) * 4} /> : null;
      })}
      <BigText x={L.cx} y={L.P ? 420 : 170} size={L.P ? 160 : 150} text="BLAST OFF!" s={prog(t, blast - 0.05, blast + 0.35, elastic) * (1 - prog(t, blast + 2.0, blast + 2.5))} color="#ffd23f" rot={-4 + Math.sin(t * 8) * 2} />
      <Burst x={L.cx} y={L.P ? 420 : 170} age={t - blast} seed={5} spread={420} n={18} size={28} />
    </g>
  );
}

// ------------------------------------------------------------------ Verse heroes (one planet per line)
type Flair = (t: number, L: L, id: string, p: Pose & Extra) => { pose: Pose & Extra; fx?: React.ReactNode; behind?: React.ReactNode };
const FLAIR: Record<Kind, Flair> = {
  mercury: (t, L, id, p) => {
    const small = wt(id, /small/i)[0], bright = wt(id, /bright/i)[0];
    const dip = win(t, small, small + 0.55, 0.15);
    return {
      pose: { ...p, r: p.r * (1 - 0.3 * dip), glow: prog(t, bright - 0.1, bright + 0.3) },
      fx: Array.from({ length: 6 }, (_, k) => {
        const a = (k / 6) * Math.PI * 2 + t;
        const s = prog(t, bright + k * 0.05, bright + 0.3 + k * 0.05, back) * (1 + 0.3 * Math.sin(t * 6 + k));
        return <Twinkle key={k} x={p.x + Math.cos(a) * p.r * 1.45} y={p.y + Math.sin(a) * p.r * 1.45} s={26 * s} rot={t * 90} />;
      }),
    };
  },
  venus: (t, L, id, p) => {
    const shine = wt(id, /shining/i)[0], light = wt(id, /light/i)[0];
    const g = prog(t, shine - 0.1, shine + 0.4);
    return {
      pose: { ...p, glow: g, expr: 'happy' },
      behind: (
        <g transform={`translate(${p.x},${p.y}) rotate(${t * 25})`} opacity={g * 0.9}>
          {Array.from({ length: 10 }, (_, k) => (
            <path key={k} transform={`rotate(${k * 36})`} d={`M${-p.r * 0.18},${-p.r * 1.1} L0,${-p.r * (1.75 + 0.2 * hits(t, [light], 0.6))} L${p.r * 0.18},${-p.r * 1.1} Z`} fill="#fff3a0" />
          ))}
        </g>
      ),
      fx: <Burst x={p.x} y={p.y - p.r} age={t - light} seed={21} color="#fff3a0" spread={p.r * 1.6} />,
    };
  },
  earth: (t, L, id, p) => {
    const home = wt(id, /home/i)[0], blue = wt(id, /blue/i)[0];
    const hs = prog(t, home - 0.05, home + 0.4, back);
    return {
      pose: { ...p, armL: mix(0.45, 2.3, hs), armR: mix(0.45, 2.3, hs) },
      fx: (
        <g>
          <Heart x={p.x} y={p.y - p.r * 1.45 - 10 * Math.sin(t * 4)} s={70 * hs} />
          <Heart x={p.x - p.r * 1.3} y={p.y - p.r * 0.9} s={36 * prog(t, home + 0.2, home + 0.6, back)} color="#ff8fc0" rot={-15} />
          <Heart x={p.x + p.r * 1.3} y={p.y - p.r * 0.9} s={36 * prog(t, home + 0.35, home + 0.75, back)} color="#ff8fc0" rot={15} />
          <Burst x={p.x} y={p.y} age={t - blue} seed={31} color="#8fd2ff" spread={p.r * 1.8} n={14} />
        </g>
      ),
    };
  },
  mars: (t, L, id, p) => {
    const red = wt(id, /red/i)[0], cool = wt(id, /cool/i)[0];
    const sh = prog(t, cool - 0.15, cool + 0.25, out);
    return {
      pose: { ...p, shades: sh, armR: sh > 0.5 ? 2.2 : p.armR, rot: (p.rot ?? 0) + 6 * sh },
      fx: (
        <g>
          <Burst x={p.x} y={p.y} age={t - red} seed={41} color="#ff8a6a" spread={p.r * 1.7} />
          <Twinkle x={p.x + p.r * 0.55} y={p.y - p.r * 0.35} s={40 * hits(t, [cool + 0.25], 0.6)} rot={t * 200} />
        </g>
      ),
    };
  },
  jupiter: (t, L, id, p) => {
    const big = wt(id, /big/i)[0], wide = wt(id, /wide/i)[0];
    const g = prog(t, big - 0.1, big + 0.35, back);
    const w = win(t, wide, wide + 0.9, 0.2);
    return { pose: { ...p, r: p.r * (1 + 0.18 * g), sx: 1 + 0.3 * w, sy: 1 - 0.12 * w, armL: mix(0.5, 1.6, w), armR: mix(0.5, 1.6, w), expr: 'wow' } };
  },
  saturn: (t, L, id, p) => {
    const rings = wt(id, /rings/i)[0], side = wt(id, /side/i)[0];
    const spin = t + prog(t, rings - 0.2, rings + 1.2) * 6;
    return {
      pose: { ...p, ringSpin: spin, rot: (p.rot ?? 0) - 14 * win(t, side, side + 0.9, 0.2) },
      fx: <Burst x={p.x + p.r * 1.6} y={p.y - p.r * 0.2} age={t - rings} seed={51} color="#fff0b0" spread={p.r} />,
    };
  },
  uranus: (t, L, id, p) => {
    const rolls = wt(id, /rolls/i)[0];
    const r = prog(t, rolls - 0.1, rolls + 1.0, Math.sin);
    const ang = prog(t, rolls - 0.1, rolls + 1.0) * Math.PI * 2;
    const R = L.P ? 120 : 260;
    return { pose: { ...p, x: p.x + Math.sin(ang) * R, y: p.y - (1 - Math.cos(ang)) * R * 0.25, rot: (p.rot ?? 0) + ang * (180 / Math.PI) }, fx: r > 0 ? null : null };
  },
  neptune: (t, L, id, p) => {
    const blue = wt(id, /blue/i)[0], far = wt(id, /far/i)[0];
    const f = prog(t, far - 0.15, far + 0.5, out);
    return {
      pose: { ...p, r: p.r * (1 - 0.55 * f), x: p.x + f * (L.P ? 200 : 520), y: p.y - f * (L.P ? 300 : 170), armR: wave(t, 2) },
      fx: <Burst x={p.x} y={p.y} age={t - blue} seed={61} color="#8fb0ff" spread={p.r * 1.7} />,
    };
  },
};

function verseScene(t: number, L: L, ids: string[], kinds: Kind[]) {
  const starts = ids.map((id) => ls(id));
  const k = Math.max(0, lastIdx(t + 0.35, starts));
  const id = ids[k], kind = kinds[k];
  const s0 = starts[k];
  const next = starts[k + 1];
  const enter = prog(t, s0 - 0.35, s0 + 0.3, back);
  const exit = next !== undefined ? prog(t, next - 0.35, next + 0.05, (x) => x * x) : 0;
  const R = (L.P ? 300 : 215) * (0.55 + 0.5 * mix(0.8, 1.05, (idx(kind) % 4) / 3) * (kind === 'jupiter' ? 1.15 : kind === 'mercury' ? 0.78 : kind === 'saturn' && L.P ? 0.8 : 1));
  const hx = L.cx + (L.P ? 0 : -40), hy = L.P ? L.cy + 20 : L.cy - 20;
  const enterRoll = kind === 'uranus' ? (1 - enter) * 360 : 0;
  const base: Pose & Extra = {
    x: hx + (1 - enter) * L.W * 0.8 - exit * L.W * 0.9,
    y: hy + hop(t, 0, 14),
    r: R,
    rot: -12 * (1 - enter) + 4 * sway(t) + enterRoll,
    sy: 1 + 0.04 * beatPulse(t), sx: 1 - 0.03 * beatPulse(t),
    mouth: singing(t), armL: 0.5, armR: wave(t, 0, 8), key: `${kind}`,
  };
  const f = FLAIR[kind](t, L, id, base);
  const numT = line(id).words[0].s, nameT = line(id).words[1].s;
  const badge = prog(t, numT - 0.08, numT + 0.3, back) * (1 - exit);
  const label = prog(t, nameT - 0.05, nameT + 0.3, back) * (1 - exit);
  const n = ORDER.indexOf(kind) + 1;
  const bx = L.P ? L.cx : L.cx - 640, by = L.P ? 380 : hy - 120;
  const lx = L.P ? L.cx : L.cx + 560, ly = L.P ? hy + R * 1.0 + 150 : hy + 20;
  return (
    <g>
      <Sun x={L.P ? 930 : L.W - 120} y={L.P ? 330 : 140} r={L.P ? 70 : 62} t={t} arms={false} />
      {f.behind}
      <Planet uid={`hero-${kind}`} kind={kind} t={t} {...f.pose} />
      {f.fx}
      <NumberBadge x={bx} y={by + Math.sin(t * 3) * 6} s={badge * (L.P ? 1.15 : 1.25)} n={n} color={PAL[kind].dark} rot={Math.sin(t * 2.5) * 5} />
      <Burst x={bx} y={by} age={t - numT} seed={n * 3} spread={200} />
      <BigText x={lx} y={ly} size={L.P ? 120 : 120} text={NAME[kind]} color={PAL[kind].label} s={label} rot={L.P ? 0 : -3} />
    </g>
  );
}

// ------------------------------------------------------------------ Flights between sections
function danceBreak(t: number, L: L) {
  // After verse 1: the four new friends dance, then all eight gather round the Sun for the chorus.
  const t0 = T.v4end, t1 = T.c1;
  const gather = prog(t, t1 - 3.2, t1 - 0.2);
  const cast: Cast = ORDER.map((k, i) => {
    const first = i < 4;
    const dance: Pose = L.P
      ? { x: [250, 830, 250, 830][i % 4], y: [560, 560, 1060, 1060][i % 4], r: 140 * (0.6 + 0.5 * [0.62, 0.8, 0.84, 0.72][i % 4]) }
      : { x: L.cx + (i % 4 - 1.5) * 380, y: L.cy + 40, r: 120 * (0.6 + 0.5 * [0.62, 0.8, 0.84, 0.72][i % 4]) };
    const from: Pose = first ? dance : { ...orbitPose(L, i, t), x: L.cx + (i % 2 ? 1 : -1) * L.W * 0.7, y: L.cy + (i - 5.5) * 120 };
    const p = mixPose(from, orbitPose(L, i, t), gather);
    const jump = first ? -40 * beatPulse(t + i * 0.25) * (1 - gather) : 0;
    return {
      kind: k,
      pose: {
        ...p, y: p.y + jump, rot: (first ? 10 * sway(t + i * 0.25, 2) : 0) * (1 - gather),
        armL: first ? 2.2 + 0.5 * Math.sin(t * 7 + i) : 0.5, armR: first ? 2.2 + 0.5 * Math.sin(t * 7 + i + 2) : 0.5,
        opacity: first ? 1 : gather > 0.01 ? 1 : 0,
      },
    };
  });
  const notes = Array.from({ length: 10 }, (_, k) => {
    const s0 = t0 + k * 0.6;
    const a = t - s0;
    if (a < 0 || a > 2.5) return null;
    return <Note key={k} x={rnd(k * 3) * L.W} y={L.bot - a * 220} s={44} color={['#ff8fc0', '#ffd23f', '#7fe9e2', '#b9ff8f'][k % 4]} rot={Math.sin(a * 4) * 15} opacity={(1 - a / 2.5) * (1 - gather)} />;
  });
  return (
    <g>
      <Orbits L={L} opacity={gather} />
      <Sun x={L.cx} y={L.cy} r={(L.P ? 95 : 85) * prog(t, t1 - 3.4, t1 - 1.5, back)} t={t} />
      {notes}
      {drawCast(cast, t, 'db', gather > 0.5)}
    </g>
  );
}

function beltFlight(t: number, L: L) {
  // After chorus 1: the rocket flies on past the asteroid belt to meet the big planets.
  const t0 = T.c1end, t1 = T.v5;
  const p = prog(t, t0 + 0.2, t1 - 0.4, (x) => x);
  const rx = mix(-200, L.W + 260, p);
  const ry = L.cy + Math.sin(t * 2.2) * 40;
  const rocks = Array.from({ length: L.P ? 14 : 18 }, (_, k) => {
    const depth = 0.5 + rnd(k * 7) * 0.8;
    const span = L.W + 400;
    const x = ((rnd(k) * span - (t - t0) * 260 * depth) % span + span) % span - 200;
    const y = L.P ? 250 + rnd(k * 3) * 1200 : 80 + rnd(k * 3) * 740;
    return <Rock key={k} x={x} y={y} s={28 * depth} rot={t * 40 * (k % 2 ? 1 : -1) + k * 30} seed={k} />;
  });
  return (
    <g>
      {rocks}
      <Rocket x={rx} y={ry} s={L.P ? 0.85 : 0.75} rot={90} flame={1} t={t} />
      <g opacity={prog(t, t1 - 2.4, t1 - 1.2)}>
        <Planet uid="belt-jup" kind="jupiter" t={t} x={L.W + 120 - prog(t, t1 - 2.4, t1) * 160} y={L.cy - 40} r={L.P ? 260 : 300} arms={false} />
      </g>
    </g>
  );
}

// ------------------------------------------------------------------ Chorus (shared by both choruses)
function chorusScene(t: number, L: L, c: string) {
  const id = (s: string) => `${c}${s}`;
  const sA = ls(id('a')), sC = ls(id('c')), sG = ls(id('g')), sH = ls(id('h')), end = le(id('h'));
  const assemble = c === 'c1' ? 1 : prog(t, sA - 0.5, sA + 0.6, out);
  const rowness = prog(t, sC - 0.45, sC + 0.05) * (1 - prog(t, sG - 0.45, sG + 0.15));
  const counts = line(id('c')).words.map((w) => w.s);
  const claps = [wn(id('e'), 0), ...wt(id('e'), /clap/i).slice(1)];
  const spins = [wn(id('f'), 0), ...wt(id('f'), /^round/i)];
  const gos = wt(id('a'), /^go/i).concat(wt(id('g'), /^go/i));
  const hello = wt(id('h'), /hello/i)[0];
  const sD = ls(id('d')), sE = ls(id('e')), sF = ls(id('f'));
  const great = wt(id('d'), /great/i)[0];
  const sing = singing(t);
  const cast: Cast = ORDER.map((k, i) => {
    const o = orbitPose(L, i, t, mix(0.2, 1, assemble));
    const rw = rowPose(L, i);
    const p = mixPose(o, rw, rowness);
    const counted = t >= counts[i] - 0.05 && t < sG;
    const cpop = hits(t, [counts[i]], 0.45);
    const dancing = win(t, sD, sE, 0.2);
    const clapping = win(t, sE - 0.1, sF, 0.1);
    const spinT = spins.reduce((acc, s0, j) => acc + prog(t, s0, s0 + 0.5, out) * (j % 2 ? -1 : 1), 0);
    const waving = t > sH - 0.2;
    const goPop = hits(t, gos, 0.3);
    return {
      kind: k,
      pose: {
        ...p,
        r: p.r * (1 + 0.35 * cpop + 0.08 * goPop) * (counted && rowness > 0.5 ? 1.06 : 1),
        y: p.y + hop(t, i, 10 + 26 * dancing) - 30 * cpop,
        rot: 12 * dancing * sway(t + i * 0.3, 2) + 360 * spinT,
        clap: clapping * hits(t, claps, 0.32),
        armL: waving ? wave(t, i + 1) : dancing > 0.3 ? 2.3 + 0.4 * Math.sin(t * 9 + i) : clapping > 0.3 ? 1.2 : 0.5 + 0.15 * sway(t),
        armR: waving ? wave(t, i) : dancing > 0.3 ? 2.3 + 0.4 * Math.sin(t * 9 + i + 1.5) : clapping > 0.3 ? 1.2 : 0.5 - 0.15 * sway(t),
        mouth: sing, expr: hits(t, [great], 0.6) > 0.2 ? 'wow' : 'happy',
        opacity: assemble > 0.01 ? 1 : 0,
      },
    };
  });
  const sunR = (L.P ? 95 : 85) * mix(1, L.P ? 0.85 : 0.7, rowness) * (1 + 0.06 * beatPulse(t));
  const sunY = L.P ? L.cy : mix(L.cy, 120, rowness);
  return (
    <g>
      <Orbits L={L} opacity={(1 - rowness) * assemble} grow={mix(0.2, 1, assemble)} />
      <Sun x={L.cx} y={sunY} r={sunR * (c === 'c1' ? 1 : prog(t, sA - 0.6, sA, back))} t={t} mouth={sing} armL={t > sH - 0.2 ? wave(t, 5) : 0.6} armR={t > sH - 0.2 ? wave(t, 2) : 0.6} />
      {drawCast(cast, t, c, rowness < 0.5)}
      {ORDER.map((k, i) => {
        const p = rowPose(L, i);
        const s = prog(t, counts[i] - 0.05, counts[i] + 0.25, back) * (1 - prog(t, sD - 0.3, sD));
        return <NumberBadge key={k} x={L.P ? p.x + (i % 2 ? 1 : -1) * (p.r + 20) : p.x} y={p.y - p.r - (L.P ? 20 : 60)} s={s * (L.P ? 0.5 : 0.45)} n={i + 1} color={PAL[k].dark} />;
      })}
      {claps.slice(1).map((s0, j) => (
        <BigText key={`cl${j}`} x={L.cx + (L.P ? [-330, 0, 330] : [-640, -330, 400])[j % 3]} y={L.P ? [250, 330, 250][j % 3] : 110} size={L.P ? 80 : 90} text="CLAP!" s={prog(t, s0 - 0.05, s0 + 0.2, back) * (1 - prog(t, sF - 0.2, sF + 0.1))} color={['#ff8fc0', '#ffd23f', '#7fe9e2'][j % 3]} rot={(j - 1) * 8} />
      ))}
      {claps.map((s0, j) => <Burst key={`cb${j}`} x={L.cx + (j - 1.5) * (L.P ? 260 : 460)} y={L.P ? 260 : 110} age={t - s0} seed={j * 17} spread={150} n={10} />)}
      {spins.map((s0, j) => {
        const a = t - s0;
        if (a < 0 || a > 0.7) return null;
        return (
          <g key={`sw${j}`} opacity={1 - a / 0.7}>
            {ORDER.map((k, i) => {
              const p = rowPose(L, i);
              return <path key={k} d={`M${p.x - p.r * 1.5},${p.y} A${p.r * 1.5},${p.r * 0.5} 0 0 0 ${p.x + p.r * 1.5},${p.y}`} transform={`rotate(${a * 300 * (j % 2 ? -1 : 1)} ${p.x} ${p.y})`} fill="none" stroke="#ffffff" strokeWidth={7} strokeLinecap="round" strokeDasharray="30 22" />;
            })}
          </g>
        );
      })}
      <Burst x={L.cx} y={L.P ? 260 : 130} age={t - great} seed={77} spread={500} n={20} size={26} />
      {/* "Hello!" bubbles */}
      {ORDER.filter((_, i) => i % 2 === 0).map((k, j) => {
        const i = ORDER.indexOf(k);
        const p = orbitPose(L, i, t);
        const s = prog(t, hello - 0.1 + j * 0.06, hello + 0.25 + j * 0.06, back) * (1 - prog(t, end + 0.6, end + 1.0));
        return <BigText key={`h${k}`} x={p.x} y={p.y - p.r - 60} size={L.P ? 64 : 58} text="Hello!" color="#ffffff" s={s} rot={(j - 1.5) * 6} />;
      })}
    </g>
  );
}

// ------------------------------------------------------------------ Learning Time quiz
const QUIZ: { a: string; kind: Kind; extra?: number[] }[] = [
  { a: 'a1', kind: 'earth' },
  { a: 'a2', kind: 'saturn', extra: [107.06] }, // the backing vocals shout "Saturn!" a second time
  { a: 'a3', kind: 'jupiter' },
  { a: 'a4', kind: 'mars' },
];
function quizScene(t: number, L: L) {
  const t0 = T.c2end;
  const banner = prog(t, t0 + 0.8, t0 + 1.5, elastic) * (1 - prog(t, T.q1 - 0.8, T.q1 - 0.2));
  const toRow = prog(t, t0 + 0.2, t0 + 1.6);
  const qs = ['q1', 'q2', 'q3', 'q4'].map((id) => ls(id));
  const ans = QUIZ.map((q) => ls(q.a));
  const holdEnd = [ls('q2') + 1.3, ls('q3') - 0.25, ls('q4') + 0.9, ls('b5') + 0.6];
  const names = line('b5').words;
  const nameT = ORDER.map((_, i) => mix(names[0].s, names[names.length - 1].e, i / 7));
  const game = wt('b6', /game/i)[0];
  const asking = t >= T.q1 - 0.2 && t < ls('b5') && !ans.some((a, j) => t >= a - 0.05 && t < holdEnd[j]);
  const hero = QUIZ.findIndex((q, j) => t >= ans[j] - 0.05 && t < holdEnd[j] + 0.4);
  const cast: Cast = ORDER.map((k, i) => {
    const o = orbitPose(L, i, t);
    const p = mixPose(o, rowPose(L, i), toRow);
    const q = QUIZ.findIndex((z) => z.kind === k);
    const known = q >= 0 && t >= ans[q];
    const lift = q >= 0 ? prog(t, ans[q] - 0.05, ans[q] + 0.4, back) * (1 - prog(t, holdEnd[q], holdEnd[q] + 0.4)) : 0;
    const heroPose: Pose = { x: L.cx, y: L.P ? L.cy : L.cy - 20, r: (L.P ? 260 : 220) * (k === 'jupiter' ? 1.15 : k === 'saturn' && L.P ? 0.8 : 1) };
    const pp = mixPose(p, heroPose, lift);
    const dim = hero >= 0 && QUIZ[hero].kind !== k ? 0.35 : 1;
    const joy = t > ls('b6') ? 1 : 0;
    return {
      kind: k,
      pose: {
        ...pp, z: lift > 0 ? 9999 : pp.y,
        y: pp.y + hop(t, i, joy ? 30 : 8),
        opacity: dim, expr: asking ? 'think' : lift > 0.2 ? 'wow' : 'happy', look: asking ? [0, -1] : [0, 0],
        armL: lift > 0.2 || joy ? wave(t, i + 1) : 0.5, armR: lift > 0.2 || joy ? wave(t, i) : asking ? 1.9 : 0.5,
        mouth: singing(t) * (asking ? 0 : 1), ringSpin: k === 'saturn' ? t * (1 + 3 * lift) : undefined,
      },
    };
  });
  const sunR = (L.P ? 80 : 62) * prog(t, t0 + 0.4, t0 + 1.4, back);
  const sunY = L.P ? L.cy : 120;
  return (
    <g>
      <Sun x={L.cx} y={sunY} r={sunR} t={t} arms={!L.P} armR={asking ? 2.0 : 0.5} expr={asking ? 'think' : 'happy'} />
      {drawCast(cast, t, 'qz', true)}
      {/* question mark bubble */}
      <BigText x={L.P ? L.cx : L.cx + 150} y={L.P ? L.cy - 170 : 110} size={L.P ? 150 : 120} text="?" color="#ffd23f" s={(asking ? 1 : 0) * (1 + 0.12 * beatPulse(t))} rot={Math.sin(t * 4) * 10} />
      {QUIZ.map((q, j) => {
        const pop = prog(t, ans[j] - 0.05, ans[j] + 0.3, back) * (1 - prog(t, holdEnd[j], holdEnd[j] + 0.3));
        const bursts = [ans[j], ...(q.extra ?? [])];
        return (
          <g key={q.a}>
            <BigText x={L.cx} y={L.P ? 360 : 110} size={L.P ? 130 : 110} text={`${NAME[q.kind]}!`} color={PAL[q.kind].label} s={pop} rot={-3} />
            <Check x={L.cx + (L.P ? 230 : 230)} y={(L.P ? L.cy : L.cy - 20) - (L.P ? 230 : 190)} s={pop} />
            {bursts.map((b, m) => <Burst key={m} x={L.cx} y={L.P ? L.cy : L.cy - 20} age={t - b} seed={j * 9 + m} spread={L.P ? 420 : 380} n={18} size={28} />)}
          </g>
        );
      })}
      {/* gold stars over planets we've answered */}
      {ORDER.map((k, i) => {
        const q = QUIZ.findIndex((z) => z.kind === k);
        const at = q >= 0 ? ans[q] + 0.6 : nameT[i];
        const p = rowPose(L, i);
        const s = prog(t, at, at + 0.3, back);
        return <StarShape key={`st${k}`} x={p.x + p.r * 0.8} y={p.y - p.r * 0.9} s={s * (L.P ? 34 : 28)} rot={Math.sin(t * 3 + i) * 12} />;
      })}
      {/* "we know their names": labels pop under each planet */}
      {ORDER.map((k, i) => {
        const p = rowPose(L, i);
        const s = prog(t, nameT[i] - 0.05, nameT[i] + 0.25, back);
        return <BigText key={`nm${k}`} x={p.x} y={p.y + p.r + (L.P ? 40 : 52)} size={L.P ? 46 : 40} text={NAME[k]} color={PAL[k].label} s={s} stroke={L.P ? 9 : 8} />;
      })}
      <Confetti W={L.W} H={L.H} t={t} t0={game - 0.1} amount={0.8} />
      {/* LEARNING TIME! banner */}
      {banner > 0.01 && (
        <g transform={`translate(${L.cx},${L.P ? 360 : 190}) scale(${banner}) rotate(${Math.sin(t * 2) * 2})`}>
          <rect x={L.P ? -470 : -560} y={-110} width={L.P ? 940 : 1120} height={220} rx={110} fill="#ffd23f" stroke={INK} strokeWidth={12} />
          <text y={42} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={L.P ? 118 : 130} fill="#ffffff" stroke={INK} strokeWidth={16} paintOrder="stroke" strokeLinejoin="round">Learning Time!</text>
          <StarShape x={L.P ? -470 : -560} y={-90} s={70} rot={t * 40} face />
          <StarShape x={L.P ? 470 : 560} y={90} s={60} rot={-t * 40} color="#ff8fc0" face />
        </g>
      )}
    </g>
  );
}

// ------------------------------------------------------------------ Final chorus
function finalScene(t: number, L: L) {
  const t0 = T.f1;
  const named = [...wt('f1', /mercury|venus|earth|mars/i), ...wt('f2', /jupiter|saturn/i), ...wt('f3', /uranus|neptune/i)];
  const stars = wt('f2', /stars/i)[0];
  const sF4 = ls('f4'), sF5 = ls('f5'), sF6 = ls('f6'), sF7 = ls('f7'), sF8 = ls('f8');
  const every = wt('f4', /everywhere/i)[0];
  const scatter = prog(t, sF4 - 0.2, every + 0.2) * (1 - prog(t, sF5 - 0.5, sF5 + 0.3));
  const orbit = prog(t, sF5 - 0.5, sF5 + 0.3);
  const hoorays = wt('f7', /hooray/i);
  const grow = wt('f6', /grow/i)[0];
  const sing = singing(t);
  const cast: Cast = ORDER.map((k, i) => {
    const rw = rowPose(L, i);
    const sc = scatterPose(L, i, t);
    const ob = orbitPose(L, i, t);
    let p = mixPose(rw, sc, scatter);
    p = mixPose(p, ob, orbit);
    const callout = hits(t, [named[i]], 0.6);
    const cheer = t >= sF7 - 0.1 && t < sF8;
    return {
      kind: k,
      pose: {
        ...p, r: p.r * (1 + 0.45 * callout + 0.15 * prog(t, grow - 0.1, grow + 0.4, back) * (1 - prog(t, sF7, sF7 + 0.4))),
        y: p.y + hop(t, i, cheer ? 40 : 12) - 40 * callout,
        armL: cheer ? 2.6 + 0.3 * Math.sin(t * 10 + i) : callout > 0.2 ? 2.4 : 0.5 + 0.15 * sway(t),
        armR: cheer ? 2.6 + 0.3 * Math.sin(t * 10 + i + 2) : callout > 0.2 || t > ls('f3') ? wave(t, i) : 0.5,
        mouth: sing, expr: callout > 0.3 ? 'wow' : 'happy',
      },
    };
  });
  const sunR = (L.P ? 95 : 85) * (1 + 0.06 * beatPulse(t));
  const sunY = L.P ? L.cy : mix(120, L.cy, orbit);
  const rocketP = prog(t, sF8 - 0.1, le('f8') + 0.2, (x) => x);
  const hearts = Array.from({ length: 12 }, (_, k) => {
    const s0 = sF6 + k * 0.17;
    const a = t - s0;
    if (a < 0 || a > 2.2) return null;
    const p = orbitPose(L, k % 8, s0);
    return <Heart key={k} x={p.x + Math.sin(a * 3 + k) * 20} y={p.y - a * 220} s={34 * (1 - a / 2.6)} opacity={1 - a / 2.2} color={k % 2 ? '#ff6f9f' : '#ff9ccc'} />;
  });
  return (
    <g>
      <Orbits L={L} opacity={orbit} />
      <Sun x={L.cx} y={sunY} r={sunR * (L.P || orbit > 0.5 ? 1 : 0.7)} t={t} mouth={sing} armL={wave(t, 3)} armR={wave(t, 1)} />
      {drawCast(cast, t, 'fn', orbit > 0.5)}
      {named.map((s0, i) => {
        const k = ORDER[i];
        const p = rowPose(L, i);
        const s = prog(t, s0 - 0.05, s0 + 0.3, back) * (1 - prog(t, sF4 - 0.3, sF4));
        return (
          <g key={k}>
            <Burst x={p.x} y={p.y} age={t - s0} seed={i * 5 + 100} spread={p.r * 2.2} n={10} />
            <BigText x={p.x} y={p.y + p.r + (L.P ? 38 : 34 + p.r * 0.45)} size={L.P ? 46 : 40} text={NAME[k]} color={PAL[k].label} s={s} stroke={8} />
          </g>
        );
      })}
      {Array.from({ length: 16 }, (_, k) => {
        const s = prog(t, stars + k * 0.04, stars + 0.3 + k * 0.04, back) * (1 - prog(t, sF4 - 0.2, sF4 + 0.3));
        return <StarShape key={`fs${k}`} x={rnd(k * 9 + 1) * L.W} y={L.top + rnd(k * 5 + 2) * (L.bot - L.top)} s={s * (26 + 16 * rnd(k)) * (1 + 0.2 * Math.sin(t * 6 + k))} rot={t * 50 + k * 20} color={k % 3 ? '#ffd23f' : '#fff3a0'} />;
      })}
      {hearts}
      {hoorays.map((s0, j) => (
        <g key={`hr${j}`}>
          <Burst x={L.cx + (j ? 1 : -1) * (L.P ? 260 : 600)} y={L.P ? 330 : 170} age={t - s0} seed={j * 31} spread={L.P ? 260 : 320} n={20} size={30} />
          <BigText x={L.cx + (j ? 1 : -1) * (L.P ? 230 : 520)} y={L.P ? 330 : 170} size={L.P ? 96 : 100} text="Hooray!" color={j ? '#7fe9e2' : '#ff8fc0'} s={prog(t, s0 - 0.05, s0 + 0.25, back) * (1 - prog(t, sF8 - 0.2, sF8 + 0.2))} rot={j ? 6 : -6} />
        </g>
      ))}
      <Confetti W={L.W} H={L.H} t={t} t0={hoorays[0]} amount={1.2} />
      {rocketP > 0 && rocketP < 1 && (
        <g>
          {Array.from({ length: 8 }, (_, k) => {
            const q = rocketP - k * 0.04;
            if (q < 0) return null;
            return <Twinkle key={k} x={mix(-200, L.W + 200, q)} y={mix(L.P ? 1350 : 780, L.P ? 300 : 120, q)} s={20 - k * 1.5} opacity={1 - k / 9} rot={t * 200} />;
          })}
          <Rocket x={mix(-200, L.W + 200, rocketP)} y={mix(L.P ? 1350 : 780, L.P ? 300 : 120, rocketP)} s={L.P ? 0.7 : 0.6} rot={L.P ? 35 : 62} flame={1} t={t} />
        </g>
      )}
    </g>
  );
}

// ------------------------------------------------------------------ Outro + end card
function outroScene(t: number, L: L) {
  const t0 = T.o1;
  const end = T.o4end;
  const sleepy = prog(t, ls('o4') + 0.8, end + 0.6);
  const card = prog(t, end + 0.2, end + 1.0, back);
  const fade = prog(t, tl.total - 1.4, tl.total - 0.1);
  const sunR = (L.P ? 110 : 130) * prog(t, t0 - 0.5, t0 + 0.3, back) * mix(1, 0.75, card);
  const sunY = mix(L.P ? L.cy + 20 : L.cy + 190, L.P ? 930 : 620, card);
  const smile = wt('o3', /smile/i)[0];
  const cast: Cast = ORDER.map((k, i) => {
    const rw = rowPose(L, i);
    const arc: Pose = L.P ? { ...rw, x: rw.x + (i % 2 ? 30 : -30) } : { ...rw, y: L.cy - 140 + Math.pow((i - 3.5) / 3.5, 2) * 150 };
    const cardPose: Pose = L.P
      ? { x: 140 + (i % 4) * 267, y: 1180 + Math.floor(i / 4) * 190, r: 70 * (0.6 + 0.5 * [0.62, 0.8, 0.84, 0.72, 1.3, 1.02, 0.92, 0.9][i]) }
      : { x: 300 + i * 190, y: 820, r: 52 * (0.6 + 0.5 * [0.62, 0.8, 0.84, 0.72, 1.3, 1.02, 0.92, 0.9][i]) };
    const p = mixPose(arc, cardPose, card);
    const waveBig = t > ls('o3') - 0.1 && t < ls('o4');
    return {
      kind: k,
      pose: {
        ...p, y: p.y + hop(t, i, 10 * (1 - sleepy)),
        armL: waveBig ? wave(t, i + 1, 10) : sleepy > 0.5 ? 0.3 : 0.5, armR: sleepy > 0.5 && card < 0.5 ? 0.3 : wave(t, i, 8),
        mouth: singing(t), expr: sleepy > 0.5 && card < 0.5 ? 'sleepy' : hits(t, [smile], 1.0) > 0.1 ? 'wink' : 'happy',
      },
    };
  });
  const hearts = Array.from({ length: 10 }, (_, k) => {
    const s0 = ls('o2') + k * 0.2;
    const a = t - s0;
    if (a < 0 || a > 2.4) return null;
    return <Heart key={k} x={rnd(k * 4) * L.W} y={L.bot - a * 260} s={30 + 10 * rnd(k)} opacity={1 - a / 2.4} />;
  });
  return (
    <g>
      <Sun x={L.cx} y={sunY} r={sunR} t={t} mouth={singing(t)} expr={sleepy > 0.5 && card < 0.5 ? 'sleepy' : 'happy'} armL={sleepy > 0.5 && card < 0.5 ? 0.3 : wave(t, 4, 7)} armR={wave(t, 1, 7)} />
      {hearts}
      {drawCast(cast, t, 'ou')}
      <g opacity={card}>
        <BigText x={L.cx} y={L.P ? 330 : 150} size={L.P ? 120 : 120} s={card} text={L.P ? 'Around the Sun' : 'Around the Sun We Go!'} color="#ffd23f" />
        {L.P && <BigText x={L.cx} y={470} size={120} s={card} text="We Go!" color="#7fe9e2" />}
        <BigText x={L.cx} y={L.P ? 680 : 330} size={L.P ? 110 : 96} s={prog(t, end + 0.7, end + 1.3, elastic)} text="Bye-bye!" color="#ff8fc0" rot={Math.sin(t * 3) * 4} />
      </g>
      <rect x={0} y={0} width={L.W} height={L.H} fill="#0b0726" opacity={fade} />
    </g>
  );
}

// ------------------------------------------------------------------ dispatcher
export function stageAt(t: number, L: L): React.ReactNode {
  if (t < T.i1 - 0.05) return titleScene(t, L);
  if (t < T.i5 - 0.25) return introScene(t, L);
  if (t < T.v1 - 0.45) return launchScene(t, L);
  if (t < T.v4end + 0.25) return verseScene(t, L, ['v1', 'v2', 'v3', 'v4'], ['mercury', 'venus', 'earth', 'mars']);
  if (t < T.c1 - 0.15) return danceBreak(t, L);
  if (t < T.c1end + 0.5) return chorusScene(t, L, 'c1');
  if (t < T.v5 - 0.45) return beltFlight(t, L);
  if (t < T.c2 - 0.3) return verseScene(t, L, ['v5', 'v6', 'v7', 'v8'], ['jupiter', 'saturn', 'uranus', 'neptune']);
  if (t < T.c2end + 0.2) return chorusScene(t, L, 'c2');
  if (t < T.b6end + 1.0) return quizScene(t, L);
  if (t < T.o1 - 0.3) return finalScene(t, L);
  return outroScene(t, L);
}

/** Star speed-lines while the rocket climbs (used by the background). */
export const starSpeed = (t: number) => {
  const up = win(t, T.blast + 1.0, T.v1 - 0.8, 0.5);
  const side = 0.8 * win(t, T.c1end + 0.4, T.v5 - 0.8, 0.5);
  return up >= side ? { speed: up, dir: 'down' as const } : { speed: side, dir: 'left' as const };
};

export const SCENE_TIMES = T;
export { sec };
