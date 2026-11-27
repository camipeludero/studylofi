import { layer } from "../pixel";
import type { SceneRenderer } from "../SceneCanvas";
import { H, W } from "./layout";
import { createClouds, drawReflection, drawSun, paintFuji, paintSky } from "./sky";
import { createSwells } from "./swells";
import { createSpray, paintWave } from "./wave";

/**
 * Original procedural vaporwave take on the classic great-wave composition: a pink sky,
 * a scrolling striped sun behind Mt Fuji, a curling wave with foam claws and spray,
 * and bobbing swells in front.
 */
export function startVaporWave(canvas: HTMLCanvasElement, { animate = true } = {}) {
  const ctx = canvas.getContext("2d")!;
  const sky = layer(W, H);
  const fuji = layer(W, H);
  const wave = layer(W, H);
  paintSky(sky.ctx);
  paintFuji(fuji.ctx);
  paintWave(wave.ctx);
  const clouds = createClouds();
  const spray = createSpray();
  const swells = createSwells();

  const frame = (t: number, dt: number) => {
    ctx.drawImage(sky.canvas, 0, 0);
    clouds(ctx, t);
    drawSun(ctx, t);
    ctx.drawImage(fuji.canvas, 0, 0);
    drawReflection(ctx, t);
    ctx.drawImage(wave.canvas, 0, 0);
    spray(ctx, dt);
    swells(ctx, t);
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

export const vaporWave = { width: W, height: H, start: startVaporWave } satisfies SceneRenderer;
