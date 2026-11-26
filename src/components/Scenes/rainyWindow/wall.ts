import { C, FRAME, H, SILL, W, WINDOWS, inArch } from "./layout";
import { hexToRgb, px, rng, type Ctx } from "../pixel";

const FRAME_SHADES = [C.frameLight, C.frame, C.frameDark].map(hexToRgb);

/** 0 = glass, 1..FRAME = frame ring depth, -1 = wall. */
function frameDepth(x: number, y: number) {
  for (const a of WINDOWS) {
    if (y >= a.bottom) continue;
    for (let d = 0; d <= FRAME; d++) if (inArch(x, y, a, d)) return d;
  }
  return -1;
}

/** Wall with transparent glass holes, framed arches, dithered texture lit near the windows. */
export function paintWall(ctx: Ctx) {
  const img = ctx.createImageData(W, H);
  const r = rng(3);
  const [base, light, dark] = [C.wall, C.wallLight, C.wallDark].map(hexToRgb);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      const d = frameDepth(x, y);
      if (d === 0) continue;
      let rgb = d > 0 ? FRAME_SHADES[d - 1]! : base!;
      if (d < 0) {
        const n = r();
        if (n < 0.015) rgb = light!;
        else if (n < 0.03 || y > 150) rgb = dark!;
        // soft light spilling from the windows
        const near = Math.max(0, 1 - Math.hypot(x - 128, (y - 60) * 1.4) / 120);
        rgb = rgb.map((v) => v * (0.82 + 0.3 * near)) as typeof rgb;
      }
      img.data.set([...rgb, 255], i);
    }
  }
  ctx.putImageData(img, 0, 0);
  paintMullions(ctx);
  paintSill(ctx);
}

function paintMullions(ctx: Ctx) {
  for (const a of WINDOWS) {
    const y = a.top + a.r + 16;
    px(ctx, a.cx - 1, a.top, C.frame, 2, a.bottom - a.top);
    px(ctx, a.cx - 1, a.top, C.frameLight, 1, a.bottom - a.top);
    px(ctx, a.cx - a.r, y, C.frame, a.r * 2, 2);
    px(ctx, a.cx - a.r, y, C.frameLight, a.r * 2, 1);
  }
}

function paintSill(ctx: Ctx) {
  const { x0, x1, y, h } = SILL;
  px(ctx, x0, y, C.sillTop, x1 - x0, 2);
  px(ctx, x0, y + 2, C.sillFace, x1 - x0, h - 2);
  px(ctx, x0 + 2, y + h, C.sillShadow, x1 - x0 - 2, 3);
}
