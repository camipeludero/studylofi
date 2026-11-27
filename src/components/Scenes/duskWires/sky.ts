import { between, blob, glow, layer, mix, px, rng, type Ctx } from "../pixel";
import { C, HORIZON, SUN, W } from "./layout";

/** Dusk gradient with a low sun sinking into the horizon haze. */
export function paintSky(ctx: Ctx) {
  for (let y = 0; y < HORIZON; y++) {
    const t = y / HORIZON;
    ctx.fillStyle = t < 0.5 ? mix(C.skyTop, C.skyMid, t * 2) : mix(C.skyMid, C.skyLow, (t - 0.5) * 2);
    ctx.fillRect(0, y, W, 1);
  }
  ctx.globalCompositeOperation = "lighter";
  glow(ctx, SUN.x, HORIZON, 60, 0.25, "255, 220, 180");
  ctx.globalCompositeOperation = "source-over";
  blob(ctx, SUN.x, HORIZON - 6, SUN.r, C.sun);
}

/** First stars of the evening, high in the bluer sky. */
export function createStars(seed = 101) {
  const r = rng(seed);
  const stars = Array.from({ length: 14 }, () => ({ x: Math.round(between(r, 0, W)), y: Math.round(between(r, 2, 26)), p: r() * 10, s: between(r, 0.6, 1.6) }));
  return (ctx: Ctx, t: number) => {
    for (const s of stars) {
      ctx.globalAlpha = 0.4 + 0.5 * Math.max(0, Math.sin(t * s.s + s.p));
      px(ctx, s.x, s.y, "#fff8e8");
    }
    ctx.globalAlpha = 1;
  };
}

type Mass = { x: number; y: number; spread: number; n: number; r: [number, number] };

/** Cumulus mass: lit from the low sun (left), shaded underneath and to the right. */
function paintMass(ctx: Ctx, seed: number, m: Mass, colors: [string, string, string]) {
  const r = rng(seed);
  const puffs = Array.from({ length: m.n }, () => {
    const dx = between(r, -m.spread, m.spread);
    // taller in the middle: a towering cloud
    const lift = (1 - (dx / m.spread) ** 2) * m.spread * 0.9;
    return [m.x + dx, m.y - lift * between(r, 0.3, 1), Math.round(between(r, ...m.r))] as const;
  });
  const [light, body, shade] = colors;
  for (const dx of [-W, 0, W]) {
    for (const [x, y, rad] of puffs) blob(ctx, x + dx + 2, y + 3, rad, shade);
    for (const [x, y, rad] of puffs) blob(ctx, x + dx, y, rad, body);
    for (const [x, y, rad] of puffs) blob(ctx, x + dx - 2, y - 2, Math.max(1, rad - 3), light);
    for (const [x, y, rad] of puffs) blob(ctx, x + dx, y + 1, Math.max(1, rad - 2), body);
  }
}

/** Two seamless drifting strips: grey-mauve high clouds, big rosy cumulus in front. */
export function createClouds() {
  const strips = [
    { speed: 0.8, masses: [{ x: 40, y: 46, spread: 30, n: 26, r: [5, 10] }, { x: 175, y: 44, spread: 36, n: 30, r: [5, 11] }], colors: [C.cloudFarLight, C.cloudFar, C.cloudFar] },
    { speed: 1.6, masses: [{ x: 120, y: 96, spread: 48, n: 60, r: [7, 15] }, { x: 228, y: 100, spread: 32, n: 34, r: [6, 12] }, { x: 18, y: 104, spread: 24, n: 20, r: [5, 10] }], colors: [C.cloudLight, C.cloud, C.cloudShade] },
  ].map(({ speed, masses, colors }, i) => {
    const { canvas, ctx } = layer(W, HORIZON);
    masses.forEach((m, j) => paintMass(ctx, 110 + i * 10 + j, m as Mass, colors as [string, string, string]));
    return { canvas, speed };
  });
  return (ctx: Ctx, t: number) => {
    for (const s of strips) {
      const off = Math.round((t * s.speed) % W);
      ctx.drawImage(s.canvas, -off, 0);
      ctx.drawImage(s.canvas, W - off, 0);
    }
  };
}
