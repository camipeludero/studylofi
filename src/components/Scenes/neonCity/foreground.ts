import { between, px, rng, type Ctx } from "../pixel";
import { C, H, W } from "./layout";

/** Dark framing buildings: a billboard tower on the left, balconies and a water tank on the right, cables between. */
export function paintForeground(ctx: Ctx) {
  // left: tall block holding the ticker and a vertical sign
  px(ctx, 0, 52, C.near, 44, H - 52);
  px(ctx, 43, 52, C.nearEdge, 1, H - 52);
  px(ctx, 0, 50, C.nearEdge, 46, 2);
  for (const x of [8, 20, 34]) px(ctx, x, 40 + (x % 7), C.near, 1, 12 - (x % 7));
  px(ctx, 12, 44, C.near, 9, 6);
  // right: balconies with railings
  px(ctx, 216, 58, C.black, W - 216, H - 58);
  for (let y = 66; y < H; y += 16) {
    px(ctx, 206, y, C.black, 12, 2);
    px(ctx, 206, y - 5, C.black, 12, 1);
    for (let x = 206; x < 218; x += 3) px(ctx, x, y - 5, C.black, 1, 5);
  }
  // water tank on the right roof
  px(ctx, 228, 44, C.black, 16, 12);
  px(ctx, 226, 44, C.black, 20, 2);
  for (const x of [230, 241]) px(ctx, x, 56, C.black, 1, 3);
  // low rooftop silhouettes across the bottom
  const r = rng(81);
  for (let x = 40; x < 216; ) {
    const w = Math.round(between(r, 10, 26));
    const top = Math.round(between(r, 146, 154));
    px(ctx, x, top, C.black, w, H - top);
    if (r() < 0.4) px(ctx, x + 3, top - 4, C.black, 4, 4);
    x += w;
  }
  // sagging power cables
  for (const [x0, y0, x1, y1, sag] of [
    [44, 96, 206, 104, 10],
    [44, 112, 206, 118, 7],
  ] as const)
    for (let x = x0; x <= x1; x++) {
      const t = (x - x0) / (x1 - x0);
      px(ctx, x, y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * sag, C.black);
    }
}

type Car = { lane: number; x: number; speed: number; dir: 1 | -1 };

/** Flying cars crossing at a few altitudes, head and tail lights trailing. */
export function createTraffic(seed = 91) {
  const r = rng(seed);
  const cars: Car[] = [
    { lane: 78, x: between(r, 0, W), speed: 26, dir: 1 },
    { lane: 88, x: between(r, 0, W), speed: 18, dir: -1 },
    { lane: 104, x: between(r, 0, W), speed: 34, dir: 1 },
    { lane: 70, x: between(r, 0, W), speed: 14, dir: -1 },
  ];
  return (ctx: Ctx, dt: number) => {
    for (const c of cars) {
      c.x += c.speed * c.dir * dt;
      if (c.x > W + 40) c.x = -40;
      if (c.x < -40) c.x = W + 40;
      const x = Math.round(c.x);
      for (let i = 1; i < 8; i++) {
        ctx.globalAlpha = 0.35 * (1 - i / 8);
        px(ctx, x - c.dir * (i + 2), c.lane + 1, C.red);
      }
      ctx.globalAlpha = 1;
      px(ctx, x - 2, c.lane, C.black, 5, 2);
      px(ctx, x + c.dir * 2, c.lane + 1, "#fff6d0");
      px(ctx, x - c.dir * 2, c.lane + 1, C.red);
    }
  };
}
