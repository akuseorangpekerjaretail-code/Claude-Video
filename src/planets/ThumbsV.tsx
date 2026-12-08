// Vertical 9:16 covers (1080x1920) for Shorts / TikTok / Reels. Text stays clear of the
// top ~180 px and bottom ~400 px, where the apps draw their own buttons and captions.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { INK } from './Flat';
import { FONT, Stage3D, fontFace, outline } from './FivePlanets';
import { Stage, makeCtx } from './scenes';
import { Badge, Pill, Rainbow, pl, sparkles } from './Thumbs';

const c = makeCtx(1080, 1920);
const T = 10.2;

const Frame: React.FC<{ st: Stage; children: React.ReactNode }> = ({ st, children }) => (
  <AbsoluteFill style={{ background: '#140f40', fontFamily: FONT }}>
    <style>{fontFace}</style>
    <Stage3D st={st} t={T} c={c} />
    {children}
  </AbsoluteFill>
);
const cam = { x: 0, y: 0, zoom: 1 };

/** V1: the whole cast stacked under a big rainbow title, bright blue sky. */
export const CoverLineup: React.FC = () => {
  const st: Stage = {
    sky: { top: '#2a9cff', bottom: '#aee8ff', stars: 0.5, clouds: 0 }, cam,
    planets: [
      pl(0, -310, 200, 105, { rot: 0.12, expr: 'joy' }), pl(1, 290, 230, 135, { rot: -0.06 }),
      pl(2, -250, -90, 150, { look: [0.3, 0.2] }), pl(3, 300, -60, 115, { rot: -0.08, expr: 'joy' }),
      pl(4, 10, -360, 195, { rot: 0.04 }),
    ],
    fx: { sparkles: sparkles(14, 5, -600, 900, 1000) }, ui: {},
  };
  return (
    <Frame st={st}>
      <div style={{ position: 'absolute', top: 190, left: 0, right: 0, textAlign: 'center', lineHeight: 1.0 }}>
        <Rainbow text="Five Little" size={150} />
        <br />
        <Rainbow text="Planets!" size={175} />
        <span style={{ fontSize: 130, marginLeft: 10, display: 'inline-block', transform: 'rotate(-12deg)' }}>🪐</span>
      </div>
    </Frame>
  );
};

/** V2: counting game: number badges 1-5 on a zig-zag of planets, night sky. */
export const CoverCount: React.FC = () => {
  const P = [[-280, 300, 100], [250, 230, 125], [-250, -20, 138], [270, -110, 112], [-20, -360, 170]];
  const st: Stage = {
    sky: { top: '#1b1452', bottom: '#7a3fb0', stars: 1 }, cam,
    planets: P.map(([x, y, r], k) => pl(k, x, y, r, { expr: k % 2 ? 'joy' : 'happy', rot: (k % 2 ? -1 : 1) * 0.06 })),
    fx: { sparkles: sparkles(16, 13, -650, 900, 1000) }, ui: {},
  };
  return (
    <Frame st={st}>
      {P.map(([x, y, r], k) => <Badge key={k} n={k + 1} x={x + r * 0.68} y={y + r * 0.9} size={Math.max(110, r * 0.85)} W={1080} H={1920} />)}
      <div style={{ position: 'absolute', top: 200, left: 0, right: 0, textAlign: 'center', lineHeight: 1.0 }}>
        <span style={{ fontSize: 165, fontWeight: 700, color: '#ffd23a', ...outline(20), textShadow: `0 14px 0 ${INK}` }}>Count<br />to 5!</span>
      </div>
      <div style={{ position: 'absolute', top: 1540, left: 0, right: 0, textAlign: 'center' }}>
        <Pill text="🪐 Five Little Planets" bg="#ff7ab8" size={66} />
      </div>
    </Frame>
  );
};

/** V3: Little Rocket blasting up past Jupiter and Earth, the Sun peeking in. */
export const CoverRocket: React.FC = () => {
  const st: Stage = {
    sky: { top: '#24164f', bottom: '#b0508e', stars: 1 }, cam,
    sun: { kind: 'sun', x: -470, y: -620, r: 210, expr: 'joy', arms: false, talk: 0, spin: 0.1, seed: 5 },
    planets: [
      pl(4, 300, 120, 250, { expr: 'joy', armL: 0.4, armR: 1.3, rot: -0.08 }),
      pl(2, 330, -330, 150, { z: 120, armL: 1.25, armR: -0.4, rot: 0.1, look: [-0.6, 0.2] }),
      pl(3, -360, 310, 95, { z: 130, rot: 0.15, expr: 'joy' }),
    ],
    rocket: { x: -160, y: -120, s: 1.6, rot: -0.3, flame: 1, talk: 0.8, expr: 'joy' },
    fx: {
      sparkles: sparkles(14, 31, -600, 900, 1000).filter((p) => Math.hypot(p.x - 300, p.y - 120) > 280 && Math.hypot(p.x - 330, p.y + 330) > 180),
      puffs: Array.from({ length: 5 }, (_, i) => ({ x: -255 - i * 40, y: -400 - i * 110, r: 46 + i * 12, o: 1 - i * 0.14 })),
    },
    ui: {},
  };
  return (
    <Frame st={st}>
      <div style={{ position: 'absolute', top: 190, left: 0, right: 0, textAlign: 'center', lineHeight: 1.0 }}>
        <Rainbow text="Five Little" size={150} />
        <br />
        <Rainbow text="Planets!" size={175} />
      </div>
      <div style={{ position: 'absolute', top: 1470, left: 0, right: 0, textAlign: 'center' }}>
        <Pill text="Sing & Count! 🚀" bg="#36a8ff" size={70} style={{ transform: 'rotate(-3deg)' }} />
      </div>
    </Frame>
  );
};
