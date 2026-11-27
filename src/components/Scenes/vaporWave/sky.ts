import { bayer, between, layer, paintPixels, px, ramp, rng, type Ctx } from "../pixel";
import { C, CLOUD, FUJI, H, HORIZON, SKY, SUN, SUN_RAMP, W } from "./layout";
import { hash } from "./mask";

/** Banded pink sky with a stepped halo around the sun. */
export function paintSky(ctx: Ctx) {
  paintPixels(ctx, 0, 0, W, HORIZON, (x, y) => {
    const d = Math.hypot(x + 0.5 - SUN.x, y + 0.5 - SUN.y);
    if (d < SUN.r + 3) return C.halo;
    if (d < SUN.r + 7 && bayer(x, y) < 0.5) return C.halo;
    if (d < SUN.r + 12 && bayer(x, y) < 0.19) return C.halo;
    return ramp(SKY, y / HORIZON, x, y);
  });
}

/**
 * Retro sun: banded top to bottom, cut by sky-coloured gaps that thicken toward the
 * horizon and scroll down a pixel at a time.
 */
export function drawSun(ctx: Ctx, t: number) {
  const scroll = Math.floor(t * 4) % 8;
  for (let y = -SUN.r; y < SUN.r; y++) {
    const yy = SUN.y + y;
    if (yy >= HORIZON) break;
    const half = Math.round(Math.sqrt(SUN.r ** 2 - (y + 0.5) ** 2));
    const k = (y + SUN.r) / (2 * SUN.r);
    if (k > 0.45 && (yy - scroll + 64) % 8 < 1 + Math.floor((k - 0.45) * 5)) continue;
    for (let x = -half; x < half; x++) px(ctx, SUN.x + x, yy, ramp(SUN_RAMP, k, SUN.x + x, yy, 4));
  }
}

/** Mt Fuji (concave slopes, snow running down in streaks) and the far sea. */
export function paintFuji(ctx: Ctx) {
  const { x, base, w, h } = FUJI;
  const half = w / 2;
  for (let i = -half; i <= half; i++) {
    const k = Math.abs(i) / half;
    const top = base - Math.round(Math.min(h, h * 1.15 * (1 - k) ** 1.7));
    const snow = base - h + 6 + ((Math.abs(i) * 7) % 5) + (k < 0.3 ? 3 : 0);
    for (let y = top; y < base; y++) px(ctx, x + i, y, y < snow ? (i < 0 ? C.snow : C.snowShade) : i < 0 ? C.rock : C.rockDark);
  }
  paintPixels(ctx, 0, HORIZON, W, H - HORIZON, (xx, y) => {
    if (y === HORIZON) return C.aqua;
    return hash(Math.floor(xx / 5), y) < 0.05 && y % 2 === 0 ? C.teal : C.deep;
  });
}

/** The sun's reflection: dashes in its colours under it, wobbling in whole pixels. */
export function drawReflection(ctx: Ctx, t: number) {
  const step = Math.floor(t * 3);
  for (let y = HORIZON + 2; y < H; y += 2) {
    const k = (y - HORIZON) / (H - HORIZON);
    const half = Math.round(SUN.r * (0.8 - k * 0.5));
    for (let x = -half; x < half; x += 6) {
      if (hash(x + step, y) < 0.35) continue;
      px(ctx, SUN.x + x + Math.round(hash(x, y + step) * 2), y, k < 0.3 ? SUN_RAMP[4] : SUN_RAMP[2], 3 + Math.round(hash(y, x) * 2), 1);
    }
  }
}

type Cloud = { x: number; y: number; w: number; speed: number; seed: number };

const CLOUDS: Cloud[] = [
  { x: 20, y: 22, w: 46, speed: 1.2, seed: 231 },
  { x: 250, y: 16, w: 38, speed: 1, seed: 232 },
  { x: 150, y: 40, w: 30, speed: 1.6, seed: 233 },
  { x: 270, y: 70, w: 26, speed: 2, seed: 234 },
];

/**
 * Puffy cloud sprite: round bumps on a flat base. Pink-white rim on top, a lit band,
 * body, and a dithered shadow along the flat bottom.
 */
function cloudSprite(c: Cloud) {
  const r = rng(c.seed);
  const h = Math.round(c.w * 0.45);
  const { canvas, ctx } = layer(c.w, h);
  // a tall middle dome with smaller domes stepping down either side
  const bumps = [
    [0.14, 0.13],
    [0.32, 0.21],
    [0.52, 0.27],
    [0.72, 0.19],
    [0.87, 0.12],
  ].map(([x, rad]) => ({ x: x! * c.w, rad: rad! * c.w * between(r, 0.9, 1.1) }));
  // each bump: round on top, a wider squashed ellipse below so the base is flat with rounded ends
  const inside = (x: number, y: number) =>
    y < h &&
    y >= 0 &&
    bumps.some((b) => {
      const cy = h - 2 - b.rad * 0.35;
      const dy = y + 0.5 - cy;
      return Math.hypot(x + 0.5 - b.x, dy < 0 ? dy : (dy / (h - cy)) * b.rad * 0.62) < b.rad;
    });
  const [shadow, body, lit, rim] = CLOUD;
  paintPixels(ctx, 0, 0, c.w, h, (x, y) => {
    if (!inside(x, y)) return null;
    let above = 0;
    while (above < 4 && inside(x, y - above - 1)) above++;
    if (above === 0) return rim!;
    if (above <= 2) return lit!;
    if (y >= h - 2) return y === h - 1 || bayer(x, y) < 0.5 ? shadow! : body!;
    return above === 3 && bayer(x, y) < 0.5 ? lit! : body!;
  });
  return canvas;
}

/** A few puffy clouds drifting right, wrapping around. */
export function createClouds() {
  const sprites = CLOUDS.map((c) => ({ c, canvas: cloudSprite(c) }));
  return (ctx: Ctx, t: number) => {
    for (const { c, canvas } of sprites) ctx.drawImage(canvas, Math.floor(((c.x + t * c.speed) % (W + c.w)) - c.w), c.y);
  };
}
