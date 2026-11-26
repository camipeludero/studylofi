import { between, blob, layer, mix, px, rng, type Ctx } from "../pixel";
import { C, H, W } from "./layout";

/** Static gradient sky with a few faint stars. */
export function paintSky(ctx: Ctx) {
  for (let y = 0; y < H; y++) {
    const t = y / H;
    ctx.fillStyle = t < 0.55 ? mix(C.skyTop, C.skyMid, t / 0.55) : mix(C.skyMid, C.skyLow, (t - 0.55) / 0.45);
    ctx.fillRect(0, y, W, 1);
  }
  const r = rng(51);
  for (let i = 0; i < 30; i++) px(ctx, between(r, 0, W), between(r, 0, 50), r() < 0.3 ? C.rose : "#c9b8ff");
}

/** Two seamless strips of lumpy clouds that drift right-to-left. */
export function createClouds(seed = 52) {
  const r = rng(seed);
  const strips = [
    { y: 26, n: 7, speed: 1.5 },
    { y: 52, n: 6, speed: 3 },
  ].map(({ y, n, speed }) => {
    const { canvas, ctx } = layer(W, H);
    for (let i = 0; i < n; i++) {
      const cx = between(r, 0, W);
      const cy = y + between(r, -10, 10);
      const puffs = Array.from({ length: 9 }, () => [cx + between(r, -24, 24), cy + between(r, -2, 2), Math.round(between(r, 3, 6))] as const);
      for (const dx of [-W, 0, W]) {
        for (const [x, py, rad] of puffs) blob(ctx, x + dx, py - 1, rad, C.cloudLight);
        for (const [x, py, rad] of puffs) blob(ctx, x + dx, py + 1, rad, C.cloud);
      }
    }
    return { canvas, speed };
  });
  return (ctx: Ctx, t: number) => {
    ctx.globalAlpha = 0.75;
    for (const s of strips) {
      const off = Math.round((t * s.speed) % W);
      ctx.drawImage(s.canvas, -off, 0);
      ctx.drawImage(s.canvas, W - off, 0);
    }
    ctx.globalAlpha = 1;
  };
}

/** Searchlight beams rising from the skyline, slowly swaying. */
export function drawBeams(ctx: Ctx, t: number) {
  ctx.globalCompositeOperation = "lighter";
  for (const [i, b] of [
    { x: 118, y: 92, w: 5, color: "111, 224, 238" },
    { x: 196, y: 84, w: 3, color: "123, 106, 217" },
    { x: 60, y: 70, w: 3, color: "255, 110, 199" },
  ].entries()) {
    const sway = Math.sin(t * 0.25 + i * 2) * 0.05;
    for (let y = 0; y < b.y; y++) {
      const k = y / b.y;
      ctx.fillStyle = `rgba(${b.color}, ${0.05 + 0.2 * k})`;
      const x = b.x + (b.y - y) * sway;
      ctx.fillRect(Math.round(x - b.w / 2), y, b.w, 1);
      ctx.fillStyle = `rgba(${b.color}, ${0.1 * k})`;
      ctx.fillRect(Math.round(x), y, 1, 1);
    }
  }
  ctx.globalCompositeOperation = "source-over";
}

/** Pink haze rising behind the skyline, for depth between tower rows. */
export function drawHaze(ctx: Ctx) {
  const g = ctx.createLinearGradient(0, 80, 0, 150);
  g.addColorStop(0, "rgba(255, 110, 199, 0)");
  g.addColorStop(1, "rgba(255, 110, 199, 0.22)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 80, W, 70);
}
