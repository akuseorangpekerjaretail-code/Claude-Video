// Shot-by-shot choreography. Every key is pinned to a sung word ("L07:2" = word 2 of line L07),
// so the action lands on the vocal. Positions are in stage units (see Layout in engine.ts);
// where the 9:16 frame needs a different arrangement, `L.tall` picks it.
import { K, type Key, type Layout, type SceneDef } from './engine';
import { at, line, rnd, wordsOf } from './timeline';

type P = [number, number, number]; // x, y, r
const pick = <T,>(L: Layout, wide: T, tall: T) => (L.tall ? tall : wide);
const HEART = ['#ff5d8f', '#ff8fb1', '#ffb84d', '#b197fc', '#4dabf7', '#69db7c'];

/** Pops a heart (or other prop) at each time, around a point. */
const popMany = (name: string, cues: (string | number)[], pts: [number, number][], o: { type?: string; s?: number; color?: (i: number) => string; life?: number; rise?: number; z?: number } = {}): Key[] => {
  const keys: Key[] = [];
  cues.forEach((c, i) => {
    const [x, y] = pts[i % pts.length];
    const id = `${name}${i}`;
    const t0 = at(c);
    keys.push(K(t0, { [id]: { type: o.type ?? 'heart', x, y, s: o.s ?? 0.09, o: 1, color: o.color ? o.color(i) : HEART[i % HEART.length], z: o.z ?? 40, rot: (rnd(i * 3) - 0.5) * 0.5 } }));
    keys.push(K(t0 + 0.1, { [id]: { y: y + (o.rise ?? 0.3) } }, { d: o.life ?? 1.6, lead: 0, ease: 'out' }));
    keys.push(K(t0 + (o.life ?? 1.6) - 0.4, { [id]: { o: 0 } }, { d: 0.4, lead: 0 }));
  });
  return keys;
};

const FIVE = ['earth', 'mars', 'jupiter', 'saturn', 'neptune'] as const;
const lineup5 = (L: Layout): Record<string, P> => pick(L,
  { earth: [-1.2, -0.05, 0.26], mars: [-0.6, -0.05, 0.24], jupiter: [0, 0, 0.32], saturn: [0.62, -0.05, 0.25], neptune: [1.22, -0.05, 0.26] },
  { earth: [-0.82, 0.5, 0.28], mars: [0, 0.55, 0.27], saturn: [0.8, 0.5, 0.27], jupiter: [-0.45, -0.45, 0.34], neptune: [0.48, -0.45, 0.29] });
const place = (pos: Record<string, P>, extra: Record<string, unknown> = {}) =>
  Object.fromEntries(Object.entries(pos).map(([k, [x, y, r]]) => [k, { x, y, r, ...extra }]));
const each = (ids: readonly string[], v: Record<string, unknown>) => Object.fromEntries(ids.map((k) => [k, v]));

// ---------------------------------------------------------------- Intro
const intro = (L: Layout): SceneDef => {
  const friends: Record<string, P> = pick(L,
    { earth: [-1.15, 0.45, 0.2], mars: [-0.7, -0.6, 0.18], jupiter: [1.12, 0.42, 0.26], saturn: [0.72, -0.62, 0.19], neptune: [-1.32, -0.42, 0.18] },
    { earth: [-0.95, 0.95, 0.22], mars: [-1.0, -0.5, 0.2], jupiter: [0.92, 0.9, 0.27], saturn: [0.88, -0.55, 0.21], neptune: [-0.1, -0.95, 0.2] });
  const order = ['earth', 'mars', 'jupiter', 'saturn', 'neptune'];
  const cues = ['L03:2', 'L03:3', 'L03:4', 'L03:5', 'L03:5+0.35'];
  return {
    keys: [
      K(0, { rocket: { x: 0, y: pick(L, -0.3, -0.05), r: pick(L, 0.5, 0.6), expr: 'grin', wave: 1 }, cam: { x: 0, y: 0, zoom: 1 } }),
      K('L02', { rocket: { wave: 0, rot: 0.12 } }),
      K('L02:3', { rocket: { flame: 1, y: pick(L, 0.05, 0.25), rot: 0, expr: 'laugh' } }, { d: 0.8 }),
      K('L02:3', { sky: { drift: 0 } }),
      K('L02:3', { sky: { drift: 9 } }, { d: 12, lead: 0, ease: 'lin' }),
      K('L03', { rocket: { r: pick(L, 0.42, 0.5), y: pick(L, 0, 0.15), expr: 'grin' } }, { d: 0.8 }),
      ...order.map((k, i) => K(cues[i], { [k]: { x: friends[k][0], y: friends[k][1], r: friends[k][2], pose: 'wave', expr: 'grin', z: 10 + i * 2 } })),
      K('L04', { rocket: { loop: 0 } }),
      K('L04', { rocket: { loop: 1 } }, { d: 2.4, lead: 0 }),
      K('L04:2', each(order, { pose: 'cheer', bob: 1 })),
      ...popMany('h', ['L04', 'L04:1', 'L04:2', 'L04:3', 'L04:4', 'L04>'], pick(L,
        [[-0.25, -0.1], [0.3, 0.0], [0.45, 0.45], [0.1, 0.7], [-0.35, 0.5], [0, 0.2]],
        [[-0.3, 0.0], [0.35, 0.1], [0.45, 0.55], [0.0, 0.8], [-0.4, 0.55], [0, 0.3]])),
    ],
  };
};

// ---------------------------------------------------------------- Verse 1: Earth
const earth = (L: Layout): SceneDef => {
  const eX = pick(L, -0.5, -0.42), mX = pick(L, 0.6, 0.5);
  return {
    keys: [
      K('L05-0.5', { earth: { x: 0, y: 0, r: pick(L, 0.55, 0.6), expr: 'happy', bob: 0.5 }, cam: { zoom: 1 } }),
      K('L05:4', { earth: { expr: 'grin' }, cam: { zoom: 1.12 } }, { d: 1.5 }),
      K('L06', { earth: { x: eX, r: pick(L, 0.45, 0.42), pose: 'wave', expr: 'grin', bob: 0 }, cam: { zoom: 1 } }, { d: 0.8 }),
      K('L06-0.2', { moon: { x: 1.9, y: 0.05, r: 0.3, expr: 'happy' } }),
      K('L06', { moon: { x: mX, lx: -1 } }, { d: 0.9 }),
      K('L06:3', { moon: { pose: 'wave', expr: 'grin' } }),
      K('L07:2', { earth: { x: -0.22, pose: 'rest', hugR: 'moon', expr: 'laugh', lx: 1 }, moon: { x: 0.22, pose: 'rest', hugL: 'earth', expr: 'laugh' } }, { d: 0.45 }),
      K('L07:4', { earth: { x: eX, hugR: '', pose: 'give', expr: 'grin' }, moon: { x: mX, hugL: '', expr: 'wow' } }, { d: 0.45 }),
      K('L07:4', { ball: { type: 'ball', attach: 'earth.R', s: 0.11, z: 50 } }),
      K('L07:6', { ball: { attach: 'moon.L' }, moon: { pose: 'giveL', expr: 'love' }, earth: { pose: 'rest' } }, { d: 0.6 }),
      K('L08', { earth: { pose: 'cheer', bob: 1, expr: 'laugh' }, moon: { bob: 1, expr: 'laugh' } }),
      K('L08', { ball: { attach: 'moon.T', ay: 0.05 } }, { d: 0.6 }),
      ...popMany('h', ['L08:0', 'L08:1', 'L08:2', 'L08:3', 'L08:4', 'L08>'], [[-0.9, 0.5], [0.9, 0.55], [0, 0.75], [-0.6, -0.5], [0.7, -0.4], [0.05, 0.4]]),
      ...popMany('s', ['L08:1', 'L08:3', 'L08>'], [[-0.3, 0.9], [0.4, 0.85], [0, -0.7]], { type: 'star', s: 0.07, color: () => '#ffe066' }),
    ],
    bubbles: [{ who: 'earth', text: 'Hello!', from: 'L06', to: 'L06:5' }, { who: 'moon', text: 'Hi!', from: 'L06:5', to: 'L07' }],
  };
};

// ---------------------------------------------------------------- Verse 2: Mars
const mars = (L: Layout): SceneDef => {
  const mX = pick(L, 0.35, 0.32), eX = pick(L, -0.42, -0.4);
  return {
    keys: [
      K('L09-0.6', { mars: { x: 0, y: -0.1, r: 0.48, expr: 'sad', pose: 'sad', cry: 1, ly: -0.5, float: 0.4 }, cloud: { type: 'cloud', x: 0, y: 0.72, s: 0.4, color: '#b8bdd8', k: 1, flutter: 0.6, z: 40 } }),
      K('L10', { mars: { x: mX, r: 0.42 }, cloud: { x: mX } }, { d: 1 }),
      K('L10-0.2', { earth: { x: -1.9, y: -0.05, r: 0.4, expr: 'worried', lx: 1 } }),
      K('L10', { earth: { x: eX, rot: -0.15 } }, { d: 1.1 }),
      K('L10:5', { mars: { lx: -1, ly: 0 } }),
      K('L11:2', { earth: { holdR: 'mars', rot: 0, expr: 'happy' }, mars: { holdL: 'earth', pose: 'rest', ly: 0.6, lx: -0.8 } }, { d: 0.5 }),
      K('L11:5', { earth: { expr: 'grin' } }),
      K('L11:6', { mars: { expr: 'worried', cry: 0 } }),
      K('L12:3', { cloud: { o: 0, y: 1.6 } }, { d: 0.9 }),
      K('L12:3', { rainbow: { type: 'rainbow', x: (eX + mX) / 2, y: -0.25, s: pick(L, 1.25, 1.05), k: 0, z: 1 } }),
      K('L12:4', { rainbow: { k: 1 } }, { d: 1, lead: 0, ease: 'out' }),
      K('L12:4', { mars: { expr: 'grin', ly: 0, lx: 0 } }),
      K('L12:5', { mars: { holdL: '', pose: 'cheer', bob: 1, expr: 'laugh' }, earth: { holdR: '', pose: 'cheer', bob: 1, expr: 'laugh' } }),
      ...popMany('h', ['L12:5', 'L12:5+0.3', 'L12>'], [[-0.05, 0.55], [0.5, 0.7], [-0.6, 0.65]]),
    ],
    bubbles: [{ who: 'earth', text: '?', from: 'L10:3', to: 'L11' }, { who: 'earth', text: "It's okay!", from: 'L11:5', to: 'L12' }],
  };
};

// ---------------------------------------------------------------- Chorus (shared by chorus 1 and 2)
const chorus = (L: Layout, n: 1 | 2): SceneDef => {
  const o = n === 1 ? 12 : 32; // line offset: L13.. or L33..
  const l = (k: number, rest = '') => `L${o + k}${rest}`;
  const pos = lineup5(L);
  const keys: Key[] = [];
  const ring = n === 2;
  const ry = pick(L, 0.62, 0.85), rx = pick(L, 1.25, 0.95);
  const ringPos = (i: number, spin = 0): Record<string, unknown> => ({ orbit: 1, oa: Math.PI / 2 + (i / 5) * Math.PI * 2 + spin, orx: rx, ory: ry, ocx: 0, ocy: pick(L, -0.05, 0) });
  if (ring) {
    keys.push(K(l(1, '-0.5'), { sun: { x: 0, y: pick(L, -0.05, 0), r: 0.26, expr: 'grin', z: 4 } }));
    FIVE.forEach((k, i) => keys.push(K(l(1, '-0.5'), { [k]: { x: 0, y: 0, r: pos[k][2] * 0.85, ...ringPos(i), pose: 'cheer', bob: 1, expr: 'grin', z: 10 + i * 2 } })));
  } else {
    keys.push(K(l(1, '-0.5'), place(pos, { pose: 'cheer', bob: 1, expr: 'grin' })));
    FIVE.forEach((k, i) => keys.push(K(l(1, '-0.5'), { [k]: { z: 10 + i * 2 } })));
  }
  // "kind" pulses
  const kinds = wordsOf(l(1), /kind/i);
  kinds.forEach((c) => keys.push(K(c - 0.05, each(FIVE, { pulse: 1 }), { d: 0.12, lead: 0 }), K(c + 0.12, each(FIVE, { pulse: 0 }), { d: 0.35, lead: 0 })));
  // smile
  keys.push(K(l(2, ':2'), each(FIVE, { expr: 'laugh', pose: 'hips', bob: 0.6 })));
  keys.push(...popMany('sp', FIVE.map((_, i) => `${l(2, ':2')}+${(i * 0.12).toFixed(2)}`), FIVE.map((k) => [pos[k][0] + 0.18, pos[k][1] + 0.32] as [number, number]), { type: 'sparkle', s: 0.08, color: () => '#ffffff', life: 1.2 }));
  // hug
  if (!ring) {
    const hugPos: Record<string, P> = pick(L,
      { earth: [-1.05, -0.05, 0.26], mars: [-0.62, -0.05, 0.24], jupiter: [0, 0, 0.32], saturn: [0.6, -0.05, 0.25], neptune: [1.02, -0.05, 0.26] },
      { earth: [-0.34, 0.55, 0.27], mars: [0.3, 0.55, 0.26], jupiter: [0, -0.05, 0.3], saturn: [-0.36, -0.7, 0.25], neptune: [0.34, -0.7, 0.26] });
    if (L.tall) keys.push(K(l(3, ':3'), { jupiter: { y: 0.05 } }));
    keys.push(K(l(3, ':3'), {
      ...place(hugPos, { bob: 0, pose: 'rest', expr: 'laugh' }),
      earth: { ...place(hugPos).earth, hugR: 'mars', expr: 'laugh', bob: 0 }, mars: { ...place(hugPos).mars, hugL: 'earth', expr: 'laugh', bob: 0 },
      saturn: { ...place(hugPos).saturn, hugR: 'neptune', expr: 'laugh', bob: 0 }, neptune: { ...place(hugPos).neptune, hugL: 'saturn', expr: 'laugh', bob: 0 },
      jupiter: { ...place(hugPos).jupiter, pose: 'wave2', expr: 'love', bob: 0 },
    }, { d: 0.5 }));
  } else {
    keys.push(K(l(3, ':3'), { ...each(FIVE, { orx: rx * 0.55, ory: ry * 0.55, pose: 'wave2', expr: 'laugh', bob: 0 }), sun: { expr: 'love', pose: 'up' } }, { d: 0.6 }));
  }
  // love bug
  const bugY = pick(L, 0.62, 1.05);
  keys.push(K(l(4, '-0.3'), { bug: { type: 'lovebug', x: -2.0, y: bugY, s: 0.17, flutter: 1, z: 60, rot: -0.1 } }));
  keys.push(K(l(4), { bug: { x: 2.1 } }, { d: line(`L${o + 4}`).end - line(`L${o + 4}`).start + 0.6, lead: 0, ease: 'lin' }));
  keys.push(K(l(4), each(FIVE, { hugR: '', hugL: '', expr: 'love', ly: 1, pose: 'rest', bob: 0.4, ...(ring ? { orx: rx, ory: ry } : {}) }), { d: 0.5 }));
  if (!ring) keys.push(K(l(4), place(pos), { d: 0.5 }));
  const bugTimes = FIVE.map((_, i) => at(l(4)) + 0.35 + i * 0.45);
  keys.push(...popMany('bh', bugTimes, FIVE.map((k) => (ring ? [0, 0] : [pos[k][0], pos[k][1] + 0.45]) as [number, number]), { s: 0.075, rise: 0.15 }));
  if (ring) bugTimes.forEach((tt, i) => keys.push(K(tt, { [`bh${i}`]: { attach: `${FIVE[i]}.T` } })));
  // kind hands, kind hearts
  const chain: Record<string, Record<string, unknown>> = pick(L,
    { earth: { holdR: 'mars' }, mars: { holdL: 'earth', holdR: 'jupiter' }, jupiter: { holdL: 'mars', holdR: 'saturn' }, saturn: { holdL: 'jupiter', holdR: 'neptune' }, neptune: { holdL: 'saturn' } },
    { earth: { holdR: 'mars' }, mars: { holdL: 'earth', holdR: 'saturn' }, saturn: { holdL: 'mars' }, jupiter: { holdR: 'neptune' }, neptune: { holdL: 'jupiter' } });
  if (ring) {
    keys.push(K(l(5), { ...each(FIVE, { expr: 'grin', ly: 0, pose: 'wave2', bob: 0.5 }) }, { d: 0.5 }));
  } else {
    const close: Record<string, P> = pick(L,
      { earth: [-1.08, -0.05, 0.26], mars: [-0.54, -0.05, 0.24], jupiter: [0, -0.02, 0.3], saturn: [0.56, -0.05, 0.24], neptune: [1.1, -0.05, 0.26] },
      { earth: [-0.76, 0.5, 0.27], mars: [0, 0.5, 0.26], saturn: [0.78, 0.5, 0.26], jupiter: [-0.4, -0.5, 0.32], neptune: [0.42, -0.5, 0.28] });
    keys.push(K(l(5), { ...place(close, { expr: 'grin', ly: 0, bob: 0.3 }), ...Object.fromEntries(Object.entries(chain).map(([k, v]) => [k, { ...place(close)[k], ...v, expr: 'grin', ly: 0, bob: 0.3 }])) }, { d: 0.5 }));
  }
  keys.push(K(l(5, ':3'), { bigheart: { type: 'heart', x: 0, y: pick(L, 0.05, 0), s: pick(L, 0.75, 0.95), color: '#ff7aa8', z: 2, beat: 1 } }));
  keys.push(K(l(6), each(FIVE, { sway: 1 }), { d: 0.6 }));
  // round and round
  keys.push(K(l(7, '-0.1'), { bigheart: { o: 0 } }, { d: 0.4 }));
  if (!ring) keys.push(K(l(7, '-0.3'), { sun: { x: 0, y: pick(L, -0.05, 0), r: 0.22, expr: 'grin', z: 4 } }));
  FIVE.forEach((k, i) => {
    keys.push(K(l(7, '-0.3'), { [k]: { holdL: '', holdR: '', sway: 0, pose: 'wave', ...ringPos(i), orx: rx, ory: ry, r: pos[k][2] * 0.85 } }, { d: 0.6 }));
    keys.push(K(l(7, '+0.3'), { [k]: { oa: Math.PI / 2 + (i / 5) * Math.PI * 2 + Math.PI * 2 } }, { d: line(`L${o + 7}`).end - line(`L${o + 7}`).start + 0.6, lead: 0, ease: 'io' }));
  });
  // way up high
  keys.push(K(l(8), { ...each(FIVE, { pose: 'up', expr: 'laugh', bob: 0.6, ocy: pick(L, 0.15, 0.25) }), sun: { pose: 'up', y: pick(L, 0.1, 0.25) } }, { d: 0.8 }));
  const rise = Array.from({ length: 9 }, (_, i) => at(l(8)) + i * 0.3);
  keys.push(...popMany('up', rise, Array.from({ length: 9 }, (_, i) => [((i * 0.37) % 1) * 2.4 - 1.2, -0.7 + (i % 3) * 0.15] as [number, number]), { s: 0.07, rise: 1.6, life: 2.4 }));
  return { keys };
};

// ---------------------------------------------------------------- Verse 3: Jupiter
const jupiter = (L: Layout): SceneDef => {
  const cookie = (i: number, x: number) => ({ type: 'cookie', attach: 'jupiter.C', ax: x, ay: -0.36 + (i === 1 ? 0.03 : 0), s: 0.07, z: 52 + i });
  return {
    keys: [
      K('L21-0.6', { jupiter: { x: 0, y: -0.05, r: pick(L, 0.55, 0.58), expr: 'grin', pose: 'plate' } }),
      K('L21-0.6', { plate: { type: 'plate', attach: 'jupiter.C', ay: -0.42, s: 0.32, z: 50 } }),
      K('L21:6', { c0: cookie(0, -0.18), c1: cookie(1, 0), c2: cookie(2, 0.18) }),
      K('L22', { jupiter: { r: 0.48, y: 0 } }, { d: 0.8 }),
      K('L22-0.1', { moon: { x: -1.9, y: -0.2, r: 0.24, expr: 'love', bob: 1, z: 20 }, pluto: { x: 1.9, y: -0.25, r: 0.21, expr: 'love', bob: 1, z: 22 } }),
      K('L22', { moon: { x: pick(L, -0.95, -0.85) }, pluto: { x: pick(L, 0.95, 0.85) } }, { d: 1 }),
      K('L22:3', { moon: { lx: 1 }, pluto: { lx: -1 } }),
      // one for you...
      K('L23:2', { jupiter: { pose: 'hold' }, moon: { pose: 'give', bob: 0, expr: 'wow' }, c0: { attach: 'moon.R', ax: 0, ay: 0.02 } }, { d: 0.5 }),
      K('L23:3', { pluto: { pose: 'giveL', bob: 0, expr: 'wow' }, c2: { attach: 'pluto.L', ax: 0, ay: 0.02 } }, { d: 0.5 }),
      K('L23:6', { jupiter: { pose: 'eat', expr: 'laugh' }, c1: { attach: 'jupiter.R', ax: 0, ay: 0.02 }, plate: { o: 0 } }, { d: 0.5 }),
      K('L24', { moon: { pose: 'eat', expr: 'laugh', bob: 1 }, pluto: { pose: 'eatL', expr: 'laugh', bob: 1 }, jupiter: { bob: 1 } }, { d: 0.5 }),
      ...popMany('h', ['L24:0', 'L24:1', 'L24:2', 'L24>'], [[-0.8, 0.45], [0, 0.75], [0.8, 0.45], [0.3, 0.9]]),
      ...popMany('cr', ['L24:1', 'L24:2', 'L24:3'], [[-0.85, 0.05], [0.88, 0.0], [0.15, 0.4]], { type: 'sparkle', s: 0.06, color: () => '#ffe066', life: 1 }),
    ],
    bubbles: [{ who: 'moon', text: 'Yum!', from: 'L22:1', to: 'L22>' }, { who: 'jupiter', text: 'For you!', from: 'L23:2', to: 'L23:5' }],
  };
};

// ---------------------------------------------------------------- Verse 4: Saturn
const saturn = (L: Layout): SceneDef => {
  const sX = pick(L, -0.45, -0.4), uX = pick(L, 0.72, 0.6);
  return {
    keys: [
      K('L25-0.6', { saturn: { x: 0, y: 0, r: 0.44, expr: 'grin', pose: 'wave' } }),
      ...popMany('cd', ['L25:2', 'L25:3', 'L25:4', 'L25:5'], [[-0.8, 0.55], [0.8, 0.6], [-0.6, -0.55], [0.7, -0.5]], { type: 'sparkle', s: 0.09, color: (i) => ['#ff8fb1', '#ffe066', '#9be7ff', '#c3a6ff'][i], life: 2 }),
      K('L26-0.3', { saturn: { x: sX, r: 0.38, pose: 'rest' } }, { d: 0.8 }),
      K('L26-0.3', { uranus: { x: 1.9, y: -0.05, r: 0.3, expr: 'happy', lx: -1 } }),
      K('L26', { uranus: { x: uX } }, { d: 0.8 }),
      K('L26:2', { uranus: { expr: 'love' }, saturn: { pose: 'wave' } }),
      K('L26>', { blocks: { type: 'blocks', x: (sX + uX) / 2 + 0.08, y: -0.55, s: 0.22, k: 0, z: 30 }, uranus: { expr: 'grin', pose: 'point' } }),
      K('L27', { saturn: { x: sX + 0.22, rot: -0.15 } }, { d: 0.3 }),
      K('L27+0.25', { blocks: { k: 1 } }, { d: 0.6, lead: 0, ease: 'out' }),
      K('L27+0.25', { uranus: { expr: 'wow', pose: 'rest' } }),
      K('L27:1', { saturn: { x: sX, rot: 0, expr: 'worried' } }, { d: 0.4 }),
      K('L27:4', { saturn: { expr: 'happy' } }),
      K('L28', { saturn: { x: -0.2, hugR: 'uranus', expr: 'laugh' }, uranus: { x: pick(L, 0.32, 0.3), hugL: 'saturn', expr: 'laugh', pose: 'rest' }, blocks: { o: 0 } }, { d: 0.5 }),
      ...popMany('h', ['L28:4', 'L28:5'], [[0.05, 0.55], [0.15, 0.7]], { s: 0.14 }),
    ],
    bubbles: [
      { who: 'saturn', text: 'Please', from: 'L26', to: 'L26:2', color: '#ffe066' },
      { who: 'saturn', text: 'Thank you!', from: 'L26:2', to: 'L26>', color: '#9be7ff' },
      { who: 'saturn', text: 'Sorry!', from: 'L27:2', to: 'L28', color: '#ffb0cc' },
    ],
  };
};

// ---------------------------------------------------------------- Verse 5: Neptune
const neptune = (L: Layout): SceneDef => {
  const nX = pick(L, -0.6, -0.5), pX = pick(L, 0.6, 0.48);
  return {
    keys: [
      K('L29-0.5', { neptune: { x: nX, y: 0, r: 0.42, expr: 'happy' }, pluto: { x: pX, y: -0.05, r: 0.26, expr: 'grin', bob: 1.5 } }),
      K('L29:1', { neptune: { lx: 1, ly: -0.3 } }),
      K('L29:4', { pluto: { y: -0.5, rot: -1.1, sy: 0.85, bob: 0, expr: 'sad', cry: 0.8, float: 0 } }, { d: 0.35 }),
      K('L29:5', { neptune: { expr: 'wow' } }),
      K('L30', { neptune: { x: pX - 0.55, y: -0.15, expr: 'happy', rot: -0.1 } }, { d: 0.8 }),
      K('L30:1', { neptune: { holdR: 'pluto' } }),
      K('L30:3', { pluto: { y: -0.08, rot: 0, sy: 1, expr: 'happy', cry: 0 }, neptune: { y: 0, rot: 0 } }, { d: 0.6 }),
      K('L30:7', { pluto: { expr: 'grin' } }),
      K('L31', { neptune: { holdR: '', x: nX, pose: 'cheer', expr: 'laugh', bob: 1 }, pluto: { bob: 1.6, x: pX, expr: 'laugh', pose: 'up' } }, { d: 0.6 }),
      K('L31', { pom1: { type: 'pompom', attach: 'neptune.L', s: 0.13, color: '#ffe066', z: 60 }, pom2: { type: 'pompom', attach: 'neptune.R', s: 0.13, color: '#ff8fb1', z: 61 } }),
      K('L32', { neptune: { x: -0.32, pose: 'flex', bob: 0.6 }, pluto: { x: 0.3, pose: 'flex', bob: 0.6 }, pom1: { o: 0 }, pom2: { o: 0 } }, { d: 0.5 }),
      K('L32:3', { burst: { type: 'burst', x: 0, y: 0.05, s: 0.9, k: 0, color: '#ffffff', z: 2 } }),
      K('L32:3', { burst: { k: 1 } }, { d: 1.2, lead: 0, ease: 'out' }),
      K('L32:3', { star: { type: 'star', x: 0, y: 0.75, s: 0.16, color: '#ffe066', z: 3, k: 1, spin: 0.4 } }),
    ],
    bubbles: [{ who: 'pluto', text: 'Oops!', from: 'L29:4', to: 'L30' }, { who: 'neptune', text: 'Up you go!', from: 'L30:1', to: 'L30:5' }],
  };
};

// ---------------------------------------------------------------- Bridge: Action Time
const bridge = (L: Layout): SceneDef => {
  const cast = ['earth', 'mars', 'neptune', 'pluto'];
  const pos: Record<string, P> = pick(L,
    { earth: [-1.05, -0.3, 0.27], mars: [-0.35, -0.3, 0.26], neptune: [0.35, -0.3, 0.27], pluto: [1.02, -0.34, 0.21] },
    { earth: [-0.55, 0.05, 0.28], mars: [0.55, 0.05, 0.27], neptune: [-0.55, -0.85, 0.28], pluto: [0.55, -0.88, 0.22] });
  const keys: Key[] = [
    K('L41-0.4', place(pos, { pose: 'clap', expr: 'grin', bob: 0.5 })),
    ...cast.map((k, i) => K('L41-0.4', { [k]: { z: 10 + i * 2 } })),
    ...popMany('cl', wordsOf('L42', /clap/i), cast.map((k) => [pos[k][0], pos[k][1] + 0.42] as [number, number]), { type: 'star', s: 0.07, color: () => '#ffe066', life: 1 }),
    K('L43', each(cast, { pose: 'hips', expr: 'grin', bob: 0.3 })),
    K('L43:2', each(cast, { expr: 'laugh' })),
  ];
  wordsOf('L44', /big/i).forEach((c) => keys.push(K(c - 0.05, each(cast, { pulse: 1 }), { d: 0.15, lead: 0 }), K(c + 0.15, each(cast, { pulse: 0 }), { d: 0.3, lead: 0 })));
  keys.push(
    K('L44:2', each(cast, { expr: 'love' })),
    K('L45', { ...each(cast, { expr: 'grin', pose: 'rest' }), earth: { pose: 'give' } }),
    K('L45', { ball: { type: 'ball', attach: 'earth.R', s: 0.1, z: 70 } }),
    K('L45:2', { ball: { attach: 'mars.L' }, mars: { pose: 'giveL', expr: 'love' }, earth: { pose: 'rest' } }, { d: 0.55 }),
    K('L46:2', { ball: { attach: 'earth.R' }, earth: { pose: 'give', expr: 'love' }, mars: { pose: 'rest' } }, { d: 0.55 }),
    K('L47', { ...each(cast, { pose: 'cheer', bob: 1, expr: 'laugh' }), ball: { o: 0 } }),
    ...popMany('h', ['L47:0', 'L47:1', 'L47:2', 'L47>'], cast.map((k) => [pos[k][0], pos[k][1] + 0.45] as [number, number])),
    K('L48', each(cast, { pose: 'wave', bob: 0.3, expr: 'grin' })),
    K('L49', each(cast, { pose: 'wave2', expr: 'laugh' })),
    K('L50', { ...each(cast, { pose: 'rest', bob: 0, expr: 'happy' }), neptune: { holdR: 'pluto', expr: 'grin' }, pluto: { y: pos.pluto[1] + 0.18, holdL: 'neptune', expr: 'grin' } }, { d: 0.5 }),
    K('L51', {
      earth: { holdR: L.tall ? '' : 'mars', bob: 1.4, expr: 'laugh' }, mars: { holdL: L.tall ? '' : 'earth', holdR: L.tall ? '' : 'neptune', bob: 1.4, expr: 'laugh' },
      neptune: { holdL: L.tall ? '' : 'mars', holdR: 'pluto', bob: 1.4, expr: 'laugh' }, pluto: { y: pos.pluto[1], holdL: 'neptune', bob: 1.4, expr: 'laugh' },
    }),
    K('L52', { ...each(cast, { holdL: '', holdR: '', bob: 0.4, pose: 'hips', expr: 'grin' }) }),
    K('L53', each(cast, { pose: 'wave2', sway: 1, bob: 0, expr: 'love' })),
  );
  if (L.tall) keys.push(K('L51', { earth: { holdR: 'mars' }, mars: { holdL: 'earth' } }));
  const rain = Array.from({ length: 12 }, (_, i) => at('L53') - 0.2 + i * 0.22);
  rain.forEach((c, i) => {
    const id = `rain${i}`, x = (rnd(i * 5.1) - 0.5) * 2.8;
    keys.push(K(c, { [id]: { type: i % 3 ? 'heart' : 'star', x, y: 1.5, s: 0.06 + 0.03 * rnd(i), color: HEART[i % HEART.length], z: 45, spin: 0.6 } }));
    keys.push(K(c, { [id]: { y: -1.6 } }, { d: 2.6, lead: 0, ease: 'lin' }));
  });
  return {
    keys,
    bubbles: [{ who: 'earth', text: 'Thank you!', from: 'L52:1', to: 'L52:4', color: '#9be7ff' }, { who: 'mars', text: 'Please!', from: 'L52:4', to: 'L53', color: '#ffe066' }],
  };
};

// ---------------------------------------------------------------- Final chorus
const EIGHT = ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'] as const;
const final = (L: Layout): SceneDef => {
  const keys: Key[] = [];
  // follow-the-leader line
  const trail = (i: number): [number, number] => pick(L,
    [-0.55 + i * 0.27, -0.25 + 0.18 * Math.sin(i * 1.1)],
    [-0.55 + (i % 4) * 0.42 - 0.1, 0.45 - Math.floor(i / 4) * 0.6 - (i % 4) * 0.12]);
  const R8: Record<string, number> = { mercury: 0.15, venus: 0.19, earth: 0.2, mars: 0.18, jupiter: 0.27, saturn: 0.21, uranus: 0.2, neptune: 0.2 };
  keys.push(K('L54-0.4', { rocket: { x: pick(L, -1.1, -0.7), y: pick(L, 0.1, 0.85), r: 0.32, rot: -0.9, flame: 0.8, expr: 'grin', z: 70 }, sky: { drift: 0 } }));
  keys.push(K('L54', { sky: { drift: 6 } }, { d: 4, lead: 0, ease: 'lin' }));
  EIGHT.forEach((k, i) => {
    const [x, y] = trail(i);
    keys.push(K(`L54-${(0.4 - i * 0.04).toFixed(2)}`, { [k]: { x, y, r: R8[k] * 0.85, pose: 'cheer', bob: 1, expr: 'grin', z: 10 + i * 2 } }));
  });
  wordsOf('L54', /kind/i).forEach((c) => keys.push(K(c - 0.05, each(EIGHT, { pulse: 1 }), { d: 0.12, lead: 0 }), K(c + 0.12, each(EIGHT, { pulse: 0 }), { d: 0.35, lead: 0 })));
  keys.push(K('L55', { rocket: { wave: 1 } }));
  keys.push(...popMany('tr', ['L55', 'L55:1', 'L55:2', 'L55:3', 'L55:4', 'L55:5'], pick(L,
    [[-1.0, 0.0], [-0.85, -0.1], [-0.65, 0.05], [-0.45, -0.1], [-0.3, 0.05], [-0.15, -0.05]],
    [[-0.65, 0.65], [-0.5, 0.6], [-0.35, 0.68], [-0.2, 0.6], [-0.05, 0.66], [0.1, 0.6]]), { s: 0.06, rise: 0.1, life: 1.4 }));
  // Mercury to Neptune: everyone in order, popping on the beat
  const row = (i: number): [number, number] => pick(L,
    [-1.4 + i * 0.4, -0.12],
    [-0.9 + (i % 4) * 0.6, 0.5 - Math.floor(i / 4) * 0.95]);
  const t0 = at('L56:1'), t1 = at('L56:3');
  keys.push(K('L56-0.2', { rocket: { x: pick(L, -1.15, -0.9), y: pick(L, 0.75, 1.25), r: 0.22, rot: -0.3, wave: 1, flame: 0.5 } }, { d: 0.8 }));
  EIGHT.forEach((k, i) => {
    const [x, y] = row(i);
    const c = t0 + ((t1 - t0) * i) / 7;
    keys.push(K(c - 0.25, { [k]: { x, y, r: R8[k] * pick(L, 1.05, 1.1), pose: 'rest', bob: 0, expr: 'happy' } }, { d: 0.35, lead: 0 }));
    keys.push(K(c, { [k]: { pulse: 1, pose: 'wave', expr: 'grin' } }, { d: 0.12, lead: 0 }), K(c + 0.14, { [k]: { pulse: 0 } }, { d: 0.3, lead: 0 }));
  });
  keys.push(K('L57', each(EIGHT, { pose: 'cheer', bob: 1, expr: 'laugh' })));
  keys.push(...popMany('cf', ['L57:0', 'L57:2', 'L57:4', 'L57:6'], [[-1, 0.6], [1, 0.65], [-0.3, 0.85], [0.4, -0.75]], { type: 'star', s: 0.08, color: () => '#ffe066' }));
  // heart-stars
  keys.push(K('L58', each(EIGHT, { expr: 'love', pose: 'rest', bob: 0.3 })));
  Array.from({ length: 10 }, (_, i) => i).forEach((i) => {
    const id = `hs${i}`;
    const x = (rnd(i * 7.7) - 0.5) * pick(L, 3, 2.5), y = pick(L, 0.55 + 0.3 * rnd(i * 2.3), 1.0 + 0.35 * rnd(i * 2.3)) * (i % 4 === 3 ? -1.3 : 1);
    keys.push(K(at('L58') + i * 0.17, { [id]: { type: 'heart', x, y, s: 0.05 + 0.03 * rnd(i), color: i % 2 ? '#ffe066' : '#ff8fb1', twinkle: 1, z: 5 } }));
    keys.push(K('L60', { [id]: { o: 0 } }, { d: 0.5 }));
  });
  // sending love to planets far: hearts hop from planet to planet
  [[0, 7], [7, 2], [4, 1], [2, 5]].forEach(([a, b], i) => {
    const id = `fly${i}`;
    const c = at('L59') + i * 0.25;
    keys.push(K(c, { [id]: { type: 'heart', attach: `${EIGHT[a]}.T`, s: 0.07, color: HEART[i], z: 80 } }));
    keys.push(K(c + 0.15, { [id]: { attach: `${EIGHT[b]}.T` } }, { d: 0.8, lead: 0 }));
    keys.push(K(c + 1.0, { [id]: { o: 0 } }, { d: 0.3, lead: 0 }));
  });
  // group hug, then Earth in the middle
  const hug = (i: number): [number, number] => pick(L, [-0.95 + i * 0.27, -0.12], [-0.45 + (i % 4) * 0.3, 0.3 - Math.floor(i / 4) * 0.62]);
  EIGHT.forEach((k, i) => {
    const [x, y] = hug(i);
    keys.push(K('L60', { [k]: { x, y, pose: 'wave2', expr: 'laugh', bob: 0, sway: 1 } }, { d: 0.6 }));
  });
  keys.push(K('L60', { rocket: { o: 0 } }, { d: 0.4 }));
  const ring = (i: number): [number, number] => {
    const a = Math.PI / 2 + (i / 7) * Math.PI * 2;
    return pick(L, [Math.cos(a) * 1.15, Math.sin(a) * 0.6 - 0.05], [Math.cos(a) * 0.9, Math.sin(a) * 0.95]);
  };
  const others = EIGHT.filter((k) => k !== 'earth');
  keys.push(K('L61', { earth: { x: 0, y: pick(L, -0.05, 0), r: 0.38, z: 40, sway: 0, pose: 'cheer', bob: 1, expr: 'laugh' } }, { d: 0.7 }));
  others.forEach((k, i) => {
    const [x, y] = ring(i);
    keys.push(K('L61', { [k]: { x, y, sway: 0, pose: 'cheer', bob: 1, expr: 'grin' } }, { d: 0.7 }));
  });
  keys.push(...popMany('end', ['L61:1', 'L61:2', 'L61:3', 'L61:4', 'L61>'], [[-0.5, 0.5], [0.5, 0.55], [0, 0.65], [-0.3, -0.6], [0.35, -0.6]], { s: 0.08 }));
  return { keys };
};

// ---------------------------------------------------------------- Outro
const outro = (L: Layout): SceneDef => {
  const pos = lineup5(L);
  const low: Record<string, P> = pick(L,
    Object.fromEntries(Object.entries(pos).map(([k, [x, , r]]) => [k, [x, -0.42, r * 0.95]])) as Record<string, P>,
    { earth: [-0.82, -0.15, 0.25], mars: [0, -0.1, 0.24], saturn: [0.8, -0.15, 0.24], jupiter: [-0.45, -0.85, 0.3], neptune: [0.48, -0.85, 0.26] });
  const keys: Key[] = [
    K('L62-0.5', place(low, { expr: 'sleepy', sway: 1, bob: 0 })),
    ...FIVE.map((k, i) => K('L62-0.5', { [k]: { z: 10 + i * 2 } })),
    K('L63:4', { sky: { theme: 'day' } }, { d: 0.8 }),
    K('L63:4', { sun: { x: pick(L, -1.15, -0.8), y: pick(L, 0.62, 1.15), r: 0.22, expr: 'grin', z: 3 }, ...each(FIVE, { expr: 'grin', sway: 0, bob: 0.6 }) }),
    K('L63:6', { sky: { theme: 'night' }, sun: { o: 0 } }, { d: 0.8 }),
    K('L63:6', { moon: { x: pick(L, 1.15, 0.8), y: pick(L, 0.62, 1.15), r: 0.2, expr: 'sleepy', z: 3 }, ...each(FIVE, { expr: 'happy' }) }),
    K('L64', each(FIVE, { pose: 'up', expr: 'laugh', bob: 0.6, sway: 0 })),
    K(181.2, { ...each(FIVE, { pose: 'wave2', expr: 'grin', bob: 0.3 }), moon: { pose: 'wave2' } }),
    K(181.4, { rocket: { x: pick(L, -1.9, -1.4), y: pick(L, 0.3, 0.75), r: 0.3, rot: -1.2, flame: 1, expr: 'grin', wave: 1, z: 80 } }),
    K(181.5, { rocket: { x: 0, y: pick(L, 0.45, 0.95) } }, { d: 1.2, lead: 0 }),
    K(183.2, { rocket: { x: 2.2, y: pick(L, 1.4, 2.0), rot: -0.8 } }, { d: 1.3, lead: 0, ease: 'io' }),
  ];
  // smiling stars twinkle
  Array.from({ length: 7 }, (_, i) => i).forEach((i) => {
    const x = (i / 6 - 0.5) * pick(L, 2.7, 2.2), y = pick(L, 0.5 + 0.2 * Math.sin(i * 1.9), 0.75 + 0.3 * Math.sin(i * 1.9));
    keys.push(K(at('L62:1') + i * 0.2, { [`st${i}`]: { type: 'star', x, y, s: 0.07 + 0.02 * (i % 2), color: '#ffe066', k: 1, twinkle: 1, z: 4, beat: 1 } }));
  });
  // hearts fill the sky
  Array.from({ length: 16 }, (_, i) => i).forEach((i) => {
    const x = (rnd(i * 3.3 + 1) - 0.5) * pick(L, 3.0, 2.5), y = (rnd(i * 4.7 + 2) - 0.3) * pick(L, 1.6, 2.6);
    keys.push(K(at('L64') + i * 0.14, { [`hf${i}`]: { type: 'heart', x, y, s: 0.05 + 0.04 * rnd(i), color: HEART[i % HEART.length], z: 6 + i * 0.1, beat: 1 } }));
  });
  return { keys };
};

export const SCENES: Record<string, (L: Layout) => SceneDef> = {
  intro, earth, mars, chorus1: (L) => chorus(L, 1), jupiter, saturn, neptune, chorus2: (L) => chorus(L, 2), bridge, final, outro,
};
