import { between, hexToRgb, layer, px, rng, type Ctx } from "../pixel";
import { C, CLOUD_FAR, CLOUD_MID, CLOUD_NEAR, H, HORIZON, SKY, W } from "./layout";

/** Colours a reflection may use: the scene's own blues plus the dim warm lamp tone. */
const WATER_PALETTE = [...SKY, ...CLOUD_FAR, ...CLOUD_MID, ...CLOUD_NEAR, C.water, C.skyline, C.skylineLight, C.lampHalo].map(hexToRgb);

/** Darken a colour by `k` and snap it to the nearest palette colour, so the water adds no new colours. */
function darker(rgb: readonly number[], k: number) {
  const [r, g, b] = rgb.map((v) => v * k) as [number, number, number];
  let best = WATER_PALETTE[0]!;
  let bestD = Infinity;
  for (const p of WATER_PALETTE) {
    const d = (p[0] - r) ** 2 + (p[1] - g) ** 2 + (p[2] - b) ** 2;
    if (d < bestD) [best, bestD] = [p, d];
  }
  return best;
}

/**
 * Mirrors the sky above the horizon into the water, row by row, with a ripple that grows
 * toward the viewer. Each reflected pixel is snapped to a darker palette colour (deeper rows
 * darker); glints step on and off.
 */
export function createWater(seed = 17) {
  const buf = layer(W, HORIZON);
  const r = rng(seed);
  const glints = Array.from({ length: 22 }, () => ({ x: between(r, 0, W), y: Math.round(between(r, HORIZON + 3, H)), len: Math.round(between(r, 2, 6)), p: r() * 10 }));
  const depth = H - HORIZON;
  const cache = new Map<number, readonly number[]>();
  const snap = (v: number, band: number) => {
    const key = v * 4 + band;
    let c = cache.get(key);
    if (!c) cache.set(key, (c = darker([(v >> 16) & 255, (v >> 8) & 255, v & 255], 0.78 - band * 0.08)));
    return c;
  };

  return (ctx: Ctx, t: number) => {
    buf.ctx.clearRect(0, 0, W, HORIZON);
    buf.ctx.drawImage(ctx.canvas, 0, 0, W, HORIZON, 0, 0, W, HORIZON);
    for (let i = 0; i < depth; i++) {
      const k = i / depth;
      const dx = Math.round(Math.sin(Math.floor(t * 6) / 4 + i * 0.7) * (0.5 + k * 2.5));
      const sy = HORIZON - 1 - Math.floor(i * 1.3);
      if (sy < 0) break;
      ctx.drawImage(buf.canvas, 0, sy, W, 1, dx, HORIZON + i, W, 1);
    }
    const img = ctx.getImageData(0, HORIZON, W, depth);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const band = Math.min(3, Math.floor((i / 4 / W / depth) * 4));
      const c = snap((d[i]! << 16) | (d[i + 1]! << 8) | d[i + 2]!, band);
      d.set(c, i);
    }
    ctx.putImageData(img, 0, HORIZON);
    for (let x = 0; x < W; x += 2) px(ctx, x, HORIZON, C.horizon);
    for (const g of glints) if (Math.sin(t * 0.9 + g.p) > 0.4) px(ctx, Math.floor((g.x + t * 1.5) % W), g.y, C.glint, g.len, 1);
  };
}
