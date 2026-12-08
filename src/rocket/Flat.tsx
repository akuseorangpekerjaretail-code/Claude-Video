// Flat-vector drawing kit for three.js: every shape is a solid-colour 2D mesh, layered painter-style by renderOrder.
// Units are composition pixels, origin at the centre of the frame, y up.
import React, { useMemo } from 'react';
import * as THREE from 'three';

export const INK = '#2a1e55'; // outline colour shared by every character (sticker look)

type Common = { x?: number; y?: number; rot?: number; sx?: number; sy?: number; o: number; color: string; opacity?: number; clip?: number; mask?: number };

/** Material that ignores depth: drawing order is decided only by renderOrder (painter's algorithm). */
const Mat: React.FC<{ color: string; opacity?: number; clip?: number; mask?: number }> = ({ color, opacity = 1, clip, mask }) => (
  <meshBasicMaterial
    color={color}
    transparent
    opacity={opacity}
    depthTest={false}
    depthWrite={false}
    toneMapped={false}
    side={THREE.DoubleSide}
    // mask: this shape writes its id into the stencil buffer. clip: this shape is only drawn where the stencil holds that id.
    stencilWrite={clip !== undefined || mask !== undefined}
    stencilRef={clip ?? mask ?? 0}
    stencilFunc={clip !== undefined ? THREE.EqualStencilFunc : THREE.AlwaysStencilFunc}
    stencilZPass={mask !== undefined ? THREE.ReplaceStencilOp : THREE.KeepStencilOp}
  />
);

export const Circle: React.FC<Common & { r: number; seg?: number }> = ({ x = 0, y = 0, r, rot = 0, sx = 1, sy = 1, o, color, opacity, clip, mask, seg = 64 }) =>
  r <= 0 || opacity === 0 ? null : (
    <mesh position={[x, y, 0]} rotation={[0, 0, rot]} scale={[sx, sy, 1]} renderOrder={o}>
      <circleGeometry args={[r, seg]} />
      <Mat color={color} opacity={opacity} clip={clip} mask={mask} />
    </mesh>
  );

export const Rect: React.FC<Common & { w: number; h: number }> = ({ x = 0, y = 0, w, h, rot = 0, o, color, opacity, clip, mask }) => (
  <mesh position={[x, y, 0]} rotation={[0, 0, rot]} renderOrder={o}>
    <planeGeometry args={[w, h]} />
    <Mat color={color} opacity={opacity} clip={clip} mask={mask} />
  </mesh>
);

/** Arc stroke (part of a ring). a0/a1 in radians, counter-clockwise from +x. */
export const Arc: React.FC<Common & { r: number; w: number; a0: number; a1: number }> = ({ x = 0, y = 0, r, w, a0, a1, rot = 0, sx = 1, sy = 1, o, color, opacity, clip }) => (
  <group position={[x, y, 0]} rotation={[0, 0, rot]} scale={[sx, sy, 1]}>
    <mesh renderOrder={o}>
      <ringGeometry args={[r - w / 2, r + w / 2, 48, 1, a0, a1 - a0]} />
      <Mat color={color} opacity={opacity} clip={clip} />
    </mesh>
    {/* round caps */}
    <Circle x={Math.cos(a0) * r} y={Math.sin(a0) * r} r={w / 2} o={o} color={color} opacity={opacity} clip={clip} seg={16} />
    <Circle x={Math.cos(a1) * r} y={Math.sin(a1) * r} r={w / 2} o={o} color={color} opacity={opacity} clip={clip} seg={16} />
  </group>
);

/** Rounded stroke between two points (arms, rays, speed lines). */
export const Stroke: React.FC<{ a: [number, number]; b: [number, number]; w: number; o: number; color: string; opacity?: number }> = ({ a, b, w, o, color, opacity }) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  return (
    <>
      <Rect x={(a[0] + b[0]) / 2} y={(a[1] + b[1]) / 2} w={len} h={w} rot={Math.atan2(dy, dx)} o={o} color={color} opacity={opacity} />
      <Circle x={a[0]} y={a[1]} r={w / 2} o={o} color={color} opacity={opacity} seg={20} />
      <Circle x={b[0]} y={b[1]} r={w / 2} o={o} color={color} opacity={opacity} seg={20} />
    </>
  );
};

/** Any closed polygon / bezier path. Points are built once per prop change. */
export const Poly: React.FC<Common & { pts: [number, number][]; outline?: number }> = ({ x = 0, y = 0, pts, rot = 0, sx = 1, sy = 1, o, color, opacity, clip, mask }) => {
  const geo = useMemo(() => {
    const s = new THREE.Shape(pts.map(([px, py]) => new THREE.Vector2(px, py)));
    return new THREE.ShapeGeometry(s, 12);
  }, [JSON.stringify(pts)]);
  return (
    <mesh position={[x, y, 0]} rotation={[0, 0, rot]} scale={[sx, sy, 1]} renderOrder={o} geometry={geo}>
      <Mat color={color} opacity={opacity} clip={clip} mask={mask} />
    </mesh>
  );
};

/** Rounded star points (5 tips by default). */
export const starPts = (R: number, r: number, n = 5, round = 0.18): [number, number][] => {
  const out: [number, number][] = [];
  for (let i = 0; i < n * 2; i++) {
    const rad = i % 2 === 0 ? R : r;
    const a = Math.PI / 2 + (i * Math.PI) / n;
    // add a tiny fan around each tip so tips look soft
    if (i % 2 === 0) {
      for (const d of [-round, 0, round]) out.push([Math.cos(a + d * 0.35) * rad * (1 - Math.abs(d) * 0.25), Math.sin(a + d * 0.35) * rad * (1 - Math.abs(d) * 0.25)]);
    } else out.push([Math.cos(a) * rad, Math.sin(a) * rad]);
  }
  return out;
};

/** Smooth closed blob through control radii (continents, clouds). */
export const blobPts = (rx: number, ry: number, seed: number, wob = 0.22, n = 9): [number, number][] => {
  const radii = Array.from({ length: n }, (_, i) => 1 - wob + wob * 2 * rnd(seed * 31 + i));
  const out: [number, number][] = [];
  const steps = 72;
  for (let k = 0; k < steps; k++) {
    const u = (k / steps) * n;
    const i = Math.floor(u);
    const f = u - i;
    const s = (1 - Math.cos(f * Math.PI)) / 2;
    const rr = radii[i % n] * (1 - s) + radii[(i + 1) % n] * s;
    const a = (k / steps) * Math.PI * 2;
    out.push([Math.cos(a) * rx * rr, Math.sin(a) * ry * rr]);
  }
  return out;
};

/** Horizontal band of a circle between heights y0 < y1 (planet stripes), exact so no stencil needed. */
export const bandPts = (R: number, y0: number, y1: number, wave = 0, phase = 0): [number, number][] => {
  const yy0 = Math.max(-R, y0);
  const yy1 = Math.min(R, y1);
  const out: [number, number][] = [];
  const N = 24;
  for (let i = 0; i <= N; i++) {
    const y = yy0 + ((yy1 - yy0) * i) / N;
    out.push([Math.sqrt(Math.max(0, R * R - y * y)), y]);
  }
  for (let i = 0; i <= N; i++) {
    const x = Math.sqrt(Math.max(0, R * R - yy1 * yy1)) * (1 - (2 * i) / N);
    out.push([x, yy1 + Math.sin(x / R * 6 + phase) * wave]);
  }
  for (let i = 0; i <= N; i++) {
    const y = yy1 - ((yy1 - yy0) * i) / N;
    out.push([-Math.sqrt(Math.max(0, R * R - y * y)), y]);
  }
  for (let i = 0; i <= N; i++) {
    const x = -Math.sqrt(Math.max(0, R * R - yy0 * yy0)) * (1 - (2 * i) / N);
    out.push([x, yy0 + Math.sin(x / R * 6 + phase) * wave]);
  }
  return out;
};

export const rnd = (seed: number) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/** Vertical gradient background plane (flat-vector skies use 2–3 colour gradients). */
export const Gradient: React.FC<{ w: number; h: number; top: string; mid: string; bottom: string; o: number }> = ({ w, h, top, mid, bottom, o }) => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(w, h, 1, 2);
    const cols = [top, top, mid, mid, bottom, bottom].map((c) => new THREE.Color(c));
    const arr = new Float32Array(cols.flatMap((c) => [c.r, c.g, c.b]));
    g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
    return g;
  }, [w, h, top, mid, bottom]);
  return (
    <mesh geometry={geo} renderOrder={o}>
      <meshBasicMaterial vertexColors depthTest={false} depthWrite={false} toneMapped={false} />
    </mesh>
  );
};
