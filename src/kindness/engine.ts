// A tiny keyframe engine: scenes list keys ("at this lyric word, Earth moves here and waves"),
// the engine blends them and adds the always-on life (beat bounce, blinking, lip-sync, idle float).
import { Easing } from 'remotion';
import { LOOK, poseArms, SHOULDER_L, SHOULDER_R, type ActorProps, type Expr, type Kind, type Pose, type PropProps, type PropType } from './Cast';
import { at, BEAT, bounce, beatPhase, clamp01, mix, prog, rnd, talkOf, tl, type Scene } from './timeline';

export type Layout = { W: number; H: number; s: number; xs: number; cy: number; tall: boolean };
export const WIDE: Layout = { W: 1920, H: 1080, s: 400, xs: 600, cy: 30, tall: false };
export const TALL: Layout = { W: 1080, H: 1920, s: 410, xs: 440, cy: -40, tall: true };

type Cue = string | number;
type Ease = 'io' | 'lin' | 'out' | 'back';
type State = Record<string, any>;
export type Key = { at: Cue; d: number; lead: number; ease: Ease; set: Record<string, State> };
export type Bubble = { who: string; text: string; from: Cue; to: Cue; color?: string };
export type SceneDef = { keys: Key[]; bubbles?: Bubble[]; fx?: (t: number, a: Map<string, State>) => void };

/** Key helper: K('L07:2', { earth: { x: -0.2, pose: 'wave' } }, { d: 0.6 }) */
export const K = (cue: Cue, set: Record<string, State>, o: { d?: number; lead?: number; ease?: Ease } = {}): Key => ({
  at: cue, set, d: o.d ?? 0.5, lead: o.lead ?? Math.min(0.2, (o.d ?? 0.5) * 0.4), ease: o.ease ?? 'io',
});

const EASE: Record<Ease, (x: number) => number> = {
  io: Easing.inOut(Easing.cubic), lin: (x) => x, out: Easing.out(Easing.cubic), back: Easing.out(Easing.back(1.7)),
};

const ACTORS = new Set<string>(['earth', 'moon', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'mercury', 'venus', 'pluto', 'sun', 'rocket']);
const isActor = (id: string) => ACTORS.has(id);

const ACTOR0: State = {
  x: 0, y: 0, r: 0.36, z: 10, o: 1, expr: 'happy', pose: 'rest', sx: 1, sy: 1, rot: 0, lx: 0, ly: 0, bob: 0, sway: 0,
  cry: 0, float: 1, orbit: 0, oa: 0, orx: 1, ory: 0.55, ocx: 0, ocy: 0, flame: 0, wave: 0, loop: 0,
  holdR: '', holdL: '', hugR: '', hugL: '', pulse: 0,
};
const PROP0: State = { x: 0, y: 0, s: 0.1, z: 30, o: 1, rot: 0, color: '#ff6b9a', k: 0, attach: '', ax: 0, ay: 0, flutter: 0, beat: 0, spin: 0, twinkle: 0 };

/** Blend keys into a state per entity at time t. */
export function evaluate(def: SceneDef, scene: Scene, t: number) {
  const keys = def.keys.map((k, i) => ({ k, i, tk: at(k.at) })).sort((a, b) => a.tk - b.tk || a.i - b.i);
  const out = new Map<string, State>();
  const first = new Map<string, number>();
  for (const { k, tk } of keys) for (const id of Object.keys(k.set)) if (!first.has(id)) first.set(id, tk);
  for (const { k, tk } of keys) {
    const t0 = tk - k.lead;
    const t1 = t0 + Math.max(0.001, k.d);
    for (const [id, set] of Object.entries(k.set)) {
      if (t < first.get(id)! - 0.3) continue;
      const cur = out.get(id);
      if (!cur) {
        const base = id === 'cam' ? { x: 0, y: 0, zoom: 1 } : id === 'sky' ? { theme: scene.theme, drift: 0 } : isActor(id) ? { ...ACTOR0 } : { ...PROP0 };
        out.set(id, { ...base, ...set });
        continue;
      }
      if (t <= t0) continue;
      const p = t >= t1 ? 1 : EASE[k.ease](clamp01((t - t0) / (t1 - t0)));
      const next: State = { ...cur };
      for (const [f, b] of Object.entries(set)) {
        const a = cur[f];
        if (typeof b === 'number' && typeof a === 'number') next[f] = mix(a, b, p);
        else if (a !== b) {
          next[f] = b;
          next[`_${f}`] = a;
          next[`_p_${f}`] = p;
        }
      }
      out.set(id, next);
    }
  }
  return { states: out, first };
}

// ---------------------------------------------------------------- resolve to world pixels
export type Resolved = {
  actors: (ActorProps & { id: string })[];
  rocket?: { x: number; y: number; z: number; r: number; rot: number; o: number; talk: number; blink: number; flame: number; arm: number; t: number; expr: Expr };
  props: PropProps[];
  cam: { x: number; y: number; zoom: number };
  sky: { from: string; to: string; p: number; drift: number };
  anchors: Map<string, { x: number; y: number; r: number }>;
};

const blinkAt = (t: number, seed: number) => {
  const ph = (t + seed * 1.37) % 3.3;
  return ph < 0.16 ? Math.sin((ph / 0.16) * Math.PI) : 0;
};

export function resolve(def: SceneDef, scene: Scene, t: number, L: Layout, prevTheme: string): Resolved {
  const { states, first } = evaluate(def, scene, t);
  def.fx?.(t, states);
  const X = (x: number) => x * L.xs;
  const Y = (y: number) => y * L.s + L.cy;
  const S = (r: number) => r * L.s;
  // scene in/out: things pop in at their first key and shrink away as the scene ends
  const outK = 1 - prog(t, scene.end - 0.32, scene.end - 0.02, Easing.in(Easing.cubic));
  const inK = (id: string) => {
    const f = Math.max(scene.start, first.get(id) ?? scene.start);
    return prog(t, f - 0.25, f + 0.25, Easing.out(Easing.back(1.8)));
  };
  const present = [...states.keys()].filter(isActor);
  const beatAmt = bounce(t);
  const clapAmt = Math.exp(-beatPhase(t) * 5);

  // pass 1: body positions
  type Body = { id: string; st: State; x: number; y: number; r: number; o: number; sx: number; sy: number; rot: number; seed: number };
  const bodies = new Map<string, Body>();
  let seed = 0;
  for (const [id, st] of states) {
    if (!isActor(id)) continue;
    seed++;
    let x = st.x, y = st.y;
    if (st.orbit > 0) {
      const ox = st.ocx + Math.cos(st.oa) * st.orx, oy = st.ocy + Math.sin(st.oa) * st.ory;
      x = mix(x, ox, st.orbit);
      y = mix(y, oy, st.orbit);
    }
    if (st.loop > 0) {
      const a = st.loop * Math.PI * 2;
      x += Math.sin(a) * 0.45;
      y += (1 - Math.cos(a)) * 0.3;
    }
    const b = beatAmt * st.bob;
    y += 0.07 * b + st.float * 0.018 * Math.sin(t * 1.4 + seed * 2.1);
    const land = Math.max(0, 1 - beatAmt * 3) * st.bob;
    const pulse = st.pulse ?? 0;
    const o = st.o * inK(id) * outK;
    const rot = st.rot + st.sway * 0.13 * Math.sin(((t - tl.firstBeat) / (2 * BEAT)) * Math.PI * 2) + (st.loop > 0 ? -st.loop * Math.PI * 2 : 0);
    bodies.set(id, {
      id, st, x: X(x), y: Y(y), r: S(st.r), o, seed,
      sx: st.sx * (1 + 0.06 * land + 0.12 * pulse), sy: st.sy * (1 - 0.06 * land + 0.12 * pulse), rot,
    });
  }
  // pass 2: arms (poses, holding hands, hugs) and hand anchors
  const anchors = new Map<string, { x: number; y: number; r: number }>();
  const toWorld = (b: Body, lx: number, ly: number) => {
    const ax = lx * b.sx, ay = ly * b.sy;
    const c = Math.cos(b.rot), s = Math.sin(b.rot);
    return { x: b.x + ax * c - ay * s, y: b.y + ax * s + ay * c };
  };
  const actors: Resolved['actors'] = [];
  let rocket: Resolved['rocket'];
  for (const b of bodies.values()) {
    const st = b.st;
    const talk = talkOf(b.id, t, present);
    const blink = blinkAt(t, b.seed);
    anchors.set(`${b.id}.C`, { x: b.x, y: b.y, r: b.r });
    anchors.set(`${b.id}.T`, { x: b.x, y: b.y + b.r * 1.25, r: b.r });
    if (b.id === 'rocket') {
      const arm = st.wave > 0 ? mix(-0.6, 0.9 + 0.35 * Math.sin(t * Math.PI * 4), st.wave) : -0.6;
      rocket = { x: b.x, y: b.y, z: st.z, r: b.r, rot: b.rot, o: b.o, talk, blink, flame: st.flame, arm, t, expr: st.expr };
      continue;
    }
    let arms = poseArms(st.pose as Pose, t, beatAmt, clapAmt);
    if (st._pose !== undefined && (st._p_pose ?? 1) < 1) {
      const a0 = poseArms(st._pose as Pose, t, beatAmt, clapAmt), p = st._p_pose;
      arms = { l: mix(a0.l, arms.l, p), r: mix(a0.r, arms.r, p), len: mix(a0.len, arms.len, p), front: p > 0.5 ? arms.front : a0.front };
    }
    let { l: armL, r: armR } = arms;
    let lenL = arms.len, lenR = arms.len, frontL = arms.front, frontR = arms.front;
    const reach = (side: 'L' | 'R', target: string, hug: boolean) => {
      const o = bodies.get(target);
      if (!o) return;
      const sh = toWorld(b, (side === 'L' ? SHOULDER_L[0] : SHOULDER_R[0]) * b.r, (side === 'L' ? SHOULDER_L[1] : SHOULDER_R[1]) * b.r);
      let tx: number, ty: number;
      if (hug) {
        tx = o.x + (o.x > b.x ? -1 : 1) * o.r * 0.5;
        ty = o.y - o.r * 0.55;
      } else {
        const osh = toWorld(o, (side === 'L' ? SHOULDER_R[0] : SHOULDER_L[0]) * o.r, (side === 'L' ? SHOULDER_R[1] : SHOULDER_L[1]) * o.r);
        tx = (sh.x + osh.x) / 2;
        ty = (sh.y + osh.y) / 2 - Math.min(b.r, o.r) * 0.15;
      }
      const ang = Math.atan2(ty - sh.y, tx - sh.x) - b.rot;
      const len = Math.min(hug ? 1.6 : 1.5, Math.hypot(tx - sh.x, ty - sh.y) / b.r / Math.max(0.5, b.sx));
      if (side === 'L') { armL = ang; lenL = len; frontL = hug; } else { armR = ang; lenR = len; frontR = hug; }
    };
    if (st.holdL) reach('L', st.holdL, false);
    if (st.holdR) reach('R', st.holdR, false);
    if (st.hugL) reach('L', st.hugL, true);
    if (st.hugR) reach('R', st.hugR, true);
    const hand = (sh: number[], ang: number, len: number) => {
      const lx = sh[0] * b.r + Math.cos(ang) * len * b.r, ly = sh[1] * b.r + Math.sin(ang) * len * b.r;
      return toWorld(b, lx, ly);
    };
    anchors.set(`${b.id}.L`, { ...hand(SHOULDER_L, armL, lenL), r: b.r });
    anchors.set(`${b.id}.R`, { ...hand(SHOULDER_R, armR, lenR), r: b.r });
    const expr = (st._expr !== undefined && st._p_expr < 0.5 ? st._expr : st.expr) as Expr;
    const tear = st.cry > 0.01 ? ((t * 0.7 + b.seed * 0.3) % 1) * st.cry : 0;
    actors.push({
      id: b.id, kind: b.id as Kind, x: b.x, y: b.y, z: st.z, r: b.r, expr, talk: expr === 'sleepy' ? talk * 0.6 : talk, blink, look: [st.lx, st.ly],
      armL, armR, lenL, lenR, frontL, frontR, sx: b.sx * b.o, sy: b.sy * b.o, rot: b.rot, o: Math.min(1, b.o * 2.5), tear, t,
      ringSpin: t * 0.5,
    });
    actors[actors.length - 1].r = b.r;
  }
  // props
  const props: PropProps[] = [];
  let pseed = 0;
  for (const [id, st] of states) {
    if (isActor(id) || id === 'cam' || id === 'sky') continue;
    pseed++;
    let x = X(st.x), y = Y(st.y);
    const anchorPos = (a: string) => {
      const an = anchors.get(a.includes('.') ? a : `${a}.C`);
      return an ? { x: an.x + X(st.ax), y: an.y + S(st.ay) } : null;
    };
    if (st.attach) {
      const now = anchorPos(st.attach);
      if (now) {
        if (st._attach !== undefined && (st._p_attach ?? 1) < 1) {
          const was = st._attach ? anchorPos(st._attach) : { x, y };
          const p = st._p_attach;
          if (was) { x = mix(was.x, now.x, p); y = mix(was.y, now.y, p) + Math.sin(p * Math.PI) * S(0.25); } else { x = now.x; y = now.y; }
        } else { x = now.x; y = now.y; }
      }
    }
    if (st.flutter) y += S(0.05) * Math.sin(t * 7 + pseed) * st.flutter;
    let s = S(st.s) * (1 + 0.1 * st.beat * beatAmt);
    const o = st.o * inK(id) * outK * (st.twinkle ? 0.65 + 0.35 * Math.sin(t * 3 + pseed * 1.7) : 1);
    s *= Math.max(0, Math.min(1.3, st.o * inK(id) * outK));
    props.push({ type: st.type as PropType, x, y, z: st.z, s, rot: st.rot + st.spin * t, o: Math.min(1, o * 2.5), color: st.color, t, k: st.k, seed: pseed });
  }
  const camS = states.get('cam') ?? { x: 0, y: 0, zoom: 1 };
  const skyS = states.get('sky') ?? { theme: scene.theme, drift: 0 };
  // sky: crossfade from the previous scene's theme, or between themes inside a scene
  let from = prevTheme, to = skyS.theme, p = prog(t, scene.start - 0.1, scene.start + 0.7);
  if (skyS._theme !== undefined) { from = skyS._theme; p = skyS._p_theme; }
  if (p >= 1) from = to;
  return {
    actors, rocket, props, anchors,
    cam: { x: X(camS.x), y: Y(camS.y) - L.cy, zoom: camS.zoom },
    sky: { from, to, p, drift: S(skyS.drift ?? 0) },
  };
}

export const NAME = (id: string) => (id === 'rocket' ? 'Rocky' : LOOK[id as Kind]?.name ?? id);
export const seeded = rnd;
