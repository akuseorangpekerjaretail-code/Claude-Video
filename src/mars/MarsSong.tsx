import { ThreeCanvas } from '@remotion/three';
import React from 'react';
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import * as THREE from 'three';
import {
  Blanket, Bubble, Bucket, BurstFx, CameraRig, Cloud, Confetti, Glow, H, Heart, Planet, Rings, Rocket, Sky, W, wx, wy,
} from './Characters';
import { sceneAt } from './scenes';
import { BAR, FPS, beatPulse, prog, rnd, talkOf, tl } from './timeline';

const fontFace = `
@font-face { font-family: Fredoka; font-weight: 600; src: url(${staticFile('fonts/fredoka-latin-600-normal.woff2')}) format('woff2'); }
@font-face { font-family: Fredoka; font-weight: 700; src: url(${staticFile('fonts/fredoka-latin-700-normal.woff2')}) format('woff2'); }`;

const sceneAtTime = (t: number) => tl.scenes.find((s) => t >= s.start && t < s.end) ?? tl.scenes[tl.scenes.length - 1];

// ---------------------------------------------------------------- 3D stage
const Stage: React.FC<{ t: number }> = ({ t }) => {
  const scene = sceneAtTime(t);
  const st = sceneAt(scene.id, t);
  return (
    <ThreeCanvas
      width={W}
      height={H}
      orthographic
      camera={{ position: [0, 0, 3000], near: 1, far: 7000, zoom: 1 }}
      gl={{ antialias: true, preserveDrawingBuffer: true }}
      onCreated={(s) => { s.gl.localClippingEnabled = true; }}
      style={{ position: 'absolute', inset: 0 }}
    >
      <CameraRig {...st.cam} />
      <ambientLight intensity={1.15} />
      <directionalLight position={[-700, 900, 1200]} intensity={2.3} />
      <Sky sky={st.sky} t={t} cam={st.cam} />
      {st.orbits && st.orbits.radii.map((r, k) => (
        <mesh key={`o${k}`} position={[wx(st.orbits!.x), wy(st.orbits!.y), -900]}>
          <torusGeometry args={[r, 2.5, 6, 200]} />
          <meshBasicMaterial color="#c9b6ff" transparent opacity={0.28} toneMapped={false} />
        </mesh>
      ))}
      {st.lantern !== undefined && st.lantern > 0.01 && st.planets[0] && (
        <group position={[wx(st.planets[0].x), wy(st.planets[0].y), -300]}>
          <Glow r={st.planets[0].R * 4.5 * st.lantern} color="#ff6a2a" strength={0.75 * st.lantern} z={0} />
          <Glow r={st.planets[0].R * 2 * st.lantern} color="#ffd08a" strength={0.6 * st.lantern} z={1} />
        </group>
      )}
      {st.swirls && [0, 1, 2].map((k) => (
        <group key={`w${k}`} position={[wx(st.swirls!.x), wy(st.swirls!.y), 0]} rotation={[-1.1 + k * 0.35, 0.2 * k, k * 0.9]}>
          <mesh rotation={[0, 0, st.swirls!.spin * (1 + k * 0.4)]}>
            <torusGeometry args={[st.swirls!.R * (1.3 + k * 0.18), 7, 8, 120, Math.PI * 1.4]} />
            <meshBasicMaterial color={['#8fc0ff', '#bfe0ff', '#6fa0ff'][k]} transparent opacity={0.6} toneMapped={false} />
          </mesh>
        </group>
      ))}
      {st.planets.map((p, k) => (
        <React.Fragment key={`${p.kind}${k}`}>
          <Planet p={{ ...p, talk: p.talk ?? talkOf(p.kind, t) }} t={t} seed={k + 1} />
          {p.kind === 'saturn' && (
            <group position={[0, 0, p.z ?? 0]}>
              <Rings x={p.x} y={p.y} R={p.R} spin={p.ringSpin ?? t} tiltZ={-0.2 + (p.rot ?? 0)} />
            </group>
          )}
        </React.Fragment>
      ))}
      {st.bubble && <Bubble x={st.bubble.x} y={st.bubble.y} R={st.bubble.R} t={t} />}
      {st.blanket && <Blanket {...st.blanket} t={t} />}
      {st.cloud && <Cloud {...st.cloud} t={t} />}
      {st.bucket && <Bucket {...st.bucket} />}
      {st.rocket && <Rocket r={{ ...st.rocket, talk: talkOf('rocket', t) }} t={t} />}
      {(st.hearts ?? []).map((h, k) => <Heart key={`h${k}`} {...h} />)}
      {(st.bursts ?? []).map((b, k) => <BurstFx key={`b${k}`} b={b} />)}
      {(st.confetti ?? 0) > 0 && <Confetti t={t} amount={st.confetti!} />}
    </ThreeCanvas>
  );
};

// ---------------------------------------------------------------- lyrics (karaoke, big and readable on phones)
const COLORS: Record<string, string> = {
  mars: '#ff7a4a', narrator: '#c9b6ff', singer: '#ffd36e', earth: '#5fd1ff', neptune: '#7fa8ff',
  saturn: '#ffd23a', jupiter: '#ffad6a', rocket: '#ff6b7a', everyone: '#ff7ab8',
};
const NAMES: Record<string, string> = {
  mars: 'Mars', narrator: '', singer: '', earth: 'Earth', neptune: 'Neptune', saturn: 'Saturn', jupiter: 'Jupiter', rocket: 'Little Rocket', everyone: 'Everyone!',
};
const Lyrics: React.FC<{ t: number }> = ({ t }) => {
  const l = tl.lines.find((x) => t >= x.start - 0.2 && t < x.start + x.duration + 0.55);
  if (!l) return null;
  const c = COLORS[l.speaker] ?? '#ffffff';
  const inP = prog(t, l.start - 0.2, l.start + 0.05);
  const outP = prog(t, l.start + l.duration + 0.3, l.start + l.duration + 0.55);
  const big = l.chorus ? 1.12 : 1;
  const emojiOn = prog(t, l.start + l.duration - 0.25, l.start + l.duration + 0.05);
  return (
    <div style={{
      position: 'absolute', left: 60, right: 60, top: 1330, display: 'flex', flexDirection: 'column', alignItems: 'center',
      opacity: inP * (1 - outP), transform: `translateY(${(1 - inP) * 30}px) scale(${0.92 + 0.08 * inP})`,
    }}>
      {NAMES[l.speaker] && (
        <div style={{ background: c, color: '#1d1046', fontWeight: 700, fontSize: 38, padding: '6px 26px', borderRadius: 999, marginBottom: 14, boxShadow: '0 6px 0 rgba(0,0,0,.25)' }}>
          {NAMES[l.speaker]}
        </div>
      )}
      <div style={{ textAlign: 'center', fontSize: 70 * big, fontWeight: 700, lineHeight: 1.18, letterSpacing: '0.01em' }}>
        {l.words.map((w, i) => {
          const now = t >= w.s && t < w.e + 0.05;
          const said = t >= w.s;
          const k = now ? Math.sin(prog(t, w.s, w.s + 0.22) * Math.PI) : 0;
          return (
            <span key={i} style={{
              display: 'inline-block', marginRight: '0.24em', color: said ? (now ? c : '#ffffff') : 'rgba(255,255,255,.72)',
              WebkitTextStroke: '10px #1d1046', paintOrder: 'stroke fill',
              transform: `translateY(${-18 * k}px) scale(${1 + 0.16 * k})`, textShadow: '0 8px 0 rgba(20,8,50,.45)',
            }}>{w.w}</span>
          );
        })}
        {l.emoji && (
          <span style={{ display: 'inline-block', transform: `scale(${emojiOn * (1 + 0.15 * Math.sin(t * 8))})`, marginLeft: 6 }}>{l.emoji}</span>
        )}
      </div>
    </div>
  );
};

/** Dance-break action badges: big, simple, copyable. */
const Actions: React.FC<{ t: number }> = ({ t }) => {
  const acts: Record<string, [string, string, string]> = {
    clap: ['👏', 'CLAP!', '#ff7a4a'], spin: ['🌀', 'SPIN!', '#ffd23a'], jump: ['⬆️', 'JUMP!', '#ffad6a'], wiggle: ['〰️', 'WIGGLE!', '#7fa8ff'],
  };
  const l = tl.lines.find((x) => x.action && t >= x.start - 0.3 && t < x.start + x.duration + 0.5);
  if (!l) return null;
  const [icon, word, c] = acts[l.action!];
  const p = prog(t, l.start - 0.3, l.start + 0.1);
  const pulse = beatPulse(t);
  return (
    <div style={{ position: 'absolute', top: 190, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `scale(${(0.3 + 0.7 * p) * (1 + 0.08 * pulse)})`, opacity: p }}>
      <div style={{ width: 300, height: 300, borderRadius: '50%', background: c, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 170, boxShadow: `0 0 0 14px #fff, 0 0 60px ${c}`, transform: `rotate(${Math.sin(t * 6) * 8}deg)` }}>{icon}</div>
      <div style={{ marginTop: 34, fontSize: 96, fontWeight: 700, color: '#fff', WebkitTextStroke: '12px #1d1046', paintOrder: 'stroke fill' }}>{word}</div>
    </div>
  );
};

const Notes: React.FC<{ t: number }> = ({ t }) => {
  const sc = sceneAtTime(t).id;
  if (!['s15', 's17', 's18'].includes(sc)) return null;
  return (
    <>
      {Array.from({ length: 8 }, (_, k) => {
        const age = (t * 0.3 + k / 8) % 1;
        return (
          <div key={k} style={{ position: 'absolute', left: 60 + rnd(k * 9) * 900, top: 1250 - age * 1000, fontSize: 70 + rnd(k) * 40, opacity: Math.sin(age * Math.PI) * 0.9, transform: `rotate(${Math.sin(t * 3 + k) * 20}deg)` }}>
            {k % 2 ? '🎵' : '🎶'}
          </div>
        );
      })}
    </>
  );
};

/** Quick white flash on scene cuts that land on the beat. */
const CutFlash: React.FC<{ t: number }> = ({ t }) => {
  const skip = new Set(['s02', 's12', 's13', 's14']);
  let o = 0;
  for (const s of tl.scenes) {
    if (s.start === 0 || skip.has(s.id)) continue;
    const d = t - s.start;
    if (d >= 0 && d < 0.3) o = Math.max(o, 0.45 * (1 - d / 0.3));
  }
  return o > 0 ? <AbsoluteFill style={{ background: '#fff', opacity: o }} /> : null;
};

// ---------------------------------------------------------------- composition
export const MarsSong: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const f = (s: number) => Math.round(s * FPS);
  return (
    <AbsoluteFill style={{ background: '#0d0830', fontFamily: 'Fredoka, "Noto Color Emoji", sans-serif' }}>
      <style>{fontFace}</style>
      <Stage t={t} />
      <Notes t={t} />
      <CutFlash t={t} />
      <Sequence from={f(2 * BAR + 0.2)} durationInFrames={f(6.5)} name="Title (Hyperframes)">
        <OffthreadVideo src={staticFile('mars/title.webm')} transparent muted />
      </Sequence>
      <Sequence from={f(74 * BAR)} name="End card (Hyperframes)">
        <OffthreadVideo src={staticFile('mars/end.webm')} transparent muted />
      </Sequence>
      <Actions t={t} />
      <Lyrics t={t} />
      <Audio src={staticFile('mars/music.wav')} volume={0.9} />
      <Audio src={staticFile('mars/vocals.wav')} volume={1} />
    </AbsoluteFill>
  );
};

/** Thumbnail / cover frame for Shorts. */
export const MarsThumb: React.FC = () => (
  <AbsoluteFill style={{ background: '#0d0830', fontFamily: 'Fredoka, "Noto Color Emoji", sans-serif' }}>
    <style>{fontFace}</style>
    <Stage t={tl.scenes.find((s) => s.id === 's15')!.start + 2.1} />
    <div style={{ position: 'absolute', top: 150, left: 40, right: 40, textAlign: 'center', fontSize: 150, fontWeight: 700, lineHeight: 1.02, color: '#ffdf6e', WebkitTextStroke: '18px #1d1046', paintOrder: 'stroke fill', textShadow: '0 14px 0 rgba(20,8,50,.5)' }}>
      Mars Feels<br /><span style={{ color: '#ff5a3a' }}>Too Red!</span> 🔴
    </div>
  </AbsoluteFill>
);
export { THREE };
