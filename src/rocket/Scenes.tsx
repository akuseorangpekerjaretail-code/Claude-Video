// Every scene of the song, frame by frame. Each scene is a function of song time t → what is on screen.
// Positions use normalised coordinates (-1..1 of half width / half height) so one design serves 16:9 and 9:16.
import React from 'react';
import { Easing } from 'remotion';
import {
  Backdrop, Char, Cloud, Confetti, Ground, Kind, LittleStar, Orbit, PALETTE, Planet, Rocket, SKIES, Sparkle, StarFriend,
} from './Cast';
import { Circle, INK, Rect, Stroke, rnd } from './Flat';
import {
  BEAT, Scene, beatAt, blinkOf, countPassed, hits, hop, linesOf, mix, pop, prog, pulse, voice, wordTimes,
} from './timeline';

export type Ctx = { t: number; u: number; sc: Scene; W: number; H: number; land: boolean };
export type Out = {
  node: React.ReactNode;
  label?: { text: string; color: string; at: number }; // planet name card
  big?: { text: string; at: number; color: string; dx?: number; top?: string; size?: number }; // countdown / counting numbers (dx: horizontal shift, fraction of width)
  badge?: { text: string; at: number; color: string }; // action word (SPIN! CLAP! WAVE!)
};

const ORDER: Kind[] = ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];
const NAMES: Record<string, string> = {
  mercury: 'Mercury', venus: 'Venus', earth: 'Earth', mars: 'Mars', jupiter: 'Jupiter', saturn: 'Saturn', uranus: 'Uranus', neptune: 'Neptune',
};
/** Relative planet sizes (kid-friendly, not to scale, but big ones are bigger). */
const SIZE: Record<string, number> = { mercury: 0.62, venus: 0.82, earth: 0.86, mars: 0.74, jupiter: 1.25, saturn: 1.05, uranus: 0.92, neptune: 0.92 };

const tpl = (c: Ctx) => {
  const hw = c.W / 2;
  const hh = c.H / 2;
  /** pick landscape / portrait normalised position → pixels */
  const P = (lx: number, ly: number, px: number, py: number): [number, number] => (c.land ? [lx * hw, ly * hh] : [px * hw, py * hh]);
  return { hw, hh, P };
};

/** A planet that dances to the beat. */
const dancer = (t: number, kind: Kind, x: number, y: number, r: number, k: number, extra: Partial<Char> = {}): Char => {
  const h = hop(t + k * 0.06);
  return {
    kind, x, y: y + h * r * 0.16, r,
    squash: (pulse(t) - 0.4) * 0.5,
    tilt: Math.sin(beatAt(t) * Math.PI * 0.5 + k) * 0.08,
    spin: t * 0.8 + k,
    blink: blinkOf(t, k + 1),
    arms: 'dance', armT: beatAt(t),
    look: Math.sin(t * 0.7 + k) * 0.6,
    hoop: kind === 'saturn' ? beatAt(t) / 2 : 0,
    storm: t * 2,
    ...extra,
  };
};

const P8 = (cs: Char[], t: number, base = 20) => cs.map((c, k) => <Planet key={`${c.kind}${k}`} c={c} o={base + k * 2} sid={k + 1} t={t} />);

/** Swirl of sparkles around a point (magic moments). */
const Sparkles: React.FC<{ t: number; x: number; y: number; R: number; n?: number; o: number; amount?: number }> = ({ t, x, y, R, n = 10, o, amount = 1 }) => (
  <>
    {Array.from({ length: n }, (_, k) => {
      const a = (k / n) * Math.PI * 2 + t * 0.8;
      const rr = R * (0.75 + 0.25 * Math.sin(t * 2 + k));
      const s = amount * (0.4 + 0.6 * Math.abs(Math.sin(t * 3 + k * 1.7)));
      return <Sparkle key={k} x={x + Math.cos(a) * rr} y={y + Math.sin(a) * rr} s={s} rot={t + k} o={o} color={['#fff6c8', '#ffd84a', '#9fe8ff', '#ffb3d9'][k % 4]} />;
    })}
  </>
);

/** Firework burst (flat circles flying out). */
const Firework: React.FC<{ x: number; y: number; age: number; o: number; color: string; seed: number }> = ({ x, y, age, o, color, seed }) => {
  if (age < 0 || age > 1.4) return null;
  const R = 230 * Easing.out(Easing.cubic)(Math.min(1, age / 0.9));
  const op = 1 - Math.max(0, (age - 0.7) / 0.7);
  return (
    <>
      {Array.from({ length: 14 }, (_, k) => {
        const a = (k / 14) * Math.PI * 2 + seed;
        return <Circle key={k} x={x + Math.cos(a) * R} y={y + Math.sin(a) * R - age * age * 40} r={14 * (1 - age * 0.4)} o={o} color={k % 2 ? color : '#ffffff'} opacity={op} seg={12} />;
      })}
      <Sparkle x={x} y={y} s={1.4 * (1 - age)} o={o} color="#ffffff" />
    </>
  );
};

/** Smoke puffs during lift-off. */
const Puffs: React.FC<{ x: number; y: number; t: number; amount: number; o: number }> = ({ x, y, t, amount, o }) => (
  <>
    {amount > 0 && Array.from({ length: 8 }, (_, k) => {
      const side = k % 2 ? 1 : -1;
      const ph = (t * 0.9 + k * 0.13) % 1;
      return <Cloud key={k} x={x + side * (60 + ph * 260 + k * 10)} y={y + ph * 40} s={(0.4 + ph * 0.7) * amount} o={o + k * 0.02} color="#efeaff" opacity={(1 - ph) * amount} />;
    })}
  </>
);

// ====================================================================== scenes
export const SCENES: Record<string, (c: Ctx) => Out> = {
  // ---------------------------------------------------------------- INTRO
  hello: (c) => {
    const { t, u, W, H } = c;
    const { hh, P } = tpl(c);
    const [sx, sy] = P(-0.42, -0.18, -0.38, -0.12);
    const groundY = c.land ? -hh * 0.52 : -hh * 0.4;
    const rx = P(0.42, 0, 0.42, 0)[0];
    const ry = groundY + 0.75 * 250;
    const [mx, my] = P(0.72, 0.62, 0.6, 0.32);
    const intro = prog(u, 0, 1.2, Easing.out(Easing.back(1.6)));
    const ln2 = linesOf(c.sc)[1]?.start ?? 4.4;
    const point = prog(t, ln2, ln2 + 0.4);
    return {
      node: (
        <>
          <Backdrop W={W} H={H} t={t} sky={SKIES.dusk} drift={t * 6} />
          <Planet c={{ kind: 'moon', x: mx, y: my, r: 85, mood: 'happy', sing: 0, blink: blinkOf(t, 3), arms: 'wave', armT: beatAt(t) / 2, tilt: 0.1 }} o={12} sid={9} t={t} />
          <Ground W={W} H={H} y={groundY} o={14} padX={rx} />
          <Rocket x={rx} y={ry + hop(t, 2) * 8} s={0.75 + point * 0.06} o={30} t={t} star={false} glow={point * 0.5 * (0.6 + 0.4 * pulse(t))} />
          <LittleStar x={sx} y={sy - (1 - intro) * 500 + hop(t) * 26} s={1.25} o={40} t={beatAt(t) / 2} sing={voice(t)} wave={1 - point * 0.5} rot={Math.sin(beatAt(t) * Math.PI / 2) * 0.12 - point * 0.3} blink={blinkOf(t, 1)} />
          <Sparkles t={t} x={sx} y={sy} R={190} n={6} o={45} amount={0.5} />
        </>
      ),
    };
  },
  suit: (c) => {
    const { t, W, H } = c;
    const { hh, P } = tpl(c);
    const [sx, sy] = P(0, 0.05, 0, 0.08);
    const suitAt = wordTimes(c.sc, /suit/i)[0] ?? c.sc.start + 1;
    const helm = pop(t, suitAt - 0.1, 0.45);
    const flash = hits(t, [suitAt], 0.6);
    return {
      node: (
        <>
          <Backdrop W={W} H={H} t={t} sky={SKIES.dusk} drift={t * 6} />
          <Ground W={W} H={H} y={c.land ? -hh * 0.72 : -hh * 0.45} o={14} />
          <Circle x={sx} y={sy} r={260 + flash * 140} o={18} color="#fff3a6" opacity={0.25 * flash} />
          <LittleStar x={sx} y={sy + hop(t) * 30} s={1.9} o={40} t={beatAt(t)} sing={voice(t)} helmet={helm} rot={Math.sin(beatAt(t) * Math.PI / 2) * 0.08} blink={blinkOf(t, 1)} mood={flash > 0.3 ? 'wow' : 'happy'} />
          <Sparkles t={t} x={sx} y={sy} R={330} n={12} o={60} amount={0.3 + flash} />
        </>
      ),
    };
  },
  count: (c) => {
    const { t, W, H } = c;
    const { hh, P } = tpl(c);
    const nums = wordTimes(c.sc, /^(three|two|one)/i);
    const go = wordTimes(c.sc, /way/i)[0] ?? c.sc.end - 0.6;
    const lift = Easing.in(Easing.cubic)(Math.max(0, Math.min(1, (t - (nums[2] ?? go) - 0.4) / (c.sc.end - (nums[2] ?? go) - 0.2))));
    const shake = t > (nums[2] ?? go) ? Math.sin(t * 60) * 4 * (1 - lift) : 0;
    const g0 = c.land ? -hh * 0.6 : -hh * 0.4;
    const groundY = g0 - lift * H * 0.6;
    const rx = P(0.3, 0, 0, 0)[0];
    const ry = g0 + 260;
    const k = countPassed(t, nums);
    return {
      node: (
        <>
          <Backdrop W={W} H={H} t={t} sky={SKIES.dusk} drift={t * 6} driftY={lift * 600} />
          <Ground W={W} H={H} y={groundY} o={14} padX={rx} />
          <Puffs x={rx} y={groundY + 20} t={t} amount={prog(t, (nums[2] ?? go) - 0.1, (nums[2] ?? go) + 0.5) * (1 - lift * 0.8)} o={20} />
          <Rocket x={rx + shake} y={ry + lift * H * 0.25} s={1.0} o={30} t={t} sing={voice(t)} flame={prog(t, (nums[2] ?? go) - 0.2, (nums[2] ?? go) + 0.3) * (1 + lift * 0.4)} glow={0.3 + 0.3 * pulse(t)} />
        </>
      ),
      big: k >= 0 && k < 3 && t < go - 0.3 ? { text: ['3', '2', '1'][k], at: nums[k], color: ['#ff5a6e', '#ffd84a', '#5fd1ff'][k], dx: c.land ? -0.22 : 0 } : t >= go - 0.3 ? { text: 'GO!', at: go - 0.3, color: '#7ccf5a', dx: c.land ? -0.22 : 0 } : undefined,
    };
  },

  // ---------------------------------------------------------------- VERSE 1
  button: (c) => {
    const { t, W, H } = c;
    const { P } = tpl(c);
    const presses = wordTimes(c.sc, /^push/i);
    const glowAt = wordTimes(c.sc, /glow/i)[0] ?? c.sc.end - 1;
    const rocketIn = linesOf(c.sc)[1]?.start ?? c.sc.start + 2.8;
    const show = prog(t, rocketIn - 0.35, rocketIn);
    const press = hits(t, presses, 0.35);
    const [bx, by] = P(0, -0.05, 0, 0.02);
    const lit = countPassed(t, presses) + 1;
    return {
      node: (
        <>
          <Backdrop W={W} H={H} t={t} sky={SKIES.space} drift={t * 20} />
          {show < 1 && (
            <group position={[0, -show * H, 0]}>
              {/* control panel */}
              <Rect x={bx} y={by} w={700 + 16} h={460 + 16} o={10} color={INK} />
              <Rect x={bx} y={by} w={700} h={460} o={11} color="#7c6cff" />
              <Rect x={bx} y={by + 150} w={600} h={90} o={12} color="#5a4bd6" />
              {[0, 1, 2].map((k) => (
                <Circle key={k} x={bx - 180 + k * 180} y={by + 150} r={30} o={13} color={k < lit ? ['#7ccf5a', '#ffd84a', '#ff5a6e'][k] : '#3a2f8f'} />
              ))}
              <Circle x={bx} y={by - 70} r={150} o={14} color={INK} />
              <Circle x={bx} y={by - 90} r={128} o={15} color="#c8314a" />
              <Circle x={bx} y={by - 70 + press * 18 - 18} r={128} sy={1 - press * 0.1} o={16} color="#ff5a6e" />
              <Circle x={bx - 45} y={by - 30 + press * 18 - 18} r={34} sx={1.4} o={17} color="#ffffff" opacity={0.6} />
              <Circle x={bx} y={by - 70} r={170 + press * 160} o={9} color="#fff3a6" opacity={0.35 * press} />
              {/* Little Star's arm pushing in on each push */}
              <LittleStar x={bx + (c.land ? 470 : 250)} y={by + (c.land ? 60 : 380) + hop(t) * 12} s={1.0} o={30} t={beatAt(t)} sing={voice(t)} helmet={1} rot={-0.2 - press * 0.2} blink={blinkOf(t, 1)} />
            </group>
          )}
          {show > 0 && (
            <group position={[0, (1 - show) * H, 0]}>
              <Rocket x={0} y={P(0, 0.05, 0, 0.05)[1] + Math.sin(t * 2) * 12} s={1.0} o={30} t={t} sing={voice(t)} flame={0.6} glow={prog(t, glowAt - 0.2, glowAt + 0.4) * (0.8 + 0.2 * pulse(t))} />
              <Sparkles t={t} x={0} y={P(0, 0.05, 0, 0.05)[1]} R={360} n={12} o={60} amount={prog(t, glowAt - 0.2, glowAt + 0.4)} />
            </group>
          )}
        </>
      ),
      badge: press > 0 ? { text: 'PUSH!', at: presses[countPassed(t, presses)], color: '#ff5a6e' } : undefined,
    };
  },
  zoom: (c) => {
    const { t, u, W, H, land } = c;
    const { hw, hh } = tpl(c);
    const off = wordTimes(c.sc, /^off/i)[0] ?? c.sc.end - 1.4;
    const out = prog(t, off + 0.6, c.sc.end, Easing.in(Easing.cubic));
    const rx = land ? -hw * 0.25 + out * hw * 1.6 : 0;
    const ry = land ? Math.sin(t * 3) * 30 : -hh * 0.15 + Math.sin(t * 3) * 30 + out * hh * 1.6;
    const scroll = u * 900;
    return {
      node: (
        <>
          <Backdrop W={W} H={H} t={t} sky={SKIES.space} drift={land ? t * 700 : 0} driftY={land ? 0 : -t * 700} speed={land ? 1 : 0} />
          {Array.from({ length: 7 }, (_, k) => {
            const sp = 1 + (k % 3) * 0.2;
            if (land) {
              let x = hw * 1.3 - ((scroll * sp + k * 420) % (hw * 2.8));
              const y = (k % 2 ? 0.45 : -0.4) * hh + Math.sin(k * 3) * 60;
              return <StarFriend key={k} x={x} y={y + hop(t + k * 0.1) * 20} s={0.9 + (k % 3) * 0.15} o={20 + k} color={['#ffe36b', '#ffb3d9', '#9fe8ff'][k % 3]} sing={voice(t)} rot={Math.sin(t * 3 + k) * 0.2} blink={blinkOf(t, k)} />;
            }
            let y = hh * 1.3 - ((scroll * sp + k * 420) % (hh * 2.8));
            const x = (k % 2 ? 0.55 : -0.55) * hw;
            return <StarFriend key={k} x={x} y={-y} s={0.9 + (k % 3) * 0.15} o={20 + k} color={['#ffe36b', '#ffb3d9', '#9fe8ff'][k % 3]} sing={voice(t)} rot={Math.sin(t * 3 + k) * 0.2} blink={blinkOf(t, k)} />;
          })}
          <Rocket x={rx} y={ry} s={0.85} rot={land ? -Math.PI / 2 + 0.05 * Math.sin(t * 3) : 0.05 * Math.sin(t * 3)} o={40} t={t} sing={voice(t)} flame={1.1 + out} />
        </>
      ),
    };
  },
  fly: (c) => {
    const { t, u, W, H, land } = c;
    const { hw, hh } = tpl(c);
    const d = c.sc.end - c.sc.start;
    // a happy loop-de-loop across the sky
    const p = u / d;
    const a = p * Math.PI * 2;
    const R = land ? 260 : 300;
    const x = (land ? -hw * 0.45 + p * hw * 0.9 : 0) + Math.sin(a) * R;
    const y = (land ? 0 : -hh * 0.25 + p * hh * 0.5) + -Math.cos(a) * R * 0.8 + R * 0.4;
    const vx = Math.cos(a) * R + (land ? hw * 0.9 / Math.PI / 2 : 0);
    const vy = Math.sin(a) * R * 0.8 + (land ? 0 : hh * 0.5 / Math.PI / 2);
    const rot = Math.atan2(vy, vx) - Math.PI / 2;
    return {
      node: (
        <>
          <Backdrop W={W} H={H} t={t} sky={SKIES.teal} drift={t * 30} />
          {[0, 1, 2, 3, 4].map((k) => (
            <Cloud key={k} x={((k * 0.45 - 1) * hw) - ((t * 80 + k * 200) % (hw * 2.4)) + hw * 1.2} y={(-0.65 + (k % 2) * 0.12) * hh} s={0.9} o={10 + k} color="#cfe4ff" opacity={0.9} />
          ))}
          {Array.from({ length: 14 }, (_, k) => {
            const pp = Math.max(0, p - k * 0.012);
            const aa = pp * Math.PI * 2;
            const tx = (land ? -hw * 0.45 + pp * hw * 0.9 : 0) + Math.sin(aa) * R;
            const ty = (land ? 0 : -hh * 0.25 + pp * hh * 0.5) - Math.cos(aa) * R * 0.8 + R * 0.4;
            return <Sparkle key={k} x={tx} y={ty} s={0.6 * (1 - k / 14)} o={20} color={k % 2 ? '#ffd84a' : '#ffffff'} />;
          })}
          <Rocket x={x} y={y} s={0.7} rot={rot} o={40} t={t} sing={voice(t)} flame={1} />
        </>
      ),
    };
  },
  wave: (c) => {
    const { t, u, W, H, land } = c;
    const { hw, hh } = tpl(c);
    const songEnd = linesOf(c.sc)[1]?.end ?? c.sc.start + 4.5;
    // planets parade past while the rocket waves
    const travel = u * (land ? 260 : 220);
    const party = prog(t, songEnd, songEnd + 0.6);
    const cs = ORDER.map((kind, k) => {
      const r = 95 * SIZE[kind];
      if (land) {
        const x = k * 380 - travel + hw * 0.4;
        const y = Math.sin(k * 1.3) * 130 + hh * 0.05;
        return dancer(t, kind, x, y, r, k, { arms: party > 0.5 ? 'dance' : 'wave', armT: beatAt(t) / 2, sing: voice(t) * 0.8 });
      }
      const y = -k * 330 + travel - hh * 0.05 * (1 - party);
      const x = (k % 2 ? 0.42 : -0.42) * hw;
      return dancer(t, kind, x, y + party * 0, r, k, { arms: party > 0.5 ? 'dance' : 'wave', armT: beatAt(t) / 2, sing: voice(t) * 0.8 });
    });
    // after singing, settle the parade on screen and dance (instrumental)
    const settled = cs.map((ch, k) => {
      if (party <= 0) return ch;
      const tx = land ? (k - 3.5) * (hw * 1.8 / 8) : (k % 4 - 1.5) * (hw * 0.48);
      const ty = land ? (k % 2 ? 0.25 : -0.05) * hh : (k < 4 ? 0.3 : -0.12) * hh;
      return { ...ch, x: mix(ch.x, tx, party), y: mix(ch.y, ty + hop(t + k * 0.06) * 18, party), r: mix(ch.r, ch.r * (land ? 0.8 : 0.85), party) };
    });
    const [rx, ry] = land ? [-hw * 0.62, -hh * 0.35] : [0, -hh * 0.5];
    return {
      node: (
        <>
          <Backdrop W={W} H={H} t={t} sky={SKIES.space} drift={land ? t * 60 : 0} driftY={land ? 0 : -t * 60} />
          {P8(settled, t)}
          <Rocket x={rx} y={ry + Math.sin(t * 3) * 14 - party * H} s={0.55} rot={land ? -Math.PI / 2 + 0.2 : 0} o={50} t={t} sing={voice(t)} flame={1} wave={1} />
        </>
      ),
      badge: t < songEnd && t > (linesOf(c.sc)[0]?.start ?? 0) ? { text: 'WAVE HELLO!', at: linesOf(c.sc)[0]?.start ?? c.sc.start, color: '#5fd1ff' } : undefined,
    };
  },

  // ---------------------------------------------------------------- CHORUS (three variants: c-*, and f-* for the final, party-sized one)
  'c-fly': (c) => chorusFly(c, false),
  'f-fly': (c) => chorusFly(c, true),
  'c-stars': (c) => chorusStars(c, false),
  'f-stars': (c) => chorusStars(c, true),
  'c-spin': (c) => chorusSpin(c, false),
  'f-spin': (c) => chorusSpin(c, true),
  'c-magic': (c) => chorusMagic(c),
  'f-show': (c) => finalShow(c),

  // ---------------------------------------------------------------- VERSE 2 — meet the planets
  mercury: (c) => {
    const { t, W, H, land } = c;
    const { hw, hh } = tpl(c);
    const zoomAt = linesOf(c.sc)[1]?.start ?? c.sc.start + 2;
    const zoom = prog(t, zoomAt - 0.2, zoomAt + 0.2);
    const a = t * 3.2 * zoom;
    const Rx = (land ? hw * 0.55 : hw * 0.55) * zoom;
    const Ry = (land ? hh * 0.4 : hh * 0.3) * zoom;
    const x = Math.sin(a) * Rx;
    const y = hh * 0.05 + Math.cos(a) * Ry * -1 * zoom + (1 - zoom) * 0;
    return {
      node: (
        <>
          <Backdrop W={W} H={H} t={t} sky={SKIES.space} drift={t * 30} />
          <Orbit rx={Math.max(1, Rx)} ry={Math.max(1, Ry)} y={hh * 0.05} o={5} opacity={0.3 * zoom} />
          {Array.from({ length: 10 }, (_, k) => {
            const aa = a - (k + 1) * 0.08;
            return zoom > 0.1 ? <Circle key={k} x={Math.sin(aa) * Rx} y={hh * 0.05 - Math.cos(aa) * Ry * zoom} r={60 * (1 - k / 10)} o={10} color="#d9d6e6" opacity={0.35 * (1 - k / 10)} /> : null;
          })}
          <Planet c={dancer(t, 'mercury', x, y, 170 - zoom * 40, 0, { sing: voice(t), arms: zoom > 0.5 ? 'up' : 'wave', armT: beatAt(t) / 2, mood: zoom > 0.5 ? 'wow' : 'happy', tilt: zoom * Math.cos(a) * 0.3 })} o={20} sid={1} t={t} />
        </>
      ),
      label: { text: NAMES.mercury, color: '#b9b6c9', at: c.sc.start },
    };
  },
  venus: (c) => {
    const { t, W, H } = c;
    const { hw, hh, P } = tpl(c);
    const [x, y] = P(0, 0.08, 0, 0.08);
    const glowAt = linesOf(c.sc)[1]?.start ?? c.sc.start + 2;
    const g = prog(t, glowAt - 0.2, glowAt + 0.6);
    return {
      node: (
        <>
          <Backdrop W={W} H={H} t={t} sky={{ top: '#2a1456', mid: mix(0, 1, g) > 0.5 ? '#7a3a8a' : '#5a2a7a', bottom: g > 0.5 ? '#ff9f6e' : '#b0567a' }} drift={t * 10} />
          <Planet c={{ kind: 'sun', x: -hw * 0.95, y: -hh * 0.75 + g * 120, r: 180, mood: 'happy', blink: blinkOf(t, 7), arms: 'none', glow: g }} o={10} sid={9} t={t} />
          {[0, 1, 2, 3].map((k) => (
            <Cloud key={k} x={((k / 3 - 0.5) * 2 * hw * 0.8) + Math.sin(t * 0.5 + k) * 40} y={y + (k % 2 ? 260 : -270)} s={0.8} o={30 + k * 0.1} color="#fff0d0" opacity={0.95} />
          ))}
          <Planet c={dancer(t, 'venus', x, y, 210, 1, { sing: voice(t), glow: 0.4 + g * 0.6 * (0.7 + 0.3 * pulse(t)), arms: 'up', armT: beatAt(t) })} o={20} sid={1} t={t} />
          <Sparkles t={t} x={x} y={y} R={320} n={10} o={40} amount={g} />
        </>
      ),
      label: { text: NAMES.venus, color: '#ffcc5c', at: c.sc.start },
    };
  },
  earth: (c) => {
    const { t, W, H } = c;
    const { P } = tpl(c);
    const [x, y] = P(0, 0.08, 0, 0.08);
    const homeAt = linesOf(c.sc)[1]?.start ?? c.sc.start + 2;
    const hug = prog(t, homeAt - 0.2, homeAt + 0.3);
    const ma = t * 1.6;
    return {
      node: (
        <>
          <Backdrop W={W} H={H} t={t} sky={SKIES.teal} drift={t * 10} />
          <Planet c={{ kind: 'moon', x: x + Math.cos(ma) * 400, y: y + Math.sin(ma) * 290, r: 60, mood: 'happy', blink: blinkOf(t, 4), arms: 'wave', armT: beatAt(t) / 2 }} o={Math.sin(ma) > 0 ? 10 : 40} sid={9} t={t} />
          <Planet c={dancer(t, 'earth', x, y, 230, 2, { sing: voice(t), arms: hug > 0.5 ? 'up' : 'dance', mood: 'happy' })} o={20} sid={1} t={t} />
          {hug > 0 && [0, 1, 2, 3, 4].map((k) => {
            const ph = ((t - homeAt) * 0.5 + k * 0.2) % 1;
            return <Heart key={k} x={x + (k - 2) * 120} y={y + 260 + ph * 220} s={0.6 * (1 - ph) * hug} o={45} />;
          })}
        </>
      ),
      label: { text: NAMES.earth, color: '#3fa4ff', at: c.sc.start },
    };
  },
  mars: (c) => {
    const { t, W, H } = c;
    const { hw, P } = tpl(c);
    const [x, y] = P(0.15, 0.08, 0, 0.12);
    const [rx, ry] = P(-0.6, -0.25, -0.45, -0.38);
    return {
      node: (
        <>
          <Backdrop W={W} H={H} t={t} sky={SKIES.warm} drift={t * 10} />
          {Array.from({ length: 12 }, (_, k) => (
            <Circle key={k} x={((rnd(k) - 0.5) * 2 * hw) + Math.sin(t + k) * 40} y={y - 300 + ((t * 40 + k * 70) % 500)} r={8 + rnd(k + 3) * 10} o={8} color="#ffb08a" opacity={0.4} />
          ))}
          <Planet c={dancer(t, 'mars', x, y, 210, 3, { sing: voice(t), arms: 'wave', armT: beatAt(t) / 2 })} o={20} sid={1} t={t} />
          <Rocket x={rx} y={ry + Math.sin(t * 3) * 15} s={0.5} rot={-0.4} o={40} t={t} wave={1} flame={0.8} />
        </>
      ),
      label: { text: NAMES.mars, color: '#ff6f45', at: c.sc.start },
      badge: { text: 'WAVE HELLO!', at: wordTimes(c.sc, /wave/i)[0] ?? c.sc.start + 1.5, color: '#ff6f45' },
    };
  },
  inner: (c) => {
    const { t, W, H, land } = c;
    const { hw, hh } = tpl(c);
    const songEnd = linesOf(c.sc)[0]?.end ?? c.sc.start + 4;
    const party = prog(t, songEnd + 1.5, songEnd + 2.5);
    const cy = hh * 0.06;
    const k4: Kind[] = ['mercury', 'venus', 'earth', 'mars'];
    const scale = land ? 1 : 0.85;
    const cs = k4.map((kind, k) => {
      const rr = (190 + k * 120) * scale;
      const a = t * (1.3 - k * 0.22) + k * 1.6;
      return dancer(t, kind, Math.cos(a) * rr * (land ? 1.35 : 0.9), cy + Math.sin(a) * rr * (land ? 0.55 : 0.9), 62 * SIZE[kind] * scale + 10, k, { sing: voice(t) * 0.7, arms: party > 0.5 ? 'dance' : 'rest' });
    });
    return {
      node: (
        <>
          <Backdrop W={W} H={H} t={t} sky={SKIES.space} drift={t * 10} />
          {k4.map((_, k) => <Orbit key={k} rx={(190 + k * 120) * scale * (land ? 1.35 : 0.9)} ry={(190 + k * 120) * scale * (land ? 0.55 : 0.9)} y={cy} o={5} />)}
          <Planet c={{ kind: 'sun', x: 0, y: cy + hop(t) * 8, r: 115 * scale, sing: voice(t), blink: blinkOf(t, 8), arms: 'none', glow: 0.7 + 0.3 * pulse(t) }} o={30} sid={9} t={t} />
          {cs.map((ch, k) => <Planet key={k} c={ch} o={Math.sin(t * (1.3 - k * 0.22) + k * 1.6) > 0 ? 20 + k * 2 : 40 + k * 2} sid={k + 1} t={t} />)}
        </>
      ),
    };
  },

  // ---------------------------------------------------------------- VERSE 3 — the giants
  jupiter: (c) => {
    const { t, u, W, H, land } = c;
    const { hw, hh, P } = tpl(c);
    const [x, y] = P(0.1, 0.0, 0, 0.1);
    const stormAt = linesOf(c.sc)[1]?.start ?? c.sc.start + 2;
    const st = prog(t, stormAt, stormAt + 0.5);
    const enter = prog(u, 0, 0.8, Easing.out(Easing.back(1.4)));
    return {
      node: (
        <>
          <Backdrop W={W} H={H} t={t} sky={SKIES.warm} drift={t * 10} />
          <Planet c={dancer(t, 'jupiter', x, y, (land ? 360 : 380) * enter, 4, { sing: voice(t), storm: t * (2 + st * 8), arms: 'up' })} o={20} sid={1} t={t} />
          <Rocket x={-hw * 0.75 + (u * 160) % (hw * 1.6)} y={P(0.6, 0.6, 0.6, 0.62)[1]} s={0.22} rot={-Math.PI / 2} o={40} t={t} flame={1} />
        </>
      ),
      label: { text: NAMES.jupiter, color: '#f2b680', at: c.sc.start },
      badge: st > 0 && t < stormAt + 2 ? { text: 'BIG STORM!', at: stormAt, color: '#e0573f' } : undefined,
    };
  },
  saturn: (c) => {
    const { t, W, H } = c;
    const { P } = tpl(c);
    const [x, y] = P(0, 0.05, 0, 0.1);
    const hulaAt = linesOf(c.sc)[1]?.start ?? c.sc.start + 2;
    const hula = prog(t, hulaAt - 0.2, hulaAt + 0.3);
    return {
      node: (
        <>
          <Backdrop W={W} H={H} t={t} sky={SKIES.party} drift={t * 10} />
          <Planet c={dancer(t, 'saturn', x + Math.sin(beatAt(t) * Math.PI) * 30 * hula, y, 230, 5, { sing: voice(t), hoop: hula > 0 ? beatAt(t) / 2 : 0, arms: hula > 0.5 ? 'up' : 'dance' })} o={20} sid={1} t={t} />
          <Sparkles t={t} x={x} y={y} R={400} n={8} o={40} amount={0.6} />
        </>
      ),
      label: { text: NAMES.saturn, color: '#ffd86e', at: c.sc.start },
      badge: hula > 0 ? { text: 'HULA HOOP!', at: hulaAt, color: '#ffd86e' } : undefined,
    };
  },
  uranus: (c) => {
    const { t, u, W, H } = c;
    const { P } = tpl(c);
    const [x, y] = P(0, 0.06, 0, 0.1);
    const s = prog(u, 0, 0.6, Easing.out(Easing.back(1.5)));
    return {
      node: (
        <>
          <Backdrop W={W} H={H} t={t} sky={SKIES.teal} drift={t * 10} />
          <Planet c={dancer(t, 'uranus', x, y, 200 * s, 6, { sing: voice(t), tilt: u * 2.5, arms: 'up' })} o={20} sid={1} t={t} />
        </>
      ),
      label: { text: NAMES.uranus, color: '#7fe7e0', at: c.sc.start },
      badge: { text: 'SPIN!', at: c.sc.start + 0.4, color: '#7fe7e0' },
    };
  },
  neptune: (c) => {
    const { t, u, W, H } = c;
    const { hw, P } = tpl(c);
    const [x, y] = P(0, 0.06, 0, 0.1);
    const s = prog(u, 0, 0.6, Easing.out(Easing.back(1.5)));
    return {
      node: (
        <>
          <Backdrop W={W} H={H} t={t} sky={{ top: '#06103a', mid: '#0f2a7a', bottom: '#2f5ad0' }} drift={t * 10} />
          {[0, 1, 2].map((k) => (
            <Circle key={k} x={x} y={y} r={(260 + ((t * 120 + k * 110) % 330))} o={5} color="#8fb0ff" opacity={0.18 * (1 - ((t * 120 + k * 110) % 330) / 330)} />
          ))}
          <Planet c={dancer(t, 'neptune', x, y, 210 * s, 7, { sing: voice(t), arms: 'wave2', armT: beatAt(t) / 2 })} o={20} sid={1} t={t} />
          <Sparkles t={t} x={x} y={y} R={hw * 0.6} n={8} o={40} amount={0.5} />
        </>
      ),
      label: { text: NAMES.neptune, color: '#4a72ff', at: c.sc.start },
    };
  },
  eight: (c) => {
    const { t, W, H } = c;
    const lay = row8(c);
    const cs = ORDER.map((kind, k) => dancer(t, kind, lay[k][0], lay[k][1], lay[k][2], k, { sing: voice(t) }));
    return {
      node: (
        <>
          <Backdrop W={W} H={H} t={t} sky={SKIES.party} drift={t * 20} />
          {P8(cs, t)}
          <Confetti W={W} H={H} t={t} amount={0.4} o={60} />
        </>
      ),
    };
  },

  // ---------------------------------------------------------------- BRIDGE — interactive
  'b-spin': (c) => {
    const { t, W, H } = c;
    const lay = row8(c);
    const sp = wordTimes(c.sc, /spin/i);
    const spinning = prog(t, (sp[0] ?? c.sc.start) - 0.1, (sp[0] ?? c.sc.start) + 0.2);
    const cs = ORDER.map((kind, k) => dancer(t, kind, lay[k][0], lay[k][1], lay[k][2], k, { sing: voice(t), tilt: spinning * (t - c.sc.start) * 6, arms: 'up', spin: t * 6 }));
    return {
      node: (<><Backdrop W={W} H={H} t={t} sky={SKIES.party} drift={t * 20} />{P8(cs, t)}</>),
      badge: { text: 'SPIN!', at: sp[countPassed(t, sp)] ?? c.sc.start, color: '#ffd84a' },
    };
  },
  'b-clap': (c) => {
    const { t, W, H } = c;
    const lay = row8(c);
    const cl = wordTimes(c.sc, /clap/i);
    const k0 = countPassed(t, cl);
    // hands meet exactly on each "clap"
    // armT 0 / 1 = hands together, 0.5 = open wide
    const last = cl[k0];
    const next = cl[k0 + 1];
    const armT = k0 < 0 ? beatAt(t) : next !== undefined ? (t - last) / (next - last) : Math.min(0.5, (t - last) / 0.4);
    const flash = hits(t, cl, 0.3);
    const cs = ORDER.map((kind, k) => dancer(t, kind, lay[k][0], lay[k][1], lay[k][2], k, { sing: voice(t), arms: 'clap', armT, mood: flash > 0.5 ? 'wow' : 'happy' }));
    return {
      node: (
        <>
          <Backdrop W={W} H={H} t={t} sky={SKIES.party} drift={t * 20} />
          {P8(cs, t)}
          {lay.map(([x, y, r], k) => <Sparkle key={k} x={x} y={y + r * 1.55} s={flash * 0.9} o={70} color="#fff6c8" />)}
        </>
      ),
      badge: { text: 'CLAP!', at: cl[Math.max(0, k0)] ?? c.sc.start, color: '#ff9f1c' },
    };
  },
  'b-wave': (c) => {
    const { t, W, H } = c;
    const lay = row8(c);
    const countLine = linesOf(c.sc)[2]?.start ?? c.sc.end - 2;
    const cs = ORDER.map((kind, k) => dancer(t, kind, lay[k][0], lay[k][1], lay[k][2], k, { sing: voice(t), arms: t < countLine ? 'wave2' : 'rest', armT: beatAt(t) / 2, mood: t < countLine ? 'happy' : 'wink' }));
    return {
      node: (<><Backdrop W={W} H={H} t={t} sky={SKIES.party} drift={t * 20} />{P8(cs, t)}</>),
      badge: t < countLine ? { text: 'WAVE!', at: c.sc.start + 0.3, color: '#5fd1ff' } : { text: "LET'S COUNT!", at: countLine, color: '#7ccf5a' },
    };
  },
  'b-count': (c) => {
    const { t, W, H } = c;
    const lay = row8(c);
    const nums = wordTimes(c.sc, /^(one|two|three|four|five|six|seven|eight)/i).slice(0, 8);
    const k0 = countPassed(t, nums);
    const great = linesOf(c.sc)[1]?.start ?? c.sc.end - 2;
    const cs = ORDER.map((kind, k) => {
      const on = pop(t, nums[k] ?? great, 0.3);
      const hit = hits(t, [nums[k] ?? -9], 0.5);
      const d = dancer(t, kind, lay[k][0], lay[k][1] + hit * 50, lay[k][2] * (0.75 + 0.25 * on), k, { sing: voice(t) * on, arms: t > great ? 'up' : hit > 0 ? 'up' : 'rest', mood: hit > 0.3 ? 'wow' : 'happy', glow: hit });
      return t < great ? { ...d, y: lay[k][1] + hit * 50, squash: 0 } : d;
    });
    return {
      node: (
        <>
          <Backdrop W={W} H={H} t={t} sky={SKIES.party} drift={t * 20} />
          {P8(cs, t)}
          <Confetti W={W} H={H} t={t - great} amount={t > great ? 1 : 0} o={60} />
        </>
      ),
      big: k0 >= 0 && t < great ? { text: String(Math.min(8, k0 + 1)), at: nums[k0], color: Object.values(PALETTE)[k0].body, top: c.land ? '52%' : '60%', size: c.land ? 230 : 260 } : undefined,
      label: k0 >= 0 && t < great ? { text: NAMES[ORDER[Math.min(7, k0)]], color: PALETTE[ORDER[Math.min(7, k0)]].body, at: nums[k0] } : undefined,
    };
  },

  // ---------------------------------------------------------------- OUTRO
  home: (c) => {
    const { t, u, W, H } = c;
    const { hh } = tpl(c);
    const landAt = wordTimes(c.sc, /land/i)[0] ?? c.sc.end - 1;
    const d = prog(t, c.sc.start, landAt + 0.2, Easing.out(Easing.cubic));
    const g0 = c.land ? -hh * 0.6 : -hh * 0.4;
    const groundY = g0 - (1 - d) * H * 0.7;
    const ry = mix(hh * 0.9, g0 + 250, d);
    const touch = hits(t, [landAt + 0.2], 0.6);
    return {
      node: (
        <>
          <Backdrop W={W} H={H} t={t} sky={SKIES.dusk} drift={t * 6} driftY={-(1 - d) * 600} />
          <Planet c={{ kind: 'moon', x: tpl(c).hw * 0.6, y: hh * 0.6, r: 80, mood: 'happy', blink: blinkOf(t, 3), arms: 'rest', armT: beatAt(t) }} o={12} sid={9} t={t} />
          <Ground W={W} H={H} y={groundY} o={14} />
          <Puffs x={0} y={groundY + 20} t={t} amount={touch} o={20} />
          <Rocket x={0} y={ry} s={1} o={30} t={t} sing={voice(t)} flame={(1 - d) * 0.8 + 0.2 * (1 - prog(t, landAt, landAt + 0.4))} />
        </>
      ),
    };
  },
  bye: (c) => {
    const { t, W, H, land } = c;
    const { hw, hh, P } = tpl(c);
    const [sx, sy] = P(-0.25, -0.3, -0.25, -0.12);
    const cs = ORDER.map((kind, k) => {
      const a = Math.PI * (0.12 + 0.76 * (k / 7));
      const x = Math.cos(a) * (land ? hw * 0.82 : hw * 0.8) * -1;
      const y = (land ? hh * 0.05 : hh * 0.2) + Math.sin(a) * (land ? hh * 0.6 : hh * 0.45);
      return dancer(t, kind, x, y, 44 * SIZE[kind] + 18, k, { arms: 'wave', armT: beatAt(t) / 2, sing: voice(t) * 0.6 });
    });
    return {
      node: (
        <>
          <Backdrop W={W} H={H} t={t} sky={SKIES.dusk} drift={t * 6} />
          {P8(cs, t)}
          <Ground W={W} H={H} y={c.land ? -hh * 0.6 : -hh * 0.4} o={36} padX={P(0.42, 0, 0.55, 0)[0]} />
          <Rocket x={P(0.42, 0, 0.55, 0)[0]} y={(c.land ? -hh * 0.6 : -hh * 0.4) + 0.7 * 250} s={0.7} o={40} t={t} star={false} />
          <LittleStar x={sx} y={sy + hop(t) * 20} s={1.1} o={50} t={beatAt(t) / 2} sing={voice(t)} wave={1} helmet={1} blink={blinkOf(t, 1)} />
        </>
      ),
      badge: { text: 'BYE-BYE!', at: c.sc.start + 0.4, color: '#ff8fb0' },
    };
  },
  night: (c) => {
    const { t, u, W, H } = c;
    const { hw, hh, P } = tpl(c);
    const nums = wordTimes(c.sc, /^(three|two|one)/i);
    const gn = wordTimes(c.sc, /goodnight/i)[0] ?? c.sc.start + 3;
    const sleepy = prog(t, gn, gn + 0.8);
    const k = countPassed(t, nums);
    const [mx, my] = P(0.45, 0.25, 0.3, 0.3);
    const [sx, sy] = P(-0.3, -0.3, -0.3, -0.16);
    const fade = prog(t, c.sc.end - 2.2, c.sc.end - 0.3);
    return {
      node: (
        <>
          <Backdrop W={W} H={H} t={t} sky={SKIES.night} drift={t * 4} />
          <Planet c={{ kind: 'moon', x: mx, y: my + Math.sin(t) * 10, r: 170, mood: sleepy > 0.5 ? 'sleep' : 'happy', sing: sleepy > 0.5 ? 0 : voice(t), blink: blinkOf(t, 3), arms: 'none', glow: 0.5 }} o={20} sid={1} t={t} />
          <Ground W={W} H={H} y={c.land ? -hh * 0.62 : -hh * 0.4} o={30} padX={P(0.6, 0, 0.5, 0)[0]} />
          <Rocket x={P(0.6, 0, 0.5, 0)[0]} y={(c.land ? -hh * 0.62 : -hh * 0.4) + 0.6 * 250} s={0.6} o={34} t={t} star={false} />
          <LittleStar x={sx} y={sy + hop(t, 2) * 10 * (1 - sleepy)} s={1.0} o={40} t={beatAt(t) / 2} sing={sleepy > 0.5 ? 0 : voice(t)} wave={1 - sleepy} mood={sleepy > 0.5 ? 'sleep' : 'happy'} helmet={1 - sleepy} />
          {sleepy > 0 && [0, 1, 2].map((z) => {
            const ph = ((t - gn) * 0.5 + z * 0.33) % 1;
            return <Sparkle key={z} x={sx + 100 + ph * 120} y={sy + 120 + ph * 200} s={0.5 * (1 - ph) * sleepy} o={60} color="#c9b6ff" />;
          })}
          <Rect w={W * 1.1} h={H * 1.1} o={90} color="#05051a" opacity={fade * 0.85} />
        </>
      ),
      big: k >= 0 && k < 3 && t < gn ? { text: ['3', '2', '1'][k], at: nums[k], color: ['#ff5a6e', '#ffd84a', '#5fd1ff'][k] } : undefined,
      badge: t >= gn - 0.1 ? { text: 'GOODNIGHT!', at: gn - 0.1, color: '#c9b6ff' } : undefined,
    };
  },
};

// ---------------------------------------------------------------- shared layouts & chorus builders
/** Eight planets: one row (16:9) or two rows of four (9:16). Returns [x, y, r]. */
function row8(c: Ctx): [number, number, number][] {
  const { hw, hh } = tpl(c);
  return ORDER.map((kind, k) => {
    if (c.land) return [(k - 3.5) * (hw * 1.84 / 8), (k % 2 ? 0.2 : -0.02) * hh, 78 * SIZE[kind] + 14];
    const col = k % 4;
    const row = Math.floor(k / 4);
    return [(col - 1.5) * (hw * 0.49), (row === 0 ? 0.3 : -0.12) * hh + (col % 2 ? 50 : -30), (78 * SIZE[kind] + 14) * 1.12];
  });
}

const Heart: React.FC<{ x: number; y: number; s: number; o: number }> = ({ x, y, s, o }) =>
  s <= 0.01 ? null : (
    <group position={[x, y, 0]} scale={[s, s, 1]}>
      <Circle x={-22} y={10} r={30} o={o} color="#ff5c8a" />
      <Circle x={22} y={10} r={30} o={o} color="#ff5c8a" />
      <mesh renderOrder={o} rotation={[0, 0, Math.PI / 4]} position={[0, -12, 0]}>
        <planeGeometry args={[60, 60]} />
        <meshBasicMaterial color="#ff5c8a" transparent depthTest={false} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );

function chorusFly(c: Ctx, final: boolean): Out {
  const { t, u, W, H, land } = c;
  const { hw, hh } = tpl(c);
  const d = c.sc.end - c.sc.start;
  const p = u / d;
  // rocket surfs the Milky Way: a gentle wave along the band
  const along = (pp: number): [number, number] => {
    if (land) return [mix(-hw * 1.1, hw * 1.1, pp), mix(-hh * 0.45, hh * 0.45, pp) + Math.sin(pp * Math.PI * 4) * 80];
    return [Math.sin(pp * Math.PI * 3) * hw * 0.45, mix(-hh * 0.75, hh * 0.75, pp)];
  };
  const [x, y] = along(Math.min(1, p * 1.05));
  const [x2, y2] = along(Math.min(1, p * 1.05) + 0.01);
  const rot = Math.atan2(y2 - y, x2 - x) - Math.PI / 2;
  return {
    node: (
      <>
        <Backdrop W={W} H={H} t={t} sky={final ? SKIES.party : SKIES.milky} milky={1} drift={t * 120} />
        {Array.from({ length: 18 }, (_, k) => {
          const pp = Math.max(0, Math.min(1, p * 1.05) - k * 0.012);
          const [tx, ty] = along(pp);
          return <Sparkle key={k} x={tx} y={ty} s={0.7 * (1 - k / 18)} rot={t * 2 + k} o={30} color={['#ffd84a', '#ffffff', '#9fe8ff', '#ffb3d9'][k % 4]} />;
        })}
        <Rocket x={x} y={y + hop(t) * 10} s={0.7} rot={rot} o={40} t={t} sing={voice(t)} flame={1.2} wave={final ? 1 : 0} />
        {final && <Confetti W={W} H={H} t={t} amount={0.6} o={60} />}
      </>
    ),
  };
}

function chorusStars(c: Ctx, final: boolean): Out {
  const { t, W, H, land } = c;
  const { hw, hh } = tpl(c);
  const n = land ? 7 : 6;
  const cols = ['#ffe36b', '#ffb3d9', '#9fe8ff', '#b8f28a', '#ffc58a', '#d9b8ff', '#ffe36b'];
  return {
    node: (
      <>
        <Backdrop W={W} H={H} t={t} sky={final ? SKIES.party : SKIES.space} drift={t * 30} />
        {Array.from({ length: n }, (_, k) => {
          let x: number;
          let y: number;
          if (land) {
            x = (k - (n - 1) / 2) * (hw * 1.8 / n);
            y = hh * 0.08 + Math.cos(((k - (n - 1) / 2) / n) * Math.PI) * hh * 0.25 - hh * 0.1;
          } else {
            x = (k % 2 ? 0.45 : -0.45) * hw;
            y = (0.5 - Math.floor(k / 2) * 0.42) * hh;
          }
          const h = hop(t + (k % 2) * BEAT * 0.5);
          return <StarFriend key={k} x={x} y={y + h * 50} s={1.5} o={20 + k} color={cols[k]} sing={voice(t)} rot={Math.sin(beatAt(t) * Math.PI / 2 + k) * 0.25} blink={blinkOf(t, k)} />;
        })}
        {Array.from({ length: 16 }, (_, k) => (
          <Sparkle key={k} x={(rnd(k + 40) - 0.5) * W} y={(rnd(k + 80) - 0.5) * H} s={0.3 + 0.5 * pulse(t + k * 0.13, 2)} rot={k} o={10} />
        ))}
        {final && <Confetti W={W} H={H} t={t} amount={0.5} o={60} />}
      </>
    ),
  };
}

function chorusSpin(c: Ctx, final: boolean): Out {
  const { t, W, H, land } = c;
  const { hw, hh } = tpl(c);
  const cy = hh * 0.05;
  const sc = land ? 1 : 0.9;
  const rx = (k: number) => (140 + k * (land ? 98 : 52)) * (land ? 1.0 : 1) * sc;
  const ry = (k: number) => (land ? (95 + k * 42) : (140 + k * 88)) * sc;
  const cs = ORDER.map((kind, k) => {
    const a = t * (1.1 - k * 0.09) + k * 0.8;
    return { c: dancer(t, kind, Math.cos(a) * rx(k), cy + Math.sin(a) * ry(k), (34 * SIZE[kind] + 14) * (land ? 1 : 1.05), k, { sing: voice(t) * 0.6, spin: t * 4, arms: 'up', tilt: Math.sin(t * 3 + k) * 0.25 }), front: Math.sin(a) < 0, k };
  });
  return {
    node: (
      <>
        <Backdrop W={W} H={H} t={t} sky={final ? SKIES.party : SKIES.space} drift={t * 10} />
        {ORDER.map((_, k) => <Orbit key={k} rx={rx(k)} ry={ry(k)} y={cy} o={5} opacity={0.25} />)}
        <Planet c={{ kind: 'sun', x: 0, y: cy + hop(t) * 6, r: 95 * sc, sing: voice(t), blink: blinkOf(t, 8), arms: 'none', glow: 0.6 + 0.4 * pulse(t) }} o={30} sid={20} t={t} />
        {cs.map(({ c: ch, front, k }) => <Planet key={k} c={ch} o={(front ? 40 : 10) + k * 2} sid={k + 1} t={t} />)}
        {final && <Confetti W={W} H={H} t={t} amount={0.5} o={70} />}
      </>
    ),
    badge: { text: 'ROUND AND ROUND!', at: linesOf(c.sc)[1]?.start ?? c.sc.start + 2, color: '#ffd84a' },
  };
}

function chorusMagic(c: Ctx): Out {
  const { t, W, H, land } = c;
  const { hw, hh, P } = tpl(c);
  const songEnd = linesOf(c.sc)[1]?.end ?? c.sc.start + 4.4;
  const party = prog(t, songEnd, songEnd + 0.6);
  const [rx, ry] = P(0, 0.05, 0, 0.08);
  const lay = row8(c);
  const cs = ORDER.map((kind, k) => {
    const d = dancer(t, kind, lay[k][0], lay[k][1] - (1 - party) * H, lay[k][2], k, { arms: 'dance', sing: 0 });
    return d;
  });
  return {
    node: (
      <>
        <Backdrop W={W} H={H} t={t} sky={SKIES.milky} milky={0.6} drift={t * 30} />
        {Array.from({ length: 4 }, (_, k) => (
          <Firework key={k} x={(rnd(k + Math.floor(beatAt(t) / 4) * 7) - 0.5) * W * 0.8} y={(rnd(k * 3 + Math.floor(beatAt(t) / 4)) * 0.6 - 0.1) * hh} age={((beatAt(t) + k) % 4) * BEAT} o={10 + k} color={['#ff5a6e', '#ffd84a', '#5fd1ff', '#b48af0'][k]} seed={k} />
        ))}
        <group position={[0, party * H, 0]}>
          <Rocket x={rx} y={ry + Math.sin(t * 2.5) * 20} s={0.9} rot={Math.sin(t * 2) * 0.1} o={40} t={t} sing={voice(t)} flame={1} wave={1} glow={0.5 + 0.5 * pulse(t)} />
          <Sparkles t={t} x={rx} y={ry} R={land ? 420 : 380} n={14} o={60} amount={1} />
        </group>
        {party > 0 && P8(cs, t)}
      </>
    ),
    badge: party > 0.5 ? { text: "LET'S DANCE!", at: songEnd + 0.3, color: '#ff8fb0' } : undefined,
  };
}

function finalShow(c: Ctx): Out {
  const { t, W, H } = c;
  const { hh } = tpl(c);
  const showAt = linesOf(c.sc)[1]?.start ?? c.sc.start + 2.4;
  const lay = row8(c);
  const cs = ORDER.map((kind, k) => dancer(t, kind, lay[k][0], lay[k][1] - hh * 0.05, lay[k][2], k, { sing: voice(t), arms: t > showAt ? 'up' : 'dance', mood: t > showAt + 2.5 ? 'wink' : 'happy' }));
  return {
    node: (
      <>
        <Backdrop W={W} H={H} t={t} sky={SKIES.party} milky={0.5} drift={t * 20} />
        {Array.from({ length: 5 }, (_, k) => (
          <Firework key={k} x={(rnd(k + Math.floor(beatAt(t) / 2) * 5) - 0.5) * W * 0.85} y={(0.25 + rnd(k * 9 + Math.floor(beatAt(t) / 2)) * 0.6) * hh} age={((beatAt(t) + k * 0.4) % 2) * BEAT} o={10 + k} color={['#ff5a6e', '#ffd84a', '#5fd1ff', '#b48af0', '#7ccf5a'][k]} seed={k} />
        ))}
        {P8(cs, t)}
        <Confetti W={W} H={H} t={t} amount={t > showAt ? 1 : 0.5} o={70} />
      </>
    ),
    badge: t > showAt ? { text: 'WHAT A SHOW!', at: showAt, color: '#ffd84a' } : undefined,
  };
}

export { Stroke };
