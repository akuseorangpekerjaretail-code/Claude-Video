// "Kindness Across the Planets!" - flat vector sing-along, rendered in 16:9 and 9:16 from one timeline.
import { ThreeCanvas } from '@remotion/three';
import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from 'remotion';
import { CameraRig, Planet, Prop, Rocket, Sky } from './Cast';
import { resolve, TALL, WIDE, type Layout, type Resolved, type SceneDef } from './engine';
import { SCENES } from './scenes';
import { at, FPS, prog, sceneAt, tl } from './timeline';

const fontFace = `
@font-face { font-family: Fredoka; font-weight: 600; src: url(${staticFile('fonts/fredoka-latin-600-normal.woff2')}) format('woff2'); }
@font-face { font-family: Fredoka; font-weight: 700; src: url(${staticFile('fonts/fredoka-latin-700-normal.woff2')}) format('woff2'); }`;
const INK = '#2b2157';

const defs = new Map<string, SceneDef>();
const defFor = (id: string, L: Layout) => {
  const key = `${id}|${L.tall}`;
  let d = defs.get(key);
  if (!d) defs.set(key, (d = SCENES[id](L)));
  return d;
};

const useFrameState = (t: number, L: Layout) => {
  const scene = sceneAt(t);
  const idx = tl.scenes.indexOf(scene);
  const prevTheme = idx > 0 ? tl.scenes[idx - 1].theme : scene.theme;
  return { scene, r: resolve(defFor(scene.id, L), scene, t, L, prevTheme) };
};

// ---------------------------------------------------------------- 3D stage
const Stage: React.FC<{ r: Resolved; t: number; L: Layout }> = ({ r, t, L }) => (
  <ThreeCanvas
    width={L.W}
    height={L.H}
    orthographic
    camera={{ position: [0, 0, 1000], near: 0.1, far: 5000, zoom: 1 }}
    gl={{ antialias: true, preserveDrawingBuffer: true }}
    style={{ position: 'absolute', inset: 0 }}
  >
    <CameraRig {...r.cam} />
    <Sky from={r.sky.from} to={r.sky.to} p={r.sky.p} W={L.W} H={L.H} t={t} drift={r.sky.drift} cam={r.cam} />
    {r.props.filter((p) => p.z < 10).map((p, i) => <Prop key={`pb${i}`} {...p} />)}
    {r.actors.map((a) => <Planet key={a.id} {...a} />)}
    {r.rocket && <Rocket {...r.rocket} />}
    {r.props.filter((p) => p.z >= 10).map((p, i) => <Prop key={`pf${i}`} {...p} />)}
  </ThreeCanvas>
);

// ---------------------------------------------------------------- overlays (Remotion / HTML)
const toScreen = (r: Resolved, L: Layout, x: number, y: number) => ({
  left: L.W / 2 + (x - r.cam.x) * r.cam.zoom,
  top: L.H / 2 - (y - r.cam.y) * r.cam.zoom,
});

const SCENE_COLOR: Record<string, string> = {
  intro: '#ffd36e', earth: '#5fd1ff', mars: '#ff8a5c', chorus1: '#ff7ab8', jupiter: '#ffad6a', saturn: '#ffd23a',
  neptune: '#7fb0ff', chorus2: '#ff7ab8', bridge: '#ff5d8f', final: '#ff7ab8', outro: '#ffe066',
};

const Lyrics: React.FC<{ t: number; L: Layout }> = ({ t, L }) => {
  const cur = [...tl.lines].reverse().find((x) => t >= x.start - 0.25);
  if (!cur || t >= cur.end + 0.45) return null;
  const c = SCENE_COLOR[cur.scene] ?? '#fff';
  const inP = prog(t, cur.start - 0.25, cur.start);
  const next = tl.lines[tl.lines.indexOf(cur) + 1];
  const outEnd = next && next.start - 0.25 < cur.end + 0.45 ? next.start - 0.25 : cur.end + 0.45;
  const outP = prog(t, outEnd - 0.18, outEnd);
  const size = L.tall ? 74 : 64;
  return (
    <div style={{
      position: 'absolute', left: L.tall ? 50 : 120, right: L.tall ? 50 : 120, top: L.tall ? 1500 : undefined, bottom: L.tall ? undefined : 34,
      display: 'flex', justifyContent: 'center', opacity: inP * (1 - outP), transform: `translateY(${(1 - inP) * 24}px)`,
    }}>
      <div style={{
        background: 'rgba(43,33,87,0.55)', borderRadius: 44, padding: L.tall ? '22px 34px' : '14px 40px', textAlign: 'center',
        fontSize: size, fontWeight: 700, lineHeight: 1.2, border: '5px solid rgba(255,255,255,0.25)',
      }}>
        {cur.words.map((w, i) => {
          const now = t >= w.s && t < w.e + 0.05;
          const said = t >= w.s;
          const k = now ? Math.sin(prog(t, w.s, w.s + 0.25) * Math.PI) : 0;
          return (
            <span key={i} style={{
              display: 'inline-block', marginRight: '0.24em', color: said ? (now ? c : '#ffffff') : 'rgba(255,255,255,.6)',
              WebkitTextStroke: `9px ${INK}`, paintOrder: 'stroke fill', transform: `translateY(${-14 * k}px) scale(${1 + 0.14 * k})`,
            }}>{w.w}</span>
          );
        })}
        <span style={{ display: 'inline-block', transform: `scale(${prog(t, cur.end - 0.3, cur.end + 0.05)})` }}>{cur.emoji}</span>
      </div>
    </div>
  );
};

const Title: React.FC<{ t: number; L: Layout }> = ({ t, L }) => {
  const a = 0.15, b = 7.9;
  if (t > b + 0.6) return null;
  const inP = prog(t, a, a + 0.6);
  const outP = prog(t, b, b + 0.5);
  const words = ['Kindness', 'Across', 'the', 'Planets!'];
  const cols = ['#ffd36e', '#7fe0ff', '#ffffff', '#ff8fb8'];
  return (
    <div style={{
      position: 'absolute', top: L.tall ? 150 : 40, left: 0, right: 0, display: 'flex', flexWrap: 'wrap', justifyContent: 'center',
      gap: L.tall ? '0 26px' : '0 30px', padding: L.tall ? '0 60px' : 0, opacity: 1 - outP, transform: `translateY(${-40 * outP}px)`,
    }}>
      {words.map((w, i) => {
        const p = prog(t, a + i * 0.18, a + i * 0.18 + 0.5);
        const bob = Math.sin(t * 3 + i) * 6;
        return (
          <span key={i} style={{
            display: 'inline-block', fontSize: L.tall ? 112 : 108, fontWeight: 700, color: cols[i], WebkitTextStroke: `14px ${INK}`, paintOrder: 'stroke fill',
            transform: `translateY(${(1 - p) * -60 + bob}px) scale(${0.4 + 0.6 * p})`, opacity: Math.min(1, p * 2) * inP,
            textShadow: `0 10px 0 rgba(43,33,87,.35)`,
          }}>{w}</span>
        );
      })}
      <span style={{ fontSize: L.tall ? 100 : 96, transform: `rotate(${Math.sin(t * 2) * 12}deg) scale(${prog(t, 1.2, 1.7)})`, display: 'inline-block' }}>🌎</span>
    </div>
  );
};

const SceneChip: React.FC<{ t: number; L: Layout }> = ({ t, L }) => {
  const labels: Record<string, string> = {
    earth: '🌍 Planet Earth', mars: '🔴 Planet Mars', chorus1: '🎵 Sing Along!', jupiter: '🟠 Planet Jupiter', saturn: '🪐 Planet Saturn',
    neptune: '🔵 Planet Neptune', chorus2: '🎵 Sing Along!', final: '🌟 Big Ending!',
  };
  const s = sceneAt(t);
  const label = labels[s.id];
  if (!label) return null;
  const p = prog(t, s.start + 0.1, s.start + 0.6) * (1 - prog(t, s.start + 3.6, s.start + 4.1));
  if (p <= 0) return null;
  return (
    <div style={{
      position: 'absolute', top: L.tall ? 130 : 36, left: 0, right: 0, display: 'flex', justifyContent: 'center',
      transform: `translateY(${(1 - p) * -120}px)`, opacity: p,
    }}>
      <div style={{ background: SCENE_COLOR[s.id], color: INK, fontWeight: 700, fontSize: L.tall ? 64 : 56, padding: '10px 40px', borderRadius: 999, border: `6px solid ${INK}`, boxShadow: '0 8px 0 rgba(43,33,87,.35)' }}>
        {label}
      </div>
    </div>
  );
};

/** Bridge: big copy-along action badges. */
const ACTS: Record<string, [string, string, string]> = {
  clap: ['👏', 'CLAP!', '#ffd36e'], smile: ['😁', 'SMILE!', '#ffb0cc'], share: ['🧸', 'SHARE!', '#9be7ff'],
  wave: ['👋', 'WAVE!', '#b5f2a0'], help: ['🤝', 'HELP!', '#c9b6ff'], thanks: ['🙏', 'THANK YOU!', '#ffe066'],
};
const ActionBadge: React.FC<{ t: number; L: Layout }> = ({ t, L }) => {
  const acts = tl.lines.filter((l) => l.action);
  const l = acts.find((x, i) => {
    const next = acts[i + 1];
    const end = next && next.action !== x.action ? next.start - 0.2 : x.end + 0.6;
    return t >= x.start - 0.3 && t < end;
  });
  if (!l) return null;
  const first = acts.find((x) => x.action === l.action)!;
  const [icon, word, c] = ACTS[l.action!];
  const p = prog(t, first.start - 0.3, first.start + 0.15);
  const beat = Math.exp(-((((t - tl.firstBeat) / tl.beat) % 1) + 1) % 1 * 5);
  const size = L.tall ? 230 : 200;
  return (
    <div style={{
      position: 'absolute', top: L.tall ? 210 : 40, left: 0, right: 0, display: 'flex', flexDirection: L.tall ? 'column' : 'row', alignItems: 'center', justifyContent: 'center', gap: L.tall ? 18 : 34,
      transform: `scale(${(0.3 + 0.7 * p) * (1 + 0.05 * beat)})`, opacity: p,
    }}>
      <div style={{ width: size, height: size, borderRadius: '50%', background: c, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.58, border: `10px solid ${INK}`, transform: `rotate(${Math.sin(t * 5) * 8}deg)` }}>{icon}</div>
      <div style={{ fontSize: L.tall ? 110 : 104, fontWeight: 700, color: '#fff', WebkitTextStroke: `14px ${INK}`, paintOrder: 'stroke fill' }}>{word}</div>
    </div>
  );
};

const Bubbles: React.FC<{ t: number; L: Layout; r: Resolved; sceneId: string }> = ({ t, L, r, sceneId }) => {
  const def = defFor(sceneId, L);
  return (
    <>
      {(def.bubbles ?? []).map((b, i) => {
        const a = at(b.from), e = at(b.to);
        if (t < a - 0.1 || t > e + 0.3) return null;
        const an = r.anchors.get(`${b.who}.C`);
        if (!an) return null;
        const p = prog(t, a - 0.1, a + 0.2) * (1 - prog(t, e, e + 0.25));
        const pos = toScreen(r, L, an.x, an.y + an.r * 1.2);
        const left = an.x < 0;
        return (
          <div key={i} style={{
            position: 'absolute', left: pos.left, top: pos.top, transform: `translate(${left ? '-30%' : '-70%'}, -100%) scale(${0.3 + 0.7 * p})`,
            transformOrigin: left ? '30% 100%' : '70% 100%', opacity: Math.min(1, p * 2),
          }}>
            <div style={{
              background: b.color ?? '#ffffff', color: INK, fontWeight: 700, fontSize: L.tall ? 62 : 56, padding: '12px 34px', borderRadius: 50,
              border: `6px solid ${INK}`, whiteSpace: 'nowrap', boxShadow: '0 8px 0 rgba(43,33,87,.3)',
            }}>{b.text}</div>
            <div style={{
              position: 'absolute', bottom: -26, left: left ? '24%' : '64%', width: 0, height: 0,
              borderLeft: '18px solid transparent', borderRight: '18px solid transparent', borderTop: `30px solid ${INK}`,
            }} />
          </div>
        );
      })}
    </>
  );
};

const EndCard: React.FC<{ t: number; L: Layout }> = ({ t, L }) => {
  const c = tl.cards[0];
  if (!c || t < c.from - 0.2) return null;
  const p = prog(t, c.from, c.from + 0.6);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: L.tall ? 330 : 790, display: 'flex', justifyContent: 'center', transform: `scale(${0.4 + 0.6 * p}) rotate(${Math.sin(t * 3) * 2}deg)`, opacity: p }}>
      <div style={{ fontSize: L.tall ? 104 : 110, fontWeight: 700, color: '#ffe066', WebkitTextStroke: `14px ${INK}`, paintOrder: 'stroke fill', textAlign: 'center', padding: '0 40px' }}>
        {c.text}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- composition
export const KindnessSong: React.FC<{ layout: 'wide' | 'tall' }> = ({ layout }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const L = layout === 'tall' ? TALL : WIDE;
  const { scene, r } = useFrameState(t, L);
  return (
    <AbsoluteFill style={{ background: '#2a2160', fontFamily: 'Fredoka, "Noto Color Emoji", sans-serif' }}>
      <style>{fontFace}</style>
      <Stage r={r} t={t} L={L} />
      <Bubbles t={t} L={L} r={r} sceneId={scene.id} />
      <Title t={t} L={L} />
      <SceneChip t={t} L={L} />
      <ActionBadge t={t} L={L} />
      <EndCard t={t} L={L} />
      <Lyrics t={t} L={L} />
      <Audio src={staticFile(tl.audio)} />
    </AbsoluteFill>
  );
};

/** Thumbnail frame. */
export const KindnessThumb: React.FC<{ layout: 'wide' | 'tall' }> = ({ layout }) => {
  const L = layout === 'tall' ? TALL : WIDE;
  const t = at('L61:3');
  const { r } = useFrameState(t, L);
  return (
    <AbsoluteFill style={{ background: '#2a2160', fontFamily: 'Fredoka, "Noto Color Emoji", sans-serif' }}>
      <style>{fontFace}</style>
      <Stage r={r} t={t} L={L} />
      <Title t={2.5} L={L} />
    </AbsoluteFill>
  );
};

export const kindnessFrames = Math.round(tl.total * FPS);
