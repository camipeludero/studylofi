import { layer } from "../pixel";
import type { SceneRenderer } from "../SceneCanvas";
import { H, W } from "./layout";
import { drawFairyLights, drawPlant, drawSteam, paintLedge } from "./ledge";
import { createGulls, createSea, drawBoat, paintSea } from "./sea";
import { createClouds, createStars, paintSky } from "./sky";

/**
 * Original procedural sunset over the sea, seen from a balcony: streak clouds, a striped sun
 * and its shimmering glitter path, gulls, a far sailboat, a steaming mug and fairy lights.
 */
export function startPinkSunset(canvas: HTMLCanvasElement, { animate = true } = {}) {
  const ctx = canvas.getContext("2d")!;
  const back = layer(W, H);
  const front = layer(W, H);
  paintSky(back.ctx);
  paintSea(back.ctx);
  paintLedge(front.ctx);
  const stars = createStars();
  const clouds = createClouds();
  const sea = createSea();
  const gulls = createGulls();

  const frame = (t: number) => {
    ctx.drawImage(back.canvas, 0, 0);
    stars(ctx, t);
    clouds(ctx, t);
    sea(ctx, t);
    drawBoat(ctx, t);
    gulls(ctx, t);
    ctx.drawImage(front.canvas, 0, 0);
    drawPlant(ctx, t);
    drawSteam(ctx, t);
    drawFairyLights(ctx, t);
  };

  frame(8);
  if (!animate) return () => {};
  let raf = 0;
  const loop = (now: number) => {
    frame(now / 1000);
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  return () => cancelAnimationFrame(raf);
}

export const pinkSunset = { width: W, height: H, start: startPinkSunset } satisfies SceneRenderer;
