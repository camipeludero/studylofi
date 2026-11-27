import { between, mix, px, rng, type Ctx } from "../pixel";
import { C, H, HORIZON, SUN, W } from "./layout";

/** Static sea gradient and a distant pier on the left. */
export function paintSea(ctx: Ctx) {
  for (let y = HORIZON; y < H; y++) {
    ctx.fillStyle = mix(C.seaTop, C.seaBottom, (y - HORIZON) / (H - HORIZON));
    ctx.fillRect(0, y, W, 1);
  }
  px(ctx, 0, HORIZON, C.skyHorizon, W, 1);
  px(ctx, 8, HORIZON - 5, C.far, 74, 1);
  for (let x = 10; x < 82; x += 6) px(ctx, x, HORIZON - 5, C.far, 1, 6);
  px(ctx, 78, HORIZON - 12, C.far, 1, 7);
  px(ctx, 77, HORIZON - 13, C.far, 3, 1);
}

/** Sun glitter path that shimmers, plus scattered sparkles drifting on the swell. */
export function createSea(seed = 161) {
  const r = rng(seed);
  const sparkles = Array.from({ length: 30 }, () => ({ x: between(r, 0, W), y: Math.round(between(r, HORIZON + 3, H - 14)), len: Math.round(between(r, 2, 5)), p: r() * 10 }));
  return (ctx: Ctx, t: number) => {
    ctx.fillStyle = C.glint;
    for (let y = HORIZON + 1; y < H - 12; y++) {
      const k = (y - HORIZON) / (H - HORIZON);
      // per-row hash that re-rolls a few times a second: broken, glittery rows
      const h = Math.sin(y * 91.7 + Math.floor(t * 3) * 37.3) * 43758.5;
      const n = h - Math.floor(h);
      if (n < 0.35) continue;
      const w = Math.round((SUN.r * 0.5 + k * 8) * (0.3 + 0.7 * n));
      ctx.globalAlpha = 0.85 - k * 0.5;
      ctx.fillRect(Math.round(SUN.x - w / 2 + Math.sin(t + y) * 1), y, w, 1);
    }
    for (const s of sparkles) {
      ctx.globalAlpha = Math.max(0, Math.sin(t * 0.8 + s.p)) * 0.55;
      ctx.fillRect(Math.round((s.x + t * 2) % W), s.y, s.len, 1);
    }
    ctx.globalAlpha = 1;
  };
}

/** A far sailboat creeping along the horizon. */
export function drawBoat(ctx: Ctx, t: number) {
  const x = Math.round(((t * 1.5) % (W + 40)) - 20);
  const y = HORIZON + 2;
  px(ctx, x - 3, y, C.far, 7, 1);
  px(ctx, x, y - 7, C.far, 1, 7);
  for (let i = 0; i < 5; i++) px(ctx, x + 1, y - 6 + i, C.far, Math.ceil(i * 0.7) + 1, 1);
}

type Gull = { dx: number; dy: number; p: number };

/** A loose V of gulls crossing the sky every so often, flapping out of sync. */
export function createGulls(seed = 171) {
  const r = rng(seed);
  const flock: Gull[] = Array.from({ length: 7 }, (_, i) => ({ dx: -i * 6 + between(r, -1, 1), dy: (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 3 + between(r, -1, 1), p: r() * 6 }));
  return (ctx: Ctx, t: number) => {
    const period = 40;
    const p = (t % period) / 22;
    if (p > 1) return;
    const lead = { x: W + 50 - p * (W + 100), y: 70 - p * 22 };
    ctx.fillStyle = C.ink;
    for (const g of flock) {
      const x = Math.round(lead.x - g.dx);
      const y = Math.round(lead.y + Math.abs(g.dy) + Math.sin(t * 1.5 + g.p));
      const up = Math.sin(t * 9 + g.p) > 0;
      ctx.fillRect(x, y, 1, 1);
      ctx.fillRect(x - 1, y + (up ? -1 : 0), 1, 1);
      ctx.fillRect(x + 1, y + (up ? -1 : 0), 1, 1);
    }
  };
}
