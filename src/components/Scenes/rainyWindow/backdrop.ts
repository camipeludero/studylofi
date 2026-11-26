import { C, H, W } from "./layout";
import { between, hexToRgb, rng, type Ctx } from "./pixel";

const mix = (a: string, b: string, t: number) => {
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(b);
  return `rgb(${r1 + (r2 - r1) * t | 0},${g1 + (g2 - g1) * t | 0},${b1 + (b2 - b1) * t | 0})`;
};

function blob(ctx: Ctx, cx: number, cy: number, r: number, color: string) {
  ctx.fillStyle = color;
  for (let y = -r; y <= r; y++) {
    const half = Math.round(Math.sqrt(r * r - y * y));
    ctx.fillRect(cx - half, cy + y, half * 2, 1);
  }
}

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
