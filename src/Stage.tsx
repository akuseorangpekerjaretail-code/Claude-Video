// Everything on screen is built in three.js: nebula sky, stars, planets with cartoon faces,
// Little Comet, Saturn's rings and particles. Remotion renders it frame by frame.
import { ThreeCanvas } from '@remotion/three';
import React, { useMemo } from 'react';
import { useVideoConfig } from 'remotion';
import * as THREE from 'three';
import { COMET_HEAD } from './choreo';
import { rnd, talkPulse } from './timeline';

// Screen space: x 0..1920 left→right, y 0..1080 top→bottom, z toward the viewer (px).
// `sprite` names a character + expression, e.g. 'saturn_happy', 'mars_sneeze', 'comet_sorry'.
export type ActorState = {
  sprite: string; x: number; y: number; z?: number; h: number;
  rot?: number; sx?: number; sy?: number; flip?: boolean; opacity?: number;
};
export type RingState = {
  x: number; y: number; z?: number; r: number; tube: number; color: string;
  tilt: number; tiltZ: number; spin: number; scale: number;
};
export type Burst = { x: number; y: number; age: number; color: string; count: number; seed: number; spread: number; size: number };
export type TrailPoint = { x: number; y: number; age: number };
export type StageState = { actors: ActorState[]; rings: RingState[]; bursts?: Burst[]; trail?: TrailPoint[] };

const toX = (x: number) => x - 960;
const toY = (y: number) => 540 - y;

// ---------------------------------------------------------------- textures (procedural, cached)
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

const dotTexture = () =>
  canvasTex('dot', 64, 64, (g) => {
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.35, 'rgba(255,255,255,0.75)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
  }, false);

const toonGradient = () => {
  const k = 'toon';
  if (cache.has(k)) return cache.get(k)!;
  const data = new Uint8Array([90, 160, 225, 255]);
  const t = new THREE.DataTexture(data, 4, 1, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  cache.set(k, t);
  return t;
};

function stripes(g: CanvasRenderingContext2D, w: number, h: number, cols: string[], wobble: number, seed: number) {
  const n = cols.length * 2;
  for (let i = 0; i < n; i++) {
    g.fillStyle = cols[i % cols.length];
    g.beginPath();
    const y0 = (i / n) * h;
    const y1 = ((i + 1) / n) * h + 2;
    g.moveTo(0, y0);
    for (let x = 0; x <= w; x += 8) g.lineTo(x, y0 + Math.sin(x / w * Math.PI * 6 + i + seed) * wobble);
    for (let x = w; x >= 0; x -= 8) g.lineTo(x, y1 + Math.sin(x / w * Math.PI * 6 + i + 1 + seed) * wobble);
    g.fill();
  }
}

// Sphere UV: u = 0.25 faces the camera when rotation.y = 0.
const PLANET_TEX: Record<string, () => THREE.Texture> = {
  saturn: () => canvasTex('saturn', 512, 256, (g) => stripes(g, 512, 256, ['#fff0bd', '#f9d98c', '#f6cf7a', '#efbd66', '#fae6a8'], 5, 1)),
  jupiter: () => canvasTex('jupiter', 512, 256, (g) => {
    stripes(g, 512, 256, ['#f5e6cc', '#dcb68e', '#c98f5c', '#efd6b0', '#b97a4c', '#f1dcc0', '#d9a878'], 7, 3);
    const cx = 0.40 * 512, cy = 0.74 * 256;
    for (let r = 34; r > 0; r -= 6) {
      g.fillStyle = r % 12 === 4 ? '#e07a52' : '#c4452f';
      g.beginPath();
      g.ellipse(cx, cy, r * 1.5, r * 0.85, 0, 0, Math.PI * 2);
      g.fill();
    }
  }),
  mars: () => canvasTex('mars', 512, 256, (g) => {
    g.fillStyle = '#d9633c';
    g.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 70; i++) {
      g.fillStyle = `rgba(${150 + rnd(i) * 60},${50 + rnd(i * 3) * 30},30,${0.25 + rnd(i * 5) * 0.4})`;
      g.beginPath();
      g.arc(rnd(i * 7) * 512, rnd(i * 11) * 256, 4 + rnd(i * 13) * 16, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = '#fff1e6';
    g.fillRect(0, 0, 512, 10);
  }),
  earth: () => canvasTex('earth', 512, 256, (g) => {
    g.fillStyle = '#2f86d8';
    g.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 9; i++) {
      g.fillStyle = i % 3 ? '#4fb867' : '#62c873';
      const cx = rnd(i * 17) * 512, cy = 50 + rnd(i * 19) * 150;
      for (let k = 0; k < 7; k++) {
        g.beginPath();
        g.arc(cx + (rnd(i * 31 + k) - 0.5) * 70, cy + (rnd(i * 37 + k) - 0.5) * 40, 14 + rnd(i + k) * 22, 0, Math.PI * 2);
        g.fill();
      }
    }
    g.fillStyle = '#f4fbff';
    g.fillRect(0, 0, 512, 14);
    g.fillRect(0, 242, 512, 14);
  }),
  comet: () => canvasTex('comet', 256, 128, (g) => {
    const grad = g.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0, '#f2fbff');
    grad.addColorStop(1, '#bfe3ff');
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 128);
  }),
};
const cloudTex = () => canvasTex('clouds', 512, 256, (g) => {
  for (let i = 0; i < 40; i++) {
    g.fillStyle = 'rgba(255,255,255,0.85)';
    g.beginPath();
    g.ellipse(rnd(i * 23) * 512, 30 + rnd(i * 29) * 200, 18 + rnd(i) * 30, 7 + rnd(i * 2) * 8, 0, 0, Math.PI * 2);
    g.fill();
  }
});

// ---------------------------------------------------------------- characters
type Look = { body: string; glow: string; arms: string; spinSpeed: number; spin0: number; brows?: boolean };
const LOOK: Record<string, Look> = {
  saturn: { body: '#f7d07a', glow: '#ffd98a', arms: '#f0bd5e', spinSpeed: 0.5, spin0: 0 },
  mars: { body: '#d9633c', glow: '#ff9a6a', arms: '#c4512e', spinSpeed: 0.35, spin0: 0 },
  jupiter: { body: '#e0b88c', glow: '#ffd9b0', arms: '#c99a6a', spinSpeed: 0, spin0: 0, brows: true },
  earth: { body: '#2f86d8', glow: '#8fd3ff', arms: '#4fb867', spinSpeed: 0.3, spin0: 0 },
  comet: { body: '#dff1ff', glow: '#9fd0ff', arms: '#cfe8ff', spinSpeed: 0, spin0: 0 },
};
const SPEAKER: Record<string, string> = { saturn: 'saturn', mars: 'mars', jupiter: 'jupiter', earth: 'earth', comet: 'comet' };
const INK = '#3b2353';

const Basic: React.FC<{ color: string; opacity?: number }> = ({ color, opacity = 1 }) => (
  <meshBasicMaterial color={color} toneMapped={false} transparent={opacity < 1} opacity={opacity} />
);

/** Cartoon face: eyes, pupils, highlights, cheeks, mouth, brows, tear. All flat shapes on the front of the sphere. */
const Face: React.FC<{ R: number; expr: string; t: number; talk: number; seed: number; brows?: boolean }> = ({ R, expr, t, talk, seed, brows }) => {
  const z = R * 1.02;
  // deterministic blink every ~3.5 s, offset per character
  const cyc = (t + seed * 1.7) % 3.6;
  const blink = cyc < 0.13 ? Math.sin((cyc / 0.13) * Math.PI) : 0;
  const closed = expr === 'sneeze';
  const eyeOpen = closed ? 0 : (expr === 'sad' ? 0.62 : 1) * (1 - 0.92 * blink);
  const eyeR = R * (expr === 'surprised' ? 0.2 : 0.165);
  const look = expr === 'shy' ? -0.45 : expr === 'sad' ? -0.25 : 0;
  const eyes = [-1, 1].map((s) => {
    const ex = s * R * 0.34;
    const ey = R * 0.1;
    return (
      <group key={s} position={[ex, ey, z]}>
        {closed ? (
          <mesh rotation={[0, 0, s * 0.5]}>
            <torusGeometry args={[eyeR * 0.8, R * 0.03, 6, 20, Math.PI]} />
            <Basic color={INK} />
          </mesh>
        ) : (
          <group scale={[1, Math.max(0.06, eyeOpen), 1]}>
            <mesh><circleGeometry args={[eyeR, 32]} /><Basic color="#ffffff" /></mesh>
            <mesh position={[0, eyeR * look * 0.6, 1]}><circleGeometry args={[eyeR * 0.62, 32]} /><Basic color={INK} /></mesh>
            <mesh position={[eyeR * 0.25, eyeR * (0.3 + look * 0.4), 2]}><circleGeometry args={[eyeR * 0.22, 16]} /><Basic color="#ffffff" /></mesh>
          </group>
        )}
        {(brows || expr === 'sad' || expr === 'surprised') && (
          <mesh position={[0, eyeR * (expr === 'surprised' ? 1.75 : 1.45), 3]} rotation={[0, 0, Math.PI / 2 + (expr === 'sad' ? s * 0.35 : -s * 0.12)]}>
            <capsuleGeometry args={[R * (brows ? 0.04 : 0.025), eyeR * 1.1, 4, 8]} />
            <Basic color={brows ? '#7a4a2a' : INK} />
          </mesh>
        )}
      </group>
    );
  });
  // mouth
  const my = -R * 0.24;
  let mouth: React.ReactNode;
  if (expr === 'surprised' || expr === 'sneeze') {
    const big = expr === 'sneeze' ? 1.5 : 1;
    mouth = <mesh position={[0, my - R * 0.03, z]} scale={[R * 0.1 * big, R * 0.13 * big * (1 + talk * 0.3), 1]}><circleGeometry args={[1, 32]} /><Basic color={INK} /></mesh>;
  } else {
    const frown = expr === 'sad';
    mouth = (
      <group position={[0, my + (frown ? -R * 0.08 : 0), z]}>
        <mesh rotation={[0, 0, frown ? 0 : Math.PI]}>
          <torusGeometry args={[R * (expr === 'shy' ? 0.12 : 0.2), R * 0.032, 8, 28, Math.PI]} />
          <Basic color={INK} />
        </mesh>
        {talk > 0.02 && !frown && (
          <mesh position={[0, -R * 0.06, 1]} scale={[R * 0.15, R * 0.12 * talk, 1]}>
            <circleGeometry args={[1, 28, Math.PI, Math.PI]} />
            <Basic color="#7a2f4a" />
          </mesh>
        )}
      </group>
    );
  }
  const blush = expr === 'shy' ? 0.85 : 0.55;
  return (
    <group>
      {eyes}
      {mouth}
      {[-1, 1].map((s) => (
        <mesh key={`c${s}`} position={[s * R * 0.55, -R * 0.12, z - 1]} scale={[R * 0.12, R * 0.08, 1]}>
          <circleGeometry args={[1, 24]} />
          <Basic color="#ff8fa0" opacity={blush} />
        </mesh>
      ))}
      {expr === 'sad' && (
        <mesh position={[R * 0.36, R * (-0.1 - ((t * 0.6) % 0.4)), z + 2]} scale={[R * 0.045, R * 0.07, 1]}>
          <circleGeometry args={[1, 16]} />
          <Basic color="#7fd0ff" />
        </mesh>
      )}
    </group>
  );
};

const Glow: React.FC<{ R: number; color: string; strength?: number }> = ({ R, color, strength = 0.45 }) => (
  <mesh position={[0, 0, -R * 1.2]} scale={[R * 3.2, R * 3.2, 1]}>
    <planeGeometry args={[1, 1]} />
    <meshBasicMaterial map={dotTexture()} color={color} transparent opacity={strength} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
  </mesh>
);

const Arms: React.FC<{ R: number; color: string; t: number; wave: number; up?: boolean }> = ({ R, color, t, wave, up }) => (
  <>
    {[-1, 1].map((s) => {
      const ang = s * (up ? 2.3 : 0.9) + s * Math.sin(t * 7 + s) * 0.35 * wave;
      return (
        <group key={s} position={[s * R * 0.92, -R * 0.12, R * 0.1]} rotation={[0, 0, ang]}>
          <mesh position={[0, -R * 0.2, 0]}>
            <capsuleGeometry args={[R * 0.075, R * 0.25, 6, 12]} />
            <meshToonMaterial color={color} gradientMap={toonGradient()} />
          </mesh>
        </group>
      );
    })}
  </>
);

const EXPR: Record<string, string> = {
  saturn_happy: 'happy', saturn_surprised: 'surprised', saturn_sad: 'sad', mars: 'happy', mars_sneeze: 'sneeze',
  jupiter: 'happy', earth: 'happy', comet: 'happy', comet_sorry: 'shy',
};

const Planet: React.FC<{ a: ActorState; t: number; seed: number }> = ({ a, t, seed }) => {
  const kind = a.sprite.split('_')[0];
  const expr = EXPR[a.sprite] ?? 'happy';
  const look = LOOK[kind];
  const R = a.h * 0.42;
  const talk = talkPulse(t, SPEAKER[kind]);
  const spinY = kind === 'jupiter' ? 0.12 * Math.sin(t * 0.35) : t * look.spinSpeed;
  return (
    <group position={[toX(a.x), toY(a.y), a.z ?? 0]} rotation={[0, 0, a.rot ?? 0]} scale={[(a.sx ?? 1) * (a.flip ? -1 : 1), a.sy ?? 1, 1]}>
      <Glow R={R} color={look.glow} />
      <Arms R={R} color={look.arms} t={t} wave={Math.max(talk, expr === 'surprised' ? 0.6 : 0)} up={expr === 'surprised'} />
      <mesh rotation={[0.18, spinY, 0]}>
        <sphereGeometry args={[R, 64, 48]} />
        <meshToonMaterial map={PLANET_TEX[kind]()} gradientMap={toonGradient()} />
      </mesh>
      {kind === 'earth' && (
        <mesh rotation={[0.18, t * 0.45, 0]}>
          <sphereGeometry args={[R * 1.03, 48, 32]} />
          <meshToonMaterial map={cloudTex()} transparent gradientMap={toonGradient()} depthWrite={false} />
        </mesh>
      )}
      {/* soft rim light, like a picture-book highlight */}
      <mesh position={[-R * 0.32, R * 0.36, R * 0.8]} scale={[R * 0.5, R * 0.32, 1]} rotation={[0, 0, 0.6]}>
        <circleGeometry args={[1, 24]} />
        <Basic color="#ffffff" opacity={0.18} />
      </mesh>
      <group scale={[a.flip ? -1 : 1, 1, 1]}>
        <Face R={R} expr={expr} t={t} talk={talk} seed={seed} brows={look.brows} />
      </group>
    </group>
  );
};

const STAR_SHAPE = (() => {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 0.45 : 1;
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    else s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  return s;
})();

const Comet: React.FC<{ a: ActorState; t: number }> = ({ a, t }) => {
  const expr = EXPR[a.sprite] ?? 'happy';
  const dir = a.flip ? -1 : 1;
  const hx = toX(a.x) + dir * COMET_HEAD.dx * a.h;
  const hy = toY(a.y) - COMET_HEAD.dy * a.h;
  const R = a.h * 0.27;
  const talk = talkPulse(t, 'comet');
  const L = a.h * 1.05;
  const N = 170;
  // flowing stardust tail behind the head
  const tail = useMemo(() => new THREE.BufferGeometry(), []);
  const pos = new Float32Array(N * 3);
  const col = new Float32Array(N * 3);
  const c1 = new THREE.Color('#c9b6ff'), c2 = new THREE.Color('#ffe08a'), c3 = new THREE.Color('#9fd8ff');
  for (let i = 0; i < N; i++) {
    const s = (i / N + t * 0.9 + rnd(i) * 0.05) % 1;
    const spread = R * (0.5 + s * 1.1);
    pos.set([
      -dir * (R * 0.4 + s * L),
      Math.sin(s * 7 - t * 6 + i) * R * 0.25 * s + (rnd(i * 3) - 0.5) * spread,
      -R * 0.6 + (rnd(i * 5) - 0.5) * 20,
    ], i * 3);
    const c = (i % 3 === 0 ? c2 : i % 3 === 1 ? c1 : c3).clone().multiplyScalar(0.55 * (1 - s * 0.7));
    col.set([c.r, c.g, c.b], i * 3);
  }
  tail.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  tail.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return (
    <group position={[hx, hy, a.z ?? 0]} rotation={[0, 0, a.rot ?? 0]} scale={[a.sx ?? 1, a.sy ?? 1, 1]}>
      {/* long soft glow behind the head */}
      <mesh position={[-dir * L * 0.45, 0, -R]} scale={[L * 1.2, R * 2.2, 1]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={dotTexture()} color="#b9a6ff" transparent opacity={0.32} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
      <points geometry={tail}>
        <pointsMaterial map={dotTexture()} vertexColors size={R * 0.5} sizeAttenuation={false} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </points>
      <Glow R={R} color="#9fd0ff" strength={0.7} />
      <mesh>
        <sphereGeometry args={[R, 48, 32]} />
        <meshToonMaterial map={PLANET_TEX.comet()} gradientMap={toonGradient()} emissive="#a8d4ff" emissiveIntensity={0.45} />
      </mesh>
      {/* star hair clip */}
      <mesh position={[R * 0.35, R * 0.85, R * 0.4]} scale={R * 0.28} rotation={[0, 0, Math.sin(t * 3) * 0.2]}>
        <shapeGeometry args={[STAR_SHAPE]} />
        <Basic color="#ffd36e" />
      </mesh>
      <Face R={R} expr={expr} t={t} talk={talk} seed={4} />
    </group>
  );
};

// ---------------------------------------------------------------- rings and particles
const Ring: React.FC<{ g: RingState; i: number }> = ({ g, i }) => {
  const color = useMemo(() => new THREE.Color(g.color), [g.color]);
  const beads = 9;
  if (g.scale <= 0.001) return null;
  return (
    <group position={[toX(g.x), toY(g.y), g.z ?? 0]} rotation={[g.tilt, 0, g.tiltZ]} scale={g.scale}>
      <group rotation={[0, 0, g.spin]}>
        <mesh>
          <torusGeometry args={[g.r, g.tube, 18, 160]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.45} roughness={0.35} metalness={0.15} />
        </mesh>
        {Array.from({ length: beads }, (_, k) => {
          const a = (k / beads) * Math.PI * 2 + i * 0.7;
          return (
            <mesh key={k} position={[Math.cos(a) * g.r, Math.sin(a) * g.r, 0]}>
              <sphereGeometry args={[g.tube * 0.9, 10, 10]} />
              <meshBasicMaterial color="#fffaf0" toneMapped={false} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
};

const Points: React.FC<{ pts: { x: number; y: number; z: number; s: number; o: number }[]; color: string }> = ({ pts, color }) => {
  const geom = useMemo(() => new THREE.BufferGeometry(), []);
  const pos = new Float32Array(pts.length * 3);
  pts.forEach((p, k) => pos.set([toX(p.x), toY(p.y), p.z], k * 3));
  geom.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const avgO = pts.length ? pts.reduce((s, p) => s + p.o, 0) / pts.length : 0;
  const avgS = pts.length ? pts.reduce((s, p) => s + p.s, 0) / pts.length : 1;
  return (
    <points geometry={geom} renderOrder={50}>
      <pointsMaterial map={dotTexture()} color={color} size={avgS} sizeAttenuation={false} transparent opacity={avgO} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </points>
  );
};

const burstPoints = (b: Burst) =>
  Array.from({ length: b.count }, (_, k) => {
    const ang = rnd(b.seed + k) * Math.PI * 2;
    const speed = (0.35 + rnd(b.seed + k * 7) * 0.65) * b.spread;
    const d = 1 - Math.exp(-b.age * 3.2);
    return {
      x: b.x + Math.cos(ang) * speed * d,
      y: b.y + Math.sin(ang) * speed * d * 0.8 + b.age * 30,
      z: 400,
      s: b.size * (1 - Math.min(1, b.age / 1.6)) + 2,
      o: Math.max(0, 1 - b.age / 1.6),
    };
  });

// ---------------------------------------------------------------- sky: nebula shader + twinkling stars
export type Sky = { c0: string; c1: string; c2: string; sun?: [number, number]; moon?: [number, number]; sparkle?: number };
export const SKIES: Record<string, Sky> = {
  s1: { c0: '#0b0628', c1: '#3d2490', c2: '#b04fc0' },
  s2: { c0: '#2a1650', c1: '#b47ad0', c2: '#ffb48a', sun: [140, 330] },
  s3: { c0: '#1e0a16', c1: '#8a3a26', c2: '#e88a4a' },
  s4: { c0: '#1c1028', c1: '#8a6a4a', c2: '#e8cfa0' },
  s5: { c0: '#06142e', c1: '#1f5f9a', c2: '#2ab8a8', moon: [1700, 170] },
  s6: { c0: '#1a0c3e', c1: '#7a3aa0', c2: '#f08ac8', sparkle: 1 },
  s7: { c0: '#1a0c3e', c1: '#6a3aa8', c2: '#f0b860', sparkle: 1 },
  s8: { c0: '#0b0628', c1: '#3d2490', c2: '#5fc0e0', sparkle: 0.6 },
};

const nebulaShader = {
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `
    varying vec2 vUv; uniform float uTime; uniform vec3 c0; uniform vec3 c1; uniform vec3 c2; uniform vec2 uSun; uniform float uSunOn;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
    float noise(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.0-2.0*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),u.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x), u.y); }
    float fbm(vec2 p){ float v=0.0, a=0.5; for(int i=0;i<6;i++){ v+=a*noise(p); p*=2.03; a*=0.5; } return v; }
    void main(){
      vec2 p = vUv * vec2(1.777, 1.0) * 2.2;
      float t = uTime * 0.025;
      float n1 = fbm(p + vec2(t, -t * 0.6) + fbm(p * 0.7 - t) * 0.8);
      float n2 = fbm(p * 1.7 - vec2(t * 0.7, t * 0.4) + 3.1);
      vec3 col = mix(c0, c1, smoothstep(0.35, 0.85, n1));
      col += c2 * pow(smoothstep(0.45, 0.95, n2 * n1 * 1.6), 2.0) * 0.9;
      vec2 sp = vec2(uSun.x / 1920.0, 1.0 - uSun.y / 1080.0);
      float d = distance(vUv * vec2(1.777, 1.0), sp * vec2(1.777, 1.0));
      col += uSunOn * vec3(1.0, 0.78, 0.45) * (0.9 * exp(-d * 4.0) + 0.5 * exp(-d * 1.2));
      float vig = smoothstep(1.25, 0.35, distance(vUv, vec2(0.5)));
      gl_FragColor = vec4(col * (0.55 + 0.45 * vig), 1.0);
    }`,
};

const starShader = {
  vertexShader: `attribute float aSize; attribute float aPhase; uniform float uTime; varying float vA;
    void main(){ vA = 0.45 + 0.55 * sin(uTime * (0.8 + aPhase * 0.25) + aPhase * 6.28);
      gl_PointSize = aSize * (0.7 + 0.3 * vA); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `varying float vA; void main(){ float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d); gl_FragColor = vec4(vec3(1.0), a * vA); }`,
};

const SkyLayer: React.FC<{ sky: Sky; t: number }> = ({ sky, t }) => {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    ...nebulaShader,
    uniforms: {
      uTime: { value: 0 }, c0: { value: new THREE.Color(sky.c0) }, c1: { value: new THREE.Color(sky.c1) },
      c2: { value: new THREE.Color(sky.c2) }, uSun: { value: new THREE.Vector2(...(sky.sun ?? [0, 0])) }, uSunOn: { value: sky.sun ? 1 : 0 },
    },
    depthWrite: false,
  }), [sky]);
  mat.uniforms.uTime.value = t;
  const stars = useMemo(() => {
    const n = 420;
    const g = new THREE.BufferGeometry();
    const p = new Float32Array(n * 3), s = new Float32Array(n), ph = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      p.set([(rnd(i * 2.1) - 0.5) * 1920, (rnd(i * 3.7) - 0.5) * 1080, -1200], i * 3);
      s[i] = 2 + Math.pow(rnd(i * 5.3), 3) * 9;
      ph[i] = rnd(i * 7.9);
    }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    g.setAttribute('aSize', new THREE.BufferAttribute(s, 1));
    g.setAttribute('aPhase', new THREE.BufferAttribute(ph, 1));
    return g;
  }, []);
  const starMat = useMemo(() => new THREE.ShaderMaterial({
    ...starShader, uniforms: { uTime: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }), []);
  starMat.uniforms.uTime.value = t;
  return (
    <>
      <mesh position={[0, 0, -1500]} material={mat}><planeGeometry args={[1920, 1080]} /></mesh>
      <points geometry={stars} material={starMat} />
      {sky.sun && (
        <mesh position={[toX(sky.sun[0]), toY(sky.sun[1]), -1100]}>
          <circleGeometry args={[95, 48]} />
          <Basic color="#ffe6a0" />
        </mesh>
      )}
      {sky.moon && (
        <group position={[toX(sky.moon[0]), toY(sky.moon[1]), -1100]}>
          <Glow R={60} color="#cfe0ff" strength={0.4} />
          <mesh>
            <sphereGeometry args={[60, 32, 24]} />
            <meshToonMaterial color="#d9dde8" gradientMap={toonGradient()} />
          </mesh>
        </group>
      )}
    </>
  );
};

// ---------------------------------------------------------------- stage
export const Stage: React.FC<{ state: StageState; t: number; sky: Sky }> = ({ state, t, sky }) => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas
      width={width}
      height={height}
      orthographic
      camera={{ position: [0, 0, 2000], near: 1, far: 5000, zoom: 1 }}
      gl={{ antialias: true, preserveDrawingBuffer: true }}
      style={{ position: 'absolute', inset: 0 }}
    >
      <ambientLight intensity={1.1} />
      <directionalLight position={[-600, 700, 900]} intensity={2.2} />
      <SkyLayer sky={sky} t={t} />
      {state.actors.map((a, k) =>
        a.sprite.startsWith('comet')
          ? <Comet key={`c${k}`} a={a} t={t} />
          : <Planet key={`${a.sprite.split('_')[0]}${k}`} a={a} t={t} seed={k + 1} />,
      )}
      {state.rings.map((g, k) => <Ring key={k} g={g} i={k} />)}
      {state.trail && state.trail.length > 0 && (
        <Points
          color="#cfe6ff"
          pts={state.trail.map((p, k) => ({
            x: p.x + (rnd(k * 3.1) - 0.5) * 40 * p.age,
            y: p.y + (rnd(k * 5.7) - 0.5) * 60 * p.age,
            z: 300, s: 14 * Math.max(0.2, 1 - p.age), o: Math.max(0, 1 - p.age),
          }))}
        />
      )}
      {(state.bursts ?? []).filter((b) => b.age >= 0 && b.age < 1.6).map((b, k) => (
        <Points key={k} color={b.color} pts={burstPoints(b)} />
      ))}
    </ThreeCanvas>
  );
};
