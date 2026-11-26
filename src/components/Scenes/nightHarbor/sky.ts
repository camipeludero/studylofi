import { between, glow, mix, px, rng, type Ctx } from "../pixel";
import { C, HORIZON, MOON, W } from "./layout";

/** Static sky: gradient and crescent moon. */
export function paintSky(ctx: Ctx) {
  for (let y = 0; y < HORIZON; y++) {
    const t = y / HORIZON;
    ctx.fillStyle = t < 0.5 ? mix(C.skyTop, C.skyMid, t * 2) : mix(C.skyMid, C.skyLow, (t - 0.5) * 2);
    ctx.fillRect(0, y, W, 1);
  }
  ctx.globalCompositeOperation = "lighter";
  glow(ctx, MOON.x, MOON.y, 34, 0.18, "190, 190, 255");
  ctx.globalCompositeOperation = "source-over";
  paintCrescent(ctx);
}

type Star = { x: number; y: number; big: boolean; color: string; speed: number; phase: number };

/** Crescent = moon disc minus an offset disc, shaded along its inner edge. */
function paintCrescent(ctx: Ctx) {
  const { x: mx, y: my, r } = MOON;
  for (let y = -r; y <= r; y++)
    for (let x = -r; x <= r; x++) {
      if (x * x + y * y > r * r) continue;
      const cut = (x - 5) ** 2 + (y + 2) ** 2;
      if (cut < (r - 1) ** 2) continue;
      px(ctx, mx + x, my + y, cut < (r + 1) ** 2 ? C.moonShade : C.moon);
    }
}

export function createStars(seed = 4) {
  const r = rng(seed);
  const tints = ["#ffffff", "#ffffff", "#ffffff", "#ffc2e6", "#b9f6ff"];
  const stars: Star[] = Array.from({ length: 90 }, () => ({
    x: Math.round(between(r, 0, W)),
    y: Math.round(between(r, 0, HORIZON - 30)),
    big: r() < 0.1,
    color: tints[Math.floor(r() * tints.length)]!,
    speed: between(r, 0.6, 2.2),
    phase: r() * 10,
  })).filter((s) => Math.hypot(s.x - MOON.x, s.y - MOON.y) > MOON.r + 3);
  // a faint arc of stars, like a thin galaxy band
  for (let i = 0; i < 40; i++) {
    const t = i / 40;
    stars.push({ x: Math.round(90 + t * 166), y: Math.round(10 + 40 * t * t + between(r, -3, 3)), big: false, color: "#d9d4ff", speed: between(r, 0.4, 1.4), phase: r() * 10 });
  }
  return stars;
}

export function drawStars(ctx: Ctx, stars: Star[], t: number) {
  for (const s of stars) {
    const b = 0.55 + 0.45 * Math.sin(t * s.speed + s.phase);
    ctx.globalAlpha = s.big ? b : b * 0.8;
    px(ctx, s.x, s.y, s.color);
    if (s.big && b > 0.7) {
      ctx.globalAlpha = (b - 0.7) * 2;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) px(ctx, s.x + dx, s.y + dy, s.color);
    }
  }
  ctx.globalAlpha = 1;
}

/** Occasional shooting star; returns state to carry between frames. */
export function createShootingStar(seed = 9) {
  const r = rng(seed);
  let next = between(r, 4, 9);
  let start = -1;
  let from = { x: 0, y: 0 };
  return (ctx: Ctx, t: number) => {
    if (start < 0 && t > next) {
      start = t;
      from = { x: between(r, 120, 240), y: between(r, 6, 30) };
    }
    if (start < 0) return;
    const p = (t - start) / 0.7;
    if (p > 1) {
      start = -1;
      next = t + between(r, 6, 14);
      return;
    }
    for (let i = 0; i < 10; i++) {
      ctx.globalAlpha = (1 - i / 10) * (1 - p);
      px(ctx, from.x - (p * 60 - i), from.y + (p * 60 - i) * 0.45, "#ffffff");
    }
    ctx.globalAlpha = 1;
  };
}
