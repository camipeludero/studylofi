import { bayer, px, type Ctx } from "../pixel";

/** Scene size and the two colours: a duotone, Playdate-style 1-bit scene in vaporwave tones. */
export const W = 256;
export const H = 160;
export const INK = "#1c1140";
export const PAPER = "#ffc4ea";

/** Ordered-dither pattern: paper where the threshold is under `level` (0 = all ink, 1 = all paper). */
export const lit = (x: number, y: number, level: number) => bayer(x, y) < level;

/** Fill a rect with a dither level of paper over ink. */
export function pattern(ctx: Ctx, x: number, y: number, w: number, h: number, level: number) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(ctx, x + i, y + j, lit(x + i, y + j, level) ? PAPER : INK);
}

/** 1px paper outline around an ink rect. */
export function frame(ctx: Ctx, x: number, y: number, w: number, h: number, fill: string = INK) {
  px(ctx, x, y, PAPER, w, h);
  px(ctx, x + 1, y + 1, fill, w - 2, h - 2);
}
