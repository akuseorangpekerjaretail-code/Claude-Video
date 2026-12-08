// "Five Little Planets!" sing-along: flat-vector three.js stage + Remotion edit, synced to the song.
// One component renders both the 16:9 and the 9:16 video; the layout adapts to the frame size.
import { ThreeCanvas } from '@remotion/three';
import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { CameraRig, Cloud, Disc, Fish, Heart, INK, Planet, Rock, Rocket, Sky, SpeedLines, Star, Swirl, Tree, Wave, OrbitRing, Arc } from './Flat';
import { BUILDERS, CAST, Ctx, Stage, makeCtx } from './scenes';
import { FPS, SHOTS, beatOf, clamp01, line, pop, prog, rnd, shotAt, tl } from './tl';

export const fontFace = `
@font-face { font-family: Fredoka; font-weight: 600; src: url(${staticFile('fonts/fredoka-latin-600-normal.woff2')}) format('woff2'); }
@font-face { font-family: Fredoka; font-weight: 700; src: url(${staticFile('fonts/fredoka-latin-700-normal.woff2')}) format('woff2'); }`;
export const FONT = 'Fredoka, "Noto Color Emoji", sans-serif';
const SPARK = ['#ffe45e', '#ff8fc8', '#7fe0ff', '#b9ff7a', '#ffffff', '#ffa94a'];

export const stageAt = (t: number, c: Ctx): Stage => {
  const s = shotAt(t);
  return BUILDERS[s.type](t, s, c);
};

// ---------------------------------------------------------------- 3D stage
export const Stage3D: React.FC<{ st: Stage; t: number; c: Ctx }> = ({ st, t, c }) => {
  const { fx, cam } = st;
  const vw = c.W / cam.zoom, vh = c.H / cam.zoom;
  const confN = Math.round((fx.confetti ?? 0) * 46);
  return (
    <ThreeCanvas
      width={c.W}
      height={c.H}
      orthographic
      flat
      camera={{ position: [0, 0, 3000], near: 1, far: 7000, zoom: 1 }}
      gl={{ antialias: true, preserveDrawingBuffer: true }}
      style={{ position: 'absolute', inset: 0 }}
    >
      <CameraRig {...cam} />
      <Sky sky={st.sky} cam={cam} W={c.W} H={c.H} t={t} />
      {fx.moon && fx.moon.o > 0.01 && (
        <group position={[fx.moon.x, fx.moon.y, -900]}>
          <Disc r={fx.moon.r * 1.5} color="#fff6c8" opacity={0.15 * fx.moon.o} z={-1} />
          <Disc r={fx.moon.r + 5} color={INK} opacity={fx.moon.o} z={-0.5} />
          <Disc r={fx.moon.r} color="#fff3b0" opacity={fx.moon.o} />
          <Disc x={fx.moon.r * 0.4} y={fx.moon.r * 0.35} r={fx.moon.r * 0.16} color="#f0dc8a" opacity={fx.moon.o} z={0.1} />
          <Disc x={-fx.moon.r * 0.45} y={-fx.moon.r * 0.45} r={fx.moon.r * 0.1} color="#f0dc8a" opacity={fx.moon.o} z={0.1} />
          <Arc x={-fx.moon.r * 0.3} y={fx.moon.r * 0.05} r={fx.moon.r * 0.15} w={fx.moon.r * 0.06} start={1.15 * Math.PI} len={0.7 * Math.PI} color={INK} opacity={fx.moon.o} z={0.2} />
          <Arc x={fx.moon.r * 0.3} y={fx.moon.r * 0.05} r={fx.moon.r * 0.15} w={fx.moon.r * 0.06} start={1.15 * Math.PI} len={0.7 * Math.PI} color={INK} opacity={fx.moon.o} z={0.2} />
        </group>
      )}
      {(fx.rings ?? []).map((r, k) => <OrbitRing key={`r${k}`} x={r.x} y={r.y} rx={r.rx} ry={r.ry} color={r.c} opacity={r.o} w={r.w} z={-400 + k} />)}
      {fx.pad && (
        <group position={[fx.pad.x, fx.pad.y, -20]}>
          <mesh position={[0, -18, -0.2]} scale={[262, 48, 1]}><planeGeometry /><meshBasicMaterial color={INK} toneMapped={false} /></mesh>
          <mesh position={[0, -18, 0]} scale={[250, 36, 1]}><planeGeometry /><meshBasicMaterial color="#8a86c8" toneMapped={false} /></mesh>
          {[-1, 0, 1].map((k) => <mesh key={k} position={[k * 80, -18, 0.1]} scale={[34, 36, 1]}><planeGeometry /><meshBasicMaterial color="#ffd23a" toneMapped={false} /></mesh>)}
        </group>
      )}
      {(fx.sils ?? []).filter((s) => s.o > 0.01).map((s, k) => (
        <group key={`s${k}`} position={[s.x, s.y, -10]}>
          <Disc r={s.r + 7} color="#b3a6ff" opacity={s.o} z={-0.2} />
          <Disc r={s.r} color="#5546ad" opacity={s.o} />
        </group>
      ))}
      {st.sun && <Planet p={st.sun} t={t} />}
      {(fx.clouds ?? []).filter((cl) => cl.z < 0).map((cl, k) => <Cloud key={`cb${k}`} x={cl.x} y={cl.y} s={cl.s} opacity={cl.o} z={cl.z} />)}
      {(fx.speed ?? []).filter((s) => s.o > 0.01).map((s, k) => <SpeedLines key={`sp${k}`} x={s.x} y={s.y} dir={s.dir} len={s.len} opacity={s.o} />)}
      {(fx.swirls ?? []).filter((s) => s.o > 0.01).slice(1).map((s, k) => <group key={`swb${k}`} position={[0, 0, -60]}><Swirl x={s.x} y={s.y} r={s.r} spin={s.spin} opacity={s.o} /></group>)}
      {st.planets.map((p, k) => <Planet key={`${p.kind}${k}`} p={p} t={t} />)}
      {(fx.swirls ?? []).filter((s) => s.o > 0.01).slice(0, 1).map((s, k) => <group key={`sw${k}`} position={[0, 0, 20]}><Swirl x={s.x} y={s.y} r={s.r} spin={s.spin} opacity={s.o} /></group>)}
      {(fx.clouds ?? []).filter((cl) => cl.z >= 0).map((cl, k) => <Cloud key={`cf${k}`} x={cl.x} y={cl.y} s={cl.s} opacity={cl.o} z={cl.z} />)}
      {(fx.trees ?? []).filter((x) => x.s > 0.5).map((x, k) => <group key={`t${k}`} position={[0, 0, 30]}><Tree {...x} /></group>)}
      {(fx.waves ?? []).filter((x) => x.o > 0.01).map((x, k) => <group key={`w${k}`} position={[0, 0, 30]}><Wave {...x} opacity={x.o} /></group>)}
      {(fx.fish ?? []).map((x, k) => <group key={`f${k}`} position={[0, 0, 30]}><Fish x={x.x} y={x.y} s={x.s} rot={x.rot} color={x.c} /></group>)}
      {(fx.rocks ?? []).map((x, k) => <Rock key={`k${k}`} {...x} />)}
      {(fx.puffs ?? []).filter((p) => p.o > 0.01).map((p, k) => (
        <group key={`p${k}`} position={[p.x, p.y, 20 + k]}>
          <Disc r={p.r + 4} color="#8f86d8" opacity={p.o} z={-0.2} />
          <Disc r={p.r} color="#f3efff" opacity={p.o} />
        </group>
      ))}
      {st.rocket && <Rocket r={st.rocket} t={t} />}
      {(fx.hearts ?? []).filter((h) => h.s > 0.5).map((h, k) => <Heart key={`h${k}`} x={h.x} y={h.y} z={400 + k} s={h.s} rot={h.rot} opacity={h.o} />)}
      {(fx.sparkles ?? []).filter((s) => s.s > 0.5).map((s, k) => <Star key={`k${k}`} x={s.x} y={s.y} z={450 + k * 0.5} s={s.s} color={s.c} rot={s.rot} opacity={s.o} />)}
      {Array.from({ length: confN }, (_, i) => {
        const sp = 140 + rnd(i * 3.3) * 120;
        const py = cam.y + vh / 2 + 40 - ((t * sp + rnd(i * 5.1) * (vh + 80)) % (vh + 80));
        const px = cam.x + (rnd(i * 7.7) - 0.5) * vw + Math.sin(t * 2 + i) * 30;
        const col = SPARK[i % SPARK.length];
        return i % 3 === 0 ? (
          <Star key={`c${i}`} x={px} y={py} z={600 + i * 0.1} s={14} color={col} rot={t * 3 + i} five />
        ) : (
          <mesh key={`c${i}`} position={[px, py, 600 + i * 0.1]} rotation={[0, 0, t * 4 + i]} scale={[22, 11 * Math.abs(Math.cos(t * 5 + i)) + 3, 1]}>
            <planeGeometry />
            <meshBasicMaterial color={col} toneMapped={false} />
          </mesh>
        );
      })}
    </ThreeCanvas>
  );
};

// ---------------------------------------------------------------- 2D overlays (labels, numbers, lyrics)
export const outline = (w: number, col = INK): React.CSSProperties => ({ WebkitTextStroke: `${w}px ${col}`, paintOrder: 'stroke fill' });
const toScreen = (st: Stage, c: Ctx, x: number, y: number) => ({
  sx: c.W / 2 + (x - st.cam.x) * st.cam.zoom,
  sy: c.H / 2 - (y - st.cam.y) * st.cam.zoom,
});

const Overlay: React.FC<{ st: Stage; c: Ctx; t: number }> = ({ st, c, t }) => {
  const { ui } = st;
  const z = st.cam.zoom;
  return (
    <>
      {(ui.badges ?? []).filter((b) => b.p > 0.01).map((b, k) => {
        const { sx, sy } = toScreen(st, c, b.x, b.y);
        const col = CAST[(b.n - 1) % 5].color;
        const size = b.size * z;
        return (
          <div key={`b${k}`} style={{
            position: 'absolute', left: sx - size / 2, top: sy - size / 2, width: size, height: size, borderRadius: '50%',
            background: col, border: `${size * 0.07}px solid ${INK}`, boxShadow: `0 ${size * 0.06}px 0 ${INK}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${b.p}) rotate(${Math.sin(t * 3 + k) * 6}deg)`,
            fontSize: size * 0.66, fontWeight: 700, color: '#fff', ...outline(size * 0.08),
          }}>{b.n}</div>
        );
      })}
      {(ui.tags ?? []).filter((g) => g.p > 0.01).map((g, k) => {
        const { sx, sy } = toScreen(st, c, g.x, g.y);
        const fs = (c.portrait ? 68 : 62) * Math.max(1, z * 0.9);
        return (
          <div key={`g${k}`} style={{ position: 'absolute', left: sx - 300, width: 600, top: sy - fs * 0.7, display: 'flex', justifyContent: 'center', transform: `scale(${g.p})` }}>
            <div style={{ background: g.color, color: '#fff', fontSize: fs, fontWeight: 700, padding: `${fs * 0.08}px ${fs * 0.5}px`, borderRadius: 999, border: `5px solid ${INK}`, boxShadow: `0 6px 0 ${INK}`, ...outline(7) }}>
              {g.text}
            </div>
          </div>
        );
      })}
      {(ui.big ?? []).filter((b) => b.p > 0.01 && b.size > 0).map((b, k) => {
        const { sx, sy } = toScreen(st, c, b.x, b.y);
        return (
          <div key={`n${k}`} style={{
            position: 'absolute', left: sx - 800, width: 1600, top: sy - b.size * 0.62, textAlign: 'center', fontSize: b.size, lineHeight: 1.2,
            fontWeight: 700, color: b.color, transform: `scale(${b.p}) rotate(${b.rot ?? 0}rad)`, ...outline(b.size * 0.09),
            textShadow: `0 ${b.size * 0.06}px 0 ${INK}`, whiteSpace: 'nowrap',
          }}>{b.text}</div>
        );
      })}
      {ui.action && ui.action.p > 0.01 && (
        <div style={{ position: 'absolute', top: c.portrait ? 150 : 40, left: 0, right: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24, transform: `scale(${ui.action.p * (1 + 0.06 * Math.exp(-((beatOf(t) % 1 + 1) % 1) * 6))})` }}>
          <div style={{ width: 130, height: 130, borderRadius: '50%', background: ui.action.color, border: `7px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80 }}>{ui.action.icon}</div>
          <div style={{ fontSize: c.portrait ? 84 : 90, fontWeight: 700, color: '#fff', ...outline(12), textShadow: `0 7px 0 ${INK}` }}>{ui.action.word}</div>
        </div>
      )}
      {ui.title !== undefined && <Title p={ui.title} t={t} c={c} />}
      {ui.bye !== undefined && ui.bye > 0 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: c.portrait ? 330 : 120, textAlign: 'center', transform: `scale(${pop(ui.bye, 0, 0.6)})` }}>
          <div style={{ fontSize: c.portrait ? 170 : 190, fontWeight: 700, color: '#ffd23a', ...outline(20), textShadow: `0 14px 0 ${INK}`, transform: `rotate(${Math.sin(t * 4) * 3}deg)` }}>Bye-bye! 👋</div>
          <div style={{ marginTop: 10, fontSize: c.portrait ? 66 : 64, fontWeight: 700, color: '#ffffff', ...outline(10) }}>🪐 Five Little Planets!</div>
        </div>
      )}
    </>
  );
};

const TITLE = 'Five Little Planets!';
const Title: React.FC<{ p: number; t: number; c: Ctx }> = ({ p, t, c }) => {
  const fs = c.portrait ? 132 : 150;
  const words = TITLE.split(' ');
  let n = 0;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: c.portrait ? 260 : 120, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div style={{ fontSize: fs * 0.9, transform: `scale(${pop(t, 0.15, 0.5)}) rotate(${Math.sin(t * 3) * 10}deg)`, marginBottom: c.portrait ? 10 : -10 }}>🪐</div>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', maxWidth: c.portrait ? 900 : 1700, columnGap: fs * 0.3, lineHeight: 1.1 }}>
        {words.map((w, wi) => (
          <span key={wi} style={{ whiteSpace: 'nowrap' }}>
            {w.split('').map((ch, i) => {
              const k = n++;
              const lp = pop(t, 0.3 + k * 0.05, 0.4);
              const bob = Math.sin(t * 5 - k * 0.5) * 8;
              const col = ['#ffd23a', '#ff8fc8', '#7fe0ff', '#b9ff7a', '#ffa94a'][k % 5];
              return (
                <span key={i} style={{ display: 'inline-block', fontSize: fs, fontWeight: 700, color: col, transform: `translateY(${bob + (1 - lp) * 80}px) scale(${lp})`, ...outline(fs * 0.1), textShadow: `0 ${fs * 0.07}px 0 ${INK}` }}>{ch}</span>
              );
            })}
          </span>
        ))}
      </div>
      <div style={{ opacity: clamp01(p * 2 - 1), marginTop: 18, fontSize: fs * 0.32, fontWeight: 600, color: '#fff', ...outline(8) }}>A counting song in space</div>
    </div>
  );
};

/** Karaoke lyrics: big, rounded, the sung word lights up and hops. Kids' answers in pink capitals. */
const Lyrics: React.FC<{ t: number; c: Ctx }> = ({ t, c }) => {
  const l = [...tl.lines].reverse().find((x) => t >= x.start - 0.3 && t < x.end + 0.45);
  if (!l) return null;
  const inP = prog(t, l.start - 0.3, l.start - 0.05);
  const outP = prog(t, l.end + 0.2, l.end + 0.45);
  const fs = c.portrait ? 74 : 70;
  return (
    <div style={{
      position: 'absolute', left: c.portrait ? 70 : 120, right: c.portrait ? 70 : 120, bottom: c.portrait ? 300 : 46,
      display: 'flex', justifyContent: 'center', opacity: inP * (1 - outP), transform: `translateY(${(1 - inP) * 24}px)`,
    }}>
      <div style={{ textAlign: 'center', fontSize: fs, fontWeight: 700, lineHeight: 1.22, background: 'rgba(30,20,80,0.55)', borderRadius: 40, padding: '10px 36px 16px' }}>
        {l.words.map((w, i) => {
          const now = t >= w.s && t < Math.max(w.e, w.s + 0.25);
          const said = t >= w.s;
          const k = now ? Math.sin(prog(t, w.s, w.s + 0.24) * Math.PI) : 0;
          const hot = w.resp ? '#ff7ab8' : '#ffd23a';
          return (
            <span key={i} style={{
              display: 'inline-block', marginRight: '0.24em', color: said ? (now ? hot : w.resp ? '#ffc2df' : '#ffffff') : 'rgba(255,255,255,.62)',
              ...outline(10), transform: `translateY(${-14 * k}px) scale(${1 + 0.14 * k})`, textShadow: `0 6px 0 ${INK}`,
            }}>{w.w}</span>
          );
        })}
      </div>
    </div>
  );
};

/** Soft star wipe that hides the cut at the start of each song section. */
const SECTION_CUTS = SHOTS.filter((s, i) => i > 0 && s.lines[0] && line(s.lines[0]).sec !== (SHOTS[i - 1].lines.length ? line(SHOTS[i - 1].lines[0]).sec : 'intro')).map((s) => s.start);
const StarWipe: React.FC<{ t: number; c: Ctx }> = ({ t, c }) => {
  const T = SECTION_CUTS.find((x) => t > x - 0.3 && t < x + 0.4);
  if (T === undefined) return null;
  const cover = Math.hypot(c.W, c.H) / 150;
  const star = (sc: number) => Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5 + (t - T) * 1.2;
    const r = (i % 2 ? 42 : 100) * sc;
    return `${c.W / 2 + Math.cos(a) * r},${c.H / 2 + Math.sin(a) * r}`;
  }).join(' L ');
  if (t < T) {
    // A big yellow star grows over the old shot...
    const sc = cover * prog(t, T - 0.3, T, (x) => x * x);
    return (
      <svg width={c.W} height={c.H} style={{ position: 'absolute', inset: 0 }}>
        <path d={`M ${star(sc)} Z`} fill="#ffd23a" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      </svg>
    );
  }
  // ...then a star-shaped window opens onto the new one.
  const sc = cover * prog(t, T, T + 0.4, (x) => 1 - (1 - x) ** 2);
  return (
    <svg width={c.W} height={c.H} style={{ position: 'absolute', inset: 0 }}>
      <path d={`M -10 -10 H ${c.W + 10} V ${c.H + 10} H -10 Z M ${star(Math.max(0.001, sc))} Z`} fill="#ffd23a" fillRule="evenodd" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    </svg>
  );
};

// ---------------------------------------------------------------- composition
export const FivePlanets: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const t = frame / FPS;
  const c = makeCtx(width, height);
  const st = stageAt(t, c);
  const fadeOut = prog(t, tl.total - 0.7, tl.total - 0.05);
  return (
    <AbsoluteFill style={{ background: '#140f40', fontFamily: FONT }}>
      <style>{fontFace}</style>
      <Stage3D st={st} t={t} c={c} />
      <Overlay st={st} c={c} t={t} />
      <Lyrics t={t} c={c} />
      <StarWipe t={t} c={c} />
      {fadeOut > 0 && <AbsoluteFill style={{ background: '#0d0a33', opacity: fadeOut }} />}
      <Audio src={staticFile('planets/song.wav')} />
    </AbsoluteFill>
  );
};

/** Cover / thumbnail frame. */
export const FivePlanetsThumb: React.FC = () => {
  const { width, height } = useVideoConfig();
  const c = makeCtx(width, height);
  const t = 59.4;
  const st = stageAt(t, c);
  st.ui = {};
  st.planets = st.planets.map((p) => ({ ...p, expr: 'joy', talk: 0.6 }));
  const fs = c.portrait ? 150 : 140;
  return (
    <AbsoluteFill style={{ background: '#140f40', fontFamily: FONT }}>
      <style>{fontFace}</style>
      <Stage3D st={st} t={t} c={c} />
      <div style={{ position: 'absolute', left: 30, right: 30, top: c.portrait ? 1250 : 700, textAlign: 'center', fontSize: fs, fontWeight: 700, lineHeight: 1.02, color: '#ffd23a', ...outline(fs * 0.12), textShadow: `0 12px 0 ${INK}` }}>
        Five Little Planets! 🪐
      </div>
    </AbsoluteFill>
  );
};
