import { layer } from "../pixel";
import type { SceneRenderer } from "../SceneCanvas";
import { createWind, paintLand } from "./land";
import { H, W } from "./layout";
import { createGlints, drawSurf, paintSea } from "./sea";
import { createClouds, createGulls, paintSky } from "./sky";

/**
 * Original procedural coastal scene: white chalk cliffs curving away along a turquoise bay,
 * grassy downs with a footpath, a meadow and gorse in front; drifting clouds, lapping surf,
 * sea glints, gulls and wind in the grass.
 */
export function startChalkCliffs(canvas: HTMLCanvasElement, { animate = true } = {}) {
  const ctx = canvas.getContext("2d")!;
  const sky = layer(W, H);
  const sea = layer(W, H);
  const land = layer(W, H);
  paintSky(sky.ctx);
  paintSea(sea.ctx);
  paintLand(land.ctx);
  const clouds = createClouds();
  const glints = createGlints();
  const gulls = createGulls();
  const wind = createWind();

  const frame = (t: number) => {
    ctx.drawImage(sky.canvas, 0, 0);
    clouds(ctx, t);
    ctx.drawImage(sea.canvas, 0, 0);
    glints(ctx, t);
    drawSurf(ctx, t);
    ctx.drawImage(land.canvas, 0, 0);
    gulls(ctx, t);
    wind(ctx, t);
  };

  frame(2);
  if (!animate) return () => {};
  let raf = 0;
  const loop = (now: number) => {
    frame(now / 1000);
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  return () => cancelAnimationFrame(raf);
}

export const chalkCliffs = { width: W, height: H, start: startChalkCliffs } satisfies SceneRenderer;
