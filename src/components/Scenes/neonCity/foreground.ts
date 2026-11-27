import { bayer, between, px, rng, type Ctx } from "../pixel";
import { C, H, W } from "./layout";

/** Rim light: a solid edge column plus a dithered column beside it. */
function rim(ctx: Ctx, x: number, y: number, h: number, dir: 1 | -1, hot: string) {
  px(ctx, x, y, hot, 1, h);
  for (let j = 0; j < h; j++) if (bayer(x - dir, y + j) < 0.4) px(ctx, x - dir, y + j, hot);
}

/** Dark framing buildings lit by neon spill, rooftop clutter and sagging cables. */
export function paintForeground(ctx: Ctx) {
  const r = rng(81);
  // left: tall block holding the ticker and a vertical sign; cyan spill on its right edge
  px(ctx, 0, 52, C.ink, 44, H - 52);
  px(ctx, 0, 50, C.black, 46, 2);
  rim(ctx, 43, 52, H - 52, 1, C.cyanDim);
  for (let y = 80; y < 150; y += 6) for (let x = 4; x < 40; x += 5) if (r() < 0.5) px(ctx, x, y, C.winOff, 2, 2);
  // rooftop: antennas and an AC unit
  for (const x of [8, 20, 34]) px(ctx, x, 40 + (x % 7), C.black, 1, 12 - (x % 7));
  px(ctx, 12, 44, C.black, 9, 6);
  for (let x = 13; x < 20; x += 2) px(ctx, x, 45, C.winOff, 1, 4);
  // right: tower with balconies; pink spill on its left edge
  px(ctx, 216, 58, C.black, W - 216, H - 58);
  rim(ctx, 216, 58, H - 58, -1, C.pinkDim);
  for (let y = 66; y < H; y += 16) {
    px(ctx, 206, y, C.black, 12, 2);
    px(ctx, 206, y, C.pinkDim, 10, 1);
    px(ctx, 206, y - 5, C.black, 12, 1);
    for (let x = 206; x < 218; x += 3) px(ctx, x, y - 5, C.black, 1, 5);
  }
  // water tank with a lit rim and bands
  px(ctx, 228, 44, C.black, 16, 12);
  px(ctx, 226, 43, C.black, 20, 2);
  px(ctx, 226, 43, C.pinkDim, 20, 1);
  for (const y of [48, 52]) px(ctx, 229, y, C.winOff, 14, 1);
  for (const x of [230, 241]) px(ctx, x, 56, C.black, 1, 3);
  // low rooftops across the bottom, top edges catching the haze
  for (let x = 40; x < 216; ) {
    const w = Math.round(between(r, 10, 26));
    const top = Math.round(between(r, 146, 154));
    px(ctx, x, top, C.black, w, H - top);
    px(ctx, x, top, C.violetDim, w, 1);
    if (r() < 0.4) {
      px(ctx, x + 3, top - 4, C.black, 4, 4);
      px(ctx, x + 3, top - 4, C.violetDim, 4, 1);
    }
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

/** Flying cars at a few altitudes: dotted taillight trail, headlight, dark body. */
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
      for (let i = 3; i < 14; i += i < 7 ? 1 : 2) px(ctx, x - c.dir * i, c.lane + 1, i < 6 ? C.red : C.redDim);
      px(ctx, x - 2, c.lane, C.black, 5, 2);
      px(ctx, x - 1, c.lane, C.violetDim, 3, 1);
      px(ctx, x + c.dir * 3, c.lane + 1, C.cyanHot);
      px(ctx, x - c.dir * 2, c.lane + 1, C.red);
    }
  };
}
