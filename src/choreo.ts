// Scene choreography: a pure function of time → what the three.js stage shows.
import { Easing } from 'remotion';
import type { ActorState, Burst, RingState, StageState, TrailPoint } from './Stage';
import { le, line, ls, mix, prog, talkPulse, timeline, wordAt, wordEnd } from './timeline';

// Sprite rig: where Little Comet's head sits inside her sprite, in units of sprite height.
// Tune these after new art is generated (tail streams to the left, head on the right).
export const COMET_HEAD = { dx: 0.36, dy: -0.02 };
const RING_COLORS = ['#ffe9a8', '#ffc9a3', '#ffb3c7', '#d6b8ff', '#a9c8ff', '#9fe3d6', '#fff3c9'];

const sc = (id: string) => timeline.scenes.find((s) => s.id === id)!;
const backOut = Easing.out(Easing.back(1.6));
const outCubic = Easing.out(Easing.cubic);
const win = (t: number, a: number, b: number, fade = 0.25) =>
  Math.min(prog(t, a - fade, a + fade), 1 - prog(t, b - fade, b + fade));
const bob = (t: number, amp = 10, speed = 1.6, phase = 0) => amp * Math.sin(t * speed + phase);

/** The character's own squash/stretch while they talk. */
function talking(a: ActorState, t: number, speaker: string, amount = 0.05): ActorState {
  const p = talkPulse(t, speaker);
  return { ...a, sy: (a.sy ?? 1) * (1 + amount * p), sx: (a.sx ?? 1) * (1 - amount * 0.5 * p) };
}

/** Saturn's seven rings around a host point. `planetH` is the host sprite height for sizing. */
function ringSet(x: number, y: number, planetH: number, spin: number, opts: Partial<{ count: number; scale: number; tiltZ: number; tilt: number; z: number }> = {}): RingState[] {
  const R = planetH * 0.4;
  const { count = 7, scale = 1, tiltZ = -0.16, tilt = -1.18, z = 0 } = opts;
  return Array.from({ length: count }, (_, i) => ({
    x, y, z, r: R * (1.32 + i * 0.105), tube: 3 + (i % 3) * 1.4, color: RING_COLORS[i],
    tilt, tiltZ, spin: spin * (1 + i * 0.07) + i, scale,
  }));
}

/** Sparkly trail from a path function sampled into the past. */
function trail(t: number, pos: (t: number) => { x: number; y: number } | null, len = 0.9, n = 40): TrailPoint[] {
  const pts: TrailPoint[] = [];
  for (let k = 0; k < n; k++) {
    const age = (k / n) * len;
    const p = pos(t - age);
    if (p) pts.push({ x: p.x, y: p.y, age: age / len });
  }
  return pts;
}

const burst = (t: number, at: number, x: number, y: number, color: string, extra: Partial<Burst> = {}): Burst => ({
  x, y, age: t - at, color, count: 46, seed: Math.round(at * 100), spread: 220, size: 18, ...extra,
});

const cometHead = (c: ActorState) => ({
  x: c.x + (c.flip ? -1 : 1) * COMET_HEAD.dx * c.h,
  y: c.y + COMET_HEAD.dy * c.h,
});

const chantSway = (t: number, ids: string[], amp = 0.1) =>
  ids.reduce((v, id) => v + win(t, ls(id), le(id)) * amp * Math.sin((t - ls(id)) * Math.PI * 1.25), 0);

const enterFromLeft = (t: number, t0: number, x1: number, dur = 2.4) => mix(-260, x1, prog(t, t0, t0 + dur, outCubic));

// ---------------------------------------------------------------- scenes
export function stageAt(sceneId: string, t: number): StageState {
  switch (sceneId) {
    case 's1': {
      const s = sc('s1');
      const intro = prog(t, s.start, s.start + 1.6, backOut);
      const w0 = wordAt('l02', /^spin/i);
      const w1 = wordEnd('l02', /Wheee/i) + 0.6;
      const boost = win(t, w0, w1, 0.4);
      const h = 430 * mix(0.55, 1, intro);
      const x = 960;
      const y = 520 + bob(t, 12);
      const sat: ActorState = { sprite: 'saturn_happy', x, y, h, rot: boost * 0.2 * Math.sin(t * 7) };
      const spin = t * 0.8 + 7 * prog(t, w0, w1, Easing.linear);
      return {
        actors: [talking(sat, t, 'saturn')],
        rings: ringSet(x, y, h, spin, { tiltZ: -0.16 + boost * 0.22 * Math.sin(t * 7) }),
        bursts: [burst(t, wordAt('l02', /Wheee/i), x, y, '#ffe9a8', { spread: 420, count: 70 })],
      };
    }
    case 's2': {
      const s = sc('s2');
      const ohNo = ls('l04');
      const sprite = t < ohNo ? 'saturn_happy' : 'saturn_surprised';
      const ws = wordAt('l03', /stretch/i);
      const stretch = Math.sin(Math.PI * prog(t, ws - 0.1, ws + 1.0));
      const jump = Math.sin(Math.PI * prog(t, ohNo, ohNo + 0.45, outCubic));
      const look = prog(t, wordAt('l03', /looked/i), wordEnd('l03', /down/i) + 0.3);
      const sway = chantSway(t, ['l08']);
      const x = 960;
      const y = 560 + bob(t, 8) + look * 18 - jump * 60;
      const sat: ActorState = {
        sprite, x, y, h: 470 * mix(0.9, 1, prog(t, s.start, s.start + 1)),
        sy: 1 + stretch * 0.1, sx: 1 - stretch * 0.06, rot: sway + Math.sin(t * 30) * 0.03 * win(t, ohNo, ohNo + 0.6, 0.1),
      };
      return {
        actors: [talking(sat, t, 'saturn')],
        rings: [],
        bursts: [burst(t, ohNo, x, y, '#ffe9a8', { spread: 360, count: 60, size: 16 })],
      };
    }
    case 's3': {
      const s = sc('s3');
      const marsIn = wordAt('l09', /Mars/i);
      const ah = wordAt('l12', /^Ah/i);
      const achoo = wordAt('l12', /ACHOO/i);
      const windup = prog(t, ah, achoo, Easing.in(Easing.quad)) * (t < achoo ? 1 : 0);
      const sneeze = t >= achoo && t < achoo + 0.9;
      const recoil = Math.exp(-Math.max(0, t - achoo) * 4) * (t >= achoo ? 1 : 0);
      const sway = chantSway(t, ['l14']);
      const satX = enterFromLeft(t, s.start, 560) - recoil * 60;
      const satY = 590 + bob(t, 10);
      const sat: ActorState = {
        sprite: t >= achoo && t < achoo + 1.4 ? 'saturn_surprised' : 'saturn_happy',
        x: satX, y: satY, h: 370, rot: sway,
      };
      const pop = prog(t, marsIn, marsIn + 0.7, backOut);
      const shake = win(t, ls('l11'), le('l11'), 0.15) * 0.16 * Math.sin(t * 13);
      const mars: ActorState = {
        sprite: sneeze ? 'mars_sneeze' : 'mars', x: 1390 + recoil * 20, y: 570 + bob(t, 9, 1.9, 1),
        h: 330 * pop, rot: shake + windup * 0.16 - recoil * 0.14 - sway,
        sy: 1 + windup * 0.08, sx: 1 - windup * 0.04,
      };
      return {
        actors: [talking(sat, t, 'saturn'), talking(mars, t, 'mars', 0.07)],
        rings: [],
        bursts: [
          burst(t, achoo, 1390 - 120, 600, '#ff8a5c', { spread: 340, count: 80, size: 22 }),
          burst(t, achoo + 0.12, 1390 - 200, 560, '#ffb38a', { spread: 260, count: 50, size: 16, seed: 911 }),
        ],
      };
    }
    case 's4': {
      const s = sc('s4');
      const jIn = wordAt('l15', /Jupiter/i);
      const enter = prog(t, jIn - 0.2, jIn + 1.4, outCubic);
      const rumble = win(t, ls('l18'), le('l19'), 0.2) * Math.sin(t * 40) * 3;
      const sway = chantSway(t, ['l21']);
      const satX = enterFromLeft(t, s.start, 470);
      const sat: ActorState = { sprite: 'saturn_happy', x: satX, y: 600 + bob(t, 10), h: 320, rot: sway };
      const jx = mix(2400, 1360, enter) + rumble;
      const jy = 540 + bob(t, 6, 0.9, 2);
      const jh = 700;
      const jup: ActorState = { sprite: 'jupiter', x: jx, y: jy, h: jh, rot: -sway * 0.5 + 0.03 * Math.sin(t * 0.8) };
      // "round and round like a spinning top": sparkles circling the red spot.
      const spot = { x: jx + jh * 0.16, y: jy + jh * 0.17 };
      const swirlOn = win(t, wordAt('l16', /swirly/i), le('l16') + 0.5, 0.3);
      const swirl: TrailPoint[] = swirlOn > 0.01
        ? trail(t, (u) => ({ x: spot.x + Math.cos(u * 5) * 70, y: spot.y + Math.sin(u * 5) * 38 }), 1.0, 36).map((p) => ({ ...p, age: Math.min(1, p.age + (1 - swirlOn)) }))
        : [];
      return {
        actors: [talking(sat, t, 'saturn'), talking(jup, t, 'jupiter', 0.03)],
        rings: [],
        trail: swirl,
      };
    }
    case 's5': {
      const s = sc('s5');
      const eIn = wordAt('l22', /Earth/i);
      const pop = prog(t, eIn, eIn + 0.8, backOut);
      const sad = ls('l26');
      const droop = prog(t, sad, sad + 1.2);
      const sniffs = line('l26').words.filter((w) => /sniff/i.test(w.w)).map((w) => w.s);
      const sniff = sniffs.reduce((v, w) => v + Math.sin(Math.PI * prog(t, w, w + 0.3, Easing.linear)), 0);
      const sat: ActorState = {
        sprite: t >= sad ? 'saturn_sad' : 'saturn_happy',
        x: enterFromLeft(t, s.start, 540), y: 590 + bob(t, 10 * (1 - droop * 0.7)) + droop * 30 - sniff * 8,
        h: 370, rot: -droop * 0.08, sy: 1 - droop * 0.03 + sniff * 0.03,
      };
      const earth: ActorState = { sprite: 'earth', x: 1390, y: 560 + bob(t, 8, 1.4, 3), h: 380 * pop, rot: 0.06 * Math.sin(t * 0.9) };
      return { actors: [talking(sat, t, 'saturn'), talking(earth, t, 'earth')], rings: [] };
    }
    case 's6': {
      const tw = wordAt('l27', /WHOO/i);
      const passPos = (u: number) => {
        const p = prog(u, tw - 0.15, tw + 1.0, Easing.inOut(Easing.sin));
        return p <= 0 || p >= 1 ? null : { x: mix(-500, 2400, p), y: mix(330, 250, p) - Math.sin(p * Math.PI) * 60 };
      };
      const back = ls('l28');
      const settle = wordAt('l28', /Comet/i);
      const comeBack = prog(t, settle - 0.3, settle + 1.6, Easing.out(Easing.back(1.2)));
      const stop = ls('l30');
      const stopSquash = Math.sin(Math.PI * prog(t, stop, stop + 0.5, Easing.linear));
      const sorry = t >= ls('l31') && t < wordAt('l33', /TOGETHER/i);
      const satSprite = t < ls('l29') ? 'saturn_sad' : t < ls('l32') ? 'saturn_surprised' : 'saturn_happy';
      const sat: ActorState = { sprite: satSprite, x: 500, y: 610 + bob(t, 9), h: 370 };

      const actors: ActorState[] = [talking(sat, t, 'saturn')];
      let rings: RingState[] = [];
      let tr: TrailPoint[] = [];
      const hula = (c: ActorState, speed: number) => {
        const head = cometHead(c);
        return ringSet(head.x + Math.cos(t * speed) * 8, head.y + 18 + Math.sin(t * speed) * 4, c.h * 0.62, t * speed, {
          tiltZ: 0.3 * Math.sin(t * speed), tilt: -1.25 + 0.12 * Math.cos(t * speed),
        });
      };
      const pass = passPos(t);
      if (pass && t < back) {
        const c: ActorState = { sprite: 'comet', x: pass.x, y: pass.y, h: 260 };
        actors.push(c);
        rings = hula(c, 9);
        tr = trail(t, (u) => { const p = passPos(u); return p && { x: p.x - 120, y: p.y }; }, 0.6);
      } else if (t >= back - 0.3) {
        const pos = (u: number) => ({
          x: mix(2350, 1340, prog(u, settle - 0.3, settle + 1.6, Easing.out(Easing.back(1.2)))),
          y: 470 + bob(u, 14, 2.2),
        });
        const p = pos(t);
        const c: ActorState = {
          sprite: sorry ? 'comet_sorry' : 'comet', x: p.x, y: p.y, h: 330, flip: true,
          sy: 1 - stopSquash * 0.08, sx: 1 + stopSquash * 0.08, rot: sorry ? -0.06 : 0.04 * Math.sin(t * 2),
        };
        actors.push(talking(c, t, 'comet', 0.06));
        rings = hula(c, sorry ? 3 : 6);
        if (comeBack < 1) tr = trail(t, (u) => { const q = pos(u); return { x: q.x + 140, y: q.y }; }, 0.7);
      }
      return {
        actors, rings, trail: tr,
        bursts: [burst(t, tw, 960, 300, '#cfe6ff', { spread: 520, count: 70, size: 14 })],
      };
    }
    case 's7': {
      const sat: ActorState = { sprite: 'saturn_happy', x: 600, y: 590 + bob(t, 8), h: 420 };
      const comet: ActorState = { sprite: 'comet', x: 1400, y: 450 + bob(t, 12, 2.0), h: 300, flip: true };
      const head = cometHead(comet);
      const counts = line('l35').words.slice(0, 7).map((w) => w.s);
      const satRings = ringSet(sat.x, sat.y, sat.h, t * 0.9);
      const cRings = ringSet(head.x, head.y + 16, comet.h * 0.62, t * 4, { tiltZ: 0.25 * Math.sin(t * 4) });
      const rings = satRings.map((target, i) => {
        // ring i leaves Comet just before the i-th counted word and lands on Saturn.
        const p = prog(t, counts[i] - 0.2, counts[i] + 0.45, Easing.inOut(Easing.cubic));
        const from = cRings[i];
        const scaleFrom = (from.r / target.r);
        return {
          ...target,
          x: mix(from.x, target.x, p),
          y: mix(from.y, target.y, p) - Math.sin(Math.PI * p) * 170,
          z: Math.sin(Math.PI * p) * 300,
          tiltZ: mix(from.tiltZ, target.tiltZ, p),
          scale: mix(scaleFrom, 1, p) * (1 + 0.25 * Math.sin(Math.PI * p)),
          spin: mix(from.spin, target.spin, p),
        };
      });
      return {
        actors: [talking(sat, t, 'saturn'), comet],
        rings,
        bursts: counts.map((c, i) => burst(t, c + 0.45, sat.x, sat.y, RING_COLORS[i], { spread: 260, count: 36, size: 16, seed: 300 + i })),
      };
    }
    case 's8': {
      const s = sc('s8');
      const w0 = ls('l36');
      const w1 = wordEnd('l36', /Wheee/i) + 0.6;
      const boost = win(t, w0, w1, 0.4);
      const x = 960 + 40 * Math.sin(t * 0.7) * prog(t, ls('l38'), ls('l38') + 1);
      const y = 560 + bob(t, 12);
      const h = 430;
      const sat: ActorState = { sprite: 'saturn_happy', x, y, h, rot: boost * 0.2 * Math.sin(t * 7) + 0.05 * Math.sin(t * 1.3) };
      const orbit0 = ls('l37');
      const cometPos = (u: number) => {
        const th = (u - orbit0) * 1.7 - Math.PI / 2;
        const into = prog(u, orbit0 - 0.6, orbit0 + 0.6);
        const ox = 1480, oy = 470;
        const px = x + 640 * Math.cos(th), py = y + 150 * Math.sin(th);
        return { x: mix(ox, px, into), y: mix(oy, py, into), z: 500 * Math.sin(th) * into, dir: -Math.sin(th) * into + (1 - into) * -1 };
      };
      const c = cometPos(t);
      const comet: ActorState = {
        sprite: 'comet', x: c.x, y: c.y + bob(t, 8, 2.4), z: c.z, h: 270 * (1 + 0.14 * c.z / 500), flip: c.dir < 0,
      };
      const spin = t * 0.9 + 8 * prog(t, w0, w1, Easing.linear);
      return {
        actors: [sat, comet],
        rings: ringSet(x, y, h, spin, { tiltZ: -0.16 + boost * 0.22 * Math.sin(t * 7) }),
        trail: t > orbit0 - 0.6 ? trail(t, (u) => { const q = cometPos(u); return { x: q.x - (q.dir < 0 ? -1 : 1) * 110, y: q.y }; }, 0.8) : [],
        bursts: [burst(t, wordAt('l36', /Wheee/i), x, y, '#ffe9a8', { spread: 440, count: 70 }), burst(t, s.start + 0.3, x, y, '#ffffff', { spread: 300, count: 30, size: 12, seed: 77 })],
      };
    }
  }
  return { actors: [], rings: [] };
}
