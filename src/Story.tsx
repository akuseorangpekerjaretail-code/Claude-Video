import React from 'react';
import {
  AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame,
} from 'remotion';
import { stageAt } from './choreo';
import { Stage } from './Stage';
import { FPS, le, line, ls, prog, rnd, timeline, type Line, type Scene } from './timeline';

const XFADE = 0.6; // seconds of cross-fade between scenes

const fontFace = `
@font-face { font-family: Fredoka; font-weight: 500; src: url(${staticFile('fonts/fredoka-latin-500-normal.woff2')}) format('woff2'); }
@font-face { font-family: Fredoka; font-weight: 600; src: url(${staticFile('fonts/fredoka-latin-600-normal.woff2')}) format('woff2'); }
@font-face { font-family: Fredoka; font-weight: 700; src: url(${staticFile('fonts/fredoka-latin-700-normal.woff2')}) format('woff2'); }`;

const SPEAKERS: Record<string, { name: string; color: string }> = {
  narrator: { name: 'Storyteller', color: '#b9a6ff' },
  saturn: { name: 'Saturn', color: '#ffd36e' },
  mars: { name: 'Mars', color: '#ff8a5c' },
  jupiter: { name: 'Jupiter', color: '#e8b98a' },
  earth: { name: 'Earth', color: '#7fd6a8' },
  comet: { name: 'Little Comet', color: '#9fd0ff' },
  chant: { name: 'Sing along!', color: '#ff9fc6' },
};

// ---------------------------------------------------------------- background
const Twinkles: React.FC<{ t: number; n?: number }> = ({ t, n = 70 }) => (
  <AbsoluteFill>
    {Array.from({ length: n }, (_, i) => {
      const size = 2 + rnd(i * 3) * 4;
      const o = 0.25 + 0.75 * Math.max(0, Math.sin(t * (0.8 + rnd(i * 7) * 1.6) + rnd(i) * 6.28));
      return (
        <div key={i} style={{
          position: 'absolute', left: rnd(i * 11) * 1920, top: rnd(i * 13) * 1080, width: size, height: size,
          borderRadius: '50%', background: '#fff', opacity: o, boxShadow: `0 0 ${size * 3}px rgba(255,255,255,.8)`,
        }} />
      );
    })}
  </AbsoluteFill>
);

const SceneView: React.FC<{ scene: Scene; t: number }> = ({ scene, t }) => {
  const dur = scene.end - scene.start;
  const p = (t - scene.start) / dur;
  const scale = 1.06 + 0.06 * p;
  const pan = (p - 0.5) * 30;
  const sad = scene.id === 's5' ? prog(t, ls('l26'), ls('l26') + 1.2) : 0;
  return (
    <AbsoluteFill style={{ background: '#120a35', overflow: 'hidden' }}>
      <Img
        src={staticFile(`images/${scene.background}.jpg`)}
        style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${scale}) translateX(${pan}px)` }}
      />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 70% 60% at 50% 55%, transparent 40%, rgba(10,5,35,.55) 100%)' }} />
      <Twinkles t={t} />
      <Stage state={stageAt(scene.id, t)} />
      <AbsoluteFill style={{ background: '#0a0626', opacity: sad * 0.28 }} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- overlays
const Caption: React.FC<{ t: number }> = ({ t }) => {
  const l = timeline.lines.find((x) => t >= x.start - 0.15 && t < x.start + x.duration + Math.min(0.6, x.pause));
  if (!l || l.counting) return null;
  const sp = SPEAKERS[l.speaker];
  const appear = prog(t, l.start - 0.15, l.start + 0.15);
  const leave = 1 - prog(t, l.start + l.duration + Math.min(0.6, l.pause) - 0.25, l.start + l.duration + Math.min(0.6, l.pause));
  const o = Math.min(appear, leave);
  return (
    <div style={{
      position: 'absolute', left: 160, right: 160, bottom: 56, display: 'flex', flexDirection: 'column', alignItems: 'center',
      opacity: o, transform: `translateY(${(1 - appear) * 20}px)`,
    }}>
      <div style={{
        background: sp.color, color: '#1d1046', fontWeight: 700, fontSize: 30, padding: '6px 22px', borderRadius: 999,
        marginBottom: -14, zIndex: 1, boxShadow: '0 6px 18px rgba(0,0,0,.3)',
      }}>
        {l.chant ? '♪ ' : ''}{sp.name}{l.chant ? ' ♪' : ''}
      </div>
      <div style={{
        background: 'rgba(20,10,55,.72)', border: `3px solid ${sp.color}66`, borderRadius: 34, padding: '26px 40px 20px',
        fontSize: l.chant ? 54 : 46, fontWeight: 600, lineHeight: 1.3, textAlign: 'center', color: '#fff',
        boxShadow: '0 12px 40px rgba(0,0,0,.35)',
      }}>
        {l.words.map((w, i) => {
          const said = t >= w.s;
          const now = t >= w.s && t < w.e + 0.05;
          const k = now ? prog(t, w.s, w.s + 0.12) : 0;
          return (
            <span key={i} style={{
              display: 'inline-block', marginRight: '0.28em', color: said ? (now ? sp.color : '#fff7e8') : 'rgba(255,255,255,.55)',
              transform: `scale(${1 + 0.12 * k}) translateY(${-6 * k}px)`, textShadow: now ? `0 0 18px ${sp.color}` : 'none',
            }}>{w.w}</span>
          );
        })}
      </div>
    </div>
  );
};

/** Join-in prompts during the pauses the reading notes ask for. */
const Prompts: React.FC<{ t: number }> = ({ t }) => {
  const items: { from: number; to: number; text: string; color: string }[] = [
    { from: le('l06'), to: le('l06') + line('l06').pause, text: 'Can YOU help?', color: '#ffd36e' },
    { from: le('l03'), to: le('l03') + line('l03').pause, text: 'What happened?', color: '#b9a6ff' },
    ...['l08', 'l14', 'l21'].map((id) => ({ from: ls(id) - 0.4, to: le(id), text: 'Sing along!', color: '#ff9fc6' })),
  ];
  return (
    <>
      {items.map((it, i) => {
        const o = Math.min(prog(t, it.from, it.from + 0.35), 1 - prog(t, it.to - 0.3, it.to));
        if (o <= 0) return null;
        const wob = Math.sin(t * 5) * 4;
        return (
          <div key={i} style={{
            position: 'absolute', top: 60, left: 0, right: 0, textAlign: 'center', opacity: o,
            transform: `scale(${0.7 + 0.3 * o}) rotate(${wob * 0.4}deg)`,
          }}>
            <span style={{
              display: 'inline-block', fontSize: 72, fontWeight: 700, color: it.color, padding: '10px 44px', borderRadius: 999,
              background: 'rgba(20,10,55,.6)', textShadow: `0 0 30px ${it.color}`, border: `4px solid ${it.color}`,
            }}>{it.text}</span>
          </div>
        );
      })}
      {['l08', 'l14', 'l21'].map((id) => {
        const on = Math.min(prog(t, ls(id), ls(id) + 0.3), 1 - prog(t, le(id), le(id) + 0.5));
        if (on <= 0) return null;
        return Array.from({ length: 6 }, (_, k) => {
          const age = ((t - ls(id)) * 0.35 + k / 6) % 1;
          return (
            <div key={`${id}${k}`} style={{
              position: 'absolute', left: 260 + rnd(k * 9) * 1400, top: 820 - age * 600, fontSize: 64 + rnd(k) * 30,
              color: ['#ff9fc6', '#ffd36e', '#9fd0ff'][k % 3], opacity: on * Math.sin(age * Math.PI),
              transform: `rotate(${Math.sin(t * 3 + k) * 15}deg)`, textShadow: '0 0 20px currentColor',
            }}>{k % 2 ? '♪' : '♫'}</div>
          );
        });
      })}
    </>
  );
};

const CountNumbers: React.FC<{ t: number }> = ({ t }) => {
  const words = line('l35').words.slice(0, 7);
  return (
    <>
      {words.map((w, i) => {
        const p = prog(t, w.s, w.s + 0.3);
        const out = prog(t, (words[i + 1]?.s ?? w.s + 1.5) - 0.05, (words[i + 1]?.s ?? w.s + 1.5) + 0.25);
        const o = Math.min(p, 1 - out);
        if (o <= 0) return null;
        return (
          <div key={i} style={{
            position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center', fontSize: i === 6 ? 300 : 240, fontWeight: 700,
            color: '#ffd36e', opacity: o, transform: `scale(${0.4 + 0.6 * p + (i === 6 ? 0.1 * Math.sin(t * 8) : 0)})`,
            textShadow: '0 10px 0 #f59e3b, 0 0 60px rgba(255,211,110,.7)', lineHeight: 1,
          }}>{i + 1}</div>
        );
      })}
      {/* seven little ring dots that fill in as we count */}
      {t > ls('l34') && t < le('l35') + 1.2 && (
        <div style={{ position: 'absolute', bottom: 70, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 26 }}>
          {words.map((w, i) => {
            const on = prog(t, w.s + 0.3, w.s + 0.5);
            return (
              <div key={i} style={{
                width: 64, height: 64, borderRadius: '50%', border: '8px solid #ffd36e', opacity: 0.35 + 0.65 * on,
                background: on > 0.5 ? 'rgba(255,211,110,.35)' : 'transparent', transform: `scale(${1 + 0.3 * Math.sin(Math.PI * on)})`,
                boxShadow: on > 0.5 ? '0 0 24px #ffd36e' : 'none',
              }} />
            );
          })}
        </div>
      )}
    </>
  );
};

// ---------------------------------------------------------------- audio
const f = (s: number) => Math.round(s * FPS);
const MUSIC_LOOP_SECONDS = 37.894;

const sfxCues = (): { at: number; file: string; vol: number }[] => {
  const cues: { at: number; file: string; vol: number }[] = [];
  const wordAt = (l: Line, re: RegExp) => l.words.find((w) => re.test(w.w))?.s ?? l.start;
  for (const l of timeline.lines) {
    if (l.sfx === 'wheee') cues.push({ at: wordAt(l, /Wheee/i) - 0.1, file: 'wheee', vol: 0.35 });
    if (l.sfx === 'gasp') cues.push({ at: l.start - 0.1, file: 'gasp', vol: 0.4 });
    if (l.sfx === 'achoo') cues.push({ at: wordAt(l, /ACHOO/i) + 0.15, file: 'puff', vol: 0.5 });
    if (l.sfx === 'whoosh') cues.push({ at: wordAt(l, /WHOO/i) - 0.3, file: 'whoosh', vol: 0.6 });
  }
  line('l35').words.slice(0, 7).forEach((w, i) => cues.push({ at: w.s + 0.4, file: `ding${i + 1}`, vol: 0.4 }));
  cues.push({ at: timeline.scenes[0].start + 0.2, file: 'sparkle', vol: 0.35 });
  cues.push({ at: ls('l28') + 0.2, file: 'sparkle', vol: 0.35 });
  cues.push({ at: ls('l36'), file: 'sparkle', vol: 0.35 });
  return cues;
};

const AudioMix: React.FC = () => {
  const speechAt = (s: number) =>
    timeline.lines.some((l) => s >= l.start - 0.3 && s < l.start + l.duration + 0.3);
  return (
    <>
      <Audio
        src={staticFile('audio/music.wav')}
        loop
        loopVolumeCurveBehavior="extend"
        volume={(fr) => {
          const s = fr / FPS;
          const fadeIn = interpolate(s, [0, 1.5], [0, 1], { extrapolateRight: 'clamp' });
          const fadeOut = interpolate(s, [timeline.total - 3, timeline.total], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
          const bed = s < timeline.intro || s > timeline.outroStart ? 0.42 : speechAt(s) ? 0.12 : 0.24;
          return bed * fadeIn * fadeOut;
        }}
      />
      {timeline.lines.filter((l) => l.audio).map((l) => (
        <Sequence key={l.id} from={f(l.start)} durationInFrames={f(l.duration + 0.5)} layout="none">
          <Audio src={staticFile(l.audio!)} volume={1} />
        </Sequence>
      ))}
      {sfxCues().map((c, i) => (
        <Sequence key={`sfx${i}`} from={Math.max(0, f(c.at))} durationInFrames={f(2)} layout="none">
          <Audio src={staticFile(`audio/sfx/${c.file}.wav`)} volume={c.vol} />
        </Sequence>
      ))}
    </>
  );
};
export { MUSIC_LOOP_SECONDS };

// ---------------------------------------------------------------- main
export const Story: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  return (
    <AbsoluteFill style={{ background: '#120a35', fontFamily: 'Fredoka, sans-serif' }}>
      <style>{fontFace}</style>
      {timeline.scenes.map((s, i) => {
        const from = f(s.start - (i === 0 ? 0 : XFADE / 2));
        const to = f(s.end + XFADE / 2);
        return (
          <Sequence key={s.id} from={from} durationInFrames={to - from} name={s.name}>
            <AbsoluteFill style={{ opacity: i === 0 ? 1 : prog(t, s.start - XFADE / 2, s.start + XFADE / 2) }}>
              <SceneView scene={s} t={t} />
            </AbsoluteFill>
          </Sequence>
        );
      })}
      <Sequence from={0} durationInFrames={f(timeline.intro + XFADE / 2)} name="Title (Hyperframes)">
        <AbsoluteFill style={{ opacity: 1 - prog(t, timeline.intro - XFADE / 2, timeline.intro + XFADE / 2) }}>
          <OffthreadVideo src={staticFile('renders/title.mp4')} muted />
        </AbsoluteFill>
      </Sequence>
      <Sequence from={f(timeline.outroStart - XFADE / 2)} name="The End (Hyperframes)">
        <AbsoluteFill style={{ opacity: prog(t, timeline.outroStart - XFADE / 2, timeline.outroStart + XFADE / 2) }}>
          <OffthreadVideo src={staticFile('renders/end.mp4')} muted />
        </AbsoluteFill>
      </Sequence>
      <Caption t={t} />
      <Prompts t={t} />
      <CountNumbers t={t} />
      <AudioMix />
    </AbsoluteFill>
  );
};
