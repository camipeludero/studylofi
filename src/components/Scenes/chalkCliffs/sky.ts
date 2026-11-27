import { bayer, between, layer, paintPixels, px, ramp, rng, type Ctx } from "../pixel";
import { C, CLOUD, HAZE, HORIZON, SKY, W } from "./layout";

type Circle = { x: number; y: number; r: number };

/** Shade a union of circles lit from above: rim, lit band, body, dithered shadow at the base. */
function shadeCircles(ctx: Ctx, w: number, h: number, circles: readonly Circle[], colors: readonly string[], baseY: number) {
  const inside = (x: number, y: number) => y <= baseY && circles.some((c) => (x + 0.5 - c.x) ** 2 + (y + 0.5 - c.y) ** 2 < c.r * c.r);
  const [shadow, body, lit, rim] = colors;
  paintPixels(ctx, 0, 0, w, h, (x, y) => {
    if (!inside(x, y)) return null;
    let above = 0;
    while (above < 4 && inside(x, y - above - 1)) above++;
    if (above === 0) return rim ?? lit!;
    if (above <= 2) return lit!;
    if (baseY - y < 2) return baseY === y || bayer(x, y) < 0.5 ? shadow! : body!;
    if (above === 3) return bayer(x, y) < 0.5 ? lit! : body!;
    return body!;
  });
}

/**
 * Cumulus sprite: a row of base puffs on a flat bottom with a second tier piled on the
 * biggest ones, so every cloud has its own silhouette.
 */
function cumulus(w: number, seed: number) {
  const r = rng(seed);
  const h = Math.round(w * 0.75);
  const baseY = h - 1;
  const circles: Circle[] = [];
  const n = 3 + Math.floor(r() * 3);
  const peak = between(r, 0.3, 0.7);
  for (let i = 0; i < n; i++) {
    const k = (i + 0.5) / n;
    const x = w * (0.1 + 0.8 * k);
    // keep every puff inside the sprite so no side gets clipped flat
    const rad = Math.min(x - 1, w - x - 1, w * (0.12 + 0.16 * (1 - Math.abs(k - peak) * 1.6)) * between(r, 0.8, 1.15));
    circles.push({ x, y: baseY - rad * 0.8, r: Math.max(2, rad) });
  }
  for (const c of [...circles].sort((a, b) => b.r - a.r).slice(0, 2)) {
    const x = c.x + between(r, -c.r * 0.4, c.r * 0.4);
    const rad = Math.min(x - 1, w - x - 1, c.r * between(r, 0.55, 0.75));
    circles.push({ x, y: Math.max(rad + 1, c.y - c.r * between(r, 0.5, 0.8)), r: rad });
  }
  const { canvas, ctx } = layer(w, h);
  shadeCircles(ctx, w, h, circles, CLOUD, baseY);
  return canvas;
}

/** Banded blue sky with distant puffs of haze piled on the horizon. */
export function paintSky(ctx: Ctx) {
  paintPixels(ctx, 0, 0, W, HORIZON, (x, y) => ramp(SKY, (y / HORIZON) ** 0.9, x, y));
  const r = rng(451);
  const puffs: Circle[] = [];
  for (let x = -6; x < W + 6; x += between(r, 5, 13)) puffs.push({ x, y: HORIZON - 1, r: between(r, 3, 9) * (r() < 0.2 ? 1.5 : 1) });
  const haze = layer(W, HORIZON);
  shadeCircles(haze.ctx, W, HORIZON, puffs, [HAZE[0], HAZE[1], HAZE[2]], HORIZON - 1);
  ctx.drawImage(haze.canvas, 0, 0);
}

const CLOUDS = [
  { x: 8, y: 6, w: 52, speed: 1.2, seed: 461 },
  { x: 118, y: 16, w: 70, speed: 0.9, seed: 462 },
  { x: 236, y: 2, w: 58, speed: 1, seed: 463 },
  { x: 70, y: 40, w: 30, speed: 1.8, seed: 464 },
  { x: 196, y: 36, w: 38, speed: 1.5, seed: 465 },
  { x: 290, y: 30, w: 24, speed: 2, seed: 466 },
];

/** Cumulus drifting right in whole pixels, wrapping around. */
export function createClouds() {
  const sprites = CLOUDS.map((c) => ({ c, canvas: cumulus(c.w, c.seed) }));
  return (ctx: Ctx, t: number) => {
    for (const { c, canvas } of sprites) ctx.drawImage(canvas, Math.floor(((c.x + t * c.speed) % (W + c.w)) - c.w), c.y);
  };
}

const WINGS = [
  [[-3, -1], [-2, -1], [-1, 0], [0, 0], [1, 0], [2, -1], [3, -1]],
  [[-3, 0], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [3, 0]],
  [[-3, 1], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [3, 1]],
] as const;

/** Gulls gliding over the bay, flapping now and then. */
export function createGulls(seed = 411) {
  const r = rng(seed);
  const gulls = Array.from({ length: 3 }, () => ({ x: between(r, 0, W), y: between(r, 50, 100), s: between(r, 6, 10), p: r() * 10 }));
  return (ctx: Ctx, t: number) => {
    for (const g of gulls) {
      const x = Math.floor((g.x + t * g.s) % (W + 20)) - 10;
      const y = Math.round(g.y + Math.sin(t * 0.6 + g.p) * 3);
      const flap = Math.floor(t * 4 + g.p) % 8;
      for (const [dx, dy] of WINGS[[0, 1, 2, 1, 0, 0, 0, 0][flap]!]!) px(ctx, x + dx, y + dy, C.gull);
      px(ctx, x, y + 1, C.gullShade);
    }
  };
}
