import { layer, rng, between, type Ctx } from "../pixel";
import { C, H, HORIZON, W } from "./layout";

/**
 * Mirrors the sky above the horizon into the water, row by row, with a ripple
 * that grows toward the viewer, then tints it and adds drifting glints.
 */
export function createWater(seed = 17) {
  const buf = layer(W, HORIZON);
  const r = rng(seed);
  const glints = Array.from({ length: 26 }, () => ({ x: between(r, 0, W), y: Math.round(between(r, HORIZON + 2, H)), len: Math.round(between(r, 2, 6)), p: r() * 10 }));
  const depth = H - HORIZON;

  return (ctx: Ctx, t: number) => {
    buf.ctx.clearRect(0, 0, W, HORIZON);
    buf.ctx.drawImage(ctx.canvas, 0, 0, W, HORIZON, 0, 0, W, HORIZON);
    for (let i = 0; i < depth; i++) {
      const k = i / depth;
      const dx = Math.round(Math.sin(t * 1.6 + i * 0.7) * (0.5 + k * 2.5));
      const sy = HORIZON - 1 - Math.floor(i * 1.3);
      if (sy < 0) break;
      ctx.drawImage(buf.canvas, 0, sy, W, 1, dx, HORIZON + i, W, 1);
      ctx.globalAlpha = 0.35 + k * 0.4;
      ctx.fillStyle = C.water;
      ctx.fillRect(0, HORIZON + i, W, 1);
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = "#8aa0ef";
    ctx.globalAlpha = 0.5;
    ctx.fillRect(0, HORIZON, W, 1);
    for (const g of glints) {
      ctx.globalAlpha = Math.max(0, Math.sin(t * 0.9 + g.p)) * 0.5;
      ctx.fillRect(Math.round((g.x + t * 1.5) % W), g.y, g.len, 1);
    }
    ctx.globalAlpha = 1;
  };
}
