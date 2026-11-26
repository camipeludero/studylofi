import { C, H, LANTERN, SILL } from "./layout";
import { px, rng, type Ctx } from "../pixel";
import { bigLeaf, books, bushy, fern, grass, lavender, pot, spiky, vine } from "./plants";
import { paintWall } from "./wall";

/** Everything in front of the glass: wall, frames, sill props, hanging plant, floor plants. */
export function paintForeground(ctx: Ctx) {
  const r = rng(11);
  paintWall(ctx);
  const y = SILL.y;

  // sill props, left to right
  bushy(ctx, r, 74, y - 7, 9, 13);
  pot(ctx, 74, y, 9, 7, "#a5654a", "#7f4a37");
  spiky(ctx, r, 87, y - 5, 4, 10);
  pot(ctx, 87, y, 7, 5, "#cbbfa0", "#9f9478");
  bushy(ctx, r, 108, y - 11, 6, 16, 0.6);
  pot(ctx, 108, y, 7, 11, "#4c5566", "#384050");
  lanternBody(ctx);
  bushy(ctx, r, 145, y - 6, 12, 12, 1.2);
  pot(ctx, 145, y, 11, 6, "#a5654a", "#7f4a37");
  books(ctx, 160, y);
  spiky(ctx, r, 167, y - 13, 3, 7);
  pot(ctx, 167, y - 9, 5, 4, "#cbbfa0", "#9f9478");
  bushy(ctx, r, 182, y - 8, 7, 11);
  pot(ctx, 182, y, 8, 8, "#4c5566", "#384050");

  // trailing vines over the sill edge
  vine(ctx, r, 70, y + 2, 14);
  vine(ctx, r, 149, y + 2, 20, C.leafDark);

  // hanging planter between the arches
  px(ctx, 128, 0, C.frameDark, 1, 20);
  pot(ctx, 128, 26, 9, 6, "#cbbfa0", "#9f9478");
  vine(ctx, r, 124, 24, 34);
  vine(ctx, r, 131, 24, 24, C.leafDark);
  bushy(ctx, r, 128, 20, 6, 6, 1.4);

  // ivy creeping in from the top corners
  for (let x = 0; x < 50; x += 7) vine(ctx, r, x, 0, 12 + ((x * 7) % 20), C.leafDark);
  for (let x = 210; x < 256; x += 8) vine(ctx, r, x, 0, 10 + ((x * 5) % 24), C.leafDark);

  // floor plants
  grass(ctx, r, 60, 200, H, 26, C.grass);
  lavender(ctx, r, 150, 196, H, 30);
  for (const [x, tx, ty, s] of [
    [6, 40, 108, 6],
    [14, 60, 122, 5],
    [0, 8, 100, 5],
    [24, 70, 138, 4],
  ] as const) fern(ctx, x, H, (x + tx) / 2 - 10, ty, tx, ty, s, x % 2 ? C.fernLight : C.fern);
  for (const [x, tx, ty, s] of [
    [250, 214, 110, 6],
    [240, 196, 128, 5],
    [256, 236, 98, 5],
  ] as const) fern(ctx, x, H, (x + tx) / 2 + 10, ty, tx, ty, s, x % 2 ? C.fern : C.fernLight);
  // broad-leaf plants anchoring the bottom corners
  for (const [x, a, len, w] of [
    [30, -0.5, 18, 6],
    [36, 0.15, 22, 7],
    [44, 0.7, 16, 5],
    [24, -1.1, 14, 5],
    [222, 0.5, 18, 6],
    [216, -0.2, 20, 7],
    [230, 1.1, 14, 5],
  ] as const) bigLeaf(ctx, x, H, a, len, w, x % 4 ? C.leaf : C.leafDark, C.leafLight);
  bushy(ctx, r, 128, H, 12, 18, 1.2);
}

function lanternBody(ctx: Ctx) {
  const { x, y, w, h } = LANTERN;
  px(ctx, x, y, C.frameDark, w, h);
  px(ctx, x - 1, y, C.frameDark, w + 2, 2);
  px(ctx, x - 1, y + h - 2, C.frameDark, w + 2, 2);
  px(ctx, x + 2, y - 3, C.frameDark, w - 4, 1);
  px(ctx, x + 2, y - 3, C.frameDark, 1, 3);
  px(ctx, x + w - 3, y - 3, C.frameDark, 1, 3);
}
