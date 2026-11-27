import { bayer, px, type Ctx } from "../pixel";
import { BOAT, C, H, LAMPS, PIER, W } from "./layout";

/** Static wooden pier with railing and lamp posts (foreground, right). */
export function paintPier(ctx: Ctx) {
  const { x0, deck } = PIER;
  for (let x = x0 + 4; x < W; x += 10) {
    px(ctx, x, deck + 3, C.wood, 2, H - deck);
    px(ctx, x, deck + 4, C.woodLight, 1, 2);
  }
  px(ctx, x0, deck, C.woodLight, W - x0, 1);
  px(ctx, x0, deck + 1, C.wood, W - x0, 3);
  for (let x = x0 + 3; x < W; x += 5) px(ctx, x, deck + 2, C.woodLight);
  px(ctx, x0, deck - 6, C.woodLight, W - x0, 1);
  px(ctx, x0, deck - 5, C.wood, W - x0, 1);
  for (let x = x0 + 2; x < W; x += 6) px(ctx, x, deck - 5, C.wood, 1, 5);
  for (const l of LAMPS) {
    px(ctx, l.x, l.top, C.wood, 1, deck - l.top);
    px(ctx, l.x - 1, l.top - 1, C.wood, 3, 1);
    px(ctx, l.x - 1, l.top - 5, C.wood, 3, 1);
  }
}

/** Pixel halo: a solid core, then a checker ring; `outer` = false drops the ring for a flicker. */
function halo(ctx: Ctx, cx: number, cy: number, r: number, outer: boolean) {
  for (let y = -r; y <= r; y++)
    for (let x = -r; x <= r; x++) {
      const d = Math.hypot(x, y);
      if (d < r * 0.45 || (outer && d < r * 0.75 && bayer(cx + x, cy + y) < 0.5)) px(ctx, cx + x, cy + y, C.lampHalo);
    }
}

/** Lamp heads, stepped halos, and dashed reflections that wobble in whole pixels. */
export function drawLamps(ctx: Ctx, t: number) {
  for (const [i, l] of LAMPS.entries()) {
    const flicker = Math.floor(t * 3 + i * 1.7) % 9 !== 0;
    halo(ctx, l.x, l.top - 3, 7, flicker);
    for (let y = PIER.deck + 4; y < H; y += 2) {
      const k = (y - PIER.deck) / (H - PIER.deck);
      if (bayer(l.x, y) > 1 - k * 0.8) continue;
      const wob = Math.round(Math.sin(Math.floor(t * 4) / 2 + y * 0.6) * (1 + k * 2));
      px(ctx, l.x - 1 + wob, y, k < 0.5 ? C.lamp : C.lampHalo, 3, 1);
    }
  }
  for (const l of LAMPS) {
    px(ctx, l.x - 1, l.top - 4, C.lamp, 3, 3);
    px(ctx, l.x, l.top - 3, C.star);
  }
}

/** Small sailboat bobbing at anchor: shaded sails, plank hull, mast lantern. */
export function drawBoat(ctx: Ctx, t: number) {
  const bob = Math.round(Math.sin(t * 1.3));
  const { x, waterline } = BOAT;
  const y = waterline + bob;
  // reflection first: broken hull rows under the boat
  for (let i = 0; i < 4; i++) {
    const wob = Math.round(Math.sin(Math.floor(t * 4) / 2 + i));
    for (let k = 0; k < 20 - i * 2; k += 1) if ((k + i) % 2 === 0) px(ctx, x - 9 + i + k + wob, y + i, C.wood);
  }
  for (let i = 0; i < 4; i++) px(ctx, x - 10 + i, y - 4 + i, C.wood, 22 - i * 2, 1);
  px(ctx, x - 10, y - 4, C.woodLight, 22, 1);
  px(ctx, x, y - 26, C.wood, 1, 22);
  // main sail: lit body, shaded edge along the mast, one seam
  for (let i = 0; i < 18; i++) {
    const w = Math.floor(i * 0.55) + 1;
    px(ctx, x + 1, y - 24 + i, C.sail, w, 1);
    px(ctx, x + 1, y - 24 + i, C.sailShade, 1, 1);
    if (i === 11) px(ctx, x + 1, y - 24 + i, C.sailShade, w, 1);
  }
  // jib, in shade
  for (let i = 0; i < 12; i++) {
    const w = Math.floor(i * 0.5) + 1;
    px(ctx, x - w, y - 18 + i, C.sailShade, w, 1);
    px(ctx, x - w, y - 18 + i, C.sailDark, 1, 1);
  }
  halo(ctx, x, y - 28, 4, true);
  px(ctx, x, y - 28, C.lamp);
}
