// "Moon Phases Song" (16:9): Lulu Moon teaches the phases. SVG 2.5D cast over a three.js starfield.
import React from 'react';
import { AbsoluteFill, Audio, Easing, staticFile, useCurrentFrame } from 'remotion';
import { Banana, Cloud, Earth, Lulu, LuluState, PhaseIcon, Sun, star } from './Characters';
import { Burst, Stars3D } from './Stars3D';
import { BAR, BEAT, FPS, beatPulse, bump, mix, prog, rnd, spoken, talkOf, tl, win, wordTime } from './timeline';

const W = 1920;
const H = 1080;
const fontFace = `
@font-face { font-family: Fredoka; font-weight: 600; src: url(${staticFile('fonts/fredoka-latin-600-normal.woff2')}) format('woff2'); }
@font-face { font-family: Fredoka; font-weight: 700; src: url(${staticFile('fonts/fredoka-latin-700-normal.woff2')}) format('woff2'); }`;

export const PHASES: { p: number; name: string }[] = [
  { p: 0, name: 'New Moon' }, { p: 0.125, name: 'Waxing Crescent' }, { p: 0.25, name: 'First Quarter' }, { p: 0.375, name: 'Waxing Gibbous' },
  { p: 0.5, name: 'Full Moon' }, { p: 0.625, name: 'Waning Gibbous' }, { p: 0.75, name: 'Last Quarter' }, { p: 0.875, name: 'Waning Crescent' },
];
const B = (b: number) => b * BAR;
const ease = Easing.out(Easing.back(1.6));

type St = {
  lulu: LuluState; sun?: { x: number; y: number; R: number; talk?: number; wave?: number; shine?: number };
  earth?: { x: number; y: number; R: number; talk?: number; wow?: number; wave?: number };
  banana?: { x: number; y: number; s: number; rot: number; wink: number };
  label?: { text: string; phase: number; color: string; a: number };
  dark: number; camZ: number; bursts: Burst[]; orbit?: { x: number; y: number; rx: number; ry: number; a: number };
  rays?: number; outline?: number; count?: { n: string; t0: number }[]; strip?: { a: number; cur: number };
  arrow?: { up: boolean; a: number; text: string }; spot?: { x: number; y: number; a: number };
  zzz?: number; bubble?: number; title?: number; cloud?: number; endcard?: number; waxwan?: number;
};

const PK = spoken('peekaboo').start;
const BANANA = spoken('banana').start;
const WOW = spoken('wow').start;
const WAKE = 0.95; // hook: eyes snap open
const step = (t: number, b0: number, values: number[], per = 1, glide = 0.35) => {
  // phase by bar with eased glides between values
  const i = Math.max(0, Math.min(values.length - 1, Math.floor((t - B(b0)) / (per * BAR))));
  const prev = values[Math.max(0, i - 1)];
  const tt = (t - B(b0) - i * per * BAR) / glide;
  const p = i === 0 ? 1 : Math.min(1, Math.max(0, tt));
  const e = Easing.inOut(Easing.cubic)(p);
  let a = prev, b = values[i];
  if (b < a - 0.5) b += 1;
  return a + (b - a) * e;
};

function stateAt(t: number): St {
  const b = t / BAR;
  const bob = Math.sin(t * 1.8) * 10;
  const bp = beatPulse(t);
  const talk = talkOf('lulu', t);
  const base: LuluState = { x: 960, y: 470 + bob, R: 250, phase: 0.5, open: 1, mouth: 'smile', talk, sx: 1 + 0.025 * bp, sy: 1 - 0.025 * bp };
  const st: St = { lulu: base, dark: 0, camZ: 1000, bursts: [] };
  const lab = (text: string, phase: number, b0: number, b1: number, color = '#ffe680') => ({ text, phase, color, a: win(t, B(b0), B(b1), 0.25) });

  // ---- global bursts
  st.bursts = [
    { t0: WAKE + 0.05, x: 960, y: 420, n: 30, speed: 600 },
    { t0: B(2) + 0.2, x: 960, y: 180, color: '#ffd1f0' },
    { t0: PK, x: 960, y: 470, n: 40, speed: 700 },
    { t0: B(34), x: 960, y: 470, n: 44, speed: 750 },
    { t0: WOW, x: 330, y: 760, color: '#9fe0ff' },
    { t0: B(54), x: 960, y: 300, n: 40, speed: 700, color: '#ffd1f0' },
    { t0: B(66) + 0.3, x: 960, y: 380, n: 30 },
  ];

  if (b < 2) {
    // HOOK: huge sleepy face on frame 1, snore bubble pops, eyes snap open, pull back
    const awake = t >= WAKE;
    const pop = bump(t, WAKE, 0.45);
    const pull = prog(t, B(1.4), B(2.4));
    st.lulu = { ...base, R: mix(440, 260, pull), y: mix(560, 470, pull) + bob * 0.5, phase: 0.5, open: awake ? 1 : 0, mouth: awake ? 'grin' : 'o', talk: awake ? talk : 0, sx: 1 + 0.16 * pop, sy: 1 - 0.14 * pop, look: [0, 0] };
    st.bubble = awake ? 0 : prog(t, 0, WAKE * 0.95, Easing.out(Easing.quad));
    st.zzz = awake ? 0 : 1;
    st.camZ = mix(700, 1000, pull);
    return st;
  }
  if (b < 4) {
    // TITLE: title bounces in, Lulu floats and yawns
    const yawn = win(t, B(3.05), B(3.65), 0.12);
    st.lulu = { ...base, y: 560 + bob, R: 230, open: 1 - 0.5 * yawn, mouth: yawn > 0.5 ? 'yawn' : 'smile', talk: yawn > 0.5 ? 0 : talk };
    st.title = prog(t, B(2), B(2) + 0.6, ease);
    return st;
  }
  if (b < 10) {
    // ORBIT: the Sun shines, Lulu circles the Earth (top-down picture, lit side faces the Sun)
    const inn = prog(t, B(4), B(4) + 0.8, ease);
    const a = ((t - B(4)) / (6 * BAR)) * Math.PI * 2 + Math.PI / 2;
    const ox = 1150, oy = 540;
    st.orbit = { x: ox, y: oy, rx: 380, ry: 210, a: inn };
    st.sun = { x: mix(-200, 260, inn), y: 520, R: 150, shine: win(t, B(8), B(10), 0.3), talk: 0 };
    st.earth = { x: ox, y: oy, R: 105, wave: win(t, B(6), B(7), 0.2) };
    const lx = ox + Math.cos(a) * 380, ly = oy + Math.sin(a) * 210;
    const front = Math.sin(a) > 0;
    st.lulu = { ...base, x: lx, y: ly, R: front ? 88 : 72, phase: 0.75, glow: 1 + 0.6 * win(t, B(8), B(9), 0.2), look: [-1, 0], cap: true };
    st.rays = inn * (0.6 + 0.4 * win(t, B(8), B(10), 0.3));
    st.label = { text: 'The Sun lights up the Moon', phase: 0.75, color: '#ffd36e', a: win(t, B(8), B(10), 0.3) };
    return st;
  }
  if (b < 14) {
    // ALWAYS ROUND: dashed outline; then the lit part sweeps around; one, two, three!
    const sweep = prog(t, B(12), B(13.2), Easing.inOut(Easing.quad));
    st.lulu = { ...base, phase: 0.5 + sweep, mouth: 'grin' };
    st.outline = win(t, B(10), B(12.2), 0.3);
    st.sun = { x: mix(-200, 170, win(t, B(11.8), B(13.4), 0.5)), y: 200, R: 90 };
    st.count = ['one', 'two', 'three'].map((w, i) => ({ n: String(i + 1), t0: wordTime(new RegExp(`^${w}`, 'i'), B(13)) }));
    return st;
  }
  const chorusAt = [14, 37, 54].find((c) => b >= c && b < c + 8);
  if (chorusAt !== undefined && chorusAt !== 54) {
    // CHORUS: dancing Lulu, phases change with the words; icon row underneath
    const local = t - B(chorusAt);
    let phase: number;
    if (local < 4 * BAR) phase = PHASES[Math.floor(local / (BAR / 2)) % 8].p;
    else if (local < 6 * BAR) {
      const thin = wordTime(/^Thin/i, B(chorusAt + 4) - 0.3), half = wordTime(/^half/i, thin), round = wordTime(/^round/i, half);
      phase = local < thin - B(chorusAt) ? 0.0 : t < half ? 0.125 : t < round ? 0.25 : 0.5;
    } else phase = PHASES[Math.floor((local - 6 * BAR) / (BAR / 4)) % 8].p;
    const hop = Math.abs(Math.sin((t / BEAT) * Math.PI));
    st.lulu = { ...base, y: 430 - hop * 30, R: 230, phase, rot: Math.sin((t / BEAT) * Math.PI) * 0.1, mouth: 'grin' };
    st.strip = { a: win(t, B(chorusAt), B(chorusAt + 8), 0.3), cur: phase };
    return st;
  }
  if (b < 27) {
    // NEW MOON: dark sky, Lulu hides... spotlight searches... PEEK-A-BOO!
    const peek = t >= PK - 0.05;
    const look = Math.sin(t * 2.2);
    st.dark = 0.45 * win(t, B(22), B(27), 0.4);
    const pop = bump(t, PK - 0.05, 0.5);
    const hiding = b >= 24 && !peek;
    st.lulu = {
      ...base, phase: 0, open: hiding ? 0 : 1, mouth: peek ? 'grin' : 'o', talk: peek ? talk : 0,
      look: peek ? [0, 0] : [look, 0.3], eyeGlow: hiding ? 0 : 0.9, sx: 1 + 0.18 * pop, sy: 1 - 0.15 * pop, backlight: peek ? prog(t, B(25.8), B(26.3)) : 0,
    };
    if (peek && t > PK + 0.6) st.lulu.mouth = 'smile';
    st.spot = b >= 24 && !peek ? { x: mix(250, 1500, prog(t, B(24), PK - 0.1, Easing.inOut(Easing.sin))) + Math.sin(t * 3) * 90, y: 480 + Math.cos(t * 2.3) * 120, a: win(t, B(24), PK, 0.2) } : undefined;
    st.sun = { x: 1500, y: 230, R: 70, shine: 0.5 };
    if (b < 25.7) st.sun = { ...st.sun, x: mix(2200, 1500, prog(t, B(25.6), B(26.2))) };
    else st.sun = { ...st.sun, x: 1500 };
    st.label = lab('New Moon', 0, 22, 27);
    return st;
  }
  if (b < 30) {
    // WAXING CRESCENT + banana joke
    const bin = prog(t, B(28), B(28) + 0.7, ease);
    const bout = prog(t, BANANA + 1.3, BANANA + 2.0, Easing.in(Easing.back(1.4)));
    const annoyed = t >= BANANA - 0.1 && t < BANANA + 1.6;
    st.lulu = { ...base, x: mix(960, 800, bin * (1 - bout)), phase: 0.125, mouth: annoyed ? 'pout' : 'smile', rot: annoyed ? Math.sin(t * 22) * 0.06 : 0, look: annoyed ? [1, 0] : [0, 0] };
    if (t > BANANA + 1.05 && t < BANANA + 1.6) st.lulu.mouth = 'grin';
    st.banana = bin > 0 ? { x: mix(2200, 1340, bin) + bout * 900, y: 460 + Math.sin(t * 3) * 14, s: 1.1, rot: -18 + Math.sin(t * 2) * 6 - bout * 40, wink: win(t, wordTime(/^ba/i, B(28)), wordTime(/^ba/i, B(28)) + 0.6, 0.05) } : undefined;
    st.label = lab('Waxing Crescent', 0.125, 27, 30);
    return st;
  }
  if (b < 32) {
    st.lulu = { ...base, phase: 0.25, look: b < 31 ? [-1, 0] : [1, 0] };
    st.label = lab('First Quarter', 0.25, 30, 32);
    return st;
  }
  if (b < 34) {
    const grow = prog(t, B(32.2), B(34));
    st.lulu = { ...base, R: mix(240, 285, grow), phase: 0.375, puff: win(t, B(33), B(34), 0.2), mouth: 'grin' };
    st.label = lab('Waxing Gibbous', 0.375, 32, 34);
    return st;
  }
  if (b < 37) {
    // FULL MOON: big glow, twirl, Earth says wow
    const twirl = prog(t, B(35), B(35.8), Easing.inOut(Easing.cubic));
    const ein = prog(t, WOW - 0.6, WOW, ease);
    st.lulu = { ...base, R: 285, phase: 0.5, glow: 1.6, rot: twirl * Math.PI * 2, mouth: 'grin' };
    st.rays = win(t, B(34), B(37), 0.3);
    st.earth = ein > 0 ? { x: 330, y: mix(1300, 780, ein), R: 120, talk: talkOf('earth', t), wow: win(t, WOW, WOW + 1.5, 0.1) } : undefined;
    st.label = lab('Full Moon', 0.5, 34, 37);
    return st;
  }
  if (b < 49) {
    // BRIDGE: waxing = growing, waning = going
    const g = b < 47;
    const p = prog(t, B(g ? 45 : 47), B(g ? 47 : 49), Easing.inOut(Easing.quad));
    const R = g ? mix(170, 290, p) : mix(290, 170, p);
    st.lulu = { ...base, R, phase: g ? mix(0.02, 0.5, p) : mix(0.5, 0.98, p), mouth: 'grin', y: 470 + bob };
    st.arrow = { up: g, a: win(t, B(g ? 45 : 47), B(g ? 47 : 49), 0.2), text: g ? 'WAXING = growing' : 'WANING = going' };
    return st;
  }
  if (b < 54) {
    // WANING: sleepier and sleepier ... then wake up for the last chorus!
    const ph = step(t, 49, [0.625, 0.75, 0.875, 1.0]);
    const sleepy = prog(t, B(49), B(52.6));
    const yawn = win(t, B(50.5), B(50.95), 0.1);
    const wake = t >= B(53.5);
    st.lulu = { ...base, phase: b >= 53.5 ? 0.5 : ph, open: wake ? 1 : yawn > 0.5 ? 0.3 : mix(0.95, 0.12, sleepy), mouth: yawn > 0.5 ? 'yawn' : wake ? 'grin' : 'smile', talk: yawn > 0.5 ? 0 : talk };
    if (wake) {
      const pop = bump(t, B(53.5), 0.4);
      st.lulu.sx = 1 + 0.15 * pop;
      st.lulu.sy = 1 - 0.13 * pop;
    }
    const names = ['Waning Gibbous', 'Last Quarter', 'Waning Crescent', 'New Moon'];
    const i = Math.min(3, Math.floor(b - 49));
    st.label = b < 53 ? { text: names[i], phase: [0.625, 0.75, 0.875, 0][i], color: '#c9b6ff', a: win(t, B(49 + i), B(50 + i), 0.15) } : undefined;
    st.dark = 0.3 * prog(t, B(51), B(53)) * (wake ? 0 : 1);
    st.zzz = b >= 52.6 && !wake ? 1 : 0;
    return st;
  }
  if (b < 62) {
    // FINAL CHORUS: the phase strip, Lulu hops along it
    const i = Math.min(7, Math.floor(b - 54));
    const f = b - 54 - i;
    const xs = (k: number) => 210 + k * 214;
    const hop = Math.sin(Math.min(1, f / 0.35) * Math.PI);
    const x = f < 0.35 && i > 0 ? mix(xs(i - 1), xs(i), Easing.inOut(Easing.quad)(f / 0.35)) : xs(i);
    st.lulu = { ...base, x, y: 700 - hop * 110, R: 150, phase: PHASES[i].p === 0 ? 0.02 : PHASES[i].p, mouth: 'grin', eyeGlow: PHASES[i].p === 0 ? 0.8 : 0 };
    st.strip = { a: 1, cur: PHASES[i].p };
    return st;
  }
  // OUTRO + END CARD
  const sleepy = prog(t, B(64.5), B(65.6));
  st.cloud = prog(t, B(62), B(62.8), ease);
  st.lulu = { ...base, y: 430 + bob * 0.5, R: 230, phase: 0.15, open: t > B(65.5) ? 0 : mix(1, 0.4, sleepy), mouth: t > B(65.5) ? 'o' : 'smile', rot: -0.12 };
  st.sun = { x: mix(-200, 260, prog(t, B(62), B(63), ease)), y: 300, R: 110, wave: 1 };
  st.earth = { x: mix(2200, 1660, prog(t, B(62.3), B(63.3), ease)), y: 760, R: 110, wave: 1 };
  st.zzz = t > B(65.5) ? 1 : 0;
  st.dark = 0.15;
  st.endcard = prog(t, B(66), B(66.6), ease);
  return st;
}

// ---------------------------------------------------------------- overlays
const Label: React.FC<{ l: NonNullable<St['label']> }> = ({ l }) => (
  <div style={{ position: 'absolute', top: 52, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: l.a, transform: `scale(${0.7 + 0.3 * l.a})` }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 22, background: 'rgba(40,20,100,0.72)', border: `5px solid ${l.color}`, borderRadius: 60, padding: '10px 40px 10px 16px', boxShadow: '0 8px 30px rgba(0,0,0,0.35)' }}>
      <svg width={84} height={84} viewBox="-42 -42 84 84"><PhaseIcon x={0} y={0} R={36} phase={l.phase} id="lbl" /></svg>
      <span style={{ fontFamily: 'Fredoka', fontWeight: 700, fontSize: 70, color: l.color, WebkitTextStroke: '3px #2a1460', paintOrder: 'stroke', letterSpacing: 1 }}>{l.text}</span>
    </div>
  </div>
);

const Lyrics: React.FC<{ t: number }> = ({ t }) => {
  const line = tl.lines.find((l) => l.kind === 'sung' && t >= l.start - 0.5 && t <= l.end + 0.5);
  if (!line) return null;
  const a = win(t, line.start - 0.5, line.end + 0.5, 0.15);
  return (
    <div style={{ position: 'absolute', bottom: 34, left: 60, right: 60, display: 'flex', justifyContent: 'center', opacity: a }}>
      <div style={{ background: 'rgba(30,14,80,0.55)', borderRadius: 40, padding: '8px 36px', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 20px' }}>
        {line.words.map((w, k) => {
          const on = t >= w.s - 0.03;
          const pop = bump(t, w.s - 0.03, 0.3);
          return (
            <span key={k} style={{ fontFamily: 'Fredoka', fontWeight: 700, fontSize: 68, color: on ? '#ffe14d' : '#ffffff', WebkitTextStroke: '6px #2a1460', paintOrder: 'stroke', display: 'inline-block', transform: `translateY(${-10 * pop}px) scale(${1 + 0.12 * pop})` }}>{w.w}</span>
          );
        })}
      </div>
    </div>
  );
};

const Bubble: React.FC<{ t: number }> = ({ t }) => {
  const l = tl.lines.find((x) => x.kind === 'spoken' && t >= x.start - 0.1 && t <= x.end + 0.8);
  if (!l) return null;
  const a = win(t, l.start - 0.1, l.end + 0.8, 0.12);
  const pos: Record<string, [number, number]> = { lulu: [960, 120], earth: [330, 560], whisper: [960, 160] };
  let [x, y] = pos[l.speaker] ?? [960, 140];
  if (l.id === 'night' || l.id === 'hook') y = 90;
  const big = l.id === 'peekaboo';
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, 0) scale(${(0.6 + 0.4 * a) * (big ? 1.25 : 1)})`, opacity: a }}>
      <div style={{ background: l.speaker === 'whisper' ? 'rgba(255,255,255,0.18)' : '#ffffff', color: l.speaker === 'whisper' ? '#e6deff' : '#2a1460', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 56, padding: '14px 36px', borderRadius: 50, whiteSpace: 'nowrap', boxShadow: '0 6px 24px rgba(0,0,0,0.3)', fontStyle: l.speaker === 'whisper' ? 'italic' : 'normal' }}>
        {l.words.map((w, k) => <span key={k} style={{ opacity: t >= w.s - 0.05 ? 1 : 0.35 }}>{w.w} </span>)}
      </div>
    </div>
  );
};

const Title: React.FC<{ p: number; t: number }> = ({ p, t }) => {
  const letters = 'MOON PHASES SONG'.split('');
  const out = prog(t, B(3.7), B(4));
  return (
    <div style={{ position: 'absolute', top: 70, left: 0, right: 0, textAlign: 'center', opacity: 1 - out }}>
      {letters.map((c, k) => {
        const lp = prog(t, B(2) + k * 0.05, B(2) + k * 0.05 + 0.5, ease);
        return (
          <span key={k} style={{ display: 'inline-block', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 150, color: ['#ffe14d', '#ff9fd1', '#8fe3ff', '#b6ff8f'][k % 4], WebkitTextStroke: '10px #2a1460', paintOrder: 'stroke', transform: `translateY(${(1 - lp) * -300 + Math.sin(t * 5 + k) * 6}px) rotate(${Math.sin(t * 3 + k) * 4}deg)`, opacity: p > 0 ? lp : 0, width: c === ' ' ? 50 : undefined }}>{c}</span>
        );
      })}
    </div>
  );
};

const EndCard: React.FC<{ a: number; t: number }> = ({ a, t }) => (
  <AbsoluteFill style={{ background: `rgba(30,12,80,${0.6 * a})`, alignItems: 'center', justifyContent: 'center', opacity: a }}>
    <div style={{ fontFamily: 'Fredoka', fontWeight: 700, fontSize: 120, color: '#ffe14d', WebkitTextStroke: '9px #2a1460', paintOrder: 'stroke', transform: `scale(${0.6 + 0.4 * a})` }}>Little Star Songs</div>
    <div style={{ fontFamily: 'Fredoka', fontWeight: 600, fontSize: 64, color: '#ffffff', WebkitTextStroke: '5px #2a1460', paintOrder: 'stroke', marginTop: 10 }}>Sing again with Lulu Moon!</div>
    <div style={{ marginTop: 40, background: '#ff4d6d', borderRadius: 30, padding: '16px 54px', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 60, color: '#fff', boxShadow: '0 8px 0 #b3203d', transform: `scale(${1 + 0.06 * Math.sin(t * 6)})` }}>⭐ SUBSCRIBE</div>
  </AbsoluteFill>
);

// ---------------------------------------------------------------- scene
export const MoonScene: React.FC<{ t: number }> = ({ t }) => {
  const st = stateAt(t);
  const L = st.lulu;
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, #2a1170 0%, #3d2a9e 45%, #24307e 100%)' }}>
      <style>{fontFace}</style>
      <Stars3D t={t} dim={1 - st.dark * 1.3} camZ={st.camZ} drift={0} bursts={st.bursts} />
      <AbsoluteFill style={{ background: '#0b0626', opacity: st.dark }} />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
        {st.rays !== undefined && st.rays > 0 && !st.orbit && (
          <g transform={`translate(${L.x} ${L.y}) rotate(${t * 15})`} opacity={st.rays * 0.5}>
            {Array.from({ length: 16 }, (_, k) => <path key={k} transform={`rotate(${k * 22.5})`} d={`M -30 0 L 30 0 L 0 ${-L.R * 2.4} Z`} fill="#fff3b0" opacity={0.35} />)}
          </g>
        )}
        {st.orbit && (
          <g opacity={st.orbit.a}>
            <ellipse cx={st.orbit.x} cy={st.orbit.y} rx={st.orbit.rx} ry={st.orbit.ry} fill="none" stroke="#d9ccff" strokeWidth={5} strokeDasharray="18 16" strokeDashoffset={-t * 40} opacity={0.6} />
            {st.rays! > 0 && Array.from({ length: 5 }, (_, k) => (
              <line key={k} x1={st.sun!.x + 170} y1={340 + k * 90} x2={1700} y2={340 + k * 90} stroke="#ffe680" strokeWidth={8} strokeDasharray="30 40" strokeDashoffset={-t * 160} strokeLinecap="round" opacity={0.35 * st.rays!} />
            ))}
          </g>
        )}
        {st.sun && <Sun {...st.sun} t={t} />}
        {st.cloud !== undefined && st.cloud > 0 && <Cloud x={L.x + 20} y={L.y + L.R * 0.95} w={L.R * 2.4 * st.cloud} />}
        {st.orbit && Math.sin(((t - B(4)) / (6 * BAR)) * Math.PI * 2 + Math.PI / 2) < 0 && <Lulu s={L} t={t} />}
        {st.earth && <Earth {...st.earth} t={t} />}
        {!(st.orbit && Math.sin(((t - B(4)) / (6 * BAR)) * Math.PI * 2 + Math.PI / 2) < 0) && <Lulu s={L} t={t} />}
        {st.outline !== undefined && st.outline > 0 && (
          <circle cx={L.x} cy={L.y} r={L.R * 1.12} fill="none" stroke="#ffffff" strokeWidth={8} strokeDasharray="26 20" strokeDashoffset={t * 60} opacity={st.outline * 0.85} />
        )}
        {st.bubble !== undefined && st.bubble > 0 && (
          <g transform={`translate(${L.x + L.R * 0.18} ${L.y + L.R * 0.52})`}>
            <circle r={20 + 90 * st.bubble} fill="#cdeaff" opacity={0.45} stroke="#ffffff" strokeWidth={5} />
            <ellipse cx={-25 * st.bubble} cy={-35 * st.bubble} rx={16 * st.bubble} ry={9 * st.bubble} fill="#fff" opacity={0.8} />
          </g>
        )}
        {(st.zzz ?? 0) > 0 && ['Z', 'z', 'z'].map((z, k) => {
          const ph = (t * 0.6 + k / 3) % 1;
          return <text key={k} x={L.x + L.R * 0.8 + ph * 120} y={L.y - L.R * 0.6 - ph * 160} fontFamily="Fredoka" fontWeight={700} fontSize={(90 - k * 18) * (0.6 + ph)} fill="#d9ccff" opacity={Math.sin(ph * Math.PI)} stroke="#2a1460" strokeWidth={4} paintOrder="stroke">{z}</text>;
        })}
        {st.banana && <Banana {...st.banana} />}
        {(st.count ?? []).map((c, k) => {
          const a = prog(t, c.t0 - 0.05, c.t0 + 0.25, ease);
          return a > 0 ? <text key={k} x={560 + k * 400} y={890} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={170 * a} fill={['#ff9fd1', '#8fe3ff', '#b6ff8f'][k]} stroke="#2a1460" strokeWidth={10} paintOrder="stroke">{c.n}</text> : null;
        })}
        {st.strip && st.strip.a > 0 && (
          <g opacity={st.strip.a}>
            {PHASES.map((ph, k) => {
              const final = t >= B(54) && t < B(62);
              const x = final ? 210 + k * 214 : 960 + (k - 3.5) * 150;
              const y = final ? 190 : 790;
              const hi = Math.abs(((st.strip!.cur - ph.p + 1.5) % 1) - 0.5) < 0.03 ? 1 : 0;
              return (
                <g key={k}>
                  <PhaseIcon x={x} y={y} R={final ? 62 : 48} phase={ph.p} hi={hi} id={`s${k}`} />
                  {final && ph.name.split(' ').map((wd, j) => (
                    <text key={j} x={x} y={y + 105 + j * 44} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={40} fill={hi ? '#ffe14d' : '#ffffff'} stroke="#2a1460" strokeWidth={7} paintOrder="stroke">{wd}</text>
                  ))}
                </g>
              );
            })}
          </g>
        )}
        {st.arrow && st.arrow.a > 0 && (
          <g opacity={st.arrow.a} transform={`translate(${st.arrow.up ? 360 : 1560} ${540 + Math.sin(t * 6) * 16})`}>
            <path d={st.arrow.up ? 'M 0 -170 L 110 -40 L 45 -40 L 45 160 L -45 160 L -45 -40 L -110 -40 Z' : 'M 0 170 L 110 40 L 45 40 L 45 -160 L -45 -160 L -45 40 L -110 40 Z'} fill={st.arrow.up ? '#7dff9a' : '#ff9fd1'} stroke="#2a1460" strokeWidth={9} strokeLinejoin="round" />
          </g>
        )}
        {st.spot && st.spot.a > 0 && (
          <g opacity={st.spot.a}>
            <defs><radialGradient id="spot"><stop offset="0%" stopColor="#fffbe0" stopOpacity={0.5} /><stop offset="100%" stopColor="#fffbe0" stopOpacity={0} /></radialGradient></defs>
            <circle cx={st.spot.x} cy={st.spot.y} r={220} fill="url(#spot)" />
          </g>
        )}
        {st.endcard === undefined && t < B(2) && (
          <g opacity={1 - prog(t, 0.2, 0.9)}>
            <path transform={`translate(1700 160) rotate(${t * 90})`} d={star(60, 26)} fill="#fff3a0" />
          </g>
        )}
      </svg>
      {st.arrow && st.arrow.a > 0 && (
        <div style={{ position: 'absolute', top: 60, left: 0, right: 0, textAlign: 'center', opacity: st.arrow.a, fontFamily: 'Fredoka', fontWeight: 700, fontSize: 96, color: st.arrow.up ? '#7dff9a' : '#ff9fd1', WebkitTextStroke: '8px #2a1460', paintOrder: 'stroke' }}>{st.arrow.text}</div>
      )}
      {st.title !== undefined && <Title p={st.title} t={t} />}
      {st.label && st.label.a > 0 && <Label l={st.label} />}
      {t >= B(54) && t < B(62) && (
        <div style={{ position: 'absolute', top: 18, left: 0, right: 0, textAlign: 'center', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 64, color: '#ffe14d', WebkitTextStroke: '6px #2a1460', paintOrder: 'stroke', opacity: prog(t, B(54), B(54.4)) }}>The Moon's 8 faces!</div>
      )}
      <Bubble t={t} />
      <Lyrics t={t} />
      {st.endcard !== undefined && st.endcard > 0 && <EndCard a={st.endcard} t={t} />}
    </AbsoluteFill>
  );
};

export const MoonSong: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <>
      <MoonScene t={t} />
      <Audio src={staticFile('moon/music.wav')} volume={0.85} />
      <Audio src={staticFile('moon/vocals.wav')} volume={1} />
    </>
  );
};

// ---------------------------------------------------------------- thumbnail (1280x720)
export const MoonThumb: React.FC = () => (
  <AbsoluteFill style={{ background: 'radial-gradient(circle at 70% 50%, #5a3ad0 0%, #34188f 45%, #1c1460 100%)', overflow: 'hidden' }}>
    <style>{fontFace}</style>
    <Stars3D t={3.3} dim={1.2} camZ={1000} drift={0} bursts={[]} width={1280} height={720} />
    <svg width={1280} height={720} viewBox="0 0 1280 720" style={{ position: 'absolute', inset: 0 }}>
      {Array.from({ length: 14 }, (_, k) => <path key={k} transform={`translate(${60 + rnd(k) * 1160} ${40 + rnd(k * 3) * 640}) rotate(${rnd(k * 5) * 70})`} d={star(10 + rnd(k * 7) * 16, 5 + rnd(k * 7) * 6)} fill="#fff3a0" opacity={0.85} />)}
      <Lulu s={{ x: 900, y: 400, R: 280, phase: 0.31, open: 1, mouth: 'grin', look: [-0.6, 0], glow: 1.4, eyeGlow: 0 }} t={1} id="thumb" />
      {PHASES.map((ph, k) => <PhaseIcon key={k} x={70 + k * 62} y={655} R={25} phase={ph.p} id={`th${k}`} />)}
    </svg>
    <div style={{ position: 'absolute', left: 44, top: 30, fontFamily: 'Fredoka', fontWeight: 700, lineHeight: 0.92, transform: 'rotate(-4deg)' }}>
      <div style={{ fontSize: 190, color: '#ffe14d', WebkitTextStroke: '14px #2a1460', paintOrder: 'stroke', textShadow: '0 10px 0 #2a1460' }}>MOON</div>
      <div style={{ fontSize: 190, color: '#ff8fd0', WebkitTextStroke: '14px #2a1460', paintOrder: 'stroke', textShadow: '0 10px 0 #2a1460' }}>SONG!</div>
      <div style={{ fontSize: 64, color: '#ffffff', WebkitTextStroke: '8px #2a1460', paintOrder: 'stroke', marginTop: 16 }}>8 Phases ✨</div>
    </div>
  </AbsoluteFill>
);
