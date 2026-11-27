import { bayer, between, layer, paintPixels, px, ramp, rng, type Ctx } from "../pixel";
import { C, CLOUD_HIGH, CLOUD_LOW, CLOUD_MID, HORIZON, SKY, SUN, W } from "./layout";

/** Sky brightness at (x, y): the gradient, warmed toward the horizon near the sun. */
const skyT = (x: number, y: number) => y / HORIZON + 0.1 * Math.max(0, 1 - Math.hypot((x - SUN.x) * 0.6, (y - SUN.y) * 1.4) / 80);
export const skyAt = (x: number, y: number) => ramp(SKY, skyT(x, y), x, y);

/** Dithered banded sky, stepped sun halo, and a sun cut by thin bands of sky. */
export function paintSky(ctx: Ctx) {
  paintPixels(ctx, 0, 0, W, HORIZON, (x, y) => {
    const d = Math.hypot(x + 0.5 - SUN.x, y + 0.5 - SUN.y);
    if (d < SUN.r) return [-1, -4, -7].includes(y - SUN.y) ? SKY[6] : C.sun;
    // halo: solid ring, then a checker ring, then a sparse ring
    if (d < SUN.r + 2) return C.halo;
    if (d < SUN.r + 5 && bayer(x, y) < 0.5) return C.halo;
    if (d < SUN.r + 9 && bayer(x, y) < 0.19) return C.halo;
    return skyAt(x, y);
  });
}

/** Stars in the dusk band: dim, bright, or a little cross, stepped like sprite frames. */
export function createStars(seed = 141) {
  const r = rng(seed);
  const stars = Array.from({ length: 24 }, () => ({ x: Math.round(between(r, 2, W - 2)), y: Math.round(between(r, 2, 32)), p: r() * 10, s: between(r, 0.4, 1.2) }));
  return (ctx: Ctx, t: number) => {
    for (const s of stars) {
      const phase = Math.floor((t * s.s + s.p) * 2) % 6;
      if (phase === 0) continue;
      px(ctx, s.x, s.y, phase === 3 ? C.star : C.starDim);
      if (phase === 3 && s.p > 7) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) px(ctx, s.x + dx, s.y + dy, C.starDim);
    }
  };
}

type Strip = { seed: number; formations: number; y: [number, number]; rx: [number, number]; ry: [number, number]; streaks: number; colors: readonly string[]; speed: number };

const STRIPS: Strip[] = [
  { seed: 151, formations: 5, y: [16, 40], rx: [12, 28], ry: [4, 8], streaks: 3, colors: CLOUD_HIGH, speed: 1 },
  { seed: 152, formations: 5, y: [52, 82], rx: [10, 24], ry: [3, 7], streaks: 5, colors: CLOUD_MID, speed: 2 },
  { seed: 153, formations: 4, y: [88, 104], rx: [6, 18], ry: [1, 3], streaks: 7, colors: CLOUD_LOW, speed: 3 },
];

/** Flat-bottomed cloud mask: a cluster of wide half-ellipses plus a few one-pixel streaks. Wraps in x. */
function cloudMask(s: Strip) {
  const r = rng(s.seed);
  const mask = new Uint8Array(W * HORIZON);
  const set = (x: number, y: number) => {
    if (y >= 0 && y < HORIZON) mask[y * W + (((x % W) + W) % W)] = 1;
  };
  for (let f = 0; f < s.formations; f++) {
    const [fx, fy] = [between(r, 0, W), Math.round(between(r, ...s.y))];
    const n = Math.round(between(r, 3, 6));
    for (let i = 0; i < n; i++) {
      const rx = between(r, ...s.rx);
      const ry = between(r, ...s.ry);
      const cx = fx + between(r, -24, 24);
      const cy = fy - Math.round(between(r, 0, ry));
      for (let dy = -Math.ceil(ry); dy <= 0; dy++)
        for (let dx = -Math.ceil(rx); dx <= rx; dx++) if ((dx / rx) ** 2 + (dy / ry) ** 2 <= 1) set(Math.round(cx + dx), cy + dy);
    }
  }
  for (let i = 0; i < s.streaks; i++) {
    const [x, y, len] = [Math.round(between(r, 0, W)), Math.round(between(r, s.y[0], s.y[1] + 4)), Math.round(between(r, 8, 36))];
    for (let k = 0; k < len; k++) set(x + k, y);
  }
  return mask;
}

/** Shade a mask lit from below: rim on the bottom edge, lit band above it, shadow along the top. */
function paintCloudStrip(ctx: Ctx, s: Strip) {
  const mask = cloudMask(s);
  const at = (x: number, y: number) => y >= 0 && y < HORIZON && mask[y * W + (((x % W) + W) % W)] === 1;
  const [shadow, body, lit, rim] = s.colors;
  paintPixels(ctx, 0, 0, W, HORIZON, (x, y) => {
    if (!at(x, y)) return null;
    let below = 0;
    while (below < 4 && at(x, y + below + 1)) below++;
    let above = 0;
    while (above < 3 && at(x, y - above - 1)) above++;
    // rounded ends: the outermost pixels of a row read as rim too
    const end = !at(x - 1, y) || !at(x + 1, y);
    if (below === 0 || (end && below < 2)) return rim!;
    if (below <= 2) return lit!;
    if (below === 3) return bayer(x, y) < 0.5 ? lit! : body!;
    if (above === 0) return shadow!;
    return body!;
  });
}

export function createClouds() {
  const strips = STRIPS.map((s) => {
    const { canvas, ctx } = layer(W, HORIZON);
    paintCloudStrip(ctx, s);
    return { canvas, speed: s.speed };
  });
  return (ctx: Ctx, t: number) => {
    for (const s of strips) {
      const off = Math.floor(t * s.speed) % W;
      ctx.drawImage(s.canvas, -off, 0);
      ctx.drawImage(s.canvas, W - off, 0);
    }
  };
}
