import { between, pick, px, rng, type Ctx } from "../pixel";
import { C, HORIZON, W, WINDOW_COLORS } from "./layout";

type Win = { x: number; y: number; color: string; on: boolean };

/**
 * Distant city across the bay. Paints silhouettes into `ctx` once and returns
 * a drawer for the lit windows (which switch on and off) and a blinking mast light.
 */
export function createSkyline(ctx: Ctx, seed = 12) {
  const r = rng(seed);
  const windows: Win[] = [];
  let mast = { x: 0, y: HORIZON };
  for (let x = 118; x < W; ) {
    const w = Math.round(between(r, 5, 11));
    const h = Math.round(between(r, 6, 26) * (0.5 + (x - 118) / (W - 118)));
    const top = HORIZON - h;
    px(ctx, x, top, C.skyline, w, h);
    // moonlit edge: left side and roof
    px(ctx, x, top, C.skylineLight, 1, h);
    px(ctx, x, top, C.skylineLight, w - 1, 1);
    if (top < mast.y) mast = { x: x + Math.floor(w / 2), y: top };
    for (let wy = top + 2; wy < HORIZON - 2; wy += 3)
      for (let wx = x + 2; wx < x + w - 1; wx += 2) if (r() < 0.35) windows.push({ x: wx, y: wy, color: pick(r, WINDOW_COLORS), on: r() < 0.7 });
    x += w + (r() < 0.3 ? 1 : 0);
  }
  px(ctx, mast.x, mast.y - 6, C.skyline, 1, 6);

  return (out: Ctx, t: number, dt: number) => {
    // each second, a couple of windows change state
    if (r() < dt * 2) {
      const w = windows[Math.floor(r() * windows.length)];
      if (w) w.on = !w.on;
    }
    for (const w of windows) if (w.on) px(out, w.x, w.y, w.color);
    if (Math.floor(t * 2) % 3 !== 0) px(out, mast.x, mast.y - 7, C.mast);
  };
}
