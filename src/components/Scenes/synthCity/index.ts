import { layer } from "../pixel";
import type { SceneRenderer } from "../SceneCanvas";
import { drawCity } from "./city";
import { H, W } from "./layout";
import { createStars, paintSky } from "./sky";
import { createSkyline } from "./skyline";

/**
 * Original procedural synthwave flight: gliding forward over an endless night city toward a
 * huge magenta-to-peach sun, towers rising out of the violet haze, windows in pink, lilac and
 * cyan, stars twinkling overhead.
 */
export function startSynthCity(canvas: HTMLCanvasElement, { animate = true } = {}) {
  const ctx = canvas.getContext("2d")!;
  const sky = layer(W, H);
  paintSky(sky.ctx);
  const stars = createStars();
  const skyline = createSkyline();

  const frame = (t: number) => {
    ctx.drawImage(sky.canvas, 0, 0);
    stars(ctx, t);
    skyline(ctx, t);
    drawCity(ctx, t);
  };

  frame(8);
  if (!animate) return () => {};
  let raf = 0;
  let last = 0;
  // 30 fps is plenty for a slow glide and halves the cost of the 640x360 city
  const loop = (now: number) => {
    if (now - last >= 32) {
      last = now;
      frame(8 + now / 1000);
    }
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  return () => cancelAnimationFrame(raf);
}

export const synthCity = { width: W, height: H, start: startSynthCity } satisfies SceneRenderer;
