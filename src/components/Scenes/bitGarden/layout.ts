import { blob, px, type Ctx } from "../pixel";

/** Scene size, ground line and the two 1-bit colours. */
export const W = 256;
export const H = 160;
export const GROUND = 120;
export const INK = "#000000";
export const PAPER = "#ffffff";

/** Platforms on flower stalks: what sits on top of each. */
export const STALKS = [
  { x: 38, top: 84, kind: "windmill" },
  { x: 128, top: 62, kind: "cottage" },
  { x: 216, top: 80, kind: "mushroom" },
] as const;

/** 50% checker dither; `phase` flips it. */
export function dither(ctx: Ctx, x: number, y: number, w: number, h: number, phase = 0) {
  ctx.fillStyle = INK;
  for (let j = 0; j < h; j++) for (let i = (j + phase) % 2; i < w; i += 2) ctx.fillRect(x + i, y + j, 1, 1);
}

/** White shape made of overlapping circles, with a 1px black outline around the union. */
export function outlined(ctx: Ctx, puffs: readonly (readonly [number, number, number])[]) {
  for (const [x, y, r] of puffs) blob(ctx, x, y, r + 1, INK);
  for (const [x, y, r] of puffs) blob(ctx, x, y, r, PAPER);
}

/** Outlined rectangle. */
export function box(ctx: Ctx, x: number, y: number, w: number, h: number, fill: string = PAPER) {
  px(ctx, x, y, INK, w, h);
  px(ctx, x + 1, y + 1, fill, w - 2, h - 2);
}
