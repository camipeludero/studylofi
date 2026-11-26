import { glow, px, type Ctx } from "../pixel";
import { BOAT, C, H, LAMPS, PIER, W } from "./layout";

/** Static wooden pier with railing and lamp posts (foreground, right). */
export function paintPier(ctx: Ctx) {
  const { x0, deck } = PIER;
  for (let x = x0 + 4; x < W; x += 10) px(ctx, x, deck + 3, C.wood, 2, H - deck);
  px(ctx, x0, deck, C.woodLight, W - x0, 1);
  px(ctx, x0, deck + 1, C.wood, W - x0, 3);
  px(ctx, x0, deck - 6, C.wood, W - x0, 1);
  for (let x = x0 + 2; x < W; x += 6) px(ctx, x, deck - 6, C.wood, 1, 6);
  for (const l of LAMPS) {
    px(ctx, l.x, l.top, C.wood, 1, deck - l.top);
    px(ctx, l.x - 1, l.top - 1, C.wood, 3, 1);
    px(ctx, l.x - 1, l.top - 5, C.wood, 3, 1);
  }
}

/** Lamp heads, their glow, and their wobbling reflections on the water. */
export function drawLamps(ctx: Ctx, t: number) {
  ctx.globalCompositeOperation = "lighter";
  for (const [i, l] of LAMPS.entries()) {
    const f = 0.9 + 0.1 * Math.sin(t * 5 + i * 2);
    glow(ctx, l.x + 0.5, l.top - 2.5, 18, 0.28 * f);
    for (let y = PIER.deck + 4; y < H; y += 2) {
      const k = (y - PIER.deck) / (H - PIER.deck);
      ctx.globalAlpha = 0.5 * (1 - k) * f;
      px(ctx, l.x - 1 + Math.round(Math.sin(t * 2 + y * 0.6) * (1 + k * 2)), y, C.lamp, 3, 1);
    }
    ctx.globalAlpha = 1;
  }
  ctx.globalCompositeOperation = "source-over";
  for (const l of LAMPS) px(ctx, l.x - 1, l.top - 4, C.lamp, 3, 3);
}

/** Small sailboat bobbing at anchor, with a mast lantern. */
export function drawBoat(ctx: Ctx, t: number) {
  const bob = Math.round(Math.sin(t * 1.3));
  const { x, waterline } = BOAT;
  const y = waterline + bob;
  for (let i = 0; i < 4; i++) px(ctx, x - 10 + i, y - 4 + i, C.wood, 22 - i * 2, 1);
  px(ctx, x - 10, y - 4, C.woodLight, 22, 1);
  px(ctx, x, y - 26, C.wood, 1, 22);
  for (let i = 0; i < 18; i++) px(ctx, x + 1, y - 24 + i, "#c9c3f0", Math.floor(i * 0.55) + 1, 1);
  for (let i = 0; i < 12; i++) px(ctx, x - Math.floor(i * 0.5) - 1, y - 18 + i, "#a49fd9", Math.floor(i * 0.5) + 1, 1);
  ctx.globalCompositeOperation = "lighter";
  glow(ctx, x + 0.5, y - 27, 9, 0.35);
  ctx.globalCompositeOperation = "source-over";
  px(ctx, x, y - 28, C.lamp);
  // dark hull reflection
  ctx.globalAlpha = 0.45;
  for (let i = 0; i < 4; i++) px(ctx, x - 9 + i + Math.round(Math.sin(t * 2 + i)), y + i, C.wood, 20 - i * 2, 1);
  ctx.globalAlpha = 1;
}
