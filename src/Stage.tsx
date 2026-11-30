import { ThreeCanvas } from '@remotion/three';
import React, { useEffect, useMemo, useState } from 'react';
import { cancelRender, continueRender, delayRender, staticFile, useVideoConfig } from 'remotion';
import * as THREE from 'three';
import { rnd } from './timeline';

// Screen space: x 0..1920 left→right, y 0..1080 top→bottom, z toward the viewer (px).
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

export const SPRITES = [
  'saturn_happy', 'saturn_surprised', 'saturn_sad', 'mars', 'mars_sneeze',
  'jupiter', 'earth', 'comet', 'comet_sorry',
];

const toX = (x: number) => x - 960;
const toY = (y: number) => 540 - y;

function useTextures(names: string[]) {
  const [tex, setTex] = useState<Record<string, THREE.Texture> | null>(null);
  const [handle] = useState(() => delayRender('sprite textures'));
  useEffect(() => {
    const loader = new THREE.TextureLoader();
    Promise.all(
      names.map(
        (n) =>
          new Promise<[string, THREE.Texture]>((res, rej) =>
            loader.load(staticFile(`sprites/${n}.png`), (t) => {
              t.colorSpace = THREE.SRGBColorSpace;
              t.anisotropy = 8;
              res([n, t]);
            }, undefined, rej),
          ),
      ),
    )
      .then((pairs) => {
        setTex(Object.fromEntries(pairs));
        continueRender(handle);
      })
      .catch((e) => cancelRender(e));
  }, [handle, names]);
  return tex;
}

const dotTexture = (() => {
  let t: THREE.Texture | null = null;
  return () => {
    if (t) return t;
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d')!;
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.35, 'rgba(255,255,255,0.8)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    t = new THREE.CanvasTexture(c);
    return t;
  };
})();

const Sprite: React.FC<{ a: ActorState; tex: THREE.Texture; order: number }> = ({ a, tex, order }) => {
  const img = tex.image as { width: number; height: number };
  const aspect = img.width / img.height;
  const w = a.h * aspect;
  return (
    <mesh
      position={[toX(a.x), toY(a.y), a.z ?? 0]}
      rotation={[0, 0, a.rot ?? 0]}
      scale={[w * (a.sx ?? 1) * (a.flip ? -1 : 1), a.h * (a.sy ?? 1), 1]}
      renderOrder={order}
    >
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial map={tex} transparent alphaTest={0.04} opacity={a.opacity ?? 1} toneMapped={false} side={THREE.DoubleSide} />
    </mesh>
  );
};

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
  useEffect(() => () => geom.dispose(), [geom]);
  const pos = new Float32Array(pts.length * 3);
  pts.forEach((p, k) => pos.set([toX(p.x), toY(p.y), p.z], k * 3));
  geom.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const avgO = pts.length ? pts.reduce((s, p) => s + p.o, 0) / pts.length : 0;
  const avgS = pts.length ? pts.reduce((s, p) => s + p.s, 0) / pts.length : 1;
  return (
    <points geometry={geom} renderOrder={50}>
      <pointsMaterial
        map={dotTexture()} color={color} size={avgS} sizeAttenuation={false}
        transparent opacity={avgO} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false}
      />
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
      z: 200,
      s: b.size * (1 - Math.min(1, b.age / 1.6)) + 2,
      o: Math.max(0, 1 - b.age / 1.6),
    };
  });

export const Stage: React.FC<{ state: StageState }> = ({ state }) => {
  const { width, height } = useVideoConfig();
  const tex = useTextures(SPRITES);
  return (
    <ThreeCanvas
      width={width}
      height={height}
      orthographic
      camera={{ position: [0, 0, 2000], near: 1, far: 5000, zoom: 1 }}
      gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
      style={{ position: 'absolute', inset: 0 }}
    >
      <ambientLight intensity={1.3} />
      <directionalLight position={[-600, 700, 900]} intensity={1.6} />
      {tex &&
        state.actors.map((a, k) =>
          tex[a.sprite] ? <Sprite key={`${a.sprite}-${k}`} a={a} tex={tex[a.sprite]} order={10 + k} /> : null,
        )}
      {state.rings.map((g, k) => <Ring key={k} g={g} i={k} />)}
      {state.trail && state.trail.length > 0 && (
        <Points
          color="#cfe6ff"
          pts={state.trail.map((p, k) => ({
            x: p.x + (rnd(k * 3.1) - 0.5) * 40 * p.age,
            y: p.y + (rnd(k * 5.7) - 0.5) * 60 * p.age,
            z: 150, s: 14 * Math.max(0.2, 1 - p.age), o: Math.max(0, 1 - p.age),
          }))}
        />
      )}
      {(state.bursts ?? []).filter((b) => b.age >= 0 && b.age < 1.6).map((b, k) => (
        <Points key={k} color={b.color} pts={burstPoints(b)} />
      ))}
    </ThreeCanvas>
  );
};
