// The cast: flat-vector planets, Little Star, the rocket, the Sun and the space backdrop, all drawn with three.js meshes.
import React from 'react';
import { Arc, Circle, Gradient, INK, Poly, Rect, Stroke, bandPts, blobPts, rnd, starPts } from './Flat';

export type Kind = 'mercury' | 'venus' | 'earth' | 'mars' | 'jupiter' | 'saturn' | 'uranus' | 'neptune' | 'sun' | 'moon';
export type Arms = 'none' | 'rest' | 'wave' | 'clap' | 'up' | 'dance' | 'wave2';
export type Mood = 'happy' | 'sing' | 'wow' | 'sleep' | 'wink';

export type Char = {
  kind: Kind; x: number; y: number; r: number;
  spin?: number; // body/surface spin angle (radians), shown as surface features sliding + slight wobble
  tilt?: number; // whole-body lean
  squash?: number; // + = squashed (bounce landing)
  arms?: Arms; armT?: number; // armT: phase for wave/clap/dance (beats)
  mood?: Mood; sing?: number; // 0..1 mouth open
  look?: number; // pupil x offset -1..1
  blink?: number; // 0 open .. 1 closed
  glow?: number; opacity?: number;
  hoop?: number; // saturn hula-hoop phase
  storm?: number; // jupiter storm angle
};

export const PALETTE: Record<Kind, { body: string; dark: string; light: string; cheek: string; arm: string }> = {
  mercury: { body: '#b9b6c9', dark: '#8f8ba6', light: '#d9d6e6', cheek: '#f29bb5', arm: '#9a96b2' },
  venus: { body: '#ffcc5c', dark: '#f0a83c', light: '#fff0b8', cheek: '#ff8f7a', arm: '#f0a83c' },
  earth: { body: '#3fa4ff', dark: '#2a7fe0', light: '#7ccf5a', cheek: '#ff8fb0', arm: '#2a7fe0' },
  mars: { body: '#ff6f45', dark: '#d94a2b', light: '#ffb08a', cheek: '#ff4f7a', arm: '#d94a2b' },
  jupiter: { body: '#f2b680', dark: '#c98656', light: '#ffe0bd', cheek: '#ff7f86', arm: '#c98656' },
  saturn: { body: '#ffd86e', dark: '#e9ad45', light: '#fff1bd', cheek: '#ff9a86', arm: '#e9ad45' },
  uranus: { body: '#7fe7e0', dark: '#45c1c4', light: '#c9fbf5', cheek: '#ff9ac0', arm: '#45c1c4' },
  neptune: { body: '#4a72ff', dark: '#3150d6', light: '#8fb0ff', cheek: '#ff8fc8', arm: '#3150d6' },
  sun: { body: '#ffd23f', dark: '#ff9f1c', light: '#fff2a8', cheek: '#ff7a59', arm: '#ff9f1c' },
  moon: { body: '#eeeaf8', dark: '#c8c2e0', light: '#ffffff', cheek: '#f7a8c8', arm: '#c8c2e0' },
};

// ------------------------------------------------------------------ face
export const Face: React.FC<{ r: number; o: number; mood?: Mood; sing?: number; look?: number; blink?: number; cheek: string; dy?: number }> = ({
  r, o, mood = 'happy', sing = 0, look = 0, blink = 0, cheek, dy = 0,
}) => {
  const ey = r * 0.12 + dy;
  const ex = r * 0.3;
  const er = r * 0.11;
  const closed = mood === 'sleep' || blink > 0.6;
  const px = look * er * 0.35;
  const eye = (side: number) => {
    if (closed || (mood === 'wink' && side > 0)) {
      // sleepy / blink: a soft curve
      return <Arc key={side} x={side * ex} y={ey - er * 0.2} r={er * 0.9} w={r * 0.045} a0={Math.PI * 1.15} a1={Math.PI * 1.85} o={o} color={INK} />;
    }
    const wow = mood === 'wow' ? 1.18 : 1;
    return (
      <group key={side}>
        <Circle x={side * ex + px} y={ey} r={er * wow} sy={1.22} o={o} color={INK} />
        <Circle x={side * ex + px + er * 0.32} y={ey + er * 0.45} r={er * 0.38 * wow} o={o + 0.01} color="#ffffff" />
        <Circle x={side * ex + px - er * 0.3} y={ey - er * 0.35} r={er * 0.16 * wow} o={o + 0.01} color="#ffffff" />
      </group>
    );
  };
  const mouthY = -r * 0.16 + dy;
  const open = mood === 'wow' ? Math.max(0.55, sing) : sing;
  return (
    <group>
      {eye(-1)}
      {eye(1)}
      <Circle x={-r * 0.5} y={-r * 0.06 + dy} r={r * 0.1} sx={1.3} o={o} color={cheek} opacity={0.75} />
      <Circle x={r * 0.5} y={-r * 0.06 + dy} r={r * 0.1} sx={1.3} o={o} color={cheek} opacity={0.75} />
      {mood === 'sleep' ? (
        <Circle y={mouthY + r * 0.02} r={r * 0.05} sy={0.7} o={o} color={INK} />
      ) : open > 0.12 ? (
        <group position={[0, mouthY - r * 0.03 * open, 0]}>
          <Circle r={r * 0.13} sx={1.15 - open * 0.25} sy={0.35 + open * 0.75} o={o} color={INK} />
          <Circle y={-r * 0.06 * (0.4 + open * 0.6)} r={r * 0.07} sx={1.3} sy={0.55 + open * 0.3} o={o + 0.01} color="#ff7d93" />
        </group>
      ) : (
        <Arc y={mouthY + r * 0.1} r={r * 0.15} w={r * 0.045} a0={Math.PI * 1.2} a1={Math.PI * 1.8} o={o} color={INK} />
      )}
    </group>
  );
};

// ------------------------------------------------------------------ arms
/** Hand positions for each pose, relative to the body centre, in units of r. */
const armPose = (arms: Arms, t: number, side: number): [number, number] => {
  const s = side;
  switch (arms) {
    case 'wave': {
      if (s < 0) return [-1.25, -0.55];
      const a = 0.35 + Math.sin(t * Math.PI * 2) * 0.32; // two swings per beat-cycle
      return [Math.cos(a) * 1.55, 0.55 + Math.sin(a) * 1.0];
    }
    case 'wave2': {
      const a = 0.35 + Math.sin(t * Math.PI * 2 + (s < 0 ? Math.PI : 0)) * 0.32;
      return [s * Math.cos(a) * 1.55, 0.55 + Math.sin(a) * 1.0];
    }
    case 'clap': {
      // hands meet above the head on each beat
      const c = Math.abs(Math.cos(t * Math.PI));
      return [s * (0.16 + 0.75 * (1 - c)), 1.45 - 0.15 * (1 - c)];
    }
    case 'up':
      return [s * 1.2, 1.25];
    case 'dance': {
      const ph = Math.sin(t * Math.PI + (s < 0 ? 0 : Math.PI));
      return [s * 1.45, 0.2 + ph * 0.75];
    }
    default:
      return [s * 1.3, -0.6 + Math.sin(t * Math.PI) * 0.06];
  }
};

const ArmsFx: React.FC<{ r: number; arms: Arms; t: number; color: string; o: number }> = ({ r, arms, t, color, o }) => {
  if (arms === 'none') return null;
  const w = r * 0.13;
  return (
    <>
      {[-1, 1].map((s) => {
        const sh: [number, number] = [s * r * 0.72, -r * 0.1];
        const [hx, hy] = armPose(arms, t, s);
        const h: [number, number] = [hx * r, hy * r];
        // elbow: slight outward bend so arms look like soft noodles
        const m: [number, number] = [(sh[0] + h[0]) / 2 + s * r * 0.12, (sh[1] + h[1]) / 2 - r * 0.05];
        return (
          <group key={s}>
            <Stroke a={sh} b={m} w={w + 8} o={o} color={INK} />
            <Stroke a={m} b={h} w={w + 8} o={o} color={INK} />
            <Circle x={h[0]} y={h[1]} r={w * 0.95 + 4} o={o} color={INK} />
            <Stroke a={sh} b={m} w={w} o={o + 0.01} color={color} />
            <Stroke a={m} b={h} w={w} o={o + 0.01} color={color} />
            <Circle x={h[0]} y={h[1]} r={w * 0.95} o={o + 0.01} color={color} />
          </group>
        );
      })}
    </>
  );
};

// ------------------------------------------------------------------ surface details (clipped to the body with the stencil)
const Surface: React.FC<{ c: Char; o: number; sid: number }> = ({ c, o, sid }) => {
  const { r, kind } = c;
  const pal = PALETTE[kind];
  const sp = c.spin ?? 0;
  // features slide sideways as the planet spins and wrap around
  const slide = (x0: number, speed = 1) => {
    const w = r * 3.2;
    let v = (x0 + sp * r * 0.5 * speed) % w;
    if (v < -w / 2) v += w;
    if (v > w / 2) v -= w;
    return v;
  };
  switch (kind) {
    case 'mercury':
    case 'moon':
      return (
        <>
          {[[-0.45, 0.5, 0.2], [0.5, 0.45, 0.14], [0.1, -0.62, 0.22], [-0.7, -0.25, 0.12], [0.75, -0.35, 0.16], [1.3, 0.2, 0.18], [-1.3, -0.5, 0.15]].map(([cx, cy, cr], k) => (
            <Circle key={k} x={slide(cx * r)} y={cy * r} r={cr * r} sx={1.1} o={o} color={pal.dark} clip={sid} />
          ))}
        </>
      );
    case 'venus':
      return (
        <>
          {[[-0.5, 0.55, 0.55, 0.16], [0.6, 0.05, 0.6, 0.15], [-0.3, -0.55, 0.65, 0.14], [1.5, 0.6, 0.5, 0.14], [-1.5, -0.1, 0.5, 0.14]].map(([cx, cy, w, h], k) => (
            <Poly key={k} x={slide(cx * r, 0.6)} y={cy * r} pts={blobPts(w * r, h * r, k + 3, 0.18)} o={o} color={pal.light} clip={sid} />
          ))}
        </>
      );
    case 'earth':
      return (
        <>
          {[[-0.45, 0.35, 0.42, 0.34, 1], [0.45, -0.3, 0.38, 0.4, 2], [0.62, 0.55, 0.22, 0.16, 3], [-0.5, -0.6, 0.25, 0.18, 4], [1.6, 0.2, 0.45, 0.4, 5], [-1.55, -0.2, 0.4, 0.35, 6]].map(([cx, cy, w, h, s], k) => (
            <Poly key={k} x={slide(cx * r)} y={cy * r} pts={blobPts(w * r, h * r, s, 0.3)} o={o} color={pal.light} clip={sid} />
          ))}
          <Poly y={r * 0.98} pts={blobPts(r * 0.6, r * 0.2, 9, 0.1)} o={o + 0.01} color="#ffffff" clip={sid} />
          {[[-0.1, 0.72, 0.3], [0.9, 0.1, 0.25], [-0.85, -0.1, 0.2]].map(([cx, cy, w], k) => (
            <Poly key={`c${k}`} x={slide(cx * r, 1.4)} y={cy * r} pts={blobPts(w * r, w * r * 0.32, k + 20, 0.25)} o={o + 0.01} color="#ffffff" opacity={0.85} clip={sid} />
          ))}
        </>
      );
    case 'mars':
      return (
        <>
          <Poly y={r * 0.98} pts={blobPts(r * 0.5, r * 0.22, 4, 0.12)} o={o + 0.01} color="#fff4ee" clip={sid} />
          {[[-0.4, -0.45, 0.18], [0.45, -0.55, 0.12], [0.55, 0.35, 0.1], [-0.65, 0.3, 0.09], [1.4, -0.3, 0.16], [-1.35, 0.1, 0.13]].map(([cx, cy, cr], k) => (
            <Circle key={k} x={slide(cx * r)} y={cy * r} r={cr * r} sx={1.15} o={o} color={pal.dark} clip={sid} />
          ))}
        </>
      );
    case 'jupiter': {
      const bands: [number, number, string][] = [[0.55, 0.72, pal.dark], [0.25, 0.38, pal.light], [-0.45, -0.28, pal.dark], [-0.8, -0.62, pal.light], [0.82, 1.0, pal.light]];
      const sx = slide(r * 0.35, 0.7);
      const st = c.storm ?? sp;
      return (
        <>
          {bands.map(([a, b, col], k) => (
            <Poly key={k} pts={bandPts(r, a * r, b * r, r * 0.03, sp * 2 + k)} o={o} color={col} />
          ))}
          {/* the giant storm: a spinning swirl */}
          <group position={[sx, -r * 0.58, 0]}>
            <Circle r={r * 0.26} sx={1.45} o={o + 0.01} color="#e0573f" clip={sid} />
            <group scale={[1.45, 1, 1]}>
              <Arc r={r * 0.16} w={r * 0.05} a0={st} a1={st + 3.6} o={o + 0.02} color="#ff9a7a" clip={sid} />
              <Arc r={r * 0.07} w={r * 0.04} a0={st * 1.3 + 2} a1={st * 1.3 + 5} o={o + 0.02} color="#ffc7ad" clip={sid} />
            </group>
          </group>
        </>
      );
    }
    case 'saturn':
      return (
        <>
          {([[0.45, 0.6, 'dark'], [-0.25, -0.1, 'light'], [-0.75, -0.55, 'dark']] as const).map(([a, b, k2], k) => (
            <Poly key={k} pts={bandPts(r, a * r, b * r, r * 0.02, sp + k)} o={o} color={pal[k2]} />
          ))}
        </>
      );
    case 'uranus':
      return (
        <>
          {[[-0.35, 0.4, 0.4, 0.1], [0.5, -0.2, 0.45, 0.09], [1.4, 0.3, 0.4, 0.1], [-1.3, -0.4, 0.4, 0.1]].map(([cx, cy, w, h], k) => (
            <Poly key={k} x={slide(cx * r)} y={cy * r} pts={blobPts(w * r, h * r, k + 40, 0.15)} o={o} color={pal.light} clip={sid} />
          ))}
        </>
      );
    case 'neptune':
      return (
        <>
          <Poly pts={bandPts(r, -0.62 * r, -0.48 * r, r * 0.03, sp)} o={o} color={pal.dark} />
          <Poly pts={bandPts(r, 0.5 * r, 0.6 * r, r * 0.03, sp + 2)} o={o} color={pal.light} />
          <Circle x={slide(-r * 0.5)} y={-r * 0.3} r={r * 0.16} sx={1.5} o={o} color="#253fb0" clip={sid} />
          {[[0.5, 0.25, 0.3], [-1.2, 0.3, 0.3], [1.5, -0.6, 0.25]].map(([cx, cy, w], k) => (
            <Poly key={k} x={slide(cx * r, 1.3)} y={cy * r} pts={blobPts(w * r, w * r * 0.22, k + 60, 0.2)} o={o + 0.01} color="#dfe8ff" opacity={0.85} clip={sid} />
          ))}
        </>
      );
    default:
      return null;
  }
};

/** Flat ring drawn as a squashed annulus, split into back and front halves around the body. */
const RingHalf: React.FC<{ r: number; front: boolean; o: number; colors: string[]; widths: number[]; sy: number; rot: number }> = ({ r, front, o, colors, widths, sy, rot }) => {
  let rr = r;
  return (
    <group rotation={[0, 0, rot]} scale={[1, sy, 1]}>
      {colors.map((col, k) => {
        const inner = rr;
        rr += widths[k];
        return (
          <mesh key={k} renderOrder={o + k * 0.001}>
            <ringGeometry args={[inner, rr, 96, 1, front ? Math.PI : 0, Math.PI]} />
            <meshBasicMaterial color={col} transparent depthTest={false} depthWrite={false} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};

// ------------------------------------------------------------------ planet
export const Planet: React.FC<{ c: Char; o: number; sid: number; t: number }> = ({ c, o, sid, t }) => {
  const { kind, r } = c;
  const pal = PALETTE[kind];
  const sq = c.squash ?? 0;
  const op = c.opacity ?? 1;
  if (op <= 0.001) return null;
  const isSun = kind === 'sun';
  // Saturn: rings bob like a hula hoop. Uranus: an upright ring.
  const hoop = c.hoop ?? 0;
  const ringRot = kind === 'saturn' ? -0.22 + Math.sin(hoop * Math.PI * 2) * 0.16 : 1.45;
  const ringSy = kind === 'saturn' ? 0.3 + Math.cos(hoop * Math.PI * 2) * 0.05 : 0.22;
  const ringY = kind === 'saturn' ? Math.sin(hoop * Math.PI * 4) * r * 0.08 : 0;
  const hasRing = kind === 'saturn' || kind === 'uranus';
  const ringCols = kind === 'saturn' ? [INK, '#f7c76b', '#e4a24a', '#ffe7a6', INK] : [INK, '#bff3ef', INK];
  const ringW = kind === 'saturn' ? [6, r * 0.22, r * 0.1, r * 0.2, 6] : [4, r * 0.07, 4];
  return (
    <group position={[c.x, c.y, 0]} rotation={[0, 0, c.tilt ?? 0]} scale={[1 + sq * 0.12, 1 - sq * 0.12, 1]}>
      {(c.glow ?? 0) > 0 && (
        <>
          <Circle r={r * (1.25 + 0.5 * c.glow!)} o={o - 0.5} color={pal.light} opacity={0.18 * c.glow! * op} />
          <Circle r={r * (1.12 + 0.25 * c.glow!)} o={o - 0.49} color={pal.light} opacity={0.28 * c.glow! * op} />
        </>
      )}
      {isSun && (
        <group rotation={[0, 0, t * 0.6]}>
          {Array.from({ length: 12 }, (_, k) => {
            const a = (k / 12) * Math.PI * 2;
            const L = r * (k % 2 ? 1.38 : 1.55);
            return (
              <Poly key={k} pts={[[Math.cos(a - 0.17) * r * 0.9, Math.sin(a - 0.17) * r * 0.9], [Math.cos(a) * L, Math.sin(a) * L], [Math.cos(a + 0.17) * r * 0.9, Math.sin(a + 0.17) * r * 0.9]]} o={o - 0.3} color={k % 2 ? '#ffb43a' : pal.dark} opacity={op} />
            );
          })}
        </group>
      )}
      {hasRing && (
        <group position={[0, ringY, 0]}>
          <RingHalf r={r * 1.22} front={false} o={o - 0.2} colors={ringCols} widths={ringW} sy={ringSy} rot={ringRot} />
        </group>
      )}
      <ArmsFx r={r} arms={c.arms ?? 'rest'} t={c.armT ?? 0} color={pal.arm} o={o - 0.1} />
      <Circle r={r + Math.max(5, r * 0.045)} o={o} color={INK} opacity={op} />
      <Circle r={r} o={o + 0.01} color={pal.body} opacity={op} mask={sid} />
      <Surface c={c} o={o + 0.02} sid={sid} />
      {/* rim light + soft shade: classic flat-vector two-tone */}
      <Arc r={r * 0.82} w={r * 0.09} a0={Math.PI * 0.58} a1={Math.PI * 0.85} o={o + 0.04} color="#ffffff" opacity={0.55 * op} />
      <Circle x={r * 0.18} y={-r * 0.16} r={r} o={o + 0.03} color={INK} opacity={0.1 * op} clip={sid} sx={1.02} />
      <Face r={r} o={o + 0.05} mood={c.mood} sing={c.sing} look={c.look} blink={c.blink} cheek={pal.cheek} />
      {kind === 'saturn' && (
        <group position={[0, ringY, 0]}>
          <RingHalf r={r * 1.22} front o={o + 0.2} colors={ringCols} widths={ringW} sy={ringSy} rot={ringRot} />
        </group>
      )}
    </group>
  );
};

// ------------------------------------------------------------------ Little Star (our hero, rides the rocket)
export const LittleStar: React.FC<{ x: number; y: number; s: number; o: number; t: number; sing?: number; helmet?: number; wave?: number; rot?: number; mood?: Mood; blink?: number }> = ({
  x, y, s, o, t, sing = 0, helmet = 0, wave = 0, rot = 0, mood = 'happy', blink = 0,
}) => {
  const R = 100;
  return (
    <group position={[x, y, 0]} scale={[s, s, 1]} rotation={[0, 0, rot]}>
      {wave > 0 && (
        <group position={[R * 0.78, R * 0.2, 0]} rotation={[0, 0, Math.sin(t * Math.PI * 2) * 0.5 * wave]}>
          <Stroke a={[-R * 0.2, -R * 0.1]} b={[R * 0.35, R * 0.45]} w={R * 0.2} o={o - 0.01} color={INK} />
          <Stroke a={[-R * 0.2, -R * 0.1]} b={[R * 0.35, R * 0.45]} w={R * 0.12} o={o - 0.005} color="#ffc93a" />
          <Circle x={R * 0.35} y={R * 0.45} r={R * 0.2} o={o - 0.01} color={INK} />
          <Circle x={R * 0.35} y={R * 0.45} r={R * 0.15} o={o - 0.005} color="#ffc93a" />
        </group>
      )}
      <Poly pts={starPts(R * 1.1, R * 0.58)} o={o} color={INK} />
      <Poly pts={starPts(R, R * 0.5)} o={o + 0.01} color="#ffd84a" />
      <Poly pts={starPts(R * 0.62, R * 0.34)} x={-R * 0.06} y={R * 0.08} o={o + 0.02} color="#ffe98a" />
      <Face r={R * 0.75} o={o + 0.05} sing={sing} mood={mood} blink={blink} cheek="#ff8f7a" dy={-R * 0.05} />
      {helmet > 0 && (
        <group scale={[0.6 + 0.4 * helmet, 0.6 + 0.4 * helmet, 1]}>
          <Circle r={R * 1.32} o={o + 0.1} color="#bfe6ff" opacity={0.28 * helmet} />
          <Arc r={R * 1.32} w={10} a0={0} a1={Math.PI * 2 - 0.001} o={o + 0.11} color="#ffffff" opacity={0.95 * helmet} />
          <Arc r={R * 1.08} w={R * 0.1} a0={Math.PI * 0.55} a1={Math.PI * 0.85} o={o + 0.11} color="#ffffff" opacity={0.85 * helmet} />
          <Rect y={-R * 1.36} w={R * 1.6} h={R * 0.24} o={o + 0.12} color="#ff5a6e" opacity={helmet} />
          <Circle x={R * 0.9} y={R * 1.0} r={R * 0.08} o={o + 0.12} color="#ff5a6e" opacity={helmet} />
          <Stroke a={[R * 0.9, R * 1.0]} b={[R * 0.9, R * 1.45]} w={8} o={o + 0.11} color="#ffffff" opacity={helmet} />
        </group>
      )}
    </group>
  );
};

// ------------------------------------------------------------------ rocket
export const Rocket: React.FC<{ x: number; y: number; s: number; rot?: number; o: number; t: number; flame?: number; glow?: number; sing?: number; star?: boolean; wave?: number }> = ({
  x, y, s, rot = 0, o, t, flame = 0, glow = 0, sing = 0, star = true, wave = 0,
}) => {
  const body: [number, number][] = [];
  // rounded bullet body: a tall ellipse-ish outline
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * Math.PI;
    const k = Math.sin(a);
    const yy = Math.cos(a) * 240;
    const w = 120 * Math.pow(k, 0.62) * (yy > 0 ? 1 - (yy / 240) * 0.15 : 1);
    body.push([w, yy]);
  }
  const full: [number, number][] = [...body, ...body.slice().reverse().map(([px, py]) => [-px, py] as [number, number])];
  const ink = (pts: [number, number][], d: number) => pts.map(([px, py]) => [px * (1 + d / 120), py * (1 + d / 240)] as [number, number]);
  const fl = flame * (0.85 + 0.15 * Math.sin(t * 40) + 0.1 * Math.sin(t * 23));
  return (
    <group position={[x, y, 0]} rotation={[0, 0, rot]} scale={[s, s, 1]}>
      {glow > 0 && (
        <>
          <Circle r={330} sy={1.2} o={o - 0.6} color="#fff3a6" opacity={0.18 * glow} />
          <Circle r={260} sy={1.25} o={o - 0.59} color="#ffe36b" opacity={0.25 * glow} />
        </>
      )}
      {fl > 0.02 && (
        <group position={[0, -235, 0]} scale={[1, fl, 1]}>
          <Poly pts={blobPts(90, 200, 3, 0.06).map(([px, py]) => [px * (py < 0 ? 1 + py / 260 : 1), py - 100] as [number, number])} o={o - 0.3} color="#ff5a3c" />
          <Poly pts={blobPts(62, 150, 5, 0.06).map(([px, py]) => [px * (py < 0 ? 1 + py / 200 : 1), py - 60] as [number, number])} o={o - 0.29} color="#ffb23c" />
          <Poly pts={blobPts(34, 90, 7, 0.06).map(([px, py]) => [px * (py < 0 ? 1 + py / 120 : 1), py - 25] as [number, number])} o={o - 0.28} color="#fff1a1" />
        </group>
      )}
      {/* fins */}
      {[-1, 1].map((sd) => (
        <group key={sd}>
          <Poly pts={[[sd * 90, -40], [sd * 185, -170], [sd * 175, -250], [sd * 70, -200]]} o={o - 0.02} color={INK} sx={1.06} sy={1.06} />
          <Poly pts={[[sd * 92, -48], [sd * 172, -168], [sd * 165, -232], [sd * 75, -192]]} o={o - 0.01} color="#ff5a6e" />
        </group>
      ))}
      <Poly pts={[[-14, -200], [14, -200], [16, -290], [-16, -290]]} o={o - 0.02} color={INK} />
      <Poly pts={ink(full, 9)} o={o} color={INK} />
      <Poly pts={full} o={o + 0.01} color="#fff6ea" mask={240} />
      {/* nose cone and belly band, clipped to the body */}
      <Rect y={210} w={300} h={130} o={o + 0.02} color="#ff5a6e" clip={240} />
      <Rect y={145} w={300} h={12} o={o + 0.02} color={INK} clip={240} />
      <Rect y={-150} w={300} h={40} o={o + 0.02} color="#7c6cff" clip={240} />
      <Rect x={-60} w={36} h={500} o={o + 0.025} color="#ffffff" opacity={0.6} clip={240} />
      <Rect x={70} y={-20} w={120} h={500} o={o + 0.025} color={INK} opacity={0.08} clip={240} />
      {/* porthole with Little Star inside */}
      <Circle y={30} r={86} o={o + 0.03} color={INK} />
      <Circle y={30} r={74} o={o + 0.04} color="#8fd3ff" mask={241} />
      {star ? (
        <group>
          <LittleStar x={0} y={22} s={0.62} o={o + 0.05} t={t} sing={sing} helmet={0} />
        </group>
      ) : null}
      <Arc y={30} r={58} w={10} a0={Math.PI * 0.6} a1={Math.PI * 0.9} o={o + 0.2} color="#ffffff" opacity={0.8} />
      {wave > 0 && (
        <group position={[-118, 40, 0]} rotation={[0, 0, Math.PI + Math.sin(t * Math.PI * 2) * 0.5 * wave]}>
          <Stroke a={[0, 0]} b={[70, 30]} w={26} o={o - 0.05} color={INK} />
          <Stroke a={[0, 0]} b={[70, 30]} w={16} o={o - 0.04} color="#ff5a6e" />
          <Circle x={72} y={30} r={22} o={o - 0.04} color="#fff6ea" />
        </group>
      )}
    </group>
  );
};

// ------------------------------------------------------------------ star friends (small twinkly stars with faces)
export const StarFriend: React.FC<{ x: number; y: number; s: number; o: number; color?: string; sing?: number; rot?: number; blink?: number }> = ({ x, y, s, o, color = '#ffe36b', sing = 0, rot = 0, blink = 0 }) => (
  <group position={[x, y, 0]} scale={[s, s, 1]} rotation={[0, 0, rot]}>
    <Poly pts={starPts(66, 36)} o={o} color={INK} />
    <Poly pts={starPts(58, 31)} o={o + 0.01} color={color} />
    <Face r={42} o={o + 0.02} sing={sing} blink={blink} cheek="#ff8f7a" dy={-4} />
  </group>
);

// ------------------------------------------------------------------ backdrop
export type SkyMode = { top: string; mid: string; bottom: string };
export const SKIES: Record<string, SkyMode> = {
  dusk: { top: '#1b1650', mid: '#3d2a86', bottom: '#8a5bc4' },
  space: { top: '#0f0c3a', mid: '#1f1866', bottom: '#3a2a8f' },
  milky: { top: '#140f4a', mid: '#2e1f78', bottom: '#5a33a0' },
  warm: { top: '#2a1456', mid: '#5a2a7a', bottom: '#b0567a' },
  teal: { top: '#0b1d4a', mid: '#123a73', bottom: '#2c6a9a' },
  party: { top: '#2a0f5c', mid: '#4b1f8f', bottom: '#8b3fb8' },
  night: { top: '#0a0a2e', mid: '#141447', bottom: '#2a2266' },
};

export const Backdrop: React.FC<{ W: number; H: number; t: number; sky: SkyMode; drift?: number; driftY?: number; milky?: number; speed?: number; seed?: number }> = ({
  W, H, t, sky, drift = 0, driftY = 0, milky = 0, speed = 0, seed = 1,
}) => {
  const N = Math.round((W * H) / 14000);
  return (
    <group>
      <Gradient w={W * 1.02} h={H * 1.02} top={sky.top} mid={sky.mid} bottom={sky.bottom} o={0} />
      {milky > 0 && (
        <group rotation={[0, 0, -0.42]}>
          {[0, 1, 2, 3].map((k) => (
            <Poly key={k} x={((k - 1.5) * W) / 3 - ((drift * 0.3) % (W / 3))} pts={blobPts(W * 0.36, H * (0.16 + 0.04 * k), k + 77, 0.25, 7)} o={0.1} color={['#7d5bd6', '#9a7ae8', '#6a8af0', '#b48af0'][k]} opacity={0.32 * milky} />
          ))}
          <Poly pts={blobPts(W * 0.9, H * 0.07, 91, 0.2, 9)} o={0.11} color="#e6d9ff" opacity={0.25 * milky} />
          {Array.from({ length: 90 }, (_, k) => {
            const bx = (rnd(k * 3 + 500) - 0.5) * W * 1.6;
            const by = (rnd(k * 3 + 501) - 0.5) * H * 0.32;
            let px = ((bx - drift * 0.5) % (W * 1.6));
            if (px < -W * 0.8) px += W * 1.6;
            return <Circle key={k} x={px} y={by} r={2 + rnd(k + 900) * 3} o={0.12} color="#ffffff" opacity={0.6 * milky} seg={8} />;
          })}
        </group>
      )}
      {Array.from({ length: N }, (_, k) => {
        const depth = 0.3 + rnd(k * 7 + seed) * 0.7;
        let x = rnd(k * 7 + 1 + seed) * W - drift * depth;
        let y = rnd(k * 7 + 2 + seed) * H - driftY * depth;
        x = ((x % W) + W) % W - W / 2;
        y = ((y % H) + H) % H - H / 2;
        const tw = 0.55 + 0.45 * Math.sin(t * (1.5 + rnd(k) * 2) + k);
        const big = rnd(k * 7 + 3) > 0.9;
        if (speed > 0.05) {
          const L = speed * 90 * depth;
          return <Stroke key={k} a={[x, y]} b={[x + L, y]} w={2 + depth * 3} o={0.2} color="#ffffff" opacity={0.5 * depth} />;
        }
        return big ? (
          <Poly key={k} x={x} y={y} rot={t * 0.3} pts={starPts(10 + 6 * depth, 3.5, 4, 0)} o={0.2} color="#fff6c8" opacity={tw} />
        ) : (
          <Circle key={k} x={x} y={y} r={1.5 + depth * 2.5} o={0.2} color="#ffffff" opacity={tw * 0.85} seg={10} />
        );
      })}
    </group>
  );
};

/** Night-time hill with a launch pad (intro / outro). */
export const Ground: React.FC<{ W: number; H: number; y: number; o: number; padX?: number }> = ({ W, H, y, o, padX = 0 }) => (
  <group position={[0, y, 0]}>
    <Circle x={-W * 0.35} y={-H * 0.02} r={W * 0.55} sy={0.32} o={o} color="#3a2f7d" />
    <Circle x={W * 0.4} y={-H * 0.04} r={W * 0.6} sy={0.3} o={o + 0.01} color="#2f2770" />
    <Rect y={-H * 0.25} w={W * 1.2} h={H * 0.4} o={o + 0.02} color="#2b2268" />
    <Circle y={-H * 0.04} r={W * 0.8} sy={0.12} o={o + 0.03} color="#4ea06a" />
    <Rect y={-H * 0.3} w={W * 1.2} h={H * 0.5} o={o + 0.04} color="#3f8a5c" />
    {Array.from({ length: 9 }, (_, k) => {
      const x = (k / 8 - 0.5) * W * 0.95;
      return (
        <group key={k} position={[x, -H * 0.06 - rnd(k + 5) * H * 0.06, 0]}>
          <Stroke a={[0, 0]} b={[0, 30]} w={6} o={o + 0.05} color="#2f6e47" />
          <Circle y={34} r={14} o={o + 0.06} color={['#ff8fb0', '#ffd84a', '#ffffff', '#9fd0ff'][k % 4]} />
          <Circle y={34} r={6} o={o + 0.07} color="#ffb43a" />
        </group>
      );
    })}
    <Rect x={padX} y={-8} w={360} h={28} o={o + 0.08} color={INK} />
    <Rect x={padX} y={-8} w={344} h={16} o={o + 0.09} color="#9aa0c8" />
  </group>
);

export const Sparkle: React.FC<{ x: number; y: number; s: number; o: number; color?: string; rot?: number; opacity?: number }> = ({ x, y, s, o, color = '#fff6c8', rot = 0, opacity = 1 }) =>
  s <= 0.01 ? null : <Poly x={x} y={y} rot={rot} sx={s} sy={s} pts={starPts(40, 9, 4, 0)} o={o} color={color} opacity={opacity} />;

export const Cloud: React.FC<{ x: number; y: number; s: number; o: number; color?: string; opacity?: number }> = ({ x, y, s, o, color = '#ffffff', opacity = 1 }) => (
  <group position={[x, y, 0]} scale={[s, s, 1]}>
    {[[-60, 0, 55], [0, 25, 70], [60, 0, 55], [0, -15, 60]].map(([cx, cy, cr], k) => (
      <Circle key={k} x={cx} y={cy} r={cr + 7} o={o} color={INK} opacity={opacity} />
    ))}
    {[[-60, 0, 55], [0, 25, 70], [60, 0, 55], [0, -15, 60]].map(([cx, cy, cr], k) => (
      <Circle key={`f${k}`} x={cx} y={cy} r={cr} o={o + 0.01} color={color} opacity={opacity} />
    ))}
  </group>
);

/** Orbit path (dotted look via a thin ellipse ring). */
export const Orbit: React.FC<{ rx: number; ry: number; o: number; opacity?: number; x?: number; y?: number }> = ({ rx, ry, o, opacity = 0.35, x = 0, y = 0 }) => (
  <group position={[x, y, 0]} scale={[1, ry / rx, 1]}>
    <mesh renderOrder={o}>
      <ringGeometry args={[rx - 3 * (rx / ry) * 0.5, rx + 3 * (rx / ry) * 0.5, 160]} />
      <meshBasicMaterial color="#c9b6ff" transparent opacity={opacity} depthTest={false} depthWrite={false} toneMapped={false} />
    </mesh>
  </group>
);

/** Confetti / celebration bits falling and spinning. */
export const Confetti: React.FC<{ W: number; H: number; t: number; amount: number; o: number; seed?: number }> = ({ W, H, t, amount, o, seed = 0 }) => {
  if (amount <= 0) return null;
  const cols = ['#ff5a6e', '#ffd84a', '#5fd1ff', '#7ccf5a', '#b48af0', '#ff9f1c'];
  return (
    <>
      {Array.from({ length: Math.round(70 * amount) }, (_, k) => {
        const sp = 120 + rnd(k + seed) * 160;
        const x = (rnd(k * 3 + seed) - 0.5) * W + Math.sin(t * 2 + k) * 30;
        let y = H / 2 + 40 - ((t * sp + rnd(k * 5 + seed) * H * 1.2) % (H + 80));
        return <Rect key={k} x={x} y={y} w={22} h={12} rot={t * (2 + rnd(k) * 3) + k} o={o} color={cols[k % cols.length]} />;
      })}
    </>
  );
};
