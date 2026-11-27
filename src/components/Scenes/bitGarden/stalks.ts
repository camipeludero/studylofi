import { line, px, type Ctx } from "../pixel";
import { GROUND, INK, PAPER, STALKS, box, dither, outlined } from "./layout";

type Stalk = (typeof STALKS)[number];

/** Double-line stem with outlined leaves and a round platform on top. */
function stem(ctx: Ctx, s: Stalk) {
  px(ctx, s.x - 2, s.top, INK, 5, GROUND - s.top);
  px(ctx, s.x - 1, s.top, PAPER, 3, GROUND - s.top);
  for (let y = s.top + 14, i = 0; y < GROUND - 6; y += 12, i++) {
    const side = i % 2 ? 1 : -1;
    outlined(ctx, [[s.x + side * 7, y, 4], [s.x + side * 4, y + 1, 3]]);
    line(ctx, s.x + side * 2, y + 2, s.x + side * 9, y - 1, INK);
  }
  outlined(ctx, [[s.x - 8, s.top, 3], [s.x, s.top + 1, 4], [s.x + 8, s.top, 3]]);
  dither(ctx, s.x - 9, s.top + 1, 19, 2);
}

function cottage(ctx: Ctx, x: number, base: number) {
  box(ctx, x - 10, base - 14, 20, 14);
  for (let i = 0; i < 9; i++) px(ctx, x - 12 + i, base - 15 - i, INK, 25 - i * 2, 1);
  dither(ctx, x - 8, base - 21, 16, 5, 1);
  box(ctx, x + 4, base - 28, 4, 8);
  box(ctx, x - 3, base - 8, 6, 8);
  for (const wx of [x - 8, x + 5]) {
    box(ctx, wx, base - 11, 4, 4);
    px(ctx, wx + 1, base - 9, INK, 2, 1);
  }
}

function mushroom(ctx: Ctx, x: number, base: number) {
  box(ctx, x - 5, base - 9, 10, 9);
  box(ctx, x - 2, base - 6, 4, 6, INK);
  for (let i = 0; i < 9; i++) {
    const half = Math.round(Math.sqrt(81 - i * i) * 1.5);
    px(ctx, x - half, base - 10 - i, INK, half * 2, 1);
    if (i > 0 && i < 8) px(ctx, x - half + 1, base - 10 - i, PAPER, half * 2 - 2, 1);
  }
  px(ctx, x - 13, base - 10, INK, 26, 1);
  for (const [dx, dy] of [[-7, 3], [2, 6], [7, 2], [-2, 2]] as const) px(ctx, x + dx, base - 10 - dy, INK, 2, 2);
}

/** All static stalks and their buildings (windmill body only; blades spin elsewhere). */
export function paintStalks(ctx: Ctx) {
  for (const s of STALKS) {
    stem(ctx, s);
    const base = s.top - 3;
    if (s.kind === "cottage") cottage(ctx, s.x, base);
    if (s.kind === "mushroom") mushroom(ctx, s.x, base);
    if (s.kind === "windmill") {
      for (let i = 0; i < 22; i++) px(ctx, s.x - 8 + Math.floor(i / 5), base - i, INK, 17 - Math.floor(i / 5) * 2, 1);
      for (let i = 1; i < 21; i++) px(ctx, s.x - 7 + Math.floor(i / 5), base - i, PAPER, 15 - Math.floor(i / 5) * 2, 1);
      box(ctx, s.x - 2, base - 6, 5, 6, INK);
      box(ctx, s.x - 2, base - 15, 4, 4);
    }
  }
}

/** Windmill blades turning slowly. */
export function drawBlades(ctx: Ctx, t: number) {
  const s = STALKS[0];
  const [cx, cy] = [s.x, s.top - 3 - 21];
  for (let k = 0; k < 4; k++) {
    const a = t * 0.9 + (k * Math.PI) / 2;
    const [ux, uy] = [Math.cos(a), Math.sin(a)];
    line(ctx, cx, cy, cx + ux * 16, cy + uy * 16, INK);
    // sail: a dithered panel beside the outer part of the arm
    for (let d = 6; d <= 16; d++)
      for (let w = 1; w <= 4; w++) if (w === 4 || d === 6 || d === 16 || (d + w) % 2 === 0) px(ctx, cx + ux * d - uy * w, cy + uy * d + ux * w, INK);
  }
  box(ctx, cx - 1, cy - 1, 3, 3, INK);
}

/** Smoke rings from the cottage chimney, growing as they rise. */
export function drawSmoke(ctx: Ctx, t: number) {
  const s = STALKS[1];
  const [x0, y0] = [s.x + 6, s.top - 3 - 30];
  for (let i = 0; i < 4; i++) {
    const age = (t * 0.35 + i / 4) % 1;
    const r = 1 + Math.round(age * 4);
    const x = Math.round(x0 + Math.sin(age * 5 + i) * 3 + age * 8);
    const y = Math.round(y0 - age * 34);
    if (age > 0.9) continue;
    outlined(ctx, [[x, y, r]]);
  }
}
