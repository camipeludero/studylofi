import { between, blob, glow, layer, mix, px, rng, type Ctx } from "../pixel";
import { C, HORIZON, SUN, W } from "./layout";

const STOPS = [C.skyTop, C.skyMid, C.skyLow, C.skyHorizon];

/** Sky gradient, sunset glow and a striped setting sun. */
export function paintSky(ctx: Ctx) {
  for (let y = 0; y < HORIZON; y++) {
    const t = (y / HORIZON) * (STOPS.length - 1);
    const i = Math.min(STOPS.length - 2, Math.floor(t));
    ctx.fillStyle = mix(STOPS[i]!, STOPS[i + 1]!, t - i);
    ctx.fillRect(0, y, W, 1);
  }
  ctx.globalCompositeOperation = "lighter";
  glow(ctx, SUN.x, SUN.y, 60, 0.12, "255, 190, 150");
  ctx.globalCompositeOperation = "source-over";
  blob(ctx, SUN.x, SUN.y, SUN.r, C.sun);
  // horizontal bands through the lower half, a classic pixel sunset touch
  for (const [dy, h] of [[-6, 1], [-3, 1], [-1, 1]] as const) px(ctx, SUN.x - SUN.r - 1, SUN.y + dy, mix(C.skyLow, C.skyHorizon, 0.7), SUN.r * 2 + 2, h);
}

export function createStars(seed = 141) {
  const r = rng(seed);
  const stars = Array.from({ length: 22 }, () => ({ x: Math.round(between(r, 0, W)), y: Math.round(between(r, 2, 34)), p: r() * 10, s: between(r, 0.5, 1.5) }));
  return (ctx: Ctx, t: number) => {
    for (const s of stars) {
      ctx.globalAlpha = 0.3 + 0.6 * Math.max(0, Math.sin(t * s.s + s.p));
      px(ctx, s.x, s.y, "#fff4fb");
    }
    ctx.globalAlpha = 1;
  };
}

type Band = { y: number; len: number; x: number };

/** Long, flat streak clouds, lit from below by the low sun. */
function paintStreaks(ctx: Ctx, seed: number, bands: number, yRange: [number, number], body: string, lit: string) {
  const r = rng(seed);
  const list: Band[] = Array.from({ length: bands }, () => ({ x: between(r, 0, W), y: Math.round(between(r, ...yRange)), len: Math.round(between(r, 30, 90)) }));
  for (const dx of [-W, 0, W])
    for (const b of list) {
      // stacked rows, each shorter: a flat-bottomed lens
      for (let row = 0; row < 6; row++) {
        const inset = row * between(r, 4, 9);
        px(ctx, b.x + dx + inset, b.y - row, body, Math.max(4, b.len - inset * 2), 1);
      }
      px(ctx, b.x + dx + 2, b.y + 1, lit, b.len - 4, 1);
    }
}

export function createClouds() {
  const strips = [
    { seed: 151, n: 12, y: [14, 50] as [number, number], body: C.cloud, lit: C.cloudLit, speed: 1.2 },
    { seed: 152, n: 13, y: [56, 92] as [number, number], body: C.cloudFar, lit: C.cloudLit, speed: 2.2 },
    { seed: 153, n: 6, y: [96, 108] as [number, number], body: C.cloudLit, lit: C.skyHorizon, speed: 3.2 },
  ].map((s) => {
    const { canvas, ctx } = layer(W, HORIZON);
    paintStreaks(ctx, s.seed, s.n, s.y, s.body, s.lit);
    return { canvas, speed: s.speed };
  });
  return (ctx: Ctx, t: number) => {
    for (const s of strips) {
      const off = Math.round((t * s.speed) % W);
      ctx.drawImage(s.canvas, -off, 0);
      ctx.drawImage(s.canvas, W - off, 0);
    }
  };
}
