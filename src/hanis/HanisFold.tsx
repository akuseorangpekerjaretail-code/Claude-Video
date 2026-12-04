// "Hanis Lipat Baju": 5 s 2.5D shot of Hanis (from her character sheet) folding clothes at the shelf.
// Character drawings are stepped on twos (12 fps) for a frame-by-frame anime feel; the boutique
// set is drawn in SVG as parallax layers (wall shelves, lamps, floor, racks, table, foreground)
// with a moving camera. One component renders both 16:9 and 9:16 (framing picked by aspect).
import React from 'react';
import { AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig, random } from 'remotion';

const INK = '#2b1a10';
const SHOT2 = 84; // cut frame
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const step2 = (f: number) => Math.floor(f / 2) * 2; // animate on twos

// ---------- camera ----------
type Cam = { cx: number; cy: number; vw: number };
function camera(f: number, portrait: boolean): { cam: Cam; ref: Cam } {
  const shots: [Cam, Cam][] = portrait
    ? [
        [{ cx: 1150, cy: 1150, vw: 1250 }, { cx: 1240, cy: 1130, vw: 1130 }],
        [{ cx: 1230, cy: 1280, vw: 1150 }, { cx: 1210, cy: 1230, vw: 1020 }],
      ]
    : [
        [{ cx: 1120, cy: 1090, vw: 2150 }, { cx: 1260, cy: 1070, vw: 1950 }],
        [{ cx: 1230, cy: 1190, vw: 1560 }, { cx: 1210, cy: 1160, vw: 1420 }],
      ];
  const s = f < SHOT2 ? 0 : 1;
  const t = s === 0 ? f / SHOT2 : (f - SHOT2) / (150 - SHOT2);
  const [a, b] = shots[s];
  const e = ease(clamp01(t));
  // tiny handheld drift
  const hx = Math.sin(f / 13) * 4 + Math.sin(f / 7.3) * 2;
  const hy = Math.cos(f / 11) * 3;
  return { cam: { cx: lerp(a.cx, b.cx, e) + hx, cy: lerp(a.cy, b.cy, e) + hy, vw: lerp(a.vw, b.vw, e) }, ref: a };
}

const Layer: React.FC<{ f: number; cam: Cam; ref: Cam; W: number; H: number; blur?: number; children: React.ReactNode }> = ({
  f: depth, cam, ref, W, H, blur = 0, children,
}) => {
  const z0 = W / ref.vw;
  const z = W / cam.vw;
  const zf = z0 * Math.pow(z / z0, depth);
  const cx = ref.cx + (cam.cx - ref.cx) * depth;
  const cy = ref.cy + (cam.cy - ref.cy) * depth;
  return (
    <div style={{
      position: 'absolute', left: 0, top: 0, width: 2400, height: 2400, transformOrigin: '0 0',
      transform: `translate(${W / 2}px, ${H / 2}px) scale(${zf}) translate(${-cx}px, ${-cy}px)`,
      filter: blur ? `blur(${blur}px)` : undefined,
    }}>{children}</div>
  );
};

// ---------- set pieces ----------
const JEANS = ['#3b5a85', '#2f4a70', '#4a6b96', '#5b7aa3', '#27405f'];
const Wall: React.FC = () => {
  const cols = 8, rows = 4, x0 = 80, x1 = 2320, y0 = 330, y1 = 1360;
  const cw = (x1 - x0) / cols, rh = (y1 - y0) / rows;
  const cells: React.ReactNode[] = [];
  for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
    const x = x0 + c * cw, y = y0 + r * rh;
    cells.push(<rect key={`c${c}${r}`} x={x + 14} y={y + 14} width={cw - 28} height={rh - 28} fill="#3a2212" />);
    const n = 3 + Math.floor(random(`n${c}${r}`) * 2);
    for (let k = 0; k < n; k++) {
      const h = 34, w = cw - 70 - random(`w${c}${r}${k}`) * 20;
      const sx = x + (cw - w) / 2 + (random(`o${c}${r}${k}`) - 0.5) * 12;
      const sy = y + rh - 18 - (k + 1) * h;
      const col = JEANS[Math.floor(random(`j${c}${r}${k}`) * JEANS.length)];
      cells.push(
        <g key={`s${c}${r}${k}`}>
          <rect x={sx} y={sy} width={w} height={h - 3} rx={10} fill={col} stroke={INK} strokeWidth={4} />
          <path d={`M${sx + 10} ${sy + 9} H${sx + w - 10}`} stroke="#8fb0d8" strokeWidth={3} opacity={0.6} />
        </g>,
      );
    }
  }
  return (
    <svg width={2400} height={2400} style={{ position: 'absolute' }}>
      <defs>
        <linearGradient id="wallg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b2414" /><stop offset="0.5" stopColor="#7a4e2a" /><stop offset="1" stopColor="#5a381e" />
        </linearGradient>
        <radialGradient id="spot" cx="0.5" cy="0" r="0.8">
          <stop offset="0" stopColor="#ffd890" stopOpacity="0.55" /><stop offset="1" stopColor="#ffd890" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={2400} height={2400} fill="url(#wallg)" />
      <rect x={x0 - 10} y={y0 - 30} width={x1 - x0 + 20} height={y1 - y0 + 60} rx={8} fill="#8a5630" stroke={INK} strokeWidth={10} />
      {cells}
      {Array.from({ length: cols - 1 }, (_, i) => (
        <rect key={`v${i}`} x={x0 + (i + 1) * cw - 7} y={y0} width={14} height={y1 - y0} fill="#9a6238" stroke={INK} strokeWidth={4} />
      ))}
      {Array.from({ length: rows - 1 }, (_, i) => (
        <rect key={`h${i}`} x={x0} y={y0 + (i + 1) * rh - 7} width={x1 - x0} height={14} fill="#a66c3e" stroke={INK} strokeWidth={4} />
      ))}
      {Array.from({ length: cols }, (_, i) => (
        <ellipse key={`sp${i}`} cx={x0 + (i + 0.5) * cw} cy={y0 - 20} rx={cw * 0.7} ry={700} fill="url(#spot)" />
      ))}
    </svg>
  );
};

const Lamps: React.FC<{ f: number }> = ({ f }) => (
  <svg width={2400} height={2400} style={{ position: 'absolute' }}>
    <defs>
      <radialGradient id="glow"><stop offset="0" stopColor="#fff1c4" stopOpacity="1" /><stop offset="0.25" stopColor="#ffcf6e" stopOpacity="0.6" /><stop offset="1" stopColor="#ffb347" stopOpacity="0" /></radialGradient>
    </defs>
    <rect x={0} y={0} width={2400} height={240} fill="#24150b" />
    {[200, 600, 1000, 1400, 1800, 2200].map((x, i) => {
      const fl = 0.92 + 0.08 * Math.sin(f / 5 + i * 1.7);
      return (
        <g key={x}>
          <line x1={x} y1={0} x2={x} y2={150} stroke={INK} strokeWidth={6} />
          <path d={`M${x - 70} 230 L${x - 30} 150 L${x + 30} 150 L${x + 70} 230 Z`} fill="#c89448" stroke={INK} strokeWidth={6} />
          <circle cx={x} cy={240} r={260 * fl} fill="url(#glow)" />
          <ellipse cx={x} cy={232} rx={44} ry={12} fill="#fff4cf" />
        </g>
      );
    })}
  </svg>
);

const Floor: React.FC = () => (
  <svg width={2400} height={2400} style={{ position: 'absolute' }}>
    <defs>
      <linearGradient id="flg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7a4c2a" /><stop offset="1" stopColor="#3a2112" /></linearGradient>
    </defs>
    <rect x={0} y={1360} width={2400} height={1040} fill="url(#flg)" />
    <rect x={0} y={1350} width={2400} height={22} fill="#2e1a0c" />
    {Array.from({ length: 19 }, (_, i) => {
      const xb = -1600 + i * 310;
      return <line key={i} x1={1200 + (xb - 1200) * 0.18} y1={1372} x2={xb} y2={2400} stroke="#2e1a0c" strokeWidth={5} opacity={0.55} />;
    })}
    {[1450, 1580, 1760, 2000, 2300].map((y) => <line key={y} x1={0} y1={y} x2={2400} y2={y} stroke="#2e1a0c" strokeWidth={3} opacity={0.35} />)}
  </svg>
);

const GARMENTS = ['#c9b79c', '#8a6f5a', '#5d6b7a', '#a35d5d', '#e2d6c4', '#4e5d4a', '#b9897a', '#6e5a7e', '#d8c3a5'];
const Rack: React.FC<{ x0: number; x1: number; seed: string; sway: number }> = ({ x0, x1, seed, sway }) => {
  const n = Math.floor((x1 - x0) / 62);
  return (
    <svg width={2400} height={2400} style={{ position: 'absolute' }}>
      <line x1={x0 - 20} y1={780} x2={x1 + 20} y2={780} stroke="#c9c2b5" strokeWidth={14} />
      <line x1={x0 - 20} y1={780} x2={x0 - 20} y2={1560} stroke="#a8a196" strokeWidth={14} />
      <line x1={x1 + 20} y1={780} x2={x1 + 20} y2={1560} stroke="#a8a196" strokeWidth={14} />
      {Array.from({ length: n }, (_, i) => {
        const x = x0 + 30 + i * ((x1 - x0 - 60) / Math.max(1, n - 1));
        const col = GARMENTS[Math.floor(random(seed + i) * GARMENTS.length)];
        const len = 420 + random(seed + 'l' + i) * 260;
        const w = 150 + random(seed + 'w' + i) * 40;
        const r = Math.sin(sway + i * 0.9) * 1.5;
        return (
          <g key={i} transform={`rotate(${r} ${x} 780)`}>
            <path d={`M${x} 770 q0 -26 18 -26`} stroke="#3a2a1e" strokeWidth={5} fill="none" />
            <path d={`M${x - w / 2} 820 L${x} 790 L${x + w / 2} 820 L${x + w / 2 - 6} ${790 + len} L${x - w / 2 + 6} ${790 + len} Z`}
              fill={col} stroke={INK} strokeWidth={6} />
            <path d={`M${x + w / 2 - 34} 820 L${x + w / 2 - 6} 820 L${x + w / 2 - 12} ${790 + len} L${x + w / 2 - 40} ${790 + len} Z`} fill="#000" opacity={0.18} />
          </g>
        );
      })}
    </svg>
  );
};

// folded shirt slab (side view, as stacked on the table / in her arms)
const Slab: React.FC<{ x: number; y: number; w: number; h: number; col: string }> = ({ x, y, w, h, col }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={h * 0.42} fill={col} stroke={INK} strokeWidth={4} />
    <rect x={x + 6} y={y + h * 0.58} width={w - 12} height={h * 0.34} rx={h * 0.2} fill="#000" opacity={0.14} />
    <path d={`M${x + w * 0.12} ${y + h * 0.3} H${x + w * 0.82}`} stroke="#fff" strokeWidth={3} opacity={0.5} strokeLinecap="round" />
  </g>
);

const Table: React.FC<{ y0: number }> = ({ y0 }) => (
  <svg width={2400} height={2400} style={{ position: 'absolute' }}>
    <path d={`M760 ${y0} L1840 ${y0} L1930 ${y0 + 160} L670 ${y0 + 160} Z`} fill="#c58e56" stroke={INK} strokeWidth={8} />
    <path d={`M760 ${y0} L1840 ${y0} L1855 ${y0 + 26} L745 ${y0 + 26} Z`} fill="#dba774" />
    <rect x={670} y={y0 + 160} width={1260} height={420} fill="#8a5a32" stroke={INK} strokeWidth={8} />
    <rect x={670} y={y0 + 160} width={1260} height={36} fill="#a06a3c" stroke={INK} strokeWidth={6} />
    {[0, 1, 2].map((i) => <line key={i} x1={720 + i * 420} y1={y0 + 230} x2={720 + i * 420} y2={y0 + 580} stroke="#5e3a1e" strokeWidth={6} />)}
    {/* ready stack on the left of the table */}
    <Slab x={770} y={y0 + 66} w={230} h={42} col="#e7dccb" />
    <Slab x={782} y={y0 + 28} w={214} h={42} col="#c7a8a0" />
    <Slab x={776} y={y0 - 10} w={222} h={42} col="#9fb0bf" />
  </svg>
);

// ---------- the shirt that gets folded on the table ----------
// local coords (top-down): body 360x400, sleeves out to ±300. Drawn flattened by perspective sy.
const Shirt: React.FC<{ t: number; col: string; inner: string }> = ({ t, col, inner }) => {
  // t frames since this shirt's start, stepped on twos
  const p = (a: number, b: number) => clamp01((t - a) / (b - a));
  const sL = Math.cos(Math.PI * p(0, 8));
  const sR = Math.cos(Math.PI * p(8, 16));
  const sB = Math.cos(Math.PI * p(16, 26));
  const sleeve = (dir: number) =>
    `M${180 * dir} -200 L${300 * dir} -120 L${250 * dir} -40 L${180 * dir} -90 Z`;
  const flap = (dir: number, s: number) => (
    <g transform={`translate(${90 * dir} 0) scale(${s} 1) translate(${-90 * dir} 0)`}>
      <path d={sleeve(dir)} fill={s >= 0 ? col : inner} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <rect x={dir < 0 ? -180 : 90} y={-200} width={90} height={400} fill={s >= 0 ? col : inner} stroke={INK} strokeWidth={6} />
    </g>
  );
  if (t < 16) {
    return (
      <g>
        <rect x={-90} y={-200} width={180} height={400} fill={col} stroke={INK} strokeWidth={6} />
        <path d="M-50 -200 Q0 -150 50 -200" fill={inner} stroke={INK} strokeWidth={5} />
        {/* order: the flap currently folding is drawn last */}
        {t < 8 ? flap(1, sR) : null}
        {flap(-1, sL)}
        {t >= 8 ? flap(1, sR) : null}
      </g>
    );
  }
  return (
    <g>
      <rect x={-90} y={-200} width={180} height={200} fill={col} stroke={INK} strokeWidth={6} />
      <path d="M-50 -200 Q0 -150 50 -200" fill={inner} stroke={INK} strokeWidth={5} />
      <line x1={0} y1={-200} x2={0} y2={0} stroke={INK} strokeWidth={3} opacity={0.4} />
      <g transform={`scale(1 ${sB})`}>
        <rect x={-90} y={0} width={180} height={200} fill={sB >= 0 ? col : inner} stroke={INK} strokeWidth={6} />
        <line x1={0} y1={0} x2={0} y2={200} stroke={INK} strokeWidth={3} opacity={0.4} />
      </g>
    </g>
  );
};

// ---------- Hanis ----------
type Expr = '' | '-happy' | '-sweet' | '-laugh' | '-relieved' | '-surprised';
function exprAt(f: number, table: [number, Expr][]): Expr {
  let e: Expr = table[0][1];
  for (const [at, x] of table) if (f >= at) e = x;
  return e;
}

// stack geometry in pose.png pixels (472x856)
const POSE_W = 472, POSE_H = 856, POSE_S = 1.285;
const POSE_X = 1200 - (POSE_W * POSE_S) / 2, POSE_Y = 600;
const STACK = { x0: 52, x1: 330, top: 378 }; // image px
const SLAB_H = 46;
const TABLE_Y = 1320;

const SHIRTS = [
  { start: 6, col: '#efc7c4', inner: '#d9a7a3', land: 46 },
  { start: 50, col: '#b9cde0', inner: '#93aec6', land: 82 },
];

export const HanisFold: React.FC = () => {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const portrait = H > W;
  const f = frame;
  const fs = step2(f);
  const { cam, ref } = camera(f, portrait);
  const shot2 = f >= SHOT2;
  const bgBlur = shot2 ? 7 : 3;

  // ---- shot 1 character state ----
  const landed = SHIRTS.filter((s) => fs >= s.land).length;
  const sinceLand = Math.min(...SHIRTS.map((s) => (fs >= s.land ? fs - s.land : 999)));
  const squash = sinceLand < 2 ? 0.965 : sinceLand < 4 ? 1.025 : 1;
  const breath = 1 + 0.006 * Math.sin(fs / 9);
  const expr1 = exprAt(fs, [[0, '-happy'], [22, '-relieved'], [26, '-happy'], [46, '-laugh'], [56, '-sweet'], [70, '-relieved'], [74, '-sweet'], [82, '-laugh']]);
  const expr2 = exprAt(fs, [[SHOT2, '-sweet'], [100, '-relieved'], [104, '-happy'], [118, '-laugh'], [134, '-sweet'], [144, '-relieved'], [148, '-sweet']]);

  const stackTopW = (k: number) => POSE_Y + (STACK.top - k * SLAB_H / POSE_S) * POSE_S; // world y of slab k top edge
  const sx0 = POSE_X + STACK.x0 * POSE_S, sx1 = POSE_X + STACK.x1 * POSE_S;

  // flying / folding shirt
  const shirtEls = SHIRTS.map((s, i) => {
    const t = fs - s.start;
    if (t < -6 || fs >= s.land) return null;
    const home = { x: 1500, y: TABLE_Y + 84 };
    if (t < 0) { // shirt 1 already on the table; shirt 2 slides in from the right
      const k = i === 0 ? 1 : ease(clamp01((t + 6) / 6));
      return <g key={i} transform={`translate(${lerp(2300, home.x, k)} ${home.y}) scale(0.95 0.4) rotate(${(1 - k) * 25})`}><Shirt t={0} col={s.col} inner={s.inner} /></g>;
    }
    const foldEnd = s.land - s.start - 12;
    if (t < foldEnd) {
      return <g key={i} transform={`translate(${home.x} ${home.y}) scale(0.95 0.4)`}><Shirt t={t * (26 / foldEnd)} col={s.col} inner={s.inner} /></g>;
    }
    // hop: folded rect (top-down) morphs into a side slab over the stack
    const k = clamp01((t - foldEnd) / 12);
    const e = ease(k);
    const tx = lerp(home.x, (sx0 + sx1) / 2, e);
    const ty = lerp(home.y - 30, stackTopW(i + 1) + SLAB_H / 2, e) - Math.sin(Math.PI * k) * 260;
    const w = lerp(180 * 0.95, sx1 - sx0, e), h = lerp(200 * 0.4, SLAB_H, e);
    return (
      <g key={i} transform={`translate(${tx} ${ty}) rotate(${Math.sin(Math.PI * k) * -18})`}>
        <Slab x={-w / 2} y={-h / 2} w={w} h={h} col={s.col} />
      </g>
    );
  });

  return (
    <AbsoluteFill style={{ background: '#2a170b', overflow: 'hidden' }}>
      <Audio src={staticFile('hanis/audio.wav')} />
      <Layer f={0.3} cam={cam} ref={ref} W={W} H={H} blur={bgBlur + 1}><Wall /></Layer>
      <Layer f={0.15} cam={cam} ref={ref} W={W} H={H} blur={bgBlur}><Lamps f={f} /></Layer>
      <Layer f={0.55} cam={cam} ref={ref} W={W} H={H} blur={bgBlur * 0.8}><Floor /></Layer>
      <Layer f={0.65} cam={cam} ref={ref} W={W} H={H} blur={bgBlur * 0.7}>
        <Rack x0={120} x1={720} seed="L" sway={f / 20} />
        <Rack x0={1760} x1={2300} seed="R" sway={f / 23 + 2} />
      </Layer>

      {!shot2 ? (
        <>
          <Layer f={1} cam={cam} ref={ref} W={W} H={H}>
            <div style={{
              position: 'absolute', left: POSE_X, top: POSE_Y, width: POSE_W * POSE_S, height: POSE_H * POSE_S,
              transformOrigin: '50% 100%', transform: `scale(${1 / Math.sqrt(squash)}, ${squash * breath})`,
            }}>
              <Img src={staticFile(`hanis/pose${expr1}.png`)} style={{ width: '100%', height: '100%', filter: 'sepia(0.12) saturate(1.05) brightness(1.02)' }} />
              <svg width={POSE_W * POSE_S} height={POSE_H * POSE_S} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
                {SHIRTS.slice(0, landed).map((s, k) => (
                  <Slab key={k} x={STACK.x0 * POSE_S + 4} y={(STACK.top * POSE_S) - (k + 1) * SLAB_H + 4} w={(STACK.x1 - STACK.x0) * POSE_S - 8} h={SLAB_H} col={s.col} />
                ))}
              </svg>
            </div>
          </Layer>
          <Layer f={1.05} cam={cam} ref={ref} W={W} H={H}>
            <Table y0={TABLE_Y} />
            <svg width={2400} height={2400} style={{ position: 'absolute', overflow: 'visible' }}>{shirtEls}</svg>
            <Sparks f={fs} at={SHIRTS.map((s) => s.land)} x={(sx0 + sx1) / 2} y={(k) => stackTopW(k + 1)} />
          </Layer>
        </>
      ) : (
        <>
          <Layer f={1} cam={cam} ref={ref} W={W} H={H}>
            <div style={{
              position: 'absolute', left: 1200 - 1060 * 1.28 / 2, top: 700, width: 1060 * 1.28, height: 784 * 1.28,
              transformOrigin: '50% 100%', transform: `scale(1, ${breath}) rotate(${Math.sin(fs / 14) * 0.6}deg)`,
            }}>
              <Img src={staticFile(`hanis/half${expr2}.png`)} style={{ width: '100%', height: '100%', filter: 'sepia(0.12) saturate(1.05) brightness(1.02)' }} />
            </div>
          </Layer>
          <Layer f={1.1} cam={cam} ref={ref} W={W} H={H}>
            <svg width={2400} height={2400} style={{ position: 'absolute' }}>
              <path d="M520 1640 L1880 1640 L1990 1760 L410 1760 Z" fill="#c58e56" stroke={INK} strokeWidth={8} />
              <rect x={410} y={1760} width={1580} height={500} fill="#8a5a32" stroke={INK} strokeWidth={8} />
              {['#e7dccb', '#9fb0bf', '#efc7c4', '#b9cde0', '#c7a8a0'].map((c, k) => (
                <Slab key={k} x={1440 + (k % 2) * 8} y={1660 - (k + 1) * 50} w={330 - (k % 2) * 14} h={50} col={c} />
              ))}
            </svg>
            <Twinkles f={fs} />
          </Layer>
        </>
      )}

      <Layer f={1.7} cam={cam} ref={ref} W={W} H={H} blur={16}>
        <Rack x0={-260} x1={180} seed="FL" sway={f / 17} />
        <Rack x0={2260} x1={2700} seed="FR" sway={f / 19 + 1} />
      </Layer>
      <Dust f={f} W={W} H={H} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(30,12,0,0.55) 100%)' }} />
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(255,190,90,0.10), rgba(255,140,40,0.06))', mixBlendMode: 'overlay' }} />
      {f >= SHOT2 && f < SHOT2 + 2 ? <AbsoluteFill style={{ background: '#fff3d6', opacity: 0.35 }} /> : null}
    </AbsoluteFill>
  );
};

const Sparks: React.FC<{ f: number; at: number[]; x: number; y: (k: number) => number }> = ({ f, at, x, y }) => (
  <svg width={2400} height={2400} style={{ position: 'absolute', overflow: 'visible' }}>
    {at.map((a, k) => {
      const t = f - a;
      if (t < 0 || t > 10) return null;
      return Array.from({ length: 6 }, (_, i) => {
        const ang = (i / 6) * Math.PI * 2 + k;
        const r = 60 + t * 22;
        return <text key={`${k}${i}`} x={x + Math.cos(ang) * r * 1.6} y={y(k) + Math.sin(ang) * r * 0.6} fontSize={46} opacity={1 - t / 10} textAnchor="middle">✨</text>;
      });
    })}
  </svg>
);

const Twinkles: React.FC<{ f: number }> = ({ f }) => (
  <svg width={2400} height={2400} style={{ position: 'absolute', overflow: 'visible' }}>
    {[[860, 900, 118], [1560, 860, 120], [1640, 1200, 124], [800, 1250, 126], [1500, 1440, 104]].map(([x, y, a], i) => {
      const t = f - a;
      if (t < 0 || t > 16) return null;
      const s = Math.sin((t / 16) * Math.PI);
      return <text key={i} x={x} y={y} fontSize={90 * s + 10} textAnchor="middle" opacity={s}>✨</text>;
    })}
  </svg>
);

const Dust: React.FC<{ f: number; W: number; H: number }> = ({ f, W, H }) => (
  <AbsoluteFill>
    {Array.from({ length: 26 }, (_, i) => {
      const x = (random(`dx${i}`) * W + f * (0.4 + random(`dv${i}`))) % W;
      const y = (random(`dy${i}`) * H - f * (0.3 + random(`du${i}`) * 0.6) + H) % H;
      const r = 2 + random(`dr${i}`) * 5;
      return <div key={i} style={{ position: 'absolute', left: x, top: y, width: r * 2, height: r * 2, borderRadius: r, background: '#ffe4a8', opacity: 0.25 + 0.3 * Math.sin(f / 9 + i), filter: 'blur(1px)' }} />;
    })}
  </AbsoluteFill>
);
