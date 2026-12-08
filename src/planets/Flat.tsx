// Flat-vector cast and props for "Five Little Planets!", drawn with three.js only:
// flat colours, no lights, dark sticker outlines, simple shapes. World units = video pixels,
// origin at the centre of the frame, y up.
import React, { useLayoutEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Kind, rnd } from './tl';

export const INK = '#2a1e5c';

// ---------------------------------------------------------------- shared geometry
const G = {
  disc: new THREE.CircleGeometry(1, 72),
  half: new THREE.CircleGeometry(1, 48, Math.PI, Math.PI), // lower half-disc, flat top
  plane: new THREE.PlaneGeometry(1, 1),
};
const arcCache = new Map<string, THREE.RingGeometry>();
const arcGeo = (inner: number, start: number, len: number) => {
  const k = `${inner.toFixed(3)}:${start.toFixed(3)}:${len.toFixed(3)}`;
  if (!arcCache.has(k)) arcCache.set(k, new THREE.RingGeometry(inner, 1, 40, 1, start, len));
  return arcCache.get(k)!;
};
const shapeCache = new Map<string, THREE.ShapeGeometry>();
const shapeGeo = (key: string, build: (s: THREE.Shape) => void) => {
  if (!shapeCache.has(key)) {
    const s = new THREE.Shape();
    build(s);
    shapeCache.set(key, new THREE.ShapeGeometry(s, 24));
  }
  return shapeCache.get(key)!;
};
export const starGeo = () =>
  shapeGeo('star4', (s) => {
    const k = 0.28;
    s.moveTo(0, 1);
    s.quadraticCurveTo(k, k, 1, 0);
    s.quadraticCurveTo(k, -k, 0, -1);
    s.quadraticCurveTo(-k, -k, -1, 0);
    s.quadraticCurveTo(-k, k, 0, 1);
  });
const star5Geo = () =>
  shapeGeo('star5', (s) => {
    for (let i = 0; i < 10; i++) {
      const a = Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 ? 0.46 : 1;
      if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
  });
const heartGeo = () =>
  shapeGeo('heart', (s) => {
    s.moveTo(0, -0.9);
    s.bezierCurveTo(-1.4, 0.0, -0.7, 1.1, 0, 0.45);
    s.bezierCurveTo(0.7, 1.1, 1.4, 0.0, 0, -0.9);
  });

// ---------------------------------------------------------------- basic flat pieces
type XY = { x?: number; y?: number; z?: number };
export const Flat: React.FC<{ color: string; opacity?: number }> = ({ color, opacity = 1 }) => (
  <meshBasicMaterial color={color} toneMapped={false} transparent opacity={opacity} depthWrite={opacity >= 1} />
);
export const Disc: React.FC<XY & { r: number; color: string; opacity?: number; sx?: number; sy?: number }> = ({ x = 0, y = 0, z = 0, r, color, opacity, sx = 1, sy = 1 }) => (
  <mesh geometry={G.disc} position={[x, y, z]} scale={[r * sx, r * sy, 1]}>
    <Flat color={color} opacity={opacity} />
  </mesh>
);
/** Disc with an ink outline behind it. */
export const ODisc: React.FC<XY & { r: number; color: string; o?: number; opacity?: number }> = ({ x = 0, y = 0, z = 0, r, color, o = 5, opacity }) => (
  <group position={[x, y, z]}>
    <Disc r={r + o} color={INK} z={-0.2} opacity={opacity} />
    <Disc r={r} color={color} opacity={opacity} />
  </group>
);
/** Thick arc stroke. start/len in radians (0 = right, counter-clockwise). */
export const Arc: React.FC<XY & { r: number; w: number; start: number; len: number; color: string; rot?: number; opacity?: number }> = ({ x = 0, y = 0, z = 0, r, w, start, len, color, rot = 0, opacity }) => (
  <mesh geometry={arcGeo(Math.max(0, 1 - w / r), start, len)} position={[x, y, z]} scale={[r, r, 1]} rotation={[0, 0, rot]}>
    <Flat color={color} opacity={opacity} />
  </mesh>
);
/** Rounded stick from (0,0) along +x. */
export const Stick: React.FC<{ len: number; w: number; color: string; z?: number; opacity?: number }> = ({ len, w, color, z = 0, opacity }) => (
  <group position={[0, 0, z]}>
    <mesh geometry={G.plane} position={[len / 2, 0, 0]} scale={[len, w, 1]}><Flat color={color} opacity={opacity} /></mesh>
    <Disc r={w / 2} color={color} opacity={opacity} />
    <Disc x={len} r={w / 2} color={color} opacity={opacity} />
  </group>
);
export const Star: React.FC<XY & { s: number; color: string; rot?: number; opacity?: number; five?: boolean; outline?: boolean }> = ({ x = 0, y = 0, z = 0, s, color, rot = 0, opacity, five, outline }) => (
  <group position={[x, y, z]} rotation={[0, 0, rot]}>
    {outline && (
      <mesh geometry={five ? star5Geo() : starGeo()} scale={[s * 1.22, s * 1.22, 1]} position={[0, 0, -0.2]}>
        <Flat color={INK} opacity={opacity} />
      </mesh>
    )}
    <mesh geometry={five ? star5Geo() : starGeo()} scale={[s, s, 1]}>
      <Flat color={color} opacity={opacity} />
    </mesh>
  </group>
);
export const Heart: React.FC<XY & { s: number; color?: string; rot?: number; opacity?: number }> = ({ x = 0, y = 0, z = 0, s, color = '#ff6f9e', rot = 0, opacity }) => (
  <group position={[x, y, z]} rotation={[0, 0, rot]}>
    <mesh geometry={heartGeo()} scale={[s * 1.18, s * 1.18, 1]} position={[0, -s * 0.03, -0.2]}><Flat color={INK} opacity={opacity} /></mesh>
    <mesh geometry={heartGeo()} scale={[s, s, 1]}><Flat color={color} opacity={opacity} /></mesh>
    <Disc x={-s * 0.42} y={s * 0.35} r={s * 0.14} color="#ffffff" opacity={(opacity ?? 1) * 0.8} z={0.1} />
  </group>
);

// ---------------------------------------------------------------- planet surfaces (flat equirect canvases)
const texCache = new Map<string, THREE.Texture>();
function canvasTex(key: string, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) {
  if (texCache.has(key)) return texCache.get(key)!;
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  draw(c.getContext('2d')!, 1024, 512);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.anisotropy = 8;
  texCache.set(key, t);
  return t;
}
const blob = (g: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, seed: number, w = 1024) => {
  g.fillStyle = color;
  for (const dx of [-w, 0, w]) {
    g.beginPath();
    for (let k = 0; k <= 16; k++) {
      const a = (k / 16) * Math.PI * 2;
      const rr = r * (0.78 + 0.32 * rnd(seed * 31 + (k % 16)));
      const px = x + dx + Math.cos(a) * rr * 1.25, py = y + Math.sin(a) * rr;
      if (k === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.fill();
  }
};
const wavyBands = (g: CanvasRenderingContext2D, cols: string[], amp: number, seed: number) => {
  const n = cols.length;
  for (let i = 0; i < n; i++) {
    g.fillStyle = cols[i];
    g.beginPath();
    const y0 = (i / n) * 512;
    g.moveTo(0, 512);
    g.lineTo(0, y0);
    for (let x = 0; x <= 1024; x += 16) g.lineTo(x, y0 + Math.sin((x / 1024) * Math.PI * 4 + seed + i * 1.7) * amp);
    g.lineTo(1024, 512);
    g.fill();
  }
};
const crater = (g: CanvasRenderingContext2D, x: number, y: number, r: number, dark: string, light: string) => {
  for (const dx of [-1024, 0, 1024]) {
    g.fillStyle = light;
    g.beginPath(); g.ellipse(x + dx + r * 0.12, y + r * 0.12, r * 1.25, r, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = dark;
    g.beginPath(); g.ellipse(x + dx, y, r * 1.25, r, 0, 0, Math.PI * 2); g.fill();
  }
};
const SURF: Record<Kind, () => THREE.Texture> = {
  mercury: () => canvasTex('mercury', (g, w, h) => {
    g.fillStyle = '#bcb3d6'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) crater(g, rnd(i * 3.1) * w, 60 + rnd(i * 5.7) * (h - 120), 14 + rnd(i * 2.3) * 26, '#9a90bd', '#d6d0ea');
  }),
  venus: () => canvasTex('venus', (g) => {
    wavyBands(g, ['#ffe6a8', '#ffd27a', '#ffdf95', '#f9c063', '#ffe3a0', '#ffcf72', '#ffe9b4'], 26, 1.3);
    for (let i = 0; i < 12; i++) {
      g.strokeStyle = 'rgba(255,248,225,0.9)'; g.lineWidth = 10; g.lineCap = 'round';
      const x = rnd(i * 7) * 1024, y = 70 + rnd(i * 9) * 370;
      g.beginPath(); g.arc(x, y, 26 + rnd(i) * 20, 0.2, Math.PI * 1.3); g.stroke();
    }
  }),
  earth: () => canvasTex('earth', (g, w, h) => {
    g.fillStyle = '#3aa8f2'; g.fillRect(0, 0, w, h);
    const land = [[120, 200, 70], [180, 290, 55], [430, 170, 85], [470, 320, 60], [700, 230, 95], [760, 330, 50], [900, 160, 45]];
    land.forEach(([x, y, r], i) => {
      blob(g, x, y, r, '#5ccf6a', i + 1);
      blob(g, x + 18, y + 10, r * 0.45, '#3fb153', i + 11);
    });
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, 34); g.fillRect(0, h - 34, w, 34);
  }),
  mars: () => canvasTex('mars', (g, w, h) => {
    g.fillStyle = '#ff7550'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) blob(g, rnd(i * 4.4) * w, 100 + rnd(i * 6.6) * 300, 40 + rnd(i) * 40, '#ec5d3c', i + 40);
    for (let i = 0; i < 16; i++) crater(g, rnd(i * 8.1) * w, 80 + rnd(i * 3.3) * 350, 10 + rnd(i * 1.9) * 18, '#d44a31', '#ff9a74');
    g.fillStyle = '#fff4ee'; g.fillRect(0, 0, w, 30);
  }),
  jupiter: () => canvasTex('jupiter', (g) => {
    wavyBands(g, ['#fbe4c2', '#eeb27a', '#f9dcb4', '#dc8c55', '#f7d0a0', '#e9a46c', '#fde8cc', '#d98652', '#f3c895', '#fbe4c2'], 9, 0.4);
  }),
  sun: () => canvasTex('sun', (g, w, h) => {
    g.fillStyle = '#ffd23d'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 18; i++) blob(g, rnd(i * 2.2) * w, 60 + rnd(i * 3.9) * 390, 20 + rnd(i) * 25, '#ffe27a', i + 70);
  }),
};

const bodyMat = (map: THREE.Texture) =>
  new THREE.ShaderMaterial({
    uniforms: { map: { value: map }, spin: { value: 0 }, opacity: { value: 1 }, shadeAmt: { value: 0.2 } },
    transparent: true,
    toneMapped: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `
      uniform sampler2D map; uniform float spin; uniform float opacity; uniform float shadeAmt; varying vec2 vUv;
      void main(){
        vec2 p = vUv * 2.0 - 1.0;
        float d = length(p);
        float aa = fwidth(d) * 1.5;
        float a = 1.0 - smoothstep(1.0 - aa, 1.0, d);
        if (a <= 0.0) discard;
        float c = sqrt(max(1.0 - p.y * p.y, 1e-4));
        float lon = asin(clamp(p.x / c, -1.0, 1.0));
        float lat = asin(clamp(p.y, -1.0, 1.0));
        vec2 uv = vec2(lon / 6.2831853 * 1.15 + spin, lat / 3.14159265 + 0.5);
        vec4 col = texture2D(map, uv);
        float sd = length(p - vec2(-0.28, 0.26));
        float sh = smoothstep(1.02 - aa, 1.02 + aa, sd);
        col.rgb *= 1.0 - sh * shadeAmt;
        float hd = length((p - vec2(-0.44, 0.5)) / vec2(0.2, 0.12));
        float hl = 1.0 - smoothstep(1.0 - aa * 6.0, 1.0, hd);
        float hd2 = length(p - vec2(-0.66, 0.26)) / 0.06;
        hl = max(hl, 1.0 - smoothstep(1.0 - aa * 12.0, 1.0, hd2));
        col.rgb = mix(col.rgb, vec3(1.0), hl * 0.75);
        gl_FragColor = vec4(col.rgb, a * opacity);
        #include <colorspace_fragment>
      }`,
  });

// ---------------------------------------------------------------- characters
export type Expr = 'happy' | 'joy' | 'wow' | 'sleepy' | 'wink';
export type PlanetState = {
  kind: Kind; x: number; y: number; z?: number; r: number;
  rot?: number; sx?: number; sy?: number; spin?: number;
  armL?: number; armR?: number; arms?: boolean; look?: [number, number];
  expr?: Expr; talk?: number; opacity?: number; glow?: number; blush?: number; seed?: number;
};
export const LOOK: Record<Kind, { arm: string; glow: string; lashes?: boolean; brows?: boolean; cheek: string }> = {
  mercury: { arm: '#a499c7', glow: '#d8d0ff', cheek: '#ff8fb8' },
  venus: { arm: '#f6b955', glow: '#ffe7a0', lashes: true, cheek: '#ff8f8f' },
  earth: { arm: '#4cc35e', glow: '#9fe2ff', lashes: true, cheek: '#ff8fb0' },
  mars: { arm: '#e9543a', glow: '#ffae8a', cheek: '#ff4f6a' },
  jupiter: { arm: '#d98a52', glow: '#ffd2a0', brows: true, cheek: '#ff8a7a' },
  sun: { arm: '#ffb52e', glow: '#ffe27a', cheek: '#ff9a5a' },
};

const Eye: React.FC<{ x: number; y: number; w: number; h: number; open: number; mode: Expr | 'open'; lash?: boolean; side: number; s: number }> = ({ x, y, w, h, open, mode, lash, side, s }) => {
  if (mode === 'joy' || mode === 'sleepy' || (mode === 'wink' && side > 0)) {
    const up = mode === 'joy' || mode === 'wink';
    return <Arc x={x} y={y + (up ? -h * 0.35 : h * 0.25)} r={w * 1.05} w={w * 0.42} start={up ? 0.15 * Math.PI : 1.15 * Math.PI} len={0.7 * Math.PI} color={INK} />;
  }
  const big = mode === 'wow' ? 1.18 : 1;
  const hh = h * Math.max(0.08, open) * big;
  return (
    <group position={[x, y, 0]}>
      <Disc r={1} sx={w * big} sy={hh} color={INK} />
      {open > 0.4 && (
        <>
          <Disc x={w * 0.3} y={hh * 0.38} r={w * 0.42 * big} color="#ffffff" z={0.1} />
          <Disc x={-w * 0.28} y={-hh * 0.35} r={w * 0.18 * big} color="#ffffff" z={0.1} />
        </>
      )}
      {lash && (
        <group position={[side * w * 0.7, hh * 0.65, -0.05]} rotation={[0, 0, side > 0 ? 0.6 : Math.PI - 0.6]}>
          <Stick len={w * 0.75} w={s * 0.05} color={INK} />
        </group>
      )}
    </group>
  );
};

const Arm: React.FC<{ side: number; a: number; r: number; color: string; opacity: number }> = ({ side, a, r, color, opacity }) => {
  const len = r * 0.55 + 18;
  const w = Math.max(16, r * 0.17);
  return (
    <group position={[side * r * 0.86, -r * 0.12, 0]} rotation={[0, 0, side > 0 ? a : Math.PI - a]}>
      <Stick len={len} w={w + 9} color={INK} z={-0.3} opacity={opacity} />
      <group position={[len, 0, -0.3]}><Disc r={w * 0.82 + 4.5} color={INK} opacity={opacity} /></group>
      <Stick len={len} w={w} color={color} opacity={opacity} />
      <group position={[len, 0, 0.05]}><Disc r={w * 0.82} color={color} opacity={opacity} /></group>
    </group>
  );
};

/** Blink: closed for ~0.12 s every few seconds, different rhythm per character. */
const blinkAt = (t: number, seed: number) => {
  const per = 3.1 + rnd(seed) * 1.6;
  const ph = (t + rnd(seed * 3) * per) % per;
  return ph < 0.12 ? Math.abs(ph - 0.06) / 0.06 : 1;
};

export const Planet: React.FC<{ p: PlanetState; t: number }> = ({ p, t }) => {
  const { kind, r } = p;
  const look = LOOK[kind];
  const mat = useMemo(() => bodyMat(SURF[kind]()), [kind]);
  const op = p.opacity ?? 1;
  mat.uniforms.spin.value = p.spin ?? t * 0.05;
  mat.uniforms.opacity.value = op;
  if (op <= 0.01) return null;
  const expr = p.expr ?? 'happy';
  const talk = p.talk ?? 0;
  const [lx, ly] = p.look ?? [0, 0];
  const open = blinkAt(t, (p.seed ?? 1) * 7.7);
  const fx = lx * r * 0.1, fy = ly * r * 0.08;
  const ew = r * 0.135, eh = r * 0.19, ex = r * 0.35, ey = r * 0.1;
  const mouthY = -r * 0.24;
  const arms = p.arms !== false;
  return (
    <group position={[p.x, p.y, p.z ?? 0]} rotation={[0, 0, p.rot ?? 0]} scale={[p.sx ?? 1, p.sy ?? 1, 1]}>
      {(p.glow ?? 0) > 0.01 && (
        <>
          <Disc r={r * (1.25 + 0.5 * p.glow!)} color={look.glow} opacity={0.22 * p.glow! * op} z={-3} />
          <Disc r={r * (1.12 + 0.25 * p.glow!)} color={look.glow} opacity={0.3 * p.glow! * op} z={-2.9} />
        </>
      )}
      {kind === 'sun' && <SunRays r={r} t={t} opacity={op} />}
      {arms && <group position={[0, 0, -1]}><Arm side={-1} a={p.armL ?? -0.75} r={r} color={look.arm} opacity={op} /><Arm side={1} a={p.armR ?? -0.75} r={r} color={look.arm} opacity={op} /></group>}
      <Disc r={r + Math.max(5, r * 0.055)} color={INK} z={-0.5} opacity={op} />
      <mesh geometry={G.disc} scale={[r, r, 1]} material={mat} />
      {kind === 'jupiter' && (
        <group position={[r * 0.4, -r * 0.46, 0.3]} rotation={[0, 0, 0.25]}>
          <Disc r={r * 0.16} sx={1.45} color="#c9452e" opacity={op} />
          <Disc r={r * 0.1} sx={1.5} color="#e8674a" z={0.1} opacity={op} />
          <Disc r={r * 0.04} sx={1.6} color="#f59a78" z={0.2} opacity={op} />
        </group>
      )}
      <group position={[fx, fy, 1]}>
        <Eye x={-ex} y={ey} w={ew} h={eh} open={open} mode={expr === 'happy' ? 'open' : expr} lash={look.lashes} side={-1} s={r} />
        <Eye x={ex} y={ey} w={ew} h={eh} open={open} mode={expr === 'happy' ? 'open' : expr} lash={look.lashes} side={1} s={r} />
        {look.brows && (
          <>
            <group position={[-ex - ew * 1.1, ey + eh * 1.45 + (expr === 'wow' ? r * 0.05 : 0), 0]} rotation={[0, 0, 0.12]}><Stick len={ew * 2.2} w={r * 0.065} color="#8a4a2a" /></group>
            <group position={[ex + ew * 1.1, ey + eh * 1.45 + (expr === 'wow' ? r * 0.05 : 0), 0]} rotation={[0, 0, Math.PI - 0.12]}><Stick len={ew * 2.2} w={r * 0.065} color="#8a4a2a" /></group>
          </>
        )}
        <Disc x={-r * 0.56} y={-r * 0.12} r={r * 0.12} sx={1.25} color={look.cheek} opacity={(0.55 + 0.35 * (p.blush ?? 0)) * op} z={0.05} />
        <Disc x={r * 0.56} y={-r * 0.12} r={r * 0.12} sx={1.25} color={look.cheek} opacity={(0.55 + 0.35 * (p.blush ?? 0)) * op} z={0.05} />
        {expr === 'wow' ? (
          <group position={[0, mouthY - r * 0.04, 0]}>
            <Disc r={r * (0.085 + 0.05 * talk)} sy={1.25} color={INK} />
            <Disc y={-r * 0.04} r={r * 0.045} color="#ff7a9a" z={0.1} />
          </group>
        ) : talk > 0.08 ? (
          <group position={[0, mouthY + r * 0.02, 0]}>
            <mesh geometry={G.half} scale={[r * 0.19, r * (0.07 + 0.2 * talk), 1]}><Flat color={INK} /></mesh>
            <mesh geometry={G.half} position={[0, -r * (0.04 + 0.12 * talk), 0.1]} scale={[r * 0.11, r * (0.03 + 0.07 * talk), 1]}><Flat color="#ff7a9a" /></mesh>
          </group>
        ) : (
          <Arc y={mouthY + r * 0.13} r={r * 0.16} w={r * 0.045} start={1.18 * Math.PI} len={0.64 * Math.PI} color={INK} />
        )}
      </group>
    </group>
  );
};

const SunRays: React.FC<{ r: number; t: number; opacity: number }> = ({ r, t, opacity }) => {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.17, 0); s.lineTo(0, 1); s.lineTo(0.17, 0); s.lineTo(-0.17, 0);
    return new THREE.ShapeGeometry(s);
  }, []);
  return (
    <group rotation={[0, 0, t * 0.25]} position={[0, 0, -1.5]}>
      {Array.from({ length: 12 }, (_, k) => {
        const a = (k / 12) * Math.PI * 2;
        const len = r * (k % 2 ? 0.42 : 0.6) * (1 + 0.08 * Math.sin(t * 4 + k));
        return (
          <group key={k} rotation={[0, 0, a]}>
            <mesh geometry={geo} position={[0, r * 1.02, 0]} scale={[r * 0.62, len, 1]}><Flat color={k % 2 ? '#ffc93a' : '#ffa92e'} opacity={opacity} /></mesh>
          </group>
        );
      })}
      <Disc r={r * 1.18} color="#ffe58a" opacity={0.35 * opacity} z={-0.2} />
    </group>
  );
};

// ---------------------------------------------------------------- Little Rocket
export type RocketState = { x: number; y: number; s: number; rot?: number; flame?: number; talk?: number; look?: number; expr?: Expr };
export const Rocket: React.FC<{ r: RocketState; t: number }> = ({ r, t }) => {
  const body = shapeGeo('rbody', (s) => {
    s.moveTo(-54, -100); s.bezierCurveTo(-64, 10, -44, 95, 0, 145); s.bezierCurveTo(44, 95, 64, 10, 54, -100);
    s.quadraticCurveTo(0, -116, -54, -100);
  });
  const nose = shapeGeo('rnose', (s) => {
    s.moveTo(-43, 72); s.bezierCurveTo(-32, 104, -15, 128, 0, 145); s.bezierCurveTo(15, 128, 32, 104, 43, 72);
    s.quadraticCurveTo(0, 82, -43, 72);
  });
  const fin = shapeGeo('rfin', (s) => {
    s.moveTo(-50, -20); s.quadraticCurveTo(-100, -60, -98, -128); s.quadraticCurveTo(-75, -110, -50, -100); s.lineTo(-50, -20);
  });
  const flameG = shapeGeo('rflame', (s) => {
    s.moveTo(-1, 0); s.bezierCurveTo(-1, -0.6, -0.3, -1.2, 0, -2); s.bezierCurveTo(0.3, -1.2, 1, -0.6, 1, 0); s.lineTo(-1, 0);
  });
  const fl = r.flame ?? 0;
  const flick = 1 + 0.18 * Math.sin(t * 47) + 0.1 * Math.sin(t * 29);
  const open = blinkAt(t, 99);
  const talk = r.talk ?? 0;
  const lk = (r.look ?? 0) * 9;
  return (
    <group position={[r.x, r.y, 40]} rotation={[0, 0, r.rot ?? 0]} scale={[r.s, r.s, 1]}>
      {fl > 0.01 && (
        <group position={[0, -112, -2]}>
          <mesh geometry={flameG} scale={[34 * fl + 6, (60 + 70 * fl) * flick, 1]}><Flat color="#ff7a2e" /></mesh>
          <mesh geometry={flameG} position={[0, 0, 0.1]} scale={[20 * fl + 3, (36 + 46 * fl) * flick, 1]}><Flat color="#ffd84a" /></mesh>
        </group>
      )}
      <mesh geometry={fin} scale={[1.08, 1.08, 1]} position={[2, 0, -1.2]}><Flat color={INK} /></mesh>
      <mesh geometry={fin} scale={[-1.08, 1.08, 1]} position={[-2, 0, -1.2]}><Flat color={INK} /></mesh>
      <mesh geometry={fin} position={[0, 0, -1]}><Flat color="#ff5a74" /></mesh>
      <mesh geometry={fin} scale={[-1, 1, 1]} position={[0, 0, -1]}><Flat color="#ff5a74" /></mesh>
      <mesh geometry={body} scale={[1.11, 1.06, 1]} position={[0, 2, -0.6]}><Flat color={INK} /></mesh>
      <mesh geometry={body}><Flat color="#f5f1ff" /></mesh>
      <mesh geometry={body} position={[14, 0, 0.05]} scale={[0.6, 0.95, 1]}><Flat color="#ffffff" /></mesh>
      <mesh geometry={nose} position={[0, 0, 0.2]}><Flat color="#ff5a74" /></mesh>
      <mesh geometry={G.plane} position={[0, -98, 0.2]} scale={[96, 16, 1]}><Flat color="#7d84c4" /></mesh>
      <group position={[0, 18, 0.4]}>
        <Disc r={44} color={INK} />
        <Disc r={38} color="#9fb4ff" z={0.1} />
        <Disc r={31} color="#8fe0ff" z={0.2} />
        <group position={[lk, 0, 0.3]}>
          {r.expr === 'joy' ? (
            <>
              <Arc x={-11} y={0} r={7} w={3.4} start={0.15 * Math.PI} len={0.7 * Math.PI} color={INK} />
              <Arc x={11} y={0} r={7} w={3.4} start={0.15 * Math.PI} len={0.7 * Math.PI} color={INK} />
            </>
          ) : (
            <>
              <Disc x={-11} y={4} r={1} sx={5.5} sy={8 * Math.max(0.1, open)} color={INK} />
              <Disc x={11} y={4} r={1} sx={5.5} sy={8 * Math.max(0.1, open)} color={INK} />
              <Disc x={-9} y={7} r={2.2} color="#ffffff" z={0.1} />
              <Disc x={13} y={7} r={2.2} color="#ffffff" z={0.1} />
            </>
          )}
          {talk > 0.1 ? (
            <mesh geometry={G.half} position={[0, -9, 0]} scale={[8, 3 + 9 * talk, 1]}><Flat color={INK} /></mesh>
          ) : (
            <Arc y={-4} r={7} w={2.6} start={1.2 * Math.PI} len={0.6 * Math.PI} color={INK} />
          )}
          <Disc x={-20} y={-6} r={4} color="#ff9ab8" opacity={0.8} />
          <Disc x={20} y={-6} r={4} color="#ff9ab8" opacity={0.8} />
        </group>
        <Disc x={-16} y={18} r={6} sx={1.5} color="#ffffff" opacity={0.7} z={0.4} />
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- props & fx
export const Cloud: React.FC<{ x: number; y: number; s: number; opacity?: number; color?: string; z?: number }> = ({ x, y, s, opacity = 1, color = '#ffffff', z = 0 }) => {
  const parts: [number, number, number][] = [[-0.62, -0.1, 0.42], [-0.18, 0.18, 0.56], [0.36, 0.08, 0.48], [0.75, -0.14, 0.34], [0.05, -0.2, 0.44]];
  return (
    <group position={[x, y, z]} scale={[s, s, 1]}>
      {parts.map(([px, py, pr], k) => <Disc key={`o${k}`} x={px} y={py} r={pr + 0.045} color={INK} z={-0.3} opacity={opacity} />)}
      {parts.map(([px, py, pr], k) => <Disc key={`c${k}`} x={px} y={py} r={pr} color={color} opacity={opacity} />)}
      <Disc x={-0.25} y={0.3} r={0.14} sx={1.6} color="#ffffff" opacity={0.7 * opacity} z={0.1} />
    </group>
  );
};

export const Tree: React.FC<{ x: number; y: number; s: number; rot?: number }> = ({ x, y, s, rot = 0 }) => {
  const tri = shapeGeo('tri', (sh) => { sh.moveTo(-1, 0); sh.lineTo(0, 1.3); sh.lineTo(1, 0); sh.lineTo(-1, 0); });
  return (
    <group position={[x, y, 2]} rotation={[0, 0, rot]} scale={[s, s, 1]}>
      <mesh geometry={G.plane} position={[0, 0.25, -0.1]} scale={[0.36, 0.6, 1]}><Flat color="#8a5a3a" /></mesh>
      <mesh geometry={tri} position={[0, 0.4, 0]} scale={[0.8, 0.8, 1]}><Flat color="#2f9e4f" /></mesh>
      <mesh geometry={tri} position={[0, 0.85, 0.1]} scale={[0.62, 0.62, 1]}><Flat color="#45c060" /></mesh>
    </group>
  );
};
export const Fish: React.FC<{ x: number; y: number; s: number; rot?: number; color?: string }> = ({ x, y, s, rot = 0, color = '#ffb03a' }) => {
  const tail = shapeGeo('tail', (sh) => { sh.moveTo(0, 0); sh.lineTo(-0.7, 0.5); sh.lineTo(-0.7, -0.5); sh.lineTo(0, 0); });
  return (
    <group position={[x, y, 3]} rotation={[0, 0, rot]} scale={[s, s, 1]}>
      <Disc r={0.62} sx={1.45} sy={0.95} color={INK} z={-0.2} />
      <mesh geometry={tail} position={[-0.7, 0, -0.1]} scale={[1.2, 1.2, 1]}><Flat color={INK} /></mesh>
      <mesh geometry={tail} position={[-0.68, 0, 0]}><Flat color={color} /></mesh>
      <Disc r={0.55} sx={1.45} sy={0.9} color={color} />
      <Disc x={0.42} y={0.1} r={0.12} color={INK} z={0.1} />
      <Disc x={0.45} y={0.14} r={0.04} color="#ffffff" z={0.2} />
    </group>
  );
};
export const Wave: React.FC<{ x: number; y: number; s: number; opacity?: number }> = ({ x, y, s, opacity = 1 }) => (
  <group position={[x, y, 3]} scale={[s, s, 1]}>
    {[-1, 0, 1].map((k) => <Arc key={k} x={k * 0.62} r={0.36} w={0.14} start={0} len={Math.PI} color="#ffffff" opacity={opacity} />)}
  </group>
);
export const Rock: React.FC<{ x: number; y: number; s: number; rot?: number; seed?: number }> = ({ x, y, s, rot = 0, seed = 1 }) => {
  const geo = shapeGeo(`rock${seed % 4}`, (sh) => {
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * Math.PI * 2;
      const rr = 0.75 + 0.3 * rnd(seed * 5 + k);
      if (k === 0) sh.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
      else sh.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
  });
  return (
    <group position={[x, y, 6]} rotation={[0, 0, rot]} scale={[s, s, 1]}>
      <mesh geometry={geo} scale={[1.2, 1.2, 1]} position={[0, 0, -0.2]}><Flat color={INK} /></mesh>
      <mesh geometry={geo}><Flat color="#c4583c" /></mesh>
      <Disc x={-0.25} y={0.25} r={0.2} color="#e8826a" z={0.1} />
    </group>
  );
};
/** Spinning storm swirl (Jupiter). */
export const Swirl: React.FC<{ x: number; y: number; r: number; spin: number; opacity?: number }> = ({ x, y, r, spin, opacity = 1 }) => (
  <group position={[x, y, 4]} rotation={[0, 0, spin]}>
    {[0, 1, 2].map((k) => (
      <Arc key={k} r={r * (0.45 + k * 0.28)} w={r * 0.09} start={k * 2.1} len={Math.PI * 1.15} color={['#c9452e', '#ffffff', '#e8674a'][k]} opacity={opacity} />
    ))}
  </group>
);
export const OrbitRing: React.FC<{ x: number; y: number; rx: number; ry: number; color?: string; opacity?: number; w?: number; z?: number }> = ({ x, y, rx, ry, color = '#c9b6ff', opacity = 0.5, w = 5, z = -50 }) => (
  <mesh geometry={arcGeo(1 - w / rx, 0, Math.PI * 2)} position={[x, y, z]} scale={[rx, ry, 1]}>
    <Flat color={color} opacity={opacity} />
  </mesh>
);
export const SpeedLines: React.FC<{ x: number; y: number; dir: number; len: number; opacity: number }> = ({ x, y, dir, len, opacity }) => (
  <group position={[x, y, -5]} rotation={[0, 0, dir]}>
    {[-1, 0, 1].map((k) => (
      <group key={k} position={[-len * (0.2 + 0.15 * Math.abs(k)), k * 26, 0]} rotation={[0, 0, Math.PI]}>
        <Stick len={len * (1 - 0.25 * Math.abs(k))} w={9} color="#ffffff" opacity={opacity * 0.85} />
      </group>
    ))}
  </group>
);

// ---------------------------------------------------------------- sky
export type SkyState = { top: string; bottom: string; stars: number; clouds?: number };
const skyMat = new THREE.ShaderMaterial({
  uniforms: { top: { value: new THREE.Color() }, bottom: { value: new THREE.Color() } },
  toneMapped: false,
  depthWrite: false,
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `uniform vec3 top; uniform vec3 bottom; varying vec2 vUv;
    void main(){ float k = floor(vUv.y * 7.0) / 6.0; gl_FragColor = vec4(mix(bottom, top, k), 1.0);
    #include <colorspace_fragment>
    }`,
});
export const Sky: React.FC<{ sky: SkyState; cam: Cam; W: number; H: number; t: number }> = ({ sky, cam, W, H, t }) => {
  skyMat.uniforms.top.value.set(sky.top);
  skyMat.uniforms.bottom.value.set(sky.bottom);
  const vw = W / cam.zoom, vh = H / cam.zoom;
  const field = useMemo(() => Array.from({ length: 120 }, (_, k) => ({
    u: rnd(k * 1.7), v: rnd(k * 2.9), s: 5 + rnd(k * 4.1) * 13, par: 0.35 + rnd(k * 6.3) * 0.65,
    c: ['#ffffff', '#fff3a8', '#c9e6ff', '#ffd1f0'][k % 4], ph: rnd(k * 8.8) * 6.28, four: k % 3 !== 0,
  })), []);
  const span = Math.max(vw, vh) * 1.3;
  return (
    <group>
      <mesh material={skyMat} geometry={G.plane} position={[cam.x, cam.y, -2000]} scale={[vw * 1.1, vh * 1.1, 1]} />
      {sky.stars > 0.01 && field.map((st, k) => {
        const px = ((((st.u * span - cam.x * st.par) % span) + span) % span) - span / 2 + cam.x;
        const py = ((((st.v * span - cam.y * st.par) % span) + span) % span) - span / 2 + cam.y;
        const tw = 0.65 + 0.35 * Math.sin(t * 2.2 + st.ph);
        return st.four ? (
          <Star key={k} x={px} y={py} z={-1500 + k} s={st.s * tw * 1.1} color={st.c} opacity={sky.stars} />
        ) : (
          <Disc key={k} x={px} y={py} z={-1500 + k} r={st.s * 0.3} color={st.c} opacity={sky.stars * tw} />
        );
      })}
      {(sky.clouds ?? 0) > 0.01 && [0, 1, 2, 3].map((k) => {
        const px = ((((rnd(k + 40) * span + t * 30 * (k % 2 ? 1 : -1) - cam.x * 0.3) % span) + span) % span) - span / 2 + cam.x;
        return <Cloud key={`cl${k}`} x={px} y={cam.y + (rnd(k + 50) - 0.3) * vh * 0.8} s={110 + rnd(k + 60) * 80} opacity={sky.clouds! * 0.9} z={-1200 + k} />;
      })}
    </group>
  );
};

export type Cam = { x: number; y: number; zoom: number };
export const CameraRig: React.FC<Cam> = ({ x, y, zoom }) => {
  const camera = useThree((s) => s.camera) as THREE.OrthographicCamera;
  useLayoutEffect(() => {
    camera.position.set(x, y, 3000);
    camera.zoom = zoom;
    camera.updateProjectionMatrix();
  });
  return null;
};
