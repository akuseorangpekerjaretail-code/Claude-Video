// three.js depth layer for "Moon Phases Song": twinkling parallax starfield, soft nebula clouds,
// and sparkle bursts, rendered frame-by-frame through @remotion/three.
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import React, { useLayoutEffect, useMemo } from 'react';
import * as THREE from 'three';
import { rnd } from './timeline';

export type Burst = { t0: number; x: number; y: number; color?: string; n?: number; speed?: number };

const W = 1920;
const H = 1080;

const starVert = `
attribute float phase; attribute float size; uniform float time; uniform float dim; varying float vA;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  float tw = 0.55 + 0.45 * sin(time * (1.2 + phase * 2.0) + phase * 40.0);
  vA = tw * dim;
  gl_PointSize = size * (0.7 + 0.5 * tw) * (900.0 / -mv.z);
  gl_Position = projectionMatrix * mv;
}`;
const starFrag = `
uniform vec3 color; varying float vA;
void main() {
  vec2 p = gl_PointCoord - 0.5; float d = length(p);
  float core = smoothstep(0.5, 0.0, d);
  float cross = max(smoothstep(0.06, 0.0, abs(p.x)) , smoothstep(0.06, 0.0, abs(p.y))) * smoothstep(0.5, 0.1, d);
  gl_FragColor = vec4(color, (core * core + cross * 0.6) * vA);
}`;

const Layer: React.FC<{ n: number; z: number; spread: number; size: number; seed: number; t: number; dim: number; color: string }> = ({ n, z, spread, size, seed, t, dim, color }) => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(n * 3), ph = new Float32Array(n), sz = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (rnd(i * 3 + seed) - 0.5) * spread * 1.9;
      pos[i * 3 + 1] = (rnd(i * 5 + seed * 2) - 0.5) * spread * 1.1;
      pos[i * 3 + 2] = z + (rnd(i * 7 + seed) - 0.5) * 120;
      ph[i] = rnd(i * 11 + seed);
      sz[i] = size * (0.5 + rnd(i * 13 + seed) * (rnd(i + seed) > 0.93 ? 2.6 : 1));
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('phase', new THREE.BufferAttribute(ph, 1));
    g.setAttribute('size', new THREE.BufferAttribute(sz, 1));
    return g;
  }, [n, z, spread, size, seed]);
  const mat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: starVert, fragmentShader: starFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { time: { value: 0 }, dim: { value: 1 }, color: { value: new THREE.Color(color) } },
  }), [color]);
  mat.uniforms.time.value = t;
  mat.uniforms.dim.value = dim;
  return <points geometry={geo} material={mat} />;
};

const softTex = (() => {
  let tex: THREE.Texture | null = null;
  return () => {
    if (tex) return tex;
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d')!;
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.4, 'rgba(255,255,255,0.45)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
    tex = new THREE.CanvasTexture(c);
    return tex;
  };
})();

const Nebula: React.FC<{ t: number; dim: number }> = ({ t, dim }) => {
  const blobs = [
    { x: -700, y: 300, z: -1500, s: 1500, c: '#b05cff' }, { x: 650, y: -250, z: -1700, s: 1700, c: '#4a7dff' },
    { x: 100, y: 420, z: -1900, s: 1400, c: '#ff6ec7' }, { x: -300, y: -380, z: -1600, s: 1300, c: '#5ad1ff' },
    { x: 900, y: 380, z: -1400, s: 1000, c: '#8f6bff' },
  ];
  return (
    <>
      {blobs.map((b, k) => (
        <sprite key={k} position={[b.x + Math.sin(t * 0.07 + k) * 60, b.y + Math.cos(t * 0.05 + k) * 40, b.z]} scale={[b.s * 1.6, b.s, 1]}>
          <spriteMaterial map={softTex()} color={b.c} transparent opacity={0.28 * dim} depthWrite={false} blending={THREE.AdditiveBlending} />
        </sprite>
      ))}
    </>
  );
};

const Bursts: React.FC<{ t: number; bursts: Burst[]; camZ: number }> = ({ t, bursts, camZ }) => {
  const live = bursts.filter((b) => t >= b.t0 && t < b.t0 + 1.4);
  return (
    <>
      {live.map((b, k) => {
        const age = t - b.t0;
        const n = b.n ?? 26;
        // screen px → world at z=0 for this camera
        const sc = (2 * camZ * Math.tan((25 * Math.PI) / 180)) / H;
        const cx = (b.x - W / 2) * sc, cy = (H / 2 - b.y) * sc;
        return (
          <group key={`${b.t0}-${k}`}>
            {Array.from({ length: n }, (_, i) => {
              const a = (i / n) * Math.PI * 2 + rnd(i + b.t0) * 0.5;
              const sp = (b.speed ?? 420) * (0.5 + rnd(i * 3 + b.t0)) * sc;
              const d = sp * (1 - Math.exp(-age * 3));
              const s = (28 + 26 * rnd(i * 7)) * sc * (1 - age / 1.4);
              return (
                <sprite key={i} position={[cx + Math.cos(a) * d, cy + Math.sin(a) * d - age * age * 60 * sc, 10]} scale={[s, s, 1]}>
                  <spriteMaterial map={softTex()} color={i % 3 === 0 ? '#ffffff' : b.color ?? '#fff3a0'} transparent opacity={Math.max(0, 1 - age / 1.4)} depthWrite={false} blending={THREE.AdditiveBlending} />
                </sprite>
              );
            })}
          </group>
        );
      })}
    </>
  );
};

const Cam: React.FC<{ x: number; y: number; z: number }> = ({ x, y, z }) => {
  const cam = useThree((s) => s.camera);
  useLayoutEffect(() => {
    cam.position.set(x, y, z);
    cam.lookAt(x * 0.6, y * 0.6, 0);
    cam.updateProjectionMatrix();
  }, [cam, x, y, z]);
  return null;
};

export const Stars3D: React.FC<{ t: number; dim: number; camZ: number; drift: number; bursts: Burst[]; width?: number; height?: number }> = ({ t, dim, camZ, drift, bursts, width = W, height = H }) => (
  <ThreeCanvas width={width} height={height} camera={{ fov: 50, near: 1, far: 9000, position: [0, 0, camZ] }} gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }} style={{ position: 'absolute', inset: 0 }}>
    <Cam x={Math.sin(t * 0.09) * 120 + drift} y={Math.cos(t * 0.07) * 50} z={camZ} />
    <Nebula t={t} dim={dim} />
    <Layer n={900} z={-2600} spread={5200} size={7} seed={1} t={t} dim={dim} color="#cfd6ff" />
    <Layer n={380} z={-1200} spread={2900} size={10} seed={2} t={t} dim={dim} color="#fff2c8" />
    <Layer n={120} z={-300} spread={1500} size={13} seed={3} t={t} dim={Math.min(1, dim * 1.2)} color="#ffffff" />
    <Bursts t={t} bursts={bursts} camZ={camZ} />
  </ThreeCanvas>
);
