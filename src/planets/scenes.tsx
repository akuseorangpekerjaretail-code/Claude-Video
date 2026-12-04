// Scene-by-scene choreography for "Where Are the Planets?".
// Every cue is pinned to a sung word (see story/planets-storyboard.md).
// Each scene draws for both 16:9 and 9:16: `c.at(landscapeXY, portraitXY)` places things.
import React from 'react';
import { Easing } from 'remotion';
import { BigWord, Burst, Confetti, Heart, Host, INFO, Kind, NameTag, ORDER, Planet, Prop, PropKind, Rocket, Sparkle } from './art';
import { BEAT, L, beatPulse, clamp01, hits, mix, pop, prog, rnd, sway, talk, ws } from './timeline';

export type Ctx = {
  t: number; W: number; H: number; P: boolean;
  at: (l: [number, number], p: [number, number]) => [number, number];
  v: (l: number, p: number) => number;
};

export type Scene = { id: string; a: number; b: number; bg: [string, string]; draw: (c: Ctx) => React.ReactNode; tracker?: boolean };

const sz = (k: Kind) => 30 + INFO[k].r * 0.35; // planet size when all eight share the screen
const lead = (t: number) => talk(t, ['lead']);
const kids = (t: number) => talk(t, ['kids', 'all']);
const wave = (t: number, ph = 0) => 135 + 28 * Math.sin(t * 9 + ph);
const bob = (t: number, k = 0, amp = 10) => Math.sin(t * 2.4 + k * 1.3) * amp;
const jumpOn = (t: number, times: number[]) => hits(t, times, 0.42);

// ------------------------------------------------------------------ layouts
const lineup = (c: Ctx, i: number): [number, number, number] => {
  const k = ORDER[i];
  if (!c.P) return [c.W * (0.1 + (i * 0.8) / 7), c.H * (0.45 + (i % 2 ? 0.06 : -0.06)), sz(k) * 0.95];
  return [c.W * (i % 2 ? 0.7 : 0.3), c.H * (0.19 + Math.floor(i / 2) * 0.135), sz(k) * 1.12];
};
const grid = (c: Ctx, i: number): [number, number, number] => {
  const k = ORDER[i];
  if (!c.P) return [c.W * (0.2 + (i % 4) * 0.2), c.H * (i < 4 ? 0.3 : 0.62), sz(k) * 1.05];
  return [c.W * (i % 2 ? 0.72 : 0.28), c.H * (0.16 + Math.floor(i / 2) * 0.14), sz(k) * 1.1];
};
const orbitCenter = (c: Ctx) => c.at([0.5, 0.45], [0.5, 0.43]);
const orbitR = (c: Ctx, i: number): [number, number] => {
  if (!c.P) {
    return [250 + i * 86, 165 + i * 25];
  }
  const rx = 180 + i * 44;
  return [rx, rx * 1.05];
};
const orbitPos = (c: Ctx, i: number, theta: number): [number, number] => {
  const [cx, cy] = orbitCenter(c);
  const [rx, ry] = orbitR(c, i);
  return [cx + Math.cos(theta) * rx, cy + Math.sin(theta) * ry];
};
const orbitTheta = (i: number, t: number, speed = 1) => i * 2.1 + 0.6 + (t * speed * 0.9) / (1 + i * 0.3);

const OrbitLines: React.FC<{ c: Ctx; opacity: number }> = ({ c, opacity }) => {
  const [cx, cy] = orbitCenter(c);
  return (
    <g opacity={opacity}>
      {ORDER.map((_, i) => {
        const [rx, ry] = orbitR(c, i);
        return <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke="#c9b6ff" strokeOpacity={0.35} strokeWidth={3} strokeDasharray="10 14" />;
      })}
    </g>
  );
};

/** Planets moving around the Sun; the ones behind the Sun are drawn first. */
const orbitPlanets = (c: Ctx, theta: (i: number) => number, extra: (i: number, k: Kind) => Partial<React.ComponentProps<typeof Planet>> & { show?: number; from?: [number, number] }, sunR: number, sunExtra: Partial<React.ComponentProps<typeof Planet>> = {}) => {
  const { t } = c;
  const [cx, cy] = orbitCenter(c);
  const items = ORDER.map((k, i) => {
    const th = theta(i);
    const e = extra(i, k);
    const show = e.show ?? 1;
    let [x, y] = orbitPos(c, i, th);
    if (e.from && show < 1) {
      x = mix(e.from[0], x, show);
      y = mix(e.from[1], y, show);
    }
    const { show: _s, from: _f, ...rest } = e;
    return { k, i, x, y, back: Math.sin(th) < 0, el: show > 0.01 ? <Planet key={k} kind={k} x={x} y={y} r={sz(k) * (c.P ? 0.78 : 0.82) * Math.min(1, show * 1.2)} t={t} seed={i + 1} {...rest} /> : null };
  });
  return (
    <g>
      {items.filter((p) => p.back).map((p) => p.el)}
      <Planet kind="sun" x={cx} y={cy} r={sunR} t={t} seed={42} {...sunExtra} />
      {items.filter((p) => !p.back).map((p) => p.el)}
    </g>
  );
};

// ------------------------------------------------------------------ found-planets tracker (top of the screen)
const FOUND: Record<Kind, number> = {
  mercury: ws(7, 5), venus: ws(10, 0), earth: ws(11, 3), mars: ws(13, 3),
  jupiter: ws(23, 3), saturn: ws(25, 3), uranus: ws(27, 3), neptune: 76.55, sun: 0,
};
export const Tracker: React.FC<{ c: Ctx; opacity: number }> = ({ c, opacity }) => {
  if (opacity <= 0.01) return null;
  const { t } = c;
  const y = c.v(0.075, 0.085) * c.H;
  const gap = c.P ? 118 : 96;
  const r = c.P ? 36 : 30;
  const x0 = c.W / 2 - (gap * 7) / 2;
  return (
    <g opacity={opacity}>
      <rect x={x0 - r - 22} y={y - r - 14} width={gap * 7 + 2 * r + 44} height={2 * r + 28} rx={r + 14} fill="#1d1550" opacity={0.55} />
      {ORDER.map((k, i) => {
        const f = pop(t, FOUND[k], 0.5);
        const x = x0 + i * gap;
        return (
          <g key={k}>
            <circle cx={x} cy={y} r={r} fill="none" stroke="#8e7cff" strokeWidth={3} strokeDasharray="7 7" opacity={1 - f} />
            {f < 0.5 && <text x={x} y={y + r * 0.36} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={r} fill="#8e7cff">?</text>}
            <Planet kind={k} x={x} y={y - jumpOn(t, [FOUND[k] + 0.5]) * 12} r={r * (k === 'saturn' ? 0.62 : 0.9) * f} t={t} seed={i + 20} face={false} />
            <Burst x={x} y={y} t={t} t0={FOUND[k]} size={r * 1.4} />
          </g>
        );
      })}
    </g>
  );
};

// ------------------------------------------------------------------ hide-and-seek verse scene
type Hunt = {
  kind: Kind; prop: PropKind; a: number; q: number; reveal: number;
  scale?: number;
  planet?: (c: Ctx, st: { x: number; y: number; r: number }) => Partial<React.ComponentProps<typeof Planet>> & { dx?: number; dy?: number; rs?: number };
  fx?: (c: Ctx, st: { x: number; y: number; r: number }) => React.ReactNode;
  host?: (c: Ctx) => Partial<React.ComponentProps<typeof Host>>;
};

const huntScene = (h: Hunt) => (c: Ctx) => {
  const { t } = c;
  const [px, py] = c.at([0.63, 0.47], [0.56, 0.39]);
  const [fx, fy] = c.at([0.63, 0.42], [0.56, 0.36]);
  const [hx, hy] = c.at([0.22, 0.58], [0.26, 0.66]);
  const hs = c.v(330, 300);
  const R = INFO[h.kind].r * (h.scale ?? 1.25);
  const propS = 190;
  const enter = pop(t, h.a + 0.05, 0.55);
  const rv = prog(t, h.reveal, h.reveal + 0.5, Easing.out(Easing.back(1.8)));
  // While hiding, the planet bobs up so its eyes peek over the hiding place, twice per bar.
  const peekWave = Math.max(0, Math.sin(((t - h.q) / (BEAT * 2)) * Math.PI));
  const peek = t < h.q ? 0.15 : peekWave;
  const hideR = Math.min(R, 68);
  const hiddenY = py + 20 - peek * 62;
  const x = mix(px, fx, rv), y = mix(hiddenY, fy, rv) - beatPulse(t) * 10 * rv;
  const r = mix(hideR, R, rv);
  const st = { x, y, r };
  const pe = h.planet ? h.planet(c, st) : {};
  const { dx = 0, dy = 0, rs = 1, ...pp } = pe;
  const propOut = prog(t, h.reveal - 0.05, h.reveal + 0.35, Easing.in(Easing.back(1.5)));
  const searching = t >= h.q - 0.2 && t < h.reveal;
  const host: React.ComponentProps<typeof Host> = {
    x: hx, y: hy + bob(t, 0, 6), s: hs, t, talk: lead(t),
    shade: searching ? prog(t, h.q - 0.2, h.q + 0.2) * (1 - prog(t, h.reveal - 0.2, h.reveal)) : 0,
    look: searching ? [1, -0.6] : [0.8, 0],
    armL: 15 + 140 * hits(t, [h.reveal], 1.1),
    armR: t > h.reveal ? 20 + 115 * hits(t, [h.reveal], 1.1) : 20,
    jump: hits(t, [h.reveal], 0.5) * 0.6,
    ...(h.host ? h.host(c) : {}),
  };
  return (
    <g>
      {t >= h.reveal + 0.25 && <circle cx={x + dx} cy={y + dy} r={r * rs * 1.25} fill={INFO[h.kind].light} opacity={0.12 + 0.06 * beatPulse(t)} />}
      <Planet kind={h.kind} x={x + dx} y={y + dy} r={r * rs * Math.min(1, enter * 1.3)} t={t} seed={3} look={t < h.reveal ? [0, -0.6] : [-1, 0.1]}
        talk={t > h.reveal ? lead(t) * 0.5 : 0} happy={hits(t, [h.reveal], 0.6)} arms={t > h.reveal ? [wave(t), 20 + 15 * sway(t)] : undefined} {...pp} />
      <Prop kind={h.prop} x={px} y={py + 40 + propOut * 120} s={propS * enter * (1 - propOut)} t={t} wobble={searching ? 0.5 + 0.5 * peekWave : 0} opacity={1 - propOut} />
      {searching && (
        <BigWord text="?" x={px + 120} y={py - 130 - beatPulse(t) * 14} size={110} p={pop(t, h.q, 0.4)} color="#ffffff" rot={sway(t, 2) * 10} />
      )}
      <Burst x={fx} y={fy} t={t} t0={h.reveal} size={R * 1.1} color={INFO[h.kind].light} />
      <NameTag text={INFO[h.kind].name} x={fx} y={Math.min(fy + R * rs * 1.08 + 52, c.H * c.v(0.78, 0.6))} size={c.v(54, 58)} p={pop(t, h.reveal + 0.25, 0.5)} color={INFO[h.kind].base} />
      {h.fx && h.fx(c, st)}
      <Host {...host} />
    </g>
  );
};

// ------------------------------------------------------------------ scenes
const TITLE_COLORS = ['#ff6d45', '#ffc54d', '#72e2db', '#ff7ab8', '#8dff9a', '#ffd84d', '#9fb3ff'];
const TitleText: React.FC<{ c: Ctx; x: number; y: number; scale: number; opacity: number }> = ({ c, x, y, scale, opacity }) => {
  if (opacity <= 0.01) return null;
  const { t } = c;
  const rows = c.P ? ['WHERE ARE', 'THE', 'PLANETS?'] : ['WHERE ARE', 'THE PLANETS?'];
  const fs = c.P ? 132 : 150;
  let n = 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
      {rows.map((row, ri) => {
        const chars = row.split('');
        const cw = fs * 0.62;
        const w0 = -((chars.length - 1) * cw) / 2;
        return (
          <g key={ri} transform={`translate(0 ${(ri - (rows.length - 1) / 2) * fs * 1.08})`}>
            {chars.map((ch, k) => {
              const idx = n++;
              if (ch === ' ') return null;
              const p = pop(t, 0.05 + idx * 0.045, 0.45);
              const b = beatPulse(t - idx * 0.03) * 12;
              return (
                <BigWord key={k} text={ch} x={w0 + k * cw} y={-b} size={fs} p={p} color={TITLE_COLORS[idx % TITLE_COLORS.length]} rot={Math.sin(idx * 1.7) * 6} />
              );
            })}
          </g>
        );
      })}
    </g>
  );
};

const intro = (c: Ctx) => {
  const { t } = c;
  // title: big for "Hello, little astronauts!", then flies away
  const tOut = prog(t, 2.35, 3.3);
  const [tx, ty] = c.at([0.5, 0.3], [0.5, 0.26]);
  // host
  const toLeft = prog(t, 6.4, 7.2);
  const [h0x, h0y] = c.at([0.5, 0.66], [0.5, 0.6]);
  const [h1x, h1y] = c.at([0.36, 0.62], [0.32, 0.6]);
  const [rkx, rky] = c.at([0.7, 0.6], [0.72, 0.6]);
  const intoRocket = prog(t, 11.45, 11.95);
  const hx = mix(mix(h0x, h1x, toLeft), rkx, intoRocket), hy = mix(mix(h0y, h1y, toLeft), rky, intoRocket);
  const hs = c.v(330, 330) * (1 - 0.6 * intoRocket);
  // silhouettes of the hidden planets (upper arc around the host)
  const arc = (i: number, n = 8): [number, number] => {
    const a = Math.PI + ((i + 0.5) * Math.PI) / n;
    const [cx, cy] = c.at([0.5, 0.74], [0.5, 0.6]);
    const rx = c.v(0.43, 0.41) * c.W, ry = c.v(0.58, 0.42) * c.H;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  };
  const silIn = (i: number) => pop(t, ws(1, 0) + i * 0.11, 0.4);
  const silOut = prog(t, ws(2, 0), ws(2, 0) + 0.5);
  const props: Array<{ kind: PropKind; who: Kind; slot: number }> = [
    { kind: 'cloud', who: 'earth', slot: 0.6 },
    { kind: 'star', who: 'saturn', slot: 2.6 },
    { kind: 'moon', who: 'mars', slot: 4.4 },
    { kind: 'rock', who: 'neptune', slot: 6.4 },
  ];
  const propsIn = (k: number) => pop(t, ws(2, 1) + k * 0.15, 0.45);
  const propsOut = prog(t, 9.0, 9.6);
  // rocket
  const rocketIn = prog(t, ws(3, 0), ws(3, 0) + 0.8, Easing.out(Easing.back(1.3)));
  const launch = prog(t, 12.05, 12.9, Easing.inOut(Easing.cubic));
  const leave = prog(t, 14.75, 15.4, Easing.in(Easing.cubic));
  const [cx, cy] = c.at([0.5, 0.46], [0.5, 0.42]);
  const rx = mix(mix(c.W * 1.25, rkx, rocketIn), cx, launch) + leave * c.W * 0.85;
  const ry = mix(rky, cy, launch) + Math.sin(t * 3) * 14 * launch - hits(t, [9.4, 10.1, 11.1], 0.3) * 10;
  const rr = mix(0, 90, launch) + Math.sin(t * 2.2) * 4 * launch;
  const count = [ws(5, 0), ws(5, 1), ws(5, 2)];
  return (
    <g>
      {ORDER.map((k, i) => {
        const [x, y] = arc(i);
        const p = silIn(i) * (1 - silOut);
        return <Planet key={k} kind={k} x={x} y={y + bob(t, i, 8)} r={c.v(52, 58) * p} t={t} silhouette rot={sway(t, 2, i) * 8} />;
      })}
      {props.map((pr, k) => {
        const [x, y] = arc(pr.slot);
        const p = propsIn(k) * (1 - propsOut);
        const peek = Math.max(0, Math.sin((t - 4.6 - k * 0.45) * 3.2));
        return (
          <g key={pr.kind}>
            <Planet kind={pr.who} x={x} y={y + 10 - peek * 52 * p} r={52 * p} t={t} seed={k + 5} look={[0, -1]} happy={peek > 0.6 ? 1 : 0} />
            <Prop kind={pr.kind} x={x} y={y + 36} s={115 * p} t={t} wobble={peek * 0.4} />
          </g>
        );
      })}
      <TitleText c={c} x={mix(tx, c.W / 2, tOut)} y={mix(ty, c.H * 0.06, tOut)} scale={mix(1, 0.4, tOut)} opacity={1 - tOut} />
      <Rocket x={rx} y={ry} s={c.v(300, 270)} t={t} rot={rr} flame={Math.max(prog(t, 11.9, 12.2), 0.2 * hits(t, count, 0.3))} rider={t > 11.9} opacity={rocketIn} />
      <Host x={hx} y={hy + bob(t, 0, 6) * (1 - intoRocket)} s={hs} t={t} talk={lead(t)} opacity={1 - intoRocket}
        armL={t < 2.4 ? 20 : 15 + 150 * hits(t, [ws(3, 0)], 0.9)}
        armR={t < 2.4 ? wave(t) : t > 8.3 && t < 9.3 ? 150 : t > 6.5 && t < 8 ? 95 : 20}
        shade={prog(t, 2.5, 2.8) * (1 - prog(t, 4.0, 4.3))} look={t > 2.5 && t < 4.3 ? [Math.sin(t * 3), -0.6] : [0, 0]}
        jump={hits(t, [0.2, ...count], 0.45) * 0.5} happy={t < 1.5 ? 1 : 0} />
      <BigWord text="Ready?" x={c.W * 0.5} y={c.H * c.v(0.22, 0.25)} size={c.v(130, 120)} p={pop(t, ws(4, 0) - 0.05, 0.35) * (1 - prog(t, 9.25, 9.4))} color="#ffffff" />
      {count.map((s, k) => (
        <BigWord key={k} text={String(k + 1)} x={c.W * 0.5} y={c.H * c.v(0.3, 0.3)} size={c.v(300, 320)} p={pop(t, s - 0.03, 0.35) * (1 - prog(t, (count[k + 1] ?? 11.95) - 0.08, (count[k + 1] ?? 11.95)))} color={['#ffd84d', '#72e2db', '#ff7ab8'][k]} />
      ))}
      <BigWord text="Let's go!" x={c.W * 0.5} y={c.H * c.v(0.22, 0.22)} size={c.v(150, 140)} p={pop(t, ws(6, 0) - 0.05, 0.4) * (1 - prog(t, 14.2, 14.6))} color="#ffd84d" rot={-4} />
    </g>
  );
};

const mercury = huntScene({
  kind: 'mercury', prop: 'rock', a: 15.3, q: ws(7, 0), reveal: ws(7, 3) + 0.05, scale: 1.6,
  planet: (c) => {
    const tiny = hits(c.t, [ws(8, 0)], 0.9);
    return { rs: 1 - 0.4 * tiny, happy: hits(c.t, [ws(8, 4)], 0.8) };
  },
  fx: (c, st) => (
    <BigWord text="Peek-a-boo!" x={st.x} y={st.y - st.r - 70} size={c.v(84, 80)} p={pop(c.t, ws(7, 3), 0.35) * (1 - prog(c.t, ws(8, 0) - 0.1, ws(8, 0) + 0.2))} color="#ffd84d" rot={-5} />
  ),
  host: (c) => (c.t > ws(8, 4) - 0.1 ? { armR: 95, armL: 20 } : {}),
});

const venus = huntScene({
  kind: 'venus', prop: 'cloud', a: 19.4, q: ws(9, 0), reveal: ws(10, 0), scale: 1.35,
  planet: (c) => {
    const dance = prog(c.t, ws(10, 3) - 0.2, ws(10, 3));
    return { glow: prog(c.t, ws(10, 0), ws(10, 0) + 0.4), rot: dance * sway(c.t, 2) * 14, dy: -dance * beatPulse(c.t) * 14 };
  },
  fx: (c, st) => {
    const g = prog(c.t, ws(10, 0), ws(10, 0) + 0.4);
    return (
      <g opacity={g}>
        {Array.from({ length: 8 }, (_, k) => {
          const a = (k / 8) * Math.PI * 2 + c.t * 0.8;
          const rr = st.r * (1.55 + 0.1 * Math.sin(c.t * 5 + k));
          return <Sparkle key={k} x={st.x + Math.cos(a) * rr} y={st.y + Math.sin(a) * rr} s={18 + 10 * Math.sin(c.t * 6 + k)} color={k % 2 ? '#fff6c2' : '#ffffff'} />;
        })}
      </g>
    );
  },
  host: (c) => {
    const dance = prog(c.t, ws(10, 3) - 0.2, ws(10, 3));
    return dance > 0 ? { tilt: sway(c.t, 2) * 10 * dance, armL: 120 + 25 * sway(c.t, 1), armR: 120 - 25 * sway(c.t, 1), jump: beatPulse(c.t) * 0.25 * dance } : {};
  },
});

const earth = huntScene({
  kind: 'earth', prop: 'moon', a: 27.15, q: ws(11, 0), reveal: ws(11, 3), scale: 1.35,
  fx: (c, st) => {
    const h = prog(c.t, ws(12, 1) - 0.1, ws(12, 1) + 0.3);
    return (
      <g opacity={h}>
        {Array.from({ length: 7 }, (_, k) => {
          const life = ((c.t - ws(12, 1)) * 0.6 + k / 7) % 1;
          const xx = st.x + (rnd(k + 3) - 0.5) * st.r * 2.6;
          return <Heart key={k} x={xx} y={st.y + st.r * 0.6 - life * st.r * 2.2} s={26 + rnd(k) * 16} opacity={Math.sin(life * Math.PI)} color={k % 2 ? '#ff6fa0' : '#ff9cc2'} />;
        })}
      </g>
    );
  },
  host: (c) => (c.t > ws(12, 1) ? { armL: 60 + 20 * sway(c.t, 2), armR: 60 - 20 * sway(c.t, 2), happy: 1 } : {}),
});

const RED = [ws(13, 3), ws(13, 4), ws(13, 5) + 0.12];
const mars = huntScene({
  kind: 'mars', prop: 'star', a: 31.7, q: ws(13, 0), reveal: ws(13, 3) - 0.1, scale: 1.4,
  planet: (c) => {
    const p = hits(c.t, RED, 0.3);
    return { rs: 1 + 0.18 * p, glow: p, happy: hits(c.t, [ws(14, 5)], 0.9) };
  },
  fx: (c, st) => (
    <g>
      {RED.map((s, k) => (
        <BigWord key={k} text="Red!" x={st.x + (k - 1) * c.v(260, 220)} y={st.y - st.r - c.v(90, 80) - k * 0} size={c.v(80, 70)} p={pop(c.t, s - 0.05, 0.3) * (1 - prog(c.t, ws(14, 0), ws(14, 0) + 0.3))} color="#ff6d45" rot={(k - 1) * 8} />
      ))}
      {c.t > ws(14, 4) && <Heart x={st.x + st.r * 0.9} y={st.y - st.r * 0.9 - (c.t - ws(14, 4)) * 30} s={50} opacity={1 - prog(c.t, ws(14, 5) + 1, ws(14, 5) + 1.6)} />}
    </g>
  ),
  host: (c) => (c.t > ws(14, 0) ? { armR: 90 + 10 * sway(c.t), armL: 30, happy: c.t > ws(14, 4) ? 1 : 0 } : {}),
});

const jupiter = huntScene({
  kind: 'jupiter', prop: 'cloud', a: 60.5, q: ws(23, 0), reveal: ws(23, 3), scale: 1.0,
  planet: (c) => {
    const big = prog(c.t, ws(24, 1) - 0.1, ws(24, 1) + 0.5, Easing.out(Easing.back(2)));
    return { rs: 1 + 0.25 * big - 0.08 * beatPulse(c.t) * big, sx: 1 + 0.05 * hits(c.t, [ws(23, 4), ws(23, 5)], 0.3) };
  },
  fx: (c, st) => (
    <BigWord text="BIG!" x={st.x + st.r * 1.05} y={st.y - st.r * 1.05} size={c.v(110, 100)} p={pop(c.t, ws(24, 1), 0.35) * (1 - prog(c.t, 64.75, 65.0))} color="#ffad6a" rot={12} />
  ),
  host: (c) => (c.t > ws(24, 1) ? { armL: 165, armR: 165, look: [1, -1] } : {}),
});

const RINGS = [ws(26, 2), ws(26, 3), ws(26, 4) + 0.1];
const saturn = huntScene({
  kind: 'saturn', prop: 'cloud', a: 64.9, q: ws(25, 0), reveal: ws(25, 3), scale: 1.05,
  planet: (c) => ({ rings: RINGS.reduce((n, s) => n + prog(c.t, s - 0.05, s + 0.25), 0) + (c.t < ws(26, 0) ? 0 : 0), glow: hits(c.t, RINGS, 0.4) }),
  fx: (c, st) => (
    <g>
      {RINGS.map((s, k) => (
        <BigWord key={k} text={String(k + 1)} x={st.x + (k - 1) * st.r * 1.3} y={st.y - st.r * 1.35} size={c.v(100, 90)} p={pop(c.t, s - 0.05, 0.3) * (1 - prog(c.t, 68.7, 68.95))} color={['#ffd84d', '#ffe39a', '#f7c76a'][k]} />
      ))}
      {RINGS.map((s, k) => <Burst key={`b${k}`} x={st.x + (k - 1) * st.r * 1.3} y={st.y} t={c.t} t0={s} size={st.r * 0.6} />)}
    </g>
  ),
  host: (c) => (c.t > RINGS[0] - 0.1 ? { armR: 90 + 30 * hits(c.t, RINGS, 0.3), armL: 20 } : {}),
});

const uranus = huntScene({
  kind: 'uranus', prop: 'rock', a: 68.9, q: ws(27, 0), reveal: ws(27, 3), scale: 1.05,
  planet: (c) => {
    const tilt = prog(c.t, ws(27, 3), ws(27, 6), Easing.out(Easing.back(2)));
    const roll = prog(c.t, ws(28, 0), 72.9, Easing.inOut(Easing.sin));
    const span = c.v(260, 200);
    return { rot: 35 * tilt + roll * 720, dx: Math.sin(roll * Math.PI * 2) * span, dy: -Math.abs(Math.sin(roll * Math.PI * 4)) * 40, happy: roll > 0 && roll < 1 ? 1 : 0 };
  },
  host: (c) => {
    const tilt = prog(c.t, ws(27, 3), ws(27, 6));
    return { tilt: tilt * 18 * (c.t < ws(28, 0) ? 1 : sway(c.t, 2)), happy: c.t > ws(28, 0) ? 1 : 0 };
  },
});

const neptune = (c: Ctx) => {
  // "Blue and far": a tiny Neptune twinkles far away, "Hiding behind" it ducks behind the star, "star": peek-a-boo!
  const { t } = c;
  const base = huntScene({
    kind: 'neptune', prop: 'star', a: 72.85, q: ws(29, 0), reveal: 76.55, scale: 1.25,
    planet: (cc, st) => {
      const far = prog(t, ws(29, 3) - 0.15, ws(29, 3) + 0.25) * (1 - prog(t, ws(30, 0), ws(30, 2)));
      const [fx, fy] = cc.at([0.86, 0.22], [0.82, 0.18]);
      return { dx: (fx - st.x) * far, dy: (fy - st.y) * far, rs: 1 - (1 - 40 / Math.max(st.r, 40)) * far, opacity: 1, glow: far };
    },
    fx: (cc) => {
      const far = prog(t, ws(29, 3) - 0.15, ws(29, 3) + 0.25) * (1 - prog(t, ws(30, 0), ws(30, 2)));
      const [fx, fy] = cc.at([0.86, 0.22], [0.82, 0.18]);
      return (
        <g opacity={far}>
          {[0, 1, 2, 3].map((k) => <Sparkle key={k} x={fx + Math.cos(k * 1.57 + t) * 70} y={fy + Math.sin(k * 1.57 + t) * 70} s={14} color="#c8d4ff" />)}
          <BigWord text="far..." x={fx} y={fy + 95} size={60} p={1} color="#93aaff" />
        </g>
      );
    },
    host: () => (t > ws(29, 3) - 0.1 && t < ws(30, 0) ? { look: [1, -1], shade: 1 } : {}),
  });
  return base(c);
};

const gameTime = (c: Ctx) => {
  const { t } = c;
  const g = (i: number) => {
    const [x, y, r] = grid(c, i);
    const p = pop(t, 78.3 + i * 0.16, 0.5);
    return { x, y: y + (1 - p) * c.H * 0.6, r: r * p };
  };
  return (
    <g>
      {ORDER.map((k, i) => {
        const q = g(i);
        return <Planet key={k} kind={k} x={q.x} y={q.y - beatPulse(t) * 10} r={q.r} t={t} seed={i + 1} arms={[wave(t, i), 20]} happy={1} />;
      })}
      <BigWord text="GAME TIME!" x={c.W / 2} y={c.H * c.v(0.47, 0.44)} size={c.v(170, 140)} p={pop(t, 77.55, 0.5) * (1 - prog(t, 80.6, 81.0))} color="#ffd84d" rot={sway(t, 2) * 4} />
      {Array.from({ length: 10 }, (_, k) => {
        const a = (k / 10) * Math.PI * 2 + t;
        return <Sparkle key={k} x={c.W / 2 + Math.cos(a) * c.v(560, 430)} y={c.H * c.v(0.47, 0.44) + Math.sin(a) * c.v(150, 160)} s={22} color={k % 2 ? '#ffd84d' : '#fff'} />;
      })}
    </g>
  );
};

const QUIZ: Array<{ q: number; a: number; k: Kind; word: string }> = [
  { q: ws(31, 0), a: L(32).start, k: 'mercury', word: 'MERCURY!' },
  { q: ws(33, 0), a: L(34).start, k: 'earth', word: 'EARTH!' },
  { q: ws(35, 0), a: L(36).start, k: 'saturn', word: 'SATURN!' },
  { q: ws(37, 0), a: L(38).start, k: 'jupiter', word: 'JUPITER!' },
];
const game = (c: Ctx) => {
  const { t } = c;
  const cur = [...QUIZ].reverse().find((z) => t >= z.a - 0.05);
  const active = cur && t < (QUIZ[QUIZ.indexOf(cur) + 1]?.q ?? ws(39, 0)) - 0.05 ? cur : undefined;
  const asking = QUIZ.find((z) => t >= z.q - 0.3 && t < z.a) || (t >= 81.0 && t < QUIZ[0].q);
  const countT = ws(39, 2) + 0.05;
  const eight = L(40).start;
  const dance = prog(t, 96.1, 96.4);
  return (
    <g>
      {ORDER.map((k, i) => {
        const [x, y, r] = grid(c, i);
        const isA = active?.k === k;
        const answered = QUIZ.find((z) => z.k === k && t > z.a);
        const hp = active ? hits(t, [active.a], 0.6) : 0;
        const dim = active && !isA ? 0.45 : 1;
        const cnt = pop(t, countT + i * 0.1, 0.25);
        const jy = dance > 0 ? beatPulse(t) * 26 * dance : 0;
        return (
          <g key={k}>
            {isA && <circle cx={x} cy={y} r={r * 1.75} fill="#fff" opacity={0.16 + 0.08 * beatPulse(t)} />}
            <Planet kind={k} x={x + (asking ? Math.sin(t * 7 + i) * 6 : 0)} y={y - jy - (isA ? 14 * beatPulse(t) : 0)} r={r * (isA ? 1.3 + 0.15 * hp : 1)} t={t} seed={i + 1} opacity={dim}
              look={asking ? [Math.sin(t * 2 + i), -0.4] : [0, 0]} happy={isA || t > eight ? 1 : 0} talk={isA ? kids(t) : 0}
              arms={isA || dance > 0 ? [wave(t, i), isA ? 20 : wave(t, i + 1)] : undefined} />
            {answered && (
              <g transform={`translate(${x + r * 0.85} ${y - r * 0.85}) scale(${pop(t, answered.a + 0.4, 0.4)})`}>
                <circle r={26} fill="#ffd84d" stroke="#fff" strokeWidth={5} />
                <path d="M -11 1 L -3 9 L 12 -8" stroke="#2a1660" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            )}
            {t > countT - 0.1 && t < eight + 0.6 && <BigWord text={String(i + 1)} x={x} y={y + r * 1.15 + 20} size={70} p={cnt} color="#ffffff" />}
          </g>
        );
      })}
      {QUIZ.map((z) => {
        const i = ORDER.indexOf(z.k);
        const [x, y, r] = grid(c, i);
        const p = pop(t, z.a - 0.05, 0.35) * (1 - prog(t, z.a + 1.3, z.a + 1.6));
        return (
          <g key={z.k}>
            <Burst x={x} y={y} t={t} t0={z.a} size={r * 1.5} color={INFO[z.k].light} />
            <BigWord text={z.word} x={Math.max(c.W * 0.2, Math.min(c.W * 0.8, x))} y={y - r * 1.4 - 40} size={c.v(96, 88)} p={p} color={INFO[z.k].base} rot={-5} />
          </g>
        );
      })}
      {asking && <BigWord text="?" x={c.W * c.v(0.93, 0.88)} y={c.H * c.v(0.12, 0.1)} size={140} p={1} color="#fff" rot={sway(t, 2) * 12} />}
      <BigWord text="EIGHT!" x={c.W / 2} y={c.H * c.v(0.46, 0.4)} size={c.v(220, 190)} p={pop(t, eight - 0.05, 0.35) * (1 - prog(t, 96.3, 96.6))} color="#ffd84d" />
      <BigWord text="Let's dance!" x={c.W / 2} y={c.H * c.v(0.46, 0.4)} size={c.v(150, 130)} p={pop(t, 96.55, 0.35)} color="#ff7ab8" rot={-4} />
      <Confetti t={t} W={c.W} H={c.H} amount={prog(t, eight, eight + 0.3)} />
    </g>
  );
};

type Move = { a: number; b: number; k: Kind };
const MOVES: Move[] = [
  { a: L(42).start, b: L(43).start, k: 'mars' },
  { a: L(43).start, b: L(44).start, k: 'jupiter' },
  { a: L(44).start, b: L(45).start, k: 'saturn' },
  { a: L(46).start, b: L(47).start, k: 'uranus' },
  { a: L(47).start, b: L(48).start, k: 'neptune' },
];
const JUMPS = [ws(42, 0), ws(42, 1), ws(42, 2)];
const CLAPS = [ws(48, 0), ws(48, 2), ws(48, 3), ws(48, 4), ws(48, 5)];
const action = (c: Ctx) => {
  const { t } = c;
  const [hx, hy] = c.at([0.3, 0.57], [0.5, 0.62]);
  const [fx, fy] = c.at([0.68, 0.43], [0.5, 0.3]);
  const hs = c.v(400, 330);
  const mv = MOVES.find((m) => t >= m.a - 0.15 && t < m.b - 0.15);
  const allOn = (t >= L(45).start - 0.15 && t < L(46).start - 0.15) || t >= L(48).start - 0.15;
  const host: React.ComponentProps<typeof Host> = { x: hx, y: hy, s: hs, t, talk: kids(t) * 0.8, happy: 1 };
  let fe: React.ReactNode = null;
  if (mv) {
    const enter = pop(t, mv.a - 0.15, 0.4);
    const R = sz(mv.k) * c.v(1.9, 1.7);
    const pp: Partial<React.ComponentProps<typeof Planet>> = {};
    let dy = 0;
    if (mv.k === 'mars') {
      const j = jumpOn(t, JUMPS);
      dy = -j * 120;
      pp.sy = 1 - 0.12 * hits(t, JUMPS.map((s) => s + 0.38), 0.15);
      Object.assign(host, { jump: j * 0.9, armL: 60 + 90 * j, armR: 60 + 90 * j });
    } else if (mv.k === 'jupiter') {
      const s = prog(t, ws(43, 0), ws(43, 2) + 0.2, Easing.out(Easing.back(1.6)));
      pp.sy = 1 + 0.35 * s;
      pp.sx = 1 - 0.12 * s;
      dy = -R * 0.3 * s;
      Object.assign(host, { armL: 170 * s + 15, armR: 170 * s + 15, jump: 0.15 * s });
    } else if (mv.k === 'saturn') {
      const sp = prog(t, ws(44, 0), ws(44, 1) + 0.3);
      pp.rot = Math.sin(t * 6) * 18 * sp;
      Object.assign(host, { spinX: Math.cos((t - ws(44, 0)) * Math.PI * 2.2) * (sp > 0 ? 1 : 1), armL: 100, armR: 100 });
    } else if (mv.k === 'uranus') {
      const lr = t < ws(46, 2) ? -1 : 1;
      const p = prog(t, lr < 0 ? ws(46, 0) : ws(46, 2), (lr < 0 ? ws(46, 0) : ws(46, 2)) + 0.3, Easing.out(Easing.back(2)));
      pp.rot = lr * 30 * p;
      Object.assign(host, { tilt: lr * 18 * p, armL: lr < 0 ? 120 : 40, armR: lr < 0 ? 40 : 120 });
    } else if (mv.k === 'neptune') {
      pp.glow = 1;
      Object.assign(host, { armL: 140 + 20 * sway(t, 1), armR: 140 - 20 * sway(t, 1), tilt: sway(t, 2) * 8 });
    }
    fe = (
      <g>
        {mv.k === 'saturn' && Array.from({ length: 8 }, (_, k) => {
          const a = (k / 8) * Math.PI * 2 + t * 5;
          return <Sparkle key={k} x={fx + Math.cos(a) * R * 2} y={fy + Math.sin(a) * R * 0.55} s={18} color="#ffe39a" />;
        })}
        {mv.k === 'neptune' && Array.from({ length: 10 }, (_, k) => {
          const a = (k / 10) * Math.PI * 2 + t;
          return <Sparkle key={k} x={fx + Math.cos(a) * R * 1.5} y={fy + Math.sin(a) * R * 1.5} s={14 + 10 * Math.sin(t * 7 + k)} color="#c8d4ff" />;
        })}
        <Planet kind={mv.k} x={fx} y={fy + dy - (mv.k === 'mars' ? 0 : beatPulse(t) * 10)} r={R * enter} t={t} seed={7} happy={1} talk={kids(t) * 0.6}
          arms={mv.k === 'jupiter' ? [170, 170] : [wave(t), wave(t, 2)]} {...pp} />
        {mv.k === 'mars' && JUMPS.map((s, k) => <BigWord key={k} text="Jump!" x={fx + (k - 1) * c.v(260, 300)} y={c.H * c.v(0.13, 0.08)} size={c.v(72, 66)} p={pop(t, s, 0.25) * (1 - prog(t, L(43).start - 0.3, L(43).start))} color="#ff6d45" rot={(k - 1) * 7} />)}
        {mv.k === 'uranus' && <BigWord text={t < ws(46, 2) ? 'Left!' : 'Right!'} x={fx} y={c.H * c.v(0.12, 0.08)} size={c.v(90, 80)} p={pop(t, t < ws(46, 2) ? ws(46, 0) : ws(46, 2), 0.3)} color="#72e2db" />}
      </g>
    );
  }
  if (allOn) {
    const fun = t >= L(49).start - 0.15;
    if (!fun) Object.assign(host, { armR: wave(t), armL: t >= L(48).start ? 20 : wave(t, 1) });
    if (fun) Object.assign(host, { jump: beatPulse(t) * 0.35, armL: 130 + 30 * sway(t, 1), armR: 130 - 30 * sway(t, 1), tilt: sway(t, 2) * 8 });
  }
  if (t >= L(48).start - 0.15 && t < L(49).start - 0.15) {
    Object.assign(host, { clap: hits(t, CLAPS, 0.3) > 0 ? 1 - hits(t, CLAPS, 0.3) * 0 : 0.2, armL: 70, armR: 70 });
    host.clap = Math.max(0.15, hits(t, CLAPS, 0.3));
  }
  const ringAll = allOn;
  return (
    <g>
      {ringAll && ORDER.map((k, i) => {
        let [x, y, r] = lineup(c, i);
        if (!c.P) y = c.H * (0.2 + (i % 2 ? 0.05 : 0));
        else y = c.H * (0.1 + Math.floor(i / 2) * 0.1);
        if (c.P) x = c.W * (i % 2 ? 0.78 : 0.22) + (Math.floor(i / 2) % 2 ? 20 : -20);
        const p = pop(t, (t >= L(48).start - 0.15 ? L(48).start - 0.15 : L(45).start - 0.15) + i * 0.06, 0.4);
        return <Planet key={k} kind={k} x={x} y={y - beatPulse(t) * 14} r={r * 0.85 * p} t={t} seed={i + 1} arms={[wave(t, i), wave(t, i + 2)]} happy={1} talk={kids(t) * 0.5} />;
      })}
      {fe}
      {t >= L(48).start - 0.15 && t < L(49).start - 0.15 && CLAPS.map((s, k) => <Burst key={k} x={hx} y={hy - hs * 0.05} t={t} t0={s} size={hs * 0.35} color="#ffd84d" />)}
      {[ws(48, 3), ws(48, 4), ws(48, 5)].map((s, k) => (
        <BigWord key={k} text={String(k + 1)} x={hx + (k - 1) * c.v(150, 170)} y={hy - hs * 0.85} size={c.v(110, 100)} p={pop(t, s - 0.05, 0.25) * (1 - prog(t, L(49).start - 0.2, L(49).start))} color={['#ffd84d', '#72e2db', '#ff7ab8'][k]} />
      ))}
      <Host {...host} />
      {t >= L(49).start && Array.from({ length: 8 }, (_, k) => {
        const life = ((t - L(49).start) * 0.5 + k / 8) % 1;
        return <Heart key={k} x={c.W * (0.1 + 0.8 * rnd(k + 11))} y={c.H * c.v(0.8, 0.7) - life * c.H * 0.6} s={30 + 14 * rnd(k)} opacity={Math.sin(life * Math.PI)} />;
      })}
    </g>
  );
};

const chorusPeeks = (c: Ctx, wheres: number[], end: number, a: number) => {
  // three hiding places; on each "where" a different planet peeks out
  const { t } = c;
  const spots: Array<{ prop: PropKind; k: Kind; l: [number, number]; p: [number, number] }> = [
    { prop: 'cloud', k: 'earth', l: [0.32, 0.42], p: [0.3, 0.24] },
    { prop: 'star', k: 'saturn', l: [0.56, 0.3], p: [0.7, 0.38] },
    { prop: 'moon', k: 'mars', l: [0.8, 0.46], p: [0.5, 0.55] },
  ];
  const out = prog(t, end - 0.4, end);
  return spots.map((s, k) => {
    const [x, y] = c.at(s.l, s.p);
    const enter = pop(t, a + k * 0.1, 0.4) * (1 - out);
    const pk = Math.max(hits(t, [wheres[k]], 0.9), prog(t, wheres[3] - 0.1, wheres[3] + 0.15) * (1 - prog(t, wheres[3] + 0.9, wheres[3] + 1.2)));
    const wob = t > wheres[3] + 1.2 ? Math.max(0, Math.sin((t - k * 0.4) * 5)) * 0.4 : 0;
    return (
      <g key={k}>
        <Planet kind={s.k} x={x} y={y + 10 - (pk + wob) * 75} r={60 * enter} t={t} seed={k + 3} look={[0, -1]} happy={pk > 0.5 ? 1 : 0} talk={kids(t) * pk} />
        <Prop kind={s.prop} x={x} y={y + 40} s={140 * enter} t={t} wobble={0.4 + pk * 0.4} />
        {t > wheres[3] + 1.0 && t < end - 0.3 && <BigWord text="?" x={x + 60} y={y - 120 - beatPulse(t) * 12} size={80} p={pop(t, wheres[3] + 1.0 + k * 0.15, 0.3)} color="#fff" rot={sway(t, 2, k) * 10} />}
      </g>
    );
  });
};

const chorus = (c: Ctx) => {
  const { t } = c;
  const wheres = [ws(15, 0), ws(15, 1), ws(15, 2), ws(15, 5)];
  const upT = ws(17, 0), downT = ws(17, 3);
  const lineT = ws(18, 0);
  const pkA = ws(19, 0), pkB = ws(19, 2);
  const waveT = ws(20, 0), yahoo = ws(20, 5);
  const orbitT = 51.0;
  const eightT = ws(22, 0);
  const hipT = [ws(22, 3), ws(22, 4)];
  const hooray = ws(22, 5);
  const toOrbit = prog(t, orbitT, orbitT + 0.9);
  const [hx, hy] = c.at([0.12, 0.66], [0.15, 0.69]);
  const hostS = c.v(280, 230) * (1 - 0.25 * toOrbit);
  const lineIn = (i: number) => pop(t, lineT + i * 0.18, 0.45);
  const cover = (from: number, to: number) => prog(t, from - 0.1, from + 0.12) * (1 - prog(t, to - 0.05, to + 0.12));
  const cv = cover(pkA, pkB);
  const waving = t > waveT - 0.1;
  const yj = jumpOn(t, [yahoo]);
  const hj = jumpOn(t, hipT);
  // look up / look down peekers
  const upP = hits(t, [upT + 0.35], 1.6), dnP = hits(t, [downT + 0.35], 1.6);
  const [ux1] = c.at([0.38, 0], [0.3, 0]);
  const [ux2] = c.at([0.62, 0], [0.7, 0]);
  return (
    <g>
      {chorusPeeks(c, wheres, 42.95, 36.5)}
      {/* look up high / look down low */}
      <Planet kind="jupiter" x={ux1} y={-180 + upP * 340} r={150} t={t} seed={2} look={[0, 1]} happy={upP > 0.6 ? 1 : 0} arms={[wave(t), 20]} />
      <Planet kind="neptune" x={ux2} y={-130 + upP * 270} r={100} t={t} seed={3} look={[0, 1]} arms={[20, wave(t, 1)]} />
      <Planet kind="venus" x={ux1} y={c.H + 120 - dnP * c.H * c.v(0.42, 0.36)} r={95} t={t} seed={4} look={[0, -1]} arms={[wave(t), 20]} />
      <Planet kind="mercury" x={ux2} y={c.H + 100 - dnP * c.H * c.v(0.4, 0.34)} r={75} t={t} seed={5} look={[0, -1]} happy={dnP > 0.6 ? 1 : 0} />
      {toOrbit > 0 && <OrbitLines c={c} opacity={toOrbit} />}
      {t > lineT - 0.1 &&
        (toOrbit <= 0 ? (
          ORDER.map((k, i) => {
            const [x, y, r] = lineup(c, i);
            const p = lineIn(i);
            return (
              <g key={k}>
                <Planet kind={k} x={x} y={y - beatPulse(t) * 10 - yj * 110 + (1 - p) * 60} r={r * p} t={t} seed={i + 1}
                  cover={cv} happy={t > pkB && t < pkB + 0.8 ? 1 : 0} talk={cv > 0.5 ? 0 : kids(t) * 0.7}
                  arms={waving ? [wave(t, i), wave(t, i + 1.5)] : [20 + 10 * sway(t, 2, i), 20]} />
              </g>
            );
          })
        ) : (
          orbitPlanets(c, (i) => {
            const th = orbitTheta(i, t - orbitT, 1.4);
            return th;
          }, (i, k) => {
            const [lx, ly] = lineup(c, i);
            const glow = hits(t, [eightT + i * 0.14], 0.5);
            return { from: [lx, ly], show: toOrbit, happy: 1, glow, arms: [wave(t, i), wave(t, i + 1)], talk: kids(t) * 0.5, sy: 1 + 0.12 * hj - 0.05 * beatPulse(t), rot: sway(t, 2, i) * 10 };
          }, 100 * toOrbit, { talk: kids(t) * 0.5, happy: 1 })
        ))}
      {t > eightT - 0.1 && t < hipT[0] && ORDER.map((k, i) => {
        const [x, y] = orbitPos(c, i, orbitTheta(i, t - orbitT, 1.4));
        return <BigWord key={k} text={String(i + 1)} x={x} y={y - 70} size={56} p={pop(t, eightT + i * 0.14, 0.25)} color="#fff" />;
      })}
      <BigWord text="Peek-a-boo!" x={c.W / 2} y={c.H * c.v(0.16, 0.08)} size={c.v(120, 110)} p={pop(t, pkB - 0.05, 0.35) * (1 - prog(t, waveT - 0.2, waveT))} color="#ffd84d" rot={-4} />
      <BigWord text="YAHOO!" x={c.W / 2} y={c.H * c.v(0.16, 0.09)} size={c.v(170, 150)} p={pop(t, yahoo - 0.05, 0.35) * (1 - prog(t, orbitT - 0.2, orbitT + 0.2))} color="#ff7ab8" rot={5} />
      {hipT.map((s, k) => <BigWord key={k} text="Hip!" x={c.W * (0.35 + k * 0.3)} y={c.H * c.v(0.12, 0.08)} size={c.v(100, 90)} p={pop(t, s - 0.03, 0.25) * (1 - prog(t, hooray - 0.1, hooray))} color="#72e2db" rot={(k - 0.5) * 12} />)}
      <BigWord text="HOORAY!" x={c.W / 2} y={c.H * c.v(0.13, 0.09)} size={c.v(170, 150)} p={pop(t, hooray - 0.05, 0.4)} color="#ffd84d" rot={sway(t, 2) * 5} />
      <Confetti t={t} W={c.W} H={c.H} amount={Math.max(hits(t, [yahoo], 1.8), prog(t, hooray, hooray + 0.4))} seed={3} />
      {t > hooray && [0, 1, 2, 3, 4].map((k) => <Burst key={k} x={c.W * (0.15 + 0.7 * rnd(k + 2))} y={c.H * (0.15 + 0.3 * rnd(k + 9))} t={t} t0={hooray + k * 0.75} size={90} color={['#ff7ab8', '#ffd84d', '#7fe3ff'][k % 3]} />)}
      <Host x={hx} y={hy + bob(t, 0, 6)} s={hostS} t={t} talk={kids(t)}
        armL={t < 40.5 ? 20 + 100 * hits(t, wheres, 0.5) : t < upT - 0.1 ? 80 : t < downT - 0.1 ? 170 : t < lineT - 0.1 ? 10 : waving ? wave(t, 1) : 30}
        armR={t < 40.5 ? 20 + 100 * hits(t, wheres, 0.5) : t < upT - 0.1 ? 80 : t < downT - 0.1 ? 30 : t < lineT - 0.1 ? 10 : waving ? wave(t) : 60 + 30 * sway(t, 1)}
        look={t > upT - 0.1 && t < downT - 0.1 ? [0.3, -1] : t > downT - 0.1 && t < lineT ? [0.3, 1] : [0.6, 0]}
        shade={0} jump={Math.max(yj, hj, t > hooray ? beatPulse(t) * 0.3 : 0) * 0.7} happy={t > hooray || (t > pkB && t < pkB + 0.8) ? 1 : 0}
        tilt={t > orbitT ? sway(t, 2) * 8 : 0} />
    </g>
  );
};

const NAMES: Array<[Kind, number]> = [
  ['mercury', ws(52, 0)], ['venus', ws(52, 1)], ['earth', ws(52, 2)], ['mars', ws(52, 4)],
  ['jupiter', ws(53, 0)], ['saturn', ws(53, 1)], ['uranus', ws(54, 0)], ['neptune', ws(54, 1)],
];
const finalChorus = (c: Ctx) => {
  const { t } = c;
  const wheres = [ws(50, 0), ws(50, 1), ws(50, 2), ws(50, 5)];
  const know = L(51).start;
  const shine = ws(53, 2), far = ws(54, 2), every = L(55).start;
  const pkA = ws(56, 0), pkB = ws(56, 2), love = L(57).start;
  const [hx, hy] = c.at([0.12, 0.7], [0.14, 0.69]);
  const cover = prog(t, pkA - 0.1, pkA + 0.12) * (1 - prog(t, pkB - 0.05, pkB + 0.12));
  const allJump = jumpOn(t, [every, every + BEAT * 2]);
  const sunIn = pop(t, know, 0.6);
  return (
    <g>
      {chorusPeeks(c, wheres, know + 0.3, 113.8)}
      <OrbitLines c={c} opacity={prog(t, know, know + 0.6)} />
      {sunIn > 0 && orbitPlanets(c, (i) => orbitTheta(i, t - know, 0.8), (i, k) => {
        const s = NAMES[i][1];
        const show = prog(t, s - 0.15, s + 0.35, Easing.out(Easing.back(1.4)));
        const side = i % 2 ? 1 : -1;
        return {
          show, from: [c.W / 2 + side * c.W * 0.7, c.H * (0.2 + 0.08 * i)],
          happy: hits(t, [s], 0.8) > 0.3 || t > every ? 1 : 0, glow: Math.max(hits(t, [s], 0.8), (k === 'uranus' || k === 'neptune') ? hits(t, [far], 1) : 0),
          cover, talk: cover > 0.5 ? 0 : kids(t) * 0.5, arms: t > every ? [wave(t, i), wave(t, i + 1)] : [20, 20],
          sy: 1 + 0.15 * allJump,
        };
      }, 100 * sunIn, { happy: 1, talk: kids(t) * 0.4 })}
      {NAMES.map(([k, s], i) => {
        const [x, y] = orbitPos(c, i, orbitTheta(i, t - know, 0.8));
        return <NameTag key={k} text={INFO[k].name} x={x} y={y + sz(k) * 0.82 + 34} size={34} p={pop(t, s, 0.3) * (1 - prog(t, s + 1.4, s + 1.7))} color={INFO[k].base} />;
      })}
      {t > shine && Array.from({ length: 16 }, (_, k) => (
        <Sparkle key={k} x={c.W * rnd(k + 40)} y={c.H * rnd(k + 70) * 0.8} s={(16 + 14 * Math.sin(t * 6 + k)) * pop(t, shine + k * 0.03, 0.3) * (1 - prog(t, far, far + 0.5))} color={k % 2 ? '#ffd84d' : '#fff'} rot={t * 40} />
      ))}
      <BigWord text="Peek-a-boo!" x={c.W / 2} y={c.H * c.v(0.1, 0.08)} size={c.v(120, 110)} p={pop(t, pkB - 0.05, 0.35) * (1 - prog(t, love - 0.2, love))} color="#ffd84d" />
      {t > love && Array.from({ length: 12 }, (_, k) => {
        const life = ((t - love) * 0.45 + k / 12) % 1;
        return <Heart key={k} x={c.W * (0.05 + 0.9 * rnd(k + 5))} y={c.H * 0.9 - life * c.H * 0.85} s={36 + 18 * rnd(k + 1)} opacity={Math.sin(life * Math.PI) * prog(t, love, love + 0.3)} color={k % 3 ? '#ff6fa0' : '#ff9cc2'} />;
      })}
      <Confetti t={t} W={c.W} H={c.H} amount={0.35 + 0.65 * prog(t, every, every + 0.4)} seed={9} />
      <Host x={hx} y={hy + bob(t, 0, 6)} s={c.v(260, 220)} t={t} talk={kids(t)} happy={t > know ? 1 : 0}
        armL={t > know && t < know + 2 ? 165 : wave(t, 1)} armR={t > know && t < know + 2 ? 165 : t > every ? wave(t) : 40}
        jump={Math.max(allJump, beatPulse(t) * 0.25) * 0.7} tilt={sway(t, 2) * 7} />
    </g>
  );
};

const outro = (c: Ctx) => {
  const { t } = c;
  const found = [ws(58, 2), ws(58, 5), ws(59, 2), ws(59, 4)];
  const go = [ws(61, 4), ws(61, 5), ws(61, 6)];
  const bye = L(62).start;
  const speed = 0.8 + 1.2 * prog(t, L(61).start, L(61).start + 0.6) * (1 - prog(t, bye, bye + 0.8));
  // integrate a little faster during "Around the Sun they go, go, go!"
  const tt = t - 130.5 + 1.2 * Math.max(0, Math.min(t, bye + 0.4) - L(61).start);
  const hostIn = pop(t, bye - 0.3, 0.6);
  const [hx, hy] = c.at([0.5, 0.66], [0.5, 0.67]);
  const leave = prog(t, 141.0, 142.6, Easing.in(Easing.cubic));
  return (
    <g>
      <OrbitLines c={c} opacity={1 - 0.6 * hostIn} />
      {orbitPlanets(c, (i) => orbitTheta(i, tt + 15, speed > 0 ? 0.8 : 0.8), (i) => {
        const g = i < 3 ? hits(t, [found[i]], 1.4) : hits(t, [found[3]], 1.6);
        return { glow: g, happy: g > 0.3 ? 1 : 0, sy: 1 + 0.12 * hits(t, go, 0.3), arms: t > bye ? [wave(t, i), 20] : undefined, opacity: 1 - 0.55 * hostIn };
      }, 100, { happy: 1, opacity: 1 - 0.5 * hostIn })}
      {found.slice(0, 3).map((s, i) => {
        const [x, y] = orbitPos(c, i, orbitTheta(i, tt + 15, 0.8));
        return <NameTag key={i} text={INFO[ORDER[i]].name} x={x} y={y + 60} size={34} p={pop(t, s, 0.3) * (1 - prog(t, s + 1.5, s + 1.8))} color={INFO[ORDER[i]].base} />;
      })}
      {go.map((s, k) => <BigWord key={k} text="Go!" x={c.W * (0.3 + 0.2 * k)} y={c.H * c.v(0.12, 0.1)} size={c.v(100, 90)} p={pop(t, s - 0.03, 0.25) * (1 - prog(t, bye - 0.2, bye))} color={['#ffd84d', '#72e2db', '#ff7ab8'][k]} rot={(k - 1) * 8} />)}
      <Host x={hx} y={hy + (1 - hostIn) * 400 - leave * c.H} s={c.v(360, 330)} t={t} armR={wave(t)} armL={t > bye + 0.8 ? wave(t, 2) : 20} happy={1} talk={0} opacity={hostIn} />
      <Rocket x={mix(-200, c.W + 300, prog(t, 140.2, 141.6, Easing.inOut(Easing.sin)))} y={c.H * c.v(0.18, 0.14) + Math.sin(t * 3) * 20} s={c.v(200, 180)} t={t} rot={80} flame={1} rider={false} opacity={t > 140.1 && t < 141.7 ? 1 : 0} />
    </g>
  );
};

const endCard = (c: Ctx) => {
  const { t } = c;
  const a = 141.5;
  const [tx, ty] = c.at([0.5, 0.25], [0.5, 0.2]);
  return (
    <g>
      <TitleText c={{ ...c, t: t - a + 0.0 }} x={tx} y={ty} scale={c.v(0.72, 0.8)} opacity={1} />
      {ORDER.map((k, i) => {
        const x = c.P ? c.W * (0.14 + (i % 4) * 0.24) : c.W * (0.1 + (i * 0.8) / 7);
        const y = c.P ? c.H * (0.44 + Math.floor(i / 4) * 0.13) : c.H * 0.52;
        const p = pop(t, a + 0.3 + i * 0.08, 0.4);
        return <Planet key={k} kind={k} x={x} y={y - beatPulse(t) * 10} r={sz(k) * c.v(0.85, 0.75) * p} t={t} seed={i + 1} arms={[wave(t, i), wave(t, i + 1)]} happy={1} />;
      })}
      <Host x={c.W * 0.5} y={c.H * c.v(0.72, 0.66)} s={c.v(250, 300)} t={t} armR={wave(t)} armL={wave(t, 2)} happy={1} talk={0} jump={beatPulse(t) * 0.2} />
    </g>
  );
};

export const SCENES: Scene[] = [
  { id: 'intro', a: 0, b: 15.3, bg: ['#2a2575', '#6b4fc4'], draw: intro },
  { id: 'mercury', a: 15.3, b: 19.45, bg: ['#2b2a78', '#7a63c9'], draw: mercury, tracker: true },
  { id: 'venus', a: 19.45, b: 27.2, bg: ['#3a2470', '#c46a86'], draw: venus, tracker: true },
  { id: 'earth', a: 27.2, b: 31.75, bg: ['#1d2f7a', '#3f8fd0'], draw: earth, tracker: true },
  { id: 'mars', a: 31.75, b: 36.5, bg: ['#3a1f6b', '#c45a6a'], draw: mars, tracker: true },
  { id: 'chorus', a: 36.5, b: 60.6, bg: ['#2a2575', '#8a4fc4'], draw: chorus },
  { id: 'jupiter', a: 60.6, b: 64.95, bg: ['#3b2366', '#c47a5a'], draw: jupiter, tracker: true },
  { id: 'saturn', a: 64.95, b: 68.95, bg: ['#2f2570', '#c49a4a'], draw: saturn, tracker: true },
  { id: 'uranus', a: 68.95, b: 72.9, bg: ['#1f3a78', '#3fb0b0'], draw: uranus, tracker: true },
  { id: 'neptune', a: 72.9, b: 77.5, bg: ['#1b2370', '#3a5bd0'], draw: neptune, tracker: true },
  { id: 'gametime', a: 77.5, b: 81.0, bg: ['#2a2575', '#5b6fd0'], draw: gameTime, tracker: true },
  { id: 'game', a: 81.0, b: 97.45, bg: ['#2a2575', '#5b6fd0'], draw: game },
  { id: 'action', a: 97.45, b: 113.8, bg: ['#3a2070', '#b04fa0'], draw: action },
  { id: 'final', a: 113.8, b: 130.5, bg: ['#2a2575', '#8a4fc4'], draw: finalChorus },
  { id: 'outro', a: 130.5, b: 141.5, bg: ['#1a1650', '#4a3a9a'], draw: outro },
  { id: 'end', a: 141.5, b: 146, bg: ['#2a2575', '#6b4fc4'], draw: endCard },
];

export const sceneIndex = (t: number) => {
  const i = SCENES.findIndex((s) => t >= s.a && t < s.b);
  return i < 0 ? SCENES.length - 1 : i;
};
export const XFADE = 0.35;
export { clamp01 };
