// Flat vector cast and props for "Kindness Across the Planets!", drawn with three.js.
// Everything is flat colour: solid fills, a navy outline, one soft shadow crescent and a highlight.
// World space is screen pixels with the origin in the middle and y pointing up.
import React, { useLayoutEffect } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { mix, rnd } from './timeline';

export const INK = '#2b2157';
const MOUTH = '#5a1f45';
const TONGUE = '#ff7d9c';
const CHEEK = '#ff8fb1';

// ---------------------------------------------------------------- shared geometry and materials
const geo = new Map<string, THREE.BufferGeometry>();
const g = (key: string, make: () => THREE.BufferGeometry) => {
  let v = geo.get(key);
  if (!v) geo.set(key, (v = make()));
  return v;
};
export const circleG = () => g('circle', () => new THREE.CircleGeometry(1, 72));
const halfDiscG = () => g('half', () => new THREE.CircleGeometry(1, 40, Math.PI, Math.PI));
const planeG = () => g('plane', () => new THREE.PlaneGeometry(1, 1));
/** Arc band of radius 1 (thickness th) from a0 to a1. */
const arcG = (th: number, a0: number, a1: number) =>
  g(`arc${th.toFixed(3)}_${a0.toFixed(3)}_${a1.toFixed(3)}`, () => new THREE.RingGeometry(1 - th / 2, 1 + th / 2, 48, 1, a0, a1 - a0));
const ringG = (inner: number, a0: number, len: number) =>
  g(`ring${inner}_${a0}_${len}`, () => new THREE.RingGeometry(inner, 1, 96, 1, a0, len));

const heartShape = () => {
  const s = new THREE.Shape();
  s.moveTo(0, -0.95);
  s.bezierCurveTo(-0.25, -0.7, -1.05, -0.25, -1.0, 0.3);
  s.bezierCurveTo(-0.95, 0.85, -0.3, 1.0, 0, 0.55);
  s.bezierCurveTo(0.3, 1.0, 0.95, 0.85, 1.0, 0.3);
  s.bezierCurveTo(1.05, -0.25, 0.25, -0.7, 0, -0.95);
  return s;
};
export const heartG = () => g('heart', () => new THREE.ShapeGeometry(heartShape(), 24));
const starShape = (points: number, inner: number) => {
  const s = new THREE.Shape();
  for (let i = 0; i <= points * 2; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / points;
    const r = i % 2 ? inner : 1;
    const p = [Math.cos(a) * r, Math.sin(a) * r];
    if (i === 0) s.moveTo(p[0], p[1]);
    else s.lineTo(p[0], p[1]);
  }
  return s;
};
export const starG = () => g('star', () => new THREE.ShapeGeometry(starShape(5, 0.5)));
export const sparkleG = () => g('sparkle', () => {
  const s = new THREE.Shape();
  s.moveTo(0, 1);
  s.quadraticCurveTo(0.12, 0.12, 1, 0);
  s.quadraticCurveTo(0.12, -0.12, 0, -1);
  s.quadraticCurveTo(-0.12, -0.12, -1, 0);
  s.quadraticCurveTo(-0.12, 0.12, 0, 1);
  return new THREE.ShapeGeometry(s, 12);
});
const dropG = () => g('drop', () => {
  const s = new THREE.Shape();
  s.moveTo(0, 1);
  s.bezierCurveTo(0.2, 0.5, 0.6, 0.1, 0.6, -0.35);
  s.bezierCurveTo(0.6, -0.75, 0.3, -1, 0, -1);
  s.bezierCurveTo(-0.3, -1, -0.6, -0.75, -0.6, -0.35);
  s.bezierCurveTo(-0.6, 0.1, -0.2, 0.5, 0, 1);
  return new THREE.ShapeGeometry(s, 16);
});
const roundRectG = (w: number, h: number, r: number) => g(`rr${w}_${h}_${r}`, () => {
  const s = new THREE.Shape();
  s.moveTo(-w / 2 + r, -h / 2);
  s.lineTo(w / 2 - r, -h / 2);
  s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  s.lineTo(w / 2, h / 2 - r);
  s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  s.lineTo(-w / 2 + r, h / 2);
  s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
  s.lineTo(-w / 2, -h / 2 + r);
  s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  return new THREE.ShapeGeometry(s, 8);
});

const mats = new Map<string, THREE.MeshBasicMaterial>();
/** Flat colour material. Opacity is baked into the key so materials are shared. */
const flat = (color: string, opacity = 1, map?: THREE.Texture) => {
  const o = Math.round(Math.max(0, Math.min(1, opacity)) * 50) / 50;
  const key = `${color}|${o}|${map ? map.uuid : ''}`;
  let m = mats.get(key);
  if (!m) {
    m = new THREE.MeshBasicMaterial({ color: map ? '#ffffff' : color, map, transparent: true, opacity: o, depthTest: false, depthWrite: false, toneMapped: false });
    mats.set(key, m);
  }
  return m;
};

type MP = { x?: number; y?: number; z?: number; sx?: number; sy?: number; rot?: number; color?: string; o?: number; map?: THREE.Texture };
const Shape: React.FC<MP & { geo: THREE.BufferGeometry }> = ({ geo: gg, x = 0, y = 0, z = 0, sx = 1, sy = sx, rot = 0, color = '#fff', o = 1, map }) =>
  o <= 0.004 ? null : <mesh geometry={gg} material={flat(color, o, map)} position={[x, y, z]} scale={[sx, sy, 1]} rotation={[0, 0, rot]} />;
export const Disc: React.FC<MP & { r?: number; rx?: number; ry?: number }> = ({ r = 1, rx = r, ry = r, ...p }) => <Shape geo={circleG()} sx={rx} sy={ry} {...p} />;

// ---------------------------------------------------------------- planet skins (painted once on a 2D canvas)
const tex = new Map<string, THREE.Texture>();
function paint(key: string, draw: (c: CanvasRenderingContext2D, S: number) => void, S = 512) {
  const hit = tex.get(key);
  if (hit) return hit;
  const cv = document.createElement('canvas');
  cv.width = cv.height = S;
  const c = cv.getContext('2d')!;
  draw(c, S);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  tex.set(key, t);
  return t;
}
const blob = (c: CanvasRenderingContext2D, x: number, y: number, r: number, seed: number, n = 7) => {
  c.beginPath();
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rr = r * (0.75 + 0.5 * rnd(seed + i));
    const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr * 0.8;
    if (i === 0) c.moveTo(px, py);
    else {
      const a0 = ((i - 0.5) / n) * Math.PI * 2;
      c.quadraticCurveTo(x + Math.cos(a0) * rr * 1.15, y + Math.sin(a0) * rr * 0.9, px, py);
    }
  }
  c.fill();
};

export type Kind = 'earth' | 'moon' | 'mars' | 'jupiter' | 'saturn' | 'uranus' | 'neptune' | 'mercury' | 'venus' | 'pluto' | 'sun';
export const LOOK: Record<Kind, { base: string; dark: string; light: string; name: string }> = {
  earth: { base: '#3ea8f2', dark: '#2a7fd0', light: '#8fd6ff', name: 'Earth' },
  moon: { base: '#dcdcec', dark: '#b4b5cf', light: '#ffffff', name: 'Moon' },
  mars: { base: '#f4703f', dark: '#cf4f2a', light: '#ffb08a', name: 'Mars' },
  jupiter: { base: '#f5b46e', dark: '#d9874a', light: '#ffe0b5', name: 'Jupiter' },
  saturn: { base: '#f8d667', dark: '#e2ae3e', light: '#fff0b0', name: 'Saturn' },
  uranus: { base: '#77dfd9', dark: '#46bdb8', light: '#c6fbf5', name: 'Uranus' },
  neptune: { base: '#5a83f2', dark: '#3e60d0', light: '#a9c3ff', name: 'Neptune' },
  mercury: { base: '#c0aaa2', dark: '#9c857e', light: '#e8dcd6', name: 'Mercury' },
  venus: { base: '#f7c46c', dark: '#e09a45', light: '#ffe6ae', name: 'Venus' },
  pluto: { base: '#c9a3ec', dark: '#a37fd0', light: '#f3e2ff', name: 'Pluto' },
  sun: { base: '#ffd23f', dark: '#ffab2e', light: '#fff1a6', name: 'Sun' },
};

const skin = (kind: Kind) => paint(`skin-${kind}`, (c, S) => {
  const L = LOOK[kind];
  const h = S / 2;
  c.save();
  c.beginPath();
  c.arc(h, h, h, 0, Math.PI * 2);
  c.clip();
  c.fillStyle = L.base;
  c.fillRect(0, 0, S, S);
  const band = (y: number, th: number, col: string, wob = 10, seed = 1) => {
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(0, y);
    for (let x = 0; x <= S; x += 32) c.lineTo(x, y + Math.sin(x / 60 + seed) * wob);
    for (let x = S; x >= 0; x -= 32) c.lineTo(x, y + th + Math.sin(x / 55 + seed * 2) * wob);
    c.fill();
  };
  const craters = (col: string, n: number, seed: number) => {
    c.fillStyle = col;
    for (let i = 0; i < n; i++) {
      c.beginPath();
      c.ellipse(S * (0.15 + 0.7 * rnd(seed + i)), S * (0.12 + 0.75 * rnd(seed + i * 3.3)), S * (0.035 + 0.05 * rnd(seed + i * 7)), S * (0.03 + 0.04 * rnd(seed + i * 7)), 0, 0, Math.PI * 2);
      c.fill();
    }
  };
  switch (kind) {
    case 'earth':
      c.fillStyle = '#6fd062';
      blob(c, S * 0.28, S * 0.3, S * 0.16, 3);
      blob(c, S * 0.72, S * 0.52, S * 0.2, 9);
      blob(c, S * 0.36, S * 0.78, S * 0.12, 17);
      c.fillStyle = '#ffffff';
      c.globalAlpha = 0.85;
      c.beginPath(); c.ellipse(S * 0.62, S * 0.2, S * 0.12, S * 0.035, -0.2, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(S * 0.2, S * 0.62, S * 0.09, S * 0.03, 0.2, 0, Math.PI * 2); c.fill();
      c.globalAlpha = 1;
      break;
    case 'moon': craters(L.dark, 7, 4); break;
    case 'mercury': craters(L.dark, 9, 21); break;
    case 'mars':
      c.fillStyle = L.dark;
      blob(c, S * 0.3, S * 0.25, S * 0.1, 5);
      blob(c, S * 0.75, S * 0.7, S * 0.12, 11);
      craters('#e0603a', 5, 30);
      c.fillStyle = '#fff3ea';
      c.beginPath(); c.ellipse(h, S * 0.02, S * 0.22, S * 0.07, 0, 0, Math.PI * 2); c.fill();
      break;
    case 'jupiter':
      band(S * 0.14, S * 0.08, L.dark, 8, 1);
      band(S * 0.3, S * 0.06, L.light, 8, 2);
      band(S * 0.66, S * 0.1, L.dark, 10, 3);
      band(S * 0.84, S * 0.06, L.light, 8, 4);
      c.fillStyle = '#e5603f';
      c.beginPath(); c.ellipse(S * 0.7, S * 0.72, S * 0.09, S * 0.055, 0, 0, Math.PI * 2); c.fill();
      break;
    case 'saturn':
      band(S * 0.18, S * 0.07, L.dark, 6, 1);
      band(S * 0.38, S * 0.05, L.light, 6, 2);
      band(S * 0.76, S * 0.08, L.dark, 6, 3);
      break;
    case 'uranus':
      band(S * 0.25, S * 0.06, L.light, 5, 1);
      band(S * 0.72, S * 0.07, L.dark, 5, 2);
      break;
    case 'neptune':
      band(S * 0.2, S * 0.07, L.dark, 12, 1);
      band(S * 0.75, S * 0.09, L.dark, 12, 2);
      c.fillStyle = '#ffffff';
      c.globalAlpha = 0.7;
      c.beginPath(); c.ellipse(S * 0.28, S * 0.33, S * 0.1, S * 0.025, 0.1, 0, Math.PI * 2); c.fill();
      c.globalAlpha = 1;
      c.fillStyle = '#2e4bb0';
      c.beginPath(); c.ellipse(S * 0.72, S * 0.3, S * 0.07, S * 0.045, 0, 0, Math.PI * 2); c.fill();
      break;
    case 'venus':
      band(S * 0.22, S * 0.08, L.light, 14, 1);
      band(S * 0.7, S * 0.1, L.dark, 14, 2);
      break;
    case 'pluto': {
      c.fillStyle = L.light;
      c.save();
      c.translate(S * 0.66, S * 0.7);
      c.scale(S * 0.16, -S * 0.16);
      c.beginPath();
      const hs = heartShape().getPoints(24);
      hs.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)));
      c.fill();
      c.restore();
      craters(L.dark, 3, 40);
      break;
    }
    case 'sun':
      c.fillStyle = L.light;
      c.globalAlpha = 0.6;
      blob(c, S * 0.3, S * 0.25, S * 0.12, 2);
      c.globalAlpha = 1;
      break;
  }
  // soft shadow crescent (lower right) and a highlight (upper left)
  c.fillStyle = 'rgba(43,33,87,0.16)';
  c.beginPath();
  c.rect(0, 0, S, S);
  c.arc(h - S * 0.09, h - S * 0.09, h * 0.98, 0, Math.PI * 2, true);
  c.fill('evenodd');
  c.fillStyle = 'rgba(255,255,255,0.45)';
  c.beginPath(); c.ellipse(S * 0.25, S * 0.22, S * 0.075, S * 0.04, -0.7, 0, Math.PI * 2); c.fill();
  c.restore();
});

// ---------------------------------------------------------------- arms
export const SHOULDER_L = [-0.9, -0.18];
export const SHOULDER_R = [0.9, -0.18];
export type Pose =
  | 'rest' | 'wave' | 'wave2' | 'up' | 'cheer' | 'clap' | 'give' | 'giveL' | 'flex' | 'hips' | 'beckon' | 'sad' | 'hold' | 'point' | 'plate' | 'eat' | 'eatL';
type Arms = { l: number; r: number; len: number; front: boolean };
const D = Math.PI;
/** Arm angles (radians, 0 = pointing right, measured from each shoulder) for a pose at time t. */
export const poseArms = (pose: Pose, t: number, beatAmt: number, clapAmt: number): Arms => {
  const w = Math.sin(t * Math.PI * 4);
  switch (pose) {
    case 'wave': return { l: -D + 0.75, r: 0.9 + 0.35 * w, len: 0.8, front: false };
    case 'wave2': return { l: D - 0.9 - 0.35 * w, r: 0.9 + 0.35 * w, len: 0.8, front: false };
    case 'up': return { l: D - 1.0, r: 1.0, len: 0.85, front: false };
    case 'cheer': return { l: D - 1.0 - 0.3 * beatAmt, r: 1.0 + 0.3 * beatAmt, len: 0.85, front: false };
    case 'clap': {
      const a = mix(-0.95, -0.12, clapAmt);
      return { l: a, r: D - a, len: 0.85, front: true };
    }
    case 'give': return { l: -D + 0.75, r: -0.05, len: 0.95, front: false };
    case 'giveL': return { l: D + 0.05, r: -0.75, len: 0.95, front: false };
    case 'plate': return { l: -0.25, r: D + 0.25, len: 0.8, front: true };
    case 'eatL': return { l: 0.05 - 0.12 * beatAmt, r: -D + 0.75, len: 0.75, front: true };
    case 'eat': return { l: -D + 0.75, r: D - 0.05 + 0.12 * beatAmt, len: 0.75, front: true };
    case 'flex': return { l: D - 0.55 - 0.15 * beatAmt, r: 0.55 + 0.15 * beatAmt, len: 0.7, front: false };
    case 'hips': return { l: -D + 1.2, r: -1.2, len: 0.55, front: false };
    case 'beckon': return { l: -D + 0.75, r: 0.35 + 0.35 * Math.max(0, w), len: 0.85, front: false };
    case 'sad': return { l: -D + 1.35, r: -1.35, len: 0.7, front: false };
    case 'point': return { l: -D + 0.75, r: 0.35, len: 1.0, front: false };
    case 'hold': return { l: -D + 0.35, r: -0.35, len: 0.9, front: false };
    default: return { l: -D + 0.75, r: -0.75, len: 0.75, front: false };
  }
};

const Arm: React.FC<{ sx: number; sy: number; ang: number; len: number; r: number; color: string; z: number; o: number }> = ({ sx, sy, ang, len, r, color, z, o }) => {
  const th = r * 0.085;
  const L = len * r;
  const hx = sx + Math.cos(ang) * L, hy = sy + Math.sin(ang) * L;
  return (
    <>
      <Shape geo={planeG()} x={(sx + hx) / 2} y={(sy + hy) / 2} z={z} sx={L} sy={th} rot={ang} color={INK} o={o} />
      <Disc x={hx} y={hy} z={z + 0.01} r={r * 0.15} color={INK} o={o} />
      <Disc x={hx} y={hy} z={z + 0.02} r={r * 0.11} color={color} o={o} />
    </>
  );
};

// ---------------------------------------------------------------- face
export type Expr = 'happy' | 'grin' | 'laugh' | 'sad' | 'worried' | 'wow' | 'love' | 'sleepy';
const Face: React.FC<{ r: number; expr: Expr; talk: number; blink: number; look: [number, number]; z: number; o: number; tear?: number; t: number }> = ({ r, expr, talk, blink, look, z, o, tear = 0, t }) => {
  const ex = r * 0.3, ey = r * 0.1;
  const lx = look[0] * r * 0.05, ly = look[1] * r * 0.04;
  const eyes: React.ReactNode[] = [];
  for (const s of [-1, 1]) {
    const x = s * ex + lx, y = ey + ly;
    if (expr === 'laugh' || expr === 'sleepy') {
      // closed happy eyes ^ ^ (laugh) or ‿ ‿ (sleepy)
      const up = expr === 'laugh';
      eyes.push(<Shape key={`e${s}`} geo={arcG(0.32, up ? 0.35 : D + 0.35, up ? D - 0.35 : 2 * D - 0.35)} x={x} y={y + (up ? -r * 0.05 : r * 0.07)} z={z} sx={r * 0.1} color={INK} o={o} />);
    } else if (expr === 'love') {
      const k = 1 + 0.12 * Math.sin(t * 9);
      eyes.push(<Shape key={`e${s}`} geo={heartG()} x={x} y={y} z={z} sx={r * 0.12 * k} sy={r * 0.12 * k} color="#ff4f86" o={o} />);
    } else {
      const big = expr === 'wow' ? 1.25 : expr === 'sad' ? 0.95 : 1;
      const open = Math.max(0.08, 1 - blink);
      eyes.push(
        <React.Fragment key={`e${s}`}>
          <Disc x={x} y={y} z={z} rx={r * 0.095 * big} ry={r * 0.13 * big * open} color={INK} o={o} />
          {open > 0.4 && <Disc x={x - r * 0.03} y={y + r * 0.05 * open} z={z + 0.01} r={r * 0.038 * big} color="#ffffff" o={o} />}
          {open > 0.4 && <Disc x={x + r * 0.03} y={y - r * 0.04 * open} z={z + 0.01} r={r * 0.018 * big} color="#ffffff" o={o} />}
        </React.Fragment>,
      );
      if (expr === 'sad' || expr === 'worried') {
        eyes.push(<Shape key={`b${s}`} geo={roundRectG(1, 0.28, 0.13)} x={x + s * r * 0.01} y={y + r * 0.2} z={z} sx={r * 0.17} sy={r * 0.17} rot={s * -0.35} color={INK} o={o} />);
      }
    }
  }
  // mouth
  const my = -r * 0.2;
  let mouth: React.ReactNode;
  const open = expr === 'grin' || expr === 'laugh' || expr === 'love' ? Math.max(0.55, talk) : talk;
  if (expr === 'wow' || expr === 'worried') {
    mouth = <Disc x={0} y={my - r * 0.02} z={z} rx={r * (0.07 + 0.02 * talk)} ry={r * (0.08 + 0.06 * talk)} color={MOUTH} o={o} />;
  } else if (expr === 'sad' && talk < 0.15) {
    mouth = <Shape geo={arcG(0.3, 0.5, D - 0.5)} x={0} y={my - r * 0.14} z={z} sx={r * 0.13} color={INK} o={o} />;
  } else if (open > 0.08) {
    const w = r * (expr === 'sad' ? 0.16 : 0.22 + 0.04 * open), h = r * (0.06 + 0.2 * open) * (expr === 'sad' ? 0.6 : 1);
    mouth = (
      <>
        <Shape geo={halfDiscG()} x={0} y={my + r * 0.03} z={z} sx={w} sy={h} color={MOUTH} o={o} />
        {h > r * 0.08 && <Disc x={0} y={my + r * 0.03 - h * 0.7} z={z + 0.01} rx={w * 0.45} ry={h * 0.26} color={TONGUE} o={o} />}
      </>
    );
  } else {
    mouth = (
      <>
        <Shape geo={arcG(0.3, D + 0.55, 2 * D - 0.55)} x={0} y={my + r * 0.1} z={z} sx={r * 0.16} color={INK} o={o} />
      </>
    );
  }
  return (
    <>
      {eyes}
      {mouth}
      {expr !== 'sad' && <Disc x={-r * 0.5} y={-r * 0.1} z={z - 0.01} rx={r * 0.12} ry={r * 0.075} color={CHEEK} o={o * 0.75} />}
      {expr !== 'sad' && <Disc x={r * 0.5} y={-r * 0.1} z={z - 0.01} rx={r * 0.12} ry={r * 0.075} color={CHEEK} o={o * 0.75} />}
      {tear > 0.01 && <Shape geo={dropG()} x={ex + r * 0.04} y={ey - r * 0.2 - tear * r * 0.25} z={z + 0.02} sx={r * 0.06} sy={r * 0.08} color="#7cc8ff" o={o * Math.min(1, tear * 3) * (1 - Math.max(0, tear - 0.8) * 5)} />}
    </>
  );
};

// ---------------------------------------------------------------- planet character
export type ActorProps = {
  kind: Kind; x: number; y: number; z: number; r: number;
  expr: Expr; talk: number; blink: number; look: [number, number];
  armL: number; armR: number; lenL: number; lenR: number; frontL: boolean; frontR: boolean;
  sx: number; sy: number; rot: number; o: number; tear?: number; ringSpin?: number; t: number; feet?: boolean;
};
export const Planet: React.FC<ActorProps> = (p) => {
  const { kind, r, o } = p;
  if (o <= 0.01 || r <= 0.5) return null;
  const L = LOOK[kind];
  const z = p.z;
  const hand = kind === 'sun' ? '#ffe46b' : L.light;
  const shL = SHOULDER_L.map((v) => v * r), shR = SHOULDER_R.map((v) => v * r);
  const ringTilt = -0.22;
  const kick = Math.sin(p.t * 6) * 0.06;
  return (
    <group position={[p.x, p.y, 0]} rotation={[0, 0, p.rot]} scale={[p.sx, p.sy, 1]}>
      {kind === 'sun' && Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2 + p.t * 0.4;
        return <Shape key={i} geo={g('ray', () => new THREE.CircleGeometry(1, 3))} x={Math.cos(a) * r * 1.2} y={Math.sin(a) * r * 1.2} z={z - 0.5} sx={r * 0.26} sy={r * 0.18} rot={a} color={i % 2 ? '#ffb02e' : '#ffd23f'} o={o} />;
      })}
      {kind === 'saturn' && (
        <group position={[0, -r * 0.42, 0]} rotation={[0, 0, ringTilt]} scale={[r * 1.8, r * 0.42, 1]}>
          <Shape geo={ringG(0.7, 0, Math.PI)} z={z - 0.4} color="#f2a45a" o={o} />
          <Shape geo={ringG(0.82, 0, Math.PI)} z={z - 0.39} color="#ffd59a" o={o} />
        </group>
      )}
      {p.feet !== false && kind !== 'sun' && [-1, 1].map((s) => (
        <React.Fragment key={s}>
          <Disc x={s * r * 0.3} y={-r * 0.97 + (s > 0 ? kick : -kick) * r} z={z - 0.25} rx={r * 0.2} ry={r * 0.13} color={INK} o={o} />
          <Disc x={s * r * 0.3} y={-r * 0.96 + (s > 0 ? kick : -kick) * r} z={z - 0.24} rx={r * 0.15} ry={r * 0.085} color={L.dark} o={o} />
        </React.Fragment>
      ))}
      <Arm sx={shL[0]} sy={shL[1]} ang={p.armL} len={p.lenL} r={r} color={hand} z={p.frontL ? z + 0.7 : z - 0.3} o={o} />
      <Arm sx={shR[0]} sy={shR[1]} ang={p.armR} len={p.lenR} r={r} color={hand} z={p.frontR ? z + 0.75 : z - 0.29} o={o} />
      <Disc r={r * 1.05} z={z - 0.05} color={INK} o={o} />
      <Disc r={r} z={z} map={skin(kind)} o={o} />
      <group position={[0, 0, 0]}>
        <Face r={r} expr={p.expr} talk={p.talk} blink={p.blink} look={p.look} z={z + 0.2} o={o} tear={p.tear} t={p.t} />
      </group>
      {kind === 'saturn' && (
        <group position={[0, -r * 0.42, 0]} rotation={[0, 0, ringTilt]} scale={[r * 1.8, r * 0.42, 1]}>
          <Shape geo={ringG(0.66, Math.PI, Math.PI)} z={z + 0.3} color={INK} o={o} />
          <Shape geo={ringG(0.7, Math.PI, Math.PI)} z={z + 0.31} color="#f2a45a" o={o} />
          <Shape geo={ringG(0.82, Math.PI, Math.PI)} z={z + 0.32} color="#ffd59a" o={o} />
          {/* little sparkle that travels round the ring */}
          <Shape geo={sparkleG()} x={Math.cos(Math.PI + ((p.ringSpin ?? p.t) % 1) * Math.PI) * 0.9} y={Math.sin(Math.PI + ((p.ringSpin ?? p.t) % 1) * Math.PI) * 0.9} z={z + 0.33} sx={0.07} sy={0.25} color="#ffffff" o={o * 0.9} />
        </group>
      )}
    </group>
  );
};

// ---------------------------------------------------------------- Rocky the Rocket
export const Rocket: React.FC<{ x: number; y: number; z: number; r: number; rot: number; o: number; talk: number; blink: number; flame: number; arm: number; t: number; expr: Expr }> = (p) => {
  if (p.o <= 0.01) return null;
  const { r, o, z } = p;
  const body = g('rbody', () => {
    const s = new THREE.Shape();
    s.moveTo(0, 1.25);
    s.bezierCurveTo(0.55, 0.95, 0.62, 0.2, 0.55, -0.75);
    s.lineTo(-0.55, -0.75);
    s.bezierCurveTo(-0.62, 0.2, -0.55, 0.95, 0, 1.25);
    return new THREE.ShapeGeometry(s, 24);
  });
  const nose = g('rnose', () => {
    const s = new THREE.Shape();
    s.moveTo(0, 1.25);
    s.bezierCurveTo(0.36, 1.06, 0.46, 0.82, 0.5, 0.6);
    s.quadraticCurveTo(0, 0.5, -0.5, 0.6);
    s.bezierCurveTo(-0.46, 0.82, -0.36, 1.06, 0, 1.25);
    return new THREE.ShapeGeometry(s, 16);
  });
  const fin = g('rfin', () => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.quadraticCurveTo(0.45, -0.1, 0.5, -0.65);
    s.lineTo(0, -0.4);
    s.lineTo(0, 0);
    return new THREE.ShapeGeometry(s, 8);
  });
  const fl = p.flame * (0.85 + 0.15 * Math.sin(p.t * 40));
  return (
    <group position={[p.x, p.y, 0]} rotation={[0, 0, p.rot]} scale={[r, r, 1]}>
      {fl > 0.02 && (
        <>
          <Shape geo={dropG()} y={-0.95 - 0.35 * fl} z={z - 0.6} sx={0.42} sy={-0.7 * fl} color="#ff8a3a" o={o} />
          <Shape geo={dropG()} y={-0.9 - 0.22 * fl} z={z - 0.55} sx={0.25} sy={-0.45 * fl} color="#ffe066" o={o} />
        </>
      )}
      <Shape geo={fin} x={0.45} y={-0.3} z={z - 0.3} sx={1} color={INK} o={o} />
      <Shape geo={fin} x={0.42} y={-0.33} z={z - 0.29} sx={0.85} sy={0.85} color="#ff5d73" o={o} />
      <Shape geo={fin} x={-0.45} y={-0.3} z={z - 0.3} sx={-1} sy={1} color={INK} o={o} />
      <Shape geo={fin} x={-0.42} y={-0.33} z={z - 0.29} sx={-0.85} sy={0.85} color="#ff5d73" o={o} />
      <Shape geo={roundRectG(0.7, 0.2, 0.08)} y={-0.8} z={z - 0.2} color={INK} o={o} />
      <Shape geo={body} z={z - 0.06} sx={1.07} sy={1.05} y={0.01} color={INK} o={o} />
      <Shape geo={body} z={z} color="#fff6ea" o={o} />
      <Shape geo={nose} z={z + 0.05} color="#ff5d73" o={o} />
      <Shape geo={roundRectG(1.1, 0.12, 0.05)} y={-0.55} z={z + 0.05} color="#ff5d73" o={o} />
      {/* window with face */}
      <Disc y={0.05} z={z + 0.1} r={0.37} color={INK} o={o} />
      <Disc y={0.05} z={z + 0.11} r={0.31} color="#8fdcff" o={o} />
      <group position={[0, 0.03, 0]}>
        <Face r={0.3} expr={p.expr} talk={p.talk} blink={p.blink} look={[0, 0]} z={z + 0.2} o={o} t={p.t} />
      </group>
      <Arm sx={0.5} sy={-0.15} ang={p.arm} len={0.9} r={0.45} color="#ff5d73" z={z - 0.1} o={o} />
      <Arm sx={-0.5} sy={-0.15} ang={-D + 0.7} len={0.9} r={0.45} color="#ff5d73" z={z - 0.1} o={o} />
    </group>
  );
};

// ---------------------------------------------------------------- props
export type PropType = 'heart' | 'star' | 'sparkle' | 'ball' | 'cookie' | 'plate' | 'cloud' | 'rainbow' | 'blocks' | 'lovebug' | 'pompom' | 'burst' | 'note';
export type PropProps = { type: PropType; x: number; y: number; z: number; s: number; rot: number; o: number; color: string; t: number; k: number; seed: number };

const ballTex = () => paint('ball', (c, S) => {
  const cols = ['#ff5d73', '#ffffff', '#3ea8f2', '#ffffff', '#ffd23f', '#ffffff'];
  for (let i = 0; i < 6; i++) {
    c.fillStyle = cols[i];
    c.beginPath(); c.moveTo(S / 2, S / 2); c.arc(S / 2, S / 2, S / 2, (i / 6) * Math.PI * 2, ((i + 1) / 6) * Math.PI * 2); c.fill();
  }
  c.fillStyle = '#ffffff'; c.beginPath(); c.arc(S / 2, S / 2, S * 0.08, 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgba(43,33,87,0.15)';
  c.beginPath(); c.rect(0, 0, S, S); c.arc(S * 0.44, S * 0.44, S * 0.49, 0, Math.PI * 2, true); c.fill('evenodd');
}, 256);
const cookieTex = () => paint('cookie', (c, S) => {
  c.fillStyle = '#e8a65a'; c.beginPath(); c.arc(S / 2, S / 2, S / 2, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#f5c27e'; c.beginPath(); c.arc(S * 0.46, S * 0.44, S * 0.4, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#6b3a22';
  for (let i = 0; i < 7; i++) { c.beginPath(); c.ellipse(S * (0.25 + 0.5 * rnd(i * 3)), S * (0.25 + 0.5 * rnd(i * 5 + 1)), S * 0.05, S * 0.04, rnd(i), 0, Math.PI * 2); c.fill(); }
}, 256);

export const Prop: React.FC<PropProps> = (p) => {
  const { s, o, z } = p;
  if (o <= 0.01 || s <= 0.01) return null;
  const P = (node: React.ReactNode) => <group position={[p.x, p.y, 0]} rotation={[0, 0, p.rot]}>{node}</group>;
  switch (p.type) {
    case 'heart':
      return P(<>
        <Shape geo={heartG()} z={z} sx={s * 1.12} sy={s * 1.12} y={-s * 0.04} color={INK} o={o} />
        <Shape geo={heartG()} z={z + 0.01} sx={s} color={p.color} o={o} />
        <Disc x={-s * 0.45} y={s * 0.4} z={z + 0.02} rx={s * 0.16} ry={s * 0.1} rot={0.6} color="#ffffff" o={o * 0.6} />
      </>);
    case 'star':
      return P(<>
        <Shape geo={starG()} z={z} sx={s * 1.14} color={INK} o={o} />
        <Shape geo={starG()} z={z + 0.01} sx={s} color={p.color} o={o} />
        {p.k > 0 && <Face r={s * 0.42} expr="happy" talk={0} blink={0} look={[0, 0]} z={z + 0.02} o={o} t={p.t} />}
      </>);
    case 'sparkle':
      return P(<Shape geo={sparkleG()} z={z} sx={s} color={p.color} o={o} />);
    case 'note':
      return P(<>
        <Disc z={z} x={0} y={-s * 0.5} rx={s * 0.32} ry={s * 0.25} rot={0.4} color={p.color} o={o} />
        <Shape geo={planeG()} z={z} x={s * 0.27} y={s * 0.05} sx={s * 0.1} sy={s * 1.1} color={p.color} o={o} />
      </>);
    case 'ball':
      return P(<>
        <Disc z={z} r={s * 1.07} color={INK} o={o} />
        <Disc z={z + 0.01} r={s} map={ballTex()} o={o} />
      </>);
    case 'cookie':
      return P(<>
        <Disc z={z} r={s * 1.08} color={INK} o={o} />
        <Disc z={z + 0.01} r={s} map={cookieTex()} o={o} />
      </>);
    case 'plate':
      return P(<>
        <Disc z={z} rx={s * 1.05} ry={s * 0.34} color={INK} o={o} />
        <Disc z={z + 0.01} rx={s} ry={s * 0.3} color="#ffffff" o={o} />
        <Disc z={z + 0.02} rx={s * 0.7} ry={s * 0.18} color="#e9eefc" o={o} />
      </>);
    case 'cloud': {
      const puffs: [number, number, number][] = [[-0.55, -0.05, 0.42], [0, 0.18, 0.55], [0.55, -0.02, 0.45], [0.1, -0.2, 0.45], [-0.25, -0.22, 0.4]];
      const rain = p.k;
      return P(<>
        {puffs.map(([x, y, r], i) => <Disc key={`o${i}`} x={x * s} y={y * s} z={z} r={(r + 0.07) * s} color={INK} o={o} />)}
        {puffs.map(([x, y, r], i) => <Disc key={`i${i}`} x={x * s} y={y * s} z={z + 0.01} r={r * s} color={p.color} o={o} />)}
        {rain > 0.01 && Array.from({ length: 5 }, (_, i) => {
          const ph = (p.t * 0.9 + i * 0.37) % 1;
          return <Shape key={`d${i}`} geo={dropG()} x={(-0.6 + i * 0.3) * s} y={(-0.55 - ph * 1.1) * s} z={z - 0.1} sx={s * 0.07} sy={s * 0.11} color="#7cc8ff" o={o * rain * Math.sin(ph * Math.PI)} />;
        })}
      </>);
    }
    case 'rainbow': {
      const cols = ['#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#4dabf7', '#b197fc'];
      const reveal = Math.max(0.001, p.k) * Math.PI;
      return P(<>
        {cols.map((c, i) => (
          <Shape key={i} geo={ringG(0.86, Math.PI - reveal, reveal)} z={z + i * 0.01} sx={s * (1 - i * 0.12)} color={c} o={o} />
        ))}
      </>);
    }
    case 'blocks': {
      const cols = ['#ff6b6b', '#4dabf7', '#ffd43b'];
      const fall = p.k;
      return P(<>
        {cols.map((c, i) => {
          const fx = fall * (i - 1) * 0.9 * s, fy = i * 0.62 * s * (1 - fall) - fall * 0.0 * s, fr = fall * (i - 1) * 0.9;
          return (
            <group key={i} position={[fx, fy, 0]} rotation={[0, 0, fr]}>
              <Shape geo={roundRectG(0.66, 0.66, 0.1)} z={z + i * 0.02} sx={s} color={INK} o={o} />
              <Shape geo={roundRectG(0.56, 0.56, 0.08)} z={z + i * 0.02 + 0.01} sx={s} color={c} o={o} />
              <Shape geo={starG()} z={z + i * 0.02 + 0.015} sx={s * 0.13} color="#ffffff" o={o * 0.85} />
            </group>
          );
        })}
      </>);
    }
    case 'lovebug': {
      const flap = Math.abs(Math.sin(p.t * 22));
      return P(<>
        <Disc x={-s * 0.15} y={s * 0.35} z={z - 0.1} rx={s * 0.42} ry={s * 0.2 + flap * s * 0.15} rot={0.6} color="#ffffff" o={o * 0.75} />
        <Disc x={s * 0.15} y={s * 0.35} z={z - 0.1} rx={s * 0.42} ry={s * 0.2 + flap * s * 0.15} rot={-0.6} color="#ffffff" o={o * 0.75} />
        <Disc x={s * 0.55} y={s * 0.1} z={z} r={s * 0.33} color={INK} o={o} />
        <Disc z={z + 0.01} r={s * 0.6} color={INK} o={o} />
        <Disc z={z + 0.02} r={s * 0.54} color="#ff4f6d" o={o} />
        <Shape geo={heartG()} x={-s * 0.22} y={s * 0.15} z={z + 0.03} sx={s * 0.13} color={INK} o={o} />
        <Shape geo={heartG()} x={-s * 0.05} y={-s * 0.25} z={z + 0.03} sx={s * 0.13} color={INK} o={o} />
        <Shape geo={heartG()} x={-s * 0.35} y={-s * 0.15} z={z + 0.03} sx={s * 0.1} color={INK} o={o} />
        <Disc x={s * 0.64} y={s * 0.16} z={z + 0.04} r={s * 0.06} color="#ffffff" o={o} />
        <Disc x={s * 0.66} y={s * 0.15} z={z + 0.05} r={s * 0.035} color={INK} o={o} />
        <Shape geo={planeG()} x={s * 0.72} y={s * 0.45} z={z - 0.05} sx={s * 0.04} sy={s * 0.35} rot={-0.4} color={INK} o={o} />
        <Shape geo={heartG()} x={s * 0.8} y={s * 0.62} z={z - 0.04} sx={s * 0.1} color="#ff4f6d" o={o} />
      </>);
    }
    case 'pompom':
      return P(<>
        {Array.from({ length: 9 }, (_, i) => {
          const a = (i / 9) * Math.PI * 2 + p.t * 2;
          return <Disc key={i} x={Math.cos(a) * s * 0.45} y={Math.sin(a) * s * 0.45} z={z} r={s * 0.38} color={i % 2 ? p.color : '#ffffff'} o={o} />;
        })}
      </>);
    case 'burst':
      return P(<>
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i / 8) * Math.PI * 2;
          const d = s * (0.4 + 0.8 * p.k);
          return <Shape key={i} geo={sparkleG()} x={Math.cos(a) * d} y={Math.sin(a) * d} z={z} sx={s * 0.18 * (1 - p.k * 0.6)} color={i % 2 ? '#ffe066' : p.color} o={o * (1 - p.k)} />;
        })}
      </>);
  }
  return null;
};

// ---------------------------------------------------------------- background
export type Theme = { top: string; bottom: string; deco: string; star: string };
export const THEMES: Record<string, Theme> = {
  space: { top: '#3a2c8c', bottom: '#7b5fd6', deco: '#9d86ff', star: '#fff3a8' },
  earth: { top: '#2f6fd0', bottom: '#6fc4f5', deco: '#8fd6ff', star: '#ffffff' },
  mars: { top: '#5b3b9c', bottom: '#f0957a', deco: '#ffb59a', star: '#fff1c4' },
  chorus: { top: '#4a2c9c', bottom: '#d36fc0', deco: '#f0a0e0', star: '#fff3a8' },
  jupiter: { top: '#5a3a9a', bottom: '#f6b277', deco: '#ffd2a0', star: '#fff6c8' },
  saturn: { top: '#3e3fa6', bottom: '#b896f0', deco: '#d8c4ff', star: '#fff3a8' },
  neptune: { top: '#1f4fa0', bottom: '#48c8cf', deco: '#88e6ea', star: '#ffffff' },
  chorus2: { top: '#3c2a96', bottom: '#ef7fa8', deco: '#ffb0cc', star: '#fff3a8' },
  bridge: { top: '#ff8db8', bottom: '#ffd36e', deco: '#fff1b0', star: '#ffffff' },
  final: { top: '#40289a', bottom: '#f08cc0', deco: '#ffc0e0', star: '#fff3a8' },
  night: { top: '#1c1856', bottom: '#4a3a9e', deco: '#7d6ad6', star: '#fff3a8' },
  day: { top: '#5fb8f5', bottom: '#bff0ff', deco: '#ffffff', star: '#ffffff' },
};
const gradTex = (th: Theme) => paint(`grad-${th.top}-${th.bottom}`, (c, S) => {
  const gr = c.createLinearGradient(0, 0, 0, S);
  gr.addColorStop(0, th.top);
  gr.addColorStop(1, th.bottom);
  c.fillStyle = gr;
  c.fillRect(0, 0, S, S);
}, 256);

const SkyLayer: React.FC<{ th: Theme; o: number; W: number; H: number; t: number; drift: number; z: number }> = ({ th, o, W, H, t, drift, z }) => {
  if (o <= 0.004) return null;
  const items: React.ReactNode[] = [];
  // soft round "nebula" puffs
  for (let i = 0; i < 7; i++) {
    const x = (rnd(i * 4.1) - 0.5) * W * 1.1, y = (rnd(i * 6.3) - 0.5) * H * 1.1;
    items.push(<Disc key={`n${i}`} x={x} y={y} z={z + 0.01} r={Math.min(W, H) * (0.18 + 0.2 * rnd(i * 2.2))} color={th.deco} o={o * 0.12} />);
  }
  // distant tiny planets
  for (let i = 0; i < 3; i++) {
    const x = (rnd(i * 9.7 + 1) - 0.5) * W * 0.95, y = (0.2 + 0.25 * rnd(i * 3.9)) * H * (i % 2 ? 1 : -0.6);
    const r = Math.min(W, H) * (0.025 + 0.02 * rnd(i * 5));
    items.push(<Disc key={`p${i}`} x={x} y={y} z={z + 0.02} r={r} color={th.deco} o={o * 0.45} />);
    if (i === 1) items.push(<Shape key="pr" geo={ringG(0.8, 0, Math.PI * 2)} x={x} y={y} z={z + 0.021} sx={r * 1.8} sy={r * 0.5} rot={-0.3} color={th.deco} o={o * 0.45} />);
  }
  // twinkling sparkles and dots, drifting down when flying
  const n = 46;
  for (let i = 0; i < n; i++) {
    const big = i % 4 === 0;
    const x = (rnd(i * 1.7) - 0.5) * W;
    const span = H * 1.2;
    let y = (rnd(i * 2.9) - 0.5) * span - drift * (big ? 1 : 0.6);
    y = ((((y + span / 2) % span) + span) % span) - span / 2;
    const tw = 0.6 + 0.4 * Math.sin(t * 1.6 + i * 1.3);
    const sz = Math.min(W, H) * (big ? 0.016 : 0.005) * (big ? tw : 1);
    items.push(big
      ? <Shape key={`s${i}`} geo={sparkleG()} x={x} y={y} z={z + 0.03} sx={sz} color={th.star} o={o * (0.6 + 0.4 * tw)} />
      : <Disc key={`s${i}`} x={x} y={y} z={z + 0.03} r={sz} color={th.star} o={o * 0.7 * tw} />);
  }
  return (
    <>
      <mesh position={[0, 0, z]} scale={[W, H, 1]} geometry={planeG()} material={flat('#ffffff', o, gradTex(th))} />
      {items}
    </>
  );
};

export const Sky: React.FC<{ from: string; to: string; p: number; W: number; H: number; t: number; drift: number; cam: { x: number; y: number; zoom: number } }> = ({ from, to, p, W, H, t, drift, cam }) => {
  const k = 1 / cam.zoom;
  return (
    <group position={[cam.x, cam.y, 0]} scale={[k, k, 1]}>
      <SkyLayer th={THEMES[from]} o={1} W={W} H={H} t={t} drift={drift} z={-100} />
      {p > 0 && from !== to && <SkyLayer th={THEMES[to]} o={p} W={W} H={H} t={t} drift={drift} z={-99} />}
    </group>
  );
};

export const CameraRig: React.FC<{ x: number; y: number; zoom: number }> = ({ x, y, zoom }) => {
  const camera = useThree((s) => s.camera) as THREE.OrthographicCamera;
  useLayoutEffect(() => {
    camera.position.set(x, y, 1000);
    camera.zoom = zoom;
    camera.updateProjectionMatrix();
  });
  return null;
};
