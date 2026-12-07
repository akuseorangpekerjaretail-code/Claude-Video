// three.js cast for "Moon Phases Song": Lulu Moon is a toon-shaded sphere lit by a real "sun" direction,
// so every phase is true 3D shading. Her face stays readable in the dark (dimmed, never hidden).
// Sun and Earth are the channel's existing three.js planets (src/mars/Characters.tsx).
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Bubble, Glow, Planet, PlanetState, dotTex } from '../mars/Characters';

// World space = video pixels centred: x 0..1920 →, y 0..1080 ↓.
export const X = (x: number) => x - 960;
export const Y = (y: number) => 540 - y;
// Mars cast is laid out for 1080x1920; shift so its wx/wy land on our 1920x1080 frame.
const marsXY = (x: number, y: number) => ({ x: x - 420, y: y + 420 });

export const sunDir = (p: number) => new THREE.Vector3(Math.sin(2 * Math.PI * p), 0, -Math.cos(2 * Math.PI * p));
export const litFraction = (p: number) => (1 - Math.cos(2 * Math.PI * p)) / 2;

// ---------------------------------------------------------------- textures and materials
const texCache = new Map<string, THREE.Texture>();
function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  texCache.set(key, t);
  return t;
}
const r1 = (s: number) => { const x = Math.sin(s * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
const moonTex = () => canvasTex('lulu', 1024, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, '#fff6cc'); gr.addColorStop(0.5, '#fde9a2'); gr.addColorStop(1, '#f6dc86');
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 46; i++) {
    const x = r1(i * 3) * 1024, y = 60 + r1(i * 5) * 392, r = 6 + r1(i * 7) * 20;
    // keep the face area (front centre, u≈0.75) mostly clear
    if (Math.abs(x - 512) < 170 && Math.abs(y - 256) < 150) continue;
    g.fillStyle = 'rgba(226,190,100,0.38)'; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(255,250,220,0.6)'; g.lineWidth = 2; g.beginPath(); g.arc(x, y - 2, r * 0.9, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
  }
});

const phaseVert = `
varying vec3 vN; varying vec2 vUv;
void main() { vN = normalize(normalMatrix * normal); vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const phaseFrag = `
uniform sampler2D map; uniform vec3 L; uniform float glow;
varying vec3 vN; varying vec2 vUv;
void main() {
  vec3 base = texture2D(map, vUv).rgb;
  float d = dot(vN, normalize(L));
  float lit = smoothstep(-0.03, 0.07, d);
  // toon bands on the sunny side + a soft key from the top-left so it reads as a ball
  float key = dot(vN, normalize(vec3(-0.45, 0.55, 0.75)));
  float band = key > 0.55 ? 1.06 : key > 0.05 ? 0.96 : 0.86;
  vec3 day = base * band * (1.0 + 0.15 * glow);
  // earthshine side: deep violet, still showing the shape
  vec3 night = base * vec3(0.20, 0.19, 0.40) + vec3(0.03, 0.02, 0.09);
  float rim = pow(1.0 - clamp(vN.z, 0.0, 1.0), 2.5);
  vec3 col = mix(night, day, lit) + rim * mix(vec3(0.45, 0.42, 0.95), vec3(1.0, 0.95, 0.7), lit) * 0.35;
  gl_FragColor = vec4(col, 1.0);
}`;
function phaseMat() {
  return new THREE.ShaderMaterial({
    vertexShader: phaseVert, fragmentShader: phaseFrag,
    uniforms: { map: { value: moonTex() }, L: { value: new THREE.Vector3(0, 0, 1) }, glow: { value: 0 } },
  });
}
const gradient = (() => {
  let t: THREE.DataTexture | null = null;
  return () => {
    if (t) return t;
    t = new THREE.DataTexture(new Uint8Array([120, 185, 240, 255]), 4, 1, THREE.RedFormat);
    t.minFilter = t.magFilter = THREE.NearestFilter;
    t.needsUpdate = true;
    return t;
  };
})();
const Toon: React.FC<{ color: string }> = ({ color }) => <meshToonMaterial color={color} gradientMap={gradient()} />;
const Flat: React.FC<{ color: string; opacity?: number }> = ({ color, opacity = 1 }) => (
  <meshBasicMaterial color={color} toneMapped={false} transparent={opacity < 1} opacity={opacity} />
);
const dimmed = (c: string, dim: number) => '#' + new THREE.Color(c).lerp(new THREE.Color('#2a2360'), dim).getHexString();

// ---------------------------------------------------------------- Lulu's face (flat 2.5D shapes on the sphere front)
export type Mouth = 'smile' | 'grin' | 'o' | 'yawn' | 'pout' | 'sleep';
const INK = '#2b1838';
export const LuluFace: React.FC<{ R: number; t: number; open: number; mouth: Mouth; talk: number; look: [number, number]; wink?: boolean; dim: number; puff?: number; glowEyes?: number }> = ({ R, t, open, mouth, talk, look, wink, dim, puff = 0, glowEyes = 0 }) => {
  const z = R * 1.02;
  const cyc = t % 3.7;
  const blink = cyc < 0.12 ? Math.sin((cyc / 0.12) * Math.PI) : 0;
  const eyeR = R * 0.2;
  const ink = dimmed(INK, dim * 0.3);
  const white = dimmed('#ffffff', dim);
  const eye = (s: number) => {
    const ex = s * R * 0.33, ey = R * 0.1;
    const o = open * (1 - 0.95 * blink);
    if ((wink && s === 1) || o < 0.12) {
      return (
        <mesh key={s} position={[ex, ey - eyeR * 0.15, z]} rotation={[0, 0, Math.PI]}>
          <torusGeometry args={[eyeR * 0.7, R * 0.032, 6, 24, Math.PI]} />
          <Flat color={ink} />
        </mesh>
      );
    }
    return (
      <group key={s} position={[ex, ey, z]}>
        {glowEyes > 0 && (
          <mesh position={[0, 0, -2]} scale={[eyeR * 3.4, eyeR * 3.4, 1]}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial map={dotTex()} color="#fff3a0" transparent opacity={0.55 * glowEyes} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
          </mesh>
        )}
        <group scale={[1, Math.max(0.06, o), 1]}>
          <mesh scale={[1, 1.15, 1]}><circleGeometry args={[eyeR, 40]} /><Flat color={glowEyes > 0 ? '#ffffff' : white} /></mesh>
          <mesh position={[eyeR * look[0] * 0.35, eyeR * look[1] * 0.4 - eyeR * 0.05, 1]} scale={[1, 1.1, 1]}><circleGeometry args={[eyeR * 0.66, 40]} /><Flat color={INK} /></mesh>
          <mesh position={[eyeR * look[0] * 0.35, eyeR * look[1] * 0.4 - eyeR * 0.05, 1.5]} scale={[1, 1.1, 1]}><circleGeometry args={[eyeR * 0.45, 32]} /><Flat color="#4b2a6a" /></mesh>
          <mesh position={[eyeR * (0.28 + look[0] * 0.3), eyeR * (0.34 + look[1] * 0.4), 2]}><circleGeometry args={[eyeR * 0.25, 20]} /><Flat color="#ffffff" /></mesh>
          <mesh position={[eyeR * (-0.22 + look[0] * 0.3), eyeR * (-0.28 + look[1] * 0.4), 2]}><circleGeometry args={[eyeR * 0.1, 12]} /><Flat color="#ffffff" /></mesh>
        </group>
        {open < 0.95 && open >= 0.12 && (
          // heavy sleepy lid
          <mesh position={[0, eyeR * 1.15 * o, 3]} scale={[eyeR * 1.08, eyeR * 1.2 * (1 - open), 1]}>
            <circleGeometry args={[1, 32, Math.PI, Math.PI]} />
            <Flat color={dimmed('#f3d77c', dim)} />
          </mesh>
        )}
      </group>
    );
  };
  const my = -R * 0.24;
  let m: React.ReactNode;
  const o = Math.max(talk, mouth === 'grin' ? 0.55 : 0);
  if (mouth === 'yawn' || mouth === 'o') {
    const big = mouth === 'yawn' ? 1.6 : 0.6;
    m = <mesh position={[0, my, z]} scale={[R * 0.1 * big, R * 0.12 * big, 1]}><circleGeometry args={[1, 32]} /><Flat color="#5a1f3a" /></mesh>;
  } else if (mouth === 'pout') {
    m = <mesh position={[0, my - R * 0.05, z]}><torusGeometry args={[R * 0.1, R * 0.03, 8, 24, Math.PI]} /><Flat color={ink} /></mesh>;
  } else if (mouth === 'sleep') {
    m = <mesh position={[0, my, z]} scale={[R * 0.05, R * 0.04, 1]}><circleGeometry args={[1, 20]} /><Flat color="#5a1f3a" /></mesh>;
  } else if (o > 0.05) {
    m = (
      <group position={[0, my, z]}>
        <mesh scale={[R * 0.2, R * (0.05 + 0.16 * o), 1]}><circleGeometry args={[1, 32, Math.PI, Math.PI]} /><Flat color="#5a1f3a" /></mesh>
        <mesh position={[0, -R * (0.03 + 0.08 * o), 1]} scale={[R * 0.12, R * 0.055 * o, 1]}><circleGeometry args={[1, 20]} /><Flat color="#ff7a9a" /></mesh>
        <mesh position={[0, -R * 0.01, 2]} scale={[R * 0.17, R * 0.028, 1]}><planeGeometry args={[2, 1]} /><Flat color={white} /></mesh>
      </group>
    );
  } else {
    m = <mesh position={[0, my, z]} rotation={[0, 0, Math.PI]}><torusGeometry args={[R * 0.17, R * 0.03, 8, 28, Math.PI]} /><Flat color={ink} /></mesh>;
  }
  return (
    <group>
      {eye(-1)}
      {eye(1)}
      {m}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * R * 0.56, -R * 0.1, z - 1]} scale={[R * (0.12 + puff * 0.05), R * (0.08 + puff * 0.03), 1]}>
          <circleGeometry args={[1, 24]} />
          <Flat color={dimmed('#ff8fab', dim)} opacity={0.75} />
        </mesh>
      ))}
    </group>
  );
};

// ---------------------------------------------------------------- Lulu Moon
export type LuluState = {
  x: number; y: number; z?: number; R: number; phase: number;
  open?: number; mouth?: Mouth; talk?: number; look?: [number, number]; rot?: number; sx?: number; sy?: number;
  glow?: number; eyeGlow?: number; puff?: number; wink?: number; backlight?: number; arms?: number; armWave?: number; cap?: boolean;
};

export const Lulu: React.FC<{ s: LuluState; t: number }> = ({ s, t }) => {
  const R = s.R;
  const mat = useMemo(phaseMat, []);
  const L = sunDir(s.phase);
  mat.uniforms.L.value.copy(L);
  mat.uniforms.glow.value = Math.max(0, (s.glow ?? 1) - 1);
  const lit = litFraction(s.phase);
  // how sunny the face area is (front centre) → the face dims but never disappears
  const faceLit = THREE.MathUtils.smoothstep(L.z + Math.abs(L.x) * 0.35, -0.2, 0.6);
  const dim = 0.45 * (1 - faceLit);
  const armsOn = s.arms ?? 1;
  const wave = s.armWave ?? 0;
  const arm = (side: number) => {
    const ang = side * (0.6 + 0.5 * Math.sin(t * 7 + side) * wave) + (wave > 0 ? side * 0.9 * wave : 0);
    return (
      <group key={side} position={[side * R * 0.92, -R * 0.12, R * 0.1]} rotation={[0, 0, ang]} scale={armsOn}>
        <mesh position={[0, -R * 0.22, 0]}><capsuleGeometry args={[R * 0.075, R * 0.28, 6, 12]} /><Toon color={dimmed('#f6d77a', side > 0 === L.x > 0 ? dim * 0.4 : dim)} /></mesh>
        <mesh position={[0, -R * 0.43, 0]}><sphereGeometry args={[R * 0.1, 16, 12]} /><Toon color={dimmed('#fbe49a', side > 0 === L.x > 0 ? dim * 0.4 : dim)} /></mesh>
      </group>
    );
  };
  return (
    <group position={[X(s.x), Y(s.y), s.z ?? 0]} rotation={[0, 0, -(s.rot ?? 0)]} scale={[s.sx ?? 1, s.sy ?? 1, 1]}>
      <Glow r={R} color="#fff0a8" strength={(0.12 + 0.5 * lit) * (s.glow ?? 1)} />
      {(s.backlight ?? 0) > 0 && <Glow r={R * 0.75} color="#ffc94a" strength={0.9 * s.backlight!} z={-R * 0.5} />}
      {armsOn > 0.01 && arm(-1)}
      {armsOn > 0.01 && arm(1)}
      <mesh material={mat} rotation={[0.1, -Math.PI / 2 + Math.sin(t * 0.3) * 0.15, 0]}>
        <sphereGeometry args={[R, 72, 54]} />
      </mesh>
      <LuluFace R={R} t={t} open={s.open ?? 1} mouth={s.mouth ?? 'smile'} talk={s.talk ?? 0} look={s.look ?? [0, 0]} wink={(s.wink ?? 0) > 0.5} dim={dim} puff={s.puff} glowEyes={s.eyeGlow} />
      {(s.cap ?? true) && <NightCap R={R} t={t} dim={dim * 0.8} />}
    </group>
  );
};

const NightCap: React.FC<{ R: number; t: number; dim: number }> = ({ R, t, dim }) => {
  const curve = useMemo(() => new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(R * 0.05, R * 0.55, 0), new THREE.Vector3(R * 0.55, R * 0.62, 0)), [R]);
  const geo = useMemo(() => {
    // tapered tube: a lathe-like cone bent along the curve
    const g = new THREE.TubeGeometry(curve, 40, 1, 24, false);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      const seg = Math.floor(i / 25) / 40;
      const c = curve.getPointAt(Math.min(1, seg));
      v.fromBufferAttribute(pos, i).sub(c).multiplyScalar(R * 0.42 * (1 - seg * 0.9)).add(c);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    return g;
  }, [R, curve]);
  const tip = curve.getPointAt(1);
  return (
    <group position={[R * 0.12, R * 0.72, R * 0.05]} rotation={[0, 0, -0.35 + Math.sin(t * 1.6) * 0.04]}>
      <mesh geometry={geo}><Toon color={dimmed('#7270f2', dim)} /></mesh>
      <mesh position={[0, R * 0.02, 0]} rotation={[Math.PI / 2 - 0.15, 0, 0]}><torusGeometry args={[R * 0.43, R * 0.1, 14, 40]} /><Toon color={dimmed('#ffffff', dim)} /></mesh>
      <group position={[tip.x, tip.y, tip.z]}>
        <mesh><sphereGeometry args={[R * 0.11, 20, 16]} /><Toon color="#fff3a0" /></mesh>
        <Glow r={R * 0.12} color="#fff3a0" strength={0.7} z={-R * 0.1} />
      </group>
    </group>
  );
};

/** Faceless phase ball (strip and labels). */
export const PhaseBall: React.FC<{ x: number; y: number; R: number; phase: number; hi?: number }> = ({ x, y, R, phase, hi = 0 }) => {
  const mat = useMemo(phaseMat, []);
  mat.uniforms.L.value.copy(sunDir(phase));
  return (
    <group position={[X(x), Y(y), 0]} scale={1 + 0.2 * hi}>
      {hi > 0 && <Glow r={R} color="#fff3a0" strength={0.6 * hi} />}
      <mesh material={mat} rotation={[0.1, -Math.PI / 2, 0]}><sphereGeometry args={[R, 40, 30]} /></mesh>
    </group>
  );
};

// ---------------------------------------------------------------- guests and props
export const Sun3D: React.FC<{ x: number; y: number; R: number; t: number; talk?: number; wave?: number; glow?: number }> = ({ x, y, R, t, talk = 0, wave = 0, glow = 0.6 }) => {
  const p: PlanetState = { kind: 'sun', ...marsXY(x, y), R, expr: 'happy', talk, glow, armL: 0.5, armR: wave > 0 ? -2.2 + Math.sin(t * 8) * 0.5 : 0.5, feet: false };
  return <Planet p={p} t={t} seed={3} />;
};
export const Earth3D: React.FC<{ x: number; y: number; R: number; t: number; talk?: number; wow?: number; wave?: number; z?: number }> = ({ x, y, R, t, talk = 0, wow = 0, wave = 0, z = 0 }) => {
  const p: PlanetState = { kind: 'earth', ...marsXY(x, y), z, R, expr: wow > 0.3 ? 'surprised' : 'happy', talk, glow: 0.4, armL: wave > 0 ? 2.2 + Math.sin(t * 8) * 0.5 : 0.5, armR: wow > 0.3 ? -1.8 : 0.5, feet: false };
  return <Planet p={p} t={t} seed={5} />;
};
export const SnoreBubble: React.FC<{ x: number; y: number; R: number; t: number; z: number }> = ({ x, y, R, t, z }) => {
  const m = marsXY(x, y);
  return <group position={[0, 0, z]}><Bubble x={m.x} y={m.y} R={R} t={t} /></group>;
};

export const Banana3D: React.FC<{ x: number; y: number; s: number; rot: number; wink: number; t: number }> = ({ x, y, s, rot, wink, t }) => {
  const curve = useMemo(() => new THREE.QuadraticBezierCurve3(new THREE.Vector3(-0.9, 1.0, 0), new THREE.Vector3(-0.55, -0.9, 0.2), new THREE.Vector3(0.95, -0.55, 0)), []);
  const geo = useMemo(() => {
    const g = new THREE.TubeGeometry(curve, 48, 1, 20, false);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      const seg = Math.floor(i / 21) / 48;
      const c = curve.getPointAt(Math.min(1, seg));
      v.fromBufferAttribute(pos, i).sub(c).multiplyScalar(0.12 + 0.2 * Math.sin(Math.PI * seg)).add(c);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    return g;
  }, [curve]);
  const mid = curve.getPointAt(0.42);
  return (
    <group position={[X(x), Y(y), 60]} rotation={[0, Math.sin(t * 1.5) * 0.25, rot]} scale={s * 140}>
      <mesh geometry={geo}><Toon color="#ffe14d" /></mesh>
      <mesh position={[-0.9, 1.05, 0]}><cylinderGeometry args={[0.06, 0.09, 0.2, 10]} /><Toon color="#7a5a1a" /></mesh>
      <mesh position={[0.95, -0.55, 0]}><sphereGeometry args={[0.09, 10, 8]} /><Toon color="#7a5a1a" /></mesh>
      <group position={[mid.x + 0.05, mid.y + 0.05, mid.z + 0.3]} scale={0.009}>
        {[-1, 1].map((sd) => (
          sd === 1 && wink > 0.5 ? (
            <mesh key={sd} position={[sd * 22, 8, 0]} rotation={[0, 0, Math.PI]}><torusGeometry args={[11, 3, 6, 16, Math.PI]} /><Flat color={INK} /></mesh>
          ) : (
            <group key={sd} position={[sd * 22, 8, 0]}>
              <mesh scale={[1, 1.2, 1]}><circleGeometry args={[13, 24]} /><Flat color="#ffffff" /></mesh>
              <mesh position={[2, -1, 1]}><circleGeometry args={[7, 20]} /><Flat color={INK} /></mesh>
              <mesh position={[4, 3, 2]}><circleGeometry args={[2.5, 10]} /><Flat color="#ffffff" /></mesh>
            </group>
          )
        ))}
        <mesh position={[0, -18, 0]} rotation={[0, 0, Math.PI]}><torusGeometry args={[12, 2.5, 6, 20, Math.PI]} /><Flat color={INK} /></mesh>
      </group>
    </group>
  );
};

export const Cloud3D: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => (
  <group position={[X(x), Y(y), 140]}>
    {([[-0.38, 0.0, 0.24], [-0.12, 0.1, 0.3], [0.18, 0.06, 0.28], [0.42, -0.02, 0.2], [0.0, -0.1, 0.26], [-0.25, -0.12, 0.2], [0.28, -0.12, 0.2]] as const).map(([cx, cy, r], k) => (
      <mesh key={k} position={[cx * w, cy * w, (k % 3) * 8]}><sphereGeometry args={[r * w, 28, 20]} /><Toon color={k % 2 ? '#f6f2ff' : '#e9e2ff'} /></mesh>
    ))}
  </group>
);

export const Arrow3D: React.FC<{ x: number; y: number; up: boolean; t: number; a: number }> = ({ x, y, up, t, a }) => (
  <group position={[X(x), Y(y) + Math.sin(t * 6) * 14, 100]} rotation={[0, t * 1.5, up ? 0 : Math.PI]} scale={a}>
    <mesh position={[0, -40, 0]}><cylinderGeometry args={[34, 34, 180, 24]} /><Toon color={up ? '#5ef08a' : '#ff8fc8'} /></mesh>
    <mesh position={[0, 100, 0]}><coneGeometry args={[90, 120, 24]} /><Toon color={up ? '#5ef08a' : '#ff8fc8'} /></mesh>
  </group>
);

export const OrbitPath: React.FC<{ x: number; y: number; rx: number; ry: number; t: number; a: number }> = ({ x, y, rx, ry, t, a }) => (
  <group position={[X(x), Y(y), -40]}>
    {Array.from({ length: 64 }, (_, k) => {
      const ang = (k / 64) * Math.PI * 2 + t * 0.15;
      return (
        <mesh key={k} position={[Math.cos(ang) * rx, Math.sin(ang) * ry, 0]}>
          <sphereGeometry args={[5, 8, 6]} />
          <meshBasicMaterial color="#d9ccff" transparent opacity={0.55 * a} toneMapped={false} />
        </mesh>
      );
    })}
  </group>
);

/** Sun beams travelling to the right (orbit scene) or a rotating ray burst (full moon). */
export const Beams: React.FC<{ x0: number; x1: number; ys: number[]; t: number; a: number }> = ({ x0, x1, ys, t, a }) => (
  <group>
    {ys.flatMap((y, k) => Array.from({ length: 6 }, (_, j) => {
      const f = ((t * 0.35 + j / 6 + k * 0.13) % 1);
      const x = x0 + (x1 - x0) * f;
      return (
        <mesh key={`${k}-${j}`} position={[X(x), Y(y), -60]} scale={[90, 10, 1]}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial color="#ffe680" transparent opacity={a * 0.5 * Math.sin(f * Math.PI)} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </mesh>
      );
    }))}
  </group>
);
export const RayBurst: React.FC<{ x: number; y: number; R: number; t: number; a: number }> = ({ x, y, R, t, a }) => (
  <group position={[X(x), Y(y), -R * 1.5]} rotation={[0, 0, t * 0.3]}>
    {Array.from({ length: 14 }, (_, k) => (
      <mesh key={k} rotation={[0, 0, (k / 14) * Math.PI * 2]} position={[0, 0, 0]}>
        <planeGeometry args={[R * 0.35, R * 5]} />
        <meshBasicMaterial color="#fff3b0" transparent opacity={a * 0.13} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
    ))}
  </group>
);
export const Spot: React.FC<{ x: number; y: number; a: number }> = ({ x, y, a }) => (
  <group position={[X(x), Y(y), 200]}><Glow r={150} color="#fffbe0" strength={0.45 * a} z={0} /></group>
);
