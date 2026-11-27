import { layer, px, type Ctx, type Rng } from "../pixel";
import type { SceneRenderer } from "../SceneCanvas";
import { createTraffic, drawCat, paintForeground } from "./foreground";
import { H, INK, PAPER, W } from "./layout";
import { createSigns } from "./signs";
import { createClouds, createStars, drawBeams, paintSky } from "./sky";
import { cityPlan, paintRow, type Tower } from "./towers";

/** A tower row on its own layer, with windows that switch on/off and blinking roof beacons. */
function createRow(r: Rng, towers: readonly Tower[]) {
  const { canvas, ctx } = layer(W, H);
  const { lights, blinkers } = paintRow(ctx, r, towers);
  return (out: Ctx, t: number, dt: number) => {
    out.drawImage(canvas, 0, 0);
    if (r() < dt * 3) {
      const l = lights[Math.floor(r() * lights.length)];
      if (l) l.on = !l.on;
    }
    for (const l of lights) if (l.on) px(out, l.x, l.y, l.color);
    // beacons: off, dot, dot with a cross
    for (const [i, b] of blinkers.entries()) {
      const f = Math.floor(t * 2 + i * 0.7) % 4;
      if (f === 0) continue;
      px(out, b.x, b.y, PAPER);
      if (f === 2) for (const [dx, dy] of [[1, 0], [-1, 0], [0, -1], [0, 1]] as const) px(out, b.x + dx, b.y + dy, PAPER);
    }
  };
}

/**
 * Original procedural neon city, drawn as a two-tone 1-bit scene: dithered city glow and
 * searchlights, outlined clouds, layered towers, glyph signs, flying cars and a rooftop cat.
 */
export function startNeonCity(canvas: HTMLCanvasElement, { animate = true } = {}) {
  const ctx = canvas.getContext("2d")!;
  const sky = layer(W, H);
  const fg = layer(W, H);
  paintSky(sky.ctx);
  paintForeground(fg.ctx);
  const plan = cityPlan();
  const [far, mid, near] = [plan.far, plan.mid, plan.near].map((row) => createRow(plan.r, row));
  const stars = createStars();
  const clouds = createClouds();
  const signs = createSigns();
  const traffic = createTraffic();

  const frame = (t: number, dt: number) => {
    ctx.fillStyle = INK;
    ctx.fillRect(0, 0, W, H);
    ctx.drawImage(sky.canvas, 0, 0);
    stars(ctx, t);
    drawBeams(ctx, t);
    clouds(ctx, t);
    far!(ctx, t, dt);
    mid!(ctx, t, dt);
    traffic(ctx, dt);
    near!(ctx, t, dt);
    ctx.drawImage(fg.canvas, 0, 0);
    signs(ctx, t, dt);
    drawCat(ctx, t);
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

export const neonCity = { width: W, height: H, start: startNeonCity } satisfies SceneRenderer;
