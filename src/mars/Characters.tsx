// Pixar-style cartoon cast and props for "Mars Feels Too Red!", built entirely in three.js.
import React, { useLayoutEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { rnd } from './timeline';

// World space = video pixels: x 0..1080 →, y 0..1920 ↓, z toward the viewer.
export const W = 1080;
export const H = 1920;
export const wx = (x: number) => x - W / 2;
export const wy = (y: number) => H / 2 - y;

export type Expr = 'happy' | 'sad' | 'shy' | 'surprised' | 'brave' | 'grin' | 'wink' | 'sleepy' | 'yawn' | 'laugh' | 'worried';
export type Kind = 'mars' | 'earth' | 'neptune' | 'saturn' | 'jupiter' | 'sun' | 'moon' | 'pluto';
export type PlanetState = {
  kind: Kind; x: number; y: number; z?: number; R: number; expr?: Expr;
  rot?: number; sx?: number; sy?: number; armL?: number; armR?: number; look?: [number, number];
  glow?: number; coat?: number; talk?: number; ringSpin?: number; ringTilt?: number; opacity?: number; feet?: boolean;
};

// ---------------------------------------------------------------- textures
const cache = new Map<string, THREE.Texture>();
function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, srgb = true) {
  const hit = cache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  cache.set(key, t);
  return t;
}
export const dotTex = () =>
  canvasTex('dot', 64, 64, (g) => {
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.35, 'rgba(255,255,255,0.7)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
  }, false);
const toon = () => {
  if (cache.has('toon')) return cache.get('toon')!;
  const t = new THREE.DataTexture(new Uint8Array([110, 175, 230, 255]), 4, 1, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  cache.set('toon', t);
  return t;
};
function bands(g: CanvasRenderingContext2D, cols: string[], wob: number, seed: number) {
  const n = cols.length * 2;
  for (let i = 0; i < n; i++) {
    g.fillStyle = cols[i % cols.length];
    g.beginPath();
    const y0 = (i / n) * 256, y1 = ((i + 1) / n) * 256 + 2;
    g.moveTo(0, y0);
    for (let x = 0; x <= 512; x += 8) g.lineTo(x, y0 + Math.sin((x / 512) * Math.PI * 6 + i + seed) * wob);
    for (let x = 512; x >= 0; x -= 8) g.lineTo(x, y1 + Math.sin((x / 512) * Math.PI * 6 + i + 1 + seed) * wob);
    g.fill();
  }
}
function blobs(g: CanvasRenderingContext2D, n: number, color: (i: number) => string, rmin: number, rmax: number, seed: number) {
  for (let i = 0; i < n; i++) {
    g.fillStyle = color(i);
    g.beginPath();
    g.arc(rnd(i * 7 + seed) * 512, 20 + rnd(i * 11 + seed) * 216, rmin + rnd(i * 13 + seed) * (rmax - rmin), 0, Math.PI * 2);
    g.fill();
  }
}
const TEX: Record<Kind, () => THREE.Texture> = {
  mars: () => canvasTex('mars', 512, 256, (g) => {
    g.fillStyle = '#ff6a3d'; g.fillRect(0, 0, 512, 256);
    blobs(g, 40, (i) => `rgba(${200 + rnd(i) * 40},${70 + rnd(i * 2) * 40},40,0.45)`, 6, 22, 1);
    blobs(g, 25, () => 'rgba(255,170,120,0.35)', 4, 12, 9);
    g.fillStyle = '#fff4ec'; g.fillRect(0, 0, 512, 12);
  }),
  earth: () => canvasTex('earth', 512, 256, (g) => {
    g.fillStyle = '#35a2ff'; g.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 9; i++) {
      const cx = rnd(i * 17) * 512, cy = 50 + rnd(i * 19) * 150;
      g.fillStyle = i % 2 ? '#5fd17a' : '#7fe08a';
      for (let k = 0; k < 7; k++) { g.beginPath(); g.arc(cx + (rnd(i * 31 + k) - 0.5) * 80, cy + (rnd(i * 37 + k) - 0.5) * 44, 14 + rnd(i + k) * 22, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = '#2f9e4f';
      for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(cx + (rnd(i * 41 + k) - 0.5) * 60, cy + (rnd(i * 43 + k) - 0.5) * 30, 4, 0, Math.PI * 2); g.fill(); }
    }
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, 512, 14); g.fillRect(0, 242, 512, 14);
  }),
  neptune: () => canvasTex('neptune', 512, 256, (g) => {
    bands(g, ['#2f5fe0', '#3b74f0', '#2a52c8', '#4a86ff', '#3561d8'], 6, 2);
    g.fillStyle = 'rgba(20,30,120,0.6)'; g.beginPath(); g.ellipse(150, 150, 40, 18, 0, 0, Math.PI * 2); g.fill();
  }),
  saturn: () => canvasTex('saturn', 512, 256, (g) => bands(g, ['#ffe27a', '#ffd25a', '#ffe9a0', '#f7c447', '#fff0b8'], 5, 1)),
  jupiter: () => canvasTex('jupiter', 512, 256, (g) => {
    bands(g, ['#ffe3c0', '#f4a86a', '#e0824a', '#ffd2a0', '#d06c3a', '#fbe0c4', '#f0a060'], 7, 3);
    const cx = 0.4 * 512, cy = 0.74 * 256;
    for (let r = 34; r > 0; r -= 6) { g.fillStyle = r % 12 === 4 ? '#ff8a5a' : '#d8482f'; g.beginPath(); g.ellipse(cx, cy, r * 1.5, r * 0.85, 0, 0, Math.PI * 2); g.fill(); }
  }),
  sun: () => canvasTex('sun', 512, 256, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#fff3a0'); gr.addColorStop(1, '#ffb52e');
    g.fillStyle = gr; g.fillRect(0, 0, 512, 256); blobs(g, 30, () => 'rgba(255,255,220,0.35)', 6, 18, 5);
  }),
  moon: () => canvasTex('moon', 512, 256, (g) => {
    g.fillStyle = '#c9ccd8'; g.fillRect(0, 0, 512, 256); blobs(g, 30, () => 'rgba(140,145,165,0.55)', 6, 26, 4);
  }),
  pluto: () => canvasTex('pluto', 512, 256, (g) => {
    g.fillStyle = '#e8cfb4'; g.fillRect(0, 0, 512, 256);
    g.fillStyle = '#fff6ee'; g.beginPath(); // heart patch facing the camera (u≈0.25)
    const cx = 128, cy = 150, s = 34;
    g.moveTo(cx, cy + s * 0.9); g.bezierCurveTo(cx - s * 1.6, cy - s * 0.2, cx - s * 0.6, cy - s * 1.4, cx, cy - s * 0.5);
    g.bezierCurveTo(cx + s * 0.6, cy - s * 1.4, cx + s * 1.6, cy - s * 0.2, cx, cy + s * 0.9); g.fill();
  }),
};
const LOOK: Record<Kind, { arms: string; glow: string; rim: string; body?: string; lashes?: boolean; brows?: boolean }> = {
  mars: { body: '#ff7044', arms: '#f2552c', glow: '#ff8a5c', rim: '#ffb08a' },
  earth: { body: '#3aa6ff', arms: '#5fd17a', glow: '#7fd0ff', rim: '#bfe8ff', lashes: true },
  neptune: { body: '#3b70ee', arms: '#3a6ae8', glow: '#6f9bff', rim: '#a8c4ff' },
  saturn: { body: '#ffe07a', arms: '#f7c447', glow: '#ffe08a', rim: '#fff0b8', lashes: true },
  jupiter: { body: '#f6c08a', arms: '#e0824a', glow: '#ffc08a', rim: '#ffe0c0', brows: true },
  sun: { arms: '#ffb52e', glow: '#ffd36e', rim: '#fff3a0' },
  moon: { arms: '#b9bccb', glow: '#cfd6ff', rim: '#ffffff' },
  pluto: { body: '#ead2b8', arms: '#d9b89a', glow: '#ffe2c8', rim: '#fff3e6', lashes: true },
};

// ---------------------------------------------------------------- materials
const INK = '#2b1838';
const Basic: React.FC<{ color: string; opacity?: number }> = ({ color, opacity = 1 }) => (
  <meshBasicMaterial color={color} toneMapped={false} transparent={opacity < 1} opacity={opacity} />
);
const rimMat = (color: string, strength: number) =>
  new THREE.ShaderMaterial({
    uniforms: { c: { value: new THREE.Color(color) }, s: { value: strength } },
    vertexShader: 'varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'varying vec3 vN; uniform vec3 c; uniform float s; void main(){ float f = pow(1.0 - clamp(vN.z,0.0,1.0), 2.4); gl_FragColor = vec4(c * f * s, f * s); }',
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
export const Glow: React.FC<{ r: number; color: string; strength?: number; z?: number }> = ({ r, color, strength = 0.45, z }) => (
  <mesh position={[0, 0, z ?? -r * 1.3]} scale={[r * 3.4, r * 3.4, 1]}>
    <planeGeometry args={[1, 1]} />
    <meshBasicMaterial map={dotTex()} color={color} transparent opacity={strength} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
  </mesh>
);

// ---------------------------------------------------------------- face
export const Face: React.FC<{ R: number; expr: Expr; t: number; talk: number; seed: number; lashes?: boolean; brows?: boolean; look?: [number, number]; skin: string }> = ({ R, expr, t, talk, seed, lashes, brows, look = [0, 0], skin }) => {
  const z = R * 1.02;
  const cyc = (t + seed * 1.37) % 3.4;
  const blink = cyc < 0.12 ? Math.sin((cyc / 0.12) * Math.PI) : 0;
  const eyeR = R * (expr === 'surprised' || expr === 'worried' ? 0.25 : 0.22);
  const lid = expr === 'sleepy' ? 0.55 : expr === 'sad' ? 0.25 : expr === 'shy' ? 0.15 : 0;
  const closedArc = expr === 'laugh' || expr === 'yawn';
  const lookY = (expr === 'shy' || expr === 'sad' ? -0.35 : 0) + look[1];
  const eye = (s: number) => {
    const ex = s * R * 0.36, ey = R * 0.12;
    const winkThis = expr === 'wink' && s === 1;
    if (closedArc || winkThis) {
      return (
        <mesh key={s} position={[ex, ey - eyeR * 0.2, z]} rotation={[0, 0, 0]}>
          <torusGeometry args={[eyeR * 0.7, R * 0.035, 6, 24, Math.PI]} />
          <Basic color={INK} />
        </mesh>
      );
    }
    const open = (1 - 0.95 * blink) * (1 - lid * 0.95);
    return (
      <group key={s} position={[ex, ey, z]}>
        <group scale={[1, Math.max(0.05, open), 1]}>
          <mesh scale={[1, 1.12, 1]}><circleGeometry args={[eyeR, 40]} /><Basic color="#ffffff" /></mesh>
          <mesh position={[eyeR * look[0] * 0.35, eyeR * lookY * 0.4, 1]} scale={[1, 1.1, 1]}><circleGeometry args={[eyeR * 0.66, 40]} /><Basic color={INK} /></mesh>
          <mesh position={[eyeR * look[0] * 0.35, eyeR * lookY * 0.4, 1.5]} scale={[1, 1.1, 1]}><circleGeometry args={[eyeR * 0.45, 32]} /><Basic color={expr === 'brave' ? '#7a3010' : '#4b2a6a'} /></mesh>
          <mesh position={[eyeR * (0.28 + look[0] * 0.3), eyeR * (0.36 + lookY * 0.4), 2]}><circleGeometry args={[eyeR * 0.24, 20]} /><Basic color="#ffffff" /></mesh>
          <mesh position={[eyeR * (-0.22 + look[0] * 0.3), eyeR * (-0.25 + lookY * 0.4), 2]}><circleGeometry args={[eyeR * 0.1, 12]} /><Basic color="#ffffff" /></mesh>
        </group>
        {lashes && [0, 1, 2].map((k) => (
          <mesh key={k} position={[s * eyeR * (0.55 + k * 0.22), eyeR * (0.95 - k * 0.2), 2]} rotation={[0, 0, s * (-0.4 - k * 0.35)]}>
            <capsuleGeometry args={[R * 0.016, eyeR * 0.32, 3, 6]} />
            <Basic color={INK} />
          </mesh>
        ))}
      </group>
    );
  };
  const browOn = brows || ['sad', 'surprised', 'brave', 'worried'].includes(expr);
  const browTilt = expr === 'sad' || expr === 'worried' ? -0.35 : expr === 'brave' ? 0.4 : 0;
  // mouth
  const my = -R * 0.26;
  let mouth: React.ReactNode;
  const open = Math.max(talk, expr === 'grin' || expr === 'laugh' ? 0.6 : 0);
  if (expr === 'surprised' || expr === 'yawn' || expr === 'worried') {
    const big = expr === 'yawn' ? 1.7 : expr === 'worried' ? 0.8 : 1;
    mouth = <mesh position={[0, my, z]} scale={[R * 0.11 * big, R * (0.13 + talk * 0.05) * big, 1]}><circleGeometry args={[1, 32]} /><Basic color="#5a1f3a" /></mesh>;
  } else if (expr === 'sad') {
    mouth = (
      <group position={[0, my - R * 0.06, z]}>
        <mesh><torusGeometry args={[R * 0.15, R * 0.03, 8, 28, Math.PI]} /><Basic color={INK} /></mesh>
        {talk > 0.05 && <mesh position={[0, R * 0.04, 1]} scale={[R * 0.09, R * 0.07 * talk, 1]}><circleGeometry args={[1, 24]} /><Basic color="#5a1f3a" /></mesh>}
      </group>
    );
  } else {
    const w = expr === 'shy' ? 0.12 : 0.22;
    mouth = (
      <group position={[0, my, z]}>
        {open > 0.05 ? (
          <group>
            <mesh scale={[R * w * 1.05, R * (0.06 + 0.16 * open), 1]}><circleGeometry args={[1, 32, Math.PI, Math.PI]} /><Basic color="#5a1f3a" /></mesh>
            <mesh position={[0, -R * (0.03 + 0.08 * open), 1]} scale={[R * w * 0.6, R * 0.06 * open, 1]}><circleGeometry args={[1, 20]} /><Basic color="#ff7a9a" /></mesh>
            <mesh position={[0, -R * 0.01, 2]} scale={[R * w * 0.9, R * 0.03, 1]}><planeGeometry args={[2, 1]} /><Basic color="#ffffff" /></mesh>
          </group>
        ) : (
          <mesh rotation={[0, 0, Math.PI]}><torusGeometry args={[R * w, R * 0.03, 8, 28, Math.PI]} /><Basic color={INK} /></mesh>
        )}
      </group>
    );
  }
  const blush = expr === 'shy' ? 0.9 : 0.6;
  return (
    <group>
      {eye(-1)}
      {eye(1)}
      {browOn && [-1, 1].map((s) => (
        <mesh key={`b${s}`} position={[s * R * 0.36, R * 0.12 + eyeR * (expr === 'surprised' ? 1.6 : 1.4), z + 2]} rotation={[0, 0, Math.PI / 2 + s * browTilt]}>
          <capsuleGeometry args={[R * (brows ? 0.045 : 0.028), eyeR * 1.0, 4, 8]} />
          <Basic color={brows ? '#8a4a26' : INK} />
        </mesh>
      ))}
      {mouth}
      {[-1, 1].map((s) => (
        <mesh key={`c${s}`} position={[s * R * 0.6, -R * 0.12, z - 1]} scale={[R * 0.13, R * 0.085, 1]}>
          <circleGeometry args={[1, 24]} />
          <Basic color="#ff7f9e" opacity={blush} />
        </mesh>
      ))}
    </group>
  );
};

// ---------------------------------------------------------------- planet character
export const Planet: React.FC<{ p: PlanetState; t: number; seed: number }> = ({ p, t, seed }) => {
  const look = LOOK[p.kind];
  const R = p.R;
  const expr = p.expr ?? 'happy';
  const rim = useMemo(() => rimMat(look.rim, 0.9), [look.rim]);
  const tex = TEX[p.kind]();
  const spinY = p.kind === 'jupiter' || p.kind === 'pluto' ? 0.1 * Math.sin(t * 0.4) : t * 0.35;
  const coat = p.coat ?? 0;
  const clip = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), []);
  clip.constant = -(wy(p.y) + R * 1.05 - coat * 2.1 * R);
  const arm = (s: number, ang: number) => (
    <group key={s} position={[s * R * 0.9, -R * 0.1, R * 0.15]} rotation={[0, 0, s * ang]}>
      <mesh position={[0, -R * 0.24, 0]}><capsuleGeometry args={[R * 0.08, R * 0.3, 6, 12]} /><meshToonMaterial color={look.arms} gradientMap={toon()} /></mesh>
      <mesh position={[0, -R * 0.46, 0]}><sphereGeometry args={[R * 0.11, 16, 12]} /><meshToonMaterial color={look.arms} gradientMap={toon()} /></mesh>
    </group>
  );
  const skin = p.kind === 'mars' && coat > 0.5 ? '#3d7bff' : (look.body ?? look.arms);
  return (
    <group position={[wx(p.x), wy(p.y), p.z ?? 0]} rotation={[0, 0, p.rot ?? 0]} scale={[p.sx ?? 1, p.sy ?? 1, 1]}>
      <Glow r={R} color={look.glow} strength={p.glow ?? 0.4} />
      {p.kind !== 'moon' && arm(-1, p.armL ?? 0.5)}
      {p.kind !== 'moon' && arm(1, p.armR ?? 0.5)}
      {p.feet !== false && p.kind !== 'moon' && p.kind !== 'sun' && [-1, 1].map((s) => (
        <mesh key={`f${s}`} position={[s * R * 0.32, -R * 0.98, R * 0.2]} scale={[R * 0.2, R * 0.11, R * 0.16]}>
          <sphereGeometry args={[1, 16, 12]} />
          <meshToonMaterial color={look.arms} gradientMap={toon()} />
        </mesh>
      ))}
      <mesh rotation={[0.15, spinY, 0]}>
        <sphereGeometry args={[R, 64, 48]} />
        <meshToonMaterial map={tex} gradientMap={toon()} emissive={p.kind === 'sun' ? '#ffb000' : '#000000'} emissiveIntensity={p.kind === 'sun' ? 0.5 : 0} />
      </mesh>
      {p.kind === 'earth' && (
        <mesh rotation={[0.15, t * 0.5, 0]}>
          <sphereGeometry args={[R * 1.025, 48, 32]} />
          <meshToonMaterial map={canvasTex('clouds', 512, 256, (g) => { for (let i = 0; i < 36; i++) { g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.ellipse(rnd(i * 23) * 512, 30 + rnd(i * 29) * 200, 16 + rnd(i) * 28, 6 + rnd(i * 2) * 8, 0, 0, Math.PI * 2); g.fill(); } })} transparent gradientMap={toon()} depthWrite={false} />
        </mesh>
      )}
      {coat > 0.001 && (
        <mesh rotation={[0.15, spinY, 0]}>
          <sphereGeometry args={[R * 1.012, 64, 48]} />
          <meshToonMaterial color="#3d7bff" gradientMap={toon()} clippingPlanes={[clip]} />
        </mesh>
      )}
      <mesh material={rim}><sphereGeometry args={[R * 1.01, 48, 32]} /></mesh>
      <mesh position={[-R * 0.34, R * 0.4, R * 0.86]} scale={[R * 0.36, R * 0.2, 1]} rotation={[0, 0, 0.6]}>
        <circleGeometry args={[1, 24]} />
        <Basic color="#ffffff" opacity={0.32} />
      </mesh>
      {p.kind !== 'moon' && (
        <Face R={R} expr={expr} t={t} talk={p.talk ?? 0} seed={seed} lashes={look.lashes} brows={look.brows} look={p.look} skin={skin} />
      )}
      {p.kind === 'sun' && Array.from({ length: 12 }, (_, k) => {
        const a = (k / 12) * Math.PI * 2 + t * 0.3;
        const len = R * (0.35 + 0.08 * Math.sin(t * 3 + k));
        return (
          <mesh key={k} position={[Math.cos(a) * (R * 1.15 + len / 2), Math.sin(a) * (R * 1.15 + len / 2), -R * 0.2]} rotation={[0, 0, a - Math.PI / 2]}>
            <coneGeometry args={[R * 0.12, len, 3]} />
            <meshBasicMaterial color="#ffd23a" toneMapped={false} />
          </mesh>
        );
      })}
      {expr === 'sad' && p.kind === 'mars' && (
        <group position={[R * 0.36, R * (-0.05 - ((t * 0.5) % 0.45)), R * 1.06]}>
          <mesh scale={[R * 0.05, R * 0.075, 1]}><circleGeometry args={[1, 16]} /><Basic color="#8fe0ff" /></mesh>
          <mesh position={[R * 0.015, R * 0.02, 1]} scale={[R * 0.015, R * 0.02, 1]}><circleGeometry args={[1, 8]} /><Basic color="#ffffff" /></mesh>
        </group>
      )}
    </group>
  );
};

// ---------------------------------------------------------------- Saturn's sparkly rings
export const Rings: React.FC<{ x: number; y: number; R: number; spin: number; tilt?: number; tiltZ?: number; scale?: number }> = ({ x, y, R, spin, tilt = -1.2, tiltZ = -0.2, scale = 1 }) => {
  const cols = ['#fff3c0', '#ffd98a', '#ffc0d0', '#d8c0ff', '#b0d8ff'];
  return (
    <group position={[wx(x), wy(y), 0]} rotation={[tilt, 0, tiltZ]} scale={scale}>
      {cols.map((c, i) => (
        <group key={i} rotation={[0, 0, spin * (1 + i * 0.1) + i]}>
          <mesh>
            <torusGeometry args={[R * (1.35 + i * 0.13), R * 0.035, 12, 140]} />
            <meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.5} roughness={0.3} />
          </mesh>
          {Array.from({ length: 8 }, (_, k) => {
            const a = (k / 8) * Math.PI * 2;
            const tw = 0.5 + 0.5 * Math.sin(spin * 3 + k * 2 + i);
            return (
              <mesh key={k} position={[Math.cos(a) * R * (1.35 + i * 0.13), Math.sin(a) * R * (1.35 + i * 0.13), 0]} scale={R * 0.03 * (0.6 + tw)}>
                <sphereGeometry args={[1, 8, 8]} />
                <meshBasicMaterial color="#ffffff" toneMapped={false} />
              </mesh>
            );
          })}
        </group>
      ))}
    </group>
  );
};

// ---------------------------------------------------------------- Little Rocket
export type RocketState = { x: number; y: number; z?: number; s: number; rot?: number; expr?: Expr; light?: number; flame?: number; talk?: number };
export const Rocket: React.FC<{ r: RocketState; t: number }> = ({ r, t }) => {
  const s = r.s;
  const red = '#ff4b5c';
  const flick = r.light ?? 1;
  return (
    <group position={[wx(r.x), wy(r.y), r.z ?? 50]} rotation={[0, 0, r.rot ?? 0]}>
      <Glow r={s * 0.6} color="#bfe6ff" strength={0.35} />
      <mesh><capsuleGeometry args={[s * 0.42, s * 0.8, 12, 32]} /><meshToonMaterial color="#f6f8ff" gradientMap={toon()} /></mesh>
      <mesh position={[0, s * 0.86, 0]}><coneGeometry args={[s * 0.36, s * 0.42, 32]} /><meshToonMaterial color={red} gradientMap={toon()} /></mesh>
      {[-1, 1].map((k) => (
        <mesh key={k} position={[k * s * 0.42, -s * 0.5, 0]} rotation={[0, 0, k * 0.5]}>
          <boxGeometry args={[s * 0.16, s * 0.42, s * 0.12]} />
          <meshToonMaterial color={red} gradientMap={toon()} />
        </mesh>
      ))}
      <mesh position={[0, s * 0.08, s * 0.4]}><circleGeometry args={[s * 0.3, 32]} /><Basic color="#8fd8ff" /></mesh>
      <group position={[0, s * 0.08, s * 0.02]}>
        <Face R={s * 0.4} expr={r.expr ?? 'happy'} t={t} talk={r.talk ?? 0} seed={9} skin="#8fd8ff" />
      </group>
      <mesh position={[0, s * 1.12, 0]}><sphereGeometry args={[s * 0.07, 12, 12]} /><Basic color={flick > 0.5 ? '#ff3b3b' : '#5a1a1a'} /></mesh>
      {flick > 0.5 && <Glow r={s * 0.12} color="#ff4040" strength={0.9} z={s * 0.1} />}
      {(r.flame ?? 1) > 0 && (
        <group position={[0, -s * 0.9 - s * 0.15 * Math.sin(t * 30), 0]} scale={[1, (r.flame ?? 1) * (0.85 + 0.15 * Math.sin(t * 40)), 1]}>
          <mesh rotation={[0, 0, Math.PI]}><coneGeometry args={[s * 0.2, s * 0.5, 16]} /><Basic color="#ffb23a" /></mesh>
          <Glow r={s * 0.25} color="#ff9a2a" strength={0.8} z={0} />
        </group>
      )}
    </group>
  );
};

// ---------------------------------------------------------------- props
export const Bubble: React.FC<{ x: number; y: number; R: number; t: number; children?: React.ReactNode }> = ({ x, y, R, t, children }) => {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 } },
    vertexShader: 'varying vec3 vN; varying vec3 vP; void main(){ vN = normalize(normalMatrix * normal); vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `varying vec3 vN; varying vec3 vP; uniform float uT; void main(){
      float f = pow(1.0 - clamp(vN.z,0.0,1.0), 1.6);
      vec3 irid = 0.5 + 0.5 * cos(6.2831 * (f * 1.3 + vP.y * 0.004 + uT * 0.1 + vec3(0.0, 0.33, 0.67)));
      gl_FragColor = vec4(mix(vec3(1.0), irid, 0.7), 0.08 + 0.7 * f); }`,
    transparent: true, depthWrite: false,
  }), []);
  mat.uniforms.uT.value = t;
  return (
    <group position={[wx(x), wy(y), 120]}>
      {children}
      <mesh material={mat}><sphereGeometry args={[R, 48, 32]} /></mesh>
      <mesh position={[-R * 0.4, R * 0.42, R]} scale={[R * 0.22, R * 0.12, 1]} rotation={[0, 0, 0.7]}><circleGeometry args={[1, 20]} /><Basic color="#ffffff" opacity={0.85} /></mesh>
      <mesh position={[R * 0.48, -R * 0.4, R]} scale={R * 0.05}><circleGeometry args={[1, 12]} /><Basic color="#ffffff" opacity={0.7} /></mesh>
    </group>
  );
};

const starryTex = () => canvasTex('blanket', 512, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#2a2a7a'); gr.addColorStop(1, '#151548');
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 70; i++) { g.fillStyle = i % 5 ? '#ffe9a0' : '#ffffff'; g.beginPath(); g.arc(rnd(i * 3) * 512, rnd(i * 5) * 512, 2 + rnd(i) * 5, 0, Math.PI * 2); g.fill(); }
  g.strokeStyle = 'rgba(255,255,255,0.15)'; g.lineWidth = 6;
  for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(0, 60 + i * 90); g.bezierCurveTo(170, 30 + i * 90, 340, 100 + i * 90, 512, 60 + i * 90); g.stroke(); }
});
/** Big starry blanket with an eye slit; `open` widens the slit (0..1), `drop` lowers it, `fly` throws it away. */
export const Blanket: React.FC<{ x: number; y: number; R: number; open: number; drop?: number; fly?: number; t: number }> = ({ x, y, R, open, drop = 0, fly = 0, t }) => {
  const geom = useMemo(() => {
    const s = new THREE.Shape();
    const w = 1.55, h = 1.45;
    s.moveTo(-w, -h);
    s.bezierCurveTo(-w * 1.05, h * 0.4, -w * 0.7, h * 1.1, 0, h * 1.1);
    s.bezierCurveTo(w * 0.7, h * 1.1, w * 1.05, h * 0.4, w, -h);
    for (let k = 0; k <= 8; k++) s.lineTo(w - (k / 8) * 2 * w, -h - (k % 2 ? 0.12 : 0));
    const hole = new THREE.Path();
    hole.absellipse(0, 0.12, 0.85, 0.24, 0, Math.PI * 2, false, 0);
    s.holes.push(hole);
    const g = new THREE.ShapeGeometry(s, 32);
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + w) / (2 * w), (uv.getY(i) + h) / (2.2 * h));
    return g;
  }, []);
  const slit = Math.max(0.02, open);
  return (
    <group position={[wx(x) - fly * 900, wy(y) - drop * R * 0.9 + fly * 1200, R * 1.15]} rotation={[0, 0, Math.sin(t * 1.5) * 0.02 + fly * 2.5]}>
      <group scale={[R, R, 1]}>
        <mesh geometry={geom} scale={[1, 1, 1]}>
          <meshBasicMaterial map={starryTex()} toneMapped={false} side={THREE.DoubleSide} />
        </mesh>
        {/* close the slit by drawing blanket bands above and below the eyes */}
        <mesh position={[0, 0.12, 0.5]} scale={[1.8, 0.5 * (1 - slit), 1]}>
          <planeGeometry args={[1, 1]} /><meshBasicMaterial map={starryTex()} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
};

export const Cloud: React.FC<{ x: number; y: number; s: number; rain: number; t: number }> = ({ x, y, s, rain, t }) => {
  const puffs = [[-0.9, 0, 0.55], [-0.35, 0.3, 0.7], [0.3, 0.35, 0.75], [0.85, 0.05, 0.55], [0, -0.1, 0.65]];
  const drops = useMemo(() => new THREE.BufferGeometry(), []);
  const n = 90;
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const fall = ((t * 1.3 + rnd(i * 3)) % 1);
    pos.set([(rnd(i) - 0.5) * s * 2.2, -s * 0.3 - fall * s * 3.4, 30], i * 3);
  }
  drops.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  return (
    <group position={[wx(x), wy(y), 200]}>
      {puffs.map(([px, py, r], k) => (
        <mesh key={k} position={[px * s, py * s, 0]}><sphereGeometry args={[r * s, 32, 24]} /><meshToonMaterial color="#e9ecff" gradientMap={toon()} /></mesh>
      ))}
      <group position={[0, s * 0.05, s * 0.8]}><Face R={s * 0.45} expr="happy" t={t} talk={0} seed={7} skin="#e9ecff" /></group>
      {rain > 0 && (
        <points geometry={drops}>
          <pointsMaterial map={dotTex()} color="#bfe8ff" size={16} sizeAttenuation={false} transparent opacity={rain} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </points>
      )}
    </group>
  );
};

export const Bucket: React.FC<{ x: number; y: number; s: number; tilt: number }> = ({ x, y, s, tilt }) => (
  <group position={[wx(x), wy(y), 260]} rotation={[0, 0, tilt]}>
    <mesh><cylinderGeometry args={[s * 0.5, s * 0.38, s * 0.8, 32, 1, true]} /><meshToonMaterial color="#9fb3d8" gradientMap={toon()} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, s * 0.36, 0]} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[s * 0.48, 32]} /><Basic color="#3d7bff" /></mesh>
    <mesh position={[0, s * 0.3, 0]}><torusGeometry args={[s * 0.5, s * 0.04, 8, 32, Math.PI]} /><meshToonMaterial color="#6b7fa8" gradientMap={toon()} /></mesh>
    <mesh position={[0, 0, s * 0.42]} scale={[s * 0.3, s * 0.18, 1]}><circleGeometry args={[1, 5]} /><Basic color="#3d7bff" /></mesh>
  </group>
);

const HEART = (() => {
  const s = new THREE.Shape();
  s.moveTo(0, -0.9);
  s.bezierCurveTo(-1.6, 0.2, -0.6, 1.4, 0, 0.5);
  s.bezierCurveTo(0.6, 1.4, 1.6, 0.2, 0, -0.9);
  return new THREE.ShapeGeometry(s, 16);
})();
export const Heart: React.FC<{ x: number; y: number; size: number; color?: string; rot?: number; opacity?: number; z?: number }> = ({ x, y, size, color = '#ff5c8a', rot = 0, opacity = 1, z = 300 }) => (
  <group position={[wx(x), wy(y), z]} rotation={[0, 0, rot]} scale={size}>
    <mesh geometry={HEART}><meshBasicMaterial color={color} toneMapped={false} transparent opacity={opacity} /></mesh>
    <mesh geometry={HEART} position={[-0.25, 0.25, 0.1]} scale={0.3}><meshBasicMaterial color="#ffffff" toneMapped={false} transparent opacity={opacity * 0.6} /></mesh>
  </group>
);

export const Confetti: React.FC<{ t: number; amount: number; seed?: number }> = ({ t, amount, seed = 0 }) => {
  const cols = ['#ff5c8a', '#ffd23a', '#5fd17a', '#4ab8ff', '#b07aff', '#ff8a3d'];
  const n = Math.round(90 * amount);
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const f = (t * (0.18 + rnd(i + seed) * 0.12) + rnd(i * 7 + seed)) % 1;
        const x = rnd(i * 3 + seed) * W + Math.sin(t * 2 + i) * 30;
        const y = -60 + f * (H + 120);
        return (
          <mesh key={i} position={[wx(x), wy(y), 500]} rotation={[t * 3 + i, t * 2 + i * 0.5, t * 4 + i]}>
            <planeGeometry args={[18, 28]} />
            <meshBasicMaterial color={cols[i % cols.length]} toneMapped={false} side={THREE.DoubleSide} />
          </mesh>
        );
      })}
    </group>
  );
};

export type Burst = { x: number; y: number; age: number; color: string; count?: number; seed?: number; spread?: number; size?: number; gravity?: number };
export const BurstFx: React.FC<{ b: Burst }> = ({ b }) => {
  const geom = useMemo(() => new THREE.BufferGeometry(), []);
  const n = b.count ?? 40;
  const life = 1.4;
  const pos = new Float32Array(n * 3);
  for (let k = 0; k < n; k++) {
    const a = rnd((b.seed ?? 1) + k) * Math.PI * 2;
    const sp = (0.35 + rnd((b.seed ?? 1) + k * 7) * 0.65) * (b.spread ?? 220);
    const d = 1 - Math.exp(-b.age * 3.2);
    pos.set([wx(b.x + Math.cos(a) * sp * d), wy(b.y + Math.sin(a) * sp * d + (b.gravity ?? 40) * b.age * b.age * 3), 420], k * 3);
  }
  geom.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  if (b.age < 0 || b.age > life) return null;
  return (
    <points geometry={geom}>
      <pointsMaterial map={dotTex()} color={b.color} size={(b.size ?? 18) * (1 - b.age / life) + 3} sizeAttenuation={false} transparent opacity={1 - b.age / life} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </points>
  );
};

// ---------------------------------------------------------------- sky and camera
export type SkyState = { c0: string; c1: string; c2: string; dim?: number; lightsOut?: number; warm?: number; rainbow?: number };
const nebulaFrag = `
  varying vec2 vUv; uniform float uTime; uniform vec3 c0; uniform vec3 c1; uniform vec3 c2; uniform float uDim; uniform float uWarm; uniform vec2 uCam;
  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
  float noise(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.0-2.0*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),u.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x), u.y); }
  float fbm(vec2 p){ float v=0.0, a=0.5; for(int i=0;i<6;i++){ v+=a*noise(p); p*=2.03; a*=0.5; } return v; }
  void main(){
    vec2 p = vUv * vec2(1.0, 1.777) * 2.0 + uCam * 0.0004;
    float t = uTime * 0.03;
    float n1 = fbm(p + vec2(t, -t * 0.6) + fbm(p * 0.7 - t) * 0.8);
    float n2 = fbm(p * 1.7 - vec2(t * 0.7, t * 0.4) + 3.1);
    vec3 col = mix(c0, c1, smoothstep(0.3, 0.85, n1));
    col += c2 * pow(smoothstep(0.4, 0.95, n2 * n1 * 1.6), 2.0) * 0.9;
    col = mix(col, vec3(1.0, 0.45, 0.25) * (0.4 + n1 * 0.6), uWarm * 0.55);
    float vig = smoothstep(1.2, 0.3, distance(vUv, vec2(0.5)));
    gl_FragColor = vec4(col * (0.6 + 0.4 * vig) * (1.0 - uDim * 0.8), 1.0);
  }`;
const starVert = `attribute float aSize; attribute float aPhase; uniform float uTime; uniform float uOut; varying float vA;
  void main(){ float on = step(uOut, aPhase * 0.98 + 0.01);
    vA = on * (0.45 + 0.55 * sin(uTime * (0.8 + aPhase * 0.3) + aPhase * 6.28));
    gl_PointSize = aSize * (0.7 + 0.3 * vA); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const starFrag = `varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vec3(1.0, 0.97, 0.9), smoothstep(0.5, 0.0, d) * vA); }`;

export const Sky: React.FC<{ sky: SkyState; t: number; cam: { x: number; y: number; zoom: number } }> = ({ sky, t, cam }) => {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: nebulaFrag,
    uniforms: { uTime: { value: 0 }, c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() }, uDim: { value: 0 }, uWarm: { value: 0 }, uCam: { value: new THREE.Vector2() } },
    depthWrite: false,
  }), []);
  mat.uniforms.uTime.value = t;
  (mat.uniforms.c0.value as THREE.Color).set(sky.c0);
  (mat.uniforms.c1.value as THREE.Color).set(sky.c1);
  (mat.uniforms.c2.value as THREE.Color).set(sky.c2);
  mat.uniforms.uDim.value = sky.dim ?? 0;
  mat.uniforms.uWarm.value = sky.warm ?? 0;
  (mat.uniforms.uCam.value as THREE.Vector2).set(cam.x, cam.y);
  const stars = useMemo(() => {
    const n = 520;
    const g = new THREE.BufferGeometry();
    const p = new Float32Array(n * 3), s = new Float32Array(n), ph = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      p.set([(rnd(i * 2.1) - 0.5) * W * 1.6, (rnd(i * 3.7) - 0.5) * H * 1.6, -1500], i * 3);
      s[i] = 2.5 + Math.pow(rnd(i * 5.3), 3) * 10;
      ph[i] = rnd(i * 7.9);
    }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    g.setAttribute('aSize', new THREE.BufferAttribute(s, 1));
    g.setAttribute('aPhase', new THREE.BufferAttribute(ph, 1));
    return g;
  }, []);
  const starMat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: starVert, fragmentShader: starFrag, uniforms: { uTime: { value: 0 }, uOut: { value: 0 } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }), []);
  starMat.uniforms.uTime.value = t;
  starMat.uniforms.uOut.value = sky.lightsOut ?? 0;
  const k = 1 / cam.zoom;
  const cx = wx(cam.x), cy = wy(cam.y);
  return (
    <>
      <mesh position={[cx, cy, -2000]} scale={[k, k, 1]} material={mat}><planeGeometry args={[W, H]} /></mesh>
      <group position={[cx * 0.85, cy * 0.85, 0]} scale={[Math.max(1, k), Math.max(1, k), 1]}><points geometry={stars} material={starMat} /></group>
      {(sky.rainbow ?? 0) > 0 && (
        <group position={[cx, cy - 80, -1200]}>
          {['#ff5c5c', '#ff9a3d', '#ffe03d', '#5fd17a', '#4ab8ff', '#9a7aff'].map((c, i) => (
            <mesh key={i}>
              <torusGeometry args={[620 - i * 34, 16, 8, 96, Math.PI]} />
              <meshBasicMaterial color={c} toneMapped={false} transparent opacity={(sky.rainbow ?? 0) * 0.55} depthWrite={false} />
            </mesh>
          ))}
        </group>
      )}
    </>
  );
};

/** Moves the orthographic camera: (x, y) in video pixels is the view centre, zoom 1 = whole frame. */
export const CameraRig: React.FC<{ x: number; y: number; zoom: number }> = ({ x, y, zoom }) => {
  const camera = useThree((s) => s.camera) as THREE.OrthographicCamera;
  useLayoutEffect(() => {
    camera.position.set(wx(x), wy(y), 3000);
    camera.zoom = zoom;
    camera.updateProjectionMatrix();
  });
  return null;
};
