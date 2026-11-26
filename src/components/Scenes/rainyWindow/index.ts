import type { SceneRenderer } from "../SceneCanvas";
import { paintBackdrop } from "./backdrop";
import { paintForeground } from "./foreground";
import { H, W } from "./layout";
import { drawDrops, drawFireflies, drawLantern, drawRain } from "./motion";
import { layer } from "../pixel";

export { H, W };

/**
 * Original procedural pixel-art scene: rain behind two arched windows, plants, a lantern, fireflies.
 * Renders at W x H; scale the canvas up with `image-rendering: pixelated`. Returns a stop function.
 */
export function startRainyWindow(canvas: HTMLCanvasElement, { animate = true } = {}) {
  const ctx = canvas.getContext("2d")!;
  const back = layer(W, H);
  const front = layer(W, H);
  paintBackdrop(back.ctx);
  paintForeground(front.ctx);

  const frame = (t: number, dt: number) => {
    ctx.drawImage(back.canvas, 0, 0);
    drawRain(ctx, dt);
    drawDrops(ctx, dt);
    ctx.drawImage(front.canvas, 0, 0);
    drawLantern(ctx, t);
    drawFireflies(ctx, t);
  };

  frame(3, 0);
  if (!animate) return () => {};
  let raf = 0;
  let last = performance.now();
  const loop = (now: number) => {
    frame(now / 1000, Math.min(0.05, (now - last) / 1000));
    last = now;
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  return () => cancelAnimationFrame(raf);
}

export const rainyWindow = { width: W, height: H, start: startRainyWindow } satisfies SceneRenderer;
