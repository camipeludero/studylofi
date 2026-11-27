import { layer } from "../pixel";
import type { SceneRenderer } from "../SceneCanvas";
import { createBirds } from "./birds";
import { drawTownLights, drawTrain, paintField, paintPoles, paintTown } from "./land";
import { H, W } from "./layout";
import { createClouds, createStars, paintSky } from "./sky";

/**
 * Original procedural dusk scene: towering rosy clouds, a low sun, a far town lighting up,
 * a passing train, and birds that hop between the power lines.
 */
export function startDuskWires(canvas: HTMLCanvasElement, { animate = true } = {}) {
  const ctx = canvas.getContext("2d")!;
  const sky = layer(W, H);
  const town = layer(W, H);
  const field = layer(W, H);
  const poles = layer(W, H);
  paintSky(sky.ctx);
  const lights = paintTown(town.ctx);
  paintField(field.ctx);
  paintPoles(poles.ctx);
  const stars = createStars();
  const clouds = createClouds();
  const birds = createBirds();

  const frame = (t: number, dt: number) => {
    ctx.drawImage(sky.canvas, 0, 0);
    stars(ctx, t);
    clouds(ctx, t);
    ctx.drawImage(town.canvas, 0, 0);
    drawTownLights(ctx, lights, t);
    ctx.drawImage(field.canvas, 0, 0);
    drawTrain(ctx, t);
    ctx.drawImage(poles.canvas, 0, 0);
    birds(ctx, t, dt);
  };

  frame(60, 0);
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

export const duskWires = { width: W, height: H, start: startDuskWires } satisfies SceneRenderer;
