import { layer } from "../pixel";
import type { SceneRenderer } from "../SceneCanvas";
import { createBees } from "./bees";
import { createGrass, drawWorm, paintBorders, paintSoil } from "./garden";
import { H, PAPER, W } from "./layout";
import { createClouds, createTwinkles, paintRainbow } from "./sky";
import { drawBlades, drawSmoke, paintStalks } from "./stalks";

/**
 * Original procedural 1-bit garden: a dithered rainbow, smiling clouds, little buildings on
 * flower stalks (turning windmill, smoking chimney), bees, swaying grass and a worm underground.
 */
export function startBitGarden(canvas: HTMLCanvasElement, { animate = true } = {}) {
  const ctx = canvas.getContext("2d")!;
  const back = layer(W, H);
  const front = layer(W, H);
  back.ctx.fillStyle = PAPER;
  back.ctx.fillRect(0, 0, W, H);
  paintRainbow(back.ctx);
  paintStalks(front.ctx);
  paintSoil(front.ctx);
  paintBorders(front.ctx);
  const clouds = createClouds();
  const twinkles = createTwinkles();
  const grass = createGrass();
  const bees = createBees();

  const frame = (t: number) => {
    ctx.drawImage(back.canvas, 0, 0);
    twinkles(ctx, t);
    clouds(ctx, t);
    drawSmoke(ctx, t);
    grass(ctx, t);
    ctx.drawImage(front.canvas, 0, 0);
    drawBlades(ctx, t);
    drawWorm(ctx, t);
    bees(ctx, t);
  };

  frame(4);
  if (!animate) return () => {};
  let raf = 0;
  const loop = (now: number) => {
    frame(now / 1000);
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  return () => cancelAnimationFrame(raf);
}

export const bitGarden = { width: W, height: H, start: startBitGarden } satisfies SceneRenderer;
