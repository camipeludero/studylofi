import { layer } from "../pixel";
import type { SceneRenderer } from "../SceneCanvas";
import { createClouds } from "./clouds";
import { H, HORIZON, W } from "./layout";
import { drawBoat, drawLamps, paintPier } from "./pier";
import { createShootingStar, createStars, drawStars, paintSky } from "./sky";
import { createSkyline } from "./skyline";
import { createWater } from "./water";

/**
 * Original procedural night scene: twinkling stars, drifting cloud banks, a distant city,
 * a bobbing sailboat and a lamp-lit pier, all mirrored in rippling water.
 */
export function startNightHarbor(canvas: HTMLCanvasElement, { animate = true } = {}) {
  const ctx = canvas.getContext("2d")!;
  const sky = layer(W, HORIZON);
  const city = layer(W, HORIZON);
  const pier = layer(W, H);
  paintSky(sky.ctx);
  paintPier(pier.ctx);
  const stars = createStars();
  const shootingStar = createShootingStar();
  const clouds = createClouds();
  const lights = createSkyline(city.ctx);
  const water = createWater();

  const frame = (t: number, dt: number) => {
    ctx.drawImage(sky.canvas, 0, 0);
    drawStars(ctx, stars, t);
    shootingStar(ctx, t);
    clouds(ctx, t);
    ctx.drawImage(city.canvas, 0, 0);
    lights(ctx, t, dt);
    water(ctx, t);
    drawBoat(ctx, t);
    ctx.drawImage(pier.canvas, 0, 0);
    drawLamps(ctx, t);
  };

  frame(2, 0);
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

export const nightHarbor = { width: W, height: H, start: startNightHarbor } satisfies SceneRenderer;
