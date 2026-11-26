import { C, H, W } from "./layout";
import { between, blob, mix, rng, type Ctx } from "../pixel";

/** Misty view outside: sky gradient, far hills, two rows of tree blobs. */
export function paintBackdrop(ctx: Ctx) {
  for (let y = 0; y < H; y++) {
    ctx.fillStyle = mix(C.skyTop, C.skyBottom, Math.min(1, y / 100));
    ctx.fillRect(0, y, W, 1);
  }
  ctx.fillStyle = C.hillFar;
  for (let x = 0; x < W; x++) {
    const top = Math.round(66 + 5 * Math.sin(x * 0.045) + 3 * Math.sin(x * 0.12 + 1));
    ctx.fillRect(x, top, 1, H - top);
  }
  const r = rng(7);
  for (let x = 70; x < 190; x += between(r, 6, 12)) blob(ctx, Math.round(x), Math.round(between(r, 76, 84)), Math.round(between(r, 6, 11)), C.treeFar);
  for (let x = 64; x < 192; x += between(r, 9, 16)) blob(ctx, Math.round(x), Math.round(between(r, 90, 96)), Math.round(between(r, 7, 12)), C.treeNear);
}
