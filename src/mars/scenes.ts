// Choreography for all 20 scenes: a pure function of time → what the three.js stage shows.
import { Easing } from 'remotion';
import type { Burst, PlanetState, RocketState, SkyState } from './Characters';
import { bar, beatPulse, hits, le, line, ls, mix, prog, rnd, tl, win, wordTimes } from './timeline';

export type SceneState = {
  cam: { x: number; y: number; zoom: number };
  sky: SkyState;
  planets: PlanetState[];
  rocket?: RocketState;
  bubble?: { x: number; y: number; R: number };
  blanket?: { x: number; y: number; R: number; open: number; drop?: number; fly?: number };
  cloud?: { x: number; y: number; s: number; rain: number };
  bucket?: { x: number; y: number; s: number; tilt: number };
  hearts?: { x: number; y: number; size: number; rot?: number; opacity?: number; color?: string }[];
  bursts?: Burst[];
  confetti?: number;
  orbits?: { x: number; y: number; radii: number[] };
  swirls?: { x: number; y: number; R: number; spin: number };
  lantern?: number;
};

const back = Easing.out(Easing.back(1.7));
const out = Easing.out(Easing.cubic);
const NIGHT: SkyState = { c0: '#0d0830', c1: '#3a2a8a', c2: '#c060c0' };
const bounce = (t: number, amp = 18) => -amp * beatPulse(t);
const sq = (t: number, k = 0.05) => ({ sy: 1 + k * beatPulse(t), sx: 1 - k * 0.6 * beatPulse(t) });
const sc = (id: string) => tl.scenes.find((s) => s.id === id)!;
const cheer = (t: number, k: number) => ({ armL: 2.4 + 0.35 * Math.sin(t * 10.5 + k), armR: 2.4 + 0.35 * Math.sin(t * 10.5 + k + 1.5) });

function bursts(times: number[], t: number, x: number, y: number, color: string, extra: Partial<Burst> = {}): Burst[] {
  return times.map((s, i) => ({ x, y, age: t - s, color, seed: Math.round(s * 100) + i, ...extra }));
}

export function sceneAt(id: string, t: number): SceneState {
  const s = sc(id);
  switch (id) {
    case 's01': {
      return {
        cam: { x: 610, y: 880, zoom: mix(1.85, 2.1, prog(t, 0, s.end, Easing.linear)) },
        sky: { ...NIGHT, dim: 0.15 },
        planets: [
          { kind: 'mars', x: 505, y: 900 + Math.sin(t * 1.6) * 6, R: 140, expr: 'sad', look: [0.7, -0.1], rot: -0.06 },
          { kind: 'mars', x: 742, y: 862, z: 90, R: 72, expr: 'sad', look: [-0.7, -0.1], sx: -1, glow: 0, feet: false, armL: 0.3, armR: 0.3, talk: 0 },
        ],
        bubble: { x: 735, y: 860, R: 140 + Math.sin(t * 2.2) * 4 },
      };
    }
    case 's02': {
      const p = prog(t, s.start, s.start + 3.4, Easing.inOut(Easing.cubic));
      const sun = { x: 540, y: 1000 };
      const P = (kind: PlanetState['kind'], x: number, y: number, R: number, k: number, extra: Partial<PlanetState> = {}): PlanetState => ({
        kind, x, y: y + Math.sin(t * 1.4 + k) * 8, R, expr: 'happy', armL: 0.6, armR: 0.6 + 0.4 * Math.sin(t * 5 + k), ...extra,
      });
      const planets = [
        { kind: 'sun', x: sun.x, y: sun.y, R: 170, expr: 'happy', glow: 0.9, feet: false } as PlanetState,
        P('earth', 210, 780, 105, 1), P('neptune', 880, 800, 100, 2, { expr: 'sleepy' }),
        P('saturn', 220, 1330, 100, 3), P('jupiter', 860, 1360, 160, 4, { expr: 'laugh' }),
        P('mars', 1000, 1700, 120, 5, { expr: 'shy', look: [-0.6, 0.2] }),
      ];
      const dist = planets.slice(1).map((q) => Math.hypot(q.x - sun.x, q.y - sun.y));
      return {
        cam: { x: mix(1130, 540, p), y: mix(1680, 1060, p), zoom: mix(2.1, 0.8, p) },
        sky: { c0: '#100a3a', c1: '#4a2aa0', c2: '#ff8ad0' },
        planets,
        orbits: { x: sun.x, y: sun.y, radii: dist },
        bursts: bursts([bar(2) + 0.3], t, 540, 700, '#ffe9a0', { spread: 520, count: 70, size: 22 }),
      };
    }
    case 's03': {
      const sparkle = Array.from({ length: 12 }, (_, i) => bar(6) + i * 0.6);
      return {
        cam: { x: 540, y: 920, zoom: 1.0 + 0.02 * beatPulse(t) },
        sky: { c0: '#071a3a', c1: '#1f6fb0', c2: '#40d0c0' },
        planets: [{ kind: 'earth', x: 540, y: 900 + bounce(t, 14), R: 240, expr: 'happy', armL: 0.5, armR: 2.5 + 0.45 * Math.sin(t * 9), ...sq(t) }],
        bursts: sparkle.map((st, i) => ({ x: 540 + (rnd(i) - 0.5) * 300, y: 900 + (rnd(i * 3) - 0.5) * 300, age: t - st, color: '#bff6ff', count: 14, spread: 60, size: 14, seed: i * 7 })),
      };
    }
    case 's04': {
      const yawn = win(t, ls('m08') - 0.1, ls('m08') + 1.3, 0.1) > 0.5;
      return {
        cam: { x: 540, y: 920, zoom: 1.0 },
        sky: { c0: '#050c30', c1: '#1a3a9a', c2: '#3080ff' },
        planets: [{
          kind: 'neptune', x: 540, y: 900 + Math.sin(t * 1.2) * 10, R: 240, expr: yawn ? 'yawn' : 'sleepy',
          armL: yawn ? 2.7 : 0.4, armR: yawn ? 2.7 : 0.4, rot: Math.sin(t * 0.9) * 0.05, sy: yawn ? 1.06 : 1,
        }],
        swirls: { x: 540, y: 900, R: 240, spin: t * 0.8 },
      };
    }
    case 's05': {
      const twirl = prog(t, ls('m09'), le('m09') + 0.4, Easing.linear);
      const laugh = t >= ls('m10') - 0.2;
      return {
        cam: { x: 540, y: 960, zoom: 1.0 + 0.02 * beatPulse(t) },
        sky: { c0: '#1a0c30', c1: '#8a4a8a', c2: '#ffb070' },
        planets: [
          { kind: 'saturn', x: 320, y: 740 + Math.sin(t * 1.6) * 8, R: 165, expr: 'happy', rot: 0.12 * Math.sin(t * 3), ringSpin: t * 0.8 + twirl * 14, armL: 2.3, armR: 2.0 + 0.4 * Math.sin(t * 6) },
          { kind: 'jupiter', x: 770, y: 1150 + (laugh ? -Math.abs(Math.sin(t * Math.PI / tl.beat)) * 40 : bounce(t, 10)), R: 235, expr: laugh ? 'laugh' : 'happy', armL: laugh ? 2.5 : 0.6, armR: laugh ? 2.5 : 0.6, ...sq(t, 0.04) },
        ],
      };
    }
    case 's06': {
      const peek = Math.max(win(t, bar(15.25), bar(15.75), 0.25), win(t, bar(16.25), bar(16.9), 0.25));
      return {
        cam: { x: 540, y: 960, zoom: 1.0 },
        sky: NIGHT,
        planets: [
          { kind: 'jupiter', x: 540, y: 330 + bounce(t, 26), z: -600, R: 85, expr: 'laugh', ...cheer(t, 0) },
          { kind: 'earth', x: 210, y: 430 + bounce(t + 0.3, 20), z: -600, R: 65, expr: 'happy', ...cheer(t, 1) },
          { kind: 'saturn', x: 870, y: 450 + bounce(t + 0.15, 20), z: -600, R: 58, expr: 'happy', ringSpin: t * 2, ...cheer(t, 2) },
          { kind: 'moon', x: 540, y: 1050, R: 240, feet: false, glow: 0.3 },
          { kind: 'mars', x: 540 + peek * 250, y: 1000, z: -200, R: 140, expr: 'shy', look: [0.8, 0.3], rot: -peek * 0.25 },
        ],
      };
    }
    case 's07': {
      const p = prog(t, s.start, s.end, Easing.inOut(Easing.sin));
      const x = mix(540, 430, p), y = mix(940, 1020, p) + Math.sin(t * 0.9) * 10;
      return {
        cam: { x, y: y - 40, zoom: mix(1.0, 1.4, p) },
        sky: { c0: '#040820', c1: '#12285a', c2: '#2a4a8a', dim: 0.3 },
        planets: [{ kind: 'mars', x, y, R: 160, expr: 'sad', glow: mix(0.4, 0.08, p), rot: Math.sin(t * 0.7) * 0.06, armL: 0.25, armR: 0.25 }],
      };
    }
    case 's08': {
      const ws = wordTimes('m17', /splish/i)[0] ?? ls('m17');
      const coat = prog(t, ws + 0.1, ws + 0.9, out);
      const pose = t >= ls('m18');
      return {
        cam: { x: 540, y: 960, zoom: 1.05 },
        sky: { c0: '#140a40', c1: '#4a3ab0', c2: '#40a0ff' },
        planets: [
          { kind: 'neptune', x: 940, y: 1560, z: -100, R: 80, expr: 'sleepy', armL: 0.3, armR: 0.3 },
          {
            kind: 'mars', x: 560, y: 1000 + bounce(t, 10), R: 190, coat,
            expr: t < ws ? 'happy' : t < ws + 1.0 ? 'surprised' : 'grin',
            armL: pose ? 2.6 : 0.7, armR: pose ? 0.4 : 0.7, rot: pose ? -0.1 : 0, ...sq(t, 0.04),
          },
        ],
        bucket: { x: 390, y: 640 + Math.sin(t * 3) * 6, s: 230, tilt: mix(-0.3, -2.0, prog(t, ws - 0.05, ws + 0.35, out)) },
        bursts: [
          ...bursts([ws + 0.15, ws + 0.45], t, 560, 830, '#5a9bff', { spread: 360, count: 60, size: 26, gravity: 120 }),
          ...bursts([ws + 1.0], t, 560, 1000, '#bfe0ff', { spread: 300, count: 30, size: 16 }),
        ],
      };
    }
    case 's09': {
      const drips = wordTimes('m19', /drip|drop/i);
      const uh = wordTimes('m19', /uh/i)[0] ?? ls('m19') + 1.2;
      return {
        cam: { x: 540, y: 960, zoom: 1.05 },
        sky: { c0: '#140a40', c1: '#3a3a90', c2: '#80b0ff' },
        planets: [{
          kind: 'mars', x: 560, y: 1020, R: 190, coat: 1 - prog(t, s.start + 0.6, ls('m20') + 1.2, Easing.inOut(Easing.quad)),
          expr: t < uh ? 'grin' : t < le('m20') ? 'surprised' : 'sad', look: [0, 0.6], armL: 0.5, armR: 0.5,
        }],
        cloud: { x: 560, y: mix(-250, 560, prog(t, s.start, s.start + 0.8, back)), s: 170, rain: prog(t, s.start + 0.5, s.start + 0.8) },
        bursts: drips.map((d, i) => ({ x: 560 + (i - 1.5) * 90, y: 1120, age: t - d, color: '#5a9bff', count: 12, spread: 50, size: 22, gravity: 260, seed: i * 13 })),
      };
    }
    case 's10': {
      const fall = prog(t, s.start, s.start + 0.6, Easing.out(Easing.bounce));
      return {
        cam: { x: 540, y: 1000, zoom: 1.2 },
        sky: { c0: '#080a2a', c1: '#1e2a6a', c2: '#5060b0', dim: 0.2 },
        planets: [{ kind: 'mars', x: 540, y: 1020, R: 170, expr: 'sad', look: [Math.sin(t * 1.3) * 0.8, 0] }],
        blanket: { x: 540, y: mix(1020 - 900, 1020, fall), R: 170, open: 1 },
      };
    }
    case 's11': case 's12': case 's13': case 's14': {
      // one continuous dark stretch: lights out → lost rocket → Mars decides → the big glow
      const out1 = prog(t, bar(34) + 0.3, bar(36.5), Easing.linear);
      const glowOn = prog(t, bar(43.7), bar(44.4) + 1.2, Easing.inOut(Easing.quad));
      const fly = prog(t, bar(43.1), bar(43.6), Easing.in(Easing.quad));
      const mid = prog(t, bar(43.4), bar(44.2), out);
      const mx = mix(360, 540, mid), my = mix(1300, 1000, mid), mR = mix(120, 175, mid);
      const inhale = win(t, bar(43.8), bar(44.3), 0.2);
      const decided = t >= (wordTimes('m28', /ME/)[0] ?? ls('m28') + 0.8);
      const sawRocket = t >= ls('m27');
      const glowing = t >= bar(43.4);
      const rescue = prog(t, bar(46.8), bar(47.8), Easing.inOut(Easing.cubic));
      const ang = t * 2.2;
      const lostX = id === 's12' ? 600 + Math.cos(ang) * 110 : 640 + Math.cos(t * 1.3) * 25;
      const lostY = id === 's12' ? 760 + Math.sin(ang) * 80 : 740 + Math.sin(t * 1.3) * 20;
      const flicker = Math.sin(t * 23) + Math.sin(t * 37) > 0.4 ? 1 : 0;
      const rocket: RocketState = {
        x: mix(lostX, 690, rescue), y: mix(lostY, 880, rescue), s: id === 's12' ? 130 : mix(80, 110, rescue),
        rot: id === 's12' ? Math.sin(t * 3) * 0.6 + ang * 0.4 : mix(Math.sin(t * 2) * 0.3, -0.6, rescue),
        expr: rescue > 0.5 ? 'happy' : 'worried', light: rescue > 0.5 || glowOn > 0.6 ? 1 : flicker, flame: 0.8,
      };
      let cam = { x: 540, y: 960, zoom: 1.0 };
      if (id === 's13') cam = { x: 450, y: 1150, zoom: mix(1.4, 1.7, prog(t, s.start, s.end)) };
      if (id === 's14') cam = { x: mix(450, 540, prog(t, s.start, bar(44.6))), y: mix(1150, 980, prog(t, s.start, bar(44.6))), zoom: mix(1.7, 1.0, prog(t, s.start + 0.2, bar(44.6))) };
      const mars: PlanetState = {
        kind: 'mars', x: mx, y: my + (glowing ? Math.sin(t * 2) * 8 : 0), R: mR,
        expr: !glowing ? (decided ? 'brave' : sawRocket ? 'worried' : 'sad') : t >= ls('m29') ? 'grin' : 'brave',
        look: !glowing && sawRocket ? [0.7, 0.6] : [0, 0], glow: mix(0.15, 1.2, glowOn), sx: 1 + inhale * 0.1, sy: 1 + inhale * 0.12,
        armL: glowing ? 2.6 : 0.4, armR: glowing ? 2.6 : 0.4,
      };
      return {
        cam,
        sky: { c0: '#05051a', c1: '#141a4a', c2: '#3a3a8a', lightsOut: id === 's11' ? out1 : mix(1, 0.35, glowOn), dim: mix(id === 's11' ? mix(0.1, 0.5, out1) : 0.5, 0.15, glowOn), warm: glowOn },
        planets: [mars],
        rocket: id === 's11' ? undefined : rocket,
        blanket: fly < 1 ? { x: 360, y: 1300, R: 120, open: 1, drop: id === 's13' && decided ? 0.35 : 0, fly } : undefined,
        lantern: glowOn,
        bursts: id === 's14' ? [bar(44.2), bar(44.6), bar(45.1), bar(46.0)].flatMap((st, i) => bursts([st], t, mx + (rnd(i) - 0.5) * 300, my + (rnd(i + 5) - 0.5) * 300, '#ffb070', { spread: 300, count: 50, size: 20 })) : [],
      };
    }
    case 's15': {
      const enter = (k: number) => prog(t, s.start + k * 0.12, s.start + 0.9 + k * 0.12, back);
      const P = (kind: PlanetState['kind'], fx: number, fy: number, x: number, y: number, R: number, k: number, extra: Partial<PlanetState> = {}): PlanetState => ({
        kind, x: mix(fx, x, enter(k)), y: mix(fy, y, enter(k)) + bounce(t + k * 0.1, 22), R, expr: 'grin', ...cheer(t, k), ...sq(t), ...extra,
      });
      return {
        cam: { x: 540, y: 960, zoom: 1.0 + 0.03 * beatPulse(t) },
        sky: { c0: '#2a0c5a', c1: '#8a3ac0', c2: '#ff9ad0', warm: 0.15 },
        planets: [
          P('earth', -300, 640, 210, 640, 130, 0),
          P('saturn', 1400, 600, 870, 600, 115, 1, { ringSpin: t * 2 }),
          P('neptune', -300, 1300, 220, 1300, 130, 2, { expr: 'happy' }),
          P('jupiter', 1450, 1320, 850, 1310, 170, 3, { expr: 'laugh' }),
          { kind: 'mars', x: 520, y: 960 + bounce(t, 26), R: 175, expr: 'grin', glow: 0.9, ...cheer(t, 4), ...sq(t, 0.06) },
        ],
        rocket: { x: 705 + Math.sin(t * 4) * 6, y: 900, s: 110, rot: -0.55, expr: 'happy', light: 1, flame: 0.4 },
        confetti: 1,
        bursts: bursts([s.start, s.start + 0.2], t, 540, 900, '#ffe08a', { spread: 600, count: 80, size: 24 }),
      };
    }
    case 's16': {
      const order: [PlanetState['kind'], string, number, number, number][] = [
        ['earth', 'm35', 180, 560, 110], ['saturn', 'm36', 900, 560, 100], ['jupiter', 'm37', 880, 1460, 140], ['neptune', 'm38', 200, 1460, 110],
      ];
      const hearts: SceneState['hearts'] = [];
      let hugging = 0;
      const planets: PlanetState[] = order.map(([kind, lid, hx, hy, R], k) => {
        const next = order[k + 1] ? ls(order[k + 1][1]) : s.end + 1;
        const w = Math.min(prog(t, ls(lid) - 0.35, ls(lid) + 0.35, out), 1 - prog(t, next - 0.5, next - 0.1));
        hugging = Math.max(hugging, w);
        const side = k % 2 === 0 ? -1 : 1;
        for (let h = 0; h < 6; h++) {
          const age = t - ls(lid) - h * 0.12;
          if (age > 0 && age < 1.8) hearts.push({ x: 540 + side * 110 + (rnd(h + k * 9) - 0.5) * 220, y: 820 - age * 260, size: 26 + rnd(h) * 22, rot: Math.sin(age * 5 + h) * 0.3, opacity: 1 - age / 1.8 });
        }
        return {
          kind, x: mix(hx, 540 + side * 235, w), y: mix(hy, 990, w) + bounce(t + k * 0.15, 12), R: mix(R, 150, w), expr: kind === 'neptune' ? 'sleepy' : 'happy',
          armL: side > 0 ? mix(0.6, 2.0, w) : 0.6, armR: side < 0 ? mix(0.6, 2.0, w) : 0.6, ringSpin: t * 1.5, z: w * 80,
        };
      });
      return {
        cam: { x: 540, y: 980, zoom: 1.0 },
        sky: { c0: '#1e0c4a', c1: '#a04aa0', c2: '#ffb0c0', warm: 0.1 },
        planets: [...planets, { kind: 'mars', x: 540, y: 1000 + bounce(t, 10), R: 160, expr: t < ls('m36') ? 'shy' : 'grin', glow: 0.8, armL: mix(0.6, 1.8, hugging), armR: mix(0.6, 1.8, hugging) }],
        hearts,
      };
    }
    case 's17': {
      const feat: Record<string, [string, RegExp]> = { mars: ['m39', /clap/i], saturn: ['m40', /spin/i], jupiter: ['m41', /jump/i], neptune: ['m42', /wiggle/i] };
      const kinds: PlanetState['kind'][] = ['mars', 'saturn', 'jupiter', 'neptune', 'earth'];
      const planets = kinds.map((kind, k) => {
        const th = t * 0.5 + (k / kinds.length) * Math.PI * 2;
        let x = 540 + 330 * Math.cos(th), y = 1000 + 120 * Math.sin(th), z = 250 * Math.sin(th), R = 115 * (1 + 0.15 * Math.sin(th));
        const f = feat[kind];
        const p: PlanetState = { kind, x, y, z, R, expr: 'grin', ringSpin: t * 2, ...cheer(t, k), ...sq(t) };
        if (f) {
          const [lid, re] = f;
          const w = win(t, ls(lid) - 0.2, ls(lid) + line(lid).duration + 0.6, 0.3);
          x = mix(x, 540, w); y = mix(y, 1120, w); z = mix(z, 400, w); R = mix(R, 175, w);
          const times = wordTimes(lid, re).slice(1);
          const h = hits(t, times, 0.4);
          Object.assign(p, { x, y: y + bounce(t, 16), z, R });
          if (kind === 'mars') Object.assign(p, { armL: mix(2.0, 2.95, h), armR: mix(2.0, 2.95, h) });
          if (kind === 'saturn') {
            const done = times.filter((s0) => t >= s0 + 0.4).length;
            const cur = times.find((s0) => t >= s0 && t < s0 + 0.4);
            p.rot = (done + (cur !== undefined ? (t - cur) / 0.4 : 0)) * Math.PI * 2;
            p.ringSpin = t * 2 + p.rot * 2;
          }
          if (kind === 'jupiter') Object.assign(p, { y: (p.y as number) - 170 * h, sy: 1 + 0.12 * h, sx: 1 - 0.08 * h, expr: 'laugh' });
          if (kind === 'neptune') {
            const ww = win(t, times[0] ?? ls(lid), (times[times.length - 1] ?? ls(lid)) + 0.5, 0.15);
            Object.assign(p, { rot: Math.sin(t * 18) * 0.35 * ww, x: x + Math.sin(t * 18) * 30 * ww, expr: 'happy' });
          }
        }
        return p;
      });
      return {
        cam: { x: 540, y: 1000, zoom: 1.0 + 0.03 * beatPulse(t) },
        sky: { c0: '#1a0840', c1: '#6a2ab0', c2: '#30e0d0' },
        planets,
        confetti: 0.35,
      };
    }
    case 's18': {
      const kinds: PlanetState['kind'][] = ['mars', 'earth', 'saturn', 'jupiter', 'neptune'];
      const planets: PlanetState[] = kinds.map((kind, k) => {
        const th = t * 0.6 + (k / kinds.length) * Math.PI * 2 + Math.PI / 2;
        return {
          kind, x: 540 + 380 * Math.cos(th), y: 980 + 150 * Math.sin(th) + bounce(t + k * 0.08, 22), z: 260 * Math.sin(th),
          R: (kind === 'mars' ? 135 : kind === 'jupiter' ? 140 : 110) * (1 + 0.15 * Math.sin(th)), expr: 'grin', armL: 1.55, armR: 1.55, ringSpin: t * 2, ...sq(t),
        };
      });
      return {
        cam: { x: 540, y: 980, zoom: 0.95 + 0.03 * beatPulse(t) },
        sky: { c0: '#2a1060', c1: '#c05ab0', c2: '#ffd070', warm: 0.1, rainbow: prog(t, s.start, s.start + 1.2) },
        planets: [{ kind: 'sun', x: 540, y: 960, R: 165, expr: 'grin', glow: 1, feet: false, armL: 2.4, armR: 2.4 }, ...planets],
        confetti: 1,
      };
    }
    case 's19': {
      const wink = wordTimes('m47', /YOU/)[0] ?? ls('m47') + 0.5;
      const hearts = Array.from({ length: 7 }, (_, k) => {
        const a = t * 0.8 + (k / 7) * Math.PI * 2;
        return { x: 540 + Math.cos(a) * 330, y: 950 + Math.sin(a) * 330, size: 30 + 8 * Math.sin(t * 4 + k), rot: Math.sin(t * 2 + k) * 0.3, opacity: prog(t, s.start, s.start + 0.6) };
      });
      return {
        cam: { x: 540, y: 950, zoom: mix(1.45, 1.75, prog(t, s.start, s.end)) },
        sky: { c0: '#2a0c4a', c1: '#c04a80', c2: '#ffb070', warm: 0.25 },
        planets: [{ kind: 'mars', x: 540, y: 960 + Math.sin(t * 2) * 6, R: 190, expr: t >= wink && t < wink + 0.9 ? 'wink' : 'grin', glow: 1.0, armL: 0.7, armR: t >= ls('m48') ? 2.4 : 0.7 }],
        hearts,
        bursts: bursts([wink], t, 640, 880, '#ffffff', { spread: 120, count: 20, size: 16 }),
      };
    }
    case 's20':
    default: {
      return {
        cam: { x: 540, y: 1000, zoom: 1.0 },
        sky: { c0: '#1a0c4a', c1: '#6a3ab0', c2: '#ff9ad0' },
        planets: [
          { kind: 'mars', x: 540, y: 1150 + Math.sin(t * 2) * 6, R: 160, expr: 'grin', glow: 0.8, armL: 0.6, armR: 2.5 + 0.5 * Math.sin(t * 10) },
          { kind: 'pluto', x: mix(1200, 1005, prog(t, bar(74.6), bar(75.1), back)), y: 1640, R: 75, expr: t < bar(75.3) ? 'shy' : 'happy', rot: -0.3, armL: 0.5, armR: 2.4 },
        ],
      };
    }
  }
}
