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

/** Filled pixel circle. */
export function blob(ctx: Ctx, cx: number, cy: number, r: number, color: string) {
  ctx.fillStyle = color;
  for (let y = -r; y <= r; y++) {
    const half = Math.round(Math.sqrt(r * r - y * y));
    ctx.fillRect(Math.round(cx) - half, Math.round(cy) + y, half * 2, 1);
  }
}

/** Warm radial glow; use with "lighter" compositing. */
export function glow(ctx: Ctx, x: number, y: number, radius: number, alpha: number, rgb = "255, 214, 122") {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, `rgba(${rgb}, ${alpha})`);
  g.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

/** Blend two hex colours; t = 0..1. */
export function mix(a: string, b: string, t: number) {
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(b);
  return `rgb(${(r1 + (r2 - r1) * t) | 0},${(g1 + (g2 - g1) * t) | 0},${(b1 + (b2 - b1) * t) | 0})`;
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
/** Ordered-dither threshold (0..1) for pixel (x, y). */
export const bayer = (x: number, y: number) => (BAYER[(y & 3) * 4 + (x & 3)]! + 0.5) / 16;

/**
 * Colour from a palette ramp at t (0..1). Bands stay solid; only the seam between two bands is
 * dithered, and `sharp` narrows that seam (1 = dither the whole band, 4 = thin seam).
 */
export function ramp(colors: readonly string[], t: number, x: number, y: number, sharp = 3) {
  const p = Math.min(0.9999, Math.max(0, t)) * (colors.length - 1);
  const i = Math.floor(p);
  const f = Math.min(1, Math.max(0, (p - i - 0.5) * sharp + 0.5));
  return colors[f > bayer(x, y) ? i + 1 : i]!;
}

/** Paint a region pixel by pixel (null = leave as is). Fast path for static layers. */
export function paintPixels(ctx: Ctx, x0: number, y0: number, w: number, h: number, color: (x: number, y: number) => string | null) {
  const img = new ImageData(w, h);
  const cache = new Map<string, [number, number, number]>();
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const c = color(x0 + x, y0 + y);
      if (!c) continue;
      let rgb = cache.get(c);
      if (!rgb) cache.set(c, (rgb = hexToRgb(c)));
      img.data.set([...rgb, 255], (y * w + x) * 4);
    }
  const tmp = layer(w, h);
  tmp.ctx.putImageData(img, 0, 0);
  ctx.drawImage(tmp.canvas, x0, y0);
}

/** Stable 0..1 noise per integer cell. */
export function hash(x: number, y: number) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
