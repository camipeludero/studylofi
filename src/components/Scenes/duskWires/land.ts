import { between, mix, px, rng, type Ctx } from "../pixel";
import { C, H, HORIZON, POLES, RAIL_Y, W, wirePoint } from "./layout";

type Light = { x: number; y: number; at: number };

/** Low town on the horizon; returns windows that switch on one by one as dusk deepens. */
export function paintTown(ctx: Ctx, seed = 121) {
  const r = rng(seed);
  const lights: Light[] = [];
  for (let x = 0; x < W; ) {
    const w = Math.round(between(r, 4, 10));
    const big = x > 150 || x < 40;
    const h = Math.round(between(r, 3, big ? 15 : 8));
    const color = r() < 0.5 ? C.town : C.townDark;
    px(ctx, x, HORIZON - h, color, w, h);
    for (let y = HORIZON - h + 2; y < HORIZON - 1; y += 3)
      for (let wx = x + 1; wx < x + w - 1; wx += 2) if (r() < 0.3) lights.push({ x: wx, y, at: between(r, 0, 40) });
    x += w + (r() < 0.25 ? Math.round(between(r, 2, 12)) : 0);
  }
  return lights;
}

export function drawTownLights(ctx: Ctx, lights: Light[], t: number) {
  ctx.fillStyle = C.window;
  // lights come on over ~40s, then a few blink as people come and go
  const tt = t % 120;
  for (const l of lights) if (tt > l.at && Math.sin(t * 0.3 + l.at * 7) > -0.95) ctx.fillRect(l.x, l.y, 1, 1);
}

/** Field fading into shadow, with a railway line across it. */
export function paintField(ctx: Ctx) {
  for (let y = HORIZON; y < H; y++) {
    ctx.fillStyle = mix(C.field, C.fieldDark, (y - HORIZON) / (H - HORIZON));
    ctx.fillRect(0, y, W, 1);
  }
  px(ctx, 0, HORIZON, C.skyLow, W, 1);
  for (let x = 0; x < W; x += 4) px(ctx, x, RAIL_Y + 1, C.fieldDark, 2, 3);
  px(ctx, 0, RAIL_Y, C.rail, W, 1);
  px(ctx, 0, RAIL_Y + 4, C.rail, W, 1);
}

/** Utility poles with crossarms, and three sagging wires between each pair. */
export function paintPoles(ctx: Ctx) {
  for (const [i, p] of POLES.entries()) {
    const w = i > 3 ? 3 : i > 1 ? 2 : 1;
    px(ctx, p.x - Math.floor(w / 2), p.top, C.ink, w, p.base - p.top);
    px(ctx, p.x - p.arm - 1, p.top + 2, C.ink, p.arm * 2 + 3, i > 2 ? 2 : 1);
    if (i > 2) px(ctx, p.x - p.arm + 2, p.top + 6, C.ink, p.arm * 2 - 3, 1);
  }
  ctx.fillStyle = C.ink;
  for (let i = 0; i < POLES.length; i++)
    for (const k of [-1, 0, 1]) {
      const n = 160;
      for (let s = 0; s <= n; s++) {
        const { x, y } = wirePoint(i, k, s / n);
        ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
      }
    }
}

/** A short commuter train that crosses every so often, windows lit. */
export function drawTrain(ctx: Ctx, t: number) {
  const period = 28;
  const p = (t % period) / 9;
  if (p > 1) return;
  const len = 120;
  const x0 = Math.round(-len + p * (W + len));
  px(ctx, x0, RAIL_Y - 9, C.ink, len, 9);
  for (let c = 0; c < 4; c++) {
    const cx = x0 + c * 30;
    px(ctx, cx + 28, RAIL_Y - 9, C.fieldDark, 2, 9);
    for (let wx = cx + 3; wx < cx + 26; wx += 5) px(ctx, wx, RAIL_Y - 7, C.window, 3, 2);
  }
  px(ctx, x0 + len - 2, RAIL_Y - 4, "#fff1d6", 2, 1);
}
