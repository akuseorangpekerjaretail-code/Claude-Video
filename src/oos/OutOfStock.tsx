import React from 'react';
import {
  AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig,
} from 'remotion';
import { SHOTS, viewOf } from './shots';
import tlJson from './timeline.json';

// ------------------------------------------------------------------ data
type Word = { w: string; s: number; e: number };
type Item = {
  id: string; start: number; end: number; who?: string; text?: string; words?: Word[]; audio?: string;
  shot?: string; shots?: string[]; cut?: [string, number]; react?: Record<string, string>;
  fx?: string; sfx?: string; insert?: string; card?: string; label?: string; cardTitle?: string; music?: string;
};
type Cast = { name: string; role: string; color: string; rest: string };
export const tl = tlJson as unknown as {
  total: number; items: Item[]; cast: Record<string, Cast>;
  shorts: { id: string; start: number; end: number; hook: string }[];
  title: string; episode: string; episodeTitle: string;
};
export const FPS = 30;
const items = tl.items;
const lines = items.filter((i) => !i.card);

const fontFace = `
@font-face { font-family: Fredoka; font-weight: 500; src: url(${staticFile('fonts/fredoka-latin-500-normal.woff2')}) format('woff2'); }
@font-face { font-family: Fredoka; font-weight: 600; src: url(${staticFile('fonts/fredoka-latin-600-normal.woff2')}) format('woff2'); }
@font-face { font-family: Fredoka; font-weight: 700; src: url(${staticFile('fonts/fredoka-latin-700-normal.woff2')}) format('woff2'); }`;

const COMIC = staticFile('oos/comic4x.jpg');
const ease = Easing.bezier(0.2, 0.8, 0.2, 1);
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/** The item on screen at time t (a line keeps the screen through the gap that follows it). */
const itemAt = (t: number) => {
  let cur = items[0];
  for (const it of items) { if (it.start <= t) cur = it; else break; }
  return cur;
};
const lineAt = (t: number) => {
  let cur = lines[0];
  for (const it of lines) { if (it.start <= t) cur = it; else break; }
  return cur;
};

const SEGMENTS = items.filter((i) => i.card === 'seg');
const segmentAt = (t: number) => {
  let s: Item | undefined;
  for (const it of SEGMENTS) if (it.start <= t) s = it;
  return s ? s.cardTitle! : 'COLD OPEN';
};

/** Which shot fills the main camera at time t. */
const mainShot = (ln: Item, t: number) => {
  const dur = Math.max(0.01, ln.end - ln.start);
  const p = (t - ln.start) / dur;
  if (ln.cut && p >= ln.cut[1]) return { id: ln.cut[0], since: ln.start + ln.cut[1] * dur };
  if (ln.shots) {
    const k = Math.min(ln.shots.length - 1, Math.max(0, Math.floor(p * ln.shots.length)));
    return { id: ln.shots[k], since: ln.start + (k * dur) / ln.shots.length };
  }
  return { id: ln.shot ?? 'A_giggle', since: ln.start };
};

const managerIn = (t: number) => {
  const a = items.find((i) => i.id === 's301')!.start - 0.3;
  const b = items.find((i) => i.id === 's312')!.end + 0.2;
  return t >= a && t < b;
};

// ------------------------------------------------------------------ camera
const Cam: React.FC<{
  shot: string; w: number; h: number; t: number; since: number; punchAt?: number; shake?: number; gray?: boolean;
  radius?: number; zoom?: number;
}> = ({ shot, w, h, t, since, punchAt, shake = 0, gray, radius = 28, zoom = 1 }) => {
  const s = SHOTS[shot] ?? SHOTS.A_giggle;
  const age = t - since;
  // slow push-in on every shot + a sharp punch on punchlines
  let z = zoom * (1 + Math.min(age, 8) * 0.012);
  if (punchAt !== undefined && t >= punchAt) {
    const k = t - punchAt;
    z *= 1 + 0.22 * interpolate(k, [0, 0.12, 2.5], [0, 1, 0.75], clamp);
  }
  const v = viewOf(s, w / h, z);
  const sc = h / v.h; // screen px per page px
  const sx = shake ? (rnd(Math.floor(t * 30)) - 0.5) * shake : 0;
  const sy = shake ? (rnd(Math.floor(t * 30) + 9) - 0.5) * shake : 0;
  const cutIn = interpolate(age, [0, 0.18], [1.06, 1], { ...clamp, easing: ease });
  return (
    <div style={{ width: w, height: h, overflow: 'hidden', borderRadius: radius, position: 'relative', background: '#120c08' }}>
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${cutIn})` }}>
      <Img
        src={COMIC}
        style={{
          position: 'absolute', width: 1024 * sc, height: 1536 * sc,
          left: -v.x * sc + sx, top: -v.y * sc + sy,
          filter: gray ? 'grayscale(1) brightness(0.55)' : undefined,
        }}
      />
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ captions (word-by-word, speaker coloured)
const chunkWords = (ws: Word[], max: number) => {
  const out: Word[][] = [];
  let cur: Word[] = [];
  for (const w of ws) {
    cur.push(w);
    if (cur.length >= max || /[.!?…:]["”]?$/.test(w.w)) { out.push(cur); cur = []; }
  }
  if (cur.length) out.push(cur);
  return out;
};

const Captions: React.FC<{ t: number; max: number; size: number; width: number; upper?: boolean }> = ({ t, max, size, width, upper }) => {
  const ln = lineAt(t);
  if (!ln.words?.length || t > ln.end + 0.15) return null;
  const color = tl.cast[ln.who!]?.color ?? '#fff';
  const chunks = chunkWords(ln.words, max);
  const chunk = chunks.find((c) => t <= c[c.length - 1].e + 0.05) ?? chunks[chunks.length - 1];
  const pop = interpolate(t - chunk[0].s, [0, 0.12], [0.86, 1], { ...clamp, easing: ease });
  return (
    <div style={{ width, textAlign: 'center', transform: `scale(${pop})`, lineHeight: 1.12 }}>
      {chunk.map((w, i) => {
        const on = t >= w.s - 0.02;
        const next = chunk[i + 1];
        const now = t >= w.s - 0.02 && (next ? t < next.s - 0.02 : t < w.e + 0.3);
        const txt = upper ? w.w.toUpperCase() : w.w;
        return (
          <span key={i} style={{
            display: 'inline-block', margin: `0 ${size * 0.2}px`, fontSize: size, fontWeight: 700,
            color: now ? color : on ? '#fff' : 'rgba(255,255,255,0.55)',
            transform: now ? 'translateY(-4px) scale(1.06)' : undefined,
            WebkitTextStroke: `${size * 0.12}px #140c06`, paintOrder: 'stroke fill',
            textShadow: `0 ${size * 0.08}px 0 #140c06`,
          }}>{txt}</span>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------------ name tag
const NameTag: React.FC<{ who: string; scale?: number; note?: string }> = ({ who, scale = 1, note }) => {
  const c = tl.cast[who];
  if (!c) return null;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 * scale }}>
      <div style={{
        background: c.color, color: '#1a0f08', fontWeight: 700, fontSize: 34 * scale, padding: `${4 * scale}px ${18 * scale}px`,
        borderRadius: 12 * scale, letterSpacing: 2 * scale,
      }}>{c.name}</div>
      <div style={{ color: '#fff', fontWeight: 600, fontSize: 24 * scale, opacity: 0.92, textShadow: '0 2px 6px #000' }}>{note ?? c.role}</div>
    </div>
  );
};

// ------------------------------------------------------------------ inserts (props drawn in code)
const Paper: React.FC<{ children: React.ReactNode; rot?: number; w?: number }> = ({ children, rot = -3, w = 720 }) => (
  <div style={{
    width: w, background: '#fbf7ee', padding: '44px 40px', transform: `rotate(${rot}deg)`, position: 'relative',
    boxShadow: '0 30px 60px rgba(0,0,0,0.55)', fontFamily: 'Fredoka', color: '#1b1b1b', textAlign: 'center',
  }}>
    {[-1, 1].map((s) => (
      <div key={s} style={{
        position: 'absolute', top: -18, [s < 0 ? 'left' : 'right']: 30, width: 130, height: 40,
        background: 'rgba(240,225,170,0.85)', transform: `rotate(${s * 8}deg)`,
      } as React.CSSProperties} />
    ))}
    {children}
  </div>
);

const Insert: React.FC<{ kind: string; age: number; scale: number }> = ({ kind, age, scale }) => {
  const pop = interpolate(age, [0, 0.25], [0.3, 1], { ...clamp, easing: Easing.bezier(0.3, 1.6, 0.5, 1) });
  const op = interpolate(age, [0, 0.12], [0, 1], clamp);
  const wrap = (el: React.ReactNode) => (
    <div style={{ transform: `scale(${pop * scale})`, opacity: op }}>{el}</div>
  );
  if (kind === 'sign') return wrap(
    <Paper>
      <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.1 }}>YES, WE HAVE STOCK.</div>
      <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.1, color: '#d22' }}>THIS IS ALL THE STOCK.</div>
      <div style={{ fontSize: 26, marginTop: 18, opacity: 0.6 }}>— management</div>
    </Paper>,
  );
  if (kind === 'box') return wrap(
    <div style={{
      width: 560, height: 360, background: 'linear-gradient(#c8955a,#a87440)', borderRadius: 10, position: 'relative',
      boxShadow: '0 30px 60px rgba(0,0,0,0.6), inset 0 -20px 0 rgba(0,0,0,0.12)',
    }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 60, background: 'rgba(0,0,0,0.12)' }} />
      <div style={{ position: 'absolute', left: '50%', top: 0, width: 70, height: '100%', marginLeft: -35, background: 'rgba(230,210,160,0.5)' }} />
      <div style={{
        position: 'absolute', left: 70, right: 70, top: 120, background: '#fff', padding: '18px 10px', transform: 'rotate(-2deg)',
        textAlign: 'center', fontWeight: 700, fontSize: 40, color: '#c11', border: '4px solid #c11', lineHeight: 1.1,
      }}>HOLD – DO NOT TOUCH<br />– MARCH –</div>
    </div>,
  );
  if (kind === 'shirts') {
    const n = Math.min(50, Math.floor(interpolate(age, [0, 2.2], [1, 50], clamp)));
    return wrap(
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 150, fontWeight: 700, color: '#fff', WebkitTextStroke: '14px #120a05', paintOrder: 'stroke fill' }}>×{n}</div>
        <div style={{ fontSize: 54, fontWeight: 700, color: '#ffb238', WebkitTextStroke: '8px #120a05', paintOrder: 'stroke fill' }}>SAME BLACK SHIRT</div>
      </div>,
    );
  }
  if (kind === 'question') return wrap(
    <div style={{
      background: '#fff', color: '#111', fontWeight: 700, fontSize: 66, padding: '26px 44px', borderRadius: 60,
      border: '8px solid #111', boxShadow: '12px 12px 0 #ffb238', transform: 'rotate(-4deg)', textAlign: 'center',
    }}>“IS THERE<br />MORE STOCK?”</div>,
  );
  if (kind.startsWith('q')) {
    const q: Record<string, string> = {
      q1: '“Can I try this on… at home… and bring it back next week?”',
      q2: '“Can you give me a discount because I’m your favourite customer?”',
      q3: '“Can you hold this for me for three months?”',
    };
    return wrap(
      <div style={{ width: 760, background: '#fff', borderRadius: 26, padding: '26px 34px', boxShadow: '0 24px 50px rgba(0,0,0,0.5)' }}>
        <div style={{ fontSize: 26, fontWeight: 700, color: '#e0457b', letterSpacing: 3 }}>REAL CUSTOMER QUESTION #{kind[1]}</div>
        <div style={{ fontSize: 44, fontWeight: 600, color: '#1a1a1a', marginTop: 8, lineHeight: 1.2 }}>{q[kind]}</div>
      </div>,
    );
  }
  return null;
};

// ------------------------------------------------------------------ cards
const TitleCard: React.FC<{ age: number; dur: number; w: number; h: number }> = ({ age, dur, w, h }) => {
  const inn = interpolate(age, [0, 0.4], [0, 1], { ...clamp, easing: ease });
  const out = interpolate(age, [dur - 0.35, dur], [1, 0], clamp);
  const big = Math.min(w, h * 1.4) / 9;
  return (
    <AbsoluteFill style={{ background: '#140b06', opacity: out, alignItems: 'center', justifyContent: 'center' }}>
      <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 45%, rgba(255,178,56,0.35), transparent 60%)' }} />
      <div style={{ transform: `scale(${0.7 + 0.3 * inn}) rotate(${(1 - inn) * -8}deg)`, textAlign: 'center' }}>
        <div style={{ fontSize: big * 0.32, color: '#ffb238', fontWeight: 700, letterSpacing: 8 }}>🎙️ THE RETAIL PODCAST</div>
        <div style={{
          fontSize: big, fontWeight: 700, color: '#fff', lineHeight: 1, WebkitTextStroke: `${big * 0.08}px #000`, paintOrder: 'stroke fill',
          textShadow: `0 ${big * 0.08}px 0 #ffb238`,
        }}>OUT OF<br />STOCK</div>
        <div style={{
          display: 'inline-block', marginTop: big * 0.3, background: '#ffb238', color: '#140b06', fontWeight: 700,
          fontSize: big * 0.3, padding: `${big * 0.05}px ${big * 0.25}px`, borderRadius: 999, opacity: interpolate(age, [0.5, 0.8], [0, 1], clamp),
        }}>{tl.episode.toUpperCase()} · “{tl.episodeTitle}”</div>
      </div>
    </AbsoluteFill>
  );
};

const SegCard: React.FC<{ age: number; dur: number; label: string; title: string; w: number }> = ({ age, dur, label, title, w }) => {
  const x = interpolate(age, [0, 0.35, dur - 0.35, dur], [-1.1, 0, 0, 1.1], { ...clamp, easing: ease });
  const s = w / 1920;
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <div style={{
        transform: `translateX(${x * w}px) rotate(-3deg)`, background: '#ffb238', padding: `${30 * s}px ${80 * s}px`,
        boxShadow: `0 ${20 * s}px 0 #140b06`, textAlign: 'center', minWidth: w * 0.7,
      }}>
        <div style={{ fontSize: 40 * Math.max(s, 0.75), fontWeight: 700, color: '#140b06', letterSpacing: 10 }}>{label}</div>
        <div style={{ fontSize: 110 * Math.max(s, 0.62), fontWeight: 700, color: '#fff', WebkitTextStroke: `${10 * s}px #140b06`, paintOrder: 'stroke fill', lineHeight: 1.05 }}>{title}</div>
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ fx overlays
const Confetti: React.FC<{ age: number; w: number; h: number }> = ({ age, w, h }) => (
  <AbsoluteFill style={{ pointerEvents: 'none' }}>
    {Array.from({ length: 70 }, (_, i) => {
      const x = rnd(i) * w;
      const y = -60 + (age * (350 + rnd(i + 3) * 500)) - rnd(i + 7) * 300;
      const c = ['#ffb238', '#ff7aa8', '#b98cff', '#5fd1ff', '#7dffb0'][i % 5];
      return <div key={i} style={{
        position: 'absolute', left: x + Math.sin(age * 3 + i) * 30, top: y, width: 16, height: 26, background: c,
        transform: `rotate(${age * 300 + i * 40}deg)`, opacity: y < h ? 1 : 0,
      }} />;
    })}
  </AbsoluteFill>
);

const Cta: React.FC<{ age: number; kind: string; scale: number }> = ({ age, kind, scale }) => {
  const pop = interpolate(age, [0.3, 0.6], [0, 1], { ...clamp, easing: Easing.bezier(0.3, 1.6, 0.5, 1) });
  const bounce = 1 + 0.04 * Math.sin(age * 8);
  return (
    <div style={{
      transform: `scale(${pop * bounce * scale})`, background: '#fff', borderRadius: 999, padding: '16px 34px',
      fontSize: 42, fontWeight: 700, color: '#140b06', boxShadow: '0 10px 0 #e0457b', display: 'flex', gap: 14, alignItems: 'center',
    }}>
      {kind === 'follow' ? <>❤️ FOLLOW for weekly comics</> : <>💬 COMMENT your weirdest customer</>}
    </div>
  );
};

// ------------------------------------------------------------------ the shared "scene state"
const useScene = (t: number) => {
  const it = itemAt(t);
  const ln = lineAt(t);
  const shot = mainShot(ln, t);
  const punchAt = ln.fx === 'punch' ? ln.start : undefined;
  const shake = ln.fx === 'shake' && t - ln.start < 0.6 ? 14 : 0;
  const lightOn = interpolate(t, [0.55, 0.62], [0, 1], clamp);
  const last = lines[lines.length - 1];
  const lightOff = interpolate(t, [last.end + 0.15, last.end + 0.25], [1, 0], clamp);
  return { it, ln, shot, punchAt, shake, light: lightOn * lightOff };
};

const castTiles = (t: number) => ['amira', 'liza', 'hanis', managerIn(t) ? 'manager' : 'aiman'];

const tileShot = (who: string, ln: Item, t: number) => {
  if (ln.who === who) {
    const id = mainShot(ln, t).id;
    return SHOTS[id]?.who === who ? id : tl.cast[who].rest;
  }
  return ln.react?.[who] ?? tl.cast[who].rest;
};

// ------------------------------------------------------------------ audio
const AudioTrack: React.FC<{ from: number; to: number; short?: boolean }> = ({ from, to, short }) => {
  const f = (s: number) => Math.round((s - from) * FPS);
  const titleItem = items.find((i) => i.card === 'title')!;
  const musicStart = short ? from : titleItem.start;
  const outro = items.find((i) => i.music === 'outro')!;
  const bedLen = 91.4;
  const loops = [];
  for (let s = musicStart; s < to; s += bedLen) loops.push(s);
  return (
    <>
      {items.filter((i) => i.audio && i.end > from && i.start < to).map((i) => (
        <Sequence key={i.id} from={f(i.start)} durationInFrames={Math.ceil((i.end - i.start) * FPS) + 2}>
          <Audio src={staticFile(i.audio!)} startFrom={Math.max(0, Math.round((from - i.start) * FPS))} />
        </Sequence>
      ))}
      {items.filter((i) => i.sfx && i.start >= from - 0.01 && i.start < to).map((i) => (
        <Sequence key={`x${i.id}`} from={Math.max(0, f(i.start) - (i.sfx === 'click' ? 2 : 0))} durationInFrames={FPS * 3}>
          <Audio src={staticFile(`oos/sfx/${i.sfx}.wav`)} volume={i.sfx === 'boom' ? 0.55 : 0.7} />
        </Sequence>
      ))}
      {items.filter((i) => i.card === 'seg' && i.start >= from && i.start < to).map((i) => (
        <Sequence key={`w${i.id}`} from={f(i.start)} durationInFrames={FPS}>
          <Audio src={staticFile('oos/sfx/whoosh.wav')} volume={0.5} />
        </Sequence>
      ))}
      {items.filter((i) => i.insert && i.start >= from && i.start < to).map((i) => (
        <Sequence key={`p${i.id}`} from={f(i.start)} durationInFrames={FPS}>
          <Audio src={staticFile('oos/sfx/pop.wav')} volume={0.5} />
        </Sequence>
      ))}
      {!short && (
        <Sequence from={f(titleItem.start)} durationInFrames={FPS * 4}>
          <Audio src={staticFile('oos/music/sting.wav')} volume={0.8} />
        </Sequence>
      )}
      {loops.map((s, k) => (
        <Sequence key={`m${k}`} from={f(s)} durationInFrames={Math.round(Math.min(bedLen, to - s) * FPS)}>
          <Audio
            src={staticFile('oos/music/bed.wav')}
            volume={(fr) => {
              const tt = s + fr / FPS;
              const seg = items.find((i) => i.card === 'seg' && tt >= i.start && tt < i.end);
              let v = seg ? 0.32 : tt >= outro.start ? 0.24 : 0.085;
              v *= interpolate(tt, [musicStart, musicStart + 1], [0, 1], clamp);
              v *= interpolate(tt, [to - 1.5, to], [1, 0], clamp);
              return v;
            }}
          />
        </Sequence>
      ))}
    </>
  );
};

// ------------------------------------------------------------------ 16:9 episode
export const Episode: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const { it, ln, shot, punchAt, shake, light } = useScene(t);
  const tiles = castTiles(t);
  const insertAge = ln.insert ? t - ln.start : -1;
  const castWho = SHOTS[shot.id]?.who ?? ln.who!;
  return (
    <AbsoluteFill style={{ fontFamily: 'Fredoka', background: '#0d0805' }}>
      <style>{fontFace}</style>
      <Img src={staticFile('oos/bg16.jpg')} style={{ position: 'absolute', width: '100%', height: '100%' }} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 35% 40%, rgba(255,200,120,0.18), rgba(0,0,0,0.55) 70%)' }} />

      {/* main camera */}
      <div style={{ position: 'absolute', left: 56, top: 110, boxShadow: '0 30px 80px rgba(0,0,0,0.6)', borderRadius: 30, border: `5px solid ${tl.cast[castWho]?.color ?? '#fff'}` }}>
        <Cam shot={shot.id} w={1080} h={770} t={t} since={shot.since} punchAt={punchAt} shake={shake} gray={ln.fx === 'freeze'} zoom={shot.id.startsWith('W_') ? 1 : 1.3} />
        <div style={{ position: 'absolute', left: 28, bottom: 24 }}>
          <NameTag who={castWho} note={castWho === 'aiman' ? 'Not here today 👀' : undefined} />
        </div>
        {ln.fx === 'freeze' && (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 90, color: '#fff', fontWeight: 700, WebkitTextStroke: '10px #000', paintOrder: 'stroke fill' }}>
            *cricket noises*
          </div>
        )}
        {ln.insert && insertAge >= 0 && (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Insert kind={ln.insert} age={insertAge} scale={0.95} />
          </div>
        )}
      </div>

      {/* top bar */}
      <div style={{ position: 'absolute', left: 56, top: 30, display: 'flex', alignItems: 'center', gap: 18 }}>
        <div style={{ fontSize: 44, fontWeight: 700, color: '#fff', WebkitTextStroke: '6px #000', paintOrder: 'stroke fill' }}>🎙️ OUT OF STOCK</div>
        <div style={{ background: '#ffb238', color: '#140b06', fontWeight: 700, fontSize: 26, padding: '4px 16px', borderRadius: 999 }}>EP 1</div>
        <div style={{ background: 'rgba(0,0,0,0.55)', color: '#fff', fontWeight: 600, fontSize: 26, padding: '4px 18px', borderRadius: 999 }}>{segmentAt(t)}</div>
      </div>
      <div style={{ position: 'absolute', right: 60, top: 36, display: 'flex', alignItems: 'center', gap: 12, color: '#fff', fontSize: 28, fontWeight: 700 }}>
        <div style={{ width: 22, height: 22, borderRadius: 11, background: '#ff3b3b', opacity: Math.floor(t * 1.6) % 2 ? 0.25 : 1 }} />
        REC {String(Math.floor(t / 60)).padStart(2, '0')}:{String(Math.floor(t % 60)).padStart(2, '0')}
      </div>

      {/* multicam grid */}
      <div style={{ position: 'absolute', left: 1180, top: 110, display: 'grid', gridTemplateColumns: '310px 310px', gap: 18 }}>
        {tiles.map((who) => {
          const on = ln.who === who && t < ln.end + 0.1 && !!ln.words?.length;
          const off = who === 'aiman';
          const sh = tileShot(who, ln, t);
          const lvl = on ? 0.4 + 0.6 * rnd(Math.floor(t * 12) + who.length) : 0;
          return (
            <div key={who} style={{ position: 'relative', borderRadius: 22, border: `5px solid ${on ? tl.cast[who].color : 'rgba(255,255,255,0.15)'}`, boxShadow: on ? `0 0 30px ${tl.cast[who].color}` : undefined }}>
              <Cam shot={sh} w={300} h={366} t={t} since={0} gray={off} radius={18} zoom={1.15} />
              <div style={{ position: 'absolute', left: 10, bottom: 10, background: 'rgba(0,0,0,0.65)', color: tl.cast[who].color, fontWeight: 700, fontSize: 22, padding: '2px 12px', borderRadius: 10 }}>
                {tl.cast[who].name}{off ? ' · OFFLINE' : ''}
              </div>
              {on && (
                <div style={{ position: 'absolute', right: 12, bottom: 14, display: 'flex', gap: 4, alignItems: 'flex-end', height: 30 }}>
                  {[0, 1, 2, 3].map((k) => <div key={k} style={{ width: 6, borderRadius: 3, background: tl.cast[who].color, height: 6 + 24 * Math.min(1, lvl * (0.5 + rnd(Math.floor(t * 12) + k))) }} />)}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* captions */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 912, display: 'flex', justifyContent: 'center' }}>
        <Captions t={t} max={7} size={70} width={1820} />
      </div>

      {(ln.fx === 'cta' || ln.fx === 'follow') && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 800, display: 'flex', justifyContent: 'center' }}>
          <Cta age={t - ln.start} kind={ln.fx} scale={1} />
        </div>
      )}
      {ln.fx === 'enter' && t - ln.start < 3 && (
        <div style={{ position: 'absolute', right: 60, top: 900, background: '#fff', borderRadius: 16, padding: '12px 22px', fontSize: 28, fontWeight: 700, color: '#140b06', opacity: interpolate(t - ln.start, [-0.3, 0, 2.6, 3], [0, 1, 1, 0], clamp) }}>
          ☕ MANAGER joined the podcast
        </div>
      )}
      {ln.fx === 'confetti' && <Confetti age={t - ln.start} w={1920} h={1080} />}
      {punchAt !== undefined && t - punchAt < 0.1 && <AbsoluteFill style={{ background: '#fff', opacity: 0.35 * (1 - (t - punchAt) / 0.1) }} />}

      {it.card === 'title' && <TitleCard age={t - it.start} dur={it.end - it.start} w={1920} h={1080} />}
      {it.card === 'seg' && <SegCard age={t - it.start} dur={it.end - it.start} label={it.label!} title={it.cardTitle!} w={1920} />}

      {/* ring light: dark room until it clicks on, dark again after "Go home." */}
      <AbsoluteFill style={{ background: '#000', opacity: 1 - light }} />
      {t > tl.total - 1.4 && (
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 60, fontWeight: 700, opacity: interpolate(t, [tl.total - 1.3, tl.total - 1], [0, 1], clamp) }}>
          SEE YOU NEXT WEEK 👋
        </AbsoluteFill>
      )}
      <AudioTrack from={0} to={tl.total} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 9:16 shorts
export const Short: React.FC<{ idx: number }> = ({ idx }) => {
  const s = tl.shorts[idx];
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = s.start + frame / FPS;
  const { ln, shot, punchAt, shake } = useScene(t);
  const castWho = SHOTS[shot.id]?.who ?? ln.who!;
  const rel = frame / FPS;
  const hookBig = interpolate(rel, [0, 0.25, 2.4, 2.8], [0.6, 1, 1, 0], { ...clamp, easing: ease });
  const tiles = castTiles(t).filter((w) => w !== 'aiman' || !managerIn(t)).slice(0, 4).filter((w) => w !== castWho).slice(0, 3);
  const insertAge = ln.insert ? t - ln.start : -1;
  const endCard = interpolate(frame, [durationInFrames - 26, durationInFrames - 14], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ fontFamily: 'Fredoka', background: '#0d0805' }}>
      <style>{fontFace}</style>
      <Img src={staticFile('oos/bg916.jpg')} style={{ position: 'absolute', width: '100%', height: '100%' }} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 40%, rgba(255,200,120,0.18), rgba(0,0,0,0.6) 75%)' }} />

      {/* persistent hook (top), large for the first seconds */}
      <div style={{ position: 'absolute', left: 50, right: 50, top: 150, textAlign: 'center' }}>
        <div style={{
          display: 'inline-block', background: '#fff', color: '#140b06', fontWeight: 700, fontSize: 52, lineHeight: 1.15,
          padding: '18px 30px', borderRadius: 26, boxShadow: '0 10px 0 #ffb238', transform: `rotate(-1.5deg) scale(${0.85 + 0.15 * Math.max(hookBig, 0)})`,
        }}>{s.hook}</div>
      </div>

      <div style={{ position: 'absolute', left: 40, top: 400, borderRadius: 34, border: `6px solid ${tl.cast[castWho]?.color ?? '#fff'}`, boxShadow: '0 30px 80px rgba(0,0,0,0.6)' }}>
        <Cam shot={shot.id} w={988} h={940} t={t} since={shot.since} punchAt={punchAt} shake={shake} gray={ln.fx === 'freeze'} radius={28} zoom={shot.id.startsWith('W_') ? 1 : 1.2} />
        <div style={{ position: 'absolute', left: 24, top: 22 }}>
          <NameTag who={castWho} scale={1.05} note={castWho === 'aiman' ? 'Not here today 👀' : ''} />
        </div>
        {ln.fx === 'freeze' && (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, color: '#fff', fontWeight: 700, WebkitTextStroke: '10px #000', paintOrder: 'stroke fill' }}>*crickets*</div>
        )}
        {ln.insert && insertAge >= 0 && (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Insert kind={ln.insert} age={insertAge} scale={1.05} />
          </div>
        )}
      </div>

      {/* captions sit across the lower camera edge: eyes stay on the face and the words */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1210, display: 'flex', justifyContent: 'center' }}>
        <Captions t={t} max={3} size={92} width={1000} upper />
      </div>

      <div style={{ position: 'absolute', left: 40, right: 40, top: 1400, display: 'flex', gap: 20, justifyContent: 'center' }}>
        {tiles.map((who) => (
          <div key={who} style={{ position: 'relative', borderRadius: 20, border: '4px solid rgba(255,255,255,0.2)' }}>
            <Cam shot={tileShot(who, ln, t)} w={300} h={260} t={t} since={0} radius={16} gray={who === 'aiman'} zoom={1.25} />
            <div style={{ position: 'absolute', left: 8, bottom: 8, background: 'rgba(0,0,0,0.65)', color: tl.cast[who].color, fontWeight: 700, fontSize: 24, padding: '2px 12px', borderRadius: 10 }}>{tl.cast[who].name}</div>
          </div>
        ))}
      </div>

      <div style={{ position: 'absolute', left: 0, right: 0, top: 80, textAlign: 'center', color: '#fff', fontWeight: 700, fontSize: 34, letterSpacing: 3, opacity: 0.9 }}>
        🎙️ OUT OF STOCK · EP 1
      </div>
      {ln.fx === 'confetti' && <Confetti age={t - ln.start} w={1080} h={1920} />}
      {punchAt !== undefined && t - punchAt < 0.1 && <AbsoluteFill style={{ background: '#fff', opacity: 0.35 * (1 - (t - punchAt) / 0.1) }} />}
      {t < 0.62 && <AbsoluteFill style={{ background: '#000', opacity: 1 - interpolate(t, [0.55, 0.62], [0, 1], clamp) }} />}
      <AbsoluteFill style={{ background: 'rgba(10,6,3,0.85)', opacity: endCard, alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ color: '#fff', fontSize: 74, fontWeight: 700, textAlign: 'center', lineHeight: 1.15, transform: `scale(${0.8 + 0.2 * endCard})` }}>
          FULL EPISODE<br />ON YOUTUBE 🎙️<br /><span style={{ color: '#ffb238', fontSize: 52 }}>Follow for Ep 2</span>
        </div>
      </AbsoluteFill>
      <AudioTrack from={s.start} to={s.end} short />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ thumbnails
export const Thumb: React.FC<{ vertical?: boolean }> = ({ vertical }) => {
  const W = vertical ? 1080 : 1280, H = vertical ? 1920 : 720;
  return (
    <AbsoluteFill style={{ fontFamily: 'Fredoka', background: '#140b06' }}>
      <style>{fontFace}</style>
      <div style={{ position: 'absolute', right: 0, top: 0 }}>
        <Cam shot="L_mad" w={vertical ? W : W * 0.52} h={vertical ? H * 0.52 : H} t={0} since={-1} radius={0} zoom={1.45} />
      </div>
      <div style={{ position: 'absolute', left: 0, bottom: 0 }}>
        <Cam shot="A_shock" w={vertical ? W : W * 0.48} h={vertical ? H * 0.48 : H} t={0} since={-1} radius={0} zoom={1.45} />
      </div>
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, transparent 40%, rgba(0,0,0,0.55))' }} />
      <div style={{
        position: 'absolute', left: vertical ? 40 : 30, right: vertical ? 40 : 30, top: vertical ? 860 : 380, textAlign: 'center',
      }}>
        <div style={{
          display: 'inline-block', background: '#fff', fontWeight: 700, fontSize: vertical ? 110 : 92, lineHeight: 1, color: '#140b06',
          padding: '18px 30px', border: '8px solid #140b06', boxShadow: '12px 12px 0 #ffb238', transform: 'rotate(-3deg)',
        }}>“MORE STOCK?”</div>
      </div>
      <div style={{
        position: 'absolute', left: 30, bottom: vertical ? 120 : 30, fontWeight: 700, fontSize: vertical ? 64 : 54, color: '#fff',
        WebkitTextStroke: '8px #000', paintOrder: 'stroke fill',
      }}>She was <span style={{ color: '#ffb238' }}>INSIDE</span> the stock 💀</div>
    </AbsoluteFill>
  );
};
