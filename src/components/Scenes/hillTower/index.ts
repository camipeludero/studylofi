import { layer } from "../pixel";
import type { SceneRenderer } from "../SceneCanvas";
import { createTufts, paintGround } from "./ground";
import { paintValley } from "./land";
import { H, W } from "./layout";
import { createBirds, createButterflies, createClouds, createGlints, paintSky } from "./sky";
import { drawFlag, paintTower } from "./tower";
import { createLeaves, paintTree } from "./tree";

/**
 * Original procedural RPG-style vista: a stone tower with a red pointed roof on a grassy knoll,
 * a dirt path winding up to it, a river through rolling valleys under a snowy range, and a big
 * tree framing the right. Golden afternoon light with violet shadows. Drifting cumulus, a
 * waving pennant, birds, butterflies, glints on the river, rustling and falling leaves.
 */
export function startHillTower(canvas: HTMLCanvasElement, { animate = true } = {}) {
  const ctx = canvas.getContext("2d")!;
  const sky = layer(W, H);
  const land = layer(W, H);
  const front = layer(W, H);
  paintSky(sky.ctx);
  paintValley(land.ctx);
  paintGround(front.ctx);
  paintTower(front.ctx);
  paintTree(front.ctx);
  const clouds = createClouds();
  const birds = createBirds();
  const glints = createGlints();
  const tufts = createTufts();
  const leaves = createLeaves();
  const flies = createButterflies();

  const frame = (t: number) => {
    ctx.drawImage(sky.canvas, 0, 0);
    clouds(ctx, t);
    ctx.drawImage(land.canvas, 0, 0);
    glints(ctx, t);
    birds(ctx, t);
    ctx.drawImage(front.canvas, 0, 0);
    drawFlag(ctx, t);
    tufts(ctx, t);
    leaves(ctx, t);
    flies(ctx, t);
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

export const hillTower = { width: W, height: H, start: startHillTower } satisfies SceneRenderer;
