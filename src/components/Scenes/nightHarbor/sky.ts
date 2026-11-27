import { between, paintPixels, px, ramp, rng, type Ctx } from "../pixel";
import { C, HORIZON, MOON, SKY, W } from "./layout";

/** Sky brightness 0..1 at (x, y), lifted in stepped rings around the moon. */
function skyT(x: number, y: number) {
  const d = Math.hypot(x + 0.5 - MOON.x, y + 0.5 - MOON.y);
  const halo = d < MOON.r + 3 ? 0.28 : d < MOON.r + 8 ? 0.16 : d < MOON.r + 16 ? 0.07 : 0;
  return (y / HORIZON) ** 1.2 + halo;
}

/** Static sky: dithered bands, moon halo and a shaded crescent. */
export function paintSky(ctx: Ctx) {
  paintPixels(ctx, 0, 0, W, HORIZON, (x, y) => ramp(SKY, skyT(x, y), x, y));
  paintCrescent(ctx);
}

/** Crescent = moon disc minus an offset disc, shaded along its inner edge. */
function paintCrescent(ctx: Ctx) {
  const { x: mx, y: my, r } = MOON;
  for (let y = -r; y <= r; y++)
    for (let x = -r; x <= r; x++) {
      if (x * x + y * y > r * r) continue;
      const cut = (x - 5) ** 2 + (y + 2) ** 2;
      if (cut < (r - 1) ** 2) continue;
      px(ctx, mx + x, my + y, cut < (r + 1) ** 2 ? C.moonShade : C.moon);
    }
}

type Star = { x: number; y: number; big: boolean; speed: number; phase: number };

export function createStars(seed = 4) {
  const r = rng(seed);
  const stars: Star[] = Array.from({ length: 70 }, () => ({
    x: Math.round(between(r, 0, W)),
    y: Math.round(between(r, 0, HORIZON - 34)),
    big: r() < 0.12,
    speed: between(r, 0.4, 1.2),
    phase: r() * 10,
  })).filter((s) => Math.hypot(s.x - MOON.x, s.y - MOON.y) > MOON.r + 3);
  // a faint arc of stars, like a thin galaxy band
  for (let i = 0; i < 34; i++) {
    const t = i / 34;
    stars.push({ x: Math.round(90 + t * 166), y: Math.round(10 + 40 * t * t + between(r, -3, 3)), big: false, speed: between(r, 0.3, 0.9), phase: r() * 10 });
  }
  return stars;
}

/** Stars step through off / dim / bright (big ones flash a cross) like sprite frames. */
export function drawStars(ctx: Ctx, stars: Star[], t: number) {
  for (const s of stars) {
    const f = Math.floor((t * s.speed + s.phase) * 2) % 6;
    if (f === 0) continue;
    px(ctx, s.x, s.y, f === 3 ? C.star : C.starDim);
    if (s.big && f === 3) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) px(ctx, s.x + dx, s.y + dy, C.starDim);
  }
}

/** Occasional shooting star: a bright head with a broken, dimmer tail. */
export function createShootingStar(seed = 9) {
  const r = rng(seed);
  let next = between(r, 4, 9);
  let start = -1;
  let from = { x: 0, y: 0 };
  return (ctx: Ctx, t: number) => {
    if (start < 0 && t > next) {
      start = t;
      from = { x: between(r, 120, 240), y: between(r, 6, 30) };
    }
    if (start < 0) return;
    const p = (t - start) / 0.7;
    if (p > 1) {
      start = -1;
      next = t + between(r, 6, 14);
      return;
    }
    const len = p < 0.7 ? 10 : 4;
    for (let i = 0; i < len; i++) {
      if (i > 3 && i % 2) continue;
      const d = Math.round(p * 60) - i;
      px(ctx, from.x - d, Math.round(from.y + d * 0.45), i < 2 ? C.star : C.starDim);
    }
  };
}
