/** Tiny pixel-art drawing helpers for low-res canvases. */
export type Ctx = CanvasRenderingContext2D;
export type Rng = () => number;

/** Seeded PRNG (mulberry32) so the art is identical on every load. */
export function rng(seed: number): Rng {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const between = (r: Rng, min: number, max: number) => min + r() * (max - min);
export const pick = <T>(r: Rng, items: readonly T[]) => items[Math.floor(r() * items.length)]!;

export function px(ctx: Ctx, x: number, y: number, color: string, w = 1, h = 1) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}

export function line(ctx: Ctx, x0: number, y0: number, x1: number, y1: number, color: string) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= steps; i++) px(ctx, x0 + ((x1 - x0) * i) / steps, y0 + ((y1 - y0) * i) / steps, color);
}

/** Small leaf blob; `dir` flips it left/right. */
export function leaf(ctx: Ctx, x: number, y: number, color: string, light: string, size: 2 | 3 = 3, dir: 1 | -1 = 1) {
  if (size === 2) {
    px(ctx, x, y, color, 2, 1);
    px(ctx, x + (dir > 0 ? 1 : 0), y - 1, light);
    return;
  }
  px(ctx, x - 1, y, color, 4, 1);
  px(ctx, x, y - 1, color, 2, 1);
  px(ctx, x, y + 1, color, 2, 1);
  px(ctx, x + (dir > 0 ? 1 : 0), y - 1, light);
}

export function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function layer(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext("2d")! };
}
