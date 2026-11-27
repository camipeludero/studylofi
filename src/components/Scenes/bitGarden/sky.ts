import { between, layer, px, rng, type Ctx } from "../pixel";
import { GROUND, INK, W, outlined } from "./layout";

/** Rainbow as concentric 1-bit bands: solid, dithered, white, outlined. */
export function paintRainbow(ctx: Ctx, cx = 128, cy = GROUND, inner = 74) {
  const bands = ["ink", "white", "dither", "white", "ink", "dither", "ink"] as const;
  for (let y = cy - inner - bands.length * 2; y < cy; y++)
    for (let x = cx - inner - 16; x < cx + inner + 16; x++) {
      const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy) - inner;
      if (d < 0 || d >= bands.length * 2) continue;
      const band = bands[Math.floor(d / 2)];
      if (band === "ink" || (band === "dither" && (x + y) % 2 === 0)) px(ctx, x, y, INK);
    }
}

type Cloud = { x: number; y: number; w: number; speed: number; blink: number };

/** Smiling clouds that drift and blink now and then. */
export function createClouds(seed = 181) {
  const r = rng(seed);
  const clouds: Cloud[] = [
    { x: 20, y: 22, w: 30, speed: 2, blink: 3 },
    { x: 150, y: 16, w: 38, speed: 1.4, blink: 5 },
    { x: 220, y: 44, w: 26, speed: 2.6, blink: 2 },
    { x: 90, y: 40, w: 22, speed: 3, blink: 7 },
  ];
  const shapes = clouds.map((c) => {
    const { canvas, ctx } = layer(c.w + 12, 26);
    const n = Math.round(c.w / 6);
    // bumpy top row over a fuller bottom row
    const top = Array.from({ length: n }, (_, i) => [6 + (i + 0.5) * 6, 9 + between(r, -2, 1), Math.round(between(r, 4, 6))] as const);
    const bottom = Array.from({ length: n - 1 }, (_, i) => [8 + (i + 0.5) * 6, 15, 5] as const);
    outlined(ctx, [...top, ...bottom]);
    return canvas;
  });
  return (ctx: Ctx, t: number) => {
    clouds.forEach((c, i) => {
      const x = Math.round(((c.x + t * c.speed) % (W + 60)) - 50);
      ctx.drawImage(shapes[i]!, x, c.y - 10);
      const fx = x + c.w / 2 + 6;
      const fy = c.y + 1;
      const blinking = (t + c.blink) % 5 < 0.15;
      px(ctx, fx - 4, fy + (blinking ? 1 : 0), INK, 1, blinking ? 1 : 2);
      px(ctx, fx + 3, fy + (blinking ? 1 : 0), INK, 1, blinking ? 1 : 2);
      px(ctx, fx - 2, fy + 3, INK, 4, 1);
      px(ctx, fx - 3, fy + 2, INK);
      px(ctx, fx + 2, fy + 2, INK);
    });
  };
}

const HEART = ["01010", "11111", "11111", "01110", "00100"];

/** Hearts that pulse and sparkles that pop in and out. */
export function createTwinkles(seed = 191) {
  const r = rng(seed);
  const items = Array.from({ length: 14 }, (_, i) => ({ x: Math.round(between(r, 12, W - 16)), y: Math.round(between(r, 8, 70)), heart: i % 3 === 0, p: r() * 6 }));
  return (ctx: Ctx, t: number) => {
    for (const it of items) {
      const s = Math.sin(t * 1.3 + it.p);
      if (it.heart) {
        if (s < -0.6) continue;
        HEART.forEach((row, y) => [...row].forEach((c, x) => c === "1" && px(ctx, it.x + x, it.y + y, INK)));
        continue;
      }
      if (s < 0) continue;
      px(ctx, it.x, it.y, INK);
      if (s > 0.5) for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2]] as const) px(ctx, it.x + dx, it.y + dy, INK);
    }
  };
}
